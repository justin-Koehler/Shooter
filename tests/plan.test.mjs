import test from 'node:test';
import assert from 'node:assert/strict';
import { P, avX, stZ, bauRect, blockRect, lose, stufe, GRENZE } from '../quelle/plan.js';
import { zufall } from '../quelle/zufall.js';

test('Raster liegt mittig', () => {
  assert.equal(avX(2), 0);
  assert.equal(stZ(2), 0);
  assert.equal(P.TX, 116);
  assert.equal(P.TZ, 77);
  const b = bauRect(0, 0);
  assert.ok(Math.abs((b.x1 - b.x0) - 86) < 1e-9);
  assert.ok(Math.abs((b.z1 - b.z0) - 56) < 1e-9);
});

test('Grundstücke füllen jeden Block lückenlos und ohne Überlappung', () => {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let s = 1; s <= 20; s++) {
    const b = bauRect(i, j), L = lose(i, j, zufall(s * 977 + i * 31 + j));
    let flaeche = 0;
    for (const l of L) {
      assert.ok(l.x1 - l.x0 >= 7 - 1e-6, `zu schmal: ${l.x1 - l.x0}`);
      assert.ok(l.x0 >= b.x0 - 1e-6 && l.x1 <= b.x1 + 1e-6 && l.z0 >= b.z0 - 1e-6 && l.z1 <= b.z1 + 1e-6, 'ragt aus dem Block');
      flaeche += (l.x1 - l.x0) * (l.z1 - l.z0);
    }
    assert.ok(Math.abs(flaeche - 86 * 56) < 0.01, `Fläche ${flaeche}`);
    for (let a = 0; a < L.length; a++) for (let c = a + 1; c < L.length; c++) {
      const ux = Math.min(L[a].x1, L[c].x1) - Math.max(L[a].x0, L[c].x0), uz = Math.min(L[a].z1, L[c].z1) - Math.max(L[a].z0, L[c].z0);
      assert.ok(!(ux > 1e-6 && uz > 1e-6), 'Überlappung');
    }
  }
});

test('Straßenseiten stimmen: Reihe Nord zeigt zur Nordstraße, Ecken zur Avenue', () => {
  const b = bauRect(1, 1);
  for (const l of lose(1, 1, zufall(5))) {
    assert.equal(!!l.s.n, Math.abs(l.z0 - b.z0) < 1e-6);
    assert.equal(!!l.s.s, Math.abs(l.z1 - b.z1) < 1e-6);
    assert.equal(!!l.s.w, Math.abs(l.x0 - b.x0) < 1e-6);
    assert.equal(!!l.s.o, Math.abs(l.x1 - b.x1) < 1e-6);
  }
});

test('Die vier Blöcke am Platz haben einen Turm an der Ecke zur Mitte', () => {
  for (const [i, j] of [[1, 1], [2, 1], [1, 2], [2, 2]]) for (let s = 1; s <= 10; s++) {
    const b = bauRect(i, j), L = lose(i, j, zufall(s));
    const t = L.filter((l) => l.platz);
    assert.equal(t.length, 1);
    assert.equal(t[0].kl, 'turm');
    if (i === 1) assert.ok(Math.abs(t[0].x1 - b.x1) < 1e-6); else assert.ok(Math.abs(t[0].x0 - b.x0) < 1e-6);
  }
});

test('Stufen und Grenze', () => {
  assert.equal(stufe(0, 0), 0); assert.equal(stufe(3, 3), 0);
  assert.equal(stufe(-1, 2), 1); assert.equal(stufe(4, 4), 1);
  assert.equal(stufe(-2, 0), 2); assert.equal(stufe(5, 1), 2);
  const r = blockRect(-1, -1);
  assert.ok(GRENZE.x0 > r.x0 && GRENZE.x0 < r.x1 && GRENZE.z0 > r.z0 && GRENZE.z0 < r.z1);
});
