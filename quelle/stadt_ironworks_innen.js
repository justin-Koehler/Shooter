// IRONWORKS (Justin, 31.12., "Living Spaces": workbenches and industrial fittings; every room as good as Nora's Kiosk): an old
// bakery turned smithy. A crane rail under the ceiling, the benches with their pegboards on the left, shelving on the right, a
// steel table in the middle, the counter, and at the back the forge that still burns with the anvil before it. What one can buy
// stands here as the very piece that is delivered (moebelbild.js). Frame as in stadt_laeden_innen.js: x along the front, z < 0
// inwards. Light: raumlicht.js. Boxes: MOEBEL_LAEDEN.ironworks.
import { S, F, lcg } from './brooklynform.js';
import { TAFELN, satz, grund } from './stadt_ga_tafeln.js';
import { male } from './moebelbild.js';
import { KATALOG } from './moebel.js';

const PI = Math.PI, SERIF = 'Georgia, "Times New Roman", serif';
const GLUT = '#ff9a3a', RUSS = '#26282e', EISEN = '#23262b', STAHL = '#8a929e', EICHE = '#a8743e', ZIEGEL = '#a8503a', GELB = '#e8b42a';

// ---- painted things: price cards, the sign inside, the order board
const karte = (name, preis) => [256, 128, (x, w, h) => { grund(x, w, h, '#e8dfc8', RUSS); satz(x, name, w * 0.9, h, { y: 42, c: RUSS, gr: 32, dick: 700 }); satz(x, `${preis} ₵`, w, h, { y: 92, c: '#a8382c', gr: 42, dick: 900 }); }];
const AUSSTELLUNG = ['werkbank', 'stahltisch', 'werkzeugwagen', 'lastenregal', 'waffenstaender', 'hocker', 'amboss', 'schweissgeraet', 'olfass', 'schleifbock', 'werkzeugkasten', 'lochwand'];
Object.assign(TAFELN, {
  ...Object.fromEntries(AUSSTELLUNG.map((id) => [`iw_${id}`, karte(KATALOG[id].name, KATALOG[id].preis)])),
  iw_marke: [512, 160, (x, w, h) => { grund(x, w, h, RUSS, GLUT); satz(x, 'IRONWORKS', w * 0.9, h, { y: 72, c: GLUT, gr: 84, dick: 900 }); satz(x, 'built to be hit', w, h, { y: 130, c: '#e8dfc8', gr: 30, f: SERIF, kippe: 'italic', dick: 400 }); }],
  iw_auftrag: [256, 320, (x, w, h) => { grund(x, w, h, '#2f3a32', '#ece4d4'); satz(x, 'ON THE ANVIL', w * 0.9, h, { y: 48, c: GELB, gr: 30, dick: 900 }); ['stair rail, no. 12', 'fire escape bolts', 'Station 9: 2 hooks', 'one garden gate', 'no armour. ask', 'somewhere else'].forEach((t, i) => satz(x, t, w * 0.9, h, { y: 100 + i * 38, c: '#ece4d4', gr: 24, f: SERIF, kippe: i > 3 ? 'italic' : '' })); }],
  iw_liefern: [320, 160, (x, w, h) => { grund(x, w, h, GELB, RUSS); satz(x, 'HEAVY? WE HAUL', w * 0.92, h, { y: 48, c: RUSS, gr: 34, dick: 900 }); satz(x, 'Into your storage.', w, h, { y: 96, c: RUSS, gr: 26 }); satz(x, 'Place it with X.', w, h, { y: 130, c: RUSS, gr: 26, dick: 800 }); }],
});

export function ironworksRaum(f, M, r0, ort) {
  const T = ort.tafeln, r = lcg(557), DECKE = 3.95;
  const tafel = (n, x, y, z, b, h) => T.push({ name: n, m: f.m.clone(), x, y, z, b, h });
  const stell = (id, x, y, z, g = 0, farbe = 0) => male(f, { id, x, y, z, g, f: farbe });
  // a price card on a steel rod, turned towards g
  const schild = (id, x, z, g, y = 0) => f.in(x, y, z, g, () => { f.stab([0, 0, 0], [0, 0.09, 0], 0.012, F(STAHL), S.metall); f.k(-0.12, 0.12, 0.08, 0.2, -0.01, 0.002, F(RUSS), S.metall, '', 0.004); tafel(`iw_${id}`, 0, 0.14, 0.006, 0.23, 0.115); });

  // ---- ceiling: the yellow crane rail, a trolley with chain and hook, shaded work lamps
  f.k(4.5, 4.8, 3.6, 3.66, -9.65, -0.5, F(GELB), S.metall, '', 0.008); f.k(4.6, 4.7, 3.66, 3.8, -9.65, -0.5, F(GELB), S.metall); f.k(4.5, 4.8, 3.8, 3.86, -9.65, -0.5, F(GELB), S.metall, '', 0.008); for (let z = -1.2; z > -9.5; z -= 2.6) f.k(4.55, 4.75, 3.86, DECKE, z - 0.06, z + 0.06, F(EISEN), S.metall);
  f.k(4.45, 4.85, 3.42, 3.6, -5.9, -5.5, F(RUSS), S.metall, '', 0.03); for (let i = 0; i < 12; i++) f.k(4.65 - (i % 2 ? 0.035 : 0.01), 4.65 + (i % 2 ? 0.035 : 0.01), 3.34 - i * 0.075, 3.42 - i * 0.075, -5.7 - (i % 2 ? 0.01 : 0.035), -5.7 + (i % 2 ? 0.01 : 0.035), F(STAHL), S.metall);
  for (let i = 0; i < 10; i++) { const a = -0.3 + i * 0.5, b = a + 0.5, P = (w) => [4.65 + Math.sin(w) * 0.1, 2.38 - Math.cos(w) * 0.1, -5.7]; f.stab(P(a), P(b), 0.035, F(GELB), S.metall); }
  for (const [x, z] of [[2.0, -2.4], [7.3, -2.4], [3.1, -5.9], [6.9, -6.4], [4.4, -8.4]]) { f.stab([x, DECKE, z], [x, 3.12, z], 0.012, F(EISEN), S.metall); f.zyl(x, z, 2.92, 3.14, 0.27, 0.07, 14, F('#2f5a6a'), S.lack, ''); f.kugel(x, 2.94, z, 0.07, 9, F('#ffe2a8'), S.leucht); }

  // ---- the window stage: an anvil, a grinder and a toolbox for the street
  { const [x0, x1, z0, z1, h] = M.schau; f.k(x0, x1, 0, h - 0.05, z0, z1, F(RUSS), S.metall, 'u', 0.02); f.k(x0 - 0.02, x1 + 0.02, h - 0.05, h, z0 - 0.02, z1 + 0.02, F(EICHE), S.holz, '', 0.008);
    stell('amboss', x0 + 0.5, h, -1.0, 0.25, 0); stell('schleifbock', x0 + 1.3, h, -0.9, -0.15, 1); stell('werkzeugkasten', x0 + 1.95, h, -0.95, 0.3, 1); schild('amboss', x0 + 0.95, -0.62, 0, h);
    stell('olfass', 7.2, 0, -0.85, 0, 1); stell('olfass', 7.9, 0, -0.8, 0, 3); stell('schweissgeraet', 6.35, 0, -0.9, -0.3, 0); schild('schweissgeraet', 6.35, -1.35, 0, 0); }

  // ---- left wall: two workbenches, each under its pegboard
  { [[-3.05, 0, 0], [-5.2, 1, 2]].forEach(([z, c, w]) => { stell('werkbank', 0.65, 0, z, PI / 2, c); stell('lochwand', 0.34, 1.3, z, PI / 2, w); });
    stell('schleifbock', 0.55, 0.92, -2.6, PI / 2, 0); stell('werkzeugkasten', 0.55, 0.92, -5.4, PI / 2 - 0.2, 0); stell('hocker', 1.45, 0, -3.35, 0, 1); schild('werkbank', 0.95, -4.15, PI / 2, 0.92); schild('lochwand', 0.42, -4.12, PI / 2, 1.5); schild('hocker', 1.45, -3.9, PI / 2); }

  // ---- right wall: shelving and tool chests
  { stell('lastenregal', 8.92, 0, -2.65, -PI / 2, 0); stell('lastenregal', 8.92, 0, -3.95, -PI / 2, 1); stell('werkzeugwagen', 8.9, 0, -5.3, -PI / 2, 1); stell('werkzeugkasten', 8.9, 0.98, -5.3, -PI / 2, 3); schild('lastenregal', 8.5, -3.3, -PI / 2, 0.72); schild('werkzeugwagen', 8.45, -5.95, -PI / 2, 0); }

  // ---- the steel table in the middle with the small things
  { const [x0, x1, z0, z1] = M.insel, m = (x0 + x1) / 2, q = (z0 + z1) / 2; stell('stahltisch', m, 0, q, 0, 0); stell('schleifbock', m - 0.35, 0.9, q, 0.3, 3); stell('werkzeugkasten', m + 0.25, 0.9, q - 0.05, -0.25, 2); schild('stahltisch', m + 0.1, q + 0.3, 0, 0.9); }

  // ---- the counter: steel front, thick planks, the order book, the board and the name behind it
  { const [x0, x1, z0, z1, h] = M.theke; f.k(x0, x1, 0, h - 0.07, z0, z1, F(RUSS), S.metall, 'u', 0.02); f.k(x0 - 0.06, x1 + 0.06, h - 0.07, h, z0 - 0.05, z1 + 0.07, F(EICHE), S.holz, '', 0.015); for (let x = x0 + 0.1; x < x1; x += 0.22) for (const y of [0.1, h - 0.17]) f.kugel(x, y, z1 + 0.005, 0.018, 6, F(STAHL), S.metall);
    tafel('iw_liefern', x0 + 0.65, 0.55, z1 + 0.012, 0.76, 0.38); f.k(x1 - 0.55, x1 - 0.2, h, h + 0.12, z0 + 0.2, z0 + 0.52, F('#5a6068'), S.metall, '', 0.025); f.k(x1 - 0.5, x1 - 0.25, h + 0.12, h + 0.3, z0 + 0.24, z0 + 0.3, F(EISEN), S.metall);
    f.k(x0 + 0.45, x0 + 0.85, h, h + 0.04, z1 - 0.4, z1 - 0.12, F('#7a2a24'), S.stoff, '', 0.006); for (let i = 0; i < 6; i++) f.stab([x0 + 1.05 + i * 0.07, h + 0.015, z1 - 0.35], [x0 + 1.05 + i * 0.07, h + 0.015, z1 - 0.15 - i % 3 * 0.03], 0.02, F(STAHL), S.metall); }
  tafel('iw_marke', 6.9, 2.8, -9.69, 2.5, 0.78); f.in(9.2, 0, -8.3, -PI / 2, () => { f.k(-0.45, 0.45, 1.15, 2.3, -0.01, 0.03, F(EICHE), S.holz, 'h', 0.01); tafel('iw_auftrag', 0, 1.725, 0.036, 0.8, 1.0); });

  // ---- the forge: brick hearth, glowing coals, the iron hood and its pipe
  { const [x0, x1, z0, z1, h] = M.esse, m = (x0 + x1) / 2, q = (z0 + z1) / 2; f.k(x0, x1, 0, h - 0.18, z0, z1, F(ZIEGEL), S.ziegel, 'u'); f.k(x0 - 0.04, x1 + 0.04, h - 0.18, h - 0.06, z0, z1 + 0.04, F('#5a5458'), S.stein, '', 0.012);
    for (const [a, b, c, d] of [[x0, x1, z0, z0 + 0.14], [x0, x1, z1 - 0.14, z1], [x0, x0 + 0.18, z0, z1], [x1 - 0.18, x1, z0, z1]]) f.k(a, b, h - 0.06, h + 0.04, c, d, F(ZIEGEL, 0.85), S.ziegel);
    for (let i = 0; i < 46; i++) { const x = x0 + 0.24 + r() * (x1 - x0 - 0.48), z = z0 + 0.2 + r() * (z1 - z0 - 0.4), heiss = Math.hypot(x - m, z - q) < 0.42 && r() > 0.3; f.kugel(x, h - 0.04 + r() * 0.04, z, 0.05 + r() * 0.04, 6, F(heiss ? ['#ff5a1a', '#ff9a2a', '#ffd04a'][(r() * 3) | 0] : '#2a2224'), heiss ? S.leucht : S.stein); }
    for (let i = 0; i < 5; i++) f.zyl(m - 0.2 + i * 0.1, q, h, h + 0.18 + r() * 0.22, 0.05, 0, 6, F(i % 2 ? '#ffb43a' : '#ff7a1a'), S.leucht, '');
    const H = (x, y, z) => [x, y, z], A = [H(x0, 2.1, z0), H(x1, 2.1, z0), H(x1, 2.1, z1), H(x0, 2.1, z1)], B = [H(m - 0.28, 2.85, z0), H(m + 0.28, 2.85, z0), H(m + 0.28, 2.85, q), H(m - 0.28, 2.85, q)];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; f.quad(A[i], A[j], B[j], B[i], F('#3a3d46'), S.metall, [[0, 0.5, -1], [1, 0.5, 0], [0, 0.5, 1], [-1, 0.5, 0]][i]); f.stab(A[i], A[j], 0.06, F(EISEN), S.metall); }
    f.zyl(m, z0 + 0.3, 2.84, DECKE, 0.24, 0.24, 14, F('#3a3d46'), S.metall, ''); for (const y of [3.1, 3.6]) f.zyl(m, z0 + 0.3, y, y + 0.05, 0.255, 0.255, 14, F(EISEN), S.metall, '');
    for (let i = 0; i < 4; i++) { const x = x1 + 0.08 + i * 0.07; f.stab([x, 0, z0 + 0.35], [x - 0.04, 1.05, z0 + 0.08], 0.022, F(EISEN), S.metall); } f.k(x1 + 0.02, x1 + 0.4, 0, 0.45, z0 + 0.5, z0 + 0.9, F('#5a4030'), S.holz, 'u', 0.02); f.k(x1 + 0.05, x1 + 0.37, 0.43, 0.46, z0 + 0.53, z0 + 0.87, F('#3a5a6a'), S.glas, 'u'); }
  { const [x0, x1, z0, z1] = M.amboss; stell('amboss', (x0 + x1) / 2, 0, (z0 + z1) / 2, 0.3, 1); f.stab([x1 - 0.2, 0.82, z1 - 0.12], [x1 + 0.08, 0.83, z1 - 0.28], 0.026, F(EICHE), S.holz); f.k(x1 - 0.26, x1 - 0.17, 0.8, 0.87, z1 - 0.16, z1 - 0.02, F(STAHL), S.metall, '', 0.01); }

  // ---- the back wall: weapon racks and the welding cart
  { stell('waffenstaender', 3.45, 0, -9.4, 0, 0); stell('waffenstaender', 4.75, 0, -9.4, 0, 1); schild('waffenstaender', 4.1, -8.95, 0); stell('olfass', 5.4, 0, -9.3, 0, 0); schild('olfass', 5.35, -8.9, 0); }

  // ---- the back left: a third bay with the welding cart and a drum
  { stell('schweissgeraet', 0.75, 0, -7.9, PI / 2, 1); stell('olfass', 0.65, 0, -6.9, 0, 2); schild('schweissgeraet', 1.3, -7.9, PI / 2); }

  // ---- the walls: a rail of tongs and hammers behind the anvil, a finished garden gate and two gear wheels over the shelves
  { f.stab([2.75, 2.3, -9.66], [5.6, 2.3, -9.66], 0.035, F(EISEN), S.metall);
    for (let i = 0; i < 9; i++) { const x = 2.95 + i * 0.31, l = 0.4 + (i % 3) * 0.13; if (i % 2) { f.stab([x, 2.3, -9.63], [x, 2.3 - l, -9.63], 0.03, F(EICHE), S.holz); f.k(x - 0.09, x + 0.09, 2.3 - l - 0.08, 2.3 - l, -9.68, -9.58, F(STAHL), S.metall, '', 0.012); } else for (const u of [-0.04, 0.04]) { f.stab([x - u, 2.3, -9.63], [x + u, 2.3 - l * 0.6, -9.63], 0.032, F(STAHL), S.metall); f.stab([x + u, 2.3 - l * 0.6, -9.63], [x + u * 0.4, 2.3 - l - 0.06, -9.63], 0.032, F(STAHL), S.metall); } }
    f.in(9.16, 2.15, -3.3, -PI / 2, () => { for (let i = 0; i < 11; i++) { const x = -1.2 + i * 0.24, h = 0.75 + Math.sin(i / 10 * PI) * 0.35; f.stab([x, 0, 0], [x, h, 0], 0.035, F(EISEN), S.metall); f.kugel(x, h + 0.04, 0, 0.035, 6, F(GELB), S.metall); } for (const y of [0.1, 0.6]) f.stab([-1.25, y, 0], [1.25, y, 0], 0.035, F(EISEN), S.metall); });
    for (const [y, z, R, c] of [[2.4, -6.3, 0.48, '#7a5038'], [1.75, -6.95, 0.28, '#5a6068']]) f.in(9.15, y, z, -PI / 2, () => { for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, b = (i + 1) / 16 * 2 * PI, P = (w, q) => [Math.cos(w) * q, Math.sin(w) * q, 0]; f.stab(P(a, R * 0.8), P(b, R * 0.8), R * 0.2, F(c), S.metall); f.stab(P(a, R * 0.88), P(a, R * 1.08), R * 0.18, F(c), S.metall); if (i % 4 === 0) f.stab([0, 0, 0], P(a, R * 0.8), R * 0.11, F(c), S.metall); } f.kugel(0, 0, 0, R * 0.18, 10, F(EISEN), S.metall); }); }

  // ---- by the door: bar stock in a rack and the mat
  { for (let i = 0; i < 16; i++) { const x = 8.55 + (i % 4) * 0.15, z = -1.9 + (i >> 2) * 0.14; f.stab([x, 0, z], [x + 0.12, 1.6 + r() * 0.8, z - 0.02], 0.02 + (i % 3) * 0.008, F(['#5a6068', '#7a5038', '#8a929e'][i % 3]), S.metall); } for (const y of [0.35, 1.0]) f.k(8.45, 9.2, y, y + 0.05, -1.35, -1.31, F(EISEN), S.metall);
    f.k(4.0, 5.4, 0.012, 0.028, -1.15, -0.45, F('#2a2a2e'), S.stoff, 'u'); }
}

// outside (frame of the front): an anvil sign on a bracket, two caged lamps and an iron plinth with rivets
export function ironworksFront(f) {
  for (const [a, b] of [[0.55, 3.5], [5.9, 8.95]]) { f.k(a, b, 0.5, 0.6, 0.1, 0.18, F(EISEN), S.metall, '', 0.012); for (let x = a + 0.15; x < b; x += 0.3) f.kugel(x, 0.55, 0.19, 0.022, 6, F(STAHL), S.metall); }
  for (const x of [3.68, 5.72]) { f.stab([x, 2.75, 0.1], [x, 2.75, 0.32], 0.035, F(EISEN), S.metall); f.kugel(x, 2.56, 0.32, 0.09, 9, F('#ffdca0'), S.leucht); f.zyl(x, 0.32, 2.64, 2.72, 0.12, 0.05, 8, F(EISEN), S.metall, 'o'); for (let i = 0; i < 4; i++) { const u = x + Math.cos(i * PI / 2) * 0.11, w = 0.32 + Math.sin(i * PI / 2) * 0.11; f.stab([u, 2.66, w], [u, 2.46, w], 0.012, F(EISEN), S.metall); } }
  f.in(0.3, 3.4, 0.15, 0, () => { f.stab([0, 1.15, 0], [0, 1.15, 0.95], 0.05, F(EISEN), S.metall); for (const z of [0.25, 0.8]) f.stab([0, 1.15, z], [0, 0.95, z], 0.018, F(EISEN), S.metall);
    f.in(0, 0, 0.52, PI / 2, () => { f.k(-0.4, 0.4, 0.1, 0.95, -0.03, 0.03, F(RUSS), S.metall, '', 0.08); for (const s of [1, -1]) { const z = s * 0.045, k = (a, b, c, d) => f.k(a, b, c, d, z - 0.012, z + 0.012, F(GLUT), S.leucht); k(-0.25, 0.2, 0.62, 0.76); k(-0.1, 0.1, 0.42, 0.62); k(-0.22, 0.22, 0.3, 0.42); f.dreieck([0.2, 0.76, z], [0.35, 0.72, z], [0.2, 0.62, z], F(GLUT), S.leucht, [0, 0, s]); } }); });
}
