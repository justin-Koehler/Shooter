import test from 'node:test';
import assert from 'node:assert/strict';
import { InfinityRegeln, ebene, naechsteAufgabe, bossArt, ausstiegBonus, liesRekord, neuerRekord, leer, AUFGABEN, AUFTRAEGE, bossName } from '../quelle/infinity.js';
import { InfinityLauf, SPEICHER } from '../quelle/infinityspiel.js';
import { Wunder, MARKEN } from '../quelle/infinity_wunder.js';
import { BOSS } from '../quelle/infinity_bosse.js';
import { Schlacht } from '../quelle/gegner.js';
import { zufall } from '../quelle/zufall.js';
import { Raum } from '../quelle/kollision.js';

test('Infinity levels: a boss on every fifth, the tasks come by themselves, never the same twice in a row, difficulty stays limited', () => {
  assert.deepEqual([5, 10, 15, 20, 25, 30].map(bossArt), ['miniboss', 'boss', 'elite', 'boss', 'miniboss', 'boss']); assert.deepEqual([5, 10, 20, 30].map(bossName), ['schrott', 'schaffner', 'architekt', 'echo']);
  const da = new Set();
  for (let seed = 0; seed < 100; seed++) {
    let letzte = null;
    for (let n = 1; n <= 60; n++) {
      const art = naechsteAufgabe(seed, n, letzte), e = ebene(seed, n, art);
      assert.ok(AUFGABEN[art] && art !== letzte, `seed ${seed} level ${n}: ${art}`); assert.equal(art, bossArt(n) || art); letzte = art; da.add(art);
      assert.equal(e.anzahl, e.drops.flat().length); assert.equal(e.boss, ['boss', 'miniboss'].includes(art));
      if (e.boss) assert.ok(BOSS[e.wer] && !e.drops.length); else assert.ok(e.drops.length > 0 && !e.wer, `${art} ${n}`);
      assert.ok(e.leben <= 1.6 && e.schaden <= 1.3, 'life and damage stay limited');
    }
  }
  assert.equal(da.size, Object.keys(AUFGABEN).length, 'everything comes'); for (const a of AUFTRAEGE) assert.ok(da.has(a));
  assert.equal(ebene(1, 30).finale, true); assert.ok(ebene(1, 19, 'sturm').schaden > ebene(1, 11, 'sturm').schaden);
});

test('Infinity: the same seed gives the same run, another seed another one', () => {
  const lauf = (seed) => { const R = new InfinityRegeln(seed); return Array.from({ length: 12 }, () => { const p = R.naechste(); R.geschafft(); if (R.phase === 'ausstieg') R.entscheide('ich', false); return [p.aufgabe, p.drops]; }); };
  assert.deepEqual(lauf(5), lauf(5)); assert.notDeepEqual(lauf(5), lauf(6));
});

test('Infinity: a level counts once; extraction only after a dimension boss, the decision stands, the bonus is paid once', () => {
  const R = new InfinityRegeln(1, ['a', 'b']);
  assert.equal(R.geschafft(), false); R.naechste(); assert.equal(R.naechste(), null); assert.ok(R.geschafft()); assert.equal(R.geschafft(), false);
  while (R.ebene < 5) { assert.ok(R.naechste()); R.geschafft(); assert.equal(R.entscheide('a', true), false); }
  assert.equal(R.bosse, 1); while (R.ebene < 10) { R.naechste(); R.geschafft(); } assert.equal(R.phase, 'ausstieg'); assert.equal(R.naechste(), null);
  assert.ok(R.entscheide('a', true)); assert.equal(R.entscheide('a', false), false); assert.ok(R.entscheide('b', false)); assert.equal(R.phase, 'ruhe');
  assert.equal(R.belohne('b'), false); assert.equal(R.belohne('a'), true); assert.equal(R.belohne('a'), false);
  while (R.ebene < 20) { R.naechste(); R.geschafft(); } R.entscheide('b', true); assert.equal(R.phase, 'ende'); assert.equal(R.grund, 'ausstieg');
  assert.equal(R.verloren(), false); assert.equal(ausstiegBonus(1000, 2), 200); assert.equal(ausstiegBonus(1000, 50), 1000);
});

test('Infinity record: only ever grows, a broken save starts empty', () => {
  assert.deepEqual(liesRekord('{kaputt'), leer()); assert.deepEqual(liesRekord('{"v":9,"ebene":99}'), leer()); assert.deepEqual(liesRekord(undefined), leer());
  const r = neuerRekord({ ...leer(), ebene: 9, punkte: 50 }, { ebene: 5, punkte: 80, bosse: 1, raus: true });
  assert.deepEqual(liesRekord(JSON.stringify(r)), { ...leer(), ebene: 9, punkte: 80, bosse: 1, laeufe: 1, ausstiege: 1 });
});

// a fake fight for the wiring: no picture, no physics
function welt(seed = 11) {
  const log = [], alle = new Map(), gegner = [], speicher = {}; let nr = 0;
  const neu = (art, x, z) => { const g = { nr: ++nr, art, leben: 100, max: 100, ruestung: 0, k: { x, y: 0, z }, a: { h: 1.8, r: 0.4, schwarm: art === 'krabbler', salve: 3, schaden: 5, tempo: 4 } }; gegner.push(g); return g; };
  const W = { log, gegner, speicher, wund: 0 };
  const gefecht = {
    schlacht: { gegner, mehr: 1, geschosse: [], schiesse(k) { this.geschosse.push(k); }, schuetzlinge: [], treffe: (g, s) => { g.leben -= s; }, feuerfeld: (x, z, r, t) => ({ x, z, r, t }), ziehe: () => true }, lebend: () => gegner.length, schwarmLebend: () => gegner.filter((g) => g.a.schwarm).length,
    plaetze: (n, um) => Array.from({ length: n }, (_, i) => ({ x: um[0] + 10, z: um[1] + i * 6 })), landen: (x, z, f) => { for (const a of f) neu(a, x, z); }, setze: neu, bild: { entferne() {} },
    objekt: (art, x, z, leben) => { alle.set(++nr, { id: nr, art, x, z, leben }); return nr; }, sammler: (art, x, z) => { alle.set(++nr, { id: nr, art, x, z, leben: 1 }); return nr; }, wucht: () => {},
    dinge: { alle, lebt: (id) => alle.get(id).leben > 0, _weg: (o) => { o.weg = true; }, treffe: (id) => { const d = alle.get(id); if (!d.weg) { d.weg = true; W.L.ereignis({ typ: 'zerstoert', ding: d }); } } },
  };
  W.kulisse = { riss() {}, leben() {}, kasten: () => ({ x: 0, z: 0, x0: 0, x1: 0, y0: 0, y1: 0, z0: 0, z1: 0 }), hebe() {}, weg() {}, gleise() {}, zugAn: (achse, quer, mitte, richtung) => (W.kulisse.zuege = (W.kulisse.zuege || 0) + 1, W.kulisse.zug = { achse, quer, s: 0, mitte, richtung, wagen: [] }), zugSchritt() { W.kulisse.zug.s += 9; return false; }, zugWeg() { W.kulisse.zug = null; }, brocken() {}, bahnAn(linie, s0, arten) { const b = new Bahn(linie, s0, arten, { add() {}, remove() {} }); (W.zuege ||= []).push(b); return b; }, bahnWeg(b) { W.zuege = b ? W.zuege.filter((q) => q !== b) : []; }, fahre(dt, koerper) { for (const b of W.zuege || []) { b.s += b.v * dt; b.stelle(dt); } W.koerper = koerper; }, bahnPunkt: () => ({ x: 0, y: 11.2, z: 0, w: 0 }), bruecke: (b, s0) => ({ x: 0, y: 12.5, z: 0, w: 0, s: s0 }), beuteWeg() {}, schienenBruch() {}, blende() {}, kippAn() { W.kipp = true; }, umsetzen(b, l, s0) { if (l) b.s = s0; }, kippWeg() { W.kipp = false; }, rissVorn: () => ({}), welt: { stelle(...a) { W.kippe = a; } }, leeren() { W.kulisse.zug = null; W.zuege = []; }, zug: null };
  const rec = (n) => new Proxy({}, { get: (_, f) => (...a) => log.push([n, f, ...a]) });
  const held = { max: 225, leben: 225, mass: 2.25, panzer: 0, panzerMax: 50, heile(n, blut) { if (this.nurBlut && !blut) return; this.leben = Math.max(this.leben, Math.min(this.max * (this.heilBis || 1), this.leben + n * this.mass)); } };
  W.L = new InfinityLauf({
    gefecht, anzeige: rec('anzeige'), klang: rec('klang'), menue: rec('menue'), held, spieler: { k: { x: 30, y: 0, z: 40 } }, mitte: [0, 0], handy: false, blaster: { takt: 0.1, magazin: 20, groesse: 36, rest: 0 },
    merk: { hol: (k) => speicher[k], setz: (k, v) => { speicher[k] = v; } }, haltMit: (s) => { W.halt = s; }, vollesMagazin: () => {}, platzAn: () => {}, zeitlupe: () => {},
    marke: () => {}, gerettet: () => 0, zeit: (z) => { W.zeit = z; },
    wahlMenue: (t, x, l) => { W.liste = l; }, seed: () => seed, zone: () => {}, kulisse: W.kulisse, raum: { bewege() {} }, versetze: (x, y, z) => { W.L.d.spieler.k.x = x; W.L.d.spieler.k.y = y; W.L.d.spieler.k.z = z; }, hand: () => {}, gewehrSchaden: () => 14, sag: () => {}, bau: () => {}, grund: () => GRUND, bossMusik: () => {}, figur: () => null,
    schade: (w) => { W.wund += w; }, knallBild: () => {}, bild: new Proxy({}, { get: (o, f) => o[f] || (() => {}) }),
  });
  W.held = held; W.gefecht = gefecht;
  const k = W.L.d.spieler.k, geh = (p) => { k.x = p.x; k.z = p.z; };
  // one step of a simple player: leaves or goes deeper, walks to whatever the level wants, kills everything
  W.zug = (i, raus = false) => {
    const P = W.L.P, M = P.raum;
    if (W.halt === 'ende') return false;
    if (W.halt) { if (W.halt !== 'gabe') return false; const a = W.liste.find((x) => x.w.endsWith(raus ? ':raus' : ':weiter')); W.halt = null; W.L.antwort(a.w); return true; }
    if (M && M.tor) geh(M.tor); else if (M && M.x !== undefined) geh(M); else if (M && M.stuecke) { const q = M.stuecke.find((x) => !x.weg); if (q) { geh(q); W.L.ereignis({ typ: 'gesammelt', ding: { id: q.id, art: 'aether' } }); } }
    W.L.schritt(0.1);
    if (i % 5 === 0) for (const g of gegner.splice(0)) (g.leben = 0, W.L.ereignis({ typ: 'tot', g, kopf: false }));
    if (P.bake) alle.get(P.bake).leben = 0;
    return true;
  };
  W.weiter = (bis, raus = false) => { for (let i = 0; i < 400000 && !(W.L.P.welle >= bis && !W.L.P.laeuft && W.L.P.welle && W.halt); i++) if (!W.zug(i, raus)) return; };
  return W;
}

test('Infinity run: 30 levels go through with every task without getting stuck', () => {
  const da = new Set();
  for (const seed of [1, 2, 3, 4, 5, 6, 77, 999]) {
    const W = welt(seed); W.L.beginne(0); const R = W.L.P.regeln, n0 = R.naechste.bind(R); R.naechste = () => { const p = n0(); if (p) da.add(p.aufgabe); return p; };
    W.weiter(30);
    assert.equal(W.L.P.welle, 30, `seed ${seed}`); assert.equal(R.bosse, 5);
    W.L.weg(); assert.equal(W.gefecht.schlacht.wandle, null); assert.deepEqual(W.gefecht.schlacht.schuetzlinge, []);
  }
  for (const a of Object.keys(AUFGABEN)) assert.ok(da.has(a), a);
});

test('Infinity run: extraction pays once, saves the record and ends the run; a fall uses the spare life first', () => {
  const W = welt(3); W.L.beginne(0); W.weiter(99, true);
  assert.equal(W.halt, 'ende'); const P = W.L.P, p = P.s.punkte, r = liesRekord(W.speicher[SPEICHER]);
  assert.ok(P.bonus > 0); assert.deepEqual([r.ebene, r.punkte, r.bosse, r.laeufe, r.ausstiege], [10, p, 2, 1, 1]);
  assert.equal(W.L.antwort('10:raus'), true); assert.equal(P.s.punkte, p); assert.equal(liesRekord(W.speicher[SPEICHER]).laeufe, 1);
  assert.equal(W.log.filter((x) => x[1] === 'ende').length, 1); assert.equal(W.log.find((x) => x[1] === 'ende')[2].titel, 'Extracted');
  const V = welt(8); V.L.beginne(0); V.weiter(4); const Q = V.L.P; Q.s.extra = 1;
  assert.equal(V.L.ende(), false); assert.equal(V.L.ende(), true); assert.equal(Q.regeln.phase, 'ende'); assert.equal(Q.bonus, undefined); assert.equal(V.log.find((x) => x[1] === 'ende')[2].titel, 'Fallen');
});

// a run that stands in one certain task
const imRaum = (seed, n, art) => { const W = welt(seed); W.L.beginne(n); const R = W.L.P.regeln; R.naechste = function () { this.phase = 'aufgabe'; this.ebene++; return (this.plan = ebene(seed, this.ebene, art)); }; W.lauf = (s, tu) => { for (let t = 0; t < s; t += 0.1) { if (tu) tu(); W.L.schritt(0.1); } }; W.lauf(5.2); assert.ok(W.L.P.laeuft); return W; };
test('Infinity tasks: the hill counts only inside and moves twice; survival ends by the clock; robots keep coming', () => {
  const W = imRaum(1, 3, 'halten'), M = W.L.P.raum, k = W.L.d.spieler.k; let kam = 0; const orte = new Set();
  k.x = 90; W.lauf(15, () => { kam += W.gegner.length; W.gegner.length = 0; }); assert.equal(M.t, 0); assert.ok(kam > 8);
  W.lauf(W.L.P.plan.halten + 8, () => { W.gegner.length = 0; k.x = M.x; k.z = M.z; orte.add(`${M.teil}`); }); assert.equal(M.offen, false); assert.equal(orte.size, 3); assert.ok(W.L.P.raum !== M, 'the level is over');
  const U = imRaum(1, 3, 'ueberleben'); U.lauf(U.L.P.plan.dauer - 2); assert.ok(U.L.P.laeuft && U.gegner.length); U.lauf(3); assert.ok(U.gegner.every((g) => g.stumm && g.leben === 0));
  const p = U.L.P.s.punkte; for (const g of U.gegner.splice(0)) U.L.ereignis({ typ: 'tot', g }); assert.equal(U.L.P.s.punkte, p, 'shut down robots give no points'); U.lauf(1); assert.ok(!U.L.P.laeuft);
});

test('Infinity defense: a lost core does not end the run', () => {
  const W = imRaum(1, 6, 'verteidigen'), M = W.L.P.raum; assert.equal(W.gefecht.schlacht.schuetzlinge.length, 1); assert.equal(W.gefecht.dinge.alle.get(M.id).eigen, true);
  W.lauf(30, () => { for (const g of W.gegner) { g.k.x = M.x; g.k.z = M.z; } }); assert.equal(M.offen, false); assert.ok(W.L.P.laeuft);
  W.lauf(40, () => { W.gegner.length = 0; }); assert.ok(W.L.P.welle > 6, 'the next level comes by itself');
});

test('Infinity: the last robot does not have to be searched for', () => {
  const W = imRaum(1, 3, 'sturm'); W.lauf(60, () => { if (W.L.P.drops.length) W.gegner.length = 0; }); W.gegner.length = 0;
  W.L.P.bake = null; const g = W.gefecht.setze('laeufer', 300, 300); W.L.P.laeuft = true; W.L.P.wahl = 0; W.lauf(25); assert.ok(Math.hypot(g.k.x - 30, g.k.z - 40) < 20);
});

test('Infinity bosses: each one comes with his name, attacks or sends his train, and falls', () => {
  for (const n of [5, 10, 20, 30]) {
    const W = welt(2); W.L.beginne(n); for (let t = 0; t < 70; t += 0.1) W.L.schritt(0.1);
    const K = W.L.P.raum.kampf; assert.equal(K.wer, bossName(n)); assert.ok(W.wund > 0 || W.kulisse.zuege, `${K.wer} hurts`);
    K.g.leben = 0; W.gegner.length = 0; for (let t = 0; t < 2; t += 0.1) W.L.schritt(0.1); assert.ok(!W.L.P.laeuft, `${K.wer} falls`);
  }
});

test('Infinity scenery: a box can be put into the world and taken out again', () => {
  const R = new Raum([]), b = { x0: -1, x1: 1, y0: 0, y1: 2, z0: -1, z1: 1 }; R.dazu(b); assert.equal(R.sicht(-5, 1, 0, 5, 1, 0), false); R.raus(b); assert.equal(R.sicht(-5, 1, 0, 5, 1, 0), true);
});

// marks with the real battle rules
function kampf() {
  const S = new Schlacht({ sicht: () => true, strahl: () => null, bewege() {} }, zufall(1)), k = { x: 0, y: 0, z: 0, vy: 0, boden: true }, W = { S, k, wund: 0 }; S.e = [];
  const G = { schlacht: S, setze: (a, x, z) => S.setze(a, x, z), schwarmLebend: () => S.gegner.filter((g) => g.a.schwarm).length, wucht: (x, y, z, r, w) => { for (const g of S.gegner) if (Math.hypot(g.k.x - x, g.k.z - z) < r) S.treffe(g, w); } };
  W.w = new Wunder({ gefecht: G, spieler: { k, vx: 0, vz: 0 }, schade: (w) => { W.wund += w; }, zone() {}, hinweis() {}, knallBild() {} }, zufall(2));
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
test('nur neue Gegner: auf keiner Ebene kommen Läufer, Späher, Brecher, Krabbler oder Kolosse', () => {
  const alt = ['laeufer', 'spaeher', 'brecher', 'krabbler', 'koloss'], da = new Set();
  for (let s = 1; s < 25; s++) for (let n = 1; n <= 40; n++) for (const art of [undefined, 'sturm', 'ueberleben', 'bergung']) { const e = ebene(s, n, art); for (const a of e.drops.flat()) { da.add(a); assert.ok(!alt.includes(a), `${a} ${n}`); } assert.deepEqual(e.je, {}); }
  for (const a of ['trooper', 'hound', 'drifter', 'crawler', 'splitter', 'bulwark', 'breacher']) assert.ok(da.has(a), a);
});
