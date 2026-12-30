// The big city (?stadt=brooklyn&karte=gross): the ring of the elevated railway and its stations with the real body and collision.
// The walk over the whole map takes a minute: node werkzeuge/kartenlauf.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { setzeGross, planeBrooklyn } from '../quelle/brooklynplan.js';
import { Raum } from '../quelle/kollision.js';
setzeGross(); const P = planeBrooklyn(), { RING, HALTE } = await import('../quelle/stadt_bahn.js'), { stadtplan, STRASSEN } = await import('../quelle/stadtplan.js'), { TEILE } = await import('../quelle/stadtteile.js');
const raum = new Raum(P.kaesten.map((b) => ({ ...b })));
// walks straight to (x, z); true if it gets there
const geh = (b, x, z) => { for (let i = 0; i < 400; i++) { const d = Math.hypot(x - b.x, z - b.z); if (d < 0.2) return true; const s = Math.min(0.2, d); raum.bewege(b, (x - b.x) / d * s, (z - b.z) / d * s, 0.03, null, P.grenze); } return false; };

test('große Karte: jeder Block und jedes Wahrzeichen hat einen Platz in der Liste der nahen Dinge (128, der letzte bleibt frei)', () => {
  assert.ok(stadtplan().anzahl + TEILE.length < 127); assert.equal(new Set(TEILE.map((t) => t.id)).size, TEILE.length);
});
test('große Karte: man läuft auf der Hochbahn die ganze Runde, ohne hinunterzufallen', () => {
  const b = { x: RING[0].x, y: 7.9, z: RING[0].z, vy: 0, r: 0.35, h: 1.8, boden: true };
  for (const q of RING) { assert.ok(geh(b, q.x, q.z), `stuck at ${b.x.toFixed(1)}, ${b.z.toFixed(1)}`); assert.ok(b.y > 7.7 && b.y < 8, `height ${b.y} at ${q.x}, ${q.z}`); }
});
test('große Karte: jede Treppe führt von der Straße auf den Bahnsteig', () => {
  for (const h of HALTE) for (const [sd, e] of h.treppen) {
    const p = (s, q) => [h.x + h.dx * s + h.nx * q, h.z + h.dz * s + h.nz * q], fuss = p(e * (h.l + 26 * 0.46 + 1.5), sd * 6.4), b = { x: fuss[0], y: 0.3, z: fuss[1], vy: 0, r: 0.35, h: 1.8, boden: true };
    assert.ok(geh(b, ...p(e * (h.l - 2), sd * 6.4)), `${h.name}: stuck at ${b.x.toFixed(1)}, ${b.z.toFixed(1)}, height ${b.y.toFixed(1)}`); assert.ok(Math.abs(b.y - 7.87) < 0.1, h.name);
  }
});
test('große Karte: keine Stütze der Rundstrecke steht auf einer Fahrbahn', () => {
  for (const k of P.kaesten) if (k.stuetze && (k.cx < -262 || k.cz < -120 || k.cx > 60)) for (const [ax, pos, halb, von, bis] of STRASSEN) { const [q, t] = ax === 'x' ? [k.cx, k.cz] : [k.cz, k.cx]; assert.ok(Math.abs(q - pos) > halb || t < von || t > bis, `${k.cx}, ${k.cz}`); }
});

test('Verkehrsnetz: Diagonale, Höhen, Kreuzungen; nichts steht auf der Grand Avenue', async () => {
  const { verkehrsnetz, stadtplan, DIAGONALEN } = await import('../quelle/stadtplan.js'), N = verkehrsnetz();
  const g = N.strassen.find((s) => s.name === 'Grand Avenue'); assert.ok(g.punkte.some((p) => p[1] > 3), 'steigt');
  assert.ok(N.kreuzungen.length > 30 && N.gehwege.length > 40); for (const s of N.strassen) for (const p of s.punkte) assert.ok(p.every(Number.isFinite));
  const [, h, L] = DIAGONALEN[0]; for (const d of stadtplan().dinge) if (d.art === 'lampe' || d.art === 'baum') for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], u = b[0] - a[0], v = b[1] - a[1], t = ((d.x - a[0]) * u + (d.z - a[1]) * v) / (u * u + v * v); if (t > 0 && t < 1) assert.ok(Math.hypot(a[0] + u * t - d.x, a[1] + v * t - d.z) > h, d.art + ' ' + d.x + ' ' + d.z); }
});
