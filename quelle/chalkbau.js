// Kleiner Baukasten für Figuren ganz im Code: Kästen, Rohre, Kugeln je Materialart sammeln, mit gemalten Eckfarben (chalkfigur.js)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const F = { blau: '#2b3f66', blauD: '#1b2742', gelb: '#f7b51d', gelbD: '#c98a12', stahl: '#8d97a3', dunkel: '#23272f', gummi: '#16181d', chrom: '#cfd6dd', orange: '#ff7a1f', glut: '#ffb050',
  haut: '#b97a55', bart: '#1c1715', grau: '#5a5552', papier: '#f6f0df', rosa: '#ff7fb4', rot: '#ff3b30', creme: '#e9dfc9', weiss: '#ffffff' };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();

export class Bau {
  constructor() { this.arten = {}; }
  // geo in die Sammlung der Art: an pos, gedreht um rot (XYZ), unten etwas dunkler
  dazu(art, farbe, geo, pos = [0, 0, 0], rot = [0, 0, 0], mass = [1, 1, 1]) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    _m.compose(_p.set(...pos), _q.setFromEuler(_e.set(...rot)), _s.set(...mass)); g.applyMatrix4(_m);
    for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
    g.computeBoundingBox();
    const P = g.attributes.position, y0 = g.boundingBox.min.y, h = Math.max(0.02, g.boundingBox.max.y - y0), c = new Float32Array(P.count * 3), leucht = /^leucht/.test(art);
    _c.set(farbe);
    for (let i = 0; i < P.count; i++) { const f = leucht ? 1 : 0.8 + 0.28 * (P.getY(i) - y0) / h; c[i * 3] = _c.r * f; c[i * 3 + 1] = _c.g * f; c[i * 3 + 2] = _c.b * f; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    (this.arten[art] || (this.arten[art] = [])).push(g);
    return this;
  }
  kasten(art, f, w, h, d, r, pos, rot) { return this.dazu(art, f, new RoundedBoxGeometry(w, h, d, Math.max(w, h, d) > 0.16 ? 2 : 1, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), pos, rot); }
  rohr(art, f, r0, r1, h, pos, rot, n = r1 > 0.06 ? 18 : 10) { return this.dazu(art, f, new THREE.CylinderGeometry(r0, r1, h, n), pos, rot); }
  ring(art, f, r, d, pos, rot, n = 22) { return this.dazu(art, f, new THREE.TorusGeometry(r, d, 6, n), pos, rot); }
  kugel(art, f, r, pos, mass, rot) { return this.dazu(art, f, new THREE.SphereGeometry(r, r > 0.06 ? 18 : 10, r > 0.06 ? 12 : 7), pos, rot, mass); }
  dreh(art, f, punkte, pos, rot, mass, n = 22) { return this.dazu(art, f, new THREE.LatheGeometry(punkte.map(([x, y]) => new THREE.Vector2(x, y)), n), pos, rot, mass); }
  schlauch(art, f, r, punkte) { return this.dazu(art, f, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte.map((p) => new THREE.Vector3(...p))), 12, r, 6)); }
  schrauben(punkte, r = 0.011, rot = [Math.PI / 2, 0, 0]) { for (const p of punkte) this.rohr('metall', F.chrom, r, r, 0.012, p, rot, 6); return this; }
  // Warnstreifen: schräge dunkle Balken auf einer Platte, Fläche nach +z
  streifen(w, h, pos, rot = [0, 0, 0], n = 4) {
    const s = new THREE.Shape(), b = w / (n * 2), k = h * 0.55; let geos = [];
    for (let i = 0; i < n; i++) { const x = -w / 2 + i * 2 * b + b * 0.5; const q = new THREE.Shape(); q.moveTo(x, -h / 2); q.lineTo(x + b, -h / 2); q.lineTo(Math.min(w / 2, x + b + k), h / 2); q.lineTo(Math.min(w / 2, x + k), h / 2); geos.push(new THREE.ShapeGeometry(q)); }
    return this.dazu('stoff', F.dunkel, mergeGeometries(geos.map((g) => g.toNonIndexed())), pos, rot);
  }
  fertig(name, pos = [0, 0, 0], kinder = {}, rot = [0, 0, 0]) {
    return { name, teile: Object.entries(this.arten).map(([art, L]) => ({ art, geo: mergeGeometries(L) })), kinder, pos: new THREE.Vector3(...pos), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)) };
  }
}
