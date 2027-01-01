// Brooklyn: the high way as plain data: roofs, stairs, footbridge, platform, open train. The picture is in brooklynobenbild.js
// and is drawn from the same parts, so what one sees is what one stands on.
import { schraegerKasten } from './kollision.js';
import { KARTE } from './stadtplan.js';
import { HAEUSER, HB, H0, HS, BORD, lage, anLinie } from './brooklynplan.js';

// What stands on the roofs one can walk on, in the space of the house (u along the front, v out of it, so v is negative here).
// haube: shed, left end; schlot: chimney; rohr: pipes; tank/antenne/platten: overrides; luecke: gaps in the parapets
// (l and r along v, h along u); board: u of the big poster's middle. dach() in brooklynhaus.js reads the same numbers.
export const DACH = {
  bodega: { haube: 8.4, schlot: [2.3, -9.6], rohr: [[12.7, -8.4], [3.9, -8.2]], luecke: { r: [[-5.95, -4.1]], h: [[5.0, 6.5]] } },
  buch: { haube: 3.0, schlot: [1.6, -9.3], rohr: [[12.6, -5.6], [7.4, -13]], tank: 10, platten: 3.0, antenne: [1.2, -12.6], luecke: { l: [[-6.05, -4.1]], r: [[-3.7, -2.1]] } },
  schmal: { haube: 3.6, schlot: [10.9, -2.6], rohr: [[8.4, -2.2], [8.2, -13]], antenne: [11.4, -6.4], luecke: { l: [[-12.6, -10.75], [-5.5, -2.0]], r: [[-12.95, -10.95]] } },
  friseur: { haube: 9.2, schlot: [6.6, -13.1], rohr: [[13.2, -8.2], [2.0, -8.0]], board: 0.52, luecke: { h: [[0, 4.3]], l: [[-14, -12.6]], lichter: [0, 1] } },
};
export const dachHoehe = (h) => H0 + h.n * HS + 0.35;

export const STEIG = 8.2;                                  // platform and floor of the train
export const PLATTFORM = { z0: 46, z1: 30.6, q0: 3.62, q1: 8.0, dach: 11.15 };
export const WAGEN_O = { z: 50.8, q: 2, l: 8, b: 1.45, rechts: [[5.1, 6.6], [-0.75, 0.75], [-6.6, -5.1]], links: [[-0.75, 0.75], [-6.6, -5.1]] };   // open car: middle, half length, half width, doors
export const KLETTER = { q0: 5.6, q1: 7.2, y: 2.4, mauer: 56, fuss: 53.6, stufen: 19, wrack: 57.6 };   // offsets right of the line, z of wall, stair foot and the wreck of the mission
export const GLEIS = { sued: 64, nord: -8.6 };              // gate and wreck close the track here
const BR = { u: 2.9, z: -2.6, halb: 0.95, stufen: 11, lauf: 0.42 };

const haus = (id) => HAEUSER.find((h) => h.id === id);
const rahmen = (id) => { const h = haus(id); return { x: h.x, z: h.z, a: lage(h).a }; };
// a frame moved and turned inside another one: x = u along (cos a, -sin a), z = v along (sin a, cos a), as Form.in()
export const versetzt = (F, u, v, da = 0) => { const c = Math.cos(F.a), s = Math.sin(F.a); return { x: F.x + u * c + v * s, z: F.z - u * s + v * c, a: F.a + da }; };
export const gleis = (z) => { const o = anLinie(z); return { x: o.x, z: o.z, a: o.a }; };   // u north along the line, v to its right
const sehne = (za, zb) => { const a = anLinie(za), b = anLinie(zb), l = Math.hypot(b.x - a.x, b.z - a.z); return { F: { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, a: Math.atan2(a.z - b.z, b.x - a.x) }, l: l / 2 }; };

let _t = null;
// all parts: { F, u0, u1, v0, v1, y0, y1, art, ex }. art says how it is drawn; 'nur' is a box for something drawn elsewhere, ex === null is picture only
export function teile() {
  if (_t) return _t; const T = _t = [];
  const dazu = (F, u0, u1, v0, v1, y0, y1, art = 'nur', ex = {}) => { const t = { F, u0, u1, v0, v1, y0, y1, art, ex }; T.push(t); return t; };
  const GIT = { gitter: true, art: 'stahl' }, TRITT = { tritt: true, art: 'stahl', hochpunkt: true };
  // railing along u at v (or across, along v at u): slopes with ya -> yb
  const gel = (F, u0, u1, v, ya, yb = ya, farbe = 0) => { T.push({ F, u0, u1, v0: v, v1: v, ya, yb, art: 'gel', farbe, ex: null }); const n = ya === yb ? 1 : Math.max(1, Math.round((u1 - u0) / 1.2)); for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n, y = [ya + (yb - ya) * i / n, ya + (yb - ya) * (i + 1) / n]; dazu(F, a, b, v - 0.04, v + 0.04, Math.min(...y) - 0.05, Math.max(...y) + 1.05, 'nur', GIT); } };
  const quer = (F, u, v0, v1, y, farbe = 0) => gel(versetzt(F, u, v0, -Math.PI / 2), 0, v1 - v0, 0, y, y, farbe);
  // flight: n rises from y0 to y1, treads from u on, each lauf long (its sign is the way up); seiten: v of the railings
  const lauf = (F, u, d, v0, v1, y0, y1, n, seiten, farbe = 0) => {
    for (let i = 0; i < n - 1; i++) { const y = y0 + (y1 - y0) * (i + 1) / n, a = u + i * d; dazu(F, Math.min(a, a + d), Math.max(a, a + d), v0, v1, y - 0.3, y, 'stufe', TRITT); }
    const e = u + (n - 1) * d, st = (y1 - y0) / n; T.push({ F, u0: u, u1: e, v0, v1, ya: y0 + st * 0.5, yb: y1 - st * 0.5, art: 'wange', farbe, ex: null });
    for (const v of seiten) { const w = Array.isArray(v), [a, b, ya, yb] = d > 0 ? [u, e, y0 + st, y1] : [e, u, y1, y0 + st]; gel(F, a, b, w ? v[0] : v, ya, yb, w ? -1 : farbe); } return e;
  };
  const blech = (F, u0, u1, v0, v1, y, art = 'blech') => dazu(F, u0, u1, v0, v1, y - 0.14, y, art, TRITT);

  // --- roofs: parapets with gaps, cornice, what stands on them
  for (const [id, D] of Object.entries(DACH)) {
    const h = haus(id), F = rahmen(id), y = dachHoehe(h), w = h.w, d = h.d, b = (u0, u1, v0, v1, o, ex = {}, u = -0.1) => dazu(F, u0, u1, v0, v1, y + u, y + o, 'nur', { art: 'ziegel', ...ex });
    const rest = (a, e, L = []) => { const o = []; let p = a; for (const [q, r] of [...L].sort((m, n) => m[0] - n[0])) { if (q - p > 0.05) o.push([p, q]); p = Math.max(p, r); } if (e - p > 0.05) o.push([p, e]); return o; };
    for (const [p, q] of rest(-d, 0, D.luecke.l)) b(-0.05, 0.37, p, q, 0.93); for (const [p, q] of rest(-d, 0, D.luecke.r)) b(w - 0.37, w + 0.05, p, q, 0.93); for (const [p, q] of rest(0, w, D.luecke.h)) b(p, q, -d - 0.05, -d + 0.37, 0.93);
    b(0, w, -0.6, 0.45, 0.81, {}, -0.4);                   // cornice
    b(D.haube - 0.15, D.haube + 2.75, -d + 0.85, -d + 4.15, 2.7); b(D.schlot[0] - 0.55, D.schlot[0] + 0.55, D.schlot[1] - 0.45, D.schlot[1] + 0.45, 2.1);
    for (const [u, v] of D.rohr) b(u - 0.14, u + 0.14, v - 0.14, v + 0.14, 1.3, { art: 'stahl' });
    if (h.terrasse) {
      b(1, w - 1, -6.4, -1, 0.13, { tritt: true, art: 'holz' });
      for (const k of [0.3, 0.68]) { b(w * k - 0.4, w * k + 0.4, -3.6, -2.8, 0.91, { art: 'holz' }); }
      for (let i = 0; i < 5; i++) { const u = 1.4 + i * (w - 2.8) / 4; b(u - 0.4, u + 0.4, -1.65, -1.0, 1.15, { art: 'holz' }); }
    } else {
      const u = w * 0.72, v = -d * 0.62; b(u - 0.9, u + 0.9, v - 0.6, v + 0.6, 1.3, { art: 'stahl' }); b(u + 0.9, u + 2.4, v - 0.2, v + 0.2, 0.75, { art: 'stahl' });
      const p = D.platten || 1.8; b(p - 0.85, p + 4.65, -d / 2 - 1.55, -d / 2 - 0.45, 0.95, { art: 'glas' }); b(p - 0.85, p + 4.65, -d / 2 + 0.45, -d / 2 + 1.55, 0.95, { art: 'glas' });
      b(D.antenne[0] - 0.06, D.antenne[0] + 0.06, D.antenne[1] - 0.06, D.antenne[1] + 0.06, 4.4, { art: 'stahl' });
    }
    if (D.tank) { b(D.tank - 1.42, D.tank + 1.42, -d * 0.42 - 1.42, -d * 0.42 + 1.42, 3.1, { art: 'stahl' }); b(D.tank - 1.9, D.tank + 1.9, -d * 0.42 - 1.9, -d * 0.42 + 1.9, 7.2, { art: 'holz' }, 3.1); }
    if (id === 'bodega' || id === 'buch') { const u = id === 'buch' ? 12.6 : 13; b(u - 0.06, u + 0.06, -0.86, -0.74, 5.4, { art: 'stahl' }); }
    if (D.board) {   // the billboard on the barber's roof: posts, board, stays
      const m = w * D.board; for (const k of [-4.2, -1.4, 1.4, 4.2]) { b(m + k - 0.08, m + k + 0.08, -5.48, -5.32, 1.35, { art: 'stahl' }); b(m + k - 0.08, m + k + 0.08, -7.6, -7.0, 1.7, { art: 'stahl' }); } b(m - 5.12, m + 5.12, -5.45, -5.1, 7, { art: 'stahl' }, 1.33);
      b(w * 0.4, w * 0.6, -1.75, -1, 0.97, { art: 'holz' });   // the party's table
    }
  }
  const B = rahmen('buch'), O = rahmen('bodega'), M = rahmen('musik'), hB = dachHoehe(haus('buch')) + 0.25, hO = dachHoehe(haus('bodega')) + 0.25, hS = dachHoehe(haus('schmal')) + 0.25, hR = dachHoehe(haus('friseur')) + 0.25;   // sills: a quarter metre over the roofs
  // --- switchback stairs behind the comics shop (up to the coffee house) and behind the bodega: four flights, landings at both ends
  const turm = (F, u, d, v, y, zu) => {   // u: foot, d: way of the first flight, v: wall (the stair stands in front of it, towards -v)
    const V = [v - 0.08, v - 1.4, v - 1.46, v - 2.78], h = (y - BORD) / 4, s = Math.sign(d); let a = u;
    for (let i = 0; i < 4; i++) {
      const innen = i % 2, r = i % 2 ? -d : d, e = lauf(F, a, r, innen ? V[1] : V[3], innen ? V[0] : V[2], BORD + h * i, BORD + h * (i + 1), 9, innen ? [V[1] + 0.03] : [V[3], [V[2] - 0.03]]);   // [v]: a railing whose twin on the other flight is drawn
      const k = Math.sign(r), Y = BORD + h * (i + 1), p = [e, e + k * 1.4]; blech(F, Math.min(...p), Math.max(...p), i === 3 ? V[1] - 0.06 : V[3], V[0], Y); if (i < 3) { quer(F, e + k * 1.37, V[3], V[0], Y); gel(F, Math.min(...p), Math.max(...p), V[3], Y); } else zu(Math.min(...p), Math.max(...p), V, Y, s); a = e;
    }
    for (const q of [u + s * 0.0, u + 8 * d]) for (const w of [V[3] + 0.06, V[0] - 0.06]) dazu(F, q - 0.08, q + 0.08, w - 0.08, w + 0.08, 0.31, w > V[1] || q !== u ? y - (q === u ? 0 : h) - 0.1 : y - 2 * h - 0.1, 'pfosten', { art: 'stahl', stahl: true });   // from 0.31 m on: no painted contact shadow for a thin post
  };
  turm(B, 12.5, -0.42, -14, hS, (a, b, V, y) => {         // the way on: over the gap to the roof of the coffee house
    blech(B, b, 16.75, -15.75, V[0], y); gel(B, a, 16.0, -15.72, y); gel(B, 14.25, 15.9, V[0], y); quer(B, a, -15.72, V[1], y); });
  turm(O, 5.06, -0.42, -13, hO, (a, b, V, y) => { gel(O, a, b, V[1] - 0.06, y); quer(O, b - 0.03, V[1] - 0.06, V[0], y); blech(O, a, b, -13.1, -12.55, y); });
  // --- comics down to the coffee house: along the wall; the wedge between both houses gets a lid where nobody fits through
  { const F = versetzt(B, 14.3, -3.7, Math.PI / 2); blech(F, -1.6, 0, -0.55, 1.45, hB); quer(F, -1.57, 0.1, 1.45, hB); gel(F, -1.57, 0, 1.42, hB); lauf(versetzt(F, 8 * 0.42, 0), 0, -0.42, 0, 1.45, hS, hB, 9, [1.42]); blech(F, 8 * 0.42, 8 * 0.42 + 1.7, 0, 2.3, hS); quer(F, 8 * 0.42 + 1.67, 0, 0.95, hS); blech(F, -0.5, 8 * 0.42, -0.1, 0.95, hS, 'deckel'); }
  // --- comics to bodega over the passage
  { blech(O, 17.7, 19.5, -5.85, -4.2, hB); lauf(O, 17.7 - 8 * 0.42, 0.42, -5.85, -4.2, hO, hB, 9, [-5.82, -4.23]); blech(O, 13.35, 17.7 - 8 * 0.42, -5.85, -4.2, hO); for (const v of [-5.82, -4.23]) { gel(O, 17.7, 18.85, v, hB); gel(O, 13.9, 14.34, v, hO); } T.push({ F: O, u0: 13.9, u1: 18.9, v0: -5.85, v1: -4.2, ya: hO, yb: hB, art: 'sprengwerk', ex: null }); }
  // --- catwalk on the back wall of the record shop: coffee house -> barber
  { const v0 = -15.75, v1 = -14.1, e = 5.6 + 8 * 0.42; blech(M, 2.5, 5.6, v0, v1, hS); lauf(M, e, -0.42, v0, v1, hR, hS, 9, [v0 + 0.03]); blech(M, e, 15.3, v0, v1, hR); gel(M, 4.0, 5.6, v0 + 0.03, hS); gel(M, e, 15.0, v0 + 0.03, hR); T.push({ F: M, u0: 4.2, u1: 11, v0, v1, ys: [[4.4, hS], [6.9, hS - 1.2], [9.2, hR], [11, hR]], art: 'konsole', ex: null }); }
  dazu(rahmen('friseur'), haus('friseur').w, haus('friseur').w + 0.95, -10.4, -0.4, hR - 0.1, hR + 0.1, 'deckel', TRITT);   // lid on the slit to the corner house
  // --- footbridge over Fulton Avenue
  { const A = versetzt(rahmen('friseur'), BR.u, 0), g = gleis(BR.z), E = versetzt(g, 0, -(HB.halb + 0.72)), L = Math.hypot(E.x - A.x, E.z - A.z), F = { x: A.x, z: A.z, a: Math.atan2(A.z - E.z, E.x - A.x) }, y = hR + 0.62, b = BR.halb, e = L - (BR.stufen - 1) * BR.lauf;
    T.bruecke = { F, L, y, e, b }; dazu(F, -1.3, -0.85, -b, b, y - 0.67, y - 0.37, 'stufe', TRITT); blech(F, -0.85, e, -b, b, y, 'bohle');
    lauf(F, L, -BR.lauf, -b, b, HB.geh, y, BR.stufen, [-b, b], 1);
    const voll = [[3.2, 5.6], [10.4, 12.8]], s = [-0.4, ...voll.flat(), e]; for (const v of [-b, b]) { for (let i = 0; i < s.length; i += 2) gel(F, s[i], s[i + 1], v, y, y, 1); for (const [p, q] of voll) dazu(F, p, q, v - 0.05, v + 0.05, y - 0.1, y + 1.15, 'voll', { art: 'stahl', stahl: true, deckung: true }); }
    for (const u of [0.5, e]) for (const v of [-b - 0.1, b + 0.1]) dazu(F, u - 0.09, u + 0.09, v - 0.09, v + 0.09, y - 0.3, y + 2.75, 'portal', { art: 'stahl', stahl: true }); }
  // --- the track: side boards and railings between gate and wreck, open where bridge and platform join
  const P = PLATTFORM;
  for (let z = GLEIS.sued; z > GLEIS.nord - 0.5; z -= 2.6) { const { F, l } = sehne(z, z - 2.6), m = z - 1.3; for (const s of [-1, 1]) { const q = s > 0 ? [HB.halb - 0.2, HB.halb + 0.78] : [-HB.halb - 0.78, -HB.halb + 0.2]; if (s < 0 || m < P.z1 || m > P.z0) dazu(F, -l - 0.12, l + 0.12, ...q, HB.geh - 0.2, HB.geh, 'nur', TRITT); if (zaun(m, s)) dazu(F, -l - 0.03, l + 0.03, s * 5.05 - 0.05, s * 5.05 + 0.05, HB.geh, HB.deck + 1.14, 'nur', GIT); } }
  if (!KARTE.gross) {   // on the big map the line is open and trains run (hochbahn.js): no gate, no wreck, nothing on the rails
  dazu(gleis(GLEIS.sued), -0.25, 0.25, -5.15, 5.15, HB.geh, HB.geh + 4.6, 'tor', { art: 'stahl', stahl: true });
  dazu(gleis(GLEIS.nord), -0.3, 0.3, -5.15, 5.15, HB.geh, HB.geh + 3.3, 'wrack', { art: 'stahl', stahl: true });
  // cover on the track [z, right of the line, length, width, height, kind]
  for (const [z, q, l, b, h, art] of [[24.5, -2.1, 2.4, 1.3, 1.15, 'draisine'], [16, 2.3, 1.7, 1.1, 1.2, 'trommel'], [7, -2.4, 2.8, 1.0, 1.1, 'schwellen'], [36.5, -2.6, 2.6, 1.0, 1.15, 'schwellen'], [55, -3.0, 1.2, 0.8, 1.5, 'schrank'], [1.6, 3.0, 1.1, 0.8, 1.5, 'schrank']]) dazu(gleis(z), -l / 2, l / 2, q - b / 2, q + b / 2, HB.geh - 0.17, HB.geh + h, art, { art: art === 'schwellen' ? 'holz' : 'stahl', deckung: true });
  }
  // --- platform, canopy, benches, stair tower
  for (let i = 0; i < 5; i++) { const n = (P.z0 - P.z1) / 5, { F, l } = sehne(P.z0 - i * n, P.z0 - (i + 1) * n); dazu(F, -l - (i ? 0.1 : 0), l + (i < 4 ? 0.1 : 0), P.q0, P.q1, STEIG - 0.32, STEIG, 'steig', TRITT); dazu(F, -l, l, 5.0, 8.2, P.dach, P.dach + 0.2, 'nur', { art: 'stahl' }); T.push({ F, u0: -l - 0.05, u1: l + 0.05, v0: 5.0, v1: 8.2, y0: P.dach, y1: P.dach + 0.2, art: 'daecher', ex: null, i }); }
  const G = gleis(38.2), y4 = BORD + (STEIG - BORD) / 2, o = -2.2, t = 0.4;
  T.turm = { F: G, u: o, y: y4 };
  lauf(G, o, t, 9.56, 10.96, BORD, y4, 10, [9.56, 10.96], 1); blech(G, o + 9 * t, o + 9 * t + 1.4, 8.1, 10.96, y4); quer(G, o + 9 * t + 1.37, 8.1, 10.96, y4, 1); gel(G, o + 9 * t, o + 9 * t + 1.4, 10.96, y4, y4, 1); gel(G, o + 9 * t, o + 9 * t + 1.4, 8.1, y4, y4, 1);
  lauf(G, o + 9 * t, -t, 8.1, 9.5, y4, STEIG, 10, [8.1, 9.5], 1); blech(G, o - 1.45, o, 7.7, 9.5, STEIG); quer(G, o - 1.42, 8.0, 9.5, STEIG, 1); gel(G, o - 1.42, o, 9.5, STEIG, STEIG, 1);
  for (const [u, q, y] of [[o + 9 * t + 1.3, 10.86, y4], [o + 9 * t + 1.3, 8.2, STEIG], [o - 1.35, 9.4, STEIG], [o, 9.53, STEIG], [o + 9 * t, 10.86, y4]]) dazu(G, u - 0.09, u + 0.09, q - 0.09, q + 0.09, 0.31, y - 0.14, 'pfosten', { art: 'stahl', stahl: true });
  { const g = (a, b) => { const { F, l } = sehne(a, b); gel(F, -l, l, 7.95, STEIG, STEIG, 1); }; g(46, 43.1); g(39.55, 36); g(36, 33.3); g(33.3, 30.6); quer(gleis(30.6), 0.03, 5.05, 7.95, STEIG, 1); quer(gleis(46), -0.03, 5.05, KLETTER.q0, STEIG, 1); quer(gleis(46), -0.03, KLETTER.q1, 7.95, STEIG, 1); }
  // --- the second way up, south of the platform: low wall, maintenance walkway, service stair
  { const G = gleis(PLATTFORM.z0), K = KLETTER, u = (z) => PLATTFORM.z0 - z, st = (STEIG - K.y) / K.stufen;
    dazu(G, u(K.mauer + 0.6), u(K.mauer), K.q0 - 0.3, K.q1 + 0.3, 0, K.y, 'mauer', { art: 'ziegel' });
    blech(G, u(K.mauer), u(K.fuss), K.q0, K.q1, K.y); for (const v of [K.q0, K.q1]) gel(G, u(K.mauer), u(K.fuss), v, K.y, K.y, 1);
    const e = lauf(G, u(K.fuss), (-u(K.fuss) - 0.4) / (K.stufen - 1), K.q0, K.q1, K.y, STEIG, K.stufen, [K.q0, K.q1], 1); blech(G, e, 0.05, K.q0, K.q1, STEIG);
    for (const [z, y] of [[K.mauer - 0.2, K.y], [K.fuss, K.y], [PLATTFORM.z0 + 3.2, K.y + st * 11]]) for (const v of [K.q0 + 0.1, K.q1 - 0.1]) dazu(G, u(z) - 0.08, u(z) + 0.08, v - 0.08, v + 0.08, 0.31, y - 0.35, 'pfosten', { art: 'stahl', stahl: true }); }
  for (const z of [44.6, 40.4, 36.2, 32]) dazu(gleis(z), -0.11, 0.11, 6.75, 6.97, STEIG, P.dach, 'saeule', { art: 'stahl', stahl: true });
  for (const z of [45.2, 31.4]) dazu(gleis(z), -0.2, 0.2, 7.3, 7.7, 0, STEIG - 0.3, 'fuss', { art: 'stahl', stahl: true });
  for (const z of [37.6, 33.8]) dazu(gleis(z), -0.95, 0.95, 7.25, 7.8, STEIG, STEIG + 0.5, 'bank', { art: 'holz' });
  dazu(gleis(44.6), -0.45, 0.45, 7.1, 7.75, STEIG, STEIG + 1.9, 'automat', { art: 'stahl', deckung: true });
  // --- the open car: floor, walls with doors, window band, roof, seats
  if (!KARTE.gross) { const W = WAGEN_O, F = versetzt(gleis(W.z), 0, W.q), l = W.l, b = W.b, S = { art: 'stahl', stahl: true }; T.wagen = F;
    dazu(F, -l, l, -b, b, HB.geh - 0.05, STEIG, 'nur', TRITT); dazu(F, -l, l, -b, b, STEIG + 2.35, STEIG + 2.7, 'nur', S);
    for (const [v0, v1, tueren, i] of [[b - 0.13, b, W.rechts, 1], [-b, -b + 0.13, W.links, -1]]) { let p = -l; const st = [...tueren].sort((m, n) => m[0] - n[0]); for (const [a, e] of [...st, [l, l]]) { dazu(F, p, a, v0, v1, STEIG, STEIG + 0.95, 'nur', S); dazu(F, p, a, v0 + 0.03, v1 - 0.03, STEIG + 0.95, STEIG + 2.05, 'nur', { art: 'glas', glas: true }); const s0 = p + (p > -l ? 0.2 : 0.3), s1 = a - (a < l ? 0.2 : 0.3); if (s1 - s0 > 0.8) dazu(F, s0, s1, i > 0 ? b - 0.63 : -b + 0.13, i > 0 ? b - 0.13 : -b + 0.63, STEIG, STEIG + 0.45, 'sitz', { art: 'holz' }).seite = i; p = e; } }
    for (const u of [-l, l - 0.13]) dazu(F, u, u + 0.13, -b, b, STEIG, STEIG + 2.4, 'nur', S); }
  // --- places to find: garden behind the tank of the comics shop, camp behind the barber's poster
  { const R = rahmen('friseur'), m = haus('friseur').w * DACH.friseur.board, yB = hB - 0.25, yR = hR - 0.25, H = { art: 'holz' };
    for (const [u0, u1, v0, v1] of [[6.4, 8.6, -12.2, -11.2], [12.7, 13.6, -12.9, -9.7], [9.4, 12.2, -13.5, -12.7]]) dazu(B, u0, u1, v0, v1, yB, yB + 0.55, 'beet', H); dazu(B, 9.4, 10.3, -10.9, -10.2, yB, yB + 0.7, 'schatz', H);
    dazu(R, m - 1.1, m + 0.9, -6.9, -5.95, yR, yR + 0.25, 'matratze', { art: 'weich', tritt: true }); dazu(R, m + 1.7, m + 2.6, -6.7, -6.0, yR, yR + 0.7, 'schatz', H); }
  return T;
}
// is there a railing of the track at z on this side (-1 left of travel)?
export function zaun(z, s) { return z < GLEIS.sued && z > GLEIS.nord && (s < 0 ? Math.abs(z - BR.z) > 1.3 : z < PLATTFORM.z1 || z > PLATTFORM.z0); }
export const amBau = (z) => z < GLEIS.sued + 0.5 && z > GLEIS.nord;

// a point in a frame as { x, z, y }
const ort = (F, u, v, y) => { const p = versetzt(F, u, v); return { x: +p.x.toFixed(2), z: +p.z.toFixed(2), y }; };
export const nachOben = {};   // filled by planOben: places by name, with their height, for tests and rewards
export function planOben({ k, kaesten, haken, spiegel, magnet }) {
  const T = teile(), { F, y, b, e } = T.bruecke, W = WAGEN_O;
  for (const t of T) if (t.ex) kaesten.push(schraegerKasten(...((p) => [p.x, p.z])(versetzt(t.F, (t.u0 + t.u1) / 2, (t.v0 + t.v1) / 2)), t.u1 - t.u0, t.v1 - t.v0, -t.F.a, t.y0, t.y1, t.ex));
  const n = (Q, s) => ({ x: Math.sin(Q.a) * s, y: 0, z: Math.cos(Q.a) * s });
  for (const u of [4, 14]) haken.push({ ...ort(F, u, 0, y - 0.7), r: 9 }); haken.push({ ...ort(gleis(33), 0, 8.3, 7.6), r: 9 }, { ...ort(rahmen('musik'), 8, -16, 13.2), r: 9 }, { ...ort(rahmen('bodega'), 16, -5, 15.6), r: 9 });
  for (const u of [4.4, 11.6]) for (const s of [-1, 1]) spiegel.push({ ...ort(F, u, s * (b + 0.05), y + 0.55), n: n(F, s), b: 2.4, h: 1.2 });
  const Z = T.wagen; if (Z) for (const s of [-1, 1]) for (const u of [2.9, -2.9]) spiegel.push({ ...ort(Z, u, s * W.b, STEIG + 0.5), n: n(Z, s), b: 4.2, h: 0.95 });
  magnet.push({ ...ort(gleis(38), 0, 6.2, STEIG - 0.32), n: { x: 0, y: -1, z: 0 }, b: 3.2, h: 13 }, { ...ort(F, e / 2, 0, y - 0.14), n: { x: 0, y: -1, z: 0 }, b: 1.9, h: e });
  const B = rahmen('buch'), z = {
    dach_cafe: ort(rahmen('schmal'), 7.3, -4, dachHoehe(haus('schmal'))), dach_comics: ort(B, 5, -3, dachHoehe(haus('buch'))), dach_bodega: ort(rahmen('bodega'), 6, -7.4, dachHoehe(haus('bodega'))), dach_friseur: ort(rahmen('friseur'), 4, -9.6, dachHoehe(haus('friseur'))),
    bahnsteig: ort(gleis(35.6), 0, 5.8, STEIG), zug: Z ? ort(Z, 2.5, 0, STEIG) : ort(gleis(38.4), 0, 5.8, STEIG), bruecke: ort(F, 8, 0, y), gleis_nord: ort(gleis(-5.5), 0, 0, HB.geh), dachgarten: ort(B, 11, -11.6, dachHoehe(haus('buch'))), lager: ort(rahmen('friseur'), haus('friseur').w * 0.52, -8.2, dachHoehe(haus('friseur'))) };
  Object.assign(nachOben, z);
  return { knoten: {}, kanten: [], ziele: Object.fromEntries(['dach_cafe', 'dach_comics', 'dach_bodega', 'bahnsteig', 'zug', 'bruecke'].map((q) => [q, z[q]])) };
}
