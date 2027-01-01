// A landmark per quarter (quelle/stadt_wahrzeichen.js): each stands in its quarter, none in a carriageway, and the
// water tower stands on its roof.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setzeGross, planeBrooklyn } from '../quelle/brooklynplan.js';
setzeGross(); const P = planeBrooklyn(), { STRASSEN } = await import('../quelle/stadtplan.js'), { WAHRZEICHEN } = await import('../quelle/stadt_wahrzeichen.js'), { viertelVon } = await import('../quelle/stadt_viertel.js');
const fest = (T) => { const L = []; T.plan({ k: (x0, x1, z0, z1, y0, y1) => L.push({ x0, x1, z0, z1, y0, y1 }), haken: [] }); return L; };

test('Wahrzeichen in A1, A3, B1, B2, B3', () => {
  assert.deepEqual(WAHRZEICHEN.map((T) => viertelVon(fest(T)[0].x0, fest(T)[0].z0)).sort(), ['A1', 'A3', 'B1', 'B2', 'B3']);
});
test('Wahrzeichen: keine Fahrbahn unter 5 m verstellt', () => {
  for (const T of WAHRZEICHEN) for (const q of fest(T)) if (q.y0 < 5) for (const [ax, p, halb, von, bis] of STRASSEN) { const [a, b, u, v] = ax === 'x' ? [q.x0, q.x1, q.z0, q.z1] : [q.z0, q.z1, q.x0, q.x1]; assert.ok(!(b > p - halb && a < p + halb && v > von && u < bis), T.id); }
});
test('Wasserturm steht auf einem Dach', () => {
  const T = WAHRZEICHEN.find((q) => q.id === 'wahrzeichen_wasserturm');
  for (const b of fest(T).filter((q) => q.x1 - q.x0 < 1)) assert.ok(P.kaesten.some((k) => b.x0 >= k.x0 - 0.1 && b.x1 <= k.x1 + 0.1 && b.z0 >= k.z0 - 0.1 && b.z1 <= k.z1 + 0.1 && Math.abs(k.y1 - b.y0) < 0.4), `Bein bei ${b.x0}, ${b.z0} hängt in der Luft`);
});
