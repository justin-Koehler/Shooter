// The three small shops on the east side of the model block, as a picture: rooms, what stands outside, the people behind the
// counters. Data: stadt_laeden.js; hung in by stadt_ga_innen.js and stadt_ga_bild.js. Frame: x along the front, z < 0 inwards.
import * as THREE from 'three';
import { S, F } from './brooklynform.js';
import { schrift } from './schrift.js';
import { kioskAussen } from './stadt_kiosk.js';
import { kioskRaum } from './stadt_kiosk_innen.js';
import { restwertRaum } from './stadt_restwert_innen.js';
import { pixelRaum } from './stadt_pixel_innen.js';
import { formaRaum, formaFront } from './stadt_forma_innen.js';
import { greenhouseRaum, greenhouseFront } from './stadt_greenhouse_innen.js';
import { voltRaum, voltFront } from './stadt_volt_innen.js';
import { ironworksRaum, ironworksFront } from './stadt_ironworks_innen.js';
import { restwertFenster, restwertFront } from './stadt_restwert.js';
import { figurNetz } from './leute.js';
import { HAUS_GA, lokalGA } from './stadt_grandavenue.js';

const EISEN = '#23262b', PI = Math.PI;
export const STIL_LAEDEN = {
  ironworks: [['#6a6660', 'stein'], '#3a3d46', '#a8604a', '#2a2c33'],   // floor [colour, surface], lower wall, upper wall, ceiling
  spaetschicht: [['#6a3a22', 'holz'], '#8a1f2a', '#f0dcae', '#e8d4ae'], restwert: [['#8a8680', 'stein'], '#1f5058', '#b09a80', '#5a5458'], pixel: [['#7a4a34', 'holz'], '#8a5230', '#583a9c', '#33225c'], forma: [['#c99a62', 'holz'], '#5a4028', '#ece2d0', '#f2ecde'], greenhouse: [['#a85a3a', 'stein'], '#d8d0b8', '#b8c4a0', '#ece6d4'], volt: [['#3a3d48', 'stein'], '#1c2440', '#2c3a66', '#20263c'],
};

export const RAUM_LAEDEN = {
  // the kiosk, a room of its own: stadt_kiosk_innen.js
  spaetschicht: kioskRaum,
  // the junk shop, a room of its own: stadt_restwert_innen.js
  restwert: restwertRaum,
  // comics, figures, games, a table and three old machines: stadt_pixel_innen.js
  pixel: pixelRaum,
  // designer furniture: stadt_forma_innen.js
  forma: formaRaum,
  // plants and garden things: stadt_greenhouse_innen.js
  greenhouse: greenhouseRaum,
  // electronics and light: stadt_volt_innen.js
  volt: voltRaum,
  // workbenches and industrial fittings: stadt_ironworks_innen.js
  ironworks: ironworksRaum,
};

// what makes each house its own, seen from the street (frame of the front, y 0 = shop floor)
const aufFront = (f, h, fn) => { const s = h.S[0]; f.in(s.a[0], h.y, s.a[1], s.w, fn); };
export function aussenSpaetschicht(f, h, g, tafeln) { aufFront(f, h, () => { f.in(8.2, 5.4, 0.1, 0, () => { f.stab([0, 0, 0], [0, 0, 1.0], 0.07, F(EISEN), S.metall); for (const s of [1, -1]) f.in(s * 0.09, 0, 1.0, s * PI / 2, () => { f.k(-0.42, 0.42, -0.5, 0.35, -0.05, 0.03, F('#ffd86a'), S.leucht, '', 0.12); f.k(0.42, 0.62, -0.28, 0.14, -0.04, 0.02, F('#ffd86a'), S.leucht); for (const x of [-0.2, 0, 0.2]) f.stab([x, 0.45, 0], [x + 0.08, 0.75, 0], 0.06, F('#fff6dc'), S.leucht); }); });
  kioskAussen(f, tafeln); }); }
export function aussenRestwert(f, h, g, tafeln) { aufFront(f, h, () => { restwertFront(f, tafeln); f.in(4, 5.8, 0.2, 0, () => { for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; f.stab([Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0], [Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0], 0.22, F('#c9842c'), S.metall); const b = (i + 1) / 12 * 2 * PI; f.stab([Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0], [Math.cos(b) * 0.75, Math.sin(b) * 0.75, 0], 0.22, F('#e8a83a'), S.metall); } schrift(f, 'R', 0, -0.35, 0.14, 0.1, F('#ffe9a8'), S.leucht, 0.05); });
  for (const [x, i] of [[0.9, 0], [6.9, 1]]) f.in(x, -0.15, 0.6, i ? -0.3 : 0.25, () => { f.k(-0.36, 0.36, 0, 0.3, -0.25, 0.25, F('#8a5a38'), S.holz, 'u', 0.02); if (i) { f.k(-0.28, 0.28, 0.3, 0.76, -0.22, 0.2, F('#c9c2b0'), S.lack, 'u', 0.06); f.k(-0.2, 0.1, 0.39, 0.66, 0.2, 0.215, F('#35505a'), S.glas, 'h'); } else for (let k = 0; k < 8; k++) f.stab([-0.25 + k * 0.07, 0.3, 0], [-0.3 + k * 0.09, 0.62 + (k % 3) * 0.1, (k % 2) * 0.12 - 0.06], 0.035, F(['#c9d0da', '#c9842c', '#8a8f9a'][k % 3]), S.metall); }); }); }
export function aussenPixel(f, h) { aufFront(f, h, () => f.in(6.7, 5.5, 0.3, 0, () => { f.k(-0.95, 0.95, -0.55, 0.65, -0.08, 0.06, F('#fff6dc'), S.lack, '', 0.2); f.dreieck([-0.5, -0.5, 0.06], [-0.1, -0.5, 0.06], [-0.6, -0.95, 0.06], F('#fff6dc'), S.lack, [0, 0, 1]); schrift(f, 'POW!', 0, -0.18, 0.08, 0.075, F('#ff4a5a'), S.leucht, 0.05); })); }

export function aussenIronworks(f, h) { aufFront(f, h, () => ironworksFront(f)); }
export function aussenVolt(f, h) { aufFront(f, h, () => voltFront(f)); }
export function aussenGreenhouse(f, h) { aufFront(f, h, () => greenhouseFront(f)); }
export function aussenForma(f, h, g, tafeln) { aufFront(f, h, () => formaFront(f, tafeln)); }

// the people behind the counters: figures from leute.glb, hung in once main.js has loaded the models
const WIRTE = [   // [shop, x, z, facing x, z, variant, coat, lean]
  ['ironworks', 6.9, -8.5, -0.15, 1, 4, 0x5a3a24, 0.03],
  ['volt', 2.1, -9.25, 0.1, 1, 1, 0x2a3f8a, 0.03],
  ['greenhouse', 2.3, -9.05, 0.1, 1, 2, 0x3f6a48, 0.04],
  ['forma', 2.2, -11.55, 0.15, 1, 3, 0x2a2a32, 0.02],
  ['restwert', 3.4, -11.3, 0, 1, 4, 0x8a5a2a, 0.03], ['pixel', 2.4, -10.6, 0.15, 1, 1, 0x7a3a8a, 0],
  // two players at the big table (a seventh number: they sit)
  ['pixel', 4.65, -8.1, 1, 0, 2, 0x2f8a8a, 0.1, true], ['pixel', 6.55, -8.1, -1, 0, 5, 0xc84a6a, 0.14, true],
];
const gruppe = new THREE.Group(); gruppe.name = 'ga_wirte'; let modelle = null;
function stelle() {
  if (!modelle || gruppe.children.length) return;
  for (const [id, x, z, dx, dz, i, farbe, lehne, sitzt] of WIRTE) {
    const h = HAUS_GA[id], s = h.S[0], o = figurNetz(farbe, modelle, null, i, null, { fein: true }), [wx, wz] = lokalGA(s, x, z), [vx, vz] = lokalGA(s, x + dx, z + dz), T = o.children[0].teil;
    o.position.set(wx, h.y, wz); o.rotation.y = Math.atan2(vx - wx, vz - wz); gruppe.add(o);
    if (!T?.arm_l) continue; T.rumpf.rotation.x = lehne; T.arm_l.rotation.x = 0.35; T.arm_r.rotation.x = 0.3;   // elbows towards the counter
    if (sitzt) { o.position.y -= 0.38; T.bein_l.rotation.x = T.bein_r.rotation.x = 1.5; T.arm_l.rotation.x = T.arm_r.rotation.x = 0.9; }
  }
}
export function keeperGruppe() { stelle(); return gruppe; }
export function richteLaedenEin(leute) { modelle = leute; stelle(); }
