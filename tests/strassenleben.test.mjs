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

test('Vorplatz der modellierten Wache 9 bleibt frei, keine Markise an ihr', async () => {
  const { MODELLIERT } = await import('../quelle/strassenplan.js');
  const h = G.teile.find((t) => t.ort === 'wache9'), m = MODELLIERT.wache9, c = Math.cos(h.dreh), s = Math.sin(h.dreh);
  const drin = (p) => { const rx = p.x - h.cx, rz = p.z - h.cz, lx = rx * c + rz * s, lz = -rx * s + rz * c; return Math.abs(lx) < h.w / 2 + m.rand && lz > -h.d / 2 - m.rand && lz < h.d / 2 + m.vorn; };
  assert.equal(P.dinge.filter((d) => d.art !== 'laterne' && drin(d)).length, 0);
  assert.equal(P.koll.filter((k) => drin({ x: k.cx, z: k.cz })).length, 0);
  assert.equal(P.fassade.filter((f) => Math.hypot(f.x - h.cx, f.z - h.cz) < 6).length, 0);
});

test('Bildschirme hängen in der ganzen Stadt an Hauswänden zur Straße, mit Abstand', () => {
  const S = P.fassade.filter((f) => f.art === 'schirm');
  assert.ok(S.length >= 60, `nur ${S.length} Bildschirme`);
  const strassen = G.teile.filter((t) => t.art === 'strasse');
  for (const s of S) {
    assert.ok(s.y >= 5 && s.y + s.hoch < 9.5 && Math.abs(Math.hypot(s.nx, s.nz) - 1) < 1e-6);
    assert.ok(strassen.some((q) => abstandZuLinie({ x: s.x + s.nx * 3, z: s.z + s.nz * 3 }, q.punkte) < q.breite / 2 + 12), 'Bildschirm zeigt nicht zur Straße');
  }
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) assert.ok(Math.hypot(S[i].x - S[j].x, S[i].z - S[j].z) >= 36);
  // from most street lamps one is near
  const lampen = P.dinge.filter((d) => d.art === 'laterne' && !d.platz);
  const nah = lampen.filter((l) => S.some((s) => Math.hypot(s.x - l.x, s.z - l.z) < 110)).length;
  assert.ok(nah / lampen.length > 0.75, `nur ${(nah / lampen.length * 100).toFixed(0)} % der Laternen haben einen Bildschirm in der Nähe`);
  assert.deepEqual(P2.fassade.filter((f) => f.art === 'schirm').slice(0, 20), S.slice(0, 20));
});
