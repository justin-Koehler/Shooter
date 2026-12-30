// Changing the hero in the open world (Justin's section 7): the camera rises over Brooklyn, crosses the city and comes down at the place
// where the other one is right now, in the middle of a small scene of his own; then you are him.
import * as THREE from 'three';
import { HELDENORTE } from './offenplan.js';

const weich = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, HOCH = 1.15, DAUER = 4.6;
export function wohin(held, ort, r = Math.random) { const L = HELDENORTE.filter((h) => h.held === held), fern = L.filter((h) => Math.hypot(h.ort[0] - ort[0], h.ort[1] - ort[1]) > 25); const Q = fern.length ? fern : L; return Q[Math.floor(r() * Q.length)] || null; }

export class Heldenwechsel {
  // d: { kamera, bild (Offenbild), boden, da(h): the hero is there, ende(h) }
  constructor(d) { this.d = d; this.l = null; this.a = new THREE.Vector3(); this.b = new THREE.Vector3(); this.qa = new THREE.Quaternion(); this.qb = new THREE.Quaternion(); this.hilf = new THREE.PerspectiveCamera(); }
  get an() { return !!this.l; }
  starte(held, ort, wo = null) {
    const h = wo || wohin(held, ort); if (!h) return false; const K = this.d.kamera, [x, z] = h.ort, y = this.d.boden(x, z);
    this.l = { h, t: 0, von: K.position.clone(), dreh: K.quaternion.clone(), y, weg: Math.hypot(x - K.position.x, z - K.position.z), da: false }; this.l.flug = 1 + Math.min(1.9, this.l.weg / 170);
    const s = this.szeneOrt(h, y, 0); this.zielOrt = s.p; this.hilf.position.copy(s.p); this.hilf.lookAt(s.b); this.zielDreh = this.hilf.quaternion.clone(); return true;
  }
  szeneOrt(h, y, t) { const w = (h.szene === 'wand' ? 2.45 : 0.75) - t * 0.1,  [x, z] = h.ort; return { p: new THREE.Vector3(x + Math.sin(w) * 3.5, y + 1.65, z + Math.cos(w) * 3.5), b: new THREE.Vector3(x, y + 1.15, z + 0.35) }; }
  weiter() { const L = this.l; if (L && L.da) L.t = Math.max(L.t, L.ab + DAUER); }
  schritt(dt) {
    const L = this.l; if (!L) return; const K = this.d.kamera; L.t += dt; const [x, z] = L.h.ort, hoch = Math.min(125, 62 + L.weg * 0.25), t1 = HOCH, t2 = t1 + L.flug, t3 = t2 + 1.35;
    if (L.t < t3) {
      const f = weich((L.t - t1 * 0.55) / (t3 - 0.75 - t1 * 0.55)), h = L.t < t2 ? weich(L.t / t1) : 1 - weich((L.t - t2) / 1.35), auf = L.t < t2 ? L.von.y : this.zielOrt.y;
      K.position.set(L.von.x + (this.zielOrt.x - L.von.x) * f, auf + (hoch - auf) * h, L.von.z + (this.zielOrt.z - L.von.z) * f);
      this.hilf.up.set(0, 0, -1); this.hilf.position.copy(K.position); this.hilf.lookAt(K.position.x, 0, K.position.z - 6); this.qb.copy(this.hilf.quaternion);
      if (L.t < t2) K.quaternion.copy(this.qa.copy(L.dreh).slerp(this.qb, weich(L.t / t1))); else K.quaternion.copy(this.qb.slerp(this.zielDreh, weich((L.t - t2) / 1.2)));
      if (!L.bau && L.t > t2 - 0.5) { L.bau = true; L.szene = this.d.bild.szene(L.h); }
      return;
    }
    if (!L.da) { L.da = true; L.ab = L.t; this.d.da(L.h); }
    const t = L.t - L.ab; if (L.szene) L.szene.lauf(t);
    if (t < DAUER) { const s = this.szeneOrt(L.h, L.y, t); K.position.copy(s.p); K.lookAt(s.b); return; }
    if (L.szene) L.szene.fig.visible = false; const h = L.h; this.l = null; this.d.ende(h);
  }
}
