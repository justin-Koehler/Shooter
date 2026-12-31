// Prüft die Kampf-Modelle modelle/kampf.glb (erzeugt von werkzeuge/blender/kampf.py).
// Die GLB wird ohne Fremdpakete gelesen: 12 Byte Kopf, dann Abschnitte mit Länge + Typ (JSON, BIN).
// Achsen in der GLB: x = Blender-x (vorn), y = Blender-z (oben), z = -Blender-y (links ist also -z).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const PFAD = fileURLToPath(new URL('../modelle/kampf.glb', import.meta.url));

// In dieser Folge stehen die Wurzeln in der Szene (siehe unten: Lesefolge und Namen im Spiel).
const MODELLE = ['stoersender', 'sendemast', 'kapsel', 'herz', 'zelle', 'truemmer1', 'truemmer2', 'truemmer3'];
const OBERGRENZE = { stoersender: 1500, sendemast: 2500, kapsel: 2200, herz: 400, zelle: 400, truemmer1: 150, truemmer2: 150, truemmer3: 150 };
// Gesamthöhe in Metern (von, bis)
const HOEHE = { stoersender: [2.0, 2.4], sendemast: [8.5, 9.5], kapsel: [2.8, 3.2], herz: [0.4, 0.6], zelle: [0.4, 0.6] };
const BODENMODELLE = ['stoersender', 'sendemast', 'kapsel'];
const MITTIG = ['herz', 'zelle', 'truemmer1', 'truemmer2', 'truemmer3'];
const EINZELN = MODELLE;
// Leuchtstoffe, die das Spiel am Namen erkennt
const LEUCHTET = { stoersender: 'lichtsender_ff7a1a', sendemast: 'lichtsender_ff2a1a', kapsel: 'lichtkapsel_ff7a1a', herz: 'lichtheil_3dff8a', zelle: 'lichtzelle_3fd0ff' };

function liesGlb(pfad) {
  const d = fs.readFileSync(pfad);
  assert.equal(d.readUInt32LE(0), 0x46546c67, 'kein glTF-Kopf');
  assert.equal(d.readUInt32LE(4), 2, 'glTF-Fassung 2 erwartet');
  assert.equal(d.readUInt32LE(8), d.length, 'Längenangabe im Kopf stimmt nicht');
  const laenge = d.readUInt32LE(12);
  assert.equal(d.readUInt32LE(16), 0x4e4f534a, 'erster Abschnitt ist nicht JSON');
  return { json: JSON.parse(d.subarray(20, 20 + laenge).toString('utf8')), groesse: d.length };
}

const { json: G, groesse: GROESSE } = liesGlb(PFAD);
const KNOTEN = G.nodes;
const OBEN = G.scenes[G.scene || 0].nodes;
const MUTTER = new Map();
KNOTEN.forEach((n, i) => { for (const k of n.children || []) MUTTER.set(k, i); });

function wurzel(name) {
  const treffer = OBEN.filter((i) => KNOTEN[i].name === name);
  assert.equal(treffer.length, 1, `"${name}" muss genau einmal auf oberster Ebene liegen (gefunden: ${treffer.length})`);
  return treffer[0];
}

// Alle Knoten unterhalb (ohne die Wurzel selbst) als Liste von Nummern.
function nachfahren(nr) {
  const out = [];
  const geh = (i) => { for (const k of KNOTEN[i].children || []) { out.push(k); geh(k); } };
  geh(nr);
  return out;
}

// Sucht im Modell das Teil mit diesem Namen; es darf nur eines geben.
function teil(modell, name) {
  const treffer = nachfahren(wurzel(modell)).filter((i) => KNOTEN[i].name === name);
  assert.equal(treffer.length, 1, `${modell}: Teil "${name}" muss genau einmal vorkommen (gefunden: ${treffer.length})`);
  return treffer[0];
}

function mutterName(modell, nr) {
  const m = MUTTER.get(nr);
  return m === wurzel(modell) ? '' : KNOTEN[m].name;
}

function dreiecke(nr) {
  let n = 0;
  const k = KNOTEN[nr];
  if (k.mesh !== undefined) {
    for (const p of G.meshes[k.mesh].primitives) {
      assert.ok(p.mode === undefined || p.mode === 4, 'nur Dreiecke erwartet');
      n += G.accessors[p.indices !== undefined ? p.indices : p.attributes.POSITION].count / 3;
    }
  }
  for (const c of k.children || []) n += dreiecke(c);
  return n;
}

// Hüllquader samt Kindern aus den min/max der Lage-Accessoren; die Knoten tragen nur Verschiebungen.
function huelle(nr, versatz = [0, 0, 0], h = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] }) {
  const k = KNOTEN[nr], t = k.translation || [0, 0, 0], ort = [versatz[0] + t[0], versatz[1] + t[1], versatz[2] + t[2]];
  if (k.mesh !== undefined) {
    for (const p of G.meshes[k.mesh].primitives) {
      const a = G.accessors[p.attributes.POSITION];
      assert.ok(a.min && a.max, 'Lage-Accessor ohne min/max');
      for (let i = 0; i < 3; i++) { h.min[i] = Math.min(h.min[i], a.min[i] + ort[i]); h.max[i] = Math.max(h.max[i], a.max[i] + ort[i]); }
    }
  }
  for (const c of k.children || []) huelle(c, ort, h);
  return h;
}

function stoffe(nr) {
  const out = new Set();
  for (const i of [nr, ...nachfahren(nr)]) {
    const k = KNOTEN[i];
    if (k.mesh !== undefined) for (const p of G.meshes[k.mesh].primitives) out.add(G.materials[p.material].name);
  }
  return out;
}

test('alle Modelle liegen als Knoten auf oberster Ebene, und sonst nichts', () => {
  for (const n of MODELLE) wurzel(n);
  assert.deepEqual(OBEN.map((i) => KNOTEN[i].name).sort(), [...MODELLE].sort());
});

// Lage eines Teils im Modell (Summe der Verschiebungen bis zur Wurzel).
function huelleOrt(modell, name) {
  let i = teil(modell, name);
  const o = [0, 0, 0];
  while (i !== undefined) {
    const t = KNOTEN[i].translation || [0, 0, 0];
    o[0] += t[0]; o[1] += t[1]; o[2] += t[2];
    i = MUTTER.get(i);
  }
  return o;
}

test('kein Knoten trägt Drehung oder Skalierung; die Wurzeln sitzen im Ursprung', () => {
  for (const k of KNOTEN) {
    assert.equal(k.rotation, undefined, `${k.name} trägt eine Drehung`);
    assert.equal(k.scale, undefined, `${k.name} trägt eine Skalierung`);
    assert.equal(k.matrix, undefined, `${k.name} trägt eine Matrix`);
  }
  for (const i of OBEN) {
    const t = KNOTEN[i].translation || [0, 0, 0];
    assert.ok(Math.hypot(...t) < 1e-6, `${KNOTEN[i].name} ist verschoben`);
  }
});

test('Dreiecksgrenzen', () => {
  for (const [n, grenze] of Object.entries(OBERGRENZE)) {
    const d = dreiecke(wurzel(n));
    assert.ok(Number.isInteger(d) && d > 0, `${n}: ${d} Dreiecke`);
    assert.ok(d <= grenze, `${n}: ${d} Dreiecke, erlaubt ${grenze}`);
  }
});

test('Höhen', () => {
  for (const [n, [von, bis]] of Object.entries(HOEHE)) {
    const h = huelle(wurzel(n)), hoch = h.max[1] - h.min[1];
    assert.ok(hoch >= von && hoch <= bis, `${n}: ${hoch.toFixed(2)} m hoch, erwartet ${von}–${bis}`);
  }
  for (const n of ['truemmer1', 'truemmer2', 'truemmer3']) {
    const h = huelle(wurzel(n)), gr = Math.max(h.max[0] - h.min[0], h.max[1] - h.min[1], h.max[2] - h.min[2]);
    assert.ok(gr >= 0.3 && gr <= 0.5, `${n}: ${gr.toFixed(2)} m groß, erwartet 0,3–0,5`);
  }
  const k = huelle(wurzel('kapsel'));
  assert.ok(k.max[2] - k.min[2] >= 2.0 && k.max[2] - k.min[2] <= 2.6, `kapsel: ${(k.max[2] - k.min[2]).toFixed(2)} m breit`);
});

test('Bodenmodelle stehen auf dem Boden und in der Mitte', () => {
  for (const n of BODENMODELLE) {
    const h = huelle(wurzel(n));
    // Der Läufer (älteres Modell) taucht mit einer Fußfase 1,2 cm ein; alle anderen stehen genau auf.
    const spiel = n === 'laeufer' ? 0.02 : 0.001;
    assert.ok(h.min[1] >= -spiel && h.min[1] <= 0.005, `${n}: Unterkante bei ${h.min[1].toFixed(4)}`);
    assert.ok(Math.abs(h.min[2] + h.max[2]) < 0.05, `${n}: steht seitlich nicht mittig`);
  }
});

test('Aufsammler und Trümmer: Ursprung in der Mitte des Körpers', () => {
  for (const n of MITTIG) {
    const h = huelle(wurzel(n));
    for (let i = 0; i < 3; i++) {
      const mitte = (h.min[i] + h.max[i]) / 2, gr = h.max[i] - h.min[i];
      assert.ok(Math.abs(mitte) <= Math.max(0.05, gr * 0.2), `${n}: Mitte der Achse ${i} bei ${mitte.toFixed(3)}`);
      assert.ok(h.min[i] < 0 && h.max[i] > 0, `${n}: Ursprung liegt außerhalb`);
    }
  }
});

test('Missionsobjekte sind je ein einziges Objekt ohne Kinder', () => {
  for (const n of EINZELN) {
    const k = KNOTEN[wurzel(n)];
    assert.ok(!(k.children && k.children.length), `${n} hat Kinder`);
    assert.ok(k.mesh !== undefined, `${n} hat kein Netz`);
  }
});

test('Materialnamen heißen <art>_<rrggbb>; die verabredeten Leuchtstoffe sind da', () => {
  for (const m of G.materials) assert.match(m.name, /^[a-z]+_[0-9a-f]{6}$/, `Materialname ${m.name}`);
  for (const [n, stoff] of Object.entries(LEUCHTET)) assert.ok(stoffe(wurzel(n)).has(stoff), `${n}: ${stoff} fehlt`);
  assert.equal(G.textures, undefined, 'Texturen gibt es keine');
});

test('jedes Netz hat Normalen; Dateigröße höchstens 1,3 MB', () => {
  for (const m of G.meshes) for (const p of m.primitives) assert.ok(p.attributes.NORMAL !== undefined, `${m.name} ohne Normalen`);
  assert.ok(GROESSE <= 1.3e6, `kampf.glb ist ${(GROESSE / 1e6).toFixed(2)} MB groß`);
});
