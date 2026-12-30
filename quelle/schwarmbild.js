// Bild der Krabbler: kleine sechsbeinige Laufdrohnen, alle zusammen in wenigen Instanz-Netzen (Körper, zwei Beinsätze,
// glühendes Auge) – hundert Stück kosten kaum mehr als ein einzelner Roboter.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ausModell } from './flotte.js';

const _m = new THREE.Matrix4(), _b = new THREE.Matrix4(), _r = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler(), _c = new THREE.Color();
const NULL = new THREE.Matrix4().makeScale(0, 0, 0);

function farbig(geo, hex, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)));
  g.translate(x, y, z);
  const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}

// Der Nieter aus legion.glb: Wurzel = Körper, satz_a/satz_b = die zwei Beindiagonalen, auge = die glühenden Teile.
function ausGlb(m) {
  const k = m.kinder, alle = (x) => { const [a, b] = ausModell(x); return b.attributes.position ? mergeGeometries([a, b]) : a; };
  return { koerper: ausModell({ teile: m.teile, kinder: {} })[0], satzA: alle(k.satz_a), satzB: alle(k.satz_b), auge: ausModell(k.auge)[1] };
}

// Vorne ist -z (wie bei den Robotern, gier = 0 schaut nach -z).
function formen() {
  const koerper = mergeGeometries([
    farbig(new THREE.SphereGeometry(0.25, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), '#3a3f47', 0, 0.2, 0.02),
    farbig(new THREE.CylinderGeometry(0.255, 0.22, 0.09, 12), '#1c1f24', 0, 0.2, 0.02),
    farbig(new THREE.BoxGeometry(0.16, 0.05, 0.3), '#c8402a', 0, 0.37, 0.03),          // roter Rückenstreifen
    farbig(new THREE.BoxGeometry(0.2, 0.12, 0.14), '#262a30', 0, 0.24, -0.25),         // Kopf
    farbig(new THREE.BoxGeometry(0.05, 0.03, 0.14), '#8a8f96', -0.07, 0.2, -0.34, 0.2), // Beißzangen
    farbig(new THREE.BoxGeometry(0.05, 0.03, 0.14), '#8a8f96', 0.07, 0.2, -0.34, 0.2),
  ]);
  const bein = (seite, z) => [
    farbig(new THREE.BoxGeometry(0.26, 0.04, 0.045), '#2c3036', seite * 0.3, 0.27, z, 0, 0, seite * -0.55),
    farbig(new THREE.BoxGeometry(0.045, 0.3, 0.045), '#2c3036', seite * 0.43, 0.14, z, 0, 0, seite * 0.25),
  ];
  // Satz A: vorne links, Mitte rechts, hinten links – Satz B: der Rest (Dreifuß-Gang)
  const satzA = mergeGeometries([...bein(-1, -0.16), ...bein(1, 0.02), ...bein(-1, 0.2)]);
  const satzB = mergeGeometries([...bein(1, -0.16), ...bein(-1, 0.02), ...bein(1, 0.2)]);
  const auge = new THREE.SphereGeometry(0.045, 8, 6);
  auge.translate(0, 0.27, -0.32);
  return { koerper, satzA, satzB, auge };
}

export class Schwarmbild {
  constructor(scene, n = 160, schatten = true, modell = null) {
    this.n = n; this.frei = []; this.belegt = new Map();
    const f = modell && modell.kinder && modell.kinder.satz_a ? ausGlb(modell) : formen();
    const stoff = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.7 });
    const netz = (geo, mat) => {
      const im = new THREE.InstancedMesh(geo, mat, n);
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.castShadow = schatten;
      for (let i = 0; i < n; i++) im.setMatrixAt(i, NULL);
      scene.add(im);
      return im;
    };
    this.koerper = netz(f.koerper, stoff);
    this.a = netz(f.satzA, stoff); this.b = netz(f.satzB, stoff);
    this.auge = netz(f.auge, new THREE.MeshBasicMaterial({ color: 0xff3018 }));
    this.auge.castShadow = false;
    for (let i = 0; i < n; i++) this.koerper.setColorAt(i, _c.setRGB(1, 1, 1));
    for (let i = n - 1; i >= 0; i--) this.frei.push(i);
  }

  dazu(g) {
    if (!this.frei.length) return false;
    const i = this.frei.pop();
    this.belegt.set(g.nr, { i, g, farbe: 0 });
    return true;
  }

  weg(g) {
    const b = this.belegt.get(g.nr);
    if (!b) return;
    for (const im of [this.koerper, this.a, this.b, this.auge]) im.setMatrixAt(b.i, NULL);
    this.belegt.delete(g.nr); this.frei.push(b.i);
    this._neu = true;
  }

  leeren() { for (const b of [...this.belegt.values()]) this.weg(b.g); this._fertig(); }

  schritt(dt) {
    for (const b of this.belegt.values()) {
      const g = b.g, k = g.k, i = b.i;
      const landet = g.zustand === 'landet' && !g.ausSchiff ? Math.max(0, g.uhr) : 0;
      const biss = g.schlag > 0 ? Math.sin((1 - g.schlag / 0.2) * Math.PI) : 0;
      const lauf = g.starr > 0 ? 0 : Math.min(1, g.tempo / 3);
      const ph = g.gang * 7.5;
      _p.set(k.x, k.y + landet * landet * 10 + Math.abs(Math.sin(ph)) * 0.03 * lauf, k.z);
      _q.setFromEuler(_e.set(-0.35 * biss, g.gier, Math.sin(ph) * 0.06 * lauf, 'YXZ'));
      _b.compose(_p, _q, _s);
      this.koerper.setMatrixAt(i, _b);
      this.auge.setMatrixAt(i, _b);
      const sw = Math.sin(ph) * 0.4 * lauf;
      this.a.setMatrixAt(i, _m.multiplyMatrices(_b, _r.makeRotationY(sw)));
      this.b.setMatrixAt(i, _m.multiplyMatrices(_b, _r.makeRotationY(-sw)));
      // getroffen: hell; eingefroren: eisblau
      const farbe = g.getroffen > 0.1 ? 1 : g.frost ? 2 : 0;
      if (farbe !== b.farbe) {
        b.farbe = farbe;
        this.koerper.setColorAt(i, farbe === 1 ? _c.setRGB(4, 4, 4) : farbe === 2 ? _c.setRGB(1.6, 2.4, 3.2) : _c.setRGB(1, 1, 1));
        this.koerper.instanceColor.needsUpdate = true;
      }
    }
    this._neu = true;
    this._fertig();
  }

  _fertig() {
    if (!this._neu) return;
    let n = 0; for (const b of this.belegt.values()) if (b.i >= n) n = b.i + 1;   // only the places in use are drawn
    for (const im of [this.koerper, this.a, this.b, this.auge]) { im.count = n; im.instanceMatrix.needsUpdate = true; }
    this._neu = false;
  }
}
