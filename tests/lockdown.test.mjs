// Lockdown: the mission data fit Brooklyn, and the machine plays it from the first step to the last (with a fall and a saved game).
import test from 'node:test';
import assert from 'node:assert/strict';
import { pruefe, Kampagne } from '../quelle/kampagne.js';
import { LOCKDOWN as M, LOCKDOWN_SPRECHER } from '../quelle/lockdown.js';
import { planeBrooklyn, DEPOT } from '../quelle/brooklynplan.js';
import { Dinge } from '../quelle/dinge.js';

const P = planeBrooklyn(), S = M.schritte;
// a world without graphics: enemies die as soon as they are there, the player stands at every mark
function welt(o = {}) {
  const w = { log: [], gegner: [], p: { x: 0, z: 0 }, dinge: new Map(), nr: 0, m: null, bossPlan: null, film: false, erwacht: 0 };
  return Object.assign(w, {
    ort: () => w.p, lebend: () => w.gegner.filter((g) => !g.friedlich).length, setze: (art, x, z, opt = {}) => { w.gegner.push({ art, x, z, ...opt }); w.log.push(art); },
    plaetze: (n, um) => Array.from({ length: n }, () => ({ x: um[0] + 15, z: um[1] })), landen: () => assert.fail('no landing ships in Lockdown'),
    raeume: () => { w.gegner = []; w.dinge.clear(); }, objekt: (art, x, z, leben) => { w.dinge.set(++w.nr, { art, x, z, leben }); return w.nr; }, objektLebt: (id) => w.dinge.has(id), entferne: (id) => w.dinge.delete(id),
    sammler: () => 0, gesammelt: () => true, funk: (wer, text) => w.log.push(wer + ': ' + text), ziel: () => {}, marke: (m) => { w.m = m; }, zeit: () => {}, wetter: () => {}, versetze: (x, z) => { w.p = { x, z }; },
    weiter: () => true, boss: (an, d) => { w.bossPlan = an ? d : null; }, feindlich: () => { for (const g of w.gegner) g.friedlich = false; }, erwache: () => w.erwacht++, brand: () => w.log.push('fire'), ereignis: (e) => w.log.push(e.was),
  }, o);
}
function spiele(K, w, bis, max = 9000) {
  const e = [];
  for (let i = 0; i < max && K.zustand !== 'ende'; i++) {
    if (bis && bis(K)) return e;
    const d = K.s && K.s.d;
    if (d && d.typ === 'zerstoere') w.dinge.delete(K.dinge[d.name]);
    if (w.m) w.p = { x: w.m[0], z: w.m[1] };
    e.push(...K.schritt(0.1));
    if (i % 5 === 0) w.gegner = w.gegner.filter((g) => g.friedlich);
  }
  return e;
}

test('Lockdown: Daten sind in Ordnung', () => { assert.deepEqual(pruefe([{ ...M, kapitel: 1 }], LOCKDOWN_SPRECHER), []); });

test('Lockdown: alle Orte liegen frei und im Feld', () => {
  const frei = (o, r, wo) => { assert.ok(!P.inKasten({ x: o[0], z: o[1] }, r), `${wo}: ${o}`); assert.ok(o[0] > P.grenze.x0 && o[0] < P.grenze.x1 && o[1] > P.grenze.z0 && o[1] < P.grenze.z1, wo); };
  frei(M.start, 0.5, 'start');
  S.forEach((s, i) => {
    const wo = `step ${i} ${s.typ}`;
    if (s.ort) frei(s.ort, 0.5, wo);
    for (const a of [...(s.stehen || []), ...(s.aufstellung || [])]) frei([a[1], a[2]], 0.5, `${wo} ${a[0]}`);
    if (s.post) { frei(s.post, 1.7, wo + ' post'); frei(s.rueckzug, 1.7, wo + ' retreat'); frei(s.ausgang, 0.5, wo + ' exit'); }
    for (const e of s.ereignis || []) { if (e.nach) frei(e.nach, 0.4, wo + ' evacuate'); if (e.ort) frei(e.ort, 0.4, wo + ' people'); }
  });
});

test('Lockdown: die Stahltüren verschließen beide Türen der Bodega', () => {
  const D = new Dinge();
  for (const b of S[0].bauen) D.objekt(b[1], b[2], b[3], b[4]);
  for (const [i, x] of [[0, -11.2], [1, -23.8]]) {
    const k = D.kaesten[i], zu = (z) => P.kaesten.some((q) => q.haus && !(q.y0 > 1.5) && x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) || (x >= k.x0 - 0.2 && x <= k.x1 + 0.2 && z > k.z0 && z < k.z1);
    for (let z = 49; z < 61; z += 0.1) assert.ok(zu(z), `gap at ${x}, ${z.toFixed(1)}`);
  }
});

test('Stahltür: nur die Axt öffnet sie, nach drei Schlägen', () => {
  const D = new Dinge(), id = D.objekt('stahltuer', 0, 0, 3);
  D.treffe(id, 500); assert.ok(D.lebt(id)); assert.equal(D.schritt({ x: 9, y: 0, z: 9 }, 0.1)[0].typ, 'haelt');
  D.treffe(id, 500); assert.equal(D.schritt({ x: 9, y: 0, z: 9 }, 0.1).length, 0);   // says it once, not with every bullet
  for (let i = 0; i < 3; i++) D.treffe(id, 1, 'axt');
  assert.ok(!D.lebt(id)); assert.equal(D.kaesten.length, 0);
});

test('Lockdown: spielt sich vom Start bis zur Nachricht durch', () => {
  const w = welt(), K = new Kampagne([M], w, {}), e = spiele(K, w);
  assert.equal(K.zustand, 'ende');
  assert.equal(w.erwacht, 1);
  assert.ok(e.some((x) => x.typ === 'geschafft'));
  assert.equal(e.filter((x) => x.typ === 'gesichert').length, S.filter((s) => s.typ === 'sicher').length);
  assert.ok(w.log.includes('goliath') && w.log.some((l) => l.startsWith('mia:')));
});

test('Lockdown: die eigene Einheit bleibt friedlich, bis die Tür fällt', () => {
  const w = welt(), K = new Kampagne([M], w, {}), tuer = S.findIndex((s) => s.typ === 'zerstoere');
  spiele(K, w, () => K.schrittNr === tuer);
  assert.equal(w.gegner.filter((g) => g.friedlich).length, 3);
  assert.equal(w.dinge.size, 2);
  w.dinge.delete(K.dinge.tuer); K.schritt(0.1);
  assert.equal(w.gegner.filter((g) => g.friedlich).length, 0);
  assert.equal(w.dinge.size, 0);   // the back door opened with it
  assert.equal(K.schrittNr, tuer + 1); assert.ok(K.zustand === 'laeuft' && w.lebend() >= 3);
});

test('Lockdown: nach einem Sturz und aus dem Speicher steht die Szene richtig', () => {
  const w = welt(), K = new Kampagne([M], w, {}), tuer = S.findIndex((s) => s.typ === 'zerstoere'), boss = S.findIndex((s) => s.typ === 'boss');
  spiele(K, w, () => K.schrittNr === tuer);
  K.gescheitert();
  assert.equal(K.schrittNr, tuer); assert.equal(w.gegner.filter((g) => g.friedlich).length, 3); assert.ok(w.objektLebt(K.dinge.tuer) && K.s.ids[0] === K.dinge.tuer);
  spiele(K, w, () => K.schrittNr === boss);
  assert.equal(S[boss - 1].typ, 'sicher');   // saved right before the boss
  const w2 = welt(), K2 = new Kampagne([M], w2, { schritt: K.sicherNr, ort: K.sicherOrt });
  w2.p = { x: M.start[0], z: M.start[1] }; K2.schritt(0.1);
  assert.equal(K2.schrittNr, boss); assert.deepEqual([w2.p.x, w2.p.z], K.sicherOrt);
  assert.equal(w2.dinge.size, 0); assert.deepEqual(w2.gegner.map((g) => g.art), ['goliath']);
  assert.deepEqual(w2.bossPlan.ausgang, S[boss].ausgang);
  // a saved game that no longer fits starts from the beginning
  const w3 = welt(), K3 = new Kampagne([M], w3, { schritt: boss, ort: [0, 0] });
  w3.p = { x: M.start[0], z: M.start[1] }; K3.schritt(0.1);
  assert.ok(K3.schrittNr < 2);
});
