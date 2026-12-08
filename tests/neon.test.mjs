// Prüft modelle/neon.glb (Neonröhren-Schilder aus werkzeuge/blender/neon.py) ohne Fremdpakete:
// Der JSON-Teil der GLB-Datei wird von Hand gelesen (12 Byte Kopf, dann Abschnitt mit Länge + Typ "JSON").
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const PFAD = fileURLToPath(new URL('../modelle/neon.glb', import.meta.url));
const WAND = ['neon_open', 'neon_bar', 'neon_pizza', 'neon_diner', 'neon_kaffee', 'neon_pfeil', 'neon_musik', 'neon_nudeln', 'neon_tattoo', 'neon_herz'];
const QUER = ['neon_hotel_quer', 'neon_24h_quer'];
const ALLE = [...WAND, ...QUER];
const MAX_DREIECKE = 5000, MAX_BYTES = 900 * 1000;

function leseGlb(pfad) {
  const b = fs.readFileSync(pfad);
  assert.equal(b.readUInt32LE(0), 0x46546c67, 'Kennung "glTF"');
  assert.equal(b.readUInt32LE(4), 2, 'glTF-Fassung 2');
  assert.equal(b.readUInt32LE(8), b.length, 'Längenangabe im Kopf stimmt');
  const laenge = b.readUInt32LE(12);
  assert.equal(b.readUInt32LE(16), 0x4e4f534a, 'erster Abschnitt ist JSON');
  return { bytes: b.length, json: JSON.parse(b.subarray(20, 20 + laenge).toString('utf8')) };
}

const { bytes, json } = leseGlb(PFAD);
const wurzeln = json.scenes[json.scene ?? 0].nodes.map((i) => json.nodes[i]);
const knoten = (name) => json.nodes.find((n) => n.name === name);

// Alle Flächenstücke (Primitives) eines Schildes samt Kind-Objekten, mit Grenzen in glTF-Koordinaten des Schildes.
function teile(name) {
  const out = [];
  const geh = (n, versatz) => {
    assert.ok(!n.rotation || n.rotation.every((v, i) => Math.abs(v - (i === 3 ? 1 : 0)) < 1e-6), `${n.name}: keine Drehung am Knoten`);
    assert.ok(!n.scale || n.scale.every((v) => Math.abs(v - 1) < 1e-6), `${n.name}: Skalierung 1`);
    assert.ok(!n.matrix, `${n.name}: keine Matrix am Knoten`);
    const t = (n.translation || [0, 0, 0]).map((v, i) => v + versatz[i]);
    if (n.mesh !== undefined) {
      for (const p of json.meshes[n.mesh].primitives) {
        const pos = json.accessors[p.attributes.POSITION];
        assert.ok(p.mode === undefined || p.mode === 4, `${n.name}: Dreiecke`);
        out.push({
          knoten: n.name,
          material: json.materials[p.material].name,
          dreiecke: json.accessors[p.indices].count / 3,
          min: pos.min.map((v, i) => v + t[i]),
          max: pos.max.map((v, i) => v + t[i]),
          normalen: p.attributes.NORMAL !== undefined,
        });
      }
    }
    for (const k of n.children || []) geh(json.nodes[k], t);
  };
  geh(knoten(name), [0, 0, 0]);
  return out;
}

const grenzen = (liste) => ({
  min: [0, 1, 2].map((i) => Math.min(...liste.map((p) => p.min[i]))),
  max: [0, 1, 2].map((i) => Math.max(...liste.map((p) => p.max[i]))),
});
const istNeon = (p) => /^lichtneon_[0-9a-f]{6}$/.test(p.material);
const istTraeger = (p) => /^(metall|matt)_[0-9a-f]{6}$/.test(p.material);

test('Datei ist höchstens 900 KB groß', () => {
  assert.ok(bytes <= MAX_BYTES, `${bytes} Bytes`);
});

test('alle zwölf Schilder sind da, jedes als eigenes Objekt auf oberster Ebene', () => {
  for (const name of ALLE) assert.ok(knoten(name), `Knoten ${name} fehlt`);
  assert.deepEqual(wurzeln.map((n) => n.name).sort(), [...ALLE].sort());
});

test('neon_pfeil hat die Lauflicht-Kinder stufe1 bis stufe3', () => {
  const kinder = (knoten('neon_pfeil').children || []).map((i) => json.nodes[i]);
  assert.deepEqual(kinder.map((k) => k.name).sort(), ['stufe1', 'stufe2', 'stufe3']);
  for (const k of kinder) {
    const prims = json.meshes[k.mesh].primitives;
    assert.ok(prims.length > 0 && prims.every((p) => /^lichtneon_/.test(json.materials[p.material].name)), `${k.name} besteht nur aus Leuchtröhre`);
  }
});

test('Materialnamen folgen <art>_<rrggbb>', () => {
  for (const m of json.materials) assert.match(m.name, /^[a-z]+_[0-9a-f]{6}$/);
});

for (const name of ALLE) {
  test(`${name}: Röhren und Träger, höchstens ${MAX_DREIECKE} Dreiecke`, () => {
    const t = teile(name);
    assert.ok(t.some(istNeon), 'mindestens ein Teil aus lichtneon_…');
    assert.ok(t.some(istTraeger), 'mindestens ein Teil aus metall_… oder matt_…');
    assert.ok(t.every((p) => istNeon(p) || istTraeger(p)), 'nur Röhren- und Träger-Materialien');
    assert.ok(t.every((p) => p.normalen), 'Normalen vorhanden');
    const n = t.reduce((s, p) => s + p.dreiecke, 0);
    assert.ok(Number.isInteger(n) && n > 300 && n <= MAX_DREIECKE, `${n} Dreiecke`);
  });
}

// Achsen im GLB: glTF-x = Blender-x (Abstand von der Wand), glTF-y = Blender-z (Höhe), glTF-z = −Blender-y.
for (const name of WAND) {
  test(`${name}: liegt flach vor der Wand (x zwischen 0 und 0.25), Röhren vor dem Träger`, () => {
    const t = teile(name), g = grenzen(t);
    assert.ok(g.min[0] >= -1e-4 && g.max[0] <= 0.25 + 1e-4, `x ${g.min[0]} … ${g.max[0]}`);
    assert.ok(g.min[0] < 0.01, 'Halter reichen bis an die Wand');
    const neon = grenzen(t.filter(istNeon)), platte = grenzen(t.filter((p) => /^matt_/.test(p.material)));
    assert.ok(neon.min[0] > 0.04, 'Röhren beginnen vor dem Träger');
    assert.ok(neon.max[0] > 0.08, 'Röhren stehen vor');
    // Ursprung = Schildmitte: Röhren liegen um y = 0 und z = 0 herum
    assert.ok(neon.min[1] < 0 && neon.max[1] > 0 && neon.min[2] < 0 && neon.max[2] > 0, 'Röhren um die Schildmitte');
    assert.ok(platte.max[1] - platte.min[1] < 1.5 && g.max[2] - g.min[2] < 2.6, 'Maße im Rahmen');
  });
}

for (const name of QUER) {
  test(`${name}: ragt quer aus der Wand (x zwischen 0 und 1.6), Röhren auf beiden Seiten`, () => {
    const t = teile(name), g = grenzen(t);
    assert.ok(g.min[0] >= -1e-4 && g.max[0] <= 1.6 + 1e-4, `x ${g.min[0]} … ${g.max[0]}`);
    assert.ok(g.min[0] < 0.01, 'Befestigung an der Wand');
    assert.ok(g.max[2] - g.min[2] < 0.3, 'Schild ist dünn (quer zur Wand)');
    const neon = grenzen(t.filter(istNeon));
    assert.ok(neon.min[0] >= 0.15 - 1e-4, 'Röhren erst ab x = 0.15');
    assert.ok(neon.min[2] < -0.06 && neon.max[2] > 0.06, 'Röhren auf beiden Seiten');
    assert.ok(Math.abs(neon.min[2] + neon.max[2]) < 1e-3, 'beide Seiten gleich weit vor dem Schild');
  });
}

test('neon_pfeil zeigt von außen gesehen nach rechts unten (nicht gespiegelt)', () => {
  // Von außen (Blick nach −x) ist rechts = +Blender-y = −glTF-z. stufe1 ist das Ende, stufe3 die Spitze.
  const mitte = (n) => { const g = grenzen(teile('neon_pfeil').filter((p) => p.knoten === n)); return [0, 1, 2].map((i) => (g.min[i] + g.max[i]) / 2); };
  const a = mitte('stufe1'), b = mitte('stufe2'), c = mitte('stufe3');
  assert.ok(a[2] > b[2] && b[2] > c[2], 'Reihenfolge von links nach rechts: stufe1, stufe2, stufe3');
  assert.ok(c[1] < b[1], 'die Spitze liegt tiefer als das Band davor');
});
