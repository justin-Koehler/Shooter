// The lie of the land of the big city: The Heights is a hill west of Station Street, everything else is level. Pure numbers.
// Streets run evenly between their crossings; a block is one terrace on its own height, with walls, steps and ramps to the street.
export const GEH = 4, BORDSTEIN = 0.14;
const profil = (P) => (t) => { if (t <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (t <= P[i][0]) { const [a, u] = P[i - 1], [b, v] = P[i]; return u + (v - u) * (t - a) / (b - a); } return P[P.length - 1][1]; };
const WATER = [[-430, 5], [-393, 4.5], [-375, 4.5], [-279, 0]], ORANGE = [[-430, 15], [-393, 14.5], [-351, 14.5], [-279, 8.4], [-261, 8.4], [-206, 4], [-154, 4], [-99, 0]];
const water = profil(WATER), orange = profil(ORANGE);
export const HUEGEL = { x0: -430, x1: -99, z0: -51, z1: 106 };
// height of the carriageway at (x, z): cross streets first, everything between them follows the streets that climb
export function strassenHoehe(x, z) {
  if (x >= HUEGEL.x1 || z <= HUEGEL.z0 || z >= HUEGEL.z1) return 0;
  if (z <= -31) return water(x); if (z > 27 && z < 45) return orange(x);
  // streets that climb run at one height across: take the profile at their middle
  const m = x < -369 && z < 36 ? -384 : x < -279 && z > 36 ? -360 : x < -261 ? -270 : -180, w = water(m), o = orange(m); return z <= 27 ? w + (o - w) * (z + 31) / 58 : o * (106 - z) / 61;
}
// lines where the slope changes: surfaces are cut there
export const BRUCH_X = [-393, -375, -369, -351, -279, -261, -206, -154, -99], BRUCH_Z = [-51, -31, 27, 45, 106];

// --- convex polygons [[x, z] …], order: south-west, south-east, north-east, north-west (the front of side i looks outward)
export const flaeche = (P) => { let a = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(a) / 2; };
// the part of P where n·p <= d
export function schneide(P, nx, nz, d) {
  const L = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = p[0] * nx + p[1] * nz - d, b = q[0] * nx + q[1] * nz - d; if (a <= 1e-9) L.push(p); if ((a < -1e-9 && b > 1e-9) || (a > 1e-9 && b < -1e-9)) { const t = a / (a - b); L.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } });
  return L.length > 2 && flaeche(L) > 0.01 ? L : null;
}
export const seiten = (P) => P.map((p, i) => { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / l, dz = (q[1] - p[1]) / l; return { a: p, b: q, l, dx, dz, nx: -dz, nz: dx, w: Math.atan2(-dz, dx) }; });   // w: rotation.y of a front on this side
// A minus the convex B: convex pieces
export function ohneStueck(A, B) { const L = []; let r = A; for (const s of seiten(B)) { const d = s.a[0] * s.nx + s.a[1] * s.nz, aussen = schneide(r, -s.nx, -s.nz, -d); if (aussen) L.push(aussen); r = schneide(r, s.nx, s.nz, d); if (!r) return [A]; } return L; }
export const versetzt = (P, d) => { const S = seiten(P); return S.map((s, i) => { const v = S[(i + S.length - 1) % S.length], c1 = v.a[0] * v.nx + v.a[1] * v.nz + d(v), c2 = s.a[0] * s.nx + s.a[1] * s.nz + d(s), D = v.nx * s.nz - v.nz * s.nx; return Math.abs(D) < 1e-6 ? [s.a[0] + s.nx * d(s), s.a[1] + s.nz * d(s)] : [(c1 * s.nz - c2 * v.nz) / D, (v.nx * c2 - s.nx * c1) / D]; }); };
export const drin = (P, x, z, r = 0) => seiten(P).every((s) => (x - s.a[0]) * s.nx + (z - s.a[1]) * s.nz <= r);
// P in pieces on which the height is even
export function stuecke(P) {
  let L = [P]; const x0 = Math.min(...P.map((p) => p[0])), z0 = Math.min(...P.map((p) => p[1])), z1 = Math.max(...P.map((p) => p[1])); if (x0 >= -99 || z0 >= 106 || z1 <= -51) return L;
  for (const [B, i] of [[BRUCH_X, 0], [BRUCH_Z, 1]]) for (const v of B) L = L.flatMap((q) => [schneide(q, i ? 0 : 1, i ? 1 : 0, v), schneide(q, i ? 0 : -1, i ? -1 : 0, -v)].filter(Boolean)); return L;
}
