// After the rift (vorgaben/erste-20-minuten.md, section 08): Jonas gets up from the asphalt, hears the street before he
// can act, and meets the people he passed a few minutes ago. Four optional rescues; each one is remembered in the save
// and shows later in the free city. Missing one costs nothing.
// A part of the story (offenspiel.js TEILE): ereignisse, the 'szene' step 'aufstehen', takt, kamera, hieb.
import * as THREE from 'three';
import { kiste, stoff, weich, klemm } from './offenbild.js';
import { hundGeo } from './stadt_vierbeiner.js';
import { alte, NACHBARIN } from './erste_wache.js';
import { BEHANDLUNG } from './rettung.js';
import { drall } from './brooklynplan.js';

export const SPRECHER = {
  radlerin: { name: 'Cyclist', farbe: '#9fe07a' }, musiker: { name: 'Street musician', farbe: '#c9a0ff' }, lena: { name: 'Lena', farbe: '#ffb0c8' },
  laden: { name: 'Shopkeeper', farbe: '#e8c070' }, arbeiter1: { name: 'Worker', farbe: '#ffb45a' }, arbeiter2: { name: 'Second worker', farbe: '#ffd23e' }, halter: { name: 'Dog owner', farbe: '#8fc8ff' }, passant: { name: 'Passer-by', farbe: '#d8d0c0' },
};

// who stands where before the rift (on the way to the car) and after it
export const TUER = [-8.8, 31.05];   // the café door on the west side of the avenue
export const VORHER = { radlerin: [30, 27], musiker: [10, 31], blumen: [10, 22], halter: [18, 36], passant: [12, 24], laden: [-7.4, 32.6] };
export const NACHHER = { radlerin: [34.5, 27.6], rad: [35.6, 26.4], musiker: [10, 31], lena: [13, 38.5], blumen: [10, 22], halter: [17, 36], hund: [3, 37.5], loescher: [5, 33], passant: [12, 24], laden: [-7.6, 31.1] };
const FARBE = { radlerin: '#3f8f5a', musiker: '#6a4a8a', blumen: '#c86a8a', halter: '#3a6a9a', passant: '#8a7a5a', laden: '#a8783a', lena: '#c8586a' };
const FIGUR = { radlerin: 1, musiker: 2, blumen: 3, halter: 4, passant: 5, laden: 0, lena: 3 };

export const ZEILEN = {
  liegen: ['funke', 'Up. Get up. People first.'],
  rad: ['radlerin', 'My leg … I was just riding past.'],
  hund: ['halter', 'Biscuit! He ran when the sky went. I cannot get up.'],
  hundDa: ['funke', 'Hey, Biscuit. Come on. Somebody is looking for you.'],
  hundZurueck: ['halter', 'Oh, you stupid, wonderful dog. Thank you.'],
  loescher: ['passant', 'The flower cart is burning! I have nothing to put it out with!'],
  loescherDa: ['funke', 'Pin out, aim low, sweep. You have got this.'],
  loescherDank: ['passant', 'Got it. It is out. What is your name?'],
  name: ['funke', 'Jonas. Station Nine.'],
  zu: ['laden', 'No! Stay out! I am not opening that door!'],
  offen: ['laden', 'The frame is bent. I could not have opened it. Thank you.'],
  sucht: ['musiker', 'Lena? Lena! She was right next to me. Red coat.'],
  suche: ['funke', 'Stay by your case. I will look.'],
  lena: ['lena', 'Is Theo all right? The man with the guitar?'],
  gefunden: ['musiker', 'Lena. I thought … I thought you were gone.'],
  spaeterLaden: ['laden', 'I open early now. Coffee is on me, firefighter.'],
  spaeterPassant: ['passant', 'Jonas! Station Nine, right? I still have the extinguisher.'],
  spaeterHalter: ['halter', 'Biscuit, look who it is.'],
  spaeterLena: ['lena', 'He plays for Station Nine now. Listen.'],
};
const sag = (S, key) => S._funk(...ZEILEN[key]);

export const AUFSTEHEN = { liegt: 3, hoch: 2.2, kehrt: 2.3 };
// t: seconds since he lies there → how far up (0..1) and how much of his speed is back (0..1)
export function aufstehen(t) {
  const hoch = weich(klemm((t - AUFSTEHEN.liegt) / AUFSTEHEN.hoch));
  const tempo = t < AUFSTEHEN.liegt + AUFSTEHEN.hoch ? 0 : 0.35 + 0.65 * klemm((t - AUFSTEHEN.liegt - AUFSTEHEN.hoch) / AUFSTEHEN.kehrt);
  return { hoch, tempo, fertig: t >= AUFSTEHEN.liegt + AUFSTEHEN.hoch + AUFSTEHEN.kehrt };
}

// the four optional rescues: what is saved, and the grips they begin with
export const OPTIONAL = ['nr_hund', 'nr_loescher', 'nr_laden', 'nr_familie'];
const TUERHIEBE = 3;

const da = (S, gruppe) => S.bild.dinge.some((d) => d.gruppe === gruppe);
const zu = (von, nach) => Math.atan2(nach[0] - von[0], nach[1] - von[1]);

function mensch(S, wer, ort, gruppe, { hockt = false, gier = zu(ort, [30, 30]) } = {}) {
  const d = S.bild.mensch(...ort, FIGUR[wer], { gruppe, gier, farbe: FARBE[wer] });
  if (hockt) d.fig.userData.hocke?.(true); else S.bild.steht(d, gier);
  return d;
}
function ding(S, o, ort, gruppe, gier = 0, hoch = 0) { S.bild.ort(o, ...ort, gier, hoch); const d = S.bild._dazu(o, null, gruppe); d.eigen = true; return d; }

function fahrrad(liegt) {
  const o = new THREE.Group(), r = new THREE.Group(), schwarz = stoff('#22252c', 0.7), lack = stoff('#d6402e', 0.4, 0.4);
  for (const x of [-0.52, 0.52]) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 8, 24), schwarz); m.position.set(x, 0.34, 0); r.add(m); }
  for (const [x, y, l, w] of [[0, 0.36, 1.04, 0], [-0.18, 0.55, 0.62, 1.05], [0.2, 0.55, 0.68, -0.9], [0.02, 0.72, 0.6, 0]]) { const s = kiste(l, 0.035, 0.035, lack); s.position.set(x, y, 0); s.rotation.z = w; r.add(s); }
  if (liegt) { r.rotation.x = 1.45; r.position.y = 0.06; }
  o.add(r); return o;
}
function gitarre() {
  const o = new THREE.Group(), holz = stoff('#b8702a', 0.5), dunkel = stoff('#3a2418', 0.6);
  for (const [r, y] of [[0.2, 0], [0.15, 0.24]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.09, 20), holz); m.rotation.x = Math.PI / 2; m.position.y = y; o.add(m); }
  const hals = kiste(0.055, 0.55, 0.035, dunkel); hals.position.y = 0.62; o.add(hals); return o;
}
function blumen(um) {
  const o = new THREE.Group(), holz = stoff('#8a5a34', 0.8), bluete = ['#e8416a', '#ffd23e', '#f5f0e6', '#c77bff'].map((f) => stoff(f, 0.7)), stiel = stoff('#3f7a3a', 0.8);
  const wagen = new THREE.Group(), platte = kiste(1.5, 0.08, 0.8, holz), schirm = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.4, 8), stoff('#2c8f86', 0.7)), mast = kiste(0.05, 1.2, 0.05, holz);
  platte.position.y = 0.7; mast.position.y = 1.3; schirm.position.y = 2.05; wagen.add(platte, mast, schirm);
  for (const x of [-0.65, 0.65]) { const b = kiste(0.08, 0.7, 0.7, holz); b.position.set(x, 0.35, 0); wagen.add(b); }
  if (um) { wagen.rotation.z = 1.35; wagen.position.set(0.5, 0.55, 0); }
  o.add(wagen);
  for (let i = 0; i < 26; i++) {
    const s = new THREE.Group(), k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0), bluete[i % 4]), h = kiste(0.02, 0.24, 0.02, stiel);
    h.position.y = 0.12; k.position.y = 0.26; s.add(h, k);
    if (um) { s.position.set(-0.3 - Math.abs(Math.sin(i * 7.3)) * 1.4, 0.04, Math.sin(i * 3.1) * 0.8); s.rotation.set(1.4, i * 2.4, 0); }
    else s.position.set(-0.6 + (i % 9) * 0.15, 0.74, -0.25 + Math.floor(i / 9) * 0.25);
    o.add(s);
  }
  return o;
}
let _hund = null;
function hund() {
  const o = new THREE.Group(), m = new THREE.Mesh(_hund ||= hundGeo({ ohr: 'haengt', zottel: 1 }), new THREE.MeshStandardMaterial({ color: '#a8703c', roughness: 0.9 }));
  m.castShadow = true; m.scale.setScalar(0.85); o.add(m); return o;   // the geometry is shared, so not `eigen`
}
function loescher() {
  const o = new THREE.Group(), rot = stoff('#c8382c', 0.35, 0.4), k = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.5, 16), rot), h = kiste(0.16, 0.08, 0.05, stoff('#22252c', 0.5));
  k.position.y = 0.25; h.position.y = 0.55; o.add(k, h); return o;
}
// the jammed shop door: a frame and a leaf that goes down after three blows
function tuer(offen) {
  const o = new THREE.Group(), rahmen = stoff('#4a3a34', 0.7), blatt = new THREE.Group(), glas = stoff('#6f9fb8', 0.2, 0.3), holz = stoff('#2c5f5a', 0.6);
  for (const x of [-0.68, 0.68]) { const s = kiste(0.14, 2.3, 0.18, rahmen); s.position.set(x, 1.15, 0); o.add(s); }
  const sturz = kiste(1.5, 0.3, 0.2, rahmen); sturz.position.y = 2.4; o.add(sturz);
  const unten = kiste(1.2, 1, 0.07, holz), oben = kiste(1.2, 1.2, 0.04, glas), brett = kiste(1.35, 0.14, 0.05, rahmen);
  unten.position.y = 0.5; oben.position.y = 1.6; brett.position.set(0, 1.5, 0.06); brett.rotation.z = 0.35; blatt.add(unten, oben, brett);
  if (offen) { blatt.rotation.x = -1.5; blatt.position.z = -0.1; }
  o.add(blatt); o.userData.blatt = blatt; return o;
}

// ---------- before the rift: the people Jonas runs past ----------
function vorher(S) {
  S.bild.raeume('vorher'); S.bild.raeume('nachriss'); S.bild.raeume('nachwelt');
  const g = 'vorher', V = VORHER;
  const radlerin = mensch(S, 'radlerin', V.radlerin, g), rad = ding(S, fahrrad(false), [V.radlerin[0] + 0.55, V.radlerin[1]], g, 1.6);
  const m = mensch(S, 'musiker', V.musiker, g), git = gitarre(); git.position.set(0, 1.05, 0.22); git.rotation.z = -1.1; m.fig.add(git);
  mensch(S, 'lena', [V.musiker[0] + 1.3, V.musiker[1] + 0.6], g);
  ding(S, blumen(false), V.blumen, g); mensch(S, 'blumen', [V.blumen[0], V.blumen[1] - 0.9], g, { gier: 0 });
  const halter = mensch(S, 'halter', V.halter, g), tier = ding(S, hund(), [V.halter[0] + 0.8, V.halter[1] + 0.2], g, -0.6);
  mensch(S, 'passant', V.passant, g); const laden = mensch(S, 'laden', V.laden, g);
  tier.eigen = false;   // the dog's shape is shared
  S.davor = { radlerin, rad, musiker: m, halter, hund: tier, laden };   // erste_strasse.js sets them moving
}

// ---------- after it ----------
function nachriss(S, e, still) {
  const B = S.bild, N = NACHHER, G = S.w.s.gesagt, g = 'nachriss';
  B.raeume('vorher'); B.raeume(g); B.raeume('nachwelt'); S.griffe.weg(g);
  const R = S.nr = { uhr: 0, ton: 0, tonNr: 0, hiebe: 0, folgt: false };
  ding(S, fahrrad(true), N.rad, g, 0.7);
  ding(S, blumen(true), N.blumen, g, 0.3);
  alte(B, NACHBARIN, zu(NACHBARIN, [30, 30]), g);
  const lampe = new THREE.Group(); lampe.add(kiste(0.05, 0.3, 0.05, stoff('#5a3a22')), kiste(0.22, 0.14, 0.22, stoff('#e8d49a', 0.6))); lampe.children[1].position.y = 0.2; lampe.children[1].rotation.z = 0.5;
  ding(S, lampe, [NACHBARIN[0] + 0.45, NACHBARIN[1] + 0.25], g, 0, 0.75);
  // Daniel is carried off by the paramedics
  const sani = mensch(S, 'halter', [BEHANDLUNG[0] - 0.7, BEHANDLUNG[1]], g), daniel = mensch(S, 'passant', [BEHANDLUNG[0] + 0.3, BEHANDLUNG[1]], g);
  sani.fig.scale.setScalar(1.02);
  if (still) { B.weg(sani); B.weg(daniel); } else { const fort = (d, dx) => { B.geht(d, [BEHANDLUNG[0] + 17 + dx, BEHANDLUNG[1] + 9], 0.8); }; fort(sani, 0); fort(daniel, 0.9); }
  // the musician searches; Lena sits behind the toppled things
  const m = mensch(S, 'musiker', N.musiker, g); R.musiker = m;
  const git = gitarre(); ding(S, git, [N.musiker[0] + 0.7, N.musiker[1]], g, 0.4, 0.05); git.rotation.x = -1.4;
  R.lena = G.nr_familie ? mensch(S, 'lena', [N.musiker[0] + 0.9, N.musiker[1] + 0.3], g) : mensch(S, 'lena', N.lena, g, { hockt: true });
  mensch(S, 'halter', N.halter, g, { hockt: true });
  R.hund = ding(S, hund(), G.nr_hund ? [N.halter[0] + 0.8, N.halter[1]] : N.hund, g, 0.5); R.hund.eigen = false;
  R.passant = mensch(S, 'passant', N.passant, g);
  if (!G.nr_loescher) { R.brand = B.feuer(N.blumen[0] + 0.6, N.blumen[1] + 0.3, 0.45, g); ding(S, loescher(), N.loescher, g).nr = 'loescher'; }
  R.tuer = ding(S, tuer(!!G.nr_laden), TUER, g, Math.PI / 2 + drall(TUER[1]));
  if (G.nr_laden) mensch(S, 'laden', N.laden, g);
  if (!G.nr_hund) griff(S, 'Call the dog', N.hund, 'hundRufen');
  if (!G.nr_loescher) griff(S, 'Take the extinguisher', N.loescher, 'loescherNehmen');
  if (!G.nr_familie) griff(S, 'Ask who he is looking for', [N.musiker[0], N.musiker[1] + 0.2], 'suchen');
}
function griff(S, knopf, ort, tu) { const h = S.griffe.dazu('reden', ...ort, { gruppe: 'nachriss', knopf }); h.tu = tu; return h; }
function merke(S, was) { S.w.s.gesagt[was] = 1; S.d.klang.sammeln?.(); S.sichere(); }

const TATEN = {
  hundRufen(S) { sag(S, 'hundDa'); S.nr.folgt = true; griff(S, 'Give the dog back', NACHHER.halter, 'hundGeben'); },
  hundGeben(S) { S.nr.folgt = false; S.bild.ort(S.nr.hund.o, NACHHER.halter[0] + 0.8, NACHHER.halter[1], -0.6); sag(S, 'hundZurueck'); merke(S, 'nr_hund'); },
  loescherNehmen(S) { for (const d of S.bild.dinge.filter((q) => q.nr === 'loescher')) S.bild.weg(d); sag(S, 'loescher'); griff(S, 'Hand over the extinguisher', NACHHER.passant, 'loescherGeben'); },
  loescherGeben(S) { sag(S, 'loescherDa'); sag(S, 'loescherDank'); sag(S, 'name'); if (S.nr.brand) S.bild.weg(S.nr.brand); S.nr.brand = null; S.d.klang.zischen(1); merke(S, 'nr_loescher'); },
  suchen(S) { sag(S, 'sucht'); sag(S, 'suche'); griff(S, 'Help her up', NACHHER.lena, 'finden'); },
  finden(S) {
    const l = S.nr.lena, ziel = [NACHHER.musiker[0] + 0.9, NACHHER.musiker[1] + 0.3]; sag(S, 'lena'); l.fig.userData.hocke?.(false);
    S.bild.geht(l, ziel, 1.8, (d) => { d.fig.userData.gehe(0); S.bild.steht(d); sag(S, 'gefunden'); }); merke(S, 'nr_familie');
  },
};

// the sounds of the street before anything else is heard: crying, alarms, metal, screams, horns, wires, the elevated line
const TOENE = [
  (k) => { for (let i = 0; i < 3; i++) k._ton('triangle', 520 - i * 30, 390, 0.4, 0.035, { bei: i * 0.5, an: 0.08 }); },
  (k) => { for (let i = 0; i < 3; i++) k._ton('square', 3100, 3100, 0.18, 0.012, { bei: i * 0.3, tp: 4200 }); },
  (k) => k.blech(14, false),
  (k) => k._ton('sawtooth', 700, 420, 0.7, 0.014, { an: 0.1, tp: 1100 }),
  (k) => k.hupe(30, 'tief'),
  (k) => { for (let i = 0; i < 5; i++) k._stoss(0.02, 4800, 0.09, 'highpass', 1, { bei: i * 0.07 * (1 + i % 2) }); },
  (k) => k._metall([212, 463, 741], 2.4, 0.03),
];

// which step the running mission is at; the noises stop with the first fight
function ruhig(S) {
  const K = S.d.lauf.art === 'kampagne' && S.d.lauf.kampagne;
  if (!K || S.w.s.aktiv !== 'sekunden' || !S.nr) return false;
  const erster = K.aktuell?.schritte.findIndex((q) => q.typ === 'kampf');
  return K.schrittNr < erster;
}

// later, in the free city: who was helped is there and knows him
function nachwelt(S) {
  const G = S.w.s.gesagt, N = NACHHER, g = 'nachwelt', gruesse = [];
  S.bild.raeume('nachriss'); S.bild.raeume('vorher');
  if (G.nr_laden) { mensch(S, 'laden', N.laden, g); gruesse.push([N.laden, 'spaeterLaden']); }
  if (G.nr_loescher) { mensch(S, 'passant', N.passant, g); gruesse.push([N.passant, 'spaeterPassant']); }
  if (G.nr_hund) { mensch(S, 'halter', N.halter, g); ding(S, hund(), [N.halter[0] + 0.8, N.halter[1]], g, -0.6).eigen = false; gruesse.push([N.halter, 'spaeterHalter']); }
  if (G.nr_familie) { const m = mensch(S, 'musiker', N.musiker, g), git = gitarre(); git.position.set(0, 1.05, 0.22); git.rotation.z = -1.1; m.fig.add(git); mensch(S, 'lena', [N.musiker[0] + 1.3, N.musiker[1] + 0.3], g); gruesse.push([N.musiker, 'spaeterLena']); }
  S.gruesse = gruesse;
}

export const NACHRISSTEIL = {
  ereignisse: { vorher, nachriss },
  szeneAn(S, d) { if (d.szene !== 'aufstehen') return; S.d.lauf.kampagne.w.marke(null); },
  szene(S, d, s, dt) {
    if (d.szene !== 'aufstehen') return undefined;
    const alt = s.t || 0; s.t = alt + dt; const a = aufstehen(s.t), bei = (x) => alt < x && s.t >= x;
    if (alt === 0) { S.d.klang.taub(AUFSTEHEN.liegt + 1); S.d.spieler.gesperrt = true; S.liegt = true; }
    if (bei(AUFSTEHEN.liegt - 0.6)) sag(S, 'liegen');
    if (s.t >= AUFSTEHEN.liegt + AUFSTEHEN.hoch) { S.d.spieler.gesperrt = false; S.tempoF = a.tempo; }
    if (!a.fertig) return false;
    S.tempoF = 1; S.liegt = false; sag(S, 'rad'); sag(S, 'hund'); sag(S, 'zu');
    return true;
  },
  // lying on the asphalt, seen from the side; looking around works the whole time
  kamera(S) {
    const s = S.d.lauf.art === 'kampagne' && S.d.lauf.kampagne?.s;
    if (!s || s.d.szene !== 'aufstehen') return;
    const k = S.d.spieler.k, c = S.d.kamera || S.d.spiel.kamera, a = aufstehen(s.t || 0);
    c.position.y = k.y + 0.28 + (c.position.y - k.y - 0.28) * a.hoch; c.rotation.z += 1.15 * (1 - a.hoch);
  },
  hieb(S, k, gier) {
    const R = S.nr; if (!R || S.w.s.gesagt.nr_laden || !da(S, 'nachriss')) return;
    const o = TUER, dx = o[0] - k.x, dz = o[1] - k.z, l = Math.hypot(dx, dz) || 1;
    if (l > 2.8 || (dx * -Math.sin(gier) + dz * -Math.cos(gier)) / l < 0.5) return;
    R.hiebe++; S.d.klang.blech(1, false); S.d.funken(o[0], R.tuer.o.position.y + 1.2, o[1]); S.d.spieler.beben = 0.3;
    R.tuer.o.userData.blatt.rotation.x = -0.09 * R.hiebe;
    if (R.hiebe < TUERHIEBE) return;
    R.tuer.o.userData.blatt.rotation.x = -1.5; R.tuer.o.userData.blatt.position.z = -0.1;
    mensch(S, 'laden', NACHHER.laden, 'nachriss'); sag(S, 'offen'); merke(S, 'nr_laden');
  },
  takt(S, dt) {
    const s = S.d.lauf.art === 'kampagne' && S.d.lauf.kampagne?.s;
    if (s && s.d.szene === 'aufstehen') {   // a hand pushes against the ground, in his own gloves (rettunghand.js)
      const t = s.t || 0, x = weich(klemm((t - 1.2) / 0.9)), weg = klemm((t - AUFSTEHEN.liegt - 0.8) / 0.6);
      S.handPose = t > 1.2 && weg < 1 ? { l: null, r: [0.42 - 0.26 * x, -0.3 + 0.08 * x - 0.3 * weg, -0.55, 0.15, -0.3, -1.1 + 0.3 * x] } : null;
    }
    else if (S.liegt) { S.liegt = false; S.d.spieler.gesperrt = false; S.tempoF = 1; S.handPose = null; }   // left while still on the ground
    if (ruhig(S)) {
      const R = S.nr;
      for (const h of S.griffe.liste.filter((q) => q.gruppe === 'nachriss' && q.fertig && !q.getan)) { h.getan = true; TATEN[h.tu](S); }
      if ((R.ton -= dt) <= 0) { R.ton = 0.8 + Math.random(); if (S.d.klang.ctx) TOENE[R.tonNr++ % TOENE.length](S.d.klang); }
      if (R.folgt) {   // the dog trots behind him
        const p = R.hund.o.position, k = S.d.spieler.k, dx = k.x - p.x, dz = k.z - p.z, l = Math.hypot(dx, dz);
        if (l > 1.6) { const w = Math.min(l - 1.6, 4.5 * dt); p.x += dx / l * w; p.z += dz / l * w; p.y = S.bild.boden(p.x, p.z); R.hund.o.rotation.y = Math.atan2(dx, dz); }
      }
    } else if (S.nr && S.griffe.liste.some((q) => q.gruppe === 'nachriss')) S.griffe.weg('nachriss');   // the fight has started
    if (!S.art() || !S.w.fertig('sekunden') || !OPTIONAL.some((q) => S.w.s.gesagt[q])) return;
    if (!da(S, 'nachwelt')) nachwelt(S);
    const k = S.d.spieler.k;
    for (const q of S.gruesse || []) if (!q.gesagt && Math.hypot(k.x - q[0][0], k.z - q[0][1]) < 3.5) { q.gesagt = true; sag(S, q[1]); }
  },
};
