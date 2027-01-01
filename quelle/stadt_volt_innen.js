// VOLT (Justin, 31.12., "Living Spaces": electronics and light; every room as good as Nora's Kiosk): a narrow dark shop that
// lives from its own wares. A window stage, a shelf of small things on the left, televisions on the right, a test bench in the
// middle, the counter with the repair corner and at the back the lamp gallery. What one can buy stands here as the very piece
// that is delivered (moebelbild.js). Frame as in stadt_laeden_innen.js: x along the front, z < 0 inwards. Light: raumlicht.js.
// Boxes: MOEBEL_LAEDEN.volt.
import { S, F, lcg } from './brooklynform.js';
import { TAFELN, satz, grund, eck } from './stadt_ga_tafeln.js';
import { male } from './moebelbild.js';
import { KATALOG } from './moebel.js';

const PI = Math.PI, SERIF = 'Georgia, "Times New Roman", serif';
const GELB = '#ffd23e', TINTE = '#1c2440', EISEN = '#23262b', STAHL = '#8a929e', EICHE = '#c99a62', TUERKIS = '#3ae0f0', PINK = '#ff4a9a';

// ---- painted things: price cards, the sign inside, the repair and delivery boards
const karte = (name, preis) => [256, 128, (x, w, h) => { grund(x, w, h, TINTE, GELB); satz(x, name, w * 0.9, h, { y: 42, c: '#f4efe2', gr: 34, dick: 700 }); satz(x, `${preis} ₵`, w, h, { y: 92, c: GELB, gr: 42, dick: 900 }); }];
const AUSSTELLUNG = ['flachtv', 'standbox', 'hifi', 'rechner', 'radio', 'stativlampe', 'lichtsaeule', 'lavalampe', 'schreiblampe', 'neonblitz', 'lichtleiste', 'lichterkette'];
Object.assign(TAFELN, {
  ...Object.fromEntries(AUSSTELLUNG.map((id) => [`vo_${id}`, karte(KATALOG[id].name, KATALOG[id].preis)])),
  vo_marke: [512, 160, (x, w, h) => { grund(x, w, h, TINTE); eck(x, GELB, [70, 18], [30, 92], [62, 92], [44, 146], [106, 62], [72, 62]); satz(x, 'VOLT', w * 0.6, h, { y: 72, c: '#f4efe2', gr: 100, dick: 900 }); satz(x, 'things with a plug', w, h, { y: 134, c: '#8ae0f0', gr: 28, f: SERIF, kippe: 'italic', dick: 400 }); }],
  vo_reparatur: [256, 320, (x, w, h) => { grund(x, w, h, '#f1e8d2', TINTE); satz(x, 'REPAIRS', w * 0.9, h, { y: 52, c: '#a8382c', gr: 48, dick: 900 }); ['radios', 'record players', 'lamps', 'no drones', 'no Helios parts'].forEach((t, i) => satz(x, t, w * 0.9, h, { y: 114 + i * 42, c: TINTE, gr: 30, f: SERIF, kippe: i > 2 ? 'italic' : '' })); }],
  vo_liefern: [320, 160, (x, w, h) => { grund(x, w, h, GELB, TINTE); satz(x, 'WE DELIVER', w * 0.92, h, { y: 48, c: TINTE, gr: 40, dick: 900 }); satz(x, 'Into your storage.', w, h, { y: 96, c: TINTE, gr: 26 }); satz(x, 'Place it with X.', w, h, { y: 130, c: TINTE, gr: 26, dick: 800 }); }],
});

export function voltRaum(f, M, r0, ort) {
  const T = ort.tafeln, r = lcg(733), DECKE = 3.95;
  const tafel = (n, x, y, z, b, h) => T.push({ name: n, m: f.m.clone(), x, y, z, b, h });
  const stell = (id, x, y, z, g = 0, farbe = 0) => male(f, { id, x, y, z, g, f: farbe });
  // a price card on a short foot, turned towards g
  const schild = (id, x, z, g, y = 0) => f.in(x, y, z, g, () => { f.stab([0, 0, 0], [0, 0.07, 0], 0.012, F(STAHL), S.metall); f.k(-0.12, 0.12, 0.06, 0.18, -0.01, 0.002, F(TINTE), S.lack, '', 0.004); tafel(`vo_${id}`, 0, 0.12, 0.006, 0.23, 0.115); });
  const kiste = (x, y, z, b, h, t, g, c) => f.in(x, y, z, g, () => { f.k(-b / 2, b / 2, 0, h, -t / 2, t / 2, F(c), S.stoff, '', 0.008); f.k(-b * 0.3, b * 0.3, h * 0.25, h * 0.7, t / 2, t / 2 + 0.004, F(r() > 0.5 ? GELB : '#f4efe2'), S.stoff, 'h'); });

  // ---- ceiling: a yellow cable tray along the shop, cables dropping to bare bulbs
  f.k(2.75, 3.05, 3.68, 3.74, -11.4, -0.5, F(GELB), S.metall, '', 0.01); for (let z = -0.8; z > -11.4; z -= 1.6) for (const x of [2.77, 3.03]) f.stab([x, 3.72, z], [x, DECKE, z], 0.012, F(EISEN), S.metall);
  for (const [x, y, z] of [[1.7, 3.0, -1.8], [4.4, 3.1, -3.2], [1.9, 3.05, -6.6], [4.3, 2.95, -7.4], [2.1, 2.85, -8.25], [4.2, 3.05, -10.4]]) { f.stab([2.9, 3.7, z], [x, 3.6, z], 0.012, F(EISEN), S.lack); f.stab([x, 3.6, z], [x, y + 0.08, z], 0.008, F(EISEN), S.lack); f.zyl(x, z, y + 0.03, y + 0.1, 0.03, 0.03, 8, F('#c9a45a'), S.metall); f.kugel(x, y - 0.03, z, 0.065, 10, F('#ffe2a8'), S.leucht); }

  // ---- the window stage: radios, a lava lamp and a television box pile for the street
  { const [x0, x1, z0, z1, h] = M.schau; f.k(x0, x1, 0, h - 0.04, z0, z1, F(TINTE), S.lack, 'u', 0.02); f.k(x0 - 0.02, x1 + 0.02, h - 0.04, h, z0 - 0.02, z1 + 0.02, F(GELB), S.lack, '', 0.008);
    stell('radio', x0 + 0.35, h, -0.8, 0.25, 0); stell('lavalampe', x0 + 0.8, h, -0.75, 0, 0); stell('radio', x0 + 1.25, h, -0.85, -0.15, 1); stell('lavalampe', x0 + 1.7, h, -0.75, 0, 1); stell('schreiblampe', x1 - 0.4, h, -0.8, -0.4, 2); schild('radio', x0 + 0.57, -0.62, 0, h); schild('lavalampe', x0 + 1.9, -0.62, 0, h); }

  // ---- left wall: steel shelving with radios, computers, lamps; the boxed stock on top; two bars of light over it
  { const [x0, x1, z0, z1] = M.regal; for (const z of [z0, (z0 + z1) / 2, z1]) for (const x of [x0 + 0.04, x1 - 0.04]) f.stab([x, 0, z], [x, 2.35, z], 0.03, F(STAHL), S.metall);
    for (const y of [0.14, 0.76, 1.38, 2.0]) f.k(x0, x1, y - 0.035, y, z0, z1, F(EICHE), S.holz, '', 0.006);
    for (let z = z0 + 0.25; z < z1 - 0.1; z += 0.45) { kiste(0.6, 0.14, z, 0.38, 0.3 + r() * 0.2, 0.46, 0, ['#8a6a42', '#a8884e', '#4a5a8a'][(r() * 3) | 0]); kiste(0.6, 2.0, z, 0.36, 0.2 + r() * 0.2, 0.44, 0, ['#8a6a42', '#5a6a58', '#a8884e'][(r() * 3) | 0]); }
    [['radio', -5.95, 0], ['radio', -5.35, 2], ['rechner', -4.55, 1], ['radio', -3.7, 3], ['radio', -3.1, 1]].forEach(([id, z, c]) => stell(id, 0.62, 0.76, z, PI / 2, c));
    [['lavalampe', -6.05, 2], ['schreiblampe', -5.4, 0], ['lavalampe', -4.75, 3], ['schreiblampe', -4.0, 1], ['lavalampe', -3.3, 0], ['lavalampe', -2.9, 1], ['schreiblampe', -2.55, 3]].forEach(([id, z, c]) => stell(id, 0.6, 1.38, z, PI / 2, c));
    schild('rechner', 0.88, -4.55, PI / 2, 0.76); schild('schreiblampe', 0.88, -4.0, PI / 2, 1.38);
    stell('lichtleiste', 0.34, 2.62, -5.4, PI / 2, 1); stell('lichtleiste', 0.34, 2.62, -3.5, PI / 2, 3); stell('lichterkette', 0.34, 2.8, -1.4, PI / 2, 0); schild('lichtleiste', 0.88, -6.15, PI / 2, 1.38); }

  // ---- right wall: a row of televisions with speakers between them, small screens above
  { for (const [z, c] of [[-3.65, 0], [-5.85, 2]]) { stell('flachtv', 5.42, 0, z, -PI / 2, c); } stell('standbox', 5.45, 0, -4.75, -PI / 2, 1); stell('standbox', 5.45, 0, -2.6, -PI / 2, 3); schild('flachtv', 5.18, -3.65, -PI / 2, 0.42); schild('standbox', 5.2, -4.75, -PI / 2, 0);
    f.in(5.7, 0, -4.75, -PI / 2, () => { for (let i = 0; i < 5; i++) { const x = -1.6 + i * 0.8; f.k(x - 0.34, x + 0.34, 1.85, 2.35, 0, 0.05, F('#15161c'), S.lack, '', 0.012); f.k(x - 0.31, x + 0.31, 1.88, 2.32, 0.05, 0.056, F(['#2a5a9a', '#7a2a6a', '#1f6a5a', '#9a5a20', '#3a3a8a'][i]), S.leucht, 'h'); for (let k = 0; k < 3; k++) f.k(x - 0.26, x - 0.05 + ((i * 3 + k) % 4) * 0.07, 2.2 - k * 0.09, 2.23 - k * 0.09, 0.056, 0.058, F('#d8f0ff'), S.leucht, 'h'); } });
    stell('lichtleiste', 5.66, 2.6, -4.75, -PI / 2, 0); stell('neonblitz', 5.66, 1.7, -8.0, -PI / 2, 2); }

  // ---- the test bench in the middle: a computer, a radio, a coil of cable
  { const [x0, x1, z0, z1, h] = M.insel; f.k(x0, x1, h - 0.06, h, z0, z1, F(EICHE), S.holz, '', 0.01); for (const x of [x0 + 0.05, x1 - 0.05]) for (const z of [z0 + 0.05, z1 - 0.05]) f.stab([x, 0, z], [x, h - 0.06, z], 0.045, F(GELB), S.metall);
    f.k(x0 + 0.05, x1 - 0.05, 0.22, 0.26, z0 + 0.05, z1 - 0.05, F(EISEN), S.metall); for (let i = 0; i < 3; i++) kiste(x0 + 0.28 + i * 0.33, 0.26, (z0 + z1) / 2, 0.28, 0.24, 0.5, 0, ['#4a5a8a', '#a8884e', '#8a6a42'][i]);
    stell('rechner', (x0 + x1) / 2, h, z0 + 0.35, 0, 0); stell('radio', x0 + 0.28, h, z1 - 0.18, 0.4, 2); stell('lavalampe', x1 - 0.15, h, z1 - 0.15, 0, 3); schild('rechner', x0 + 0.72, z1 - 0.06, 0, h); }

  // ---- the counter with the till, a half repaired radio and the soldering iron; the repair board and the name behind it
  { const [x0, x1, z0, z1, h] = M.theke; f.k(x0, x1, 0, h - 0.06, z0, z1, F(TINTE), S.lack, 'u', 0.03); f.k(x0 - 0.05, x1 + 0.05, h - 0.06, h, z0 - 0.04, z1 + 0.06, F(EICHE), S.holz, '', 0.015); f.k(x0 + 0.05, x1 - 0.05, 0.1, 0.13, z1, z1 + 0.02, F(TUERKIS), S.leucht, 'h');
    tafel('vo_liefern', x0 + 0.55, 0.55, z1 + 0.025, 0.76, 0.38); f.k(x1 - 0.5, x1 - 0.15, h, h + 0.1, z0 + 0.2, z0 + 0.5, F(STAHL), S.metall, '', 0.02); f.k(x1 - 0.45, x1 - 0.2, h + 0.1, h + 0.26, z0 + 0.24, z0 + 0.3, F(EISEN), S.metall);
    stell('radio', x0 + 0.5, h, z1 - 0.25, -0.3, 3); stell('schreiblampe', x0 + 0.95, h, z0 + 0.25, -0.6, 0); f.k(x0 + 0.85, x0 + 1.15, h, h + 0.015, z1 - 0.38, z1 - 0.12, F('#2f6a4a'), S.stoff); for (let i = 0; i < 8; i++) f.k(x0 + 0.88 + (i % 4) * 0.065, x0 + 0.91 + (i % 4) * 0.065, h + 0.015, h + 0.035, z1 - 0.34 + (i >> 2) * 0.1, z1 - 0.3 + (i >> 2) * 0.1, F(i % 3 ? '#c9a45a' : '#a8382c'), S.metall); f.stab([x0 + 1.2, h + 0.02, z1 - 0.3], [x0 + 1.4, h + 0.05, z1 - 0.15], 0.016, F('#a8382c'), S.lack); }
  f.in(0.3, 0, -8.6, PI / 2, () => { f.k(-0.45, 0.45, 1.2, 2.35, -0.01, 0.03, F(EICHE), S.holz, 'h', 0.01); tafel('vo_reparatur', 0, 1.775, 0.036, 0.8, 1.0); });
  tafel('vo_marke', 3.0, 2.85, -11.69, 2.4, 0.75);

  // ---- the lamp gallery at the back: everything lit at once
  { for (const [x, z, c] of [[0.75, -11.25, 0], [1.9, -11.35, 2]]) stell('stativlampe', x, 0, z, 0.25, c); stell('lichtsaeule', 1.35, 0, -10.95, 0, 0); stell('lichtsaeule', 0.6, 0, -10.1, 0, 2); schild('stativlampe', 1.8, -10.8, 0); schild('lichtsaeule', 1.15, -10.6, 0);
    stell('neonblitz', 2.6, 1.1, -11.66, 0, 0); stell('neonblitz', 3.45, 1.35, -11.66, 0, 1); stell('neonblitz', 4.3, 1.1, -11.66, 0, 3); schild('neonblitz', 3.45, -10.9, 0);
    stell('hifi', 5.15, 0, -11.25, 0, 0); stell('standbox', 4.35, 0, -11.35, 0, 0); stell('standbox', 3.75, 0, -11.35, 0, 2); schild('hifi', 5.15, -10.75, 0);
    stell('lichterkette', 1.3, 2.75, -11.66, 0, 3); stell('lichterkette', 4.7, 2.75, -11.66, 0, 0); schild('lichterkette', 2.7, -10.9, 0);
    stell('lichtsaeule', 5.4, 0, -10.0, 0, 3); }

  // ---- by the door: a crate of cables and the mat
  { f.k(5.15, 5.65, 0, 0.42, -2.05, -1.55, F('#8a5a38'), S.holz, 'u', 0.02); for (let i = 0; i < 14; i++) { const a = i * 1.7, x = 5.4 + Math.cos(a) * 0.17, z = -1.8 + Math.sin(a * 1.3) * 0.17; f.stab([x, 0.36, z], [5.4 - Math.sin(a) * 0.16, 0.46 + (i % 3) * 0.03, -1.8 + Math.cos(a) * 0.16], 0.018, F([EISEN, GELB, PINK, TUERKIS][i % 4]), S.lack); }
    f.k(3.9, 5.2, 0.012, 0.028, -1.1, -0.45, F('#15161c'), S.stoff, 'u'); }
}

// outside (frame of the front): a neon bolt sign on a bracket and two tubes of light along the sill
export function voltFront(f) {
  f.k(0.55, 3.5, 0.5, 0.56, 0.12, 0.18, F(TUERKIS), S.leucht, '', 0.015); f.k(0.4, 5.6, 3.28, 3.34, 0.14, 0.2, F(GELB), S.leucht, '', 0.015);
  f.in(0.3, 3.4, 0.15, 0, () => { f.stab([0, 1.15, 0], [0, 1.15, 0.85], 0.045, F(EISEN), S.metall); for (const s of [1, -1]) f.in(s * 0.04, 0, 0.5, s * PI / 2, () => { f.k(-0.34, 0.34, 0.1, 1.08, -0.03, 0, F(TINTE), S.lack, 'h', 0.06); const P = [[0.1, 1.0], [-0.22, 0.56], [-0.03, 0.56], [-0.12, 0.18], [0.23, 0.66], [0.03, 0.66]]; P.forEach(([x, y], i) => { const [u, v] = P[(i + 1) % P.length]; f.stab([x, y, 0.02], [u, v, 0.02], 0.04, F(GELB), S.leucht); }); }); });
}
