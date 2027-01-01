// The 9th Precinct: walkable from the street to the roof, the yard, and both states.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setzeGross, planeBrooklyn } from '../quelle/brooklynplan.js';
import { Raum } from '../quelle/kollision.js';

setzeGross(); const P = planeBrooklyn(), { OG, DACH, REVIER, WAGEN, GAENGE, setzeAegis } = await import('../quelle/stadt_revier.js');
const raum = new Raum(P.kaesten);
// walks from point to point without jumping → the body at the end, or null when it gets stuck
function lauf(weg, y = 0.3) {
  const k = { x: weg[0][0], z: weg[0][1], y, vy: 0, r: 0.38, h: 1.8, boden: true };
  for (const [x, z] of weg.slice(1)) {
    for (let t = 0; Math.hypot(x - k.x, z - k.z) > 0.3; t++) {
      if (t > 600) return null;
      const l = Math.hypot(x - k.x, z - k.z); raum.bewege(k, (x - k.x) / l * 5 / 60, (z - k.z) / l * 5 / 60, 1 / 60, null, P.grenze);
    }
  }
  return k;
}
const TUER = [[22, -48], [22, -53], [21.5, -54.5], [24.9, -58], [24.9, -61.5]];

test('from the street through the front door, past the desk, up to the upper floor and the roof', () => {
  const oben = lauf([...TUER, [22.4, -63.5], [22.4, -65.8], [30, -65.8]]);
  assert.ok(oben && Math.abs(oben.y - OG) < 0.1, `upper floor: ${oben && oben.y}`);
  const dach = lauf([[30, -65.8], [31.7, -65], [31.7, -55.5], [27, -55.5]], OG);
  assert.ok(dach && Math.abs(dach.y - DACH) < 0.3, `roof: ${dach && dach.y}`);
});
test('into the cell that stands open, and out of the back door into the yard', () => {
  assert.ok(lauf([...TUER, [15.6, -61.6], [15.6, -64.5]]));
  assert.ok(lauf([...TUER, [30.6, -63], [30.6, -68.5], [27, -75]]));
});
test('from Water Street through the way out into the yard', () => assert.ok(lauf([[37, -48], [37, -66], [36, -75], [27, -75]])));
test('both states: the vehicles and who stands there change, the shut doors stay shut', () => {
  const [x, z] = WAGEN[0], da = () => P.kaesten.filter((b) => b.y1 > 0.5 && b.x0 < x + 3.2 && b.x1 > x + 3.2 && b.z0 < z && b.z1 > z).length;
  setzeAegis(false); assert.equal(da(), 0); setzeAegis(true); assert.equal(da() > 0, true); setzeAegis(false);
  for (const T of REVIER.garagentore) assert.equal(lauf([[T.x - 3, (T.z0 + T.z1) / 2], [T.x + 3, (T.z0 + T.z1) / 2]]), null);
});
test('the carriers park on the roof only while AEGIS holds the house, the stair still arrives beside them', () => {
  const C = REVIER.carrier[0], da = () => P.kaesten.some((b) => b.y1 > DACH + 1 && b.y0 < DACH + 1 && b.x0 < C.x && b.x1 > C.x && b.z0 < C.z && b.z1 > C.z);
  setzeAegis(false); assert.equal(da(), false); setzeAegis(true); assert.equal(da(), true);
  const k = lauf([[30, -65.8], [31.7, -65], [31.7, -55.5], [29, -54.2]], OG); assert.ok(k && Math.abs(k.y - DACH) < 0.3);
  setzeAegis(false);
});
test('everybody walks their rounds without walking into a wall or a desk, also when they form up', () => {
  for (const R of GAENGE) for (const halte of [R.halte.length > 1 ? [...R.halte, R.halte[0]] : [], R.alarm?.halte.slice(1) ?? []]) {
    if (halte.length < 2) continue;
    setzeAegis(R.s);
    assert.ok(lauf(halte, R.y + 0.1), `${R.art} ${R.s ? 'AEGIS' : 'police'} at ${halte[0].slice(0, 2)}`);
  }
  setzeAegis(false);
});
