// The spatial frame of the small city (quelle/stadt_form.js): the gates let one through, the terraces can be walked up,
// and nothing new stands in a carriageway below the height of the traffic.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setzeGross, planeBrooklyn } from '../quelle/brooklynplan.js';
import { Raum } from '../quelle/kollision.js';
setzeGross(); const P = planeBrooklyn(), { STRASSEN } = await import('../quelle/stadtplan.js'), { FORM } = await import('../quelle/stadt_form.js');
const raum = new Raum(P.kaesten.map((b) => ({ ...b })));
const geh = (von, nach) => { const b = { x: von[0], y: 0.14, z: von[1], vy: 0, r: 0.35, h: 1.8, boden: true }; for (let i = 0; i < 400; i++) { const d = Math.hypot(nach[0] - b.x, nach[1] - b.z); if (d < 0.2) break; const s = Math.min(0.2, d); raum.bewege(b, (nach[0] - b.x) / d * s, (nach[1] - b.z) / d * s, 0.03, null, P.grenze); } assert.ok(Math.hypot(nach[0] - b.x, nach[1] - b.z) < 0.3, `von ${von} nach ${nach}: stecken bei ${b.x.toFixed(1)}, ${b.z.toFixed(1)}`); return b.y; };

test('Höfe: durch jedes Tor kommt man hindurch', () => {
  geh([-150, -85], [-150, -91]); geh([-57, -90], [-53, -90]); geh([-34, -86], [-30, -86]);
});
test('Höfe: die Stufen führen auf die Terrassen', () => {
  assert.ok(geh([-152, -93], [-152, -99]) > 0.8); assert.ok(geh([-43, -93.5], [-43, -99]) > 0.8);
});
test('Stege und Brücken: unter 5 m bleibt jede Fahrbahn frei', () => {
  const L = []; for (const T of FORM) T.plan({ k: (x0, x1, z0, z1, y0) => L.push({ id: T.id, x0, x1, z0, z1, y0 }) });
  for (const q of L) if (q.y0 < 5) for (const [ax, p, halb, von, bis] of STRASSEN) { const [a, b, u, v] = ax === 'x' ? [q.x0, q.x1, q.z0, q.z1] : [q.z0, q.z1, q.x0, q.x1]; assert.ok(!(b > p - halb && a < p + halb && v > von && u < bis), q.id); }
});
