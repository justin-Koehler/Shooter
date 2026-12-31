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
  const [farbe, i] = AUSSEHEN[name] || [0x666a7a, 0], f = figurNetz(farbe, leute, null, i);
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
// Frau Aydin's rooftop flat, open towards the balcony (+x): floor at y 0, about 4 × 4.4 m
export function wohnung() {
  const g = new THREE.Group(), wand = stoff('#e8c9a4', 0.95), holz = stoff('#7a4228', 0.7);
  const boden = kiste(4, 0.04, 4.4, stoff('#9a6238', 0.8)); boden.position.y = 0.02; const teppich = flach(2.4, 2.6, (c, w, h) => { c.fillStyle = '#8a2f3f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd27a'; c.lineWidth = 12; c.strokeRect(18, 18, w - 36, h - 36); c.lineWidth = 5; for (let i = 0; i < 5; i++) c.strokeRect(50 + i * 24, 50 + i * 26, w - 100 - i * 48, h - 100 - i * 52); }); teppich.rotation.x = -Math.PI / 2; teppich.position.y = 0.055; g.add(boden, teppich);
  for (const [x, z, a, l] of [[-2, 0, Math.PI / 2, 4.4], [0, -2.2, 0, 4], [0, 2.2, Math.PI, 4]]) { const q = kiste(l, 2.5, 0.1, wand); q.position.set(x, 1.25, z); q.rotation.y = a; q.castShadow = false; g.add(q); }
  for (let i = 0; i < 6; i++) { const f = flach(0.3 + (i % 2) * 0.1, 0.36, (c, w, h) => { c.fillStyle = '#d6a34c'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9dfc8'; c.fillRect(5, 5, w - 10, h - 10); c.fillStyle = '#6a5848'; c.beginPath(); c.arc(w / 2, h * 0.4, w * 0.16, 0, 7); c.fill(); c.fillRect(w * 0.26, h * 0.54, w * 0.48, h * 0.34); }); f.position.set(-1.93, 1.45 + (i % 3 === 1 ? 0.28 : 0), -1.5 + i * 0.46); f.rotation.y = Math.PI / 2; g.add(f); }
  for (const [x, z] of [[-1.7, -1.9], [1.6, 1.9], [1.7, -1.9]]) { const topf = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.26, 10), stoff('#b8643a', 0.9)); topf.position.set(x, 0.15, z); g.add(topf); for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 5), stoff(i % 2 ? '#3f7a3a' : '#5a9a4a', 1)); b.scale.set(0.55, 1.4, 0.55); b.position.set(x + Math.cos(i * 2.4) * 0.1, 0.42 + (i % 3) * 0.1, z + Math.sin(i * 2.4) * 0.1); b.rotation.set(Math.sin(i) * 0.6, 0, Math.cos(i) * 0.6); g.add(b); } }
  const sofa = stoff('#2f6a7a', 1), s1 = kiste(1.9, 0.42, 0.75, sofa), s2 = kiste(1.9, 0.5, 0.2, sofa); s1.position.set(-0.6, 0.23, 1.75); s2.position.set(-0.6, 0.66, 2.05); g.add(s1, s2);
  const t = tisch(1.0, 0.7); t.scale.y = 0.72; t.position.set(-1.0, 0.04, 0.4); g.add(t); for (const x of [-1.2, -0.8]) { const c = tasse(); c.position.set(x, 0.65, 0.4); g.add(c); }
  const tv = monitor(); tv.position.set(-0.4, 0.55, -1.95); const bank = kiste(1.1, 0.55, 0.4, holz); bank.position.set(-0.4, 0.3, -1.95); g.add(bank, tv); g.userData.tv = tv;
  const licht = new THREE.PointLight(0xffc478, 7, 6.5, 2); licht.position.set(-0.8, 2.0, 0.3); const schirm = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#e8a03a', emissive: '#e8a03a', emissiveIntensity: 0.6, side: THREE.DoubleSide })); schirm.position.set(-0.8, 2.15, 0.3); g.add(licht, schirm);
  return g;
}
export function gelaender(l) { const g = new THREE.Group(), s = stoff('#23262b', 0.5, 0.6); for (const y of [0.55, 1.05]) { const q = kiste(0.05, 0.05, l, s); q.position.y = y; g.add(q); } for (let z = -l / 2; z <= l / 2 + 0.01; z += 0.35) { const q = kiste(0.035, 1.05, 0.035, s); q.position.set(0, 0.52, z); g.add(q); } return g; }
export function kanne() { const g = new THREE.Group(), s = stoff('#3f9d58', 0.4, 0.4), k = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.28, 14), s), t = kiste(0.05, 0.05, 0.3, s); k.position.y = 0.14; t.position.set(0, 0.2, 0.22); t.rotation.x = -0.5; g.add(k, t); return g; }
export function getraenkekasten() { const g = new THREE.Group(); const k = kiste(0.52, 0.26, 0.34, stoff('#c4322c', 0.6)); g.add(k); for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 8), stoff('#3f7a3a', 0.2)); f.position.set(-0.18 + (i % 4) * 0.12, 0.2, -0.07 + (i / 4 | 0) * 0.14); g.add(f); } return g; }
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
