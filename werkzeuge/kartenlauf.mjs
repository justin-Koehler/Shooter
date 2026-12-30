// Walks the whole big map with the real body and the real collision, one metre at a time: what can be reached from the start on
// foot (no jump, no hook), and where one cannot get back from (traps).   node werkzeuge/kartenlauf.mjs [picture.json]
import fs from 'node:fs';
import { setzeGross, planeBrooklyn } from '../quelle/brooklynplan.js';
import { Raum } from '../quelle/kollision.js';
setzeGross(); const P = planeBrooklyn(), { HALTE } = await import('../quelle/stadt_bahn.js'), { BLOECKE } = await import('../quelle/stadtplan.js'), { TEILE } = await import('../quelle/stadtteile.js');
const raum = new Raum(P.kaesten.map((b) => ({ ...b }))); for (const b of P.innen) raum.gruben.push(...b.gruben);
const G = P.grenze, key = (x, z, y) => ((Math.round(x) + 500) * 1000 + Math.round(z) + 500) * 200 + Math.round(y * 2) + 20;
const nr = new Map(), X = [], Z = [], Y = [], VON = [], NACH = [], neu = (x, z, y) => { const k = key(x, z, y); let i = nr.get(k); if (i === undefined) { nr.set(k, i = X.length); X.push(x); Z.push(z); Y.push(y); } return i; };
neu(Math.round(P.start.x), Math.round(P.start.z), 0.2);
for (let i = 0; i < X.length; i++) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
  const b = { x: X[i], y: Y[i], z: Z[i], vy: 0, r: 0.35, h: 1.8, boden: true }, zx = X[i] + dx, zz = Z[i] + dz; raum.bewege(b, dx, dz, 0.12, null, G); if (Math.hypot(b.x - zx, b.z - zz) > 0.3) continue;
  b.x = zx; b.z = zz; for (let n = 0; n < 6 && !b.boden || n < 1; n++) raum.bewege(b, 0, 0, 0.4, null, G); if (Math.hypot(b.x - zx, b.z - zz) > 0.3) continue; VON.push(i); NACH.push(neu(zx, zz, b.y));
}
// backwards from the start: everything else is a trap
const rueck = Array.from({ length: X.length }, () => []); VON.forEach((a, i) => rueck[NACH[i]].push(a)); const gut = new Uint8Array(X.length), R = [0]; gut[0] = 1; while (R.length) for (const q of rueck[R.pop()]) if (!gut[q]) { gut[q] = 1; R.push(q); }
const bei = (x0, x1, z0, z1, y = 0, y2 = 99) => { let n = 0; for (let i = 0; i < X.length; i++) if (X[i] >= x0 && X[i] <= x1 && Z[i] >= z0 && Z[i] <= z1 && Y[i] >= y && Y[i] <= y2) n++; return n; };
console.log('Orte', X.length, 'Fallen', X.length - gut.reduce((a, b) => a + b, 0));
for (const h of HALTE) console.log('Station', h.name, 'Bahnsteig', bei(h.x - 8, h.x + 8, h.z - 8, h.z + 8, 7.5, 8.5));
for (const b of BLOECKE) { const f = (b.x1 - b.x0) * (b.z1 - b.z0), n = bei(b.x0, b.x1, b.z0, b.z1, -9, 2.2); if (n / f < 0.25) console.log('Block', b.v, b.art, b.x0, b.z0, (n / f * 100).toFixed(0) + ' % am Boden'); }
const haufen = new Map(); for (let i = 0; i < X.length; i++) if (!gut[i]) { const k = Math.round(X[i] / 12) * 12 + ',' + Math.round(Z[i] / 12) * 12; (haufen.get(k) || haufen.set(k, []).get(k)).push(Y[i]); }
for (const [k, L] of [...haufen].sort((a, b) => b[1].length - a[1].length).slice(0, 40)) console.log('Falle', k, L.length, 'y', Math.min(...L).toFixed(1), Math.max(...L).toFixed(1));
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify({ X, Z, Y: Y.map((v) => +v.toFixed(1)), gut: [...gut], teile: TEILE.map((t) => t.id) }));
