// Wo in Brooklyn etwas auf Chalk oder Ori reagiert: nur Daten, abgeleitet aus dem Plan der Karte und den gehängten Bildern (Regeln: resonanz.js).
// a = rotation.y, die Vorderseite schaut nach lokal +z; wand: hängt an einer Wand und ist nur von vorn zu sehen
import { DINGE_B, ZEITUNG_P, TUETEN_B, HAEUSER, AUTOS_B, WACHE_AUTO, BORD, biege, lage } from './brooklynplan.js';

const ART = { hydrant: 'hydrant', papierkorb: 'muell', muellsack_haufen: 'muell', briefkasten: 'briefkasten', cafe_tisch: 'cafe', kiste_stapel: 'karton', kiste_holz: 'karton', obststand: 'obst', zeitungsstand: 'zeitung', blumenkuebel: 'kuebel' };
const HOCH = { hydrant: 0.55, papierkorb: 0.55, muellsack_haufen: 0.35, briefkasten: 0.95, cafe_tisch: 0.76, kiste_stapel: 0, kiste_holz: 0, obststand: 0.95, zeitungsstand: 1.2, blumenkuebel: 0.5 };
const TIEF = { hydrant: 0.27, papierkorb: 0.29, muellsack_haufen: 0.5, briefkasten: 0.3 };
export const VERMISST = new Set(['mann', 'frau', 'pickles']), MENSCH = new Set(['helios', 'helios2', 'rush', 'basket', 'iron', 'festival', 'bean', 'bunny', 'nimbus', 'fizz']);
// wie brooklyn.js die Streifen malt
export const ZEBRAS = [[-6, 6, 54.5, 58, true], [-6, 6, -33.4, -30, true], [-6, 6, -50, -46.6, true], [-10.4, -7, -46, -34, false], [7, 10.4, -46, -34, false]];
export function streifen(x0, x1, z0, z1, quer) { const L = []; if (quer) for (let x = x0 + 0.35; x < x1 - 0.5; x += 1.15) L.push({ x: x + 0.31, z: (z0 + z1) / 2, b: 0.62, l: z1 - z0, a: 0 }); else for (let z = z0 + 0.35; z < z1 - 0.5; z += 1.15) L.push({ x: (x0 + x1) / 2, z: z + 0.31, b: 0.62, l: x1 - x0, a: Math.PI / 2 }); return L; }
// Löcher und Pfützen der Fahrbahn (brooklynstrasse.js)
const LOECHER = [[3.4, 51], [-0.9, 45.4], [2.5, 38.6], [-4.7, 24.8], [1.5, 13.8], [-2.7, 3.6], [3.6, -8.2], [-1.0, -24.6], [6.6, -37.8], [-31, -39.4], [22, -39]];
const PFUETZEN = [[-4.75, 47.4], [4.8, 41.2], [-4.75, 21.6], [4.7, 7.6], [2.3, 0.4], [-4.6, -7.6], [4.7, -19.4], [-4.7, -25.6], [-4.8, 60.8], [8.4, -44.9], [-19.4, -35.2], [-44, -45], [27, -34.9]];

// bilder: { name, m (Matrix4), x, y, z, b, h } wie brooklynbilder.js sie hängt
export function resonanzPlan(bilder = []) {
  const L = [];
  for (const [n, x, z, a] of DINGE_B) if (ART[n]) L.push({ art: ART[n], x, y: BORD + HOCH[n], z, tief: TIEF[n] || 0.3, dreh: a });
  for (const [x, z, a] of ZEITUNG_P) L.push({ art: 'zeitung', x, y: BORD + 1.15, z, dreh: a });
  for (const [x, z] of TUETEN_B) L.push({ art: 'tuete', x, y: BORD, z });
  for (const q of ZEBRAS) L.push({ art: 'zebra', x: (q[0] + q[1]) / 2, y: 0.012, z: (q[2] + q[3]) / 2, streifen: streifen(...q) });
  for (const [x, z] of LOECHER) L.push({ art: 'riss', x: biege(x, z), y: 0.03, z }); for (const [x, z] of PFUETZEN) L.push({ art: 'pfuetze', x: biege(x, z), y: 0.03, z });
  for (const h of HAEUSER) if (!h.kulisse && h.laden) { const l = lage(h), p = l.welt(h.w / 2, 0.1); L.push({ art: 'schaufenster', wand: true, x: p.x, y: BORD, z: p.z, a: l.a, b: h.w }); }
  for (const b of bilder) {
    const flach = b.name === 'gw_deckel', art = flach ? 'deckel' : VERMISST.has(b.name) ? 'vermisst' : MENSCH.has(b.name) ? 'plakat' : null; if (!art) continue;
    const e = b.m.elements, x = b.x, y = b.y, z = b.z, o = { art, x: e[0] * x + e[4] * y + e[8] * z + e[12], y: e[1] * x + e[5] * y + e[9] * z + e[13], z: e[2] * x + e[6] * y + e[10] * z + e[14], b: b.b, h: b.h };
    if (!flach) { o.wand = true; o.a = Math.atan2(e[8], e[10]); } L.push(o);
  }
  // Funke: die Dachlampen von Engine 9 (brooklynloeschzug.js, Bug nach Norden) und der geparkte Streifenwagen; qx, qz: halber Lampenabstand
  L.push({ art: 'loeschzug', x: WACHE_AUTO[0], y: BORD + 2.97, z: WACHE_AUTO[1] - 2.75, qx: 0.82, qz: 0 });
  for (const [n, x, z, a] of AUTOS_B) if (n === 'polizei') L.push({ art: 'streife', x: biege(x, z), y: 1.62, z, qx: Math.sin(a) * 0.35, qz: Math.cos(a) * 0.35 });
  // die Kerzen an der Gedenktafel (brooklynvorplatz.js) und unter der Vermisstenwand (brooklynwache.js), in den Maßen ihres Bildes
  const welt = (e, x, y, z) => [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]];
  const kerzen = (b, P) => { if (!b) return; const K = P.map(([x, y, z]) => welt(b.m.elements, x, y, z)); L.push({ art: 'kerzen', x: K[1][0], y: K[1][1], z: K[1][2], kerzen: K }); };
  const g = bilder.find((b) => b.name === 'v_gedenk'); if (g) kerzen(g, [[g.x - 0.05, BORD + 0.3, 0.82], [g.x + 0.75, BORD + 0.25, 0.7], [g.x + 0.9, BORD + 0.32, 0.86]]);
  kerzen(bilder.find((b) => VERMISST.has(b.name)), [0, 1, 2, 3, 4, 5].map((i) => [0.5 + i * 0.7, 0.99 + (i % 3) * 0.05, 0.16]));
  // an der Wand der Vermissten wird nicht gekritzelt und nichts gefaltet
  const V = L.filter((o) => o.art === 'vermisst'); return L.filter((o) => o.art !== 'plakat' || !V.some((v) => Math.hypot(v.x - o.x, v.z - o.z) < 5));
}
