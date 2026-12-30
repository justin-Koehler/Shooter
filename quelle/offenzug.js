// The train fight of FRACTURE (infinity_zug.js) inside a story mission (Justin, 30 Dec: it has to be in the first 20 minutes).
// Same rules and train as in Infinity: fight along the roofs, slide under the low bridges, no Impossible Line.
import { zugRaum } from './infinity_zug.js';

export class Zugkampf {
  constructor(d) {
    this.aus = false; this.M = {};
    this.L = { d, P: { welle: 2, linieWar: true }, A: d.anzeige, K: d.klang, neu: (a, x, z) => d.gefecht.setze(a, x, z), _scherben() {}, _geschafft: () => { this.ende(); } };
    zugRaum.start(this.L, this.M);
  }
  schritt(dt) {
    if (this.aus) return; const d = this.L.d; d.kulisse.leben(dt);
    zugRaum.schritt(this.L, this.M, null, dt, d.gefecht.schlacht.gegner.filter((g) => g.leben > 0).length);
  }
  ende() { if (this.aus) return; this.aus = true; zugRaum.weg(this.L, this.M); this.L.d.kulisse.leeren(); }
}
