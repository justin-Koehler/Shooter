import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zufall } from '../quelle/zufall.js';
import { Raum } from '../quelle/kollision.js';
import { avX, stZ } from '../quelle/plan.js';
import { Schlacht, ARTEN } from '../quelle/gegner.js';

const held = (x, z) => ({ x, y: 0, z, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true });
function lauf(s, sp, sek, je, dt = 1 / 30) {
  const alle = [];
  for (let t = 0; t < sek; t += dt) { const e = s.schritt(dt, sp, null); for (const x of e) alle.push(x); if (je && je(t, e) === false) break; }
  return alle;
}

test('Läufer rückt auf der Straße an und eröffnet das Feuer', () => {
  const s = new Schlacht(new Raum([]), zufall(1));
  const sp = held(avX(2), stZ(2) + 10);
  const g = s.setze('laeufer', avX(2), stZ(2) + 75);
  const e = lauf(s, sp, 30);
  assert.ok(e.some((x) => x.typ === 'schuss'), 'kein Schuss gefallen');
  assert.ok(Math.hypot(g.k.x - sp.x, g.k.z - sp.z) < ARTEN.laeufer.reichweite, 'nicht herangekommen');
});

test('Schüsse treffen einen stehenden Helden, aber nicht durch eine Wand', () => {
  const frei = new Schlacht(new Raum([]), zufall(2));
  const sp = held(avX(2), stZ(2));
  frei.setze('laeufer', avX(2), stZ(2) + 18);
  const e = lauf(frei, sp, 20);
  const schaden = e.filter((x) => x.typ === 'spielerTreffer').reduce((a, x) => a + x.schaden, 0);
  assert.ok(schaden > 0, 'kein Treffer in 20 s');
  assert.ok(schaden < 400, 'zu tödlich: ' + schaden);

  const wand = new Raum([{ x0: avX(2) - 12, x1: avX(2) + 12, z0: stZ(2) + 8, z1: stZ(2) + 9, y0: 0, y1: 20 }]);
  const zu = new Schlacht(wand, zufall(2));
  const g = zu.setze('laeufer', avX(2), stZ(2) + 18);
  g.fest = true;   // bleibt stehen (Test)
  const e2 = lauf(zu, sp, 10);
  assert.equal(e2.filter((x) => x.typ === 'spielerTreffer').length, 0);
  assert.equal(e2.filter((x) => x.typ === 'schuss').length, 0, 'schießt ohne Sicht');
});

test('ein Geschoss endet an der Wand', () => {
  const wand = new Raum([{ x0: -5, x1: 5, z0: 4, z1: 5, y0: 0, y1: 10 }]);
  const s = new Schlacht(wand, zufall(3));
  s.geschosse.push({ x: 0, y: 1.2, z: 12, vx: 0, vy: 0, vz: -40, schaden: 10, rest: 3 });
  const e = lauf(s, held(0, 0), 1);
  assert.equal(s.geschosse.length, 0);
  assert.ok(e.some((x) => x.typ === 'einschlag'));
  assert.ok(!e.some((x) => x.typ === 'spielerTreffer'));
});

test('der Strahl des Helden trifft Roboter; Kopftreffer zählen mehr', () => {
  const s = new Schlacht(new Raum([]), zufall(4));
  const g = s.setze('laeufer', 0, 20); g.zustand = 'jagt'; g.k.y = 0;
  const t = s.strahl(0, 1.0, 0, 0, 0, 1, 100);
  assert.equal(t.g, g);
  assert.ok(Math.abs(t.t - (20 - ARTEN.laeufer.r * 1.1)) < 0.2, 't = ' + t.t);
  assert.ok(!t.kopf);
  assert.equal(s.strahl(0, 3.5, 0, 0, 0, 1, 100), null, 'über den Kopf hinweg');
  assert.equal(s.strahl(0, 1.0, 0, 1, 0, 0, 100), null, 'daneben');
  const k = s.strahl(0, ARTEN.laeufer.h * 0.9, 0, 0, 0, 1, 100);
  assert.ok(k.kopf);
  g.ruestung = 0;
  const vor = g.leben;
  s.treffe(g, 10, false); const koerper = vor - g.leben;
  s.treffe(g, 10, true); const kopf = vor - koerper - g.leben;
  assert.ok(kopf > koerper);
});

test('tödlicher Treffer: Ereignis und der Roboter ist weg', () => {
  const s = new Schlacht(new Raum([]), zufall(5));
  const g = s.setze('spaeher', 5, 5);
  s.treffe(g, 9999, false);
  const e = s.schritt(1 / 30, held(0, 0), null);
  assert.ok(e.some((x) => x.typ === 'tot' && x.g === g));
  assert.equal(s.gegner.length, 0);
});

test('Brecher kommt heran und schlägt zu, wenn du nah bist', () => {
  const s = new Schlacht(new Raum([]), zufall(6));
  const sp = held(avX(2), stZ(2));
  const g = s.setze('brecher', avX(2), stZ(2) + 40);
  let treffer = 0;
  lauf(s, sp, 25, (t, e) => { treffer += e.filter((x) => x.typ === 'spielerTreffer').length; });
  assert.ok(treffer > 0, 'schlägt zu');
});

test('Späher bleibt in der Luft und schießt', () => {
  const s = new Schlacht(new Raum([]), zufall(7));
  const sp = held(avX(2), stZ(2));
  const g = s.setze('spaeher', avX(2), stZ(2) + 30);
  let tief = 99;
  const e = lauf(s, sp, 15, () => { tief = Math.min(tief, g.k.y); });
  assert.ok(tief > 3, 'sinkt auf ' + tief);
  assert.ok(e.some((x) => x.typ === 'schuss'));
});

test('Koloss: Treffer in den Kern zählen deutlich mehr; Stampfen trifft nur am Boden', () => {
  const s = new Schlacht(new Raum([]), zufall(8));
  const g = s.setze('koloss', 0, 30); g.zustand = 'jagt'; g.k.y = 0; g.gier = 0;   // schaut nach −z, zum Helden
  const kern = s.strahl(0, ARTEN.koloss.h * 0.66, 0, 0, 0, 1, 100);
  assert.ok(kern && kern.kern, 'Kern nicht getroffen');
  const vor = g.leben; s.treffe(g, 10, false, false); const a = vor - g.leben; s.treffe(g, 10, false, true); const b = vor - a - g.leben;
  assert.ok(b >= a * 2);
  const s2 = new Schlacht(new Raum([]), zufall(9));
  s2.setze('koloss', 0, 4);
  const amBoden = lauf(s2, held(0, 0), 8).filter((x) => x.typ === 'spielerTreffer' && x.art === 'stampf').length;
  assert.ok(amBoden > 0, 'kein Stampfen');
  const s3 = new Schlacht(new Raum([]), zufall(9));
  s3.setze('koloss', 0, 4);
  const luft = held(0, 0); luft.y = 1.2; luft.boden = false;
  assert.equal(lauf(s3, luft, 8).filter((x) => x.typ === 'spielerTreffer' && x.art === 'stampf').length, 0);
});

test('viele Roboter und große Zeitschritte: alles bleibt endlich und sie stehen nicht ineinander', () => {
  const s = new Schlacht(new Raum([]), zufall(10));
  const sp = held(avX(2), stZ(2));
  for (let k = 0; k < 14; k++) s.setze(k % 3 ? 'laeufer' : 'brecher', avX(2) + (k % 4), stZ(2) + 30 + k * 0.2);
  lauf(s, sp, 12, null, 0.1);
  for (const g of s.gegner) assert.ok(Number.isFinite(g.k.x + g.k.y + g.k.z));
  let eng = 0;
  for (const a of s.gegner) for (const b of s.gegner) if (a !== b && Math.hypot(a.k.x - b.k.x, a.k.z - b.k.z) < (a.a.r + b.a.r) * 0.5) eng++;
  assert.equal(eng, 0, 'Roboter stehen ineinander');
});

test('Friedlich (ruht): kein Schuss, bis man ihn trifft; dann wehren sich auch die daneben', () => {
  const s = new Schlacht(new Raum([]), zufall(3));
  const sp = held(avX(2), stZ(2));
  const a = s.setze('trooper', avX(2), stZ(2) + 14), b = s.setze('trooper', avX(2) + 3, stZ(2) + 16), fern = s.setze('trooper', avX(2), stZ(2) + 90);
  for (const g of [a, b, fern]) { g.ruht = true; g.zustand = 'jagt'; }
  const ruhe = lauf(s, sp, 15);
  assert.ok(!ruhe.some((x) => x.typ === 'schuss' || x.typ === 'spielerTreffer'), 'greift ohne Anlass an');
  s.treffe(a, 5, false, false);
  lauf(s, sp, 0.2);
  assert.ok(!a.ruht && !b.ruht && a.gereizt, 'bleibt friedlich, obwohl getroffen');
  assert.ok(fern.ruht, 'der weit entfernte weiß davon nichts');
});
