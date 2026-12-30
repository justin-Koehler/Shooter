// Actors and props for the cutscenes, made from what the game already has: Funke with elbows and a face, passers-by, children,
// Ballast, Patch, cars, a train that can leave its rails, leaves and stones that hang in the air, smoke, a cup, a radio.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { klemm } from './szene.js';
import { F, S, Form } from './brooklynform.js';
import { BORD, HB, bahnlinie, mitte } from './brooklynplan.js';
import { bauStoff } from './brooklynstoff.js';
import { wagen } from './brooklyngeschichte.js';
import { limousine } from './brooklynplatz.js';
import { alsObjekt } from './modelle.js';
import { figurNetz } from './leute.js';
import { patchObjekt } from './patchbild.js';
import { Display } from './patchgesicht.js';
import { zufall as rng } from './zufall.js';
import { Heldfigur } from './szenenfigur.js';
import { ChalkFigur } from './chalkleben.js';

export const boden = (x, z) => (Math.abs(x - mitte(z)) < 6 || (z < -34 && z > -46) ? 0 : BORD);
export const setze = (o, x, z, gier = 0, y = boden(x, z)) => { o.position.set(x, y, z); o.rotation.y = gier; return o; };

const stoffe = {};
export function heldStoff(art) {
  if (stoffe[art]) return stoffe[art]; const w = { lack: [0.32, 0.1], panzer: [0.42, 0.15], metall: [0.3, 0.75], glas: [0.08, 0.2], gummi: [0.8, 0], stoff: [0.9, 0], matt: [0.85, 0] }[art.split('_')[0]] || [0.6, 0.05];
  if (/^(leucht|licht|glimm)/.test(art)) return (stoffe[art] = new THREE.MeshBasicMaterial({ vertexColors: true }));
  const m = stoffe[art] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: w[0], metalness: w[1] }); m.defines.COMIC_FIGUR = 1; m.defines.COMIC_GLATT = 1; return m;
}
const schatten = (o) => { o.traverse((q) => { if (q.isMesh) { q.castShadow = q.receiveShadow = true; q.frustumCulled = false; } }); return o; };

export const funke = (c) => { const h = new Heldfigur(c.modelle.helden.held_funke, heldStoff); c.gruppe.add(h.o); return h; };
export function ballast(c) { const o = schatten(alsObjekt(c.modelle.helden.held_ballast)); c.gruppe.add(o); return o; }
export function patch(c) { const d = new Display(THREE), o = schatten(patchObjekt(c.modelle.helden.held_patch, d)); for (const n in o.teil) if (/^bau_/.test(n)) o.teil[n].visible = false; if (o.teil.waffe) o.teil.waffe.visible = false; c.gruppe.add(o); return { o, d, teil: o.teil }; }
// Chalk: his painted figure is a file of its own and comes when it is there; until then the simple body. stelle(): the can to a place on the wall
export function chalk(c) {
  const o = new THREE.Group(); c.gruppe.add(o); let F = null; const zeig = (m) => { const f = schatten(alsObjekt(m, m.haut ? c.figurStoff : heldStoff)); o.clear(); o.add(f); F = m.haut ? new ChalkFigur(f) : null; };
  const H = c.modelle.helden; if (H.held_chalk) zeig(H.held_chalk); if (H.held_chalk && !H.held_chalk.haut && c.hole) c.hole('chalk').then(() => { if (H.held_chalk.haut) { zeig(H.held_chalk); c.bild.r.compileAsync(o, c.kamera, c.scene).catch(() => {}); } }).catch(() => {});
  const z = new THREE.Vector3(), f = new THREE.Vector3(0, 0.2, 1), n = new THREE.Vector3(1, 0, 0);
  return { o, stelle(dt, x, y, zz) { o.updateMatrixWorld(true); if (F) { F.schritt(dt || 0.001, {}); F.fig.updateMatrixWorld(true); F.greif('r', o.worldToLocal(z.set(x, y, zz)), f, n, 1); } else { const T = o.children[0] && o.children[0].teil; if (T && T.arm_r) T.arm_r.rotation.x = -1.5; } } };
}
// Jonas's breakfast: table, stool, a bagel, the paper. ort: where he sits, looking towards -z; oben: height of the table top
export function kueche(c, ort, oben) {
  const f = new Form(), H = F('#c98a4a'), M = F('#2f3a52'), x = ort[0], z = ort[1] - 0.62; f.k(x - 0.75, x + 0.75, oben - 0.045, oben, z - 0.4, z + 0.3, H, S.holz, '', 0.02);
  for (const a of [-0.64, 0.64]) for (const b of [-0.32, 0.22]) f.stab([x + a, BORD, z + b], [x + a, oben - 0.04, z + b], 0.03, M, S.metall);
  f.zyl(x, ort[1] + 0.02, 0.56, 0.62, 0.2, 0.2, 18, F('#c9382a'), S.lack, 'ou'); f.zyl(x, ort[1] + 0.02, BORD, 0.56, 0.035, 0.035, 10, M, S.metall); f.zyl(x, ort[1] + 0.02, BORD, BORD + 0.03, 0.2, 0.18, 18, M, S.metall, 'o');
  f.zyl(x - 0.2, z + 0.04, oben, oben + 0.012, 0.09, 0.125, 20, F('#f3ecdc'), S.lack, 'ou'); for (let i = 0; i < 12; i++) { const w = i / 12 * 6.283; f.kugel(x - 0.2 + Math.cos(w) * 0.052, oben + 0.037, z + 0.04 + Math.sin(w) * 0.052, 0.03, 8, F('#d98f3c'), S.stoff); }
  f.k(x - 0.68, x - 0.4, oben, oben + 0.012, z - 0.3, z + 0.1, F('#efe8d8'), S.stoff); f.k(x - 0.65, x - 0.43, oben + 0.012, oben + 0.0135, z - 0.05, z + 0.06, F('#3a3550'), S.stoff); for (let i = 0; i < 4; i++) f.k(x - 0.65, x - 0.43, oben + 0.012, oben + 0.0135, z - 0.27 + i * 0.05, z - 0.25 + i * 0.05, F('#a79fae'), S.stoff);
  return netz(c, f);
}
// the television on the counter: METRO 9 MORNING. male(t, 8:42 already?, frozen?)
export function fernseher(c) {
  const f = new Form(); f.k(-0.36, 0.36, 0.05, 0.6, -0.2, 0.17, F('#c9462f'), S.lack, '', 0.05); f.k(-0.31, 0.31, 0.1, 0.55, 0.17, 0.185, F('#1a1626'), S.lack, '', 0.01); for (const s of [-0.24, 0.24]) f.k(s - 0.04, s + 0.04, 0, 0.05, -0.12, 0.12, F('#2b2438'), S.lack); f.stab([0, 0.6, -0.05], [-0.22, 0.98, -0.08], 0.008, F('#d8d4e0'), S.metall); f.stab([0, 0.6, -0.05], [0.2, 0.95, -0.08], 0.008, F('#d8d4e0'), S.metall);
  const o = netz(c, f), k = document.createElement('canvas'); k.width = 640; k.height = 464; const x = k.getContext('2d'), T = new THREE.CanvasTexture(k); T.colorSpace = THREE.SRGBColorSpace; const b = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.42), new THREE.MeshBasicMaterial({ map: T, toneMapped: false })); b.position.set(0, 0.325, 0.188); o.add(b); let alt = -1;
  const text = (s, a, y, g, f1, w = 700, r = 'left') => { x.font = `${w} ${g}px "Barlow Condensed", sans-serif`; x.textAlign = r; x.fillStyle = f1; x.fillText(s, a, y); };
  return { o, male(t, spaet, still) {
    const n = Math.floor(t * 12); if (n === alt) return; alt = n; const u = still ? 56.4 : t, g = x.createLinearGradient(0, 0, 0, 464); g.addColorStop(0, '#173a6b'); g.addColorStop(1, '#2f8fb0'); x.fillStyle = g; x.fillRect(0, 0, 640, 464);
    x.save(); x.translate(455, 165); x.strokeStyle = '#ffd257'; x.lineWidth = 9; for (let i = 0; i < 16; i++) { x.rotate(Math.PI / 8); const l = 118 + 16 * Math.sin(u * 3 + i * 2); x.beginPath(); x.moveTo(78, 0); x.lineTo(l, 0); x.stroke(); } x.fillStyle = '#ffd257'; x.beginPath(); x.arc(0, 0, 62, 0, 7); x.fill(); x.fillStyle = '#fff6d2'; x.beginPath(); x.arc(0, 0, 40, 0, 7); x.fill(); x.restore(); text('HELIOS', 455, 318, 50, '#fff6d2', 700, 'center');
    { const w = Math.sin(u * 2.1) * 4; x.save(); x.translate(180 + w, 0); x.fillStyle = '#d8405a'; x.beginPath(); x.moveTo(-120, 350); x.quadraticCurveTo(-110, 238, 0, 232); x.quadraticCurveTo(110, 238, 120, 350); x.fill(); x.fillStyle = '#fff6ea'; x.beginPath(); x.moveTo(-30, 232); x.lineTo(0, 300); x.lineTo(30, 232); x.fill(); x.fillStyle = '#3a1f2e'; x.beginPath(); x.ellipse(0, 150, 80, 92, 0, 0, 7); x.fill(); x.fillStyle = '#c98560'; x.fillRect(-22, 200, 44, 46); x.beginPath(); x.ellipse(0, 160, 55, 68, 0, 0, 7); x.fill(); x.fillStyle = '#3a1f2e'; x.beginPath(); x.ellipse(-14, 104, 62, 30, -0.25, 0, 7); x.fill(); for (const s of [-1, 1]) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(s * 23, 156, 11, 7, 0, 0, 7); x.fill(); x.fillStyle = '#2a1626'; x.beginPath(); x.arc(s * 23, 156, 5.5, 0, 7); x.fill(); x.fillRect(s * 23 - 13, 138, 26, 5); } x.fillStyle = '#a8283e'; x.beginPath(); x.ellipse(0, 196, 17, 3 + 7 * Math.abs(Math.sin(u * 9) * Math.sin(u * 5.3)), 0, 0, 7); x.fill(); x.restore(); }
    x.fillStyle = '#d8382c'; x.fillRect(0, 338, 640, 58); x.fillStyle = '#fffaf0'; x.fillRect(0, 396, 640, 68); text('METRO 9 MORNING', 22, 382, 44, '#fffaf0'); text('THE GREATEST BREAKTHROUGH IN HISTORY', 22, 444, 36, '#1a1430'); x.fillStyle = '#1a1430'; x.fillRect(490, 338, 150, 58); text(spaet ? '8:42' : '8:41', 565, 383, 48, '#ffd257', 700, 'center');
    if (still) { for (let i = 0; i < 7; i++) { const y = (i * 97 + n * 37) % 464, h = 3 + (i * 5) % 14, d = Math.sin(n * 1.7 + i) * 16; x.drawImage(k, 0, y, 640, h, d, y, 640, h); } x.fillStyle = `rgba(180,120,255,${0.1 + 0.08 * Math.sin(n * 2.3)})`; x.fillRect(0, 0, 640, 464); }
    T.needsUpdate = true;
  } };
}
// Chalk's half sun, sprayed on a brick wall. male(k): how much of it is there
export function sonnenbild(c) {
  const k = document.createElement('canvas'); k.width = 1024; k.height = 640; const x = k.getContext('2d'), T = new THREE.CanvasTexture(k); T.colorSpace = THREE.SRGBColorSpace; const o = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.62), new THREE.MeshStandardMaterial({ map: T, alphaTest: 0.5, roughness: 0.95 })); o.receiveShadow = true; o.frustumCulled = false; c.gruppe.add(o); let alt = -1;
  const r0 = rng(17), Z = Array.from({ length: 400 }, () => r0()), sprueh = (a, b, R, f, n) => { x.fillStyle = f; for (let i = 0; i < 26; i++) { const w = Z[(i * 7 + n) % 400] * 6.283, d = R * (0.9 + Z[(i * 11 + n) % 400] * 0.35); x.globalAlpha = 0.5; x.beginPath(); x.arc(a + Math.cos(w) * d, b + Math.sin(w) * d, 1.5 + Z[(i + n) % 400] * 3.5, 0, 7); x.fill(); } x.globalAlpha = 1; };
  const strich = (P, f, w, k1, n) => { if (k1 <= 0) return; x.strokeStyle = f; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); const m = (P.length - 1) * Math.min(1, k1); x.moveTo(...P[0]); let e = P[0]; for (let i = 1; i <= Math.ceil(m); i++) { const u = Math.min(1, m - i + 1), a = P[i - 1], b = P[i]; e = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; x.lineTo(...e); } x.stroke(); sprueh(...e, w * 0.6, f, n); };
  return { o, male(u) {
    const q = Math.floor(u * 60); if (q === alt) return; alt = q; x.clearRect(0, 0, 1024, 640); const cx = 512, cy = 520;
    for (let i = 0; i < 16; i++) strich([[60 + Z[i] * 30, 60 + i * 32], [964 - Z[i + 20] * 40, 52 + i * 32]], i < 6 ? '#3b2f8f' : i < 11 ? '#6a3fa8' : '#a24aa8', 46, 1, i * 9);
    const bogen = (R) => Array.from({ length: 25 }, (_, i) => [cx + Math.cos(Math.PI * (1 + i / 24)) * R, cy + Math.sin(Math.PI * (1 + i / 24)) * R]); for (let i = 0; i < 8; i++) strich(bogen(20 + i * 24), i > 5 ? '#ff8a2a' : '#ffc23a', 34, u * 3 - i * 0.12, i * 13);
    for (let i = 0; i < 9; i++) { const w = Math.PI * (1.06 + i * 0.11), a = 245, b = i % 2 ? 330 : 400; strich([[cx + Math.cos(w) * a, cy + Math.sin(w) * a], [cx + Math.cos(w) * b, cy + Math.sin(w) * b]], i % 2 ? '#ff5f7a' : '#ffd95a', 30, u * 12 - 3.4 - i, i * 17); }
    strich([[90, cy + 24], [300, cy + 14], [560, cy + 28], [930, cy + 16]], '#2fd6c8', 26, u * 2, 5); strich(bogen(205), '#1d1440', 9, u * 3 - 1.4, 77); T.needsUpdate = true;
  } };
}
function kinderkopf(o) {   // the head is part of the chest piece: everything above the neck grows
  const R = o.children[0].teil && o.children[0].teil.rumpf; if (!R) return;
  for (const m of R.children) if (m.isMesh) { const g = m.geometry = m.geometry.clone(), p = g.attributes.position = g.attributes.position.clone(); g.computeBoundingBox(); const h = g.boundingBox.max.y - 0.27; for (let i = 0; i < p.count; i++) if (p.getY(i) > h) p.setXYZ(i, p.getX(i) * 1.45, h + (p.getY(i) - h) * 1.45, p.getZ(i) * 1.45); g.computeBoundingSphere(); }
}
// kind: 0..1 share of a grown-up's height; children get the larger head that makes them children
export function mensch(c, i, farbe, kind = 0) {
  const o = figurNetz(farbe, c.modelle.leute, null, i); if (kind) { o.scale.setScalar(kind); kinderkopf(o); } schatten(o); c.gruppe.add(o); return o;
}
export function netz(c, f, stoff = bauStoff()) { const m = new THREE.Mesh(f.geometrie(), stoff); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; c.gruppe.add(m); return m; }
export function auto(c, farbe, taxi) { const f = new Form(); limousine(f, farbe, taxi); return netz(c, f); }

// a train on the elevated line; stelle(s): metres along the line of its nose
const LINIE = bahnlinie(), LANG = 18.9;
export function aufLinie(s, ziel) { let i = LINIE.findIndex((q) => q.s >= s); if (i < 1) i = i < 0 ? LINIE.length - 1 : 1; const a = LINIE[i - 1], b = LINIE[i], u = (s - a.s) / (b.s - a.s); return Object.assign(ziel, { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u, gier: Math.atan2(b.dx, b.dz) }); }
export function zug(c, n = 3) {
  const L = Array.from({ length: n }, (_, i) => { const f = new Form(); wagen(f, i === 0, false); return netz(c, f); }), q = {};
  return { L, stelle(s) { L.forEach((w, i) => { aufLinie(s - LANG / 2 - i * LANG, q); w.position.set(q.x, HB.deck + 0.95, q.z); w.rotation.set(0, q.gier, 0); }); } };
}
// the driver's cab from inside, open where its windows are; local +z is the direction of travel, floor at 0
export function kabine(c) {
  const f = new Form(), W = F('#cfd4d2'), D = F('#24404a'), G = F('#d98a2a'), H = F('#8a9398');
  f.k(-1.45, 1.45, -0.1, 0, -9, 2, F('#5d5a58'), S.putz); f.k(-1.5, 1.5, 2.55, 2.7, -9, 2, F('#e6e2d6'), S.putz);
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? 1.38 : -1.5, x1 = s > 0 ? 1.5 : -1.38; f.k(x0, x1, 0, 0.95, -9, 2, W, S.putz); f.k(x0, x1, 2.1, 2.6, -9, 2, W, S.putz); for (let z = -9; z <= 2; z += 1.55) f.k(x0, x1, 0.9, 2.15, z - 0.12, z + 0.12, H, S.metall);
    f.k(s > 0 ? 0.86 : -1.38, s > 0 ? 1.38 : -0.86, 0.36, 0.5, -8.6, -1.5, G, S.stoff, '', 0.05); f.k(s > 0 ? 1.26 : -1.38, s > 0 ? 1.38 : -1.26, 0.5, 0.98, -8.6, -1.5, G, S.stoff, '', 0.05); f.stab([s * 0.8, 2.0, -9], [s * 0.8, 2.0, -1], 0.03, F('#e9d9a0'), S.metall); f.stab([s * 0.8, 0, -4.4], [s * 0.8, 2.5, -4.4], 0.03, F('#e9d9a0'), S.metall);
    f.k(s > 0 ? 0.62 : -1.4, s > 0 ? 1.4 : -0.62, 0, 2.6, -1.12, -1.04, D, S.putz);   // wall behind the driver with an open door
  }
  f.k(-1.3, 1.3, 2.44, 2.54, -8.8, -1.2, F('#fff0cf'), S.leucht); f.k(-1.2, 1.2, 0, 0.98, 1.2, 1.75, D, S.lack, '', 0.06); for (let i = 0; i < 6; i++) f.kugel(-0.6 + i * 0.24, 1.0, 1.35, 0.035, 6, F(['#ff6a3a', '#42e8da', '#ffd23a'][i % 3]), S.leucht);
  f.stab([0.62, 0.95, 1.3], [0.66, 1.24, 1.22], 0.035, F('#c9a04a'), S.metall); f.kugel(0.66, 1.27, 1.21, 0.065, 8, F('#c9382a'), S.lack);
  const m = netz(c, f), q = {}; return { o: m, stelle(s) { aufLinie(s, q); m.position.set(q.x, HB.deck + 1.0, q.z); m.rotation.y = q.gier; } };
}

// many small things that fall, hang still or rise: fn(i, t) -> [x, y, z, a, b, c, scale]
export function schwarm(c, geo, stoff, n, farben) {
  const im = new THREE.InstancedMesh(geo, stoff, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), f = new THREE.Color(); im.frustumCulled = false; im.castShadow = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < n; i++) im.setColorAt(i, f.set(farben[i % farben.length])); c.gruppe.add(im);
  return { im, stelle(fn) { for (let i = 0; i < n; i++) { const w = fn(i); im.setMatrixAt(i, M.compose(p.set(w[0], w[1], w[2]), q.setFromEuler(e.set(w[3], w[4], w[5])), s.setScalar(w[6]))); } im.instanceMatrix.needsUpdate = true; } };
}
export function blaetter(c, n) {
  const g = new THREE.BufferGeometry(), P = [[0, 0, 0.55], [0.13, 0.03, 0.2], [0.4, 0.05, 0.24], [0.24, 0.03, -0.04], [0.32, 0.05, -0.3], [0.07, 0.01, -0.26], [0, 0, -0.55]], v = [];
  for (const k of [1, -1]) for (let i = 1; i < P.length - 1; i++) v.push(...P[0].map((w, j) => (j ? w : w * k)), ...P[i].map((w, j) => (j ? w : w * k)), ...P[i + 1].map((w, j) => (j ? w : w * k)));
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
  return schwarm(c, g, new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide }), n, ['#f0a92c', '#d9742a', '#c9452a', '#f4c452', '#b5571f']);
}
export const steine = (c, n) => schwarm(c, new THREE.DodecahedronGeometry(0.5, 0), new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), n, ['#c95742', '#8a7f8c', '#d9c3a0', '#a5452f', '#5d5a68']);
export function tasse(c) {
  const f = new Form(); f.zyl(0, 0, 0, 0.1, 0.034, 0.045, 14, F('#f6efe0'), S.stoff, 'u'); f.zyl(0, 0, 0.085, 0.087, 0.04, 0.04, 14, F('#4a2716'), S.stoff, 'o'); f.zyl(0, 0, 0.03, 0.055, 0.041, 0.0425, 14, F('#c9382a'), S.stoff); f.stab([0.04, 0.075, 0], [0.072, 0.066, 0], 0.012, F('#f6efe0'), S.stoff); f.stab([0.072, 0.066, 0], [0.07, 0.034, 0], 0.012, F('#f6efe0'), S.stoff); f.stab([0.07, 0.034, 0], [0.036, 0.026, 0], 0.012, F('#f6efe0'), S.stoff); return netz(c, f);
}
export function funkgeraet(c) {
  const f = new Form(); f.k(-0.035, 0.035, -0.07, 0.07, -0.02, 0.02, F('#20242e'), S.lack, '', 0.012); f.stab([0.022, 0.07, 0], [0.022, 0.17, 0], 0.008, F('#101218'), S.stoff); f.k(-0.024, 0.024, -0.02, 0.012, 0.02, 0.023, F('#42e8da'), S.leucht); for (let i = 0; i < 4; i++) f.k(-0.022, 0.022, 0.022 + i * 0.01, 0.027 + i * 0.01, 0.02, 0.022, F('#0c0e14'), S.lack); f.zyl(-0.016, 0, 0.07, 0.085, 0.01, 0.01, 8, F('#ff5a2a'), S.lack, 'o'); return netz(c, f);
}
// soft painted puffs: smoke, dust. fn(i) -> [x, y, z, size, opacity]
let _puff = null;
function puffBild() { if (_puff) return _puff; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), r = rng(9); for (let i = 0; i < 16; i++) { const a = r() * 6.3, d = r() * 30, R = 18 + r() * 16; const g = x.createRadialGradient(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 0, 64 + Math.cos(a) * d, 64 + Math.sin(a) * d, R); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.7, 'rgba(255,255,255,0.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } return (_puff = new THREE.CanvasTexture(c)); }
// smoke as it is painted: four torn clouds out of billowing noise, lit from the upper left in three soft tones. No round heaps.
let _wolken = null;
function wolken() {
  if (_wolken) return _wolken; const N = 200, r = rng(31), P = Array.from({ length: 4096 }, () => r()), h = (x, y) => P[(((x & 63) * 64 + (y & 63)) * 1) & 4095], g = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
  const st = (a, b, x) => { const k = klemm((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  return (_wolken = [0, 1, 2, 3].map((nr) => {
    const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), B = x.createImageData(N, N), H = new Float32Array(N * N), zug = 0.5 + nr * 0.18;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const u = i / N - 0.5, v = j / N - 0.5, wx = g(i / 31 + nr * 9, j / 31) - 0.5, wy = g(i / 31, j / 31 + nr * 7 + 20) - 0.5, U = i / 37 + wx * 1.1 + nr * 11, V = j / 37 + wy * 1.1 + nr * 5;
      let d = 0, a = 0.5; for (let o = 0, q = 1; o < 4; o++, q *= 2.07, a *= 0.46) d += a * Math.min(1, Math.abs(g(U * q, V * q) * 2 - 1) * 1.9);
      H[j * N + i] = d * 0.72 + 0.46 - Math.pow(Math.max(0, Math.hypot(u * (1.5 + 0.3 * Math.sin(nr * 2)), v * (1.45 + zug * 0.4)) + wx * 0.34), 2) * 1.75;   // height of the cloud; what is under 0.32 is air
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i, m = (a, b) => H[Math.max(0, Math.min(N - 1, j + b)) * N + Math.max(0, Math.min(N - 1, i + a))], l = klemm(0.52 + ((m(3, 0) - m(-3, 0)) * 0.9 + (m(0, 3) - m(0, -3)) * 1.35) * 0.95 + (0.5 - j / N) * 0.35), t = 0.5 + 0.24 * st(0.3, 0.42, l) + 0.26 * st(0.6, 0.72, l);
      const rand = Math.min(1, Math.min(i, j, N - 1 - i, N - 1 - j) / 12); B.data.set([t * 246, t * 244, t * 255, 255 * st(0.27, 0.36, H[k]) * rand], k * 4);
    }
    x.putImageData(B, 0, 0); const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; return T;
  }));
}
// comic: painted clouds. fn(i) -> [x, y, z, size, opacity, height as a share of the size (1), turn]
export function rauch(c, n, farben, leuchtet = false, comic = false) {
  const L = Array.from({ length: n }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: comic ? wolken()[i % 4] : puffBild(), color: farben[i % farben.length], transparent: true, depthWrite: false, blending: leuchtet ? THREE.AdditiveBlending : THREE.NormalBlending, rotation: comic ? Math.sin(i * 2.4) * 0.35 : i * 2.4 })); m.frustumCulled = false; c.gruppe.add(m); return m; });
  return { L, stelle(fn) { L.forEach((m, i) => { const w = fn(i); m.visible = w[4] > 0.004; m.position.set(w[0], w[1], w[2]); m.scale.set(w[3], w[3] * (w[5] || 1), 1); if (w[6] !== undefined) m.material.rotation = w[6]; m.material.opacity = w[4]; }); } };
}
// beams of light through dust: long soft planes along the way of the sun, always turned to the eye. fn(i) -> [x, y, z, length, width, opacity]
export function strahlen(c, n, farbe, weg) {
  const k = document.createElement('canvas'); k.width = 64; k.height = 256; const x = k.getContext('2d'), B = x.createImageData(64, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 64; i++) { const u = i / 63, v = j / 255, a = Math.sin(u * 3.1416) ** 1.6 * (0.7 + 0.3 * Math.sin(u * 23) * Math.sin(u * 9 + 1)) * Math.min(1, v * 5) * (1 - v) ** 0.7; B.data.set([255, 255, 255, a * 255], (j * 64 + i) * 4); } x.putImageData(B, 0, 0);
  const t = new THREE.CanvasTexture(k), g = new THREE.PlaneGeometry(1, 1), Y = new THREE.Vector3(...weg).normalize(), X = new THREE.Vector3(), Z = new THREE.Vector3(), m4 = new THREE.Matrix4();
  const L = Array.from({ length: n }, () => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, color: farbe, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; m.renderOrder = 6; c.gruppe.add(m); return m; });
  return { L, stelle(K, fn) { L.forEach((m, i) => { const w = fn(i); m.visible = w[5] > 0.004; if (!m.visible) return; m.position.set(w[0], w[1], w[2]); Z.copy(K.position).sub(m.position); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); m.quaternion.setFromRotationMatrix(m4.makeBasis(X, Y, Z)); m.scale.set(w[4], w[3], 1); m.material.opacity = w[5]; }); } };
}
// broken concrete: uneven slabs and lumps with a bright broken face
export function beton(c, n) {
  const g = new THREE.BoxGeometry(1, 0.62, 0.8, 2, 1, 2).toNonIndexed(), p = g.attributes.position, S = new Map(), r = rng(5); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(2)).join(); if (!S.has(k)) S.set(k, [r() - 0.5, r() - 0.5, r() - 0.5]); const q = S.get(k); p.setXYZ(i, p.getX(i) + q[0] * 0.34, p.getY(i) + q[1] * 0.3, p.getZ(i) + q[2] * 0.34); } g.computeVertexNormals();
  const s = schwarm(c, g, new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), n, ['#b9b0b6', '#d8cbbd', '#8d8596', '#c86a50', '#a59aa6']); s.im.castShadow = true; return s;
}
// where something heavy came down: a dented, cracked patch of street with slabs that stand up round it. userData.auf(k): 0 whole … 1 broken
export function einschlag(c, R = 1.5, nr = 3) {
  const g = new THREE.Group(), r = rng(nr), k = document.createElement('canvas'); k.width = k.height = 512; const x = k.getContext('2d'); x.translate(256, 256); x.lineCap = 'round'; x.lineJoin = 'round';
  const v = x.createRadialGradient(0, 0, 10, 0, 0, 150); v.addColorStop(0, 'rgba(24,16,40,0.95)'); v.addColorStop(0.55, 'rgba(40,28,60,0.72)'); v.addColorStop(1, 'rgba(50,36,70,0)'); x.fillStyle = v; x.fillRect(-256, -256, 512, 512);
  for (let i = 0; i < 15; i++) { let w = i / 15 * 6.283 + r() * 0.3, a = [Math.cos(w) * 30, Math.sin(w) * 30], b = 13; const L = 120 + r() * 125; for (let l = 30; l < L; l += 26) { w += (r() - 0.5) * 0.7; const n = [a[0] + Math.cos(w) * 26, a[1] + Math.sin(w) * 26]; x.strokeStyle = '#1c1330'; x.lineWidth = b * (1 - l / L) + 1.5; x.beginPath(); x.moveTo(...a); x.lineTo(...n); x.stroke(); x.strokeStyle = 'rgba(255,236,210,0.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(a[0] + 3, a[1] + 4); x.lineTo(n[0] + 3, n[1] + 4); x.stroke(); if (r() < 0.35) { const e = w + (r() < 0.5 ? 1 : -1); x.strokeStyle = '#1c1330'; x.lineWidth = 3; x.beginPath(); x.moveTo(...n); x.lineTo(n[0] + Math.cos(e) * 34, n[1] + Math.sin(e) * 34); x.stroke(); } a = n; } }
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(R * 3.4, R * 3.4).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -4 })); m.position.y = 0.02; m.receiveShadow = true; m.renderOrder = 1; g.add(m);
  const f = new Form(), T = []; f.k(-0.5, 0.5, -0.06, 0.06, -0.36, 0.36, F('#cdbfc4'), S.stein, '', 0.03); for (let i = 0; i < 11; i++) { const w = i / 11 * 6.283 + r() * 0.35, q = netz({ gruppe: g }, f), d = R * (0.62 + r() * 0.3), s = (0.3 + r() * 0.3) * Math.sqrt(R); q.userData.z = [w, d, 0.14 + r() * 0.3]; q.scale.set(s, 0.8 + r() * 0.5, s); T.push(q); }
  g.userData.auf = (k) => { g.visible = k > 0; m.material.opacity = Math.min(1, k * 3); for (const q of T) { const [w, d, n] = q.userData.z; q.position.set(Math.cos(w) * d, 0.01 + k * 0.05, Math.sin(w) * d); q.rotation.set(0, -w, k * n, 'YXZ'); } }; g.userData.auf(0); c.gruppe.add(g); return g;
}
// startled pigeons. fn(i) -> [x, y, z, heading, beat of the wings, size]
export function voegel(c, n) {
  const K = new THREE.SphereGeometry(1, 8, 6), t = (g, f, x, y, z, a, b, d) => { const q = g.toNonIndexed(); q.applyMatrix4(new THREE.Matrix4().makeScale(a, b, d).setPosition(x, y, z)); const w = new THREE.Color(f), u = new Float32Array(q.attributes.position.count * 3); for (let i = 0; i < u.length; i += 3) u.set([w.r, w.g, w.b], i); q.setAttribute('color', new THREE.BufferAttribute(u, 3)); q.deleteAttribute('uv'); return q; };
  const leib = mergeGeometries([t(K, '#8b93a4', 0, 0, 0, 0.085, 0.08, 0.17), t(K, '#4c5468', 0, 0.05, 0.17, 0.05, 0.05, 0.06), t(new THREE.BoxGeometry(1, 1, 1), '#3c4354', 0, 0, -0.21, 0.12, 0.02, 0.14), t(K, '#e0a24a', 0, 0.045, 0.235, 0.014, 0.012, 0.03)]);
  const flug = (s) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.1, s * 0.26, 0, 0.09, s * 0.44, 0, -0.06, 0, 0, 0.1, s * 0.44, 0, -0.06, s * 0.2, 0, -0.12, 0, 0, 0.1, s * 0.2, 0, -0.12, 0, 0, -0.1], 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: 9 }, (_, i) => ([2, 4].includes(i) ? [0.05, 0.06, 0.1] : [0.32, 0.36, 0.46])).flat(), 3)); g.computeVertexNormals(); return g; };
  const st = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }), I = [leib, flug(1), flug(-1)].map((g) => { const m = new THREE.InstancedMesh(g, st, n); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); c.gruppe.add(m); return m; });
  const M = new THREE.Matrix4(), W = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  return { sichtbar(an) { for (const m of I) m.visible = an; }, stelle(fn) { for (let i = 0; i < n; i++) { const w = fn(i); M.compose(p.set(w[0], w[1], w[2]), q.setFromEuler(e.set(-0.25, w[3], 0, 'YXZ')), s.setScalar(w[5])); I[0].setMatrixAt(i, M); I[1].setMatrixAt(i, W.makeRotationZ(w[4]).premultiply(M)); I[2].setMatrixAt(i, W.makeRotationZ(-w[4]).premultiply(M)); } for (const m of I) m.instanceMatrix.needsUpdate = true; } };
}
// ---- for the short scenes of the first missions
// he runs: p is the phase of the stride (6.283 = two steps); call after neu() and setze()
export function rennt(J, p, k = 1) {
  const f = (s) => [s * 0.11, 0.1 + Math.max(0, Math.cos(p + (s < 0 ? PI : 0))) * 0.3 * k, Math.sin(p + (s < 0 ? PI : 0)) * 0.46 * k]; J.o.position.y += Math.abs(Math.sin(p)) * 0.05 * k - 0.05 * k;
  J.dreh('rumpf', 0.24 * k, Math.sin(p) * 0.12 * k, 0).dreh('kopf', -0.14 * k, -Math.sin(p) * 0.1 * k, 0).bein('l', f(1), 1).bein('r', f(-1), 1); const a = Math.sin(p) * k;
  J.arm('l', [0.34, 0.02 + Math.max(0, -a) * 0.2, 0.12 - a * 0.3], 1, [0.7, -0.2, -0.8]).arm('r', [-0.34, 0.02 + Math.max(0, a) * 0.2, 0.12 + a * 0.3], 1, [-0.7, -0.2, -0.8]);
}
const PI = Math.PI;
// the name of the mission over the picture, as the game's own banner sets it. k 0..1: how much of it is there
export function titel(x, W, H, k, gross, klein) {
  if (k <= 0) return; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = Math.min(1, k); x.textAlign = 'center'; x.lineJoin = 'round'; x.translate(W / 2, H * 0.76); x.transform(1, 0, -0.1, 1, 0, 0); x.strokeStyle = 'rgba(23,17,48,0.9)'; x.fillStyle = '#ffd257';
  x.font = `italic 800 ${H * 0.082}px "Barlow Condensed", sans-serif`; x.lineWidth = H * 0.016; x.strokeText(gross, 0, 0); x.fillText(gross, 0, 0); x.fillStyle = '#fffaf0'; x.font = `italic 700 ${H * 0.034}px "Barlow Condensed", sans-serif`; x.lineWidth = H * 0.009; x.strokeText(klein, 0, H * 0.05); x.fillText(klein, 0, H * 0.05); x.restore();
}
export function fuelle(x, W, H, farbe, k) { if (k <= 0) return; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = Math.min(1, k); x.fillStyle = farbe; x.fillRect(0, 0, W, H); x.restore(); }
// the wall of dust that comes up the avenue. k: seconds since it broke loose, weg: 1 there … 0 gone
export function druckwelle(DU, k, weg = 1, z0 = -4, x0 = 8) { DU.stelle((i) => { const s = k * 26 - (i % 5) * 1.6, z = z0 + s, x = ((i * 0.618) % 1 - 0.5) * 30 + x0; return [x, 1.6 + (i % 3) * 2.2 + s * 0.05, z, 7 + (i % 4) * 1.6 + s * 0.06, klemm(s / 6) * weg * 0.85, 0.85]; }); }
export const STAUBFARBEN = ['#e6b6b0', '#c79ac8', '#f0c4b8', '#a884c0'];
// Captain Ruiz and his crew of the open world step aside while a scene shows them itself. Call it in every step: the city may build them
// again meanwhile (offenspiel.js, _stadt, when the painted heroes have arrived)
export function ohneCrew(c) {
  const B = c.spiel && c.spiel.offen && c.spiel.offen.bild; if (!B) return;
  if (c.crewM !== c.M) { c.crewM = c.M; c.M.bei(() => { for (const q of B.dinge) if (q.gruppe === 'ruiz') q.o.visible = true; }); }
  for (const q of B.dinge) if (q.gruppe === 'ruiz') q.o.visible = false;
}
