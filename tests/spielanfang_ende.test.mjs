// Sections 11 to 13 of the first 20 minutes: the fence warns before it pushes, the girl's signal, cutscene 02.
import test from 'node:test'; import assert from 'node:assert/strict';
import { GRENZE, warnung, amPosten, STOSS, ZAUN, MAEDCHEN } from '../quelle/erste_grenze.js';
import { ZUG, MUTTER, HEIM, KORRIDOR, OFFEN_AB, heimSchritt } from '../quelle/erster_zug.js';
import { SCHLUSS, Schlussszene, DAUER, SAETZE } from '../quelle/neues_brooklyn.js';
import { Zugkampf, KLOPFEN, TIEF, GLUT } from '../quelle/offenzug.js';
import { OFFEN_MISSIONEN, OFFEN_SPRECHER } from '../quelle/offenmissionen.js';

test('Seven Seconds ends with fence, train and cutscene, checkpoints in order', () => {
  const S = OFFEN_MISSIONEN.sekunden.schritte, cps = S.filter((s) => s.cp).map((s) => s.cp);
  assert.deepEqual(cps.filter((c) => c >= 'CP08'), ['CP08', 'CP09', 'CP10']);
  assert.deepEqual(S.slice(-SCHLUSS.length), SCHLUSS);
  for (const s of [...GRENZE, ...ZUG, ...SCHLUSS]) for (const l of [s, ...(s.dabei || [])]) if (l.wer) assert.ok(OFFEN_SPRECHER[l.wer] || ['ruiz', 'funke', 'frau', 'relief'].includes(l.wer), l.wer);
});

test('the robot warns twice, then pushes; only at its part of the fence', () => {
  const W = { t: 0 }, aus = []; for (let t = 0; t < STOSS + 0.05; t += 0.1) { const w = warnung(W, 0.1); if (w) aus.push(w); }
  assert.equal(aus.length, 3); assert.equal(aus[2], 'stoss');
  assert.ok(amPosten({ x: 11, z: 36 })); assert.ok(!amPosten({ x: ZAUN.x - 1, z: 36 })); assert.ok(!amPosten({ x: 11, z: 29 })); assert.ok(MAEDCHEN[0] < ZAUN.x);
});

test('on the train: kneel, lift, only after two knocks let go, fight, two waves, done', () => {
  const gegner = [], griffe = []; let glut = 0; let fertig = 0;
  const nichts = new Proxy({}, { get: () => () => {} });
  const wagen = { los: 0 }, zug = { n: 4, s: 298, v: 0, hub: 0, wagen: [wagen, wagen, wagen, wagen], punkt: () => ({ x: 0, y: 9, z: 0, w: 0 }), unter: () => 3, innen: () => [0, 0] };
  const d = { spieler: { k: { x: 0, y: 9, z: 0, h: 1.7 }, gier: 0 }, kulisse: { bahnAn: () => zug, bahnPunkt: () => ({ x: 0, y: 9, z: 0, w: 0 }), bruecke: () => ({ y: 10 }), riss() {}, leben() {}, fahre() {}, bahnWeg() {}, leeren: () => fertig++ },
    gefecht: { schlacht: { gegner, treffe() {} }, setze: () => { const g = { leben: 1, k: { x: 0, y: 9, z: 0 }, a: {} }; gegner.push(g); return g; } }, anzeige: nichts, klang: nichts, bild: nichts, welt: { funk() {} }, heize: (n) => { glut = n; }, bahn: [{ x: 0, z: 0, nx: 1, nz: 0, s: 0 }], versetze() {}, schade() {}, blitz() {} };
  const teil = { o: { position: { set() {} }, rotation: {} }, balken() {}, heben() {}, abgeben() {} };
  const Z = new Zugkampf(d, { versteck: () => teil, weg() {} }), S = { karte: { griff: (t) => griffe.push(t) } };
  const lauf = (sek) => { for (let t = 0; t < sek && !Z.aus; t += 0.1) Z.schritt(0.1); }, tot = () => { for (const g of gegner) g.leben = 0; Z.M.spaeter = []; };
  Z.schritt(0.1); tot(); lauf(1); assert.equal(Z.phase, 'finden');
  assert.ok(!Z.vor(S, true), 'something is still on the roof'); tot(); d.spieler.k.y = 9; assert.ok(!Z.vor(S, true), 'from the roof she is out of reach'); d.spieler.k.y = 9 - TIEF;
  assert.ok(Z.vor(S, true)); lauf(12); assert.equal(Z.phase, 'beben');
  Z.vor(S, true); assert.equal(Z.phase, 'halten'); Z.vor(S, true); assert.equal(Z.phase, 'halten', 'too early'); lauf(KLOPFEN + 0.6); Z.vor(S, true); assert.equal(Z.phase, 'kampf');
  lauf(1); assert.equal(Z.phase, 'kampf'); tot(); lauf(0.5); assert.equal(Z.phase, 'kampf', 'second wave'); assert.equal(glut, GLUT); tot(); lauf(0.5); assert.equal(Z.phase, 'sicher'); lauf(2); assert.ok(Z.aus); assert.equal(fertig, 1);
});

test('cutscene 02 says every line once and ends on time', () => {
  const gesagt = []; const F = new Schlussszene({ bild() {}, rauschen() {}, satz: (w, t) => gesagt.push(t) });
  let n = 0; while (!F.schritt(0.1) && n < 1000) n++; assert.equal(gesagt.length, SAETZE.length); assert.ok(Math.abs(F.t - DAUER) < 0.2); assert.ok(DAUER >= 30 && DAUER <= 40);
});

test('the way back: scan, corridor, she follows him to her mother', () => {
  const funk = [], figur = (x, z) => ({ fig: { position: { x, z, y: 0 }, rotation: {}, userData: {} } });
  const S = { _funk: (w, t) => funk.push(t), d: { spieler: { k: { x: HEIM[0], z: HEIM[1] } }, klang: { schwung() {} } }, bild: { boden: () => 0, geht() {}, weg() {} } };
  const s = { t: 0, kind: figur(HEIM[0] - 1.8, HEIM[1]), mutter: figur(...MUTTER), wachen: KORRIDOR.map(() => ({})) };
  for (let t = 0; t < OFFEN_AB - 0.2; t += 0.1) assert.equal(heimSchritt(S, s, 0.1), false);
  assert.ok(!s.wachen[0].ziel); assert.ok(funk.includes('Unit three. Open the corridor.'));
  let fertig = false; for (let i = 0; i < 400 && !fertig; i++) { const k = S.d.spieler.k, l = Math.hypot(MUTTER[0] - k.x, MUTTER[1] - k.z); if (l > 1.5) { k.x += (MUTTER[0] - k.x) / l * 0.3; k.z += (MUTTER[1] - k.z) / l * 0.3; } fertig = heimSchritt(S, s, 0.1); }
  assert.ok(fertig); assert.ok(s.wachen.every((w) => w.ziel));
});
