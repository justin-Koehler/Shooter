// modelle.paket (werkzeuge/paket.mjs) muss dieselben Modelle enthalten wie modelle/*.glb: Knoten, Lagen, Stoffe, Größe, Dreiecke.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { ladeGlb } from '../quelle/modelle.js';
import { lesePaket } from '../quelle/paket.js';
import INFO, { HELDEN } from '../quelle/_paket.js';
const gz = fs.readFileSync(new URL('../modelle.paket', import.meta.url));
const gz2 = fs.readFileSync(new URL('../helden.paket', import.meta.url));
const P = { ...lesePaket(new Uint8Array(zlib.gunzipSync(gz))), ...lesePaket(new Uint8Array(zlib.gunzipSync(gz2))) };
const dateien = fs.readdirSync(new URL('../modelle/', import.meta.url)).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4)).sort();

const flaeche = (g) => { const p = g.attributes.position; let a = 0; for (let i = 0; i < p.count; i += 3) { const u = [0, 1, 2].map((k) => p.getComponent(i + 1, k) - p.getComponent(i, k)), v = [0, 1, 2].map((k) => p.getComponent(i + 2, k) - p.getComponent(i, k)); a += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; } return a; };
// Figuren mit Skelett: gleiche Knochen an gleicher Stelle, gleiche Netze, Formen und Dreiecke
const gestalt = (m) => { const K = {}, N = {}; m.haut.updateMatrixWorld(true); m.haut.traverse((o) => { if (o.isBone) { const e = o.matrixWorld.elements; K[o.name] = [e[12], e[13], e[14]]; } if (o.isSkinnedMesh) N[o.userData.fern ? 'fern' : 'nah'] = [o.geometry.index.count / 3, Object.keys(o.morphTargetDictionary || {}).join()]; }); return { K, N }; };
function vergleiche(a, b, wo) {
  if (a.haut) {
    const A = gestalt(a), B = gestalt(b); assert.deepEqual(Object.keys(B.K).sort(), Object.keys(A.K).sort(), wo + ': Knochen'); for (const n in A.K) A.K[n].forEach((x, i) => assert.ok(Math.abs(x - B.K[n][i]) < 0.002, `${wo}: ${n}`));
    for (const n of ['nah', 'fern']) { assert.ok(Math.abs(A.N[n][0] - B.N[n][0]) <= 0.01 * A.N[n][0], `${wo}: Dreiecke ${n}`); assert.equal(B.N[n][1], A.N[n][1], wo + ': Mimik'); } return;
  }
  assert.ok(a.pos.distanceTo(b.pos) < 0.002, wo + ': Lage');
  assert.ok(Math.abs(a.quat.dot(b.quat)) > 0.99999, wo + ': Drehung');
  assert.deepEqual(b.teile.map((t) => t.art).sort(), a.teile.map((t) => t.art).sort(), wo + ': Stoffe');
  for (const t of a.teile) {
    const u = b.teile.find((x) => x.art === t.art), A = t.geo, B = u.geo;
    for (const k of ['min', 'max']) assert.ok(A.boundingBox[k].distanceTo(B.boundingBox[k]) < 0.01, `${wo}/${t.art}: Größe ${A.boundingBox[k].distanceTo(B.boundingBox[k])}`);
    const fa = flaeche(A), fb = flaeche(B);
    assert.ok(Math.abs(fa - fb) <= 0.005 * fa + 0.002, `${wo}/${t.art}: Fläche ${fa} ${fb}`);   // nur entartete Dreiecke dürfen fehlen
    const uv = (g) => { const q = g.attributes.uv; let m = [Infinity, Infinity, -Infinity, -Infinity]; for (let i = 0; i < q.count; i++) m = [Math.min(m[0], q.getX(i)), Math.min(m[1], q.getY(i)), Math.max(m[2], q.getX(i)), Math.max(m[3], q.getY(i))]; return m; };
    const ua = uv(A), ub = uv(B);
    ua.forEach((x, i) => assert.ok(Math.abs(x - ub[i]) < 0.01, `${wo}/${t.art}: Texturlage ${ua} ${ub}`));
  }
  assert.deepEqual(Object.keys(b.kinder).sort(), Object.keys(a.kinder).sort(), wo + ': Kinder');
  for (const n in a.kinder) vergleiche(a.kinder[n], b.kinder[n], wo + '/' + n);
}

test('das Paket gehört zum Code und enthält jedes Modell', () => {
  assert.equal(gz.length, INFO.groesse, 'npm run bauen vergessen?'); assert.equal(gz2.length, HELDEN.groesse, 'npm run bauen vergessen?');
  assert.deepEqual(Object.keys(P).sort(), [...dateien, 'figuren', 'button'].sort()); assert.ok(Buffer.from(P.figuren).equals(fs.readFileSync(new URL('../modelle/figuren.fig', import.meta.url))));
});
for (const n of dateien) test('Paket gleicht der Quelle: ' + n, async () => {
  const A = await ladeGlb(new Uint8Array(fs.readFileSync(new URL(`../modelle/${n}.glb`, import.meta.url)))), B = await ladeGlb(P[n]);
  assert.deepEqual(Object.keys(B).sort(), Object.keys(A).sort());
  for (const w in A) vergleiche(A[w], B[w], n + ':' + w);
});

test('Figuren (.fig) kommen Byte für Byte aus dem Paket zurück', () => {
  const fig = fs.readdirSync(new URL('../modelle/', import.meta.url)).filter((f) => f.endsWith('.fig'));
  assert.ok(fig.length >= 2);
  for (const f of fig) assert.ok(Buffer.from(P[f.slice(0, -4)]).equals(fs.readFileSync(new URL('../modelle/' + f, import.meta.url))), f);
});
