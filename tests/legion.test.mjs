// Prüft modelle/legion.glb (werkzeuge/blender/legion.py): die Entwürfe als Spielmodelle.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { ladeGlb } from '../quelle/modelle.js';
import { ausModell, Flotte } from '../quelle/flotte.js';
import { Schwarmbild } from '../quelle/schwarmbild.js';

const BYTES = new Uint8Array(fs.readFileSync(new URL('../modelle/legion.glb', import.meta.url)));
const M = await ladeGlb(BYTES);
const dreiecke = (m) => m.teile.reduce((n, t) => n + (t.geo.index ? t.geo.index.count : t.geo.attributes.position.count) / 3, 0)
  + Object.values(m.kinder).reduce((n, k) => n + dreiecke(k), 0);
const namen = (m, out = []) => { for (const n in m.kinder) { out.push(n); namen(m.kinder[n], out); } return out; };

test('legion.glb: alle Modelle, Dreiecke im Rahmen, Datei klein', () => {
  const MAX = { skyhook: 24000, skyhook_fern: 9500 };
  for (const [n, max] of Object.entries(MAX)) {
    assert.ok(M[n], n);
    const d = dreiecke(M[n]);
    assert.ok(d > 100 && d < max, `${n}: ${d} Dreiecke`);
  }
  assert.ok(BYTES.length < 2.3e6, `${(BYTES.length / 1e6).toFixed(2)} MB`);
});

test('legion.glb: Größen passen zum Spiel', () => {
  const hoehe = (m) => { const b = new THREE.Box3(); for (const t of ausModell(m)) { t.computeBoundingBox(); if (t.attributes.position) b.union(t.boundingBox); } return b; };
  const S = hoehe(M.skyhook);
  assert.ok(S.max.z - S.min.z > 8 && S.max.z - S.min.z < 10 && S.min.z < -4.5, 'Skyhook 9 m lang, vorn -z');
});

test('Flotte und Schwarm bauen aus den Modellen', () => {
  const scene = new THREE.Scene();
  const f = new Flotte(scene, M);
  const k = f.arten.skyhook[0].geometry;
  assert.ok(k.attributes.position.count / 3 < 9000 && k.attributes.color, 'Flotten-Skyhook schlank und farbig');
  const s = new Schwarmbild(scene, 10, false);
  assert.ok(s.koerper.geometry.attributes.color && s.a.geometry.attributes.position.count > 30 && s.auge.geometry.attributes.position.count > 3);
});
