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
