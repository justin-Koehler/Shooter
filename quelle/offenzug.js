// The train fight of FRACTURE (infinity_zug.js) inside a story mission (Justin, 30 Dec: it has to be in the first 20 minutes).
// Same rules and train as in Infinity: fight along the roofs, slide under the low bridges, no Impossible Line.
// Clearing the roofs does not win it: the daughter sits in a locked pod on the front car, and only the axe opens it.
import { zugRaum } from './infinity_zug.js';

export class Zugkampf {
  constructor(d, bild) {
    this.aus = false; this.M = {}; this.bild = bild; this.tochter = null; this.frei = null; this.uhr = 0;
    this.L = { d, P: { welle: 2, linieWar: true }, A: d.anzeige, K: d.klang, neu: (a, x, z) => d.gefecht.setze(a, x, z), _scherben() {}, _geschafft: () => { this._suche(); } };
    zugRaum.start(this.L, this.M);
  }
  schritt(dt) {
    if (this.aus) return; const d = this.L.d; d.kulisse.leben(dt);
    zugRaum.schritt(this.L, this.M, null, dt, d.gefecht.schlacht.gegner.filter((g) => g.leben > 0).length);
    if (this.aus || !this.tochter) return;
    const Z = this.M.zug, q = this._ort(); this.tochter.o.position.set(q.x, q.y, q.z); this.tochter.o.rotation.y = -Z.wagen[Z.n - 1].lage.w;
    if (this.frei !== null) { if ((this.frei -= dt) <= 0) this.ende(); return; }
    if ((this.uhr -= dt) <= 0) { this.uhr = 3.2; this.L.A.hinweis(`Front car: break the red lock with your axe${this.L.d.taste ? ` (${this.L.d.taste('nahkampf')})` : ''}`, 3); }
  }
  _ort() { const Z = this.M.zug, q = Z.punkt(Z.n - 1, 3.6, 0); return { x: q.x, y: q.y + 0.35, z: q.z }; }
  // the roofs are clear: now find her
  _suche() { if (this.tochter) return; if (!this.bild) return this.ende(); this.tochter = this.bild.kapsel(); this.L.A.banner('HER DAUGHTER', 'She is locked in on the front car', 3, 'blau'); this.L.K.marker(false); }
  // an axe swing of the player at k, facing gier
  hieb(k, gier, reichweite) {
    if (this.aus || !this.tochter || this.frei !== null) return false; const q = this._ort(), dx = q.x - k.x, dz = q.z - k.z, l = Math.hypot(dx, dz);
    if (l > reichweite + 0.7 || Math.abs(q.y - k.y) > 2.5 || (l > 0.9 && (-Math.sin(gier) * dx - Math.cos(gier) * dz) / l < 0.4)) return false;
    this.frei = 3.5; this.tochter.auf(); const d = this.L.d; d.funken(q.x, q.y + 0.9, q.z); d.klang.blech(1, false); this.L.K.marker(true); this.L.A.hinweis('“Are you a fireman?”  “Yes. Arms round my neck.”', 3.5); return true;
  }
  ende() { if (this.aus) return; this.aus = true; if (this.tochter) this.bild.weg(this.tochter); this.tochter = null; zugRaum.weg(this.L, this.M); this.L.d.kulisse.leeren(); }
}
