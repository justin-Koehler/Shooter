// The people of the traffic as figures: seated in the cars (one instanced mesh per face, from the residents' models) and on
// foot when they have got out (fahrer.js).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { figurNetz, koerperStoff } from './leute.js';
import { vergroebere } from './fernfigur.js';
import { Form } from './brooklynform.js';
import { koerperlage } from './volk.js';

// drawn at once at most; drivers first
export const PLATZ = { hoch: 40, mittel: 24, niedrig: 14, kartoffel: 6 };
const GESICHTER = { hoch: 6, mittel: 4, niedrig: 3, kartoffel: 2 };
const FARBEN = [0x8a5a3a, 0x4a6a8a, 0x7a3a4a, 0x5a7a4a, 0x6a5a8a, 0x8a7a3a];

// a resident in one piece, arms to the wheel, without legs (the doors hide them); hips 0.45 over the seat point
export function sitzNetz(M, i) {
  const g = figurNetz(FARBEN[i], M, null, i), T = g.children[0].teil; if (!T) return null;
  T.arm_l.rotation.x = T.arm_r.rotation.x = 1.05; const hips = T.rumpf.position.y; T.bein_l.visible = T.bein_r.visible = false;
  g.updateMatrixWorld(true); const teile = [];
  g.traverseVisible((o) => { if (o.isMesh) teile.push(o.geometry.clone().applyMatrix4(o.matrixWorld)); });
  let n = mergeGeometries(teile); if (Form.grob) n = vergroebere(n, 0.05, hips + 0.55);   // behind the windows of a car; the face stays
  n.translate(0, 0.45 - hips, 0); return n;
}

export class Insassen {
  constructor(scene, M, boden) { Object.assign(this, { scene, M, boden }); this.netze = []; this.draussen = new Map(); this.uhr = 0; }
  _netz(i) {
    if (this.netze[i] !== undefined) return this.netze[i]; const g = sitzNetz(this.M, i); if (!g) return (this.netze[i] = null);
    const m = new THREE.InstancedMesh(g, koerperStoff(), PLATZ.hoch); m.name = 'insassen'; m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.scene.add(m); return (this.netze[i] = m);
  }
  // V: the traffic (stadtverkehr.js)
  schritt(dt, V) {
    this.uhr += dt; if (!this.M || !this.M.buerger_a) return;
    const max = PLATZ[V.stufe] || PLATZ.mittel, arten = GESICHTER[V.stufe] || 4; for (const m of this.netze) if (m) m.count = 0;
    let n = 0; for (let gast = 0; gast < 2; gast++) for (const q of V.fahrer) { if (n >= max || +q.gast !== gast) continue; const m = this._netz(q.saat % arten); if (!m) continue; m.setMatrixAt(m.count++, q.m); n++; }
    for (const m of this.netze) if (m) { m.instanceMatrix.needsUpdate = true; m.visible = m.count > 0; }
    this._zuFuss(V.zuFuss, dt);
  }
  _zuFuss(Z, dt) {
    for (const [p, g] of this.draussen) if (!Z.includes(p)) { this.scene.remove(g); this.draussen.delete(p); }
    for (const p of Z) {
      let g = this.draussen.get(p); if (!g) { const i = p.saat % GESICHTER.hoch; g = figurNetz(FARBEN[i], this.M, null, i); g.name = 'ausgestiegen'; this.scene.add(g); this.draussen.set(p, g); }
      const u = g.userData, tief = p.az === 'duckt', rennt = p.az === 'flieht'; g.position.set(p.x, this.boden(p.x, p.z), p.z); g.rotation.set(0, p.w, 0, 'YXZ'); p.zuck -= dt; p.hinkt -= dt; koerperlage(g, p, this.uhr);
      if (u.tief !== tief) u.hocke((u.tief = tief));
      u.gehe(Math.sin(this.uhr * (rennt ? 13 : 7) + p.saat) * p.sw * (rennt ? 0.8 : 0.45));
      const T = g.children[0] && g.children[0].teil; if (!T || !T.arm_r || tief) continue;
      T.arm_r.rotation.z = 0; if (p.az === 'schimpft') { T.arm_r.rotation.x = 2.2 + Math.sin(this.uhr * 9 + p.saat) * 0.5; T.arm_l.rotation.x = 0.6; }
    }
  }
}
