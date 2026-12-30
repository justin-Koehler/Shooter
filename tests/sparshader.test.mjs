import test from 'node:test';
import assert from 'node:assert/strict';
import { ShaderChunk } from 'three';
import '../quelle/comic.js';
import { sparshader, sparAn } from '../quelle/sparshader.js';

// the game stopped at the start on weak laptops when comic.js changed a line that sparshader.js looks for
test('the potato level finds every shader line it replaces', () => {
  assert.doesNotThrow(() => sparshader({ kartoffel: true }));
  assert.ok(sparAn()); assert.ok(!ShaderChunk.opaque_fragment.includes('! defined( COMIC_GLATT )'));
});
