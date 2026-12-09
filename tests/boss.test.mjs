import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zufall } from '../quelle/zufall.js';
import { Raum } from '../quelle/kollision.js';
import { Schlacht } from '../quelle/gegner.js';
import { Boss, Arena, ANGRIFFE } from '../quelle/boss.js';
import { Held } from '../quelle/held.js';

const held = (x, z) => ({ x, y: 0, z, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true });
function aufbau(opt = {}) {
  const s = new Schlacht(new Raum([]), zufall(opt.zufall || 3));
  const g = s.setze('koloss', 0, -16);
  g.zustand = 'jagt';
  if (!opt.schichten) { g.schild = g.ruestung = 0; g.a = { ...g.a, schild: 0 }; }   // hier geht es um den Boss, nicht um Schild und Rüstung
  const arena = new Arena(0, 0, 36);
  const b = new Boss(g, s, { name: 'Grundstein', arena, wartet: !!opt.wartet, r: zufall(9) });
  return { s, g, b, arena };
}
// Lässt Schlacht und Boss laufen; je(t, ereignisse) darf false liefern, um abzubrechen.
function lauf({ s, b }, sp, sek, je, dt = 1 / 30) {
  const alle = [];
  for (let t = 0; t < sek; t += dt) {
    const e = [...s.schritt(dt, sp, null), ...b.schritt(dt, sp)];
    for (const x of e) { x.t = t; alle.push(x); }
    if (je && je(t, e) === false) break;
  }
  return alle;
}

test('der Boss wartet unverwundbar, bis der Held die Arena betritt; dann Auftritt, dann Kampf', () => {
  const A = aufbau({ wartet: true }), { s, g, b } = A;
  const sp = held(0, 70);
  lauf(A, sp, 3);
  assert.equal(b.zustand, 'wartet');
  assert.ok(Math.hypot(g.k.x, g.k.z + 16) < 0.5, 'steht still');
  s.treffe(g, 100, false, true);
  assert.equal(g.leben, g.max, 'im Warten unverwundbar');
  assert.ok(!A.arena.zu);
  sp.z = 20;
  const e = lauf(A, sp, 0.2);
  assert.ok(e.some((x) => x.typ === 'erwacht'));
  assert.ok(A.arena.zu, 'die Arena schließt sich');
  assert.equal(b.zustand, 'auftritt');
  s.treffe(g, 100, false, true);
  assert.equal(g.leben, g.max, 'im Auftritt unverwundbar');
  lauf(A, sp, 4);
  assert.equal(b.zustand, 'kampf');
  s.treffe(g, 100, false, false);
  assert.ok(g.leben < g.max);
});

test('zweite Phase bei halber Kraft: kurz unverwundbar, danach schneller und mit neuen Angriffen', () => {
  const A = aufbau(), { s, g, b } = A;
  const sp = held(0, 6);
  lauf(A, sp, 3.5);
  assert.equal(b.phase, 1);
  const tempo1 = g.tempoF || 1;
  g.leben = g.max * 0.52;
  s.treffe(g, g.max * 0.05, false, false);
  const e = lauf(A, sp, 0.1);
  assert.ok(e.some((x) => x.typ === 'phase'));
  assert.equal(b.phase, 2);
  const vorher = g.leben;
  s.treffe(g, 200, false, true);
  assert.equal(g.leben, vorher, 'beim Phasenwechsel unverwundbar');
  lauf(A, sp, 4);
  assert.equal(b.zustand === 'kampf' || !!b.angriff, true);
  assert.ok((g.tempoF || 1) > tempo1, 'schneller');
  // in Phase 2 kommen Druckwelle und Strahl dazu
  const arten = new Set(lauf(A, held(0, 14), 60).filter((x) => x.typ === 'warnung').map((x) => x.art));
  assert.ok(arten.has('welle') || arten.has('strahl'), 'neue Angriffe: ' + [...arten]);
});

test('Haltung: Kerntreffer brechen sie, dann taumelt der Koloss, greift nicht an und nimmt mehr Schaden', () => {
  const A = aufbau(), { s, g, b } = A;
  const sp = held(0, 10);
  lauf(A, sp, 3.5);
  const l0 = g.leben; s.treffe(g, 10, false, true); const normal = l0 - g.leben;
  let e = [];
  for (let k = 0; k < 40 && b.zustand !== 'taumelt'; k++) { s.treffe(g, 10, false, true); e.push(...lauf(A, sp, 0.05)); }
  assert.ok(e.some((x) => x.typ === 'taumelt'));
  assert.equal(b.zustand, 'taumelt');
  const l1 = g.leben; s.treffe(g, 10, false, true);
  assert.ok(l1 - g.leben > normal * 1.5, 'Kern im Taumeln trifft härter');
  e = lauf(A, sp, 2.5);
  assert.ok(!e.some((x) => x.typ === 'warnung' || x.typ === 'schuss'), 'greift im Taumeln nicht an');
  lauf(A, sp, 4);
  assert.notEqual(b.zustand, 'taumelt');
  assert.ok(b.haltung < b.haltungMax * 0.2, 'Haltung danach wieder leer');
});

test('jeder große Angriff wird vorher angekündigt', () => {
  for (const z of [3, 4, 5]) {
    const A = aufbau({ zufall: z }), { g } = A;
    const sp = held(0, 10);
    g.leben = g.max * 0.45;                  // gleich in Phase 2: alle Angriffe möglich
    const e = lauf(A, sp, 90, (t) => { sp.x = 14 * Math.sin(t * 0.13); sp.z = 12 * Math.cos(t * 0.09); });
    const treffer = e.filter((x) => x.typ === 'spielerTreffer' && ANGRIFFE[x.art]);
    assert.ok(treffer.length > 0, 'wer stehen bleibt, wird getroffen');
    for (const t of treffer) {
      const w = e.filter((x) => x.typ === 'warnung' && x.art === t.art && x.t <= t.t - 0.6);
      assert.ok(w.length > 0, `${t.art} ohne Ankündigung bei ${t.t.toFixed(2)} s`);
    }
  }
});

test('Druckwelle: wer am Boden steht, wird getroffen; wer springt, nicht', () => {
  for (const springt of [false, true]) {
    const A = aufbau(), { b, g } = A;
    const sp = held(0, -6);
    lauf(A, sp, 3.5);
    g.fest = true;
    b.angreife('welle');
    const e = lauf(A, sp, 4, () => { const w = b.wellen[0]; sp.boden = !(springt && w && Math.abs(w.r - 10) < 3); });
    const hit = e.some((x) => x.typ === 'spielerTreffer' && x.art === 'welle');
    assert.equal(hit, !springt, springt ? 'Sprung schützt nicht' : 'nicht getroffen');
  }
});

test('Sprung: landet dort, wo der Held stand; wer weggeht, bleibt heil', () => {
  for (const weg of [false, true]) {
    const A = aufbau(), { b, g } = A;
    const sp = held(4, 6);
    lauf(A, sp, 3.5);
    b.angreife('sprung');
    const ziel = { x: sp.x, z: sp.z };
    const e = lauf(A, sp, 3.5, (t) => { if (weg && t > 0.5) sp.x = 18; });
    const land = e.find((x) => x.typ === 'landung');
    assert.ok(land, 'keine Landung');
    assert.ok(Math.hypot(land.x - ziel.x, land.z - ziel.z) < 1, 'landet am alten Ort des Helden');
    assert.ok(g.k.y < 1, 'steht danach wieder');
    assert.equal(e.some((x) => x.typ === 'spielerTreffer' && x.art === 'sprung'), !weg);
  }
});

test('Strahl: streicht über den Boden; wer darüber springt, bleibt heil', () => {
  for (const springt of [false, true]) {
    const A = aufbau(), { b } = A;
    const sp = held(0, 4);
    lauf(A, sp, 3.5);
    b.angreife('strahl');
    const e = lauf(A, sp, 4, () => { sp.boden = !(springt && b.angriff && b.angriff.schritt === 'aus'); });
    assert.equal(e.some((x) => x.typ === 'spielerTreffer' && x.art === 'strahl'), !springt);
  }
});

test('die Arena hält den Helden (und den Boss) drin', () => {
  const a = new Arena(10, 20, 30);
  const k = { x: 10, z: 70, r: 0.4 };
  a.halte(k);
  assert.ok(Math.abs(Math.hypot(k.x - 10, k.z - 20) - (30 - 0.4)) < 1e-6);
  const innen = { x: 12, z: 25, r: 0.4 };
  a.halte(innen);
  assert.deepEqual([innen.x, innen.z], [12, 25]);
  a.zu = false;
  const frei = { x: 100, z: 100, r: 0.4 };
  a.halte(frei);
  assert.deepEqual([frei.x, frei.z], [100, 100], 'offene Arena hält nicht');
});

test('Ausweichen kostet Ausdauer und schützt kurz; ohne Ausdauer geht es nicht', () => {
  const h = new Held();
  assert.equal(h.ausdauer, h.ausdauerMax);
  assert.ok(h.ausweichen());
  assert.ok(h.ausdauer < h.ausdauerMax);
  assert.equal(h.schaden(30), false, 'im Ausweichen geschützt');
  assert.equal(h.leben, h.max);
  h.schritt(0.5);
  assert.equal(h.schaden(30), true);
  assert.equal(h.leben, h.max - 30);
  const h2 = new Held();
  let n = 0;
  while (h2.ausweichen()) n++;
  assert.ok(n >= 3 && n <= 5, 'so oft hintereinander: ' + n);
  for (let t = 0; t < 6; t += 0.1) h2.schritt(0.1);
  assert.equal(h2.ausdauer, h2.ausdauerMax, 'Ausdauer kommt zurück');
});

test('Rennen zehrt an der Ausdauer; leer gerannt geht es erst nach einer Erholung weiter', () => {
  const h = new Held();
  let t = 0;
  while (h.rennt(0.1) && t < 60) t += 0.1;
  assert.ok(t > 6 && t < 20, 'so lange rennen: ' + t.toFixed(1));
  assert.equal(h.rennt(0.1), false);
  for (let k = 0; k < 10; k++) h.schritt(0.1);
  assert.equal(h.rennt(0.1), false, 'noch erschöpft');
  for (let k = 0; k < 30; k++) h.schritt(0.1);
  assert.equal(h.rennt(0.1), true);
});
