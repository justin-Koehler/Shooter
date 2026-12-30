// Ballasts Körpersprache von außen (Menü, Mitspieler): schwerer Stand, Lauf, Landung, Bremsung und kleine Gewohnheiten.
// Jede Regung beginnt bei der Ruhehaltung und legt nur Abweichungen darauf; Arme greifen über eine Zwei-Knochen-Rechnung.
import * as THREE from 'three';
import { GLUT } from './ballastbau.js';

const kl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (t) => { t = kl(t); return t * t * (3 - 2 * t); };
const V = () => new THREE.Vector3(), S = V(), D = V(), P = V(), U = V(), Z = V(), Y = V(), X = V(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler();
const OBEN = 0.42, UNTEN = 0.585;

// Gewohnheiten: Dauer, Häufigkeit. t läuft in Sekunden, g ist das weiche Ein- und Ausblenden.
const GESTEN = {
  // Auftritt: Faust ruht in der Handfläche, Verschluss festziehen, Rotoren laufen an, Mütze richten
  auftritt: { dauer: 13.5, oft: 5, tu(L, t, g) {
    const a = weich((5.2 - t) / 0.8) * g, b = weich((t - 4.7) / 0.7) * weich((8.1 - t) / 0.7), c = weich((t - 9.2) / 0.8) * g, druck = Math.max(0, Math.sin((t - 1.4) * 2.2)) * weich((t - 1.4) / 0.3);
    L.greif('l', [0.32, 0.2, 0.56], [1, -0.35, -0.1], Math.max(a, b), [0, -1.5, 0], 0.28 + 0.2 * b); L.greif('r', [-0.13, 0.4 - 0.02 * druck, 0.64], [-1, -0.2, -0.1], a, [0.2, 0, 0.1], 1);
    const z = weich(((t - 5.6) / 0.7) % 1); L.greif('r', [-0.16, 0.42, 0.66], [-1, -0.2, 0], b, [0.1, (t > 5.6 && t < 7.7 ? z : 0) * 0.7 - 0.35, 0.6], 0.72);
    L.dreh('rumpf', 0.03 * a, -0.16 * g, 0.03 * a); L.dreh('kopf', 0.06 * a + 0.42 * b, 0.2 * a, 0.06 * b); L.lid(0.12 * a); L.dreh('schulter_r', 0, 0, -0.05 * druck * a);
    L.schwung = weich((t - 7.7) / 0.5) * weich((11 - t) / 1.6);
    if (c > 0) GESTEN.muetze.tu(L, t - 9.2, c); } },
  muetze: { dauer: 4.2, oft: 3.5, tu(L, t, g) { const z = weich((t - 1.3) / 0.3) * weich((2.9 - t) / 0.4); L.greif('r', [-0.3, 1.0, 0.42], [-1, -0.25, 0.2], g, [-0.9, 0.5, 0.35], 0.35); L.dreh('kopf', 0.12 * g, -0.1 * g, 0.08 * g * z); L.dreh('muetze', -0.12 * z * Math.sin((t - 1.3) * 5), 0.05 * z, 0.1 * z * Math.sin((t - 1.3) * 4.2)); } },
  // Mias Zeichnung am linken Unterarm: hinsehen, mit einem Finger darüberstreichen, kurz lächeln, wieder ernst werden
  zeichnung: { dauer: 7.6, oft: 4, tu(L, t, g) {
    const s = Math.sin(t * 2.1), r = weich((t - 1.3) / 0.8) * weich((5.6 - t) / 0.7) * g, froh = weich((t - 2.4) / 0.9) * weich((5.7 - t) / 0.6);
    L.greif('l', [-0.06, 0.42, 0.66], [1, -0.35, -0.1], g, [0, 0, 0], 0.35); L.dreh('unterarm_l', 0, -1.15 * g, 0); L.greif('r', [-0.13 + 0.05 * s, 0.62, 0.72], [-1, -0.1, 0.1], r, [0.1, -0.2, 1.05], [0.05, 0.9, 0.95, 1, 0.6]);
    L.dreh('kopf', 0.4 * g, 0.16 * g, 0.05 * g); L.dreh('rumpf', 0.03 * g, 0, 0); L.lid(0.3 * g); L.blick(-0.25 * g, 0); L.miene(froh * g, 0.7 * weich((t - 5.8) / 0.6) * g, 0.35 * (1 - froh) * g); } },
  schraube: { dauer: 5.2, oft: 2, tu(L, t, g) { const s = Math.floor(kl((t - 1.2) / 2.6) * 5), d = weich(((t - 1.2) / 0.52) % 1) + s; L.greif('l', [0.26, 0.3, 0.62], [1, -0.4, -0.2], g, [0, 0, 0], 0.8); L.greif('r', [-0.24, 0.36, 0.68], [-1, -0.3, 0], g, [0.1, (d % 1) * 0.7 - 0.35, 0.5], 0.75); L.dreh('kopf', 0.5 * g, 0.06 * g, 0.12 * g); L.dreh('rumpf', 0.1 * g, 0, 0); } },
  rotor: { dauer: 4.6, oft: 2, tu(L, t, g) { const k = [1.35, 1.75, 2.15].reduce((a, q) => Math.max(a, 1 - Math.abs(t - q) / 0.13), 0); L.greif('r', [-0.52, 1.12 + 0.02 * k, -0.2 - 0.09 * k], [-1, 0.7, 0.5], g, [-0.5, 0, 0], 1); L.dreh('kopf', -0.05 * g, -0.75 * g, 0.1 * g); L.dreh('rumpf', 0, -0.14 * g, 0); L.stotter = t < 2.15 ? 0.25 + 0.75 * Math.max(0, Math.sin(t * 17)) : 1.6; L.stoss = Math.max(L.stoss, k * 0.15); } },
  uhr: { dauer: 5.2, oft: 3, tu(L, t, g) { L.greif('l', [0.26, 0.42, 0.6], [1, -0.5, 0], g, [-0.3, 2.6, 0], 0.32); L.zeigt('taschenuhr', g); L.dreh('kopf', 0.42 * g, 0.36 * g, 0.05 * g); L.lid(0.25 * g); } },
  brot: { dauer: 8.2, oft: 2, tu(L, t, g) { const zum = Math.max(weich((t - 1.6) / 0.6) * weich((3.0 - t) / 0.5), weich((t - 4.4) / 0.6) * weich((5.8 - t) / 0.5)), kaut = t > 2.3 && zum < 0.5 ? 1 : 0; L.greif('r', [-0.24 + 0.02 * zum, 0.56 + 0.2 * zum, 0.66 - 0.05 * zum], [-1, -0.5, 0], g, [-0.35 - 0.35 * zum, 1.2, 0.2], 0.3); L.zeigt('brot', g); L.dreh('kopf', (0.18 - 0.05 * zum + 0.03 * kaut * Math.sin(t * 11)) * g, -0.12 * g, 0.05 * g * kaut * Math.sin(t * 5.5)); } },
  // nur im Depot neben Button (menuebuehne.js setzt schalziel): den Schal geradeziehen, danach eine offene Naht zudrücken
  schal: { dauer: 7.2, oft: 0, tu(L, t, g) { const Z = L.schalziel; if (!Z) return; const z = Math.sin(t * 3.2) * 0.03, a = weich((t - 0.7) / 0.7) * weich((6.4 - t) / 0.7); L.greif('l', [Z[0] + 0.12, Z[1] + z, Z[2] - 0.12], [1, -0.5, -0.1], a, [-0.4, 0, 0.3], 0.55); L.greif('r', [Z[0] - 0.12, Z[1] - z, Z[2] - 0.12], [-1, -0.5, -0.1], a, [-0.4, 0, -0.3], 0.55); L.dreh('kopf', -0.04 * g, 0, 0.08 * g * Math.sin(t)); L.miene(0.9 * g * weich((t - 1.6) / 0.8), 0, 0); } },
  zug: { dauer: 6.5, oft: 0.7, tu(L, t, g) { L.still = g; L.dreh('kopf', -0.16 * g, (-0.6 + 0.9 * weich((t - 2) / 3)) * g, 0.1 * g); L.dreh('rumpf', -0.03 * g, 0.08 * g * Math.sin(t * 0.8), 0); L.beben = g * 0.0025; } },   // ein Zug fährt vorbei, Gabe lauscht
};
export const GEWOHNHEITEN = Object.keys(GESTEN);

export class Leben {
  constructor(o) {
    this.o = o; this.T = o.teil; this.ruhe = {}; for (const n in this.T) this.ruhe[n] = { p: this.T[n].position.clone(), r: this.T[n].rotation.clone(), q: this.T[n].quaternion.clone() };
    this.t = 0; this.phase = 0; this.v = 0; this.brems = 0; this.stauch = 0; this.stauchV = 0; this.stoss = 0; this.luft = 0; this.y = null; this.vy = 0; this.rad = [0, 0, 0]; this.geste = null; this.gt = 0; this.pause = 0.8; this.blink = 2; this.letzte = '';
    this.gesicht = [0, 0, 0]; this.auge = [0, 0, 1]; this.klappen = 0; this.druck = 0; this.schritt(0, {});
  }
  spiele(n) { this.geste = GESTEN[n] ? n : null; this.gt = 0; this.letzte = n; }
  dreh(n, x, y, z) { const b = this.T[n]; if (b) { b.rotation.x += x; b.rotation.y += y; b.rotation.z += z; } }
  miene(l, e, s) { const M = this.mi; M[0] = Math.max(M[0], l); M[1] = M[1] * (1 - l) * (1 - s) + e; M[2] = M[2] * (1 - l) + s; }   // lächeln, ernst, Schmerz
  blick(x, y) { this.bl[0] += x; this.bl[1] += y; }   // x hoch, y nach links
  zeigt(n, g) { if (this.T[n]) this.T[n].scale.setScalar(g > 0.55 ? 1 : 0.0001); }
  lid(x) { for (const n of ['lid_l', 'lid_r']) if (this.T[n]) this.T[n].rotation.x = Math.max(this.T[n].rotation.x, x); }
  // Handgelenk zum Ziel im Rumpf führen; pol: wohin der Ellbogen zeigt; hand: Drehung der Hand; f: Fingerkrümmung
  greif(n, ziel, pol, g, hand, f) {
    const A = this.T['arm_' + n], B = this.T['unterarm_' + n], H = this.T['hand_' + n]; if (!A || g <= 0) return;
    S.copy(A.position); D.set(...ziel).sub(S); const d = kl(D.length(), 0.3, OBEN + UNTEN - 0.01); D.normalize(); P.set(...pol).addScaledVector(D, -P.dot(D)).normalize();
    const a = Math.acos(kl((OBEN * OBEN + d * d - UNTEN * UNTEN) / (2 * OBEN * d), -1, 1)), k = Math.PI - Math.acos(kl((OBEN * OBEN + UNTEN * UNTEN - d * d) / (2 * OBEN * UNTEN), -1, 1));
    U.copy(D).multiplyScalar(Math.cos(a)).addScaledVector(P, Math.sin(a)); Z.copy(D).addScaledVector(U, -D.dot(U)).normalize(); Y.copy(U).negate(); X.crossVectors(Y, Z); Q.setFromRotationMatrix(M.makeBasis(X, Y, Z));
    A.quaternion.slerp(Q, g); B.quaternion.slerp(Q2.setFromEuler(E.set(-k, 0, 0)), g); H.quaternion.slerp(Q2.setFromEuler(E.set(...hand)), g); this.f[n] = Array.isArray(f) ? f.map((x) => x * g + this.f[n] * (1 - g)) : this.f[n] * (1 - g) + f * g;
  }
  hocke(c) {   // Knie beugen, Füße bleiben am Boden
    const h = (x) => 0.46 * Math.cos(0.24 + x) + 0.44 * Math.cos(0.24 + x), tief = h(0) - h(c);
    for (const n of ['l', 'r']) { this.dreh('bein_' + n, -c, 0, 0); this.dreh('unterschenkel_' + n, 2 * c, 0, 0); this.dreh('fuss_' + n, -c, 0, 0); this.T['bein_' + n].position.y -= tief; } this.T.rumpf.position.y -= tief;
  }

  // z: { menue, tempo, y (Fußhöhe), ulti 0..1 }
  schritt(dt, z) {
    const T = this.T; this.t += dt; const t = this.t;
    for (const n in this.ruhe) { const r = this.ruhe[n]; T[n].position.copy(r.p); T[n].quaternion.copy(r.q); }
    this.mi = [0, 0.42, 0.2]; this.bl = [0, 0]; this.f = { l: 0.5, r: 0.72 }; this.still = 0; this.beben = 0; this.stotter = 1; this.schwung = 0; this.zeigt('taschenuhr', 0); this.zeigt('brot', 0);
    // ---- Tempo, Fall, Landung, Bremsung aus dem, was man sieht
    const v = z.tempo || 0, av = dt > 0 ? (v - this.v) / dt : 0; this.v += (v - this.v) * (1 - Math.exp(-dt * 9)); this.brems += ((av < -4 && this.v > 3 ? 1 : 0) - this.brems) * (1 - Math.exp(-dt * (av < -4 ? 14 : 3)));
    if (z.y !== undefined && dt > 0) { const vy = this.y === null ? 0 : (z.y - this.y) / dt; this.y = z.y; if (this.vy < -3 && vy > -1) this.stauchV += Math.min(5, -this.vy * 0.45); this.vy = vy; this.luft += ((Math.abs(vy) > 2 ? 1 : 0) - this.luft) * (1 - Math.exp(-dt * 8)); }
    this.stauchV += (-this.stauch * 90 - this.stauchV * 7) * dt; this.stauch = kl(this.stauch + this.stauchV * dt, -0.08, 0.5); this.stoss = Math.max(0, this.stoss - dt * 3);
    const lauf = kl(this.v / 5) * (1 - this.luft), schnell = kl((this.v - 5) / 9), br = this.brems * (1 - this.luft);
    // ---- Gewohnheiten nur im Stand
    if (this.geste) {
      const G = GESTEN[this.geste]; this.gt += dt; if (this.gt >= G.dauer || lauf > 0.1) { this.geste = null; this.pause = 3.5 + 4 * Math.random(); }
    } else if (z.menue && (this.pause -= dt) <= 0) { const L = GEWOHNHEITEN.filter((n) => n !== this.letzte); let w = Math.random() * L.reduce((a, n) => a + GESTEN[n].oft, 0); this.spiele(this.letzte ? L.find((n) => (w -= GESTEN[n].oft) <= 0) || L[0] : 'auftritt'); }
    // ---- Stand: tiefer Atem, Gewicht wandert, Hydraulik gleicht aus
    const ruhig = 1 - lauf, atem = Math.sin(t * 1.35), seite = Math.sin(t * 0.42) * ruhig;
    this.dreh('rumpf', -0.018 * atem * ruhig, 0, 0.022 * seite); T.rumpf.position.y += 0.007 * atem; T.rumpf.position.x += 0.022 * seite;
    for (const [n, s] of [['l', 1], ['r', -1]]) {
      this.dreh('arm_' + n, -0.02 * atem, 0, s * (0.018 + 0.018 * atem)); this.dreh('unterarm_' + n, 0.03 * Math.sin(t * 1.35 - 0.7), 0, 0); this.dreh('schulter_' + n, 0, 0, s * 0.03 * Math.sin(t * 1.35 - 0.4));
      T['bein_' + n].position.x += 0.02 * seite; this.dreh('bein_' + n, 0, 0, 0.018 * seite);
    }
    const offen = weich(Math.sin(t * 0.61) * 3 - 2) * ruhig; this.f.l -= 0.4 * offen; this.f.r -= 0.62 * weich(Math.sin(t * 0.47 + 2) * 3 - 2) * ruhig;
    this.dreh('kopf', 0.03 * Math.sin(t * 0.7), 0.24 * Math.sin(t * 0.43) * Math.sin(t * 0.19) * ruhig, 0);
    // ---- Lauf: kurze, kräftige Schritte, federnder Oberkörper, Schultern gegenläufig
    this.phase += dt * (3.2 + Math.min(11, this.v) * 0.95) * (lauf > 0.02 ? 1 : 0); const p = this.phase;
    if (lauf > 0.01) {
      const weit = (0.42 + 0.3 * schnell) * lauf * (1 - br);
      for (const [n, s] of [['l', 0], ['r', Math.PI]]) {
        const w = Math.sin(p + s), hoch = Math.max(0, Math.cos(p + s)); this.dreh('bein_' + n, -weit * w - 0.25 * hoch * weit, 0, 0); this.dreh('unterschenkel_' + n, 1.5 * weit * hoch, 0, 0); this.dreh('fuss_' + n, 0.45 * weit * w - 0.4 * weit * hoch, 0, 0);
        this.dreh('arm_' + n, 0.55 * weit * w, 0, 0); this.dreh('unterarm_' + n, -0.35 * lauf - 0.2 * weit * w, 0, 0);
      }
      this.dreh('rumpf', (0.08 + 0.26 * schnell) * lauf, 0.12 * weit * Math.sin(p), 0.04 * lauf * Math.cos(p)); T.rumpf.position.y += (Math.abs(Math.cos(p)) - 0.6) * 0.05 * lauf; this.dreh('kopf', -(0.06 + 0.2 * schnell) * lauf, -0.1 * weit * Math.sin(p), 0); this.f.l = this.f.l * (1 - lauf) + 0.9 * lauf; this.f.r = this.f.r * (1 - lauf) + lauf;
      this.hocke(0.1 * lauf + 0.06 * Math.max(0, -Math.cos(p * 2)) * lauf);
    }
    // Kolben an den Waden: tauchen bei jedem Schritt und bei jeder Kniebeuge ein
    for (const [n, s] of [['l', 0], ['r', Math.PI]]) if (T['hub_' + n]) T['hub_' + n].position.y += 0.05 * lauf * Math.cos(p + s) - 0.09 * kl(Math.max(0, this.stauch) * 2 + 0.6 * br) + 0.008 * Math.sin(t * 1.35 + s);
    this.miene(0, 0.6 * Math.max(lauf * schnell, br), 0.5 * kl(this.stauch * 3));
    // ---- Bremsung: Hacken in den Boden, Oberkörper läuft weiter, beide Arme fangen ab
    if (br > 0.01) {
      this.hocke(0.3 * br); this.dreh('rumpf', 0.34 * br, 0, 0); this.dreh('kopf', -0.3 * br, 0, 0);
      for (const [n, s] of [['l', 1], ['r', -1]]) { this.dreh('arm_' + n, 0.5 * br, 0, s * 0.55 * br); this.dreh('ferse_' + n, 0.9 * br, 0, 0); this.dreh('bein_' + n, -0.18 * br, 0, 0); this.dreh('fuss_' + n, -0.0 * br, 0, 0); for (const q of ['a', 'b']) this.dreh(`sporn_${q}_${n}`, 0.8 * br, 0, 0); }
      this.f.l *= 1 - 0.7 * br; this.f.r *= 1 - 0.7 * br;
    }
    // ---- Luft und Landung
    if (this.luft > 0.01) { const l = this.luft; for (const [n, s] of [['l', 1], ['r', -1]]) { this.dreh('bein_' + n, -0.3 * l * (s > 0 ? 1 : 0.4), 0, 0); this.dreh('unterschenkel_' + n, 0.45 * l, 0, 0); this.dreh('arm_' + n, 0, 0, s * 0.35 * l); } }
    if (Math.abs(this.stauch) > 0.002) { this.hocke(Math.max(0, this.stauch) * 1.1); this.dreh('rumpf', this.stauch * 0.75, 0, 0); this.dreh('kopf', -this.stauch * 0.4, 0, 0); for (const [n, s] of [['l', 1], ['r', -1]]) this.dreh('arm_' + n, 0, 0, s * this.stauch * 0.6); }
    // ---- Geste zuletzt: sie greift in den fertigen Körper
    if (this.geste) { const G = GESTEN[this.geste], g = weich(this.gt / 0.9) * weich((G.dauer - this.gt) / 0.9); this.lidZu = 0; G.tu(this, this.gt, g); }
    // ---- Gesicht: Mimik und Augen, die ab und zu wandern
    if ((this.auge[2] -= dt) < 0) { this.auge[2] = 0.8 + 2.6 * Math.random(); this.auge[0] = (Math.random() - 0.5) * 0.12; this.auge[1] = (Math.random() - 0.5) * 0.3; }
    for (const n of ['auge_l', 'auge_r']) if (T[n]) this.dreh(n, -this.bl[0] + this.auge[0] * (this.geste ? 0.3 : 1), this.bl[1] + this.auge[1] * (this.geste ? 0.2 : 1), 0);
    for (let i = 0; i < 3; i++) { this.gesicht[i] += (this.mi[i] - this.gesicht[i]) * (1 - Math.exp(-7 * dt)); if (this.o.gesicht) this.o.gesicht.morphTargetInfluences[i] = this.gesicht[i]; }
    if (this.beben) T.rumpf.position.y += this.beben * Math.sin(t * 60);
    if ((this.blink -= dt) < 0) this.blink = 2.2 + 3 * Math.random(); if (this.blink < 0.16) this.lid(1.05 * Math.sin(this.blink / 0.16 * Math.PI));
    finger(T, 'l', this.f.l); finger(T, 'r', this.f.r);
    // ---- Rotoren: im Menü zündet Stufe um Stufe, sonst nach Tempo
    const u = z.menue ? kl((t % 16) / 3.4, 0, 4) : z.ulti !== undefined ? z.ulti * 3 : 0.6 + schnell;
    for (let i = 0; i < 3; i++) { const an = Math.max(this.schwung, z.menue ? kl(u - i) * (t % 16 < 14 ? 1 : 1 - (t % 16 - 14) / 2) : kl(u - i)); this.rad[i] += dt * ([1.2, 2.3, -1.7][i] + (i === 2 ? -16 : 16) * an) * (i === 1 ? this.stotter : 1); if (T['rad_' + (i + 1)]) T['rad_' + (i + 1)].rotation.z = this.rad[i]; if (T['anz_' + (i + 1)]) T['anz_' + (i + 1)].rotation.z = this.rad[i]; this.o.glut[GLUT.antrieb + i] = 0.18 + 1.1 * an; }
    const alle = z.menue ? kl(u - 3) * (t % 16 < 14 ? 1 : 0) : 0; this.klappen += (Math.max(alle, schnell * lauf, br) - this.klappen) * (1 - Math.exp(-dt * 9)); this.dreh('kuehl_l', 0, 0.7 * this.klappen, 0); this.dreh('kuehl_r', 0, -0.7 * this.klappen, 0);   // Lüftungsklappen: Sprint und Bremsung
    this.o.glut[GLUT.bremse] = 0.35 + 1.2 * br + 0.5 * alle; this.o.glut[GLUT.warn] = 0.35 + 0.9 * Math.max(0, Math.sin(t * 3)) ** 4; this.o.glut[GLUT.ladung] = 0.5 + 0.2 * Math.sin(t * 1.3); this.o.glut[GLUT.immer] = 0.9 + 0.1 * Math.sin(t * 2.7);
  }
}

// Finger krümmen: c 0 offen … 1 Faust, einzeln oder als Feld [Zeige … Klein, Daumen]
export function finger(teil, n, c) {
  for (let i = 0; i < 4; i++) { const q = Array.isArray(c) ? c[n === 'l' ? i : 3 - i] : c; for (let j = 0; j < 3; j++) { const b = teil[`f${i}${j}_${n}`]; if (b) b.rotation.x = [0.12 + 1.38 * q, 0.2 + 1.4 * q, 0.15 + 0.95 * q][j]; } }
  const d = Array.isArray(c) ? c[4] : c, s = n === 'l' ? 1 : -1; if (teil['d0_' + n]) { teil['d0_' + n].rotation.set(0.2 + 0.75 * d, -s * (0.5 + 0.5 * d), -s * (0.75 - 0.65 * d)); teil['d1_' + n].rotation.set(0.15 + 0.25 * d, 0, s * 0.75 * d); teil['d2_' + n].rotation.set(0.1 + 0.1 * d, 0, s * 0.8 * d); }
}
