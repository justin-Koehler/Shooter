// Oris Drache allein vor ruhigem Grund, im Spielshader (gebündelt von drachenschau.mjs)
import * as THREE from 'three';
import { Bild } from '../quelle/bild.js';
import { Senbazuru } from '../quelle/oridrache.js';
const P = new URLSearchParams(location.search), bild = new Bild(document.querySelector('canvas')), s = new THREE.Scene(), kam = new THREE.PerspectiveCamera(35, 1, 0.1, 300);
s.background = new THREE.Color(P.get('grund') || '#7fa9c9'); s.add(new THREE.HemisphereLight('#a9b6ff', '#b88a86', 1.7)); const sonne = new THREE.DirectionalLight('#ffd49a', 4.2); sonne.position.set(-14, 16, -12); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); sonne.shadow.bias = -0.001; sonne.shadow.normalBias = 0.05; Object.assign(sonne.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 }); s.add(sonne);
bild.r.toneMappingExposure = 0.82; bild.setze(P.get('stufe') || 'hoch', s, kam);
const D = new Senbazuru(s, +(P.get('detail') || 1)); D.G.visible = true; window.D = D; window.dreiecke = D.dreiecke;
// Kopf im Ursprung, Blick nach −z; Leib in einer großen Kurve dahinter
window.zeige = ({ winkel = 30, hoch = 10, weit = 9, ziel = [0, 0, 0], t = 1, U = {}, kurve = 1 }) => {
  const spur = Array.from({ length: 110 }, (_, i) => { const q = (i + 1) * 0.28; return { x: Math.sin(q * 0.28) * 2.6 * kurve * Math.min(1, q / 5), y: Math.sin(q * 0.2) * 2.2 * kurve, z: q * 0.92 }; });
  D.U.uT.value = t; for (const k in U) D.U[k].value = U[k]; D.lege({ x: 0, y: 0, z: 0 }, spur, t, kurve); D.richteKopf(1, { x: 0, y: 0, z: -1 }, { sofort: true });
  const a = winkel * Math.PI / 180, h = hoch * Math.PI / 180; kam.position.set(ziel[0] + Math.sin(a) * Math.cos(h) * weit, ziel[1] + Math.sin(h) * weit, ziel[2] - Math.cos(a) * Math.cos(h) * weit); kam.lookAt(...ziel); kam.updateMatrixWorld(); for (let i = 0; i < 2; i++) bild.zeichne(0.016);
}; window.__bereit = true;
