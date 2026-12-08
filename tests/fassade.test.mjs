// Prüft den Fassaden-Bausatz modelle/fassade.glb (erzeugt von werkzeuge/blender/fassade.py).
// Die GLB wird ohne Fremdpakete gelesen: 12 Byte Kopf, dann Abschnitte mit Länge + Typ (JSON, BIN).
// Achsen in der GLB: x = Blender-x (außen), y = Blender-z (oben), z = -Blender-y (von außen gesehen nach links).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const PFAD = fileURLToPath(new URL('../modelle/fassade.glb', import.meta.url));

// Kachelmaße der Stile (bw, fh) wie in quelle/texturen.js (STILE).
const MASSE = { ziegel: [2.6, 3.2], sandstein: [3.0, 3.5], glas: [1.6, 3.8], raster: [1.5, 3.6], beton: [3.0, 3.4], deko: [2.2, 3.5] };
const OBERGRENZE = {
  feld_ziegel_a: 70, feld_ziegel_b: 110, feld_sandstein_a: 110, feld_sandstein_b: 150,
  feld_glas_a: 30, feld_glas_b: 30, feld_raster_a: 34, feld_raster_b: 34,
  feld_beton_a: 50, feld_beton_b: 70, feld_deko_a: 90, feld_deko_b: 120,
  gesims_a: 90, gesims_b: 24, dachklima: 450, luefter: 220,
};
const ARTEN = ['kachel', 'stein', 'metall', 'matt', 'ton'];

function liesGlb(pfad) {
  const d = fs.readFileSync(pfad);
  assert.equal(d.readUInt32LE(0), 0x46546c67, 'kein glTF-Kopf');
  assert.equal(d.readUInt32LE(4), 2, 'glTF-Fassung 2 erwartet');
  assert.equal(d.readUInt32LE(8), d.length, 'Längenangabe im Kopf stimmt nicht');
  let json = null, bin = null, o = 12;
  while (o < d.length) {
    const laenge = d.readUInt32LE(o), typ = d.readUInt32LE(o + 4), teil = d.subarray(o + 8, o + 8 + laenge);
    if (typ === 0x4e4f534a) json = JSON.parse(teil.toString('utf8'));
    else if (typ === 0x004e4942) bin = teil;
    o += 8 + laenge;
  }
  assert.ok(json && bin, 'JSON- oder Binärteil fehlt');
  return { json, bin };
}

const { json: G, bin: BIN } = liesGlb(PFAD);
const KOMP = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const LESER = { 5126: ['readFloatLE', 4], 5125: ['readUInt32LE', 4], 5123: ['readUInt16LE', 2], 5121: ['readUInt8', 1] };

// Liest einen Accessor als Liste von Zahlenfeldern (immer aus dem Binärteil, ohne sich auf min/max zu verlassen).
function lies(nr) {
  const a = G.accessors[nr], bv = G.bufferViews[a.bufferView], n = KOMP[a.type], [fn, gr] = LESER[a.componentType];
  const schritt = bv.byteStride || n * gr, start = (bv.byteOffset || 0) + (a.byteOffset || 0), out = [];
  for (let k = 0; k < a.count; k++) {
    const e = [];
    for (let c = 0; c < n; c++) e.push(BIN[fn](start + k * schritt + c * gr));
    out.push(e);
  }
  return out;
}
const grenzen = (liste, c) => liste.reduce(([lo, hi], e) => [Math.min(lo, e[c]), Math.max(hi, e[c])], [Infinity, -Infinity]);

// Knoten nach Namen; je Modell die Teile (Primitives) mit Art, Dreiecken und Eckdaten.
const KNOTEN = Object.fromEntries(G.nodes.filter((k) => k.mesh !== undefined).map((k) => [k.name, k]));
function teile(name) {
  return G.meshes[KNOTEN[name].mesh].primitives.map((p) => {
    const pos = lies(p.attributes.POSITION);
    const idx = p.indices !== undefined ? lies(p.indices).map((e) => e[0]) : pos.map((_, k) => k);
    return {
      material: G.materials[p.material].name, modus: p.mode ?? 4, pos, idx,
      normal: p.attributes.NORMAL !== undefined ? lies(p.attributes.NORMAL) : null,
      uv: p.attributes.TEXCOORD_0 !== undefined ? lies(p.attributes.TEXCOORD_0) : null,
      uvAccessor: p.attributes.TEXCOORD_0 !== undefined ? G.accessors[p.attributes.TEXCOORD_0] : null,
    };
  });
}
const FELDER = Object.keys(OBERGRENZE).filter((n) => n.startsWith('feld_'));
const masse = (name) => MASSE[name.split('_')[1]];

test('alle 16 Modelle sind als Knoten vorhanden, ohne Verschiebung oder Drehung', () => {
  assert.equal(Object.keys(OBERGRENZE).length, 16);
  for (const name in OBERGRENZE) {
    const k = KNOTEN[name];
    assert.ok(k, `Knoten ${name} fehlt`);
    for (const f of ['translation', 'rotation', 'scale', 'matrix']) assert.equal(k[f], undefined, `${name}: Knoten hat ${f}, der Ursprung muss bei 0 liegen`);
  }
});

test('Dreieckszahl je Modell bleibt unter der Obergrenze', () => {
  for (const name in OBERGRENZE) {
    let n = 0;
    for (const t of teile(name)) {
      assert.equal(t.modus, 4, `${name}: nur Dreieckslisten`);
      assert.equal(t.idx.length % 3, 0);
      n += t.idx.length / 3;
    }
    assert.ok(n > 0 && n <= OBERGRENZE[name], `${name}: ${n} Dreiecke, erlaubt ${OBERGRENZE[name]}`);
  }
});

test('Materialnamen heißen <art>_<rrggbb>, Gesimse sind ton_ffffff, keine Texturen eingebettet', () => {
  assert.equal(G.images, undefined);
  assert.equal(G.textures, undefined);
  for (const name in OBERGRENZE) {
    for (const t of teile(name)) {
      const m = /^([a-z]+)_([0-9a-f]{6})$/.exec(t.material);
      assert.ok(m && ARTEN.includes(m[1]), `${name}: Materialname ${t.material}`);
      if (m[1] === 'kachel') assert.equal(t.material, 'kachel_ffffff');
      if (name.startsWith('gesims')) assert.equal(t.material, 'ton_ffffff');
    }
  }
  for (const name of FELDER) assert.ok(teile(name).some((t) => t.material === 'kachel_ffffff'), `${name}: keine Kachelflächen`);
});

test('Kachelflächen haben UVs im Bereich 0..1', () => {
  for (const name of FELDER) {
    for (const t of teile(name)) {
      if (!t.material.startsWith('kachel')) continue;
      assert.ok(t.uv, `${name}: Kachelteil ohne TEXCOORD_0`);
      for (const c of [0, 1]) {
        const [lo, hi] = grenzen(t.uv, c);
        assert.ok(lo >= -0.001 && hi <= 1.001, `${name}: UV ${'uv'[c]} reicht von ${lo} bis ${hi}`);
        const a = t.uvAccessor;      // falls der Exporter min/max mitschreibt, müssen sie dazu passen
        if (a.min && a.max) assert.ok(a.min[c] >= -0.001 && a.max[c] <= 1.001, `${name}: Accessor-Grenzen der UV`);
      }
    }
  }
});

test('Felder bleiben in ihren Grenzen: Breite +-bw/2, Höhe 0..fh, Tiefe -0.6..0.35', () => {
  for (const name of FELDER) {
    const [bw, fh] = masse(name);
    let x = [Infinity, -Infinity], y = [Infinity, -Infinity], z = [Infinity, -Infinity];
    for (const t of teile(name)) {
      const gx = grenzen(t.pos, 0), gy = grenzen(t.pos, 1), gz = grenzen(t.pos, 2);
      x = [Math.min(x[0], gx[0]), Math.max(x[1], gx[1])]; y = [Math.min(y[0], gy[0]), Math.max(y[1], gy[1])]; z = [Math.min(z[0], gz[0]), Math.max(z[1], gz[1])];
    }
    assert.ok(z[0] >= -bw / 2 - 0.001 && z[1] <= bw / 2 + 0.001, `${name}: seitlich ${z}`);
    assert.ok(y[0] >= -0.001 && y[1] <= fh + 0.001, `${name}: Höhe ${y}`);
    assert.ok(x[0] >= -0.6 - 0.001 && x[1] <= 0.35 + 0.001, `${name}: Tiefe ${x}`);
    // Das Feld füllt seine Kachel ganz aus (sonst blieben beim Kacheln Lücken).
    assert.ok(Math.abs(z[0] + bw / 2) < 0.001 && Math.abs(z[1] - bw / 2) < 0.001, `${name}: reicht seitlich nicht bis zum Rand`);
    assert.ok(Math.abs(y[0]) < 0.001 && Math.abs(y[1] - fh) < 0.001, `${name}: reicht nicht von 0 bis fh`);
  }
});

test('Gesimse sind genau 1 m breit, Oberkante bei 0; Dachtechnik steht auf dem Boden', () => {
  const box = (name) => {
    const b = [[Infinity, -Infinity], [Infinity, -Infinity], [Infinity, -Infinity]];
    for (const t of teile(name)) for (const c of [0, 1, 2]) { const g = grenzen(t.pos, c); b[c] = [Math.min(b[c][0], g[0]), Math.max(b[c][1], g[1])]; }
    return b;
  };
  const nah = (a, b, tol = 0.002) => Math.abs(a - b) <= tol;
  const ga = box('gesims_a'), gb = box('gesims_b');
  for (const g of [ga, gb]) assert.ok(nah(g[2][0], -0.5) && nah(g[2][1], 0.5) && nah(g[1][1], 0) && nah(g[0][0], 0));
  assert.ok(nah(ga[1][0], -0.9) && nah(ga[0][1], 0.45), 'gesims_a: 0.9 hoch, 0.45 Ausladung');
  assert.ok(nah(gb[1][0], -0.35) && nah(gb[0][1], 0.18), 'gesims_b: 0.35 hoch, 0.18 Ausladung');
  const k = box('dachklima'), l = box('luefter');
  assert.ok(nah(k[1][0], 0) && nah(k[1][1], 1.4, 0.05) && nah(k[0][1] - k[0][0], 2.4, 0.1) && nah(k[2][1] - k[2][0], 1.6, 0.2), `dachklima: ${JSON.stringify(k)}`);
  assert.ok(nah(l[1][0], 0) && nah(l[1][1], 0.7, 0.05), `luefter: ${JSON.stringify(l)}`);
});

test('UV = Kachelkoordinate: Vorderflächen der _a-Felder tragen u = (bw/2 - z)/bw, v = y/fh', () => {
  for (const name of FELDER.filter((n) => n.endsWith('_a'))) {
    const [bw, fh] = masse(name);
    let n = 0;
    for (const t of teile(name)) {
      if (!t.material.startsWith('kachel')) continue;
      for (let k = 0; k < t.pos.length; k++) {
        if (t.normal[k][0] < 0.99) continue;      // nur Flächen, die genau nach außen zeigen
        const u = (bw / 2 - t.pos[k][2]) / bw, v = t.pos[k][1] / fh;
        assert.ok(Math.abs(t.uv[k][0] - u) < 1e-3 && Math.abs(t.uv[k][1] - v) < 1e-3,
          `${name}: Ecke ${t.pos[k]} hat UV ${t.uv[k]}, erwartet ${[u, v]}`);
        n++;
      }
    }
    assert.ok(n >= 8, `${name}: zu wenige Vorderflächen geprüft`);
  }
});

// feld_beton_b ist ausgenommen: seine Pfeiler sind rundum geschlossen, weil das Spiel _a und _b feldweise mischt
// (PFEILER_GESCHLOSSEN in fassade.py) – dort liegen Flanken und Enden der Pfeiler auf den Feldrändern.
test('Felder haben keine Rückseiten und keine Flächen auf den seitlichen und unteren Rändern', () => {
  for (const name of FELDER) {
    const [bw] = masse(name);
    for (const t of teile(name)) {
      if (t.material.startsWith('kachel')) for (const nrm of t.normal) assert.ok(nrm[0] > -0.001, `${name}: Kachelfläche zeigt ins Haus`);
      if (name === 'feld_beton_b') continue;
      for (let k = 0; k < t.idx.length; k += 3) {
        const e = [t.pos[t.idx[k]], t.pos[t.idx[k + 1]], t.pos[t.idx[k + 2]]];
        for (const rand of [-bw / 2, bw / 2]) assert.ok(!e.every((p) => Math.abs(p[2] - rand) < 1e-4), `${name}: Fläche liegt auf dem Seitenrand`);
        assert.ok(!e.every((p) => Math.abs(p[1]) < 1e-4), `${name}: Fläche liegt auf dem unteren Rand`);
      }
    }
  }
});
