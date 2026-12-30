// Actors and props for the cutscenes, made from what the game already has: Funke with elbows and a face, passers-by, children,
// Ballast, Patch, cars, a train that can leave its rails, leaves and stones that hang in the air, smoke, a cup, a radio.
import * as THREE from 'three';
import { F, S, Form } from './brooklynform.js';
import { BORD, HB, bahnlinie, mitte } from './brooklynplan.js';
import { bauStoff } from './brooklynstoff.js';
import { wagen } from './brooklyngeschichte.js';
import { limousine } from './brooklynplatz.js';
import { alsObjekt } from './modelle.js';
import { figurNetz } from './leute.js';
import { ballastStoff } from './ballastbild.js';
import { patchObjekt } from './patchbild.js';
import { Display } from './patchgesicht.js';
import { zufall as rng } from './zufall.js';
import { Heldfigur } from './szenenfigur.js';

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
export function ballast(c) { const o = schatten(alsObjekt(c.modelle.helden.held_ballast, ballastStoff)); c.gruppe.add(o); return o; }
export function patch(c) { const d = new Display(THREE), o = schatten(patchObjekt(c.modelle.helden.held_patch, d)); for (const n in o.teil) if (/^bau_/.test(n)) o.teil[n].visible = false; if (o.teil.waffe) o.teil.waffe.visible = false; c.gruppe.add(o); return { o, d, teil: o.teil }; }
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
// smoke as it is drawn: a heap of round puffs, each lit from the upper left and dark below, with a firm edge
let _wolke = null;
function wolkeBild() {
  if (_wolke) return _wolke; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = rng(31);
  const B = Array.from({ length: 15 }, (_, i) => { const a = i / 15 * 6.283 * 3.1, d = i < 9 ? 62 - i * 1.5 : 30 - (i - 9) * 5; return [128 + Math.cos(a) * d, 132 + Math.sin(a) * d * 0.9, 34 + r() * 16]; }).sort((a, b) => a[1] - b[1]);
  for (const [a, b, R] of B) { const kr = (dx, dy, f, w) => { x.beginPath(); x.arc(a + dx, b + dy, R * f, 0, 6.3); x.fillStyle = w; x.fill(); }; x.save(); x.beginPath(); x.arc(a, b, R, 0, 6.3); x.clip(); kr(0, 0, 1, '#8f8f9a'); kr(-R * 0.16, -R * 0.2, 0.92, '#c2c2c9'); kr(-R * 0.3, -R * 0.36, 0.66, '#ffffff'); x.restore(); }
  _wolke = new THREE.CanvasTexture(c); _wolke.colorSpace = THREE.SRGBColorSpace; return _wolke;
}
export function rauch(c, n, farben, leuchtet = false, comic = false) {
  const L = Array.from({ length: n }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: comic ? wolkeBild() : puffBild(), color: farben[i % farben.length], transparent: true, depthWrite: false, blending: leuchtet ? THREE.AdditiveBlending : THREE.NormalBlending, rotation: comic ? Math.sin(i * 2.4) * 0.5 : i * 2.4 })); m.frustumCulled = false; c.gruppe.add(m); return m; });
  return { L, stelle(fn) { L.forEach((m, i) => { const w = fn(i); m.visible = w[4] > 0.004; m.position.set(w[0], w[1], w[2]); m.scale.setScalar(w[3]); m.material.opacity = w[4]; }); } };
}
