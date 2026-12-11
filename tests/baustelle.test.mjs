// Prüft modelle/baustelle.glb (werkzeuge/blender/baustelle*.py): the prologue's site, its parts and the worker robots.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { ladeGlb, flach } from '../quelle/modelle.js';

const M = await ladeGlb(new Uint8Array(fs.readFileSync(new URL('../modelle/baustelle.glb', import.meta.url))));
const dreiecke = (m) => m.teile.reduce((n, t) => n + t.geo.attributes.position.count / 3, 0) + Object.values(m.kinder).reduce((n, k) => n + dreiecke(k), 0);
const namen = (m, out = []) => { for (const n in m.kinder) { out.push(n.replace(/\.\d+$/, '')); namen(m.kinder[n], out); } return out; };
const hoehe = (m) => { const b = new THREE.Box3(); for (const t of flach(m)) { t.geo.computeBoundingBox(); b.union(t.geo.boundingBox); } return b.max.y - b.min.y; };
const ROBOTER = ['bauroboter', 'traegerroboter', 'schweissroboter', 'abrissroboter'];

test('baustelle.glb: all pieces, triangles in budget', () => {
  for (const n of ['zaun', 'zaun_banner', 'eingang', 'bauwagen', 'kaffee', 'geruest', 'buehne', 'traeger', 'kabeltrommel', 'pylon', 'bake', 'dixi',
    'schubkarre', 'kiste', 'mischer', 'kran', 'lichtmast', 'werkbank', 'palette', 'rohre', 'stromkasten', 'sandhaufen', 'schild']) {
    assert.ok(M[n], n);
    assert.ok(dreiecke(M[n]) < 7000, `${n}: ${dreiecke(M[n])}`);
  }
  for (const r of ROBOTER) assert.ok(M[r] && dreiecke(M[r]) > 1000 && dreiecke(M[r]) < 6500, `${r}: ${M[r] && dreiecke(M[r])}`);
});

test('baustelle.glb: parts the game moves', () => {
  for (const r of ROBOTER) for (const g of ['kopf', 'visier', 'arm_l', 'arm_r', 'bein_l', 'bein_r']) assert.ok(namen(M[r]).includes(g), `${r}: ${g}`);
  assert.ok(M.kran.kinder.ausleger && M.mischer.kinder.trommel && M.mischer.kinder.knopf && M.kaffee.kinder.tasse);
  // front +x like the legion: the left arm is on the left (Blender +y = three -z), the visor in front
  for (const r of ROBOTER) {
    const k = Object.keys(M[r].kinder), l = M[r].kinder[k.find((n) => /^arm_l/.test(n))];
    assert.ok(l.pos.z < 0, `${r}: arm_l left`);
  }
});

test('baustelle.glb: the demolition unit is about 1.5x a worker', () => {
  const h = hoehe(M.abrissroboter), w = hoehe(M.schweissroboter);
  assert.ok(w > 1.9 && w < 2.6, `worker ${w}`);
  assert.ok(h / w > 1.3 && h / w < 1.7, `ratio ${h / w}`);
});
