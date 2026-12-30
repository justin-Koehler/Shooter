// Patch's workbench in the bay of Fire Station 9, for the menu: a heavy bench with vice, tools, half-finished devices, a lamp, a
// pegboard behind it and boxes of screws. A screw rolls off now and then and is pulled back by magnet. Built in code: one mesh for
// everything that stands still. The origin is the middle of the front edge of the bench on the floor, front to +z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { zufall as rng } from './zufall.js';

export const PLATTE = 0.92;   // height of the bench top
const HOLZ = '#a8683a', HOLZ2 = '#7d4a2c', PETROL = '#1f6d70', STAHL = '#9aa5b0', DUNKEL = '#2b3040', ROT = '#c23a2c', GELB = '#f2b233', MINT = '#5fd6b4', CREME = '#f1e4c8';
const M = () => new THREE.Matrix4();
function sammler() {
  const teile = [], dazu = (g, farbe, [x, y, z], [a, b, c] = [0, 0, 0], unten = 0.72) => {
    g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.computeBoundingBox(); const h0 = g.boundingBox.min.y, h1 = g.boundingBox.max.y, p = g.attributes.position, f = new THREE.Color(farbe), C = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const k = unten + (1.1 - unten) * (h1 > h0 ? (p.getY(i) - h0) / (h1 - h0) : 1); C[i * 3] = f.r * k; C[i * 3 + 1] = f.g * k; C[i * 3 + 2] = f.b * (k * 0.9 + 0.1); }   // cooler and darker towards the floor
    g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.applyMatrix4(M().makeRotationFromEuler(new THREE.Euler(a, b, c)).setPosition(x, y, z)); teile.push(g);
  };
  return { teile,
    kasten: (f, w, h, t, p, d, r = 0.02) => dazu(new RoundedBoxGeometry(w, h, t, 2, Math.min(r, w / 2.1, h / 2.1, t / 2.1)), f, p, d),
    rohr: (f, r, l, p, d, r2 = r, n = 14) => dazu(new THREE.CylinderGeometry(r2, r, l, n), f, p, d),
    ring: (f, r, d, p, w) => dazu(new THREE.TorusGeometry(r, d, 8, 22), f, p, w),
    kugel: (f, r, p) => dazu(new THREE.SphereGeometry(r, 14, 10), f, p) };
}
const stoff = (rau, metall) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rau, metalness: metall }); m.defines.COMIC_FIGUR = 1; m.defines.COMIC_BUEHNE = 0.6; return m; };

export function werkbank() {
  const o = new THREE.Group(); o.name = 'werkbank'; const s = sammler(), r = rng(31), H = PLATTE, leucht = sammler();
  // the bench: three thick boards, steel edge, legs, a lower shelf with crates, drawers on one side
  for (let i = 0; i < 3; i++) s.kasten(i === 1 ? '#b87444' : HOLZ, 2.7, 0.09, 0.29, [0, H - 0.045, -0.16 - i * 0.3], undefined, 0.018);
  s.kasten(DUNKEL, 2.74, 0.06, 0.03, [0, H - 0.06, 0.0]); for (const x of [-1.22, 1.22]) for (const z of [-0.12, -0.8]) s.kasten(PETROL, 0.13, H - 0.09, 0.13, [x, (H - 0.09) / 2, z]);
  s.kasten(HOLZ2, 2.5, 0.05, 0.66, [0, 0.26, -0.46]); for (const [x, w, f] of [[-0.75, 0.5, ROT], [-0.1, 0.42, GELB]]) s.kasten(f, w, 0.26, 0.42, [x, 0.42, -0.44], [0, (r() - 0.5) * 0.2, 0], 0.03);
  s.kasten(PETROL, 0.62, 0.52, 0.6, [0.82, 0.55, -0.4]); for (let i = 0; i < 3; i++) { s.kasten('#2f8a88', 0.54, 0.14, 0.03, [0.82, 0.38 + i * 0.165, -0.09]); s.rohr(STAHL, 0.011, 0.2, [0.82, 0.39 + i * 0.165, -0.06], [0, 0, Math.PI / 2]); }
  // pegboard with tools
  s.kasten('#d8a86a', 2.7, 1.15, 0.05, [0, H + 0.72, -1.0], undefined, 0.02); s.kasten(HOLZ2, 2.8, 0.07, 0.09, [0, H + 1.31, -0.99]); s.kasten(HOLZ2, 2.8, 0.07, 0.09, [0, H + 0.13, -0.99]);
  for (let i = 0; i < 5; i++) { const x = -1.18 + i * 0.17, l = 0.2 + 0.05 * i; s.rohr(STAHL, 0.014, l, [x, H + 0.95 - l / 2, -0.95]); s.ring(STAHL, 0.03, 0.012, [x, H + 0.95, -0.95]); s.ring(STAHL, 0.025, 0.011, [x, H + 0.95 - l, -0.95]); }   // spanners by size
  for (const [x, f] of [[-0.22, ROT], [-0.08, GELB], [0.06, MINT]]) { s.rohr(f, 0.024, 0.13, [x, H + 0.98, -0.95]); s.rohr(STAHL, 0.008, 0.17, [x, H + 0.83, -0.95]); }
  s.rohr(HOLZ2, 0.02, 0.36, [0.3, H + 0.86, -0.95], [0, 0, 0.1]); s.kasten(DUNKEL, 0.2, 0.08, 0.08, [0.28, H + 1.06, -0.95], [0, 0, 0.1]);   // hammer
  s.ring(GELB, 0.13, 0.03, [0.66, H + 0.92, -0.94]); s.ring('#e8792c', 0.1, 0.022, [0.98, H + 0.98, -0.94]); s.ring(DUNKEL, 0.115, 0.02, [0.98, H + 0.7, -0.94]);   // coils of cable
  for (const [x, f] of [[-0.2, '#fff4d8'], [0.55, '#bfe9f2']]) s.kasten(f, 0.24, 0.17, 0.008, [x, H + 0.45, -0.965], [0, 0, (r() - 0.5) * 0.16], 0.003);   // sketches
  // vice
  s.kasten('#3c4a66', 0.16, 0.12, 0.24, [-1.05, H + 0.06, -0.2]); s.kasten('#4d6085', 0.22, 0.09, 0.07, [-1.05, H + 0.16, -0.11]); s.kasten('#4d6085', 0.22, 0.09, 0.07, [-1.05, H + 0.16, -0.24]); s.rohr(STAHL, 0.016, 0.24, [-1.05, H + 0.1, 0.02], [Math.PI / 2, 0, 0]); s.rohr(STAHL, 0.009, 0.2, [-1.05, H + 0.1, 0.12], [0, 0, 1.2]);
  // half-finished device: open casing, coil, wires
  s.kasten(CREME, 0.32, 0.17, 0.26, [0.72, H + 0.085, -0.42], [0, 0.3, 0], 0.05); s.kasten(DUNKEL, 0.24, 0.02, 0.18, [0.72, H + 0.175, -0.42], [0, 0.3, 0]); s.ring('#d9803a', 0.06, 0.025, [0.72, H + 0.21, -0.42], [Math.PI / 2, 0, 0]); s.rohr(MINT, 0.03, 0.1, [0.8, H + 0.22, -0.48]);
  s.kasten(MINT, 0.24, 0.03, 0.2, [1.08, H + 0.03, -0.24], [0.02, -0.5, 0.06], 0.012); s.kasten(STAHL, 0.05, 0.035, 0.05, [0.5, H + 0.02, -0.2], [0, 0.4, 0]);
  // tins of screws, a mug, a manual, loose screws
  s.rohr(ROT, 0.055, 0.12, [-0.62, H + 0.06, -0.62]); s.rohr(GELB, 0.05, 0.1, [-0.48, H + 0.05, -0.68]); s.rohr(CREME, 0.042, 0.095, [1.18, H + 0.05, -0.55]); s.ring(CREME, 0.03, 0.009, [1.225, H + 0.05, -0.55]);
  s.kasten('#4b6fae', 0.26, 0.035, 0.19, [-0.82, H + 0.02, -0.5], [0, 0.35, 0], 0.006); s.kasten(CREME, 0.24, 0.03, 0.18, [-0.81, H + 0.05, -0.5], [0, 0.2, 0], 0.006);
  for (let i = 0; i < 16; i++) s.rohr(i % 3 ? STAHL : '#d8a43a', 0.006, 0.03 + 0.02 * r(), [-0.7 + 1.2 * r(), H + 0.007, -0.05 - 0.3 * r()], [Math.PI / 2, 0, r() * 6], 0.01, 6);
  // lamp on a folding arm
  s.rohr(DUNKEL, 0.075, 0.03, [-0.98, H + 0.015, -0.72]); s.rohr(ROT, 0.014, 0.5, [-0.92, H + 0.25, -0.74], [0, 0, -0.25]); s.rohr(ROT, 0.014, 0.46, [-0.7, H + 0.58, -0.68], [0.2, 0, -1.15]); s.kugel(GELB, 0.025, [-0.86, H + 0.49, -0.74]); s.rohr(ROT, 0.15, 0.13, [-0.48, H + 0.62, -0.62], [0.25, 0, 0.2], 0.05, 20);
  leucht.kugel('#ffe6a8', 0.06, [-0.47, H + 0.56, -0.6]);
  const fest = new THREE.Mesh(mergeGeometries(s.teile), stoff(0.72, 0.06)), glanz = new THREE.Mesh(mergeGeometries(leucht.teile), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.8, 1), vertexColors: true })); fest.receiveShadow = true; o.add(fest, glanz);
  // cone of warm light over the bench top
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), v = x.createRadialGradient(32, 32, 1, 32, 32, 32); v.addColorStop(0, 'rgba(255,214,140,0.9)'); v.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = v; x.fillRect(0, 0, 64, 64);
  const schein = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.05).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); schein.position.set(-0.38, H + 0.004, -0.42); o.add(schein);
  // the screw that rolls off and comes back
  const m = sammler(); m.rohr(STAHL, 0.012, 0.07, [0, 0, 0], undefined, 0.012, 8); m.rohr(STAHL, 0.026, 0.016, [0, 0.04, 0], undefined, 0.026, 6); const schraube = new THREE.Mesh(mergeGeometries(m.teile), stoff(0.3, 0.7)); o.add(schraube);
  o.userData.schritt = (dt, t) => {
    const u = t % 9, f = u - 4.2; let X = 0.42, Y = H + 0.02, Z = -0.06, w = 0;   // rests, rolls off, is caught and flies back in an arc
    if (f > 0 && f < 0.7) { const k = f / 0.7; Z = -0.06 + 0.22 * k; Y = H + 0.02 - 0.75 * Math.max(0, k - 0.25) ** 2 * 1.4; w = k * 5; }
    else if (f >= 0.7 && f < 1.6) { const k = ein((f - 0.7) / 0.9), y0 = H + 0.02 - 0.59; Y = y0 + (H + 0.02 - y0) * k + 0.4 * Math.sin(k * Math.PI); Z = 0.16 - 0.22 * k; X = 0.42 - 0.12 * Math.sin(k * Math.PI); w = 5 + k * 7.5; }
    schraube.position.set(X, Y, Z); schraube.rotation.set(Math.PI / 2 + w, 0.4, w * 0.4); glanz.material.color.setRGB(2.4, 1.8, 1).multiplyScalar(0.96 + 0.04 * Math.sin(t * 13) * Math.sin(t * 5));
  };
  return o;
}
const ein = (x) => x * x * (3 - 2 * x);
