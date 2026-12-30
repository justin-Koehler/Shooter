import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zufall } from '../quelle/zufall.js';
import { Raum } from '../quelle/kollision.js';
import { Schlacht } from '../quelle/gegner.js';
import { Arena } from '../quelle/boss.js';
import { Goliath, GOLIATH, GOLIATH_ANGRIFFE } from '../quelle/goliath.js';

const held = (x = 0, z = 0) => ({ x, y: 0, z, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true, dx: 0, dz: -1 });
function aufbau(o = {}) {
  const s = new Schlacht(new Raum(o.waende || []), zufall(o.saat || 3)), g = s.setze('goliath', 0, -15); g.k.y = 0;
  const arena = new Arena(0, -5, 30), b = new Goliath(g, s, { arena, r: zufall(7), ...o });
  return { s, g, b, arena };
}
function lauf({ s, b }, sp, sek, je, dt = 1 / 30) {
  const alle = [];
  for (let t = 0; t < sek; t += dt) { const e = [...s.schritt(dt, sp, null), ...b.schritt(dt, sp)]; for (const x of e) { x.t = t; alle.push(x); } if (je && je(t, e) === false) break; }
  return alle;
}
const schaden = (e) => e.filter((x) => x.typ === 'spielerTreffer').reduce((a, x) => a + x.schaden, 0);

test('Goliath waits unhurt until you enter, then wakes and fights', () => {
  const A = aufbau({ wartet: true }), sp = held(0, 60);
  lauf(A, sp, 1); A.s.treffe(A.g, 200); assert.equal(A.g.leben, A.g.max);
  sp.z = 5; assert.ok(lauf(A, sp, 0.2).some((e) => e.typ === 'erwacht')); assert.ok(A.arena.zu);
  lauf(A, sp, 3); A.s.treffe(A.g, 200); assert.ok(A.g.leben < A.g.max);
});

test('every attack shows its warning for the announced time before it can hurt', () => {
  for (const [art, z] of [['ramme', -3], ['kanone', -3], ['stampf', -10], ['sperrfeuer', -3]]) {
    const A = aufbau(), sp = held(0, z); lauf(A, sp, 3); A.b.angriff = null; A.b.naechster = 99; A.b.angreife(art);
    let zeigt = 0, erster = null;
    lauf(A, sp, 5, (t, e) => { if (A.b.angriff && A.b.angriff.schritt === 'warn') { assert.ok(A.g.warn || A.g.linie || t < 0.05, art); zeigt = t; } if (schaden(e)) { erster = t; return false; } });
    assert.ok(erster !== null, art + ' must hit who stands still'); assert.ok(erster >= GOLIATH_ANGRIFFE[art].warn - 0.1, art + ' ' + erster);
  }
});

test('ram: stepping out of the locked lane is enough; a wall ends it and wedges Goliath', () => {
  const A = aufbau(), sp = held(0, -3); lauf(A, sp, 3); A.b.angriff = null; A.b.naechster = 99; A.b.angreife('ramme');
  const e = lauf(A, sp, 3, (t) => { if (A.b.angriff && (A.b.angriff.schritt === 'lauf' || A.b.angriff.t < 0.3)) sp.x += 6.5 / 30; });
  assert.equal(schaden(e), 0);
  const B = aufbau({ waende: [{ x0: -10, x1: 10, z0: -6, z1: -5, y0: 0, y1: 6 }] }); lauf(B, held(0, 0), 3); B.b.angriff = null; B.b.naechster = 99; B.b.angreife('ramme');
  const f = lauf(B, held(0, 0), 4); assert.equal(schaden(f), 0); assert.ok(f.some((x) => x.art === 'boss_verkeilt')); assert.ok(B.g.k.z < -6);
});

test('cannon: a pillar gives cover', () => {
  const A = aufbau({ waende: [{ x0: -1.2, x1: 1.2, z0: -4, z1: -2.5, y0: 0, y1: 6 }] }), sp = held(0, 0);
  lauf(A, sp, 3); A.b.angriff = null; A.b.naechster = 99; A.b.angreife('kanone'); assert.equal(schaden(lauf(A, sp, 3)), 0);
});

test('the shield soaks from the front until it breaks; closed cooling hardly hurts, open cooling hurts most', () => {
  const A = aufbau(), { b, g, s } = A; lauf(A, held(0, 2), 3); b.angriff = null;
  assert.equal(b.zone(0.6, true), 'schild'); assert.equal(b.zone(0.6, false), 'rumpf'); assert.equal(b.zone(0.9, true), 'kuehlung'); assert.equal(b.zone(0.1, true), 'antrieb');
  const miss = (teil) => { const l = g.leben; s.treffe(g, 100, false, false, 1, null, teil); return l - g.leben; };
  assert.ok(miss('schild') < 20); assert.ok(miss('kuehlung') < 35); assert.equal(b.meldung, 'zu'); assert.ok(b.vorab.some((e) => e.typ === 'kuehlungZu'), 'closed cooling says so'); assert.ok(miss('rumpf') > 60);
  for (let i = 0; i < 6; i++) miss('schild'); assert.equal(b.zone(0.6, true), 'rumpf', 'a broken shield is gone');
  b.zustand = 'taumelt'; b.t = 5; assert.ok(miss('kuehlung') > 200); assert.equal(b.meldung, 'offen');
  assert.ok(miss(null) > 200, 'fists and axe reach the open cooling');
});

test('phase 2: the cooling opens after a chain of attacks for five seconds, and again after a missed window', () => {
  const A = aufbau(), { b, g } = A, sp = held(0, 0); lauf(A, sp, 3); g.leben = g.max * 0.69;
  const e = lauf(A, sp, 70), auf = e.filter((x) => x.typ === 'taumelt');
  assert.equal(b.phase, 2); assert.ok(auf.length >= 2, 'windows: ' + auf.length); assert.ok(auf[1].t - auf[0].t < 30);
  let offen = 0; b.haltung = 100; b.angriff = null; b.zustand = 'kampf'; lauf(A, sp, 8, () => { if (b.offen) offen += 1 / 30; });
  assert.ok(Math.abs(offen - GOLIATH.fenster) < 0.2, String(offen));
});

test('phase 3: retreats unhurt, opens the arena and a side route; slipping past ends the fight, so does beating it', () => {
  const A = aufbau({ rueckzug: [0, -27], ausgang: [14, -25] }), { b, g, s } = A, sp = held(0, 0); lauf(A, sp, 3); g.leben = g.max * 0.3; b.phase = 2;
  lauf(A, sp, 0.1); assert.equal(b.zustand, 'rueckzug'); const l = g.leben; s.treffe(g, 500); assert.equal(g.leben, l); assert.ok(!A.arena.zu);
  assert.ok(lauf(A, sp, 9).some((x) => x.typ === 'seitenroute')); assert.ok(Math.hypot(g.k.x, g.k.z + 27) < 2);
  sp.x = 14; sp.z = -25; const e = lauf(A, sp, 0.3); assert.ok(e.some((x) => x.typ === 'umgangen')); assert.equal(s.gegner.length, 0); assert.ok(!e.some((x) => x.typ === 'tot'));
});

test('a planter in its way does not stop the retreat: it leaps over', () => {
  const A = aufbau({ rueckzug: [0, -27], ausgang: [14, -25], waende: [{ x0: -5, x1: 5, z0: -21, z1: -19, y0: 0, y1: 1 }] }), { b, g } = A, sp = held(0, 0);
  lauf(A, sp, 3); g.k.x = 0; g.k.z = -15; g.leben = g.max * 0.3; b.phase = 2;
  const e = lauf(A, sp, 9); assert.ok(e.some((x) => x.typ === 'seitenroute')); assert.ok(Math.hypot(g.k.x, g.k.z + 27) < 2, JSON.stringify(g.k)); assert.ok(g.k.y < 0.1);
});

test('without places from a mission it still finds a way through phase 3', () => {
  const A = aufbau(), sp = held(0, 5); lauf(A, sp, 3); A.b.phase = 2; A.g.leben = A.g.max * 0.3; lauf(A, sp, 12);
  assert.ok(A.b.ausgang); assert.equal(A.b.phase, 3); assert.notEqual(A.b.zustand, 'rueckzug');
});

test('co-op: more life per player, same attacks', () => { assert.equal(aufbau({ spieler: 3 }).g.max, Math.round(aufbau().g.max * 2.2)); });

test('a plain gun can finish the whole fight', () => {
  const A = aufbau({ saat: 5 }), { g, b, s } = A, sp = held(0, 0); let t = 0; const dt = 1 / 30;
  for (; t < 240 && s.gegner.length; t += dt) {   // a player who hits half the shots of a 110-per-second gun
    s.schritt(dt, sp, null); b.schritt(dt, sp);
    if (g.leben > 0) s.treffe(g, 55 * dt, false, false, 1, null, b.zone(b.offen ? 0.7 : 0.6, true));
  }
  console.log('fight length', t.toFixed(0), 's'); assert.ok(t > 40 && t < 180, String(t));
});
