// Changing the hero in the open world (Justin's section 7): the camera rises over Brooklyn, crosses the city and comes down at the place
// where the other one is right now, in the middle of a small scene of his own; then you are him.
import * as THREE from 'three';
import { HELDENORTE } from './offenplan.js';
import { TAETIG, nahe, waehle, blickfrei } from './heldenalltag.js';

const weich = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, HOCH = 1.15, DAUER = 4.6, HINEIN = 0.8;
const TIEF = { training: 0.75, falten: 0.45, boden: 0.5, schlauch: 0.3 };   // scenes close to the ground: look lower
export function wohin(held, ort, r = Math.random) { const L = HELDENORTE.filter((h) => h.held === held), fern = L.filter((h) => Math.hypot(h.ort[0] - ort[0], h.ort[1] - ort[1]) > 25); const Q = fern.length ? fern : L; return Q[Math.floor(r() * Q.length)] || null; }
// Where the other one is: near the spot where you left him, doing something; never left yet: one of his places in the city.
export function ziel(held, ort, stand, raum, zuletzt, r = Math.random) {
  const da = stand?.helden?.[held], liste = TAETIG[held] || [];
  if (da) { const [x, z, y] = nahe(raum, da, r), [szene, satz] = waehle(liste, zuletzt, r); return { held, ort: [x, z], hoehe: y, szene, satz, dreh: blickfrei(raum, [x, z, y], r), frei: true }; }
  const h = wohin(held, ort, r); if (!h || !liste.length) return h;
  const [szene, satz] = waehle([[h.szene, h.satz], ...liste], zuletzt, r); return { ...h, szene, satz };
}

export class Heldenwechsel {
  // d: { kamera, bild (Offenbild), boden, raum, stand() (saved game), da(h): the hero is there, ende(h) }
  constructor(d) { this.d = d; this.l = null; this.a = new THREE.Vector3(); this.b = new THREE.Vector3(); this.qa = new THREE.Quaternion(); this.qb = new THREE.Quaternion(); this.hilf = new THREE.PerspectiveCamera(); this.zuletzt = {}; }
  get an() { return !!this.l; }
  starte(held, ort, wo = null) {
    const h = wo || ziel(held, ort, this.d.stand(), this.d.raum, this.zuletzt[held]); if (!h) return false; this.zuletzt[held] = h.szene; const K = this.d.kamera, [x, z] = h.ort, y = h.hoehe ?? this.d.boden(x, z);
    this.l = { h, t: 0, von: K.position.clone(), dreh: K.quaternion.clone(), y, weg: Math.hypot(x - K.position.x, z - K.position.z), da: false }; this.l.flug = 1 + Math.min(1.9, this.l.weg / 170);
    const s = this.szeneOrt(h, y, 0); this.zielOrt = s.p; this.hilf.position.copy(s.p); this.hilf.lookAt(s.b); this.zielDreh = this.hilf.quaternion.clone(); return true;
  }
  // camera in front of him, a bit to the side, slowly circling; closer if a wall is in the way
  szeneOrt(h, y, t) {
    const w = (h.dreh || 0) + (h.szene === 'wand' ? 2.45 : h.szene === 'training' ? 1.6 : 0.75) - t * 0.1, [x, z] = h.ort, tief = TIEF[h.szene] || 0;
    const d = h.szene === 'wand' || h.szene === 'drache' ? 3.5 : 2.9, b = new THREE.Vector3(x, y + 1.15 - tief, z + (h.szene === 'wand' ? 0.35 : 0)), p = new THREE.Vector3(x + Math.sin(w) * d, y + 1.65 - tief * 0.5, z + Math.cos(w) * d), r = p.clone().sub(b), l = r.length(); r.divideScalar(l);
    const wand = this.d.raum.strahl(b.x, b.y, b.z, r.x, r.y, r.z, l)?.t; if (wand !== undefined && h.szene !== 'wand') p.copy(b).addScaledVector(r, Math.max(1.1, wand - 0.25)); return { p, b };
  }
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
    if (t < DAUER) {
      const s = this.szeneOrt(L.h, L.y, t); K.position.copy(s.p); K.lookAt(s.b);
      const f = weich((t - DAUER + HINEIN) / HINEIN); if (f > 0) { const a = this.d.auge(); K.position.lerp(a.p, f); K.quaternion.slerp(a.q, f); if (L.szene) L.szene.fig.visible = K.position.distanceTo(a.p) > 1.1; }
      return;
    }
    if (L.szene) L.szene.fig.visible = false; const h = L.h; this.l = null; this.d.ende(h);
  }
}
