import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARAKTERE, steckbrief, zug, taetigkeit, merke, meinung, erzaehlt, MERKT, WIEDER } from '../quelle/volk_alltag.js';
import { Leben, FEST } from '../quelle/volk.js';

const lauf = (L, sek, held = null) => { for (let t = 0; t < sek; t += 1 / 20) L.schritt(1 / 20, held); };
const tat = (type, x = 0, z = 0) => ({ type, position: { x, z }, actorId: 'player', heroId: 'funke' });

test('alle acht Charaktere kommen vor, Arbeit zieht am Tag, abends der Park', () => {
  const L = Array.from({ length: 52 }, (_, i) => steckbrief(i));
  assert.equal(new Set(L.map((p) => p.art)).size, Object.keys(CHARAKTERE).length);
  const p = L[0]; assert.ok(zug(p, 'tag', { ort: p.arbeit }) > 1); assert.equal(zug(p, 'abend', { ort: 'ufer' }), 2); assert.ok(zug(p, 'nacht', { ort: p.heim, offen: true }) > zug(p, 'nacht', { ort: p.arbeit }));
  assert.ok(['sitzen', 'zeitung', 'tippen', 'essen'].includes(taetigkeit(p, 'sitzen', Math.random))); assert.equal(taetigkeit(p, 'fuettern', Math.random), 'fuettern');
});

test('Erinnerung: begrenzt, dieselbe Tat zählt nicht sofort wieder, AEGIS-Freunde sehen es anders', () => {
  const p = { ...steckbrief(0), aegis: false, erinnert: [] };
  merke(p, tat('CIVILIAN_INJURED'), 0); merke(p, tat('CIVILIAN_INJURED'), 1); assert.equal(meinung(p), -3); assert.match(erzaehlt(p), /hurt/);
  for (let i = 1; i <= 8; i++) merke(p, tat('CIVILIAN_RESCUED'), i * WIEDER); assert.ok(p.erinnert.length <= MERKT);
  const f = { ...p, aegis: true, erinnert: [] }; merke(f, tat('AEGIS_DESTROYED'), 0); assert.ok(meinung(f) < 0);
  assert.equal(merke(p, tat('ITEM_PURCHASED'), 0), false);
});

test('wer es sieht, ist Zeuge, spricht davon und weicht dem Täter aus', () => {
  const L = new Leben(FEST.hoch), v = L.v[0];
  const ids = L.erinnere(tat('CIVILIAN_INJURED', v.x + 2, v.z)); assert.ok(ids.includes(v.p.id));
  assert.equal(L.erinnere({ ...tat('CIVILIAN_INJURED', v.x, v.z), actorId: 'aegis' }).length, 0);
  assert.match(L.sprich(v, { x: v.x + 1, z: v.z })[1], /hurt/);
  lauf(L, 0.5, { x: v.x + 2, z: v.z }); assert.equal(v.az, 'flieht');
});

test('ein Hilfsbereiter kniet sich zu dem, der liegt, und hilft ihm auf', () => {
  const L = new Leben(2), [a, b] = L.v;
  Object.assign(a, { x: 0, z: 0, unterwegs: true, route: [] }); Object.assign(b, { x: 3, z: 0, unterwegs: true, route: [], p: { ...b.p, hilft: true } });
  L.verletze(a, { x: -5, z: 0 }, true); assert.equal(b.hilfe, a);
  let kniet = false; for (let t = 0; t < 8 && a.sturz > 0; t += 1 / 20) { L._hilf(b, 1 / 20); L.flucht(a, 1 / 20); kniet ||= b.az === 'hilft'; }
  assert.ok(kniet); assert.ok(a.sturz <= 0); L._hilf(b, 1 / 20); assert.equal(b.hilfe, null);
});
