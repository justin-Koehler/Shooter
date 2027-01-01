// The other players in a shared world: one pose track and one figure each, and the rift they step out of.
// Every guest talks to the host only; the host passes poses on (with 'wer', the guest's number). The host itself is 'wirt'.
import * as THREE from 'three';
import { Partnerbild } from './partnerbild.js';
import { Nachlauf } from './netz.js';

export const ANKUNFT = 1.6;   // seconds: crack opens, the hero steps out, it shuts

// A place beside (x, y, z) that is free: no box around it, no wall between, ground under the feet, no enemy close.
export function freierPlatz(raum, x, y, z, gegner = [], nr = 0) {
  for (const r of [2.4, 3.6, 5, 1.4]) for (let i = 0; i < 8; i++) {
    const w = (i + nr * 3) * Math.PI / 4, px = x + Math.cos(w) * r, pz = z + Math.sin(w) * r;
    if ([0.4, 1, 1.7].some((h) => raum.innen(px, y + h, pz, raum.mobil.flatMap((m) => m.teile)))) continue;
    if (!raum.sicht(x, y + 1.2, z, px, y + 1.2, pz)) continue;
    if (!raum.strahl(px, y + 1, pz, 0, -1, 0, 1.6) && Math.abs(raum.grund(px, pz) - y) > 0.6) continue;   // a roof edge: nothing below
    if (gegner.some((g) => Math.hypot(g.k.x - px, g.k.z - pz) < 8)) continue;
    return { x: px, y, z: pz };
  }
  return { x, y, z };
}

// A thin glowing crack in the air, shards that drift up, a short flash at the end.
class Riss {
  constructor(scene, p) {
    this.scene = scene; this.t = 0; this.g = new THREE.Group(); this.g.position.set(p.x, p.y, p.z); this.g.rotation.y = p.gier || 0;
    const licht = (f) => new THREE.MeshBasicMaterial({ color: f, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    const zack = [[0, 0.1], [0.12, 0.55], [-0.08, 0.95], [0.1, 1.35], [-0.1, 1.75], [0.03, 2.2]];
    const linie = (breit) => { const v = []; for (let i = 0; i < zack.length - 1; i++) { const [a, b] = [zack[i], zack[i + 1]], ba = i ? breit : 0, bb = i < zack.length - 2 ? breit : 0; v.push(a[0] - ba, a[1], 0, a[0] + ba, a[1], 0, b[0] + bb, b[1], 0, a[0] - ba, a[1], 0, b[0] + bb, b[1], 0, b[0] - bb, b[1], 0); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return q; };
    this.kern = new THREE.Mesh(linie(0.025), licht(0xfff1c9)); this.saum = new THREE.Mesh(linie(0.11), licht(0x2fd6c8));
    const scherbe = new THREE.TetrahedronGeometry(0.045);
    this.teile = Array.from({ length: 18 }, (_, i) => { const m = new THREE.Mesh(scherbe, licht(i % 3 ? 0x2fd6c8 : 0xffd36b)); const w = i * 2.4; m.userData = { x: Math.cos(w) * (0.25 + (i % 5) * 0.13), z: Math.sin(w) * 0.35, y: (i * 0.37) % 1.6, v: 0.4 + (i % 4) * 0.25 }; this.g.add(m); return m; });
    this.g.add(this.saum, this.kern); scene.add(this.g);
  }
  // false once it is over
  schritt(dt) {
    const t = (this.t += dt) / ANKUNFT;
    const auf = t < 0.35 ? t / 0.35 : t < 0.75 ? 1 : Math.max(0, (1 - t) / 0.25);
    const stoss = Math.max(0, 1 - Math.abs(t - 0.5) / 0.15);   // the moment the surface breaks
    this.kern.scale.set(1 + stoss * 5, 0.3 + auf * 0.7, 1); this.saum.scale.set(0.4 + auf + stoss * 4, 0.3 + auf * 0.7, 1);
    this.kern.material.opacity = auf; this.saum.material.opacity = auf * 0.55;
    for (const m of this.teile) { const d = m.userData; m.position.set(d.x, d.y + d.v * this.t, d.z); m.rotation.x += dt * 3; m.rotation.y += dt * 2; m.material.opacity = Math.max(auf, 0.2 * (1 - t)); }
    return t < 1;
  }
  weg() { this.scene.remove(this.g); this.g.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }
}

export class Mitspieler {
  constructor(scene, mehr) { this.scene = scene; this.mehr = mehr; this.leute = new Map(); this.frei = []; this.risse = []; this.modelle = null; this.stoff = null; this.hole = null; }
  nutzeModelle(modelle, stoff) { this.modelle = modelle; this.stoff = stoff; for (const l of [...this.leute.values()].map((p) => p.bild).concat(this.frei)) l.nutzeModelle(modelle, stoff); }
  // a pose arrived; returns true when this player is new
  pose(id, p, jetzt) {
    let l = this.leute.get(id);
    const neu = !l;
    if (neu) {
      const bild = this.frei.pop() || Object.assign(new Partnerbild(this.scene), this.mehr, { hole: this.hole });
      if (this.modelle) bild.nutzeModelle(this.modelle, this.stoff);
      this.leute.set(id, l = { bild, spur: new Nachlauf(0.1), zuletzt: 0, seit: jetzt });
      this.riss(p);
    }
    l.zuletzt = jetzt; l.spur.dazu(jetzt, p);
    return neu;
  }
  riss(p) { this.risse.push(new Riss(this.scene, p)); }
  // the one the fight code knows: the host for a guest, the first guest for the host
  haupt() { return this.leute.get('wirt') || this.leute.values().next().value || null; }
  hauptId() { return this.leute.has('wirt') ? 'wirt' : this.leute.keys().next().value; }
  weg(id) { const l = this.leute.get(id); if (!l) return; l.bild.zeige(null, 0); this.frei.push(l.bild); this.leute.delete(id); }
  leeren() { for (const id of [...this.leute.keys()]) this.weg(id); for (const r of this.risse) r.weg(); this.risse.length = 0; }
  // every frame
  zeige(sichtbar, jetzt, dt) {
    for (const l of this.leute.values()) {
      const da = sichtbar && jetzt - l.zuletzt < 1.5 && jetzt - l.seit > ANKUNFT * 0.5;   // steps out when the crack is open
      l.bild.zeige(da ? l.spur.bei(jetzt) : null, dt);
    }
    this.risse = this.risse.filter((r) => { const an = r.schritt(dt); if (!an) r.weg(); return an; });
  }
}
