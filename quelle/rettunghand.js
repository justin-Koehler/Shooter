// Jonas' own hands in the rescue (rettung.js): reaching under the frame, carrying the weight, the two knocks, pulling the
// driver out and holding him up. The gloves are the ones on the rifle (waffe.py: hand_r, hand_l), in the weapon's camera.
// handPose says where they belong (no picture in it), Rettungshaende eases them there.
import * as THREE from 'three';
import { klemm, weich } from './mathe.js';

export const KLOPF_DAUER = 0.32;   // seconds of one knock, out and back

// a pose is [x, y, z, rx, ry, rz] in the camera's space (−z ahead, +y up): where the glove is and how it is turned
const BEREIT = { l: [-0.24, -0.27, -0.55, 0.5, 0.2, 0.3], r: [0.24, -0.27, -0.55, 0.5, -0.2, -0.3] };
const TRAGEN = { l: [-0.27, 0.02, -0.6, 1.15, 0.15, 0.25], r: [0.27, 0.02, -0.6, 1.15, -0.15, -0.25] };
const ZIEHEN = { l: [-0.13, -0.2, -0.68, 0.15, -0.2, 0.7], r: [0.15, -0.22, -0.68, 0.15, 0.2, -0.7] };
const STUETZEN = { l: [0.05, -0.21, -0.5, 0.2, -0.9, 0.5], r: [0.3, -0.27, -0.55, 0.1, 0.5, -0.9] };   // his wrist, his back

const GRIFFE = { l: [-0.2, -0.28, -0.58, 0.2, -0.1, 0.5], r: [0.2, -0.28, -0.58, 0.2, 0.1, -0.5] };

// one blow on the door, in the axe's place [x, y, z, rx, rz]: grip, wind up, accelerate, impact and hold, recoil, back
const HIEB = [[0, 0.22, -0.52, -0.58, -0.95, 0.3], [0.12, 0.24, -0.47, -0.58, -0.8, 0.2], [0.3, 0.34, -0.36, -0.6, -0.3, -0.35],
  [0.43, 0.08, -0.4, -0.7, -1.4, 0.55], [0.49, 0.08, -0.4, -0.7, -1.4, 0.55], [0.69, 0.18, -0.43, -0.62, -1.1, 0.4], [0.9, 0.22, -0.52, -0.58, -0.95, 0.3]];
// A: { dauer, treffer } of the blow (axt.js); the table is stretched so that its impact falls on treffer
export function tuerHiebPose(t, A) {
  const u = t < A.treffer ? t / A.treffer * 0.43 : 0.43 + (t - A.treffer) / (A.dauer - A.treffer) * 0.47;
  let i = 1; while (i < HIEB.length - 1 && u > HIEB[i][0]) i++;
  const a = HIEB[i - 1], b = HIEB[i], q = klemm((u - a[0]) / (b[0] - a[0])), w = b[0] === 0.43 ? q * q : weich(q);
  return a.slice(1).map((v, j) => v + (b[j + 1] - v) * w);
}

// pulling Daniel out, zug 0..1 over the 1.6 s: contact, he lets go, upper body, legs, he takes some of his weight
const ab = (z, von, bis) => weich(klemm((z - von) / (bis - von)));
export function zugPhasen(z) {
  const loesen = ab(z, 0.19, 0.375), rumpf = ab(z, 0.375, 0.59), beine = ab(z, 0.59, 0.78), stehen = ab(z, 0.78, 1);
  return { loesen, rumpf, beine, stehen, weg: 0.45 * rumpf + 0.55 * beine };   // weg: how far out of the car; the hands move with it
}

const plus = (p, d) => p.map((v, i) => v + (d[i] || 0));

// opening the locker, into the jacket, gloves tight, down to the axe (spindbild.js, 3.6 s): [second, left glove, right glove]
const SPIND = [
  [0, [-0.24, -0.45, -0.5, 0.4, 0.2, 0.3], [0.28, -0.4, -0.5, 0.4, -0.2, -0.3]],
  [0.25, [-0.24, -0.4, -0.52, 0.4, 0.2, 0.3], [0.03, -0.1, -0.74, 0.2, 0, -0.9]],
  [0.55, [-0.22, -0.32, -0.55, 0.4, 0.2, 0.3], [0.32, -0.14, -0.56, 0.2, -0.4, -0.9]],
  [0.9, [-0.15, -0.06, -0.72, 0.5, 0.2, 0.4], [0.15, -0.06, -0.72, 0.5, -0.2, -0.4]],
  [1.15, [-0.2, -0.12, -0.52, 0.6, 0.2, 0.5], [0.2, -0.12, -0.52, 0.6, -0.2, -0.5]],
  [1.5, [-0.42, 0, -0.52, 0.8, 0.3, 0.9], [0.42, 0, -0.52, 0.8, -0.3, -0.9]],
  [1.9, [-0.09, -0.27, -0.46, 0.6, 0.6, 0.2], [0.07, -0.25, -0.44, 0.6, -0.6, -0.2]],
  [2.2, [-0.09, -0.27, -0.46, 0.6, 0.6, 0.2], [0.03, -0.09, -0.46, 0.8, -0.5, -0.2]],
  [2.45, [-0.06, -0.19, -0.5, 0.2, 0.9, 0.3], [0.09, -0.2, -0.48, 0.2, -0.9, -0.5]],
  [2.75, [-0.22, -0.3, -0.54, 0.4, 0.2, 0.3], [0.34, -0.42, -0.55, 0.3, -0.2, -0.6]],
];
export function spindPose(t) {
  if (!(t >= 0) || t > 2.75) return null;   // from then on the axe comes up with its own hands
  const i = Math.max(1, SPIND.findIndex((p) => p[0] >= t)), [a, al, ar] = SPIND[i - 1], [b, bl, br] = SPIND[i], w = weich(klemm((t - a) / (b - a)));
  const misch = (p, q) => p.map((v, n) => v + (q[n] - v) * w);
  return { l: misch(al, bl), r: misch(ar, br) };
}

// szene: 'last' | 'trage' | 'spind', s: the running step, t: seconds, nah: one stands close enough → { l, r } or null (hands away)
export function handPose(szene, s, t, nah) {
  if (szene === 'spind') return spindPose(s.spind);
  if (szene === 'last') {
    const u = s.last; if (!u.gegriffen) return nah ? BEREIT : null;
    const z = Math.sin(t * 31) * 0.004 + Math.sin(t * 2.3) * 0.01, L = plus(TRAGEN.l, [0, z]);   // the weight trembles in both
    const k = s.klopfZeit > 0 ? 1 - s.klopfZeit / KLOPF_DAUER : 0;                               // the right one knocks: back, then against the metal
    const aus = k < 0.6 ? weich(k / 0.6) : 1 - weich((k - 0.6) / 0.4);
    return { l: L, r: plus(TRAGEN.r, [-0.09 * aus, z - 0.06 * aus, 0.12 * aus, -0.5 * aus]) };
  }
  if (szene === 'sammel' && !s.traegt) return null;
  if (szene === 'trage' || szene === 'sammel') {
    if (!s.traegt) {
      if (!nah) return null;
      const w = zugPhasen(klemm(s.zug)).weg, zurueck = [0, -0.04 * w, 0.22 * w, 0.25 * w];
      return { l: plus(ZIEHEN.l, zurueck), r: plus(ZIEHEN.r, zurueck) };
    }
    const schritt = -Math.abs(Math.sin(t * 3.7)) * 0.025;                                         // his uneven steps pull at both
    return { l: plus(STUETZEN.l, [0, schritt]), r: plus(STUETZEN.r, [0, schritt * 0.6]) };
  }
  // the hose nozzle (left in front, right at the valve) and what is carried in both arms (unfallbrand.js)
  if (szene === 'loeschen') return s.hat ? { l: [-0.05, -0.24, -0.62, 0.3, -0.3, 0.4], r: [0.22, -0.26, -0.45, 0.3, -0.1, -0.5] } : null;
  if (szene === 'bringen') return s.traegt === null || s.traegt === undefined ? null : { l: plus(GRIFFE.l, [-0.03, 0.04]), r: plus(GRIFFE.r, [0.03, 0.04]) };
  // the two handles of the stretcher (helios_kommt.js), low in front of him
  if (szene === 'bahre') {
    if (!s.traegt) return null;
    const schritt = -Math.abs(Math.sin(t * 5)) * 0.012;
    return { l: plus(GRIFFE.l, [0, schritt]), r: plus(GRIFFE.r, [0, schritt]) };
  }
  return null;
}

// Jonas lifts his open left hand as he passes a colleague (erste_wache.js); t: seconds since then
export const GRUSS_DAUER = 1.1;
export const grussPose = (t) => (t >= 0 && t < GRUSS_DAUER ? { l: [-0.36, -0.14 + Math.sin(Math.min(1, t / 0.5) * Math.PI) * 0.04, -0.74, 1.25, 0.1, -0.15 + Math.sin(t * 9) * 0.12], r: null } : null);

// hand_r is modelled round the pistol grip at the origin, hand_l under the handguard: these points become the glove's middle
const MITTE = { r: [0, 0, 0], l: [0.18, 0, 0.05] };

export class Rettungshaende {
  constructor(schuss) { this.schuss = schuss; this.h = null; this.da = 0; }
  _bau() {
    const von = { l: this.schuss.handL, r: this.schuss.handR }; if (!von.l || !von.r) return null;
    return Object.fromEntries(['l', 'r'].map((s) => {
      const g = new THREE.Group(), dreh = new THREE.Group(), o = von[s].clone(true);
      o.position.sub(new THREE.Vector3(...MITTE[s])); dreh.rotation.y = Math.PI / 2; dreh.add(o); g.add(dreh);
      g.traverse((q) => { q.frustumCulled = false; q.visible = true; });
      g.visible = false; this.schuss.halter.add(g); return [s, g];
    }));
  }
  // pose: from handPose, or null – then they sink out of the picture
  schritt(dt, pose) {
    if (!pose && !this.da) return;
    if (!(this.h ||= this._bau())) return;
    const neu = !this.da; this.da = klemm(this.da + (pose ? dt : -dt) / 0.3);
    if (pose) this.letzte = pose;
    const tief = (1 - weich(this.da)) * 0.35, q = neu ? 1 : Math.min(1, 14 * dt);
    for (const s of ['l', 'r']) {
      const g = this.h[s], p = this.letzte[s]; g.visible = !!p && this.da > 0; if (!p) continue;
      const [x, y, z, rx, ry, rz] = p;
      g.userData.y = neu || g.userData.y === undefined ? y : g.userData.y + (y - g.userData.y) * q;
      g.position.set(neu ? x : g.position.x + (x - g.position.x) * q, g.userData.y - tief, neu ? z : g.position.z + (z - g.position.z) * q);
      g.rotation.set(rx, ry, rz);
    }
  }
}
