// Ballasts Regeln: Schwung, Seil, Fäuste, Notbremsung, Schwungräder
import test from 'node:test';
import assert from 'node:assert/strict';
import { Ballast, BALLAST } from '../quelle/ballast.js';
import { Raum } from '../quelle/kollision.js';
import { Held } from '../quelle/held.js';
import { TRIO } from '../quelle/heldenkonfig.js';
import { planeBrooklyn } from '../quelle/brooklynplan.js';

const koerper = (x = 0, z = 0, y = 0) => ({ x, y, z, vy: 0, r: TRIO.ballast.koerper.r, h: TRIO.ballast.koerper.h, boden: true });
const EIN = { vor: 0, seit: 0, gier: 0, sprung: false, gesperrt: false };
const lauf = (b, k, raum, sek, e = {}, hz = 60, je = null) => { for (let i = 0; i < Math.round(sek * hz); i++) { b.bewege(1 / hz, { ...EIN, ...e }, k, raum); if (je) je(i); } };
const typen = (b) => b.ereignisse().map((e) => e.typ);
const kasten = (x0, x1, z0, z1, y1 = 8, y0 = 0) => ({ x0, x1, z0, z1, y0, y1 });
const leer = () => new Raum([]);
const HAU = { feuer: false, laden: false, nah: false, bremse: false, ulti: false, boden: true };
const kampf = (b, sek, e = {}) => { const aus = []; for (let i = 0; i < Math.round(sek * 60); i++) { b.schritt(1 / 60, { ...HAU, ...e }); aus.push(...b.ereignisse()); } return aus; };

test('Gehen in 0,2 s auf 5,5 m/s, dann Anlauf bis höchstens 17', () => {
  const b = new Ballast(), k = koerper(), r = leer();
  lauf(b, k, r, 0.2, { vor: 1 }); assert.ok(b.tempo >= 5.3 && b.tempo < 6.2, b.tempo);
  lauf(b, k, r, 3, { vor: 1 }); assert.ok(b.tempo > 10 && b.tempo < 15, b.tempo);
  lauf(b, k, r, 30, { vor: 1 }); assert.ok(b.tempo <= 17.001 && b.tempo > 16.5, b.tempo);
});
test('rückwärts und seitwärts langsamer, ohne Eingabe rollt er aus, Gegenrichtung bremst', () => {
  const r = leer(), b = new Ballast(), k = koerper();
  lauf(b, k, r, 1, { vor: -1 }); assert.ok(Math.abs(b.tempo - 5.5 * 0.75) < 0.05);
  b.abbruch(); lauf(b, k, r, 1, { seit: 1 }); assert.ok(Math.abs(b.tempo - 5.5 * 0.85) < 0.05);
  b.abbruch(); b.vz = -15; lauf(b, k, r, 0.5); assert.ok(b.tempo > 10 && b.tempo < 13);
  lauf(b, k, r, 0.5, { vor: -1 }); assert.ok(b.vz > -3, String(b.vz));
});
test('gleiche Strecke bei 30 und 144 Bildern je Sekunde', () => {
  const weg = (hz) => { const b = new Ballast(), k = koerper(); lauf(b, k, leer(), 4, { vor: 1 }, hz); return -k.z; };
  assert.ok(Math.abs(weg(30) - weg(144)) < 0.6, `${weg(30)} ${weg(144)}`);
});
test('Sprung: 1,2 m aus dem Stand, mit Tempo viel weiter; Schwung bleibt in der Luft', () => {
  const sprung = (v) => { const b = new Ballast(), k = koerper(); b.vz = -v; let h = 0; b.bewege(1 / 60, { ...EIN, sprung: true, vor: v ? 1 : 0 }, k, leer()); while (!k.boden) { b.bewege(1 / 60, { ...EIN, vor: v ? 1 : 0 }, k, leer()); h = Math.max(h, k.y); } return { h, weit: -k.z, v: b.tempo }; };
  const s = sprung(0), t = sprung(16);
  assert.ok(Math.abs(s.h - 1.2) < 0.12, String(s.h)); assert.ok(t.weit > 12, String(t.weit)); assert.ok(t.v > 15);
});
test('schneller Aufprall: nicht durch dünne Wand, auch nicht mit 28 m/s und 20 Bildern', () => {
  const r = new Raum([kasten(-20, 20, -10.1, -10)]);
  for (const v of [17, 28]) { const b = new Ballast(), k = koerper(); b.vz = -v; lauf(b, k, r, 2, { vor: 1 }, 20); assert.ok(k.z > -10 + k.r - 0.01, String(k.z)); assert.ok(b.tempo < 6); }
});
test('Wand schräg angefahren: gleitet weiter statt zu stehen', () => {
  const b = new Ballast(), k = koerper(0, 0), r = new Raum([kasten(3, 4, -100, 100)]);
  b.vx = 5; b.vz = -14; lauf(b, k, r, 1); assert.ok(-b.vz > 4, String(b.vz)); assert.ok(k.x <= 3 - k.r + 0.01);
});
test('Stufe hinauf kostet keinen Schwung, niedrige Hindernisse werden übersprungen', () => {
  const b = new Ballast(), k = koerper(0, 0), r = new Raum([kasten(-3, 3, -60, -5, 0.14)]);
  b.vz = -14; lauf(b, k, r, 1, { vor: 1 }); assert.ok(b.tempo > 13.5); assert.ok(Math.abs(k.y - 0.14) < 0.02);
  const c = new Ballast(), k2 = koerper(0, 0), r2 = new Raum([kasten(-3, 3, -9, -7, 1)]);
  c.vz = -12; lauf(c, k2, r2, 1.5, { vor: 1 }); assert.ok(k2.z < -9, String(k2.z)); assert.ok(c.tempo > 9, String(c.tempo));
});

test('Seil: Kurve um den Pfeiler, Schwung bleibt, wächst mit Eingabe und trägt nach dem Loslassen', () => {
  const b = new Ballast(), k = koerper(6, 0), r = new Raum([kasten(-0.36, 0.36, -0.36, 0.36, 6.3)]);
  b.vz = -10; assert.ok(b.anker({ x: 0.7, y: 5.2, z: 0 }, k));
  let weit = 0, winkel = 0, alt = Math.atan2(k.z, k.x);
  for (let i = 0; i < 240 && b.seil; i++) {
    const g = Math.atan2(-b.vx, -b.vz); b.bewege(1 / 60, { ...EIN, vor: 1, gier: g }, k, r);
    weit = Math.max(weit, Math.hypot(k.x - 0.7, k.z)); const a = Math.atan2(k.z, k.x); winkel += Math.atan2(Math.sin(a - alt), Math.cos(a - alt)); alt = a;
  }
  assert.ok(b.seil, 'hält'); assert.ok(weit < 7.2, String(weit)); assert.ok(Math.abs(winkel) > Math.PI * 2, String(winkel)); assert.ok(b.tempo > 14, String(b.tempo));
  const v = b.tempo; b.loslassen(); lauf(b, k, r, 0.05); assert.ok(b.tempo > v - 1);
});
test('Seil ohne Eingabe verliert kaum Schwung', () => {
  const b = new Ballast(), k = koerper(8, 0); b.vz = -12; b.anker({ x: 0, y: 5, z: 0 }, k);
  lauf(b, k, leer(), 1.5); assert.ok(b.tempo > 10.5 && b.tempo <= 12.01, String(b.tempo));
});
test('Seil aus dem Stand: die Winde zieht ihn zum Haken, auch hoch und ohne Eingabe, und lässt am Ende los', () => {
  for (const hz of [20, 60, 144]) for (const p of [{ x: 0, y: 5.2, z: -18 }, { x: 8, y: 13, z: -8 }, { x: 0, y: 1.8, z: -15, oese: false }]) {
    const b = new Ballast(), k = koerper(); assert.ok(b.anker(p, k)); let nah = 99, t = 0;
    while (b.seil && t < 3) { b.bewege(1 / hz, EIN, k, leer()); nah = Math.min(nah, Math.hypot(k.x - p.x, k.y + 1.4 - p.y, k.z - p.z)); t += 1 / hz; }
    assert.ok(!b.seil && nah < 3.2 && t < 2.2, JSON.stringify([hz, p, nah, t])); assert.ok(k.vy > 5, 'Wurf nach oben');
  }
});
test('Winde: loslassen behält den Schwung, an der Wand bleibt er nicht hängen', () => {
  const b = new Ballast(), k = koerper(); b.anker({ x: 0, y: 6, z: -20 }, k); lauf(b, k, leer(), 0.6); const v = b.tempo; b.loslassen(); assert.ok(v > 11, String(v)); lauf(b, k, leer(), 0.1); assert.ok(b.tempo > v - 1);
  const c = new Ballast(), l = koerper(), r = new Raum([kasten(-3, 3, -8, -7, 2.6), kasten(-9, 9, -14, -13, 9)]); c.anker({ x: 0, y: 2.2, z: -12.9, oese: false }, l); lauf(c, l, r, 3); assert.equal(c.seil, null);
});
test('Seil reißt: verdeckt, versetzt, zu weit; danach zieht nichts mehr', () => {
  const p = { x: 0, y: 5, z: -10 };
  const r = new Raum([]), b = new Ballast(), k = koerper(); assert.ok(b.anker(p, k)); r.dazu(kasten(-3, 3, -5, -4.5, 9)); lauf(b, k, r, 0.5);
  assert.equal(b.seil, null); assert.ok(typen(b).includes('riss'));
  const c = new Ballast(), k2 = koerper(); c.anker(p, k2); c.vx = 9; lauf(c, k2, leer(), 0.05); k2.x = 40; lauf(c, k2, leer(), 1 / 60); assert.equal(c.seil, null); assert.equal(c.tempo, 0);
  assert.equal(new Ballast().anker({ x: 0, y: 5, z: -40 }, koerper()), false);
});
test('Seil am Boden hebt ihn nicht aus, in der Luft schwingt es ihn', () => {
  const b = new Ballast(), k = koerper(7, 0); b.vz = -9; b.anker({ x: 0, y: 5, z: 0 }, k); let h = 0; lauf(b, k, leer(), 2, {}, 60, () => { h = Math.max(h, k.y); }); assert.ok(h < 0.05, String(h));
  const c = new Ballast(), l = koerper(0, 9, 9); l.boden = false; c.anker({ x: 0, y: 16, z: 0 }, l); c.vz = -8; let tief = 99; lauf(c, l, leer(), 0.8, {}, 60, () => { tief = Math.min(tief, l.y); }); assert.ok(tief > 1.5, String(tief)); assert.ok(l.z < 6);
});
test('Hakenziel: Öse vor Wand, nichts hinter Mauern, nichts am Boden', () => {
  const o = { x: 0, y: 2, z: 0 }, vorn = { x: 0, y: 0, z: -1 }, d = (y) => { const l = Math.hypot(1, y); return { x: 0, y: y / l, z: -1 / l }; };
  const wand = new Raum([kasten(-9, 9, -13, -12, 12)]);
  assert.equal(Ballast.ziel([{ x: 1, y: 4, z: -10 }], o, vorn, wand).oese, true);
  assert.equal(Ballast.ziel([{ x: 0, y: 4, z: -16 }], o, d(0.3), wand).oese, false);
  assert.equal(Ballast.ziel([], o, vorn, wand).oese, false);   // Augenhöhe: die Winde zieht ihn hin
  assert.equal(Ballast.ziel([], o, d(-0.1), wand), null);
  assert.equal(Ballast.ziel([], o, vorn, leer()), null);
});

test('Faustfolge aus dem Stand: 55, 55, 90 mit Druckwelle', () => {
  const b = new Ballast(), s = kampf(b, 1.4, { feuer: true }).filter((e) => e.typ === 'schlag');
  assert.deepEqual(s.map((e) => Math.round(e.schaden)), [55, 55, 90]); assert.deepEqual(s.map((e) => e.welle > 0), [false, false, true]);
});
test('Schienenbrecher: 80 bis 150 je nach Ladung, Abbruch löst nichts aus', () => {
  const b = new Ballast(), los = (sek) => { kampf(b, sek, { laden: true }); const s = kampf(b, 0.05).find((e) => e.typ === 'schiene'); kampf(b, 1); return s.schaden; };
  assert.equal(Math.round(los(0.1)), 80); assert.equal(Math.round(los(1.5)), 150); const m = los(0.6); assert.ok(m > 95 && m < 135);
  kampf(b, 1, { laden: true }); b.ruhe(); assert.equal(kampf(b, 0.5).length, 0);
});
test('Ramme nur mit Tempo und Schlag; jeder Gegner einmal, dann gesperrt', () => {
  const b = new Ballast(), g = {};
  b.vz = -8; assert.ok(!kampf(b, 0.1, { feuer: true }).some((e) => e.typ === 'ramme'));
  b.neu(); b.vz = -14; assert.equal(kampf(b, 0.5).length, 0, 'ohne Eingabe keine Ramme');
  assert.ok(kampf(b, 1 / 60, { feuer: true }).some((e) => e.typ === 'ramme')); assert.equal(Math.round(b.rammSchaden()), 96);
  b.gerammt([g]); assert.ok(b.gesperrte().has(g)); assert.ok(b.rad.einschlag); assert.ok(b.tempo < 14 && b.tempo > 10);
  kampf(b, 0.9); assert.ok(!b.gesperrte().has(g));
});

test('Notbremsung: Mindestschutz aus dem Stand, mehr mit Schwung, Schwung ist weg, Abklingzeit', () => {
  const b = new Ballast(); const a = kampf(b, 1 / 60, { bremse: true }).find((e) => e.typ === 'bremse'); assert.equal(b.schild.punkte, 90); assert.equal(a.bricht, false);
  assert.ok(!kampf(b, 1, { bremse: true }).some((e) => e.typ === 'bremse'));
  b.neu(); b.vz = -16; const c = kampf(b, 1 / 60, { bremse: true }).find((e) => e.typ === 'bremse');
  assert.ok(b.schild.punkte > 300); assert.ok(c.schaden > a.schaden * 3 && c.radius > a.radius && c.bricht); assert.equal(b.tempo, 0);
});
test('Notbremsung in der Luft schlägt erst am Boden ein, mit Fallhöhe', () => {
  const b = new Ballast(), k = koerper(0, 0, 6), r = leer(); k.boden = false; b.vz = -14; b.bewege(1 / 60, EIN, k, r);
  b.schritt(1 / 60, { ...HAU, bremse: true, boden: false }); assert.deepEqual(typen(b), ['sturz']);
  lauf(b, k, r, 1); const e = b.ereignisse().find((x) => x.typ === 'bremse'); assert.ok(e.tempo > 18, String(e && e.tempo)); assert.equal(b.sturz, null);
});
test('Schild fängt Schaden vor Rüstung und Leben, Rest geht durch', () => {
  const b = new Ballast(), h = new Held(); h.setze(TRIO.ballast); h.schirm = (w) => b.schirm(w); kampf(b, 1 / 60, { bremse: true });
  assert.ok(h.schaden(20)); assert.ok(h.geblockt); assert.equal(h.panzer, 200); assert.equal(h.leben, 450); assert.equal(b.schild.punkte, 45);
  h.schaden(40); assert.equal(b.schild, null); assert.ok(h.panzer < 200 && h.panzer > 170, String(h.panzer));
});

test('Schwungräder: Strecke, Ramme, Schutz unter Beschuss; Bremsen im Stand zählt nicht', () => {
  const b = new Ballast(), k = koerper(), r = leer();
  kampf(b, 1 / 60, { bremse: true }); b.schirm(60); assert.ok(!b.rad.traegheit, 'aus dem Stand');
  b.neu(); lauf(b, k, r, 9, { vor: 1 }); assert.ok(b.rad.antrieb); assert.equal(b.phase, 'sammeln');
  kampf(b, 1 / 60, { feuer: true }); b.gerammt([{}]); assert.ok(b.rad.einschlag);
  kampf(b, 1 / 60, { bremse: true }); assert.ok(!b.rad.traegheit, 'ohne Treffer'); b.schirm(50); assert.ok(b.rad.traegheit); assert.ok(b.bereit);
});
test('Antrieb: langsames Laufen lädt nicht, Pausen setzen zurück', () => {
  const b = new Ballast(), k = koerper(); lauf(b, k, leer(), 60, { seit: 1 }); assert.equal(b.strecke, 0);
  b.vz = -14; lauf(b, k, leer(), 1.5, { vor: 1 }); assert.ok(b.antrieb > 0.3); b.vx = b.vz = 0; lauf(b, k, leer(), 1); assert.equal(b.antrieb, 0);
});
const fertig = () => { const b = new Ballast(); for (const id of ['antrieb', 'einschlag', 'traegheit']) b._raste(id); b.ereignisse(); return b; };
test('Entgleisung: 8 s, bis 28 m/s, prallt von Wänden ab, lädt sich nicht selbst, endet sauber', () => {
  const b = fertig(), k = koerper(), r = new Raum([kasten(-60, 60, -41, -40), kasten(-60, 60, 40, 41), kasten(-41, -40, -60, 60), kasten(40, 41, -60, 60)]);
  b.schritt(1 / 60, { ...HAU, ulti: true }); assert.ok(b.aktiv);
  let max = 0, prall = 0, t = 0;
  while (b.aktiv && t < 20) { t += 1 / 60; b.bewege(1 / 60, { ...EIN, gier: 0.6 }, k, r); b.schritt(1 / 60, HAU); max = Math.max(max, b.tempo); prall += typen(b).filter((x) => x === 'abprall').length; b.gerammt([{}]); assert.ok(Math.abs(k.x) < 40 && Math.abs(k.z) < 40); }
  assert.ok(Math.abs(t - 8) < 0.1, String(t)); assert.ok(max > 24 && max <= 28.001, String(max)); assert.ok(prall >= 2, String(prall));
  assert.ok(b.tempo <= 17.001); assert.deepEqual(b.rad, { antrieb: false, einschlag: false, traegheit: false });
  kampf(b, 1.1); assert.equal(b.phase, 'sammeln');
});
test('Ulti ohne drei Räder zündet nicht; Respawn behält Räder, neuer Lauf löscht sie', () => {
  const b = new Ballast(); b._raste('antrieb'); assert.ok(kampf(b, 1 / 60, { ulti: true }).some((e) => e.typ === 'leer')); assert.ok(!b.aktiv);
  b.vx = 9; b.neu(false); assert.ok(b.rad.antrieb); assert.equal(b.tempo, 0); b.neu(true); assert.ok(!b.rad.antrieb);
  const c = fertig(); c.neu(false); assert.ok(c.bereit); c.schritt(1 / 60, { ...HAU, ulti: true }); c.neu(false); assert.equal(c.phase, 'sammeln');
});
test('harte Landung ab 5 m erzeugt eine Druckwelle, kleine Sprünge nicht', () => {
  const fall = (y) => { const b = new Ballast(), k = koerper(0, 0, y); k.boden = false; lauf(b, k, leer(), 1.5); return b.ereignisse().find((e) => e.typ === 'landung'); };
  assert.ok(fall(6).welle); assert.equal(fall(2).welle, false); assert.equal(fall(0.5), undefined);
});

test('Brooklyn: Hakenösen halten, sind erreichbar; Pflichtwege sind frei', () => {
  const P = planeBrooklyn(), r = new Raum(P.kaesten); assert.ok(P.haken.length > 8);
  let gut = 0; for (const p of P.haken) { if (P.punkte.some((q) => { const d = Math.hypot(p.x - q.x, p.y - 2.1, p.z - q.z); return d > 2 && d < 20 && r.sicht(q.x, 2.1, q.z, p.x, p.y, p.z); })) gut++; }
  assert.ok(gut >= P.haken.length * 0.8, `${gut} von ${P.haken.length}`);
});

test('Im Spiel: der Bremsschild macht nicht unverwundbar, sondern schluckt Treffer, leert sich und lädt die Trägheit', async () => {
  const stumm = () => new Proxy(function () {}, { get: (z, n) => (n === Symbol.toPrimitive ? () => 0 : n in z && n !== 'name' && n !== 'length' ? z[n] : (z[n] = stumm())), set: (z, n, w) => { z[n] = w; return true; }, apply: () => stumm() });
  const THREE = await import('three'), { baueBallast } = await import('../quelle/ballastspiel.js'), held = new Held(); held.max = held.leben = 450;
  const c = Object.assign(stumm(), { held, scene: new THREE.Scene(), kamera: new THREE.PerspectiveCamera(), haken: [], handy: false, spieler: { k: { x: 0, y: 0, z: 0, vy: 0, boden: true, r: 0.5, h: 2 }, gier: 0, beben: 0 } });
  const alt = globalThis.document; globalThis.document = { createElement: () => stumm(), getElementById: () => stumm() }; let B; try { B = baueBallast(c); B.neu(true); } finally { if (alt) globalThis.document = alt; else delete globalThis.document; }
  B.b.vz = -14; B.b.schritt(1 / 60, { bremse: true, boden: true }); assert.ok(B.b.schild, 'die Notbremsung gibt einen Schild');
  const voll = B.b.schild.punkte; B.anzeige(); assert.equal(held.schildPunkte, voll); assert.equal(held.schutz, 0, 'kein Schutz vor allem');
  held.schaden(50); B.anzeige(); assert.ok(held.schildPunkte < voll); assert.equal(held.leben, 450); assert.ok(B.b.rad.traegheit, 'abgefangener Schaden rastet das Schwungrad ein');
  for (let i = 0; i < 20; i++) { held.schaden(50); B.anzeige(); } assert.equal(held.schildPunkte, 0); assert.ok(held.leben < 450, 'danach geht es ans Leben');
});
