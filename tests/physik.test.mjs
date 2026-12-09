// Physik mit Jolt: Wrackteile fallen und bleiben liegen, Dinge lassen sich wegstoßen, Sprengfässer zünden einander.
import { test, before, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { Physik, ladeJolt, DINGE, SPRENG } from '../quelle/physik.js';

let J;
before(async () => { J = await ladeJolt(() => import('jolt-physics/wasm-compat')); });
const alle = [];
const neu = (opt) => { const p = new Physik(J, opt); alle.push(p); p.welt([]); return p; };
afterEach(() => { for (const p of alle.splice(0)) p.ende(); });
const laufe = (p, s, dt = 1 / 60) => { const e = []; for (let t = 0; t < s; t += dt) e.push(...p.schritt(dt)); return e; };

test('ein Wrackteil fällt auf den Boden, bleibt liegen und schläft ein', () => {
  const p = neu();
  const k = p.teil(0.3, 0.2, 0.4, 0, 3, 0, null, { x: 2, y: 0, z: 0 }, { x: 3, y: 1, z: 0 });
  laufe(p, 0.3);
  assert.ok(k.y < 3 && k.x > 0.2, 'fällt und fliegt');
  laufe(p, 5);
  assert.ok(k.y > 0.15 && k.y < 0.5, `liegt auf dem Boden (y = ${k.y.toFixed(2)})`);
  assert.equal(k.wach, false, 'schläft');
});

test('feste Kästen halten lose Körper auf', () => {
  const p = new Physik(J); alle.push(p);
  assert.equal(p.welt([{ x0: 2, x1: 3, z0: -5, z1: 5, y0: 0, y1: 4 }, { x0: -1, x1: 1, z0: -1, z1: 1, y0: 0, y1: 1 }]), 3);
  const flug = p.teil(0.2, 0.2, 0.2, 0, 2.5, 0, null, { x: 12, y: 0, z: 0 }, null);
  const oben = p.teil(0.2, 0.2, 0.2, 0, 1.6, 0.3, null, null, null);
  laufe(p, 3);
  assert.ok(flug.x < 1.85, `prallt an der Wand ab (x = ${flug.x.toFixed(2)})`);
  assert.ok(oben.y > 1.1 && oben.y < 1.4, `liegt auf dem Kasten (y = ${oben.y.toFixed(2)})`);
});

test('Wrackteile verschwinden nach ihrer Zeit; über der Obergrenze weicht das älteste', () => {
  const p = neu({ max: 3 });
  const a = p.teil(0.2, 0.2, 0.2, 0, 1, 0, null, null, null, 5, 1);
  const e = laufe(p, 1.2);
  assert.ok(a.weg && e.some((x) => x.typ === 'weg' && x.k === a));
  assert.equal(p.teile.length, 0);
  const t = [0, 1, 2, 3].map((i) => p.teil(0.2, 0.2, 0.2, i * 2, 1, 0, null, null, null));
  assert.equal(p.teile.length, 3);
  assert.ok(t[0].weg && !t[3].weg);
  assert.ok(p.schritt(0.016).some((x) => x.typ === 'weg' && x.k === t[0]));
});

test('Dinge stehen still, bis eine Druckwelle sie wegstößt; schwere fliegen weniger weit', () => {
  const p = neu();
  const karton = p.ding('karton', 2, 0, 0), fass = p.ding('fass', -2, 0, 0);
  laufe(p, 1);
  assert.ok(Math.abs(karton.x - 2) < 0.05 && Math.abs(fass.x + 2) < 0.05 && !karton.wach, 'stehen');
  assert.equal(p.stoss(0, 0.3, 0, 6, 8), 2);
  laufe(p, 0.3);
  assert.ok(karton.x - 2 > (-2 - fass.x) * 1.2, 'der leichte Karton fliegt schneller los');
  laufe(p, 3);
  assert.ok(karton.x > 4, `Karton fliegt weg (x = ${karton.x.toFixed(1)})`);
  assert.ok(fass.x < -2.4, `Fass rollt weg (x = ${fass.x.toFixed(1)})`);
  assert.equal(p.stoss(50, 0, 50, 6, 8), 0, 'zu weit weg: nichts');
  assert.throws(() => p.ding('sofa', 0, 0, 0), /unbekanntes Ding/);
});

test('strahl trifft das nächste lose Ding; treffe stößt es an', () => {
  const p = neu();
  const vorn = p.ding('kiste', 0, 0, -5), hinten = p.ding('kiste', 0, 0, -9);
  const t = p.strahl(0, 0.4, 0, 0, 0, -1, 100);
  assert.equal(t.k, vorn);
  assert.ok(Math.abs(t.t - (5 - DINGE.kiste.hz)) < 0.05, `Entfernung ${t.t.toFixed(2)}`);
  assert.equal(p.strahl(0, 0.4, 0, 0, 0, -1, 3), null, 'zu kurz');
  assert.equal(p.strahl(0, 3, 0, 0, 0, -1, 100), null, 'drüber');
  assert.equal(p.strahl(0, 0.4, 0, 1, 0, 0, 100), null, 'daneben');
  p.treffe(vorn, 14, 0, 0, -1, t.x, t.y, t.z);
  laufe(p, 1.5);
  assert.ok(vorn.z < -5.2, `rutscht nach hinten (z = ${vorn.z.toFixed(2)})`);
  assert.ok(Math.abs(hinten.x) < 0.5);
  // gedrehtes Ding: der Strahl trifft die gedrehte Kante
  const q = neu(), schraeg = q.ding('palette', 0, 0, -4, Math.PI / 2);
  assert.ok(q.strahl(0.55, 0.07, 0, 0, 0, -1, 50) === null, 'um 90° gedreht ist die Palette in x schmaler');
  assert.equal(q.strahl(0.45, 0.07, 0, 0, 0, -1, 50).k, schraeg);
});

test('Sprengfass: hält ein paar Treffer aus, zischt, explodiert und zündet das Nachbarfass', () => {
  const p = neu();
  const a = p.ding('fass', 0, 0, 0), b = p.ding('fass', 2.5, 0, 0), kiste = p.ding('kiste', -3, 0, 0), fern = p.ding('fass', 40, 0, 0);
  p.treffe(a, 14, 1, 0, 0, -0.3, 0.5, 0);
  assert.ok(a.leben > 0 && a.lunte < 0, 'ein Treffer reicht nicht');
  p.treffe(a, 14, 1, 0, 0, -0.3, 0.5, 0);
  assert.equal(a.leben, 0);
  const e = laufe(p, 1.5);
  const bumm = e.filter((x) => x.typ === 'fassBumm');
  assert.deepEqual(bumm.map((x) => x.k), [a, b], 'erst a, dann b');
  assert.ok(e.filter((x) => x.typ === 'fassZischt').length === 2);
  assert.ok(Math.abs(bumm[0].x) < 1.5 && bumm[0].y > 0, 'Ort der Explosion');
  assert.ok(kiste.x < -3.5, 'die Kiste fliegt weg');
  assert.ok(!fern.weg && fern.leben === DINGE.fass.leben, 'das ferne Fass bleibt heil');
  assert.equal(p.dinge.length, 2);
  assert.ok(SPRENG.radius > 5 && SPRENG.schaden > 60);
});

test('Schieber (Held, Roboter, Autos) schieben lose Körper weg, ohne selbst zu weichen', () => {
  const p = neu();
  const karton = p.ding('karton', 0, 0, 0);
  laufe(p, 0.5);
  let x = -3;
  for (let i = 0; i < 120; i++) { x += 4 / 60; p.schiebe([{ x, y: 0.9, z: 0, hx: 0.4, hy: 0.9, hz: 0.4 }], 1 / 60); p.schritt(1 / 60); }
  assert.ok(x > 4.9);
  assert.ok(karton.x > x - 0.2 || Math.abs(karton.z) > 0.4, `der Karton ist aus dem Weg (x = ${karton.x.toFixed(2)}, z = ${karton.z.toFixed(2)})`);
  // verschwindet der Schieber, bleibt nichts im Weg
  p.schiebe([], 1 / 60); p.schritt(1 / 60);
  const t = p.teil(0.2, 0.2, 0.2, x, 2, 0, null, null, null);
  laufe(p, 2);
  assert.ok(t.y < 0.5, 'fällt bis zum Boden');
});

test('leeren nimmt Wracks, Dinge oder beides weg', () => {
  const p = neu();
  p.teil(0.2, 0.2, 0.2, 0, 1, 0, null, null, null); p.ding('tonne', 3, 0, 0); p.ding('huetchen', 4, 0, 0);
  assert.equal(p.lose, 3);
  p.leeren('teile'); assert.equal(p.lose, 2);
  p.leeren(); assert.equal(p.lose, 0);
  assert.deepEqual(p.schritt(0.016), []);
});

test('150 lose Körper kosten wenig Rechenzeit', () => {
  const p = neu({ max: 150 });
  for (let i = 0; i < 90; i++) p.teil(0.25, 0.15, 0.3, (i % 10) * 0.7, 1 + Math.floor(i / 10) * 0.6, 0, null, { x: 0, y: 2, z: 1 }, { x: 1, y: 2, z: 3 });
  for (let i = 0; i < 60; i++) p.ding(i % 2 ? 'fass' : 'kiste', -20 + (i % 12) * 2, 0, 10 + Math.floor(i / 12) * 2);
  const t0 = performance.now();
  laufe(p, 2);
  const ms = (performance.now() - t0) / 120;
  assert.ok(ms < 8, `${ms.toFixed(2)} ms je Runde`);
});
