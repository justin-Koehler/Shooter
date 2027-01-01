// The roller shutters over the shop windows (stadtalarm.js): one mesh for the whole city, the material rolls it down. Doors stay free.
import * as THREE from 'three';
import { HAEUSER, BODEGA, lage } from './brooklynplan.js';
import { LADEN } from './brooklynhaus.js';
import { ZUSTAND, oeffnungen } from './brooklynauslage.js';
import { HAEUSER_GA } from './stadt_grandavenue.js';
import { oeffnungen as oeffnungenGA } from './stadt_ga_innen.js';

const LATTE = 0.2, VOR = 0.11, DAUER = 2.5;   // slat height, distance in front of the wall, s to come down
const FARBEN = ['#7f8aa8', '#8a93b4', '#6f8f8a', '#9a8f86'];

// every shop window as { x, y, z, w (turn), a, b, y0, y1 }: a..b along the front, from the house's corner
export function schaufenster() {
  const L = [];
  for (const h of HAEUSER) {
    const z = ZUSTAND[h.id] || 'offen';
    if (!LADEN[h.laden] || h.laden === 'lager' || (z !== 'offen' && z !== 'evakuiert')) continue;   // shut, boarded or torn already
    const w = lage(h).a;
    for (const [a, b] of (h.offen ? BODEGA : oeffnungen(h)).fenster) L.push({ x: h.x, y: 0, z: h.z, w, a, b, y0: 0.65, y1: 3.05 });
  }
  for (const h of HAEUSER_GA) h.S.forEach((s, i) => { if (h.seiten[i] === 'laden') for (const [a, b, y0, y1] of oeffnungenGA(h, i).L) L.push({ x: s.a[0], y: h.y, z: s.a[1], w: s.w, a, b, y0, y1 }); });
  return L;
}

export class Rolllaeden {
  constructor(scene, fenster = schaufenster()) {
    const P = [], N = [], C = [], O = [], c = new THREE.Color(), m = new THREE.Matrix4(), p = new THREE.Vector3(), n = new THREE.Vector3();
    fenster.forEach((q, i) => {
      m.makeRotationY(q.w).setPosition(q.x, q.y, q.z); n.set(0, 0, 1).transformDirection(m);
      const oben = q.y + q.y1 + 0.12, feld = (a, b, y0, y1, z, farbe, hell) => {
        c.set(farbe).multiplyScalar(hell);
        for (const [x, y] of [[a, y0], [b, y0], [b, y1], [a, y0], [b, y1], [a, y1]]) { p.set(x, y, z).applyMatrix4(m); P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); C.push(c.r, c.g, c.b); O.push(oben); }
      };
      const farbe = FARBEN[i % FARBEN.length], zahl = Math.ceil((q.y1 - q.y0) / LATTE), d = (q.y1 - q.y0) / zahl;
      for (let k = 0; k < zahl; k++) { const y = q.y0 + k * d; feld(q.a, q.b, y, y + d * 0.74, VOR, farbe, 1); feld(q.a, q.b, y + d * 0.74, y + d, VOR - 0.015, farbe, 0.5); }
      feld(q.a - 0.06, q.b + 0.06, q.y1 - 0.02, q.y1 + 0.14, VOR + 0.05, farbe, 0.75);   // the box it comes out of
    });
    const g = new THREE.BufferGeometry();
    for (const [name, werte, je] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['oben', O, 1]]) g.setAttribute(name, new THREE.Float32BufferAttribute(werte, je));
    this.zu = { value: 0 };
    const stoff = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2 });
    stoff.onBeforeCompile = (s) => { s.uniforms.uZu = this.zu; s.vertexShader = 'attribute float oben; uniform float uZu;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y = oben - ( oben - transformed.y ) * uZu;'); };
    this.netz = new THREE.Mesh(g, stoff); this.netz.name = 'rolllaeden'; this.netz.visible = false; this.netz.receiveShadow = true; this.netz.frustumCulled = false;
    scene.add(this.netz);
  }
  // zu: should they be down; dt 0 with sofort: no rolling (leaving the free city)
  schritt(dt, zu, sofort = false) {
    const ziel = zu ? 1 : 0, v = this.zu.value;
    this.zu.value = sofort ? ziel : v + Math.max(-dt / DAUER, Math.min(dt / DAUER, ziel - v));
    this.netz.visible = this.zu.value > 0;
  }
}
