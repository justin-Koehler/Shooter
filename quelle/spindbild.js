// Mission 1 in Station 9 (vorgaben/mission-1-first-response.md, sections 6, 6.1 and 6.3): the locker opens, the jacket goes
// on, the axe is taken; the cup and the can come up to his face, the crew photo comes close. A part of offenspiel.js TEILE.
// Jonas' gloves: rettunghand.js (spindPose). Room: brooklynwacheinnen.js.
import * as THREE from 'three';
import { Form, S, F } from './brooklynform.js';
import { bauStoff } from './brooklynstoff.js';
import { BORD, DEPOT, WACHE_MOEBEL } from './brooklynplan.js';
import { TAFELN } from './stadt_ga_tafeln.js';
import { jacke } from './brooklynwache.js';
import { FIRST } from './erste_first.js';
import { klang } from './erste_klang.js';
import './brooklynwacheinnen.js';   // the crew photo (TAFELN.w_team)

export const SPIND_DAUER = 3.6;
const ORT = [32.9, 49], NAH = 2.6, SCHRITT = FIRST.schritte.findIndex((s) => s.szene === 'spind');
const PI = Math.PI, X0 = DEPOT.x0 + 0.5, TUER = [49.95, 48.8], BREIT = 0.57;   // Keller's locker: its front at X0 + 0.5, from z to z
const FOTO = [DEPOT.x1 - 0.55, 2.2, 52.9];
const weich = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
// what is handled: [prompt, seconds]
const HANDELN = { 'Drink your coffee': 2.6, 'Look at the can': 2.2, 'Look at the crew photo': 3.6 };

const netz = (bau) => { const f = new Form(); bau(f); const m = new THREE.Mesh(f.geometrie(), bauStoff()); m.castShadow = m.receiveShadow = true; return m; };

// two half doors with vent slits, hinged left and right
function tuer(seite) {
  const m = netz((f) => { const z = seite * BREIT, a = Math.min(0, z), b = Math.max(0, z); f.k(0, 0.025, 0, 1.64, a + 0.004, b - 0.004, F('#b8322a'), S.lack, '', 0.008);
    for (let i = 0; i < 5; i++) f.k(0.025, 0.028, 1.36 + i * 0.045, 1.378 + i * 0.045, a + 0.12, b - 0.12, F('#4a1c22'), S.lack);
    f.k(0.025, 0.055, 0.82, 0.96, z * 0.86 - 0.012, z * 0.86 + 0.012, F('#c9d0d4'), S.metall, '', 0.006); });
  m.position.set(X0 + 0.5, BORD + 0.1, seite < 0 ? TUER[0] : TUER[1]); return m;
}
// the axe leaning beside the locker, with its new grip tape
const axt = () => netz((f) => f.in(X0, BORD, 53.4, PI / 2, () => { const a = 3.33;
  f.stab([a, 0.02, 0.72], [a - 0.02, 1.02, 0.53], 0.045, F('#b5703a'), S.holz); for (let i = 0; i < 6; i++) { const u = 0.06 + i * 0.045; f.stab([a - 0.02 * u, 0.02 + u, 0.72 - 0.19 * u], [a - 0.02 * u, 0.052 + u, 0.714 - 0.19 * u], 0.054, F(i % 2 ? '#2f7fc0' : '#f4f1e6'), S.stoff); }
  f.k(a - 0.14, a + 0.1, 0.93, 1.07, 0.5, 0.55, F('#b8322a'), S.lack, '', 0.015); f.k(a - 0.21, a - 0.14, 0.91, 1.09, 0.5, 0.55, F('#c9d0d4'), S.metall, '', 0.012); }));
const dose = () => netz((f) => { f.zyl(0, 0, 0, 0.16, 0.042, 0.042, 16, F('#ff9a1e'), S.lack, ''); f.zyl(0, 0, 0.16, 0.172, 0.042, 0.035, 16, F('#c9d0d4'), S.metall); f.zyl(0, 0, 0.05, 0.1, 0.0428, 0.0428, 16, F('#ff5a7a'), S.lack, ''); });
function glanz() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), v = x.createRadialGradient(32, 32, 1, 32, 32, 30); v.addColorStop(0, '#fff6d8'); v.addColorStop(1, 'rgba(255,220,140,0)'); x.fillStyle = v; x.fillRect(0, 0, 64, 64);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.position.set(X0 + 0.54, BORD + 1.05, 49.38); s.scale.setScalar(0.22); return s;
}
// the crew photo, painted again three times as sharp as on the wall
function bild() {
  const [w, h, malen] = TAFELN.w_team, c = document.createElement('canvas'); c.width = w * 3; c.height = h * 3; const x = c.getContext('2d'); x.scale(3, 3); malen(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.48), new THREE.MeshBasicMaterial({ map: t, depthTest: false, depthWrite: false, toneMapped: false, color: 0xe8e0d4 })); m.renderOrder = 20; return m;
}

// built once per world: the things in the station that move
function baue(S) {
  const d = S.d, g = new THREE.Group(), t = { g, tueren: [tuer(-1), tuer(1)], jacke: netz((f) => jacke(f, 0, 0, 0, '#c9a05a')), axt: axt(), dose: dose(), glanz: glanz(), foto: null };
  t.jacke.position.set(X0 + 0.14, BORD + 1.66, 49.375); t.jacke.rotation.y = PI / 2;
  t.dose.position.set(WACHE_MOEBEL.kueche[0] + 0.22, BORD + 0.96, 47.05);
  g.add(...t.tueren, t.jacke, t.axt, t.dose, t.glanz); d.scene.add(g); return t;
}
// a point before his eyes, in the world
const vorAugen = (S, x, y, z) => S.d.kamera.localToWorld(new THREE.Vector3(x, y, z));

function handeln(S, T, dt) {
  for (const h of S.griffe.liste) if (h.gruppe === 'wache' && h.fertig && !h.gezeigt && HANDELN[h.knopf]) { h.gezeigt = true; fertigHandeln(S, T); T.h = { was: h.knopf, t: 0 }; }
  const H = T.h; if (!H) return;
  H.t += dt; const dauer = HANDELN[H.was];
  if (H.t >= dauer) return fertigHandeln(S, T);
  const da = weich(H.t / 0.5) * (1 - weich((H.t - dauer + 0.5) / 0.5));
  if (H.was === 'Look at the crew photo') {
    if (!T.foto) { T.foto = bild(); T.g.add(T.foto); }
    T.foto.visible = true; S.d.kamera.updateMatrixWorld();
    T.foto.position.set(...FOTO).lerp(vorAugen(S, 0, 0, -0.62), da); T.foto.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -PI / 2).slerp(S.d.kamera.quaternion, da);
    return;
  }
  const ding = H.was === 'Drink your coffee' ? S.introbild.tasse : T.dose, kaffee = ding !== T.dose;
  H.start ||= ding.position.clone();
  const schuettel = kaffee ? 0 : Math.sin(H.t * 22) * 0.025 * da, schluck = kaffee ? weich((H.t - 0.7) / 0.4) * (1 - weich((H.t - 1.6) / 0.3)) : 0;
  S.d.kamera.updateMatrixWorld();
  ding.position.copy(H.start).lerp(vorAugen(S, 0.1 - 0.07 * schluck, -0.22 + 0.06 * schluck + schuettel, -0.58 + 0.08 * schluck), da);
  ding.rotation.z = 0.35 * schluck;
  S.handPose = { l: null, r: [0.18 - 0.07 * schluck, -0.24 + 0.06 * schluck + schuettel, -0.58 + 0.08 * schluck, 0.2, -0.2, -0.5].map((v, i) => (i === 1 ? v - (1 - da) * 0.3 : v)) };
}
function fertigHandeln(S, T) {
  const H = T.h; if (!H) return; T.h = null; if (T.foto) T.foto.visible = false;
  const ding = H.was === 'Drink your coffee' ? S.introbild.tasse : H.was === 'Look at the can' ? T.dose : null;
  if (ding && H.start) { ding.position.copy(H.start); ding.rotation.z = 0; }
}

const schritt = (S) => { const k = S.d.lauf.art === 'kampagne' && S.d.lauf.kampagne; return k && k.s?.d.szene === 'spind' ? k.s : null; };

export const SPINDTEIL = {
  ereignisse: {},
  vor(S, dt, druck) {
    const s = schritt(S); if (!s || s.spind >= 0) return false;
    const k = S.d.spieler.k; if (Math.hypot(k.x - ORT[0], k.z - ORT[1]) > NAH) return false;
    S.karte.griff('Take your gear');
    if (druck) { s.spind = 0; S.d.spieler.gesperrt = S.spindSperre = true; klang(S.d.klang, 'spind'); }
    return true;
  },
  szene(S, d, s, dt) {
    if (d.szene !== 'spind') return true;
    if (!(s.spind >= 0)) return false;
    const vorher = s.spind; s.spind += dt;
    if (vorher < 2.75 && s.spind >= 2.75) { S.d.welt.waffen('axt'); S.d.spieler.beben = Math.max(S.d.spieler.beben, 0.25); }   // the weight of it
    return s.spind >= SPIND_DAUER;
  },
  takt(S, dt) {
    const T = S.spindDinge || (S.spindDinge = baue(S));
    const L = S.d.lauf, mission = L.art === 'kampagne' ? S.w.s.aktiv : null, nr = L.kampagne?.schrittNr ?? 0, s = schritt(S);
    if (S.spindSperre && !s) { S.spindSperre = false; S.d.spieler.gesperrt = false; }   // done, or the mission was left
    const vor = mission === 'first' && nr <= SCHRITT, t = s?.spind ?? -1, fort = (mission === 'first' && nr > SCHRITT) || mission === 'sekunden';
    const auf = vor ? weich((t - 0.25) / 0.3) : 1;
    T.tueren[0].rotation.y = -1.65 * auf; T.tueren[1].rotation.y = 1.65 * auf;
    const zieh = weich((t - 0.6) / 0.5), ueber = weich((t - 1.1) / 0.6);
    T.jacke.visible = !fort && t < 1.75; T.jacke.position.set(X0 + 0.14, BORD + 1.66, 49.375);
    if (zieh > 0) { S.d.kamera.updateMatrixWorld(); T.jacke.position.lerp(vorAugen(S, 0, -0.05 + 1.5 * ueber, -0.9 + 0.2 * ueber), zieh); }
    T.axt.visible = !fort && t < 2.75;
    T.glanz.visible = vor && t < 0; T.glanz.material.opacity = 0.35 + 0.65 * Math.max(0, Math.sin(S.uhr * 2.6)) ** 6;
    T.dose.visible = !S.intro.an;
    if (mission === 'first' && !S.intro.an) handeln(S, T, dt); else fertigHandeln(S, T);
  },
};
