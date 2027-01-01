// The spatial frame of the small city (31 Dec, Justin's "iconic city", phase 2): what breaks the long views, closes the ends
// of the streets and divides the empty back yards. Walkways between houses, girder bridges at the edge of the map, yard walls
// with gates, sheds and raised terraces. Every solid is said once (a list of boxes) and gives picture and collision.
import { S, F } from './brooklynform.js';
import { WAND, GLATT, LEUCHT } from './stadtfern.js';

const BO = 0.14;
// a box: [x0, x1, y0, y1, z0, z1, colour, surface, extra]; extra null: picture only, else what the collision is told
const Z = (x0, x1, y0, y1, z0, z1, c, st, extra = null) => [x0, x1, y0, y1, z0, z1, c, st, extra];
const MAUER = { art: 'ziegel' }, BETON = { art: 'beton' }, STAHL = { art: 'stahl', stahl: true }, TRITT = { art: 'beton', tritt: true };

// covered walkway between two houses, along axis a ('x' | 'z') from u0 to u1 at position v; underside 5.4 m, high above traffic
function steg(a, u0, u1, v, farbe) {
  const L = [], b = (p, q, y0, y1, r, s, c, st, e) => L.push(a === 'x' ? Z(p, q, y0, y1, r, s, c, st, e) : Z(r, s, y0, y1, p, q, c, st, e)), n = Math.round((u1 - u0) / 1.8), l = (u1 - u0) / n;
  b(u0, u1, 5.4, 5.8, v - 1.5, v + 1.5, '#1f4a4c', S.metall, STAHL);
  b(u0, u1, 8.1, 8.45, v - 1.7, v + 1.7, '#6d6874', S.dach, STAHL);
  for (const s of [-1, 1]) {
    const w = v + s * 1.38;
    b(u0, u1, 5.8, 6.55, w - 0.12, w + 0.12, farbe, S.lack, STAHL);
    b(u0, u1, 6.55, 8.1, w - 0.03, w + 0.03, '#3f6a86', S.glas);
    b(u0, u1, 7.95, 8.05, w - 0.06, w + 0.06, '#ffdf9f', S.leucht);
    for (let i = 0; i <= n; i++) b(u0 + i * l - 0.08, u0 + i * l + 0.08, 6.55, 8.1, w - 0.14, w + 0.14, farbe, S.lack);
    b(u0, u1, 5.3, 5.42, v + s * 1.55 - 0.06, v + s * 1.55 + 0.06, '#e8b85a', S.messing);
  }
  return L;
}
// iron girder bridge across a street that leaves the map: brick piers on the pavements, a deep riveted girder, a rail on top.
// The street goes on beneath it, the eye stops at it.
function bruecke(a, u, v) {   // a: the axis the bridge runs along, u: the middle of the street on it, v: where
  const L = [], b = (p, q, y0, y1, r, s, c, st, e) => L.push(a === 'x' ? Z(p, q, y0, y1, r, s, c, st, e) : Z(r, s, y0, y1, p, q, c, st, e));
  for (const s of [-1, 1]) { const p = u + s * 8.2; b(p - 0.9, p + 0.9, 0, 5.1, v - 1.6, v + 1.6, '#93402f', S.ziegel, MAUER); b(p - 1.05, p + 1.05, 0, 0.7, v - 1.75, v + 1.75, '#b3a99c', S.beton, BETON); b(p - 1.05, p + 1.05, 5.1, 5.45, v - 1.75, v + 1.75, '#ecd0b4', S.stein); }
  b(u - 10, u + 10, 5.45, 5.7, v - 1.5, v + 1.5, '#115a66', S.metall, STAHL);
  for (const s of [-1, 1]) {
    const w = v + s * 1.5;
    b(u - 10, u + 10, 5.45, 7.2, w - 0.1, w + 0.1, '#177a80', S.lack, STAHL);
    b(u - 10, u + 10, 7.2, 7.38, w - 0.2, w + 0.2, '#68938b', S.lack);
    for (let i = -6; i <= 6; i++) b(u + i * 1.55 - 0.07, u + i * 1.55 + 0.07, 5.5, 7.2, w - 0.18, w + 0.18, '#14606a', S.lack);
  }
  for (const s of [-0.75, 0.75]) b(u - 10, u + 10, 5.7, 5.85, v + s - 0.06, v + s + 0.06, '#8a6f5c', S.metall);
  return L;
}
// a brick wall from u0 to u1 along axis a at v, 3 m high, with an arched gate 2.6 m wide in the middle of `tor`
function hofmauer(a, u0, u1, v, tor) {
  const L = [], b = (p, q, y0, y1, c, st, e, t = 0.2) => L.push(a === 'x' ? Z(p, q, y0, y1, v - t, v + t, c, st, e) : Z(v - t, v + t, y0, y1, p, q, c, st, e));
  for (const [p, q] of [[u0, tor - 1.3], [tor + 1.3, u1]]) { if (q - p < 0.1) continue; b(p, q, 0, 3, '#9a4a3a', S.brand, MAUER); b(p, q, 3, 3.18, '#ecd0b4', S.stein, null, 0.28); }
  b(tor - 1.3, tor + 1.3, 3.0, 3.7, '#9a4a3a', S.ziegel, MAUER); b(tor - 1.45, tor + 1.45, 3.7, 3.9, '#ecd0b4', S.stein, null, 0.3);
  for (const s of [-1, 1]) { b(tor + s * 1.3 - (s > 0 ? 0.45 : 0), tor + s * 1.3 + (s < 0 ? 0.45 : 0), 2.6, 3.0, '#c8745a', S.ziegel); b(tor + s * 1.45 - 0.2, tor + s * 1.45 + 0.2, 0, 3.2, '#c8745a', S.ziegel, null, 0.3); }
  return L;
}
// raised garden terrace with a stone edge; steps of 0.24 m on the side `zu` ('n' | 's'), so one walks up
function terrasse(x0, x1, z0, z1, h, zu) {
  const L = [Z(x0, x1, 0, h, z0, z1, '#a88f86', S.ziegel, BETON), Z(x0 - 0.08, x1 + 0.08, h, h + 0.02, z0 - 0.08, z1 + 0.08, '#d2c0ab', S.stein)];
  const n = Math.ceil((h - BO) / 0.24), m = (x0 + x1) / 2, s = zu === 'n' ? -1 : 1, kante = zu === 'n' ? z0 : z1;
  for (let i = 1; i < n; i++) { const a = kante + s * (i - 1) * 0.42, b = kante + s * i * 0.42; L.push(Z(m - 1.6, m + 1.6, 0, h - i * (h - BO) / n, Math.min(a, b), Math.max(a, b), '#c0b5a6', S.stein, TRITT)); }
  for (const x of [x0 + 0.9, x1 - 0.9]) { L.push(Z(x - 0.7, x + 0.7, h, h + 0.5, z0 + 0.3, z0 + 1.1, '#93402f', S.holz, BETON), Z(x - 0.62, x + 0.62, h + 0.5, h + 0.95, z0 + 0.38, z0 + 1.02, '#6f8f3f', S.gras)); }
  return L;
}
// covered seat: four posts, a slatted roof, two benches and a table
function laube(x, z) {
  const L = [];
  for (const i of [-1, 1]) for (const k of [-1, 1]) L.push(Z(x + i * 2.1 - 0.09, x + i * 2.1 + 0.09, 0, 2.7, z + k * 1.4 - 0.09, z + k * 1.4 + 0.09, '#8a5446', S.holz, MAUER));
  for (let i = 0; i < 9; i++) L.push(Z(x - 2.4 + i * 0.57, x - 2.4 + i * 0.57 + 0.3, 2.7, 2.82, z - 1.7, z + 1.7, '#a86a50', S.holz));
  for (const k of [-1, 1]) L.push(Z(x - 1.4, x + 1.4, 0, BO + 0.45, z + k * 0.85 - 0.22, z + k * 0.85 + 0.22, '#c98a2c', S.holz, MAUER));
  L.push(Z(x - 0.8, x + 0.8, 0, BO + 0.75, z - 0.4, z + 0.4, '#6a4632', S.holz, MAUER));
  return L;
}
// low shed with a flat roof and two crates beside it: the step up (crate 1.1, crate 2.1, roof 3.1)
function schuppen(x0, x1, z0, z1, tor) {
  const L = [Z(x0, x1, 0, 2.95, z0, z1, '#5f7f88', S.holz, MAUER), Z(x0 - 0.15, x1 + 0.15, 2.95, 3.1, z0 - 0.15, z1 + 0.15, '#6d6874', S.dach, MAUER)];
  const w = x1 - x0; L.push(Z(x0 + w * 0.3, x0 + w * 0.7, BO, 2.3, z1, z1 + 0.05, tor, S.lack), Z(x1, x1 + 1.1, 0, 2.1, z0, z0 + 1.1, '#b07c48', S.holz, TRITT), Z(x1 + 1.1, x1 + 2.2, 0, 1.1, z0, z0 + 1.1, '#c08a50', S.holz, TRITT));
  return L;
}

const HOEFE = {
  // A1, the old quarter: two yards, a garden on the upper one
  a1: [...hofmauer('x', -158, -141.6, -88, -150), ...terrasse(-156.5, -147.5, -102.6, -97, 0.86, 's'), ...laube(-142.5, -94)],
  // B1, the yards: gates at both ends, sheds along the north, a garden, a roofed table
  b1: [...hofmauer('z', -103, -76, -55, -90), ...hofmauer('z', -103, -76, -32, -86), ...terrasse(-49, -37, -102.6, -97.4, 0.86, 's'), ...schuppen(-66, -59, -102.8, -99, '#c9503f'), ...schuppen(-31, -27.5, -102.8, -99, '#14606a'), ...laube(-45, -82)],
};
const BAUTEN = [
  ['steg_myrtle', steg('z', -134, -116, -40, '#14606a')],
  ['steg_myrtle_w', steg('z', -134, -116, -137, '#93402f')],
  ['steg_station', steg('x', -99, -81, 99.5, '#93402f')],
  ['steg_willow', steg('x', -189, -171, -98, '#1f3f5a')],
  ['steg_depot', steg('z', 106, 124, -46, '#93402f')],
  ['bruecke_station_s', bruecke('x', -90, 123)],
  ['bruecke_station_n', bruecke('x', -90, -132.5)],
  ['hof_a1', HOEFE.a1], ['hof_b1', HOEFE.b1],
];

const teil = ([id, L]) => ({
  id: 'form_' + id, x0: Math.min(...L.map((q) => q[0])), x1: Math.max(...L.map((q) => q[1])), z0: Math.min(...L.map((q) => q[4])), z1: Math.max(...L.map((q) => q[5])), h: Math.max(...L.map((q) => q[3])),
  plan: ({ k }) => { for (const [x0, x1, y0, y1, z0, z1, , , e] of L) if (e) k(x0, x1, z0, z1, y0, y1, e); },
  nah: (f) => { for (const [x0, x1, y0, y1, z0, z1, c, st] of L) f.k(x0, x1, y0, y1, z0, z1, F(c), st, y0 ? '' : 'u'); },
  fern: (f) => { for (const [x0, x1, y0, y1, z0, z1, c, st] of L) if ((x1 - x0) * (y1 - y0) * (z1 - z0) > 3) f.k(x0, x1, y0, y1, z0, z1, F(c), st === S.leucht ? LEUCHT : st === S.glas ? 3 : st === S.ziegel || st === S.brand ? WAND : GLATT, y0 ? '' : 'u'); },
});
export const FORM = BAUTEN.map(teil);
