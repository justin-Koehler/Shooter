import test from 'node:test';
import assert from 'node:assert/strict';
import { Training, ROBOTER, START, TRAINING } from '../quelle/training.js';
import { planeBrooklyn, biege } from '../quelle/brooklynplan.js';
import { Raum, stoffVon } from '../quelle/kollision.js';
import { Schlacht } from '../quelle/gegner.js';
import { GRENZE } from '../quelle/plan.js';

const P = planeBrooklyn();
function spiel() {
  Object.assign(GRENZE, P.grenze);
  const raum = new Raum(P.kaesten.map((b) => ({ ...b }))), schlacht = new Schlacht(raum, () => 0.5);
  const spieler = { k: { x: 0, y: 0, z: 0, h: 1.8, r: 0.36 }, setzeOrt(x, z, gier) { Object.assign(this.k, { x, z }); this.gier = gier; } };
  const anzeige = { welle(a, b) { this.w = [a, b]; }, ziel() {} };
  const gefecht = { schlacht, extra: [], setze: (art, x, z) => schlacht.setze(art, x, z) };
  const t = new Training({ gefecht, raum, anzeige, spieler, grenze: P.grenze }).beginne(), schuesse = [];
  const lauf = (s) => { for (let i = 0; i < s * 60; i++) { for (const e of schlacht.schritt(1 / 60, spieler.k, [])) if (e.typ === 'schuss' || e.typ === 'spielerTreffer') schuesse.push(e); t.schritt(1 / 60); } };
  return { t, raum, schlacht, spieler, anzeige, lauf, schuesse };
}

test('fünf Roboter stehen frei auf ihren Plätzen, einer oben auf dem Steg, keiner greift an', () => {
  const s = spiel(); s.lauf(20);
  assert.equal(ROBOTER.length, 5); assert.equal(s.schlacht.gegner.length, 5); assert.equal(s.schuesse.length, 0);
  s.t.plaetze.forEach((q) => {
    const k = q.g.k, nah = Math.min(...q.p.weg.map((o) => Math.hypot(o.x - k.x, o.z - k.z)));
    if (q.p.weg.length === 1) assert.ok(nah < 0.3, `${q.p.was}: ${nah.toFixed(2)} m daneben`);
    assert.ok(k.boden !== false && Math.abs(k.y - (q.p.was.includes('Steg') ? 3.3 : 0.1)) < 0.25, `${q.p.was}: Höhe ${k.y.toFixed(2)}`);
  });
});

test('Straße, Wand, Hochbahnträger und Fahrzeug liegen in Reichweite', () => {
  const nah = P.kaesten.filter((b) => Math.hypot((b.x0 + b.x1) / 2 - biege(START.x, 36), (b.z0 + b.z1) / 2 - 36) < 22);
  assert.ok(nah.some((b) => b.stuetze && stoffVon(b) === 'stahl')); assert.ok(nah.some((b) => b.haus && stoffVon(b) === 'beton')); assert.ok(nah.some((b) => stoffVon(b) === 'stahl' && b.deckung));
});

test('der Läufer läuft wirklich hin und her', () => {
  const s = spiel(), q = s.t.plaetze[3], xs = []; s.lauf(0.1);
  for (let i = 0; i < 40; i++) { s.lauf(0.25); xs.push(q.g.k.x); }
  assert.ok(Math.max(...xs) - Math.min(...xs) > 7);
});

test('gefallene Roboter kommen wieder; ein weggestoßener geht zurück an seinen Platz', () => {
  const s = spiel(); s.lauf(0.5);
  const q = s.t.plaetze[0], alt = q.g; s.schlacht.treffe(alt, 9999, false, false); s.lauf(TRAINING.wieder - 0.5);
  assert.equal(s.schlacht.gegner.length, 4); s.lauf(1); assert.equal(s.schlacht.gegner.length, 5); assert.notEqual(q.g, alt);
  s.schlacht.treffe(q.g, 1, false, false, 1, { x: 9, z: 0, y: 3 }); s.lauf(0.3);
  assert.ok(Math.abs(q.g.k.x - q.p.weg[0].x) > 0.8); s.lauf(6); assert.ok(Math.abs(q.g.k.x - q.p.weg[0].x) < 0.3);
});

test('der Bulwark hält den Schild zum Spieler; gebrochen steht er offen und fasst sich wieder', () => {
  const s = spiel(); s.lauf(3); const g = s.t.plaetze[1].g, k = s.spieler.k, l = Math.hypot(k.x - g.k.x, k.z - g.k.z), v = { x: (g.k.x - k.x) / l, z: (g.k.z - k.z) / l };
  const voll = g.leben + g.ruestung; s.schlacht.treffe(g, 20, false, false, 1, v, null, v); assert.ok(voll - g.leben - g.ruestung < 3);
  s.schlacht.treffe(g, 20, false, false, 1, { x: -v.x, z: -v.z }, null, { x: -v.x, z: -v.z }); assert.ok(voll - g.leben - g.ruestung > 12);
  s.schlacht.treffe(g, 100, false, false, 20, v, null, v); assert.equal(g.az, 'gebrochen'); s.lauf(4); assert.equal(g.az, 'wacht');
});

test('ein stehender Roboter gilt nie als verirrt, und sein Zucken nach einem Treffer endet', () => {
  const s = spiel(), q = s.t.plaetze[0]; s.lauf(0.5); q.g.stehtUhr = 6; s.lauf(0.1); assert.equal(q.g.stehtUhr, 0);
  s.schlacht.treffe(q.g, 10, false, false, 1, { x: 0, z: -1 }); assert.ok(q.g.zuck); s.lauf(0.5); assert.ok(!q.g.zuck);
});

test('Schaden je Sekunde: ein einzelner Schuss ist kein Rekord von tausend', () => {
  const s = spiel(); s.lauf(0.5); s.schlacht.treffe(s.t.plaetze[0].g, 30, false, false); s.lauf(TRAINING.pause + 0.5);
  assert.ok(s.t.best > 20 && s.t.best <= 31, String(s.t.best)); assert.equal(s.t.summe, 0);
});
