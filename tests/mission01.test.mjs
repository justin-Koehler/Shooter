// Mission 01: the data fit Brooklyn, the machine plays it to the end, and a fall or a saved game sets the scene right again.
import test from 'node:test'; import assert from 'node:assert/strict';
import { pruefe, Kampagne } from '../quelle/kampagne.js';
import { MISSION01 as M, MISSION01_SPRECHER } from '../quelle/mission01.js';
import { planeBrooklyn } from '../quelle/brooklynplan.js';
import { bruchPlan } from '../quelle/bruchplan.js';

const P = planeBrooklyn(), S = M.schritte;
function welt() {
  const w = { log: [], gegner: [], p: { x: 0, z: 0 }, dinge: new Map(), nr: 0, m: null, erwacht: 0, glut: 0, ab: new Set(), brandL: [] };
  return Object.assign(w, {
    ort: () => w.p, lebend: () => w.gegner.filter((g) => !g.friedlich).length, setze: (art, x, z, opt = {}) => { w.gegner.push({ art, x, z, ...opt }); w.log.push(art); },
    plaetze: (n, um) => Array.from({ length: n }, () => ({ x: um[0] + 15, z: um[1] })), landen: () => assert.fail('no landing ships'),
    raeume: () => { w.gegner = []; w.dinge.clear(); }, objekt: (art, x, z, leben) => { w.dinge.set(++w.nr, { art, x, z, leben }); return w.nr; }, objektLebt: (id) => w.dinge.has(id), entferne: (id) => w.dinge.delete(id),
    sammler: () => 0, gesammelt: () => true, funk: (wer, text) => w.log.push(wer + ': ' + text), ziel: () => {}, marke: (m) => { w.m = m; }, zeit: () => {}, wetter: () => {}, versetze: (x, z) => { w.p = { x, z }; },
    weiter: () => true, boss: () => {}, feindlich: () => { for (const g of w.gegner) g.friedlich = false; }, erwache: () => w.erwacht++, brand: (...b) => w.brandL.push(b), ereignis: (e) => w.log.push(e.was + (e.szene ? ' ' + e.szene : '')),
    zerbrochen: (art, o) => w.ab.has(art + o), hitze: () => w.glut,
  });
}
function spiele(K, w, bis, max = 9000) {
  const e = [];
  for (let i = 0; i < max && K.zustand !== 'ende'; i++) {
    if (bis && bis(K)) return e;
    const d = K.s && K.s.d;
    if (d && d.typ === 'zerstoere') w.dinge.delete(K.dinge[d.name]);
    if (d && d.typ === 'bruch' && i % 7 === 0) w.ab.add(d.art + d.ort);
    if (d && d.typ === 'hitze') w.glut += 0.32;
    if (w.m) w.p = { x: w.m[0], z: w.m[1] };
    e.push(...K.schritt(0.1));
    if (i % 5 === 0) w.gegner = w.gegner.filter((g) => g.friedlich);
  }
  return e;
}

test('Mission 01: Daten sind in Ordnung', () => { assert.deepEqual(pruefe([M], MISSION01_SPRECHER), []); });

test('Mission 01: alle Orte liegen frei, zu Zerbrechendes und Feuer sind erreichbar', () => {
  const frei = (o, r, wo) => { assert.ok(!P.inKasten({ x: o[0], z: o[1] }, r), `${wo}: ${o}`); assert.ok(o[0] > P.grenze.x0 && o[0] < P.grenze.x1 && o[1] > P.grenze.z0 && o[1] < P.grenze.z1, wo); };
  const B = bruchPlan(); frei(M.start, 0.5, 'start');
  S.forEach((s, i) => {
    const wo = `step ${i} ${s.typ}`;
    if (s.typ === 'bruch') assert.ok(B.some((b) => b.art === s.art && Math.hypot(b.x - s.ort[0], b.z - s.ort[1]) < 1), wo + ': no such thing there');
    else if (s.ort) frei(s.ort, 0.5, wo);
    if (s.typ === 'hitze') assert.ok(s.brand.some((b) => Math.hypot(b[0] - s.ort[0], b[1] - s.ort[1]) < b[2]), wo + ': no fire at the mark');
    for (const a of [...(s.stehen || []), ...(s.aufstellung || [])]) frei([a[1], a[2]], 0.5, `${wo} ${a[0]}`);
    for (const e of s.ereignis || []) { if (e.nach) frei(e.nach, 0.4, wo + ' evacuate'); if (e.ort) frei(e.ort, 0.4, wo + ' people'); }
  });
});

test('Mission 01: spielt sich von der Wache bis zum Einsturz durch', () => {
  const w = welt(), K = new Kampagne([M], w, {}), e = spiele(K, w);
  assert.equal(K.zustand, 'ende'); assert.equal(w.erwacht, 1); assert.ok(e.some((x) => x.typ === 'geschafft'));
  assert.equal(e.filter((x) => x.typ === 'gesichert').length, S.filter((s) => s.typ === 'sicher').length);
  assert.ok(w.log.includes('film befehl') && w.log.includes('film haus') && !w.log.includes('goliath'));
});

test('Mission 01: Feuer lädt die Axt, vorher geht es nicht weiter', () => {
  const w = welt(), K = new Kampagne([M], w, {}), nr = S.findIndex((s) => s.typ === 'hitze');
  spiele(K, w, () => K.schrittNr === nr); w.glut = 0; w.p = { x: S[nr].ort[0], z: S[nr].ort[1] };
  for (let i = 0; i < 50; i++) K.schritt(0.1);
  assert.equal(K.schrittNr, nr); w.glut = S[nr].ab; K.schritt(0.1); assert.equal(K.schrittNr, nr + 1);
});

test('Mission 01: nach einem Sturz stehen Einheit und Stahltür wieder da', () => {
  const w = welt(), K = new Kampagne([M], w, {}), tuer = S.findIndex((s) => s.typ === 'zerstoere');
  spiele(K, w, () => K.schrittNr === tuer); K.gescheitert();
  assert.equal(S[K.schrittNr].typ, 'hitze'); assert.equal(w.gegner.filter((g) => g.friedlich).length, 3); assert.ok(w.objektLebt(K.dinge.tuer));
  const w2 = welt(), K2 = new Kampagne([M], w2, { schritt: K.sicherNr, ort: K.sicherOrt }); w2.p = { x: M.start[0], z: M.start[1] }; K2.schritt(0.1);
  assert.equal(K2.schrittNr, K.schrittNr); assert.equal(w2.gegner.filter((g) => g.friedlich).length, 3);
});
