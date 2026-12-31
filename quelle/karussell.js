// The old carousel in the shore park (Justin's "Brooklyn Alive"): it turns only after somebody has repaired it, starts and stops
// gently, its animals ride up and down in four phases; in the evening its bulbs run round. What stands: stadt_ufer_karussell.js.
import * as THREE from 'three';
import { Form } from './brooklynform.js';
import { KAR, KAR_R, TOR } from './stadt_ufer.js';
import { pferde, hub, LAMPEN_K } from './stadt_ufer_karussell.js';
import { grob } from './stadt_ufer_tiere.js';

const H = { gold: 0.55, tag: 0.12, abend: 1, nacht: 1 }, N = LAMPEN_K.reduce((a, [n]) => a + n, 0);
export class Karussell {
  constructor(scene, stoff) {
    this.o = new THREE.Group(); this.o.position.set(KAR[0], 0, KAR[1]); this.o.name = 'karussell'; scene.add(this.o); this.m = new THREE.Group(); this.o.add(this.m);
    this.g = [0, 1, 2, 3, 4].map((g) => [false, true].map((weit) => { const f = new Form(); grob(weit, () => pferde(f, g)); const m = new THREE.Mesh(f.geometrie(), stoff); m.castShadow = m.receiveShadow = true; return m; }));
    // near or coarse by the camera's distance, not by schritt(): in free roam nobody calls that, and both sets stood there at once
    for (const [nah, fern] of this.g) { const l = new THREE.LOD(); l.addLevel(nah, 0); l.addLevel(fern, 26); l.addLevel(new THREE.Object3D(), 150); this.m.add(l); }
    this.b = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), N); const q = new THREE.Matrix4(), c = this.c = new THREE.Color(); this.dran = [];
    for (const [n, r, y] of LAMPEN_K) for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, k = this.dran.length; q.makeTranslation(Math.cos(a) * r, y, Math.sin(a) * r); this.b.setMatrixAt(k, q); this.b.setColorAt(k, c.setRGB(1, 1, 1)); this.dran.push(i); } this.o.add(this.b);
    // warm pools of light on floor, ceiling and paving: one painted glow instead of many lamps
    const s = document.createElement('canvas'); s.width = s.height = 128; const x = s.getContext('2d'), G = x.createRadialGradient(64, 64, 8, 64, 64, 64); G.addColorStop(0, '#5a3a18'); G.addColorStop(0.55, '#8a5a26'); G.addColorStop(0.78, '#6a441c'); G.addColorStop(1, '#000000'); x.fillStyle = G; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(s); t.colorSpace = THREE.SRGBColorSpace;
    this.schein = new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }); for (const [r, y, u] of [[KAR_R + 3.4, 0.24, 0], [7.1, 0.56, 0], [KAR_R + 0.4, 4.36, 1]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), this.schein); m.rotation.x = u ? Math.PI / 2 : -Math.PI / 2; m.position.y = y; this.o.add(m); }
    this.licht = new THREE.PointLight(0xffc27a, 0, 26, 1.6); this.licht.position.set(0, 3.6, 0); this.o.add(this.licht); this.dreh = 0; this.v = 0; this.t = 0; this.an = false; this.auf = 0;
    // the barrier at the entrance lifts for whoever comes when the carousel runs
    { const f = new Form(), rot = [0.42, 0.04, 0.06], w = [0.9, 0.78, 0.5]; for (let i = 0; i < 7; i++) f.k(i * 0.37, (i + 1) * 0.37, -0.05, 0.05, -0.03, 0.03, i % 2 ? w : rot, 3); f.k(-0.35, 0, -0.1, 0.1, -0.06, 0.06, [0.05, 0.05, 0.08], 4); this.arm = new THREE.Mesh(f.geometrie(), stoff); this.arm.castShadow = true; this.arm.position.set(TOR[0] - KAR[0], 1.12, TOR[1] - KAR[1]); this.arm.rotation.order = 'YXZ'; this.arm.rotation.y = -Math.PI / 2; this.o.add(this.arm); }
  }
  // height of the animal in group g now
  hub(g) { return hub(g, this.t, Math.min(1, this.v * 3)); }
  // an: repaired
  schritt(dt, zeit, p) {
    const weit = Math.hypot(p.x - KAR[0], p.z - KAR[1]); this.o.visible = weit < 150; if (weit > 150) return; this.v += ((this.an ? 0.42 : 0) - this.v) * Math.min(1, dt * 0.6); this.t += dt; this.dreh += this.v * dt; this.m.rotation.y = this.dreh; this.g.forEach((L, g) => L.forEach((m) => { m.position.y = this.hub(g); }));
    this.auf += ((this.an && Math.hypot(p.x - TOR[0], p.z - TOR[1]) < 4.5 ? 1.35 : 0) - this.auf) * Math.min(1, dt * 3.5); this.arm.rotation.z = this.auf;
    const h = this.an ? Math.max(0.35, H[zeit] ?? 0.5) : 0.06; this.licht.intensity = 60 * (h > 0.5 ? h : 0); this.schein.color.setScalar(this.an ? h : 0); this.schein.visible = this.an; if ((this.takt = (this.takt || 0) + dt) < 0.09) return; this.takt = 0; const s = Math.floor(this.t * 9);
    for (let i = 0; i < N; i++) { const l = h * ((this.dran[i] + s) % 4 === 0 ? 3.2 : 1.3); this.b.setColorAt(i, this.c.setRGB(0.3 + l, 0.2 + l * 0.62, 0.07 + l * 0.22)); } this.b.instanceColor.needsUpdate = true;
  }
}
