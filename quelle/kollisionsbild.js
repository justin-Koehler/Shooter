// Entwicklermodus: Kollisionskästen in Spielernähe als Drahtgitter, gefärbt nach dem Material für Abpraller; dazu Roboter (rot),
// der Spieler (grün) und auf Wunsch das Wegenetz (violett). Ein einziges Liniennetz, das jedes Bild neu gefüllt wird.
import * as THREE from 'three';
import { stoffVon } from './kollision.js';

const WEIT = 32, MAX = 40000;   // Meter um den Spieler; Linienpunkte
const FARBE = { stahl: [1, 0.6, 0.1], beton: [0.45, 0.75, 1], glas: [0.7, 1, 1], holz: [0.8, 0.5, 0.25], aether: [0.8, 0.4, 1], weich: [0.6, 0.6, 0.6] };

export class KollisionsBild {
  constructor(scene) { this.scene = scene; this.netz = null; }
  _netz() {
    if (this.netz) return this.netz;
    const g = new THREE.BufferGeometry(); this.p = new Float32Array(MAX * 3); this.c = new Float32Array(MAX * 3);
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(this.c, 3).setUsage(THREE.DynamicDrawUsage));
    this.netz = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, depthTest: false, depthWrite: false, transparent: true, opacity: 0.75, toneMapped: false }));
    this.netz.frustumCulled = false; this.netz.renderOrder = 999; this.scene.add(this.netz);
    return this.netz;
  }
  aus() { if (this.netz) this.netz.visible = false; }
  _linie(ax, ay, az, bx, by, bz, f) {
    if (this.n + 2 > MAX) return;
    this.p.set([ax, ay, az, bx, by, bz], this.n * 3); this.c.set([...f, ...f], this.n * 3); this.n += 2;
  }
  _saeule(ecken, y0, y1, f) {
    ecken.forEach(([x, z], i) => { const [u, w] = ecken[(i + 1) % ecken.length]; this._linie(x, y0, z, u, y0, w, f); this._linie(x, y1, z, u, y1, w, f); this._linie(x, y0, z, x, y1, z, f); });
  }
  _kasten(b, f) {
    const e = b.dreh === undefined ? [[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]]
      : [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [b.cx + u * b.hw * b.c - v * b.hd * b.s, b.cz + u * b.hw * b.s + v * b.hd * b.c]);
    this._saeule(e, b.y0, b.y1, f);
  }
  _rund(x, z, r, y0, y1, f) { this._saeule(Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * Math.PI / 5) * r, z + Math.sin(i * Math.PI / 5) * r]), y0, y1, f); }

  // S: das Spiel (window.__spiel), an: { kollision, wege }
  zeige(S, an) {
    const netz = this._netz(), k = S.spieler.k, R = S.raum; this.n = 0;
    if (an.kollision) {
      this._rund(k.x, k.z, k.r, k.y, k.y + k.h, [0.3, 1, 0.5]);
      for (const g of S.gefecht.schlacht.gegner) this._rund(g.k.x, g.k.z, g.a.r * 1.1, g.k.y, g.k.y + (g.hoch || g.a.h), [1, 0.25, 0.2]);   // so groß wie die Trefferfläche
      const da = new Set(), z = R.z, nimm = (b) => { if (b.aus || b.robot || da.has(b) || b.x1 < k.x - WEIT || b.x0 > k.x + WEIT || b.z1 < k.z - WEIT || b.z0 > k.z + WEIT) return; da.add(b); this._kasten(b, FARBE[stoffVon(b)]); };
      for (const b of S.gefecht.extra) nimm(b);
      for (let ix = Math.floor((k.x - WEIT) / z); ix <= Math.floor((k.x + WEIT) / z); ix++) for (let iz = Math.floor((k.z - WEIT) / z); iz <= Math.floor((k.z + WEIT) / z); iz++) for (const b of R.gitter.get(ix * 4096 + iz) || []) nimm(b);
    }
    const N = S.W.graubox && S.W.graubox.netz;
    if (an.wege && N) for (const [a, b] of N.kanten.map((q) => [N.k[q.a], N.k[q.b]])) if (Math.hypot((a.x + b.x) / 2 - k.x, (a.z + b.z) / 2 - k.z) < 120) this._linie(a.x, 0.5, a.z, b.x, 0.5, b.z, [0.8, 0.45, 1]);
    const g = netz.geometry; g.setDrawRange(0, this.n); g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; netz.visible = true;
  }
}
