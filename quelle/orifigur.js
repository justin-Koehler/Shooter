// Ori als bewegte Figur (modelle/ori.glb): Atem, Blick, Blinzeln, Haar und Mantel im Wind, Schritte. In der Heldenauswahl dazu sein
// Ritual (Justin, 30.12. 09:35 UTC, Abschnitt 6): der Kranich fliegt von der Schulter auf die Hand, wird zum Blatt, Ori faltet ein
// anderes Tier, es fliegt davon und zerfällt zu Gold. Manchmal kreisen drei Papierklingen um die offene Hand.
// Alle Knochen haben in Ruhe keine Drehung: Winkel gelten um die Achsen der Figur (x rechts/links kippen nach vorn, y drehen, z neigen).
import * as THREE from 'three';
import { Faltritual, SEN_GROSS, SEN_HOCH } from './orifaltung.js';
import { senForm, senStoff } from './orisen.js';

const klemm = (x) => Math.max(0, Math.min(1, x)), ein = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _i = new THREE.Matrix4();
const _z1 = new THREE.Vector3(), _z2 = new THREE.Vector3(), _z3 = new THREE.Vector3();
const WIND = ['locke', 'knoten', 'tuch', 'schoss_vl', 'schoss_vr', 'schoss_hl', 'schoss_hr'];
// wie weich ein Stück hängt: [Ausschlag durch Wind, durch Drehen und Laufen, Federhärte]
const WEICH = { locke: [0.09, 0.05, 70], knoten: [0.03, 0.025, 120], tuch: [0.05, 0.04, 60], schoss_vl: [0.06, 0.05, 42], schoss_vr: [0.06, 0.05, 40], schoss_hl: [0.09, 0.07, 34], schoss_hr: [0.09, 0.07, 36] };

export class OriFigur {
  constructor(fig) {
    this.fig = fig; const T = this.T = fig.teil; this.t = 0; this.gang = 0; this.schwebe = 0; this.blinz = 2.4; this.lid = 0; this.dreh = null; this.letzte = new THREE.Vector3();
    this.ruhe = {}; fig.updateMatrixWorld(true); _i.copy(fig.matrixWorld).invert(); this.lage = {};
    for (const n in T) { this.ruhe[n] = [T[n].position.clone(), T[n].quaternion.clone()]; this.lage[n] = new THREE.Vector3().setFromMatrixPosition(T[n].matrixWorld).applyMatrix4(_i); }
    this.feder = {}; for (const n of WIND) this.feder[n] = [0, 0, 0, 0];
    this.formen = []; for (const m of fig.nah) if (m.morphTargetDictionary) { this.formen.push(m); m.morphTargetInfluences.fill(0); }
    this.ritual = null; this.wunsch = null;
  }
  _dreh(n, x = 0, y = 0, z = 0) { const k = this.T[n]; if (k) k.quaternion.multiply(_q.setFromEuler(_e.set(x, y, z))); }
  mimik(name, w) { for (const m of this.formen) { const i = m.morphTargetDictionary[name]; if (i !== undefined) m.morphTargetInfluences[i] = w; } }
  // Hand an einen Ort (Figurenraum) führen, Ellbogen nach unten außen; f, n: wohin Finger und Handfläche zeigen; w: wie sehr
  greif(s, ziel, f, n, w) {
    if (w <= 0) return; const L = this.lage, T = this.T, v = s === 'l' ? 1 : -1;
    const S = _a.setFromMatrixPosition(_m.multiplyMatrices(_i.copy(this.fig.matrixWorld).invert(), T['arm_' + s].matrixWorld)), a = L['arm_' + s].distanceTo(L['unterarm_' + s]), b = L['unterarm_' + s].distanceTo(L['hand_' + s]);
    const hin = _b.copy(ziel).sub(S), d = Math.min(hin.length(), (a + b) * 0.995); hin.normalize(); const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
    const pol = _c.set(0.35 * v, -1, -0.25); pol.addScaledVector(hin, -pol.dot(hin)).normalize();
    const E = S.clone().addScaledVector(hin, x).addScaledVector(pol, h), H = S.clone().addScaledVector(hin, d);
    const eltern = new THREE.Quaternion().setFromRotationMatrix(_m.extractRotation(_m2.multiplyMatrices(_i, T['schulter_' + s].matrixWorld)));   // Drehung des Schulterknochens in der Figur
    const qa = new THREE.Quaternion().setFromUnitVectors(L['unterarm_' + s].clone().sub(L['arm_' + s]).normalize(), E.clone().sub(S).normalize());
    const qb = new THREE.Quaternion().setFromUnitVectors(L['hand_' + s].clone().sub(L['unterarm_' + s]).normalize(), H.clone().sub(E).normalize());
    const basis = (f1, n1) => { const X = f1.clone().normalize(), Z = n1.clone().addScaledVector(X, -n1.dot(X)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, new THREE.Vector3().crossVectors(Z, X), Z)); };
    const qh = basis(f, n).multiply(basis(L['finger_' + s].clone().sub(L['hand_' + s]), new THREE.Vector3(-v, 0, 0)).invert());
    // der Unterarm nimmt die Hälfte der Handdrehung mit, sonst knickt das Handgelenk
    const lage = (k, q) => T[k].quaternion.slerp(_q2.copy(q), w), um = (q, p) => p.clone().invert().multiply(q);
    const achse = H.clone().sub(E).normalize(), rest = um(qh, qb), tw = new THREE.Quaternion(...(() => { const r = qh.clone().multiply(qb.clone().invert()), p = achse.dot(new THREE.Vector3(r.x, r.y, r.z)); return [achse.x * p, achse.y * p, achse.z * p, r.w]; })()).normalize();
    const qb2 = new THREE.Quaternion().slerp(tw, 0.55).multiply(qb); void rest;
    lage('arm_' + s, um(qa, eltern)); lage('unterarm_' + s, um(qb2, qa)); lage('hand_' + s, um(qh, qb2));
    const oeffne = _c.set(0, 0.53 * v, 0.85 * v); for (const [k, x] of [['finger_', 0.3], ['spitzen_', 0.55]]) if (T[k + s]) T[k + s].quaternion.multiply(_q.setFromAxisAngle(oeffne, x * w * (this.offen ?? 1)));   // Finger strecken
  }
  // der tiefere Knöchel steht auf dem Boden, das andere Knie gleicht aus
  _boden() {
    const T = this.T, F = this.fig; F.updateMatrixWorld(true); _i.copy(F.matrixWorld).invert(); const y = (s) => _a.setFromMatrixPosition(T['fuss_' + s].matrixWorld).applyMatrix4(_i).y - this.lage['fuss_' + s].y, l = y('l'), re = y('r'); T.rumpf.position.y -= Math.min(l, re);
    const s = l > re ? 'l' : 'r', w = Math.min(1.1, Math.sqrt(Math.abs(l - re)) * 2); if (Math.abs(l - re) > 0.004) { const n = 10; for (let i = 0; i < n; i++) { this._dreh('schenkel_' + s, -w / n); this._dreh('fuss_' + s, w / n); F.updateMatrixWorld(true); if (y(s) < 0.004) break; } }
  }
  // o: { menue, tempo (m/s), luft (0..1), gefahr: { winkel, nah } für Sen, los: der Drache fliegt }
  schritt(dt, o = {}) {
    dt = Math.min(dt, 0.06); const t = (this.t += dt), T = this.T, F = this.fig, menue = !!o.menue;
    for (const n in this.ruhe) { T[n].position.copy(this.ruhe[n][0]); T[n].quaternion.copy(this.ruhe[n][1]); }
    const atem = Math.sin(t * 1.65), tempo = o.tempo || 0; this.schwebe += ((o.luft || 0) - this.schwebe) * Math.min(1, dt * 4);
    // ---- Stand: Atem, Gewicht wandert, Blick
    const last = Math.sin(t * 0.33), ruhig = klemm(1 - tempo / 2);
    T.rumpf.position.x += 0.012 * last * ruhig; T.rumpf.position.y += 0.003 * atem * ruhig;
    for (const s of ['l', 'r']) { this._dreh('bein_' + s, 0, 0, -0.013 * last * ruhig); this._dreh('schulter_' + s, 0, 0, (s === 'l' ? 1 : -1) * 0.012 * atem); }
    this._dreh('rumpf', 0, 0, 0.012 * last * ruhig); this._dreh('bauch', 0.006 * atem, 0.02 * Math.sin(t * 0.27)); this._dreh('brust', -0.014 * atem, 0.02 * Math.sin(t * 0.27), -0.02 * last * ruhig);
    // ---- Haltung in Ruhe: Gewicht auf dem hinteren (rechten) Bein, linker Fuß vor, Oberkörper gedreht, Kopf leicht gesenkt
    const kampf = this.kampf = klemm(o.kampf || 0), h = (menue ? 1 : 0) * (1 - kampf); if (h) {
      T.rumpf.position.x -= 0.035 * h; T.rumpf.position.y -= 0.012 * h; this._dreh('rumpf', -0.02 * h, -0.16 * h, -0.045 * h); this._dreh('bauch', 0.02 * h, 0.05 * h, 0.03 * h); this._dreh('brust', -0.03 * h, 0.17 * h, 0.075 * h); this._dreh('schulter_r', 0, 0, -0.04 * h);
      this._dreh('bein_l', -0.17 * h, 0.22 * h, 0.035 * h); this._dreh('schenkel_l', 0.14 * h); this._dreh('fuss_l', 0.03 * h); this._dreh('bein_r', 0.07 * h, -0.22 * h, 0); this._dreh('schenkel_r', 0.05 * h); this._dreh('fuss_r', -0.1 * h);
    }
    // Kampfpose des Konzeptbilds: tiefer weiter Ausfallschritt, Oberkörper gedreht, rechte Hand wirft über die Brust, linke hält offen dagegen
    if (kampf) { const k = kampf;
      T.rumpf.position.y -= 0.2 * k; T.rumpf.position.x += 0.05 * k; this._dreh('rumpf', 0.12 * k, 0.1 * k, 0.06 * k); this._dreh('bauch', 0.1 * k, 0.16 * k, 0.03 * k); this._dreh('brust', 0.1 * k, 0.26 * k, 0.05 * k);
      this._dreh('bein_r', -0.5 * k, -0.3 * k, -0.5 * k); this._dreh('schenkel_r', 0.5 * k); this._dreh('fuss_r', -0.05 * k, 0, 0.38 * k); this._dreh('bein_l', -0.3 * k, 0.5 * k, 0.52 * k); this._dreh('schenkel_l', 0.62 * k); this._dreh('fuss_l', -0.32 * k, 0, -0.42 * k);
    }
    if (h > 0 || kampf > 0) this._boden();
    let ky = -0.04 * h + 0.13 * Math.sin(t * 0.37) * Math.sin(t * 0.13), kx = -0.03 + 0.012 * atem + 0.04 * h, kz = 0.02 * last;
    // ---- Schritte: Hüfte, Knie, Fuß, Gegenarme
    this.gang += dt * tempo * 1.55; const g = klemm(tempo / 5) * (1 - this.schwebe), sw = this.schwebe;
    if (g > 0.01 || sw > 0.01) {
      T.rumpf.position.y += 0.035 * g * Math.abs(Math.sin(this.gang)) - 0.03 * g; this._dreh('rumpf', 0.1 * g + 0.25 * sw);
      for (const [s, v] of [['l', 0], ['r', Math.PI]]) {
        const w = Math.sin(this.gang + v), c = Math.cos(this.gang + v), seit = s === 'l' ? 1 : 0.6;
        this._dreh('bein_' + s, -0.62 * w * g + 0.3 * sw * seit); this._dreh('schenkel_' + s, 1.05 * Math.max(0, c) * g + 0.1 * g + 0.45 * sw * seit); this._dreh('fuss_' + s, -0.25 * Math.max(0, w) * g + 0.35 * sw);
        this._dreh('arm_' + s, 0.5 * w * g - 0.2 * sw, 0, (s === 'l' ? 1 : -1) * 0.35 * sw); this._dreh('unterarm_' + s, -0.55 * g);
      }
      this._dreh('brust', 0, 0.12 * Math.sin(this.gang) * g); kx -= 0.1 * g + 0.3 * sw;
    }
    // ---- Ritual der Heldenauswahl
    let R = null;
    if (menue) { F.updateMatrixWorld(true); this.ritual ||= new Faltritual(this); R = this.ritual.schritt(dt); ky += R.ky; kx += R.kx; }
    else if (this.ritual) { this.ritual.weg(); this.ritual = null; }
    if (kampf) { F.updateMatrixWorld(true); this.greif('r', _z1.set(0.36, 1.36, 0.6), _z2.set(0.75, 0.2, 0.65), _z3.set(-0.5, -0.8, 0.2), kampf); this.greif('l', _z1.set(0.52, 0.98, 0.3), _z2.set(0.5, 0.45, 0.75), _z3.set(-0.35, 0.9, 0.1), kampf); kx = kx * (1 - kampf) - 0.12 * kampf; ky = ky * (1 - kampf) - 0.42 * kampf; }
    this._dreh('hals', kx * 0.4, ky * 0.4, kz * 0.4); this._dreh('kopf', kx * 0.6, ky * 0.6, kz * 0.6);
    // ---- Augen und Lider
    this.blinz -= dt; if (this.blinz < 0) { this.blinz = 1.8 + 3.6 * Math.random(); this.lid = 1; if (Math.random() < 0.2) this.blinz = 0.25; } this.lid = Math.max(0, this.lid - dt / 0.17);
    this.mimik('blinzeln', Math.sin(Math.PI * this.lid)); this.mimik('laecheln', 0.05 + 0.04 * Math.sin(t * 0.21) + (R ? R.froh : 0)); this.mimik('staunen', R ? R.staunt : 0);
    const ax = (R ? R.ax : 0) - 0.09 * h, ay = (R ? R.ay : 0) + 0.06 * Math.sign(Math.sin(t * 0.71) * Math.sin(t * 0.43)); for (const s of ['l', 'r']) this._dreh('auge_' + s, ax, ay);
    if (F.kopfleben) F.kopfleben.hin = R && Math.abs(R.ax) + Math.abs(R.ay) > 0.03 ? [R.ay * 57.3, -R.ax * 57.3] : null;   // gemalter Kopf: Lider und Blick macht heldenkopf.js, im Ritual folgt er dem Kranich
    // ---- Wind und Trägheit: jede Bahn eine gedämpfte Feder, die hinter der Bewegung zurückbleibt
    F.getWorldQuaternion(_q2); _a.set(0, 0, 1).applyQuaternion(_q2); const yaw = Math.atan2(_a.x, _a.z), P = _b.setFromMatrixPosition(F.matrixWorld); let wy = 0, vor = tempo, seit = 0;
    if (this.dreh !== null && dt > 0) { let d = yaw - this.dreh; d -= Math.round(d / 6.28319) * 6.28319; wy = Math.max(-9, Math.min(9, d / dt)); if (!o.tempo) { const vx = (P.x - this.letzte.x) / dt, vz = (P.z - this.letzte.z) / dt; if (Math.hypot(vx, vz) < 20) { vor = vx * _a.x + vz * _a.z; seit = vx * _a.z - vz * _a.x; } } }
    // die Bahnen weichen den Beinen aus
    const w = Math.sin(this.gang), aus = { schoss_vl: -0.5 * Math.max(0, w) * g, schoss_vr: -0.5 * Math.max(0, -w) * g, schoss_hl: 0.22 * Math.max(0, -w) * g, schoss_hr: 0.22 * Math.max(0, w) * g };
    this.dreh = yaw; this.letzte.copy(P); let i = 0;
    for (const n of WIND) {
      const [wi, tr, k] = WEICH[n], f = this.feder[n], q = i++ * 1.7, boe = 0.5 + 0.5 * Math.sin(t * 0.42 + 0.4) * Math.sin(t * 0.17), hinten = n[7] === 'h' ? 1 : n[7] === 'v' ? -0.4 : 0.6;
      const zx = wi * (menue ? 1.7 : 1) * (0.35 + boe) * (Math.sin(t * 1.9 + q) * 0.55 + Math.sin(t * 3.1 + q * 2) * 0.25 + 0.5 * hinten) + tr * Math.min(9, Math.abs(vor)) * (hinten > 0 ? 1 : 0.5) * 0.9 + 0.5 * sw * hinten, zz = wi * (menue ? 1.6 : 1) * (0.35 + boe) * (Math.sin(t * 1.5 + q * 1.3) * 0.6 + 0.4) - tr * (wy * 0.55 + seit * 0.5);
      const kn = Math.sqrt(k) * 0.9; f[1] += ((Math.max(-0.7, Math.min(0.9, zx)) - f[0]) * k - f[1] * kn) * dt; f[0] += f[1] * dt; f[3] += ((Math.max(-0.6, Math.min(0.6, zz)) - f[2]) * k - f[3] * kn) * dt; f[2] += f[3] * dt;
      const h2 = kampf * (n[7] === 'h' ? 0.3 : n[7] === 'v' ? -0.25 : 0) + h * (n === 'schoss_vl' ? -0.34 : n === 'schoss_vr' ? -0.06 : 0) + (aus[n] || 0); this._dreh(n, (n[7] === 'v' ? Math.min(f[0], 0.1 + f[0] * (1 - g)) : f[0]) + h2, 0, f[2] + (n === 'schoss_vl' ? 0.1 * h : 0) + kampf * (n[7] ? (n[8] === 'l' ? 0.42 : -0.45) : 0));
    }
    this._sen(dt, R, tempo, sw, o.gefahr, o.los); this._neueSen();
  }
  // Sens Gestalt aus der Ich-Sicht ersetzt den alten Kranich im Modell; ihre Bewegung bleibt die des Knochens
  _neueSen() {
    const k = this.T.kranich; if (!k) return; let n = this.neu; if (!n) { n = this.neu = new THREE.Group(); const m = new THREE.Mesh(senForm(), senStoff({ value: 0 })); m.updateMorphTargets(); m.rotation.y = Math.PI / 2; m.scale.setScalar(SEN_GROSS); m.position.y = SEN_HOCH; m.castShadow = true; m.frustumCulled = false; n.add(m); n.form = m; }
    if (n.parent !== k.parent) k.parent.add(n); n.position.copy(k.position); n.quaternion.copy(k.quaternion); n.scale.copy(k.scale); k.scale.setScalar(0.0001); const S = this._senS, w = S ? klemm(S.w) : 0, s = S ? Math.max(-0.7, Math.min(1, S.schlag / 0.8)) * w : 0; n.form.morphTargetInfluences[0] = w - s; n.form.morphTargetInfluences[1] = s;
  }
  // Sen, der Kranich: sitzt auf der Schulter, neigt neugierig den Kopf, legt die Flügel an, fliegt bei schneller Bewegung neben ihm her und
  // versteckt sich hinter dem Kragen, wenn etwas kracht (schreck(1)). Bei Gefahr schaut sie hin, beim Drachen fliegt sie als Erste los.
  schreck(w = 1) { this.angst = Math.max(this.angst || 0, w); }
  _sen(dt, R, tempo, sw, gefahr, los) {
    const T = this.T, k = T.kranich, t = this.t; if (!k) return; this.angst = Math.max(0, (this.angst || 0) - dt * 0.45); this.flug = (this.flug || 0) + (Math.max(ein((tempo - 6) / 2.5), ein(sw * 1.4)) - (this.flug || 0)) * Math.min(1, dt * 3);
    k.scale.setScalar(1); let S = R && R.sen; const sitzt = !S || S.w < 1, neu = Math.sin(t * 0.43) * Math.sin(t * 0.19);
    if (sitzt) {   // auf der Schulter
      const s = Math.max(0, Math.sin(t * 0.9 + 1) - 0.86) * 7 * Math.sin(t * 22), an = ein(this.angst * 2);
      this.wacht = (this.wacht || 0) + ((gefahr ? 1 : 0) - (this.wacht || 0)) * Math.min(1, dt * 4); if (gefahr) this.spaeh = (this.spaeh || 0) + (Math.max(-0.7, Math.min(3, 1.57 + gefahr.winkel)) - (this.spaeh || 0)) * Math.min(1, dt * 6);
      this._dreh('kranich', 0, (this.spaeh || 0) * this.wacht * (1 - an), 0); this._dreh('kranich', 0.16 * ein(Math.abs(neu) * 3) * Math.sign(neu) * (1 - an), 0.5 * neu * (1 - this.wacht), 0.1 * ein(neu * 4) + 0.2 * an); k.position.x -= 0.05 * an; k.position.y -= 0.075 * an; k.position.z -= 0.09 * an;
      const f = 0.35 * s * (1 - an) + 0.05 * Math.sin(t * 1.65) + 0.5 * an * (0.9 + 0.1 * Math.sin(t * 40)); this._dreh('schwinge_l', 0, 0, f); this._dreh('schwinge_r', 0, 0, -f);
    }
    this.fort = (this.fort || 0) + ((los ? 1 : 0) - (this.fort || 0)) * Math.min(1, dt * (los ? 1.6 : 2.5));
    if (!S && this.fort > 0.01) { S = this._S ||= { p: new THREE.Vector3() }; const f = this.fort; Object.assign(S, { w: ein(f * 4), gier: Math.PI / 2, nick: 0, roll: 0.15 * Math.sin(t * 5), schlag: 0.8 * Math.sin(t * 21), gross: 1 }); S.p.set(0.2 + 0.25 * Math.sin(t * 2), 1.75 + 2.6 * ein(f), -0.1 + 2.8 * ein(f)); }
    else if (!S && this.flug > 0.01) { S = this._S ||= { p: new THREE.Vector3(), gier: 0, nick: 0, roll: 0, schlag: 0, w: 0, gross: 1 }; S.w = this.flug; S.p.set(0.42 + 0.05 * Math.sin(t * 1.7), 1.78 + 0.06 * Math.sin(t * 2.6), -0.2 + 0.08 * Math.sin(t * 1.1)); S.gier = Math.PI / 2; S.schlag = 0.7 * Math.sin(t * 19); S.roll = 0.1 * Math.sin(t * 1.7); }
    this._senS = S; if (!S) return; k.scale.setScalar(Math.max(0.001, S.gross)); if (S.schlag) { this._dreh('schwinge_l', 0, 0, S.schlag); this._dreh('schwinge_r', 0, 0, -S.schlag); }
    if (S.w <= 0) return;
    this.fig.updateMatrixWorld(true); _m.multiplyMatrices(_i.copy(this.fig.matrixWorld).invert(), k.parent.matrixWorld).invert(); _a.copy(S.p).applyMatrix4(_m); _q2.setFromRotationMatrix(_m2.extractRotation(_m)).multiply(_q.setFromEuler(_e.set(S.roll, S.gier, S.nick, 'YXZ'))); _e.order = 'XYZ';
    k.position.lerp(_a, S.w); k.quaternion.slerp(_q2, S.w);
  }
}
export { klemm, ein };
