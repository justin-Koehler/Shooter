// STATION 9 – how the people of the story move (Justin's masterprompt 4.3 and 5). One layer over every rigid figure with the usual
// parts (teil: bein_l/r, arm_l/r, rumpf, kopf if it has one), so the new heads and bodies take it over unchanged: steps that match the
// ground covered, soft turning, breathing and shifting weight, looking, talking, short gestures and held poses.
// Skinned heroes (leben) walk by themselves and only get their speed. Front of a figure is +z, +x on a joint is "forward".
import * as THREE from 'three';

const klemm = (x) => Math.max(0, Math.min(1, x)), weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
const rund = (a) => Math.atan2(Math.sin(a), Math.cos(a)), nah = (a, b, dt, k) => a + (b - a) * Math.min(1, dt * k);
const BEIN = 0.92, ARM = 0.66;

// one-off gestures: seconds and what they add at strength e (0..1), u = how far through (0..1)
const GESTEN = {
  schreck: [1.3, (e, u) => ({ rumpf: [0.22 * e, 0, 0], kopf: [0.15 * e, 0], arm_l: [0.9 * e, -0.45 * e], arm_r: [0.7 * e, 0.45 * e], y: 0.07 * Math.sin(klemm(u * 4) * Math.PI) })],
  husten: [1.1, (e, u) => ({ rumpf: [-0.3 * e * Math.max(0, Math.sin(u * 19)), 0, 0], kopf: [-0.3 * e, 0], arm_r: [1.1 * e, -0.5 * e] })],
  huefte: [1.2, (e) => ({ rumpf: [0, 0.35 * e, -0.22 * e], x: 0.22 * e })],
  buecken: [2.4, (e) => ({ rumpf: [-0.75 * e, 0, 0], arm_l: [0.9 * e, 0], arm_r: [0.9 * e, 0], y: -0.08 * e })],
  nicken: [0.9, (e, u) => ({ kopf: [-0.22 * e * Math.abs(Math.sin(u * 6.3)), 0], rumpf: [-0.05 * e, 0, 0] })],
  rempeln: [0.55, (e) => ({ rumpf: [-0.12 * e, -0.55 * e, 0.12 * e], arm_r: [1.0 * e, -0.3 * e], x: 0.14 * e })],
  greifen: [0.7, (e) => ({ rumpf: [-0.18 * e, 0.2 * e, 0], arm_l: [1.35 * e, 0.1 * e] })],
  bremsen: [0.9, (e) => ({ rumpf: [0.3 * e, 0, 0], arm_l: [0.7 * e, -0.7 * e], arm_r: [1.4 * e, 0.2 * e], y: -0.12 * e })],
  zeig: [1.4, (e) => ({ arm_r: [1.55 * e, -0.1 * e], kopf: [0, 0.2 * e], rumpf: [-0.08 * e, 0.15 * e, 0] })],
  tasten: [1.2, (e, u) => ({ kopf: [-0.45 * e, 0], arm_r: [0.25 * e + 0.12 * Math.sin(u * 25) * e, -0.15 * e] })],
  atmen: [2.6, (e, u) => ({ rumpf: [0.07 * Math.sin(u * Math.PI) - 0.09 * weich((u - 0.5) * 2) * e, 0, 0], kopf: [-0.1 * e, 0] })],
  landen: [0.7, (e, u) => ({ rumpf: [-0.35 * e, 0, 0], arm_l: [0.5 * e, -0.35 * e], arm_r: [0.5 * e, 0.35 * e], y: -0.16 * Math.sin(klemm(u * 1.6) * Math.PI) })],
};
Object.assign(GESTEN, {
  tritt: [0.5, (e) => ({ bein_r: [0.75 * e], rumpf: [0.06 * e, 0, 0] })],
  ducken: [0.45, (e) => ({ y: -0.24 * e, rumpf: [-0.35 * e, 0, 0], arm_l: [-0.7 * e, 0], arm_r: [-0.7 * e, 0] })],
  wucht: [1.0, (e, u) => ({ y: -0.34 * e * (1 - 0.5 * u), rumpf: [-0.6 * e * (1 - u), 0, 0], arm_l: [0.5 * e, -0.8 * e], arm_r: [0.5 * e, 0.8 * e] })],
});
export function geste(d, name, dauer) { if (d) d.gesten = [...(d.gesten || []), { name, t: 0, d: dauer || GESTEN[name][0] }]; }
// a pose that stays until halte(d, name, null): { arm_l: [x, z], arm_r, rumpf: [x, y, z], kopf: [x, y] } – arms replace the swing
export function halte(d, name, pose) { if (!d) return; const h = (d.haltung ||= {}); if (pose) h[name] = pose; else delete h[name]; }

export const HALTUNG = {
  tasse: { arm_r: [0.62, -0.06] },
  tragen: { arm_l: [0.95, 0.12], arm_r: [0.95, -0.12], rumpf: [0.08, 0, 0] },   // something heavy in both hands
  verletzt: { rumpf: [-0.22, 0, 0.13], kopf: [-0.25, 0], arm_r: [0.5, 1.15] },   // the right arm over your shoulder
  stuetzen: { arm_l: [1.0, 0.35], rumpf: [-0.1, 0, 0] },
  lenkrad: { arm_l: [1.15, 0.05], arm_r: [1.15, -0.05], rumpf: [-0.12, 0, 0], kopf: [-0.2, 0] },
  reichen: { arm_r: [1.35, -0.12], rumpf: [-0.14, 0, 0] },
  telefon: { arm_r: [2.3, -0.55], kopf: [0, -0.15] },
  beschaemt: { rumpf: [-0.16, 0, 0], kopf: [-0.35, 0] },
  verschraenkt: { arm_l: [0.75, 0.55], arm_r: [0.85, -0.55] },
  skeptisch: { arm_l: [0.75, 0.55], arm_r: [0.85, -0.55], kopf: [0.05, 0], rumpf: [0.08, 0, 0.06] },
  kamera: { arm_l: [1.45, 0.3], arm_r: [1.45, -0.3], kopf: [-0.1, 0] },
  abzeichen: { arm_r: [0.95, -0.75], arm_l: [0.55, 0.15], kopf: [-0.3, 0], rumpf: [-0.18, 0, 0] },   // the thumb on the old badge
  tisch: { arm_l: [0.65, 0.12], arm_r: [0.65, -0.12], rumpf: [-0.08, 0, 0] },
};

// turn the head (or, without one, the upper body) to a point; null = back to whatever is interesting
export const blick = (d, ziel) => { if (d) d.blickZu = ziel; };

// d: the entry of offenbild (d.fig, d.o); w: { spieler: {x, z}, spricht: d | null }
export function regung(d, dt, w) {
  const f = d.fig; if (!f || dt <= 0) return;
  const R = d.R || (d.R = { x: f.position.x, z: f.position.z, v: 0, phase: 0, zeigt: f.rotation.y, kopf: 0, rumpf: 0, t: (f.position.x * 7 + f.position.z * 3) % 6.3 });
  const t = (R.t += dt), weg = Math.hypot(f.position.x - R.x, f.position.z - R.z); R.x = f.position.x; R.z = f.position.z;
  const v = weg > 1 ? 0 : weg / dt; R.v = nah(R.v, v, dt, v > R.v ? 9 : 12);   // a jump of a metre is a cut, not a step
  d.tempo = R.v;   // skinned heroes walk with this
  if (f.leben) { knochen(d, R, dt, w); return; }
  const huelle = !f.teil, innen = huelle ? f.children[0] : f, T = innen && innen.teil; if (!T || !T.bein_l) return;
  const s = huelle ? 1 : -1;   // wrapped figures look along -z inside: there +x already means forward
  // soft turning: the body follows a quick change of direction
  const dreh = rund(f.rotation.y - R.zeigt), schritt = Math.sign(dreh) * Math.min(Math.abs(dreh), dt * Math.max(2.5, Math.abs(dreh) * 9)); R.zeigt += schritt;
  if (huelle) innen.rotation.y = Math.PI + rund(R.zeigt - f.rotation.y);
  // steps: the cycle advances by the ground covered, so the feet do not slide
  const amp = R.v > 0.12 ? Math.min(0.62, 0.14 + R.v * 0.16) : 0; R.amp = nah(R.amp || 0, amp, dt, 10);
  const drehtAufDerStelle = R.amp < 0.05 && Math.abs(schritt) / dt > 1.2;
  if (R.amp > 0.02) R.phase += Math.min(weg, 0.6) / (2 * BEIN * Math.sin(Math.max(0.2, R.amp))) * Math.PI;
  else if (drehtAufDerStelle) R.phase += dt * 9;
  const sitzt = !!(f.userData.zustand?.hocke || d.sitzt), sw = sitzt ? 0 : Math.sin(R.phase) * (drehtAufDerStelle ? 0.16 : R.amp);
  if (f.userData.gehe) f.userData.gehe(sw); else { T.bein_l.rotation.x = s * sw; T.bein_r.rotation.x = -s * sw; }
  // standing: breathing and the weight going from one foot to the other
  const ruhe = 1 - klemm(R.v / 0.8), atem = Math.sin(t * 1.7) * 0.012, last = Math.sin(t * 0.37) * ruhe;
  const P = { rumpf: [atem - Math.min(0.2, R.v * 0.045), 0, 0.022 * last], kopf: [0, 0], bein_l: [0], bein_r: [0], arm_l: [-sw * 0.7, -0.03 - atem], arm_r: [sw * 0.7, 0.03 + atem], x: 0.012 * last, y: -BEIN * (1 - Math.cos(sw)) };
  // held poses, then gestures on top
  for (const h of Object.values(d.haltung || {})) { if (h.arm_l) P.arm_l = [...h.arm_l]; if (h.arm_r) P.arm_r = [...h.arm_r]; for (const n of ['rumpf', 'kopf']) if (h[n]) P[n] = P[n].map((x, i) => x + h[n][i]); }
  if (d.haltung?.tasse) P.arm_r[0] += 0.05 * Math.max(0, Math.sin(t * 0.8)) * Math.sin(t * 7);   // the thumb along the notch
  if (d.haltung?.abzeichen) { P.arm_r[0] += 0.07 * Math.sin(t * 5); P.arm_r[1] += 0.05 * Math.cos(t * 5); }
  const spricht = w.spricht === d;
  if (spricht) { P.kopf[0] += 0.07 * Math.sin(t * 7.3) * Math.sin(t * 2.1); P.rumpf[0] += 0.02 * Math.sin(t * 3.1); const g = Math.max(0, Math.sin(t * 1.9)); if (!d.haltung?.tasse && !d.haltung?.tragen) { P.arm_l[0] += 0.55 * g * ruhe; P.arm_l[1] -= 0.18 * g * ruhe; } else P.arm_r[0] += 0.12 * g; }
  f.userData.mund && f.userData.mund(spricht ? Math.abs(Math.sin(t * 11)) * (0.5 + 0.5 * Math.sin(t * 4.3)) : 0);
  lege(d, P, dt);
  if (d.sitzt) { P.y -= 0.42; P.bein_l[0] += 1.5; P.bein_r[0] += 1.5; }   // no knees: the legs go under the table
  for (const n of ['bein_l', 'bein_r']) if (P[n][0]) T[n].rotation.x = s * P[n][0];
  // looking: what the scene says, else who speaks, else the player close by. The head goes first, the shoulders follow.
  let ziel = d.blickZu; if (!ziel && !spricht && w.spricht?.fig && w.spricht.fig.position.distanceTo(f.position) < 9) ziel = [w.spricht.fig.position.x, w.spricht.fig.position.z];
  if (!ziel && w.spieler && Math.hypot(w.spieler.x - f.position.x, w.spieler.z - f.position.z) < 6) ziel = [w.spieler.x, w.spieler.z];
  const win = ziel && R.v < 1 && !sitzt ? rund(Math.atan2(ziel[0] - f.position.x, ziel[1] - f.position.z) - R.zeigt) : 0;
  const hinten = Math.abs(win) > 2.2, kopf = !!T.kopf;
  R.kopf = nah(R.kopf, hinten || !kopf ? 0 : Math.max(-1.1, Math.min(1.1, win)), dt, 9);
  R.rumpf = nah(R.rumpf, hinten ? 0 : kopf ? win * 0.3 : Math.max(-0.55, Math.min(0.55, win)), dt, kopf ? 3 : 5);
  P.rumpf[1] += R.rumpf; P.kopf[1] += R.kopf - (kopf ? R.rumpf : 0);
  for (const n of ['arm_l', 'arm_r']) if (T[n]) { T[n].rotation.x = s * P[n][0]; T[n].rotation.z = P[n][1]; }
  if (T.rumpf && !sitzt) T.rumpf.rotation.set(s * P.rumpf[0], P.rumpf[1], P.rumpf[2]);
  if (T.kopf) T.kopf.rotation.set(s * P.kopf[0], P.kopf[1], 0);
  if (huelle) innen.position.set(P.x, P.y, 0); else hebe(f, R, P.y);
}
// height on top of whoever places the figure (walking, jumping): never adds up
function hebe(f, R, y) { if (f.position.y !== R.gesetzt) R.boden = f.position.y; f.position.y = R.gesetzt = R.boden + y; }

// a skinned hero (Ori's skeleton): there -x is "forward" for every joint. She plays with her can while nothing is wrong.
function knochen(d, R, dt, w) {
  const f = d.fig, L = f.leben; if (!L._dreh) return;
  d.ritual = d.wer === 'chalk' && R.v < 0.2 && !d.ernst && w.spricht !== d && !(d.gesten || []).length;
  const P = { rumpf: [0, 0, 0], kopf: [0, 0], arm_l: [0, 0], arm_r: [0, 0], bein_l: [0], bein_r: [0], x: 0, y: 0 };
  for (const h of Object.values(d.haltung || {})) for (const n in h) P[n] = P[n].map((x, i) => x + (h[n][i] || 0));
  lege(d, P, dt);
  const ziel = d.blickZu || (w.spieler && Math.hypot(w.spieler.x - f.position.x, w.spieler.z - f.position.z) < 6 ? [w.spieler.x, w.spieler.z] : null);
  const win = ziel && R.v < 1 ? rund(Math.atan2(ziel[0] - f.position.x, ziel[1] - f.position.z) - f.rotation.y) : 0;
  R.kopf = nah(R.kopf, Math.abs(win) > 2.2 ? 0 : Math.max(-1, Math.min(1, win)), dt, 9);
  if (d.sitzt) P.y -= 0.45;
  const knie = d.sitzt ? 0 : Math.min(1.1, Math.max(0, -P.y) * 2.6);   // crouching bends the knees
  for (const b of ['l', 'r']) { const hoch = P['bein_' + b][0] + (d.sitzt ? 1.5 : 0); if (hoch || knie) { L._dreh('bein_' + b, -hoch - knie * 0.55); L._dreh('schenkel_' + b, knie + (d.sitzt ? 1.5 : 0)); L._dreh('fuss_' + b, -knie * 0.45); } }
  L._dreh('brust', -P.rumpf[0] * 0.5, P.rumpf[1] + R.kopf * 0.3, -P.rumpf[2]); L._dreh('rumpf', -P.rumpf[0] * 0.5); L._dreh('kopf', -P.kopf[0], P.kopf[1] + R.kopf * 0.7);
  L._dreh('arm_l', -P.arm_l[0], 0, -P.arm_l[1]); L._dreh('arm_r', -P.arm_r[0], 0, -P.arm_r[1]);
  hebe(f, R, P.y);
}
// gestures on top of a pose
function lege(d, P, dt) {
  d.gesten = (d.gesten || []).filter((g) => (g.t += dt) < g.d);
  for (const g of d.gesten) {
    const e = Math.min(weich(g.t / 0.18), weich((g.d - g.t) / 0.3)), A = GESTEN[g.name][1](e, g.t / g.d);
    for (const n in A) if (n === 'x' || n === 'y') P[n] += A[n]; else P[n] = P[n].map((x, i) => x + (A[n][i] || 0));
  }
}

// ---------- Funke's own hands in first person: a sleeve from below the picture to a point in the world, so they never grab past it
const AERMEL = new THREE.MeshStandardMaterial({ color: '#2b3350', roughness: 0.85 }), HANDSCHUH = new THREE.MeshStandardMaterial({ color: '#c8742c', roughness: 0.6 }), STREIFEN = new THREE.MeshStandardMaterial({ color: '#e8dc6a', roughness: 0.4 });
export function hand() {
  const g = new THREE.Group(), arm = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.115, 1, 12).translate(0, 0.5, 0), AERMEL), band = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.078, 0.04, 12), STREIFEN);
  const faust = new THREE.Group(); faust.scale.setScalar(1.2); const ballen = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.055, 0.11), HANDSCHUH), daumen = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.045, 3, 8), HANDSCHUH), finger = new THREE.Group();
  for (let i = 0; i < 4; i++) { const q = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.055, 3, 8), HANDSCHUH); q.rotation.x = Math.PI / 2; q.position.set(-0.033 + i * 0.022, 0, 0.042); finger.add(q); }
  finger.position.set(0, 0, 0.05); daumen.position.set(0.058, 0, 0.015); daumen.rotation.set(Math.PI / 2, 0, -0.6); faust.add(ballen, daumen, finger); g.add(arm, band, faust);
  const Y = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), r = new THREE.Vector3();
  // von: shoulder side [x, y, z], nach: where the hand is, zu: 0 open .. 1 closed
  g.userData.setze = (von, nach, zu = 0.6) => { a.set(...von); b.set(...nach); r.copy(b).sub(a); const l = r.length(); r.normalize(); arm.position.copy(a); arm.quaternion.setFromUnitVectors(Y, r); arm.scale.y = Math.max(0.05, l - 0.04); band.position.copy(b).addScaledVector(r, -0.09); band.quaternion.copy(arm.quaternion); faust.position.copy(b); faust.lookAt(a.copy(b).add(r)); finger.rotation.x = zu * 2.0; };
  return g;
}
export const zwischen = (a, b, u) => { const e = weich(u); return a.map((x, i) => x + (b[i] - x) * e); };
export { ARM };
