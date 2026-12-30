// Transit Depot: ways in, high way, and room for Goliath.
import test from 'node:test'; import assert from 'node:assert/strict';
import { ARENA, BUEHNE, KABINE, SUEDTOR, TOR_A } from '../quelle/brooklynarena.js';
import { P, erreichbar } from './brooklynlauf.mjs';
const E = erreichbar();
const HOF = { x0: 18, x1: 56.4, z0: 72.4, z1: ARENA.z1 }, zu = (x0, x1, z0, z1) => ({ x0, x1, z0, z1, y0: 0, y1: 9 }), B = BUEHNE, K = KABINE, unten = { x: 37.5, z: 99, y: 0.14 };
test('depot: only the gate and the south door lead in, each of them alone is enough', () => {
  const gate = zu(TOR_A.x0, TOR_A.x1, TOR_A.z0, TOR_A.z1), tuer = zu(SUEDTOR[0], SUEDTOR[1], 71.5, 72), feld = { x0: 6, x1: 56.4, z0: 40, z1: ARENA.z1 }, ab = { x: 27, z: 62, y: 0.14 };
  for (const [Z, da] of [[[gate], true], [[tuer], true], [[gate, tuer], false]]) assert.equal(erreichbar({ ab, feld, zu: Z }).hat(unten.x, unten.z), da);
});
test('depot: cabin and high way can be climbed at both ends', () => {
  assert.ok(E.hat(21.4, 115.6, 1, K.h) && E.hat(55, 98, 0.5, B.h), 'from the start of the map');
  const N = [zu(K.x0, K.treppe[1], 109, 112), zu(B.treppe[0], B.x1, 80, 82.5)], S = [zu(K.x0, K.treppe[1], 119.5, 122), zu(B.treppe[0], B.x1, 113.5, 116)];
  for (const Z of [N, S]) { const e = erreichbar({ ab: unten, feld: HOF, zu: Z }); assert.ok(e.hat(21.4, 115.6, 1, K.h), 'cabin'); assert.ok(e.hat(55, 98, 0.5, B.h), 'high way'); }
  assert.ok(E.hat(25.85, 99, 0.5, 0.54), 'inside the car'); assert.ok(!E.hat(0, 84, 4) && !E.hat(-30, 84, 4), 'the avenue south of z = 75 stays closed');
});
test('depot: Goliath has a free middle, a free lane round it, and cannot leave the ground', () => {
  const fest = P.kaesten.filter((b) => !b.tritt && !b.rand && b.y0 < 6 && b.y1 > 0.3), frei = (x0, x1, z0, z1, was) => { for (const b of fest) assert.ok(b.x1 <= x0 + 0.01 || b.x0 >= x1 - 0.01 || b.z1 <= z0 + 0.01 || b.z0 >= z1 - 0.01, was + ' ' + JSON.stringify(b)); };
  const [x0, x1, z0, z1] = ARENA.mitte; assert.ok(x1 - x0 >= 18 && z1 - z0 >= 18); frei(x0, x1, z0, z1, 'middle');
  frei(19.3, 24.4, 78, 109.9, 'west'); frei(19.3, 52.9, 77.5, 81, 'north'); frei(47.85, 52.85, 77.5, 121.4, 'east'); frei(24, 52.8, 115, 121.4, 'south');
  const g = erreichbar({ ab: unten, feld: HOF, r: 1.7, h: 5 }); for (const [x, z] of [[22, 95], [22, 80], [38, 80], [50, 80], [50, 99], [50, 118], [38, 118], [27, 117], [27, 110]]) assert.ok(g.hat(x, z, 1), `${x},${z}`);
  assert.ok([...g.da.values()].every((y) => y < 0.8), 'stays down: ' + Math.max(...g.da.values())); assert.ok(!g.hat(43, 70, 1), 'the station is a refuge');
});
