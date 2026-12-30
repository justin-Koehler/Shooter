import test from 'node:test';
import assert from 'node:assert/strict';
import { InfinityRegeln, aufgabe, ebene, ausstiegBonus, leseSeed, liesRekord, neuerRekord, leer, AUFGABEN } from '../quelle/infinity.js';
import { KARTEN, VORRAT, GRENZE, rechne, angebot, wendeKarten, merkeBasis } from '../quelle/infinity_karten.js';
import { InfinityLauf, SPEICHER } from '../quelle/infinityspiel.js';
import { FUNKE, Brenner } from '../quelle/funke.js';
import { AXT } from '../quelle/axt.js';
import { Blaster } from '../quelle/blaster.js';
import { wende, leer as skillLeer } from '../quelle/fertigkeiten.js';
import { zufall } from '../quelle/zufall.js';

test('Infinity cards: exactly 30, distinct, complete, every value has a limit', () => {
  assert.equal(KARTEN.length, 30);
  assert.equal(new Set(KARTEN.map((k) => k.id)).size, 30); assert.equal(new Set(KARTEN.map((k) => k.name)).size, 30);
  for (const k of KARTEN) { assert.ok(k.name && k.text && k.gruppe && k.max >= 1, k.id); for (const w of Object.keys(k.b)) assert.ok(GRENZE[w], `${k.id}: ${w}`); }
  // every level of every card does something: no card runs into its limit on its own
  for (const k of KARTEN) for (let n = 1; n <= k.max; n++) for (const w of Object.keys(k.b)) assert.notEqual(rechne({ [k.id]: n })[w], rechne({ [k.id]: n - 1 })[w], `${k.id} level ${n}`);
  assert.deepEqual(rechne({ panzer: 99 }), rechne({ panzer: 3 }));
});

test('Infinity cards: written into the hero they work and leave nothing behind', () => {
  const T = { funke: FUNKE, axt: AXT }, blaster = new Blaster(FUNKE.gewehr), spieler = { laufTempo: 5, rennTempo: 8.6 }, Z = { FUNKE, AXT, blaster, spieler };
  const alt = JSON.stringify([FUNKE, AXT, blaster, spieler]), basis = merkeBasis(Z), bild = () => JSON.stringify([FUNKE, AXT, blaster, spieler]);
  const setze = (st) => { wende(skillLeer(), T); wendeKarten(rechne(st), Z, basis); };
  setze({}); assert.equal(bild(), alt, 'no card: nothing changes');
  const regeln = ['letzte', 'zelle', 'moment', 'splitter', 'ernte', 'panzer', 'leben', 'blut', 'kette', 'beute'];   // these act in infinityspiel.js
  for (const k of KARTEN) { setze({ [k.id]: 1 }); assert.equal(bild() !== alt, !regeln.includes(k.id), k.id); }
  // twice the same state: written again it does not grow
  setze({ patronen: 2, magazin: 2, verschluss: 2 }); const a = bild(); setze({ patronen: 2, magazin: 2, verschluss: 2 }); assert.equal(bild(), a);
  assert.equal(blaster.groesse, 48); assert.ok(Math.abs(blaster.ladezeit - 1.4 * 0.76) < 1e-9); assert.ok(Math.abs(FUNKE.gewehr.schaden - 17 * 1.24) < 1e-9);
  // spare tank: two throws in a row, not three; without the card only one
  setze({ reserve: 1 }); const b = new Brenner();
  assert.ok(b.flasche() && b.flasche()); assert.equal(b.flasche(), null);
  for (let t = 0; t < 2 * FUNKE.flasche.abklingen + 0.5; t += 0.1) b.schritt(0.1);
  assert.ok(b.flasche() && b.flasche() && !b.flasche(), 'both are back');
  setze({ restglut: 1 }); b.neu(); b.stufen = 6; assert.ok(b.ablassen()); assert.equal(b.stufen, 2);
  setze({}); b.neu(); assert.ok(b.flasche() && !b.flasche()); b.stufen = 6; b.ablassen(); assert.equal(b.stufen, 0);
  assert.equal(bild(), alt);
});

test('Infinity offers: three different usable cards, levels never pass their limit, supplies fill up', () => {
  for (let seed = 0; seed < 300; seed++) {
    const o = angebot(zufall(seed), {});
    assert.equal(new Set(o.map((k) => k.id)).size, 3); assert.equal(new Set(o.map((k) => k.gruppe)).size, 3); assert.ok(o.every((k) => !k.vorrat));
  }
  const voll = Object.fromEntries(KARTEN.map((k) => [k.id, k.max]));
  assert.deepEqual(angebot(zufall(1), voll).map((k) => k.id).sort(), VORRAT.map((k) => k.id).sort());
  voll.takt = 1; const o = angebot(zufall(1), voll);
  assert.ok(o.length === 3 && o[0].id === 'takt' && o.slice(1).every((k) => k.vorrat));
});

// plays a run by the rules only: always the card at place 'wahl'
function spiele(seed, ebenen, wahl = 0) {
  const R = new InfinityRegeln(seed), log = [];
  while (R.ebene < ebenen) {
    const p = R.naechste(); assert.ok(p); assert.ok(R.geschafft());
    if (R.phase === 'ausstieg') assert.ok(R.entscheide('ich', false));
    const o = R.angebot('ich'); assert.equal(o.length, 3); log.push([p.aufgabe, p.blackout, p.anzahl, ...o.map((k) => k.id)]);
    assert.ok(R.waehle('ich', o[wahl].id));
  }
  return { R, log };
}
test('Infinity: the same seed and decisions give the same run, another seed another one', () => {
  assert.deepEqual(spiele(4711, 60).log, spiele(4711, 60).log);
  assert.notDeepEqual(spiele(4711, 20).log, spiele(4712, 20).log);
  assert.deepEqual(spiele(4711, 20, 0).log[0], spiele(4711, 20, 2).log[0], 'the first offer does not depend on the choice');
  const { R } = spiele(5, 100);
  for (const k of KARTEN) assert.ok((R.spieler.get('ich').stufen[k.id] || 0) <= k.max);
  assert.equal(leseSeed('123', 9), 123); assert.equal(leseSeed('abc', 9), 9); assert.equal(leseSeed(null, 1000001), 1);
});

test('Infinity levels: bosses every 5th and 10th, four different tasks between, robots get tougher', () => {
  for (let seed = 0; seed < 50; seed++) {
    assert.equal(aufgabe(seed, 1), 'sturm'); assert.notEqual(aufgabe(seed, 2), 'kopfgeld');
    for (let n = 1; n <= 60; n++) {
      const e = ebene(seed, n);
      assert.ok(AUFGABEN[e.aufgabe] && e.drops.length > 0); assert.equal(e.boss, n % 5 === 0);
      assert.equal(e.aufgabe === 'boss', n % 10 === 0); assert.ok(!(e.boss && e.blackout));
      assert.equal(e.bake, e.aufgabe === 'bake'); assert.equal(e.drops.flat().includes('koloss'), n % 10 === 0);
      if (e.aufgabe === 'kopfgeld') assert.ok(e.elite && e.eliteWerte && e.drops.flat().includes('brecher'));
    }
    for (let b = 0; b < 8; b++) assert.equal(new Set([1, 2, 3, 4].map((i) => aufgabe(seed, b * 5 + i))).size, 4);
  }
  assert.ok(ebene(1, 20).schaden > ebene(1, 10).schaden && ebene(1, 25).anzahl > ebene(1, 5).anzahl);
});

test('Infinity: choice, extraction and reward count exactly once', () => {
  const R = new InfinityRegeln(1, ['a', 'b']);
  assert.equal(R.geschafft(), false); R.naechste(); assert.equal(R.naechste(), null);
  assert.ok(R.geschafft()); assert.equal(R.geschafft(), false);
  const k = R.angebot('a')[0].id, fremd = KARTEN.find((x) => !R.angebot('a').includes(x)).id;
  assert.equal(R.waehle('a', fremd), null, 'not in the offer'); assert.equal(R.waehle('a', k, 7), null, 'another level');
  assert.ok(R.waehle('a', k)); assert.equal(R.waehle('a', k), null); assert.equal(R.spieler.get('a').stufen[k], 1);
  assert.equal(R.phase, 'auswahl', 'waits for b'); assert.ok(R.waehle('b', R.angebot('b')[0].id)); assert.equal(R.phase, 'ruhe');
  assert.equal(R.entscheide('a', true), false, 'no way out without a boss');
  while (R.ebene < 4) { R.naechste(); R.geschafft(); for (const p of ['a', 'b']) R.waehle(p, R.angebot(p)[0].id); }
  R.naechste(); R.geschafft(); assert.equal(R.phase, 'ausstieg'); assert.equal(R.bosse, 1);
  assert.ok(R.entscheide('a', true)); assert.equal(R.entscheide('a', false), false, 'the decision stands');
  assert.equal(R.phase, 'ausstieg'); assert.ok(R.entscheide('b', false)); assert.equal(R.phase, 'auswahl');
  assert.equal(R.belohne('b'), false); assert.equal(R.belohne('a'), true); assert.equal(R.belohne('a'), false);
  assert.deepEqual(R.angebot('a'), []); assert.ok(R.waehle('b', R.angebot('b')[0].id)); assert.equal(R.phase, 'ruhe', 'b goes on alone');
  while (R.ebene < 9) { R.naechste(); R.geschafft(); R.waehle('b', R.angebot('b')[0].id); }
  R.naechste(); R.geschafft(); R.entscheide('b', true); assert.equal(R.phase, 'ende'); assert.equal(R.grund, 'ausstieg');
  assert.equal(R.verloren(), false); assert.equal(R.naechste(), null);
  assert.equal(ausstiegBonus(1000, 2), 200); assert.equal(ausstiegBonus(1000, 50), 1000);
});

test('Infinity record: only ever grows, a broken save starts empty', () => {
  assert.deepEqual(liesRekord('{kaputt'), leer()); assert.deepEqual(liesRekord('{"v":9,"ebene":99}'), leer()); assert.deepEqual(liesRekord(undefined), leer());
  const r = neuerRekord({ ...leer(), ebene: 9, punkte: 50 }, { ebene: 5, punkte: 80, bosse: 1, raus: true });
  assert.deepEqual(liesRekord(JSON.stringify(r)), { v: 1, ebene: 9, punkte: 80, bosse: 1, laeufe: 1, ausstiege: 1 });
});

// a fake fight for the wiring: no picture, no physics
function welt(seed = 11) {
  const log = [], dinge = new Map(), gegner = [], speicher = {}; let nr = 0;
  const neu = (art, x, z) => gegner.push({ art, leben: 100, max: 100, ruestung: 0, k: { x, y: 0, z }, a: { h: 1.8, r: 0.4 } });
  const W = { log, gegner, speicher, boni: [], axt: false, knalle: [], taten: [], slide: false, brenner: { rutschTreffer: 0, rutschUhr: 4 } };
  const gefecht = {
    schlacht: { gegner, mehr: 1, treffe: (g, s) => { g.leben -= s; } }, lebend: () => gegner.length, schwarmLebend: () => gegner.filter((g) => g.art === 'krabbler').length,
    plaetze: (n, um) => [{ x: um[0] + 10, z: um[1] }], landen: (x, z, f) => { for (const a of f) neu(a, x, z); }, setze: neu,
    objekt: (art, x, z, leben) => { dinge.set(++nr, { id: nr, leben }); return nr; }, sammler: () => {}, wucht: () => {},
    dinge: { lebt: (id) => dinge.get(id).leben > 0 },
  };
  const rec = (n) => new Proxy({}, { get: (_, f) => (...a) => log.push([n, f, ...a]) });
  const held = { max: 225, leben: 225, mass: 2.25, heile(n) { this.leben = Math.min(this.max, this.leben + n * this.mass); } };
  W.L = new InfinityLauf({
    gefecht, anzeige: rec('anzeige'), klang: rec('klang'), menue: rec('menue'), held, spieler: { k: { x: 10, y: 0, z: 0 } }, mitte: [0, 0], handy: false,
    merk: { hol: (k) => speicher[k], setz: (k, v) => { speicher[k] = v; } }, haltMit: (s) => { W.halt = s; }, vollesMagazin: () => {}, platzAn: () => {}, zeitlupe: () => {},
    skillPunkt: () => assert.fail('Infinity gives no permanent points'), marke: () => {}, gerettet: () => 0, anwenden: (b) => W.boni.push(b), mitAxt: () => W.axt, zeit: (z) => { W.zeit = z; },
    wahlMenue: (t, x, l) => { W.liste = l; }, seed: () => seed, knall: (...a) => W.knalle.push(a), zone: () => {}, tat: (t) => W.taten.push(t), imSlide: () => W.slide, brenner: W.brenner,
  });
  W.held = held; W.gefecht = gefecht;
  // kills everything and answers the menus; stops at the end or after 'bis' levels
  W.weiter = (bis, raus = false) => {
    for (let i = 0; i < 400000 && !(W.L.P.welle >= bis && !W.L.P.laeuft && W.L.P.welle && W.halt); i++) {
      if (W.halt === 'ende') return;
      if (W.halt) { const a = W.liste.find((x) => x.w.endsWith(':raus')); W.halt = null; W.L.antwort(raus && a ? a.w : W.liste[0].w); continue; }
      W.L.schritt(0.1);
      if (i % 5 === 0) for (const g of gegner.splice(0)) W.L.ereignis({ typ: 'tot', g, kopf: false });
      if (W.L.P.bake) dinge.get(W.L.P.bake).leben = 0;
    }
  };
  return W;
}

test('Infinity run: 25 levels with five bosses go through without getting stuck, whatever the seed', () => {
  for (const seed of [1, 2, 3, 77, 999]) {
    const W = welt(seed); W.L.beginne(0); W.weiter(25);
    const R = W.L.P.regeln;
    assert.equal(W.L.P.welle, 25, `seed ${seed}`); assert.equal(R.bosse, 5); assert.equal(R.spieler.get('ich').genommen.length, 24); assert.equal(R.phase, 'ausstieg');
    assert.ok(W.held.max >= 225); W.L.weg(); assert.equal(W.held.max, 225); assert.equal(W.boni.at(-1), null); assert.equal(W.gefecht.schlacht.mehr, 1);
  }
});

test('Infinity run: extraction pays once, saves the record and ends the run', () => {
  const W = welt(3); W.L.beginne(0); W.weiter(99, true);
  assert.equal(W.halt, 'ende'); const P = W.L.P, p = P.s.punkte, r = liesRekord(W.speicher[SPEICHER]);
  assert.ok(P.bonus > 0); assert.deepEqual([r.ebene, r.punkte, r.bosse, r.laeufe, r.ausstiege], [5, p, 1, 1, 1]);
  assert.equal(W.L.antwort('5:raus'), true); assert.equal(P.s.punkte, p); assert.equal(liesRekord(W.speicher[SPEICHER]).laeufe, 1);
  assert.equal(W.log.filter((x) => x[1] === 'ende').length, 1); assert.equal(W.log.find((x) => x[1] === 'ende')[2].titel, 'Extracted');
});

test('Infinity run: cards survive a fall, the second fall ends the run without a bonus', () => {
  const W = welt(8); W.L.beginne(0); W.weiter(3); const P = W.L.P, st = JSON.stringify([...P.regeln.spieler]);
  assert.equal(W.L.ende(), false); assert.equal(JSON.stringify([...P.regeln.spieler]), st);
  assert.equal(W.L.ende(), true); assert.equal(P.regeln.phase, 'ende'); assert.equal(P.bonus, undefined);
  assert.equal(W.log.find((x) => x[1] === 'ende')[2].titel, 'Fallen');
});

test('Infinity run: a double click on a card counts once', () => {
  const W = welt(8); W.L.beginne(0); W.weiter(1); const w = W.liste[1].w, id = w.split(':')[1];
  assert.equal(W.L.antwort(w), false); W.L.antwort(w); W.L.antwort(W.liste[0].w);
  assert.deepEqual(W.L.P.regeln.spieler.get('ich').stufen, { [id]: 1 });
});

test('Infinity run: hold the zone only counts inside and robots keep coming until then', () => {
  let seed = 0; while (aufgabe(seed, 2) !== 'halten') seed++;
  const W = welt(seed); W.L.beginne(2); const P = W.L.P; let kam = 0;
  const lauf = (s) => { for (let t = 0; t < s; t += 0.1) { W.L.schritt(0.1); kam += W.gegner.length; W.gegner.length = 0; } };
  lauf(6); assert.ok(P.halt); W.L.d.spieler.k.x = 80; const t0 = P.halt.t; lauf(20); assert.equal(P.halt.t, t0); assert.ok(P.laeuft);
  W.L.d.spieler.k.x = 10; kam = 0; lauf(P.halt.ziel + 6); assert.ok(kam > 8); assert.equal(P.halt, null); assert.ok(!P.laeuft || W.halt);
});

test('Infinity cards in the fight: precision cell, momentum, last rounds, cluster tank, health', () => {
  const W = welt(8), L = W.L; L.beginne(0); const P = L.P, R = P.regeln.spieler.get('ich'), tot = { typ: 'tot', g: { art: 'laeufer', k: { x: 0, z: 0 } } };
  const nimm = (o) => { R.stufen = o; L._boni(); };
  for (let i = 36; i > 20; i--) L.gewehrTreffer(true, i); assert.deepEqual(W.taten, [], 'no card, no cell');
  nimm({ zelle: 1 }); for (let i = 20; i > 8; i--) L.gewehrTreffer(true, i);
  assert.deepEqual(W.taten, ['praezision'], 'once per magazine'); for (let i = 36; i > 30; i--) L.gewehrTreffer(true, i); assert.equal(W.taten.length, 2);
  nimm({ moment: 1 }); L.gewehrTreffer(false, 30); assert.equal(W.brenner.rutschUhr, 4); W.slide = true;
  for (W.brenner.rutschTreffer = 1; W.brenner.rutschTreffer < 5; W.brenner.rutschTreffer++) L.gewehrTreffer(false, 29); assert.equal(W.brenner.rutschUhr, 3, 'once per slide');
  nimm({ letzte: 1 }); assert.equal(L.schussF(7), 1); assert.equal(L.schussF(6), 1.4);
  nimm({ splitter: 1 }); L.tankKnall(0, 0, 0, { radius: 10, schaden: 400, stoss: 10, f: 1 }); for (let i = 0; i < 10; i++) L.schritt(0.1);
  assert.equal(W.knalle.length, 3); assert.ok(W.knalle.every((k) => k[3].schaden === 100)); L.tankKnall(...W.knalle[0]); assert.equal(P.spaeter.length, 0, 'no chain');
  // the player sees exactly the numbers on the cards, whatever the hero's scale
  nimm({ leben: 2 }); L.schritt(0.1); assert.equal(W.held.max, 315);
  nimm({ ernte: 1 }); L.schritt(0.1); W.held.leben = 50; P.plan = P.plan || {}; L.ereignis(tot); assert.equal(W.held.leben, 50);
  W.axt = true; L.ereignis(tot); assert.equal(W.held.leben, 62);
});
