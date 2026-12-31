import test from 'node:test';
import assert from 'node:assert/strict';
import { Unterwelt, KONTAKTE, BRIEFE, BRIEF_PAUSE, TIPP, rennzeit } from '../quelle/unterwelt.js';
import { Ansehen } from '../quelle/ansehen.js';

test('seven contacts, each with a story line per level of trust', () => {
  assert.equal(KONTAKTE.length, 7);
  for (const k of KONTAKTE) assert.equal(k.geschichte.length, 3, k.id);
});
test('the envelope: to the client pays, to the other receiver builds other trust', () => {
  const u = new Unterwelt();
  u.nimmBrief(); assert.equal(u.brief(), null, 'one at a time');
  let r = u.gib(false); assert.equal(r.lohn, BRIEFE[0].lohn); assert.equal(u.stufe('moth'), 1); assert.equal(u.gib(false), null);
  assert.equal(u.brief(), null); u.schritt(BRIEF_PAUSE + 1);
  u.nr.brief = 0; u.nimmBrief(); r = u.gib(true); assert.equal(r.lohn, 60); assert.equal(u.v.moth, 2); assert.equal(u.v.mercy, 3);
  u.schritt(BRIEF_PAUSE + 1); const q = u.nimmBrief(); u.schritt(q.soll + 1); r = u.gib(false); assert.ok(r.spaet); assert.equal(r.lohn, Math.round(q.lohn / 2));
});
test('Rook takes the parts he asked for', () => {
  const u = new Unterwelt(), beute = { schrott: 2 };
  assert.equal(u.liefereTeil(beute), 0); beute.schrott = 3; assert.equal(u.liefereTeil(beute), 60); assert.deepEqual(beute, {}); assert.equal(u.bestellung().teil, 'elektro');
});
test('June’s run: all points in time, or nothing', () => {
  const u = new Unterwelt(), q = u.starte();
  for (let i = 0; i < q.punkte.length - 1; i++) assert.equal(u.rennschritt(q.punkte[i]), 'weiter');
  assert.equal(u.rennschritt(q.punkte.at(-1)), 'gewonnen'); assert.equal(u.lauf, null);
  u.starte(); u.schritt(rennzeit(q.punkte) + 1); assert.equal(u.rennschritt([0, 0]), 'verloren');
});
test('tips wait, and what one built up is kept', () => {
  const u = new Unterwelt(); assert.ok(u.tipp()); u.lass(); assert.equal(u.tipp(), null); u.schritt(TIPP.pause + 1); assert.ok(u.tipp());
  u.triff('echo'); const n = new Unterwelt(JSON.stringify(u.stand())); assert.equal(n.v.echo, 2); assert.deepEqual(n.kennt, ['echo']); assert.equal(n.lauf, null);
  assert.deepEqual(new Unterwelt('not json').kennt, []);
});
test('the groups hear what one did with the envelope', () => {
  const a = new Ansehen(), u = new Unterwelt(); u.nimmBrief();
  a.ereignis({ type: 'MISSION_COMPLETED', actorId: 'player', targetId: 'schwarz_1', daten: { ruf: u.gib(false).ruf }, timestamp: 0 });
  assert.equal(a.s.unterwelt, 6); assert.equal(a.s.aegis, -2);
});
