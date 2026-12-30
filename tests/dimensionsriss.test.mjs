import test from 'node:test'; import assert from 'node:assert/strict';
globalThis.location ??= { search: '?stadt=brooklyn&karte=gross' }; globalThis.window ??= globalThis;
const { umriss, ORT, HOCH } = await import('../quelle/dimensionsriss.js'); const { planeBrooklyn } = await import('../quelle/brooklynplan.js');
test('the tear is one closed opening, wide enough to see the writing', () => {
  const U = umriss(); assert.ok(U.every((q) => q.r >= q.l)); assert.ok(U.at(-1).r - U.at(-1).l < 0.05); assert.ok(U[0].r - U[0].l > 3); assert.ok(U.at(-1).y > HOCH - 0.1);
  assert.deepEqual(U, umriss());
});
test('no wall, tree or barrier stands in the opening or right before it', () => {
  const im = planeBrooklyn().kaesten.filter((b) => !b.tritt && b.y1 > 0.3 && b.y0 < 2 && b.x1 > ORT[0] - 1.8 && b.x0 < ORT[0] + 1.8 && b.z1 > ORT[2] - 0.3 && b.z0 < ORT[2] + 4); assert.equal(im.length, 0, JSON.stringify(im[0]));
});
