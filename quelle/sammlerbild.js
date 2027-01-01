// The Ashby Collection (HEIST 04): the hall with its three cursed exhibits and the heart, and the door in the street.
// Only built while it is needed; the hall lies under the city like the pit, so nothing of it costs anything outside.
import * as THREE from 'three';
import { STELLEN } from './sammler.js';

export const BREIT = 8, TIEF = 15, HOCH = 6;   // half width, half depth, height of the hall

function bild(b, h, male) { const cv = document.createElement('canvas'); cv.width = b; cv.height = h; male(cv.getContext('2d'), b, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
// painted surfaces that carry some of their own light: the sun does not reach down here
const flaeche = (t, glut = 0.3) => new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: glut, roughness: 0.9 });
const farbe = (f, rauh = 0.6, metall = 0, glut = 0.12) => new THREE.MeshStandardMaterial({ color: f, roughness: rauh, metalness: metall, emissive: f, emissiveIntensity: glut });
const leucht = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
const zufall = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const parkett = () => { const t = bild(256, 256, (x) => { for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.save(); x.translate(i * 32 + 16, j * 32 + 16); x.rotate((i + j) % 2 ? Math.PI / 2 : 0); for (let k = 0; k < 4; k++) { x.fillStyle = ['#6b4230', '#7c4c34', '#5c3830', '#8a5a39'][Math.floor(zufall(i * 31 + j * 7 + k) * 4)]; x.fillRect(-16, -16 + k * 8, 32, 7); } x.restore(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 7); return t; };
const tapete = () => { const t = bild(256, 512, (x, w, h) => { x.fillStyle = '#173a3f'; x.fillRect(0, 0, w, h); x.fillStyle = '#21494c'; for (let j = 0; j < 9; j++) for (let i = 0; i < 5; i++) { const px = i * 64 + (j % 2) * 32, py = j * 44; x.beginPath(); x.ellipse(px, py, 11, 18, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(px, py, 22, 5, 0, 0, 7); x.fill(); } x.fillStyle = '#3a2430'; x.fillRect(0, h - 120, w, 120); x.fillStyle = '#b8893f'; x.fillRect(0, h - 124, w, 7); for (let i = 0; i < 2; i++) { x.strokeStyle = '#1d121b'; x.lineWidth = 5; x.strokeRect(14 + i * 128, h - 102, 100, 84); } }); t.wrapS = THREE.RepeatWrapping; return t; };
const portraet = (n) => bild(128, 160, (x, w, h) => { x.fillStyle = ['#2c1d30', '#3a2a1c', '#1c2a34', '#331c1c'][n % 4]; x.fillRect(0, 0, w, h); x.fillStyle = ['#5a3b5e', '#6a4a2a', '#2f5560', '#6b2f33'][(n + 1) % 4]; x.beginPath(); x.ellipse(64, 152, 46, 52, 0, 0, 7); x.fill(); x.fillStyle = '#c99a74'; x.beginPath(); x.ellipse(64, 70, 25, 32, 0, 0, 7); x.fill(); x.fillStyle = '#231418'; x.beginPath(); x.ellipse(64, 48, 31, 20, 0, 0, 7); x.fill(); x.fillStyle = '#e9d36a'; for (const p of [54, 74]) x.fillRect(p - 3, 68, 6, 3); });
const schrift = (b, h, text, groesse, farbeText, grund) => bild(b, h, (x) => { x.fillStyle = grund; x.fillRect(0, 0, b, h); x.strokeStyle = farbeText; x.lineWidth = 4; x.strokeRect(6, 6, b - 12, h - 12); x.fillStyle = farbeText; x.font = `700 ${groesse}px Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, b / 2, h / 2 + 3); });
const zifferblatt = () => bild(128, 128, (x) => { x.fillStyle = '#efe2bd'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.strokeStyle = '#3a2430'; x.lineWidth = 5; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.beginPath(); x.moveTo(64 + Math.sin(a) * 48, 64 - Math.cos(a) * 48); x.lineTo(64 + Math.sin(a) * 58, 64 - Math.cos(a) * 58); x.stroke(); } x.beginPath(); x.moveTo(64, 64); x.lineTo(40, 44); x.moveTo(64, 64); x.lineTo(70, 16); x.stroke(); });

// → { g, ringe, uhr, deckel, herz, marke, kerzen }; X, Z: middle of the hall, Y: its floor; fein: the two better tiers
export function halle(X, Y, Z, fein) {
  const g = new THREE.Group();
  const netz = (geo, m, x, y, z, in_ = g) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.receiveShadow = true; in_.add(q); return q; };
  const kiste = (b, h, t, m, x, y, z, in_) => netz(new THREE.BoxGeometry(b, h, t), m, x, y, z, in_);
  const gold = farbe('#c9973f', 0.35, 0.6, 0.2), holz = farbe('#3b2029', 0.55), stein = farbe('#8d8797', 0.85), samt = farbe('#6e2436', 0.95);
  netz(new THREE.PlaneGeometry(BREIT * 2, TIEF * 2), flaeche(parkett(), 0.22), X, Y + 0.01, Z).rotation.x = -Math.PI / 2;
  netz(new THREE.PlaneGeometry(2.4, TIEF * 2 - 2), samt, X, Y + 0.025, Z).rotation.x = -Math.PI / 2;
  netz(new THREE.PlaneGeometry(BREIT * 2, TIEF * 2), farbe('#1c1420', 1), X, Y + HOCH, Z).rotation.x = Math.PI / 2;
  // walls with damask, dado and portraits
  for (const [len, px, pz, dreh] of [[TIEF * 2, -BREIT, 0, Math.PI / 2], [TIEF * 2, BREIT, 0, -Math.PI / 2], [BREIT * 2, 0, -TIEF, 0], [BREIT * 2, 0, TIEF, Math.PI]]) {
    const t = tapete(); t.repeat.set(len / 3, 1);
    netz(new THREE.PlaneGeometry(len, HOCH), flaeche(t, 0.34), X + px, Y + HOCH / 2, Z + pz).rotation.y = dreh;
  }
  const bilder = [0, 1, 2, 3].map((n) => flaeche(portraet(n), 0.45));
  for (let i = 0; i < 10; i++) {
    const s = i % 2 ? 1 : -1, z = Z - 11 + (i >> 1) * 5.4;
    kiste(0.08, 1.75, 1.45, gold, X + s * (BREIT - 0.05), Y + 3, z);
    netz(new THREE.PlaneGeometry(1.2, 1.5), bilder[i % 4], X + s * (BREIT - 0.1), Y + 3, z).rotation.y = -s * Math.PI / 2;
  }
  netz(new THREE.PlaneGeometry(6, 1), flaeche(schrift(512, 96, 'THE ASHBY COLLECTION', 40, '#e8c26a', '#22141f'), 0.6), X, Y + 4.6, Z - TIEF + 0.05);
  // the way out, at the front
  kiste(2.6, 3.4, 0.16, holz, X, Y + 1.7, Z + TIEF - 0.08);
  for (const s of [-1, 1]) { kiste(0.14, 3.6, 0.24, gold, X + s * 1.37, Y + 1.8, Z + TIEF - 0.12); netz(new THREE.SphereGeometry(0.08, 8, 6), gold, X + s * 0.18, Y + 1.5, Z + TIEF - 0.2); }
  // plinth under an exhibit, with a brass name plate towards the middle of the hall
  const sockel = (x, z, b, h, name) => {
    kiste(b, h, b, holz, x, Y + h / 2, z); kiste(b + 0.14, 0.09, b + 0.14, gold, x, Y + h, z);
    const s = x > X ? -1 : 1;
    netz(new THREE.PlaneGeometry(b * 0.9, 0.22), flaeche(schrift(256, 56, name, 22, '#2a1620', '#c9a052'), 0.4), x + s * (b / 2 + 0.01), Y + h * 0.6, z).rotation.y = s * Math.PI / 2;
  };
  // the Patient Saint's empty plinth (it is not on it)
  sockel(X + 5.4, Z + 6, 1.3, 0.35, 'THE PATIENT SAINT');
  // the Late Clock
  const uhr = new THREE.Group(); uhr.position.set(X + 5.6, Y, Z - 1); uhr.rotation.y = -Math.PI / 2; g.add(uhr);
  kiste(0.9, 2.5, 0.55, holz, 0, 1.25, 0, uhr); kiste(1.1, 0.7, 0.65, holz, 0, 2.75, 0, uhr);
  netz(new THREE.CircleGeometry(0.33, 24), flaeche(zifferblatt(), 0.6), 0, 2.75, 0.34, uhr);
  netz(new THREE.TorusGeometry(0.34, 0.04, 8, 24), gold, 0, 2.75, 0.34, uhr);
  const pendel = new THREE.Group(); pendel.position.set(0, 2.2, 0.3); uhr.add(pendel);
  kiste(0.04, 1.1, 0.02, gold, 0, -0.55, 0, pendel); netz(new THREE.CircleGeometry(0.16, 16), gold, 0, -1.15, 0.02, pendel);
  // its rings
  const ringe = netz(new THREE.TorusGeometry(1, 0.05, 6, 72), leucht(2.6, 1.6, 0.35), X + 5.6, Y + 0.18, Z - 1); ringe.rotation.x = -Math.PI / 2; ringe.visible = false;
  // the Music Box, its lid stands open
  sockel(X - 5.4, Z - 7, 1.1, 0.95, 'THE MUSIC BOX');
  kiste(0.7, 0.3, 0.5, samt, X - 5.4, Y + 1.14, Z - 7);
  const deckel = new THREE.Group(); deckel.position.set(X - 5.75, Y + 1.3, Z - 7); g.add(deckel);
  kiste(0.7, 0.06, 0.5, gold, 0.35, 0.03, 0, deckel); deckel.rotation.z = 1.9;
  // the Quiet Heart, under glass until it is taken
  sockel(X, Z - 12.4, 1.2, 1.1, 'THE QUIET HEART');
  const herz = netz(new THREE.IcosahedronGeometry(0.32, 0), leucht(1.7, 0.55, 2.6), X, Y + 1.65, Z - 12.4);
  const glas = new THREE.MeshStandardMaterial({ color: '#bfe6ee', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.2, depthWrite: false });
  kiste(0.95, 1.05, 0.95, glas, X, Y + 1.7, Z - 12.4);
  // the spot to hold, as a sign on the floor
  const marke = netz(new THREE.RingGeometry(0.75, 0.95, 6), leucht(2.8, 1.5, 0.3), X, Y + 0.05, Z); marke.rotation.x = -Math.PI / 2;
  // a few velvet ropes and candle lamps; the better tiers get real light from more of them
  for (let i = 0; i < 6; i++) { const x = X + (i % 2 ? 2 : -2), z = Z - 8 + (i >> 1) * 7; netz(new THREE.CylinderGeometry(0.05, 0.09, 1.05, 8), gold, x, Y + 0.52, z); netz(new THREE.SphereGeometry(0.09, 8, 6), leucht(2.6, 1.8, 0.8), x, Y + 1.12, z); }
  for (const [x, z, f] of fein ? [[3, 6, '#ffc98a'], [3.5, -1, '#ffb14a'], [-3.5, -7, '#ff9ad0'], [0, -11, '#b07cff']] : [[0, 4, '#ffd0a0'], [0, -8, '#d0a0ff']]) {
    const l = new THREE.PointLight(f, fein ? 30 : 60, fein ? 14 : 22, 1.6); l.position.set(X + x, Y + 4.2, Z + z); g.add(l);
  }
  return { g, ringe, uhr, pendel, deckel, herz, marke };
}
// where the mark lies for a phase
export const markenOrt = (phase, X, Z) => { const q = STELLEN[phase]; return q ? [X + q.ort[0], Z + q.ort[1]] : null; };

// the door in the street: a dark double door in a stone frame, a lamp and the brass plate; its face looks along +z
export function tuerNetz() {
  const g = new THREE.Group(), kiste = (b, h, t, m, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  const stein = farbe('#b9a58c', 0.9), holz = farbe('#2b1c2b', 0.6), gold = farbe('#d6a54a', 0.35, 0.6, 0.25);
  for (const s of [-1, 1]) { kiste(0.28, 2.9, 0.3, stein, s * 1.05, 1.45, 0); kiste(0.86, 2.6, 0.1, holz, s * 0.45, 1.3, -0.04); kiste(0.6, 0.9, 0.04, farbe('#3d2a3c', 0.6), s * 0.45, 1.75, 0.03); kiste(0.06, 0.2, 0.06, gold, s * 0.1, 1.2, 0.05); }
  kiste(2.5, 0.3, 0.36, stein, 0, 2.95, 0); kiste(2.5, 0.12, 0.5, stein, 0, 0.06, 0.08);
  const schild = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.42), flaeche(schrift(640, 128, 'ASHBY COLLECTION', 52, '#f0cd7a', '#22141f'), 0.5)); schild.position.set(0, 3.35, 0.05); g.add(schild);
  kiste(0.18, 0.26, 0.18, leucht(2.4, 1.6, 0.7), 1.05, 2.35, 0.24);
  return g;
}
