// What stands in the world only for a while: the boxes and the ghost train of the Infinity bosses, and for the train fight of the story
// the trains on Brooklyn's elevated railway. Boxes are real for bodies, rounds and sight (kollision.js). At most KASTEN_MAX boxes at once.
import * as THREE from 'three';

import { Bahn, fahre, bruecke, BRUECKE, DACH } from './fracturezug.js';
import { Riss } from './fracturestuecke.js';

export const KASTEN_MAX = 48;

export class Kulisse {
  constructor(scene, raum, gefecht) {
    this.raum = raum; this.gefecht = gefecht; this.gruppe = new THREE.Group(); scene.add(this.gruppe); this.liste = [];
    this.wuerfel = new THREE.BoxGeometry(1, 1, 1); this.stoffe = {}; this.zug = null; this.gleis = []; this.risse = []; this.zuege = []; this.stehend = []; this.t = 0;
  }
  _stoff(f, glut) { const k = f + (glut ? 'g' : ''); return this.stoffe[k] || (this.stoffe[k] = glut ? new THREE.MeshBasicMaterial({ color: f, toneMapped: false, transparent: true, opacity: 0.85 }) : new THREE.MeshStandardMaterial({ color: f, roughness: 0.75, metalness: 0.1 })); }
  _netz(x0, x1, y0, y1, z0, z1, f, glut) { const n = new THREE.Mesh(this.wuerfel, this._stoff(f, glut)); n.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); n.scale.set(x1 - x0, Math.max(0.01, y1 - y0), z1 - z0); n.castShadow = n.receiveShadow = !glut; this.gruppe.add(n); return n; }
  // a box of w × d × h metres on height y. deko: only a picture
  kasten(x, y, z, w, h, d, { farbe = 0x5b6b8c, art = 'stahl', glut = false, deko = false, rand = 0 } = {}) {
    if (this.liste.length >= KASTEN_MAX) this.weg(this.liste[0]);
    const b = { x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2, art, aus: deko, x, z, h };
    b.netz = this._netz(b.x0, b.x1, b.y0, b.y1, b.z0, b.z1, farbe, glut);
    if (rand) { b.rand = this._netz(b.x0 - 0.05, b.x1 + 0.05, b.y1 - 0.2, b.y1 - 0.03, b.z0 - 0.05, b.z1 + 0.05, rand, true); }
    if (!deko) this.raum.dazu(b);
    this.liste.push(b); return b;
  }
  hebe(b, h) { b.y1 = b.y0 + Math.max(0.02, h); b.aus = h < 0.25; b.netz.scale.y = b.y1 - b.y0; b.netz.position.y = (b.y0 + b.y1) / 2; if (b.rand) b.rand.position.y = b.y1 - 0.12; }
  weg(b) { const i = this.liste.indexOf(b); if (i >= 0) this.liste.splice(i, 1); b.aus = true; this.raum.raus(b); this.gruppe.remove(b.netz); if (b.rand) this.gruppe.remove(b.rand); if (b.zier) this.gruppe.remove(b.zier); }

  // --- a ghostly freight train that crosses the arena. achse 'x' or 'z'; quer: position across; it can be stood on
  gleise(achse, quer, mitte, an, f = 0xffc53d) {
    for (const g of this.gleis) this.gruppe.remove(g); this.gleis = [];
    if (an) for (const s of [-1.1, 1.1]) this.gleis.push(achse === 'x' ? this._netz(mitte - 46, mitte + 46, 0.05, 0.13, quer + s - 0.12, quer + s + 0.12, f, true) : this._netz(quer + s - 0.12, quer + s + 0.12, 0.05, 0.13, mitte - 46, mitte + 46, f, true));
  }
  zugAn(achse, quer, mitte, richtung) {
    this.zugWeg(); const Z = this.zug = { achse, quer, mitte, s: mitte - richtung * 62, richtung, wagen: [], v: 0 };
    for (let i = 0; i < 4; i++) {
      const n = new THREE.Group(), t = (w, h, d, y, f, g) => { const q = new THREE.Mesh(this.wuerfel, this._stoff(f, g)); q.scale.set(w, h, d); q.position.y = y; n.add(q); };
      t(9.4, 1.35, 3, 1.05, i ? 0x35528f : 0xd8352a); t(9.5, 0.12, 3.1, 1.76, 0xffc53d, true); t(9, 0.35, 2.6, 0.3, 0x151b2b); if (!i) { t(1.4, 1.1, 2.4, 2.35, 0x8f2018); t(0.2, 0.5, 1.9, 1.1, 0xfff1b8, true); n.children[4].position.x = 4.8 * richtung; n.children[3].position.x = 3.6 * richtung; }
      if (achse === 'z') n.rotation.y = -Math.PI / 2; this.gruppe.add(n); Z.wagen.push({ netz: n, b: { x0: 0, x1: 0, y0: 0, y1: 1.8, z0: 0, z1: 0, art: 'stahl' } });
    }
    this.gefecht.mobil = Z.wagen.map((w) => w.b); this.zugSchritt(0, 0); return Z;
  }
  // moves the train by v; k: the player, carried along on the roof. Returns true when it runs into k
  zugSchritt(dt, v, k = null) {
    const Z = this.zug; if (!Z) return false; const weg = v * dt * Z.richtung; let traf = false;
    if (k) for (const { b } of Z.wagen) if (k.boden && Math.abs(k.y - b.y1) < 0.25 && k.x > b.x0 - 0.3 && k.x < b.x1 + 0.3 && k.z > b.z0 - 0.3 && k.z < b.z1 + 0.3) { if (Math.abs(Z.s + weg - Z.mitte) > 40 && v > 10) k.vy = Math.max(k.vy, 8); else if (Z.achse === 'x') k.x += weg; else k.z += weg; break; }   // at the edge of the arena it throws you off
    Z.s += weg;
    Z.wagen.forEach((w, i) => {
      const m = Z.s - Z.richtung * i * 10, b = w.b; if (Z.achse === 'x') { b.x0 = m - 4.7; b.x1 = m + 4.7; b.z0 = Z.quer - 1.5; b.z1 = Z.quer + 1.5; } else { b.z0 = m - 4.7; b.z1 = m + 4.7; b.x0 = Z.quer - 1.5; b.x1 = Z.quer + 1.5; }
      w.netz.position.set((b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2);
      if (k && k.y < b.y1 - 0.5 && k.x > b.x0 - 0.5 && k.x < b.x1 + 0.5 && k.z > b.z0 - 0.5 && k.z < b.z1 + 0.5) traf = true;
    });
    return traf;
  }
  zugWeg() { if (!this.zug) return; for (const w of this.zug.wagen) this.gruppe.remove(w.netz); this.zug = null; this.gefecht.mobil = []; }

  // --- the rift (fracturestuecke.js)
  riss(x, y, z, r, w = 0) { const R = new Riss(1 + this.risse.length); R.o.position.set(x, y, z); R.o.rotation.set(0.9, w, 0, 'YXZ'); R.o.scale.setScalar(r); this.gruppe.add(R.o); this.risse.push(R); return R; }
  // once a frame: the rifts glow
  leben(dt) { this.t += dt; for (const R of this.risse) R.schritt(this.t); }

  // --- the trains on the elevated railway (fracturezug.js); the first one is the player's
  bahnAn(linie, s, arten, o = {}) {
    const b = new Bahn(linie, s, arten, this.gruppe); Object.assign(b, { von: o.von, bis: o.bis, v: o.v || 0 }); b.stelle(0); this.zuege.push(b); this._mobil();
    return b;
  }
  _mobil() { this.gefecht.mobil = this.zuege.flatMap((b) => b.kaesten()); }
  bahnWeg(b = null) { for (const q of b ? [b] : [...this.zuege]) { q.weg(); this.zuege.splice(this.zuege.indexOf(q), 1); } this._mobil(); }
  fahre(dt, koerper) { fahre(this.zuege, dt, koerper); }
  bahnPunkt(linie, s) { const l = Bahn.prototype._lage.call({ linie, _aufLinie: Bahn.prototype._aufLinie }, s); return { x: l.x, y: DACH, z: l.z, w: l.w }; }
  bruecke(b, s) { const p = this.bahnPunkt(b.linie, s); p.y = DACH + BRUECKE; p.netz = bruecke(this.gruppe, p); this.stehend.push(p.netz); return p; }
  leeren() { for (const R of this.risse) this.gruppe.remove(R.o); this.risse = []; for (const b of [...this.liste]) this.weg(b); this.zugWeg(); this.bahnWeg(); for (const n of this.stehend) this.gruppe.remove(n); this.stehend = []; this.gleise('x', 0, 0, false); }
}
