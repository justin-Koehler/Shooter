// Steam out of the manhole covers on every street of the big map, painted like the plumes of the power station (wolkendampf.js)
import * as THREE from 'three';
import { S, F, Form, lcg } from './brooklynform.js';
import { bauStoff } from './brooklynstoff.js';
import { KERN, land, verkehrsnetz } from './stadtplan.js';
import { NULLPUNKT } from './viertelton.js';
import { Wolkendampf } from './wolkendampf.js';

export const WEITE = 105, NAH = { kartoffel: 3, niedrig: 4, mittel: 7, hoch: 9 };
// [x, y, z] in the middle of a lane, about every 88 m; the block of mission 01 has its own (SZENEN_B.deckel)
export function orte() {
  const O = [], r = lcg(77); for (const s of verkehrsnetz().strassen) { let weg = 20 + r() * 30, sei = 1; s.punkte.forEach((p, i) => { const q = s.punkte[i + 1]; if (!q) return; const dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz) || 1; if ((weg -= l) > 0) return; const x = p[0] - dz / l * sei * s.halb * 0.42, z = p[2] + dx / l * sei * s.halb * 0.42;
    if ((x > KERN.x0 && x < KERN.x1 && z > KERN.z0 && z < KERN.suedOst) || !land(x, z, 3) || Math.hypot(x - NULLPUNKT[0], z - NULLPUNKT[1]) < 45 || O.some((o) => Math.hypot(o[0] - x, o[2] - z) < 45)) { weg = 8; return; } O.push([x, p[1], z]); weg = 70 + r() * 36; sei = -sei; }); } return O;
}
export class Strassendampf {
  constructor(scene, u) {
    const O = this.O = orte(), r = lcg(5), f = new Form(); this.L = O.map(([x, y, z]) => [x, y - 0.1, z, 0.5 + r() * 0.16, 3.6 + r() * 2.2, 2.2 + r(), 0.075 + r() * 0.03, 0.42 + r() * 0.14]);
    for (const [x, y, z] of O) f.in(x, y, z, r() * 3, () => { f.zyl(0, 0, 0.012, 0.024, 0.44, 0.44, 18, F('#6d7290'), S.metall); f.zyl(0, 0, 0.024, 0.029, 0.35, 0.35, 18, F('#3d4160'), S.metall); for (let i = -2; i < 3; i++) f.k(-0.24, 0.24, 0.029, 0.034, i * 0.11 - 0.02, i * 0.11 + 0.02, F('#14142a'), S.metall); });
    this.deckel = new THREE.Mesh(f.geometrie(), bauStoff()); this.deckel.name = 'strassendeckel'; this.deckel.receiveShadow = true; scene.add(this.deckel);
    this.W = new Wolkendampf(scene, u, this.L); this.W.netz.name = 'strassendampf'; this.k = [1e9, 0]; this.stufe = '';
  }
  // only the covers round the camera steam, the farthest first so that near ones lie on top
  schritt(stufe, sturm, k) {
    this.W.schritt(stufe, sturm, 13); if (Math.hypot(k.x - this.k[0], k.z - this.k[1]) < 4 && stufe === this.stufe) return; this.k = [k.x, k.z]; this.stufe = stufe;
    const n = this.L.map((l) => [Math.hypot(l[0] - k.x, l[2] - k.z), l]).filter((e) => e[0] < WEITE).sort((a, b) => a[0] - b[0]).slice(0, NAH[stufe] || 9).reverse(), g = this.W.netz.geometry; n.forEach(([, l], i) => { g.attributes.aOrt.array.set(l.slice(0, 4), i * 4); g.attributes.aArt.array.set(l.slice(4), i * 4); if (stufe === 'kartoffel' || stufe === 'niedrig') g.attributes.aArt.array[i * 4 + 3] = Math.min(0.98, l[7] * 1.8); }); g.attributes.aOrt.needsUpdate = g.attributes.aArt.needsUpdate = true; g.instanceCount = n.length; this.W.netz.visible = n.length > 0;
  }
}
