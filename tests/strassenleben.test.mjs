import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baueGraubox } from '../quelle/lichtgrau.js';
import { planeStrassenleben, BLOCK } from '../quelle/strassenplan.js';
import { abstandZuLinie } from '../quelle/lichthafen.js';

const G = baueGraubox();
const P = planeStrassenleben(G);
const P2 = planeStrassenleben(G);

test('viel Straßenleben, viele Arten, immer gleich', () => {
  assert.ok(P.dinge.length > 1500, `nur ${P.dinge.length}`);
  const arten = new Set(P.dinge.map((d) => d.art));
  for (const a of ['laterne', 'hydrant', 'papierkorb', 'tonnen', 'kisten', 'bank', 'cafe']) assert.ok(arten.has(a), a);
  assert.ok(arten.size >= 15, `nur ${arten.size} Arten`);
  assert.ok(P.dinge.filter((d) => d.art === 'laterne').length > 100);
  assert.ok(P.tauben.length >= 5 && P.markierung.some((m) => m.art === 'zebra') && P.fassade.some((f) => f.art === 'markise'));
  assert.deepEqual(P2.dinge.slice(0, 50), P.dinge.slice(0, 50));
});

test('nichts steht auf der Fahrbahn oder im Haus', () => {
  const strassen = G.teile.filter((t) => t.art === 'strasse');
  const kaesten = G.kaesten.filter((b) => !b.rand && !b.ding);
  let fahr = 0, haus = 0;
  for (const d of P.dinge) {
    if (strassen.some((s) => abstandZuLinie(d, s.punkte) < s.breite / 2 - 0.2)) fahr++;
    if (kaesten.some((b) => { const rx = d.x - b.cx, rz = d.z - b.cz; return Math.abs(rx * b.c + rz * b.s) < b.hw - 0.1 && Math.abs(-rx * b.s + rz * b.c) < b.hd - 0.1; })) haus++;
  }
  assert.equal(fahr, 0, `${fahr} auf Fahrbahn`);
  assert.equal(haus, 0, `${haus} im Haus`);
});

test('Kollision nur für große Dinge, gültige Kästen', () => {
  assert.ok(P.koll.length > 200);
  for (const k of P.koll) {
    assert.ok(BLOCK[k.ding], k.ding);
    assert.ok(k.x0 < k.x1 && k.z0 < k.z1 && k.y1 > 0);
    assert.ok(Math.abs(k.c * k.c + k.s * k.s - 1) < 1e-9);
    assert.ok(k.x0 <= k.cx && k.cx <= k.x1);
  }
});
