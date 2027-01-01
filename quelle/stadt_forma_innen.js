// FORMA (Justin, 31.12., "Living Spaces": the shop for modern designer furniture; every room as good as Nora's Kiosk): a calm
// showroom in arrangements one could move into: a living corner, a reading corner, a laid table, the lighting gallery at the
// back, the material wall and the counter. What one can buy stands here as the very piece that is delivered (moebelbild.js).
// Frame as in stadt_laeden_innen.js: x along the front, z < 0 inwards. Light: raumlicht.js. Boxes: MOEBEL_LAEDEN.forma.
import { S, F, lcg } from './brooklynform.js';
import { TAFELN, satz, grund, kreis, eck } from './stadt_ga_tafeln.js';
import { male } from './moebelbild.js';
import { KATALOG } from './moebel.js';

const PI = Math.PI, SERIF = 'Georgia, "Times New Roman", serif';
const EICHE = '#c99a62', NUSS = '#5a3624', MESSING = '#c9a45a', EISEN = '#23232b', WEISS = '#efe9dc', SALBEI = '#7d8f6a', TERRA = '#b8603f', TINTE = '#26364a', SENF = '#d8a03a';

// ---- painted things: name cards with the price, the sign, prints, the swatch labels
const karte = (name, preis) => [256, 128, (x, w, h) => { grund(x, w, h, '#f4efe2', '#23232b'); satz(x, name, w * 0.9, h, { y: 42, c: '#23232b', gr: 34, f: SERIF, dick: 700 }); satz(x, `${preis} ₵`, w, h, { y: 90, c: '#a8482a', gr: 40, f: SERIF, dick: 700 }); }];
const AUSSTELLUNG = ['bogensofa', 'loungesessel', 'marmortisch', 'bogenlampe', 'sideboard', 'rundtisch', 'schalenstuhl', 'kugellampe', 'spiegel'];
Object.assign(TAFELN, {
  ...Object.fromEntries(AUSSTELLUNG.map((id) => [`fo_${id}`, karte(KATALOG[id].name, KATALOG[id].preis)])),
  fo_marke: [512, 160, (x, w, h) => { grund(x, w, h, '#1c1c22'); satz(x, 'F O R M A', w, h, { y: 66, c: '#f4efe2', gr: 88, f: SERIF, dick: 700 }); x.fillStyle = '#c9a45a'; x.fillRect(w * 0.2, 112, w * 0.6, 3); satz(x, 'things worth coming home to', w, h, { y: 136, c: '#d8c8a8', gr: 30, f: SERIF, kippe: 'italic', dick: 400 }); }],
  fo_material: [384, 64, (x, w, h) => { grund(x, w, h, '#f4efe2'); satz(x, 'OAK  ·  STONE  ·  BOUCLÉ  ·  BRASS', w * 0.92, h, { c: '#23232b', gr: 28, f: SERIF, dick: 700 }); }],
  fo_liefern: [320, 192, (x, w, h) => { grund(x, w, h, '#f4efe2', '#23232b'); satz(x, 'WE DELIVER', w, h, { y: 44, c: '#23232b', gr: 40, f: SERIF, dick: 700 }); satz(x, 'to your storage,', w, h, { y: 92, c: '#4a4450', gr: 30, f: SERIF }); satz(x, 'same day.', w, h, { y: 126, c: '#4a4450', gr: 30, f: SERIF }); satz(x, 'Place it with X.', w, h, { y: 164, c: '#a8482a', gr: 28, f: SERIF, dick: 700 }); }],
  fo_plan: [256, 320, (x, w, h) => { grund(x, w, h, '#26466a', '#e8eef4'); x.strokeStyle = '#e8eef4'; x.lineWidth = 3; x.strokeRect(40, 70, 176, 100); x.strokeRect(58, 170, 14, 80); x.strokeRect(184, 170, 14, 80); x.beginPath(); x.arc(128, 70, 88, PI, 0); x.stroke(); satz(x, 'THE BEAN SOFA', w, h, { y: 280, c: '#e8eef4', gr: 24, f: SERIF }); satz(x, 'drawing 14/b', w, h, { y: 304, c: '#c8d4e0', gr: 18, f: SERIF }); }],
  fo_plakat: [256, 384, (x, w, h) => { grund(x, w, h, '#ece2d0'); kreis(x, 128, 150, 84, '#b8603f'); eck(x, '#26364a', [44, 300], [128, 120], [212, 300]); x.fillStyle = '#d8a03a'; x.fillRect(30, 262, 196, 26); satz(x, 'ROOMS', w, h, { y: 328, c: '#23232b', gr: 46, f: SERIF, dick: 700 }); satz(x, 'autumn collection', w, h, { y: 362, c: '#4a4450', gr: 22, f: SERIF, kippe: 'italic' }); }],
});

export function formaRaum(f, M, r0, ort) {
  const T = ort.tafeln, r = lcg(617), DECKE = 3.95;
  const tafel = (n, x, y, z, b, h) => T.push({ name: n, m: f.m.clone(), x, y, z, b, h });
  // a piece of the catalog at a place, in its colour number `farbe`
  const stell = (id, x, y, z, g = 0, farbe = 0) => male(f, { id, x, y, z, g, f: farbe });
  // a card on a thin brass foot, turned towards g
  const schild = (id, x, z, g, y = 0) => f.in(x, y, z, g, () => { f.zyl(0, 0, 0, 0.012, 0.05, 0.045, 10, F(MESSING), S.metall); f.stab([0, 0, 0], [0, 0.22, 0], 0.01, F(MESSING), S.metall); f.k(-0.11, 0.11, 0.2, 0.31, -0.008, 0.004, F(WEISS), S.lack, '', 0.004); tafel(`fo_${id}`, 0, 0.255, 0.008, 0.21, 0.105); });
  const buch = (x, y, z, g, c, b = 0.24) => f.in(x, y, z, g, () => { f.k(-b / 2, b / 2, 0, 0.035, -0.09, 0.09, F(c), S.stoff, '', 0.004); f.k(-b / 2 + 0.006, b / 2, 0.006, 0.029, -0.086, 0.094, F(WEISS), S.stoff, 'hl'); });
  const schale = (x, y, z, c, R = 0.13) => { f.zyl(x, z, y, y + 0.05, R * 0.55, R, 16, F(c), S.lack, 'u'); for (let i = 0; i < 3; i++) f.kugel(x + Math.cos(i * 2.2) * R * 0.4, y + 0.07, z + Math.sin(i * 2.2) * R * 0.4, 0.038, 9, F(['#e0882a', '#d8c04a', '#8aa84a'][i]), S.lack); };
  const teppich = (x0, x1, z0, z1, a, b) => { f.k(x0, x1, 0.012, 0.02, z0, z1, F(a), S.tuch, 'u'); f.k(x0 + 0.1, x1 - 0.1, 0.02, 0.023, z0 + 0.1, z1 - 0.1, F(b), S.tuch, 'u'); f.k(x0 + 0.17, x1 - 0.17, 0.023, 0.026, z0 + 0.17, z1 - 0.17, F(a), S.tuch, 'u'); for (let x = x0 + 0.03; x < x1; x += 0.07) for (const [p, q] of [[z0 - 0.09, z0], [z1, z1 + 0.09]]) f.k(x, x + 0.018, 0.012, 0.016, p, q, F(WEISS), S.stoff, 'u'); };
  const pflanze = (x, z, h, topf) => { f.zyl(x, z, 0, 0.42, 0.2, 0.27, 16, F(topf), S.stein); f.zyl(x, z, 0.4, 0.43, 0.24, 0.24, 16, F('#3a2a1c'), S.stoff); let v = [x, 0.4, z]; for (let i = 1; i <= 3; i++) { const q = [x + (r() - 0.5) * 0.12, 0.4 + i * (h - 0.6) / 3, z + (r() - 0.5) * 0.12]; f.stab(v, q, 0.045 - i * 0.007, F('#6a4a30'), S.holz); v = q; } for (let i = 0; i < 26; i++) { const a = i * 2.4, y = h - 0.1 - (i % 7) * 0.13, R = 0.08 + (i % 4) * 0.07, P = [x + Math.cos(a) * R, y, z + Math.sin(a) * R]; f.stab([x, y - 0.1, z], P, 0.008, F('#4a6a30'), S.gras); f.kugel(P[0], P[1], P[2], 0.085, 8, F(['#3f6a30', '#55803a', '#6f9440'][i % 3]), S.gras, 0.35); } };
  // a pendant on a black cord: kind 0 dome, 1 paper lantern, 2 glass globe
  const haengt = (x, y, z, art, c) => { f.stab([x, DECKE, z], [x, y + 0.14, z], 0.012, F(EISEN), S.lack); f.zyl(x, z, DECKE - 0.04, DECKE, 0.07, 0.07, 10, F(EISEN), S.lack, 'u'); if (art === 1) { f.kugel(x, y, z, 0.34, 20, F('#fbe6b8'), S.leucht, 0.72); for (const q of [-0.16, -0.06, 0.06, 0.16]) for (let i = 0; i < 20; i++) { const R = Math.sqrt(0.34 * 0.34 - (q / 0.72) ** 2) + 0.004, P = (k) => [x + Math.cos(k / 10 * PI) * R, y + q, z + Math.sin(k / 10 * PI) * R]; f.stab(P(i), P(i + 1), 0.007, F('#c89a64'), S.holz); } } else if (art === 2) { f.kugel(x, y, z, 0.15, 16, F('#ffe6b8'), S.leucht); f.zyl(x, z, y + 0.12, y + 0.19, 0.06, 0.03, 10, F(MESSING), S.metall); } else { f.zyl(x, z, y - 0.02, y + 0.16, 0.24, 0.08, 20, F(c), S.lack, 'o'); f.zyl(x, z, y + 0.15, y + 0.2, 0.08, 0.04, 12, F(MESSING), S.metall); f.zyl(x, z, y - 0.03, y - 0.015, 0.18, 0.18, 20, F('#ffe2a8'), S.leucht, 'ou'); } };

  // ---- ceiling: plaster ribs, two black tracks with spots over the aisle, the pendants
  for (const z of [-1.4, -5.6, -9.2]) f.k(0.3, 8.3, 3.8, DECKE, z - 0.09, z + 0.09, F(WEISS), S.putz, 'o', 0.02);
  for (const x of [3.4, 5.2]) { f.k(x - 0.025, x + 0.025, DECKE - 0.07, DECKE - 0.03, -12, -0.8, F(EISEN), S.metall); for (let z = -1.9; z > -12; z -= 1.9) f.in(x, DECKE - 0.09, z, x < 4 ? -0.9 : 0.9, () => { f.stab([0, 0.02, 0], [0.1, -0.1, 0], 0.085, F(EISEN), S.metall); f.kugel(0.105, -0.106, 0, 0.032, 8, F('#fff0c8'), S.leucht); }); }
  haengt(2.0, 2.3, -7.25, 1); haengt(6.1, 2.95, -5.5, 0, EISEN); haengt(6.0, 2.7, -10.2, 2); haengt(6.7, 2.95, -10.9, 2); haengt(7.4, 2.45, -11.1, 2); haengt(5.4, 3.1, -11.3, 0, TERRA); haengt(7.7, 3.05, -9.7, 0, SALBEI); haengt(4.7, 3.05, -9.4, 0, SENF);

  // ---- the two windows: a chair on a plinth, a family of lamps on the other
  for (const q of [M.schau1, M.schau2]) { f.k(q[0], q[1], 0, q[4] - 0.03, q[2], q[3], F(TINTE), S.lack, 'u', 0.02); f.k(q[0] - 0.02, q[1] + 0.02, q[4] - 0.03, q[4], q[2] - 0.02, q[3] + 0.02, F(EICHE), S.holz, '', 0.006); }
  stell('schalenstuhl', 1.25, 0.3, -0.88, 0.35, 1); stell('vase', 1.75, 0.3, -0.82, 0, 2);
  stell('kugellampe', 6.6, 0.3, -0.82, 0, 1); f.zyl(7.1, -0.9, 0.3, 0.72, 0.13, 0.13, 16, F(WEISS), S.stein); stell('kugellampe', 7.1, 0.72, -0.9, 0, 0); buch(6.95, 0.3, -0.65, 0.3, TERRA); schild('kugellampe', 6.45, -0.62, 0, 0.3); schild('schalenstuhl', 1.85, -0.6, 0, 0.3);
  pflanze(7.95, -0.65, 1.9, WEISS); pflanze(0.62, -0.68, 1.5, TERRA);

  // ---- living corner, left: the bean sofa under a sage arch, marble table, arc lamp, prints
  teppich(0.5, 3.1, -4.4, -1.6, TERRA, '#e8d6b8');
  stell('bogensofa', 0.82, 0.02, -3.0, PI / 2, 0); stell('marmortisch', 2.25, 0.02, -3.0, PI / 2, 0); stell('bogenlampe', 0.55, 0, -4.6, -PI / 2, 0);
  buch(2.2, 0.42, -3.28, 1.6, TINTE, 0.28); buch(2.2, 0.455, -3.28, 1.75, SENF, 0.22); schale(2.28, 0.42, -2.8, WEISS);
  stell('kunstdruck', 0.33, 1.35, -3.4, PI / 2, 0); stell('kunstdruck', 0.33, 1.35, -2.55, PI / 2, 1); schild('bogensofa', 1.35, -1.72, 0.9); schild('bogenlampe', 0.9, -5.35, 0.9); schild('marmortisch', 2.5, -2.38, 0.6);

  // ---- reading corner, right: lounge chair, a side table with a globe, the round mirror in the terracotta arch
  teppich(6.0, 8.15, -4.6, -1.5, TINTE, '#d8c8a8');
  stell('loungesessel', 7.05, 0.02, -2.4, -PI / 2 - 0.35, 1);
  stell('rundtisch', 7.75, 0, -4.0, 0, 1); stell('kugellampe', 7.85, 0.75, -4.05, 0, 0); buch(7.55, 0.75, -3.8, 0.5, '#e8dfcb'); buch(7.55, 0.785, -3.8, 0.2, TERRA, 0.2); stell('vase', 7.5, 0.75, -4.2, 0, 1);
  stell('spiegel', 8.27, 1.2, -2.45, -PI / 2, 0); schild('loungesessel', 6.3, -1.9, -0.7);
  f.k(8.05, 8.3, 0.86, 0.9, -3.45, -3.05, F(EICHE), S.holz); schild('spiegel', 8.16, -3.25, -PI / 2, 0.9);

  // ---- the laid table: four shell chairs, plates, glasses, a carafe
  teppich(0.75, 3.25, -8.5, -6.0, SALBEI, '#e8d6b8');
  stell('rundtisch', 2.0, 0.02, -7.25, 0, 0);
  for (const [a, farbe] of [[0, 1], [PI / 2, 0], [PI, 2], [-PI / 2, 0]]) stell('schalenstuhl', 2.0 - Math.sin(a) * 0.68, 0.02, -7.25 - Math.cos(a) * 0.68, a, farbe);
  for (const a of [0.1, PI / 2 + 0.1, PI + 0.1, -PI / 2 + 0.1]) { const x = 2.0 + Math.sin(a) * 0.32, z = -7.25 + Math.cos(a) * 0.32; f.zyl(x, z, 0.77, 0.782, 0.1, 0.12, 20, F(TINTE), S.lack); f.zyl(x, z, 0.782, 0.792, 0.07, 0.085, 20, F(WEISS), S.lack); const u = x + Math.cos(a) * 0.15, w = z - Math.sin(a) * 0.15; f.zyl(u, w, 0.77, 0.87, 0.028, 0.034, 10, F('#c8e4e8'), S.glas, ''); }
  stell('vase', 2.0, 0.77, -7.25, 0, 0); f.zyl(2.14, -7.12, 0.77, 0.98, 0.05, 0.03, 12, F('#a8d0d8'), S.glas); schild('rundtisch', 3.05, -6.25, 0.4); schild('schalenstuhl', 0.85, -8.25, 0.7);

  // ---- the podium in the middle: this week's piece under its own spot
  { const [x0, x1, z0, z1, h] = M.podest, x = (x0 + x1) / 2, z = (z0 + z1) / 2; f.zyl(x, z, 0, 0.06, 0.48, 0.48, 32, F(MESSING), S.metall, 'u'); f.zyl(x, z, 0.06, h, 0.46, 0.46, 32, F(WEISS), S.lack); f.zyl(x, z, h, h + 0.5, 0.17, 0.13, 20, F(NUSS), S.holz); stell('vase', x, h + 0.5, z, 0, 0); }

  // ---- sideboard under the big print in the sage arch, right
  stell('sideboard', 8.05, 0, -7.0, -PI / 2, 0); stell('kugellampe', 8.05, 0.75, -6.45, 0, 2); stell('vase', 8.05, 0.75, -7.6, 0, 3); schale(7.98, 0.75, -7.15, TINTE); buch(8.0, 0.75, -6.85, PI / 2, WEISS); buch(8.0, 0.785, -6.85, PI / 2 + 0.2, TERRA, 0.2);
  stell('kunstdruck', 8.27, 1.25, -7.0, -PI / 2, 3); schild('sideboard', 7.55, -6.05, -PI / 2);

  // ---- the material wall, left, behind the table: swatch boards of wood, stone, cloth, metal
  f.in(0.31, 0, -8.7, PI / 2, () => {
    const B = [[[EICHE, '#a8713e', NUSS, '#3a2a22'], S.holz], [[WEISS, '#b8b0a8', '#3a4a44', '#b8806a'], S.stein], [['#e8dfcb', TERRA, SALBEI, TINTE], S.stoff], [[MESSING, '#c9d0da', '#b87a4a', EISEN], S.metall]];
    B.forEach(([reihe, st], j) => { const y = 1.12 + j * 0.34; f.k(0, 1.5, y - 0.03, y - 0.005, 0, 0.09, F(EICHE), S.holz); reihe.forEach((c, i) => f.k(0.06 + i * 0.36, 0.36 + i * 0.36, y, y + 0.27, 0.01, 0.04 + (i % 2) * 0.012, F(c), st, 'h', 0.012)); });
    tafel('fo_material', 0.75, 2.62, 0.02, 1.4, 0.23);
  });

  // ---- the lighting gallery at the back right: the terracotta sofa, shelves of lamps and vessels before the slats
  teppich(5.35, 8.2, -11.5, -9.4, '#e8d6b8', TINTE);
  stell('bogensofa', 6.8, 0.02, -10.35, -0.08, 1); stell('vase', 5.35, 0, -10.0, 0, 1); f.zyl(8.0, -9.55, 0, 0.5, 0.17, 0.17, 18, F(NUSS), S.holz); stell('kugellampe', 8.0, 0.5, -9.55, 0, 3);
  { const [x0, x1, z0, z1] = M.regal; for (const x of [x0 + 0.02, (x0 + x1) / 2, x1 - 0.02]) f.k(x - 0.015, x + 0.015, 0, 2.3, z1 - 0.03, z1, F(MESSING), S.metall, 'u'); [0.45, 1.05, 1.65, 2.25].forEach((y, j) => { f.k(x0, x1, y - 0.045, y, z0, z1, F(NUSS), S.holz, '', 0.008); if (y > 2) return; for (let i = 0; i < 6; i++) { const x = x0 + 0.28 + i * 0.5, art = (i + j * 2) % 5; if (art === 0) stell('kugellampe', x, y, z1 - 0.2, 0, (i + j) % 4); else if (art === 1) stell('vase', x, y, z1 - 0.2, 0, (i + j) % 4); else if (art === 2) { buch(x, y, z1 - 0.2, 0.1, [TERRA, TINTE, SALBEI][j % 3]); buch(x, y + 0.035, z1 - 0.2, -0.15, WEISS, 0.2); schale(x, y + 0.07, z1 - 0.2, SENF, 0.07); } else if (art === 3) { for (let k = 0; k < 3; k++) f.zyl(x - 0.12 + k * 0.12, z1 - 0.2, y, y + 0.1 + (k % 2) * 0.12, 0.045, 0.035, 12, F([WEISS, TERRA, TINTE][(k + j) % 3]), S.lack); } else stell('tischlampe', x, y, z1 - 0.2, 0, i % 4); } }); }

  // ---- back left: the sign in a lit arch, shelves with books and pieces, the counter before them
  { const x = 2.4, z = -12.68; for (let i = 0; i < 24; i++) { const P = (k) => [x + Math.cos(k / 24 * PI) * 1.75, 1.85 + Math.sin(k / 24 * PI) * 1.75, z + 0.04]; f.stab(P(i), P(i + 1), 0.045, F('#ffdca0'), S.leucht); } for (const s of [-1.75, 1.75]) f.stab([x + s, 0, z + 0.04], [x + s, 1.85, z + 0.04], 0.045, F('#ffdca0'), S.leucht); tafel('fo_marke', x, 2.75, z + 0.03, 2.2, 0.69);
    const [x0, x1, z0, z1] = M.nische; [0.95, 1.55, 2.1].forEach((y, j) => { f.k(x0 + 0.2, x1 - 0.2, y - 0.04, y, z0, z0 + 0.32, F(EICHE), S.holz, '', 0.008); for (let i = 0; i < 7; i++) { const u = x0 + 0.5 + i * 0.44; if ((i + j) % 3 === 0) stell('vase', u, y, z0 + 0.16, 0, (i + j) % 4); else if ((i + j) % 3 === 1) for (let k = 0; k < 5; k++) f.k(u - 0.13 + k * 0.055, u - 0.085 + k * 0.055, y, y + 0.2 + ((k * 3 + i) % 4) * 0.02, z0 + 0.04, z0 + 0.22, F([TERRA, WEISS, TINTE, SALBEI, SENF][(k + i + j) % 5]), S.stoff, 'u'); else schale(u, y, z0 + 0.17, [WEISS, TERRA][j % 2], 0.1); } });
    f.k(x0 + 0.2, x1 - 0.2, 0, 0.7, z0, z1, F(NUSS), S.holz, 'u', 0.02); for (let u = x0 + 0.28; u < x1 - 0.6; u += 0.52) f.k(u, u + 0.46, 0.08, 0.62, z1, z1 + 0.02, F(NUSS, 1.25), S.holz, 'h', 0.008); }
  { const [x0, x1, z0, z1, h] = M.theke; f.k(x0, x1, 0, h - 0.07, z0, z1, F(NUSS), S.holz, 'u', 0.03); for (let x = x0 + 0.04; x < x1 - 0.03; x += 0.07) f.k(x, x + 0.04, 0.08, h - 0.12, z1, z1 + 0.025, F(EICHE, 0.9 + r() * 0.2), S.holz, 'h', 0.008); f.k(x0 - 0.06, x1 + 0.06, h - 0.07, h, z0 - 0.05, z1 + 0.08, F(WEISS), S.stein, '', 0.022);
    f.in(x0 + 0.55, h, z0 + 0.3, PI, () => { f.k(-0.18, 0.18, 0, 0.018, -0.12, 0.12, F('#c9d0da'), S.metall); f.in(0, 0.018, -0.12, 0, () => { f.k(-0.18, 0.18, 0, 0.23, -0.014, 0, F('#c9d0da'), S.metall, '', 0.006); f.k(-0.16, 0.16, 0.02, 0.21, 0, 0.004, F('#b8e0e8'), S.leucht, 'h'); }); });
    for (let i = 0; i < 6; i++) f.in(x1 - 0.75 + i * 0.045, h + i * 0.006, z1 - 0.3, i * 0.16 - 0.4, () => f.k(-0.04, 0.04, 0, 0.005, -0.02, 0.16, F([EICHE, TERRA, SALBEI, TINTE, SENF, WEISS][i]), S.stoff));   // a fan of samples
    stell('kugellampe', x1 - 0.22, h, z0 + 0.3, 0, 0); buch(x0 + 1.2, h, z1 - 0.2, 0.2, TINTE, 0.3); schale(x0 + 0.2, h, z1 - 0.15, TERRA);
    tafel('fo_liefern', x1 - 0.5, 0.55, z1 + 0.035, 0.6, 0.36); }

  // ---- posters, the drawing of the sofa, plants, the mat
  for (const [n, x, z, g, b, h] of [['fo_plakat', 8.27, -9.3, -PI / 2, 0.75, 1.12], ['fo_plan', 0.33, -10.9, PI / 2, 0.7, 0.88], ['fo_plakat', 0.33, -5.65, PI / 2, 0.5, 0.75]]) f.in(x, 0, z, g, () => { f.k(-b / 2 - 0.04, b / 2 + 0.04, 2.0 - h / 2 - 0.04, 2.0 + h / 2 + 0.04, -0.01, 0.012, F(NUSS), S.holz, 'h', 0.01); tafel(n, 0, 2.0, 0.018, b, h); });
  pflanze(0.65, -9.6, 2.1, TINTE); pflanze(4.55, -12.2, 1.7, WEISS);
  f.k(3.65, 4.95, 0.012, 0.028, -1.15, -0.5, F('#3a342c'), S.stoff, 'u');   // the mat at the door
}

// outside (frame of the front): two black wall lamps beside the door, a round hanging sign with a chair on it
export function formaFront(f) {
  for (const x of [3.28, 5.32]) { f.k(x - 0.05, x + 0.05, 2.3, 2.6, 0.12, 0.17, F(EISEN), S.metall); f.zyl(x, 0.24, 2.28, 2.62, 0.075, 0.075, 12, F('#ffdca0'), S.leucht, ''); for (const y of [2.24, 2.62]) f.zyl(x, 0.24, y, y + 0.05, 0.1, 0.1, 12, F(EISEN), S.metall, 'ou'); }
  f.in(8.25, 3.0, 0.15, 0, () => { f.stab([0, 0.5, 0], [0, 0.5, 0.85], 0.04, F(EISEN), S.metall); f.stab([0, 0.5, 0.5], [0, 0.36, 0.5], 0.015, F(EISEN), S.metall);
    for (const s of [1, -1]) f.in(s * 0.035, 0, 0.5, s * PI / 2, () => { for (let i = 0; i < 24; i++) { const P = (k, R) => [Math.cos(k / 12 * PI) * R, Math.sin(k / 12 * PI) * R, 0]; f.dreieck([0, 0, 0], P(i, 0.36), P(i + 1, 0.36), F(WEISS), S.lack, [0, 0, 1]); f.stab(P(i, 0.36), P(i + 1, 0.36), 0.035, F(MESSING), S.metall); }
      for (const [a, b, c, d] of [[-0.12, 0.2, -0.12, -0.2], [0.12, -0.02, 0.12, -0.2], [-0.12, -0.02, 0.12, -0.02]]) f.stab([a, b, 0.02], [c, d, 0.02], 0.04, F(TERRA), S.lack); }); });
}
