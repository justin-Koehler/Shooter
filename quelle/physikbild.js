// Bild der Physik: die Dinge auf der Straße (Sprengfässer, Kisten, Mülltonnen, Kartons, Hütchen, Paletten) als Instanzen
// und die Wrackteile zerstörter Roboter – das sind die echten Teile des Robotermodells, die auseinanderfliegen.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _c = new THREE.Color();
const _kasten = new THREE.Box3(), _hilf = new THREE.Box3(), _gr = new THREE.Vector3(), _mi = new THREE.Vector3();
const NULL = new THREE.Matrix4().makeScale(0, 0, 0);

function farbig(geo, hex, x = 0, y = 0, z = 0) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.translate(x, y, z);
  const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
const Z = (r0, r1, h, seg = 14) => new THREE.CylinderGeometry(r0, r1, h, seg);
const K = (x, y, z) => new THREE.BoxGeometry(x, y, z);

// Formen der Dinge; der Ursprung liegt in der Mitte des Physik-Körpers.
function formen() {
  return {
    fass: mergeGeometries([
      farbig(Z(0.3, 0.3, 0.92), '#c62a1c'), farbig(Z(0.316, 0.316, 0.05), '#7c1a10', 0, 0.3, 0), farbig(Z(0.316, 0.316, 0.05), '#7c1a10', 0, -0.3, 0),
      farbig(Z(0.305, 0.305, 0.2), '#f4c21a'), farbig(Z(0.307, 0.307, 0.035), '#241c14', 0, 0.06, 0), farbig(Z(0.307, 0.307, 0.035), '#241c14', 0, -0.06, 0),
      farbig(Z(0.26, 0.26, 0.02), '#3c3c3c', 0, 0.465, 0), farbig(Z(0.05, 0.05, 0.05, 8), '#d8d8d8', 0.14, 0.49, 0),
    ]),
    tonne: mergeGeometries([
      farbig(Z(0.3, 0.26, 0.8), '#4a6a58'), farbig(Z(0.325, 0.325, 0.07), '#30463a', 0, 0.4, 0), farbig(K(0.2, 0.03, 0.06), '#1c2620', 0, 0.45, 0),
      farbig(Z(0.305, 0.3, 0.04), '#30463a', 0, 0.12, 0),
    ]),
    kiste: mergeGeometries([
      farbig(K(0.84, 0.84, 0.84), '#aa7a40'), farbig(K(0.87, 0.1, 0.87), '#6e4a22', 0, 0.3, 0), farbig(K(0.87, 0.1, 0.87), '#6e4a22', 0, -0.3, 0),
      farbig(K(0.1, 0.86, 0.87), '#7c5428', 0.33, 0, 0), farbig(K(0.1, 0.86, 0.87), '#7c5428', -0.33, 0, 0),
    ]),
    karton: mergeGeometries([farbig(K(0.6, 0.44, 0.48), '#ba9662'), farbig(K(0.61, 0.445, 0.09), '#8c6c3e'), farbig(K(0.2, 0.12, 0.485), '#f0e8d8', 0.12, 0.04, 0)]),
    ball: mergeGeometries([
      farbig(new THREE.SphereGeometry(0.13, 18, 12), '#ee7626'), ...[[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]].map(([a, b]) => farbig(new THREE.TorusGeometry(0.129, 0.0065, 4, 24).rotateX(a).rotateY(b), '#3a2030')),
    ]),
    huetchen: mergeGeometries([
      farbig(new THREE.ConeGeometry(0.14, 0.45, 10), '#ff6a14', 0, 0.025, 0), farbig(Z(0.082, 0.108, 0.1, 10), '#f6f6f6', 0, 0.03, 0), farbig(K(0.34, 0.045, 0.34), '#e85a0c', 0, -0.228, 0),
    ]),
    palette: mergeGeometries([
      ...[-0.5, 0, 0.5].map((x) => farbig(K(0.1, 0.08, 1.0), '#8e6c3c', x, 0, 0)),
      ...[-0.38, -0.13, 0.13, 0.38].map((z) => farbig(K(1.2, 0.03, 0.2), '#b48c56', 0, 0.055, z)),
      ...[-0.38, 0.38].map((z) => farbig(K(1.2, 0.03, 0.2), '#a07c4a', 0, -0.055, z)),
    ]),
  };
}

// So viele Teile bleiben von einem Roboter übrig (die größten zuerst).
const STUECKE = { spaeher: 4, laeufer: 7, brecher: 9, koloss: 18 };

export class Physikbild {
  // sparsam: weniger Wrackteile (Handy)
  constructor(scene, sparsam = false) {
    this.scene = scene; this.sparsam = sparsam;
    this.formen = formen();
    this.stoff = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.15 });
    this.wrackStoff = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xb4aca4, roughness: 0.7, metalness: 0.35 });
    this.glutStoff = new THREE.MeshBasicMaterial({ color: 0x5a1a08 });
    this.netze = {};              // art -> InstancedMesh
    this.wracks = new Map();      // Körper-Nummer -> { o, k }
    this.gruppe = new THREE.Group(); scene.add(this.gruppe);
    this.zeit = 0;
  }

  // Die Dinge auf der Straße neu zeigen: liste = physik.dinge
  dinge(liste) {
    for (const a in this.netze) { this.gruppe.remove(this.netze[a]); this.netze[a].dispose(); }
    this.netze = {};
    const zahl = {};
    for (const k of liste) { k.slot = zahl[k.art] = (zahl[k.art] || 0); zahl[k.art]++; }
    for (const art in zahl) {
      const im = new THREE.InstancedMesh(this.formen[art], this.stoff, zahl[art]);
      im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      if (art === 'fass') for (let i = 0; i < zahl[art]; i++) im.setColorAt(i, _c.setRGB(1, 1, 1));
      this.netze[art] = im; this.gruppe.add(im);
    }
    for (const k of liste) this._setze(k);
    for (const a in this.netze) this.netze[a].instanceMatrix.needsUpdate = true;
  }
  _setze(k) {
    const im = this.netze[k.art];
    if (!im || k.slot === undefined) return;
    if (k.weg) im.setMatrixAt(k.slot, NULL);
    else im.setMatrixAt(k.slot, _m.compose(_p.set(k.x, k.y, k.z), _q.set(k.qx, k.qy, k.qz, k.qw), _s.set(1, 1, 1)));
    im.instanceMatrix.needsUpdate = true;
  }

  // Ein Roboter zerfällt: o = sein Bild (Object3D-Baum), g = der Roboter, (vx, vz) = Schwung vom Treffer.
  wrack(o, g, physik, vx = 0, vz = 0) {
    o.updateMatrixWorld(true);
    const mitte = _mi.set(g.k.x, g.k.y + g.a.h * 0.5, g.k.z).clone(), stuecke = [];
    o.traverse((n) => {
      if (n.isMesh) return;
      const eigene = n.userData.stuecke ? (n.visible ? n.userData.stuecke() : []) : n.children.filter((c) => c.isMesh && c.visible);
      if (!eigene.length) return;
      _kasten.makeEmpty();
      for (const m of eigene) {
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        m.updateMatrix();
        _kasten.union(_hilf.copy(m.geometry.boundingBox).applyMatrix4(m.matrix));
      }
      if (_kasten.isEmpty()) return;
      const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), gr = new THREE.Vector3();
      n.matrixWorld.decompose(pos, quat, gr);
      _kasten.getSize(_gr);
      const c = _kasten.getCenter(new THREE.Vector3());
      const hx = _gr.x / 2 * Math.abs(gr.x), hy = _gr.y / 2 * Math.abs(gr.y), hz = _gr.z / 2 * Math.abs(gr.z);
      stuecke.push({ eigene, c, quat, gr, hx, hy, hz, ort: c.clone().applyMatrix4(n.matrixWorld), vol: hx * hy * hz * 8 });
    });
    stuecke.sort((a, b) => b.vol - a.vol);
    const n = Math.max(2, Math.round((STUECKE[g.art] || 6) * (this.sparsam ? 0.6 : 1)));
    for (const s of stuecke.slice(0, n)) {
      const d = _p.copy(s.ort).sub(mitte), l = d.length() || 1, t = 2.5 + Math.random() * 3.5;
      const v = { x: d.x / l * t + vx * 0.4, y: Math.max(0, d.y / l * t) + 3 + Math.random() * 3.5, z: d.z / l * t + vz * 0.4 };
      const w = { x: (Math.random() - 0.5) * 14, y: (Math.random() - 0.5) * 14, z: (Math.random() - 0.5) * 14 };
      const k = physik.teil(s.hx, s.hy, s.hz, s.ort.x, Math.max(s.ort.y, Math.min(s.hx, s.hy, s.hz) + 0.02), s.ort.z, s.quat, v, w, Math.max(1.5, Math.min(90, s.vol * 500)), 11 + Math.random() * 6);
      const bild = new THREE.Group(), innen = new THREE.Group();
      innen.scale.copy(s.gr);
      for (const m of s.eigene) {
        const mm = new THREE.Mesh(m.geometry, m.material && m.material.isMeshBasicMaterial ? this.glutStoff : this.wrackStoff);
        mm.position.copy(m.position).sub(s.c); mm.quaternion.copy(m.quaternion); mm.scale.copy(m.scale);
        mm.castShadow = s.vol > 0.02;
        innen.add(mm);
      }
      bild.add(innen);
      bild.position.set(k.x, k.y, k.z); bild.quaternion.set(k.qx, k.qy, k.qz, k.qw);
      this.gruppe.add(bild);
      this.wracks.set(k.nr, { o: bild, k });
    }
  }

  // Ereignisse aus physik.schritt
  ereignis(e) {
    if (e.typ !== 'weg' && e.typ !== 'fassBumm') return;
    if (e.k.ding) this._setze(e.k);
    else { const w = this.wracks.get(e.k.nr); if (w) { this.gruppe.remove(w.o); this.wracks.delete(e.k.nr); } }
  }

  schritt(physik, dt) {
    this.zeit += dt;
    for (const k of physik.dinge) {
      if (k.wach || k.lunte >= 0) this._setze(k);
      if (k.art === 'fass' && (k.lunte >= 0 || k.glueht)) {
        const im = this.netze.fass, an = k.lunte >= 0;
        if (im) { const b = an ? 1.6 + 1.4 * Math.sin(this.zeit * 60) : 1; im.setColorAt(k.slot, _c.setRGB(b, an ? b * 0.8 : 1, an ? b * 0.6 : 1)); im.instanceColor.needsUpdate = true; }
        k.glueht = an;
      }
    }
    for (const w of this.wracks.values()) {
      const k = w.k;
      if (k.wach) { w.o.position.set(k.x, k.y, k.z); w.o.quaternion.set(k.qx, k.qy, k.qz, k.qw); }
      if (k.rest < 1) w.o.scale.setScalar(Math.max(0.01, k.rest));
    }
  }

  // Wracks wegnehmen (die Dinge zeigt dinge() neu)
  leeren() { for (const w of this.wracks.values()) this.gruppe.remove(w.o); this.wracks.clear(); }
}
