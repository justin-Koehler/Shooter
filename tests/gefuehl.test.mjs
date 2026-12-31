import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GEFUEHL, Puffer, nachsicht, schussFaktor, feuernde, Gnade } from '../quelle/gefuehl.js';
import { Held } from '../quelle/held.js';

test('vorgemerkte Eingabe: kurz vorher gedrückt zählt, zu früh nicht, nur einmal', () => {
  const p = new Puffer();
  p.merk('rolle', 1.0);
  assert.equal(p.nimm('rolle', 1.1), true);
  assert.equal(p.nimm('rolle', 1.12), false);
  p.merk('rolle', 2.0);
  assert.equal(p.nimm('rolle', 2.3), false);
});

test('aus vollem Leben tötet kein Treffer', () => {
  assert.equal(nachsicht(100, 100, 500), 99);
  assert.equal(nachsicht(100, 100, 30), 30);
});

test('die letzten 15 % halten doppelt so viel aus', () => {
  assert.equal(nachsicht(10, 100, 4), 2);
  assert.equal(nachsicht(25, 100, 20), 10 + 10 * 0.5);   // 10 über der Grenze voll, 10 darunter halb
  assert.equal(nachsicht(90, 100, 20), 20);
});

test('Held: Nachsicht nach Rüstung (Granit −20 %)', () => {
  const h = new Held(); h.setze({ leben: 190, ruestung: 0.8 });
  h.schaden(1000); assert.ok(!h.tot && h.leben >= 1);
  const f = new Held(); f.setze({ leben: 100, ruestung: 1 });
  f.leben = 10; f.schaden(10); assert.equal(f.leben, 5);
});

test('der letzte Schuss im Magazin trifft doppelt', () => {
  assert.equal(schussFaktor(1), 2); assert.equal(schussFaktor(5), 1);
});

test('feuernde zählt laufende Salven', () => {
  assert.equal(feuernde([{ salve: 2 }, { salve: 0 }, { salve: 1, tot: true }, { salve: 3 }]), 2);
});

test('drei Tode an derselben Stelle: weniger Roboter, anderswo nicht', () => {
  const g = new Gnade();
  g.tod(0, 0); g.tod(5, 5); assert.equal(g.milde(0, 0), 1);
  g.tod(-4, 3); assert.equal(g.milde(0, 0), GEFUEHL.milde);
  assert.equal(g.milde(200, 0), 1);
});

test('Welle ohne Treffer: die nächste kommt früher', () => {
  const g = new Gnade();
  assert.equal(g.wellenende(), GEFUEHL.druckPause);
  g.getroffen(); assert.equal(g.wellenende(), 1);
  assert.equal(g.wellenende(), GEFUEHL.druckPause);
});

import { zufall } from '../quelle/zufall.js';
import { Raum } from '../quelle/kollision.js';
import { avX, stZ } from '../quelle/plan.js';
import { Schlacht } from '../quelle/gegner.js';

const sp = (x, z) => ({ x, y: 0, z, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true });

test('höchstens drei Roboter feuern zugleich', () => {
  const s = new Schlacht(new Raum([]), zufall(3));
  const h = sp(avX(2), stZ(2));
  for (let i = 0; i < 8; i++) s.setze('laeufer', avX(2) + (i - 4) * 3, stZ(2) + 18);
  let meist = 0;
  for (let t = 0; t < 20; t += 1 / 30) { s.schritt(1 / 30, h, null); meist = Math.max(meist, s.gegner.filter((g) => g.salve > 0).length); }
  assert.ok(meist > 0, 'niemand hat geschossen');
  assert.ok(meist <= GEFUEHL.schuetzen, `zugleich feuernd: ${meist}`);
});

// kleinster seitlicher Abstand der Flugbahn eines Geschosses zum Helden (waagerecht)
const vorbeiflug = (q, h) => { const vx = q.vx, vz = q.vz, l = Math.hypot(vx, vz) || 1; return Math.abs(((h.x - q.x) * vz - (h.z - q.z) * vx) / l); };

test('neu entdeckt: der erste Schuss geht vorbei, der zweite zielt', () => {
  let erstVorbei = 0, zweitNah = 0;
  for (let n = 0; n < 12; n++) {
    const s = new Schlacht(new Raum([]), zufall(10 + n));
    const h = sp(avX(2), stZ(2));
    s.setze('laeufer', avX(2), stZ(2) + 16);
    const bahnen = [];
    for (let t = 0; t < 15 && bahnen.length < 2; t += 1 / 30) {
      const vor = s.geschosse.length;
      s.schritt(1 / 30, h, null);
      for (let i = vor; i < s.geschosse.length && bahnen.length < 2; i++) bahnen.push({ ...s.geschosse[i] });
    }
    assert.equal(bahnen.length, 2);
    if (vorbeiflug(bahnen[0], h) > 1.2) erstVorbei++;
    if (vorbeiflug(bahnen[1], h) < 1.2) zweitNah++;
  }
  assert.equal(erstVorbei, 12, `erster Schuss vorbei: ${erstVorbei}/12`);
  assert.ok(zweitNah >= 6, `zweiter Schuss nah: ${zweitNah}/12`);
});

// --- Wucht: Trauma, Vorrat, Stimmen, Serie
import { WUCHT, Trauma, rauschen, Vorrat, Stimmen, Serie, serieName, schwank } from '../quelle/gefuehl.js';

test('Trauma: sammelt sich, gedeckelt, fällt linear; Wackeln = Trauma²', () => {
  const t = new Trauma();
  t.zu(0.3); t.zu(0.3); assert.equal(t.wert, 0.6);
  t.zu(10); assert.equal(t.wert, WUCHT.deckel);
  assert.equal(t.trauma, 1); assert.equal(t.staerke, 1);
  t.setze(WUCHT.voll / 2); assert.equal(t.staerke, 0.25);   // halbes Trauma = ein Viertel Wackeln
  t.setze(1); t.schritt(0.25); assert.ok(Math.abs(t.wert - (1 - WUCHT.abbau * 0.25)) < 1e-9);
  t.schritt(5); assert.equal(t.wert, 0); assert.ok(t.x === 0);
  t.setze(-3); assert.equal(t.wert, 0);
});

test('Trauma: eigener Schuss kaum, Treffer mittel, Explosion groß; aus = sofort still', () => {
  const s = (b) => { const t = new Trauma(); t.setze(b); return t.staerke; };
  assert.ok(s(0.07) < 0.005, 'Schuss');                                 // main.js: +0.035/0.07 pro Treffer
  assert.ok(s(0.5) > 0.1 && s(0.5) < 0.3, 'Treffer');                   // getroffen: bis +0.5
  assert.ok(s(1.5) === 1, 'Koloss/Explosion');
  const t = new Trauma(); t.setze(1.2); t.schritt(0.016, false); assert.equal(t.wert, 0); assert.equal(t.staerke, 0);
});

test('Trauma: Ausschlag bleibt in der Grenze und ändert sich glatt (kein Flimmern)', () => {
  const t = new Trauma(); let max = 0, sprung = 0, alt = null;
  for (let i = 0; i < 600; i++) {
    t.setze(WUCHT.deckel); t.schritt(1 / 60);
    max = Math.max(max, Math.abs(t.x), Math.abs(t.y)); assert.ok(Math.abs(t.z) <= WUCHT.roll + 1e-12);
    if (alt !== null) sprung = Math.max(sprung, Math.abs(t.x - alt)); alt = t.x;
  }
  assert.ok(max <= WUCHT.winkel + 1e-12 && max > WUCHT.winkel * 0.5);
  assert.ok(sprung < WUCHT.winkel * 0.7, 'Schritt je Bild ' + sprung);
  for (let x = 0; x < 50; x += 0.37) { const r = rauschen(x, 4); assert.ok(r >= -1 && r <= 1); }
  assert.equal(rauschen(3, 1), rauschen(3, 1)); assert.notEqual(rauschen(3.5, 1), rauschen(3.5, 2));
});

test('Spieler: alte Schreiber (beben = min(cap, beben + x)) füllen das Trauma; Bildwackeln aus = kein Wackeln', async () => {
  const { Spieler } = await import('../quelle/spieler.js');
  const THREE = await import('three');
  const kam = new THREE.PerspectiveCamera(72, 1, 0.1, 100);
  const raum = { bewege() {} }, e = { war: () => false, rennen: false, vor: 0, seit: 0, dx: 0, dz: 0, maus: () => [0, 0] };
  const sp = new Spieler(kam, raum, e);
  sp.beben = Math.min(2.4, sp.beben + 0.5); assert.equal(sp.trauma.wert, 0.5);
  sp.beben = 3; assert.equal(sp.beben, WUCHT.deckel);
  sp.wackeln = false; sp.trauma.schritt(0.016, sp.wackeln); assert.equal(sp.beben, 0);
});

test('Vorrat: feste Plätze, frei werdende kommen zurück, voll = reihum überschreiben', () => {
  const v = new Vorrat(4), a = [v.nimm(), v.nimm(), v.nimm(), v.nimm()];
  assert.deepEqual([...a].sort(), [0, 1, 2, 3]); assert.equal(v.aktiv, 4);
  const x = v.nimm(), y = v.nimm(); assert.ok(x >= 0 && x < 4 && y !== x, 'voll: reihum');
  v.gib(2); v.gib(2); assert.equal(v.aktiv, 3, 'doppelt zurückgeben zählt einmal');
  assert.equal(v.nimm(), 2);
  for (let i = 0; i < 4; i++) v.gib(i); assert.equal(v.aktiv, 0);
  for (let i = 0; i < 1000; i++) v.gib(v.nimm()); assert.equal(v.aktiv, 0);
});

test('Stimmen: höchstens n Schichten zugleich, frei, sobald eine endet', () => {
  const s = new Stimmen(3);
  assert.ok(s.frei(0, 1) && s.frei(0, 2) && s.frei(0, 3)); assert.equal(s.frei(0, 1), false);
  assert.equal(s.laufend(0.5), 3); assert.ok(s.frei(1.5, 2)); assert.equal(s.laufend(1.5), 3);
});

test('Serie: Abschüsse kurz nacheinander zählen hoch, nach der Pause von vorn', () => {
  const s = new Serie(1.6);
  assert.equal(s.abschuss(10), 1); assert.equal(s.abschuss(11), 2); assert.equal(s.abschuss(12.5), 3);
  assert.equal(s.abschuss(20), 1);
  assert.equal(serieName(1), ''); assert.equal(serieName(2), 'DOUBLE KILL'); assert.equal(serieName(9), 'RAMPAGE');
  for (let i = 0; i < 100; i++) { const w = schwank(100, 0.05); assert.ok(w >= 95 && w <= 105); }
});

test('Gefuehlbild: Aufheben nutzt festen Vorrat (Teilchen, Ringe), alles erlischt wieder; Partner ohne Puls', async () => {
  const THREE = await import('three');
  const { Gefuehlbild, AUFHEBEN } = await import('../quelle/gefuehlbild.js');
  const scene = new THREE.Scene(), sp = { beben: 0, wackeln: true, fovKick: 0, tempo: 0, k: { boden: true } };
  const g = new Gefuehlbild({ scene, spieler: sp, klang: null, dokument: null });
  const kinder = scene.children.length, puffer = g.pos;
  for (let i = 0; i < 40; i++) g.aufsammeln(i % 2 ? 'herz' : 'unbekannt', { x: i, z: 0 });
  assert.equal(scene.children.length, kinder, 'keine neuen Objekte'); assert.equal(g.pos, puffer);
  assert.ok(g.vorrat.aktiv <= g.vorrat.n);
  assert.ok(sp.beben > 0, 'Aufheben ruckt leicht');
  for (let i = 0; i < 200; i++) g.schritt(1 / 60);
  assert.equal(g.vorrat.aktiv, 0); assert.equal(g.punkte.visible, false); assert.ok(g.ringe.every((m) => !m.visible));
  sp.beben = 0; g.aufsammeln('akte', { x: 0, z: 0 }, true); assert.equal(sp.beben, 0, 'Partner: kein Ruck bei mir');
  assert.ok(AUFHEBEN.herz.leben && AUFHEBEN._);
  // Serie und Kick
  assert.equal(g.abschuss(), 1); g.schritt(0.5); assert.equal(g.abschuss(), 2); assert.ok(sp.fovKick > 0);
  sp.wackeln = false; sp.fovKick = 0; g.kick(3); assert.equal(sp.fovKick, 0, 'Bildwackeln aus: kein FOV-Kick');
});

test('Trefferart: die wichtigste Nachricht gewinnt, Dauerfeuer treibt die Kombo nicht hoch', async () => {
  const { trefferArt, wichtigster, Kombo, KOMBO } = await import('../quelle/gefuehl.js');
  assert.equal(trefferArt({ w: 20, art: 'panzer', bruch: true }), 'bruch'); assert.equal(trefferArt({ w: 0.2, art: 'normal' }), 'immun'); assert.equal(trefferArt({ w: 9, art: 'kopf' }), 'kritisch');
  assert.equal(wichtigster([{ w: 9, art: 'kopf' }, { w: 5, art: 'normal', schild: true }, { w: 3, art: 'normal' }]).schild, true); assert.equal(wichtigster([]), null);
  const k = new Kombo(); let hoch = 0; for (let i = 0; i < 60; i++) { if (k.treffer('normal')) hoch++; k.schritt(1 / 60); } assert.ok(k.punkte <= 8, String(k.punkte)); assert.equal(hoch, 0);
  for (let i = 0; i < 3; i++) if (k.treffer('tot')) hoch++; assert.equal(hoch, 1); assert.equal(k.stufe, 1); k.schritt(KOMBO.pause + 0.1); assert.equal(k.stufe, 0); assert.equal(k.punkte, 0);
});

import { trefferWucht, wuchtWerte } from '../quelle/gefuehl.js';
test('Gewicht: Abschuss wiegt mehr als ein Streifschuss, nur Schweres hält das Bild an', () => {
  assert.equal(trefferWucht([]), 0);
  assert.ok(trefferWucht([{ tot: true, w: 40 }]) > trefferWucht([{ art: 'kopf', w: 20 }]));
  assert.ok(trefferWucht([{ art: 'kopf', w: 20 }]) > trefferWucht([{ art: 'normal', w: 10 }]));
  assert.ok(trefferWucht([{ tot: true, w: 999 }]) <= 1);
  assert.equal(wuchtWerte(trefferWucht([{ art: 'normal', w: 999 }])).halt, 0);   // Dauerschaden hält nie das Bild an
  assert.equal(wuchtWerte(trefferWucht([{ schild: true, w: 999 }])).halt, 0);
  assert.equal(wuchtWerte(trefferWucht([{ art: 'kopf', w: 999 }])).halt, 0);
  assert.ok(wuchtWerte(trefferWucht([{ tot: true, w: 40 }])).halt > 0);
  assert.ok(wuchtWerte(1).halt <= 0.1);
});
