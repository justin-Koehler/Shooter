import test from 'node:test';
import assert from 'node:assert/strict';
import { HELDEN, HELDEN_LISTE, Faeuste, FAUST, Blitz, BLITZ, kette, imSchlag } from '../quelle/helden.js';
import { Held } from '../quelle/held.js';
import { Schlacht } from '../quelle/gegner.js';

const lauf = (obj, sek, e, dt = 1 / 60) => { const alle = []; for (let t = 0; t < sek; t += dt) alle.push(...obj.schritt(dt, typeof e === 'function' ? e(t) : e)); return alle; };
const raum = { bewege(k, dx, dz) { k.x += dx; k.z += dz; }, sicht: () => true, strahl: () => null, bodenStrahl: () => Infinity };

test('die Helden mit eigenen Werten, alle Pflichtfelder da', () => {
  assert.deepEqual(HELDEN_LISTE, ['funke', 'ballast', 'patch', 'chalk', 'ori']);   // Button: locked for now (Justin 30.12.)
  for (const id of HELDEN_LISTE) {
    const h = HELDEN[id];
    for (const f of ['name', 'titel', 'farbe', 'leben', 'ruestung', 'lauf', 'renn', 'waffe', 'kraft', 'text', 'werte', 'tasten']) assert.ok(h[f] !== undefined, `${id}.${f}`);
  }
  const zaeh = (h) => (h.leben + (h.panzer || 0)) / (h.mass || 1);   // Leben im alten Maß
  assert.ok(zaeh(HELDEN.granit) > zaeh(HELDEN.funke) && zaeh(HELDEN.funke) > zaeh(HELDEN.volta), 'Granit hält am meisten aus, Volta am wenigsten');
  assert.ok(HELDEN.volta.lauf > HELDEN.granit.lauf && HELDEN.funke.lauf > HELDEN.granit.lauf, 'Granit am langsamsten');
});

test('Granit: Kombo links-rechts-Haken, Schlag sitzt nach dem Ausholen, Haken trifft stärker', () => {
  const f = new Faeuste();
  const e = lauf(f, 1.5, { feuer: true, boden: true });
  const schlaege = e.filter((x) => x.typ === 'schlag');
  assert.ok(schlaege.length >= 3);
  assert.deepEqual(schlaege.slice(0, 3).map((s) => s.nr), [0, 1, 2]);
  assert.ok(schlaege[2].schaden > schlaege[0].schaden * 2, 'Haken ist der schwere Schlag');
  assert.equal(schlaege[2].hoch, true, 'Haken reicht auch nach oben (Drohnen)');
  // Abstand zwischen Ausholen und Treffer
  const f2 = new Faeuste();
  assert.equal(f2.schritt(0.01, { feuer: true, boden: true })[0].typ, 'ausholen');
  assert.equal(lauf(f2, FAUST.ausholen - 0.03, { boden: true }).filter((x) => x.typ === 'schlag').length, 0);
  assert.equal(lauf(f2, 0.06, { boden: true }).filter((x) => x.typ === 'schlag').length, 1);
});

test('Granit: nach einer Pause beginnt die Kombo von vorn', () => {
  const f = new Faeuste();
  lauf(f, 0.2, { feuer: true, boden: true });
  lauf(f, FAUST.pause + 0.5, { boden: true });
  const e = lauf(f, 0.05, { feuer: true, boden: true }).find((x) => x.typ === 'ausholen');
  assert.equal(e.nr, 0);
});

test('Granit: hinter dem Schild wird nicht geschlagen; Block schluckt Treffer von vorn und kostet Ausdauer', () => {
  const f = new Faeuste(), h = new Held();
  h.setze(HELDEN.granit);
  const e = lauf(f, 0.5, { feuer: true, block: true, boden: true, held: h });
  assert.equal(e.filter((x) => x.typ === 'ausholen').length, 0);
  assert.equal(f.block, true);
  h.block = f.block;
  const vorher = h.leben;
  h.schaden(30, true);
  assert.ok(h.geblockt);
  assert.ok(vorher - h.leben < 4, 'kaum Schaden durch den Schild');
  assert.ok(h.ausdauer < 100);
  // von hinten hilft der Schild nicht
  const l2 = h.leben; h.schaden(30, false);
  assert.ok(l2 - h.leben > 20);
});

test('Granit: Schild bricht, wenn die Ausdauer nicht reicht', () => {
  const h = new Held(); h.setze(HELDEN.granit); h.block = true; h.ausdauer = 10;
  const l = h.leben; h.schaden(40, true);
  assert.equal(h.geblockt, false); assert.equal(h.erschoepft, true); assert.equal(h.block, false);
  assert.ok(l - h.leben > 15);
  const f = new Faeuste(); f.schritt(0.016, { block: true, boden: true, held: h });
  assert.equal(f.block, false, 'erschöpft: kein Schild');
});

test('Granit: Ansturm kostet Ausdauer, hat Abklingzeit, schützt kurz', () => {
  const f = new Faeuste(), h = new Held(); h.setze(HELDEN.granit);
  const e = f.schritt(0.016, { ansturm: true, boden: true, held: h });
  assert.equal(e[0].typ, 'ansturm');
  assert.ok(h.ausdauer < 100 && h.schutz > 0);
  assert.equal(f.schritt(0.016, { ansturm: true, boden: true, held: h }).filter((x) => x.typ === 'ansturm').length, 0);
  assert.ok(lauf(f, 1, { boden: true, held: h }).some((x) => x.typ === 'ansturmEnde'));
  lauf(f, FAUST.ansturm.abklingen, { boden: true, held: h });
  assert.equal(f.schritt(0.016, { ansturm: true, boden: true, held: h })[0].typ, 'ansturm');
});

test('Granit: Erdstoß am Boden sofort, aus der Luft beim Aufprall und stärker', () => {
  const f = new Faeuste();
  const a = f.schritt(0.016, { kraft: true, boden: true });
  assert.equal(a[0].typ, 'erdstoss'); assert.equal(a[0].hoch, false);
  assert.equal(f.schritt(0.016, { kraft: true, boden: true }).length, 0, 'Abklingzeit');
  const g = new Faeuste();
  assert.equal(g.schritt(0.016, { kraft: true, boden: false })[0].typ, 'sturz');
  assert.equal(lauf(g, 0.3, { boden: false }).filter((x) => x.typ === 'erdstoss').length, 0);
  const b = g.schritt(0.016, { boden: true }).find((x) => x.typ === 'erdstoss');
  assert.ok(b.hoch && b.schaden > a[0].schaden && b.radius > a[0].radius);
});

test('Volta: Kettenblitz trifft im Takt und zehrt Energie, leer heißt Pause bis zur Schwelle', () => {
  const v = new Blitz();
  const e = lauf(v, 1, { feuer: true, boden: true });
  const n = e.filter((x) => x.typ === 'blitz').length;
  assert.ok(n >= 9 && n <= 11, `etwa 10 Schläge je Sekunde, waren ${n}`);
  assert.ok(Math.abs(v.energie - (BLITZ.max - BLITZ.strahlKosten)) < 1.5);
  let leer = null;
  for (let t = 0; t < 10 && !v.leer; t += 1 / 60) leer = v.schritt(1 / 60, { feuer: true, boden: true });
  assert.equal(v.energie, 0); assert.equal(v.leer, true); assert.equal(v.feuert, false);
  assert.ok(leer.some((x) => x.typ === 'leer'));
  lauf(v, BLITZ.ruhe + 0.3, { feuer: true, boden: true });
  assert.equal(v.feuert, false, 'leer: erst nachladen lassen');
  lauf(v, 2, { boden: true });
  assert.equal(v.leer, false);
  assert.ok(lauf(v, 0.2, { feuer: true, boden: true }).some((x) => x.typ === 'blitz'));
});

test('Volta: Schweben nur in der Luft und mit Energie; Erholung erst nach kurzer Ruhe', () => {
  const v = new Blitz();
  v.schritt(0.1, { hoch: true, inLuft: false, boden: true });
  assert.equal(v.schwebt, false);
  lauf(v, 1, { hoch: true, inLuft: true });
  assert.equal(v.schwebt, true);
  assert.ok(v.energie < BLITZ.max - BLITZ.schweben * 0.9);
  const e0 = v.energie;
  v.schritt(0.2, { boden: true });
  assert.equal(v.energie, e0, 'noch keine Erholung');
  lauf(v, 1, { boden: true });
  assert.ok(v.energie > e0);
});

test('Volta: Donnerschlag aus der Luft erst beim Aufprall und stärker; Blitzsprung kostet Energie', () => {
  const v = new Blitz();
  assert.equal(v.schritt(0.016, { kraft: true, inLuft: true, boden: false })[0].typ, 'sturz');
  assert.equal(v.feuert, false);
  const d = v.schritt(0.016, { boden: true }).find((x) => x.typ === 'donner');
  assert.ok(d.hoch && d.schaden === BLITZ.donner.hochSchaden);
  const w = new Blitz();
  assert.equal(w.schritt(0.016, { sprung: true, boden: true })[0].typ, 'blitzsprung');
  assert.ok(w.energie < BLITZ.max - BLITZ.sprung.kosten + 1);
  assert.equal(w.schritt(0.016, { sprung: true, boden: true }).length, 0, 'kurze Abklingzeit');
});

test('Kette springt zu den nächsten Robotern in Reichweite, jeder nur einmal', () => {
  const g = (x, z) => ({ k: { x, y: 0, z }, a: { h: 2 }, leben: 10 });
  const a = g(0, 0), b = g(4, 0), c = g(8, 0), d = g(40, 0), tot = g(1, 0); tot.leben = 0;
  const l = kette([a, b, c, d, tot], a);
  assert.deepEqual(l, [a, b, c]);
});

test('Schlagbereich: nur vor dem Helden, nahe zuerst, Drohnen nur mit dem Haken', () => {
  const S = new Schlacht(raum, () => 0.5);
  const vorn = S.setze('laeufer', 0, -2.5), hinten = S.setze('laeufer', 0, 3), weit = S.setze('laeufer', 0, -9), drohne = S.setze('spaeher', 0, -4);
  const t = imSchlag(S.gegner, 0, 0.3, 0, 0, 3.1);
  assert.deepEqual(t.map((x) => x.g), [vorn]);
  const h = imSchlag(S.gegner, 0, 0.3, 0, 0, 7.5, 0.75, true);
  assert.ok(h.some((x) => x.g === drohne) && !h.some((x) => x.g === hinten) && !h.some((x) => x.g === weit));
});

test('Rückstoß wirft Roboter zurück; der Koloss bleibt stehen', () => {
  const S = new Schlacht(raum, () => 0.5);
  const g = S.setze('laeufer', 0, -3), k = S.setze('koloss', 10, -10);
  g.zustand = 'jagt'; k.zustand = 'jagt';
  S.treffe(g, 10, false, false, 1, { x: 0, z: -12 });
  S.treffe(k, 10, false, false, 1, { x: 0, z: -12 });
  assert.ok(g.stoss && !k.stoss);
  const z0 = g.k.z;
  const sp = { x: 0, y: 0, z: 0, h: 1.8, r: 0.36, boden: true };
  for (let i = 0; i < 20; i++) S.schritt(1 / 60, sp, []);
  assert.ok(g.k.z < z0 - 1.5, 'ein Stück weggeflogen');
  for (let i = 0; i < 30; i++) S.schritt(1 / 60, sp, []);
  assert.equal(g.stoss, null);
});
