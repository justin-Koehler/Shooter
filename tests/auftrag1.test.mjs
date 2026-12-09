import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Kampagne } from '../quelle/kampagne.js';
import { MIETSHAUS_ENTWURF } from '../quelle/kampagne_daten.js';

// the dark minute now lives in the tenement draft (the old mission 1, kept for a later mission)
const M1 = [structuredClone(MIETSHAUS_ENTWURF[0])];

// eine Welt, in der Roboter nur auf Befehl fallen (toete) und der Held zu jeder Marke läuft
function welt() {
  return {
    p: { x: M1[0].start[0], z: M1[0].start[1] }, feinde: [], markeOrt: null, zeiten: [], schirm: [], funks: [], m: 1,
    ort() { return this.p; }, lebend() { return this.feinde.length; },
    setze(art) { this.feinde.push(art); }, plaetze(n, um) { return Array.from({ length: n }, () => ({ x: um[0], z: um[1] })); },
    raeume() { this.feinde.length = 0; }, funk(wer, text) { this.funks.push(text); }, ziel() {}, marke(o) { this.markeOrt = o; },
    zeit(n) { this.zeiten.push(n); }, schirme(a) { this.schirm.push(a); }, wetter() {}, versetze(x, z) { this.p = { x, z }; },
    weiter() { return false; }, boss() {}, milde() { return this.m; },
    toete(n) { this.feinde.splice(0, n); },
    sam: new Map(), sammler(t, x, z) { const id = this.sam.size + 1; this.sam.set(id, { x, z }); return id; },
    gesammelt(id) { const q = this.sam.get(id); if (Math.hypot(q.x - this.p.x, q.z - this.p.z) < 2) q.ja = true; return !!q.ja; },
    hin() { if (this.markeOrt) this.p = { x: this.markeOrt[0], z: this.markeOrt[1] }; },
  };
}
const laufe = (k, w, sek, je) => { for (let t = 0; t < sek; t += 0.1) { if (je) je(); for (const e of k.schritt(0.1)) k.ev.push(e); } };
const schritt = (k) => k.aktuell.schritte[k.schrittNr];

function bisDunkel() {
  const w = welt(), k = new Kampagne(M1, w, null); k.ev = [];
  laufe(k, w, 1);                                  // am Start: Auftrag beginnt
  for (let i = 0; i < 600 && !(schritt(k) && schritt(k).dunkel); i++) { w.hin(); laufe(k, w, 0.5); }
  return { w, k };
}

test('Auftrag 1: die dunkle Minute beginnt mit dem ersten Kampf, die Bildschirme sind aus', () => {
  const { w, k } = bisDunkel();
  assert.ok(schritt(k).dunkel);
  assert.equal(w.zeiten.at(-1), 'dunkel');
});

test('Auftrag 1: nach drei Abschüssen gehen die Lichter an, und mehr Roboter zeigen sich', () => {
  const { w, k } = bisDunkel();
  laufe(k, w, 6);
  const vorher = w.feinde.length;
  w.toete(3); laufe(k, w, 0.3);
  assert.equal(w.zeiten.at(-1), 'nacht');
  assert.ok(k.ev.some((e) => e.typ === 'lichtAn'));
  assert.ok(w.feinde.length > vorher - 3, 'die Wendung bringt neue Roboter');
});

test('Auftrag 1: die dunkle Minute endet spätestens nach 60 Sekunden', () => {
  const { w, k } = bisDunkel();
  laufe(k, w, 61);
  assert.equal(w.zeiten.at(-1), 'nacht');
});

test('Auftrag 1: wer nach dem Licht fällt, steht nicht wieder im Dunkeln', () => {
  const { w, k } = bisDunkel();
  laufe(k, w, 3); w.toete(99); laufe(k, w, 0.3); w.toete(99); laufe(k, w, 1);   // Licht an, Kampf vorbei, gesichert
  assert.ok(k.sicherNr > 0);
  k.gescheitert();
  assert.equal(w.zeiten.at(-1), 'nacht');
});

test('Auftrag 1: wer im Dunkeln fällt, beginnt den Auftrag mit Abendlicht neu', () => {
  const { w, k } = bisDunkel();
  k.gescheitert();
  assert.equal(w.zeiten.at(-1), 'abend');
});

test('Auftrag 1: dreimal gefallen – Mara gibt einen Tipp', () => {
  const { w, k } = bisDunkel();
  for (let i = 0; i < 3; i++) k.gescheitert();
  assert.ok(k.funkListe.some((l) => /orange/.test(l.text)), 'Tipp zum dunklen Kampf');
});

test('Auftrag 1: Gnade – weniger Roboter, aber nie keiner', () => {
  const { w, k } = bisDunkel();
  w.m = 0.5;
  k.gescheitert();
  for (let i = 0; i < 600 && !(schritt(k) && schritt(k).dunkel); i++) { w.hin(); laufe(k, w, 0.5); }
  assert.equal(k.s.offen.length + k.s.gesetzt, 1);   // the Walker pair becomes one Walker – never none
});

test('Auftrag 1 endet mit weißen Bildschirmen', () => {
  assert.ok(M1[0].schritte.some((s) => s.typ === 'setze' && s.schirme === 'weiss'));
});

test('Auftrag 1: Abbruch im Dunkeln macht das Licht wieder an', () => {
  const { w, k } = bisDunkel();
  k.abbrechen();
  assert.notEqual(w.zeiten.at(-1), 'dunkel');
});
