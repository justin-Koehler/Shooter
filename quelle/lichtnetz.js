// Street network of Lichthafen for the robots (no graphics): the traced streets become a Wegnetz.
// Crossings and T-junctions are found automatically and become nodes, so every street is connected.
import { Wegnetz } from './wegnetz.js';
import { LICHTHAFEN, ort } from './lichthafen.js';

const VERSCHMELZE = 3;      // points closer than this (m) are one node
const ANSCHLUSS = 12;       // a street end this close to another street joins it (T-junction)
const RING = 10, RINGN = 10; // the monument in the middle of the plaza: streets meeting there go round it on a ring

function schnitt(a, b, c, d) {   // segment ab × segment cd → { t, u } or null
  const rx = b.x - a.x, rz = b.z - a.z, sx = d.x - c.x, sz = d.z - c.z, n = rx * sz - rz * sx;
  if (Math.abs(n) < 1e-9) return null;
  const t = ((c.x - a.x) * sz - (c.z - a.z) * sx) / n, u = ((c.x - a.x) * rz - (c.z - a.z) * rx) / n;
  return t >= -1e-9 && t <= 1 + 1e-9 && u >= -1e-9 && u <= 1 + 1e-9 ? { t, u } : null;
}
function fuss(p, a, b) {   // foot of p on segment ab → { t, x, z, d }
  const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz)));
  const x = a.x + dx * t, z = a.z + dz * t;
  return { t, x, z, d: Math.hypot(p.x - x, p.z - z) };
}

let _netz = null;
export function lichtnetz() {
  if (_netz) return _netz;
  const strassen = LICHTHAFEN.strassennetz;
  // per street: list of { s (distance along), x, z }
  const listen = strassen.map((st) => {
    let s = 0;
    return st.punkte.map((p, i) => { if (i) s += Math.hypot(p.x - st.punkte[i - 1].x, p.z - st.punkte[i - 1].z); return { s, x: p.x, z: p.z }; });
  });
  const lage = (si, seg, t) => { const L = listen[si]; return L[seg].s + (L[seg + 1].s - L[seg].s) * t; };
  const dazu = (si, s, x, z) => listen[si].push({ s, x, z });
  for (let i = 0; i < strassen.length; i++) for (let j = i + 1; j < strassen.length; j++) {
    const A = strassen[i].punkte, B = strassen[j].punkte;
    for (let a = 0; a < A.length - 1; a++) for (let b = 0; b < B.length - 1; b++) {
      const h = schnitt(A[a], A[a + 1], B[b], B[b + 1]);
      if (!h) continue;
      const x = A[a].x + (A[a + 1].x - A[a].x) * h.t, z = A[a].z + (A[a + 1].z - A[a].z) * h.t;
      dazu(i, lage(i, a, h.t), x, z); dazu(j, lage(j, b, h.u), x, z);
    }
  }
  // T-junctions: street ends that stop short of (or just past) another street
  for (let i = 0; i < strassen.length; i++) for (const ende of [strassen[i].punkte[0], strassen[i].punkte[strassen[i].punkte.length - 1]]) {
    for (let j = 0; j < strassen.length; j++) {
      if (j === i) continue;
      const B = strassen[j].punkte;
      let best = null, bseg = -1;
      for (let b = 0; b < B.length - 1; b++) { const f = fuss(ende, B[b], B[b + 1]); if (!best || f.d < best.d) { best = f; bseg = b; } }
      if (best && best.d > 0.5 && best.d < ANSCHLUSS) {
        dazu(j, lage(j, bseg, best.t), best.x, best.z);
        const L = listen[i], vorn = ende === strassen[i].punkte[0];
        dazu(i, vorn ? -best.d : L.reduce((m, q) => Math.max(m, q.s), 0) + best.d, best.x, best.z);
      }
    }
  }
  // merge close points into nodes
  const knoten = [];
  const id = (x, z) => {
    for (let n = 0; n < knoten.length; n++) if (Math.hypot(knoten[n][0] - x, knoten[n][1] - z) < VERSCHMELZE) return n;
    knoten.push([x, z]); return knoten.length - 1;
  };
  // ring round the monument: nodes inside it are replaced by the shorter arc between the ring nodes next to their neighbours
  const pl = ort('platz'), ring = [];
  for (let k = 0; k < RINGN; k++) { const a = k / RINGN * Math.PI * 2; knoten.push([pl.x + Math.cos(a) * RING, pl.z + Math.sin(a) * RING]); ring.push(knoten.length - 1); }
  const innen = (n) => Math.hypot(knoten[n][0] - pl.x, knoten[n][1] - pl.z) < RING - 1;
  const amRing = (n) => { const w = Math.atan2(knoten[n][1] - pl.z, knoten[n][0] - pl.x); return ((Math.round(w / (Math.PI * 2) * RINGN) % RINGN) + RINGN) % RINGN; };
  const bogen = (a, b) => { const out = [], vor = (b - a + RINGN) % RINGN, schritt = vor <= RINGN / 2 ? 1 : -1; for (let k = a; ; k = (k + schritt + RINGN) % RINGN) { out.push(ring[k]); if (k === b) break; } return out; };
  const ketten = [];
  for (const L of listen) {
    L.sort((a, b) => a.s - b.s);
    let ids = [];
    for (const p of L) { const n = id(p.x, p.z); if (ids[ids.length - 1] !== n) ids.push(n); }
    const neu = [];
    for (let i = 0; i < ids.length; i++) {
      if (!innen(ids[i])) { neu.push(ids[i]); continue; }
      const vor = neu.length ? neu[neu.length - 1] : null; let j = i; while (j < ids.length && innen(ids[j])) j++;
      const nach = j < ids.length ? ids[j] : null;
      if (vor !== null && nach !== null) neu.push(...bogen(amRing(vor), amRing(nach)));
      else if (vor !== null) neu.push(ring[amRing(vor)]);
      else if (nach !== null) neu.push(ring[amRing(nach)]);
      i = j - 1;
    }
    ids = neu.filter((n, i) => i === 0 || neu[i - 1] !== n);
    if (ids.length > 1) ketten.push(ids.map((n) => 'n' + n).join('-'));
  }
  ketten.push([...ring, ring[0]].map((n) => 'n' + n).join('-'));
  const kn = {};
  const benutzt = new Set(ketten.flatMap((k) => k.split('-')));
  knoten.forEach((p, n) => { if (benutzt.has('n' + n)) kn['n' + n] = p; });
  _netz = new Wegnetz(kn, ketten, 9);
  return _netz;
}
