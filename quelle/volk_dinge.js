// What a resident holds (phone, cup, paper, shopping bag) and how they stand, sit and move their arms. Only the picture:
// volk.js decides what somebody does (v.macht), this poses the parts of the figure (leute.js).
import * as THREE from 'three';

const kasten = (w, h, d, farbe) => { const g = new THREE.BoxGeometry(w, h, d), m = new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.7 }); return { g, m }; };
let DINGE = null;
const dinge = () => (DINGE ||= {
  telefon: kasten(0.08, 0.15, 0.03, 0x20242c), becher: kasten(0.09, 0.13, 0.09, 0xf2ead8), zeitung: kasten(0.56, 0.36, 0.02, 0xd8d2c0),
  tasche: kasten(0.14, 0.32, 0.34, 0xb0653f), brot: kasten(0.16, 0.07, 0.07, 0xc98a3c),
});

// the thing in the right hand (or before the chest); others stay hidden
function halte(innen, T, art) {
  const D = (innen.userData.dinge ||= {});
  for (const n in D) D[n].visible = n === art;
  if (!art || D[art]) return;
  const d = dinge()[art], o = new THREE.Mesh(d.g, d.m); o.name = art; D[art] = o;
  if (art === 'zeitung') { o.position.set(0, 1.12, -0.44); o.rotation.x = -0.35; innen.add(o); return; }
  const haengt = art === 'tasche' ? -0.14 : 0, u = T.unterarm_r;
  if (u) { const h = u.userData.hand; o.position.set(h.x - 0.02, h.y + haengt, h.z - 0.03); u.add(o); return; }
  const me = T.arm_r.children.find((c) => c.isMesh); me.geometry.computeBoundingBox(); const b = me.geometry.boundingBox;
  o.position.set((b.min.x + b.max.x) / 2, b.min.y + 0.04 + haengt, (b.min.z + b.max.z) / 2 - 0.05); T.arm_r.add(o);
}

const HAND = { telefon: 'telefon', ruft: 'telefon', tippen: 'telefon', foto: 'telefon', kaffee: 'becher', zeitung: 'zeitung', essen: 'brot' };
export const HOCKT = new Set(['duckt', 'schuhe', 'hilft']);

// Arms are posed by where the upper arm and the forearm point, for the right arm: x outwards, y up, z backwards
// (so −z is forward). The left arm is the mirror image. [upper, fore]
const LOCKER = [[0.13, -1, 0.03], [0.05, -1, -0.24]];
const TASCHEN = [[0.3, -1, 0.14], [-0.3, -1, -0.2]];          // hands in the pockets
const VERSCHRAENKT = [[0.14, -1, -0.34], [-1, 0.1, -0.42]];
const VERSCHRAENKT_2 = [[0.14, -1, -0.38], [-1, -0.04, -0.55]];
const HUEFTE = [[0.72, -0.75, 0.2], [-0.85, -0.55, -0.05]];   // hand on the hip
const RUECKEN = [[0.12, -1, 0.34], [-0.75, -0.5, 0.42]];
const GEFALTET = [[0.1, -1, -0.24], [-0.62, -0.72, -0.42]];
const SCHOSS = [[0.1, -1, -0.34], [-0.28, -0.3, -1]];
// six ways of standing: right arm, left arm, which leg carries the weight (±1, 0 both), head tilt, shoulder drop
const HALTUNG = [
  { r: LOCKER, l: LOCKER, last: 1, neig: 0.05, schulter: 0.016 },
  { r: TASCHEN, l: TASCHEN, last: -1, neig: -0.04, schulter: -0.008 },
  { r: VERSCHRAENKT, l: VERSCHRAENKT_2, last: 0, neig: 0.07, schulter: 0 },
  { r: HUEFTE, l: LOCKER, last: -1, neig: -0.1, schulter: 0.024 },
  { r: RUECKEN, l: RUECKEN, last: 0, neig: -0.03, schulter: 0 },
  { r: GEFALTET, l: GEFALTET, last: 1, neig: 0.09, schulter: -0.012 },
  { r: LOCKER, l: TASCHEN, last: 1, neig: -0.07, schulter: -0.018 },
];
export const HALTUNGEN = HALTUNG.length;

const RUHE = new THREE.Vector3(), ZIEL = new THREE.Vector3(), Q = new THREE.Quaternion(), UNTEN = new THREE.Vector3(0, -1, 0);
// turn the upper arm and the forearm towards their directions; wie: how far this frame (soft changes between poses)
function arm(O, U, dir, seite, wie) {
  if (!O) return;
  const ist = (O.userData.ist ||= [new THREE.Vector3(dir[0][0] * seite, dir[0][1], dir[0][2]).normalize(), new THREE.Vector3(dir[1][0] * seite, dir[1][1], dir[1][2]).normalize()]);
  for (let k = 0; k < 2; k++) ist[k].lerp(ZIEL.set(dir[k][0] * seite, dir[k][1], dir[k][2]).normalize(), wie).normalize();
  if (!U) { O.quaternion.setFromUnitVectors(UNTEN, ZIEL.copy(ist[0]).add(ist[1]).normalize()); return; }   // no elbow: in between
  O.quaternion.setFromUnitVectors(RUHE.copy(O.userData.ell).normalize(), ist[0]);
  U.quaternion.setFromUnitVectors(RUHE.copy(U.userData.hand).normalize(), ist[1]).premultiply(Q.copy(O.quaternion).invert());
}

// which arms somebody shows while doing something; null: the standing pose stays
function tut(az, v, t, p, alt) {
  const w = (f, o = 0) => Math.sin(t * f + p + o);
  switch (az) {
    case 'telefon': case 'ruft': return { r: [[0.3, -0.8, -0.5], [-0.3, 1, 0.22]] };
    case 'tippen': return { r: [[0.1, -1, -0.2], [-0.4, 0.2 + w(9) * 0.03, -1]], l: [[0.1, -1, -0.2], [-0.45, 0.1, -1]] };
    case 'kaffee': return { r: w(0.8) > 0.6 ? [[0.2, -0.85, -0.45], [-0.45, 0.95, -0.2]] : [[0.12, -1, -0.08], [-0.2, 0.05, -1]] };
    case 'essen': return { r: w(1.1) > 0.4 ? [[0.2, -0.85, -0.45], [-0.45, 0.95, -0.2]] : [[0.12, -1, -0.12], [-0.3, 0, -1]] };
    case 'zeitung': return { r: [[0.14, -1, -0.34], [-0.25, 0.12, -1]], l: [[0.14, -1, -0.34], [-0.25, 0.12, -1]] };
    case 'foto': return { r: [[0.2, -0.6, -0.75], [-0.45, 0.75, -0.55]], l: [[0.2, -0.6, -0.75], [-0.45, 0.75, -0.55]] };
    case 'reden': case 'plaudert': return {   // one hand talks, then the other
      r: w(0.45) > -0.3 ? [[0.16, -1, -0.24], [0.15 + w(1.9) * 0.25, 0.1 + Math.max(0, w(2.3)) * 0.5, -1]] : null,
      l: w(0.45) <= -0.3 ? [[0.16, -1, -0.24], [0.15 + w(1.7) * 0.25, 0.1 + Math.max(0, w(2.7)) * 0.5, -1]] : null };
    case 'haende': return alt || v.nr % 2 ? { r: RUECKEN, l: RUECKEN } : { r: GEFALTET, l: GEFALTET };
    case 'verkaufen': return { l: [[0.18, -1, -0.3], [0.2 + w(1.4) * 0.3, 0.15, -1]] };
    case 'fuettern': return { r: [[0.15, -1, -0.3], [0.1, Math.max(0, w(2.1)) * 0.7 - 0.2, -1]] };
    case 'musik': return { r: [[0.3, -1, -0.2], [-0.7, -0.1 + w(7) * 0.2, -0.7]], l: [[0.35, -0.9, -0.3], [-0.2, 0.55, -0.8]] };
    case 'spielen': return { r: [[0.3, -0.6, -0.7], [0, 0.4 + Math.abs(w(4)), -0.8]], l: [[0.3, -0.6, -0.7], [0, 0.4 + Math.abs(w(4)), -0.8]] };
    case 'hilft': return { r: [[0.1, -0.7, -0.75], [-0.1, -0.5 + w(3) * 0.15, -1]], l: [[0.1, -0.7, -0.75], [-0.1, -0.5, -1]] };
    default: return null;
  }
}

export const BLENDE = 0.45;   // seconds from one stance into the next
// after a change of what somebody does, every joint turns from where it was to where it now belongs
export function ueberblende(S, teile, tut, dt) {
  const M = (S.blende ||= { tut, f: 1, war: teile.map(() => null), von: teile.map(() => null) });
  if (M.tut !== tut) { M.tut = tut; M.f = 0; teile.forEach((o, i) => { if (M.war[i]) (M.von[i] ||= new THREE.Quaternion()).copy(M.war[i]); }); }
  M.f = Math.min(1, M.f + dt / BLENDE);
  const w = M.f * M.f * (3 - 2 * M.f);
  teile.forEach((o, i) => {
    if (!o) return;
    if (M.f < 1 && M.von[i]) o.quaternion.slerpQuaternions(M.von[i], Q.copy(o.quaternion), w);
    (M.war[i] ||= new THREE.Quaternion()).copy(o.quaternion);
  });
}

// g: the figure, v: the resident, t: the clock, dt: frame; az: what is to be seen
export function pose(g, v, az, t, dt = 0.1) {
  const innen = g.children[0], T = innen && innen.teil; if (!T || !T.arm_r) return;
  const O = T.arm_r, P = T.arm_l, sitzt = v.az === 'sitzen', geht = !!v.sw, p = v.nr * 2.39, wie = Math.min(1, dt * 7);
  if (T.bein_l) T.bein_l.rotation.y = T.bein_r.rotation.y = 0;
  const alt = v.p && v.p.beruf === 'rentner';
  // where the figure's parts rest, remembered once
  const S = (g.userData.stand ||= { r: O.position.y, l: P.position.y, rumpf: T.rumpf ? T.rumpf.position.x : 0 });
  let ding = HAND[az] || null;
  // who stands around changes the pose now and then, each at their own time
  const h = HALTUNG[(v.nr * 3 + Math.floor((t + p * 5) / (14 + (v.nr % 5) * 3))) % HALTUNG.length];
  const ruht = !geht && !sitzt && !HOCKT.has(az);
  if (T.rumpf && !HOCKT.has(az)) { T.rumpf.rotation.set(alt ? -0.14 : 0, 0, 0); T.rumpf.position.x = S.rumpf; }
  O.position.y = S.r; P.position.y = S.l;
  if (T.kopf) T.kopf.rotation.set(0, 0, 0);
  if (geht && !sitzt) {
    // walking: gehe() swings the upper arms, the elbows give
    O.userData.ist = P.userData.ist = null; O.rotation.y = P.rotation.y = 0; O.rotation.z = 0.05; P.rotation.z = -0.05;
    for (const [o, u] of [[O, T.unterarm_r], [P, T.unterarm_l]]) if (u) u.rotation.set(0.24 + Math.max(0, o.rotation.x) * 0.7, 0, 0);
    T.bein_l.rotation.z = T.bein_r.rotation.z = 0;
    if (T.kopf) T.kopf.rotation.set(0, Math.sin(t * 0.4 + p) * 0.18, 0);
  } else {
    let r = h.r, l = h.l;
    if (sitzt) { T.bein_l.rotation.x = T.bein_r.rotation.x = 1.45; r = l = SCHOSS; }
    else if (ruht) {
      // weight on one leg: the hips go over it, the other leg rests a little ahead and out; one shoulder drops
      const last = h.last;
      T.bein_r.rotation.z = last > 0 ? -0.035 : last < 0 ? 0.11 : 0.05; T.bein_l.rotation.z = last < 0 ? 0.035 : last > 0 ? -0.11 : -0.05;
      T.bein_r.rotation.x = last < 0 ? 0.09 : 0; T.bein_l.rotation.x = last > 0 ? 0.09 : 0;
      if (T.rumpf) {
        T.rumpf.position.x = S.rumpf + last * 0.028; T.rumpf.rotation.z = last * 0.045 + Math.sin(t * 0.45 + p) * 0.018;
        T.rumpf.rotation.y = Math.sin(t * 0.31 + p) * Math.sin(t * 0.13 + p * 2) * 0.22;
      }
      O.position.y = S.r - h.schulter; P.position.y = S.l + h.schulter;
    }
    const a = tut(az, v, t, p, alt); if (a) { r = a.r || (sitzt ? SCHOSS : LOCKER); l = a.l || (sitzt ? SCHOSS : LOCKER); }
    if (v.gruss && !sitzt && v.nr % 3 === 0) r = [[0.9, 0.1, -0.2], [0.1 + Math.sin(t * 8) * 0.35, 1, -0.12]];
    if (v.sprung > 0 || v.stolper > 0) r = l = [[1, 0.15, 0], [0.7, 0.75, -0.1]];
    const atem = Math.sin(t * 1.9 + p) * 0.012;                 // breathing lifts the shoulders
    O.position.y += atem * 0.5; P.position.y += atem * 0.5;
    arm(O, T.unterarm_r, r, 1, wie); arm(P, T.unterarm_l, l, -1, wie);
    if (T.kopf) {
      const liest = az === 'tippen' || az === 'zeitung';
      T.kopf.rotation.set(liest ? -0.28 : Math.sin(t * 0.7 + p) * 0.035 + (az === 'plaudert' || az === 'reden' ? Math.sin(t * 3.1 + p) * 0.06 : 0),
        liest ? 0 : Math.sin(t * 0.23 + p * 1.7) * Math.sin(t * 0.11 + p) * 0.45, ruht ? h.neig : 0);
    }
  }
  // eyes on something: the head turns, the shoulders follow a little
  if (T.kopf && az !== 'tippen' && az !== 'zeitung' && Math.abs(v.kopf || 0) > 0.04) { T.kopf.rotation.y = v.kopf; if (T.rumpf && ruht) T.rumpf.rotation.y += v.kopf * 0.2; }
  if (!ding && geht && v.unterwegs && v.nr % 5 === 1 && v.angst <= 0) { ding = 'tasche'; O.rotation.x *= 0.25; if (T.unterarm_r) T.unterarm_r.rotation.x = 0.08; }
  ueberblende(g.userData, [O, P, T.unterarm_r, T.unterarm_l, T.bein_r, T.bein_l, T.rumpf, T.kopf], `${az}|${sitzt}|${geht}`, dt);
  halte(innen, T, ding);
}
