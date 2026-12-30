// FRACTURE: things that stand in the world only for one room or boss – boxes to stand on and hide behind, the train that can be
// ridden, the subway train on Brooklyn's elevated railway, floating pieces of the torn street. Boxes are real for bodies, rounds and sight (kollision.js). Few materials,
// at most KASTEN_MAX boxes at once.
import * as THREE from 'three';

import { schraegerKasten } from './kollision.js';
import { bauStoff } from './brooklynstoff.js';
import { stueck, Riss, Bruchring } from './fracturestuecke.js';
import { MASSE } from './infinity_raeume.js';

export const KASTEN_MAX = 48;
const GLEIS = 7.95, DACH = 11.2, WAGEN = 12.6, LUECKE = 0.7;   // the real train on the elevated railway: rail height, roof, length of a car, gap

export class Kulisse {
  constructor(scene, raum, gefecht) {
    this.raum = raum; this.gefecht = gefecht; this.gruppe = new THREE.Group(); scene.add(this.gruppe); this.liste = [];
    this.wuerfel = new THREE.BoxGeometry(1, 1, 1); this.stoffe = {}; this.zug = null; this.bahn = null; this.gleis = []; this.scene = scene; this.lose = []; this.risse = []; this.t = 0;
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

  // --- the subway train on the elevated railway (linie: brooklynplan.js bahnlinie()). s: metres along the line of its middle
  _aufLinie(s) {
    const L = this.linie; let i = 1; while (i < L.length - 1 && L[i].s < s) i++; const a = L[i - 1], b = L[i], u = (s - a.s) / (b.s - a.s || 1); return { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u };
  }
  _wagenLage(s) { const a = this._aufLinie(s - WAGEN * 0.36), b = this._aufLinie(s + WAGEN * 0.36); return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, w: Math.atan2(b.z - a.z, b.x - a.x) }; }
  _wagen(i, n) {
    const o = new THREE.Group(), t = (f, x, y, z, w, h, d, g) => { const m = new THREE.Mesh(this.wuerfel, this._stoff(f, g)); m.position.set(x, y, z); m.scale.set(w, h, d); m.castShadow = m.receiveShadow = !g; o.add(m); }, L = WAGEN / 2, H = DACH - GLEIS;
    t(0xc9d3dc, 0, 1.75, 0, WAGEN, H - 0.95, 3.1); t(0xe9eef2, 0, H - 0.12, 0, WAGEN - 0.1, 0.24, 2.86); t(0x8d99a6, 0, H - 0.02, 0, WAGEN - 0.5, 0.06, 1.1); t(0x22304a, 0, 0.42, 0, WAGEN - 1, 0.5, 2.3);
    for (const s of [-1, 1]) {
      t(0xd8432f, 0, 1.05, s * 1.56, WAGEN, 0.34, 0.03); t(0xf2b233, 0, 1.27, s * 1.56, WAGEN, 0.07, 0.035);
      for (let k = 0; k < 7; k++) { const x = -L + 1.1 + k * 1.74, tuer = k % 3 === 1; t(tuer ? 0x9fb0be : 0x1c2b44, x, tuer ? 1.7 : 2.0, s * 1.565, tuer ? 1.25 : 1.2, tuer ? 2.05 : 0.95, 0.03); t(0xffdf9a, x, 2.05, s * 1.585, tuer ? 0.8 : 1.02, tuer ? 0.6 : 0.72, 0.012, true); }
      for (const x of [-L + 2.2, L - 2.2]) { t(0x1a2233, x, 0.15, s * 0.95, 2.4, 0.42, 0.25); }
    }
    for (const s of [-1, 1]) { t(0x2a3852, s * (L + 0.01), 1.9, 0, 0.04, 1.6, 1.0); if ((s > 0 && i === n - 1) || (s < 0 && !i)) for (const z of [-1.05, 1.05]) t(s > 0 ? 0xfff1b8 : 0xff4a3a, s * (L + 0.04), 1.0, z, 0.06, 0.26, 0.34, true); }
    return o;
  }
  bahnAn(linie, s, n = 4) {
    this.bahnWeg(); this.linie = linie; const B = this.bahn = { s, wagen: [], n };
    for (let i = 0; i < n; i++) {
      const netz = this._wagen(i, n), kisten = (i % 2 ? [[-3.4, 0.55], [2.6, -0.6]] : [[0.4, -0.55], [4.3, 0.6]]).slice(i ? 0 : 1).map(([u, v]) => { const h = 0.95, k = new THREE.Mesh(this.wuerfel, this._stoff(0x9fb0be)); k.position.set(u, DACH - GLEIS + h / 2, v); k.scale.set(1.9, h, 1.35); k.castShadow = k.receiveShadow = true; const g = new THREE.Mesh(this.wuerfel, this._stoff(0x3d4b63)); g.position.set(u, DACH - GLEIS + h + 0.02, v); g.scale.set(1.5, 0.05, 1.0); netz.add(k, g); return { u, v, h, b: {} }; });
      this.gruppe.add(netz); B.wagen.push({ netz, b: {}, kisten, lage: null });
    }
    this.gefecht.mobil = B.wagen.flatMap((w) => [w.b, ...w.kisten.map((k) => k.b)]); this.bahnSchritt(0, 0, []); return B;
  }
  wagenOrt(i, u = 0, v = 0) { const l = this.bahn.wagen[i].lage, c = Math.cos(l.w), s = Math.sin(l.w); return { x: l.x + u * c - v * s, z: l.z + u * s + v * c, y: DACH + 0.02, w: l.w }; }
  // drives v m/s; whoever stands on the roofs (or jumps over them) rides along. koerper: [{ k, dreh(angle), fest: index of the car a robot stays on }]
  bahnSchritt(dt, v, koerper) {
    const B = this.bahn; if (!B) return; B.s += v * dt; const alt = B.wagen.map((w) => w.lage);
    B.wagen.forEach((w, i) => {
      const l = w.lage = this._wagenLage(B.s + (i - (B.n - 1) / 2) * (WAGEN + LUECKE)), c = Math.cos(l.w), s = Math.sin(l.w);
      w.netz.position.set(l.x, GLEIS, l.z); w.netz.rotation.y = -l.w; Object.assign(w.b, schraegerKasten(l.x, l.z, WAGEN + 0.2, 3.1, l.w, GLEIS + 0.4, DACH, { art: 'stahl' }));
      for (const k of w.kisten) Object.assign(k.b, schraegerKasten(l.x + k.u * c - k.v * s, l.z + k.u * s + k.v * c, 1.9, 1.35, l.w, DACH, DACH + k.h, { art: 'stahl' }));
    });
    if (alt[0]) for (const { k, dreh, fest } of koerper) {
      if (fest === undefined && (k.y < DACH - 0.6 || k.y > DACH + 4)) continue;
      let i = fest, best = 1e9; if (i === undefined) alt.forEach((l, n) => { const q = Math.hypot(k.x - l.x, k.z - l.z); if (q < best) { best = q; i = n; } }); if (best > WAGEN && fest === undefined) continue;
      const l = alt[i], n = B.wagen[i].lage, c = Math.cos(l.w), s = Math.sin(l.w), x = k.x - l.x, z = k.z - l.z; let u = x * c + z * s, q = -x * s + z * c;
      if (fest !== undefined) { u = Math.max(-WAGEN / 2 + 0.5, Math.min(WAGEN / 2 - 0.5, u)); q = Math.max(-1.1, Math.min(1.1, q)); if (k.y < DACH - 0.3) { k.y = DACH + 0.05; k.vy = 0; } }
      const C = Math.cos(n.w), S = Math.sin(n.w); k.x = n.x + u * C - q * S; k.z = n.z + u * S + q * C; if (dreh) dreh(n.w - l.w);
    }
  }
  bahnWeg() { if (!this.bahn) return; for (const w of this.bahn.wagen) this.gruppe.remove(w.netz); this.bahn = null; this.gefecht.mobil = []; }
  leeren() { for (const q of this.lose) this.gruppe.remove(q.n); for (const R of this.risse) this.gruppe.remove(R.o); this.lose = []; this.risse = []; this.ring(null); for (const b of [...this.liste]) this.weg(b); this.zugWeg(); this.bahnWeg(); this.gleise('x', 0, 0, false); }
}
