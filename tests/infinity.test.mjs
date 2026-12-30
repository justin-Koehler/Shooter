import test from 'node:test';
import assert from 'node:assert/strict';
import { InfinityRegeln, ebene, wege, bossArt, haendler, ausstiegBonus, leseSeed, liesRekord, neuerRekord, leer, liesEcho, merkEcho, fremdesEcho, AUFGABEN, PORTALE, RAEUME } from '../quelle/infinity.js';
import { karte, KARTEN, VORRAT, GESETZE, GESETZE_MAX, OPFER, opfer, GRENZE, haeufig, rechne, angebot, wendeKarten, merkeBasis } from '../quelle/infinity_karten.js';
import { InfinityLauf, SPEICHER, ECHO_SPEICHER } from '../quelle/infinityspiel.js';
import { Wunder, MARKEN, GRENZEN, Kontingent } from '../quelle/infinity_wunder.js';
import { Schlacht } from '../quelle/gegner.js';
import { aenderung, partner, zahlen, sternbild, buende, domaene, realitaet, PAARE } from '../quelle/infinitybau.js';
import { zeichen } from '../quelle/infinityzeichen.js';
import { FUNKE, Brenner } from '../quelle/funke.js';
import { AXT } from '../quelle/axt.js';
import { Blaster } from '../quelle/blaster.js';
import { wende, leer as skillLeer } from '../quelle/fertigkeiten.js';
import { zufall } from '../quelle/zufall.js';


const regel = ['trick', 'scherben', 'gewitter', 'glutherz', 'bewegung', 'moment', 'splitter', 'ernte', 'panzer', 'leben', 'blut', 'kette', 'beute'];   // these act in infinityspiel.js

test('Infinity cards: exactly 30, distinct, complete, all six rarities, every value has a limit', () => {
  assert.equal(KARTEN.length, 30);
  const alle = [...KARTEN, ...GESETZE, ...VORRAT];
  assert.equal(new Set(alle.map((k) => k.id)).size, alle.length); assert.equal(new Set(alle.map((k) => k.name)).size, alle.length);
  assert.deepEqual([...new Set(KARTEN.map((k) => k.rang))].sort(), [0, 1, 2, 3, 4, 5]); assert.equal(GESETZE.length, 10);
  for (const k of KARTEN) { assert.ok(k.name && k.text && k.gruppe && k.max >= 1, k.id); for (const w of Object.keys(k.b)) assert.ok(GRENZE[w], `${k.id}: ${w}`); }
  for (const o of OPFER) for (const w of Object.keys(o.b)) assert.ok(GRENZE[w] && rechne({}, [o])[w] === o.b[w], `${o.id}: ${w}`);
  // every level of every card does something: no card runs into its limit on its own
  for (const k of KARTEN) for (let n = 1; n <= k.max; n++) for (const w of Object.keys(k.b)) assert.notEqual(rechne({ [k.id]: n })[w], rechne({ [k.id]: n - 1 })[w], `${k.id} level ${n}`);
  assert.deepEqual(rechne({ panzer: 99 }), rechne({ panzer: 3 }));
});

test('Infinity cards: written into the hero they work and leave nothing behind', () => {
  const T = { funke: FUNKE, axt: AXT }, blaster = new Blaster(FUNKE.gewehr), spieler = { laufTempo: 5, rennTempo: 8.6 }, Z = { FUNKE, AXT, blaster, spieler };
  const alt = JSON.stringify([FUNKE, AXT, blaster, spieler]), basis = merkeBasis(Z), bild = () => JSON.stringify([FUNKE, AXT, blaster, spieler]);
  const setze = (st, o = []) => { wende(skillLeer(), T); wendeKarten(rechne(st, o), Z, basis); };
  setze({}); assert.equal(bild(), alt, 'no card: nothing changes');
  for (const k of KARTEN) { setze({ [k.id]: 1 }); assert.equal(bild() !== alt, !regel.includes(k.id), k.id); }
  // twice the same state: written again it does not grow
  setze({ patronen: 2, magazin: 2, verschluss: 2 }); const a = bild(); setze({ patronen: 2, magazin: 2, verschluss: 2 }); assert.equal(bild(), a);
  assert.equal(blaster.groesse, 48); assert.ok(Math.abs(blaster.ladezeit - 1.4 * 0.76) < 1e-9); assert.ok(Math.abs(FUNKE.gewehr.schaden - 14 * 1.24) < 1e-9);
  // spare tank: two throws in a row, not three; without the card only one
  setze({ reserve: 1 }); const b = new Brenner();
  assert.ok(b.flasche() && b.flasche()); assert.equal(b.flasche(), null);
  setze({ restglut: 1 }); b.neu(); b.stufen = 6; assert.ok(b.ablassen()); assert.equal(b.stufen, 2);
  // the wildest build still loses damage with every bounce, and the bounces end
  setze(Object.fromEntries(KARTEN.map((k) => [k.id, k.max])), OPFER); assert.ok(FUNKE.gewehr.prall.f * 0.75 < 1 && FUNKE.gewehr.prall.max <= 6);   // steel keeps 75 %
  setze({}, [opfer('o_flasche'), opfer('o_panzer')]); assert.equal(FUNKE.flasche.abklingen, 16); assert.equal(FUNKE.gewehr.prall.max, 2); assert.equal(FUNKE.rutschen.ladungen, 3);
  setze({}); assert.equal(bild(), alt);
});

test('Infinity offers: different usable cards, rarities rise with the depth, minimum rarities hold, laws are limited', () => {
  const zahl = (ebene) => { let s = 0; for (let i = 0; i < 400; i++) for (const k of angebot(zufall(i), {}, { ebene })) s += k.rang; return s; };
  assert.ok(zahl(20) > zahl(1) * 1.6); assert.ok(haeufig(0, 1) > haeufig(0, 20) && haeufig(4, 20) > haeufig(4, 1));
  for (let i = 0; i < 300; i++) {
    const o = angebot(zufall(i), {}); assert.equal(new Set(o.map((k) => k.gruppe)).size, 3); assert.ok(o.every((k) => !k.vorrat && !k.gesetz));
    assert.ok(angebot(zufall(i), {}, { mindest: 3 })[0].rang >= 3);
    const L = angebot(zufall(i), {}, { mindest: 4, alle: true }); assert.equal(new Set(L).size, 3); assert.ok(L.every((k) => k.rang >= 4));
    assert.equal(angebot(zufall(i), {}, { n: 4, gesetz: 1 }).filter((k) => k.gesetz).length, 1);
  }
  const drei = Object.fromEntries(GESETZE.slice(0, GESETZE_MAX).map((g) => [g.id, 1]));
  for (let i = 0; i < 50; i++) assert.ok(angebot(zufall(i), drei, { mindest: 4, alle: true, gesetz: 1 }).every((k) => !k.gesetz));
  const voll = { ...Object.fromEntries(KARTEN.map((k) => [k.id, k.max])), ...drei };
  assert.deepEqual(angebot(zufall(1), voll, { alle: true, mindest: 4 }).map((k) => k.id).sort(), VORRAT.map((k) => k.id).sort());
  voll.takt = 1; const o = angebot(zufall(1), voll); assert.ok(o.length === 3 && o[0].id === 'takt' && o.slice(1).every((k) => k.vorrat));
});

// answers everything that is open after a level; weg: which portal
function weiter(R, wahl = 0, weg = 0) {
  if (R.phase === 'auswahl') assert.ok(R.waehle('ich', R.angebot('ich')[wahl].id));
  if (R.phase === 'ausstieg') assert.ok(R.entscheide('ich', false));
  if (R.phase === 'weg') assert.ok(R.nimmWeg(weg % R.wahlWege.length));
  assert.equal(R.phase, 'ruhe');
}
function spiele(seed, ebenen, wahl = 0, weg = (n) => n) {
  const R = new InfinityRegeln(seed), log = [];
  while (R.ebene < ebenen) { const p = R.naechste(); assert.ok(p); assert.ok(R.geschafft()); log.push([p.aufgabe, p.farbe, p.blackout, p.anzahl, ...R.angebot('ich').map((k) => k.id)]); weiter(R, wahl, weg(R.ebene)); }
  return { R, log };
}
test('Infinity: the same seed and decisions give the same run, another seed or another way another one', () => {
  assert.deepEqual(spiele(4711, 60).log, spiele(4711, 60).log);
  assert.notDeepEqual(spiele(4711, 20).log, spiele(4712, 20).log); assert.notDeepEqual(spiele(4711, 20).log, spiele(4711, 20, 0, () => 0).log);
  const { R } = spiele(5, 100);
  for (const k of KARTEN) assert.ok((R.spieler.get('ich').stufen[k.id] || 0) <= k.max);
  assert.equal(leseSeed('123', 9), 123); assert.equal(leseSeed('abc', 9), 9); assert.equal(leseSeed(null, 1000001), 1);
});

test('Infinity portals: 2 or 3 different ways, never the same room twice in a row, calm after two fights, every room can come', () => {
  const alle = new Set();
  for (let seed = 0; seed < 200; seed++) for (let n = 1; n <= 24; n++) {
    const letzte = RAEUME[seed % 6], W = wege(seed, n, { letzte, laut: 2 });
    if (bossArt(n) || n === 1) { assert.equal(W.length, 0); continue; }
    assert.equal(W.length, 3); assert.equal(new Set(W.map((w) => w.raum)).size, 3); assert.equal(W[0].farbe, 'blau');
    for (const w of W) { assert.ok(PORTALE[w.farbe] && AUFGABEN[w.raum] && w.raum !== letzte); alle.add(w.raum); }
    assert.ok(AUFGABEN[W[2].raum].ruhig); assert.ok(wege(seed, n, { letzte: 'haendler', laut: 0 }).every((w) => !AUFGABEN[w.raum].ruhig), 'never two quiet rooms in a row');
    assert.ok(wege(seed, n, { letzte, falsch: true, echo: true }).every((w) => w.raum !== 'falsch' && w.raum !== 'echo'));
  }
  assert.equal(alle.size, RAEUME.length + 6);
});

test('Infinity levels: mini boss on 5, dimension boss on 10, rooms and difficulty', () => {
  for (let seed = 0; seed < 40; seed++) for (let n = 1; n <= 60; n++) for (const farbe of ['blau', 'rot', 'orange', 'violett']) for (const raum of RAEUME) {
    const e = ebene(seed, n, { farbe, raum, verdreht: farbe === 'violett' }), boss = n % 5 === 0;
    assert.equal(e.boss, boss); assert.equal(e.hauptboss, n % 10 === 0); assert.ok(!(e.boss && (e.blackout || e.frist))); assert.ok(e.drops.length > 0 && e.anzahl === e.drops.flat().length);
    assert.equal(e.drops.flat().includes('goliath'), n % 20 === 10); assert.equal(e.drops.flat().includes('koloss'), n % 20 === 0);
    assert.ok(e.leben <= 2.4 * 1.15 && e.schaden <= 1.9 * 1.1, 'life and damage stay limited');
    if (!boss) { assert.equal(e.aufgabe, raum); assert.equal(e.frist > 0, farbe === 'orange'); assert.equal(e.mindest, { rot: 3, violett: 2 }[farbe] || 0); if (raum === 'kopfgeld') assert.ok(e.eliteWerte && e.drops.flat().includes('brecher')); }
  }
  for (const raum of ['heilung', 'haendler', 'opfer', 'schatz', 'falsch', 'echo']) assert.equal(ebene(1, 7, { farbe: 'gruen', raum }).drops.length, 0);
  assert.ok(ebene(1, 20).schaden > ebene(1, 10).schaden && ebene(1, 16, { farbe: 'rot', raum: 'halten' }).marken > ebene(1, 6, { farbe: 'blau', raum: 'halten' }).marken);
});

test('Infinity: choice, extraction and reward count exactly once; extraction only after a dimension boss', () => {
  const R = new InfinityRegeln(1, ['a', 'b']), alle = () => { for (const p of ['a', 'b']) { const o = R.angebot(p); if (o.length) R.waehle(p, o[0].id); } if (R.phase === 'weg') R.nimmWeg(0); };
  assert.equal(R.geschafft(), false); R.naechste(); assert.equal(R.naechste(), null);
  assert.ok(R.geschafft()); assert.equal(R.geschafft(), false);
  const k = R.angebot('a')[0].id, fremd = KARTEN.find((x) => !R.angebot('a').includes(x)).id;
  assert.equal(R.waehle('a', fremd), null, 'not in the offer'); assert.equal(R.waehle('a', k, 7), null, 'another level');
  assert.ok(R.waehle('a', k)); assert.equal(R.waehle('a', k), null); assert.equal(R.spieler.get('a').stufen[k], 1);
  assert.equal(R.phase, 'auswahl', 'waits for b'); assert.equal(R.nimmWeg(0), null); assert.ok(R.waehle('b', R.angebot('b')[0].id)); assert.equal(R.phase, 'weg');
  assert.equal(R.naechste(), null, 'no level without a portal'); assert.equal(R.nimmWeg(9), null); assert.equal(R.nimmWeg(0, 7), null); assert.ok(R.nimmWeg(0)); assert.equal(R.nimmWeg(1), null);
  while (R.ebene < 5) { assert.ok(R.naechste()); R.geschafft(); assert.equal(R.entscheide('a', true), false); alle(); }
  assert.equal(R.bosse, 1); while (R.ebene < 9) { R.naechste(); R.geschafft(); alle(); }
  assert.equal(R.phase, 'ruhe', 'a boss has no portals'); R.naechste(); R.geschafft(); assert.ok(R.angebot('a').every((x) => x.rang >= 4), 'legendary reward');
  assert.equal(R.entscheide('a', true), false, 'the card first'); alle(); assert.equal(R.phase, 'ausstieg');
  assert.ok(R.entscheide('a', true)); assert.equal(R.entscheide('a', false), false, 'the decision stands'); assert.equal(R.phase, 'ausstieg'); assert.ok(R.entscheide('b', false)); assert.equal(R.phase, 'weg');
  assert.equal(R.belohne('b'), false); assert.equal(R.belohne('a'), true); assert.equal(R.belohne('a'), false);
  R.nimmWeg(0); while (R.ebene < 19) { R.naechste(); R.geschafft(); alle(); }
  R.naechste(); R.geschafft(); alle(); R.entscheide('b', true); assert.equal(R.phase, 'ende'); assert.equal(R.grund, 'ausstieg');
  assert.equal(R.verloren(), false); assert.equal(R.naechste(), null); assert.equal(ausstiegBonus(1000, 2), 200); assert.equal(ausstiegBonus(1000, 50), 1000);
});

const raum = (seed, n, w) => { const R = new InfinityRegeln(seed); R.ebene = n - 1; R.weg = w; R.naechste(); return R; };
test('Infinity trader, altar, elite, clock, generator and echo: what they cost and what they give', () => {
  const R = raum(3, 8, { farbe: 'weiss', raum: 'haendler' }), p = R.spieler.get('ich'), L = R.ware('ich');
  assert.ok(L.length === 4 && L.every((x) => x.preis > 0)); assert.equal(R.kaufe('ich', L[0].id), null, 'no shards, no deal');
  p.scherben = L[0].preis + 5; assert.ok(R.kaufe('ich', L[0].id)); assert.equal(p.scherben, 5); assert.equal(p.stufen[L[0].id], 1); assert.equal(R.kaufe('ich', L[0].id), null, 'sold once');
  R.geschafft(); assert.equal(R.phase, 'weg', 'a quiet room gives no card'); assert.deepEqual(R.ware('ich'), []);
  let s = 0; while (!haendler(s, 8, {}).some((x) => x.id === 'h_wahl')) s++;
  const H = raum(s, 8, { farbe: 'weiss', raum: 'haendler' }); H.spieler.get('ich').scherben = 99; H.kaufe('ich', 'h_wahl'); H.geschafft(); H.nimmWeg(0); H.naechste(); H.geschafft(); assert.equal(H.angebot('ich').length, 4);
  H.waehle('ich', H.angebot('ich')[0].id); assert.equal(H.spieler.get('ich').mehrWahl, 0);
  const O = raum(3, 8, { farbe: 'schwarz', raum: 'opfer' }), w = O.opferWahl('ich'); assert.equal(w.length, 2); assert.ok(O.opfere('ich', w[0].id)); assert.equal(O.opfere('ich', w[1].id), null, 'one only');
  for (const [x, v] of Object.entries(w[0].b)) assert.equal(O.boni('ich')[x], v);
  const rot = raum(3, 8, { farbe: 'rot', raum: 'sturm' }); rot.geschafft(); assert.ok(rot.angebot('ich')[0].rang >= 3);
  const uhr = raum(3, 8, { farbe: 'orange', raum: 'sturm' }); uhr.geschafft({ puenktlich: true }); assert.ok(uhr.angebot('ich')[0].rang >= 2);
  const E = raum(3, 8, { farbe: 'violett', raum: 'echo' }); E.spieler.get('ich').stufen.takt = 2; E.geschafft({ echo: ['spur', 'takt', 'gewitter'] });
  const o = E.angebot('ich').map((k) => k.id); assert.deepEqual(o.slice(0, 2), ['spur', 'gewitter']); assert.ok(o.length === 3 && !o.includes('takt'));
  assert.equal(liesEcho('{x'), null); assert.equal(liesEcho('{"v":1,"karten":["quatsch"]}'), null); const e = merkEcho(7, ['takt', 'gewitter', 'takt', 'g_zeit']);
  assert.deepEqual(liesEcho(JSON.stringify(e)), { ebene: 7, karten: ['gewitter', 'takt'] }); assert.equal(fremdesEcho(1, 5).karten.length, 3); assert.equal(merkEcho(3, []), null);
});

test('Infinity record: only ever grows, a broken save starts empty', () => {
  assert.deepEqual(liesRekord('{kaputt'), leer()); assert.deepEqual(liesRekord('{"v":9,"ebene":99}'), leer()); assert.deepEqual(liesRekord(undefined), leer());
  const r = neuerRekord({ ...leer(), ebene: 9, punkte: 50 }, { ebene: 5, punkte: 80, bosse: 1, raus: true });
  assert.deepEqual(liesRekord(JSON.stringify(r)), { v: 1, ebene: 9, punkte: 80, bosse: 1, laeufe: 1, ausstiege: 1 });
});

const GRUND = { gewehr: 14, takt: 0.1, magazin: 36, laden: 1.4, prall: 1, weit: 12, flamme: 320, flaschen: 1, axt: 115, axtWeit: 4.6, leben: 225, tempo: 9 };
test('Infinity build overview: every card has a sign, real numbers match the rules, partners exist', () => {
  for (const k of [...KARTEN, ...GESETZE, ...OPFER, ...VORRAT]) assert.ok(zeichen(k.id).includes('<svg') && zeichen(k.id).length > 80, k.id);
  for (const [a, b, t] of PAARE) { assert.ok(a !== b && t); for (const x of [a, b]) assert.ok(KARTEN.concat(GESETZE).some((k) => k.id === x), x); }
  assert.deepEqual(aenderung(karte('patronen'), { patronen: 1 }, [], GRUND), [{ name: 'Rifle damage', alt: '15.7', neu: '17.4' }]);
  assert.deepEqual(aenderung(karte('leben'), {}, ['o_leben'], GRUND), [{ name: 'Max health', alt: '135', neu: '180' }]);
  assert.deepEqual(partner('winkel', { rueckprall: 1 }), [{ mit: 'Rebound', text: 'more bounces, less loss' }]); assert.deepEqual(partner('winkel', { winkel: 1 }), []);
  const st = Object.fromEntries(KARTEN.map((k) => [k.id, k.max])), svg = sternbild(st); for (const k of KARTEN) assert.ok(svg.includes(k.name), k.id);
  assert.equal(domaene({}), 'none yet'); assert.equal(domaene({ schneide: 3, takt: 1 }), 'Steel'); assert.equal(domaene({ schneide: 2, g_zeit: 1 }), 'Time');
  assert.ok(zahlen(st, [], GRUND).every((x) => x.wert && !/NaN|undefined/.test(x.wert))); assert.equal(buende({ schneide: 1, schwung: 1 }).length, 1);
  assert.equal(realitaet(5, 3), realitaet(5, 3)); assert.notEqual(realitaet(5, 3), realitaet(5, 4));
});

// a fake fight for the wiring: no picture, no physics
function welt(seed = 11) {
  const log = [], alle = new Map(), gegner = [], speicher = {}; let nr = 0;
  const neu = (art, x, z) => { const g = { nr: ++nr, art, leben: 100, max: 100, ruestung: 0, k: { x, y: 0, z }, a: { h: 1.8, r: 0.4, schwarm: art === 'krabbler', salve: 3, schaden: 5, tempo: 4 } }; gegner.push(g); return g; };
  const W = { log, gegner, speicher, boni: [], axt: false, knalle: [], slide: false, wund: 0, tore: [], brenner: { rutschTreffer: 0, rutschUhr: 4, stufen: 0, zellen: 3, rest: 0, weiss: false, weissUhr: 0, schaden(w) { this.rest += w; } } };
  const gefecht = {
    schlacht: { gegner, mehr: 1, geschosse: [], schuetzlinge: [], treffe: (g, s) => { g.leben -= s; }, feuerfeld: (x, z, r, t) => ({ x, z, r, t }), ziehe: () => true }, lebend: () => gegner.length, schwarmLebend: () => gegner.filter((g) => g.a.schwarm).length,
    plaetze: (n, um) => Array.from({ length: n }, (_, i) => ({ x: um[0] + 10, z: um[1] + i * 6 })), landen: (x, z, f) => { for (const a of f) neu(a, x, z); }, setze: neu, bild: { entferne() {} },
    objekt: (art, x, z, leben) => { alle.set(++nr, { id: nr, art, x, z, leben }); return nr; }, sammler: (art, x, z) => { alle.set(++nr, { id: nr, art, x, z, leben: 1 }); return nr; }, wucht: () => {},
    dinge: { alle, lebt: (id) => alle.get(id).leben > 0, _weg: (o) => { o.weg = true; }, treffe: (id) => { const d = alle.get(id); if (!d.weg) { d.weg = true; W.L.ereignis({ typ: 'zerstoert', ding: d }); } } },
  };
  const rec = (n) => new Proxy({}, { get: (_, f) => (...a) => log.push([n, f, ...a]) });
  const held = { max: 225, leben: 225, mass: 2.25, panzer: 0, panzerMax: 50, heile(n) { this.leben = Math.min(this.max, this.leben + n * this.mass); } };
  W.L = new InfinityLauf({
    gefecht, anzeige: rec('anzeige'), klang: rec('klang'), menue: rec('menue'), held, spieler: { k: { x: 30, y: 0, z: 40 } }, mitte: [0, 0], handy: false, blaster: { takt: 0.1 },
    merk: { hol: (k) => speicher[k], setz: (k, v) => { speicher[k] = v; } }, haltMit: (s) => { W.halt = s; }, vollesMagazin: () => {}, platzAn: () => {}, zeitlupe: () => {},
    skillPunkt: () => assert.fail('Infinity gives no permanent points'), marke: () => {}, gerettet: () => 0, anwenden: (b) => W.boni.push(b), mitAxt: () => W.axt, zeit: (z) => { W.zeit = z; },
    wahlMenue: (t, x, l) => { W.liste = l; }, seed: () => seed, knall: (...a) => W.knalle.push(a), zone: () => {}, imSlide: () => W.slide, brenner: W.brenner, gewehrSchaden: () => 14, sag: () => {}, bau: () => {}, grund: () => GRUND, bossMusik: () => {}, figur: () => null,
    schade: (w) => { W.wund += w; }, knallBild: () => {}, strahl: () => {}, bild: { portale: (l) => { W.tore = l; }, station: (a) => { W.station = a; }, weg() {} },
  });
  W.held = held; W.gefecht = gefecht;
  const k = W.L.d.spieler.k, geh = (p) => { k.x = p.x; k.z = p.z; };
  // one step of a simple player: answers menus, walks through portals and to whatever the room wants, kills everything
  W.zug = (i, raus = false, tor = 0) => {
    const P = W.L.P, M = P.raum;
    if (W.halt === 'ende') return false;
    if (W.halt) { const a = W.liste.find((x) => x.w.endsWith(raus ? ':raus' : ':weiter')); W.halt = null; W.L.antwort(a ? a.w : W.liste[i % W.liste.length].w); return true; }
    if (P.tore) geh(P.tore[tor % P.tore.length]); else if (M && M.tor) geh(M.tor); else if (M && M.x !== undefined) geh(M); else if (M && M.kristalle) geh(M.kristalle[i % M.kristalle.length]);
    if (M && M.stuecke && !M.tor && i % 9 === 0) { const q = M.stuecke.find((x) => !x.weg); W.L.ereignis({ typ: 'gesammelt', ding: { id: q.id, art: 'aether' } }); }
    W.L.schritt(0.1);
    if (i % 5 === 0) for (const g of gegner.splice(0)) (g.leben = 0, W.L.ereignis({ typ: 'tot', g, kopf: false }));
    if (P.bake) alle.get(P.bake).leben = 0;
    return true;
  };
  W.weiter = (bis, raus = false, tor = () => 0) => { for (let i = 0; i < 400000 && !(W.L.P.welle >= bis && !W.L.P.laeuft && W.L.P.welle && W.halt); i++) if (!W.zug(i, raus, tor(W.L.P.welle))) return; };
  return W;
}

test('Infinity run: 30 levels with all kinds of rooms go through without getting stuck, whatever the way', () => {
  const da = new Set();
  for (const seed of [1, 2, 3, 77, 999]) for (const tor of [0, 1, 2]) {
    const W = welt(seed); W.L.beginne(0); const R = W.L.P.regeln, n0 = R.naechste.bind(R); R.naechste = () => { const p = n0(); if (p) da.add(p.aufgabe); return p; };
    W.weiter(30, false, () => tor);
    assert.equal(W.L.P.welle, 30, `seed ${seed} way ${tor}`); assert.equal(R.bosse, 6); assert.equal(R.phase, 'auswahl');
    W.L.weg(); assert.equal(W.held.max, 225); assert.equal(W.boni.at(-1), null); assert.equal(W.gefecht.schlacht.mehr, 1); assert.equal(W.gefecht.schlacht.wandle, null); assert.deepEqual(W.gefecht.schlacht.schuetzlinge, []);
  }
  for (const a of Object.keys(AUFGABEN)) assert.ok(da.has(a), a);
});

test('Infinity run: extraction pays once, saves the record and ends the run; a fall leaves an echo', () => {
  const W = welt(3); W.L.beginne(0); W.weiter(99, true);
  assert.equal(W.halt, 'ende'); const P = W.L.P, p = P.s.punkte, r = liesRekord(W.speicher[SPEICHER]);
  assert.ok(P.bonus > 0); assert.deepEqual([r.ebene, r.punkte, r.bosse, r.laeufe, r.ausstiege], [10, p, 2, 1, 1]);
  assert.equal(W.L.antwort('10:raus'), true); assert.equal(P.s.punkte, p); assert.equal(liesRekord(W.speicher[SPEICHER]).laeufe, 1); assert.equal(W.speicher[ECHO_SPEICHER], undefined);
  assert.equal(W.log.filter((x) => x[1] === 'ende').length, 1); assert.equal(W.log.find((x) => x[1] === 'ende')[2].titel, 'Extracted');
  const V = welt(8); V.L.beginne(0); V.weiter(4); const Q = V.L.P; Q.s.extra = 1; const st = JSON.stringify([...Q.regeln.spieler]);
  assert.equal(V.L.ende(), false); assert.equal(JSON.stringify([...Q.regeln.spieler]), st, 'cards survive a fall');
  assert.equal(V.L.ende(), true); assert.equal(Q.regeln.phase, 'ende'); assert.equal(Q.bonus, undefined); assert.equal(V.log.find((x) => x[1] === 'ende')[2].titel, 'Fallen');
  assert.ok(liesEcho(V.speicher[ECHO_SPEICHER]).karten.length > 0);
});

test('Infinity run: a double click on a card counts once', () => {
  const W = welt(8); W.L.beginne(0); W.weiter(1); const w = W.liste[1].w, id = w.split(':')[1];
  assert.equal(W.L.antwort(w), false); W.L.antwort(w); W.L.antwort(W.liste[0].w);
  assert.deepEqual(W.L.P.regeln.spieler.get('ich').stufen, { [id]: 1 });
});

const imRaum = (seed, n, w) => { const W = welt(seed); W.L.beginne(n); W.L.P.regeln.weg = w; W.lauf = (s, tu) => { for (let t = 0; t < s; t += 0.1) { if (tu) tu(); W.L.schritt(0.1); } }; W.lauf(5.2); assert.ok(W.L.P.laeuft); return W; };
test('Infinity rooms: the hill counts only inside and moves twice; survival ends by the clock; robots keep coming', () => {
  const W = imRaum(1, 3, { farbe: 'blau', raum: 'halten' }), M = W.L.P.raum, k = W.L.d.spieler.k; let kam = 0; const orte = new Set();
  k.x = 90; W.lauf(15, () => { kam += W.gegner.length; W.gegner.length = 0; }); assert.equal(M.t, 0); assert.ok(kam > 8);
  W.lauf(W.L.P.plan.halten + 8, () => { W.gegner.length = 0; k.x = M.x; k.z = M.z; orte.add(`${M.teil}`); }); assert.equal(M.offen, false); assert.equal(orte.size, 3); assert.ok(!W.L.P.laeuft);
  const U = imRaum(1, 3, { farbe: 'blau', raum: 'ueberleben' }); U.lauf(U.L.P.plan.dauer - 2); assert.ok(U.L.P.laeuft && U.gegner.length); U.lauf(3); assert.ok(U.gegner.every((g) => g.stumm && g.leben === 0));
  const p = U.L.P.s.punkte; for (const g of U.gegner.splice(0)) U.L.ereignis({ typ: 'tot', g }); assert.equal(U.L.P.s.punkte, p, 'shut down robots give no points'); U.lauf(1); assert.ok(!U.L.P.laeuft);
});

test('Infinity defense: a lost generator does not end the run, it only costs the better card', () => {
  const W = imRaum(1, 6, { farbe: 'rot', raum: 'verteidigen' }), M = W.L.P.raum; assert.equal(W.gefecht.schlacht.schuetzlinge.length, 1); assert.equal(W.gefecht.dinge.alle.get(M.id).eigen, true);
  W.lauf(30, () => { for (const g of W.gegner) { g.k.x = M.x; g.k.z = M.z; } }); assert.equal(W.L.P.lohn.misslungen, true); assert.ok(W.L.P.laeuft);
  W.lauf(40, () => { W.gegner.length = 0; }); assert.equal(W.halt, 'gabe'); assert.equal(W.L.P.regeln.phase, 'auswahl');
});

test('Infinity: the last robot does not have to be searched for', () => {
  const W = imRaum(1, 3, { farbe: 'blau', raum: 'sturm' }); W.lauf(60, () => { if (W.L.P.drops.length) W.gegner.length = 0; }); W.gegner.length = 0;
  W.L.P.bake = null; const g = W.gefecht.setze('laeufer', 300, 300); W.L.P.laeuft = true; W.L.P.wahl = 0; W.lauf(25); assert.ok(Math.hypot(g.k.x - 30, g.k.z - 40) < 20);
  assert.ok(W.L.bauText().includes('Real numbers'));
});

test('Infinity against the clock: in time or not', () => {
  for (const schnell of [true, false]) {
    const W = imRaum(1, 4, { farbe: 'orange', raum: 'sturm' }), s0 = W.L.ich.scherben; let t = 0;
    W.lauf(schnell ? 40 : W.L.P.plan.frist + 40, () => { t += 0.1; if (schnell || t > W.L.P.plan.frist + 1) W.gegner.length = 0; });
    assert.equal(W.L.P.regeln.phase, 'auswahl'); assert.equal(!!W.L.P.lohn.puenktlich, schnell); assert.equal(W.L.ich.scherben - s0 >= 30, schnell);
  }
});

test('Infinity cards in the fight: momentum, trick shot, bullet storm, cluster tank, health, harvest, blood pact', () => {
  const W = welt(8), L = W.L; L.beginne(0); const P = L.P, R = P.regeln.spieler.get('ich'), tot = { typ: 'tot', g: { art: 'laeufer', a: {}, k: { x: 0, z: 0 } } };
  const nimm = (o, op = []) => { R.stufen = o; R.opfer = op; L._boni(); };
  const g = W.gefecht.setze('laeufer', 0, 0), n = [1, 2, 3].map((i) => W.gefecht.setze('laeufer', i * 2, 0));
  nimm({ moment: 1 }); L.gewehrTreffer(false, g); assert.equal(W.brenner.rutschUhr, 4); W.slide = true;
  for (W.brenner.rutschTreffer = 1; W.brenner.rutschTreffer < 5; W.brenner.rutschTreffer++) L.gewehrTreffer(false, g); assert.equal(W.brenner.rutschUhr, 3, 'once per slide'); W.slide = false;
  nimm({ trick: 1 }); L.gewehrTreffer(false, g, false); assert.equal(W.brenner.rest, 0); L.gewehrTreffer(false, g, true); assert.equal(W.brenner.rest, 80);
  nimm({ gewitter: 1 }); L.gewehrTreffer(true, g); assert.deepEqual(n.map((x) => x.leben < 100), [true, true, false], 'the two nearest'); assert.equal(g.leben, 100); L.gewehrTreffer(true, g); assert.equal(n[2].leben, 100, 'not every bullet');
  nimm({ scherben: 1 }); const v = n[0].leben; L.abprall(2, 1, 0); assert.ok(n[0].leben < v); W.gegner.length = 0;
  nimm({ splitter: 1 }); L.tankKnall(0, 0, 0, { radius: 10, schaden: 400, stoss: 10, f: 1 }); for (let i = 0; i < 10; i++) L.schritt(0.1);
  assert.equal(W.knalle.length, 3); assert.ok(W.knalle.every((k) => k[3].schaden === 100)); L.tankKnall(...W.knalle[0]); assert.equal(P.spaeter.length, 0, 'no chain');
  // the player sees exactly the numbers on the cards, whatever the hero's scale
  nimm({ leben: 2 }); L.schritt(0.1); assert.equal(W.held.max, 315);
  nimm({ ernte: 1 }); L.schritt(0.1); W.held.leben = 50; P.plan = P.plan || {}; L.ereignis(tot); assert.equal(W.held.leben, 50);
  W.axt = true; L.ereignis(tot); assert.equal(W.held.leben, 62);
  nimm({}, ['o_leben']); L.schritt(0.1); assert.ok(Math.abs(W.held.max - 135) < 1e-9); assert.equal(P.wunder.raub, 0.03);
  nimm({}, ['o_ulti']); L.schritt(0.1); assert.equal(W.brenner.zellen, 0); assert.equal(W.brenner.stufen, 5);
});

// marks and laws with the real battle rules
function kampf() {
  const S = new Schlacht({ sicht: () => true, strahl: () => null, bewege() {} }, zufall(1)), k = { x: 0, y: 0, z: 0, vy: 0, boden: true }, W = { S, k, wund: 0, gesetze: new Set() }; S.e = [];
  const G = { schlacht: S, setze: (a, x, z) => S.setze(a, x, z), schwarmLebend: () => S.gegner.filter((g) => g.a.schwarm).length, wucht: (x, y, z, r, w) => { for (const g of S.gegner) if (Math.hypot(g.k.x - x, g.k.z - z) < r) S.treffe(g, w); } };
  W.w = new Wunder({ gefecht: G, spieler: { k, vx: 0, vz: 0 }, held: { heile() {}, panzer: 0, panzerMax: 50 }, mitAxt: () => false, schade: (w) => { W.wund += w; }, strahl() {}, zone() {}, hinweis() {}, knallBild() {} }, zufall(2));
  W.w.hat = (id) => W.gesetze.has(id);
  W.g = (x = 3, art = 'laeufer') => { const g = S.setze(art, x, 0); g.zustand = 'jagt'; g.ruestung = 0; g.leben = g.max = 1000; return g; };
  return W;
}
test('Infinity marks: every one does what it says', () => {
  const W = kampf(), { S, w } = W; for (const m of Object.values(MARKEN)) assert.ok(m.name && m.text && m.farbe);
  const a = W.g(20); a.marken = ['magnetisch']; S.treffe(a, 100); const weit = 1000 - a.leben; a.k.x = 4; S.treffe(a, 100); assert.ok(1000 - a.leben - weit > weit * 2);
  const b = W.g(), c = W.g(5); b.marken = ['verbunden']; b.band = c; c.band = b; S.treffe(b, 100); assert.ok(b.leben === 950 && c.leben === 950, 'shared');
  const n = S.gegner.length; b.marken = ['gespalten']; w.tot(b, 8); assert.equal(S.gegner.length, n + 2);
  b.marken = ['fluechtig']; b.k.x = 1; w.tot(b, 8); w.schritt(0.5); assert.equal(W.wund, 0, 'a warning first'); w.schritt(0.7); assert.ok(W.wund > 10);
  c.marken = ['brennend']; c.k.x = 0; W.wund = 0; w.schritt(0.1); assert.ok(W.wund > 0); assert.ok(S.felder.every((f) => f.feind));
  c.marken = ['umgekehrt']; W.k.boden = false; W.k.vy = -2; w.schritt(0.1); assert.ok(W.k.vy > -2);
  c.marken = ['chronal']; S._feuer(c, { x: 0, y: 0, z: 0, h: 1.8 }, 40, 5); assert.equal(S.geschosse.length, 1); w.schritt(0.8); assert.equal(S.geschosse.length, 2); assert.equal(w.spaet.length, 0, 'the second one does not come again');
  for (let i = 0; i < 40; i++) { const g = W.g(9), m = w.zeichne(g, 12, 2, W.g(9)); assert.equal(new Set(m).size, 2); }
  w.weg(); assert.equal(S.wandle, null);
});
test('Infinity laws: every one works, none feeds on itself, the ceilings hold', () => {
  const W = kampf(), { S, w } = W; const g = W.g();
  W.gesetze.add('g_zeit'); S.treffe(g, 100); assert.equal(g.leben, 900); w.schritt(0.7); assert.equal(g.leben, 865); w.schritt(0.7); w.schritt(0.7); assert.equal(g.leben, 865, 'one echo only');
  W.gesetze = new Set(['g_bewegung']); w.d.spieler.vx = 14; S.treffe(g, 100); assert.equal(g.leben, 725); w.d.spieler.vx = 0;
  W.gesetze = new Set(['g_raum']); const h = W.g(30); for (let i = 0; i < 6; i++) w.gewehrTreffer(g, 14); assert.equal(h.leben, 986);
  W.gesetze = new Set(['g_resonanz']); for (let i = 0; i < 10; i++) S.treffe(h, 1); w.schritt(0.1); assert.ok(h.leben < 930);
  W.gesetze = new Set(['g_evolution']); const vor = g.leben; for (let i = 0; i < 300; i++) S.treffe(g, 0.1); assert.ok(vor - g.leben > 36 && vor - g.leben < 43);
  W.gesetze = new Set(['g_halt']); w.tot({ ...g }, 8); assert.equal(w.d.held.panzer, 15);
  W.gesetze = new Set(['g_schwere']); const m = W.g(5); w.tot(g, 8); assert.ok(m.zug);
  W.gesetze = new Set(['g_kontrolle', 'g_bau', 'g_ich']); for (let i = 0; i < 30; i++) { w.tot({ ...g, elite: 'x' }, 8); w.imSlide(); } assert.equal(w.helfer.length, GRENZEN.helfer);
  const summe = () => S.gegner.reduce((a, x) => a + x.leben, 0), v = summe(); w.schritt(0.5); assert.ok(summe() < v, 'helpers shoot');
  // the ceiling: a wild build can not make more than its budget of extra rounds
  let k = 0; for (let i = 0; i < 1000; i++) k += w.streu(0, 1, 0, 2, 1, 50); assert.ok(k <= GRENZEN.zusatz);
  const K = new Kontingent(2, 1); assert.ok(K.nimm() && K.nimm() && !K.nimm()); K.schritt(1); assert.ok(K.nimm() && !K.nimm());
});
