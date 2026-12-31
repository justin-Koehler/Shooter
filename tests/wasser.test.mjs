// The map of the shore that the river's shader reads (quelle/brooklynwasser.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { setzeGross, planeBrooklyn } from '../quelle/brooklynplan.js';
setzeGross(); const P = planeBrooklyn(), { uferfeld, FELD } = await import('../quelle/brooklynwasser.js'), { uferX } = await import('../quelle/stadt_ufer.js');
const feld = uferfeld(P.kaesten), bei = (x, z) => feld[Math.floor(z - FELD.z0) * FELD.b + Math.floor(x - FELD.x0)] / 255 * FELD.weit;

test('Wasser: der Abstand zum Ufer stimmt am Uferpark, an Land ist er 0', () => {
  for (const z of [-60, -20, 40, 90, 120]) { assert.equal(bei(uferX(z) - 4, z), 0); assert.ok(bei(uferX(z) + 6, z) > 3.5 && bei(uferX(z) + 6, z) < 8, `z ${z}: ${bei(uferX(z) + 6, z)}`); }
});
test('Wasser: das offene Wasser bekommt keine Schaumkante', () => { assert.ok(bei(200, 100) > 20); });
