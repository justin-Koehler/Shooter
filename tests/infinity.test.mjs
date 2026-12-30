import test from 'node:test';
import assert from 'node:assert/strict';
import { Chronik, ausgabe, titel } from '../quelle/infinityende.js';
import { note, spur, gleich } from '../quelle/comicfilter.js';
import { zuViel, besten } from '../quelle/comicregal.js';
import { erreichbar } from '../quelle/infinity_raeume.js';
import { InfinityRegeln, ebene, wege, bossArt, haendler, ausstiegBonus, leseSeed, liesRekord, neuerRekord, leer, liesEcho, merkEcho, AUFGABEN, PORTALE, RAEUME, EREIGNISSE, vorschau, bossName, PREIS } from '../quelle/infinity.js';
import { karte, KARTEN, VORRAT, GESETZE, GESETZE_MAX, OPFER, opfer, GRENZE, haeufig, rechne, angebot, gesetzWahl, wendeKarten, merkeBasis, FLUECHE, FUSIONEN, fusionen } from '../quelle/infinity_karten.js';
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
import { Effekte, DECKEL } from '../quelle/infinity_effekte.js';
import { RAUM } from '../quelle/infinity_raeume.js';
import { BOSS, echoKoennen } from '../quelle/infinity_bosse.js';
import { kunst } from '../quelle/infinitykunst.js';
import { Raum } from '../quelle/kollision.js';
import { bahnlinie } from '../quelle/brooklynplan.js';
const LINIE = bahnlinie();


const regel = ['trick', 'scherben', 'gewitter', 'glutherz', 'bewegung', 'moment', 'splitter', 'ernte', 'panzer', 'leben', 'blut', 'kette', 'beute', 'patrone', 'hoellenhund', 'befehl'];   // these act in infinityspiel.js

test('Infinity cards: 39, distinct, complete, all six rarities, every value has a limit', () => {
  assert.equal(KARTEN.length, 39); assert.equal(FLUECHE.length, 7);
  const alle = [...KARTEN, ...FLUECHE, ...FUSIONEN, ...GESETZE, ...VORRAT];
  assert.equal(new Set(alle.map((k) => k.id)).size, alle.length); assert.equal(new Set(alle.map((k) => k.name)).size, alle.length);
  assert.deepEqual([...new Set(KARTEN.map((k) => k.rang))].sort(), [0, 1, 2, 3, 4, 5]); assert.equal(GESETZE.length, 10);
  for (const k of KARTEN) { assert.ok(k.name && k.text && k.gruppe && k.max >= 1, k.id); for (const w of Object.keys(k.b)) assert.ok(GRENZE[w], `${k.id}: ${w}`); }
  for (const k of [...KARTEN, ...FLUECHE, ...FUSIONEN, ...GESETZE]) assert.ok(kunst(k.id).startsWith('<svg'), `artwork ${k.id}`);
  for (const f of [...FLUECHE, ...FUSIONEN]) for (const w of Object.keys(f.b)) assert.ok(GRENZE[w], f.id);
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
  assert.equal(blaster.groesse, 48); assert.ok(Math.abs(blaster.ladezeit - 1.4 * 0.76) < 1e-9); assert.ok(Math.abs(FUNKE.gewehr.schaden - 17 * 1.24) < 1e-9);
  // spare tank: two throws in a row, not three; without the card only one
  setze({ reserve: 1 }); const b = new Brenner();
  assert.ok(b.flasche() && b.flasche()); assert.equal(b.flasche(), null);
  setze({ restglut: 1 }); b.neu(); b.stufen = 6; assert.ok(b.ablassen()); assert.equal(b.stufen, 2);
  // the wildest build still loses damage with every bounce, and the bounces end
  setze(Object.fromEntries(KARTEN.map((k) => [k.id, k.max])), OPFER); assert.ok(FUNKE.gewehr.prall.f * 0.75 < 1 && FUNKE.gewehr.prall.max <= 6);   // steel keeps 75 %
  setze({}, [opfer('o_flasche'), opfer('o_panzer')]); assert.equal(FUNKE.flasche.abklingen, 16); assert.equal(FUNKE.gewehr.prall.max, 2); assert.equal(FUNKE.rutschen.ladungen, 3);
  setze({}); assert.equal(bild(), alt);
});

test('Infinity offers: different usable cards, rarities rise with the depth, minimum rarities hold, curses and laws only where they belong', () => {
  const zahl = (ebene) => { let s = 0; for (let i = 0; i < 400; i++) for (const k of angebot(zufall(i), {}, { ebene })) s += k.rang; return s; };
  assert.ok(zahl(20) > zahl(1) * 1.6); assert.ok(haeufig(0, 1) > haeufig(0, 20) && haeufig(4, 20) > haeufig(4, 1));
  for (let i = 0; i < 300; i++) {
    const o = angebot(zufall(i), {}); assert.equal(new Set(o.map((k) => k.gruppe)).size, 3); assert.ok(o.every((k) => !k.vorrat && !k.gesetz && !k.fluch && !k.einzig));
    assert.ok(angebot(zufall(i), {}, { mindest: 3 })[0].rang >= 3);
    const L = angebot(zufall(i), {}, { mindest: 4, alle: true }); assert.equal(new Set(L).size, 3); assert.ok(L.every((k) => k.rang >= 4));
    const F = angebot(zufall(i), {}, { n: 4, fluch: 2 }); assert.equal(F.filter((k) => k.fluch).length, 2); assert.ok(F.filter((k) => k.fluch).every((k) => k.preis));
    const G = gesetzWahl(zufall(i), { g_zeit: 1 }); assert.ok(G.length === 3 && G.every((k) => k.gesetz && k.id !== 'g_zeit'));
  }
  const gesetze = Object.fromEntries(GESETZE.slice(0, GESETZE_MAX).map((g) => [g.id, 1])); assert.ok(gesetzWahl(zufall(1), gesetze).every((k) => !k.gesetz && k.rang >= 4));
  const voll = Object.fromEntries(KARTEN.map((k) => [k.id, k.max]));
  assert.deepEqual(angebot(zufall(1), voll, { alle: true, mindest: 4 }).map((k) => k.id).sort(), VORRAT.map((k) => k.id).sort());
  voll.takt = 1; const o = angebot(zufall(1), voll); assert.ok(o.length === 3 && o[0].id === 'takt' && o.slice(1).every((k) => k.vorrat));
});

test('Infinity fusions: two cards make a third, its other half is found more often, limits hold', () => {
  for (const f of FUSIONEN) { const st = Object.fromEntries(f.aus.map((id) => [id, 1])); assert.deepEqual(fusionen(st), [f].concat(FUSIONEN.filter((x) => x !== f && x.aus.every((id) => st[id])))); assert.equal(fusionen({ [f.aus[0]]: 1 }).length, 0); for (const [w, v] of Object.entries(f.b)) assert.ok(rechne(st)[w] >= Math.min(v, GRENZE[w][1]), `${f.id} ${w}`); }
  const zahl = (st) => { let n = 0; for (let i = 0; i < 600; i++) if (angebot(zufall(i), st, { ebene: 8 }).some((k) => k.id === 'physik')) n++; return n; };
  assert.ok(zahl({ flipper: 1 }) > zahl({}) * 2);
  const alles = rechne(Object.fromEntries([...KARTEN, ...FLUECHE].map((k) => [k.id, 9])), OPFER, Object.fromEntries(KARTEN.map((k) => [k.id, 1]))); for (const [w, [a, b]] of Object.entries(GRENZE)) assert.ok(alles[w] >= a && alles[w] <= b, w);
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

test('Infinity portals: 2 or 3 different ways, never the same room twice in a row, no two quiet ones, everything can come', () => {
  const alle = new Set(), farben = new Set();
  for (let seed = 0; seed < 300; seed++) for (let n = 1; n <= 24; n++) {
    const letzte = RAEUME[seed % RAEUME.length], W = wege(seed, n, { letzte, laut: 2, grab: true });
    if (bossArt(n) || n === 1) { assert.equal(W.length, 0); continue; }
    assert.ok(W.length === 3 && new Set(W.map((w) => w.raum)).size === 3);
    for (const w of W) { assert.ok(PORTALE[w.farbe] && AUFGABEN[w.raum] && w.raum !== letzte); assert.ok(n >= (AUFGABEN[w.raum].ab || 1), w.raum); alle.add(w.raum); farben.add(w.farbe); const v = vorschau(w); assert.ok(v.name && v.lohn && v.gefahr >= 0); }
    if (n === 4) { assert.ok(W.some((w) => w.raum === 'haendler') && W.some((w) => EREIGNISSE.includes(w.raum))); continue; }
    assert.equal(W[0].farbe, 'blau'); assert.ok(AUFGABEN[W[2].raum].ruhig || AUFGABEN[W[2].raum].event); assert.ok(wege(seed, n, { letzte: 'haendler', laut: 0 }).every((w) => !AUFGABEN[w.raum].ruhig), 'never two quiet rooms in a row');
    assert.ok(wege(seed, n, { letzte, da: ['falsch', 'grabstein'] }).every((w) => w.raum !== 'falsch' && w.raum !== 'grabstein'));
  }
  assert.equal(alle.size, RAEUME.length + 3 + EREIGNISSE.length); assert.equal(farben.size, Object.keys(PORTALE).length);
});

test('Infinity levels: a boss on every fifth, his name, rooms and difficulty', () => {
  assert.deepEqual([5, 10, 15, 20, 25, 30].map(bossArt), ['miniboss', 'boss', 'elite', 'boss', 'miniboss', 'boss']); assert.deepEqual([5, 10, 20, 30].map(bossName), ['schrott', 'schaffner', 'architekt', 'echo']);
  for (let seed = 0; seed < 30; seed++) for (let n = 1; n <= 60; n++) for (const farbe of ['blau', 'rot', 'violett', 'schwarz']) for (const raum of RAEUME) {
    const e = ebene(seed, n, { farbe, raum, verdreht: farbe === 'schwarz' }), art = bossArt(n);
    assert.equal(e.boss, art === 'boss' || art === 'miniboss'); assert.equal(e.hauptboss, n % 10 === 0); assert.ok(!(art && e.blackout)); assert.equal(e.anzahl, e.drops.flat().length);
    if (e.boss) assert.ok(BOSS[e.wer] && !e.drops.length); else if (!art && !RAUM[raum]) assert.ok(e.drops.length > 0, `${raum} ${n}`);
    assert.ok(e.leben <= 2.4 * 1.18 + 1e-9 && e.schaden <= 1.7 * Math.sqrt(1.18) + 1e-9, 'life and damage stay limited');
    if (!art) { assert.equal(e.aufgabe, raum); assert.equal(e.mindest, { rot: 3, violett: 2 }[farbe] || 0); assert.equal(e.flueche, farbe === 'schwarz' ? 2 : 0); }
  }
  assert.equal(ebene(1, 30).finale, true);
  for (const raum of ['rast', 'haendler', 'schatz', ...EREIGNISSE]) assert.equal(ebene(1, 7, { farbe: 'gruen', raum }).drops.length, 0, raum);
  assert.ok(ebene(1, 19).schaden > ebene(1, 11).schaden && ebene(1, 16, { farbe: 'rot', raum: 'halten' }).marken > ebene(1, 6, { farbe: 'blau', raum: 'halten' }).marken);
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
  assert.equal(R.phase, 'ruhe', 'a boss has no portals'); R.naechste(); R.geschafft(); assert.ok(R.angebot('a').every((x) => x.gesetz), 'a law of the world');
  assert.equal(R.entscheide('a', true), false, 'the card first'); alle(); assert.equal(R.phase, 'ausstieg');
  assert.ok(R.entscheide('a', true)); assert.equal(R.entscheide('a', false), false, 'the decision stands'); assert.equal(R.phase, 'ausstieg'); assert.ok(R.entscheide('b', false)); assert.equal(R.phase, 'weg');
  assert.equal(R.belohne('b'), false); assert.equal(R.belohne('a'), true); assert.equal(R.belohne('a'), false);
  R.nimmWeg(0); while (R.ebene < 19) { R.naechste(); R.geschafft(); alle(); }
  R.naechste(); R.geschafft(); alle(); R.entscheide('b', true); assert.equal(R.phase, 'ende'); assert.equal(R.grund, 'ausstieg');
  assert.equal(R.verloren(), false); assert.equal(R.naechste(), null); assert.equal(ausstiegBonus(1000, 2), 200); assert.equal(ausstiegBonus(1000, 50), 1000);
});

const raum = (seed, n, w) => { const R = new InfinityRegeln(seed); R.ebene = n - 1; R.weg = w; R.naechste(); return R; };
test('Infinity Collector: buy, reroll, reserve, sell, upgrade, merge, lift a curse – everything has a price and counts once', () => {
  const R = raum(3, 8, { farbe: 'orange', raum: 'haendler' }), p = R.spieler.get('ich'), L = R.ware('ich');
  assert.ok(L.length === 5 && L.every((x) => x.preis > 0)); assert.equal(R.kaufe('ich', L[0].id), null, 'no shards, no deal'); assert.equal(R.wuerfle('ich'), false);
  p.scherben = L[0].preis + 5; assert.ok(R.kaufe('ich', L[0].id)); assert.equal(p.scherben, 5); assert.equal(p.stufen[L[0].id], 1); assert.equal(R.kaufe('ich', L[0].id), null, 'sold once');
  p.scherben = 1000; const alt = R.ware('ich').map((x) => x.id).join(); assert.ok(R.wuerfle('ich')); assert.notEqual(R.ware('ich').map((x) => x.id).join(), alt); assert.equal(p.scherben, 990); R.wuerfle('ich'); assert.equal(p.scherben, 970);
  const fest = R.ware('ich').find((x) => x.karte).id; assert.ok(R.reserviere('ich', fest));
  p.stufen = { patronen: 2, schneide: 1, f_glas: 1, g_zeit: 1 }; const s0 = p.scherben; assert.equal(R.verkaufe('ich', 'f_glas'), null); assert.equal(R.verkaufe('ich', 'g_zeit'), null); assert.ok(R.verkaufe('ich', 'patronen')); assert.equal(p.stufen.patronen, 1); assert.equal(p.scherben, s0 + Math.round(PREIS[0] / 2));
  const v = R.boni('ich').gewehr; assert.ok(R.verbessere('ich', 'patronen')); assert.ok(R.boni('ich').gewehr > v); assert.equal(R.verbessere('ich', 'patronen'), null, 'once per card');
  const neu = R.verschmelze('ich', 'patronen', 'schneide'); assert.ok(neu && !p.stufen.patronen && !p.stufen.schneide && p.stufen[neu.id]); assert.ok(neu.rang === 1);
  p.scherben = 80; assert.ok(R.reinige('ich', 'f_glas')); assert.equal(p.scherben, 0); assert.ok(!p.stufen.f_glas); assert.equal(R.reinige('ich', 'f_glas'), null);
  R.geschafft(); assert.equal(R.phase, 'weg', 'a quiet room gives no card'); assert.deepEqual(R.ware('ich'), []);
  R.nimmWeg(0); R.weg = { farbe: 'orange', raum: 'haendler' }; R.naechste(); assert.equal(R.ware('ich')[0].id, fest, 'it waited');
});

test('Infinity altar, traps, chaos, rebirth and the echo of the last run', () => {
  const O = raum(3, 8, { farbe: 'weiss', raum: 'opfer' }), w = O.opferWahl('ich'); assert.equal(w.length, 2); assert.ok(O.opfere('ich', w[0].id)); assert.equal(O.opfere('ich', w[1].id), null, 'one only');
  for (const [x, v] of Object.entries(w[0].b)) assert.equal(O.boni('ich')[x], v);
  const F = raum(3, 8, { farbe: 'weiss', raum: 'falschhaendler' }), q = F.spieler.get('ich'); q.scherben = 9; const k = F.kaufe('ich', F.ware('ich')[0].id); assert.ok(k.fluch && q.stufen[k.fluch.id], 'too cheap to be true');
  const rot = raum(3, 8, { farbe: 'rot', raum: 'sturm' }); rot.geschafft(); assert.ok(rot.angebot('ich')[0].rang >= 3); const schw = raum(3, 8, { farbe: 'schwarz', raum: 'sturm' }); schw.geschafft(); assert.equal(schw.angebot('ich').filter((x) => x.fluch).length, 2);
  const C = raum(3, 8, { farbe: 'blau', raum: 'sturm' }), c = C.spieler.get('ich'); c.stufen.g_chaos = 1; C.geschafft(); const leihe = c.leihe; assert.ok(leihe && c.stufen[leihe]); C.waehle('ich', C.angebot('ich')[0].id); C.phase = 'ruhe'; C.naechste(); C.geschafft(); assert.notEqual(c.leihe, null); assert.equal(Object.keys(c.stufen).length, 3, 'the old loan is gone');
  c.stufen.g_leben = 1; assert.equal(C.zurueck('ich'), true); assert.equal(C.zurueck('ich'), false); C.ebene = 12; assert.equal(C.zurueck('ich'), true, 'once in ten levels');
  assert.equal(liesEcho('{x'), null); assert.equal(liesEcho('{"v":1,"karten":["quatsch"]}'), null); const e = merkEcho(7, ['takt', 'gewitter', 'takt', 'g_zeit']);
  assert.deepEqual(liesEcho(JSON.stringify(e)), { ebene: 7, karten: ['gewitter', 'takt'] }); assert.equal(merkEcho(3, []), null);
  assert.deepEqual(echoKoennen({}), ['kugeln']); assert.equal(echoKoennen({ schneide: 3, takt: 1 })[0], 'axt');
});

test('Infinity record: only ever grows, a broken save starts empty', () => {
  assert.deepEqual(liesRekord('{kaputt'), leer()); assert.deepEqual(liesRekord('{"v":9,"ebene":99}'), leer()); assert.deepEqual(liesRekord(undefined), leer());
  const r = neuerRekord({ ...leer(), ebene: 9, punkte: 50 }, { ebene: 5, punkte: 80, bosse: 1, raus: true });
  assert.deepEqual(liesRekord(JSON.stringify(r)), { ...leer(), ebene: 9, punkte: 80, bosse: 1, laeufe: 1, ausstiege: 1 });
});

const GRUND = { gewehr: 14, takt: 0.1, magazin: 36, laden: 1.4, prall: 1, weit: 12, flamme: 320, flaschen: 1, axt: 115, axtWeit: 4.6, leben: 225, tempo: 9 };
test('Infinity build overview: every card has a sign, real numbers match the rules, partners exist', () => {
  for (const k of [...KARTEN, ...FLUECHE, ...FUSIONEN, ...GESETZE, ...OPFER, ...VORRAT]) assert.ok(zeichen(k.id).includes('<svg') && zeichen(k.id).length > 60, k.id);
  for (const [a, b, t] of PAARE) { assert.ok(a !== b && t); for (const x of [a, b]) assert.ok([...KARTEN, ...GESETZE, ...FLUECHE, ...FUSIONEN].some((k) => k.id === x), x); }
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
  W.kulisse = { stueck() {}, treibgut() {}, riss() {}, ring() {}, ringBricht() {}, leben() {}, kasten: () => ({ x: 0, z: 0, x0: 0, x1: 0, y0: 0, y1: 0, z0: 0, z1: 0 }), hebe() {}, weg() {}, gleise() {}, zugAn: (achse, quer, mitte, richtung) => (W.kulisse.zuege = (W.kulisse.zuege || 0) + 1, W.kulisse.zug = { achse, quer, s: 0, mitte, richtung, wagen: [] }), zugSchritt() { W.kulisse.zug.s += 9; return false; }, zugWeg() { W.kulisse.zug = null; }, brocken() {}, bahnAn(linie, s0, arten) { const b = new Bahn(linie, s0, arten, { add() {}, remove() {} }); (W.zuege ||= []).push(b); return b; }, bahnWeg(b) { W.zuege = b ? W.zuege.filter((q) => q !== b) : []; }, fahre(dt, koerper) { for (const b of W.zuege || []) { b.s += b.v * dt; b.stelle(dt); } W.koerper = koerper; }, bahnPunkt: () => ({ x: 0, y: 11.2, z: 0, w: 0 }), bruecke: (b, s0) => ({ x: 0, y: 12.5, z: 0, w: 0, s: s0 }), beuteWeg() {}, schienenBruch() {}, blende() {}, kippAn() { W.kipp = true; }, umsetzen(b, l, s0) { if (l) b.s = s0; }, kippWeg() { W.kipp = false; }, rissVorn: () => ({}), welt: { stelle(...a) { W.kippe = a; } }, leeren() { W.kulisse.zug = null; W.zuege = []; }, zug: null };
  const rec = (n) => new Proxy({}, { get: (_, f) => (...a) => log.push([n, f, ...a]) });
  const held = { max: 225, leben: 225, mass: 2.25, panzer: 0, panzerMax: 50, heile(n, blut) { if (this.nurBlut && !blut) return; this.leben = Math.max(this.leben, Math.min(this.max * (this.heilBis || 1), this.leben + n * this.mass)); } };
  W.L = new InfinityLauf({
    gefecht, anzeige: rec('anzeige'), klang: rec('klang'), menue: rec('menue'), held, spieler: { k: { x: 30, y: 0, z: 40 } }, mitte: [0, 0], handy: false, blaster: { takt: 0.1, magazin: 20, groesse: 36, rest: 0 },
    merk: { hol: (k) => speicher[k], setz: (k, v) => { speicher[k] = v; } }, haltMit: (s) => { W.halt = s; }, vollesMagazin: () => {}, platzAn: () => {}, zeitlupe: () => {},
    bahn: seed === 5 ? null : LINIE, skillPunkt: () => assert.fail('Infinity gives no permanent points'), marke: () => {}, gerettet: () => 0, anwenden: (b) => W.boni.push(b), mitAxt: () => W.axt, zeit: (z) => { W.zeit = z; },
    wahlMenue: (t, x, l) => { W.liste = l; }, seed: () => seed, knall: (...a) => W.knalle.push(a), zone: () => {}, imSlide: () => W.slide, brenner: W.brenner, blitz: () => {}, fusionZeigen: (...a) => log.push(['fusion', ...a]), kulisse: W.kulisse, raum: { bewege() {} }, versetze: (x, y, z) => { W.L.d.spieler.k.x = x; W.L.d.spieler.k.y = y; W.L.d.spieler.k.z = z; }, hand: () => {}, gewehrSchaden: () => 14, sag: () => {}, bau: () => {}, grund: () => GRUND, bossMusik: () => {}, figur: () => null,
    schade: (w) => { W.wund += w; }, knallBild: () => {}, strahl: () => {}, bild: new Proxy({ portale: (l) => { W.tore = l; }, station: (a) => { W.station = a; } }, { get: (o, f) => o[f] || (() => {}) }),
  });
  W.held = held; W.gefecht = gefecht;
  const k = W.L.d.spieler.k, geh = (p) => { k.x = p.x; k.z = p.z; };
  // one step of a simple player: answers menus, walks through portals and to whatever the room wants, kills everything
  W.zug = (i, raus = false, tor = 0) => {
    const P = W.L.P, M = P.raum;
    if (W.halt === 'ende') return false;
    if (W.halt) { if (W.halt !== 'gabe' || !W.liste) return false; const a = W.liste.find((x) => x.w.endsWith(raus ? ':raus' : ':weiter')); W.halt = null; W.L.antwort(a ? a.w : W.liste[i % W.liste.length].w); return true; }
    if (P.tore) geh(P.tore[tor % P.tore.length]); else if (M && M.tor) geh(M.tor); else if (M && M.ring) { geh(M.ring); k.y = M.ring.y; } else if (M && M.x !== undefined) geh(M); else if (M && M.kristalle) geh(M.kristalle[i % M.kristalle.length]);
    if (M && M.stuecke && !M.tor && i % 9 === 0) { const q = M.stuecke.find((x) => !x.weg); W.L.ereignis({ typ: 'gesammelt', ding: { id: q.id, art: 'aether' } }); }
    W.L.schritt(0.1);
    if (i % 5 === 0) for (const g of gegner.splice(0)) (g.leben = 0, W.L.ereignis({ typ: 'tot', g, kopf: false }));
    if (P.bake) alle.get(P.bake).leben = 0; if (M && M.regelwerk === RAUM.belagerung) alle.get(M.id).leben = 0;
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
    assert.equal(W.L.P.welle, 30, `seed ${seed} way ${tor}`); assert.equal(R.bosse, 5); assert.equal(R.phase, 'auswahl');
    W.L.weg(); assert.equal(W.held.max, 225); assert.equal(W.boni.at(-1), null); assert.equal(W.gefecht.schlacht.mehr, 1); assert.equal(W.gefecht.schlacht.wandle, null); assert.deepEqual(W.gefecht.schlacht.schuetzlinge, []);
  }
  for (const a of Object.keys(AUFGABEN)) assert.ok(da.has(a) || a === 'grabstein', a);   // the grave needs a run before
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

test('Infinity special rooms: the runner, the rifts, the bounty, the fort – won by their own rule, or late', () => {
  const J = imRaum(1, 3, { farbe: 'blau', raum: 'jagd' }), M = J.L.P.raum; assert.equal(M.g.elite, 'The Runner'); M.g.leben = 0; J.lauf(0.5); assert.ok(M.ab && J.L.P.laeuft, 'the rest is still there'); J.gegner.length = 0; J.lauf(0.5); assert.equal(J.L.P.regeln.phase, 'auswahl'); assert.ok(!J.L.P.lohn.misslungen);
  const V = imRaum(1, 3, { farbe: 'rot', raum: 'jagd' }); V.lauf(62); V.gegner.length = 0; V.lauf(0.5); assert.equal(V.L.P.lohn.misslungen, true);
  const F = imRaum(1, 3, { farbe: 'blau', raum: 'flucht' }), k = F.L.d.spieler.k, R = F.L.P.raum; F.lauf(R.frist + 3, () => { k.x = 90; }); assert.ok(F.wund > 10, 'the collapse burns'); F.lauf(3, () => { k.x = R.x; k.z = R.z; F.gegner.length = 0; }); assert.equal(R.n, 5); assert.ok(!F.L.P.laeuft && F.L.P.lohn.misslungen);
  const B = imRaum(1, 3, { farbe: 'blau', raum: 'belagerung' }), Q = B.L.P.raum; B.gefecht.dinge.alle.get(Q.id).leben = 0; B.lauf(0.3); assert.ok(B.gegner.every((g) => g.leben === 0), 'without power they fall');
  for (const n of [5, 10, 20, 30]) { const W = welt(2); W.L.beginne(n); W.L.ich.stufen = { schneide: 2, takt: 1, reserve: 1, spur: 1, glutkern: 1 }; for (let t = 0; t < 70; t += 0.1) W.L.schritt(0.1); const K = W.L.P.raum.kampf; assert.equal(K.wer, bossName(n)); assert.ok(W.wund > 0 || W.kulisse.zuege, `${K.wer} hurts`); assert.ok(W.L.bossBild().name); K.g.leben = 0; W.gegner.length = 0; for (let t = 0; t < 3; t += 0.1) W.L.schritt(0.1); assert.equal(W.L.P.regeln.phase, 'auswahl'); assert.equal(W.L.bossBild(), null); }
});

test('Infinity scenery: a box can be put into the world and taken out again', () => {
  const R = new Raum([]), b = { x0: -1, x1: 1, y0: 0, y1: 2, z0: -1, z1: 1 }; R.dazu(b); assert.equal(R.sicht(-5, 1, 0, 5, 1, 0), false); R.raus(b); assert.equal(R.sicht(-5, 1, 0, 5, 1, 0), true);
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
  nimm({}, ['o_ulti']); L.schritt(0.1); assert.equal(W.brenner.zellen, 0); assert.equal(W.brenner.stufen, 3);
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
  const W = kampf(), { S, w } = W; const g = W.g(); w.effekte = new Effekte({ gefecht: w.d.gefecht, spieler: w.d.spieler, wunder: w, blitz() {} });
  W.gesetze.add('g_spiegel'); S.treffe(g, 100); assert.equal(g.leben, 900); w.schritt(0.9); assert.equal(g.leben, 860); w.schritt(0.9); w.schritt(0.9); assert.equal(g.leben, 860, 'one reflection only');
  W.gesetze = new Set(['g_masse']); w.d.spieler.vx = 14; S.treffe(g, 100); assert.equal(g.leben, 700); w.d.spieler.vx = 0;
  W.gesetze = new Set(['g_raum']); const h = W.g(30); w.daneben(28, 1, 0, 50); assert.equal(h.leben, 970);
  W.gesetze = new Set(['g_resonanz']); for (let i = 0; i < 10; i++) S.treffe(h, 1); w.schritt(0.1); assert.ok(h.leben < 930);
  W.gesetze = new Set(['g_zeit']); S.treffe(g, 1, true); assert.ok(g.tempoF < 0.5); for (let i = 0; i < 30; i++) w.schritt(0.1); assert.ok(!(g.tempoF < 1), 'and it ends');
  W.gesetze = new Set(['g_feuer']); for (let i = 0; i < 10; i++) S.treffe(g, 1); assert.equal(w.effekte.sonnen.length, 1); const v = g.leben; for (let i = 0; i < 10; i++) w.effekte.schritt(0.1, false); assert.ok(g.leben < v);
  W.gesetze = new Set(['g_leere']); for (let i = 0; i < 9; i++) w.tot({ ...g }, 8); assert.equal(w.effekte.felder.length, DECKEL.felder);
  W.gesetze = new Set(); w.befehl = 1; for (let i = 0; i < 80; i++) w.tot({ ...g }, 8); assert.equal(w.helfer.length, GRENZEN.helfer);
  const summe = () => S.gegner.reduce((a, x) => a + x.leben, 0), u = summe(); w.schritt(0.5); assert.ok(summe() < u, 'helpers shoot');
  // the ceiling: a wild build can not make more than its budget of extra rounds
  let k = 0; for (let i = 0; i < 1000; i++) k += w.streu(0, 1, 0, 2, 1, 50); assert.ok(k <= GRENZEN.zusatz);
  const K = new Kontingent(2, 1); assert.ok(K.nimm() && K.nimm() && !K.nimm()); K.schritt(1); assert.ok(K.nimm() && !K.nimm());
});
test('Infinity thrown axe: out, through everybody, back; as a boomerang from robot to robot, six jumps at most', () => {
  const W = kampf(), E = new Effekte({ gefecht: W.w.d.gefecht, spieler: W.w.d.spieler, wunder: W.w, blitz() {} }), a = W.g(6), b = W.g(12); const flug = () => { let n = 0; while (E.schritt(0.02, false) !== 'da' && n++ < 400); return n; };
  assert.ok(E.wirf({ x: 0, y: 1, z: 0 }, { x: 1, y: 0, z: 0 }, { schaden: 50 })); assert.equal(E.wirf({ x: 0, y: 1, z: 0 }, { x: 1, y: 0, z: 0 }, { schaden: 50 }), false, 'one axe'); assert.ok(flug() < 300);
  assert.ok(a.leben <= 900 && b.leben <= 900, 'out and back'); W.S.gegner.length = 0; const L = Array.from({ length: 12 }, (_, i) => W.g(4 + i * 3)); E.wirf({ x: 0, y: 1, z: 0 }, { x: 1, y: 0, z: 0 }, { schaden: 10, bumerang: true, je: 1.3 }); assert.ok(flug() < 400);
  assert.ok(L.some((g) => g.leben < 980), 'stronger every time');
});
import { Bahn, DACH } from '../quelle/fracturezug.js';
test('Infinity in Brooklyn: every jump of the parkour can be made, the train stays on its line and carries who stands on it', async () => {
  const { WEG, MASSE, spur } = await import('../quelle/infinity_raeume.js'), { Kulisse } = await import('../quelle/infinity_kulisse.js'), { planeBrooklyn } = await import('../quelle/brooklynplan.js'), P = planeBrooklyn(), R = new Raum(P.kaesten.map((b) => ({ ...b })));
  const steht = (x, y, z) => { const k = { x, y: y + 0.4, z, vy: 0, r: 0.4, h: 1.8, boden: false }; R.bewege(k, 0, 0, 0.5); return k; };
  for (const [x, y, z, art] of WEG.brocken) { const [w, d] = MASSE[art]; R.dazu({ x0: x - w / 2, x1: x + w / 2, y0: y - 0.5, y1: y, z0: z - d / 2, z1: z + d / 2 }); }
  for (const [x, y, z] of [...WEG.ringe, ...WEG.brocken]) { const k = steht(x, y, z); assert.ok(Math.abs(k.y - y) < 0.3 && Math.hypot(k.x - x, k.z - z) < 0.1, `${x} ${y} ${z}: ${k.y}`); }
  const B = WEG.brocken, rand = (a, b) => Math.max(Math.abs(a[0] - b[0]) - 3.8, Math.abs(a[2] - b[2]) - 3.8, 0); for (let i = 1; i < B.length; i++) if (i !== 3) { assert.ok(B[i][1] - B[i - 1][1] <= 1.3, `height ${i}`); assert.ok(rand(B[i], B[i - 1]) <= 4.2, `gap ${i} ${rand(B[i], B[i - 1])}`); }
  const G = {}, K = new Kulisse({ add() {}, remove() {} }, R, G), Z = K.bahnAn(spur(P.linie), 193, ['zu', 'zu', 'offen', 'zu']), q = Z.punkt(0, -3, 0), k = { x: q.x, y: q.y, z: q.z, vy: 0, r: 0.4, h: 1.8 }; let gier = 0; Z.v = 4;
  for (let i = 0; i < 780; i++) { K.fahre(1 / 30, [{ k, dreh: (w) => { gier += w; } }]); R.bewege(k, 0, 0, 1 / 30, G.mobil); } const z = Z.punkt(0, -3, 0); assert.ok(Math.hypot(k.x - z.x, k.z - z.z) < 0.3 && Math.abs(k.y - z.y) < 0.1, 'still on the roof'); assert.ok(Math.abs(gier) > 0.8, 'turned with the bend');
  // a low bridge: standing is too high, sliding fits; the torn roof lets you down into the car
  const br = K.bruecke(Z, 285); assert.ok(br.y > DACH + 1.05 && br.y < DACH + 1.7);
  const l = Z.punkt(2, 2.4, 0); Object.assign(k, { x: l.x, y: l.y + 0.3, z: l.z, vy: 0 }); Z.v = 0; for (let i = 0; i < 60; i++) R.bewege(k, 0, 0, 1 / 30, G.mobil); assert.ok(k.y < DACH - 1.5 && k.y > DACH - 3, `inside the car ${k.y}`);
  K.leeren(); assert.equal(G.mobil.length, 0);
});

test('comic issue: panels by their job, title and cover by what happened, records, synergies', () => {
  const C = new Chronik(() => ({ x: 1, y: 0, z: 2, w: 0, gegner: ['hound'] })); C.schlag(80, 'Hound', 1); assert.ok(!C.m.has('hieb')); assert.ok(C.schlag(400, 'Hound', 3, 'hound')); assert.ok(!C.schlag(300, 'Hound', 4));
  C.serie(3, 2); assert.ok(!C.m.has('serie')); C.serie(14, 6); C.boss('THE SCRAP KING', 5, 'schrott');
  C.aua({ art: 'schlag', x: 1, z: 0 }, [{ typ: 'laeufer', k: { x: 9, z: 0 } }, { typ: 'trooper', k: { x: 1, z: 1 } }], '', 'jagd'); assert.equal(C.von, 'Trooper'); assert.equal(C.vonWem, 'trooper');
  C.aua({ art: 'feuer', x: 0, z: 0 }, [], 'THE ARCHITECT', 'boss', null, 'architekt'); assert.deepEqual(C.vonWem, { boss: 'architekt' }); C.aua({ art: 'feuer' }, [], '', 'flucht'); assert.match(C.von, /dimension/);
  C.merk('ende', 'FALLEN', C.von, 8); const P = C.panels({ takt: 1, flipper: 1, physik: 1 }, []); assert.deepEqual(P.map((p) => p.art), ['serie', 'boss', 'hieb', 'fund', 'ende']); assert.equal(P[3].id, 'flipper'); assert.deepEqual(P[1].gegner[0], { boss: 'schrott' });
  const d = { held: 'funke', ebene: 8, punkte: 1200, kills: 149, zeit: 125, hieb: 400, serie: 14, combo: 5, geheim: 1, von: 'Trooper', seed: 7, bosse: 1, tiefst: 0.3, fluch: 0, funde: 0, neu: new Set(['schaden']), stufen: { takt: 1, flipper: 1, physik: 1 }, fusionen: [], paare: [{ ia: 'flipper', ib: 'physik', text: 't' }], panels: P, datum: 5 };
  const A = ausgabe(d); assert.equal(A.titel, 'THE LAST SPARK'); assert.match(A.satz, /149 machines/); assert.deepEqual(A.klein.filter((k) => k.neu).map((k) => k.name), ['Highest hit']); assert.equal(A.synergien[0].name, 'Pinball + Physics Lesson'); assert.equal(A.synergien.length, 2);
  assert.deepEqual(['ballast', 'patch', 'chalk', 'ori'].map((held) => ausgabe({ ...d, held }).titel), ['END OF THE LINE', 'BEYOND REPAIR', 'OUT OF INK', 'THE FINAL FOLD']);
  assert.deepEqual(titel({ held: 'funke', raus: true, tiefst: 0.05, bosse: 1 }), ['AGAINST ALL ODDS', 'wunder']); assert.deepEqual(titel({ held: 'funke', bosse: 3, tiefst: 1 }), ['GODSLAYER', 'gott']); assert.deepEqual(titel({ heil: true }), ['FRACTURE CLOSED', 'gold']);
  assert.ok(ausgabe({ ...d, von: 'THE ARCHITECT', chef: true }).satz.includes('The Architect had'));
});

test('comic pictures: bad ones are found, near doubles too', () => {
  const bild = (f) => { const width = 96, height = 64, data = new Uint8ClampedArray(width * height * 4); for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) { const v = f(x, y); data.set([v[0], v[1], v[2], 255], (y * width + x) * 4); } return { data, width, height }; };
  const bunt = (a) => (x, y) => { const k = (Math.floor(x / 5 + a) * 7 + Math.floor(y / 6) * 13) % 5; return [30 + k * 50, 40 + k * 38, 70 + k * 30]; };
  const gut = note(bild(bunt(0))); assert.ok(gut > 70, String(gut)); assert.ok(note(bild(() => [252, 252, 252])) < 20); assert.ok(note(bild(() => [6, 6, 8])) < 20); assert.ok(note(bild((x) => [90 + x / 3, 90, 100])) < 40); assert.ok(note(bild((x, y) => (x < 60 ? [255, 255, 255] : bunt(0)(x, y)))) < 40);
  const a = spur(bild(bunt(0))); assert.ok(gleich(a, spur(bild((x, y) => bunt(0)(x, y).map((v) => v * 0.9))))); assert.ok(!gleich(a, spur(bild(bunt(2)))));
});

test('comic shelf: makes room without touching favourites, knows the best of every value', () => {
  const L = Array.from({ length: 63 }, (_, i) => ({ id: 'a' + i, datum: i, fav: i < 2, ebene: i % 9, punkte: i, kills: i, roh: { hieb: 100 - i, serie: 1, combo: 0 } }));
  assert.deepEqual(zuViel(L), ['a2', 'a3', 'a4']); assert.deepEqual(zuViel(L.slice(0, 60)), []); const B = besten(L); assert.equal(B.punkte.id, 'a62'); assert.equal(B.hieb.id, 'a0'); assert.equal(B.combo, null);
});

test('portals only stand where the player can walk', () => {
  const wand = (x0, x1, z0, z1) => ({ x0, x1, y0: 0, y1: 4, z0, z1 }), k = { x: 0, y: 0, z: 0 };
  assert.ok(erreichbar(new Raum([]), k).length > 200);
  const zu = new Raum([wand(-4, 4, -4, -3), wand(-4, 4, 3, 4), wand(-4, -3, -4, 4), wand(3, 4, -4, 4)]); assert.ok(erreichbar(zu, k).length < 12);
});

import { HELDENKARTEN, TABELLE, wendeHeld, zurueck, heldenAenderung, werteMit } from '../quelle/infinity_helden.js';
import { kartenFuer, passt } from '../quelle/infinity_karten.js';
test('Infinity heroes: every card of Ballast, Patch, Ori and Chalk changes his numbers, shows it, and everything is put back', () => {
  const alles = () => JSON.stringify(TABELLE), vorher = alles();
  assert.equal(new Set(HELDENKARTEN.map((k) => k.id)).size, HELDENKARTEN.length);
  for (const k of HELDENKARTEN) {
    assert.ok(k.name && k.text && zeichen(k.id).includes('<svg') && kunst(k.id).startsWith('<svg'), k.id); assert.equal(karte(k.id), k);
    let alt = vorher; for (let n = 1; n <= k.max; n++) { wendeHeld(k.held, { [k.id]: n }); assert.notEqual(alles(), alt, `${k.id} level ${n}`); assert.ok(!/null|NaN/.test(alles()) || /null/.test(vorher), k.id); alt = alles(); }
    zurueck(); assert.equal(alles(), vorher, k.id);
    const A = heldenAenderung(k, {}); assert.ok(A.length && A.every((a) => a.alt !== a.neu && !/NaN|undefined/.test(a.alt + a.neu)), k.id); assert.ok(heldenAenderung(k, { [k.id]: 1 }, {}, true) !== null);
  }
  for (const held of Object.keys(TABELLE)) {
    const K = kartenFuer(held), voll = Object.fromEntries(K.map((k) => [k.id, k.max])), plus = Object.fromEntries(K.map((k) => [k.id, 1]));
    assert.ok(K.reduce((n, k) => n + k.max, 0) >= 30 && K.some((k) => k.rang === 4 && k.held)); wendeHeld(held, voll, plus, 0.14);
    for (const [p, q] of werteMit(held, voll, plus)) for (const x of [q.neu].flat()) assert.ok(x > 0 && Number.isFinite(x), `${held} ${p} ${x}`); zurueck(); assert.equal(alles(), vorher);
    for (let e = 1; e < 30; e++) { const L = angebot(() => ((e * 7919) % 97) / 97, {}, { held, ebene: e, fluch: 1 }); assert.equal(L.length, 3); for (const k of L) assert.ok(k.vorrat || passt(k, held), `${held} ${k.id}`); }
    for (const g of gesetzWahl(() => 0.4, {}, 3, held)) assert.ok(passt(g, held)); assert.ok(sternbild(voll, [], held).includes(HELDENKARTEN.find((k) => k.held === held).name));
    const W = welt(11); W.L.d.held1 = () => held; W.L.beginne(0); W.weiter(30); assert.equal(W.L.P.welle, 30); for (const id of Object.keys(W.L.P.regeln.spieler.get('ich').stufen)) assert.ok(passt(karte(id), held), `${held} got ${id}`); W.L.weg();
  }
});

import { Ballast, BALLAST } from '../quelle/ballast.js';
test('Infinity heroes: the cards from the report (B4, B6, B7, B9, B10) work in Ballast and do nothing without a card', () => {
  const lauf = (id) => {
    wendeHeld('ballast', id ? { [id]: 1 } : {}); const b = new Ballast(), typen = [], nimm = () => typen.push(...b.ereignisse().map((e) => e.typ));
    b.vx = 15; b._bremse(15); const rest = b.tempo; b.schirm(5); b.schirm(5); const schild = b.schild.rest;
    b.schlag = { nr: 2, t: 0 }; b._schlagSitzt(); for (let i = 0; i < 40; i++) b.schritt(1 / 60, {}); nimm();
    b.phase = 'aktiv'; b.ultiRest = 1; for (let i = 0; i < 20; i++) { b.vx = 12; b.vz = 0; b.wandUhr = 0; b._wand(0.2, 0, 0, 0); }
    zurueck(); return { rest, schild, nach: typen.filter((t) => t === 'nachwelle').length, ulti: b.ultiRest };
  };
  assert.deepEqual(lauf(), { rest: 0, schild: 3, nach: 0, ulti: 1 });
  assert.ok(Math.abs(lauf('ballast_rest').rest - 15 * 0.35) < 1e-9); assert.equal(lauf('ballast_kern').schild, 4.5);
  assert.equal(lauf('ballast_doppel').nach, 1); assert.equal(lauf('ballast_wild').ulti, 5); assert.equal(BALLAST.karte.abriss, 0);
});
import { Leinwand, CHALK } from '../quelle/chalk.js';
import { Klingen, Jungdrache, ORI } from '../quelle/ori.js';
test('Infinity heroes: free drawings, longer drawings, circling blades and the small dragon', () => {
  wendeHeld('chalk', { chalk_fantasie: 1, chalk_strasse: 1 }); const L = new Leinwand(), farbe = [];
  for (let i = 0; i < 8; i++) { L.farbe = 100; L.zeichne('linie', { x: 0, y: 0, z: 0 }); farbe.push(100 - L.farbe); } assert.deepEqual(farbe, [30, 30, 30, 0, 30, 30, 30, 0]); assert.equal(L.liste[0].rest, CHALK.bau.linie.dauer * 1.5);
  L.zeichne('linie', { x: 0, y: 0, z: 0 }); L.zeichne('linie', { x: 0, y: 0, z: 0 }); L.farbe = 100; L.zeichne('linie', { x: 0, y: 0, z: 0 }); L.farbe = 5; assert.ok(L.zeichne('kreis', { x: 0, y: 0, z: 0 })); assert.equal(L.farbe, 5); assert.equal(L.zeichne('kreis', { x: 0, y: 0, z: 0 }), null);
  zurueck(); const M = new Leinwand(); for (let i = 0; i < 4; i++) { M.farbe = 100; M.zeichne('linie', { x: 0, y: 0, z: 0 }); assert.equal(M.farbe, 70); }
  const K = new Klingen(), q = K.wirf({ x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: -1 }); q.zustand = 'kreist'; assert.equal(K.draussen, 0); assert.equal(K.rufe(), 0);
  const D = new Jungdrache({ x: 0, y: 1, z: 0 }), z = { x: 20, y: 1.5, z: 5 }; let nah = 99, aus = false; for (let i = 0; i < 60 * 6 && !aus; i++) { aus = D.schritt(1 / 60, z, 0.7); nah = Math.min(nah, Math.hypot(D.p.x - z.x, D.p.z - z.z)); assert.ok(D.p.y >= 0.7); } assert.ok(aus && nah < 1, String(nah)); assert.ok(D.spur.length <= 18 && ORI.karte.endlos === 0);
});
