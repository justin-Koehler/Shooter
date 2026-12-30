// Button sichtbar: Tatzen in der Ego-Sicht mit Mias Armband, die ganze Figur als Kugel und beim Wachsen (Kamera rückt dahinter),
// fliegende Watte, Schutzkreis, ausgesetzte Sofas. Liest nur den Zustand aus button.js, entscheidet nichts.
import * as THREE from 'three';
import { buttonForm } from './buttonform.js';
import { buttonStoff } from './buttonstoff.js';
import { buttonFigur, knochenbaum, mitSchalen, uniformen, SCHALEN } from './buttonfigur.js';
import { richte } from './buttonleben.js';
import { BUTTON } from './button.js';

const kl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (t) => { t = kl(t); return t * t * (3 - 2 * t); }, V = (...a) => new THREE.Vector3(...a);
const _a = V(), _b = V(), _s = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), GOLD = new THREE.Color('#ffb648');
// Tatzen im Bild: Schulter (außen, oben, vorn), Richtung Oberarm, Unterarm, Handfläche, Finger
const H = {
  ruhe: [[0.58, -0.64, -0.16], [0.02, -0.25, 1], [-0.22, 0.34, 0.9], [-0.7, -0.6, 0.1]],
  lauf: [[0.62, -0.76, -0.24], [0.05, -0.3, 1], [-0.12, 0.5, 0.8], [-0.8, -0.5, 0.1]],
  holt: [[0.72, -0.5, -0.36], [0.5, 0.1, 0.8], [0.12, 0.62, 0.75], [-0.6, -0.4, 0.7]],
  hieb: [[0.35, -0.55, 0.05], [-0.25, 0.0, 1], [-0.85, 0.02, 0.6], [-0.4, -0.2, -0.9]],
  schutz: [[0.42, -0.5, 0.05], [0.42, 0.1, 0.9], [0.22, 0.7, 0.66], [-0.1, -0.2, 1], [0.1, 1, 0.1]],
  naehen: [[0.5, -0.66, -0.06], [-0.05, -0.05, 1], [-0.62, 0.3, 0.74], [-0.5, -0.4, -0.75]],
  umarmt: [[0.56, -0.6, -0.12], [0.15, 0.02, 1], [-0.72, 0.16, 0.7], [-0.85, 0, -0.5]],
  wurf: [[0.42, -0.36, 0.2], [0.05, 0.25, 1], [0.0, 0.4, 0.95], [-0.2, -0.3, 1], [0, 1, 0.2]],
  hoch: [[0.55, -0.42, 0.0], [0.15, 0.55, 0.9], [-0.1, 0.9, 0.5], [0, -0.3, 1], [0, 1, 0.1]],
  runter: [[0.44, -0.5, 0.2], [0, -0.5, 1], [-0.1, -0.75, 0.9], [0, -1, -0.3]],
  band: [[0.5, -0.62, -0.1], [-0.02, 0.0, 1], [-0.62, 0.5, 0.62], [-0.3, 0.4, -0.9]],
};
const LAGE = { y: 0.2, z: 0.3 };
const wolke = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); for (const [px, py, r] of [[32, 34, 20], [19, 38, 12], [45, 39, 13], [26, 22, 12], [41, 22, 11]]) { const g = x.createRadialGradient(px - 3, py - 4, r * 0.2, px, py, r); g.addColorStop(0, 'rgba(255,252,244,1)'); g.addColorStop(0.75, 'rgba(236,222,204,.92)'); g.addColorStop(1, 'rgba(206,184,176,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// nur die Dreiecke eines Netzes, die ganz an den genannten Knochen hängen (Armband, Nähte und Flicken für die Ego-Arme)
function anKnochen(g, F, namen, unter) {
  const ok = new Set(namen.map((n) => F.knochen.findIndex((k) => k.name === n))), si = g.attributes.skinIndex, sg = g.attributes.skinWeight, p = g.attributes.position, I = g.index.array, aus = [], gut = (i) => { let b = 0; for (let j = 1; j < 4; j++) if (sg.getComponent(i, j) > sg.getComponent(i, b)) b = j; return ok.has(si.getComponent(i, b)) && unter(p.getX(i), p.getY(i), p.getZ(i)); };
  for (let i = 0; i < I.length; i += 3) if (gut(I[i]) && gut(I[i + 1]) && gut(I[i + 2])) aus.push(I[i], I[i + 1], I[i + 2]);
  const n = new THREE.BufferGeometry(); for (const a in g.attributes) n.setAttribute(a, g.attributes[a]); n.setIndex(aus); return nurArme(n, F, namen);
}

// Ego-Arme hängen nur an den Armknochen: was der Rumpf hielte, hält die Schulter
function nurArme(g, F, namen) {
  const ok = new Set(namen.map((n) => F.knochen.findIndex((k) => k.name === n))), wo = (n) => F.knochen.findIndex((k) => k.name === n), l = wo('arm_l'), r = wo('arm_r'), n = g.clone(), si = n.attributes.skinIndex, p = n.attributes.position;
  for (let i = 0; i < p.count; i++) for (let j = 0; j < 4; j++) if (!ok.has(si.getComponent(i, j))) si.setComponent(i, j, p.getX(i) > 0 ? l : r); return n;
}

// der offene Rand am Oberarm wird zur Schulter hin verlängert, damit man nie in den Arm hineinsieht
function verlaengert(n, F, um) {
  const I = n.index.array, z = new Map(), p = n.attributes.position, A = F.arm.achse, rand = new Set(); for (let i = 0; i < I.length; i += 3) for (let j = 0; j < 3; j++) { const a = I[i + j], b = I[i + (j + 1) % 3], k = a < b ? a * 65536 + b : b * 65536 + a; z.set(k, (z.get(k) || 0) + 1); }
  for (const [k, c] of z) if (c === 1) { rand.add(Math.floor(k / 65536)); rand.add(k % 65536); }
  for (const i of rand) { const s = p.getX(i) > 0 ? 1 : -1; p.setXYZ(i, p.getX(i) - A[0] * s * um, p.getY(i) - A[1] * um, p.getZ(i) - A[2] * um); } return n;
}

export class Buttonbild {
  constructor({ schuss, scene, stufe = () => 'mittel', sofas = [] }) {
    this.stufe = stufe; this.sofaOrte = sofas; this.schuss = schuss; this.zeit = 0; this.an = false; this.nr = 0; this.hiebT = 9; this.stauch = 0; this.kamF = 0; this.puls = 0; this.sofaAn = null; this.wurfT = 9; this.stampfT = 9; this.zeigBand = 9; this.still = 0; this.phase = 0;
    this.nah = new THREE.Group(); schuss.halter.add(this.nah); this.u = uniformen(); this.u.uSchlaff.value = 0; this.sofas = [];
    const w = this.welt = new THREE.Group(); scene.add(w); this.figur = new THREE.Group();
    // Watte: weiche Flocken, die langsam sinken
    const t = wolke(); this.flocken = Array.from({ length: 70 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.visible = false; s.userData = { t: 9, d: 1, v: V() }; w.add(s); return s; }); this.naechste = 0;
    // Schutzkreis: eine gestickte goldene Linie am Boden und ein weicher Schein bis Brusthöhe
    this.kreis = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 64, 1, true).translate(0, 0.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uAn: { value: 0 }, uZeit: { value: 0 }, uPuls: { value: 0 }, uFarbe: { value: GOLD }, uStiche: { value: 40 } },
      vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
      fragmentShader: 'uniform float uAn, uZeit, uPuls, uStiche; uniform vec3 uFarbe; varying vec2 vU; void main() { float s = fract( vU.x * uStiche + 0.02 * uZeit ), naht = smoothstep( 0.06, 0.12, s ) * smoothstep( 0.72, 0.66, s ) * smoothstep( 0.09, 0.05, abs( vU.y - 0.1 ) ); float hauch = pow( 1.0 - vU.y, 3.0 ) * ( 0.16 + 0.05 * sin( vU.x * 50.0 + uZeit * 2.0 ) ); gl_FragColor = vec4( uFarbe * uAn * ( naht * 1.3 + hauch + uPuls * pow( 1.0 - vU.y, 2.0 ) * 0.7 ), 1.0 ); }' }));
    this.kreis.frustumCulled = false; this.kreis.visible = false; w.add(this.kreis);
    this.zeige(false);
  }
  // sobald sein Modell da ist (helden.paket): Tatzen, die Figur von außen, ausgesetzte Sofas
  _baue() {
    const F = this.F = buttonForm(), n = SCHALEN[this.stufe()] || SCHALEN.mittel, u = this.u, w = this.welt, sofas = this.sofaOrte; this.felle = [];
    const K = this.K = knochenbaum(F, ['arm_l', 'arm_r']), g = this.arme = new THREE.Group(); g.rotation.y = Math.PI; g.scale.setScalar(0.74); this.nah.add(g); for (const b of K.frei) g.add(b);
    const namen = ['l', 'r'].flatMap((s) => ['arm_', 'unterarm_', 'hand_', 'finger_', 'daumen_'].map((x) => x + s)), E = F.knochen.find((k) => k.name === 'unterarm_l').ort, A = V(...F.arm.achse), unter = (x, y, z) => (Math.abs(x) - E.x) * A.x + (y - E.y) * A.y + (z - E.z) * A.z > -0.1;
    const netz = (geo, m) => { const o = new THREE.SkinnedMesh(geo, m); o.frustumCulled = false; g.add(o); o.bind(K.skelett, new THREE.Matrix4()); return o; };
    const haut = verlaengert(nurArme(F.netze.arme, F, namen), F, 0.75); netz(haut, buttonStoff('fell', u, { ego: true })); netz(anKnochen(F.netze.kram, F, namen, unter), buttonStoff('garn', u, { ego: true })); netz(anKnochen(F.netze.stoff, F, namen, unter), buttonStoff('stoff', u, { ego: true }));
    this.felle.push(netz(mitSchalen(haut, Math.ceil(n * 0.7)), buttonStoff('fell', u, { schalen: true, ego: true })));
    this.p = ['l', 'r'].map(() => [...H.ruhe, H.ruhe[2]].map((q) => V(...q)));
    this.figur = buttonFigur({ schalen: Math.min(8, n) }); this.figur.visible = false; w.add(this.figur); this.felle.push(this.figur.fell);
    if (F.netze.sofa) { const m = buttonStoff('garn', uniformen()); for (const q of sofas) { const o = new THREE.Mesh(F.netze.sofa, m); o.position.set(q.x, q.y || 0, q.z); o.rotation.y = q.a || 0; o.castShadow = o.receiveShadow = true; w.add(o); this.sofas.push(o); } }
  }
  zeige(an) { this.an = an; this.nah.visible = this.welt.visible = an; if (!an) { this.kamF = 0; for (const f of this.flocken) f.visible = false; } }
  // ---------- Auslöser
  ausholen(nr) { this.nr = nr; this.hiebT = 0; }
  wirft() { this.wurfT = 0; }
  stampft() { this.stampfT = 0; }
  gefangen() { this.puls = 1; }
  watte(x, y, z, n, wucht = 2, gross = 0.13) {
    for (; n > 0; n--) { const s = this.flocken[this.naechste++ % this.flocken.length], q = s.userData; q.t = 0; q.d = 0.9 + 0.9 * Math.random(); q.g = gross * (0.6 + 0.8 * Math.random()); q.v.set((Math.random() - 0.5) * 2, Math.random() * 1.2, (Math.random() - 0.5) * 2).multiplyScalar(wucht); s.position.set(x, y, z); s.material.rotation = Math.random() * 6; s.visible = true; }
  }
  // k: Körper; z: { kamera, spieler, raum, extra, ego, ruhig }
  schritt(dt, b, z) {
    if (!this.F && buttonForm()) this._baue(); if (this.F && this.stufeAlt !== this.stufe()) { this.stufeAlt = this.stufe(); for (const f of this.felle) f.visible = !!SCHALEN[this.stufeAlt]; }   // schwache Stufen: ohne Fellschalen
    this.zeit += dt; const t = this.zeit, s = z.spieler, k = s.k, F = this.figur, T = BUTTON; for (const n of ['hiebT', 'wurfT', 'stampfT', 'zeigBand']) this[n] += dt; this.puls = Math.max(0, this.puls - 4 * dt); this.stauch = Math.max(0, this.stauch - 3 * dt);
    if (F.leben) {
      // Kugel und Wachsen von außen
      const wachs = b.aktiv ? 1 - kl((T.ulti.dauer - b.ultiRest - 1.0) / 0.4) : 0, will = b.rolle ? 1 : wachs; this.kamF += (will - this.kamF) * (1 - Math.exp(-(will > this.kamF ? 13 : 9) * dt)); if (this.kamF < 0.02) this.kamF = 0;
      F.visible = this.kamF > 0.12 && !z.ego; if (F.visible) {
        const g = 1 + b.gross * 1.13, v = b.rolle ? Math.hypot(b.rolle.vx, b.rolle.vz) : 0; if (b.rolle) this.gier = Math.atan2(b.rolle.vx, b.rolle.vz); else this.gier = s.gier + Math.PI;
        F.leben.schritt(dt, { kugel: b.rolle ? 1 : 0, voll: b.voll, haltung: b.aktiv ? 'hoch' : null, ulti: b.aktiv, zorn: 1 }); const r = F.leben.kugel, m = 0.82; F.scale.setScalar(g); F.rotation.set(0, this.gier, 0); F.position.set(k.x, k.y, k.z);
        if (r > 0.02) { _q.setFromAxisAngle(_a.set(1, 0, 0), b.rolle ? b.rolle.winkel : 0); _q2.setFromAxisAngle(_a.set(0, 1, 0), this.gier); F.quaternion.copy(_q2).multiply(_q); _a.set(0, m * g * r, -0.08 * r).applyQuaternion(F.quaternion); F.position.set(k.x - _a.x, k.y + m * g * r - _a.y, k.z - _a.z); }
        const weit = (b.rolle ? 4.6 + v * 0.06 : 7.5) * weich(this.kamF), hoch = (b.rolle ? 0.75 : 0.6) * weich(this.kamF); z.kamera.getWorldDirection(_b).negate(); _s.copy(_b).multiplyScalar(weit); _s.y += hoch; const l = _s.length(); if (l > 0.05) { _s.divideScalar(l); const c = z.kamera.position, u = z.raum.strahl(c.x, c.y, c.z, _s.x, _s.y, _s.z, l + 0.3, z.extra); c.addScaledVector(_s, u ? Math.max(0, u.t - 0.3) : l); }
      }
    }
    if (this.K) this._arme(dt, b, z);
    for (const f of this.flocken) { if (!f.visible) continue; const q = f.userData; q.t += dt; const x = q.t / q.d; if (x >= 1) { f.visible = false; continue; } q.v.multiplyScalar(Math.exp(-2.6 * dt)); q.v.y -= 1.1 * dt; f.position.addScaledVector(q.v, dt); f.position.x += Math.sin(t * 3 + q.d * 40) * 0.12 * dt; f.scale.setScalar(q.g * weich(x * 6) * (1 + 0.3 * x)); f.material.opacity = (1 - weich((x - 0.6) / 0.4)) * kl(f.position.distanceTo(z.kamera.position) * 1.6 - 0.7); f.material.rotation += dt * (q.d - 1.3); }
    const R = b.aktiv ? T.ulti.radius : T.schutz.radius, a = b.aktiv ? weich(b.ultiRest * 2) : b.schutzF; this.kreis.visible = a > 0.01; if (this.kreis.visible) { this.kreis.position.set(k.x, k.y + 0.03, k.z); const q = R * (0.6 + 0.4 * weich(a)); this.kreis.scale.set(q, b.aktiv ? 1.6 : 1.1, q); const U = this.kreis.material.uniforms; U.uAn.value = a * 0.8; U.uZeit.value = t; U.uPuls.value = this.puls; U.uStiche.value = Math.round(R * 11); }
  }
  _arme(dt, b, z) {
    const t = this.zeit, s = z.spieler, A = this.F.arm, B = this.K.teil, v = Math.hypot(s.vx || 0, s.vz || 0), lauf = kl(v / 6), T = BUTTON; this.arme.visible = !b.rolle && this.kamF < 0.4; this.phase += dt * (s.k.boden ? 2.5 + v * 1.1 : 1);
    this.still = z.ruhig && v < 0.5 && b.haende && !b.schutz && !b.aktiv && this.hiebT > 2 ? this.still + dt : 0; if (this.still > 9) { this.still = -25; this.zeigBand = 0; } if (this.still === 0) this.zeigBand = Math.max(this.zeigBand, 3.4);
    const band = weich(this.zeigBand / 0.6) * weich((3.6 - this.zeigBand) / 0.6), G = 1 + 0.12 * b.gross, voll = b.voll, U = this.u; U.uRiss.value = 0.1 + 0.9 * kl((1 - voll) * 1.2); U.uGold.value = (b.aktiv ? 0.8 : 0.1) + 0.06 * Math.sin(t * 2.4) + 0.2 * (1 - voll); this.arme.scale.setScalar(0.74 * G * (1 - 0.08 * (1 - voll)));
    for (const [i, n] of [[0, 'l'], [1, 'r']]) {
      const seite = i ? -1 : 1, dran = (b.nr === undefined ? 0 : this.nr) === (i ? 0 : 1); let P = lauf > 0.45 ? H.lauf : H.ruhe, hart = 9;
      if (band > 0.05 && !i) { P = H.band; hart = 5; }
      if (b.schutz) { P = H.schutz; hart = 16; } if (b.flick) { P = H.naehen; hart = 10; } if (b.griff) { P = H.umarmt; hart = 18; } if (this.wurfT < 0.28) { P = H.wurf; hart = 34; }
      const ht = this.hiebT, an = T.tatze.trifft; if (b.aktiv) { if (ht < an) { P = H.hoch; hart = 26; } else if (ht < an + 0.2) { P = H.runter; hart = 40; } } else if (dran && ht < an * 0.55) { P = H.holt; hart = 34; } else if (dran && ht < an + 0.13) { P = H.hieb; hart = 32; }
      const Z = this.p[i], f = 1 - Math.exp(-hart * dt); for (let j = 0; j < 5; j++) Z[j].lerp(_a.set(...(P[j] || P[2])), f);
      const w = Math.sin(this.phase + i * Math.PI), atem = Math.sin(t * 1.5 + i), naht = b.flick ? Math.sin(t * 9 + i * 2) : 0, zitter = b.griff && b.griff.fest ? Math.sin(t * 60) * 0.01 : 0;
      B['arm_' + n].position.set(seite * Z[0].x + zitter, Z[0].y + LAGE.y + 0.02 * atem + Math.abs(w) * 0.05 * lauf - 0.5 * (s.senke || 0) - 0.12 * this.stauch, Z[0].z + LAGE.z + w * 0.11 * lauf); richte(A, seite, Z[1], Z[3], B['arm_' + n].quaternion);
      _b.copy(Z[2]); _b.x += 0.12 * naht; _b.y += 0.1 * naht * (i ? 1 : -1) + 0.02 * atem; richte(A, seite, _b, Z[3], _q); richte(A, seite, Z[4], Z[3], _q2);
      B['hand_' + n].quaternion.copy(_q).invert().multiply(_q2); B['unterarm_' + n].quaternion.copy(B['arm_' + n].quaternion).invert().multiply(_q);
      const faust = b.griff || (dran && ht < an + 0.13) ? 0.5 : 0.12 + 0.05 * atem; if (B['finger_' + n]) B['finger_' + n].quaternion.setFromAxisAngle(_a.set(...A.breite).multiply(_s.set(seite, 1, 1)), faust * seite * 0.6);
    }
  }
}
