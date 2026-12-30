import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zufall } from '../quelle/zufall.js';
import { Raum } from '../quelle/kollision.js';
import { Schlacht } from '../quelle/gegner.js';
import { Goliath } from '../quelle/goliath.js';
import { Held } from '../quelle/held.js';
import { STUFEN, REIHE, STANDARD, TEXTE, REGLER, EIGEN, bestimme, liesEigen, ausEigen, mische, mehr, gueltig, Schwierigkeitsdirektor, belohne, liesLohn, ELITEN } from '../quelle/schwierigkeit.js';

const held = (x = 0, z = 0) => ({ x, y: 0, z, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true, dx: 0, dz: -1 });
const neu = (stufe, saat = 3, waende = []) => { const s = new Schlacht(new Raum(waende), zufall(saat)); s.schwer = STUFEN[stufe]; return s; };
const da = (s, art, x, z) => { const g = s.setze(art, x, z); g.zustand = 'jagt'; g.k.y = 0; g.gier = Math.atan2(x, z); return g; };
const lauf = (s, sp, sek, je) => { const alle = []; for (let t = 0; t < sek; t += 1 / 30) { const e = s.schritt(1 / 30, sp, null); for (const x of e) { x.t = t; alle.push(x); } if (je && je(t, e) === false) break; } return alle; };
const summe = (e) => e.filter((x) => x.typ === 'spielerTreffer').reduce((a, x) => a + x.schaden, 0);

test('three levels in order (Justin, 20:04), HERO is the standard, incoming damage as ordered', () => {
  assert.deepEqual(REIHE.map((r) => STUFEN[r].schaden), [0.5, 1, 1.5]);
  assert.deepEqual(REIHE.map((r) => STUFEN[r].geist), [0, 3, 4]); assert.equal(STANDARD, 'hero');
  for (const r of REIHE) assert.equal(TEXTE[r].punkte.length, 3);
  assert.equal(gueltig('schwer'), 'hero'); assert.equal(gueltig('legend'), 'hero'); assert.equal(gueltig('recruit'), 'story'); assert.equal(gueltig('godslayer'), 'godslayer'); assert.equal(gueltig('normal'), 'hero'); assert.equal(gueltig(null), 'hero');
});
test('the hero takes the damage of the level, recovers faster below and slower above', () => {
  const nach = {}, zeit = {};
  for (const r of REIHE) { const h = new Held(); h.schwer = STUFEN[r]; h.schaden(20); nach[r] = 100 - h.leben; let t = 0; while (h.leben < 100 && t < 60) { h.schritt(0.1); t += 0.1; } zeit[r] = t; }
  assert.deepEqual(REIHE.map((r) => Math.round(nach[r])), [10, 20, 30]);
  for (let i = 1; i < REIHE.length; i++) assert.ok(zeit[REIHE[i]] > zeit[REIHE[i - 1]], REIHE[i]);
});
test('no level gives any enemy more life', () => {
  for (const art of ['trooper', 'bulwark', 'hound', 'engineer', 'marksman', 'breacher', 'commander', 'warden', 'goliath']) {
    const L = REIHE.map((r) => { const g = neu(r).setze(art, 0, -9); return g.max + g.ruestung + g.schild; }); assert.ok(L.every((x) => x === L[0]), art);
  }
});
test('announcements stay fair everywhere and are longer for beginners', () => {
  const D = {};
  for (const r of REIHE) { const s = neu(r, 5), g = da(s, 'hound', 0, -9); lauf(s, held(), 20, () => { if (g.az === 'ducken') { D[r] = g.atVoll; return false; } }); }
  assert.ok(D.story > D.hero, JSON.stringify(D)); assert.equal(D.hero, D.godslayer); assert.ok(D.godslayer >= 0.5);
});
test('fewer aim at once below HERO, one more on GODSLAYER', () => {
  const max = (r) => { const s = neu(r, 4); for (let i = 0; i < 8; i++) da(s, 'trooper', (i - 4) * 3, -18); let m = 0; lauf(s, held(), 30, () => { m = Math.max(m, s.gegner.filter((g) => g.az === 'zielen' || g.az === 'salve').length); }); return m; };
  assert.equal(max('story'), 2); assert.equal(max('hero'), 3); assert.equal(max('godslayer'), 4);
});
test('a standing player is hurt less on STORY and more on GODSLAYER, before the damage factor counts', () => {
  const w = (r) => { let n = 0; for (const saat of [1, 2, 3]) { const s = neu(r, saat); for (let i = 0; i < 4; i++) da(s, 'trooper', (i - 2) * 4, -16); da(s, 'hound', 6, -14); n += summe(lauf(s, held(), 30)); } return n; };
  const a = w('story'), b = w('hero'), c = w('godslayer'); assert.ok(a < b * 0.75, `${a} ${b}`); assert.ok(c > b * 1.25, `${b} ${c}`);
});
const winkel = (s, art) => { const L = s.gegner.filter((g) => g.art === art).map((g) => Math.atan2(g.k.x, g.k.z)).sort((a, b) => a - b); let l = 0; for (let i = 0; i < L.length; i++) { const d = i ? L[i] - L[i - 1] : L[0] + 2 * Math.PI - L[L.length - 1]; l = Math.max(l, d); } return 2 * Math.PI - l; };   // the arc they cover
test('Trooper: from the front on STORY, more to the sides on HERO, around you on GODSLAYER', () => {
  const bogen = (r) => { let m = 0; for (const saat of [1, 2, 3, 4]) { const s = neu(r, saat); for (let i = 0; i < 4; i++) da(s, 'trooper', (i - 1.5) * 3, -18); let q = 0; lauf(s, held(), 30, () => { q = Math.max(q, winkel(s, 'trooper')); }); m += q / 4; } return m; };
  const a = bogen('story'), b = bogen('hero'), c = bogen('godslayer'); assert.ok(b > a && c > a * 1.4, `${a} ${b} ${c}`);
});
test('Hound: a pack comes from different directions on GODSLAYER', () => {
  const bogen = (r) => { let m = 0; for (const saat of [1, 2, 3, 4]) { const s = neu(r, saat); s.schwer = { ...s.schwer, pause: 1 }; for (let i = 0; i < 3; i++) da(s, 'hound', (i - 1) * 2, -20); let q = 0, n = 0; lauf(s, held(), 25, (t) => { if (t > 4) { q += winkel(s, 'hound'); n++; } }); m += q / n / 4; } return m; };
  const a = bogen('hero'), b = bogen('godslayer'); assert.ok(b > a * 1.2, `${a} ${b}`);
});
test('Bulwark: for itself on STORY, in front of the squad on HERO, of the Engineer on GODSLAYER', () => {
  const deckt = (r) => { const s = neu(r, 2), b = da(s, 'bulwark', 6, -14), e = da(s, 'engineer', -4, -20); da(s, 'marksman', -6, -20); lauf(s, held(), 6); return b.deckt; };
  assert.equal(deckt('story'), 0); assert.equal(deckt('hero'), 1); assert.equal(deckt('godslayer'), 2);
});
test('Engineer: the most damaged on STORY, the wounded elite first from HERO', () => {
  const wen = (r) => { const s = neu(r, 2), e = da(s, 'engineer', 0, -24), t = da(s, 'trooper', 3, -24), b = da(s, 'breacher', -3, -24); t.leben = 10; t.ruestung = 0; t.wankte = b.wankte = true; b.leben *= 0.6; let z = null; lauf(s, held(), 5, () => { if (e.heilZiel) { z = e.heilZiel.art; return false; } }); return z; };
  assert.equal(wen('story'), 'trooper'); assert.equal(wen('hero'), 'breacher');
});
test('Marksman: moves after every shot from HERO', () => {
  const D = [{ x0: -12, x1: -6, z0: -30, z1: -24, y0: 0, y1: 5 }, { x0: 6, x1: 12, z0: -30, z1: -24, y0: 0, y1: 5 }];
  const orte = (r) => { const s = neu(r, 5, D), g = da(s, 'marksman', 0, -34), L = []; lauf(s, held(), 40, () => { if (g.oben && g.k.y > 4.5) L.push(Math.sign(g.oben.x)); }); return new Set(L).size; };
  assert.equal(orte('hero'), 2); assert.equal(orte('godslayer'), 2);
});
test('Commander: orders a joint attack on GODSLAYER only', () => {
  const ruft = (r) => { const s = neu(r, 3); da(s, 'commander', 0, -24); for (let i = 0; i < 4; i++) da(s, i % 2 ? 'hound' : 'trooper', (i - 2) * 4, -20); return lauf(s, held(), 40, () => { s.lager = 0; }).some((e) => e.befehl === 'angriff'); };
  assert.equal(ruft('hero'), false); assert.equal(ruft('godslayer'), true);
});
test('GODSLAYER elites carry a trait, nobody else does', () => {
  for (const r of REIHE) for (const art of ['trooper', 'bulwark', 'commander']) assert.equal(!!neu(r).setze(art, 0, -9).merkmal, r === 'godslayer' && ELITEN.has(art), r + art);
});
test('every kind lives 25 seconds on every level with sane numbers', () => {
  for (const r of REIHE) { const s = neu(r, 7, [{ x0: 6, x1: 14, z0: -12, z1: -6, y0: 0, y1: 5 }]); for (const [i, art] of ['trooper', 'trooper', 'bulwark', 'hound', 'hound', 'engineer', 'marksman', 'breacher', 'commander', 'warden', 'crawler', 'screamer', 'laeufer'].entries()) s.setze(art, (i - 6) * 3, -22);
    lauf(s, held(), 25, () => { for (const g of s.gegner) assert.ok(Number.isFinite(g.k.x + g.k.y + g.k.z + g.gier + g.leben), g.art); }); }
});
const goliath = (r, saat = 2) => { const s = neu(r, saat), g = s.setze('goliath', 0, -12); g.k.y = 0; g.gier = Math.PI; const b = new Goliath(g, s, { r: zufall(saat) }); b.zustand = 'kampf'; b.naechster = 0; return { s, g, b }; };
test('Goliath: single attacks on HERO, chained ones on GODSLAYER, always with an announcement and a break after the chain', () => {
  const ketten = (r) => { const { b } = goliath(r), sp = held(); let max = 0, n = 0, pausen = 0, ring = false, alt = null; for (let t = 0; t < 40; t += 1 / 30) { b.schritt(1 / 30, sp); const a = b.angriff; if (a && a !== alt && a.schritt === 'warn') { n++; max = Math.max(max, n); if (a.art === 'nachbeben') ring = true; else assert.ok(a.voll >= 0.9); } if (a && a.schritt === 'erholung' && a !== alt) { n = 0; pausen++; } alt = a; } return { max, pausen, ring }; };
  const h = ketten('hero'), g = ketten('godslayer'); assert.equal(h.max, 1); assert.equal(h.ring, false); assert.ok(g.max >= 2 && g.pausen > 2, JSON.stringify(g));
});
test('Goliath: the rolling ring misses whoever jumps', () => {
  const trifft = (luft) => { const { b, s } = goliath('godslayer'), sp = held(0, -2); b.sp = sp; b.angreife('nachbeben'); let w = 0; for (let t = 0; t < 1; t += 1 / 60) { if (luft) { sp.boden = false; sp.y = 1; } w += summe(b.schritt(1 / 60, sp)); } return w; };
  assert.ok(trifft(false) > 0); assert.equal(trifft(true), 0);
});

test('CUSTOM: every slider is read safely and lands in the fight', () => {
  assert.deepEqual(liesEigen('{kaputt'), EIGEN); assert.deepEqual(liesEigen(null), EIGEN);
  const e = liesEigen(JSON.stringify({ schaden: 99, klug: -3, abkling: 0.26, permadeath: true, munition: 'ja' }));
  assert.equal(e.schaden, 2); assert.equal(e.klug, 0); assert.equal(e.abkling, 0.25); assert.equal(e.permadeath, true); assert.equal(e.munition, false);
  assert.equal(REGLER.length, 12); for (const R of REGLER) assert.ok(R.id in EIGEN);
  for (const [alt, jetzt] of [[0, 0], [1, 0], [2, 1], [3, 1], [4, 2]]) assert.equal(liesEigen(`{"geist":${alt}}`).klug, jetzt, 'saved with five levels');
  const s = ausEigen(e); assert.equal(s.leben, 0); assert.equal(s.schaden, 2); assert.equal(bestimme('custom', EIGEN).schaden, 1); assert.equal(ausEigen({ ...EIGEN, bosstempo: 1.5 }).boss < 1, true);
  for (const k of Object.keys(STUFEN.hero)) assert.equal(ausEigen(EIGEN)[k], STUFEN.hero[k], k);
});
test('DIRECTOR: changes only between encounters, easier after a fall, harder after an easy fight', () => {
  const D = new Schwierigkeitsdirektor(), t0 = D.t; let mitten = false;
  for (let t = 0; t < 40; t += 0.1) if (D.schritt(0.1, { leben: 1, feinde: 3, tot: false })) mitten = true;
  assert.equal(mitten, false); let nach = null; for (let t = 0; t < 4; t += 0.1) nach = D.schritt(0.1, { leben: 1, feinde: 0, tot: false }) || nach;
  assert.ok(nach && D.t > t0); const t1 = D.t;
  for (let t = 0; t < 8; t += 0.1) D.schritt(0.1, { leben: 0.5, feinde: 3, tot: t > 7 }); for (let t = 0; t < 4; t += 0.1) D.schritt(0.1, { leben: 1, feinde: 0, tot: false });
  assert.ok(D.t < t1); for (let i = 0; i <= 40; i++) assert.ok(Object.values(mische(i / 10)).every((x) => typeof x !== 'number' || x === Infinity || Number.isFinite(x)));
  assert.equal(new Schwierigkeitsdirektor(NaN).t, 2);
});
test('enemy count and rewards', () => {
  assert.equal(mehr(0, 0.5), 0); assert.equal(mehr(1, 0.5), 1); assert.equal(mehr(6, 0.85), 5); assert.equal(mehr(5, 1), 5);
  let r = belohne(liesLohn('nope'), 'godslayer', 'm1'); assert.deepEqual(r.neu, ['story', 'recruit', 'hero', 'legend', 'godslayer']); r = belohne(r.stand, 'godslayer', 'm1'); assert.deepEqual(r.neu, []);
  assert.deepEqual(belohne({}, 'custom', 'm1').neu, ['story']); assert.deepEqual(belohne({}, 'fracture10', 'lauf').neu, ['fracture10']);
});

test('rewards: covers show the hardest level finished, looks need their reward', async () => {
  const { SchwierigSpiel } = await import('../quelle/schwierigspiel.js'); const P = SchwierigSpiel.prototype, speicher = { look: 'gold' };
  const S = Object.create(P, { }); Object.assign(S, { lohn: belohne(belohne({}, 'hero', 'mission01').stand, 'story', 'lockdown').stand, d: { merk: { hol: (k) => speicher[k], setz: (k, v) => { speicher[k] = v; } } } });
  assert.deepEqual(S.covers(), [{ was: 'mission01', stufe: 'hero' }, { was: 'lockdown', stufe: 'story' }]);
  assert.equal(S.look, null); assert.equal(S.setzeLook('lack'), 'lack'); assert.equal(S.setzeLook('lack'), null);
});
