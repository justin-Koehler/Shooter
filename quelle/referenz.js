// The reference scene of the look (doku/artbible.md, section 23): every kind of thing the game is made of stands together before Fire
// Station 9 under one light: Funke, Ori, Chalk, Patch, a Trooper, a Hollow, the engine, the elevated railway, a small tear in reality.
// Nothing gets a light or a shader of its own here, only so do the models show whether they belong to one world. Open with ?modus=referenz
//   1–9 views · S black figures · G greys · L sun / shade / light of the fracture · drag to look around · wheel nearer
// Figures come from the game's own loaders: a new model of a hero is here as soon as it is in the game.
import * as THREE from 'three';
import { alsObjekt, ladeGlb } from './modelle.js';
import { chalkModell } from './chalkfigur.js';
import { aegisFigur } from './aegisfigur.js';
import { Display } from './patchgesicht.js';
import { Figurenschatten } from './figurenschatten.js';
import { SKIZZE, SKIZZEZEIT } from './comic.js';
import { Papierriss } from './papierriss.js';

const G = Math.PI / 180, BODEN = 0.15;
// who stands where: place, turn (degrees, 0 = looks to +z), pose: joint -> turn on top of the resting pose
export const FIGUREN = {
  funke: { p: [32.3, 34.7], dreh: 176, hoch: 1.95 },
  ori: { p: [33.7, 35.3], dreh: 160, hoch: 1.9 },
  chalk: { p: [31.1, 35.2], dreh: 194, hoch: 1.85 },
  patch: { p: [34.6, 34.1], dreh: 150, hoch: 1.1, pose: { arm_l: [-0.5, 0.2, 2.2] }, gesicht: 'freude' },
  trooper: { p: [27.9, 37.0], dreh: 185, hoch: 1.9, gegner: true },
  drifter: { p: [29.5, 38.9], dreh: 172, hoch: 1.9, gegner: true },
};
// the tear: place of its middle, turn, radius in which the world is a drawing
export const RISS_ORT = { p: [28.7, 2.55, 41.2], dreh: 165, skizze: 4.4 };
// views: camera, point it looks at, opening angle; soft = blur behind the figures
export const ANSICHTEN = {
  alle: { von: [32.6, 1.25, 30.4], nach: [31.6, 2.2, 40], fov: 54 },
  helden: { von: [32.9, 1.3, 31.2], nach: [32.6, 1.3, 35], fov: 44, weich: 0.25 },
  riss: { von: [31.2, 1.5, 36.4], nach: [28.7, 2.6, 41], fov: 62 },
};
for (const [n, f] of Object.entries(FIGUREN)) { const w = f.dreh * G, h = f.hoch; ANSICHTEN[n] = { von: [f.p[0] + Math.sin(w - 0.3) * h * 1.75, BODEN + h * 0.62, f.p[1] + Math.cos(w - 0.3) * h * 1.75], nach: [f.p[0], BODEN + h * 0.52, f.p[1]], fov: 42, weich: 0.3 }; }
ANSICHTEN.ori.von = [32.9, BODEN + 1.2, 32.2]; Object.assign(ANSICHTEN.drifter, { nach: [29.5, 1.75, 38.9], fov: 58 });
export const LICHTER = ['sonne', 'schatten', 'riss'];

export class Referenz {
  constructor(scene, daten, { sonne, axt = null, hole = null }) {
    Object.assign(this, { daten, sonne, axt, hole, t: 0, ansicht: 'alle', licht: 'sonne', dreh: 0, kipp: 0, nah: 0, bereit: false, figuren: {}, stoffe: {}, ansichten: ANSICHTEN });
    const g = this.gruppe = new THREE.Group(); g.name = 'referenz'; scene.add(g);
    this.riss = new Papierriss(); this.riss.netz.position.set(...RISS_ORT.p); this.riss.netz.rotation.y = RISS_ORT.dreh * G; g.add(this.riss.netz);
    this.glut = new THREE.PointLight(0xa24bff, 0, 16, 1.4); this.glut.position.set(30.2, 2.6, 38.2); this.glut2 = new THREE.PointLight(0xff4fc0, 0, 12, 1.6); this.glut2.position.set(31.6, 1.2, 33.0); g.add(this.glut, this.glut2);   // the rift as the only lamp
    this.schwarz = new THREE.MeshBasicMaterial({ color: 0x050409 });
    this.fertig = this._lade();
  }
  _stoff(art) {
    if (this.stoffe[art]) return this.stoffe[art];
    if (art === 'display') return (this.stoffe[art] = (this.gesicht = new Display(THREE)).stoff);
    if (/^(leucht|licht|glimm)/.test(art)) return (this.stoffe[art] = new THREE.MeshBasicMaterial({ vertexColors: true }));
    const w = { scheibe: [0.1, 0.2], lack: [0.32, 0.1], panzer: [0.42, 0.15], metall: [0.3, 0.75], chrom: [0.15, 0.9], glas: [0.08, 0.2], gummi: [0.8, 0], stoff: [0.9, 0], matt: [0.85, 0] }[art.split('_')[0]] || [0.6, 0.05];
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: w[0], metalness: w[1] }); m.defines.COMIC_FIGUR = 1; m.defines.COMIC_GLATT = 1; if (art === 'bild') { m.color.setRGB(1.0, 0.95, 0.86); m.defines.COMIC_BUEHNE = 0.74; } return (this.stoffe[art] = m);
  }
  async _lade() {
    const D = this.daten, M = D.helden ? await ladeGlb(D.helden) : {}; const ori = this.hole && await this.hole('ori'); if (ori) M.held_ori = (await ladeGlb(ori)).held_ori; if (D.patch) M.held_patch = (await ladeGlb(D.patch)).held_patch; { const c = this.hole && await this.hole('chalk'); M.held_chalk = c ? (await ladeGlb(c)).held_chalk : chalkModell(); }
    for (const [n, f] of Object.entries(FIGUREN)) {
      if (!f.gegner && !M['held_' + n]) continue;
      const o = f.gegner ? aegisFigur(n) : alsObjekt(M['held_' + n], (a) => this._stoff(a)), w = f.dreh * G;
      o.position.set(f.p[0], BODEN, f.p[1]); o.rotation.y = f.gegner ? w - Math.PI / 2 : w;   // enemies look along +x
      o.traverse((x) => { if (x.isMesh) { x.frustumCulled = false; x.receiveShadow = true; x.userData.eigen = x.material; } });
      if (!f.gegner) for (const k in o.teil) { o.teil[k].userData.p0 = o.teil[k].position.clone(); o.teil[k].userData.q0 = o.teil[k].quaternion.clone(); }
      else o.userData.g = { a: {}, nr: n === 'trooper' ? 3 : 1, gang: 0, tempo: 0, az: 'wache', k: { vy: 0 } };
      this.gruppe.add(o); this.figuren[n] = o; (this.schatten || (this.schatten = [])).push([new Figurenschatten(this.gruppe, this.sonne), o]);
    }
    this.bereit = true;
  }
  silhouette(an) { this.schwarzAn = an; for (const o of Object.values(this.figuren)) o.traverse((x) => { if (x.isMesh) x.material = an ? this.schwarz : x.userData.eigen; }); }
  zeige(n) { if (ANSICHTEN[n]) { this.ansicht = n; this.dreh = this.kipp = this.nah = 0; } }
  taste(k) {
    const i = '123456789'.indexOf(k), N = Object.keys(ANSICHTEN); if (i >= 0 && N[i]) this.zeige(N[i]);
    else if (k === 's') this.silhouette(!this.schwarzAn); else if (k === 'g') document.getElementById('bild').style.filter = (this.grau = !this.grau) ? 'grayscale(1)' : '';
    else if (k === 'l') this.licht = LICHTER[(LICHTER.indexOf(this.licht) + 1) % 3];
  }
  schritt(dt, renderer, himmel) {
    if (!this.bereit) return; const t = (this.t += dt);
    // each breathes and looks about in his own rhythm
    let i = 0; for (const [n, o] of Object.entries(this.figuren)) {
      const f = FIGUREN[n], ph = i++ * 1.7;
      if (f.gegner) { o.position.y = BODEN; o.userData.pose(o.userData.g, { feuer: 0, a: {} }, dt || 0.016); continue; }
      if (o.leben) { o.leben.schritt(dt || 0.016, { menue: false, tempo: 0, luft: false }); continue; }   // painted figures move themselves
      const T = o.teil, d = (k, x, y = 0, z = 0) => { if (T[k]) T[k].quaternion.multiply(_q.setFromEuler(_e.set(x, y, z))); };
      for (const k in T) { T[k].position.copy(T[k].userData.p0); T[k].quaternion.copy(T[k].userData.q0); }
      for (const [k, w] of Object.entries(f.pose || {})) d(k, ...w);
      const a = Math.sin(t * 1.7 + ph); d('rumpf', 0.012 * a, 0.03 * Math.sin(t * 0.4 + ph)); d('kopf', -0.01 * a, 0.12 * Math.sin(t * 0.37 + ph) * Math.sin(t * 0.13 + ph)); d('arm_l', 0.015 * a); d('arm_r', 0.012 * a); d('antenne', 0, 0, 0.12 * Math.sin(t * 2.1));
    }
    if (this.gesicht) this.gesicht.zeige(FIGUREN.patch.gesicht, t, dt);
    SKIZZE.x = RISS_ORT.p[0]; SKIZZE.y = RISS_ORT.p[1]; SKIZZE.z = RISS_ORT.p[2]; SKIZZE.w = RISS_ORT.skizze + 0.12 * Math.sin(t * 0.6); SKIZZEZEIT.value = t; this.riss.schritt(t);
    // light: the city's own sun; "schatten" and "riss" show the figures without it
    if (himmel.licht) himmel.licht[0] = this.licht === 'sonne' ? 1 : 0.07; const gl = this.licht === 'riss' ? 1 : 0; this.glut.intensity = gl * (46 + 6 * Math.sin(t * 2.3)); this.glut2.intensity = gl * 9;
    for (const [s, o] of this.schatten) { s.netz.visible = this.licht === 'sonne'; if (s.netz.visible) s.schritt(renderer, o, BODEN, this.sonne); }
  }
  kamera(k) {
    const A = ANSICHTEN[this.ansicht], n = _v.set(...A.nach); _a.set(...A.von).sub(n); const l = _a.length() * (1 - 0.6 * this.nah);
    _s.setFromVector3(_a); _s.theta += this.dreh; _s.phi = Math.max(0.01, Math.min(1.62, _s.phi + this.kipp)); _s.radius = l; k.position.setFromSpherical(_s).add(n); k.rotation.set(0, 0, 0); k.lookAt(n);
    if (k.fov !== A.fov) { k.fov = A.fov; k.updateProjectionMatrix(); } this.weich = A.weich || 0; this.weit = l;
  }
}
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _a = new THREE.Vector3(), _s = new THREE.Spherical();
