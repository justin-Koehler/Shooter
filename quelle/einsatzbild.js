// The barriers of a checkpoint or road block (einsatz.js): concrete with an orange band and a lamp. Picture and collision
// come from the same numbers. A checkpoint leaves the middle open, a road block does not.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { strassenHoehe } from './gelaende.js';

const B = 1.7, H = 1.05, T = 0.6;
const faerbe = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3)); return g; };
const kasten = (w, h, d, y, f) => faerbe(new THREE.BoxGeometry(w, h, d).translate(0, y, 0), f);

// middles of the blocks across a road of half width h
export function bloecke(h, zu) {
  const n = Math.max(2, Math.floor(2 * h / (B + 0.15))), l = 2 * h / n;
  return Array.from({ length: n }, (_, i) => -h + l * (i + 0.5)).filter((u) => zu || Math.abs(u) > h * 0.45);
}

export class Sperrbild {
  constructor(scene, raum) {
    Object.assign(this, { scene, raum, kaesten: new Map(), blink: 0 });
    this.klotz = mergeGeometries([kasten(B, 0.3, T, 0.15, '#8d8792'), kasten(B - 0.1, H - 0.3, T * 0.6, 0.3 + (H - 0.3) / 2, '#d8d2c8'), kasten(B - 0.08, 0.2, T * 0.6 + 0.02, 0.72, '#f0642a'), kasten(0.16, 0.14, 0.16, H + 0.07, '#2a2430')]);
    this.stoff = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
    this.licht = new THREE.MeshBasicMaterial({ color: 0xff3a4a, toneMapped: false });
    this.lampe = new THREE.SphereGeometry(0.11, 8, 6);
  }
  auf(s) {
    const g = s.bild = new THREE.Group(); this.scene.add(g); s.kaesten = [];
    for (const u of bloecke(s.h - 0.3, s.zu)) {
      const x = s.ax === 'x' ? s.x + u : s.x, z = s.ax === 'x' ? s.z : s.z + u, y = strassenHoehe(x, z);
      const m = new THREE.Mesh(this.klotz, this.stoff); m.position.set(x, y, z); if (s.ax !== 'x') m.rotation.y = Math.PI / 2; m.castShadow = m.receiveShadow = true;
      const l = new THREE.Mesh(this.lampe, this.licht); l.position.y = H + 0.2; m.add(l); g.add(m);
      // the box is kept and switched off (the grid of the collision cannot forget one)
      const dx = s.ax === 'x' ? B / 2 : T / 2, dz = s.ax === 'x' ? T / 2 : B / 2, key = `${x.toFixed(1)}|${z.toFixed(1)}|${s.ax}`;
      let k = this.kaesten.get(key);
      if (!k) { k = { x0: x - dx, x1: x + dx, z0: z - dz, z1: z + dz, y0: y - 0.2, y1: y + H, art: 'beton' }; this.raum.dazu(k); this.kaesten.set(key, k); }
      k.aus = false; s.kaesten.push(k);
    }
  }
  ab(s) { if (s.bild) this.scene.remove(s.bild); for (const k of s.kaesten || []) k.aus = true; s.bild = null; s.kaesten = []; }
  schritt(dt) { if ((this.blink += dt) > 0.45) { this.blink = 0; this.an = !this.an; this.licht.color.setHex(this.an ? 0xff3a4a : 0x7a1c28); } }
}
