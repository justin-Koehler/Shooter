import { test } from 'node:test';
import assert from 'node:assert/strict';
import { neuerCode, sauberCode, Nachlauf } from '../quelle/netz.js';

test('Code: fünf gut lesbare Zeichen', () => {
  for (let i = 0; i < 50; i++) { const c = neuerCode(); assert.match(c, /^[A-HJ-NP-Z2-9]{5}$/); }
});
test('Code: Eingabe wird gesäubert', () => {
  assert.equal(sauberCode(' ab-c d7 '), 'ABCD7');
  assert.equal(sauberCode('x0o1i'), 'X');
});
test('Nachlauf: spielt 100 ms später zwischen zwei Proben', () => {
  const n = new Nachlauf(0.1);
  assert.equal(n.bei(1), null);
  n.dazu(1.0, { x: 0, gier: 3.1 }); n.dazu(1.1, { x: 10, gier: -3.1 });
  const p = n.bei(1.15);
  assert.ok(Math.abs(p.x - 5) < 1e-9);
  assert.ok(Math.abs(Math.abs(p.gier) - Math.PI) < 0.05, 'Gier dreht den kurzen Weg');
  assert.equal(n.bei(5).x, 10);
});

test('Netz lokal: Gast tritt mit Code bei, Nachrichten gehen hin und her', async () => {
  const { Netz } = await import('../quelle/netz.js');
  const a = new Netz('lokal'), b = new Netz('lokal');
  const code = await a.gastgeber();
  const kam = [];
  a.an('p', (m) => kam.push(m));
  await b.beitreten(code.toLowerCase());
  assert.ok(a.offen || await new Promise((r) => setTimeout(() => r(a.offen), 50)));
  b.sende('p', { x: 3 });
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(kam[0].x, 3);
  let zu = false; a.an('zu', () => { zu = true; });
  b.zu(); await new Promise((r) => setTimeout(r, 50));
  assert.ok(zu, 'Wirt merkt, dass der Gast weg ist');
  a.zu();
});
