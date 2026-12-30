// FRACTURE: things that stand in the world only for one room or boss – boxes to stand on and hide behind, the train that can be
// ridden, the subway train on Brooklyn's elevated railway, floating pieces of the torn street. Boxes are real for bodies, rounds and sight (kollision.js). Few materials,
// at most KASTEN_MAX boxes at once.
import * as THREE from 'three';

import { bauStoff } from './brooklynstoff.js';
import { Bahn, Kippwelt, fahre, bruecke, BRUECKE, GLEIS, DACH } from './fracturezug.js';
import { stueck, Riss, Bruchring } from './fracturestuecke.js';
import { MASSE } from './infinity_raeume.js';

export const KASTEN_MAX = 48;

export class Kulisse {
  constructor(scene, raum, gefecht) {
    this.raum = raum; this.gefecht = gefecht; this.gruppe = new THREE.Group(); scene.add(this.gruppe); this.liste = [];
    this.wuerfel = new THREE.BoxGeometry(1, 1, 1); this.stoffe = {}; this.zug = null; this.gleis = []; this.scene = scene; this.lose = []; this.risse = []; this.zuege = []; this.stehend = []; this.welt = null; this.himmel = null; this.t = 0;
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

  // --- torn out of Brooklyn (fracturestuecke.js): a platform with its top at height y, things that only float, the rift, the golden ring
  _teil(art) { this.bau = this.bau || bauStoff(); const n = new THREE.Mesh(stueck(art), this.bau); n.castShadow = n.receiveShadow = true; this.gruppe.add(n); return n; }
  stueck(art, x, y, z) { const [w, d] = MASSE[art], b = this.kasten(x, y - 0.5, z, w, 0.5, d, { art: 'strasse' }); b.netz.visible = false; b.zier = this._teil(art); b.zier.position.set(x, y, z); return b; }
  treibgut(L) { for (const [art, x, y, z, a, b, c] of L) { const n = this._teil(art); n.position.set(x, y, z); n.rotation.set(a, b, c); this.lose.push({ n, x, y, z, a, b, c, p: x * 1.7 + z }); } }
  riss(x, y, z, r, w = 0, neig = 0.9) { const R = new Riss(1 + this.risse.length); R.o.position.set(x, y, z); R.o.rotation.set(neig, w, 0, 'YXZ'); R.o.scale.setScalar(r); this.gruppe.add(R.o); this.risse.push(R); return R; }
  ring(q, w) { if (!q && !this.reif) return; (this.reif = this.reif || new Bruchring(this.scene)).zeige(q, w); }
  ringBricht() { if (this.reif) this.reif.bricht(); }
  // once a frame: what floats, turns and glows
  leben(dt) {
    this.t += dt; const t = this.t; for (const q of this.lose) { q.n.position.y = q.y + Math.sin(t * 0.5 + q.p) * 0.45; q.n.rotation.set(q.a + Math.sin(t * 0.21 + q.p) * 0.16, q.b + t * 0.05, q.c + Math.cos(t * 0.27 + q.p) * 0.14); }
    for (const R of this.risse) R.schritt(t); if (this.reif) this.reif.schritt(dt);
  }

  // --- the trains on the elevated railway (fracturezug.js); the first one is the player's
  bahnAn(linie, s, arten, o = {}) {
    const b = new Bahn(linie, s, arten, this.gruppe); Object.assign(b, { von: o.von, bis: o.bis, v: o.v || 0 }); b.stelle(0); this.zuege.push(b); this._mobil();
    if (o.beute) { const n = b.beute = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), this._stoff(0x5fe6ff, true)); n.position.set(0, DACH - GLEIS + 1.1, 0); b.wagen[1].netz.add(n); }
    return b;
  }
  beuteWeg(b) { if (b.beute) b.beute.parent.remove(b.beute); b.beute = null; }
  _mobil() { this.gefecht.mobil = this.zuege.flatMap((b) => b.kaesten()); }
  bahnWeg(b = null) { for (const q of b ? [b] : [...this.zuege]) { q.weg(); this.zuege.splice(this.zuege.indexOf(q), 1); } this._mobil(); }
  fahre(dt, koerper) { fahre(this.zuege, dt, koerper); for (const b of this.zuege) if (b.beute) { b.beute.rotation.y += dt * 2; b.beute.position.y = DACH - GLEIS + 1.1 + Math.sin(b.t * 3) * 0.12; } }
  bahnPunkt(linie, s) { const l = Bahn.prototype._lage.call({ linie, _aufLinie: Bahn.prototype._aufLinie }, s); return { x: l.x, y: DACH, z: l.z, w: l.w }; }
  bruecke(b, s) { const p = this.bahnPunkt(b.linie, s); p.y = DACH + BRUECKE; p.netz = bruecke(this.gruppe, p); this.stehend.push(p.netz); return p; }
  schienenBruch(linie, s) { this.treibgut([-9, -4, 1, 7].map((q, i) => { const p = this.bahnPunkt(linie, s + q); return ['gleis', p.x + (i % 2 ? 1.5 : -1), p.y - 1.5 + i * 1.4, p.z, 0.4 + i * 0.5, -p.w + i, 0.5 - i * 0.4]; })); }
  // puts the train on another line; who stands on it stays there. Without a line: a straight one ahead
  umsetzen(b, linie, s, koerper) {
    const da = koerper.map((k) => { const i = b.unter(k); return i < 0 ? null : [k, i, b.innen(i, k), k.y]; }); if (!linie) { const l = this.bahnPunkt(b.linie, s = b.s), c = Math.cos(l.w), z = Math.sin(l.w); linie = [-200, 200].map((q) => ({ x: l.x + c * q, z: l.z + z * q, s: s + q, nx: -z, nz: c })); }
    b.linie = linie; b.s = s; b.stelle(0); for (const d of da) if (d) { const p = b.punkt(d[1], d[2][0], d[2][1]); d[0].x = p.x; d[0].z = p.z; }
  }
  // the world tips over around the train b
  kippAn(b) { this.kippWeg(); const l = this.bahnPunkt(b.linie, b.s); this.welt = new Kippwelt(this.scene, this.himmel, this.gruppe, { x: l.x, y: GLEIS + b.hub, y0: GLEIS, z: l.z, w: l.w }); }
  kippWeg() { if (this.welt) this.welt.weg(); this.welt = null; }
  rissVorn(b, weit, R = null) { const l = this.bahnPunkt(b.linie, b.s), x = l.x + Math.cos(l.w) * weit, z = l.z + Math.sin(l.w) * weit, y = DACH + b.hub; if (!R) return this.riss(x, y, z, 11, Math.PI / 2 - l.w, 0); R.o.position.set(x, y, z); return R; }
  blende(farbe, dauer) { if (typeof document === 'undefined' || !document.body) return; const n = document.createElement('div'); n.style.cssText = `position:fixed;inset:0;z-index:5;pointer-events:none;background:radial-gradient(circle,#fff,${farbe});transition:opacity ${dauer}s ease-out`; document.body.append(n); void n.offsetWidth; n.style.opacity = 0; setTimeout(() => n.remove(), dauer * 1000 + 300); }
  leeren() { for (const q of this.lose) this.gruppe.remove(q.n); for (const R of this.risse) this.gruppe.remove(R.o); this.lose = []; this.risse = []; this.ring(null); for (const b of [...this.liste]) this.weg(b); this.zugWeg(); this.kippWeg(); this.bahnWeg(); for (const n of this.stehend) this.gruppe.remove(n); this.stehend = []; this.gleise('x', 0, 0, false); }
}
