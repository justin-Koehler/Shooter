import test from 'node:test';
import assert from 'node:assert/strict';
import { Werte, bereich, Framezeiten } from '../quelle/werte.js';

const tab = () => ({ Funke: { rutschen: { tempo: 14, spur: { dps: 25 } }, knall: [4.5, 12], text: 'x', an: true } });

test('findet jede Zahl, auch in Listen, und schreibt ins Original', () => {
  const t = tab(), w = new Werte(t);
  assert.deepEqual(w.pfade(), ['Funke.rutschen.tempo', 'Funke.rutschen.spur.dps', 'Funke.knall.0', 'Funke.knall.1']);
  w.setze('Funke.rutschen.tempo', 16); w.setze('Funke.knall.1', 9);
  assert.equal(t.Funke.rutschen.tempo, 16); assert.equal(t.Funke.knall[1], 9); assert.equal(w.text(), 'Funke.rutschen.tempo: 14 → 16\nFunke.knall.1: 12 → 9');
});

test('ein verstellter Regler gewinnt gegen das Spiel, unveränderte Werte bleiben dem Spiel', () => {
  const t = tab(), w = new Werte(t); w.setze('Funke.rutschen.tempo', 16);
  t.Funke.rutschen.tempo = 14; t.Funke.rutschen.spur.dps = 99; w.anwenden();
  assert.equal(t.Funke.rutschen.tempo, 16); assert.equal(t.Funke.rutschen.spur.dps, 99);
});

test('zurück nimmt den Wert, den das Spiel zuletzt wollte; vor einem Modus gelten die echten Werte', () => {
  const t = tab(), w = new Werte(t), r = t.Funke.rutschen; r.tempo = 15; w.setze('Funke.rutschen.tempo', 20); w.loesen(); assert.equal(r.tempo, 15);
  w.anwenden(); assert.equal(r.tempo, 20); r.tempo = 17; w.anwenden(); assert.equal(r.tempo, 20); w.zurueck(); assert.equal(r.tempo, 17);
});

test('zurück auf den Ausgangswert, einzeln und alle; Unsinn wird abgelehnt', () => {
  const t = tab(), w = new Werte(t); w.setze('Funke.rutschen.tempo', NaN); w.setze('gibt.es.nicht', 3); assert.equal(w.neu.size, 0);
  w.setze('Funke.rutschen.tempo', 16); w.setze('Funke.knall.0', 1); w.zurueck('Funke.knall.0'); assert.equal(t.Funke.knall[0], 4.5); w.zurueck();
  assert.equal(t.Funke.rutschen.tempo, 14); assert.equal(w.neu.size, 0);
});

test('gespeicherte Werte kommen wieder, verschwundene Pfade fallen weg', () => {
  const t = tab(), w = new Werte(t, { 'Funke.rutschen.tempo': 12, 'Funke.alt': 3, 'Funke.knall.0': 'x' });
  assert.equal(t.Funke.rutschen.tempo, 12); assert.deepEqual(w.speicher(), { 'Funke.rutschen.tempo': 12 }); w.zurueck(); assert.equal(t.Funke.rutschen.tempo, 14);
});

test('Regler: Ausgangswert liegt im Bereich, 12 und 16 m/s sind einstellbar', () => {
  for (const v of [14, 0.1, 0.045, 1, 1200, -16, 0]) { const b = bereich(v); assert.ok(b.min <= v && v <= b.max && b.schritt > 0, String(v)); }
  const b = bereich(14); assert.ok(b.max >= 40 && b.schritt <= 0.5);
});

test('Framezeiten: Mittel und Ausreißer', () => {
  const f = new Framezeiten(100); for (let i = 0; i < 200; i++) f.dazu(i === 150 ? 50 : 10);
  const s = f.stand(); assert.equal(f.l.length, 100); assert.ok(Math.abs(s.mittel - 10.4) < 1e-9); assert.equal(s.max, 50); assert.equal(s.schlimm, 50);
});
