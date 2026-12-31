// AEGIS propaganda in the hand-made city (Justin, 31.12.: "es soll auch Propaganda von AEGIS sein"). Before the rift:
// a few friendly ads for home security. Once AEGIS holds the city (same switch as the 9th Precinct): posters pasted over
// the old ones, banners on the lamps, two screens at the crossing and announcements. Slogans and places are our proposal.
import * as THREE from 'three';
import { HAEUSER, LAMPEN, DEPOT, BORD, lage } from './brooklynplan.js';
import { TAFELN, tafelNetz, satz, grund, kreis, eck } from './stadt_ga_tafeln.js';

const NAVY = '#1b2240', WEISS = '#f2f1ec', ORANGE = '#ff8a2a', ROT = '#c4322c';

// the shield with the orange sensor
const zeichen = (x, a, b, r) => {
  eck(x, WEISS, [a - r, b - r], [a + r, b - r], [a + r, b + r * 0.2], [a, b + r * 1.25], [a - r, b + r * 0.2]);
  eck(x, NAVY, [a - r * 0.72, b - r * 0.72], [a + r * 0.72, b - r * 0.72], [a + r * 0.72, b + r * 0.12], [a, b + r * 0.9], [a - r * 0.72, b + r * 0.12]);
  kreis(x, a, b - r * 0.12, r * 0.32, ORANGE);
};
const zeilen = (x, L, w, y, h, c) => L.forEach((t, i) => satz(x, t, w, h, { y: y + i * h, c, gr: h * 0.92, dick: 900 }));
// poster: shield, the slogan large, the name at the foot
const blatt = (farbe, L, fuss = 'AEGIS', tinte = WEISS) => [256, 384, (x, w, h) => {
  grund(x, w, h, farbe); zeichen(x, w / 2, 70, 44); zeilen(x, L, w, 176, 56, tinte);
  x.fillStyle = WEISS; x.fillRect(0, h - 56, w, 56); satz(x, fuss, w, 56, { y: h - 27, c: NAVY, gr: 38, dick: 900 });
}];
const fahne = (farbe, wort) => [128, 384, (x, w, h) => {
  x.fillStyle = farbe; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); x.lineTo(w, h); x.lineTo(w / 2, h - 34); x.lineTo(0, h); x.fill();
  x.fillStyle = ORANGE; x.fillRect(0, 14, w, 10); zeichen(x, w / 2, 76, 36);
  [...wort].forEach((c, i) => satz(x, c, w, 40, { y: 156 + i * 40, c: WEISS, gr: 40, dick: 900 }));
}];
Object.assign(TAFELN, {
  pr_heim: blatt('#2f6f8f', ['STAY INSIDE.', 'STAY SAFE.'], 'AEGIS HOME SHIELD'),
  pr_freiheit: blatt(NAVY, ['SAFETY', 'IS', 'FREEDOM']),
  pr_drin: blatt(ROT, ['STAY INSIDE.', 'STAY SAFE.'], 'BY ORDER OF AEGIS'),
  pr_melden: blatt('#d9861f', ['SEE IT.', 'REPORT IT.']),
  pr_wach: blatt(NAVY, ['WE WATCH', 'SO YOU', 'CAN SLEEP.']),
  pr_stadt: blatt('#2c3f66', ['ONE CITY.', 'ONE SHIELD.']),
  pr_fahne: fahne(NAVY, 'AEGIS'), pr_fahne2: fahne(ROT, 'ORDER'),
});

// what the two screens at the crossing take turns with
export const SCHIRM_TEXTE = [['SAFETY IS', 'FREEDOM'], ['COMPLY AND', 'YOU ARE SAFE'], ['AEGIS SEES', 'YOU HOME']];
export const WECHSEL = 4;   // seconds per message
const haus = (id) => HAEUSER.find((h) => h.id === id);
// spoken over the street while AEGIS holds it (voice: werkzeuge/figuren_stimmen.py zeilen aegis)
export const DURCHSAGEN = [
  'This is AEGIS. Safety is freedom.',
  'Stay inside. Stay safe.',
  'If you see something unusual, report it to the nearest AEGIS unit.',
  'Please comply. You will not be harmed.',
  'Sleep well. AEGIS is watching.',
];
// where there are loudspeakers [x, z]: station, crossing, under the railway
export const LAUTSPRECHER = [[28, 24], [0, -40], [8, 30]];
export const ANSAGE = { weit: 30, erste: 8, pause: 45 };

export class Durchsagen {
  constructor() { this.rest = ANSAGE.erste; this.nr = 0; }
  // frei: nothing else is going on; returns the line that is due, or null
  schritt(dt, x, z, frei) {
    if (!frei || !LAUTSPRECHER.some(([a, b]) => Math.hypot(a - x, b - z) < ANSAGE.weit) || (this.rest -= dt) > 0) return null;
    this.rest = ANSAGE.pause; return DURCHSAGEN[this.nr++ % DURCHSAGEN.length];
  }
}

// screens: [house, side, metres along the wall, height, width, height of the screen] (o1 and n1 are gone on the big map)
export const SCHIRME = [['q1', -1, 6.5, 5.7, 5.2, 2.6], ['eckhaus', 1, 8, 6.0, 5.2, 2.6]];

// the frame of a wall: seite 0 = front (x along it from its left end), 1 / -1 = the right / left side wall
export function wand(h, seite = 0) {
  const l = lage(h), m = new THREE.Matrix4().makeRotationY(l.a).setPosition(h.x, 0, h.z);
  if (seite) m.multiply(new THREE.Matrix4().makeRotationY(seite * Math.PI / 2).setPosition(seite > 0 ? h.w : 0, 0, seite > 0 ? 0 : -h.d));
  return m;
}

// posters: [house, side, along the wall, names, size]
const AN_WAENDEN = [
  ['bodega', 1, 2.2, ['pr_freiheit', 'pr_freiheit', 'pr_melden'], 1.25], ['bodega', 1, 8.4, ['pr_drin', 'pr_drin'], 1.25],
  ['buch', -1, 2.0, ['pr_wach', 'pr_wach', 'pr_freiheit'], 1.25], ['q1', -1, 3.0, ['pr_stadt', 'pr_melden', 'pr_stadt'], 1.25], ['eckhaus', 1, 1.6, ['pr_drin', 'pr_freiheit'], 1.25],
];
const poster = (L, name, m, x, y, z, b) => L.push({ name, m, x, y, z, b, h: b * 1.5 });
export function orte() {
  const vor = [], dann = [];
  // friendly and small before the rift
  for (const [id, s, u] of [['bodega', 1, 3.4], ['buch', -1, 6.0], ['q1', -1, 8.0]]) poster(vor, 'pr_heim', wand(haus(id), s), u, 1.75, 0.045, 0.95);
  for (const [id, s, u, namen, b] of AN_WAENDEN) { const m = wand(haus(id), s); namen.forEach((n, i) => poster(dann, n, m, u + i * (b + 0.08), 1.8 + (i % 2) * 0.06, 0.05 + i * 0.001, b)); }
  { const m = new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(DEPOT.x0, BORD, DEPOT.z0); ['pr_drin', 'pr_wach', 'pr_stadt', 'pr_melden'].forEach((n, i) => poster(dann, n, m, 4.4 + i * 1.34, 1.8, 0.05, 1.25)); }
  // banners on every street lamp, both faces
  LAMPEN.forEach(([x, z], i) => {
    for (const a of [0, Math.PI]) dann.push({ name: i % 3 ? 'pr_fahne' : 'pr_fahne2', m: new THREE.Matrix4().makeRotationY(a).setPosition(x, BORD, z), x: a ? -0.55 : 0.55, y: 3.0, z: 0.01, b: 0.85, h: 2.55 });
  });
  return { vor, dann };
}

function schirmStoff() {
  const c = document.createElement('canvas'), W = 512, H = 256, n = SCHIRM_TEXTE.length; c.width = W; c.height = H * n; const x = c.getContext('2d');
  SCHIRM_TEXTE.forEach((L, i) => {
    x.save(); x.translate(0, i * H); grund(x, W, H, i % 2 ? '#8a1f22' : NAVY); zeichen(x, 82, 100, 54);
    x.save(); x.translate(150, 0); zeilen(x, L, W - 160, 76, 74, WEISS); x.restore();
    x.fillStyle = ORANGE; x.fillRect(0, H - 40, W, 40); satz(x, 'AEGIS  ·  PUBLIC SAFETY', W, 40, { y: H - 19, c: NAVY, gr: 30, dick: 900 });
    x.restore();
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(1, 1 / n);
  return t;
}

// -> { netze, stelle(besetzt), schritt(t) }; browser only (canvas)
export function bauePropaganda() {
  const { vor, dann } = orte(), heil = tafelNetz(vor), wild = tafelNetz(dann), bild = schirmStoff(), rahmen = new THREE.MeshStandardMaterial({ color: '#2a2e3a', roughness: 0.5, metalness: 0.4 });
  const glas = new THREE.MeshBasicMaterial({ map: bild, toneMapped: false }), schirme = new THREE.Group(), n = SCHIRM_TEXTE.length;
  for (const [id, s, u, y, b, h] of SCHIRME) {
    const g = new THREE.Group(); g.matrix.copy(wand(haus(id), s)); g.matrixAutoUpdate = false;
    const kasten = new THREE.Mesh(new THREE.BoxGeometry(b + 0.24, h + 0.24, 0.16), rahmen); kasten.position.set(u, y, 0.45);
    const flaeche = new THREE.Mesh(new THREE.PlaneGeometry(b, h), glas); flaeche.position.set(u, y, 0.54);
    g.add(kasten, flaeche); schirme.add(g);
  }
  heil.name = 'pr_vorher'; wild.name = 'pr_besetzt'; schirme.name = 'pr_schirme';
  const stelle = (besetzt) => { heil.visible = !besetzt; wild.visible = schirme.visible = besetzt; };
  stelle(false);
  return { netze: [heil, wild, schirme], stelle, schritt(t) { if (schirme.visible) bild.offset.y = (n - 1 - Math.floor(t / WECHSEL) % n) / n; } };
}
