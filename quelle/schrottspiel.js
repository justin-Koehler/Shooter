// The scrap in the game: the little piles, the glint above them, the hold-[F] handle, into the loot bag. Rules in schrott.js.
import * as THREE from 'three';
import { Schrott, ORTE } from './schrott.js';
import { finde } from './geld.js';

const gruppe = (i) => `schrott${i}`;
// each kind as a few pieces: [shape, colour, [x, y, z], [turn], glows]
const Q = (w, h, d) => () => new THREE.BoxGeometry(w, h, d), Z = (r, h, n = 14) => () => new THREE.CylinderGeometry(r, r, h, n), R = (r, d) => () => new THREE.TorusGeometry(r, d, 8, 18).rotateX(Math.PI / 2), K = (r) => () => new THREE.OctahedronGeometry(r), HALB = (r) => () => new THREE.SphereGeometry(r, 16, 8, 0, 6.2832, 0, 1.5708);
const FORM = {
  // RESTWERT's weekly pieces (waren.js FUNDSTUECKE)
  kompass: [[Z(0.09, 0.05), '#d8a848', [0, 0.025, 0]], [Z(0.072, 0.012), '#f2ead8', [0, 0.056, 0]], [Q(0.015, 0.008, 0.11), '#c4322c', [0, 0.066, 0], [0, 0.6, 0]], [R(0.022, 0.008), '#d8a848', [0, 0.025, -0.11]]],
  kamera: [[Q(0.24, 0.14, 0.11), '#3a3a44', [0, 0.07, 0]], [Q(0.24, 0.035, 0.11), '#c9d0da', [0, 0.158, 0]], [Z(0.05, 0.07), '#23202a', [0, 0.075, 0.08], [1.5708, 0, 0]], [Z(0.03, 0.01), '#7fc8e0', [0, 0.075, 0.118], [1.5708, 0, 0]]],
  batterie: [[Q(0.28, 0.18, 0.16), '#2f5f9a', [0, 0.09, 0]], [Q(0.285, 0.04, 0.165), '#e0b030', [0, 0.11, 0]], [Z(0.022, 0.05), '#c4322c', [-0.08, 0.205, 0]], [Z(0.022, 0.05), '#23202a', [0.08, 0.205, 0]]],
  radio: [[Q(0.32, 0.2, 0.13), '#8a5a30', [0, 0.1, 0]], [Q(0.16, 0.13, 0.01), '#c8a46a', [-0.05, 0.1, 0.068]], [Z(0.022, 0.025), '#d8a848', [0.1, 0.07, 0.07], [1.5708, 0, 0]], [Q(0.08, 0.035, 0.01), '#ffd27a', [0.095, 0.14, 0.068], [0, 0, 0], true]],
  gewehr: [[Q(0.34, 0.06, 0.05), '#dfe5ee', [0, 0.05, 0]], [Z(0.018, 0.2), '#3a3f47', [0.26, 0.06, 0], [0, 0, 1.5708]], [Q(0.14, 0.09, 0.045), '#3a3f47', [-0.22, 0.04, 0], [0, 0, 0.25]], [Q(0.04, 0.11, 0.04), '#23202a', [-0.03, 0.03, 0.04], [1.4, 0, 0]], [K(0.02), '#ff8a2a', [0.08, 0.09, 0], [0, 0, 0], true]],
  metall: [[Q(0.26, 0.07, 0.12), '#9ad8d0', [0, 0.035, 0]], [Q(0.2, 0.04, 0.09), '#c8f0ec', [0, 0.09, 0]]],
  schrott: [[Q(0.34, 0.03, 0.22), '#8f979f', [-0.05, 0.03, 0], [0.12, 0.5, 0.1]], [Q(0.24, 0.03, 0.18), '#a0552e', [0.1, 0.08, 0.05], [-0.2, -0.4, 0.25]], [Z(0.035, 0.42), '#6b7178', [0, 0.11, -0.04], [0, 0.8, 1.45]]],
  elektro: [[Q(0.3, 0.025, 0.2), '#2f7a4c', [0, 0.03, 0], [0, 0.4, 0]], [Q(0.09, 0.05, 0.09), '#23202a', [-0.05, 0.06, 0.02], [0, 0.4, 0]], [Z(0.03, 0.09), '#3a6fc4', [0.09, 0.07, -0.02]], [Q(0.16, 0.1, 0.12), '#c9bfa8', [-0.2, 0.05, -0.1], [0, -0.5, 0.2]]],
  uhr: [[R(0.075, 0.02), '#d8a848', [0, 0.03, 0]], [Z(0.062, 0.025), '#f2ead8', [0, 0.03, 0]], [Q(0.06, 0.015, 0.15), '#5a3520', [0, 0.02, 0.15]], [Q(0.06, 0.015, 0.15), '#5a3520', [0, 0.02, -0.15]]],
  sensor: [[Z(0.13, 0.06), '#dfe5ee', [0, 0.03, 0]], [HALB(0.1), '#dfe5ee', [0, 0.06, 0]], [K(0.045), '#ff8a2a', [0, 0.15, 0.06], [0, 0, 0], true], [Z(0.014, 0.2), '#3a3f47', [-0.15, 0.05, 0], [0, 0, 1.2]]],
  servo: [[Q(0.22, 0.14, 0.14), '#3a3f47', [0, 0.07, 0]], [Z(0.06, 0.05), '#b9c0c8', [0.05, 0.165, 0]], [Z(0.025, 0.09), '#d8a848', [0.05, 0.19, 0]], [Q(0.04, 0.03, 0.2), '#23202a', [-0.08, 0.02, 0]]],
  rissfragment: [[K(0.14), '#8a4fe0', [0, 0.14, 0], [0.4, 0.3, 0.2], true], [K(0.07), '#ffd23a', [0.17, 0.06, 0.08], [0.2, 0.9, 0], true], [K(0.05), '#8a4fe0', [-0.15, 0.04, -0.07], [0.7, 0, 0.3], true]],
  prototyp: [[Q(0.36, 0.14, 0.24), '#f1f3f7', [0, 0.07, 0]], [Q(0.37, 0.03, 0.25), '#d8a848', [0, 0.08, 0]], [Q(0.1, 0.02, 0.05), '#27e0d0', [0, 0.15, 0], [0, 0, 0], true]],
};

// one piece as it lies on a table: without glint; 'uhr+' looks like 'uhr'
export function stueck(id) {
  const g = new THREE.Group();
  for (const [form, farbe, ort, dreh = [0, 0, 0], glut] of FORM[id.replace('+', '')] || FORM.schrott) {
    const m = new THREE.Mesh(form(), glut ? new THREE.MeshBasicMaterial({ color: new THREE.Color(farbe).multiplyScalar(1.6) }) : new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.55, metalness: 0.25 }));
    m.position.set(...ort); m.rotation.set(...dreh); m.castShadow = true; g.add(m);
  }
  return g;
}

export class Schrottspiel extends Schrott {
  // o: the open world (offenspiel.js)
  constructor(o) { super(); this.o = o; this.dinge = new Map(); }
  // only while the city is free
  schritt(dt, ort) {
    super.schritt(dt, ort, this.o.w.offen);
    // a mission or a change of hero clears things and handles: set them up again
    for (const [i, id] of this.liegt) {
      const d = this.dinge.get(i);
      if (!d || !this.o.bild.dinge.includes(d) || !this.o.griffe.liste.some((h) => h.gruppe === gruppe(i))) this._lege(i, id);
    }
  }
  _lege(i, id) {
    const B = this.o.bild, [x, z] = ORTE[i], g = stueck(id);
    B.raeume(gruppe(i)); this.o.griffe.weg(gruppe(i));
    const glanz = new THREE.Mesh(new THREE.OctahedronGeometry(0.055), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.5) }));
    g.add(glanz); B.ort(g, x, z, i * 2.4); g.scale.setScalar(1.35);
    const d = B._dazu(g, () => { glanz.position.y = 0.48 + Math.sin(B.t * 3 + i) * 0.07; glanz.rotation.y = B.t * 2; }, gruppe(i)); d.eigen = true; this.dinge.set(i, d);
    this.o.griffe.dazu('reden', x, z, { gruppe: gruppe(i), knopf: 'Salvage', dauer: 0.7 });
  }
  // a handle was held to the end; h.gruppe = 'schrott<i>'
  getan(h) {
    const i = +h.gruppe.slice(7), id = this.nimm(i), o = this.o; o.griffe.weg(h.gruppe); o.bild.raeume(h.gruppe); this.dinge.delete(i);
    if (!id) return;
    const H = o.handel, w = finde(H.s, id); H.sichere(); o.d.klang.sammeln();
    o.d.anzeige.hinweis(`Found: ${w.name} · RESTWERT pays ${H.beute(id, 1)} ₵`, 2.4);
  }
}
