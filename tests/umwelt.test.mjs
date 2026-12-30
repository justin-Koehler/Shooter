import test from 'node:test';
import assert from 'node:assert/strict';
import { Umwelt, TATEN, VON_SELBST, EIGEN, EIGENSCHAFTEN, UMWELT, hat, zickzack, amAuto } from '../quelle/umwelt.js';
import { umweltPlan, GRAFFITI } from '../quelle/umweltplan.js';
import { Bruch, ARTEN } from '../quelle/bruch.js';
import { bruchPlan } from '../quelle/bruchplan.js';

const neu = () => new Umwelt(umweltPlan(), new Bruch(bruchPlan()));
const an = (U, art) => U.liste.find((o) => o.art === art);

test('Justins Regel: jeder Held mindestens fünf Taten, und jede passt zu den Eigenschaften der Dinge', () => {
  for (const [h, T] of Object.entries(TATEN)) {
    assert.ok(T.length + VON_SELBST[h].length >= 5, h);
    for (const t of T) { assert.ok(EIGENSCHAFTEN.includes(t.braucht), t.id); for (const a of t.arten) assert.ok(hat(a, t.braucht), `${t.id}: ${a}`); }
  }
  for (const E of Object.values(EIGEN)) for (const e of E) assert.ok(EIGENSCHAFTEN.includes(e), e);
});
test('Zerbrechliches brennt genau dann, wenn die Tabelle es sagt', () => { for (const a in ARTEN) if (EIGEN[a]) assert.equal(!!ARTEN[a].brennbar, hat(a, 'brennbar'), a); });
test('Aufstellung: alle Arten da, Türen paarweise, sechs Zeichnungen, nichts doppelt', () => {
  const L = umweltPlan(); for (const T of Object.values(TATEN)) for (const t of T) if (!t.kaputt) for (const a of t.arten) assert.ok(L.some((o) => o.art === a), a);
  for (const w of L.filter((o) => o.art === 'wand')) assert.equal(L.filter((o) => o.art === 'wand' && o.paar === w.paar).length, 2);
  assert.equal(L.filter((o) => o.art === 'graffito').length, GRAFFITI.length); for (const o of L) assert.ok([o.x, o.y, o.z, o.a].every(Number.isFinite), o.art);
});
test('das Ding im Blick wird gewählt, hinter dem Rücken und zu weit weg nicht', () => {
  const U = neu(), o = an(U, 'auto'), auge = { x: o.x - 4, y: 1.6, z: o.z }, hinschauen = { x: 0.97, y: -0.2, z: 0 };
  assert.equal(U.naechstes('ori', auge, hinschauen).o, o); assert.equal(U.naechstes('chalk', auge, hinschauen).t.id, 'gesicht');
  assert.notEqual(U.naechstes('ori', auge, { x: -1, y: 0, z: 0 })?.o, o); assert.notEqual(U.naechstes('ori', { ...auge, x: o.x - 9 }, { x: 1, y: 0, z: 0 })?.o, o); assert.equal(U.naechstes('funke', auge, hinschauen), null);
  o.weg = true; assert.notEqual(U.naechstes('ori', auge, hinschauen)?.o, o);
});
test('Papier brennt ab, wird Asche und kommt wieder; Metall brennt nie', () => {
  const U = neu(), p = an(U, 'plakat'); assert.ok(U.zuende(p)); assert.ok(!U.zuende(an(U, 'auto'))); const e = [];
  for (let t = 0; t < UMWELT.papierbrand.dauer + UMWELT.papierbrand.asche + 1; t += 0.1) { for (const x of U.schritt(0.1)) if (x.o === p) e.push(x.typ); if (e.at(-1) === 'asche') assert.ok(p.weg); }
  assert.deepEqual(e, ['brennt', 'asche', 'wieder']); assert.ok(!p.weg);
});
test('Zurückgefaltetes hält zwölf Sekunden und zerfällt dann wieder', () => {
  const U = neu(), B = U.bruch, o = B.liste.find((q) => q.art === 'marktstand'); B.treffe(o.id, 9999); assert.equal(o.stufe, 2);
  assert.ok(B.flicke(o.id)); assert.ok(o.stufe < 2); o.geflickt = UMWELT.flicken.dauer; const e = []; for (let t = 0; t < UMWELT.flicken.dauer + 0.5; t += 0.1) e.push(...U.schritt(0.1).map((x) => x.typ)); assert.ok(e.includes('zerfaellt')); assert.equal(o.stufe, 2);
});
test('ein neuer Lauf stellt alles zurück', () => { const U = neu(), o = an(U, 'auto'), x = o.x; o.x += 20; o.weg = true; U.zuende(an(U, 'zeitung')); U.neu(); assert.equal(o.x, x); assert.ok(U.liste.every((q) => !q.weg && !q.brand)); });
test('Falten: flach bleibt die Länge, gefaltet passt der Wagen in die Hand', () => {
  const L = 5.2, breite = (f) => { let a = 1e9, b = -1e9; for (let s = -L / 2; s <= L / 2; s += 0.05) { const [u] = zickzack(s, L, 6, f); a = Math.min(a, u); b = Math.max(b, u); } return b - a; };
  assert.ok(Math.abs(breite(0) - L) < 0.1); assert.ok(breite(1) < 0.6);
});
test('Umriss des Autos dreht sich mit', () => { const o = { x: 0, z: 0, a: Math.PI / 2 }; assert.ok(amAuto(o, 0, 2.4)); assert.ok(!amAuto(o, 2.4, 0)); });
