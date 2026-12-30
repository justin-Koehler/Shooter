// Prüft modelle/waffe.glb (Blaster und Hände der Ich-Sicht) – liest nur den JSON-Teil der GLB-Datei, ohne Fremdpakete.
// Achsen im GLB: glTF-x = Blender-x (Laufrichtung), glTF-y = Blender-z (oben), glTF-z = −Blender-y (rechts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const datei = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'modelle', 'waffe.glb');

function liesGlb(pfad) {
  const d = fs.readFileSync(pfad);
  assert.equal(d.toString('latin1', 0, 4), 'glTF', 'GLB-Kennung');
  assert.equal(d.readUInt32LE(4), 2, 'glTF-Version');
  assert.equal(d.readUInt32LE(8), d.length, 'Länge im Kopf');
  const laenge = d.readUInt32LE(12);
  assert.equal(d.toString('latin1', 16, 20), 'JSON', 'erster Chunk ist JSON');
  return JSON.parse(d.toString('utf8', 20, 20 + laenge));
}

const g = liesGlb(datei);
const knoten = (name) => {
  const k = g.nodes.filter((n) => n.name === name);
  assert.equal(k.length, 1, 'genau ein Knoten ' + name);
  return k[0];
};
const kinder = (n) => (n.children || []).map((i) => g.nodes[i]);
const kind = (n, name) => kinder(n).find((k) => k.name === name);
const ort = (n) => n.translation || [0, 0, 0];

function dreiecke(n) {
  let z = 0;
  if (n.mesh !== undefined) {
    for (const p of g.meshes[n.mesh].primitives) {
      assert.ok(p.mode === undefined || p.mode === 4, 'nur Dreiecke');
      z += g.accessors[p.indices !== undefined ? p.indices : p.attributes.POSITION].count / 3;
    }
  }
  for (const k of kinder(n)) z += dreiecke(k);
  return z;
}

// Ausdehnung samt Kindern; Knoten tragen nur Verschiebungen (das prüft der erste Test).
function grenzen(n, basis = [0, 0, 0], b = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] }) {
  const o = ort(n).map((v, i) => v + basis[i]);
  if (n.mesh !== undefined) {
    for (const p of g.meshes[n.mesh].primitives) {
      const a = g.accessors[p.attributes.POSITION];
      for (let i = 0; i < 3; i++) { b.min[i] = Math.min(b.min[i], a.min[i] + o[i]); b.max[i] = Math.max(b.max[i], a.max[i] + o[i]); }
    }
  }
  for (const k of kinder(n)) grenzen(k, o, b);
  return b;
}

const materialien = (n) => g.meshes[n.mesh].primitives.map((p) => g.materials[p.material].name);

test('Blaster und beide Hände sind als Modelle auf oberster Ebene vorhanden', () => {
  const oben = g.scenes[g.scene || 0].nodes.map((i) => g.nodes[i].name).sort();
  assert.deepEqual(oben, ['blaster', 'hand_l', 'hand_r']);
  for (const n of g.nodes) {
    assert.ok(!n.rotation && !n.scale && !n.matrix, n.name + ' trägt nur eine Verschiebung');
  }
  for (const name of ['blaster', 'hand_r', 'hand_l']) {
    const n = knoten(name);
    assert.ok(n.mesh !== undefined, name + ' hat ein Netz');
    assert.deepEqual(ort(n), [0, 0, 0], name + ' sitzt am gemeinsamen Ursprung (Mitte des Griffs)');
  }
});

test('Gewehr hat alle Kinder, die das Spiel bewegt oder leuchten lässt; Zelle 0 sitzt vorn', () => {
  const b = knoten('blaster');
  assert.deepEqual(kinder(b).map((k) => k.name).sort(), ['bremse', 'glut', 'heiss', 'kern', 'klappe_l1', 'klappe_l2', 'klappe_r1', 'lauf', 'magazin', 'muendung', 'schlitten', 'ventil_0', 'ventil_1', 'ventil_2', 'visier', 'zelle_0', 'zelle_1', 'zelle_2', 'zelle_3', 'zelle_4', 'zelle_5']);
  assert.ok(kind(b, 'heiss').mesh !== undefined, 'hot metal: only these spots glow with heat');
  assert.ok(kind(b, 'glut').mesh !== undefined, 'heat parts');
  assert.ok(kind(b, 'schlitten').mesh !== undefined);
  assert.ok(kind(b, 'kern').mesh !== undefined);
  for (let i = 0; i < 5; i++) assert.ok(ort(kind(b, 'zelle_' + i))[0] > ort(kind(b, 'zelle_' + (i + 1)))[0]);
  assert.ok(ort(kind(b, 'visier'))[1] > ort(kind(b, 'muendung'))[1] + 0.05, 'Visier über dem Lauf');
});

test('muendung ist ein leerer Punkt vorn auf der Laufachse', () => {
  const m = kind(knoten('blaster'), 'muendung');
  assert.equal(m.mesh, undefined, 'kein Netz');
  assert.equal((m.children || []).length, 0);
  const [x, y, z] = ort(m);
  assert.ok(x > 0.6 && x < 0.7, 'glTF-x der Mündung (Spitze des Strahlrohrs): ' + x);
  assert.ok(Math.abs(z) < 1e-6, 'Mündung liegt in der Mittelebene, glTF-z: ' + z);
  assert.ok(y > 0.05 && y < 0.16, 'Mündung liegt über dem Griff, glTF-y: ' + y);
  // Die Mündung sitzt am vorderen Ende des Blasters (höchstens 1 cm dahinter oder davor).
  const b = grenzen(knoten('blaster'));
  assert.ok(Math.abs(b.max[0] - x) < 0.01, 'Mündung am vorderen Ende: ' + x + ' / ' + b.max[0]);
});

test('kern leuchtet: nur Materialien lichtkern_…', () => {
  const namen = materialien(kind(knoten('blaster'), 'kern'));
  assert.ok(namen.length > 0);
  for (const n of namen) assert.match(n, /^lichtkern_[0-9a-f]{6}$/);
});

test('alle Materialnamen haben die Form <art>_<rrggbb>', () => {
  for (const m of g.materials) assert.match(m.name, /^[a-z]+_[0-9a-f]{6}$/);
  const alle = new Set(g.materials.map((m) => m.name));
  for (const n of ['gemalt_fffffe', 'blech_fffffe', 'gummi_fffffe', 'lichtkern_ff6a14', 'lichtglut_ff7a1a', 'matt_fffffe', 'leder_fffffe']) assert.ok(alle.has(n), n + ' fehlt');   // Keramik und Lack, Metall, Gummi, Glutzellen, Glut, Ärmel, Lederhandschuh
});

test('Dreiecksgrenzen', () => {
  const zahl = { blaster: dreiecke(knoten('blaster')), hand_r: dreiecke(knoten('hand_r')), hand_l: dreiecke(knoten('hand_l')) };
  for (const v of Object.values(zahl)) assert.ok(Number.isInteger(v) && v > 300, 'Dreieckszahl ' + v);
  assert.ok(zahl.blaster <= 13000, 'Gewehr samt Kindern: ' + zahl.blaster);
  assert.ok(zahl.hand_r <= 3500, 'hand_r: ' + zahl.hand_r);
  assert.ok(zahl.hand_l <= 3500, 'hand_l: ' + zahl.hand_l);
});

test('Gewehr: Lauf nach +x, Ursprung im Griff, Haltebügel hinten', () => {
  const b = grenzen(knoten('blaster'));
  assert.ok(b.min[0] >= -0.55 && b.min[0] < -0.3, 'hinten (Haltebügel): ' + b.min[0]);
  assert.ok(b.max[0] <= 0.7 && b.max[0] > 0.6, 'vorn: ' + b.max[0]);
  assert.ok(b.max[0] - b.min[0] > 0.9 && b.max[0] - b.min[0] < 1.25, 'Länge');
  assert.ok(b.min[1] < -0.04 && b.max[1] > 0.1 && b.max[1] - b.min[1] < 0.45, 'Höhe: Griff und Kartusche unter, Lauf über dem Ursprung');
  assert.ok(b.min[2] > -0.075 && b.max[2] < 0.075 && b.max[2] - b.min[2] > 0.1, 'breit, aber nicht klobig: ' + b.min[2] + ' ' + b.max[2]);
});

test('Gewehr und Hände tragen ein gemeinsames gemaltes Blatt, nur Leuchtendes bleibt ohne Bild', () => {
  assert.equal(g.images.length, 1);
  for (const m of g.materials) assert.equal(!m.pbrMetallicRoughness.baseColorTexture, m.name.startsWith('licht'), m.name);
  for (const n of ['blaster', 'hand_l', 'hand_r']) for (const p of g.meshes[knoten(n).mesh].primitives) assert.ok(p.attributes.TEXCOORD_0 !== undefined, n);
});

test('Schlitten: Block oben hinten, etwa 10 cm, Ursprung in der Mitte', () => {
  const s = kind(knoten('blaster'), 'schlitten');
  const o = ort(s);
  const a = grenzen(s);
  const laenge = a.max[0] - a.min[0];
  assert.ok(laenge > 0.07 && laenge < 0.14, 'Länge ' + laenge);
  assert.ok(Math.abs((a.max[0] + a.min[0]) / 2 - o[0]) < 0.01, 'Ursprung in der Mitte (x)');
  assert.ok(o[1] > a.min[1] && o[1] < a.max[1], 'Ursprung in der Höhe des Schlittens');
  assert.ok(o[0] < 0 && o[1] > 0.08, 'oben hinten');
  // 3 cm Rücklauf bleiben innerhalb der erlaubten Ausdehnung
  assert.ok(a.min[0] - 0.035 > -0.25);
});

test('Hände: rechter Unterarm nach hinten-unten-rechts, linker nach hinten-unten-links', () => {
  const r = grenzen(knoten('hand_r')), l = grenzen(knoten('hand_l'));
  assert.ok(r.min[0] < -0.3 && r.min[1] < -0.2 && r.max[2] > 0.15, 'rechts: ' + JSON.stringify(r));
  // der linke Unterarm kommt vom Betrachter unten links ins Bild, wie auf dem Konzeptbild
  assert.ok(l.min[1] < -0.2 && l.min[2] < -0.25 && l.min[0] < 0, 'links: ' + JSON.stringify(l));
  // rechte Hand am Griff (um den Ursprung), linke weit vorn am Handschutz (um x = 0,39)
  assert.ok(r.max[0] > 0.03 && r.max[0] < 0.12);
  assert.ok(l.max[0] > 0.38 && l.max[0] < 0.445, 'linke Hand vorn am Handschutz, hinter dem roten Kragen: ' + l.max[0]);
});
