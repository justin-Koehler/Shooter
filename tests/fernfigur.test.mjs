import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { vergroebere, FERNFIGUR } from '../quelle/fernfigur.js';

test('far residents: fewer triangles, same size', () => {
  const fein = new THREE.CylinderGeometry(0.2, 0.2, 1.8, 64, 90);
  const grob = vergroebere(fein, FERNFIGUR.kartoffel.raster);
  grob.computeBoundingBox(); fein.computeBoundingBox();
  assert.ok(grob.index.count < fein.index.count / 2);
  assert.ok(Math.abs(grob.boundingBox.max.y - fein.boundingBox.max.y) < 0.06);
});

test('the head stays when a seated figure is coarsened', () => {
  const kopf = new THREE.SphereGeometry(0.12, 32, 24).translate(0, 1.2, 0);
  assert.equal(vergroebere(kopf, 0.05, 1.0).attributes.position.count, vergroebere(kopf, 0.004).attributes.position.count);
  assert.ok(vergroebere(kopf, 0.05).attributes.position.count < vergroebere(kopf, 0.004).attributes.position.count / 2);
});
