// Traffic lights of the big city: poles with a mast arm at every crossing with phases (strassennetz.js), and the lit lamps, also on
// the hand-placed poles of Grand Avenue. Two draw calls: all poles, all burning lamps. They show what the traffic obeys.
import * as THREE from 'three';
import { Form } from './brooklynform.js';
import { ampel, KOEPFE } from './stadt_ga_strasse.js';
import { STRASSE_GA } from './stadt_grandavenue.js';
import { hoeheBei } from './stadtplan.js';
import { beimBlick } from './sicht.js';

const FARBEN = { gruen: new THREE.Color(0.08, 1.5, 0.55), gelb: new THREE.Color(2, 1.05, 0.08), rot: new THREE.Color(2.3, 0.16, 0.1) }, HOCH = { gruen: 0.19, gelb: 0.5, rot: 0.81 }, WEIT = { kartoffel: 60, niedrig: 90, mittel: 140, hoch: 190 };
const o = {}, _m = new THREE.Matrix4(), _r = new THREE.Matrix4();

// where the poles stand: for every lane that comes to a light on the far right corner, where it only turns on the near one. → [{ x, z, a, neu, koepfe: [lane or null, lane or null] }]
export function ampelPlan(netz, frei = () => true) {
  const P = STRASSE_GA.ampeln.map(([x, z, a]) => ({ x, z, a, neu: false, koepfe: [null, null] })), hin = (p, i) => { const w = p.a + KOEPFE[i][2]; return [Math.sin(w), Math.cos(w)]; };   // where a head looks
  for (const k of netz.kreuzungen) if (k.ampel) {
    const hier = P.filter((p) => !p.neu && Math.hypot(p.x - k.x, p.z - k.z) < 27);
    for (const e of k.rein) {
      e.bei(e.l, o); const dx = o.dx, dz = o.dz; let da = false; for (const p of hier) for (let i = 0; i < 2; i++) { const [x, z] = hin(p, i); if (x * dx + z * dz < -0.8 && !p.koepfe[i]) { p.koepfe[i] = e; da = true; } } if (da) continue;
      const g = e.raus.find((q) => q.art === 0), q = {}; if (g) g.nach.bei(0, q); else { q.x = o.x; q.z = o.z; } const rx = -dz, rz = dx, halb = (g ? g.nach : e).halb, m = (g ? g.nach : e).m;
      for (const [r, v] of [[1, 0.6], [1, 2.4], [1, -1.2], [2, 1], [1.6, -3], [1, 4.5]]) { const x = q.x + rx * (halb - m + r) + dx * v, z = q.z + rz * (halb - m + r) + dz * v; if (!frei(x, z)) continue; const nr = P.findIndex((p) => p.neu && Math.hypot(p.x - x, p.z - z) < 3); if (nr >= 0) continue; P.push({ x, z, a: Math.atan2(dz, -dx), neu: true, koepfe: [e, e.gegen ? k.rein.find((n) => n !== e && n.phase === e.phase) || null : null] }); break; }
    }
  } return P;
}
export class Ampelbild {
  constructor(welt, stoff, verkehr) {
    this.V = verkehr; const raum = verkehr.raum, frei = (x, z) => verkehr._frei(x, z, 0.3, hoeheBei(x, z)); this.P = ampelPlan(verkehr.netz, frei); const neu = this.P.filter((p) => p.neu); for (const p of this.P) p.y = hoeheBei(p.x, p.z);
    for (const p of neu) raum.dazu({ x0: p.x - 0.14, x1: p.x + 0.14, z0: p.z - 0.14, z1: p.z + 0.14, y0: p.y, y1: p.y + 4.6, laterne: true });
    const f = new Form(); ampel(f); this.mast = new THREE.InstancedMesh(f.geometrie(), stoff, Math.max(1, neu.length)); this.mast.name = 'ampel_mast'; this.licht = new THREE.InstancedMesh(new THREE.CircleGeometry(0.105, 10), new THREE.MeshBasicMaterial({ fog: true }), this.P.length * 2); this.licht.name = 'ampel_licht'; this.licht.setColorAt(0, FARBEN.rot);
    for (const q of [this.mast, this.licht]) { q.frustumCulled = false; q.instanceMatrix.setUsage(THREE.DynamicDrawUsage); welt.add(q); } this.mast.castShadow = this.mast.receiveShadow = true; this.uhr = 0; this.ort = null; for (const p of this.P) p.m = new THREE.Matrix4().makeRotationY(p.a).setPosition(p.x, p.y, p.z);
    beimBlick((ort, sieht) => { this.ort = ort; let n = 0; const weit = WEIT[verkehr.stufe] || 140; for (const p of this.P) { p.nah = Math.hypot(p.x - ort.x, p.z - ort.z) < weit && sieht(p.x, p.y + 3, p.z, 5); if (p.nah && p.neu) this.mast.setMatrixAt(n++, p.m); } this.mast.count = n; this.mast.visible = n > 0; this.mast.instanceMatrix.needsUpdate = true; this.uhr = 0; this.schritt(0); });
  }
  // the lamps change a few times a second at most
  schritt(dt) {
    if ((this.uhr -= dt) > 0 || !this.ort) return; this.uhr = 0.15; let n = 0; for (const p of this.P) if (p.nah) for (let i = 0; i < 2; i++) { const e = p.koepfe[i]; if (!e) continue; const L = this.V.licht(e), k = KOEPFE[i]; _m.makeTranslation(0, HOCH[L], 0.168).premultiply(_r.makeRotationY(k[2]).setPosition(0, k[0], k[1])).premultiply(p.m); this.licht.setMatrixAt(n, _m); this.licht.setColorAt(n++, FARBEN[L]); }
    this.licht.count = n; this.licht.visible = n > 0; this.licht.instanceMatrix.needsUpdate = this.licht.instanceColor.needsUpdate = true;
  }
}
