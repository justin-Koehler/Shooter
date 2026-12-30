import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import '../quelle/comic.js';
import { baueBodenfeld, bodenfeldAn, kontakt, WEIT } from '../quelle/bodenfeld.js';

const haus = { haus: true, x0: 20, x1: 30, z0: 20, z1: 30, y0: 0, y1: 12 }, tonne = { ding: true, x0: 5, x1: 6, z0: 5, z1: 6, y0: 0, y1: 1 }, bahn = { viadukt: true, tritt: true, x0: -20, x1: -14, z0: -40, z1: 0, y0: 6, y1: 7 };
test('Bodenfeld kennt den Abstand zum Haus und den Stahl darüber', () => {
  baueBodenfeld([haus, tonne, bahn]); const u = {}; bodenfeldAn({ uniforms: u });
  const t = u.uFeld.value.image, o = u.uFeldOrt.value, bei = (x, z) => { const i = Math.floor((x - o.x) * o.z * t.width), j = Math.floor((z - o.y) * o.w * t.height), k = (j * t.width + i) * 4; return [t.data[k] / 255 * WEIT, t.data[k + 1] / 255]; };
  assert.ok(Math.abs(bei(32, 25)[0] - 2) < 0.8); assert.ok(bei(30.2, 25)[0] < 0.8); assert.equal(bei(60, 25)[0], WEIT); assert.ok(bei(25, 25)[0] > 3, 'Räume sind in der Mitte nicht dunkel');
  assert.ok(bei(-17, -20)[1] > 0.95); assert.equal(bei(5, 25)[1], 0);
});
test('Kontaktschatten: kleine Dinge ja, Häuser, Stufen und Schwebendes nein', () => {
  const m = kontakt([haus, tonne, bahn, { ding: true, x0: 0, x1: 1, z0: 0, z1: 1, y0: 3, y1: 4 }]); assert.equal(m.geometry.instanceCount, 1);
});
test('Sonne trifft auf bewegte Schatten und Wolken, für alle Materialien dieselbe Karte', () => {
  assert.match(THREE.ShaderChunk.lights_fragment_begin, /cSchattenDazu\( vViewPosition \)/);
  const a = THREE.UniformsUtils.clone(THREE.ShaderLib.standard.uniforms), b = THREE.UniformsUtils.clone(THREE.ShaderLib.lambert.uniforms);
  assert.equal(a.uWander.value, b.uWander.value); assert.equal(a.uWanderM.value, b.uWanderM.value); assert.equal(a.uWolken.value, b.uWolken.value);
});
