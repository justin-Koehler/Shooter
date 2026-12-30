// The old carousel in the shore park (Justin's "Brooklyn Alive"): the horses turn and go up and down by day only after somebody has
// repaired it; in the evening its bulbs run round. The house around it stands in stadt_ufer_karussell.js; here is only what moves.
import * as THREE from 'three';
import { Form } from './brooklynform.js';
import { KAR, KAR_R } from './stadt_ufer.js';
import { pferde } from './stadt_ufer_karussell.js';

const N = 32, H = { gold: 0.35, tag: 0, abend: 1, nacht: 1 };
export class Karussell {
  constructor(scene, stoff) {
    const f = new Form(); pferde(f); this.o = new THREE.Group(); this.o.position.set(KAR[0], 0, KAR[1]); this.o.name = 'karussell'; scene.add(this.o);
    this.m = new THREE.Mesh(f.geometrie(), stoff); this.m.castShadow = this.m.receiveShadow = true; this.o.add(this.m);
    this.b = new THREE.InstancedMesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), N * 2); const q = new THREE.Matrix4(), c = this.c = new THREE.Color();
    for (let i = 0; i < N * 2; i++) { const a = i / N * 2 * Math.PI, r = i < N ? KAR_R + 0.74 : 2.02; q.makeTranslation(Math.cos(a) * r, i < N ? 4.75 : 4.3, Math.sin(a) * r); this.b.setMatrixAt(i, q); this.b.setColorAt(i, c.setRGB(1, 1, 1)); } this.o.add(this.b);
    this.licht = new THREE.PointLight(0xffc27a, 0, 26, 1.6); this.licht.position.set(0, 3.6, 0); this.o.add(this.licht); this.dreh = 0; this.v = 0; this.t = 0; this.an = false;
  }
  // an: repaired
  schritt(dt, zeit, p) {
    const weit = Math.hypot(p.x - KAR[0], p.z - KAR[1]); this.o.visible = weit < 150; if (weit > 150) return; this.t += dt; this.v += ((this.an ? 0.42 : 0) - this.v) * Math.min(1, dt * 0.6); this.dreh += this.v * dt; this.m.rotation.y = this.dreh; this.m.position.y = this.an ? 0.05 * Math.sin(this.t * 1.7) * Math.min(1, this.v * 3) : 0;
    const h = this.an ? Math.max(0.35, H[zeit] ?? 0.5) : 0.06; this.licht.intensity = 60 * (h > 0.5 ? h : 0); if ((this.takt = (this.takt || 0) + dt) < 0.09) return; this.takt = 0; const s = Math.floor(this.t * 9);
    for (let i = 0; i < N * 2; i++) { const l = h * ((i + s) % 4 === 0 ? 3.4 : 1.1); this.b.setColorAt(i, this.c.setRGB(0.12 + l, 0.1 + l * 0.72, 0.08 + l * 0.34)); } this.b.instanceColor.needsUpdate = true;
  }
}
