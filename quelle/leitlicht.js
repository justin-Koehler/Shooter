// Lantern guidance (picture): street lamps along the route to the next target come on one after another
// in lantern yellow – a glowing head and a pool of light on the ground. The route itself comes from leitweg.js.
import * as THREE from 'three';
import { leitweg, lampenAmWeg, wegStand } from './leitweg.js';

const GELB = new THREE.Color(1.0, 0.8, 0.32);
const KUGEL = new THREE.SphereGeometry(0.32, 10, 8);
const MAST = new THREE.CylinderGeometry(0.09, 0.12, 1, 6).translate(0, 0.5, 0);
const MASTSTOFF = new THREE.MeshLambertMaterial({ color: 0x2b2d31 });
const MAX = 40, VOR = 10, HINTER = 12, TAKT = 0.35;

function glutTextur() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), v = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(0.18, 'rgba(255,240,200,0.9)'); v.addColorStop(0.5, 'rgba(255,200,90,0.25)'); v.addColorStop(1, 'rgba(255,180,60,0)');
  g.fillStyle = v; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// switching on: a short flicker, then up to full brightness
export const flackern = (t) => (t < 0 ? 0 : t < 0.07 ? 0.8 : t < 0.15 ? 0.15 : t < 0.45 ? 0.5 + (t - 0.15) / 0.3 * 0.5 : 1);

export class Leitlicht {
  // lichter: street lamps [{x,y,z}], ziel: waypoint function (pfad.naechstesZiel)
  constructor(scene, lichter, ziel) {
    this.lichter = lichter; this.ziel = ziel;
    this.gruppe = new THREE.Group(); this.gruppe.name = 'leitlicht'; scene.add(this.gruppe);
    const tex = glutTextur(), kreis = new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2);
    this.pool = [];
    for (let i = 0; i < MAX; i++) {
      const kopf = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: GELB, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      kopf.scale.set(4.5, 4.5, 1);
      // the lamp itself: a small bright core that reads even against an evening sky
      const kern = new THREE.Mesh(KUGEL, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 0.7), transparent: true, toneMapped: false }));
      const pfuetze = new THREE.Mesh(kreis, new THREE.MeshBasicMaterial({ map: tex, color: GELB, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      pfuetze.scale.setScalar(5.5); pfuetze.renderOrder = 2;
      const mast = new THREE.Mesh(MAST, MASTSTOFF);   // the greybox lamps have no post of their own
      kopf.visible = pfuetze.visible = kern.visible = mast.visible = false;
      this.gruppe.add(kopf, pfuetze, kern, mast);
      this.pool.push({ kopf, pfuetze, kern, mast, hell: 0, t0: null });
    }
    this.weg = null; this.lampen = []; this.nach = null; this.zeit = 0; this.letzter = 0;
  }

  // a new target (or null): build the route from 'von'
  setze(nach, von, radius = 8) {
    this.nach = nach ? { x: nach[0], z: nach[1] } : null;
    for (const p of this.pool) p.t0 = null;
    if (!this.nach) { this.weg = null; this.lampen = []; return; }
    this.weg = leitweg(von, this.nach, this.ziel, radius);
    this.lampen = lampenAmWeg(this.weg, this.lichter, 9, 18).slice(0, MAX);
    this.lampen.forEach((l, i) => { const p = this.pool[i]; p.kopf.position.set(l.x, l.y, l.z); p.kern.position.set(l.x, l.y, l.z); p.mast.position.set(l.x, 0, l.z); p.mast.scale.set(1, l.y - 0.3, 1); p.pfuetze.position.set(l.x, 0.09, l.z); p.hell = 0; });
    this.letzter = this.zeit;
  }

  aus() { this.setze(null); }

  // an: guidance wanted right now (no fight close by); p: player position
  schritt(dt, p, an = true) {
    this.zeit += dt;
    let ps = -Infinity;
    if (this.weg && an) {
      const st = wegStand(this.weg, p);
      // strayed far from the route: route again from here
      if (st.d > 22) { this.setze([this.nach.x, this.nach.z], p); return; }
      ps = st.s;
    }
    let vorne = 0;
    for (let i = 0; i < MAX; i++) {
      const P = this.pool[i], l = this.lampen[i];
      let ziel = 0;
      if (l && an && this.weg && l.s >= ps - HINTER && vorne < VOR) {
        if (l.s >= ps) vorne++;
        // each lamp comes on one beat after the one before it
        if (P.t0 === null) { P.t0 = Math.max(this.zeit, this.letzter + TAKT); this.letzter = P.t0; }
        ziel = flackern(this.zeit - P.t0);
        P.hell = ziel;
      } else {
        if (!l || !an) P.t0 = null;
        P.hell = Math.max(0, P.hell - dt * 2.5);
      }
      const h = P.hell;
      P.kopf.visible = P.pfuetze.visible = P.kern.visible = P.mast.visible = h > 0.01;
      P.kopf.material.opacity = h; P.kern.material.opacity = h; P.pfuetze.material.opacity = h * 0.7;
    }
  }
}
