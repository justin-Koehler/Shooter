// Buttons Körpersprache von außen (Menü, Kugel, Mitspieler): tapsiger Gang, weiches Nachfedern, Schal im Wind, Gewohnheiten.
// Jede Regung beginnt bei der Ruhehaltung. Arme werden über Richtungen gestellt (stell), nicht über Winkel.
import * as THREE from 'three';

const kl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (t) => { t = kl(t); return t * t * (3 - 2 * t); };
const V = (...a) => new THREE.Vector3(...a), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), a1 = V(), a2 = V(), a3 = V();
// Haltungen der Arme: [Richtung Oberarm, Richtung Unterarm, wohin die Handfläche zeigt], x nach außen
export const HALTUNG = {
  ruhe: [[0.52, -0.84, 0.1], [0.34, -0.9, 0.28], [-0.9, 0, -0.35]],
  lauf: [[0.6, -0.78, 0.05], [0.42, -0.72, 0.5], [-0.85, -0.3, 0.2]],
  schutz: [[0.92, 0.12, 0.34], [0.8, 0.42, 0.42], [-0.15, 0, 1]],             // Beschützer: weit offen
  umarmung: [[0.7, -0.1, 0.7], [-0.45, 0.02, 0.9], [-0.5, 0, -0.8]],
  kugel: [[0.3, -0.45, 0.85], [-0.55, -0.45, 0.7], [-0.4, 0.3, -0.85]],
  hoch: [[0.72, 0.68, 0.1], [0.4, 0.9, 0.15], [0, 0, 1]],
  winken: [[0.85, 0.4, 0.2], [0.2, 0.95, 0.2], [0, 0.05, 1]],
  stopp: [[0.55, 0.05, 0.84], [0.12, 0.35, 0.93], [0, -0.3, 1], [0.06, 1, 0.12]],                 // die Tatze aus dem Konzeptbild
  naehen: [[0.35, -0.5, 0.78], [-0.75, 0.05, 0.62], [-0.3, 0, -0.95]],
  band: [[0.45, -0.45, 0.76], [-0.55, 0.3, 0.72], [-0.4, 0.3, -0.85]],
  hang: [[0.36, -0.93, 0.0], [0.2, -0.97, 0.12], [-0.9, 0, -0.35]],
};
const GESTEN = {
  winken: { dauer: 3.4, oft: 3, tu(L, t, g) { L.arm('l', 'winken', g); L.dreh('unterarm_l', 0, 0, 0.35 * Math.sin(t * 8) * g); L.dreh('kopf', 0, 0, -0.16 * g); L.dreh('rumpf', 0, 0, -0.05 * g); } },
  armband: { dauer: 5.6, oft: 4, tu(L, t, g) { L.arm('l', 'band', g); L.dreh('kopf', 0.34 * g, 0.24 * g, 0.12 * g); const r = weich((t - 1.4) / 0.8) * weich((4.6 - t) / 0.6); L.arm('r', 'naehen', r); L.dreh('hand_r', 0.12 * Math.sin(t * 3) * r, 0, 0); L.auge = 1 - 0.35 * g; } },   // er betrachtet Mias Armband
  ohr: { dauer: 3.6, oft: 2, tu(L, t, g) { L.arm('l', 'hoch', g); L.dreh('unterarm_l', 0, 0, 0.5 * g); L.dreh('kopf', 0.05 * g, 0, 0.24 * g); const z = Math.max(0, Math.sin(t * 7)) * g; L.dreh('ohr_l', 0, 0, -0.35 * z); } },
  watte: { dauer: 3.8, oft: 2, tu(L, t, g) { L.arm('r', 'naehen', g); const z = Math.max(0, Math.sin(t * 6)) * g; L.dreh('unterarm_r', 0.12 * z, 0, 0); L.dreh('kopf', 0.4 * g, -0.16 * g, 0); L.quetsch += 0.02 * z; } },   // stopft die Watte zurück
  stillhalten: { dauer: 7.2, oft: 0, tu(L, t, g) { L.dreh('kopf', -0.16 * g, 0.42 * g * weich((t - 0.8) / 0.8), 0.1 * g); L.dreh('rumpf', 0, 0.12 * g, 0.03 * Math.sin(t * 6) * g * (t > 5 ? 1 : 0.2)); L.quetsch += 0.012 * Math.max(0, Math.sin(t * 5)) * g; } },   // Ballast richtet ihm den Schal: Kinn hoch, hinsehen
  plumps: { dauer: 3, oft: 1.5, tu(L, t, g) { const w = Math.sin(t * 5) * Math.exp(-t * 0.9); L.dreh('rumpf', 0, 0, 0.12 * w); L.dreh('kopf', 0.12 * g, 0, -0.2 * w); L.quetsch += 0.05 * Math.abs(w); } },
};
export const GEWOHNHEITEN = Object.keys(GESTEN);

export class Buttonleben {
  constructor(o, F) {
    this.o = o; this.T = o.teil; this.A = F.arm; this.ruhe = {}; for (const n in this.T) this.ruhe[n] = this.T[n].position.clone();
    this.t = 0; this.phase = 0; this.geste = null; this.gt = 0; this.pause = 5; this.haltung = { l: this._leer(), r: this._leer() }; this.f = { x: 0, v: 0 }; this.y = null; this.wind = 0.6; this.auge = 1; this.quetsch = 0; this.kugel = 0; this.rolle = 0; this.schritt(0, {});
  }
  _leer() { return [0, 1, 2, 1].map((i) => V(...HALTUNG.ruhe[i])); }
  dreh(n, x, y, z) { const b = this.T[n]; if (b) b.quaternion.multiply(Q.setFromEuler(E.set(x, y, z))); }
  // Armhaltung einblenden
  arm(n, name, g) { if (g <= 0) return; const H = this.haltung[n], Z = HALTUNG[name]; for (let i = 0; i < 4; i++) H[i].lerp(a1.set(...(Z[i] || Z[1])), g); }
  _stell(n) {
    const s = n === 'l' ? 1 : -1, [o, u, f, h] = this.haltung[n], A = this.T['arm_' + n], B = this.T['unterarm_' + n]; richte(this.A, s, o, f, A.quaternion); richte(this.A, s, u, f, B.quaternion); const H = this.T['hand_' + n]; richte(this.A, s, h, f, Q2); H.quaternion.premultiply(Q2.premultiply(Q.copy(B.quaternion).invert())); B.quaternion.premultiply(Q.copy(A.quaternion).invert());
  }
  spiele(n) { this.geste = GESTEN[n] ? n : null; this.gt = 0; }

  // z: { menue, tempo, y, ulti, haltung (Name), voll 0..1, kugel 0..1, rolle (Winkel), seit, stehtStill }
  schritt(dt, z = {}) {
    const T = this.T, o = this.o; this.t += dt; const t = this.t, v = z.tempo || 0, voll = z.voll ?? o.voll ?? 1; if (z.voll !== undefined && Math.abs(z.voll - (o.voll ?? -1)) > 0.004) o.fuellung(z.voll);
    for (const n in T) { T[n].position.copy(this.ruhe[n]); T[n].quaternion.identity(); T[n].scale.setScalar(1); }
    this.auge = 1; this.quetsch = 0; const L = this.haltung, leer = 1 - voll, geht = kl(v / 2.5), schnell = kl((v - 3) / 4);
    for (const n of ['l', 'r']) L[n].forEach((q, i) => q.set(...HALTUNG.ruhe[i === 3 ? 1 : i]));
    // Gang: watschelt, das Gewicht rollt von Fuß zu Fuß
    this.phase += dt * (v > 0.2 ? 3.2 + v * 0.95 : 0); const w = Math.sin(this.phase), c = Math.cos(this.phase), atem = Math.sin(t * 1.7);
    this.arm('l', 'lauf', geht); this.arm('r', 'lauf', geht); if (leer > 0.35) this.arm('l', 'hang', kl((leer - 0.35) * 2.2) * (1 - geht * 0.4));
    for (const [n, s] of [['l', 1], ['r', -1]]) { this.haltung[n][0].z -= s * w * 0.6 * geht; this.haltung[n][1].z -= s * w * 0.4 * geht; this.haltung[n][3].z -= s * w * 0.4 * geht; this.dreh('bein_' + n, -s * w * (0.45 + 0.25 * schnell) * geht, 0, 0); this.dreh('fuss_' + n, Math.max(0, s * c) * 0.35 * geht, 0, 0); T['bein_' + n].position.y += Math.max(0, s * c) * 0.05 * geht; }
    const last = Math.tanh(3 * Math.sin(t * 0.37)) * (1 - geht); T.huefte.position.x += 0.03 * last + 0.05 * w * geht; T.huefte.position.y += Math.abs(c) * 0.035 * geht - 0.03 * leer;
    this.dreh('huefte', 0, 0, -0.07 * w * geht); this.dreh('rumpf', 0.03 + 0.07 * schnell + 0.1 * leer, 0.1 * w * geht, 0.03 * last + 0.05 * w * geht); this.dreh('kopf', 0.012 * atem + 0.14 * leer, 0.14 * Math.sin(t * 0.41) * Math.sin(t * 0.17) * (1 - geht) - 0.08 * w * geht, -0.05 * last + 0.1 * leer - 0.03 * w * geht);
    this.dreh('ohr_l', 0, 0, -1.25 * weich((leer - 0.3) * 2.2) - 0.04 * Math.sin(t * 2.1)); this.dreh('ohr_r', 0, 0, 0.04 * Math.sin(t * 1.9) + 0.12 * Math.sin(t * 0.63) ** 8);
    // Haltung aus dem Spiel, weich gewechselt
    const soll = z.haltung || null; if (soll !== this.soll) { this.alt = this.soll; this.soll = soll; this.uhr = 0; } this.uhr = Math.min(1, (this.uhr || 0) + dt * 6);
    if (this.alt && HALTUNG[this.alt] && this.uhr < 1) for (const n of ['l', 'r']) this.arm(n, this.alt, 1 - weich(this.uhr)); if (soll && HALTUNG[soll]) for (const n of ['l', 'r']) this.arm(n, soll, weich(this.uhr));
    if (z.tatze) this.arm('r', 'stopp', z.tatze);   // rechte Tatze voraus
    if (this.geste && !v) { const G = GESTEN[this.geste], g = weich(this.gt / 0.55) * weich((G.dauer - this.gt) / 0.6); G.tu(this, this.gt, g); if ((this.gt += dt) > G.dauer) { this.geste = null; this.pause = 6 + 9 * Math.random(); } }
    else if (z.menue && (this.pause -= dt) < 0) { let r = Math.random() * GEWOHNHEITEN.reduce((s, n) => s + GESTEN[n].oft, 0); this.spiele(GEWOHNHEITEN.find((n) => (r -= GESTEN[n].oft) < 0)); }
    // Kugel: Kopf an die Brust, Beine angezogen, Arme darum
    const k = (this.kugel += (kl(z.kugel || 0) - this.kugel) * (1 - Math.exp(-14 * dt)));
    if (k > 0.01) { for (const n of ['l', 'r']) { this.arm(n, 'kugel', k); const s = n === 'l' ? 1 : -1; this.dreh('bein_' + n, -1.9 * k, 0, -0.12 * s * k); this.dreh('fuss_' + n, 0.7 * k, 0, 0); T['bein_' + n].position.y += 0.06 * k; T['bein_' + n].position.z += 0.12 * k; } this.dreh('kopf', 1.15 * k, 0, 0); T.kopf.position.z += 0.16 * k; T.kopf.position.y -= 0.12 * k; this.dreh('rumpf', 0.35 * k, 0, 0); }
    this._stell('l'); this._stell('r');
    // Nachfedern beim Aufsetzen: der ganze Körper staucht sich weich
    const y = z.y ?? 0, dy = this.y === null || !dt ? 0 : kl((y - this.y) / dt, -14, 14); this.y = y; if (this.vy < -3 && dy > -0.5) this.f.v -= Math.min(5, -this.vy * 0.4); this.vy = dy; this.f.v += (-90 * this.f.x - 9 * this.f.v) * Math.min(dt, 0.03); this.f.x = kl(this.f.x + this.f.v * Math.min(dt, 0.03), -0.28, 0.28);
    const q = this.f.x - this.quetsch + (z.stauch ? -z.stauch : 0); T.huefte.scale.set(1 - q * 0.5, 1 + q, 1 - q * 0.5); T.huefte.position.y *= 1 + q;
    // Auge und Braue: der Knopf kann nicht blinzeln, aber zusammengekniffen wird das Fell darum
    this.blink = (this.blink ?? 3) - dt; const b = this.blink < 0.16 ? Math.sin(kl(this.blink / 0.16) * Math.PI) : 0; if (this.blink < 0) this.blink = 2.5 + 4 * Math.random(); T.auge.scale.set(1 + 0.04 * b, this.auge * (1 - 0.45 * b), 1); const zorn = z.zorn ?? 0; T.braue.position.y += -0.022 * zorn + 0.02 * (this.geste ? 1 : 0) - 0.03 * b; this.dreh('braue', 0, 0, -0.2 * zorn + 0.12 * (1 - zorn) * (this.geste === 'armband' ? 1 : 0)); T.kreuz.scale.setScalar(1 - 0.12 * b);
    // Schal
    const wi = this.wind + v * 0.12; for (const s of 'ab') for (let i = 0; i < 3; i++) this.dreh(`schal_${s}${i}`, 0, (0.16 + 0.1 * i) * Math.sin(t * (2.3 + wi) - i * 1.1 + (s === 'b' ? 1.4 : 0)) * Math.min(1.5, wi + 0.3) + (i === 0 ? 0.75 * kl(v / 6) + (z.fahrt || 0) : 0), 0.12 * Math.sin(t * 1.9 - i * 0.9 + (s === 'b' ? 2 : 0)) - (i === 0 ? 0.5 * (1 - kl(wi)) : 0));
    o.u.uAtem.value = atem; o.u.uGold.value = (z.ulti ? 0.9 : 0.1) + 0.06 * Math.sin(t * 2.4) + 0.25 * leer;
  }
}
// Drehung, die den Arm der Bindehaltung in Richtung d stellt, die Handfläche nach f. s: Seite (+1 links)
const S1 = V(), S2 = V(), S3 = V();
export function richte(A, s, d, f, ziel) {
  S1.set(A.achse[0] * s, A.achse[1], A.achse[2]); S2.set(A.breite[0] * s, A.breite[1], A.breite[2]); S3.set(A.flaeche[0] * s, A.flaeche[1], A.flaeche[2]); M.makeBasis(S1, S2, S3);
  a1.set(d.x * s, d.y, d.z).normalize(); a3.set(f.x * s, f.y, f.z).addScaledVector(a1, -(f.x * s * a1.x + f.y * a1.y + f.z * a1.z)).normalize(); a2.crossVectors(a3, a1).multiplyScalar(s); M2.makeBasis(a1, a2, a3);
  return ziel.setFromRotationMatrix(M2.multiply(M.transpose()));
}
