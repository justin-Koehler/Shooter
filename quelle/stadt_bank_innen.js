// The things that make the Meridian Bank a place somebody works in (stadt_bank_bild.js builds the house round them): radiators
// and the founder's safe, the tools on the counters, banners and posters, the archive drawers upstairs, the opened deposit box.
// Painted signs go into the sign atlas of the city (stadt_ga_tafeln.js). Light: raumlicht_bank.js.
import * as THREE from 'three';
import { S, F, lcg } from './brooklynform.js';
import { TAFELN, satz, grund, kreis, eck } from './stadt_ga_tafeln.js';
import { an, pflanze, stapel, tasse } from './stadt_revier_innen.js';
import { FL, OG, BANK, GOLD, HOLZF } from './stadt_bank.js';

const PI = Math.PI, EISEN = '#2a2e36', ROT = '#9a2f34', PAPIER = '#f4ecd8', SCHEIN = '#6fae6a', LEDER = '#5a3020', CHROM = '#c9d0da';
const IX0 = BANK.x0 + 0.4, IX1 = BANK.x1 - 0.4, IZ1 = BANK.z1 - 0.4;
const GRUEN = '#1f4a3a', ELFEN = '#f4e8c8', MESSING = '#d9a93e', TINTE = '#2a2438';

// ---- painted things
const schild = (w, h, c, zeilen, rand = MESSING) => [w, h, (x) => { grund(x, w, h, c, rand); zeilen.forEach(([t, y, gr, farbe = ELFEN]) => satz(x, t, w * 0.9, h, { y, gr, c: farbe, f: 'Georgia, serif', dick: 700 })); }];
const sonne = (x, a, b, r, c) => { kreis(x, a, b, r, c); for (let i = 0; i < 12; i++) { const w = i / 12 * 2 * PI; eck(x, c, [a + Math.cos(w - 0.1) * r * 1.2, b + Math.sin(w - 0.1) * r * 1.2], [a + Math.cos(w) * r * 1.8, b + Math.sin(w) * r * 1.8], [a + Math.cos(w + 0.1) * r * 1.2, b + Math.sin(w + 0.1) * r * 1.2]); } };
const haus = (x, a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b - h, w, h); x.fillStyle = '#ffd86a'; for (let j = 8; j < h - 10; j += 16) for (let i = 6; i < w - 8; i += 14) x.fillRect(a + i, b - h + j, 6, 9); };
const plakat = (c, kopf, unten, malen) => [256, 360, (x, w, h) => { grund(x, w, h, c, MESSING); malen(x); satz(x, kopf, w * 0.92, 60, { y: 42, c: ELFEN, gr: 44, dick: 900, f: 'Georgia, serif' }); satz(x, unten, w * 0.92, 40, { y: h - 30, c: ELFEN, gr: 26, f: 'Georgia, serif' }); }];
const portrait = (rock, haar, name) => [200, 260, (x, w, h) => { grund(x, w, h, '#4a3a28', '#2a1c10'); kreis(x, 100, 120, 96, '#5f4c32'); eck(x, rock, [30, 230], [52, 176], [100, 160], [148, 176], [170, 230]); eck(x, ELFEN, [86, 168], [100, 204], [114, 168]); kreis(x, 100, 112, 42, '#d8a57c'); eck(x, haar, [56, 108], [62, 70], [100, 60], [140, 72], [144, 110], [130, 88], [70, 90]); for (const a of [84, 116]) kreis(x, a, 110, 4, '#2a1c14'); x.fillStyle = '#8a4a3a'; x.fillRect(86, 134, 28, 4); x.fillStyle = MESSING; x.fillRect(30, 232, 140, 22); satz(x, name, 200, 20, { y: 243, c: '#2a1c10', gr: 15, f: 'Georgia, serif' }); }];
Object.assign(TAFELN, {
  mb_einzahlen: schild(256, 56, GRUEN, [['DEPOSITS', 29, 34]]), mb_konto: schild(256, 56, GRUEN, [['ACCOUNTS · LOANS', 29, 30]]), mb_wechsel: schild(256, 56, GRUEN, [['EXCHANGE', 29, 34]]),
  mb_sparen: plakat('#1f4a5a', 'SAVE HERE', 'Your money stays in Brooklyn', (x) => { kreis(x, 128, 170, 70, '#e8a838'); kreis(x, 128, 170, 54, '#ffd86a'); satz(x, '₵', 256, 90, { y: 172, c: '#7a5410', gr: 84, dick: 900 }); haus(x, 20, 310, 60, 50, '#8a4636'); haus(x, 98, 310, 62, 72, '#6a3a4a'); haus(x, 178, 310, 58, 44, '#8a4636'); }),
  mb_helios: plakat('#12324a', 'HELIOS PAY', 'Tap the sun. We remember you.', (x) => { sonne(x, 128, 170, 44, '#ffb23c'); kreis(x, 128, 170, 24, '#fff0c8'); x.strokeStyle = '#6af0e0'; x.lineWidth = 6; for (const r of [96, 116]) { x.beginPath(); x.arc(128, 170, r, 0.5, 2.6); x.stroke(); } }),
  mb_heim: plakat('#7a3a2a', 'A HOME', 'Ask at window two', (x) => { eck(x, '#2a1830', [48, 180], [128, 100], [208, 180]); haus(x, 64, 300, 128, 120, '#e8c890'); x.fillStyle = '#1f4a3a'; x.fillRect(108, 232, 40, 68); }),
  mb_bild1: portrait('#2a2438', '#b9b4ac', 'A. MERIDIAN  1904'), mb_bild2: portrait('#4a1f2a', '#3a2418', 'E. MERIDIAN  1931'),
  mb_stand: schild(224, 300, ELFEN, [['WELCOME', 46, 36, GRUEN], ['Please take', 116, 28, TINTE], ['a ticket', 150, 28, TINTE], ['No masks.', 214, 24, ROT], ['No weapons.', 248, 24, ROT]], GRUEN),
  mb_tresor: schild(320, 96, '#c8a020', [['AUTHORIZED STAFF ONLY', 34, 28, TINTE], ['camera recording', 70, 22, TINTE]], TINTE),
  mb_regel: schild(256, 192, ELFEN, [['SAFE DEPOSIT', 36, 32, GRUEN], ['Two keys open a box.', 88, 22, TINTE], ['We keep one.', 120, 22, TINTE], ['HELIOS keeps a copy.', 160, 20, ROT]], GRUEN),
  mb_urkunde: schild(224, 160, ELFEN, [['CERTIFICATE', 34, 28, TINTE], ['Branch of the year', 76, 20, TINTE], ['Water Street', 104, 20, TINTE]]),
  mb_plan: [320, 240, (x, w, h) => { grund(x, w, h, '#cfe0d4', HOLZF); x.fillStyle = '#4f8fa8'; eck(x, '#4f8fa8', [250, 0], [320, 0], [320, 240], [220, 240], [262, 120]); x.strokeStyle = '#8a7a5a'; x.lineWidth = 5; for (let i = 30; i < 240; i += 36) { x.beginPath(); x.moveTo(0, i); x.lineTo(248, i + 6); x.stroke(); } for (let i = 24; i < 240; i += 44) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i - 8, 240); x.stroke(); } for (const [a, b] of [[74, 70], [160, 150], [190, 56], [52, 176]]) { kreis(x, a, b, 9, ROT); kreis(x, a, b, 3, ELFEN); } satz(x, 'OUR BRANCHES', w, 30, { y: 20, c: TINTE, gr: 24 }); }],
  mb_zettel: [128, 180, (x, w, h) => { x.fillStyle = PAPIER; x.fillRect(0, 0, w, h); x.fillStyle = GRUEN; x.fillRect(0, 0, w, 34); satz(x, 'MERIDIAN', w, 34, { y: 18, c: ELFEN, gr: 22 }); x.fillStyle = '#8a8478'; for (let j = 50; j < 164; j += 16) x.fillRect(12, j, 104 - (j % 48), 4); }],
  mb_matte: schild(384, 160, '#14252c', [['MERIDIAN', 62, 64, MESSING], ['SINCE 1904', 122, 30, MESSING]]),
});

export function bankInnen(f, T) {
  const r = lcg(1904);
  const tafel = (n, x, y, z, b, h) => T.push({ name: n, m: f.m.clone(), x, y, z, b, h });
  const rahmen = (n, b, h, rand = MESSING) => { f.k(-b / 2 - 0.06, b / 2 + 0.06, -h / 2 - 0.06, h / 2 + 0.06, 0, 0.04, F(rand), S.messing, 'h', 0.015); tafel(n, 0, 0, 0.043, b, h); };
  const flach = (n, x, y, z, b, h, a = 0) => f.in(x, y, z, a, () => f.mit(new THREE.Matrix4().makeRotationX(-PI / 2), () => tafel(n, 0, 0, 0, b, h)));   // lying on a table
  const muenzen = (x, y, z, n) => { for (let i = 0; i < n; i++) f.zyl(x + i * 0.055, z + (i % 2) * 0.02, y, y + 0.02 + ((i * 3) % 4) * 0.012, 0.022, 0.022, 6, F(i % 2 ? '#d9a93e' : '#cfd4dc'), S.messing); };
  const bund = (x, y, z, n = 1) => { for (let k = 0; k < n; k++) { f.k(x, x + 0.17, y + k * 0.035, y + k * 0.035 + 0.032, z, z + 0.085, F(SCHEIN), S.stoff, 'u'); f.k(x + 0.065, x + 0.105, y + k * 0.035, y + k * 0.035 + 0.034, z - 0.002, z + 0.087, F(PAPIER), S.stoff, 'u'); } };

  // ---- the hall: the mat inside the door, radiators under the front windows
  flach('mb_matte', -18.9, FL + 0.014, -58.1, 2.2, 0.92);
  for (const x of [-24.8, -22.5, -15.3, -13]) {
    for (let i = 0; i < 11; i++) f.k(x - 0.62 + i * 0.115, x - 0.55 + i * 0.115, FL + 0.1, FL + 0.74, IZ1 - 0.16, IZ1 - 0.04, F('#b98a4a'), S.metall, 'uv');
    for (const y of [0.16, 0.68]) f.k(x - 0.64, x + 0.64, FL + y, FL + y + 0.05, IZ1 - 0.13, IZ1 - 0.08, F('#b98a4a'), S.metall);
    f.k(x - 0.72, x + 0.72, FL + 0.82, FL + 0.87, IZ1 - 0.22, IZ1, F(HOLZF), S.holz, '', 0.012);
  }
  // the founder's safe in the corner, with the plant of thirty years on top
  an(f, IX0 + 0.32, FL, -58.1, PI / 2, () => {
    f.k(-0.42, 0.42, 0.06, 1.08, -0.3, 0.26, F(GRUEN), S.lack, '', 0.05); for (const x of [-0.34, 0.26]) f.k(x, x + 0.08, 0, 0.06, -0.24, 0.2, F(EISEN), S.metall, 'u');
    f.k(-0.34, 0.34, 0.15, 0.99, 0.26, 0.28, F('#275c48'), S.lack, 'h', 0.015); for (const [a, b] of [[0.2, 0.22], [0.92, 0.94]]) f.k(-0.29, 0.29, a, b, 0.28, 0.285, F(GOLD), S.messing, 'h');
    f.zyl(0.02, 0.3, 0.58, 0.66, 0.09, 0.09, 10, F(CHROM), S.metall); f.stab([-0.2, 0.62, 0.31], [-0.14, 0.44, 0.31], 0.035, F(GOLD), S.messing); tafel('mb_bild1', 0.19, 0.6, 0.286, 0.12, 0.16);
    pflanze(f, 0.14, 1.08, -0.02, 0.6); stapel(f, -0.2, 1.08, 0, 4, 0.2, 0.28);
  });
  // the old clock of the hall, on the west wall
  an(f, IX0 + 0.18, FL, -63.1, PI / 2, () => {
    f.k(-0.3, 0.3, 0, 0.42, -0.18, 0.18, F(HOLZF), S.holz, 'u', 0.03); f.k(-0.21, 0.21, 0.42, 1.55, -0.14, 0.12, F('#5a3420'), S.holz, '', 0.02); f.k(-0.31, 0.31, 1.55, 2.22, -0.18, 0.18, F(HOLZF), S.holz, '', 0.04);
    f.dreieck([-0.33, 2.22, 0.18], [0.33, 2.22, 0.18], [0, 2.44, 0.18], F('#5a3420'), S.holz, [0, 0, 1]); f.zyl(0, 0, 2.42, 2.5, 0.05, 0.02, 6, F(GOLD), S.messing);
    tafel('uhr', 0, 1.88, 0.184, 0.46, 0.46); f.k(-0.13, 0.13, 0.55, 1.42, 0.12, 0.125, F('#2c3a40'), S.glas, 'h'); f.stab([0, 1.4, 0.128], [0.04, 0.82, 0.128], 0.014, F(GOLD), S.messing); f.zyl(0.043, 0.128, 0.7, 0.82, 0.07, 0.07, 10, F(GOLD), S.messing);
  });
  // posters and the second founder, framed
  for (const [z, n] of [[-59.1, 'mb_sparen'], [-65.3, 'mb_heim']]) an(f, IX0 + 0.04, FL + 1.95, z, PI / 2, () => rahmen(n, 0.72, 1.0));
  an(f, IX0 + 0.06, 3.02, -60.5, PI / 2, () => tafel('mb_bild1', 0, 0, 0, 1.0, 1.3));   // over the old painted one
  // banners of the two owners hanging from the west gallery
  for (const [z, n] of [[-60.3, 'mb_sparen'], [-64.7, 'mb_helios']]) an(f, -23.68, 2.86, z, PI / 2, () => {
    f.stab([-0.56, 1.52, 0.06], [0.56, 1.52, 0.06], 0.045, F(GOLD), S.messing); f.k(-0.5, 0.5, 0.04, 1.5, 0.03, 0.06, F(n === 'mb_helios' ? '#12324a' : GRUEN), S.tuch, '', 0.008); tafel(n, 0, 0.8, 0.063, 0.9, 1.27); f.in(0, 0, 0.09, PI, () => tafel(n, 0, 0.8, 0.063, 0.9, 1.27));
    for (let i = 0; i < 9; i++) f.stab([-0.44 + i * 0.11, 0.04, 0.045], [-0.44 + i * 0.11, -0.07, 0.045], 0.03, F(GOLD), S.messing);
  });
  // the sign by the door, the umbrella stand, a warning nobody has taken away
  an(f, -16.55, FL, -58.75, -0.5, () => { f.zyl(0, 0, 0, 0.04, 0.2, 0.18, 10, F(GOLD), S.messing); f.stab([0, 0, 0], [0, 0.95, 0], 0.04, F(GOLD), S.messing); f.k(-0.25, 0.25, 0.9, 1.56, -0.025, 0.02, F(GOLD), S.messing, '', 0.012); tafel('mb_stand', 0, 1.23, 0.024, 0.44, 0.6); });
  an(f, -20.75, FL, -57.65, 0, () => { f.zyl(0, 0, 0, 0.55, 0.14, 0.16, 10, F('#8a6a2e'), S.messing, ''); for (const [a, c] of [[-0.06, '#20304a'], [0.05, ROT], [0.01, '#2a2a30']]) { f.stab([a, 0.1, 0], [a * 2.2, 0.92, a], 0.05, F(c), S.tuch); f.stab([a * 2.2, 0.92, a], [a * 2.2 + 0.07, 0.98, a], 0.028, F(HOLZF), S.holz); } });
  an(f, -15.1, FL, -61.6, 0.7, () => { for (const s of [-1, 1]) f.stab([0, 0.66, 0], [0, 0, s * 0.2], 0.04, F('#e8b820'), S.lack); f.k(-0.17, 0.17, 0.2, 0.55, -0.02, 0.02, F('#f0c428'), S.lack, '', 0.01); warnzeichen(f); });
  // what a morning leaves on the benches and the writing desk
  an(f, -25.3, FL + 0.5, -57.95, 0.2, () => { flach('zeitung1', 0, 0.012, 0, 0.34, 0.45); });
  an(f, -14.9, FL + 0.5, -57.95, -0.2, () => { f.k(-0.22, 0.22, 0, 0.26, -0.13, 0.13, F(LEDER), S.stoff, 'u', 0.06); for (const s of [-1, 1]) f.stab([s * 0.12, 0.25, 0], [s * 0.05, 0.38, 0], 0.03, F(LEDER), S.stoff); f.stab([-0.05, 0.38, 0], [0.05, 0.38, 0], 0.03, F(LEDER), S.stoff); });
  for (let i = 0; i < 4; i++) flach('mb_zettel', -25.2 + i * 0.45, FL + 1.135, -64.05, 0.15, 0.21, (r() - 0.5) * 0.5);
  an(f, IX0 + 0.05, FL + 1.3, -64.3, PI / 2, () => { f.k(-0.65, 0.65, -0.02, 0.5, 0, 0.03, F(HOLZF), S.holz, 'h'); for (let i = 0; i < 5; i++) { tafel('mb_zettel', -0.48 + i * 0.24, 0.25, 0.05, 0.19, 0.27); } f.k(-0.62, 0.62, 0.02, 0.11, 0.03, 0.1, F(HOLZF), S.holz, 'h'); });

  // ---- the counters: who serves what, and the tools of it
  BANK.schalter.forEach((x, i) => {
    an(f, x, FL + 2.14, -67.45, 0, () => tafel(['mb_einzahlen', 'mb_konto', 'mb_wechsel'][i], 0, 0, 0, 0.94, 0.205));
    const y = FL + 1.2;
    // bell, stamp and pad on the customer's side, the pen on its chain
    f.zyl(x - 0.62, -67.14, y, y + 0.015, 0.075, 0.075, 8, F(EISEN), S.metall); f.kugel(x - 0.62, y + 0.015, -67.14, 0.055, 7, F(GOLD), S.messing, 0.8); f.zyl(x - 0.62, -67.14, y + 0.055, y + 0.08, 0.012, 0.012, 5, F(CHROM), S.metall);
    f.k(x + 0.62, x + 0.78, y, y + 0.02, -67.2, -67.08, F('#1f2f5a'), S.tuch, 'u'); f.zyl(x + 0.88, -67.14, y, y + 0.04, 0.035, 0.035, 7, F(HOLZF), S.holz); f.zyl(x + 0.88, -67.14, y + 0.04, y + 0.12, 0.016, 0.022, 6, F(HOLZF), S.holz);
    flach('mb_zettel', x - 0.2, y + 0.006, -67.17, 0.14, 0.2, (r() - 0.5) * 0.7);
    f.stab([x + 0.12, y + 0.012, -67.05], [x + 0.27, y + 0.012, -67.13], 0.012, F(EISEN), S.lack); for (let k = 0; k < 4; k++) f.stab([x + 0.27 + k * 0.035, y + 0.008, -67.13 + k * 0.02], [x + 0.3 + k * 0.035, y + 0.008, -67.105 + k * 0.02], 0.008, F(CHROM), S.metall);
    // the teller's side: open drawer with notes and coin, the account book
    f.k(x - 0.42, x + 0.3, y - 0.14, y - 0.06, -68.3, -67.95, F(HOLZF), S.holz); for (let k = 0; k < 3; k++) bund(x - 0.38 + k * 0.22, y - 0.06, -68.26, 2); muenzen(x - 0.33, y - 0.06, -68.04, 9);
    muenzen(x + 0.55, y, -67.9, 5); f.k(x - 0.75, x - 0.45, y, y + 0.045, -67.95, -67.72, F(ROT), S.stoff, 'u', 0.008);
    if (i === 2) pflanze(f, x + 1.15, y, -67.3, 0.35); else tasse(f, x + 1.1, y, -67.4, ELFEN);
  });
  // cameras that watch the hall, in the corners under the gallery and by the door
  for (const [x, y, z, a] of [[IX0 + 0.15, 3.9, -66.2, 2.2], [IX1 - 0.15, 4.2, -57.8, -0.8], [IX0 + 0.15, 4.2, -57.8, 0.8], [IX1 - 0.15, 3.9, -73.0, -0.8]]) an(f, x, y, z, a + PI, () => { f.k(-0.03, 0.03, 0, 0.14, -0.14, -0.02, F(EISEN), S.metall); f.k(-0.08, 0.08, -0.08, 0.04, -0.06, 0.2, F('#e8ecf2'), S.lack, '', 0.02); f.k(-0.045, 0.045, -0.055, 0.015, 0.2, 0.22, F('#10141c'), S.glas, 'h'); f.k(0.04, 0.055, 0.045, 0.06, 0.12, 0.14, F('#ff4a3a'), S.leucht, 'u'); });

  // ---- the manager's office: the branches on a map, the certificate, the coat on its stand, the telephone
  an(f, IX1 - 0.05, FL + 1.95, -69.0, -PI / 2, () => rahmen('mb_plan', 0.88, 0.66, HOLZF));
  an(f, IX1 - 0.05, FL + 2.0, -70.35, -PI / 2, () => rahmen('mb_urkunde', 0.46, 0.33));
  an(f, -11.95, FL, -68.5, 0, () => { f.zyl(0, 0, 0, 0.05, 0.22, 0.2, 8, F(HOLZF), S.holz); f.stab([0, 0, 0], [0, 1.75, 0], 0.05, F(HOLZF), S.holz); for (let i = 0; i < 4; i++) { const w = i * PI / 2 + 0.4; f.stab([0, 1.62, 0], [Math.cos(w) * 0.2, 1.74, Math.sin(w) * 0.2], 0.025, F(GOLD), S.messing); } f.k(-0.24, 0.02, 0.62, 1.6, -0.02, 0.2, F('#3a3a4a'), S.tuch, '', 0.09); f.zyl(0.04, 0, 1.76, 1.8, 0.2, 0.2, 10, F('#2a2018'), S.tuch); f.zyl(0.04, 0, 1.8, 1.92, 0.12, 0.1, 10, F('#2a2018'), S.tuch); });
  { const y = FL + 0.82; f.k(-14.05, -13.75, y, y + 0.03, -70.8, -70.6, F(PAPIER), S.stoff, 'u'); f.k(-13.45, -13.2, y, y + 0.07, -71.15, -70.95, F(EISEN), S.lack, 'u', 0.02); f.stab([-13.46, y + 0.09, -71.05], [-13.19, y + 0.09, -71.05], 0.045, F(EISEN), S.lack); f.zyl(-12.95, -71.4, y, y + 0.2, 0.06, 0.06, 8, F('#c9883a'), S.glas); f.kugel(-12.95, y + 0.23, -71.4, 0.03, 6, F(CHROM), S.glas); muenzen(-14.45, y, -70.7, 3); }

  // ---- upstairs: card drawers along the west wall, a low table between the armchairs
  for (let i = 0; i < 4; i++) an(f, IX0 + 0.28, OG, -65.2 - i * 0.62 - 0.6, PI / 2, () => { f.k(-0.3, 0.3, 0, 1.25, -0.26, 0.24, F('#7a5434'), S.holz, 'u', 0.015); for (let k = 0; k < 4; k++) { f.k(-0.26, 0.26, 0.08 + k * 0.29, 0.32 + k * 0.29, 0.24, 0.255, F(HOLZF), S.holz, 'h'); f.k(-0.07, 0.07, 0.22 + k * 0.29, 0.26 + k * 0.29, 0.255, 0.28, F(GOLD), S.messing, 'h'); } if (i === 1) pflanze(f, 0, 1.25, 0, 0.6); if (i === 3) stapel(f, 0, 1.25, 0, 8); });
  an(f, -24.9, OG, -61.6, 0, () => { f.zyl(0, 0, 0, 0.42, 0.06, 0.06, 8, F(GOLD), S.messing); f.zyl(0, 0, 0.42, 0.47, 0.45, 0.45, 16, F(HOLZF), S.holz, 'ou'); flach('zeitung3', 0.08, 0.475, 0.02, 0.3, 0.4, 0.5); tasse(f, -0.22, 0.47, -0.1, ELFEN); });

  // ---- the deposit boxes: numbers, the rules, one box somebody left open, the ladder
  an(f, IX0 + 0.54, FL + 2.45, -77.1, PI / 2, () => tafel('mb_regel', 0, 0, 0, 0.8, 0.6));
  an(f, -22.3, FL + 0.9, -76.7, 0.25, () => { f.k(-0.2, 0.2, 0, 0.012, -0.14, 0.14, F('#b9c0ca'), S.metall, 'u'); for (const [a, b, c, d] of [[-0.21, -0.19, -0.14, 0.14], [0.19, 0.21, -0.14, 0.14], [-0.2, 0.2, -0.15, -0.13]]) f.k(a, b, 0, 0.09, c, d, F('#9aa3b0'), S.metall, 'u'); flach('mb_urkunde', -0.04, 0.02, 0.02, 0.24, 0.17, 0.3); f.zyl(0.11, -0.04, 0.012, 0.035, 0.05, 0.05, 10, F(GOLD), S.messing); });
  an(f, -25.2, FL, -76.2, PI / 2, () => { for (const x of [-0.26, 0.26]) f.stab([x, 0, 0.45], [x, 2.3, -0.3], 0.05, F(GOLD), S.messing); for (let i = 1; i < 8; i++) f.k(-0.26, 0.26, i * 0.28, i * 0.28 + 0.035, 0.45 - i * 0.092 - 0.06, 0.45 - i * 0.092 + 0.06, F(HOLZF), S.holz); });
  an(f, BANK.tresorTuer.x - 0.34, FL + 2.0, -74.5, -PI / 2, () => tafel('mb_tresor', 0, 0, 0, 0.9, 0.27));
  for (let i = 0; i < 9; i++) f.k(-19.65, -19.05, FL + 0.01, FL + 0.014, -78.4 + i * 0.25, -78.28 + i * 0.25, F('#e8b820'), S.lack, 'u');
}
// the black "!" of the warning board
function warnzeichen(f) { for (const s of [-1, 1]) { f.k(-0.025, 0.025, 0.33, 0.47, s * 0.021, s * 0.024, F('#1a1408'), S.lack); f.k(-0.025, 0.025, 0.26, 0.3, s * 0.021, s * 0.024, F('#1a1408'), S.lack); } }
