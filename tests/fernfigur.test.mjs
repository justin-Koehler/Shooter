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
