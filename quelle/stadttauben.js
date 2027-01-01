// The birds of the small city (Justin, 30/31 Dec): pigeons on the station plaza and Fulton Avenue, a few ravens in the river park.
// Every bird is steered by its own little fly brain (fliegenhirn.js): what it senses goes in, turning, walking and take-off come out.
// Pigeons step aside and flee; ravens watch you, come closer and move as one swarm. Rules first (Schwarm), one instanced mesh each.
import * as THREE from 'three';
import { zufall } from './zufall.js';
import { BORD, BRUNNEN, HB, anLinie } from './brooklynplan.js';
import { TAUBENHIRN, RABENHIRN, neu, denke } from './fliegenhirn.js';

// metres: below auf it flies, below weich it walks away, below schau it watches you; running makes it fly earlier
export const TAUBE = { auf: 2, weich: 5, schau: 10, knall: 30, zurueck: [9, 16], frei: 7 };
export const ANZAHL = { hoch: 6, mittel: 6, niedrig: 4, kartoffel: 3 };   // few birds altogether (Justin, 31.12.)
export const PLAETZE = [[30, 30], [BRUNNEN[0] + 4, BRUNNEN[1] + 3], [12, 27], [-6, 34]];
// pigeons on the steel of the elevated railway along Fulton Avenue: [x, z, y], on the ledge at the foot of the girder, street side,
// and the way they look out from it. They are part of ANZAHL, not on top of it
export const SITZE = [22, 21.3].map((z) => { const o = anLinie(z), q = HB.halb + 0.17; return [o.x - o.nx * q, z - o.nz * q, HB.unten + 0.04, Math.atan2(-o.nx, -o.nz)]; });
export const RABEN = { anzahl: { hoch: 5, mittel: 5, niedrig: 3, kartoffel: 3 }, plaetze: [[66, 38], [67, -45], [65, 62]], rast: [20, 45], kreisen: [9, 16], radius: 9, hoehe: 15, ueber: 8, neugier: 60 };

export class Schwarm {
  constructor(n, orte = PLAETZE, r = zufall(17), sitze = []) {
    this.r = r; this.orte = orte; this.uhr = 0; this.hirn = TAUBENHIRN;
    this.v = Array.from({ length: n }, (_, i) => { const o = orte[i % orte.length]; return { heim: o, x: o[0] + (r() - 0.5) * 4, z: o[1] + (r() - 0.5) * 4, h: 0, gier: r() * 6.283, az: 'geht', t: r() * 2, pick: 0, vx: 0, vz: 0, phase: r() * 6.283, n: neu() }; });
    sitze.forEach(([x, z, y, aus], i) => { const v = this.v[n - 1 - i]; if (v) Object.assign(v, { heim: [x, z], x, z, sitz: y, aus, gier: aus, az: 'sitzt' }); });
  }
  // a train passes: those on the steel close to it flutter up
  ruckeln(x, z, weit = 5) { for (const v of this.v) if (v.sitz !== undefined && v.az !== 'fliegt' && Math.hypot(v.x - x, v.z - z) < weit) this._runter(v, this.r() * 0.3); }
  _runter(v, in_ = 0) { this._hoch(v, v.x - Math.sin(v.aus), v.z - Math.cos(v.aus), in_); }   // away from the track side
  // something loud: everybody in reach hears it, the nearest first
  schreck(x, z, weit = TAUBE.knall) { for (const v of this.v) { const d = Math.hypot(v.x - x, v.z - z); if (d < weit && v.az !== 'fliegt' && v.knall === undefined) { v.knall = 0.04 + d * 0.012 + this.r() * 0.35; v.von = [x, z]; } } }
  _hoch(v, x, z, in_ = 0) { if (v.start !== undefined) return; v.start = in_; v.von = [x, z]; }
  _los(v) {
    const w = Math.atan2(v.x - v.von[0], v.z - v.von[1]) + (this.r() - 0.5) * 1.4, s = 3.5 + this.r() * 2.5;
    v.vx = Math.sin(w) * s; v.vz = Math.cos(w) * s; v.gier = w; v.az = 'fliegt'; v.start = v.knall = undefined; v.t = TAUBE.zurueck[0] + this.r() * (TAUBE.zurueck[1] - TAUBE.zurueck[0]);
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
      if (v.sitz !== undefined) this._sitzt(v, dt); else this._boden(v, dt, held, stoerer);
    }
  }
  // on a ledge: looks about, preens; only something loud or a train gets it off
  _sitzt(v, dt) {
    if (v.knall !== undefined && (v.knall -= dt) <= 0) { v.knall = undefined; this._runter(v); }
    v.az = 'sitzt'; if (v.t <= 0) { v.t = 1 + this.r() * 3; v.gier = v.aus + (this.r() - 0.5) * 1.8; v.bummel = this.r() < 0.3; }
    v.pick = v.bummel ? Math.max(0, Math.sin(this.uhr * 9 + v.phase)) : 0;
  }
  // on the ground: the senses feed the brain, the brain moves the legs
  _boden(v, dt, held, stoerer) {
    const s = {}; let d = Infinity, b = 0;
    if (held) {
      const dx = held.x - v.x, dz = held.z - v.z; d = Math.hypot(dx, dz) || 0.01; b = wende(Math.atan2(dx, dz) - v.gier);
      const nah = Math.max(0, 1 - d / TAUBE.schau), zu = Math.max(0, -((held.vx || 0) * dx + (held.vz || 0) * dz) / d);
      s.objL = nah * (1 + Math.sin(b)) / 2; s.objR = nah * (1 - Math.sin(b)) / 2; s.vorn = nah * Math.max(0, Math.cos(b)) * 1.5; s.hinten = nah * Math.max(0, -Math.cos(b)) * 1.5;
      s.gross = Math.max(0, nah - 0.55);   // close up, curiosity ends
      s.loom = (d < TAUBE.schau ? zu / d : 0) + Math.max(0, nah - 0.7) * 8;   // how fast the shape grows, plus right on top of it
    }
    for (const [x, z] of stoerer) if (Math.hypot(x - v.x, z - v.z) < TAUBE.auf * 2) { s.loom = 3; v.von = [x, z]; }
    if (v.knall !== undefined && (v.knall -= dt) <= 0) s.laerm = 2;
    s.nachbar = this.v.some((o) => o !== v && o.az === 'fliegt' && o.h < 1.5 && Math.hypot(o.x - v.x, o.z - v.z) < 2.5) ? 1 : 0;
    // its own rhythm: pecking bouts and short walks, never straying far from home
    const hx = v.heim[0] - v.x, hz = v.heim[1] - v.z, heim = Math.hypot(hx, hz);
    if (heim > 3) { const e = Math.sin(wende(Math.atan2(hx, hz) - v.gier)) || 1; s.zielL = Math.max(0, e); s.zielR = Math.max(0, -e); }
    if (v.t <= 0) { v.bummel = this.r() >= 0.55; v.t = 0.6 + this.r() * 2.4; if (heim <= 3) v.gier += (this.r() - 0.5) * 2.5; }
    s.futter = v.bummel ? 0 : 1;
    const n = v.n;
    if (denke(this.hirn, n, s, dt)) { if (s.laerm) v.knall = undefined; else if (held && d < TAUBE.schau) v.von = [held.x, held.z]; if (!v.von) v.von = [v.x + this.r() - 0.5, v.z + this.r() - 0.5]; this._hoch(v, v.von[0], v.von[1], this.r() * 0.15); }
    if (s.laerm) v.knall = undefined;
    v.gier += Math.max(-9, Math.min(9, (n.dnL - n.dnR) * 20)) * dt; v.pick = 0;
    if (n.mdn > 0.005) { v.az = 'weicht'; this._geh(v, -1.5, dt); }
    else if (n.p9 > 0.005) { v.az = 'weicht'; this._geh(v, 1.5, dt); }
    else if (n.komm > 0.005) { v.az = 'kommt'; this._geh(v, 0.7, dt); }
    else if (d < TAUBE.schau) v.az = 'schaut';
    else if (v.bummel) { v.az = 'geht'; this._geh(v, 0.35, dt); }
    else { v.az = 'pickt'; v.pick = n.fress * Math.max(0, Math.sin(this.uhr * 9 + v.phase)); }
  }
  _geh(v, s, dt) { v.x += Math.sin(v.gier) * s * dt; v.z += Math.cos(v.gier) * s * dt; }
  // up and away, then in a wide circle back home once it is quiet there
  _flug(v, dt, held) {
    const hx = v.heim[0] - v.x, hz = v.heim[1] - v.z, d = Math.hypot(hx, hz);
    const sitzt = v.sitz !== undefined, ruhig = sitzt || !held || Math.hypot(held.x - v.heim[0], held.z - v.heim[1]) > TAUBE.frei;
    if (v.t > 0 || !ruhig) {
      const k = d > 9 ? 1.6 : 0;   // keep near: circle round home
      v.vx += (hx / (d || 1) * k + hz / (d || 1) * 1.2) * dt * 2; v.vz += (hz / (d || 1) * k - hx / (d || 1) * 1.2) * dt * 2;
      const s = Math.hypot(v.vx, v.vz); if (s > 6) { v.vx *= 6 / s; v.vz *= 6 / s; }
      v.h += ((5 + Math.sin(v.phase + this.uhr * 0.7) * 1.5) - v.h) * Math.min(1, 1.4 * dt);
    } else {
      v.vx += (hx * 1.4 - v.vx) * Math.min(1, 2 * dt); v.vz += (hz * 1.4 - v.vz) * Math.min(1, 2 * dt);
      v.h = Math.max(0, v.h - Math.max(1.2, v.h) * dt);
      if (v.h <= 0.02 && d < (sitzt ? 0.15 : 3)) { v.h = 0; v.az = sitzt ? 'sitzt' : 'geht'; v.t = 1; if (sitzt) { v.x = v.heim[0]; v.z = v.heim[1]; v.gier = v.aus; } return; }
    }
    v.x += v.vx * dt; v.z += v.vz * dt; v.gier = Math.atan2(v.vx, v.vz);
  }
}

// A handful of ravens. Bolder brain, and they stick together: they rest side by side, set off as one, circle and land again;
// a bang sends them up, and then they circle over whoever made it.
export class RabenSchwarm extends Schwarm {
  constructor(n, orte = RABEN.plaetze, r = zufall(23)) {
    super(n, [orte[0]], r); this.hirn = RABENHIRN; this.plaetze = orte; this.ziel = null; this.flug = 0; this.rast = this._zwischen(RABEN.rast);
  }
  _zwischen([a, b]) { return a + this.r() * (b - a); }
  _platz(platz) { this.v.forEach((v, i) => { v.heim = [platz[0] + Math.sin(i * 2.4) * (1 + i * 0.5), platz[1] + Math.cos(i * 2.4) * (1 + i * 0.5)]; }); }
  _los(v) {
    if (!this.ziel) { this.ziel = { x: v.von[0], z: v.von[1], h: RABEN.ueber }; this.flug = this._zwischen(RABEN.kreisen); }
    super._los(v);
    for (const o of this.v) if (o.az !== 'fliegt') this._hoch(o, v.von[0], v.von[1], 0.15 + this.r() * 0.6);   // one alarm, all up
  }
  schritt(dt, held, stoerer = []) {
    super.schritt(dt, held, stoerer);
    const oben = this.v.filter((v) => v.az === 'fliegt').length;
    if (!oben) {
      this.ziel = null;
      if ((this.rast -= dt) > 0) return;
      // time to move on: to another spot, and if you are around, first a look at you
      const andere = this.plaetze.filter((p) => Math.hypot(p[0] - this.v[0].heim[0], p[1] - this.v[0].heim[1]) > 12), platz = andere[Math.floor(this.r() * andere.length)] || this.plaetze[0];
      this._platz(platz); this.rast = this._zwischen(RABEN.rast); this.flug = this._zwischen(RABEN.kreisen);
      const dich = held && Math.hypot(held.x - platz[0], held.z - platz[1]) < RABEN.neugier && this.r() < 0.6;
      this.ziel = dich ? { x: held.x, z: held.z, h: RABEN.ueber, dich: true } : { x: platz[0], z: platz[1], h: RABEN.hoehe };
      for (const v of this.v) this._hoch(v, v.x, v.z, this.r() * 0.8);
    } else if (this.ziel) {
      if (this.ziel.dich && held) { this.ziel.x = held.x; this.ziel.z = held.z; }
      if ((this.flug -= dt) <= 0 && held && this.plaetze.some((p) => Math.hypot(held.x - p[0], held.z - p[1]) > TAUBE.schau)) {
        // land where you are not standing, if possible where they meant to
        const h = this.v[0].heim; if (Math.hypot(held.x - h[0], held.z - h[1]) <= TAUBE.schau) this._platz(this.plaetze.find((p) => Math.hypot(held.x - p[0], held.z - p[1]) > TAUBE.schau));
      }
    }
  }
  _flug(v, dt) {
    if (this.flug > 0 && this.ziel) {
      // swarm: circle the goal, hold together, match the others' course, keep a wing's width apart; the brain does the steering
      const Z = this.ziel, dx = Z.x - v.x, dz = Z.z - v.z, d = Math.hypot(dx, dz) || 1, k = Math.max(-1, Math.min(1, (d - RABEN.radius) / 5));
      let wx = dx / d * k * 1.5 + dz / d, wz = dz / d * k * 1.5 - dx / d, n = 0, mx = 0, mz = 0, ax = 0, az = 0;
      for (const o of this.v) if (o !== v && o.az === 'fliegt') { n++; mx += o.x; mz += o.z; ax += o.vx; az += o.vz; const a = Math.hypot(v.x - o.x, v.z - o.z); if (a < 1.6 && a > 0.01) { wx += (v.x - o.x) / a * (1.6 - a); wz += (v.z - o.z) / a * (1.6 - a); } }
      if (n) { wx += (mx / n - v.x) * 0.12 + ax / n * 0.08; wz += (mz / n - v.z) * 0.12 + az / n * 0.08; }
      const e = wende(Math.atan2(wx, wz) - v.gier), s = Math.abs(e) > 1.57 ? Math.sign(e) : Math.sin(e);
      denke(this.hirn, v.n, { zielL: Math.max(0, s), zielR: Math.max(0, -s) }, dt);
      v.gier += (v.n.dnL - v.n.dnR) * 9 * dt; v.vx = Math.sin(v.gier) * 7; v.vz = Math.cos(v.gier) * 7;
      v.h += ((Z.h + Math.sin(v.phase + this.uhr * 0.8) * 1.2) - v.h) * Math.min(1, 0.9 * dt);
    } else {
      const hx = v.heim[0] - v.x, hz = v.heim[1] - v.z, d = Math.hypot(hx, hz) || 1, s = Math.min(7, d * 1.2);
      v.vx += (hx / d * s - v.vx) * Math.min(1, 2.5 * dt); v.vz += (hz / d * s - v.vz) * Math.min(1, 2.5 * dt); v.gier = Math.atan2(v.vx, v.vz);
      v.h += (Math.min(v.h, d * 0.5) - v.h) * Math.min(1, 2 * dt);
      if (d < 0.6) { v.h = Math.max(0, v.h - 1.5 * dt); if (v.h <= 0) { v.az = 'geht'; v.t = 1; return; } }
    }
    v.x += v.vx * dt; v.z += v.vz * dt;
  }
}
const wende = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// front +z; aFluegel: -1 / 1 for the wing tips that beat
export function netz([g1, d1, h1, s1] = ['#9aa0b4', '#4a4a63', '#3f9c8f', '#e2a14a'], rabe = false) {
  const P = [], C = [], F = [];
  const grau = new THREE.Color(g1), dunkel = new THREE.Color(d1), hals = new THREE.Color(h1), schnabel = new THREE.Color(s1);
  const tri = (a, b, c, f, fl = [0, 0, 0]) => { [a, b, c].forEach((p, i) => { P.push(...p); C.push(f.r, f.g, f.b); F.push(fl[i]); }); };
  const raute = (m, rx, ry, rz, f) => { const [x, y, z] = m, o = [x, y + ry, z], u = [x, y - ry, z], l = [x - rx, y, z], r = [x + rx, y, z], v = [x, y, z + rz], h = [x, y, z - rz]; for (const [a, b] of [[v, r], [r, h], [h, l], [l, v]]) { tri(o, a, b, f); tri(u, b, a, f); } };
  // the raven is one round body from tail to beak tip [z, y, half width, half height, colour]
  const rumpf = (R, n = 8) => { for (let i = 1; i < R.length; i++) for (let j = 0; j < n; j++) { const q = (k, l) => { const [z, y, rx, ry] = R[k], a = l / n * 6.2832; return [Math.cos(a) * rx, y + Math.sin(a) * ry, z]; }, a = q(i - 1, j), b = q(i - 1, j + 1), c = q(i, j + 1), d = q(i, j), f = R[i][4]; tri(a, b, c, f); tri(a, c, d, f); } };
  if (rabe) {
    rumpf([[-0.16, 0.135, 0.015, 0.012, grau], [-0.09, 0.128, 0.052, 0.05, grau], [-0.01, 0.14, 0.074, 0.076, grau], [0.06, 0.17, 0.062, 0.07, grau], [0.1, 0.22, 0.042, 0.046, hals], [0.135, 0.253, 0.045, 0.045, hals], [0.172, 0.25, 0.026, 0.029, grau], [0.2, 0.244, 0.015, 0.019, schnabel], [0.255, 0.23, 0.001, 0.001, schnabel]]);
    for (const [a, b] of [[-0.055, -0.018], [-0.018, 0.018], [0.018, 0.055]]) tri([a * 0.5, 0.14, -0.13], [b * 0.5, 0.14, -0.13], [(a + b) * 0.85, 0.125, a * b < 0 ? -0.33 : -0.3], dunkel);   // long fanned tail
    for (const s of [-1, 1]) { const vorn = [s * 0.062, 0.19, 0.06], oben = [s * 0.075, 0.17, -0.06], unten = [s * 0.068, 0.11, -0.03], spitze = [s * 0.04, 0.15, -0.22]; tri(vorn, unten, oben, dunkel, [0, 0, 0]); tri(oben, unten, spitze, dunkel, [0, 0, s]); }
  } else {
    raute([0, 0.13, -0.01], 0.075, 0.075, 0.15, grau);
    raute([0, 0.19, 0.085], 0.05, 0.085, 0.07, hals);
    raute([0, 0.25, 0.125], 0.04, 0.045, 0.05, grau);
    tri([-0.01, 0.255, 0.17], [0.01, 0.255, 0.17], [0, 0.245, 0.205], schnabel);
    tri([-0.05, 0.13, -0.12], [0.05, 0.13, -0.12], [0, 0.15, -0.26], dunkel);
    for (const s of [-1, 1]) tri([s * 0.07, 0.15, 0.06], [s * 0.07, 0.15, -0.1], [s * 0.1, 0.13, -0.16], dunkel, [0, 0, s]);
  }
  for (const s of [-1, 1]) tri([s * 0.015, 0.06, 0], [s * 0.035, 0.06, 0], [s * 0.025, 0, 0.02], schnabel);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aFluegel', new THREE.Float32BufferAttribute(F, 1)); g.computeVertexNormals(); if (rabe) rund(g); return g;
}

// corners at the same place share one normal: no facets
function rund(g) {
  const p = g.attributes.position, n = g.attributes.normal, S = new Map(), wo = (i) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(4)).join();
  for (let i = 0; i < p.count; i++) { const k = wo(i), v = S.get(k) || S.set(k, new THREE.Vector3()).get(k); v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i); }
  for (let i = 0; i < p.count; i++) { const v = S.get(wo(i)).clone().normalize(); n.setXYZ(i, v.x, v.y, v.z); }
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const TAUBENBILD = { name: 'tauben', anzahl: ANZAHL, schwarm: (n) => new Schwarm(n, PLAETZE, zufall(17), SITZE.slice(0, Math.floor(n / 3))), gross: 1.15, schlag: 26, toene: ['#ffffff', '#d9d4e6', '#c9b8a8', '#f4f2ee', '#b8bfd8'] };
const RABENBILD = { name: 'raben', anzahl: RABEN.anzahl, schwarm: (n) => new RabenSchwarm(n), gross: 1.7, schlag: 17, rabe: true, farben: ['#23212f', '#15131f', '#34386a', '#4b4a57'], toene: ['#ffffff', '#d8d8e8'] };
class Vogelbild {
  constructor(art, scene, stufe = 'hoch') {
    this.art = art; this.scene = scene; this.material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    // the wing tips swing out and beat while it flies (aSchlag: -1 … 1, 0 folded)
    this.material.onBeforeCompile = (s) => { s.vertexShader = 'attribute float aFluegel; attribute vec2 aSchlag;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n if (aFluegel != 0.0 && aSchlag.x > 0.0) { transformed.x = aFluegel * (0.07 + 0.27 * aSchlag.x); transformed.y += aSchlag.y * 0.2; transformed.z += 0.1; }'); };
    this.stufe = stufe;
  }
  set stufe(n) {
    const A = this.art.anzahl, anzahl = A[n] || A.hoch; if (this.netz && this.schwarm.v.length === anzahl) return;
    if (this.netz) { this.scene.remove(this.netz); this.netz.geometry.dispose(); this.netz.dispose(); }
    this.schwarm = this.art.schwarm(anzahl); const g = netz(this.art.farben, this.art.rabe); this.schlag = new THREE.InstancedBufferAttribute(new Float32Array(anzahl * 2), 2); g.setAttribute('aSchlag', this.schlag);
    this.netz = new THREE.InstancedMesh(g, this.material, anzahl); this.netz.name = this.art.name; this.netz.frustumCulled = false; this.scene.add(this.netz);
    const toene = this.art.toene; this.schwarm.v.forEach((v, i) => this.netz.setColorAt(i, new THREE.Color(toene[i % toene.length])));
  }
  schritt(dt, held, stoerer) {
    const S = this.schwarm; S.schritt(dt, held, stoerer);
    for (let i = 0; i < S.v.length; i++) {
      const v = S.v[i], fliegt = v.az === 'fliegt'; _e.set(fliegt ? -0.15 : (v.pick || 0) * 0.7, v.gier, 0); _q.setFromEuler(_e); _p.set(v.x, (v.sitz ?? BORD) + v.h, v.z);
      this.netz.setMatrixAt(i, _m.compose(_p, _q, _s.setScalar(this.art.gross))); this.schlag.setXY(i, fliegt ? 1 : 0, fliegt ? Math.sin(S.uhr * this.art.schlag + v.phase) : 0);
    }
    this.netz.instanceMatrix.needsUpdate = true; this.schlag.needsUpdate = true;
  }
}
export class Tauben extends Vogelbild { constructor(scene, stufe) { super(TAUBENBILD, scene, stufe); } }
export class Raben extends Vogelbild { constructor(scene, stufe) { super(RABENBILD, scene, stufe); } }
