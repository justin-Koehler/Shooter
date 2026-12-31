// The pigeons of the station plaza and Fulton Avenue (Justin, 30 Dec). They walk and peck, look up when you come near, step aside,
// and take off one after the other; a shot or a blast sends the whole flock up. Rules first (Schwarm), one instanced mesh to draw them.
import * as THREE from 'three';
import { zufall } from './zufall.js';
import { BORD, BRUNNEN } from './brooklynplan.js';

// metres: below auf it flies, below weich it walks away, below schau it watches you; running widens all three
export const TAUBE = { auf: 2, weich: 5, schau: 10, sprint: 6, sprintF: 1.8, knall: 30, zurueck: [9, 16], frei: 7 };
export const ANZAHL = { hoch: 10, mittel: 9, niedrig: 6, kartoffel: 4 };   // a few small groups (Justin, 31.12.)
export const PLAETZE = [[30, 30], [BRUNNEN[0] + 4, BRUNNEN[1] + 3], [12, 27], [-6, 34]];

export class Schwarm {
  constructor(n, orte = PLAETZE, r = zufall(17)) {
    this.r = r; this.orte = orte; this.uhr = 0;
    this.v = Array.from({ length: n }, (_, i) => { const o = orte[i % orte.length]; return { heim: o, x: o[0] + (r() - 0.5) * 4, z: o[1] + (r() - 0.5) * 4, h: 0, gier: r() * 6.283, az: 'geht', t: r() * 2, pick: 0, vx: 0, vz: 0, phase: r() * 6.283 }; });
  }
  // something loud: everybody in reach goes, the nearest first
  schreck(x, z, weit = TAUBE.knall) { for (const v of this.v) { const d = Math.hypot(v.x - x, v.z - z); if (d < weit && v.az !== 'fliegt') this._hoch(v, x, z, 0.04 + d * 0.012 + this.r() * 0.35); } }
  _hoch(v, x, z, in_ = 0) { if (v.start !== undefined) return; v.start = in_; v.von = [x, z]; }
  _los(v) {
    const w = Math.atan2(v.x - v.von[0], v.z - v.von[1]) + (this.r() - 0.5) * 1.4, s = 3.5 + this.r() * 2.5;
    v.vx = Math.sin(w) * s; v.vz = Math.cos(w) * s; v.gier = w; v.az = 'fliegt'; v.start = undefined; v.t = TAUBE.zurueck[0] + this.r() * (TAUBE.zurueck[1] - TAUBE.zurueck[0]);
    // one that takes off takes the ones beside it along
    for (const o of this.v) if (o !== v && o.az !== 'fliegt' && Math.hypot(o.x - v.x, o.z - v.z) < 2.5) this._hoch(o, v.von[0], v.von[1], 0.12 + this.r() * 0.3);
  }
  // held: { x, z, vx, vz } or null; stoerer: [[x, z], …] others that scare them (enemies)
  schritt(dt, held, stoerer = []) {
    this.uhr += dt;
    for (const v of this.v) {
      v.t -= dt;
      if (v.start !== undefined && (v.start -= dt) <= 0) this._los(v);
      if (v.az === 'fliegt') { this._flug(v, dt, held); continue; }
      let d = held ? Math.hypot(held.x - v.x, held.z - v.z) : Infinity;
      const f = held && Math.hypot(held.vx || 0, held.vz || 0) > TAUBE.sprint ? TAUBE.sprintF : 1;
      for (const s of stoerer) { const a = Math.hypot(s[0] - v.x, s[1] - v.z); if (a < TAUBE.auf * 2) this._hoch(v, s[0], s[1], this.r() * 0.3); }
      if (d < TAUBE.auf * f) this._hoch(v, held.x, held.z, this.r() * 0.15);
      if (d < TAUBE.weich * f) { v.az = 'weicht'; v.gier = Math.atan2(v.x - held.x, v.z - held.z); this._geh(v, 1.5, dt); }
      else if (d < TAUBE.schau * f) { v.az = 'schaut'; v.gier += wende(Math.atan2(held.x - v.x, held.z - v.z) - v.gier) * Math.min(1, 6 * dt); v.pick = 0; }
      else {
        if (v.az !== 'geht' && v.az !== 'pickt') { v.az = 'geht'; v.t = 0; }
        if (v.t <= 0) { v.az = this.r() < 0.55 ? 'pickt' : 'geht'; v.t = 0.6 + this.r() * 2.4; const heim = Math.hypot(v.heim[0] - v.x, v.heim[1] - v.z); v.gier = heim > 3 ? Math.atan2(v.heim[0] - v.x, v.heim[1] - v.z) : v.gier + (this.r() - 0.5) * 2.5; }
        if (v.az === 'geht') this._geh(v, 0.35, dt);
        v.pick = v.az === 'pickt' ? Math.max(0, Math.sin(this.uhr * 9 + v.phase)) : 0;
      }
    }
  }
  _geh(v, s, dt) { v.x += Math.sin(v.gier) * s * dt; v.z += Math.cos(v.gier) * s * dt; v.pick = 0; }
  // up and away, then in a wide circle back home once it is quiet there
  _flug(v, dt, held) {
    const hx = v.heim[0] - v.x, hz = v.heim[1] - v.z, d = Math.hypot(hx, hz);
    const ruhig = !held || Math.hypot(held.x - v.heim[0], held.z - v.heim[1]) > TAUBE.frei;
    if (v.t > 0 || !ruhig) {
      const k = d > 9 ? 1.6 : 0;   // keep near: circle round home
      v.vx += (hx / (d || 1) * k + hz / (d || 1) * 1.2) * dt * 2; v.vz += (hz / (d || 1) * k - hx / (d || 1) * 1.2) * dt * 2;
      const s = Math.hypot(v.vx, v.vz); if (s > 6) { v.vx *= 6 / s; v.vz *= 6 / s; }
      v.h += ((5 + Math.sin(v.phase + this.uhr * 0.7) * 1.5) - v.h) * Math.min(1, 1.4 * dt);
    } else {
      v.vx += (hx * 1.4 - v.vx) * Math.min(1, 2 * dt); v.vz += (hz * 1.4 - v.vz) * Math.min(1, 2 * dt);
      v.h = Math.max(0, v.h - Math.max(1.2, v.h) * dt);
      if (v.h <= 0.02 && d < 3) { v.h = 0; v.az = 'geht'; v.t = 1; return; }
    }
    v.x += v.vx * dt; v.z += v.vz * dt; v.gier = Math.atan2(v.vx, v.vz);
  }
}
const wende = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// front +z; aFluegel: -1 / 1 for the wing tips that beat
export function netz() {
  const P = [], C = [], F = [];
  const grau = new THREE.Color('#9aa0b4'), dunkel = new THREE.Color('#4a4a63'), hals = new THREE.Color('#3f9c8f'), schnabel = new THREE.Color('#e2a14a');
  const tri = (a, b, c, f, fl = [0, 0, 0]) => { [a, b, c].forEach((p, i) => { P.push(...p); C.push(f.r, f.g, f.b); F.push(fl[i]); }); };
  const raute = (m, rx, ry, rz, f) => { const [x, y, z] = m, o = [x, y + ry, z], u = [x, y - ry, z], l = [x - rx, y, z], r = [x + rx, y, z], v = [x, y, z + rz], h = [x, y, z - rz]; for (const [a, b] of [[v, r], [r, h], [h, l], [l, v]]) { tri(o, a, b, f); tri(u, b, a, f); } };
  raute([0, 0.13, -0.01], 0.075, 0.075, 0.15, grau);
  raute([0, 0.19, 0.085], 0.05, 0.085, 0.07, hals);
  raute([0, 0.25, 0.125], 0.04, 0.045, 0.05, grau);
  tri([-0.01, 0.255, 0.17], [0.01, 0.255, 0.17], [0, 0.245, 0.205], schnabel);
  tri([-0.05, 0.13, -0.12], [0.05, 0.13, -0.12], [0, 0.15, -0.26], dunkel);
  for (const s of [-1, 1]) { tri([s * 0.07, 0.15, 0.06], [s * 0.07, 0.15, -0.1], [s * 0.1, 0.13, -0.16], dunkel, [0, 0, s]); tri([s * 0.015, 0.06, 0], [s * 0.035, 0.06, 0], [s * 0.025, 0, 0.02], schnabel); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aFluegel', new THREE.Float32BufferAttribute(F, 1)); g.computeVertexNormals(); return g;
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _s = new THREE.Vector3(1.15, 1.15, 1.15);
export class Tauben {
  constructor(scene, stufe = 'hoch') {
    this.scene = scene; this.material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    // the wing tips swing out and beat while it flies (aSchlag: -1 … 1, 0 folded)
    this.material.onBeforeCompile = (s) => { s.vertexShader = 'attribute float aFluegel; attribute vec2 aSchlag;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n if (aFluegel != 0.0 && aSchlag.x > 0.0) { transformed.x = aFluegel * (0.07 + 0.27 * aSchlag.x); transformed.y += aSchlag.y * 0.2; transformed.z += 0.1; }'); };
    this.stufe = stufe;
  }
  set stufe(n) {
    const anzahl = ANZAHL[n] || ANZAHL.hoch; if (this.netz && this.schwarm.v.length === anzahl) return;
    if (this.netz) { this.scene.remove(this.netz); this.netz.geometry.dispose(); this.netz.dispose(); }
    this.schwarm = new Schwarm(anzahl); const g = netz(); this.schlag = new THREE.InstancedBufferAttribute(new Float32Array(anzahl * 2), 2); g.setAttribute('aSchlag', this.schlag);
    this.netz = new THREE.InstancedMesh(g, this.material, anzahl); this.netz.name = 'tauben'; this.netz.frustumCulled = false; this.scene.add(this.netz);
    const toene = ['#ffffff', '#d9d4e6', '#c9b8a8', '#f4f2ee', '#b8bfd8']; this.schwarm.v.forEach((v, i) => this.netz.setColorAt(i, new THREE.Color(toene[i % toene.length])));
  }
  schritt(dt, held, stoerer) {
    const S = this.schwarm; S.schritt(dt, held, stoerer);
    for (let i = 0; i < S.v.length; i++) {
      const v = S.v[i], fliegt = v.az === 'fliegt'; _e.set(fliegt ? -0.15 : (v.pick || 0) * 0.7, v.gier, 0); _q.setFromEuler(_e); _p.set(v.x, BORD + v.h, v.z);
      this.netz.setMatrixAt(i, _m.compose(_p, _q, _s)); this.schlag.setXY(i, fliegt ? 1 : 0, fliegt ? Math.sin(S.uhr * 26 + v.phase) : 0);
    }
    this.netz.instanceMatrix.needsUpdate = true; this.schlag.needsUpdate = true;
  }
}
