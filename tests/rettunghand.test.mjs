import test from 'node:test';
import assert from 'node:assert/strict';
import { handPose, grussPose, GRUSS_DAUER, KLOPF_DAUER } from '../quelle/rettunghand.js';

test('rettung: hands only where there is something to hold', () => {
  const s = { last: { gegriffen: false } };
  assert.equal(handPose('last', s, 0, false), null);
  assert.ok(handPose('last', s, 0, true));
  assert.equal(handPose('tuer', {}, 0, true), null);   // the axe has them
  assert.equal(handPose('trage', { traegt: false, zug: 0 }, 0, false), null);
  assert.ok(handPose('trage', { traegt: true }, 0, false));
});

test('rettung: both hands up under the frame, the right one knocks, pulling draws them back', () => {
  const greift = { last: { gegriffen: true } };
  const bereit = handPose('last', { last: { gegriffen: false } }, 0, true), oben = handPose('last', greift, 0, false);
  assert.ok(oben.l[1] > bereit.l[1] && oben.r[1] > bereit.r[1]);
  const klopf = handPose('last', { ...greift, klopfZeit: KLOPF_DAUER * 0.4 }, 0, true);
  assert.ok(klopf.r[2] > oben.r[2] + 0.08 && Math.abs(klopf.l[2] - oben.l[2]) < 1e-9);
  assert.ok(handPose('trage', { zug: 1 }, 0, true).r[2] > handPose('trage', { zug: 0 }, 0, true).r[2]);
});

test('greeting: one open hand for a moment, then gone', () => {
  assert.ok(grussPose(0.3).l && !grussPose(0.3).r);
  assert.equal(grussPose(GRUSS_DAUER + 0.1), null);
  assert.equal(grussPose(-1), null);
});
