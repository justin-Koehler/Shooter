// A train of Line A is felt, not only seen (Justin, visual overhaul section 13): the street under it trembles a little,
// dust trickles from under the deck and the pigeons on the steel flutter up. Rules: beben() and the constants; picture: one cloud of points.
import * as THREE from 'three';
import { HB } from './brooklynplan.js';

export const ZUG = { weit: 18, voll: 8, kamera: 0.45, staub: 35, n: 60 };   // metres the tremor reaches, speed of full force, strength for spieler.beben

// 0..1: how hard a car that runs with v shakes the ground at d metres beside it
export const beben = (d, v) => Math.max(0, 1 - d / ZUG.weit) * Math.min(1, v / ZUG.voll);

export class Zugbeben {
  constructor(scene, zufall = Math.random) {
    this.r = zufall; this.rest = 0; this.i = 0; this.leben = new Float32Array(ZUG.n); this.v = new Float32Array(ZUG.n);
    const g = new THREE.BufferGeometry(); this.pos = new THREE.BufferAttribute(new Float32Array(ZUG.n * 3).fill(-99), 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.pos);
    this.netz = new THREE.Points(g, new THREE.PointsMaterial({ color: '#d6bc98', size: 0.07, transparent: true, opacity: 0.85, depthWrite: false })); this.netz.name = 'zug_staub'; this.netz.frustumCulled = false; this.netz.visible = false; scene.add(this.netz);
  }
  // bahn: Hochbahn; auge: camera; k: the player's body or null; mit: riding a train; spieler, tauben: may be shaken
  schritt(dt, { bahn, auge, k = null, mit = false, spieler = null, tauben = null, stufe = 'hoch' }) {
    let stark = 0;
    if (bahn.dienst && !bahn.steht) for (const z of bahn.zuege) {
      if (z.v < 1) continue;
      for (const w of z.wagen) {
        tauben?.ruckeln(w.x, w.z, 8);
        if (k && !mit && k.y < HB.unten) stark = Math.max(stark, beben(Math.hypot(w.x - k.x, w.z - k.z), z.v));
        if (stufe !== 'kartoffel' && Math.hypot(w.x - auge.x, w.z - auge.z) < ZUG.staub && (this.rest += dt * 14 * Math.min(1, z.v / ZUG.voll)) >= 1) { this.rest--; this._korn(w); }
      }
    }
    if (stark > 0 && spieler?.wackeln) spieler.beben = Math.max(spieler.beben, ZUG.kamera * stark);
    this._fallen(dt);
  }
  // a grain lets go somewhere under the car
  _korn(w) {
    const i = this.i = (this.i + 1) % ZUG.n, u = (this.r() - 0.5) * 12, q = (this.r() - 0.5) * 5, c = Math.cos(w.a), s = Math.sin(w.a);
    this.pos.setXYZ(i, w.x + u * c - q * s, HB.unten - 0.1, w.z + u * s + q * c); this.leben[i] = 2; this.v[i] = 0;
  }
  _fallen(dt) {
    let an = false;
    for (let i = 0; i < ZUG.n; i++) {
      if (this.leben[i] <= 0) continue;
      this.leben[i] -= dt; this.v[i] = Math.min(3, this.v[i] + 5 * dt);   // dust, not stones: the air holds it
      const y = this.pos.getY(i) - this.v[i] * dt; if (y < 0.1 || this.leben[i] <= 0) { this.leben[i] = 0; this.pos.setY(i, -99); } else { this.pos.setY(i, y); an = true; }
    }
    if (an || this.netz.visible) this.pos.needsUpdate = true; this.netz.visible = an;
  }
}
