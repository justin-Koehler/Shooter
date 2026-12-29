// Prüft quelle/autoplan.js: parkende Autos und Verkehrsschleifen in Lighthaven, und den Verkehr auf Pfad-Spuren.
import test from 'node:test';
import assert from 'node:assert/strict';
import { baueGraubox } from '../quelle/lichtgrau.js';
import { planeStrassenleben } from '../quelle/strassenplan.js';
import { planeAutos, ueberlappt, PARK, SPUR } from '../quelle/autoplan.js';
import { LICHTHAFEN, imPolygon, abstandZuLinie } from '../quelle/lichthafen.js';
import { Verkehr, ampelPhase, laengen, projiziere, TYPEN } from '../quelle/verkehr.js';
import { zufall } from '../quelle/zufall.js';
import { MISSIONEN } from '../quelle/kampagne_daten.js';
import { kampagneNachLichthafen } from '../quelle/lichtkampagne.js';

const G = baueGraubox(), leben = planeStrassenleben(G);
const A = planeAutos(G, leben.dinge);
const LEN = Object.fromEntries(TYPEN.map((t) => [t.name, t.len]));
const strasse = (name) => G.teile.find((t) => t.art === 'strasse' && t.name === name);
const rechteck = (p) => ({ cx: p.x, cz: p.z, c: Math.cos(-p.ry), s: Math.sin(-p.ry), hw: LEN[p.typ] / 2, hd: p.typ === 'gelaende' || p.typ === 'transporter' ? 1 : 0.95 });
const R = A.parken.map(rechteck);

test('Parken: viele Autos aller Arten, fest gewürfelt, am Bordstein ihrer Straße', () => {
  assert.ok(A.parken.length > 400 && A.parken.length < 1500, `${A.parken.length} Autos`);
  for (const t of ['limo', 'taxi', 'gelaende', 'transporter', 'polizei']) assert.ok(A.parken.some((p) => p.typ === t), t);
  assert.ok(!A.parken.some((p) => p.typ === 'bus'));
  assert.deepEqual(planeAutos(G, leben.dinge).parken.map((p) => [p.x, p.z]), A.parken.map((p) => [p.x, p.z]));
  for (const p of A.parken) {
    const S = strasse(p.strasse), d = abstandZuLinie(p, S.punkte);
    assert.ok(Math.abs(d - PARK(S.breite)) < 0.35, `${p.strasse}: ${d.toFixed(2)} m von der Mitte`);
    assert.ok(imPolygon(p, LICHTHAFEN.kern));
    assert.ok(p.farbe.length === 3 && p.farbe.every((v) => v >= 0 && v <= 1));
  }
  assert.ok(A.parken.filter((p) => p.strasse === 'Plaza Street').length >= 4, 'auch in der Platzstraße');
});

test('Parken: nichts überlappt, der Platz und die Kreuzungen bleiben frei, Startpunkte der Roboter liegen nicht im Auto', () => {
  const platz = G.teile.find((t) => t.art === 'platz');
  for (let i = 0; i < R.length; i++) {
    for (let j = i + 1; j < R.length; j++) if (Math.abs(R[i].cx - R[j].cx) < 8 && Math.abs(R[i].cz - R[j].cz) < 8) assert.ok(!ueberlappt(R[i], R[j], 0.2), `Autos ${i} und ${j}`);
    assert.ok(Math.hypot(R[i].cx - platz.x, R[i].cz - platz.z) > platz.r + 3);
    for (const b of G.kaesten) if (!b.rand && b.cx !== undefined && b.y0 < 2 && Math.abs(b.cx - R[i].cx) < 30 && Math.abs(b.cz - R[i].cz) < 30) assert.ok(!ueberlappt(R[i], b, 0.3), `Auto ${i} im Kasten ${b.art || ''}`);
    for (const p of G.punkte) {
      const rx = p.x - R[i].cx, rz = p.z - R[i].cz;
      assert.ok(!(Math.abs(rx * R[i].c + rz * R[i].s) < R[i].hw + 0.5 && Math.abs(-rx * R[i].s + rz * R[i].c) < R[i].hd + 0.5), `Startpunkt in Auto ${i}`);
    }
  }
  const strassen = G.teile.filter((t) => t.art === 'strasse');
  for (const p of A.parken) for (const Q of strassen) if (Q.name !== p.strasse) assert.ok(abstandZuLinie(p, Q.punkte) > Q.breite / 2 + 3, `${p.strasse} an ${Q.name}`);
});

test('Spuren: geschlossene Schleifen auf breiten Straßen, die Fahrbahn ist frei von Parkern und Deckung', () => {
  assert.ok(A.spuren.length >= 10, `${A.spuren.length} Schleifen`);
  const hindernisse = G.kaesten.filter((b) => !b.rand && b.cx !== undefined && b.y0 < 2.5);
  for (const s of A.spuren) {
    const P = s.pfad, L = laengen(P), S = strasse(s.name);
    assert.ok(Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 1e-6, 'geschlossen');
    assert.ok(S.breite >= 9.5 && L[L.length - 1] > 120);
    assert.equal(s.halte.length, s.hg.length);
    const halb = s.breit ? 1.45 : 1.0;
    for (let u = 0; u < L[L.length - 1]; u += 1.5) {
      let i = 0; while (L[i + 1] < u) i++;
      const t = (u - L[i]) / (L[i + 1] - L[i] || 1), x = P[i][0] + (P[i + 1][0] - P[i][0]) * t, z = P[i][1] + (P[i + 1][1] - P[i][1]) * t;
      const l = L[i + 1] - L[i] || 1, q = { cx: x, cz: z, c: (P[i + 1][0] - P[i][0]) / l, s: (P[i + 1][1] - P[i][1]) / l, hw: 0.75, hd: halb };
      for (const r of R) if (Math.abs(r.cx - x) < 8 && Math.abs(r.cz - z) < 8) assert.ok(!ueberlappt(q, r, 0.05), `${s.name}: Parker in der Spur bei ${x.toFixed(0)}, ${z.toFixed(0)}`);
      for (const b of hindernisse) if (Math.abs(b.cx - x) < 12 && Math.abs(b.cz - z) < 12) assert.ok(!ueberlappt(q, b, 0), `${s.name}: ${b.art} in der Spur bei ${x.toFixed(0)}, ${z.toFixed(0)}`);
    }
  }
});

test('Spuren: wo zwei Straßen sich kreuzen, haben ihre Haltelinien verschiedene Ampelgruppen', () => {
  let geprueft = 0;
  const vor = (s, L, u) => { let best = null; for (let k = 0; k < s.halte.length; k++) { const d = u - s.halte[k]; if (d > 0 && d < 30 && (!best || d < best.d)) best = { d, g: s.hg[k] }; } return best; };
  for (const a of A.spuren) for (const b of A.spuren) {
    if (a.name >= b.name) continue;
    const La = laengen(a.pfad), Lb = laengen(b.pfad);
    for (let i = 0; i + 1 < a.pfad.length; i++) for (let j = 0; j + 1 < b.pfad.length; j++) {
      const [p, q] = [a.pfad[i], a.pfad[i + 1]], [r, s] = [b.pfad[j], b.pfad[j + 1]];
      const rx = q[0] - p[0], rz = q[1] - p[1], sx = s[0] - r[0], sz = s[1] - r[1], n = rx * sz - rz * sx;
      if (Math.abs(n) < 1e-9) continue;
      const t = ((r[0] - p[0]) * sz - (r[1] - p[1]) * sx) / n, u = ((r[0] - p[0]) * rz - (r[1] - p[1]) * rx) / n;
      if (t < 0 || t > 1 || u < 0 || u > 1) continue;
      const x = p[0] + rx * t, z = p[1] + rz * t;
      const ha = vor(a, La, projiziere(a.pfad, La, x, z).u), hb = vor(b, Lb, projiziere(b.pfad, Lb, x, z).u);
      if (!ha || !hb) continue;
      assert.notEqual(ha.g, hb.g, `${a.name} × ${b.name} bei ${x.toFixed(0)}, ${z.toFixed(0)}`);
      geprueft++;
    }
  }
  assert.ok(geprueft > 40, `${geprueft} Kreuzungen geprüft`);
});

test('Kampagne: kein Start, Ziel, Fundstück oder Kampfplatz liegt in einem parkenden Auto', () => {
  const orte = [];
  for (const m of kampagneNachLichthafen(structuredClone(MISSIONEN), G.punkte)) {
    if (!m.innen && m.start) orte.push(m.start);
    for (const s of m.schritte) orte.push(...(s.ort ? [s.ort] : []), ...(s.orte || []), ...(s.punkte || []).map((p) => p.ort), ...(s.masten || []), ...(s.typ === 'streife' ? s.wachen : []).flatMap((w) => w.weg));
  }
  const flach = orte.filter((o) => Array.isArray(o) && o.length === 2);
  assert.ok(flach.length > 140, `${flach.length} Orte`);
  for (const [x, z] of flach) for (const r of R) {
    const rx = x - r.cx, rz = z - r.cz;
    assert.ok(Math.abs(rx * r.c + rz * r.s) > r.hw + 0.5 || Math.abs(-rx * r.s + rz * r.c) > r.hd + 0.5, `${x}, ${z} im Auto`);
  }
});

test('Verkehr in Lighthaven: zwei Minuten ohne Überlappung, alle Orte endlich; Räumen leert die Straßen', () => {
  const V = new Verkehr(A.spuren, zufall(9), { dichte: 1 });
  assert.ok(V.autos.length > 120, `${V.autos.length} Autos`);
  for (let t = 0; t < 120; t += 0.1) V.schritt(0.1, ampelPhase(t), [{ x: -12, z: 40 }]);
  for (const s of V.spuren) {
    const L = s.liste.filter((c) => !c.weg).sort((p, q) => p.u - q.u);
    for (let i = 0; i + 1 < L.length; i++) assert.ok(L[i + 1].u - L[i].u >= (L[i].len + L[i + 1].len) / 2 - 0.05, `${s.name}: Autos überlappen`);
  }
  for (const c of V.autos) { const o = V.ort(c); assert.ok(Number.isFinite(o.x + o.z + o.dx + o.dz) && Math.abs(Math.hypot(o.dx, o.dz) - 1) < 1e-6); }
  assert.ok(V.autos.some((c) => c.v > 5), 'es fährt');
  V.raeumen = true;
  for (let t = 0; t < 600; t += 0.2) V.schritt(0.2, ampelPhase(t));
  assert.ok(V.autos.every((c) => c.weg), `${V.autos.filter((c) => !c.weg).length} noch da`);
  V.fuellen();
  assert.ok(V.autos.every((c) => !c.weg));
});

test('Pfad-Spur: im Kreis, langsam in der Wende, Halt bei Rot der eigenen Gruppe', () => {
  const spur = { pfad: [[0, 0], [100, 0], [102, 2], [100, 4], [0, 4], [-2, 2], [0, 0]], halte: [60], hg: ['ns'], kurven: [[99, 105, 3]], vmax: 10, breit: false };
  const V = new Verkehr([spur], zufall(1), { dichte: 0 });
  const c = V.setze(0, 10, 'limo', 4.6); c.v = 10;
  for (let t = 0; t < 10; t += 0.05) V.schritt(0.05, { ns: 'rot', ow: 'gruen' });
  assert.ok(c.u + 2.3 <= 60 + 1e-6 && c.u + 2.3 > 57, `hält vor der Linie: ${c.u.toFixed(2)}`);
  for (let t = 0; t < 4; t += 0.05) V.schritt(0.05, { ns: 'gruen', ow: 'rot' });
  let langsam = Infinity;
  for (let t = 0; t < 20; t += 0.05) { V.schritt(0.05, { ns: 'gruen', ow: 'rot' }); if (c.u > 100 && c.u < 104) langsam = Math.min(langsam, c.v); }
  assert.ok(langsam <= 3.01, `Wende mit ${langsam.toFixed(1)} m/s`);
  const o = V.ort(c); assert.ok(o.z > 2 || c.u < 30, 'fährt auf der Gegenseite oder schon die nächste Runde');
});
