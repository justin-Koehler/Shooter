// Pigeons: small flocks on the plaza and the sidewalks. They walk, peck, and take off all at once
// when someone comes close or a shot falls nearby – then circle and land again somewhere else.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
function teil(geo, farbe, [x, y, z], [sx, sy, sz], [rx, ry, rz] = [0, 0, 0]) {
  const g = (geo.index ? geo.toNonIndexed() : geo.clone()); g.deleteAttribute('uv');
  g.applyMatrix4(_m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)));
  const c = new THREE.Color(farbe), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}

// mirror a non-indexed geometry in x and keep its faces facing outwards (swap two corners of every triangle)
function spiegeln(geo) {
  const g = geo.clone(); g.applyMatrix4(new THREE.Matrix4().makeScale(-1, 1, 1));
  for (const name of Object.keys(g.attributes)) {
    const a = g.attributes[name], k = a.itemSize;
    for (let i = 0; i < a.count; i += 3) for (let j = 0; j < k; j++) { const t = a.array[(i + 1) * k + j]; a.array[(i + 1) * k + j] = a.array[(i + 2) * k + j]; a.array[(i + 2) * k + j] = t; }
  }
  return g;
}

export const TAUBE = { scheu: 5.5, knall: 28, flug: 7.5, weit: 130 };

export class Tauben {
  // kit: the Blender street kit (strasse.glb, flach()); its 'taube' body and 'taube_fluegel' (origin at the shoulder, along +x) replace the shapes below
  constructor(scene, M, schwaerme, r = Math.random, kit = null) {
    this.r = r;
    const K = new THREE.SphereGeometry(1, 9, 7), B = new THREE.BoxGeometry(1, 1, 1), S = new THREE.ConeGeometry(1, 1, 5);
    const koerper = mergeGeometries([
      teil(K, '#8a919c', [0, 0.15, 0], [0.1, 0.095, 0.17]), teil(K, '#6f7884', [0, 0.2, 0.09], [0.075, 0.08, 0.08]),
      teil(K, '#5a6a6a', [0, 0.23, 0.11], [0.06, 0.05, 0.05]), teil(K, '#4a505a', [0, 0.28, 0.15], [0.052, 0.052, 0.058]),
      teil(S, '#d8c8a8', [0, 0.275, 0.215], [0.014, 0.04, 0.014], [Math.PI / 2, 0, 0]), teil(B, '#3e4450', [0, 0.15, -0.2], [0.11, 0.02, 0.12], [-0.25, 0, 0]),
      teil(K, '#ff7a3a', [0.026, 0.29, 0.18], [0.008, 0.008, 0.008]), teil(K, '#ff7a3a', [-0.026, 0.29, 0.18], [0.008, 0.008, 0.008]),
      teil(B, '#c8504a', [0.04, 0.03, 0.02], [0.015, 0.07, 0.015]), teil(B, '#c8504a', [-0.04, 0.03, 0.02], [0.015, 0.07, 0.015]),
    ]);
    const fluegel = (s) => mergeGeometries([teil(B, '#7a828e', [s * 0.11, 0, -0.02], [0.22, 0.015, 0.13]), teil(B, '#3e4450', [s * 0.17, -0.002, -0.06], [0.1, 0.016, 0.06])]);
    const n = schwaerme.reduce((a, s) => a + s.n, 0);
    const eins = (L) => mergeGeometries(L.map((t) => (t.geo.index ? t.geo.toNonIndexed() : t.geo)));
    const ausKit = kit && kit.taube && kit.taube_fluegel;
    const kF = ausKit ? eins(kit.taube_fluegel) : null;
    this.koerper = new THREE.InstancedMesh(ausKit ? eins(kit.taube) : koerper, M.matt, n);
    this.links = new THREE.InstancedMesh(ausKit ? kF : fluegel(1), M.matt, n);
    this.rechts = new THREE.InstancedMesh(ausKit ? spiegeln(kF) : fluegel(-1), M.matt, n);
    for (const im of [this.koerper, this.links, this.rechts]) { im.frustumCulled = false; im.castShadow = false; scene.add(im); }
    this.orte = schwaerme.map((s) => ({ x: s.x, z: s.z }));
    this.v = [];
    schwaerme.forEach((s, k) => {
      for (let i = 0; i < s.n; i++) {
        const a = r() * 6.28, d = r() * 1.6;
        this.v.push({ schwarm: k, x: s.x + Math.cos(a) * d, y: 0, z: s.z + Math.sin(a) * d, gier: r() * 6.28, zustand: 'boden', t: r() * 3, pick: 0, vx: 0, vy: 0, vz: 0, schlag: r() * 6, ziel: null });
      }
    });
    this.knall = -1;
  }

  // shot or explosion at (x, z): every flock nearby takes off
  schreck(x, z, weit = TAUBE.knall) {
    for (const t of this.v) if (t.zustand === 'boden' && Math.hypot(t.x - x, t.z - z) < weit) this._los(t, x, z);
  }

  _los(t, vonX, vonZ) {
    const r = this.r, a = Math.atan2(t.z - vonZ, t.x - vonX) + (r() - 0.5) * 1.2;
    t.zustand = 'flug'; t.t = 0; t.vx = Math.cos(a) * (4 + r() * 3); t.vz = Math.sin(a) * (4 + r() * 3); t.vy = 3 + r() * 2.5;
    // land at another flock's spot (or the same one later)
    const o = this.orte[Math.floor(r() * this.orte.length) % this.orte.length];
    t.ziel = { x: o.x + (r() - 0.5) * 3, z: o.z + (r() - 0.5) * 3 }; t.dauer = 4 + r() * 5;
  }

  schritt(dt, spieler, kam) {
    const r = this.r;
    let n = 0;
    const w2 = TAUBE.weit * TAUBE.weit;
    for (const t of this.v) {
      const dkx = t.x - kam.x, dkz = t.z - kam.z, nah = dkx * dkx + dkz * dkz < w2;
      if (t.zustand === 'boden') {
        if (!nah) continue;   // far away: they keep still and are not drawn
        if (Math.hypot(t.x - spieler.x, t.z - spieler.z) < TAUBE.scheu && Math.abs(spieler.y) < 3) { for (const u of this.v) if (u.schwarm === t.schwarm && u.zustand === 'boden') this._los(u, spieler.x, spieler.z); }
        t.t -= dt;
        if (t.t <= 0) { t.t = 0.6 + r() * 2.2; t.gier += (r() - 0.5) * 2; t.pick = r() < 0.5 ? 0.5 : 0; t.geht = r() < 0.5 ? 0.35 + r() * 0.3 : 0; }
        if (t.geht) { t.x += Math.sin(t.gier) * t.geht * dt; t.z += Math.cos(t.gier) * t.geht * dt; }
        if (t.pick > 0) t.pick -= dt;
      } else {
        // flying: up and away, then a wide curve to the landing spot
        t.t += dt; t.schlag += dt * 22;
        if (t.t < t.dauer) {
          t.vy += (t.y < TAUBE.flug ? 1.5 : -2) * dt;
          const zx = t.ziel.x - t.x, zz = t.ziel.z - t.z, l = Math.hypot(zx, zz) || 1;
          t.vx += (zx / l * 6 - t.vx) * dt * 0.5; t.vz += (zz / l * 6 - t.vz) * dt * 0.5;
        } else {
          const zx = t.ziel.x - t.x, zz = t.ziel.z - t.z, l = Math.hypot(zx, zz);
          t.vx = zx / Math.max(1, l) * Math.min(6, l * 1.2); t.vz = zz / Math.max(1, l) * Math.min(6, l * 1.2);
          t.vy = Math.max(-4, -t.y * 1.4); t.schlag -= dt * 10;
          if (t.y < 0.05 && l < 0.6) { t.zustand = 'boden'; t.y = 0; t.t = 1 + r() * 2; t.schwarm = this.orte.findIndex((o) => Math.hypot(o.x - t.x, o.z - t.z) < 5); }
        }
        t.x += t.vx * dt; t.y = Math.max(0, t.y + t.vy * dt); t.z += t.vz * dt;
        t.gier = Math.atan2(t.vx, t.vz);
        if (!nah) continue;
      }
      // draw
      const picken = t.zustand === 'boden' && t.pick > 0 ? Math.sin((0.5 - t.pick) * 25) * 0.35 + 0.35 : 0;
      const neig = t.zustand === 'flug' ? -Math.atan2(t.vy, Math.hypot(t.vx, t.vz)) * 0.6 : picken;
      _m.compose(_p.set(t.x, t.y, t.z), _q.setFromEuler(_e.set(neig, t.gier, 0, 'YXZ')), _s.set(1, 1, 1));
      this.koerper.setMatrixAt(n, _m);
      const f = t.zustand === 'flug' ? Math.sin(t.schlag) * 0.9 : 0.05;
      _m.compose(_p.set(t.x, t.y + 0.17, t.z), _q.setFromEuler(_e.set(neig, t.gier, f, 'YXZ')), _s.set(t.zustand === 'flug' ? 1.3 : 0.55, 1, 1));
      this.links.setMatrixAt(n, _m);
      _m.compose(_p.set(t.x, t.y + 0.17, t.z), _q.setFromEuler(_e.set(neig, t.gier, -f, 'YXZ')), _s.set(t.zustand === 'flug' ? 1.3 : 0.55, 1, 1));
      this.rechts.setMatrixAt(n, _m);
      n++;
    }
    for (const im of [this.koerper, this.links, this.rechts]) { im.count = n; im.instanceMatrix.needsUpdate = true; }
  }
}
