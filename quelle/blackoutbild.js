// The Brooklyn Power Plant (HEIST 05): the turbine hall with three breakers and the reserve cell, and the gate in the street.
// Only built while it is needed; the hall lies under the city like the museum, so nothing of it costs anything outside.
import * as THREE from 'three';
import { STELLEN } from './blackout.js';

export const BREIT = 9, TIEF = 15, HOCH = 7;   // half width, half depth, height of the hall

function bild(b, h, male) { const cv = document.createElement('canvas'); cv.width = b; cv.height = h; male(cv.getContext('2d'), b, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
// painted surfaces that carry some of their own light: the sun does not reach down here
const flaeche = (t, glut = 0.3) => new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: glut, roughness: 0.9 });
const farbe = (f, rauh = 0.6, metall = 0, glut = 0.14) => new THREE.MeshStandardMaterial({ color: f, roughness: rauh, metalness: metall, emissive: f, emissiveIntensity: glut });
const leucht = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
const zufall = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// checker plate with rivets and oil
const blech = () => { const t = bild(256, 256, (x) => { x.fillStyle = '#3d4252'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#232633'; x.lineWidth = 5; for (let i = 0; i <= 256; i += 128) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); } for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.save(); x.translate(i * 32 + 16, j * 32 + 16); x.rotate((i + j) % 2 ? 0.8 : -0.8); x.fillStyle = '#4d5366'; x.fillRect(-9, -3, 18, 6); x.restore(); } for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(20,14,26,0.35)'; x.beginPath(); x.ellipse(zufall(i) * 256, zufall(i + 9) * 256, 14 + zufall(i + 3) * 20, 9, zufall(i + 5) * 3, 0, 7); x.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 7); return t; };
// brick below a tall row of dark industrial windows
const mauer = () => { const t = bild(256, 512, (x, w, h) => { x.fillStyle = '#5b2f2c'; x.fillRect(0, 0, w, h); for (let j = 0; j < 32; j++) for (let i = -1; i < 6; i++) { x.fillStyle = ['#7a3d33', '#86463a', '#6d3530', '#90503d'][Math.floor(zufall(i * 13 + j * 5) * 4)]; x.fillRect(i * 48 + (j % 2) * 24 + 2, j * 16 + 2, 44, 12); } x.fillStyle = '#1a2036'; x.fillRect(52, 50, 152, 190); x.strokeStyle = '#8a8fa8'; x.lineWidth = 6; for (let i = 0; i <= 3; i++) { x.beginPath(); x.moveTo(52 + i * 50.6, 50); x.lineTo(52 + i * 50.6, 240); x.moveTo(52, 50 + i * 63.3); x.lineTo(204, 50 + i * 63.3); x.stroke(); } x.fillStyle = '#e8b93c'; x.fillRect(0, h - 92, w, 14); x.fillStyle = '#231a24'; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(i * 24, h - 78); x.lineTo(i * 24 + 12, h - 78); x.lineTo(i * 24 + 24, h - 92); x.lineTo(i * 24 + 12, h - 92); x.fill(); } }); t.wrapS = THREE.RepeatWrapping; return t; };
const schrift = (b, h, text, groesse, farbeText, grund) => bild(b, h, (x) => { x.fillStyle = grund; x.fillRect(0, 0, b, h); x.strokeStyle = farbeText; x.lineWidth = 4; x.strokeRect(6, 6, b - 12, h - 12); x.fillStyle = farbeText; x.font = `800 ${groesse}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, b / 2, h / 2 + 3); });

// → { g, bogen, platten, hebel, zelle, marke, licht(aus) }; X, Z: middle of the hall, Y: its floor; fein: the two better tiers
export function halle(X, Y, Z, fein) {
  const g = new THREE.Group();
  const netz = (geo, m, x, y, z, in_ = g) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.receiveShadow = true; in_.add(q); return q; };
  const kiste = (b, h, t, m, x, y, z, in_) => netz(new THREE.BoxGeometry(b, h, t), m, x, y, z, in_);
  const walze = (r, h, m, x, y, z, in_) => netz(new THREE.CylinderGeometry(r, r, h, fein ? 18 : 10), m, x, y, z, in_);
  const stahl = farbe('#59627a', 0.45, 0.4), dunkel = farbe('#2a2c3a', 0.6, 0.3), gelb = farbe('#e0aa33', 0.55), rot = farbe('#a8382f', 0.5), kupfer = farbe('#c9743f', 0.35, 0.6, 0.2);
  netz(new THREE.PlaneGeometry(BREIT * 2, TIEF * 2), flaeche(blech(), 0.24), X, Y + 0.01, Z).rotation.x = -Math.PI / 2;
  netz(new THREE.PlaneGeometry(BREIT * 2, TIEF * 2), farbe('#161420', 1), X, Y + HOCH, Z).rotation.x = Math.PI / 2;
  const waende = [];
  for (const [len, px, pz, dreh] of [[TIEF * 2, -BREIT, 0, Math.PI / 2], [TIEF * 2, BREIT, 0, -Math.PI / 2], [BREIT * 2, 0, -TIEF, 0], [BREIT * 2, 0, TIEF, Math.PI]]) {
    const t = mauer(); t.repeat.set(Math.round(len / 3.5), 1); const m = flaeche(t, 0.34); waende.push(m);
    netz(new THREE.PlaneGeometry(len, HOCH), m, X + px, Y + HOCH / 2, Z + pz).rotation.y = dreh;
  }
  netz(new THREE.PlaneGeometry(7, 1), flaeche(schrift(640, 96, 'BROOKLYN POWER PLANT', 44, '#f0c65a', '#1c1826'), 0.6), X, Y + 5.6, Z - TIEF + 0.05);
  // two turbines along the back half, pipes under the ceiling
  for (const s of [-1, 1]) {
    const t = walze(1.15, 7, stahl, X + s * 3.4, Y + 1.25, Z - 6.5); t.rotation.x = Math.PI / 2;
    for (const dz of [-2.6, 0, 2.6]) netz(new THREE.TorusGeometry(1.18, 0.09, 8, fein ? 24 : 12), gelb, X + s * 3.4, Y + 1.25, Z - 6.5 + dz);
    kiste(2.6, 0.3, 7.4, dunkel, X + s * 3.4, Y + 0.15, Z - 6.5);
    walze(0.16, TIEF * 2, rot, X + s * 7.6, Y + 5.6, Z).rotation.x = Math.PI / 2;
    walze(0.1, TIEF * 2, stahl, X + s * 7.1, Y + 5.9, Z).rotation.x = Math.PI / 2;
  }
  // the way out, at the front
  kiste(2.8, 3.4, 0.16, dunkel, X, Y + 1.7, Z + TIEF - 0.08);
  for (const s of [-1, 1]) kiste(0.18, 3.6, 0.26, gelb, X + s * 1.49, Y + 1.8, Z + TIEF - 0.12);
  // the three breakers: a cabinet behind the spot, a lever that drops when it is pulled
  const hebel = {};
  for (const [id, x, z, dreh, name] of [['west', -8.5, 2, Math.PI / 2, 'BREAKER W'], ['ost', 8.5, -2, -Math.PI / 2, 'BREAKER E'], ['haupt', 0, -13.4, 0, 'MAIN SWITCH']]) {
    const s = new THREE.Group(); s.position.set(X + x, Y, Z + z); s.rotation.y = dreh; g.add(s);
    kiste(2.2, 2.6, 0.7, stahl, 0, 1.3, 0, s); kiste(2.35, 0.16, 0.85, gelb, 0, 2.68, 0, s);
    netz(new THREE.PlaneGeometry(1.7, 0.36), flaeche(schrift(384, 80, name, 40, '#f5e9d3', '#7c2f33'), 0.5), 0, 2.25, 0.36, s);
    for (const px of [-0.7, 0.7]) netz(new THREE.SphereGeometry(0.1, 8, 6), leucht(0.5, 2.4, 0.9), px, 1.75, 0.37, s);
    const h = new THREE.Group(); h.position.set(0, 1.25, 0.4); s.add(h);
    kiste(0.12, 0.8, 0.1, kupfer, 0, 0.35, 0.06, h); kiste(0.5, 0.14, 0.14, rot, 0, 0.78, 0.08, h);
    h.rotation.x = 0.35; hebel[id] = h;
  }
  // the HELIOS reserve cell by the gate
  kiste(1.3, 0.5, 1.3, dunkel, X, Y + 0.25, Z + 8.6);
  const zelle = new THREE.Group(); zelle.position.set(X, Y + 0.5, Z + 8.6); g.add(zelle);
  walze(0.34, 1, leucht(0.5, 1.8, 2.8), 0, 0.55, 0, zelle); for (const y of [0.08, 1.06]) walze(0.44, 0.14, kupfer, 0, y, 0, zelle);
  // the arc: a jagged bar of light that runs the length of the hall
  const bogen = new THREE.Group(); g.add(bogen); bogen.visible = false;
  const blitz = leucht(1.4, 2.4, 3.4);
  for (let i = 0; i < 18; i++) { const x = -BREIT + 0.5 + i, q = kiste(1.15, 0.07, 0.07, blitz, x, 0.22 + zufall(i) * 0.14, 0, bogen); q.rotation.z = (i % 2 ? 1 : -1) * 0.22; }
  // the live floor, one half each
  const platten = [-1, 1].map((s) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 0.9, 2.2), transparent: true, opacity: 0, depthWrite: false }); const q = netz(new THREE.PlaneGeometry(BREIT - 0.3, TIEF * 2), m, X + s * (BREIT / 2 + 0.15), Y + 0.04, Z); q.rotation.x = -Math.PI / 2; q.visible = false; return q; });
  // the spot to hold, as a sign on the floor
  const marke = netz(new THREE.RingGeometry(0.75, 0.95, 6), leucht(2.8, 1.5, 0.3), X, Y + 0.05, Z); marke.rotation.x = -Math.PI / 2;
  // lamps; the number stays the same when the power dies, only colour and strength change (no new shaders)
  const lampen = (fein ? [[-5, 3], [5, -2], [0, -11], [0, 7]] : [[0, 4], [0, -8]]).map(([x, z]) => { const l = new THREE.PointLight('#ffe2b0', fein ? 40 : 75, fein ? 16 : 24, 1.6); l.position.set(X + x, Y + 4.6, Z + z); g.add(l); return l; });
  const licht = (aus) => { for (const l of lampen) { l.color.set(aus ? '#ff3a2a' : '#ffe2b0'); l.intensity = (fein ? 40 : 75) * (aus ? 0.5 : 1); } for (const m of waende) m.emissiveIntensity = aus ? 0.12 : 0.34; };
  return { g, bogen, platten, hebel, zelle, marke, licht };
}
// where the mark lies for a phase
export const markenOrt = (phase, X, Z) => { const q = STELLEN[phase]; return q ? [X + q.ort[0], Z + q.ort[1]] : null; };

// the gate in the street: a steel roll-up door with hazard stripes, a sign and a caged lamp; its face looks along +z
export function torNetz() {
  const g = new THREE.Group(), kiste = (b, h, t, m, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  const stahl = farbe('#6a7288', 0.5, 0.4), dunkel = farbe('#2a2c3a', 0.6, 0.3), gelb = farbe('#e0aa33', 0.55);
  kiste(2.6, 2.7, 0.1, stahl, 0, 1.35, -0.03); for (let i = 1; i < 10; i++) kiste(2.6, 0.04, 0.03, dunkel, 0, i * 0.27, 0.03);
  for (const s of [-1, 1]) { kiste(0.26, 2.9, 0.34, dunkel, s * 1.43, 1.45, 0); for (let i = 0; i < 5; i++) kiste(0.27, 0.22, 0.35, gelb, s * 1.43, 0.25 + i * 0.55, 0); }
  kiste(3.12, 0.34, 0.4, dunkel, 0, 2.98, 0);
  const schild = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.46), flaeche(schrift(768, 128, 'BROOKLYN POWER PLANT', 52, '#f0c65a', '#1c1826'), 0.5)); schild.position.set(0, 3.42, 0.08); g.add(schild);
  kiste(0.16, 0.22, 0.18, leucht(2.6, 0.6, 0.3), 1.43, 2.5, 0.24);
  return g;
}
