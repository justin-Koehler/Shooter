// Prüft modelle/autos.glb (werkzeuge/blender/autos.py) und den Fuhrpark (quelle/autos.js): sechs Wagen mit sparsamer
// Fassung, Maße wie im Verkehr, Zeichnen in wenigen Stapeln, Kästen gedreht wie die Autos.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { ladeGlb, flach } from '../quelle/modelle.js';
import { Fuhrpark, NAMEN, autoKasten } from '../quelle/autos.js';
import { Verkehr, TYPEN } from '../quelle/verkehr.js';
import { zufall } from '../quelle/zufall.js';

const BYTES = new Uint8Array(fs.readFileSync(new URL('../modelle/autos.glb', import.meta.url)));
const M = await ladeGlb(BYTES);
const masse = (teile) => { const b = new THREE.Box3(); for (const t of teile) b.union(t.geo.boundingBox); return b; };
const dreiecke = (teile) => teile.reduce((n, t) => n + (t.geo.index ? t.geo.index.count : t.geo.attributes.position.count) / 3, 0);

test('autos.glb: sechs Wagen, je mit sparsamer Fassung, Datei klein', () => {
  for (const n of NAMEN) {
    assert.ok(M[n] && M[n + '_lod1'], n);
    const v = dreiecke(flach(M[n])), l = dreiecke(flach(M[n + '_lod1']));
    assert.ok(v > 2000 && v < 7500, `${n}: ${v} Dreiecke`);
    assert.ok(l > 200 && l < 1000 && l < v / 4, `${n}_lod1: ${l} Dreiecke`);
  }
  assert.ok(BYTES.length < 620e3, `${(BYTES.length / 1e3).toFixed(0)} KB`);
});

test('autos.glb: Räder auf dem Boden, Front nach +x, Länge wie im Verkehr', () => {
  for (const n of NAMEN) for (const k of [n, n + '_lod1']) {
    const f = flach(M[k]), b = masse(f), soll = TYPEN.find((t) => t.name === n).len;
    assert.ok(Math.abs(b.min.y) < 0.05, `${k}: Unterkante ${b.min.y.toFixed(3)}`);
    assert.ok(Math.abs(b.max.x - b.min.x - soll) < 0.15, `${k}: Länge ${(b.max.x - b.min.x).toFixed(2)} statt ${soll}`);
    assert.ok(Math.abs(b.max.z + b.min.z) < 0.05, `${k}: nicht mittig`);
    const vorn = masse(f.filter((t) => t.art === 'lichtvorn')), hinten = masse(f.filter((t) => t.art === 'lichthinten'));
    assert.ok(vorn.max.x > 1.5 && vorn.min.x > 0.5 && hinten.max.x < -1, `${k}: Scheinwerfer vorn (+x), Rücklichter hinten`);
  }
});

const szene = () => {
  const scene = new THREE.Scene(), Mt = {};
  for (const a of ['matt', 'metall', 'lack', 'autoglas', 'chrom', 'gummi', 'lichtvorn', 'lichthinten', 'glimm', 'schatten']) Mt[a] = new THREE.MeshBasicMaterial({ vertexColors: true });
  return { scene, Mt };
};
const spur = { pfad: [[0, 0], [200, 0], [200, 4], [0, 4], [0, 0]], halte: [], hg: [], vmax: 9, breit: true };

test('Fuhrpark: alle Autos in einem Stapel je Material, nah voll, fern sparsam, weit weg nichts', () => {
  const { scene, Mt } = szene(), koll = [];
  const parken = NAMEN.filter((n) => n !== 'bus').map((typ, i) => ({ typ, x: i * 8, z: 20, ry: 0, farbe: [0.5, 0.1, 0.1] }));
  parken.push({ typ: 'limo', x: 300, z: 20, ry: 0, farbe: [1, 1, 1] }, { typ: 'taxi', x: 900, z: 20, ry: 0, farbe: [1, 1, 1] });
  const V = new Verkehr([spur], zufall(3), { dichte: 1 });
  const F = new Fuhrpark(scene, M, Mt, parken, V, zufall(4), {}, koll);
  assert.equal(koll.length, parken.length);
  assert.ok(F.stapel.length >= 5 && F.stapel.length <= 6, `${F.stapel.length} Stapel (Zeichenaufrufe)`);
  assert.equal(F.stapel.filter((s) => s.bm.castShadow).length, 3, 'nur Lack, Matt, Metall werfen Schatten');
  assert.ok(F.stapel.every((s) => s.bm.isBatchedMesh && s.bm.instanceCount === F.eintraege.length));
  F.schritt(new THREE.Vector3(0, 2, 20), null, 1 / 60);
  const lack = F.stapel.find((s) => s.art === 'lack'), e = F.eintraege;
  assert.equal(e[0].stufe, 1); assert.equal(e[5].stufe, 2); assert.equal(e[6].stufe, 0);
  assert.equal(lack.bm.getGeometryIdAt(e[0].i), lack.id.limovoll);
  assert.equal(lack.bm.getGeometryIdAt(e[5].i), lack.id.limolod);
  assert.equal(lack.bm.getVisibleAt(e[6].i), false);
  // Farbe: geparkt wie geplant, Taxi gelb
  assert.ok(lack.bm.getColorAt(e[0].i, new THREE.Color()).r > 0.45);
  assert.ok(F.blob.count >= 5);
});

test('Fuhrpark: der Kasten eines schräg geparkten Autos liegt unter dem Auto (auch nach dem Wurf)', () => {
  const { scene, Mt } = szene(), koll = [];
  const ry = 0.6, p = { typ: 'limo', x: 10, z: -5, ry, farbe: [1, 1, 1] };
  const F = new Fuhrpark(scene, M, Mt, [p], new Verkehr([], zufall(1), { dichte: 0 }), zufall(2), {}, koll);
  const b = koll[0], t = F.typ.limo, innen = (b, x, z) => { const rx = x - b.cx, rz = z - b.cz; return Math.abs(rx * b.c + rz * b.s) <= b.hw + 1e-6 && Math.abs(-rx * b.s + rz * b.c) <= b.hd + 1e-6; };
  // Nase und Heck des Modells in der Welt
  const nase = new THREE.Vector3(t.L / 2 - 0.05, 0.5, 0).applyMatrix4(F.eintraege[0].m), heck = new THREE.Vector3(-t.L / 2 + 0.05, 0.5, 0).applyMatrix4(F.eintraege[0].m);
  assert.ok(innen(b, nase.x, nase.z) && innen(b, heck.x, heck.z), 'Nase und Heck im Kasten');
  assert.ok(!innen(b, p.x + Math.cos(ry) * 0.2 + Math.sin(ry) * 1.6, p.z - Math.sin(ry) * 0.2 + Math.cos(ry) * 1.6), 'quer daneben ist frei');
  const raum = { dazu: (k) => koll.push(k) };
  F.wirf(F.eintraege[0], 3, 4, raum);
  for (let i = 0; i < 200 && F.eintraege[0].flug; i++) F.schritt(new THREE.Vector3(0, 2, 0), null, 1 / 30);
  assert.ok(b.aus && koll.length === 2, 'alter Kasten aus, neuer dazu');
  const n = koll[1], m = F.eintraege[0].m;   // liegt auf dem Dach: Nase und Heck wieder im Kasten
  for (const x of [t.L / 2 - 0.05, -t.L / 2 + 0.05]) { const q = new THREE.Vector3(x, 0.5, 0).applyMatrix4(m); assert.ok(innen(n, q.x, q.z), `Ende ${x}`); }
});

test('Fuhrpark: fahrende Autos geben gedrehte Kästen in Spielernähe', () => {
  const { scene, Mt } = szene();
  const V = new Verkehr([spur], zufall(5), { dichte: 1 });
  const F = new Fuhrpark(scene, M, Mt, [], V, zufall(6), {}, []);
  const a = V.autos[0], o = V.ort(a);
  F.schritt(new THREE.Vector3(o.x, 2, o.z), { x: o.x, z: o.z }, 1 / 60);
  const k = F.kaesten.find((b) => Math.hypot(b.cx - o.x, b.cz - o.z) < 0.01);
  assert.ok(k && k.auto && Math.abs(k.hw * 2 - a.len) < 0.01);
  assert.ok(Math.abs(Math.atan2(k.s, k.c) - Math.atan2(o.dz, o.dx)) < 1e-6, 'Kasten in Fahrtrichtung');
  // Straße räumen: was weiter als 200 m weg ist, verschwindet gleich; was nah ist, fährt erst weg
  V.raeumen = true;
  F.schritt(new THREE.Vector3(o.x, 2, o.z), null, 1 / 60);
  assert.ok(!a.weg && V.autos.some((c) => c.weg) === V.autos.some((c) => Math.hypot(V.ort(c).x - o.x, V.ort(c).z - o.z) > 200));
});

test('Fuhrpark: beim Räumen gehen Autos außer Sicht (Blickfeld aus fov und aspect) schon ab 20 m, die vor der Kamera fahren weiter', () => {
  const { scene, Mt } = szene();
  const V = new Verkehr([spur], zufall(5), { dichte: 1 });
  const F = new Fuhrpark(scene, M, Mt, [], V, zufall(6), {}, []);
  const kam = new THREE.PerspectiveCamera(70, 16 / 9, 0.1, 1000);
  kam.position.set(100, 2, 2); kam.lookAt(200, 1, 2); kam.updateMatrixWorld();
  V.raeumen = true;
  F.schritt(kam, null, 1 / 60);
  let hinten = 0, vorn = 0;
  for (const c of V.autos) {
    const o = V.ort(c), dx = o.x - 100, d = Math.hypot(dx, o.z - 2);
    if (d > 21 && dx < 0) { hinten++; assert.ok(c.weg, `hinten bei x ${o.x.toFixed(0)}: weg`); }
    if (d < 19 || dx > 0.4 * d) { vorn++; assert.ok(!c.weg, `vorn bei x ${o.x.toFixed(0)}: bleibt`); }
  }
  assert.ok(hinten > 0 && vorn > 0, `${hinten} hinten, ${vorn} vorn`);
});

test('autoKasten: dreh = −ry (Modell-Front +x)', () => {
  const t = { L: 4, B: 2, H: 1.5 }, b = autoKasten(0, 0, t, Math.PI / 2);   // ry = 90°: Front zeigt nach −z
  assert.ok(Math.abs(b.c) < 1e-9 && Math.abs(b.s + 1) < 1e-9);
});
