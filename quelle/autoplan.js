// Cars of Lighthaven without graphics: parking spots along the kerbs and traffic lanes for verkehr.js.
// Streets are cut at the plaza and the city edge into pieces. On every piece cars park on both sides; a piece wide
// enough for two lanes also becomes one closed traffic loop (out on the right, U-turn, back, U-turn), so no car ever
// pops in or out of view. Fixed seed: co-op clients get the same cover.
import { LICHTHAFEN as L, imPolygon, abstandZuLinie } from './lichthafen.js';
import { TYPEN, laengen, projiziere } from './verkehr.js';
import { zufall } from './zufall.js';

export const AUTOFARBEN = ['#b3262a', '#1f3f73', '#e9e4d6', '#1a1b1e', '#2f6b4f', '#d98c1f', '#5aa0c8', '#6e1f3a', '#8a8f96', '#c8b98e', '#2b8a8a', '#f2f2ee'];
export const LIEFERFARBEN = ['#f0f0ee', '#e8c020', '#7a4a2a', '#2a5a9a', '#c8302a'];
export const FARBE = { taxi: '#f2b70a', polizei: '#f4f4f2', bus: '#f2f2f0' };
const LEN = Object.fromEntries(TYPEN.map((t) => [t.name, t.len]));
const BREITE = { transporter: 2.0, gelaende: 2.0 };     // body width (mirrors stick out a little)
export const ZWEISPURIG = 9.5;                         // carriageway from which a street gets traffic
export const SPUR = (breite) => (breite >= 11 ? 1.7 : 1.4);   // lane centre from the street centre line
export const PARK = (breite) => breite / 2 - 1.1;           // parked car centre from the street centre line
const WENDE = 10;                                      // segments of a U-turn

// sRGB hex -> linear [r, g, b] (what THREE.Color holds)
export const linear = (hex) => [1, 3, 5].map((k) => { const c = parseInt(hex.slice(k, k + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });

// a coarse grid for fast neighbour queries
class Gitter {
  constructor(z) { this.z = z; this.m = new Map(); }
  _k(i, j) { return i * 100003 + j; }
  dazu(o, x0, z0, x1, z1) {
    const Z = this.z;
    for (let i = Math.floor(x0 / Z); i <= Math.floor(x1 / Z); i++) for (let j = Math.floor(z0 / Z); j <= Math.floor(z1 / Z); j++) {
      const k = this._k(i, j); if (!this.m.has(k)) this.m.set(k, []); this.m.get(k).push(o);
    }
  }
  bei(x0, z0, x1, z1, fn) {
    const Z = this.z;
    for (let i = Math.floor(x0 / Z); i <= Math.floor(x1 / Z); i++) for (let j = Math.floor(z0 / Z); j <= Math.floor(z1 / Z); j++) for (const o of this.m.get(this._k(i, j)) || []) if (fn(o)) return true;
    return false;
  }
}

// oriented rectangles { cx, cz, c, s (unit length axis), hw (half length), hd (half width) }: overlap test (separating axes)
export function ueberlappt(a, b, rand = 0) {
  for (const [ax, az] of [[a.c, a.s], [-a.s, a.c], [b.c, b.s], [-b.s, b.c]]) {
    const ra = a.hw * Math.abs(a.c * ax + a.s * az) + a.hd * Math.abs(-a.s * ax + a.c * az);
    const rb = b.hw * Math.abs(b.c * ax + b.s * az) + b.hd * Math.abs(-b.s * ax + b.c * az);
    if (Math.abs((b.cx - a.cx) * ax + (b.cz - a.cz) * az) > ra + rb + rand) return false;
  }
  return true;
}
const alsRechteck = (b) => (b.cx !== undefined ? b : { cx: (b.x0 + b.x1) / 2, cz: (b.z0 + b.z1) / 2, c: 1, s: 0, hw: (b.x1 - b.x0) / 2, hd: (b.z1 - b.z0) / 2 });

// a street polyline cut into pieces where ok(p) holds (sampled every metre); vertices are kept
function stuecke(punkte, ok) {
  const out = [];
  let lauf = null;
  const zu = () => { if (lauf && lauf.length > 1) out.push(lauf); lauf = null; };
  for (let i = 0; i + 1 < punkte.length; i++) {
    const A = punkte[i], B = punkte[i + 1], l = Math.hypot(B.x - A.x, B.z - A.z), n = Math.max(1, Math.ceil(l));
    for (let k = i === 0 ? 0 : 1; k <= n; k++) {
      const p = { x: A.x + (B.x - A.x) * k / n, z: A.z + (B.z - A.z) * k / n, ecke: k === 0 || k === n };
      if (!ok(p)) { zu(); continue; }
      if (!lauf) { lauf = [p]; continue; }
      if (lauf.length > 1 && !lauf[lauf.length - 1].ecke) lauf[lauf.length - 1] = p;   // the open end moves on
      else lauf.push(p);
    }
  }
  zu();
  return out.map((s) => s.map(({ x, z }) => ({ x, z })));
}
const lang = (P) => P.slice(1).reduce((a, p, i) => a + Math.hypot(p.x - P[i].x, p.z - P[i].z), 0);

// polyline shifted sideways by off (to the right of the direction of travel for off > 0), mitred at the corners
function versetzt(P, off) {
  const n = P.length, seg = [];
  for (let i = 0; i + 1 < n; i++) { const l = Math.hypot(P[i + 1].x - P[i].x, P[i + 1].z - P[i].z) || 1; seg.push([-(P[i + 1].z - P[i].z) / l, (P[i + 1].x - P[i].x) / l]); }
  return P.map((p, i) => {
    const a = seg[Math.max(0, i - 1)], b = seg[Math.min(n - 2, i)];
    let mx = a[0] + b[0], mz = a[1] + b[1]; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
    const c = Math.max(0.5, mx * b[0] + mz * b[1]);
    return [p.x + mx / c * off, p.z + mz / c * off];
  });
}
// U-turn round M from the right lane (off) to the left one, bulging along (tx, tz) out to rho: a wide balloon, not a spin
function wende(M, tx, tz, off, rho) {
  const out = [];
  for (let k = 1; k < WENDE; k++) {
    const a = Math.PI * k / WENDE, r = off + (rho - off) * Math.sin(a), c = Math.cos(a) * r, s = Math.sin(a) * r;
    out.push([M.x - tz * c + tx * s, M.z + tx * c + tz * s]);
  }
  return out;
}
function schnitt(a, b, c, d) {
  const rx = b.x - a.x, rz = b.z - a.z, sx = d.x - c.x, sz = d.z - c.z, n = rx * sz - rz * sx;
  if (Math.abs(n) < 1e-9) return null;
  const t = ((c.x - a.x) * sz - (c.z - a.z) * sx) / n, u = ((c.x - a.x) * rz - (c.z - a.z) * rx) / n;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? { x: a.x + rx * t, z: a.z + rz * t } : null;
}
const verlaengert = (P, e) => {   // ends pushed out by e metres (T-junctions count as crossings)
  const a = P[0], b = P[1], y = P[P.length - 1], x = P[P.length - 2], la = Math.hypot(b.x - a.x, b.z - a.z) || 1, ly = Math.hypot(y.x - x.x, y.z - x.z) || 1;
  return [{ x: a.x - (b.x - a.x) / la * e, z: a.z - (b.z - a.z) / la * e }, ...P.slice(1, -1), { x: y.x + (y.x - x.x) / ly * e, z: y.z + (y.z - x.z) / ly * e }];
};

// One traffic loop for a street piece P (already oriented: it starts at the far end, away from the plaza).
function schleife(S, P, strassen) {
  const off = SPUR(S.breite), rho = Math.min(S.breite / 2 - 1.3, off + 2.5), n = P.length, E = P[n - 1], A = P[0];
  const te = [(E.x - P[n - 2].x), (E.z - P[n - 2].z)], ta = [(P[1].x - A.x), (P[1].z - A.z)];
  const le = Math.hypot(...te), la = Math.hypot(...ta);
  const hin = versetzt(P, off), zurueck = versetzt([...P].reverse(), off);
  const wE = wende(E, te[0] / le, te[1] / le, off, rho), wA = wende(A, -ta[0] / la, -ta[1] / la, off, rho);
  const pfad = [...hin, ...wE, ...zurueck, ...wA, hin[0]];
  const Lp = laengen(pfad), ub = Lp[Lp.length - 1], uw = laengen(hin).pop(), uz = uw + laengen([hin[n - 1], ...wE, zurueck[0]]).pop();
  const halte = [], hg = [];
  for (const Q of strassen) {
    if (Q === S) continue;
    const QP = verlaengert(Q.punkte, 8);
    for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < QP.length; j++) {
      const X = schnitt(P[i], P[i + 1], QP[j], QP[j + 1]);
      if (!X) continue;
      const l = Math.hypot(P[i + 1].x - P[i].x, P[i + 1].z - P[i].z), tx = (P[i + 1].x - P[i].x) / l, tz = (P[i + 1].z - P[i].z) / l;
      const lq = Math.hypot(QP[j + 1].x - QP[j].x, QP[j + 1].z - QP[j].z), qx = (QP[j + 1].x - QP[j].x) / lq;
      const g = Math.abs(tx) >= Math.abs(qx) ? 'ow' : 'ns', a = Q.breite / 2 + 4;
      for (const sg of [1, -1]) {   // stop line before the zebra, on the way out (1) and back (-1)
        const q = projiziere(pfad, Lp, X.x - tx * a * sg - tz * off * sg, X.z - tz * a * sg + tx * off * sg);
        if (Math.abs(q.quer) < 0.5) { halte.push(q.u); hg.push(g); }
      }
    }
  }
  return { pfad, halte, hg, kurven: [[uw - 1, uz, 3.2], [ub - (uz - uw) - 1, ub, 3.2]], vmax: S.breite >= 11 ? 10 : 8.5, breit: S.breite >= 11, name: S.name };
}

// G: baueGraubox(); dinge: the street life plan's things (bus stops and hydrants keep a gap)
export function planeAutos(G, dinge = [], o = {}) {
  const r = zufall(o.saat ?? 4711);
  const strassen = G.teile.filter((t) => t.art === 'strasse'), platz = G.teile.find((t) => t.art === 'platz');
  const nahPlatz = (p, m) => platz && Math.hypot(p.x - platz.x, p.z - platz.z) < platz.r + m;
  const ort = (k) => L.orte.find((q) => q.key === k);
  const wache = G.teile.find((t) => t.art === 'haus' && t.ort === 'wache9');
  const kaesten = new Gitter(16), punkte = new Gitter(8), autos = new Gitter(8), lass = new Gitter(16);
  for (const b of G.kaesten) if (!b.rand) kaesten.dazu(alsRechteck(b), b.x0, b.z0, b.x1, b.z1);
  for (const p of G.punkte || []) punkte.dazu(p, p.x, p.z, p.x, p.z);
  for (const d of dinge) if (d.art === 'bushalt' || d.art === 'hydrant') lass.dazu(d, d.x, d.z, d.x, d.z);
  const parken = [], spuren = [];

  const typFuer = (x, z) => {
    const nah = (k, R) => { const q = ort(k); return q && Math.hypot(q.x - x, q.z - z) < R; };
    if (nah('praesidium', 50) && r.p(0.55)) return 'polizei';
    if (nah('zentralstation', 70) && r.p(0.45)) return 'taxi';
    if (nah('containerhof', 90) && r.p(0.5)) return 'transporter';
    return r.w(['limo', 'limo', 'limo', 'limo', 'gelaende', 'gelaende', 'taxi', 'transporter', 'limo', 'gelaende', 'transporter', 'polizei'].slice(0, r.p(0.3) ? 12 : 11));
  };
  const frei = (S, R, len) => {
    const ecken = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => ({ x: R.cx + R.c * R.hw * a - R.s * R.hd * b, z: R.cz + R.s * R.hw * a + R.c * R.hd * b }));
    if (!ecken.every((p) => imPolygon(p, L.kern)) || nahPlatz({ x: R.cx, z: R.cz }, 3 + len / 2)) return false;
    for (const Q of strassen) if (Q !== S && abstandZuLinie({ x: R.cx, z: R.cz }, Q.punkte) < Q.breite / 2 + 4.2 + len / 2) return false;
    if (wache) {   // Station 9: the gates and the forecourt stay clear
      const c = Math.cos(wache.dreh || 0), s = Math.sin(wache.dreh || 0), rx = R.cx - wache.cx, rz = R.cz - wache.cz, lx = rx * c + rz * s, lz = -rx * s + rz * c;
      if (Math.abs(lx) < wache.w / 2 + 5 && lz > -wache.d / 2 && lz < wache.d / 2 + 30) return false;
    }
    const x0 = Math.min(...ecken.map((p) => p.x)), x1 = Math.max(...ecken.map((p) => p.x)), z0 = Math.min(...ecken.map((p) => p.z)), z1 = Math.max(...ecken.map((p) => p.z));
    if (kaesten.bei(x0 - 1, z0 - 1, x1 + 1, z1 + 1, (b) => ueberlappt(R, b, 0.4))) return false;
    if (autos.bei(x0 - 1, z0 - 1, x1 + 1, z1 + 1, (b) => ueberlappt(R, b, 0.3))) return false;
    if (lass.bei(R.cx - 9, R.cz - 9, R.cx + 9, R.cz + 9, (d) => Math.hypot(d.x - R.cx, d.z - R.cz) < (d.art === 'bushalt' ? 8 : 3))) return false;
    // robot start points (lichtgrau.js) must not end up inside a car
    return !punkte.bei(x0 - 1, z0 - 1, x1 + 1, z1 + 1, (p) => { const rx = p.x - R.cx, rz = p.z - R.cz; return Math.abs(rx * R.c + rz * R.s) < R.hw + 0.7 && Math.abs(-rx * R.s + rz * R.c) < R.hd + 0.7; });
  };

  const belegt = o.belegt ?? 0.5;   // the same on every quality tier: parked cars are cover
  const wenden = [];                 // U-turn centres: no parking there
  for (const S of strassen) {
    const teile = stuecke(S.punkte, (p) => imPolygon(p, L.kern) && !nahPlatz(p, 6));
    for (const P of teile) {
      // traffic: wide enough for two lanes beside the parked cars; the ends keep clear of crossing streets.
      // Lighthouse Way (the old diagonal) stays quiet: it meets other streets three at a time, two light phases can't serve that.
      if (S.breite < ZWEISPURIG || S.name === 'Lighthouse Way') continue;
      const imAnderen = (p) => strassen.some((Q) => Q !== S && abstandZuLinie(p, Q.punkte) < Q.breite / 2 + 6);
      const kuerze = (K) => {   // pull the start back until it is clear of the crossing street
        while (K.length > 1 && imAnderen(K[0])) { K[0] = schritt(K[0], K[1], 2); if (Math.hypot(K[1].x - K[0].x, K[1].z - K[0].z) < 2.5) K.shift(); }
        return K;
      };
      const kappe = (K, d) => {   // and room for the U-turn balloon on the asphalt
        while (K.length > 1 && d > 0) { const l = Math.hypot(K[1].x - K[0].x, K[1].z - K[0].z); if (l > d + 2.5) { K[0] = schritt(K[0], K[1], d); break; } d -= l; K.shift(); }
        return K;
      };
      const rand = Math.min(S.breite / 2 - 1.3, SPUR(S.breite) + 2.5) + 1;
      const Q = kappe(kuerze(kappe(kuerze(P.map((p) => ({ ...p }))), rand).reverse()), rand).reverse();
      if (Q.length < 2 || lang(Q) < 60) continue;
      if (platz && Math.hypot(Q[0].x - platz.x, Q[0].z - platz.z) < Math.hypot(Q[Q.length - 1].x - platz.x, Q[Q.length - 1].z - platz.z)) Q.reverse();
      spuren.push(schleife(S, Q, strassen));
      wenden.push(Q[0], Q[Q.length - 1]);
    }
    // parking: both kerbs, cars face the way traffic goes on that side
    for (const P of teile) for (const sg of [1, -1]) {
      const off = sg * PARK(S.breite);
      for (let i = 0; i + 1 < P.length; i++) {
        const A = P[i], B = P[i + 1], l = Math.hypot(B.x - A.x, B.z - A.z), tx = (B.x - A.x) / l, tz = (B.z - A.z) / l;
        let u = 2.5 + r.b(0, 3);
        for (;;) {
          const x = A.x + tx * u, z = A.z + tz * u, typ = typFuer(x, z), len = LEN[typ];
          if (u + len > l - 2.5) break;
          const m = u + len / 2, hx = tx * sg, hz = tz * sg;
          const R = { cx: A.x + tx * m - tz * off, cz: A.z + tz * m + tx * off, c: hx, s: hz, hw: len / 2, hd: (BREITE[typ] || 1.9) / 2 };
          if (r.p(belegt) && !wenden.some((w) => Math.hypot(w.x - R.cx, w.z - R.cz) < len / 2 + 4.6) && frei(S, R, len)) {
            autos.dazu(R, R.cx - len / 2, R.cz - len / 2, R.cx + len / 2, R.cz + len / 2);
            const f = FARBE[typ] || (typ === 'transporter' ? r.w(LIEFERFARBEN) : r.w(AUTOFARBEN));
            parken.push({ typ, x: R.cx, z: R.cz, ry: Math.atan2(-hz, hx) + r.b(-0.025, 0.025), farbe: linear(f), laengs: Math.abs(hx) > 0.5, strasse: S.name });
          }
          u += len + r.b(0.7, 2.2);
        }
      }
    }
  }
  return { parken, spuren };
}
const schritt = (p, q, d) => { const l = Math.hypot(q.x - p.x, q.z - p.z) || 1; return { x: p.x + (q.x - p.x) / l * d, z: p.z + (q.z - p.z) / l * d }; };
