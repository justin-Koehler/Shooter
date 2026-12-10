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
  const MAX = { laeufer: 7000, brecher: 8000, spaeher: 2000, krabbler: 900, skyhook: 24000, skyhook_fern: 9500, riese: 16000 };
  for (const [n, max] of Object.entries(MAX)) {
    assert.ok(M[n], n);
    const d = dreiecke(M[n]);
    assert.ok(d > 100 && d < max, `${n}: ${d} Dreiecke`);
  }
  assert.ok(BYTES.length < 2.3e6, `${(BYTES.length / 1e6).toFixed(2)} MB`);
});

test('legion.glb: Gelenke wie die alten Roboter (kampfbild.js bewegt sie)', () => {
  const GLIEDER = ['rumpf', 'kopf', 'arm_l', 'arm_r', 'unterarm_l', 'unterarm_r', 'bein_l', 'bein_r', 'schenkel_l', 'schenkel_r'];
  for (const r of ['laeufer', 'brecher']) for (const g of GLIEDER) assert.ok(namen(M[r]).includes(g), `${r}: ${g}`);
  assert.ok(M.laeufer.kinder.rumpf.kinder.arm_r.kinder.unterarm_r.kinder.muendung, 'Läufer: Mündung am rechten Unterarm');
  for (const g of ['auge', 'rotor_l', 'rotor_r', 'muendung']) assert.ok(M.spaeher.kinder[g], `spaeher: ${g}`);
  for (const g of ['satz_a', 'satz_b', 'auge']) assert.ok(M.krabbler.kinder[g], `krabbler: ${g}`);
  for (const g of ['la', 'ra', 'kern', 'licht_a']) assert.ok(M.riese.kinder[g], `riese: ${g}`);
  assert.ok(M.riese.kinder.ra.kinder.licht_b, 'riese: Warnlicht am Kranarm');
  // linke Teile liegen links (Blender +y = three -z)
  assert.ok(M.laeufer.kinder.rumpf.kinder.arm_l.pos.z < 0 && M.brecher.kinder.rumpf.kinder.arm_l.pos.z < 0);
});

test('legion.glb: Größen passen zum Spiel', () => {
  const hoehe = (m) => { const b = new THREE.Box3(); for (const t of ausModell(m)) { t.computeBoundingBox(); if (t.attributes.position) b.union(t.boundingBox); } return b; };
  const L = hoehe(M.laeufer), B = hoehe(M.brecher), S = hoehe(M.skyhook);
  assert.ok(L.max.y > 1.8 && L.max.y < 2.0 && L.min.y > -0.05, 'Läufer 1.9 m');
  assert.ok(B.max.y > 2.3 && B.max.y < 2.8, 'Brecher 2.5 m');
  assert.ok(S.max.z - S.min.z > 8 && S.max.z - S.min.z < 10 && S.min.z < -4.5, 'Skyhook 9 m lang, vorn -z');
});

test('Flotte und Schwarm bauen aus den Modellen', () => {
  const scene = new THREE.Scene();
  const f = new Flotte(scene, M);
  const k = f.arten.skyhook[0].geometry;
  assert.ok(k.attributes.position.count / 3 < 9000 && k.attributes.color, 'Flotten-Skyhook schlank und farbig');
  const s = new Schwarmbild(scene, 10, false, M.krabbler);
  assert.ok(s.koerper.geometry.attributes.color && s.a.geometry.attributes.position.count > 30 && s.auge.geometry.attributes.position.count > 3);
});
