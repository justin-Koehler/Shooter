// Funkes Breach (Shift): der gerade Rammstoß mit der Schulter. Hier steht, was er unterwegs anrichtet: Gegner wegrammen, Türen und Scheiben
// zerschlagen und durch Hauswände brechen. Die Mauer bekommt ein Loch wie bei Chalks Radierer (chalkloch.js), nur glühend und gesprengt.
// Werte: FUNKE.rutschen in funke.js; die Bewegung selbst steht in spieler.js (slide.breach).
import { FUNKE } from './funke.js';
import { bohre, drin, hinaus } from './chalkloch.js';
import { LochBild } from './chalklochbild.js';

// Wer steht im Weg? von: Ort bei der letzten Prüfung (auch bei niedriger Bildrate wird niemand übersprungen)
export function imWeg(gegner, k, von, s, schon, weit) {
  const lang = Math.min(4, Math.max(0, (k.x - von.x) * s.dx + (k.z - von.z) * s.dz)) + 0.4;
  return gegner.filter((g) => {
    if (g.leben <= 0 || g.friedlich || schon.has(g) || Math.abs(g.k.y - k.y) > 2) return false;
    const x = g.k.x - k.x, z = g.k.z - k.z, l = x * s.dx + z * s.dz, q = -x * s.dz + z * s.dx;
    return l < weit + g.a.r && l > -lang - g.a.r && Math.abs(q) < g.a.r + 0.75;
  });
}
// Bricht er hier durch? Nur wenn die Mauer dünn genug ist und dahinter wirklich Platz ist. Liefert das Loch oder null
export function mauerbruch(raum, k, s, weit, grenze) {
  const T = FUNKE.rutschen.wand, y = k.y + 1.1, t = raum.strahl(k.x, y, k.z, s.dx, 0, s.dz, weit); if (!t) return null;
  const p = { x: k.x + s.dx * t.t, y, z: k.z + s.dz * t.t }, b = t.kasten; if (b.robot || b.y1 - k.y < 1.2) return null;   // über Niedriges geht es nicht hindurch, es wird gerammt
  let n; if (b.dreh !== undefined) { const x = (p.x - b.cx) * b.c + (p.z - b.cz) * b.s, z = -(p.x - b.cx) * b.s + (p.z - b.cz) * b.c, q = b.hw - Math.abs(x) < b.hd - Math.abs(z) ? [Math.sign(x), 0] : [0, Math.sign(z)]; n = { x: q[0] * b.c - q[1] * b.s, z: q[0] * b.s + q[1] * b.c }; }
  else { const d = [[p.x - b.x0, -1, 0], [b.x1 - p.x, 1, 0], [p.z - b.z0, 0, -1], [b.z1 - p.z, 0, 1]].sort((u, v) => Math.abs(u[0]) - Math.abs(v[0]))[0]; n = { x: d[1], z: d[2] }; }
  if (n.x * s.dx + n.z * s.dz > -0.5) return null;   // nur streifend: er gleitet an ihr entlang
  const L = bohre(raum, p, { ...n, y: 0 }, null, grenze, T); L.glut = true; return L.zu ? null : L;
}

export class Breach {
  constructor(d) { this.d = d; this.loecher = []; this.bilder = []; this.schon = new Set(); this.von = null; }
  beginne(k) { this.schon.clear(); this.von = { x: k.x, z: k.z }; this.durch = 0; }
  // läuft er gerade? s: spieler.slide. Liefert { gerammt: [{ g, prallt }], mauer, bruch } für Bild und Ton
  ramme(dt, k, s) {
    const { raum, schlacht, bruch, dinge, physik, grenze } = this.d, R = FUNKE.rutschen, Q = R.rempeln, S = schlacht(), aus = { gerammt: [], mauer: null, bruch: 0 }, vor = s.v * dt + 1.3;
    for (const g of imWeg(S.gegner, k, this.von, s, this.schon, Q.weit)) {
      this.schon.add(g); const wand = raum.strahl(g.k.x, g.k.y + 0.9, g.k.z, s.dx, 0, s.dz, 3 + g.a.r), klein = g.a.r < 0.7;
      S.treffe(g, Q.schaden + (wand ? Q.prallt : 0), false, false, 3, { x: s.dx * Q.stoss * (klein ? 1 : 0.4), z: s.dz * Q.stoss * (klein ? 1 : 0.4), y: klein ? 4 : 1 }); if (wand) S.betaeube(g, klein ? 0.9 : 0.35);
      aus.gerammt.push({ g, prallt: !!wand });
    }
    this.von.x = k.x; this.von.z = k.z;
    if (bruch) aus.bruch += bruch.hieb(k.x + s.dx * 0.4, k.y, k.z + s.dz * 0.4, Math.atan2(-s.dx, -s.dz), 1.5, 400, 0.4).length;
    for (const q of dinge.liste) if (q.kasten && !q.weg && q.leben > 0 && !this.schon.has(q) && Math.hypot(q.x - k.x - s.dx, q.z - k.z - s.dz) < 1.8) { this.schon.add(q); dinge.treffe(q.id, 120, 'axt'); aus.bruch++; }
    const ph = physik(); if (ph) ph.stoss(k.x + s.dx * 1.2, k.y + 0.7, k.z + s.dz * 1.2, 1.6, 12, 60);
    if (this.durch < 2) {
      const L = mauerbruch(raum, k, s, vor, grenze);
      if (L) { this.durch++; for (const alt of this.loecher.slice(0, -1)) alt.rest = Math.min(alt.rest, 0); this.loecher.push(L); raum.loecher.push(L); const b = new LochBild(L); this.bilder.push(b); L.bild = b; this.d.scene.add(b.o); s.dx = -L.nx; s.dz = -L.nz; s.t = Math.max(s.t, (L.l + 2.2) / s.v); aus.mauer = L; }
    }
    return aus;
  }
  schritt(dt, k, kam) {
    const { raum, schlacht } = this.d;
    for (let i = this.loecher.length - 1; i >= 0; i--) {
      const L = this.loecher[i]; L.t += dt; if ((L.rest -= dt) > 0) continue;
      if (drin(L, k)) { if (L.rest > -6) continue; hinaus(L, k); }
      this._weg(i); for (const g of schlacht().gegner) if (g.leben > 0 && drin(L, g.k)) hinaus(L, g.k);
    }
    for (let i = this.bilder.length - 1; i >= 0; i--) if (!this.bilder[i].schritt(dt, kam)) this._bildWeg(i);
  }
  _weg(i) { const L = this.loecher[i], R = this.d.raum.loecher, n = R.indexOf(L); if (n >= 0) R.splice(n, 1); this.loecher.splice(i, 1); if (L.bild.weg === undefined) L.bild.weg = 0; }
  _bildWeg(i) { this.d.scene.remove(this.bilder[i].o); this.bilder[i].frei(); this.bilder.splice(i, 1); }
  leeren() { while (this.loecher.length) this._weg(0); while (this.bilder.length) this._bildWeg(0); }
}
