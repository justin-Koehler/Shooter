// What the rooms of the 9th Precinct tell (part 2 of the interior, Justin 31 Dec): who sat in the cells, what was asked in
// the interrogation room, who works at the desks, what hides among the servers, how the chief has lived since the seven
// seconds. erzaehlt: in both states · erzaehltAegis: what AEGIS adds. Picture only; no names are invented here.
// The stories themselves are our proposal; from Justin: AEGIS kept lists of residents before the fracture.
import { S, F } from './brooklynform.js';
import { schrift } from './schrift.js';
import { EG, OG } from './stadt_revier.js';
import { an, tafel, stapel, tasse, foto } from './stadt_revier_innen.js';

const PI = Math.PI, EISEN = '#2a2e36', HOLZ = '#8a5a34', PAPIER = '#f4ecd8', GOLD = '#e8b04a', ROT = '#ff2a3a', ROTD = '#8f2f34', CYAN = '#6af0e0', KREIDE = '#eef0e8', RISS = '#ffc24a';

// a line through the points [[u, v], ...] on the wall, z in front of it
const zug = (f, P, z, c, d = 0.012, st = S.stoff) => { for (let i = 0; i + 1 < P.length; i++) f.stab([P[i][0], P[i][1], z], [P[i + 1][0], P[i + 1][1], z], d, F(c), st); };
// a sheet lying flat, turned by a
const blatt = (f, x, y, z, a, fn, c = PAPIER, b = 0.22, t = 0.3) => an(f, x, y, z, a, () => { f.k(-b / 2, b / 2, 0, 0.004, -t / 2, t / 2, F(c), S.stoff, 'u'); fn?.(); });
const zeilen = (f, n, rot = -1) => { for (let i = 0; i < n; i++) f.k(-0.08, 0.08 - (i % 3) * 0.025, 0.004, 0.006, -0.11 + i * 0.035, -0.095 + i * 0.035, F(i === rot || i === rot + 4 ? ROT : '#6a667a'), S.stoff, 'u'); };
// a print of the sky over the roofs with the tear in it
const rissfoto = (f, x, y, z, a) => blatt(f, x, y, z, a, () => {
  f.k(-0.12, 0.12, 0.004, 0.006, -0.085, 0.085, F('#3a4a7a'), S.stoff, 'u');
  for (let i = 0; i < 4; i++) f.k(-0.12 + i * 0.062, -0.07 + i * 0.062, 0.006, 0.007, 0.085 - 0.025 - (i % 2) * 0.03, 0.085, F('#14161c'), S.stoff, 'u');
  const P = [[-0.08, -0.07], [-0.02, -0.03], [-0.04, 0], [0.03, 0.02], [0.07, 0.05]]; for (let i = 0; i < 4; i++) f.stab([P[i][0], 0.009, P[i][1]], [P[i + 1][0], 0.009, P[i + 1][1]], 0.009, F(RISS), S.leucht);
}, '#f4f4f0', 0.27, 0.2);

// cells: the man in cell 2 drew what he saw and counted the days since; outside cell 1 his neighbour's things
function zellen(f) {
  an(f, 17.09, EG, -64.7, -PI / 2, () => {
    zug(f, [[-1.2, 1.0], [-0.9, 1.0], [-0.9, 1.35], [-0.65, 1.35], [-0.65, 1.15], [-0.35, 1.15], [-0.35, 1.55], [-0.15, 1.55], [-0.15, 1.1], [0.2, 1.1], [0.2, 1.3], [0.5, 1.3], [0.5, 1.0], [1.2, 1.0]], 0.012, KREIDE);
    zug(f, [[-0.7, 2.45], [-0.25, 2.15], [-0.35, 1.98], [0.15, 1.9], [0.05, 1.7], [0.6, 1.55]], 0.016, RISS, 0.035);
    for (const [u, v] of [[-0.45, 2.3], [0.35, 1.95], [-0.05, 2.1], [0.55, 1.75]]) zug(f, [[u, v], [u + 0.09, v + 0.07]], 0.014, RISS, 0.014);
    schrift(f, 'IT OPENED', -0.05, 0.72, 0.02, 0.024, F(KREIDE), S.stoff, 0.008);
    for (let g = 0; g < 5; g++) { const u = -1.0 + g * 0.3; for (let k = 0; k < 4; k++) zug(f, [[u + k * 0.04, 0.4], [u + k * 0.04 + 0.01, 0.56]], 0.014, KREIDE, 0.009); zug(f, [[u - 0.03, 0.43], [u + 0.16, 0.53]], 0.018, KREIDE, 0.009); }
  });
  // cell 1, shut: a tray nobody touched, shoes without laces before the bars
  f.k(12.5, 13.05, EG, EG + 0.025, -63.65, -63.25, F('#8d929c'), S.metall, 'u', 0.008); tasse(f, 12.62, EG + 0.025, -63.45, '#d8d4cc'); f.k(12.75, 12.98, EG + 0.025, EG + 0.075, -63.55, -63.37, F('#c98a4a'), S.lack, 'u', 0.03);
  for (const x of [13.5, 13.72]) an(f, x, EG, -62.78, x > 13.6 ? 0.25 : -0.05, () => { f.k(-0.07, 0.07, 0, 0.08, -0.16, 0.14, F('#4a3428'), S.lack, 'u', 0.035); f.k(-0.065, 0.065, 0.07, 0.14, -0.15, 0, F('#4a3428'), S.lack, 'u', 0.03); f.k(-0.072, 0.072, 0, 0.02, -0.162, 0.142, F('#1a1614'), S.lack, 'u'); });
  // the property shelf in the corridor: two bags with numbered tags, one of them a child's
  an(f, 19.6, 1.0, -60.21, PI, () => {
    f.k(-0.75, 0.75, 0, 0.05, 0, 0.36, F(HOLZ), S.holz); f.k(-0.75, 0.75, 0.7, 0.75, 0, 0.3, F(HOLZ), S.holz);
    for (const [u, c, h] of [[-0.45, '#4a3a5a', 0.34], [0.05, '#c4522c', 0.26]]) { f.k(u - 0.19, u + 0.19, 0.05, 0.05 + h, 0.04, 0.3, F(c), S.stoff, '', 0.09); zug(f, [[u - 0.07, 0.03 + h], [u - 0.04, 0.12 + h], [u + 0.04, 0.12 + h], [u + 0.07, 0.03 + h]], 0.17, EISEN, 0.022); f.k(u + 0.03, u + 0.13, 0.11, 0.19, 0.31, 0.318, F(PAPIER), S.stoff, 'h'); }
    f.kugel(0.45, 0.13, 0.17, 0.09, 8, F('#a8744a'), S.stoff); f.kugel(0.45, 0.27, 0.17, 0.065, 8, F('#a8744a'), S.stoff); for (const s of [-0.045, 0.045]) f.kugel(0.45 + s, 0.33, 0.17, 0.026, 6, F('#a8744a'), S.stoff);
    schrift(f, 'PROPERTY', 0, 0.79, 0.02, 0.022, F(PAPIER), S.leucht, 0.008);
  });
}

// interrogation: a witness was asked about the seven seconds
function verhoer(f) {
  const t = 0.951;
  for (const [x, z, a] of [[19.3, -65.08, 0.3], [19.55, -65.12, -0.2], [19.45, -64.55, 0.15]]) rissfoto(f, x, t, z, a);
  blatt(f, 20.05, t, -64.55, -0.12, () => zeilen(f, 7));   // the statement, unsigned
  f.stab([20.2, t + 0.01, -64.66], [20.24, t + 0.01, -64.46], 0.016, F('#27456e'), S.lack);
  f.k(18.66, 18.9, t, t + 0.09, -65.28, -65.12, F('#c4d4e0'), S.lack, 'u', 0.02); f.k(18.73, 18.83, t + 0.09, t + 0.13, -65.23, -65.17, F('#fdfdfa'), S.stoff, 'u', 0.015);
  // the timeline on the east wall: seven marks, one note each, the fourth circled
  an(f, 21.69, 1.3, -64.6, -PI / 2, () => {
    tafel(f, 2.1, 1.15, '#f4f6f8', '#8d929c');
    schrift(f, 'SEVEN SECONDS', 0, 0.9, 0.035, 0.022, F('#22252c'), S.lack, 0.008);
    zug(f, [[-0.92, 0.55], [0.92, 0.55]], 0.036, '#22252c');
    for (let i = 0; i < 7; i++) { const u = -0.84 + i * 0.28, o = i % 2 ? 0.68 : 0.22; zug(f, [[u, 0.48], [u, 0.62]], 0.037, '#22252c'); f.k(u - 0.1, u + 0.1, o - 0.08, o + 0.08, 0.03, 0.035, F(['#f0d860', '#c4d4e0', '#e8b8b0'][i % 3]), S.stoff, 'h'); zug(f, [[u - 0.07, o + 0.02], [u + 0.06, o + 0.02]], 0.037, '#5a5668', 0.008); zug(f, [[u - 0.07, o - 0.03], [u + 0.02, o - 0.03]], 0.037, '#5a5668', 0.008); }
    zug(f, Array.from({ length: 13 }, (_, i) => [Math.sin(i / 12 * 2 * PI) * 0.14, 0.68 + Math.cos(i / 12 * 2 * PI) * 0.12]), 0.042, ROTD, 0.018);
  });
}

// the offices: the father, the one behind on paperwork, the fan, the night shift; and the one who did not come back
function buero(f) {
  // father: the lunch box somebody packed, and a child's drawing taped to the side of the desk
  f.k(20.95, 21.25, OG + 0.8, OG + 0.93, -55.02, -54.83, F('#3f8fa8'), S.lack, '', 0.03);
  an(f, 20.4, OG + 0.3, -54.69, 0, () => { f.k(-0.2, 0.2, 0, 0.32, 0, 0.006, F('#fdf6e0'), S.stoff, 'h'); zug(f, [[-0.1, 0.05], [-0.1, 0.17]], 0.01, '#27456e'); zug(f, [[0.06, 0.05], [0.06, 0.12]], 0.01, ROTD); for (const [u, v] of [[-0.1, 0.2], [0.06, 0.15]]) f.kugel(u, v, 0.012, 0.028, 6, F('#c89070'), S.stoff); zug(f, [[-0.1, 0.13], [0.06, 0.09]], 0.01, '#5a5668', 0.008); f.kugel(0.12, 0.25, 0.012, 0.035, 8, F('#ffc63e'), S.stoff); });
  // behind on paperwork: the boxes on the floor, the top one marked in red
  for (const [x, y, z, a] of [[25.75, 0, -55.3, 0.1], [25.75, 0.3, -55.3, -0.15], [25.75, 0, -54.7, -0.05]]) an(f, x, OG + y, z, a, () => { f.k(-0.24, 0.24, 0, 0.29, -0.22, 0.22, F('#b8955a'), S.holz, '', 0.02); f.k(-0.11, 0.11, 0.11, 0.2, 0.22, 0.226, F(PAPIER), S.stoff, 'h'); });
  stapel(f, 25.75, OG + 0.6, -55.3, 5);
  // the fan: a ball under the desk
  f.kugel(20.35, OG + 0.14, -52.55, 0.14, 12, F('#d8692c'), S.lack); for (const d of [-0.05, 0.05]) f.stab([20.35 + d, OG + 0.02, -52.42], [20.35 + d, OG + 0.26, -52.42], 0.01, F('#2a1a10'), S.lack);
  // night shift: a camp bed against the side of the stairs, blanket thrown back, cans beside it
  f.k(25.45, 26.4, OG + 0.28, OG + 0.36, -54.2, -52.4, F('#3a5a4a'), S.stoff, '', 0.03); for (const z of [-54.1, -52.55]) for (const x of [25.55, 26.3]) f.stab([x, OG, z], [x, OG + 0.3, z], 0.035, F(EISEN), S.metall);
  f.k(25.55, 26.3, OG + 0.36, OG + 0.48, -52.75, -52.45, F('#d8d4cc'), S.stoff, '', 0.05); f.k(25.47, 26.38, OG + 0.36, OG + 0.44, -54.1, -53.3, F('#7a2f34'), S.stoff, '', 0.04); f.k(25.5, 25.95, OG + 0.42, OG + 0.5, -53.6, -53.15, F('#8a3a40'), S.stoff, '', 0.05);
  for (const [x, z] of [[25.3, -53.9], [25.28, -53.72], [25.34, -53.55]]) f.zyl(x, z, OG, OG + 0.13, 0.035, 0.035, 8, F('#3f8fa8'), S.metall);
  // on the wall: the colleague who has not come home; the frame has a black band, the cap under it
  an(f, 26.48, OG + 1.35, -52.35, -PI / 2, () => {
    foto(f, 0, 0, 0.03, '#27456e', 0.5, 0.62); zug(f, [[-0.25, 0.44], [-0.07, 0.62]], 0.045, '#0c0c10', 0.05);
    f.k(-0.32, 0.32, -0.09, -0.04, 0, 0.18, F(HOLZ), S.holz); f.zyl(-0.13, 0.1, -0.04, 0.03, 0.1, 0.1, 10, F('#1f2f4a'), S.stoff);
    f.zyl(0.16, 0.1, -0.04, 0.06, 0.03, 0.03, 8, F('#c4322c'), S.glas); f.kugel(0.16, 0.085, 0.1, 0.016, 5, F('#ffb040'), S.leucht, 1.7);
  });
}

// the server room: a box nobody here ordered, and the printer that does not stop writing names
function server(f) {
  f.k(32.0, 32.55, OG, OG + 0.75, -53.95, -53.2, F('#eef2f4'), S.lack, 'u', 0.06); f.k(31.99, 32.0, OG + 0.55, OG + 0.6, -53.88, -53.27, F(CYAN), S.leucht);
  an(f, 31.99, OG + 0.24, -53.575, -PI / 2, () => schrift(f, 'HELIOS', 0, 0, 0.012, 0.018, F('#27456e'), S.lack, 0.006));
  { const P = [[32.15, 0.75, -53.3], [32.1, 0.8, -53.05], [31.95, 0.04, -52.85], [31.0, 0.04, -52.75], [30.45, 0.04, -52.55], [30.35, 0.9, -52.45]]; for (let i = 0; i + 1 < P.length; i++) f.stab([P[i][0], OG + P[i][1], P[i][2]], [P[i + 1][0], OG + P[i + 1][1], P[i + 1][2]], 0.04, F(CYAN), S.lack); }
  an(f, 32.54, OG + 1.05, -54.25, -PI / 2, () => { f.k(-0.16, 0.16, 0, 0.4, 0, 0.015, F(HOLZ), S.holz, 'h'); f.k(-0.14, 0.14, 0.02, 0.36, 0.015, 0.018, F(PAPIER), S.stoff, 'h'); schrift(f, 'NO ORDER', 0, 0.27, 0.022, 0.007, F(ROTD), S.lack, 0.003); for (let i = 0; i < 4; i++) zug(f, [[-0.1, 0.07 + i * 0.045], [0.1 - (i % 2) * 0.05, 0.07 + i * 0.045]], 0.02, '#6a667a', 0.007); });
  // printer on a small table by the back wall; the paper runs down and across the floor
  f.k(30.3, 31.2, OG + 0.66, OG + 0.72, -56.75, -56.2, F(HOLZ), S.holz); for (const x of [30.35, 31.1]) f.k(x, x + 0.05, OG, OG + 0.66, -56.7, -56.65, F(EISEN), S.metall);
  f.k(30.45, 31.05, OG + 0.72, OG + 0.95, -56.72, -56.3, F('#d8d4cc'), S.lack, '', 0.05); f.kugel(30.98, OG + 0.9, -56.29, 0.018, 5, F('#8fe86a'), S.leucht);
  f.quad([30.6, OG + 0.01, -55.85], [30.9, OG + 0.01, -55.85], [30.9, OG + 0.86, -56.29], [30.6, OG + 0.86, -56.29], F(PAPIER), S.stoff);
  for (let i = 0; i < 4; i++) blatt(f, 30.75 - i * 0.03, OG + 0.004 + i * 0.008, -55.67 + i * 0.36, i * 0.07, () => zeilen(f, 8, i % 3), PAPIER, 0.3, 0.37);
}

// the chief has slept here since that morning, and an order from AEGIS lies on the desk
function chef(f) {
  f.k(15.7, 17.4, OG + 0.3, OG + 0.4, -52.3, -51.5, F('#4a5a3a'), S.stoff, '', 0.03); for (const x of [15.8, 17.3]) for (const z of [-52.2, -51.6]) f.stab([x, OG, z], [x, OG + 0.32, z], 0.035, F(EISEN), S.metall);
  f.k(16.95, 17.35, OG + 0.4, OG + 0.52, -52.2, -51.6, F('#d8d4cc'), S.stoff, '', 0.05); f.k(15.75, 16.5, OG + 0.4, OG + 0.47, -52.32, -51.52, F('#6a7482'), S.stoff, '', 0.04);
  for (const x of [15.95, 16.15]) f.k(x - 0.06, x + 0.06, OG, OG + 0.09, -52.6, -52.32, F('#1a1614'), S.lack, 'u', 0.035);
  // a fresh shirt on its hanger by the door
  an(f, 17.98, OG + 1.15, -56.4, -PI / 2, () => { f.k(-0.2, 0.2, 0, 0.62, 0.03, 0.12, F('#dfe8f4'), S.stoff, '', 0.04); for (const s of [-1, 1]) f.stab([s * 0.2, 0.55, 0.07], [s * 0.27, 0.1, 0.07], 0.08, F('#dfe8f4'), S.stoff); zug(f, [[-0.2, 0.62], [0, 0.72], [0.2, 0.62]], 0.08, HOLZ, 0.025); f.k(-0.02, 0.02, 0.05, 0.58, 0.12, 0.125, F('#27456e'), S.stoff, 'h'); });
  // the order: white sheet, red head, no signature yet, the pen beside it
  const t = OG + 0.801;
  blatt(f, 14.25, t, -54.25, 0.12, () => { f.k(-0.09, 0.09, 0.004, 0.006, -0.135, -0.075, F('#b4202a'), S.stoff, 'u'); zeilen(f, 6); f.k(-0.07, 0.07, 0.004, 0.006, 0.11, 0.113, F('#22252c'), S.stoff, 'u'); }, '#fdfdfa', 0.24, 0.32);
  f.stab([14.45, t + 0.01, -54.3], [14.5, t + 0.01, -54.1], 0.016, F(GOLD), S.messing);
  rissfoto(f, 12.95, t, -53.65, -0.3);
}

export function erzaehlt(f) { zellen(f); verhoer(f); buero(f); server(f); chef(f); }

// after: the order is stamped, the lists are older than the fracture and now lie open where people are questioned
export function erzaehltAegis(f) {
  blatt(f, 14.27, OG + 0.812, -54.24, -0.25, () => { f.k(-0.075, 0.075, 0.004, 0.006, -0.04, 0.04, F(ROT), S.leucht, 'u'); }, '#e8b8b0', 0.18, 0.1);
  for (const [x, z, a] of [[18.95, -64.85, 1.45], [20.15, -64.95, -0.35]]) blatt(f, x, 0.965, z, a, () => zeilen(f, 8, 1));
  stapel(f, 20.7, EG, -64.2, 14, 0.3, 0.4);
  an(f, 16.72, EG + 1.35, -62.95, 0, () => { tafel(f, 0.5, 0.24, '#2b2f3b', ROT); schrift(f, 'HOLD', 0, 0.06, 0.04, 0.024, F(ROT), S.leucht, 0.008); });
}
