import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zufall } from '../quelle/zufall.js';
import { Direktor, ortVorn, kosten, DIREKTOR, PHASEN } from '../quelle/direktor.js';
import { RUNDEN } from '../quelle/patrouille.js';
import { GEGNER_LISTE, GEGNER_GRUPPEN } from '../quelle/gegnerliste.js';
import { AEGIS_ARTEN } from '../quelle/aegis.js';

// a pretend fight: every enemy costs you leid life per second and falls after zeit seconds, one after the other
function spiele(plan, { leid = 0.004, zeit = 2, ulti = () => false, platz = 20, opt } = {}) {
  const D = new Direktor(plan, zufall(4), opt), dt = 0.1, aktiv = [], log = []; let leben = 1, uhr = 0, spitze = 0, t = 0;
  for (; t < 900; t += dt) {
    const s = aktiv.length ? leid * aktiv.length * dt : 0; leben = Math.max(0.05, Math.min(1, leben - s + (aktiv.length ? 0 : 0.1 * dt)));
    if (aktiv.length && (uhr += dt) > zeit) { uhr = 0; aktiv.shift(); }
    const e = D.schritt(dt, { leben, schaden: s, aktiv, platz, ulti: ulti(t), weg: 0.1 });
    for (const x of e) { log.push({ ...x, t, vorher: aktiv.length, leben }); if (x.typ === 'gruppe') aktiv.push(...x.arten); }
    spitze = Math.max(spitze, kosten(aktiv)); if (e.some((x) => x.typ === 'fertig')) break;
  }
  return { log, spitze, t, D };
}
const von = (l, typ) => l.filter((x) => x.typ === typ);
const alle = (p) => [...p.angriff, ...p.eskalation, ...p.hoehepunkt].flat().length;

test('the arc: every phase in order, everything planned arrives, then recovery', () => {
  for (const R of RUNDEN) { const { log, D } = spiele(R.plan); assert.deepEqual(von(log, 'phase').map((x) => x.phase), PHASEN.slice(1)); assert.ok(log.at(-1).typ === 'fertig'); assert.equal(D.gesendet.length, alle(R.plan)); }
});
test('playing well is never punished: a fast, untouched player meets exactly the same enemies', () => {
  const P = RUNDEN[1].plan, gut = spiele(P, { leid: 0, zeit: 0.4 }), mittel = spiele(P, { leid: 0.004, zeit: 2 });
  assert.deepEqual(gut.D.gesendet, mittel.D.gesendet); assert.ok(gut.t < mittel.t);
  const g = von(gut.log, 'gruppe'); for (let i = 1; i < g.length; i++) assert.ok(g[i].t - g[i - 1].t >= 2.4, 'no flood');
});
test('in trouble: longer breaks, nobody new while anyone is left, a heart, a group goes home', () => {
  const { log } = spiele(RUNDEN[1].plan, { leid: 0.03, zeit: 9 }); assert.ok(von(log, 'hilfe').length); assert.equal(von(log, 'erlass').length, 1);
  for (const x of von(log, 'gruppe')) if (x.leben < 0.3) assert.equal(x.vorher, 0);
});
test('never too many at once, fewer where there is little room', () => {
  for (const R of RUNDEN) { const a = spiele(R.plan, { zeit: 6 }), b = spiele(R.plan, { zeit: 6, platz: 0 }); assert.ok(a.spitze <= DIREKTOR.hoechst + 1e-9); const g = von(b.log, 'gruppe'); assert.ok(b.spitze <= a.spitze); assert.ok(g.length); }
});
test('the ultimate buys quiet: no group while it burns or right after', () => {
  const { log } = spiele(RUNDEN[0].plan, { ulti: (t) => t > 20 && t < 40 }); assert.ok(!von(log, 'gruppe').some((x) => x.t > 20.2 && x.t < 40 + DIREKTOR.nachUlti - 0.2));
});
test('nobody appears behind you or close by; hidden places come first', () => {
  const sp = { x: 0, z: 0, gier: 0 };   // looks towards −z
  assert.equal(ortVorn([{ x: 0, z: 30 }, { x: 30, z: 8 }, { x: 0, z: -9 }], sp), null);
  assert.deepEqual(ortVorn([{ x: 0, z: -28 }, { x: 10, z: -26 }, { x: 0, z: 28 }], sp, (p) => p.x === 0), { x: 10, z: -26, verdeckt: true });
  const r = zufall(9); for (let i = 0; i < 300; i++) { const s = { x: r() * 50, z: r() * 50, gier: r() * 20 - 10 }, L = Array.from({ length: 30 }, () => ({ x: r() * 120 - 35, z: r() * 120 - 35 })), o = ortVorn(L, s); if (o) assert.ok((o.x - s.x) * -Math.sin(s.gier) + (o.z - s.z) * -Math.cos(s.gier) > 0); }
});
test('the same seed gives the same evening', () => { const a = spiele(RUNDEN[2].plan).log, b = spiele(RUNDEN[2].plan).log; assert.deepEqual(a, b); });
test('list and squads for the developer mode name only real kinds', () => {
  for (const g of GEGNER_LISTE) assert.ok(AEGIS_ARTEN[g.art]); for (const L of [...Object.values(GEGNER_GRUPPEN), ...RUNDEN.flatMap((R) => Object.values(R.plan).flat())]) for (const a of L) assert.ok(AEGIS_ARTEN[a], a);
});
