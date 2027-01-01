// What the intro (intro.js) shows: camera, Jonas, his crew, the cup, the hand and the can, sounds and lines, in Fire Station 9 as
// it stands (brooklynwacheinnen.js). Jonas' cup is drawn here because it moves; after the intro it stays where he pushed it.
import * as THREE from 'three';
import { Form, S, F } from './brooklynform.js';
import { bauStoff } from './brooklynstoff.js';
import { BORD, WACHE_MOEBEL } from './brooklynplan.js';

const PI = Math.PI, a = WACHE_MOEBEL.kueche[0], Y = BORD + 0.96, EISEN = '#2a2e36', STAHL = '#c9d0d4';
const V = (x, y, z) => new THREE.Vector3(x, y, z), weich = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const TASSE = V(a + 0.26, Y + 0.08, 47.6), TASSE_WEG = V(a + 0.2, Y, 48.15), DOSE = V(a + 0.22, Y, 47.05);
export const ENDE_ORT = [53.5, 46.4], ENDE_GIER = Math.atan2(53.5 - 49.2, 46.4 - 43.5);   // where the player starts: facing the north gate

function netz(bau) { const f = new Form(); bau(f); const m = new THREE.Mesh(f.geometrie(), bauStoff()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; return m; }
function tasse() {
  const g = netz((f) => { f.zyl(0, 0, 0, 0.15, 0.06, 0.068, 16, F('#f6f1e4'), S.lack, ''); f.zyl(0, 0, 0.004, 0.006, 0.058, 0.058, 16, F('#d8d0c0'), S.lack);
    for (const [p, q] of [[[0, 0.115], [0.048, 0.1]], [[0.048, 0.1], [0.048, 0.055]], [[0.048, 0.055], [0, 0.04]]]) f.stab([0, p[1], 0.062 + p[0]], [0, q[1], 0.062 + q[0]], 0.017, F('#f6f1e4'), S.lack); });
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#f6f1e4'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#c4322c'; x.font = '900 62px "Comic Sans MS", "Segoe Print", cursive'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('JONAS', 118, 70);
  x.strokeStyle = '#4a3a3a'; x.lineWidth = 4; x.beginPath(); for (const [u, v] of [[214, 0], [198, 34], [222, 56], [206, 96]]) x.lineTo(u, v); x.stroke();   // the small crack
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const schild = new THREE.Mesh(new THREE.CylinderGeometry(0.0665, 0.0635, 0.072, 20, 1, true, -PI / 2 - 1.35, 1.9), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.22 }));
  schild.position.y = 0.075; g.add(schild); return g;
}
// a hand coming from -x (his side of the counter), fingers to +x: rounded pieces, sleeve with the yellow band
function hand() {
  const g = new THREE.Group(), stoff = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, emissive: c, emissiveIntensity: 0.12 }), H = stoff('#d99c70'), J = stoff('#b98a4e'), B = stoff('#e8bc38');
  const glied = (p, q, r, m) => { const d = V(q[0] - p[0], q[1] - p[1], q[2] - p[2]), o = new THREE.Mesh(new THREE.CapsuleGeometry(r, d.length(), 4, 12), m); o.position.set(p[0], p[1], p[2]).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); o.castShadow = true; g.add(o); return o; };
  glied([-0.55, -0.06, 0], [-0.19, -0.004, 0], 0.046, J); glied([-0.19, -0.004, 0], [-0.16, 0, 0], 0.052, B); glied([-0.14, 0, 0], [-0.09, 0, 0], 0.03, H);
  glied([-0.07, 0.004, 0], [-0.035, 0.004, 0.01], 0.042, H).scale.set(1, 1, 0.65);
  for (let i = 0; i < 4; i++) { const y = 0.034 - i * 0.022; glied([-0.03, y, 0.028], [0.03, y, 0.048], 0.0115, H); glied([0.03, y, 0.048], [0.062, y, 0.022], 0.0105, H); }
  glied([-0.065, 0.026, -0.022], [-0.015, 0.038, -0.052], 0.015, H); glied([-0.015, 0.038, -0.052], [0.03, 0.032, -0.05], 0.012, H);
  return g;
}
const dose = () => netz((f) => { f.zyl(0, 0, 0, 0.16, 0.042, 0.042, 16, F('#ff9a1e'), S.lack, ''); f.zyl(0, 0, 0.16, 0.172, 0.042, 0.035, 16, F(STAHL), S.metall); f.zyl(0, 0, 0.05, 0.1, 0.0428, 0.0428, 16, F('#ff5a7a'), S.lack, ''); f.k(-0.006, 0.006, 0.172, 0.178, -0.004, 0.022, F(EISEN), S.metall); });

import { STIMME } from './intro.js';

export class Introbild {
  // S: the Offenspiel
  constructor(o) {
    this.o = o; const d = o.d; this.tasse = tasse(); this.tasse.position.copy(TASSE_WEG); d.scene.add(this.tasse); this.g = null;
    this.taste = (e) => { if (o.intro.an && !d.lauf.pause && ['Space', 'Enter', 'KeyF'].includes(e.code)) { e.preventDefault(); this.weg = true; } };
  }
  auf() {
    const o = this.o, d = o.d, B = o.bild; this.weg = false; this.fov = d.kamera.fov; addEventListener('keydown', this.taste);
    d.spieler.setzeOrt(ENDE_ORT[0], ENDE_ORT[1], ENDE_GIER, BORD + 0.3); d.spieler.nick = 0; d.spieler.gesperrt = true; document.body.classList.add('film', 'intro');
    this.g = new THREE.Group(); this.hand = hand(); this.dose = dose(); this.dose.position.copy(DOSE);
    this.tropfen = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), new THREE.MeshStandardMaterial({ color: '#3a2014', roughness: 0.2 })); this.tropfen.scale.y = 1.6; this.g.add(this.hand, this.dose, this.tropfen); d.scene.add(this.g);
    this.jonas = B.held('funke'); if (this.jonas) this.g.add(this.jonas);
    const wer = (name, x, z, gier) => { const w = B.wehrmann(name, x, z, { gier, gruppe: 'intro' }); w.fig.position.y = BORD; return w.fig; };
    this.schuh = wer('wehr3', 32.35, 49.6, PI / 2); this.diaz = wer('wehr2', 50.6, 45.6, -2.6); this.ruiz = wer('ruiz', 42.4, 47.2, -2.1);
    // the alarm's warning lights on the concrete
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), v = x.createRadialGradient(32, 32, 2, 32, 32, 32); v.addColorStop(0, '#fff'); v.addColorStop(1, '#000'); x.fillStyle = v; x.fillRect(0, 0, 64, 64);
    const schein = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: '#ff5a1e', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    this.warn = [[50.8, 44.9], [46, 46]].map(([wx, wz]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), schein); m.rotation.x = -PI / 2; m.position.set(wx, BORD + 0.03, wz); this.g.add(m); return m; });
    this.dunkel = document.createElement('div'); this.dunkel.style.cssText = 'position:fixed;inset:0;background:#000;pointer-events:none;z-index:8';
    this.tipp = document.createElement('div'); this.tipp.textContent = d.handy ? 'Tap here to skip' : 'Space · skip'; this.tipp.style.cssText = 'position:fixed;right:18px;bottom:calc(9vh + 10px);z-index:12;color:#f4e6c8;opacity:.7;font:600 14px "Barlow Condensed",sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:6px';
    this.tipp.addEventListener('pointerdown', () => { this.weg = true; }); document.body.append(this.dunkel, this.tipp);
  }
  ab() {
    const o = this.o, d = o.d; removeEventListener('keydown', this.taste); o.bild.raeume('intro'); d.verstumme();   // skipped mid-sentence
    d.scene.remove(this.g); this.g.traverse((m) => { if (m.isMesh && m.parent !== this.jonas && !this.jonas?.getObjectById(m.id)) m.geometry.dispose(); }); this.g = this.jonas = null;
    this.tasse.position.copy(TASSE_WEG); this.dunkel.remove(); this.tipp.remove(); document.body.classList.remove('film', 'intro');
    d.spieler.gesperrt = false; d.spieler.nick = 0; d.eingabe.einmal.clear(); d.kamera.fov = this.fov; d.kamera.updateProjectionMatrix();
    d.spieler.setzeOrt(ENDE_ORT[0], ENDE_ORT[1], ENDE_GIER, BORD + 0.3);
  }
  satz(wer, text) { this.o.d.anzeige.rede(wer, text, 1.9); this.o.d.sprich(STIMME[wer], text); }
  ton(n) {
    const k = this.o.d.klang; if (!k.ctx) return;
    if (n === 'maschine') { k._stoss(2.6, 3800, 0.04, 'highpass', 0, { an: 0.2, halt: 1.6 }); for (let i = 0; i < 9; i++) k._ton('sine', 240 + i * 23, 520, 0.05, 0.035, { bei: 0.4 + i * 0.17 }); }
    else if (n === 'radio') { k._stoss(7, 2400, 0.018, 'bandpass', 2.5, { an: 0.8, halt: 4 }); [523, 659, 587, 784, 659, 523, 698].forEach((f, i) => k._ton('square', f, f * (i % 3 ? 1 : 0.97), 0.22, 0.012, { bei: 0.8 + i * 0.34, tp: 1800 })); }
    else if (n === 'zug') { k._stoss(6, 130, 0.14, 'lowpass', 0, { an: 2.2, halt: 1.5 }); for (let i = 0; i < 8; i++) for (const v of [0, 0.13]) k._stoss(0.04, 900, 0.05 * Math.sin((i + 1) / 9 * PI), 'bandpass', 4, { bei: 1 + i * 0.5 + v }); }
    else if (n === 'tropfen') k._ton('sine', 900, 1700, 0.09, 0.14, { bei: 0.2 });
    else if (n === 'schieben') k._stoss(0.7, 700, 0.09, 'bandpass', 2, { an: 0.1, halt: 0.4 });
    else if (n === 'dose') { k._stoss(0.05, 2200, 0.3, 'bandpass', 4); k._stoss(0.7, 5200, 0.14, 'highpass', 0, { bei: 0.06 }); }
    else if (n === 'blech') { for (const bei of [0, 0.5]) { k._metall([310, 744, 1120], 0.4, 0.07, { bei }); k._stoss(0.12, 300, 0.25, 'lowpass', 0, { bei }); } }
    else if (n === 'alarm') for (let i = 0; i < 3; i++) k._ton('square', 880, 880, 0.17, 0.11, { bei: i * 0.26, tp: 2600 });
    else if (n === 'abstellen') k._metall([1400, 2300], 0.12, 0.08);
  }
  _cam(von, nach, blickVon, blickNach, u, fov) { const c = this.o.d.kamera; c.position.lerpVectors(von, nach, u); c.up.set(0, 1, 0); c.lookAt(V(0, 0, 0).lerpVectors(blickVon, blickNach, u)); if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } }
  // a figure: where, which way it faces (x, z towards), how far it leans, a foot lifted
  _stell(f, x, z, zx, zz, tritt = 0) { if (!f) return; f.position.set(x, BORD, z); f.rotation.y = Math.atan2(zx - x, zz - z); const T = f.teil || {}; const b = T.bein_r || T.leg_r; if (b) b.rotation.x = -tritt; }
  bild(t, s) {
    if (this.weg) { this.weg = false; return this.o.intro.fertig(); }
    const o = this.o, d = o.d, J = this.jonas, T = J?.teil || {};
    this.dunkel.style.opacity = String(1 - weich((t - 0.8) / 2.2));
    // the drop, the cup, the hand, the can
    this.tropfen.visible = t > 2.6 && t < 3.2; this.tropfen.position.set(a + 0.26, BORD + 1.25 - 0.09 * Math.max(0, (t - 2.95) / 0.25) ** 2, 47.6);
    const schub = weich((t - 4.6) / 1.1); this.tasse.position.lerpVectors(TASSE, TASSE_WEG, schub);
    if (s === 1) this.tasse.position.copy(TASSE);
    const oeffnet = weich((t - 5.8) / 0.4) * (1 - weich((t - 7.4) / 0.5));
    this.hand.visible = s === 2 && t > 4.1;
    if (t < 5.7) this.hand.position.copy(this.tasse.position).add(V(-0.09 - 0.25 * (1 - weich((t - 4.1) / 0.5)), 0.08, -0.03));
    else this.hand.position.set(DOSE.x - 0.07, DOSE.y + 0.1 + 0.07 * oeffnet, 47.6 + (DOSE.z - 47.6) * weich((t - 5.7) / 0.35));
    const greift = weich((t - 6.4) / 0.6); this.dose.visible = s <= 2 || t >= 19.4; this.dose.position.copy(DOSE);
    if (s === 2) { this.dose.position.y += 0.05 * greift; if (t > 6.4) this.hand.position.y = this.dose.position.y + 0.08; }
    if (J) J.visible = s === 4 || (s === 5 && t < 22.9);
    this.ruiz.visible = s >= 4; this.diaz.visible = s === 5; this.schuh.visible = s === 3 || s === 5;
    for (const [i, m] of this.warn.entries()) { m.visible = s === 5; m.material.opacity = s === 5 ? 0.55 * Math.max(0, Math.sin(t * 7 + i * PI)) : 0; }
    if (s === 1) this._cam(V(54.42, BORD + 1.27, 47.28), V(54.56, BORD + 1.22, 47.38), V(a + 0.24, BORD + 1.13, 47.6), V(a + 0.24, BORD + 1.12, 47.6), weich(t / 4), 34);
    else if (s === 2) this._cam(V(54.05, BORD + 1.45, 47.5), V(54.12, BORD + 1.42, 47.45), V(a + 0.22, BORD + 1.07, 47.65), V(a + 0.22, BORD + 1.05, 47.5), weich((t - 4) / 4), 48);
    else if (s === 3) {
      this.schuh.userData.hocke?.(true); this.schuh.userData.beuge?.(0.9); this.schuh.position.y = BORD - 0.3;
      if (this.schuh.children[0]) this.schuh.children[0].rotation.x = 0.4;   // bent over his laces
      if (t < 9.6) this._cam(V(34.4, BORD + 1.65, 52.6), V(34.2, BORD + 1.6, 49.6), V(30.5, BORD + 0.8, 50.8), V(30.5, BORD + 0.75, 47.8), weich((t - 8) / 1.6), 50);
      else this._cam(V(49.7, BORD + 2.1, 50.6), V(50.3, BORD + 1.8, 56.4), V(55.4, BORD + 1.6, 52.4), V(55.0, BORD + 1.1, 56.4), weich((t - 9.6) / 3.4), 55);
    } else if (s === 4) {
      const tritt = (t > 13.7 && t < 15.9) ? (0.5 + 0.22 * Math.max(0, Math.sin((t - 14) * 2 * PI / 0.5))) * (1 - weich((t - 15.5) / 0.4)) : 0;
      this._stell(J, 39.8, 44.95, 39.2, 44.4, tritt);
      // Ruiz comes by, stops, looks at the gate, then at him, and walks on
      const her = weich((t - 13) / 1.1), fort = weich((t - 17) / 1), rx = 42.4 - her + 1.4 * fort, rz = 47 - 0.9 * her + 1.2 * fort, ans = t > 14.5 && t < 17;
      this._stell(this.ruiz, rx, rz, ans ? 39.8 : fort ? 46 : 39.4, ans ? 44.95 : fort ? 50 : 44.3);
      this.ruiz.userData.gehe?.((her > 0 && her < 1) || (fort > 0 && fort < 1) ? Math.sin(t * 8) * 0.5 : 0);
      this._cam(V(37.3, BORD + 1.45, 47.5), V(37.7, BORD + 1.3, 47.0), V(39.7, BORD + 0.85, 45.1), V(39.6, BORD + 0.85, 45.1), weich((t - 13) / 5), 46);
    } else {
      // the alarm: he puts the can down, turns to the gate; the camera swings behind his shoulder and into his eyes
      const [ex, ez] = ENDE_ORT, dreh = weich((t - 19.6) / 1.4), lauf = weich((t - 20.4) / 1.6), x = 54.2 + (ex - 54.2) * lauf, z = 47.1 + (ez - 47.1) * lauf;
      const vx = -Math.sin(ENDE_GIER), vz = -Math.cos(ENDE_GIER);
      this._stell(J, x, z, x + (1 - dreh) * 1 + dreh * vx, z + dreh * vz);
      if (J && !J.leben && T.arm_r) T.arm_r.rotation.x = -1.1 * (1 - weich((t - 19.4) / 0.8));
      // not all at once: Diaz puts his cup down and turns, Ruiz reaches for his radio, Chen pulls his laces tight and gets up
      const diaz = weich((t - 18.3) / 0.5), chen = t > 19.3;
      const geht = weich((t - 20) / 3), dx = 50.6 - 1.2 * geht, dz = 45.6 - 2.2 * geht; this._stell(this.diaz, dx, dz, dx - 1.2 * diaz + 1.4 * (1 - diaz), dz - 2.2 * diaz + 1.4 * (1 - diaz));
      this.diaz.userData.gehe?.(t > 20 && t < 23 ? Math.sin(t * 9) * 0.6 : 0);
      this._stell(this.ruiz, 49.4, 46.4, 53, 46); const R = this.ruiz.teil || this.ruiz.children[0]?.teil; if (R?.arm_r) R.arm_r.rotation.x = -2.1 * weich((t - 18.6) / 0.4);
      this.schuh.userData.hocke?.(!chen); this.schuh.userData.beuge?.(chen ? 0 : 0.9); this.schuh.position.y = BORD - 0.3 * (1 - weich((t - 19.3) / 0.6)); if (this.schuh.children[0]) this.schuh.children[0].rotation.x = 0.4 * (1 - weich((t - 19.3) / 0.6));
      const auge = d.spieler.auge, vorn = V(52.3, BORD + 1.75, 45.5), schulter = V(x - vx * 1.25 - vz * 0.4, BORD + auge + 0.2, z - vz * 1.25 + vx * 0.4);
      const fern = V(ex + vx * 6, BORD + auge, ez + vz * 6), ran = weich((t - 20.6) / 1.6), rein = weich((t - 22.8) / 1.5);
      const pos = vorn.lerp(schulter, ran).lerp(V(ex, BORD + auge, ez), rein);
      this._cam(pos, pos, V(54.4, BORD + 1.2, 47.1), fern, weich((t - 20.2) / 1.8), 40 + (this.fov - 40) * rein);
    }
  }
}
