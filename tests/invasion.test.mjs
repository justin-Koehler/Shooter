// Mission 1 "Tin on the Plaza" after the player's story (9 December): the night of the invasion.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Kampagne } from '../quelle/kampagne.js';


// a small world: robots only fall on command, drones and civilians are logged
function welt() {
  return {
    p: { x: 0, z: 0 }, feinde: [], landungen: [], ereignisse: [], versetzt: [], zeiten: [], nah: 0,
    ort() { return this.p; }, lebend() { return this.feinde.length; },
    setze(art) { this.feinde.push(art); }, landen(x, z, fr) { this.landungen.push({ x, z, fr }); this.feinde.push(...fr); },
    plaetze(n, um) { return Array.from({ length: n }, () => ({ x: um[0] + 25, z: um[1] })); },
    raeume() { this.feinde.length = 0; }, funk() {}, ziel(t) { this.zielText = t; }, marke() {}, zeit(n) { this.zeiten.push(n); },
    wetter() {}, versetze(x, z) { this.versetzt.push([x, z]); this.p = { x, z }; }, weiter() { return false; }, boss() {},
    ereignis(e) { this.ereignisse.push(e); }, nahe() { return this.nah; },
  };
}
const halteSchritt = (extra = {}) => ({
  id: 't', kapitel: 1, titel: 'T', start: [0, 0], zeit: 'nacht', wetter: 'trocken',
  schritte: [{ typ: 'sicher' }, { typ: 'halte', ort: [0, 0], radius: 20, sekunden: 60, zugleich: 6, landen: true, schutz: { n: 3, r: 4.6, takt: 4 }, gegner: { laeufer: 6 }, text: 'Hold', ...extra }, { typ: 'funk', wer: 'mara', text: 'Done.' }],
});
const laufe = (k, sek) => { const ev = []; for (let t = 0; t < sek; t += 0.1) ev.push(...k.schritt(0.1)); return ev; };

test('halte with landen: robots arrive by drone, in groups of up to five', () => {
  const w = welt(), k = new Kampagne([halteSchritt()], w, { mission: 0 });
  k.zustand = 'laeuft'; k._beginne(0);
  laufe(k, 10);
  assert.ok(w.landungen.length >= 1);
  assert.ok(w.landungen.every((l) => l.fr.length >= 1 && l.fr.length <= 5));
  assert.ok(w.ereignisse.some((e) => e.was === 'leute' && e.n === 3), 'the civilians are placed');
});

test('civilians: never shot – a Walker pair at the monument leads one away; one robot alone does nothing', () => {
  const w = welt(), k = new Kampagne([halteSchritt()], w, { mission: 0 });
  w.schuetz = []; w.schuetzlinge = (L) => { w.schuetz = L; };
  k.zustand = 'laeuft'; k._beginne(0);
  w.nah = 1; laufe(k, 10);
  assert.equal(w.ereignisse.filter((e) => e.was === 'leuteFort').length, 0, 'a single robot takes nobody');
  w.nah = 2;
  const ev = laufe(k, 4.2);
  const fort = w.ereignisse.find((e) => e.was === 'leuteFort');
  assert.ok(fort && ev.some((e) => e.typ === 'leuteFort'), 'the pair leads someone away');
  assert.ok(w.schuetz.some((p) => p.abfuehren), 'the person walking away is a protectee of its own (the pair escorts them)');
  assert.match(w.zielText, /taking someone! \d+ s/);
  assert.equal(w.ereignisse.filter((e) => e.was === 'leuteWeg').length, 0, 'nobody falls');
});

test('civilians: stop the pair in time and they come back; too late and they are gone', () => {
  const w = welt(), k = new Kampagne([halteSchritt()], w, { mission: 0 });
  k.zustand = 'laeuft'; k._beginne(0);
  w.nah = 2; laufe(k, 4.2);
  w.nah = 0; laufe(k, 3);
  assert.ok(w.ereignisse.some((e) => e.was === 'leuteFrei'), 'freed');
  assert.match(w.zielText, /3 civilians/);
  w.nah = 2; const ev = laufe(k, 4.2 + 10.5);
  assert.equal(w.ereignisse.filter((e) => e.was === 'leuteWeg').length, 1);
  assert.ok(ev.some((e) => e.typ === 'leuteWeg' && e.rest === 2));
});

test('civilians: when all of them are taken, back to the last safe point and they are there again', () => {
  const w = welt(), k = new Kampagne([halteSchritt()], w, { mission: 0 });
  k.zustand = 'laeuft'; k._beginne(0);
  laufe(k, 1);
  w.nah = 2;
  laufe(k, 3 * 14.5);
  assert.equal(w.versetzt.length, 1, 'sent back');
  assert.equal(w.ereignisse.filter((e) => e.was === 'leute').length, 2, 'the step starts again with everyone');
  assert.equal(k.schrittNr, 1);
});

test('robots never just appear: every fight brings them by drone, even without landen', () => {
  const w = welt(), k = new Kampagne([{ id: 't', kapitel: 1, titel: 'T', start: [0, 0], zeit: 'nacht', wetter: 'trocken',
    schritte: [{ typ: 'kampf', ort: [0, 0], gegner: { laeufer: 7 }, text: 'Fight' }, { typ: 'funk', wer: 'mara', text: 'Done.' }] }], w, { mission: 0 });
  w.setze = () => assert.fail('a robot appeared out of nowhere');
  k.zustand = 'laeuft'; k._beginne(0);
  laufe(k, 8);
  assert.equal(w.landungen.reduce((n, l) => n + l.fr.length, 0), 7);
});

test('plaza hold (endlos): the drones keep coming to the very end, more at once', () => {
  const w = welt(), k = new Kampagne([halteSchritt({ sekunden: 90, takt: 6, endlos: true, zugleich: 12, gegner: { laeufer: 6 } })], w, { mission: 0 });
  k.zustand = 'laeuft'; k._beginne(0);
  const spaet = [];
  for (let t = 0; t < 88; t += 0.1) {
    k.schritt(0.1);
    if (w.feinde.length > 6) w.feinde.splice(0, w.feinde.length - 6);   // the player kills what lands
    if (t > 70 && w.landungen.length && !spaet.includes(w.landungen.length)) spaet.push(w.landungen.length);
  }
  assert.ok(w.landungen.reduce((n, l) => n + l.fr.length, 0) > 6, 'more robots than in the list: it refills');
  assert.ok(spaet.length >= 2, 'drones still landing in the last twenty seconds');
});

test('warte bis nah: ends as soon as the world says the drones are close', () => {
  const w = welt(); w.istNah = false; w.invasionNah = () => w.istNah;
  const m = { id: 't', kapitel: 1, titel: 'T', start: [0, 0], zeit: 'nacht', wetter: 'trocken',
    schritte: [{ typ: 'warte', sekunden: 60, bis: 'nah' }, { typ: 'setze', zeit: 'stromlos' }, { typ: 'warte', sekunden: 5 }] };
  const k = new Kampagne([m], w, { mission: 0 });
  k.zustand = 'laeuft'; k._beginne(0);
  laufe(k, 5);
  assert.equal(k.schrittNr, 0, 'still waiting');
  w.istNah = true; laufe(k, 0.3);
  assert.ok(w.zeiten.includes('stromlos'), 'power cut right after');
});

test('warte aufPause: the blackout lands in the pause of the city song (bible)', () => {
  const w = welt(); w.invasionNah = () => true; w.bisPause = () => 2;
  const m = { id: 't', kapitel: 1, titel: 'T', start: [0, 0], zeit: 'nacht', wetter: 'trocken',
    schritte: [{ typ: 'warte', sekunden: 60, bis: 'nah', aufPause: true }, { typ: 'setze', zeit: 'stromlos' }, { typ: 'warte', sekunden: 5 }] };
  const k = new Kampagne([m], w, { mission: 0 });
  k.zustand = 'laeuft'; k._beginne(0);
  laufe(k, 1.5);
  assert.ok(!w.zeiten.includes('stromlos'), 'drones are close, but the song has not reached its pause yet');
  laufe(k, 1);
  assert.ok(w.zeiten.includes('stromlos'), 'power cut in the pause');
});
