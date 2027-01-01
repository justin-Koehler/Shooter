// GREENHOUSE (Justin, 31.12., "Living Spaces": plants and garden things; every room as good as Nora's Kiosk): a glasshouse grown
// into an old shop. A tiered plant wall, a garden corner with bench and parasol, a table of small green in the middle, the potting
// bench as counter and at the back the big ones under an iron glass arch. What one can buy stands here as the very piece that is
// delivered (moebelbild.js). Frame as in stadt_laeden_innen.js: x along the front, z < 0 inwards. Light: raumlicht.js. Boxes:
// MOEBEL_LAEDEN.greenhouse.
import { Form, S, F, lcg } from './brooklynform.js';
import { TAFELN, satz, grund, kreis } from './stadt_ga_tafeln.js';
import { male, blatt } from './moebelbild.js';
import { KATALOG } from './moebel.js';

const PI = Math.PI, SERIF = 'Georgia, "Times New Roman", serif';
const EICHE = '#b98a58', NUSS = '#6a4026', EISEN = '#26342c', WEISS = '#ece4d4', TON = '#b5653f', SALBEI = '#6f8a64', ERDE = '#3a2a1c', ZINK = '#aab4b8', GRUEN = ['#3f6a30', '#55803a', '#6f9440', '#8aa84a'];

// ---- painted things: price tags, the sign inside, seed packets, the care board
const karte = (name, preis) => [256, 128, (x, w, h) => { grund(x, w, h, '#2f3a32', '#ece4d4'); satz(x, name, w * 0.9, h, { y: 44, c: '#ece4d4', gr: 34, f: SERIF, kippe: 'italic', dick: 700 }); satz(x, `${preis} ₵`, w, h, { y: 92, c: '#f0c860', gr: 40, f: SERIF, dick: 700 }); }];
const AUSSTELLUNG = ['monstera', 'geigenfeige', 'olive', 'palme', 'etagere', 'gartenbank', 'schirm', 'feuerschale'];
const saat = (name, c) => [128, 176, (x, w, h) => { grund(x, w, h, '#f1e8d2', c); satz(x, name, w * 0.86, h, { y: 34, c: '#2f3a32', gr: 26, f: SERIF, dick: 700 }); x.strokeStyle = '#55803a'; x.lineWidth = 5; x.beginPath(); x.moveTo(64, 150); x.lineTo(64, 90); x.stroke(); kreis(x, 64, 82, 22, c); kreis(x, 44, 118, 10, '#6f9440'); kreis(x, 84, 108, 10, '#6f9440'); }];
Object.assign(TAFELN, {
  ...Object.fromEntries(AUSSTELLUNG.map((id) => [`gh_${id}`, karte(KATALOG[id].name, KATALOG[id].preis)])),
  gh_marke: [512, 160, (x, w, h) => { grund(x, w, h, '#2f4a38', '#ece4d4'); satz(x, 'GREENHOUSE', w * 0.9, h, { y: 74, c: '#f1e8d2', gr: 78, f: SERIF, dick: 700 }); satz(x, 'something to look after', w, h, { y: 130, c: '#c8dcae', gr: 32, f: SERIF, kippe: 'italic', dick: 400 }); }],
  gh_pflege: [256, 320, (x, w, h) => { grund(x, w, h, '#2f3a32', '#ece4d4'); satz(x, 'HOW TO KEEP', w * 0.9, h, { y: 44, c: '#f0c860', gr: 28, f: SERIF, dick: 700 }); satz(x, 'THEM ALIVE', w * 0.9, h, { y: 78, c: '#f0c860', gr: 28, f: SERIF, dick: 700 }); ['water on Sundays', 'turn to the light', 'talk to them', 'Helios does not', 'sell sunshine'].forEach((t, i) => satz(x, t, w * 0.9, h, { y: 130 + i * 40, c: '#ece4d4', gr: 24, f: SERIF, kippe: 'italic' })); }],
  gh_liefern: [320, 160, (x, w, h) => { grund(x, w, h, '#f1e8d2', '#2f4a38'); satz(x, 'WE CARRY IT HOME', w * 0.92, h, { y: 48, c: '#2f4a38', gr: 32, f: SERIF, dick: 700 }); satz(x, 'Into your storage.', w, h, { y: 94, c: '#4a4450', gr: 26, f: SERIF }); satz(x, 'Place it with X.', w, h, { y: 130, c: '#a8482a', gr: 26, f: SERIF, dick: 700 }); }],
  gh_basil: saat('BASIL', '#4f8a3a'), gh_tomato: saat('TOMATO', '#c8402f'), gh_poppy: saat('POPPY', '#d8702a'), gh_mint: saat('MINT', '#3a8a7a'),
});

export function greenhouseRaum(f, M, r0, ort) {
  const T = ort.tafeln, r = lcg(409), DECKE = 3.95, arm = Form.grob;   // the weak stages: fewer leaves, no ivy, the shop is no heavier than a plain one
  const tafel = (n, x, y, z, b, h) => T.push({ name: n, m: f.m.clone(), x, y, z, b, h });
  const stell = (id, x, y, z, g = 0, farbe = 0) => male(f, { id, x, y, z, g, f: farbe });
  // a chalk tag on a stake, turned towards g
  const schild = (id, x, z, g, y = 0) => f.in(x, y, z, g, () => { f.stab([0, 0, 0], [0, 0.24, 0], 0.014, F(NUSS), S.holz); f.k(-0.12, 0.12, 0.22, 0.34, -0.012, 0.004, F(NUSS), S.holz, '', 0.004); tafel(`gh_${id}`, 0, 0.28, 0.008, 0.22, 0.11); });
  const topf = (x, y, z, R, c = TON) => { f.zyl(x, z, y, y + R * 1.5, R * 0.7, R, 10, F(c), S.stein, ''); f.zyl(x, z, y + R * 1.5, y + R * 1.75, R * 1.12, R * 1.12, 10, F(c), S.stein, ''); f.zyl(x, z, y + R * 1.45, y + R * 1.55, R, R, 10, F(ERDE), S.stoff); };
  // a small plant in a pot: kind 0 leaves, 1 blossoms, 2 grass blades, 3 trailing over the edge
  const kleines = (x, y, z, R, art, c) => {
    topf(x, y, z, R, c); const o = y + R * 1.6;
    for (let i = 0; i < (arm ? 4 : 9); i++) { const a = i * 2.4 + r() * 0.5, P = [x + Math.cos(a) * R * 0.4, o + r() * R, z + Math.sin(a) * R * 0.4], g = F(GRUEN[(i + art) % 4]);
      if (art === 2) f.stab([x, o - R * 0.2, z], [x + Math.cos(a) * R * 1.1, o + R * (1.6 + r()), z + Math.sin(a) * R * 1.1], R * 0.09, g, S.gras, R * 0.02);
      else if (art === 3) { const q = [x + Math.cos(a) * R * 1.25, y + R * (1.6 - r() * 2.4), z + Math.sin(a) * R * 1.25]; f.stab([x, o, z], q, 0.006, F('#4a6a30'), S.gras); blatt(f, q, a, R * 0.9, R * 0.7, g, -0.6); }
      else blatt(f, P, a, R * (1 + r() * 0.5), R * 0.8, g, 0.5);
      if (!arm && art === 1 && i % 2 === 0) f.kugel(P[0], P[1] + R * 0.5, P[2], R * 0.28, 6, F(['#d8608a', '#f0c040', '#e8702a', '#8a70c8'][(i / 2) % 4 | 0]), S.stoff); }
  };
  const sack = (x, z, g, c) => f.in(x, 0, z, g, () => { f.k(-0.24, 0.24, 0, 0.5, -0.15, 0.15, F(c), S.stoff, 'u', 0.11); f.k(-0.2, 0.2, 0.48, 0.58, -0.05, 0.05, F(c, 0.85), S.stoff, '', 0.04); f.k(-0.14, 0.14, 0.16, 0.34, 0.15, 0.157, F(WEISS), S.stoff, 'h'); });
  const kanne = (x, y, z, g, c) => f.in(x, y, z, g, () => { f.zyl(0, 0, 0, 0.22, 0.11, 0.1, 12, F(c), S.metall); f.stab([0.08, 0.05, 0], [0.26, 0.24, 0], 0.022, F(c), S.metall, 0.012); f.stab([-0.08, 0.2, 0], [-0.17, 0.14, 0], 0.012, F(c), S.metall); f.stab([-0.17, 0.14, 0], [-0.1, 0.04, 0], 0.012, F(c), S.metall); });

  // ---- ceiling: white iron trusses like a glasshouse roof, strings of bulbs, hanging baskets
  for (const z of [-1.6, -4.3, -7.0]) { f.k(0.3, 8.1, 3.78, 3.86, z - 0.04, z + 0.04, F(WEISS), S.metall, 'o'); for (let x = 0.3; x < 8.0; x += 1.3) { f.stab([x, 3.8, z], [x + 0.65, DECKE, z], 0.018, F(WEISS), S.metall); f.stab([x + 0.65, DECKE, z], [x + 1.3, 3.8, z], 0.018, F(WEISS), S.metall); } }
  for (const x of [2.7, 5.9]) for (let z = -0.8; z > -8.6; z -= 0.78) { const y = 3.55 - 0.16 * Math.abs(Math.sin(z * 2.01)); f.stab([x, y + 0.04, z], [x, 3.55 - 0.16 * Math.abs(Math.sin((z - 0.78) * 2.01)) + 0.04, z - 0.78], 0.006, F(EISEN), S.lack); f.kugel(x, y - 0.01, z, 0.035, 6, F('#ffe0a0'), S.leucht); }
  for (const [x, y, z, art] of [[1.7, 2.75, -1.35, 3], [6.7, 2.9, -1.4, 3], [4.2, 3.0, -4.9, 3], [2.7, 2.7, -6.4, 1], [6.3, 2.8, -6.9, 3], [1.5, 2.95, -8.4, 3], [3.7, 3.05, -8.7, 1], [5.4, 2.85, -3.4, 0], [7.4, 3.05, -8.0, 3], [1.9, 3.1, -3.9, 3]]) { for (let i = 0; i < 3; i++) { const a = i * 2.1; f.stab([x, DECKE, z], [x + Math.cos(a) * 0.15, y + 0.26, z + Math.sin(a) * 0.15], 0.006, F(EICHE), S.stoff); } kleines(x, y, z, 0.15, art, '#c89a64'); }

  // ---- ivy: along the top of the walls, down the corners and round the iron arch
  const ranke = (P, Q, haengen = 0.35) => { if (arm) return; const L = Math.hypot(Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]), n = Math.ceil(L / 0.22); let a = P;
    for (let i = 1; i <= n; i++) { const t = i / n, b = [P[0] + (Q[0] - P[0]) * t + (r() - 0.5) * 0.05, P[1] + (Q[1] - P[1]) * t + (r() - 0.5) * 0.09, P[2] + (Q[2] - P[2]) * t + (r() - 0.5) * 0.05]; f.stab(a, b, 0.012, F('#4a5a2a'), S.gras); a = b;
      for (let k = 0; k < 3; k++) blatt(f, b, i * 2.4 + k * 2.1, 0.11 + r() * 0.07, 0.1, F(GRUEN[(i + k) % 4]), r() - 0.7);
      if (haengen && i % 5 === 2) { let c = b; for (let k = 1; k <= 2 + (i % 4); k++) { const d = [c[0] + (r() - 0.5) * 0.06, c[1] - haengen * 0.5, c[2] + (r() - 0.5) * 0.06]; f.stab(c, d, 0.006, F('#4a6a30'), S.gras); blatt(f, d, k * 2.6 + i, 0.1, 0.085, F(GRUEN[k % 4]), -0.5); c = d; } } } };
  ranke([0.42, 3.62, -0.5], [0.42, 3.58, -9.5]); ranke([0.45, 3.6, -9.58], [4.7, 3.55, -9.58]); ranke([7.98, 3.62, -9.5], [7.98, 3.58, -0.6]);
  ranke([0.42, 3.55, -9.5], [0.42, 1.5, -9.5], 0); ranke([7.98, 3.55, -9.5], [7.98, 1.0, -9.5], 0);
  for (let i = 0; i < 10; i++) { const P = (k) => [6.5 + Math.cos(k / 10 * PI) * 1.68, 1.75 + Math.sin(k / 10 * PI) * 1.68, -9.6]; ranke(P(i), P(i + 1), i % 3 === 1 ? 0.3 : 0); }

  // ---- the two windows: low benches full of pots
  for (const [q, seite] of [[M.schau1, 0], [M.schau2, 1]]) {
    const [x0, x1, z0, z1, h] = q; f.k(x0, x1, h - 0.06, h, z0, z1, F(EICHE), S.holz, '', 0.008); for (const x of [x0 + 0.08, x1 - 0.08]) f.k(x - 0.04, x + 0.04, 0, h - 0.06, z0 + 0.06, z1 - 0.06, F(NUSS), S.holz, 'u');
    for (let i = 0; i < 5; i++) { const x = x0 + 0.2 + i * (x1 - x0 - 0.4) / 4; kleines(x, h, (z0 + z1) / 2 + (i % 2 ? 0.14 : -0.12), 0.085 + (i % 3) * 0.018, (i + seite) % 3, [TON, WEISS, TON, SALBEI, TON][i]); }
    kanne(seite ? x0 + 0.25 : x1 - 0.25, 0, z0 - 0.2, seite ? PI : 0, seite ? ZINK : '#c8502f');
  }

  // ---- left wall: the plant wall, three steps of oak on iron brackets, the big stand before it
  { const [x0, x1, z0, z1] = M.regal; for (let j = 0; j < 3; j++) { const y = 0.55 + j * 0.62, tief = x1 - j * 0.18; f.k(x0, tief, y - 0.045, y, z0, z1, F(EICHE), S.holz, '', 0.008); for (let z = z0 + 0.15; z < z1; z += 1.25) f.stab([x0, y - 0.34, z], [tief - 0.08, y - 0.05, z], 0.016, F(EISEN), S.metall);
      for (let i = 0; i < 9; i++) { const z = z0 + 0.22 + i * (z1 - z0 - 0.44) / 8, art = (i + j * 3) % 4; kleines((x0 + tief) / 2 + (i % 2) * 0.06, y, z, 0.085 + ((i * 2 + j) % 3) * 0.016, art, [TON, TON, WEISS, SALBEI, '#2a2a30'][(i + j) % 5]); } }
    for (let z = z0 + 0.4; z < z1; z += 1.1) { f.zyl(x0 + 0.06, z, 2.75, 2.77, 0.02, 0.02, 6, F(EISEN), S.metall); kleines(x0 + 0.2, 2.55, z, 0.11, 3, TON); } }
  stell('etagere', 1.25, 0, -6.35, PI / 2, 1); schild('etagere', 1.5, -5.65, 0.9);
  stell('monstera', 0.75, 0, -1.75, 0.4, 0); schild('monstera', 1.15, -1.4, 0.7);

  // ---- right: the garden corner, laid out like a little yard: flagstones, bench, parasol, fire bowl, tools on the wall
  { const [x0, x1, z0, z1] = [5.9, 8.1, -5.4, -1.9]; for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) f.k(x0 + i * (x1 - x0) / 4 + 0.03, x0 + (i + 1) * (x1 - x0) / 4 - 0.03, 0.012, 0.022, z0 + j * (z1 - z0) / 5 + 0.03, z0 + (j + 1) * (z1 - z0) / 5 - 0.03, F(['#a8a294', '#98968a', '#b4ac9a'][(i * 2 + j) % 3]), S.stein, 'u'); }
  stell('gartenbank', 7.75, 0.02, -3.2, -PI / 2, 2); stell('schirm', 7.25, 0.02, -4.55, -PI / 2, 0); stell('feuerschale', 6.5, 0.02, -3.0, 0, 0);
  schild('gartenbank', 7.25, -2.25, -0.7); schild('schirm', 6.5, -4.65, -PI / 2); schild('feuerschale', 5.95, -2.65, -0.8);
  stell('olive', 7.65, 0, -1.75, 0.3, 1); schild('olive', 7.1, -1.4, -0.7);
  f.in(8.1, 0, -3.25, -PI / 2, () => { f.k(-1.0, 1.0, 1.86, 1.94, 0, 0.04, F(NUSS), S.holz, 'h', 0.008); for (const [u, art] of [[-0.75, 0], [-0.4, 1], [-0.05, 2]]) { f.stab([u, 1.9, 0.07], [u, 1.25, 0.07], 0.02, F(EICHE), S.holz); if (art === 0) f.k(u - 0.08, u + 0.08, 1.02, 1.26, 0.05, 0.08, F(ZINK), S.metall, '', 0.02); else if (art === 1) for (const q of [-0.07, -0.023, 0.023, 0.07]) f.stab([u, 1.28, 0.07], [u + q, 1.05, 0.08], 0.01, F(ZINK), S.metall); else { f.k(u - 0.11, u + 0.11, 1.2, 1.26, 0.05, 0.08, F(EISEN), S.metall); for (let k = 0; k < 5; k++) f.stab([u - 0.09 + k * 0.045, 1.2, 0.065], [u - 0.09 + k * 0.045, 1.12, 0.065], 0.008, F(EISEN), S.metall); } }
    for (let i = 0; i < 20; i++) { const P = (k) => [0.55 + Math.cos(k / 10 * PI) * (0.25 - (k > 10 ? 0.04 : 0)), 1.6 + Math.sin(k / 10 * PI) * (0.25 - (k > 10 ? 0.04 : 0)), 0.05 + k * 0.002]; f.stab(P(i), P(i + 1), 0.022, F('#3f7a4a'), S.lack); } });

  // ---- the middle table: herbs, cacti, cans, price on a tag
  { const [x0, x1, z0, z1, h] = M.insel; f.k(x0, x1, h - 0.06, h, z0, z1, F(EICHE), S.holz, '', 0.01); f.k(x0 + 0.06, x1 - 0.06, 0.2, 0.25, z0 + 0.06, z1 - 0.06, F(NUSS), S.holz); for (const x of [x0 + 0.06, x1 - 0.06]) for (const z of [z0 + 0.06, z1 - 0.06]) f.k(x - 0.035, x + 0.035, 0, h - 0.06, z - 0.035, z + 0.035, F(NUSS), S.holz, 'u');
    stell('kraeuter', x0 + 0.4, h, z1 - 0.18, 0, 0); stell('kakteen', x1 - 0.35, h, z1 - 0.2, 0, 1); stell('giesskanne', x0 + 0.35, h, z0 + 0.22, 0.6, 2); stell('kraeuter', x1 - 0.42, h, z0 + 0.2, 0, 2);
    for (let i = 0; i < 6; i++) kleines(x0 + 0.62 + (i % 3) * 0.2, h, (z0 + z1) / 2 - 0.12 + (i >> 1) % 2 * 0.22, 0.062, i % 3, i % 2 ? WEISS : TON);
    for (let i = 0; i < 4; i++) sack(x0 + 0.22 + i * 0.36, (z0 + z1) / 2 + 0.02, 0.1 * (i % 2 ? 1 : -1), '#b89a6a'); }

  // ---- the potting bench, which is the counter: drawers, soil tray, scales, pots stacked, the till
  { const [x0, x1, z0, z1, h] = M.theke; f.k(x0, x1, 0, h - 0.07, z0, z1, F(SALBEI), S.lack, 'u', 0.03); for (let x = x0 + 0.08; x < x1 - 0.4; x += 0.6) { for (const y of [0.18, 0.52]) { f.k(x, x + 0.52, y, y + 0.27, z1, z1 + 0.02, F(SALBEI, 1.18), S.lack, 'h', 0.008); f.kugel(x + 0.26, y + 0.17, z1 + 0.035, 0.022, 7, F('#c9a45a'), S.metall); } } f.k(x0 - 0.06, x1 + 0.06, h - 0.07, h, z0 - 0.05, z1 + 0.09, F(EICHE), S.holz, '', 0.02);
    f.k(x0 + 0.15, x0 + 0.85, h, h + 0.09, z0 + 0.1, z1 - 0.15, F(ZINK), S.metall, '', 0.012); f.k(x0 + 0.19, x0 + 0.81, h + 0.09, h + 0.11, z0 + 0.14, z1 - 0.19, F(ERDE), S.stoff, 'u'); f.stab([x0 + 0.55, h + 0.12, z0 + 0.3], [x0 + 0.72, h + 0.2, z1 - 0.2], 0.018, F(EICHE), S.holz);
    for (let i = 0; i < 4; i++) topf(x0 + 1.05, h + i * 0.045, z0 + 0.25, 0.09 - i * 0.004); topf(x0 + 1.28, h, z1 - 0.18, 0.07, WEISS);
    f.k(x1 - 0.55, x1 - 0.2, h, h + 0.1, z0 + 0.2, z0 + 0.5, F('#c9a45a'), S.metall, '', 0.02); f.k(x1 - 0.5, x1 - 0.25, h + 0.1, h + 0.28, z0 + 0.24, z0 + 0.3, F(EISEN), S.metall);
    kleines(x1 - 0.85, h, z1 - 0.2, 0.08, 1, WEISS); tafel('gh_liefern', x1 - 0.5, 0.55, z1 + 0.03, 0.62, 0.31); }

  // ---- behind the counter: seed packets in a rack, the care board, the name over them
  { const [x0, x1, z0] = [M.theke[0], M.theke[1], -9.69]; for (let j = 0; j < 3; j++) { const y = 1.15 + j * 0.34; f.k(x0, x1, y - 0.03, y, z0, z0 + 0.1, F(EICHE), S.holz, '', 0.006); ['gh_basil', 'gh_tomato', 'gh_poppy', 'gh_mint'].forEach((n, i) => { for (let k = 0; k < 2; k++) tafel([`gh_basil`, 'gh_tomato', 'gh_poppy', 'gh_mint'][(i + j) % 4], x0 + 0.22 + i * 0.6 + k * 0.22, y + 0.14, z0 + 0.09 - k * 0.002, 0.19, 0.26); }); }
    tafel('gh_marke', (x0 + x1) / 2, 2.75, z0 + 0.03, 2.3, 0.72); }
  f.in(8.1, 0, -6.2, -PI / 2, () => { f.k(-0.45, 0.45, 1.25, 2.4, -0.01, 0.03, F(NUSS), S.holz, 'h', 0.01); tafel('gh_pflege', 0, 1.825, 0.036, 0.8, 1.0); });

  // ---- back right: the conservatory, big ones under the iron arch (the sky behind it is painted by raumlicht.js)
  { const [x0, x1, z0, z1] = M.dschungel, m = (x0 + x1) / 2, q = -9.68, R = 1.55, K = 1.75;
    for (const u of [-R, -R / 2, 0, R / 2, R]) f.stab([m + u, 0.4, q], [m + u, K + Math.sqrt(R * R - u * u), q], 0.028, F(WEISS), S.metall);
    for (const y of [0.4, 1.05, K]) f.stab([m - R, y, q], [m + R, y, q], 0.028, F(WEISS), S.metall);
    for (const rr of [R, R * 0.55]) for (let i = 0; i < 20; i++) { const P = (k) => [m + Math.cos(k / 20 * PI) * rr, K + Math.sin(k / 20 * PI) * rr, q]; f.stab(P(i), P(i + 1), 0.04, F(WEISS), S.metall); }
    f.k(x0, x1, 0, 0.16, z0, z0 + 0.5, F('#8a4a32'), S.ziegel, 'u'); }
  stell('palme', 7.55, 0, -9.15, 0.2, 0); stell('geigenfeige', 5.15, 0, -9.25, 0.5, 1); stell('monstera', 6.35, 0.16, -9.4, -0.3, 3); stell('olive', 5.6, 0, -8.35, 1.2, 0); stell('palme', 6.9, 0, -8.5, 2.2, 3);
  for (const [x, z, R, art] of [[6.1, -8.75, 0.12, 1], [7.55, -8.05, 0.14, 2], [4.75, -8.55, 0.1, 0]]) kleines(x, 0, z, R, art, TON);
  stell('geigenfeige', 0.75, 0, -9.2, 1.1, 0); stell('monstera', 0.8, 0, -8.15, 2.0, 1); stell('palme', 4.35, 0, -9.2, 4, 2);
  for (const [x, z, R, art] of [[1.35, -9.35, 0.13, 2], [0.65, -7.5, 0.12, 0], [4.55, -7.95, 0.13, 1], [5.05, -7.55, 0.09, 3], [7.85, -7.4, 0.12, 0], [7.8, -5.4, 0.14, 1], [7.8, -5.85, 0.1, 2], [0.65, -5.85, 0.12, 2]]) kleines(x, 0, z, R, art, art % 2 ? WEISS : TON);
  // a second shelf on the right wall, over the care board and beside it
  for (const [z0, z1] of [[-8.0, -6.9], [-5.6, -4.4]]) { f.k(7.86, 8.1, 2.56, 2.6, z0, z1, F(EICHE), S.holz, '', 0.008); for (let i = 0; i < 4; i++) kleines(7.96, 2.6, z0 + 0.15 + i * (z1 - z0 - 0.3) / 3, 0.09, (i * 3) % 4, [TON, SALBEI, WEISS][i % 3]); }
  schild('palme', 7.6, -7.65, -0.5); schild('geigenfeige', 4.85, -7.9, 0.4);

  // ---- soil sacks by the door, a wheelbarrow of seedlings, the mat, the trailing plants one hangs on a wall
  sack(2.75, -0.75, 0.2, '#a8884e'); sack(2.75, -1.1, -0.15, '#8a6a42'); sack(2.35, -0.85, 1.4, '#b89a6a');
  f.in(5.55, 0, -1.3, -0.5, () => { f.k(-0.34, 0.34, 0.3, 0.52, -0.24, 0.24, F('#3f7a6a'), S.lack, '', 0.07); f.zyl(0.34, 0, 0.02, 0.28, 0.06, 0.06, 10, F(EISEN), S.metall); for (const z of [-0.18, 0.18]) { f.stab([-0.62, 0.55, z], [0.34, 0.2, z * 0.4], 0.018, F(EICHE), S.holz); f.stab([-0.25, 0.32, z], [-0.32, 0, z], 0.018, F(EISEN), S.metall); } for (let i = 0; i < 6; i++) kleines(-0.2 + (i % 3) * 0.2, 0.46, i > 2 ? 0.11 : -0.11, 0.06, i % 3, TON); });
  stell('ampel', 8.0, 1.7, -7.6, -PI / 2, 0); stell('ampel', 0.4, 1.9, -7.7, PI / 2, 1); stell('ampel', 0.4, 1.6, -8.7, PI / 2, 2);
  f.k(3.4, 4.75, 0.012, 0.028, -1.15, -0.5, F('#5a6a3a'), S.stoff, 'u');
}

// outside (frame of the front): a glass lantern either side of the door and a round hanging sign with a leaf
export function greenhouseFront(f) {
  for (const x of [3.05, 5.05]) { f.k(x - 0.05, x + 0.05, 2.55, 2.62, 0.12, 0.3, F(EISEN), S.metall); f.zyl(x, 0.3, 2.28, 2.52, 0.07, 0.1, 8, F('#ffdca0'), S.leucht, ''); f.zyl(x, 0.3, 2.5, 2.6, 0.13, 0.04, 8, F(EISEN), S.metall, 'o'); }
  f.in(7.9, 3.0, 0.15, 0, () => { f.stab([0, 0.5, 0], [0, 0.5, 0.85], 0.04, F(EISEN), S.metall); f.stab([0, 0.5, 0.5], [0, 0.36, 0.5], 0.015, F(EISEN), S.metall);
    for (const s of [1, -1]) f.in(s * 0.035, 0, 0.5, s * PI / 2, () => { for (let i = 0; i < 24; i++) { const P = (k, R) => [Math.cos(k / 12 * PI) * R, Math.sin(k / 12 * PI) * R, 0]; f.dreieck([0, 0, 0], P(i, 0.36), P(i + 1, 0.36), F('#2f4a38'), S.lack, [0, 0, 1]); f.stab(P(i, 0.36), P(i + 1, 0.36), 0.035, F(WEISS), S.lack); }
      for (const [a, b] of [[[-0.2, -0.16], [0.2, 0.2]]]) { f.stab([...a, 0.02], [...b, 0.02], 0.022, F('#c8dcae'), S.lack); f.dreieck([...a, 0.015], [0.2, -0.1, 0.015], [...b, 0.015], F('#8ab858'), S.lack, [0, 0, 1]); f.dreieck([...a, 0.015], [-0.18, 0.14, 0.015], [...b, 0.015], F('#6f9440'), S.lack, [0, 0, 1]); } }); });
}
