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
  const me = T.arm_r.children.find((c) => c.isMesh); me.geometry.computeBoundingBox(); const b = me.geometry.boundingBox;
  o.position.set((b.min.x + b.max.x) / 2, b.min.y + (art === 'tasche' ? -0.1 : 0.04), (b.min.z + b.max.z) / 2 - 0.05); T.arm_r.add(o);
}

const HAND = { telefon: 'telefon', ruft: 'telefon', tippen: 'telefon', foto: 'telefon', kaffee: 'becher', zeitung: 'zeitung', essen: 'brot' };
export const HOCKT = new Set(['duckt', 'schuhe', 'hilft']);

// g: the figure, v: the resident, t: the clock; az: what is to be seen
export function pose(g, v, az, t) {
  const innen = g.children[0], T = innen && innen.teil; if (!T || !T.arm_r) return;
  const sitzt = v.az === 'sitzen', geht = !!v.sw, A = T.arm_r.rotation, B = T.arm_l.rotation, p = v.nr * 2.39;
  const alt = v.p && v.p.beruf === 'rentner';
  let ding = HAND[az] || null;
  if (T.rumpf && !HOCKT.has(az)) T.rumpf.rotation.set(alt ? -0.14 : 0, 0, 0);
  if (sitzt) { T.bein_l.rotation.x = T.bein_r.rotation.x = 1.45; A.x = B.x = 0.35; A.z = -0.12; B.z = 0.12; }
  else if (!geht) {
    // nobody stands like a shop window doll: weight on one leg, breathing, looking around, each in their own time
    B.x = Math.sin(t * 0.9 + p) * 0.05; A.x = -B.x; B.z = -0.07; A.z = 0.07;
    if (T.rumpf && !HOCKT.has(az)) { T.rumpf.rotation.y = Math.sin(t * 0.31 + p) * Math.sin(t * 0.13 + p * 2) * 0.55; T.rumpf.rotation.z = Math.sin(t * 0.45 + p) * 0.035; }
    T.bein_l.rotation.z = v.nr % 2 ? -0.07 : 0; T.bein_r.rotation.z = v.nr % 2 ? 0 : 0.07;
  } else { A.z = B.z = 0; }
  if (!sitzt && geht) T.bein_l.rotation.z = T.bein_r.rotation.z = 0;
  if (v.gruss && !sitzt && v.nr % 3 === 0) A.z = 2.5 + Math.sin(t * 8) * 0.25;
  if (v.sprung > 0) { B.z = -1.9; A.z = 1.9; }
  if (az === 'reden' || az === 'plaudert') { A.x = Math.max(0, Math.sin(t * 2.3 + p)) * 0.9; B.x = Math.max(0, Math.sin(t * 1.7 + p * 3) - 0.3) * 0.8; }
  if (az === 'haende') if (alt || v.nr % 2) { A.x = B.x = -0.35; A.z = -0.25; B.z = 0.25; } else { A.x = B.x = 0.55; A.z = -0.5; B.z = 0.5; }
  if (az === 'verkaufen') B.x = 0.5 + Math.sin(t * 1.4 + p) * 0.3;
  if (az === 'fuettern') A.x = 0.5 + Math.max(0, Math.sin(t * 2.1)) * 1.1;
  if (az === 'musik') { B.x = 1.0; A.x = 0.9 + Math.sin(t * 7) * 0.22; }
  if (az === 'telefon' || az === 'ruft') { A.x = 2.0; A.z = -0.6; }
  if (az === 'tippen') { A.x = 0.95 + Math.sin(t * 9 + p) * 0.03; A.z = -0.2; }
  if (az === 'foto') { A.x = B.x = 1.65; A.z = -0.3; B.z = 0.3; }
  if (az === 'kaffee') A.x = 0.8 + Math.max(0, Math.sin(t * 0.8 + p) - 0.6) * 3.6;
  if (az === 'essen') A.x = 0.8 + Math.max(0, Math.sin(t * 1.1 + p) - 0.4) * 2.4;
  if (az === 'zeitung') { A.x = B.x = 0.95; A.z = -0.1; B.z = 0.1; }
  if (az === 'spielen') A.x = B.x = 1.1 + Math.abs(Math.sin(t * 4)) * 0.8;
  if (az === 'hilft') A.x = 0.9 + Math.sin(t * 3) * 0.2;
  if (!ding && geht && v.unterwegs && v.nr % 5 === 1 && v.angst <= 0) { ding = 'tasche'; A.x *= 0.25; }
  halte(innen, T, ding);
}
