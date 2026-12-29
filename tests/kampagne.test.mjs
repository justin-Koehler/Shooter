import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Kampagne, pruefe, lesezeit } from '../quelle/kampagne.js';
import { MISSIONEN, SPRECHER, KAPITEL } from '../quelle/kampagne_daten.js';
import { aufStrasse } from '../quelle/pfad.js';

// Eine gespielte Welt: der "Spieler" läuft zur Marke, erledigt Roboter, zerstört und sammelt nach kurzer Zeit.
function spielwelt(opt = {}) {
  const w = {
    p: { x: 0, z: 0 }, feinde: [], dinge: new Map(), nr: 0, log: [], markeOrt: null, zielText: '', tempo: opt.tempo || 9, bossAn: false, funkZahl: 0,
    ort() { return this.p; }, lebend() { return this.feinde.length; },
    setze(art, x, z) { assert.ok(this.lichthafen || aufStrasse(x, z), 'Roboter abseits der Straße');   /* Lighthaven places: tests/lichtkampagne.test.mjs */ this.feinde.push({ art, t: opt.kampfzeit || 1.5 }); this.log.push('setze ' + art); },
    plaetze(n, um) { const a = []; for (let k = 0; k < n; k++) a.push({ x: um[0], z: um[1] }); return a; },
    raeume() { this.feinde.length = 0; for (const d of this.dinge.values()) d.weg = true; },
    objekt(typ, x, z) { const id = ++this.nr; this.dinge.set(id, { typ, x, z, t: 2 }); return id; },
    objektLebt(id) { const d = this.dinge.get(id); return !d.weg && d.t > 0; },
    sammler(typ, x, z) { const id = ++this.nr; this.dinge.set(id, { typ, x, z, t: 1, sammel: true }); return id; },
    gesammelt(id) { return this.dinge.get(id).t <= 0; },
    funk(wer, text) { this.funkZahl++; this.log.push(`funk ${wer}`); }, ziel(t) { this.zielText = t; }, marke(o) { this.markeOrt = o; },
    zeit(n) { this.log.push('zeit ' + n); }, wetter(n) { this.log.push('wetter ' + n); }, versetze(x, z) { this.p = { x, z }; this.log.push('versetze'); },
    weiter() { return false; }, boss(an) { this.bossAn = an; },
    // der gespielte Spieler
    spiele(dt) {
      if (this.markeOrt) { const dx = this.markeOrt[0] - this.p.x, dz = this.markeOrt[1] - this.p.z, d = Math.hypot(dx, dz); if (d > 0.5) { const s = Math.min(d, this.tempo * dt); this.p = { x: this.p.x + dx / d * s, z: this.p.z + dz / d * s }; } }
      if (this.feinde.length) { this.feinde[0].t -= dt; if (this.feinde[0].t <= 0) this.feinde.shift(); }
      for (const d of this.dinge.values()) if (!d.weg && d.t > 0 && Math.hypot(d.x - this.p.x, d.z - this.p.z) < 8) d.t -= dt;
    },
  };
  return w;
}

test('die Missionsdaten sind fehlerfrei', () => {
  const f = pruefe(MISSIONEN, SPRECHER);
  assert.deepEqual(f, []);
  assert.equal(Math.max(...MISSIONEN.map((m) => m.kapitel)), KAPITEL.length);
});

test('pruefe findet kaputte Daten', () => {
  const m = (schritte, mehr = {}) => [{ id: 'x', kapitel: 1, titel: 'T', start: [0, 0], schritte, ...mehr }];
  const gut = [{ typ: 'funk', wer: 'mara', text: 'Los.' }, { typ: 'geh', ort: [0, 30], text: 'Geh' }, { typ: 'kampf', ort: [0, 40], gegner: { laeufer: 2 }, text: 'Kampf' }, { typ: 'funk', wer: 'mara', text: 'Gut.' }];
  assert.deepEqual(pruefe(m(gut), SPRECHER), []);
  assert.ok(pruefe(m(gut, { start: [50, 40] }), SPRECHER).length, 'Start im Haus');
  assert.ok(pruefe(m([...gut.slice(0, 2), { typ: 'kampf', ort: [0, 40], gegner: { panzer: 2 }, text: 'K' }, gut[3]]), SPRECHER).length, 'unbekannter Roboter');
  assert.ok(pruefe(m([...gut.slice(0, 2), { typ: 'kampf', ort: [0, 40], gegner: { koloss: 1 }, text: 'K' }, gut[3]]), SPRECHER).length, 'Koloss außerhalb boss');
  assert.ok(pruefe(m([{ typ: 'funk', wer: 'niemand', text: 'Hallo' }, ...gut.slice(1)]), SPRECHER).length, 'unbekannter Sprecher');
  assert.ok(pruefe(m([gut[0], gut[1], gut[0], gut[3]]), SPRECHER).length, 'keine Aufgabe');
  assert.ok(pruefe(m([...gut.slice(0, 3), { typ: 'tanz' }, gut[3]]), SPRECHER).length, 'unbekannter Schritt');
});

test('die ganze Kampagne lässt sich durchspielen', () => {
  const w = spielwelt();
  const gespeichert = [];
  const k = new Kampagne(MISSIONEN, w, { mission: 0 });
  let geschafft = 0, t = 0;
  for (; t < 3600 * 6 && k.zustand !== 'ende'; t += 0.1) {
    w.spiele(0.1); w.lichthafen = !!(k.aktuell && k.aktuell.lichthafen);
    for (const e of k.schritt(0.1)) { if (e.typ === 'geschafft') geschafft++; if (e.typ === 'speichern') gespeichert.push(e.stand.mission); }
  }
  assert.equal(k.zustand, 'ende', `hängt in Mission ${k.mission + 1}, Schritt ${k.schrittNr + 1}: ${w.zielText}`);
  assert.equal(geschafft, MISSIONEN.length);
  assert.deepEqual(gespeichert, MISSIONEN.map((_, i) => i + 1));
  assert.ok(w.funkZahl >= MISSIONEN.length * 2);
  assert.ok(!w.bossAn);
});

test('gespeicherter Stand: es geht bei der richtigen Mission weiter; nach der letzten ist Schluss', () => {
  const w = spielwelt();
  const k = new Kampagne(MISSIONEN, w, { mission: MISSIONEN.length });
  assert.equal(k.zustand, 'ende');
  const w2 = spielwelt();
  const k2 = new Kampagne(MISSIONEN, w2, { mission: 0 });
  assert.equal(k2.zustand, 'frei');
  assert.deepEqual(w2.markeOrt, MISSIONEN[0].start);
});

test('Scheitern setzt auf den letzten sicheren Punkt zurück und räumt das Feld', () => {
  const mission = [{ id: 't', kapitel: 1, titel: 'Test', start: [0, 0], schritte: [
    { typ: 'funk', wer: 'mara', text: 'Los.' }, { typ: 'geh', ort: [0, 30], text: 'Geh' }, { typ: 'sicher' },
    { typ: 'kampf', ort: [0, 40], gegner: { laeufer: 6 }, text: 'Kampf' }, { typ: 'funk', wer: 'mara', text: 'Gut.' }] }];
  const w = spielwelt({ kampfzeit: 50 });
  const k = new Kampagne(mission, w, null);
  for (let t = 0; t < 30 && !(k.zustand === 'laeuft' && k.schrittNr === 3 && w.lebend() > 0); t += 0.1) { w.spiele(0.1); k.schritt(0.1); }
  assert.equal(k.schrittNr, 3);
  assert.ok(w.lebend() > 0);
  w.p = { x: 0, z: 44 };
  k.gescheitert();
  assert.equal(w.lebend(), 0);
  assert.equal(k.schrittNr, 3, 'wieder am Kampf (der Schritt nach dem sicheren Punkt)');
  assert.ok(Math.hypot(w.p.x - 0, w.p.z - 30) < 7, 'am sicheren Punkt: ' + JSON.stringify(w.p));
});

test('Verteidigen: die Uhr läuft nur in der Zone', () => {
  const mission = [{ id: 't', kapitel: 1, titel: 'Test', start: [0, 0], schritte: [
    { typ: 'funk', wer: 'mara', text: 'Los.' }, { typ: 'halte', ort: [0, 30], sekunden: 20, gegner: { laeufer: 3 }, text: 'Halte' },
    { typ: 'geh', ort: [0, 60], text: 'Geh' }, { typ: 'funk', wer: 'mara', text: 'Gut.' }] }];
  const w = spielwelt();
  const k = new Kampagne(mission, w, null);
  for (let t = 0; t < 10; t += 0.1) { k.schritt(0.1); }               // Funkspruch läuft ab, Held bleibt am Start (außerhalb der Zone)
  assert.equal(k.schrittNr, 1);
  for (let t = 0; t < 40; t += 0.1) k.schritt(0.1);
  assert.equal(k.schrittNr, 1, 'außerhalb der Zone läuft die Uhr nicht');
  w.p = { x: 0, z: 30 };
  for (let t = 0; t < 21; t += 0.1) k.schritt(0.1);
  assert.equal(k.schrittNr, 2);
});

test('Lesezeit wächst mit der Länge', () => { assert.ok(lesezeit('Kurz.') < lesezeit('Das ist ein deutlich längerer Funkspruch, der mehr Zeit braucht.')); });

test('Funk: Zeilen kommen in der Reihenfolge der Daten; ein Funk-Schritt wartet, bis das Gespräch nebenher ausgeredet ist', () => {
  const mission = [{ id: 't', kapitel: 1, titel: 'Test', start: [0, 0], schritte: [
    { typ: 'funk', wer: 'mara', text: 'Eins.' },
    { typ: 'geh', ort: [0, 8], text: 'Geh', dabei: [{ wer: 'funke', text: 'Zwei.' }, { wer: 'mara', text: 'Drei.' }] },
    { typ: 'funk', wer: 'mara', text: 'Vier.', dabei: [{ wer: 'funke', text: 'Fünf.' }] },
    { typ: 'kampf', ort: [0, 10], gegner: { laeufer: 1 }, text: 'Kampf' },
    { typ: 'funk', wer: 'mara', text: 'Sechs.' }] }];
  const w = spielwelt();
  const texte = [];
  w.funk = (wer, text) => texte.push(text);
  const k = new Kampagne(mission, w, null);
  for (let t = 0; t < 120 && k.zustand !== 'ende'; t += 0.1) { w.spiele(0.1); k.schritt(0.1); }
  assert.equal(k.zustand, 'ende');
  assert.deepEqual(texte, ['Eins.', 'Zwei.', 'Drei.', 'Vier.', 'Fünf.', 'Sechs.']);
});

test('Funk: der gesprochene Text wird nicht zum Auftrag', () => {
  const mission = [{ id: 't', kapitel: 1, titel: 'Test', start: [0, 0], schritte: [
    { typ: 'funk', wer: 'mara', text: 'Hör zu.' }, { typ: 'geh', ort: [0, 30], text: 'Geh los' },
    { typ: 'kampf', ort: [0, 40], gegner: { laeufer: 1 }, text: 'Kampf' }, { typ: 'funk', wer: 'mara', text: 'Gut.' }] }];
  const w = spielwelt();
  const k = new Kampagne(mission, w, null);
  k.schritt(0.1); k.schritt(0.1);
  assert.equal(k.schrittNr, 0);
  assert.notEqual(w.zielText, 'Hör zu.');
});

test('Funk: "weiter" überspringt die laufende Zeile, auch nebenher', () => {
  const mission = [{ id: 't', kapitel: 1, titel: 'Test', start: [0, 0], schritte: [
    { typ: 'funk', wer: 'mara', text: 'Eine sehr lange Zeile, die viele Sekunden zum Lesen braucht, wenn niemand weiterdrückt.' },
    { typ: 'geh', ort: [0, 300], text: 'Geh', dabei: [{ wer: 'funke', text: 'Noch eine lange Zeile, die man überspringen können soll.' }, { wer: 'mara', text: 'Und die dritte.' }] },
    { typ: 'kampf', ort: [0, 40], gegner: { laeufer: 1 }, text: 'Kampf' }, { typ: 'funk', wer: 'mara', text: 'Gut.' }] }];
  const w = spielwelt();
  w.markeOrt = null; w.marke = () => {};   // der Held bleibt stehen
  let n = 0; w.funk = () => n++;
  w.weiter = () => true;
  const k = new Kampagne(mission, w, null);
  for (let i = 0; i < 12; i++) k.schritt(0.1);
  assert.equal(n, 3, 'alle drei Zeilen sind nach wenigen Runden durch');
});

test('Wachen an Zielen werden als Wachen abgesetzt (sie warten, bis der Held kommt)', () => {
  const mission = [{ id: 't', kapitel: 1, titel: 'Test', start: [0, 0], schritte: [
    { typ: 'funk', wer: 'mara', text: 'Los.' }, { typ: 'zerstoere', was: 'stoersender', orte: [[0, 60]], wachen: { laeufer: 2 }, text: 'Zerstöre' },
    { typ: 'kampf', ort: [0, 40], gegner: { laeufer: 1 }, text: 'Kampf' }, { typ: 'funk', wer: 'mara', text: 'Gut.' }] }];
  const w = spielwelt();
  const gesetzt = [];
  const alt = w.setze.bind(w);
  w.setze = (art, x, z, opt) => { gesetzt.push(opt || null); alt(art, x, z); };
  w.markeOrt = null; w.marke = () => {};
  const k = new Kampagne(mission, w, null);
  for (let t = 0; t < 8; t += 0.1) k.schritt(0.1);
  assert.equal(k.schrittNr, 1);
  assert.equal(gesetzt.length, 2);
  assert.ok(gesetzt.every((o) => o && o.wache === true));
});

test('Funk beim Halten: eine Zeile mit "bei" wartet, bis nur noch so viele Sekunden übrig sind', () => {
  const mission = [{ id: 't', kapitel: 1, titel: 'Test', start: [0, 0], schritte: [
    { typ: 'halte', ort: [0, 0], sekunden: 40, gegner: { laeufer: 1 }, text: 'Halte', dabei: [
      { wer: 'mara', text: 'Gleich.' }, { wer: 'oskar', text: 'Zum Schluss.', bei: 8 }, { wer: 'funke', text: 'Mitte.', bei: 22 }] },
    { typ: 'funk', wer: 'mara', text: 'Ende.' }] }];
  const w = spielwelt(), wann = {};
  let t = 0;
  w.funk = (wer, text) => { wann[text] = t; };
  const k = new Kampagne(mission, w, null);
  for (; t < 90 && k.zustand !== 'ende'; t += 0.1) { w.spiele(0.1); k.schritt(0.1); }
  assert.ok(wann['Gleich.'] < 2, 'sofort');
  assert.ok(wann['Mitte.'] > 15 && wann['Mitte.'] < 22, 'Mitte nach ' + wann['Mitte.']);
  assert.ok(wann['Zum Schluss.'] > 30 && wann['Zum Schluss.'] < 36, 'zum Schluss nach ' + wann['Zum Schluss.']);
  assert.equal(k.zustand, 'ende');
});

// Tutorial (Justin, 10 Dec): a 'lerne' step waits until the player did the action once – or gives up after a while
test('lerne: done when the action was done, never blocks', async () => {
  const { Kampagne } = await import('../quelle/kampagne.js');
  const zahl = { laufen: 0 };
  const w = { ort: () => ({ x: 0, z: 0 }), lebend: () => 0, funk() {}, ziel(t) { w.t = t; }, marke() {}, zeit() {}, wetter() {}, weiter: () => false, boss() {}, uebung: (was) => zahl[was] || 0 };
  const m = { id: 't', kapitel: 1, titel: 'T', start: [0, 0], schritte: [{ typ: 'lerne', was: 'laufen', text: 'Walk' }, { typ: 'lerne', was: 'springen', text: 'Jump', sekunden: 3 }, { typ: 'funk', wer: 'mara', text: 'Done.' }] };
  const k = new Kampagne([m], w, { mission: 0 });
  k.schritt(0.1);
  assert.equal(k.schrittNr, 0); assert.match(w.t, /^Walk/);   // no 'Tutorial:' label any more (29 Dec): the key cap says it
  for (let i = 0; i < 10; i++) k.schritt(0.1);
  assert.equal(k.schrittNr, 0, 'not done while standing still');
  zahl.laufen = 2; k.schritt(0.1);
  assert.equal(k.schrittNr, 1, 'walked: next');
  for (let i = 0; i < 35; i++) k.schritt(0.1);
  assert.equal(k.schrittNr, 2, 'never pressed jump: moves on after its time');
});

test('varied lines: the monument call is not always the same', async () => {
  const { SPRUECHE } = await import('../quelle/kampagne.js');
  assert.ok(SPRUECHE.leuteFort.length >= 4);
  assert.equal(SPRUECHE.leuteFort[0], "They're taking someone from the monument! Ten seconds, Jonas!", 'the recorded line stays first');
  for (const l of Object.values(SPRUECHE).flat()) assert.ok(l.length <= 170);
});

test('schleiche: im Sichtkegel mit freier Sicht gesehen, hinter Deckung oder seitlich nicht', async () => {
  const { gesehen, SICHT } = await import('../quelle/kampagne.js');
  const w = [[0, 0, 0, 0]];   // looking toward +z, no sweep
  assert.ok(gesehen(w, 0, { x: 0, z: 8 }));
  assert.equal(gesehen(w, 0, { x: 8, z: 1 }), null, 'to the side');
  assert.equal(gesehen(w, 0, { x: 0, z: SICHT.weit + 2 }), null, 'too far');
  assert.equal(gesehen(w, 0, { x: 0, z: 8 }, () => false), null, 'behind cover');
});

test('schnitt: after the mission before, the next one starts at its own start (no long walk), never after an abort', () => {
  const M = [
    { id: 'a', kapitel: 1, titel: 'A', start: [0, 0], schritte: [{ typ: 'funk', wer: 'mara', text: 'Go.' }] },
    { id: 'b', kapitel: 1, titel: 'B', start: [400, 0], blick: [400, 100], schnitt: true, schritte: [{ typ: 'funk', wer: 'mara', text: 'Here.' }] },
  ];
  const w = spielwelt(), k = new Kampagne(M, w, null);
  for (let t = 0; t < 30 && k.mission === 0; t += 0.1) { w.markeOrt = null; k.schritt(0.1); }
  assert.equal(k.zustand, 'frei'); assert.ok(!w.log.includes('versetze'));
  for (let t = 0; t < 7; t += 0.1) k.schritt(0.1);
  assert.deepEqual([w.p.x, w.p.z], [400, 0]);
  k.schritt(0.1); assert.equal(k.zustand, 'laeuft');
  k.abbrechen(); w.p = { x: 0, z: 0 }; w.log.length = 0;
  for (let t = 0; t < 10; t += 0.1) k.schritt(0.1);
  assert.ok(!w.log.includes('versetze'), 'an abort does not pull the player back in');
});
