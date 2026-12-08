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
    setze(art, x, z) { assert.ok(aufStrasse(x, z), 'Roboter abseits der Straße'); this.feinde.push({ art, t: opt.kampfzeit || 1.5 }); this.log.push('setze ' + art); },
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
    w.spiele(0.1);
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
