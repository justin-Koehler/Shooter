import test from 'node:test';
import assert from 'node:assert/strict';
import { PlatzSpiel, multi, GABEN, FENSTER } from '../quelle/platzspiel.js';
import { PlatzLauf, PlatzGast } from '../quelle/platzlauf.js';
import { zufall } from '../quelle/zufall.js';

test('Plaza run: combo multiplier grows with quick kills and drops when the window closes', () => {
  const s = new PlatzSpiel();
  assert.equal(multi(0), 1); assert.equal(multi(3), 1.5); assert.equal(multi(6), 2); assert.equal(multi(99), 4);
  const p1 = s.abschuss('laeufer', 1, false);
  for (let k = 0; k < 9; k++) s.abschuss('laeufer', 1, false);
  assert.equal(s.combo, 10); assert.equal(s.mult, 2.5);
  assert.ok(s.abschuss('laeufer', 1, false) > p1 * 2, 'multiplied points');
  s.schritt(FENSTER + 0.1);
  assert.equal(s.combo, 0); assert.equal(s.besteCombo, 11); assert.equal(s.roboter, 11);
});

test('Plaza run: wave bonus is bigger without a hit; upgrades stack up to their max', () => {
  const s = new PlatzSpiel();
  const a = s.geschafft(4); s.getroffen(); const b = s.geschafft(4);
  assert.ok(a.unberuehrt && !b.unberuehrt && a.bonus > b.bonus);
  for (let k = 0; k < 5; k++) s.nimm('wut');
  assert.equal(s.hat('wut'), 3); assert.ok(Math.abs(s.schaden - 1.6) < 1e-9);
  s.kraftUhr = 5; assert.ok(Math.abs(s.schaden - 3.2) < 1e-9, 'Overdrive doubles');
  s.nimm('panzer'); assert.ok(s.schutz < 1);
  const r = zufall(3);
  for (let k = 0; k < 20; k++) { const o = s.angebot(r); assert.equal(new Set(o.map((g) => g.id)).size, o.length); assert.ok(o.every((g) => s.hat(g.id) < g.max)); }
  assert.ok(!s.angebot(r).some((g) => g.id === 'wut'), 'maxed upgrade is not offered');
  assert.equal(s.aufstehen(), false); s.nimm('leben'); assert.equal(s.aufstehen(), true); assert.equal(s.extra, 0);
  assert.ok(GABEN.every((g) => g.name && g.text && g.max > 0));
});

// a fake fight for the wiring: no picture, no physics
function welt() {
  const log = [], dinge = new Map(); let nr = 0;
  const gegner = [];
  const gefecht = {
    schlacht: { gegner, mehr: 1 }, lebend: () => gegner.length, schwarmLebend: () => 0,
    plaetze: (n, um) => [{ x: um[0] + 10, z: um[1] }], landen: (x, z, f) => { for (const art of f) gegner.push({ art, leben: 100, max: 100, ruestung: 0, k: { x, z } }); },
    setze: (art, x, z) => gegner.push({ art, leben: 100, max: 100, k: { x, z } }),
    objekt: (art, x, z, leben) => { dinge.set(++nr, { id: nr, art, x, z, leben, weg: false }); return nr; },
    sammler: (art) => log.push(['sammler', art]),
    dinge: { alle: dinge, lebt: (id) => !!dinge.get(id) && dinge.get(id).leben > 0 && !dinge.get(id).weg, treffe: (id, s) => { const d = dinge.get(id); if (d) d.leben -= s; }, _weg: (d) => { d.weg = true; } },
    bild: { entferne: () => {} },
  };
  const rec = (n) => new Proxy({}, { get: (_, f) => (...a) => log.push([n, f, ...a]) });
  const speicher = {};
  return { log, gefecht, d: {
    gefecht, anzeige: rec('anzeige'), klang: rec('klang'), held: { max: 100, leben: 100, heile(n) { this.leben = Math.min(this.max, this.leben + n); } }, spieler: { k: { x: 0, y: 0, z: 0 } },
    merk: { hol: (k) => speicher[k], setz: (k, v) => { speicher[k] = v; } }, menue: rec('menue'), mitte: [0, 0], handy: false,
    haltMit: (s) => log.push(['halt', s]), vollesMagazin: () => {}, platzAn: () => {}, zeitlupe: () => {}, skillPunkt: () => {}, marke: () => {}, gerettet: () => 0,
  }, speicher };
}

test('Plaza run wiring: a wave starts, is cleared, offers upgrades, the end screen saves the best score', () => {
  const W = welt(), raus = [];
  const L = new PlatzLauf({ ...W.d, fern: (m) => raus.push(m) });
  const P = L.beginne(0);
  for (let t = 0; t < 8 && !P.laeuft; t += 0.1) L.schritt(0.1);
  assert.ok(P.laeuft && P.welle === 1);
  for (let t = 0; t < 30 && P.drops.length; t += 0.1) L.schritt(0.1);
  assert.ok(W.gefecht.schlacht.gegner.length >= 4 && W.gefecht.schlacht.gegner.every((g) => g.welleN === 1));
  for (const g of W.gefecht.schlacht.gegner) L.ereignis({ typ: 'tot', g, kopf: false });
  W.gefecht.schlacht.gegner.length = 0;
  for (let t = 0; t < 5 && !W.log.some((x) => x[0] === 'halt'); t += 0.1) L.schritt(0.1);
  assert.ok(P.s.punkte > 0 && !P.laeuft);
  assert.ok(W.log.some((x) => x[0] === 'menue' && x[1] === 'gaben') && W.log.some((x) => x[0] === 'halt' && x[1] === 'gabe'));
  // co-op: the guest saw the banner, got its own upgrade offer and its pick counts for the team
  assert.ok(raus.some((m) => m.t === 'a' && m.f === 'banner') && raus.some((m) => m.t === 'o' && m.liste.length === 3));
  L.vomGast({ t: 'gabe', id: 'gier' }); L.vomGast({ t: 'gabe', id: 'unsinn' });
  assert.equal(P.s.hat('gier'), 1);
  assert.equal(L.ende(), true);
  assert.equal(W.speicher.platzPunkte, String(P.s.punkte));
  assert.ok(raus.some((m) => m.t === 'e' && m.e.welle === 1));
  L.weg(); assert.equal(W.d.held.max, 100); assert.equal(W.gefecht.schlacht.mehr, 1);
});

test('Plaza run wiring: the beacon wave needs the beacon down; the guest mirrors and shoots it', () => {
  const W = welt(), raus = [];
  const L = new PlatzLauf({ ...W.d, fern: (m) => raus.push(m) });
  const P = L.beginne(4);
  for (let t = 0; t < 8 && !P.laeuft; t += 0.1) L.schritt(0.1);
  assert.equal(P.welle, 4); assert.ok(P.bake);
  W.gefecht.schlacht.gegner.length = 0; P.drops.length = 0;
  L.schritt(1); assert.ok(P.laeuft, 'not cleared while the beacon stands');
  // the guest gets the beacon, shoots it, the host applies the hit
  const G = welt(), zurueck = [];
  const gast = new PlatzGast({ ...G.d, sende: (m) => zurueck.push(m) });
  for (const m of raus) gast.nachricht(m);
  assert.ok(gast.bake && G.gefecht.dinge.lebt(gast.bake));
  G.gefecht.dinge.treffe(gast.bake, 400);
  assert.deepEqual(zurueck, [{ t: 'bt', s: 400 }]);
  for (let k = 0; k < 10; k++) L.vomGast(zurueck[0]);
  L.schritt(0.1); W.gefecht.schlacht.gegner.length = 0; L.schritt(0.1);
  assert.equal(P.bake, null); assert.ok(!P.laeuft, 'wave cleared once the beacon is down');
  gast.nachricht({ t: 'a', f: 'constructor', a: [] }); gast.nachricht({ t: 'k', f: 'alert' });   // unknown calls are ignored
  gast.weg(); assert.equal(gast.bake, null);
});
