import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baueGraubox } from '../quelle/lichtgrau.js';
import { gehwege, bordsteine, fahrbahnen, vorplaetze, ohne, inhalt, imVieleck, GEHWEG, STEIN } from '../quelle/bodenplan.js';
import { abstandZuLinie } from '../quelle/lichthafen.js';

const G = baueGraubox();
const strassen = G.teile.filter((t) => t.art === 'strasse');
const rand = (x, z) => Math.min(...strassen.map((s) => abstandZuLinie({ x, z }, s.punkte) - s.breite / 2));
const F = fahrbahnen(G.teile), aufAsphalt = (x, z) => F.some((f) => imVieleck(f, x, z));   // the asphalt as it is drawn
const W = gehwege(G.teile), B = bordsteine(G.teile), V = vorplaetze(G.teile);

test('Vieleck ohne Vieleck: Fläche stimmt, nichts bleibt innen', () => {
  const gross = [[0, 0], [10, 0], [10, 10], [0, 10]], klein = [[4, 4], [6, 4], [6, 6], [4, 6]];
  const rest = ohne(gross, klein);
  assert.ok(Math.abs(rest.reduce((s, p) => s + Math.abs(inhalt(p)), 0) - 96) < 1e-6);
  assert.ok(!rest.some((p) => imVieleck(p, 5, 5)));
  assert.deepEqual(ohne(gross, [[20, 20], [22, 20], [22, 22], [20, 22]]), [gross]);            // apart: untouched
  assert.equal(ohne(klein, gross).length, 0);                                                  // swallowed whole
});

test('Gehwege: liegen neben der Fahrbahn, nie doppelt, Platten laufen am Bordstein entlang', () => {
  assert.ok(W.length > 150, `nur ${W.length}`);
  const flaeche = W.reduce((s, w) => s + Math.abs(inhalt(w.ecken)), 0);
  assert.ok(flaeche > 60000, `nur ${Math.round(flaeche)} m²`);
  for (const w of W) {
    assert.ok(w.ecken.length >= 3 && Math.abs(inhalt(w.ecken)) > 1e-5);
    for (const [, , u, d] of w.ecken) assert.ok(Number.isFinite(u) && d > -0.6 && d < GEHWEG + 2.5, `d = ${d}`);
    const mx = w.ecken.reduce((s, e) => s + e[0], 0) / w.ecken.length, mz = w.ecken.reduce((s, e) => s + e[1], 0) / w.ecken.length;
    assert.ok(!aufAsphalt(mx, mz), `Gehweg auf der Fahrbahn bei ${mx.toFixed(0)}, ${mz.toFixed(0)}`);
  }
  // random spots: at most one piece each
  let s = 5; const zuf = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  let getroffen = 0;
  for (let i = 0; i < 4000; i++) {
    const x = -500 + zuf() * 1100, z = -350 + zuf() * 700;
    const n = W.filter((w) => imVieleck(w.ecken, x, z)).length;
    assert.ok(n <= 1, `${n} Gehwege übereinander bei ${x.toFixed(1)}, ${z.toFixed(1)}`);
    getroffen += n;
  }
  assert.ok(getroffen > 300, `nur ${getroffen} Treffer`);
});

test('Bordsteine: am Rand der Fahrbahn, nicht quer über Kreuzungen, immer gleich', () => {
  assert.ok(B.steine.length > 15000 && B.steine.length < 60000, `${B.steine.length}`);
  assert.deepEqual(bordsteine(G.teile).steine.slice(0, 80), B.steine.slice(0, 80));
  for (const st of B.steine) {
    assert.ok(Math.abs(rand(st.x, st.z)) < 1.2, `Stein ${rand(st.x, st.z).toFixed(2)} m vom Rand`);
    assert.ok(!aufAsphalt(st.x - Math.sin(st.gier) * 0.3, st.z - Math.cos(st.gier) * 0.3), 'Stein mitten auf dem Asphalt');
    assert.ok(st.sx > 0.6 && st.sx < 1.5);
  }
  // the street side of a stone looks at the carriageway
  for (const st of B.steine.filter((_, i) => i % 97 === 0)) assert.ok(rand(st.x + Math.sin(st.gier) * 1.2, st.z + Math.cos(st.gier) * 1.2) < rand(st.x - Math.sin(st.gier) * 1.2, st.z - Math.cos(st.gier) * 1.2));
  assert.ok(B.laeufe.length > 50 && B.laeufe.length < 2500 && B.gullys.length > 200);
  for (const g of B.gullys) assert.ok(rand(g.x, g.z) < 0 && rand(g.x, g.z) > -0.8);
});

test('Vorplatz Wache 9: von der Hauswand bis zum Bordstein, Bordstein abgesenkt, kein Gehweg darunter', () => {
  const v = V.find((q) => q.ort === 'wache9');
  assert.ok(v, 'kein Vorplatz');
  assert.ok(v.k0 - v.z0 > 4 && v.k0 - v.z0 < 20, `Tiefe ${v.k0 - v.z0}`);
  for (const [x, z] of v.ecken) assert.ok(rand(x, z) > STEIN - 0.1);
  const mx = v.ecken.reduce((s, e) => s + e[0], 0) / 4, mz = v.ecken.reduce((s, e) => s + e[1], 0) / 4;
  assert.ok(!W.some((w) => imVieleck(w.ecken, mx, mz)), 'Gehweg unter dem Vorplatz');
  const tief = B.steine.filter((s) => s.art === 'bord_tief');
  assert.ok(tief.length >= 12 && tief.length <= 20, `${tief.length} abgesenkte Steine`);
  for (const s of tief) assert.ok(Math.hypot(s.x - v.h.cx, s.z - v.h.cz) < 30);
});
