// Downtown: the HELIOS Tower, the landmark of the whole city.
import { S, F } from './brooklynform.js';
import { WAND, GLATT, LEUCHT } from './stadtfern.js';

const WEISS = F('#e8edf2'), GLAS = F('#5f93b8'), GOLD = F('#ffc63e'), TUERKIS = F('#42e8da'), DUNKEL = F('#2a3a58');

// a square twisted tower: the base turns by 45 degrees into the top, eight long triangles
const TX = 51, TZ = -252, B = 19, O = 14, SOCKEL = 16, HOCH = 196;
function kristall(f, fern) {
  const st = fern ? GLATT : S.glas, u = [[-B, B], [B, B], [B, -B], [-B, -B]].map(([x, z]) => [TX + x, SOCKEL, TZ + z]), o = [[0, O], [O, 0], [0, -O], [-O, 0]].map(([x, z]) => [TX + x * 1.2, HOCH, TZ + z * 1.2]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, m = (a, b) => [(a[0] + b[0]) / 2 - TX, 0, (a[2] + b[2]) / 2 - TZ];
    f.dreieck(u[i], u[j], o[i], fern ? F('#8fb4d8') : GLAS, st, m(u[i], u[j])); f.dreieck(u[j], o[j], o[i], fern ? F('#6f8fc0') : F('#4a7aa8'), st, [u[j][0] - TX, 0, u[j][2] - TZ]);
    const kante = (a, b, d) => f.stab(a, b, d, fern ? WEISS : WEISS, fern ? GLATT : S.lack); kante(u[i], o[i], 0.7); kante(u[j], o[i], 0.7); kante(o[i], o[j], 0.9);
    // floors: thin light lines along both triangles, a bright one every eighth
    const n = fern ? 10 : 46; for (let q = 1; q < n; q++) { const t = q / n, y = SOCKEL + (HOCH - SOCKEL) * t, L = (a, b) => [a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t], p0 = L(u[i], o[i]), p1 = L(u[j], o[i]), p2 = L(u[j], o[j]), hell = q % 8 === 0; for (const [a, b] of [[p0, p1], [p1, p2]]) f.stab(a, b, hell ? 0.5 : 0.22, hell ? TUERKIS : WEISS, hell ? (fern ? LEUCHT : S.leucht) : fern ? GLATT : S.lack); }
  }
  f.k(TX - 7, TX + 7, HOCH, HOCH + 5, TZ - 7, TZ + 7, WEISS, fern ? GLATT : S.lack); f.stab([TX, HOCH + 5, TZ], [TX, HOCH + 42, TZ], 1.1, WEISS, fern ? GLATT : S.metall); f.kugel(TX, HOCH + 43, TZ, 1.6, 8, GOLD, fern ? LEUCHT : S.leucht);
}

export const DOWNTOWN = [{
  id: 'helios', x0: 11, x1: 91, z0: -286, z1: -219, h: 240,
  plan({ k }) {
    k(TX - B - 2, TX + B + 2, TZ - B - 2, TZ + B + 2, 0, SOCKEL, { haus: true, art: 'glas' }); k(TX - B * 0.8, TX + B * 0.8, TZ - B * 0.8, TZ + B * 0.8, SOCKEL, HOCH, { haus: true, art: 'glas' });
    for (const x of [21, 81]) for (const z of [-272, -252, -233]) k(x - 3, x + 3, z - 3, z + 3, 0, 0.7, { deckung: true, art: 'beton' });
  },
  nah(f, { schilder }) {
    kristall(f, false); const a = TX - B - 2, b = TX + B + 2, w = b - a;   // base: glass hall behind slender white ribs
    for (const [x, z, t] of [[a, TZ + B + 2, 0], [b, TZ + B + 2, Math.PI / 2], [b, TZ - B - 2, Math.PI], [a, TZ - B - 2, -Math.PI / 2]]) f.in(x, 0, z, t, () => {
      f.quad([0, 0, -1.2], [w, 0, -1.2], [w, 14, -1.2], [0, 14, -1.2], F('#4a7a98'), S.glas, [0, 0, 1]);
      for (let i = 0; i <= 14; i++) f.k(Math.max(0, i * w / 14 - 0.22), Math.min(w, i * w / 14 + 0.22), 0, 14, -1.2, 0, WEISS, S.lack, 'huo', 0.06); for (const y of [4.6, 9.2]) f.k(0, w, y, y + 0.3, -1.2, -0.5, WEISS, S.lack, 'hlr');
      f.k(-0.4, w + 0.4, 14, 16, -1.5, 0.6, WEISS, S.lack, 'h', 0.15); f.k(0, w, 13.7, 13.9, -0.4, 0.3, TUERKIS, S.leucht, 'h'); f.k(w / 2 - 5, w / 2 + 5, 4.6, 5.1, -1, 4, WEISS, S.lack, 'h', 0.1); f.k(w / 2 - 4.8, w / 2 + 4.8, 4.5, 4.6, -0.8, 3.8, F('#ffe2b0'), S.leucht);
      for (const u of [w / 2 - 4.5, w / 2 + 4.5]) f.stab([u, 0, 3.6], [u, 4.6, 3.6], 0.22, WEISS, S.metall); f.k(w / 2 - 2.6, w / 2 + 2.6, 0.1, 3.4, -1.2, -1.1, DUNKEL, S.glas);
      if (t === 0 || t === -Math.PI / 2) schilder.push({ name: 'helios', b: 13, h: 1.9, x: w / 2, y: 15, z: 0.66, m: f.m.clone() });
    });
    for (const x of [21, 81]) for (const z of [-272, -252, -233]) { f.k(x - 3, x + 3, 0.1, 0.7, z - 3, z + 3, F('#d9d4cc'), S.stein, 'u', 0.1); f.k(x - 2.7, x + 2.7, 0.7, 0.72, z - 2.7, z + 2.7, F('#5f8f3a'), S.gras, 'u'); for (let i = 0; i < 9; i++) f.kugel(x - 2 + (i % 3) * 2, 1.0, z - 2 + (i / 3 | 0) * 2, 0.8, 8, F(i % 2 ? '#5f9a3a' : '#7fae3f'), S.gras, 0.8); }
    for (let i = 0; i < 5; i++) f.k(14 + i * 0.1, 88, BODEN, BODEN + 0.01, -221 - i * 13.4, -220.8 - i * 13.4, TUERKIS, S.leucht, 'ulrvh');
  },
  fern(f) { kristall(f, true); f.k(TX - B - 2, TX + B + 2, 0, SOCKEL, TZ - B - 2, TZ + B + 2, F('#dfe8f0'), WAND, 'u'); f.k(TX - B - 2.2, TX + B + 2.2, 13.6, 14, TZ - B - 2.2, TZ + B + 2.2, TUERKIS, LEUCHT); },
}];
const BODEN = 0.15;
