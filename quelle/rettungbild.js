// What one sees of the rescue (rettung.js): the driver, the colleague at the car, the bent frame, glass and the knocks.
// Everything belongs to the figures of the open world (offenbild.js, group 'mission') and goes with them.
import * as THREE from 'three';

const UNTEN = new THREE.Vector3(0, -1, 0);
const TUER = new THREE.Vector3(0.45, 0, -0.93);   // the driver door in the car's own space (unfallplan.js)
const lokal = (S, x, y, z) => S.bild.wagen.o.localToWorld(new THREE.Vector3(x, y, z));
export const tuerPunkt = (S) => lokal(S, TUER.x, 1, TUER.z);
const da = (S, d) => d && S.bild.dinge.includes(d);
const strasse = (S) => S.bild.wagen.o.position.y;   // bild.boden() would put them on the roof of the car's collision box
const blickZu = (f, p) => { f.rotation.y = Math.atan2(p.x - f.position.x, p.z - f.position.z); };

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
  rahmen(S); const d = kollege(S), f = d.fig, p = lokal(S, -0.1, 0, -1.45);
  f.userData.axt?.(false); f.position.set(p.x, strasse(S), p.z); blickZu(f, lokal(S, 0.3, 0, -0.9));
  d.lauf = () => { arme(f, 2.1); f.position.x = p.x + Math.sin(S.uhr * 27) * 0.006; };   // he is straining
}
export function griff(S) { S.d.klang.blech(0.3, false); S.d.spieler.beben = Math.max(S.d.spieler.beben, 0.3); S.rettung.gegriffen = true; }

// one knock: a dull hit and the metal ringing, a ring of light where the knuckles land, a nudge of the view
export function klopf(S) {
  const K = S.d.klang; if (K.ctx) { K._ton('sine', 190, 70, 0.11, 0.6); K._metall([420, 690, 1130], 0.3, 0.14); }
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
  if (n >= 2) scherben(S, p, n >= von ? 22 : 9);
}

// glass: falls out of the window and stays lying on the street
function scherben(S, p, anzahl) {
  const e = new THREE.TetrahedronGeometry(0.035), stoff = new THREE.MeshStandardMaterial({ color: '#cfeaf5', roughness: 0.1, metalness: 0.3, emissive: '#2a4a5a' });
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

// while Jonas pulls: out of the seat bit by bit (zug 0..1), his arms towards him
export function zieht(S, zug) {
  const f = fahrer(S).fig, sitz = lokal(S, 0.35, 0, -0.45), raus = lokal(S, 0.35, 0, -1.05), T = f.children[0].teil;
  f.position.x = sitz.x + (raus.x - sitz.x) * zug; f.position.z = sitz.z + (raus.z - sitz.z) * zug;
  if (T) for (const s of ['l', 'r']) if (T['arm_' + s]) T['arm_' + s].rotation.x = 1.5 * Math.min(1, zug * 3);
  f.rotation.z = Math.sin(zug * 9) * 0.06 * zug;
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
export function abgeben(S, ort) {
  const R = S.rettung, d = R.fahrer, f = d.fig;
  R.getragen = false; f.rotation.set(0, 0, 0, 'XYZ'); haengt(f, false); f.userData.gehe?.(0); f.userData.hocke?.(true); S.bild.ort(f, ort[0] + 0.8, ort[1] + 1.2); blickZu(f, S.d.spieler.k);
  d.gruppe = 'nach'; if (R.sani) R.sani.gruppe = 'nach';   // both stay
  R.fahrer = null;
}

// after loading: as if he had just been handed over
export function versorgt(S, ort) { ziel(S, ort); fahrer(S); abgeben(S, ort); }

// the station's firefighter is back once the one at the car is gone
export function takt(S) {
  const R = S.rettung; if (!R?.kollege || da(S, R.kollege)) return;
  R.kollege = null; const daheim = S.wehr?.[1]?.d.fig; if (daheim) daheim.visible = true;
}
