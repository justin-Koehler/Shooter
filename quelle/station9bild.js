// STATION 9 – DIE KAPSEL, the picture: the people of the story and the things that stand around for it. Everything goes into the
// groups of offenbild.js, so it is thrown away with them. Heights come from the ground there or are given (roof, rooms).
import * as THREE from 'three';
import { figurNetz } from './leute.js';
import { feuerwehr } from './feuerwehr.js';
import { stoff, kiste, maltafel, klemm } from './offenbild.js';

// The one place that says how somebody looks: better models can go in here (same interface as figurNetz: front +z, feet on y 0,
// userData.gehe(swing), userData.hocke(on)).
const AUSSEHEN = { levin: [0x3f6f86, 0], nora: [0x9a4a6a, 1], aydin: [0x6a5a8a, 3], mara: [0x2f6a5a, 4], ben: [0x5a6a4a, 0], gegner: [0x1c1c26, 5], kind: [0xb07a3a, 4], nachbar: [0x666a7a, 2], nachbarin: [0x8a5a3a, 1], alt: [0x7a6a5a, 3], dieb: [0x2a8a6a, 1] };
export function person(name, leute) {
  if (name === 'ruiz') return feuerwehr('ruiz');
  if (name.startsWith('wehr')) return feuerwehr(name);
  const [farbe, i] = AUSSEHEN[name] || [0x666a7a, 0], f = figurNetz(farbe, leute, null, i, name);
  if (name === 'kind') f.scale.setScalar(0.66); if (name === 'aydin') f.scale.setScalar(0.93);
  f.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return f;
}
// arms and legs for figures without their own walking (the painted heroes)
export function schwinge(f, sw) { if (f.userData.gehe) { f.userData.gehe(sw); return; } const T = f.teil; if (!T) return; for (const [n, v] of [['bein_l', sw], ['bein_r', -sw], ['arm_l', -sw * 0.7], ['arm_r', sw * 0.7]]) if (T[n]) T[n].rotation.x = v; }
export const rechterArm = (f) => (f.children[0]?.teil || f.teil || {}).arm_r || null;

const flach = (w, h, mal, o = {}) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: maltafel(Math.round(w * 160), Math.round(h * 160), mal), roughness: 0.95, side: THREE.DoubleSide, ...o }));
const text = (c, s, x, y, px, farbe = '#191724', max) => { c.fillStyle = farbe; c.font = `900 ${px}px "Barlow Condensed", sans-serif`; c.textAlign = 'center'; c.fillText(s, x, y, max); };

// the black wall in the garage: soot in brush strokes; streifen = how many strokes have been wiped clean
export function russ(streifen = 0) {
  const m = flach(3.2, 2.1, (c, w, h) => {
    c.save(); c.translate(w / 2, h * 0.56); c.scale(1, h / w); const g = c.createRadialGradient(0, 0, 0, 0, 0, w * 0.46); g.addColorStop(0, 'rgba(24,16,32,0.92)'); g.addColorStop(0.55, 'rgba(30,20,38,0.6)'); g.addColorStop(1, 'rgba(30,20,38,0)'); c.fillStyle = g; c.fillRect(-w / 2, -w / 2, w, w); c.restore();
    for (let i = 0; i < 260; i++) { const r = Math.abs(Math.sin(i * 91.7) * 4375.5) % 1, s = Math.abs(Math.sin(i * 17.3) * 9137.1) % 1, q = Math.sqrt(r), a = s * 6.28; c.strokeStyle = `rgba(${22 + (i % 3) * 9},${16 + (i % 2) * 6},${30 + (i % 4) * 5},${0.55 - q * 0.3})`; c.lineWidth = 8 + (i % 5) * 7; c.lineCap = 'round'; const x = w / 2 + Math.cos(a) * q * w * 0.4, y = h * 0.56 + Math.sin(a) * q * h * 0.38; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (s - 0.5) * 30, y - 18 - r * 40); c.stroke(); }
    c.globalCompositeOperation = 'destination-out'; c.strokeStyle = '#000'; c.lineWidth = 34; for (let i = 0; i < streifen; i++) { c.beginPath(); c.moveTo(w * (0.28 + i * 0.2), h * 0.42); c.lineTo(w * (0.42 + i * 0.2), h * 0.7); c.stroke(); }
  }, { transparent: true, depthWrite: false });
  return m;
}
export function lappen() { const g = new THREE.Group(), k = kiste(0.24, 0.16, 0.05, stoff('#d8b84a', 1)); g.add(k); return g; }
export function tasse() { const g = new THREE.Group(), s = stoff('#c8382c', 0.45), b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.11, 14), s), h = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.01, 6, 12), s), n = kiste(0.012, 0.03, 0.01, stoff('#f5e9d3', 0.8)); h.position.x = 0.055; n.position.set(0, 0.04, 0.05); g.add(b, h, n); return g; }
export function kapsel() {
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.07, 4, 14), stoff('#c9d0da', 0.25, 0.85)), t = flach(0.05, 0.07, (c, w, h) => { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.arc(w / 2, h * 0.34, w * 0.26, 0.5, 6.0); c.stroke(); c.beginPath(); c.moveTo(w * 0.76, h * 0.34); c.lineTo(w * 0.55, h * 0.85); c.stroke(); }, { transparent: true });
  t.position.z = 0.037; g.add(m, t); return g;
}
export function ladestation() {
  const g = new THREE.Group(), k = kiste(0.5, 0.34, 0.14, stoff('#283d54', 0.5, 0.4)), l = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 2.4, 0.8) })), rek = kiste(0.12, 0.18, 0.07, stoff('#ff8a32', 0.5)), kleber = flach(0.42, 0.12, (c, w, h) => { c.fillStyle = '#ffe27a'; c.fillRect(0, 0, w, h); text(c, 'SICHERT AUTOMATISCH', w / 2, h * 0.68, 11, '#191724', w - 4); });
  l.position.set(0.18, 0.1, 0.09); rek.position.set(-0.1, 0.04, 0.1); kleber.position.set(0, -0.25, 0.08); g.add(k, l, rek, kleber); g.userData = { rek, l }; return g;
}
export function stuhl() { const g = new THREE.Group(), s = stoff('#7a4228', 0.7), m = stoff('#5a5f6a', 0.4, 0.7), sitz = kiste(0.46, 0.05, 0.42, s), lehne = kiste(0.46, 0.36, 0.04, s); sitz.position.y = 0.47; lehne.position.set(0, 0.76, -0.2); g.add(sitz, lehne); for (const a of [-0.2, 0.2]) for (const b of [-0.18, 0.18]) { const q = kiste(0.035, b < 0 ? 0.9 : 0.47, 0.035, m); q.position.set(a, b < 0 ? 0.45 : 0.235, b); g.add(q); } return g; }
export function karton() { const g = new THREE.Group(), k = kiste(0.55, 0.32, 0.4, stoff('#b98a5a', 1)), t = kiste(0.57, 0.03, 0.42, stoff('#a8784a', 1)); k.position.y = 0.16; t.position.y = 0.33; g.add(k); g.userData.deckel = t; return g; }
// the broken stair: the lower steps and a landing are there, the middle is gone
export function treppe() {
  const g = new THREE.Group(), s = stoff('#5a5f6a', 0.45, 0.6), rot = stoff('#b8322a', 0.6);
  for (let i = 0; i < 5; i++) { const q = kiste(0.9, 0.08, 0.28, s); q.position.set(0, 0.22 + i * 0.22, 1.5 - i * 0.28); g.add(q); }
  for (let i = 0; i < 4; i++) { const q = kiste(0.9, 0.08, 0.28, s); q.position.set(0, 6.1 + i * 0.55, -0.9 - i * 0.28); q.rotation.z = i ? 0 : 0.3; g.add(q); }
  for (const x of [-0.5, 0.5]) { const q = kiste(0.05, 1.0, 0.05, rot); q.position.set(x, 1.2, 0.5); g.add(q); }
  const bruch = kiste(0.7, 0.07, 0.3, s); bruch.position.set(0.3, 0.06, 2.1); bruch.rotation.set(0.1, 0.7, 0.05); g.add(bruch); return g;
}
export function malTuer() { return flach(1.5, 2.4, (c, w, h) => { c.fillStyle = '#42dccb'; c.fillRect(8, 8, w - 16, h - 8); c.strokeStyle = '#191724'; c.lineWidth = 9; c.strokeRect(8, 8, w - 16, h - 8); c.strokeRect(34, 40, w - 68, h * 0.32); c.strokeRect(34, h * 0.52, w - 68, h * 0.32); c.fillStyle = '#ffd86a'; c.beginPath(); c.arc(w * 0.78, h * 0.52, 12, 0, 7); c.fill(); for (let i = 0; i < 9; i++) { c.fillStyle = '#42dccb'; c.fillRect(20 + i * 24, h - 14, 7, 14); } }, { transparent: true }); }
export function schild(s) { return flach(1.4, 0.5, (c, w, h) => { c.fillStyle = '#f5e9d3'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a3423d'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); text(c, s, w / 2, h * 0.68, 34, '#a3423d', w - 24); }); }
export function zeichnung() { return flach(0.9, 0.9, (c, w, h) => { c.strokeStyle = '#ffd86a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.3, 0.3, 6.1); c.moveTo(w * 0.8, h / 2); c.quadraticCurveTo(w * 0.75, h * 0.9, w * 0.45, h * 0.92); c.stroke(); c.fillStyle = '#e048ac'; for (const x of [0.38, 0.62]) { c.beginPath(); c.arc(w * x, h * 0.44, 8, 0, 7); c.fill(); } c.beginPath(); c.arc(w / 2, h * 0.55, 30, 0.3, 2.8); c.stroke(); }, { transparent: true }); }
export function tropfen() { const m = new THREE.Mesh(new THREE.CircleGeometry(0.11 + Math.random() * 0.1, 9), new THREE.MeshBasicMaterial({ color: ['#42dccb', '#e048ac', '#ffd86a'][Math.random() * 3 | 0] })); m.rotation.x = -Math.PI / 2; return m; }
export function zeitung(gross = 1) { return flach(0.34 * gross, 0.46 * gross, (c, w, h) => { c.fillStyle = '#ebe3cf'; c.fillRect(0, 0, w, h); text(c, 'DAILY PULSE', w / 2, h * 0.11, w * 0.15, '#2a2230', w - 4); text(c, 'HELD ODER', w / 2, h * 0.24, w * 0.19, '#c4322c', w - 4); text(c, 'BRANDSTIFTER?', w / 2, h * 0.35, w * 0.15, '#c4322c', w - 4); c.fillStyle = '#4a3a58'; c.fillRect(w * 0.1, h * 0.4, w * 0.8, h * 0.34); c.fillStyle = '#c98a5a'; c.beginPath(); c.arc(w / 2, h * 0.54, w * 0.17, 0, 7); c.fill(); c.fillStyle = '#e0a92e'; c.fillRect(w * 0.3, h * 0.42, w * 0.4, h * 0.07); c.fillStyle = '#8a8290'; for (let i = 0; i < 6; i++) c.fillRect(w * 0.1, h * (0.78 + i * 0.033), w * (0.8 - (i % 3) * 0.12), 2); }); }
// Mara's screen: the cut video. bild 0 the axe at the door, 1 flames, 2 (the original) flames first
export function monitor() {
  const g = new THREE.Group(), c = document.createElement('canvas'); c.width = 320; c.height = 200; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const bild = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.5), new THREE.MeshBasicMaterial({ map: t })), rahmen = kiste(0.9, 0.58, 0.05, stoff('#23262b', 0.4, 0.5)), fuss = kiste(0.1, 0.24, 0.1, stoff('#23262b', 0.4, 0.5)); bild.position.set(0, 0.42, 0.03); rahmen.position.y = 0.42; fuss.position.y = 0.1; g.add(rahmen, bild, fuss);
  g.userData.zeig = (axt, feuer, kopf) => { const x = c.getContext('2d'); x.fillStyle = '#2a2438'; x.fillRect(0, 0, 320, 200); x.fillStyle = '#4a4458'; x.fillRect(0, 150, 320, 50); x.fillStyle = '#b8322a'; x.fillRect(70, 105, 180, 50); x.fillRect(110, 80, 90, 30); x.fillStyle = '#191724'; for (const a of [105, 215]) { x.beginPath(); x.arc(a, 156, 17, 0, 7); x.fill(); }
    if (feuer) for (let i = 0; i < 9; i++) { x.fillStyle = ['#ffd35a', '#ff8a32', '#e84b24'][i % 3]; x.beginPath(); x.moveTo(150 + i * 12, 108); x.quadraticCurveTo(145 + i * 13, 55 + (i % 3) * 14, 166 + i * 11, 40 + (i % 4) * 11); x.quadraticCurveTo(178 + i * 11, 78, 168 + i * 11, 108); x.fill(); }
    if (axt) { x.fillStyle = '#e0a92e'; x.beginPath(); x.arc(68, 66, 15, 0, 7); x.fill(); x.fillStyle = '#3a3f52'; x.fillRect(52, 78, 34, 66); x.strokeStyle = '#7a5030'; x.lineWidth = 7; x.beginPath(); x.moveTo(78, 100); x.lineTo(128, 72); x.stroke(); x.fillStyle = '#c8382c'; x.fillRect(118, 62, 20, 16); }
    text(x, kopf, 160, 22, 19, '#f5f1e6', 310); t.needsUpdate = true; };
  g.userData.zeig(false, false, 'DAILY PULSE · EINGANG'); return g;
}
export function tisch(w = 1.6, d = 0.8, farbe = '#673b31') { const g = new THREE.Group(), h = stoff(farbe, 0.6), p = kiste(w, 0.07, d, h); p.position.y = 0.76; g.add(p); for (const a of [-w / 2 + 0.08, w / 2 - 0.08]) for (const b of [-d / 2 + 0.08, d / 2 - 0.08]) { const q = kiste(0.07, 0.74, 0.07, h); q.position.set(a, 0.37, b); g.add(q); } return g; }
export function kanne() { const g = new THREE.Group(), s = stoff('#3f9d58', 0.4, 0.4), k = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.28, 14), s), t = kiste(0.05, 0.05, 0.3, s); k.position.y = 0.14; t.position.set(0, 0.2, 0.22); t.rotation.x = -0.5; g.add(k, t); return g; }
export function topf() { const g = new THREE.Group(), k = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.24, 12), stoff('#b5603a', 0.85)), b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.19, 0), stoff('#3f7a3a', 0.8)); k.position.y = 0.12; b.position.y = 0.38; g.add(k, b); return g; }
export function stufe() { const g = new THREE.Group(), s = stoff('#8a8078', 0.9), a = kiste(1.4, 0.45, 0.55, s); a.position.set(0, 0.22, -0.12); g.add(a); return g; }
export function getraenkekasten() { const g = new THREE.Group(); const k = kiste(0.52, 0.26, 0.34, stoff('#c4322c', 0.6)); g.add(k); for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 8), stoff('#3f7a3a', 0.2)); f.position.set(-0.18 + (i % 4) * 0.12, 0.2, -0.07 + (i / 4 | 0) * 0.14); g.add(f); } return g; }
// the cordon the fire brigade leaves round the wreck: cones, tape between them, the hose lying to the hydrant (seen only, walked through)
export function absperrung() {
  const g = new THREE.Group(), o = stoff('#ff7a2a', 0.7), w = stoff('#fff4e0', 0.7), band = stoff('#ffd23e', 0.6), rot = stoff('#c4322c', 0.5), tuch = stoff('#c9b48a', 0.95);
  const stab = (a, b, dick, m, hoch = dick) => { const d = new THREE.Vector3().subVectors(b, a), q = new THREE.Mesh(new THREE.BoxGeometry(dick, hoch, d.length()), m); q.position.copy(a).addScaledVector(d, 0.5); q.lookAt(b); g.add(q); }, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const K = [[-3.6, -2.9], [-0.4, -3.4], [3.3, -2.8], [3.6, 2.6], [0.2, 3.3], [-3.4, 2.8]];
  K.forEach(([x, z], i) => {
    const fuss = kiste(0.38, 0.04, 0.38, o), k = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.14, 0.62, 10), o), r = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.096, 0.16, 10), w);
    fuss.position.set(x, 0.02, z); k.position.set(x, 0.33, z); r.position.set(x, 0.34, z); g.add(fuss, k, r);
    if (i !== 2) { const [a, b] = K[(i + 1) % K.length]; stab(V(x, 0.62, z), V((x + a) / 2, 0.5, (z + b) / 2), 0.012, band, 0.07); stab(V((x + a) / 2, 0.5, (z + b) / 2), V(a, 0.62, b), 0.012, band, 0.07); }
  });
  const H = [[5.4, 3.6], [4.2, 2.2], [3.1, 2.6], [2.0, 1.7], [2.3, 0.6]]; for (let i = 0; i + 1 < H.length; i++) stab(V(H[i][0], 0.05, H[i][1]), V(H[i + 1][0], 0.05, H[i + 1][1]), 0.09, tuch);
  const fass = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.62, 10), rot), kappe = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 6), rot), arm = kiste(0.42, 0.13, 0.13, rot);
  fass.position.set(5.4, 0.31, 3.6); kappe.position.set(5.4, 0.62, 3.6); arm.position.set(5.4, 0.44, 3.6); g.add(fass, kappe, arm);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g;
}
export function scherben(n = 40) { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#cfe8f0', roughness: 0.1, metalness: 0.4, side: THREE.DoubleSide }); for (let i = 0; i < n; i++) { const q = new THREE.Mesh(new THREE.CircleGeometry(0.03 + (i % 4) * 0.012, 3), m); q.rotation.set(-Math.PI / 2 + (i % 5) * 0.05, 0, i); const r = 0.4 + (i % 9) * 0.17, a = i * 2.4; q.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r); g.add(q); } return g; }
export function ball() { return new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), stoff('#e06a2a', 0.8)); }

// ---------- sounds with a meaning in the story (little synthesis on the game's mixer)
export function ton(klang, was, leise = 1) {
  const c = klang.ctx; if (!c || !klang._ton) return;
  const T = (f0, f1, d, l, bei = 0, form = 'sine') => klang._ton(form, f0, f1, d, l * leise, { bei }), R = (d, f, l, bei = 0, typ = 'bandpass') => klang._stoss(d, f, l * leise, typ, 3, { bei });
  if (was === 'doppelton') { T(988, 988, 0.11, 0.18); T(1318, 1318, 0.16, 0.18, 0.15); }
  else if (was === 'bahn') { T(70, 52, 0.18, 0.5); T(66, 48, 0.2, 0.45, 0.32); R(0.08, 700, 0.25); R(0.08, 620, 0.22, 0.32); }
  else if (was === 'knarren') { T(180, 320, 0.55, 0.09, 0, 'sawtooth'); T(340, 210, 0.4, 0.06, 0.4, 'sawtooth'); }
  else if (was === 'dose') { for (let i = 0; i < 4; i++) R(0.02, 2600 + (i % 2) * 900, 0.2, i * 0.09); }
  else if (was === 'hupe') { T(392, 392, 0.3, 0.16, 0, 'square'); T(494, 494, 0.3, 0.12, 0, 'square'); }
  else if (was === 'reifen') { T(1400, 900, 0.55, 0.07, 0, 'sawtooth'); R(0.55, 2400, 0.18); }
  else if (was === 'wischen') { T(1500 + Math.random() * 500, 2100, 0.14, 0.025); R(0.16, 1800, 0.08); }
  else if (was === 'schritt') R(0.06, 500, 0.2, 0, 'lowpass');
}
export const weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
