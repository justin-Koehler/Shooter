// The edge of the map (31 Dec, Justin: "a building site where the map ends, with barriers one cannot get over").
// Wherever no house closes the edge: a tall site hoarding; at the mouths of the streets concrete barriers, a mesh fence,
// a sign, and behind it the works (dug-up road, excavator, crane). Picture and collision come from the same numbers.
import { S, F } from './brooklynform.js';
import { GLATT, LEUCHT } from './stadtfern.js';
import { strassenHoehe, BORDSTEIN } from './gelaende.js';

const HOCH = 4.6, DECK = 7.87, X0 = -189, Z0 = -134, Z1 = 128;   // the edge lines: GRENZE_S of stadtplan.js (not imported: circle)
// along an edge: u runs with the edge, v from the edge line into the map (negative: outside, nobody gets there)
const KANTEN = { west: (u, v) => [X0 + v, u], nord: (u, v) => [u, Z0 + v], sued: (u, v) => [u, Z1 - v] };
// where no house stands on the edge: [edge, from, to, mouths of streets [middle, half width]] (tests/stadtrand.test.mjs finds a hole)
export const OFFEN = [
  ['west', -134, -110.5, [[-123, 7]]], ['west', -87.5, -83.5, []], ['west', -51.5, 83.5, [[-40, 6], [36, 5]]], ['west', 90.5, 94.5, []], ['west', 105.5, 128, [[115, 5]]],
  ['nord', -136, -121.5, []], ['nord', -99, -62.5, [[-90, 5]]], ['nord', -50, -23.5, []], ['nord', -11.5, 11.5, [[0, 6]]], ['nord', 56.5, 97, [[75, 6]]],
  ['sued', -189, -170.5, [[-180, 5]]], ['sued', -99.5, -80.5, [[-90, 5]]], ['sued', -11.5, 18.5, [[3, 7]]], ['sued', 56.5, 96.5, [[75, 6]]],
];
const KRAN = [['west', 36], ['nord', 0], ['sued', -90]];

// 3 x 5 letters for the signs
const SCHRIFT = { A: '010101111101101', C: '111100100100111', D: '110101101101110', E: '111100110100111', I: '111010010010111', K: '101101110101101', L: '100100100100111', O: '111101101101111', R: '110101110101101', S: '111100111001111', T: '111010010010010' };

function stueck([kante, a, b, muender], nr) {
  const ort = KANTEN[kante], boden = (u, v = 0.5) => strassenHoehe(...ort(u, v)) + BORDSTEIN;
  // a box in edge coordinates; y0, y1 above the ground at its middle
  const welt = (u0, u1, v0, v1) => { const [p, q] = ort(u0, v0), [r, s] = ort(u1, v1); return [Math.min(p, r), Math.max(p, r), Math.min(q, s), Math.max(q, s)]; };
  const mund = (u) => muender.find(([m, h]) => Math.abs(u - m) <= h + 0.5);
  const felder = [], n = Math.max(1, Math.round((b - a) / 3)), l = (b - a) / n;
  for (let i = 0; i < n; i++) felder.push({ u0: a + i * l, u1: a + (i + 1) * l, m: a + (i + 0.5) * l, i });

  const plan = ({ k }) => {
    for (const { u0, u1, m } of felder) { const [x0, x1, z0, z1] = welt(u0, u1, 0, mund(m) ? 1.15 : 0.4), y = boden(m); k(x0, x1, z0, z1, y - 2, y + HOCH, { rand: true, art: mund(m) ? 'beton' : 'holz' }); }
    // on the elevated line, where it leaves the map: the trains pass, one does not
    for (const u of kante === 'west' && a < -40 && b > -40 ? [-40] : kante === 'sued' && a < 13.5 && b > 13.5 ? [13.5] : []) { const [x0, x1, z0, z1] = welt(u - 6.3, u + 6.3, 0, 0.5); k(x0, x1, z0, z1, DECK - 0.2, DECK + 2, { rand: true, art: 'stahl', stahl: true }); }
  };

  const bild = (f, fern) => {
    const q = (u0, u1, v0, v1, y0, y1, farbe, st, ohne = '') => { const [x0, x1, z0, z1] = welt(u0, u1, v0, v1); f.k(x0, x1, y0, y1, z0, z1, F(farbe), fern ? GLATT : st, ohne); };
    const stab = (p, r, dick, farbe, st) => { const [x, z] = ort(p[0], p[2]), [s, t] = ort(r[0], r[2]); f.stab([x, p[1], z], [s, r[1], t], dick, F(farbe), fern ? GLATT : st); };
    const schild = (text, um, y, v) => {
      const g = 0.16, breit = text.length * 4 * g - g, dreh = kante === 'nord' ? 1 : -1;   // read from inside the map
      q(um - breit / 2 - 0.3, um + breit / 2 + 0.3, v - 0.08, v, y - 0.25, y + 5 * g + 0.25, '#f4b223', S.lack);
      [...text].forEach((c, i) => { const bits = SCHRIFT[c]; if (!bits) return; for (let z = 0; z < 15; z++) if (bits[z] === '1') { const u = um + dreh * (-breit / 2 + (i * 4 + z % 3 + 0.5) * g), yy = y + (4 - (z / 3 | 0)) * g; q(u - g / 2, u + g / 2, v, v + 0.03, yy, yy + g, '#201a26', S.lack, 'u'); } });
    };
    for (const { u0, u1, m, i } of felder) {
      const y = boden(m), M = mund(m);
      if (fern) { q(u0, u1, 0.1, 0.3, y - 0.14, y + (M ? 1.2 : 3.4), M ? '#d8d2c8' : i % 2 ? '#2f6f86' : '#27566e'); continue; }
      if (!M) {   // plywood hoarding with a rail and wire on top, posters on some panels
        q(u0, u1, 0.1, 0.32, y - 0.14, y + 3.4, i % 2 ? '#2f6f86' : '#27566e', S.holz);
        q(u0, u0 + 0.14, 0.32, 0.4, y, y + HOCH, '#c98a2c', S.holz);
        q(u0, u1, 0.32, 0.36, y + 3.15, y + 3.4, '#e8e0d4', S.lack);
        for (const h of [3.85, 4.2, 4.55]) stab([u0, y + h, 0.2], [u1, y + h, 0.2], 0.05, '#8d8f98', S.metall);
        stab([u0, y + 3.4, 0.2], [u0, y + HOCH, 0.2], 0.1, '#4a4a58', S.metall);
        const r = (i * 7 + nr * 3) % 5;
        if (r < 2) for (let p = 0; p <= r; p++) { const u = m - r * 0.55 + p * 1.1; q(u - 0.45, u + 0.45, 0.32, 0.345, y + 1.1, y + 2.4, ['#d9583f', '#e8c25a', '#8a5068'][(i + p) % 3], S.tuch); q(u - 0.3, u + 0.3, 0.345, 0.355, y + 1.9, y + 2.2, '#f4eee2', S.tuch); }
        if (r === 3) for (let p = 0; p < 4; p++) q(m - 0.7 + p * 0.06, m + 0.7 + p * 0.06, 0.4, 1, y + p * 0.17, y + p * 0.17 + 0.12, '#b08250', S.holz);
      } else {   // the mouth of a street: barriers, a mesh fence one can look through
        q(u0 + 0.06, u1 - 0.06, 0.5, 1.15, y - 0.14, y + 0.35, '#cfc8bc', S.beton);
        q(u0 + 0.06, u1 - 0.06, 0.68, 0.97, y + 0.35, y + 0.95, '#d8d2c8', S.beton);
        for (let p = 0; p < 3; p++) { const u = u0 + 0.3 + p * (u1 - u0 - 0.6) / 3; q(u, u + (u1 - u0) / 7, 0.97, 0.99, y + 0.45, y + 0.82, '#e0562f', S.lack, 'u'); }
        for (const u of [u0, m]) stab([u, y - 0.14, 0.2], [u, y + HOCH, 0.2], 0.11, '#9aa0ac', S.metall);
        for (let u = u0 + 0.3; u < u1; u += 0.3) stab([u, y + 0.25, 0.2], [u, y + 4.35, 0.2], 0.025, '#b9bec8', S.metall);
        for (const h of [0.25, 1.5, 3, 4.35]) stab([u0, y + h, 0.2], [u1, y + h, 0.2], 0.06, '#9aa0ac', S.metall);
        q(u0, u1, 0.22, 0.26, y + 1.15, y + 1.5, '#e8e0d4', S.lack);
        for (let p = 0; p * 0.6 < u1 - u0 - 0.3; p++) q(u0 + p * 0.6, u0 + p * 0.6 + 0.3, 0.26, 0.27, y + 1.15, y + 1.5, '#d9402c', S.lack, 'u');
        q(m - 0.12, m + 0.12, 0.12, 0.3, y + HOCH, y + HOCH + 0.22, '#ffa02e', S.leucht);
      }
    }
    for (const [m, h] of muender) {
      const y = boden(m);
      if (!fern) {
        schild(kante === 'nord' && m === 75 || kante === 'sued' && m === 75 ? 'SITE CLOSED' : 'ROAD CLOSED', m, y + 2.1, 0.36);
        for (let p = 0; p < 5; p++) { const u = m - h + 0.8 + p * (2 * h - 1.6) / 4, [x, z] = ort(u, 1.75); f.zyl(x, z, y, y + 0.08, 0.26, 0.26, 6, F('#2a2430'), S.lack); f.zyl(x, z, y + 0.08, y + 0.75, 0.17, 0.04, 6, F('#f0642a'), S.lack); f.zyl(x, z, y + 0.3, y + 0.44, 0.135, 0.11, 6, F('#f4eee2'), S.lack, ''); }
        // the works behind the fence: a trench, its heap of earth, an excavator, pipes, a site hut
        const g = (u, v) => boden(u, v);
        q(m - h + 1, m + 1, -5.5, -3.5, g(m, -4.5) - 0.2, g(m, -4.5) + 0.03, '#3a2a28', S.beton, 'u');
        for (let p = 0; p < 4; p++) { const w = 2.4 - p * 0.55; q(m - h + 1.2 + p * 0.3, m - h + 1.2 + p * 0.3 + w, -3.3, -3.3 + w, g(m, -2.6) - 0.14 + p * 0.45, g(m, -2.6) - 0.14 + (p + 1) * 0.45, p % 2 ? '#8a5a40' : '#7a4c38', S.beton); }
        const e = g(m + 2.5, -6), ue = m + 2;
        for (const s of [-1, 1]) q(ue - 1.6, ue + 1.6, -6.6 + s * 0.85 - 0.3, -6.6 + s * 0.85 + 0.3, e - 0.14, e + 0.55, '#2a2430', S.metall);
        q(ue - 1.2, ue + 1.3, -7.6, -5.6, e + 0.55, e + 1.45, '#f4b223', S.lack);
        q(ue, ue + 1.2, -7.4, -6.3, e + 1.45, e + 2.7, '#f4b223', S.lack); q(ue + 0.1, ue + 1.1, -6.3, -6.27, e + 1.7, e + 2.5, '#3f6a86', S.glas);
        stab([ue - 0.8, e + 1.3, -5.9], [ue - 2.6, e + 3.6, -4.9], 0.34, '#e8a51c', S.lack); stab([ue - 2.6, e + 3.6, -4.9], [ue - 3.6, e + 0.9, -4.4], 0.24, '#e8a51c', S.lack);
        q(ue - 4.1, ue - 3.1, -4.8, -4, e + 0.2, e + 0.9, '#4a4a58', S.metall);
        for (const [du, dy] of [[0, 0], [0.55, 0], [1.1, 0], [0.27, 0.48], [0.82, 0.48]]) q(m + h - 2 + du, m + h - 2 + du + 0.48, -5, -1.6, g(m, -3) - 0.14 + dy, g(m, -3) + 0.34 + dy, '#5f7f88', S.metall);
        q(m - h, m - h + 3.4, -11, -8.6, g(m - h, -10) - 0.14, g(m - h, -10) + 2.6, '#c9503f', S.lack);
        for (let p = 0; p < 6; p++) q(m - h + 0.25 + p * 0.55, m - h + 0.4 + p * 0.55, -8.6, -8.55, g(m - h, -10), g(m - h, -10) + 2.45, '#a83c30', S.lack);
      }
      if (KRAN.some(([k, u]) => k === kante && u === m)) {   // tower crane: seen from far, so one knows from a distance that something is being built
        const c = '#f4b223', y0 = boden(m, -9) - 0.14, t = y0 + 34;
        for (const du of [-0.7, 0.7]) for (const dv of [-0.7, 0.7]) stab([m - 1 + du, y0, -10 + dv], [m - 1 + du, t, -10 + dv], 0.2, c, S.lack);
        if (!fern) for (let yy = y0, i = 0; yy < t - 1.5; yy += 2, i++) { const s = i % 2 ? 0.7 : -0.7; stab([m - 1 - s, yy, -9.3], [m - 1 + s, yy + 2, -9.3], 0.09, c, S.lack); stab([m - 0.3, yy, -10 - s], [m - 0.3, yy + 2, -10 + s], 0.09, c, S.lack); }
        stab([m - 8, t, -10], [m + 17, t, -10], 0.34, c, S.lack); stab([m - 1, t + 4, -10], [m + 14, t + 0.2, -10], 0.08, '#4a4a58', S.metall); stab([m - 1, t + 4, -10], [m - 7, t + 0.2, -10], 0.08, '#4a4a58', S.metall); stab([m - 1, t, -10], [m - 1, t + 4, -10], 0.26, c, S.lack);
        q(m - 8.6, m - 6, -10.8, -9.2, t - 1.4, t - 0.2, '#8d8f98', S.beton); q(m - 0.2, m + 1.4, -10.6, -9.4, t - 1.6, t - 0.2, '#e8e0d4', S.lack);
        stab([m + 11, t, -10], [m + 11, t - 12, -10], 0.05, '#2a2430', S.metall); q(m + 9.5, m + 12.5, -10.2, -9.8, t - 12.5, t - 12, '#c9503f', S.metall);
        if (!fern) q(m - 1.15, m - 0.85, -10.15, -9.85, t + 4, t + 4.3, '#ff5a3a', S.leucht);
      }
    }
    // the gate over the elevated line
    for (const u of kante === 'west' && a < -40 && b > -40 ? [-40] : kante === 'sued' && a < 13.5 && b > 13.5 ? [13.5] : []) {
      for (const s of [-1, 1]) { q(u + s * 4.15 - 0.15, u + s * 4.15 + 0.15, 0, 0.3, DECK, DECK + 5.2, '#f4b223', S.lack); q(u + s * 3.75 - 0.4, u + s * 3.75 + 0.4, 0.05, 0.2, DECK + 0.4, DECK + 1.6, s > 0 ? '#d9402c' : '#e8e0d4', S.lack); q(u + s * 2 - 0.9, u + s * 2 + 0.9, 0.05, 0.45, DECK, DECK + 0.35, '#d9402c', S.lack); }
      q(u - 0.45, u + 0.45, 0.05, 0.2, DECK, DECK + 1.6, '#d9402c', S.lack);
      q(u - 4.3, u + 4.3, 0, 0.3, DECK + 4.3, DECK + 4.55, '#f4b223', S.lack);
      if (!fern) { schild('TRACK CLOSED', u, DECK + 4.85, 0.3); for (const s of [-3.9, 3.9]) q(u + s - 0.12, u + s + 0.12, 0.05, 0.25, DECK + 5.2, DECK + 5.4, '#ff5a3a', S.leucht); }
    }
  };

  const [x0, x1, z0, z1] = welt(a, b, -12, 1.5);
  return { id: 'rand_' + nr, x0, x1, z0, z1, h: muender.some(([m]) => KRAN.some(([k, u]) => k === kante && u === m)) ? 40 : 6, plan, nah: (f) => bild(f, false), fern: (f) => bild(f, true) };
}
export const RAND = OFFEN.map(stueck);
