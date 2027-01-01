// Mission 04, first part: the data fit Brooklyn below ground, and the machine plays it through.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pruefe, Kampagne } from '../quelle/kampagne.js';
import { JOB as M, JOB_SPRECHER } from '../quelle/letzterauftrag.js';
import { Handgriffe } from '../quelle/offenwelt.js';
import { TIEF } from '../quelle/brooklynuntenplan.js';
import { erreichbar } from './brooklynlauf.mjs';

const S = M.schritte;

test('The Last Job: data are fine', () => { assert.deepEqual(pruefe([{ ...M }], JOB_SPRECHER), []); });

test('The Last Job: everything below ground can be walked to', () => {
  const E = erreichbar(), da = ([x, z]) => assert.ok(E.hat(x, z, 1, TIEF), `${x},${z}`);
  for (const s of S) {
    if (s.tief) da(s.ort);
    if (s.typ === 'tue') for (const [, x, z] of s.orte) da([x, z]);
    if (s.typ === 'sammle') for (const o of s.orte) if (o[2] === TIEF) da(o);
  }
});

test('The Last Job: a handle below ground is not in reach from the plaza', () => {
  const H = new Handgriffe(); H.dazu('notlicht', 27, 3.4, { y: TIEF });
  assert.equal(H.naechster([27, 3.4, 0.14]), null); assert.ok(H.naechster([27, 3.4, TIEF]));
});

test('The Last Job: plays through, and a safe point below ground stays below', () => {
  const w = { gegner: [], p: { x: 30, y: 0.14, z: 28 }, m: null, zurueck: null };
  Object.assign(w, {
    ort: () => w.p, lebend: () => w.gegner.length, setze: (art, x, z) => w.gegner.push(art), plaetze: (n, um) => Array.from({ length: n }, () => ({ x: um[0] + 15, z: um[1] })),
    raeume: () => { w.gegner = []; }, objekt: () => 0, sammler: () => 1, gesammelt: () => true, funk: () => {}, ziel: () => {}, marke: (m) => { w.m = m; }, zeit: () => {}, wetter: () => {},
    versetze: (x, z, gier, y) => { w.zurueck = [x, z, y]; }, weiter: () => true, boss: () => {}, griffe: () => {}, griffeOffen: () => [], ereignis: () => {}, rast: () => true,
  });
  const K = new Kampagne([M], w, {});
  let tief = false;
  for (let i = 0; i < 9000 && K.zustand !== 'ende'; i++) {
    const d = K.s && K.s.d;
    if (w.m) w.p = { x: w.m[0], y: d?.tief || d?.typ === 'tue' || d?.typ === 'sicher' && w.p.y < 0 ? TIEF : 0.14, z: w.m[1] };
    if (d?.marke === 'ziehen' && !tief) { tief = true; K.gescheitert(); assert.equal(w.zurueck[2], TIEF); }
    K.schritt(0.1);
    if (i % 5 === 0) w.gegner = [];
  }
  assert.ok(tief); assert.equal(K.zustand, 'ende');
});
