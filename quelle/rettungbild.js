// What one sees of the rescue (rettung.js): the driver, the colleague at the car, the bent frame, glass and the knocks.
// Everything belongs to the figures of the open world (offenbild.js, group 'mission') and goes with them.
import * as THREE from 'three';
import { klopfen } from './klopfklang.js';
import { zugPhasen } from './rettunghand.js';

const UNTEN = new THREE.Vector3(0, -1, 0);
const TUER = new THREE.Vector3(0.45, 0, -0.93);   // the driver door in the car's own space (unfallplan.js)
const lokal = (S, x, y, z) => S.bild.wagen.o.localToWorld(new THREE.Vector3(x, y, z));
export const tuerPunkt = (S) => lokal(S, TUER.x, 1, TUER.z);
const da = (S, d) => d && S.bild.dinge.includes(d);
const strasse = (S) => S.bild.wagen.o.position.y;   // bild.boden() would put them on the roof of the car's collision box
const blickZu = (f, p) => { f.rotation.y = Math.atan2(p.x - f.position.x, p.z - f.position.z); };

const teile = (f) => f.children[0].teil || {};
// Daniel turns his head towards p; null: straight ahead again
export function schaut(S, p) {
  const f = S.rettung?.fahrer?.fig, kopf = f && teile(f).kopf; if (!kopf) return;
  const w = p ? Math.atan2(p.x - f.position.x, p.z - f.position.z) - f.rotation.y : 0;
  kopf.rotation.y = Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(w), Math.cos(w))));
}
// a figure walks (or slides in, seated) to [x, z] on the street, then dann()
function hin(S, d, ziel, tempo, dann) {
  const f = d.fig; let t = 0;
  d.lauf = (q, dt) => { const dx = ziel[0] - f.position.x, dz = ziel[1] - f.position.z, l = Math.hypot(dx, dz), v = Math.min(l, tempo * dt); t += dt; if (l < 0.05) { f.userData.gehe?.(0); q.lauf = null; dann?.(); return; } f.position.x += dx / l * v; f.position.z += dz / l * v; f.userData.gehe?.(Math.sin(t * 5) * 0.4); };
}

// Daniel sits behind the door until he is carried
export function fahrer(S) {
  const R = S.rettung ||= {}; if (da(S, R.fahrer)) return R.fahrer;
  const p = lokal(S, 0.35, 0, -0.45), d = R.fahrer = S.bild.mensch(p.x, p.z, 0, { gruppe: 'mission', farbe: 0x8a5a3a });
  d.fig.position.y = strasse(S) + 0.22; d.fig.userData.hocke?.(true); blickZu(d.fig, lokal(S, 3, 0, -0.45));   // behind the wheel
  return d;
}

// the firefighter at the door; the one of the station is not there twice
export function kollege(S) {
  const R = S.rettung ||= {}; if (da(S, R.kollege)) return R.kollege;
  const p = lokal(S, -0.55, 0, -1.55), d = R.kollege = S.bild.wehrmann('wehr2', p.x, p.z, { gruppe: 'mission' });
  d.fig.position.y = strasse(S); blickZu(d.fig, lokal(S, 0.4, 0, -0.9)); S.bild.steht(d, d.fig.rotation.y);
  const daheim = S.wehr?.[1]?.d.fig; if (daheim) daheim.visible = false;
  return d;
}

// the bent frame above the door opening, in the colour of the car
function rahmen(S) {
  const R = S.rettung; if (da(S, R.rahmen)) return R.rahmen;
  const stoff = new THREE.MeshStandardMaterial({ color: '#8a1c22', roughness: 0.45, metalness: 0.55 }), o = new THREE.Group();
  const balken = (l, x, y, kipp) => { const m = new THREE.Mesh(new THREE.BoxGeometry(l, 0.09, 0.11), stoff); m.position.set(x, y, 0); m.rotation.z = kipp; m.castShadow = true; o.add(m); };
  balken(0.75, -0.28, 0, 0.1); balken(0.6, 0.36, -0.06, -0.34);
  o.position.copy(lokal(S, 0.35, 1.3, -1.06)); o.rotation.y = S.bild.wagen.o.rotation.y;
  R.rahmen = S.bild._dazu(o, null, 'mission'); R.rahmen.eigen = true; R.rahmen.hoch = o.position.y;
  return R.rahmen;
}

const arme = (f, hoch) => { const T = f.children[0].teil || {}; for (const s of ['l', 'r']) { if (T['arm_' + s]) T['arm_' + s].rotation.x = hoch; f.userData.beuge?.(hoch ? 0.55 : 0, s); } };

export function halten(S) {
  rahmen(S); const d = kollege(S), f = d.fig, p = lokal(S, -0.55, 0, -1.3);   // beside the door, not in front of Daniel
  f.userData.axt?.(false); f.position.set(p.x, strasse(S), p.z); blickZu(f, lokal(S, 0.3, 0, -0.9));
  d.lauf = () => { arme(f, 2.1); f.position.x = p.x + Math.sin(S.uhr * 27) * 0.006; };   // he is straining
}
export function griff(S) { S.d.klang.blech(0.3, false); S.d.spieler.beben = Math.max(S.d.spieler.beben, 0.3); S.rettung.gegriffen = true; }

// one knock: the sound (klopfklang.js), a ring of light where the knuckles land, a nudge of the view; Daniel looks over
export function klopf(S, nr) {
  klopfen(S.d.klang, nr); schaut(S, S.d.spieler.k);
  const o = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.2, 0.8), transparent: true }));
  o.position.copy(lokal(S, 0.35, 1.32, -1.14)); o.rotation.y = S.bild.wagen.o.rotation.y; let t = 0;
  const d = S.bild._dazu(o, (q, dt) => { t += dt; o.scale.setScalar(1 + t * 7); o.material.opacity = Math.max(0, 1 - t / 0.45); if (t > 0.45) S.bild.weg(q); }, 'mission'); d.eigen = true;
  S.d.spieler.beben = Math.max(S.d.spieler.beben, 0.35);
}

export function loslassen(S) {
  const d = S.rettung.kollege, f = d.fig, p = lokal(S, -0.9, 0, -1.8);
  arme(f, 0); let t = 0;   // steps back, on the street (bild.geht would lift him onto the car's box)
  d.lauf = (q, dt) => { const dx = p.x - f.position.x, dz = p.z - f.position.z, l = Math.hypot(dx, dz), v = Math.min(l, 1.4 * dt); t += dt; if (l < 0.05) { f.userData.gehe?.(0); blickZu(f, lokal(S, 0.4, 0, -0.9)); q.lauf = null; return; } f.position.x += dx / l * v; f.position.z += dz / l * v; f.userData.gehe?.(Math.sin(t * 5) * 0.4); };
}

// one blow of the axe on the door: n of von
export function hieb(S, n, von) {
  const u = S.bild.wagen, p = lokal(S, 0.45, 1.05, -1); u.hieb(n, von);
  const K = S.d.klang; K.blech(0.15, n >= von); if (K.ctx) K._ton('sine', 150 - n * 18, 40, 0.18, 0.35 + n * 0.08);
  for (let i = 0; i < 1 + n; i++) S.d.funken(p.x, p.y + (i % 3) * 0.12 - 0.1, p.z);
  S.d.spieler.beben = Math.min(1.4, S.d.spieler.beben + 0.2 + n * 0.1);
  scherben(S, p, 5, LACK);   // the paint chips off
  if (n >= 2) scherben(S, p, n >= von ? 22 : 9);
  if (n === 2) { const d = fahrer(S), f = d.fig, z = lokal(S, 0.35, 0, -0.3); if (teile(f).kopf) teile(f).kopf.rotation.x = -0.35; hin(S, d, [z.x, z.z], 0.9); }   // he pulls his head back
  if (n >= 3 && n < von) {   // the frame warps and creaks, the colleague moves in
    if (K.ctx) K._ton('sawtooth', 210, 120, 0.6, 0.09, { tp: 900, an: 0.08 });
    const q = lokal(S, -0.4, 0, -1.5); hin(S, kollege(S), [q.x, q.z], 1.1);
  }
  if (n >= von) {   // the hinge gives, one last crack, the frame sags down
    if (K.ctx) { K._stoss(0.04, 2600, 0.4, 'highpass', 1, { bei: 0.25 }); K._metall([240, 390, 620], 0.5, 0.12, { bei: 0.25 }); }
    const r = rahmen(S); let t = 0; r.o.position.y = r.hoch + 0.14;
    r.lauf = (q, dt) => { t += dt; const a = Math.min(1, Math.max(0, t - 0.2) / 0.35); r.o.position.y = r.hoch + 0.14 * (1 - a * a); if (a >= 1) q.lauf = null; };
  }
}

const GLAS = { color: '#cfeaf5', roughness: 0.1, metalness: 0.3, emissive: '#2a4a5a' }, LACK = { color: '#8a1c22', roughness: 0.4, metalness: 0.4 };
// glass and paint: falls off and stays lying on the street
function scherben(S, p, anzahl, art = GLAS) {
  const e = new THREE.TetrahedronGeometry(0.035), stoff = new THREE.MeshStandardMaterial(art);
  const o = new THREE.Group(), y0 = S.bild.boden(p.x, p.z) + 0.02, V = [], aus = lokal(S, 0.45, 0, -2).sub(lokal(S, 0.45, 0, -1));
  for (let i = 0; i < anzahl; i++) {
    const m = new THREE.Mesh(e, stoff); m.position.set(p.x, p.y + 0.15 - Math.random() * 0.3, p.z); m.scale.set(1, 0.35, 0.6 + Math.random()); o.add(m);
    const w = 0.4 + Math.random() * 1.4; V.push(new THREE.Vector3(aus.x * w + (Math.random() - 0.5), Math.random() * 1.5, aus.z * w + (Math.random() - 0.5)));
  }
  const d = S.bild._dazu(o, (q, dt) => {
    let fliegt = false;
    o.children.forEach((m, i) => { if (m.position.y <= y0) return; fliegt = true; V[i].y -= 9.8 * dt; m.position.addScaledVector(V[i], dt); m.rotation.x += dt * 9; m.rotation.z += dt * 7; if (m.position.y <= y0) m.position.y = y0; });
    if (!fliegt) q.lauf = null;
  }, 'mission'); d.eigen = true;
}

// while Jonas pulls (zug 0..1): he lets go of the wheel, the upper body comes to the door, the legs follow, he takes weight
export function zieht(S, zug) {
  const f = fahrer(S).fig, sitz = lokal(S, 0.35, 0, -0.45), raus = lokal(S, 0.35, 0, -1.05), T = teile(f), Z = zugPhasen(zug);
  S.rettung.fahrer.lauf = null;
  f.position.x = sitz.x + (raus.x - sitz.x) * Z.weg; f.position.z = sitz.z + (raus.z - sitz.z) * Z.weg;
  f.userData.hocke?.(Z.beine < 0.5); f.position.y = strasse(S) + 0.22 * (1 - Z.beine);
  for (const s of ['l', 'r']) if (T['arm_' + s]) T['arm_' + s].rotation.x = 1.1 - 0.6 * Z.loesen + Z.rumpf;
  f.rotation.x = 0.28 * Z.rumpf * (1 - 0.6 * Z.stehen);
  if (T.kopf) T.kopf.rotation.x = 0;
  schaut(S, zug > 0.05 ? S.d.spieler.k : null);
}

// his body while he is held: one arm over Jonas' shoulder, the head down, one leg that barely carries
export function haengt(f, an, t = 0, handgelenk) {
  const T = f.children[0].teil; if (!T?.arm_l) return;
  if (!an) { T.arm_l.rotation.set(0, 0, 0); T.arm_r.rotation.set(0, 0, 0); if (T.kopf) T.kopf.rotation.set(0, 0, 0); return; }
  const a = T.arm_l; a.parent.updateWorldMatrix(true, false);
  a.quaternion.setFromUnitVectors(UNTEN, a.parent.worldToLocal(handgelenk).sub(a.position).normalize()); T.arm_r.rotation.set(0.25 + Math.sin(t * 3.7) * 0.12, 0, 0.12);
  T.bein_r.rotation.x *= 0.3; if (T.kopf) T.kopf.rotation.set(0.3 + Math.sin(t * 3.7) * 0.08, 0, -0.12);
}

// pulled out: on his feet, leaning on Jonas; the frame stays behind
export function raus(S) {
  const R = S.rettung, f = fahrer(S).fig; f.userData.hocke?.(false); R.getragen = true;
  if (R.rahmen) R.rahmen.o.position.y = R.rahmen.hoch - 0.25;   // the frame sags back
  S.d.klang.blech(0.4, false);
}
export function stuetzen(S, t, dt) {
  const d = fahrer(S), f = d.fig, k = S.d.spieler.k, g = S.d.spieler.gier, vx = -Math.sin(g), vz = -Math.cos(g);
  const x = k.x + vx * 0.5 - vz * 0.6, z = k.z + vz * 0.5 + vx * 0.6, weg = Math.hypot(x - f.position.x, z - f.position.z), q = weg > 1.2 ? 1 : Math.min(1, 10 * dt);
  f.position.x += (x - f.position.x) * q; f.position.z += (z - f.position.z) * q; f.position.y = k.y - 0.06 - Math.abs(Math.sin(t * 3.7)) * 0.05;   // he sinks with every second step
  f.rotation.set(0.12, Math.atan2(vx, vz), -0.12 + Math.sin(t * 3.7) * 0.05, 'YXZ');   // towards the shoulder on his left
  f.userData.gehe?.(weg > 0.004 ? Math.sin(t * 5) * 0.3 : 0);
  haengt(f, true, t, new THREE.Vector3(k.x + vx * 0.45 - vz * 0.06, k.y + 1.36, k.z + vz * 0.45 + vx * 0.06));   // his wrist, in Jonas' left glove
}

// where he is taken: a paramedic waits there
export function ziel(S, ort) {
  const R = S.rettung ||= {}; if (da(S, R.sani)) return;
  R.sani = S.bild.steht(S.bild.mensch(ort[0] + 1.6, ort[1] + 0.8, 1, { gruppe: 'mission', farbe: 0x2f8f6a }), -2);
}
// the paramedic comes to meet them, looking at him first
export function entgegen(S, dt) {
  const R = S.rettung, f = R.sani?.fig, er = R.fahrer?.fig; if (!f || !er) return;
  R.sani.lauf = null; blickZu(f, er.position);
  const dx = er.position.x - f.position.x, dz = er.position.z - f.position.z, l = Math.hypot(dx, dz), v = Math.min(Math.max(0, l - 0.9), 1.2 * dt);
  if (v > 0.001) { f.position.x += dx / l * v; f.position.z += dz / l * v; }
  f.userData.gehe?.(v > 0.001 ? Math.sin(S.uhr * 6) * 0.35 : 0);
}
export function abgeben(S, ort) {
  const R = S.rettung, d = R.fahrer, f = d.fig, sani = R.sani;
  R.getragen = false; f.rotation.set(0, 0, 0, 'XYZ'); haengt(f, false);
  const T = teile(f), dx = ort[0] + 0.8 - f.position.x, dz = ort[1] + 1.2 - f.position.z, l = Math.hypot(dx, dz), q = Math.min(1, 0.8 / (l || 1));
  const wo = [f.position.x + dx * q, f.position.z + dz * q];   // a step at most: he can hardly walk alone
  blickZu(f, S.d.spieler.k); schaut(S, null);
  hin(S, d, wo, 1.3, () => {   // his hand stays on Jonas' arm for a moment, then he sits down (crouched he has no arms to move)
    blickZu(f, S.d.spieler.k); let t = 0;
    d.lauf = (q, dt) => { t += dt; if (T.arm_r) T.arm_r.rotation.x = 1.5 * Math.min(1, t * 3); if (t > 2.8) { if (T.arm_r) T.arm_r.rotation.x = 0; f.userData.hocke?.(true); q.lauf = null; } };
  });
  if (sani) { sani.gruppe = 'nach'; hin(S, sani, [wo[0] + 0.8, wo[1] - 0.3], 1.4, () => { blickZu(sani.fig, f.position); S.bild.steht(sani, sani.fig.rotation.y); }); }
  d.gruppe = 'nach';   // both stay
  R.fahrer = null;
}

// after loading: as if he had just been handed over
export function versorgt(S, ort) {
  ziel(S, ort); const d = fahrer(S), f = d.fig;
  f.userData.hocke?.(true); S.bild.ort(f, ort[0] + 0.8, ort[1] + 1.2); blickZu(f, S.d.spieler.k);
  d.gruppe = 'nach'; S.rettung.sani.gruppe = 'nach'; S.rettung.fahrer = null;
}

// the station's firefighter is back once the one at the car is gone
export function takt(S) {
  const R = S.rettung; if (!R?.kollege || da(S, R.kollege)) return;
  R.kollege = null; const daheim = S.wehr?.[1]?.d.fig; if (daheim) daheim.visible = true;
}
