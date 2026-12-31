// The yard behind Nora's kiosk: the back door and all three ways are walkable.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stadtplan } from '../quelle/stadtplan.js';
import { Raum } from '../quelle/kollision.js';

const RAUM = new Raum(stadtplan().kaesten);
// walks from point to point; jumps when stuck, and at a point marked 'j' when close → true if it arrives
function lauf(weg, y = 0.3) {
  const k = { x: weg[0][0], z: weg[0][1], y, vy: 0, r: 0.38, h: 1.8, boden: true };
  for (let i = 1, t = 0, fest = 0; t < 30;) {
    if (i >= weg.length) return true;
    const [a, b, j] = weg[i], l = Math.hypot(a - k.x, b - k.z), x = k.x, z = k.z;
    if (l < 0.35) { i++; continue; }
    RAUM.bewege(k, (a - k.x) / l * 5 / 60, (b - k.z) / l * 5 / 60, 1 / 60); t += 1 / 60;
    fest = Math.hypot(k.x - x, k.z - z) < 0.025 ? fest + 1 : 0;
    if (k.boden && (fest > 3 || j && l < 3.3)) { k.vy = 7.4; fest = 0; }
  }
  return false;
}
const RAUS = [[-130.6, 1.7], [-137, -1.9], [-143.4, -5.6]];

test('from the counter through the back door into the yard', () => assert.ok(lauf([[-104, 9.6], [-106.5, 7.2], [-110, 7.2], [-113.5, 7.4]])));
test('ground way', () => assert.ok(lauf([[-113, 7.2], [-117, 4.5], [-124, 3.4], ...RAUS])));
test('middle way, through the roller gate', () => assert.ok(lauf([[-113, 7.4], [-115, 12.4], [-119, 12.4], [-124, 11.2], [-127.5, 10.4], ...RAUS])));
test('top way, over the gangway', () => assert.ok(lauf([[-112.6, 14], [-112.6, 16.1], [-113, 16.1], [-122.2, 16.1], [-125.6, 16.1, 'j'], [-130, 16.1], [-132.6, 16.1], [-133, 8], ...RAUS])));
