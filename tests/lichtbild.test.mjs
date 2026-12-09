import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { baueLichtbild } from '../quelle/lichtbild.js';

const W = baueLichtbild(new THREE.Scene(), { matt: new THREE.MeshBasicMaterial() });
const mesh = (n) => W.welt.getObjectByName(n);

test('Lichtbild: world object has what main.js needs', () => {
  assert.ok(W.koll.length > 500);
  assert.deepEqual(W.spuren, []);
  assert.ok(W.lichter.length > 30 && W.lichter.length < 600);
  assert.equal(typeof W.detailSchritt, 'function');
  for (const n of ['boden', 'haeuser', 'wasser']) assert.ok(mesh(n), n);
});

test('Lichtbild: floors face up, walls face outwards', () => {
  for (const n of ['boden', 'wasser']) {
    const no = mesh(n).geometry.getAttribute('normal');
    for (let i = 0; i < no.count; i += 3) assert.ok(no.getY(i) > 0.99, `${n} normal ${i}`);
  }
  const g = mesh('haeuser').geometry, p = g.getAttribute('position'), no = g.getAttribute('normal');
  // first box: 4 walls (2 triangles each) + roof; wall normals point away from the box centre
  let cx = 0, cz = 0;
  for (let i = 0; i < 30; i++) { cx += p.getX(i); cz += p.getZ(i); }
  cx /= 30; cz /= 30;
  for (let i = 0; i < 24; i += 3) {
    const mx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, mz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    assert.ok((mx - cx) * no.getX(i) + (mz - cz) * no.getZ(i) > 0, `wall ${i}`);
  }
  assert.ok(no.getY(24) > 0.99, 'roof');
});
