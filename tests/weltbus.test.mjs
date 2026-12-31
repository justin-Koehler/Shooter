import test from 'node:test';
import assert from 'node:assert/strict';
import { Weltbus, TIEFE, VERLAUF } from '../quelle/weltbus.js';
import { verbinde, HITZE } from '../quelle/weltfolgen.js';
import { Alarm } from '../quelle/offenwelt.js';

const bus = () => new Weltbus({ viertel: (x) => (x < 0 ? 'heights' : 'station'), held: () => 'chalk' });

test('an event carries its data and arrives at the next step, important first', () => {
  const b = bus(), da = []; b.hoere('*', (e) => da.push(e));
  b.sende('ITEM_PURCHASED', { daten: { ware: 'kaffee' } });
  const e = b.sende('AEGIS_DESTROYED', { ziel: 'aegis_1', ort: { x: -3, z: 2 } });
  assert.equal(da.length, 0); b.schritt(0.5);
  assert.deepEqual(da.map((q) => q.type), ['AEGIS_DESTROYED', 'ITEM_PURCHASED']);
  assert.deepEqual([e.districtId, e.heroId, e.actorId, e.severity, e.sourceEventId, e.position], ['heights', 'chalk', 'player', 3, null, { x: -3, y: 0, z: 2 }]);
  assert.notEqual(da[0].id, da[1].id);
});
test('once per target, cooldowns, and a new run starts clean', () => {
  const b = bus();
  assert.ok(b.sende('AEGIS_DESTROYED', { ziel: 'a' })); assert.equal(b.sende('AEGIS_DESTROYED', { ziel: 'a' }), null);
  assert.ok(b.sende('CIVILIAN_INJURED', { ziel: 'p' })); assert.equal(b.sende('CIVILIAN_INJURED', { ziel: 'p' }), null);
  b.schritt(6); assert.ok(b.sende('CIVILIAN_INJURED', { ziel: 'p' })); assert.equal(b.sende('AEGIS_DESTROYED', { ziel: 'a' }), null);
  b.leere(); assert.ok(b.sende('AEGIS_DESTROYED', { ziel: 'a' })); assert.equal(b.warte.length, 1);
  const o = {}; assert.equal(b.kennung(o, 'aegis'), b.kennung(o, 'aegis')); assert.notEqual(b.kennung({}, 'aegis'), b.kennung(o, 'aegis'));
});
test('a chain neither circles nor grows for ever; a broken listener hurts nobody', (t) => {
  t.mock.method(console, 'error', () => {});
  const b = bus(), arten = ['SUSPICIOUS_ACTIVITY', 'PLAYER_IDENTIFIED', 'DISTRICT_LOCKDOWN', 'ROBBERY_STARTED', 'SHOP_CLOSED'];
  arten.forEach((a, i) => b.hoere(a, () => b.sende(arten[(i + 1) % arten.length], { ziel: 'z' })));
  b.hoere('SUSPICIOUS_ACTIVITY', () => { throw new Error('broken'); }, 5);
  b.sende(arten[0]); for (let i = 0; i < 20; i++) b.schritt(60);
  assert.equal(b.verlauf.length, TIEFE); assert.ok(TIEFE <= VERLAUF);
  const c = bus(); c.hoere('PLAYER_ESCAPED', () => c.sende('PLAYER_IDENTIFIED')); c.hoere('PLAYER_IDENTIFIED', () => c.sende('PLAYER_ESCAPED'));
  c.sende('PLAYER_ESCAPED'); for (let i = 0; i < 20; i++) c.schritt(60); assert.equal(c.verlauf.length, 2);
  assert.throws(() => b.sende('NOPE')); assert.throws(() => b.hoere('NOPE', () => {}));
});
test('the open world answers each event once: heat, loot, pay, trust, news', () => {
  const b = bus(), L = [], o = { alarm: new Alarm(), radio: [], handel: { abschuss: () => L.push('loot'), lohn: (n) => L.push(n) }, w: { vertraue: (v, n) => ({ v, n }) }, _vertrauen: (r) => L.push(r.v + r.n), sichere: () => {} };
  const ab = verbinde(o, b);
  b.sende('AEGIS_DESTROYED', { ziel: 'a', daten: { frei: true } }); b.sende('AEGIS_DESTROYED', { ziel: 'a', daten: { frei: true } });
  b.sende('AEGIS_DESTROYED', { ziel: 'b', daten: { frei: false } });
  b.sende('MISSION_COMPLETED', { ziel: 'hund', daten: { lohn: 50, vertrauen: { v: 'station', n: 3 }, nachricht: 'sekunden' } });
  b.schritt(0.1); b.schritt(0.1);
  assert.equal(o.alarm.hitze, HITZE.abschuss);
  assert.deepEqual(L, ['loot', 'loot', 50, 'station3']); assert.deepEqual(o.radio, ['sekunden']);
  ab(); b.sende('VEHICLE_DESTROYED', { ziel: 't' }); b.schritt(0.1); assert.equal(o.alarm.hitze, HITZE.abschuss);
});
