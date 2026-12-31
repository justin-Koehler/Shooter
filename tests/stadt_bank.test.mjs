// The Meridian Bank: walkable from the street through the hall to the gallery, the vault and out at the back; the account.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setzeGross, planeBrooklyn } from '../quelle/brooklynplan.js';
import { Raum } from '../quelle/kollision.js';
import { stelleBei, STELLEN } from '../quelle/handel.js';

setzeGross(); const P = planeBrooklyn(), { FL, OG, BANK, setzeTresor } = await import('../quelle/stadt_bank.js');
const raum = new Raum(P.kaesten);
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
const HALLE = [[-18.9, -52], [-18.9, -59], [-19.9, -61.5]];
const HINTEN = [...HALLE, [-24.9, -61.5], [-24.9, -68.8], [-23.8, -71.5]];

test('up the front steps into the hall, to every counter and both cash machines', () => {
  const k = lauf(HALLE); assert.ok(k && Math.abs(k.y - FL) < 0.1, `hall: ${k && k.y}`);
  for (const x of BANK.schalter) { assert.ok(lauf([...HALLE, [x, -61.5], [x, -62]]), `way to ${x}`); }
  for (const n of [1, 2, 3]) { const [x, z] = STELLEN['schalter' + n].ort; assert.equal(stelleBei(x, z, FL), 'schalter' + n); }
  for (const n of [1, 2]) { const [x, z] = STELLEN['bankautomat' + n].ort; assert.ok(lauf([[x, -52], [x, z]])); }
});
test('up the stair to the gallery and the upper floor', () => {
  const k = lauf([...HALLE, [-12.3, -58], [-12.3, -68], [-18, -68.4]]);
  assert.ok(k && Math.abs(k.y - OG) < 0.15, `upstairs: ${k && k.y}`);
});
test('behind the counters to the deposit boxes and the open vault, and out at the back', () => {
  assert.ok(lauf([...HINTEN, [-23.8, -75], [-20.5, -77.3], [-17, -77.3]]), 'vault');
  assert.ok(lauf([...HINTEN, [-24.5, -71.4], [-29, -71.4], [-31, -69.9], [-34, -66]]), 'back door');
});
test('the round door shuts the vault', () => {
  setzeTresor(true); assert.equal(lauf([...HINTEN, [-23.8, -75], [-20.5, -77.3], [-17, -77.3]]), null); setzeTresor(false);
});
