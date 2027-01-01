import test from 'node:test';
import assert from 'node:assert/strict';
import { leer, lies, zahle, kaufeMoebel } from '../quelle/geld.js';
import { WOHNUNGEN } from '../quelle/wohnung.js';
import { KATALOG, Verlauf, kasten, stellPlatz, fenster, lichter } from '../quelle/moebel.js';

const w = WOHNUNGEN.myrtle, stueck = (id, x, z, y = 0) => ({ id, f: 0, o: 'myrtle', x, y, z, g: 0 });
const stell = (liste, p, raster) => stellPlatz(w, liste, p, 0, raster);

test('every home has room for an armchair on every floor', () => {
  for (const id of ['keller', 'myrtle', 'engine']) {
    const h = WOHNUNGEN[id], [x0, x1, z0, z1] = h.raum;
    for (const y of h.oben ? [0, h.oben] : [0]) {
      let frei = false;
      for (let x = x0; x < x1; x += 0.25) for (let z = z0; z < z1; z += 0.25) frei ||= stellPlatz(h, [], { ...stueck('sessel', x, z, y), o: id }, y).ok;
      assert.ok(frei, `${id} ${y}`);
    }
  }
});
test('a piece stays inside, clear of the built-in furniture, of others and of the door; walls draw it flush', () => {
  const p = stell([], stueck('stuhl', 2.0, -1.8)); assert.ok(p.ok);
  assert.ok(!stell([p], stueck('stuhl', 2.1, -1.8)).ok);   // on the other chair
  assert.ok(!stell([], stueck('stuhl', 5.2, -3.5)).ok);   // in the sofa
  assert.ok(!stell([], stueck('stuhl', ...w.innen)).ok);   // in the doorway
  assert.ok(Math.abs(kasten(stell([], stueck('stuhl', -3, -1.8)))[0] - w.raum[0]) < 1e-9);
  assert.equal(stell([], stueck('stuhl', 2.56, -1.81), true).x, 2.5);
});
test('small things stand on furniture, rugs lie under it, pictures hang on a wall but not over a window', () => {
  const tisch = stell([], stueck('tisch', 2.4, -2.4)); assert.ok(tisch.ok);
  const tasse = stell([tisch], stueck('tasse', 2.4, -2.4)); assert.ok(tasse.ok); assert.equal(tasse.y, KATALOG.tisch.h);
  assert.ok(stell([tisch], stueck('teppich', 2.4, -2.4)).ok);
  const [fx0, , fz0, fz1, u] = fenster(w, 0).at(-1);
  assert.ok(!stell([], stueck('poster', fx0, (fz0 + fz1) / 2, u + 0.3)).ok);
  const bild = stell([], stueck('poster', 1.6, -5.5, 1.4)); assert.ok(bild.ok); assert.ok(Math.abs(bild.x - w.raum[0] - KATALOG.poster.t / 2) < 1e-9);
});
test('buying is saved, undone with the money back and done again', () => {
  const s = leer(), v = new Verlauf(); s.bar = 200;
  v.merke(s, () => { zahle(s, KATALOG.sessel.preis); (s.moebel ||= []).push(stueck('sessel', 2, -2)); });
  assert.equal(s.bar, 20); assert.equal(lies(JSON.stringify(s)).moebel.length, 1);
  assert.ok(v.undo(s)); assert.equal(s.bar, 200); assert.equal(s.moebel.length, 0);
  assert.ok(v.redo(s)); assert.equal(s.bar, 20); assert.equal(s.moebel.length, 1);
  assert.equal(lies(JSON.stringify({ ...s, moebel: [{ id: 'nichts' }] })).moebel.length, 0);
});
test('used furniture is bought at the counter into storage, and survives the save', () => {
  const s = leer(); s.bar = 100;
  assert.ok(!kaufeMoebel(s, 'ledersofa'));   // too dear
  assert.ok(!kaufeMoebel(s, 'sessel'));   // not a shop piece
  assert.ok(kaufeMoebel(s, 'trommel'));
  assert.equal(s.bar, 100 - KATALOG.trommel.preis);
  assert.deepEqual(lies(JSON.stringify(s)).moebel.map((p) => [p.id, p.o]), [['trommel', null]]);
});

test('FORMA furniture is bought into storage too', () => {
  const s = leer(); s.bar = 100;
  assert.ok(kaufeMoebel(s, 'vase'));
  assert.equal(s.bar, 100 - KATALOG.vase.preis);
  assert.deepEqual(s.moebel.map((p) => [p.id, p.o]), [['vase', null]]);
});

test('VOLT sells electronics and light into storage too', () => {
  const s = leer(); s.bar = 100;
  assert.ok(kaufeMoebel(s, 'radio'));
  assert.equal(s.bar, 100 - KATALOG.radio.preis);
  assert.equal(Object.values(KATALOG).filter((q) => q.laden === 'volt').length, 12);
});

test('NEST Home sends bedroom and kitchen pieces into storage', () => {
  const s = leer(); s.bar = 100;
  assert.ok(kaufeMoebel(s, 'nachttisch'));
  assert.equal(s.bar, 100 - KATALOG.nachttisch.preis);
  assert.equal(Object.values(KATALOG).filter((q) => q.laden === 'nest').length, 10);
});

test('IRONWORKS sells workshop fittings into storage too', () => {
  const s = leer(); s.bar = 100;
  assert.ok(kaufeMoebel(s, 'hocker'));
  assert.equal(s.bar, 100 - KATALOG.hocker.preis);
  assert.equal(Object.values(KATALOG).filter((q) => q.laden === 'ironworks').length, 12);
});

test('Pixel & Pappe sells comics and collectibles into storage too', () => {
  const s = leer(); s.bar = 100;
  assert.ok(kaufeMoebel(s, 'spielestapel'));
  assert.equal(s.bar, 100 - KATALOG.spielestapel.preis);
  assert.equal(Object.values(KATALOG).filter((q) => q.laden === 'pixel').length, 12);
});

test('GREENHOUSE plants are bought into storage too', () => {
  const s = leer(); s.bar = 100;
  assert.ok(kaufeMoebel(s, 'kraeuter'));
  assert.equal(s.bar, 100 - KATALOG.kraeuter.preis);
  assert.equal(Object.values(KATALOG).filter((q) => q.laden === 'greenhouse').length, 12);
});

test('a placed lamp shines where its shade stands, turned with the piece; a chair does not', () => {
  const [l, ...rest] = lichter([{ id: 'bogenlampe', f: 0, x: 2, y: 0, z: -3, g: Math.PI / 2 }, { id: 'stuhl', f: 0, x: 0, y: 0, z: 0, g: 0 }]);
  assert.equal(rest.length, 0);
  assert.ok(Math.abs(l.x - 2) < 1e-9 && Math.abs(l.z + 3.5) < 1e-9 && l.y > 1.4 && l.farbe[0] > l.farbe[2]);
});
test('a neon sign shines in the colour chosen', () => {
  const [l] = lichter([{ id: 'neonblitz', f: 1, x: 0, y: 1, z: 0, g: 0 }]);
  assert.ok(l.farbe[2] > l.farbe[0]);
});
