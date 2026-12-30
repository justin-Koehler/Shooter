// The streets of the big city as lanes for the traffic (stadtverkehr.js): from verkehrsnetz() to paths. Right-hand traffic, one lane each way.
// kante: a lane between two crossings, its end is the stop line; bogen: a smooth curve through a crossing. No graphics here.
import { mitte } from './brooklynplan.js';
import { strassenHoehe } from './gelaende.js';

export const SPUR = (halb) => (halb >= 8 ? 2.1 : halb >= 6 ? 1.65 : 1.4);          // lane middle from the middle of the street
const HALT = 4.9, WEITER = 7;                                                      // stop line: metres before the cross street (paint in stadtbild.js)

// a path: points every metre or so, with length; s in metres
export class Bahn {
  constructor(P, extra) { this.P = P; this.S = [0]; for (let i = 1; i < P.length; i++) this.S.push(this.S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); this.l = this.S[this.S.length - 1]; this.autos = []; this.raus = []; this.rein = []; Object.assign(this, extra); }
  // → o { x, z, dx, dz }; outside of 0..l it runs straight on
  bei(s, o) {
    const S = this.S, P = this.P; let a = 0, b = S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; }
    const p = P[a], q = P[b], l = S[b] - S[a] || 1, u = (s - S[a]) / l; o.x = p[0] + (q[0] - p[0]) * u; o.z = p[1] + (q[1] - p[1]) * u; o.dx = (q[0] - p[0]) / l; o.dz = (q[1] - p[1]) / l; return o;
  }
}
const weg = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// the street as fine points { x, z, s, dx, dz }; Fulton Avenue swings through the hand-made block
function strasse(st) {
  const Q = []; for (let i = 0; i + 1 < st.punkte.length; i++) { const a = st.punkte[i], b = st.punkte[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l)); for (let k = 0; k < n; k++) Q.push([a[0] + (b[0] - a[0]) * k / n, a[2] + (b[2] - a[2]) * k / n]); }
  const e = st.punkte[st.punkte.length - 1]; Q.push([e[0], e[2]]); if (st.name === 'Fulton Avenue') for (const q of Q) q[0] += mitte(q[1]);
  let s = 0; return Q.map((q, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], l = weg(a, b); if (i) s += weg(q, Q[i - 1]); return { x: q[0], z: q[1], s, dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l }; });
}
const abstand = (L, x, z) => { let d = Infinity; for (let i = 0; i < L.length; i++) d = Math.min(d, Math.hypot(L[i].x - x, L[i].z - z)); return d; };

// cubic curve from the end of one lane to the start of another
function kurve(a, b) {
  const p = a.P[a.P.length - 1], q = b.P[0], o = {}, u = a.bei(a.l, o) && [o.dx, o.dz], v = b.bei(0, o) && [o.dx, o.dz], D = u[0] * v[1] - u[1] * v[0], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), cos = u[0] * v[0] + u[1] * v[1]; let k1 = l / 3, k2 = l / 3;
  if (Math.abs(D) > 0.2) { const t1 = (dx * v[1] - dz * v[0]) / D, t2 = -(dx * u[1] - dz * u[0]) / D, f = 4 / 3 * Math.tan(Math.acos(Math.max(-1, Math.min(1, cos))) / 4) / Math.tan(Math.acos(Math.max(-1, Math.min(1, cos))) / 2); if (t1 > 1 && -t2 > 1) { k1 = t1 * f; k2 = -t2 * f; } }
  const n = Math.max(4, Math.ceil(l * 1.3)), P = []; for (let i = 0; i <= n; i++) { const t = i / n, w = 1 - t, A = w * w * w, B = 3 * w * w * t, C = 3 * w * t * t, E = t * t * t; P.push([0, 1].map((j) => A * p[j] + B * (p[j] + u[j] * k1) + C * (q[j] - v[j] * k2) + E * q[j])); } let R = Infinity;
  for (let i = 1; i + 1 < P.length; i++) { const a1 = Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]), a2 = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]), w = Math.abs(Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1))); if (w > 1e-4) R = Math.min(R, weg(P[i], P[i + 1]) / w); }
  return { P, R, dreh: Math.atan2(D, cos) };   // dreh > 0: to the right
}

// netz: verkehrsnetz(); frei(x, z, r, y): nothing stands there. ampeln: places of painted lights (always a crossing with phases)
export function baueNetz(netz, { frei = () => true, ampeln = [] } = {}) {
  const S = netz.strassen.map((s, nr) => ({ nr, name: s.name, halb: s.halb, schraeg: /Grand|Meridian/.test(s.name), L: strasse(s) }));
  // crossings with the piece of every street that belongs to them
  let K = netz.kreuzungen.map((k) => ({ x: k.x, z: k.z, ampel: k.ampel || ampeln.some(([x, z]) => Math.hypot(x - k.x, z - k.z) < 27), teile: [] }));
  for (const s of S) for (const k of K) {
    let i0 = -1, d = 9; s.L.forEach((q, i) => { const e = Math.hypot(q.x - k.x, q.z - k.z); if (e < d) { d = e; i0 = i; } }); if (i0 < 0) continue; k.teile.push({ s, i0, a: i0, b: i0 });
  }
  for (const k of K) for (const t of k.teile) {
    const andere = k.teile.filter((q) => q !== t), zu = (i, sd) => { const q = t.s.L[i], m = SPUR(t.s.halb); return andere.some(({ s }) => [0, m, m + 1.2].some((e) => abstand(s.L, q.x - q.dz * e * sd, q.z + q.dx * e * sd) < s.halb + (t.s.schraeg ? WEITER : s.schraeg ? 2.2 : HALT))); };
    const plus = t.s.schraeg ? 4 : 0; while (t.b < t.s.L.length - 1 && (zu(t.b, 1) || zu(t.b, -1))) t.b++; while (t.a > 0 && (zu(t.a, 1) || zu(t.a, -1))) t.a--; t.b = Math.min(t.s.L.length - 1, t.b + plus); t.a = Math.max(0, t.a - plus);
  }
  // two crossings that nearly touch are one
  for (let neu = true; neu;) { neu = false; for (const p of K) for (const q of K) { if (p === q || neu) continue; for (const t of p.teile) { const u = q.teile.find((e) => e.s === t.s); if (u && u.i0 > t.i0 && u.a - t.b < 14) { neu = true; K = K.filter((k) => k !== q); p.ampel = p.ampel || q.ampel; p.x = (p.x + q.x) / 2; p.z = (p.z + q.z) / 2; for (const e of q.teile) { const f = p.teile.find((g) => g.s === e.s); if (f) { f.a = Math.min(f.a, e.a); f.b = Math.max(f.b, e.b); } else p.teile.push(e); } break; } } } }
  // lanes between neighbouring crossings, both ways
  let kanten = [];
  for (const s of S) {
    const T = K.flatMap((k) => k.teile.filter((t) => t.s === s).map((t) => ({ k, t }))).sort((p, q) => p.t.i0 - q.t.i0), m = SPUR(s.halb);
    for (let i = 0; i + 1 < T.length; i++) { const A = T[i], B = T[i + 1]; if (B.t.a - A.t.b < 8) continue; const L = s.L.slice(A.t.b, B.t.a + 1);
      for (const r of [1, -1]) { const P = L.map((q) => [q.x - q.dz * m * r, q.z + q.dx * m * r]); if (r < 0) P.reverse(); kanten.push(new Bahn(P, { kante: true, s, r, von: r > 0 ? A.k : B.k, nach: r > 0 ? B.k : A.k, halb: s.halb, vmax: s.halb >= 8 ? 10.5 : s.halb >= 6 ? 10 : 8.8, m })); } }
  }
  for (const e of kanten) for (const g of kanten) if (g.s === e.s && g.von === e.nach && g.nach === e.von) e.gegen = g;
  // what stands on a lane closes it
  const o = {}, versperrt = (b, r, a = 0) => { for (let s = a; s < b.l - a; s += 1) { b.bei(s, o); if (!frei(o.x, o.z, r, strassenHoehe(o.x, o.z))) { b.zu = [+o.x.toFixed(1), +o.z.toFixed(1)]; return true; } } return false; };
  const zu = []; kanten = kanten.filter((e) => !versperrt(e, 1.05) || (zu.push(e), false));
  let boegen = [];
  for (const a of kanten) for (const b of kanten) { if (a.nach !== b.von || b === a.gegen) continue; const c = kurve(a, b); if (c.R < 4.6) continue; const w = Math.abs(c.dreh), g = new Bahn(c.P, { bogen: true, k: a.nach, von: a, nach: b, R: c.R, dreh: c.dreh, art: w < 0.45 ? 0 : c.dreh > 0 ? 1 : -1, halb: Math.min(a.halb, b.halb), vmax: Math.max(3, Math.min(10, Math.sqrt(2.3 * c.R))) }); if (versperrt(g, 1)) { zu.push(g); continue; } boegen.push(g); }
  // only what one can leave again: the largest part in which every lane reaches every other
  const folge = (e, vor) => boegen.filter((g) => (vor ? g.von : g.nach) === e).map((g) => (vor ? g.nach : g.von)), erreicht = (e, vor) => { const da = new Set([e]), L = [e]; while (L.length) for (const n of folge(L.pop(), vor)) if (!da.has(n)) { da.add(n); L.push(n); } return da; };
  let best = new Set(); for (const e of kanten) if (!best.has(e)) { const a = erreicht(e, true), b = erreicht(e, false), T = new Set([...a].filter((q) => b.has(q))); if (T.size > best.size) best = T; }
  kanten = kanten.filter((e) => best.has(e)); boegen = boegen.filter((g) => best.has(g.von) && best.has(g.nach));
  for (const g of boegen) { g.von.raus.push(g); g.raus.push(g.nach); g.nach.rein.push(g); }
  K = K.filter((k) => boegen.some((g) => g.k === k)); K.forEach((k, nr) => { k.nr = nr; k.boegen = boegen.filter((g) => g.k === k); k.drin = []; k.boegen.forEach((g, i) => { g.i = i; }); phasen(k, kanten); konflikte(k); });
  return { kanten, boegen, kreuzungen: K, zu };
}
// streets that run in one direction share a phase
function phasen(k, kanten) {
  k.rein = kanten.filter((e) => e.nach === k); const G = [], o = {}; k.rein.forEach((e) => { e.bei(e.l, o); const a = Math.atan2(o.dz, o.dx); let g = G.find((q) => Math.abs(Math.sin(a - q)) < 0.42); if (g === undefined) G.push(g = a); e.phase = G.indexOf(g); }); k.phasen = G.length; if (G.length < 2) k.ampel = false; k.takt = (Math.abs(k.x * 0.7 + k.z * 1.3) | 0) % 24;
}
// for every pair of curves: how far the one car must have come (its tail) before the other may start
const NAH = 2.75, NAH_LANG = 3.7;   // a bus swings its tail
function konflikte(k) {
  const o = {}, P = k.boegen.map((g) => { const L = []; for (let s = 0; s <= g.l + 4; s += 0.8) { g.bei(s, o); L.push([s, o.x, o.z]); } return L; });
  const T = (nah) => k.boegen.map((a, i) => k.boegen.map((b, j) => { let s = -1; if (i !== j) for (const p of P[i]) for (const q of P[j]) if (Math.abs(p[1] - q[1]) < nah && Math.abs(p[2] - q[2]) < nah && Math.hypot(p[1] - q[1], p[2] - q[2]) < nah) { s = p[0]; break; } return s; }));
  k.konflikt = T(NAH); k.konfliktLang = T(NAH_LANG);
}

// the light for the lanes of one phase: 'gruen' | 'gelb' | 'rot'; three streets share the time
export const GRUEN = 9, GELB = 3, RAEUM = 1.6;
export function licht(k, phase, t) { if (!k.ampel) return 'gruen'; const T = GRUEN + GELB + RAEUM, u = (t + k.takt) % (T * k.phasen), p = Math.floor(u / T); if (p !== phase) return 'rot'; const w = u - p * T; return w < GRUEN ? 'gruen' : w < GRUEN + GELB ? 'gelb' : 'rot'; }
