// Mission 2 after the player's wish (9 December): escort the grid technician from the Plaza to the West Substation.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Kampagne, pruefe } from '../quelle/kampagne.js';
import { MISSIONEN, SPRECHER } from '../quelle/kampagne_daten.js';
import { FOKUS, fokusMissionen } from '../quelle/fokus.js';

function welt() {
  return {
    p: { x: 0, z: 0 }, feinde: [], landungen: [], bild: [], nah: 0, dran: 0, marken: [],
    ort() { return this.p; }, lebend() { return this.feinde.length; },
    setze() { assert.fail('robots come by drone'); }, landen(x, z, fr) { this.landungen.push({ x, z, fr }); this.feinde.push(...fr); },
    plaetze(n, um) { return Array.from({ length: n }, () => ({ x: um[0] + 25, z: um[1] })); },
    raeume() { this.feinde.length = 0; }, funk() {}, ziel(t) { this.zielText = t; }, marke(o) { this.marken.push(o); }, zeit() {},
    wetter() {}, versetze(x, z) { this.p = { x, z }; }, weiter() { return false; }, boss() {}, ereignis() {},
    nahe(x, z, r) { return r <= 4 ? this.dran : this.nah; }, begleiter(o) { this.bild.push(o); },
  };
}
const mission = (extra = {}) => ({
  id: 't', kapitel: 1, titel: 'T', start: [0, 0], zeit: 'nacht', wetter: 'trocken',
  schritte: [{ typ: 'sicher' }, { typ: 'begleite', wer: 'oskar', von: [0, 0], ort: [0, 200], tempo: 4, text: 'Escort him', unterwegs: { alle: 40, start: 2, mehr: 1, gegner: ['laeufer'] }, ...extra },
    { typ: 'funk', wer: 'mara', text: 'Done.' }],
});
const laufe = (k, w, sek, folgt = true) => { for (let t = 0; t < sek; t += 0.1) { k.schritt(0.1); const b = w.bild[w.bild.length - 1]; if (folgt && b) w.p = { x: b.x, z: b.z - 3 }; } };

test('begleite: he walks to the target while you stay with him, and the step ends there', () => {
  const w = welt(), k = new Kampagne([mission()], w, { mission: 0 });
  k.zustand = 'laeuft'; k._beginne(0);
  laufe(k, w, 20);
  const b = w.bild[w.bild.length - 1];
  assert.ok(b.z > 60 && b.z < 200, 'on his way');
  assert.ok(b.laeuft);
  laufe(k, w, 60);
  assert.ok(k.schrittNr >= 2, 'arrived: next step');
});

test('begleite: he waits when you are far away, and ducks when robots are near him', () => {
  const w = welt(), k = new Kampagne([mission()], w, { mission: 0 });
  k.zustand = 'laeuft'; k._beginne(0);
  w.p = { x: 80, z: 0 };
  laufe(k, w, 5, false);
  assert.equal(w.bild[w.bild.length - 1].z, 0, 'waits for you');
  assert.match(w.zielText, /waits/);
  w.p = { x: 0, z: -3 }; w.nah = 2;
  laufe(k, w, 5, false);
  const b = w.bild[w.bild.length - 1];
  assert.ok(b.duckt && !b.laeuft && b.z === 0, 'takes cover');
});

test('begleite: more and more robots on the way, all dropped by drones near him', () => {
  const w = welt(), k = new Kampagne([mission()], w, { mission: 0 });
  k.zustand = 'laeuft'; k._beginne(0);
  laufe(k, w, 60);
  const n = w.landungen.map((l) => l.fr.length);
  assert.ok(n.length >= 3, 'several drops on the way');
  for (let i = 1; i < n.length; i++) assert.ok(n[i] >= n[i - 1], 'each group at least as big as the one before');
  assert.ok(n[n.length - 1] > n[0], 'and they grow');
});

test('begleite: robots right next to him hurt him; if he falls, back to the safe point', () => {
  const w = welt(), k = new Kampagne([mission({ leben: 20, schaden: 10 })], w, { mission: 0 });
  k.zustand = 'laeuft'; k._beginne(0);
  w.dran = 1;
  laufe(k, w, 3, false);
  assert.equal(k.schrittNr, 1, 'restarted at the escort');
  assert.ok(w.bild.includes(null) || w.bild[w.bild.length - 1].z === 0, 'he is back at the start');
});

test('mission 2 of chapter 1: escort the technician from the Plaza to the West Substation, then the power comes back', () => {
  const ids = fokusMissionen(MISSIONEN).map((m) => m.id);
  assert.equal(ids[1], 'techniker');
  assert.ok(MISSIONEN.some((m) => m.id === 'sendepause'), 'the old mission stays in the code for later');
  const m = MISSIONEN.find((x) => x.id === 'techniker');
  assert.equal(m.kapitel, 1);
  const b = m.schritte.find((s) => s.typ === 'begleite');
  assert.ok(b && SPRECHER[b.wer], 'a new figure with a voice');
  assert.ok(Math.hypot(b.von[0], b.von[1]) < 40, 'he starts at the Plaza');
  assert.ok(b.ort[0] < -300, 'the West Substation is far west');
  assert.ok(b.unterwegs && b.unterwegs.mehr > 0, 'more robots the further you go');
  const i = m.schritte.indexOf(b);
  assert.ok(m.schritte.slice(i).some((s) => s.typ === 'setze' && s.zeit === 'nacht'), 'the lights come back');
  assert.deepEqual(pruefe([m], SPRECHER), []);
});
