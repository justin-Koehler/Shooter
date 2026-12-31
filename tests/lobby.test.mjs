import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Lobby } from '../quelle/lobby.js';

test('an end screen while the hero models still load draws nothing', () => {
  const bilder = []; globalThis.requestAnimationFrame = (f) => bilder.push(f);
  const L = new Lobby({}, null); L.id = 'funke'; L.modelle = { held_funke: {} };   // loaded, but the scene is not built yet
  assert.ok(L.hatModell);
  L.an(true);
  for (const f of bilder.splice(0)) assert.doesNotThrow(() => f(performance.now()));
});
