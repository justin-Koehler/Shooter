// Ballast sichtbar: Arme in der Ego-Sicht, Stahlseil, Hakenösen, Schildkuppel, Anzeige (Schwungräder, Tempo, nächste Bremsung).
// Liest nur den Zustand aus ballast.js, entscheidet nichts. Farben und Regeln: doku/stil.md.
import * as THREE from 'three';
import { ballastArm, ballastKlaue, finger, risse } from './ballastfigur.js';
import { GLUT } from './ballastbau.js';
import { BALLAST, RAEDER } from './ballast.js';

const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (t) => t * t * (3 - 2 * t);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _hoch = new THREE.Vector3(0, 1, 0), _unten = new THREE.Vector3(0, -1, 0), _m = new THREE.Matrix4();
const TUERKIS = new THREE.Color('#3fe0d0'), RINGE = 18, SEITEN = 8, MASS = 0.76;

// Haltungen: Ellbogen (x nach außen, y, z), Neigung hoch, Drehung nach innen, Rolle, Finger (0 offen, 1 Faust). [links, rechts]
const H = {
  ruhe: [[0.48, -0.42, -0.46, 0.3, 0.3, 0.12, 0.42], [0.53, -0.47, -0.32, 0.29, 0.26, 0.04, 0.6]],     // links höher und weiter vorn, rechts nah am Körper
  lauf: [[0.47, -0.45, -0.4, 0.42, 0.38, -0.08, 0.8], [0.51, -0.49, -0.3, 0.44, 0.34, -0.12, 1]],
  holt: [[0.52, -0.42, -0.14, 0.26, 0.1, 0.1, 1], [0.54, -0.43, 0.04, 0.26, 0.08, 0.1, 1]],
  stoss: [[0.3, -0.4, -0.62, 0.3, 0.32, 0.3, 1], [0.3, -0.41, -0.64, 0.3, 0.32, 0.3, 1]],
  laden: [[0.52, -0.48, -0.42, 0.2, 0.34, 0.1, 0.25], [0.44, -0.39, -0.16, 0.34, 0.16, 0.25, 1]],
  hieb: [[0.52, -0.48, -0.36, 0.2, 0.34, 0.1, 0.6], [0.22, -0.38, -0.82, 0.26, 0.22, 0.45, 1]],
  ramme: [[0.62, -0.34, -0.5, 0.26, 1.1, 0.35, 1], [0.54, -0.43, 0.04, 0.26, 0.06, 0.1, 1]],
  wurf: [[0.44, -0.4, -0.42, 0.44, 0.2, 0.1, 0.15], [0.52, -0.48, -0.32, 0.28, 0.24, 0.02, 0.9]],
  zieht: [[0.46, -0.44, -0.2, 0.38, 0.18, 0.2, 1], [0.36, -0.46, -0.36, 0.34, 0.46, 0.1, 0.8]],
  runter: [[0.42, -0.24, -0.66, -0.36, 0.22, 0, 0.1], [0.44, -0.26, -0.62, -0.38, 0.22, 0, 0.1]],
  blick: [[0.5, -0.1, -0.56, 0.05, 1.2, 1.42, 0.3], [0.53, -0.5, -0.3, 0.26, 0.26, 0.04, 0.6]],   // Mias Zeichnung auf der Innenseite des Unterarms ansehen
  schutz: [[0.5, -0.3, -0.5, 0, 1.15, 0.9, 1], [0.24, -0.36, -0.42, 0.26, 0.62, 0.1, 0.18]],   // rechte Hand deckt sie ab
  schub: [[0.47, -0.45, -0.4, 0.4, 0.36, 0.1, 1], [0.49, -0.47, -0.36, 0.4, 0.36, 0.1, 1]],
};

function dampfstoff() {   // weiche Comic-Wolke mit hellem Kern
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  for (const [px, py, r] of [[32, 34, 20], [20, 38, 13], [45, 38, 13], [27, 23, 13], [40, 22, 11]]) { const g = x.createRadialGradient(px, py, r * 0.35, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.8, 'rgba(226,234,246,.75)'); g.addColorStop(1, 'rgba(214,224,242,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 6.3); x.fill(); }
  return new THREE.CanvasTexture(c);
}
function litzen() {   // geflochtener Stahl
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#59636e'; x.fillRect(0, 0, 64, 64);
  for (let i = -4; i < 8; i++) { x.lineWidth = 11; x.strokeStyle = '#a4b1bc'; x.beginPath(); x.moveTo(i * 16, 64); x.lineTo(i * 16 + 32, 0); x.stroke(); x.lineWidth = 3; x.strokeStyle = '#e4ebf1'; x.beginPath(); x.moveTo(i * 16 - 2, 64); x.lineTo(i * 16 + 30, 0); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export class Ballastbild {
  constructor({ schuss, scene, haken = [], handy = false }) {
    this.schuss = schuss; this.taste = !handy; this.zeit = 0; this.nr = -1; this.sitz = 9; this.stauch = 0; this.traf = 0; this.wurf = 9; this.phase = 0; this.ruck = 0; this.last = 0; this.rad = [0, 0, 0]; this.radV = [0, 0, 0]; this.schub = 0; this.klappe = 0; this.trommel = 0; this.lief = false;
    // ---- Arme
    this.nah = new THREE.Group(); schuss.halter.add(this.nah);
    this.arme = [1, -1].map((s) => {
      const g = new THREE.Group(); g.rotation.order = 'YXZ'; this.nah.add(g);
      const innen = ballastArm(s); innen.rotation.set(-Math.PI / 2, 0, 0); const dreh = new THREE.Group(); dreh.rotation.y = Math.PI; dreh.add(innen); dreh.scale.setScalar(MASS); g.add(dreh);
      const T = innen.teil, l = s > 0, haken = new THREE.Object3D(), ventil = new THREE.Object3D(); if (l) haken.position.set(0.18, -0.6, 0.175); innen.add(haken); ventil.position.set(0.17 * s, -0.36, 0.17); innen.add(ventil);
      return { g, s: -s, haken, ventil, T, glut: innen.glut, p: [...H.ruhe[l ? 0 : 1]], hand: T[l ? 'hand_l' : 'hand_r'], schlag: 9, vor: 0 };   // s: Seite im Bild, links −1
    });
    risse(this.arme[0].T, 1); this.glas = 1; this.still = 0; this.sehen = 9; this.deckt = 9; this.sehPause = 12; this.deckPause = 0; this.lebte = 1; this.nachBoss = 0;
    this.nah.traverse((o) => { o.frustumCulled = false; o.castShadow = false; });
    // Dampf aus den Ventilen
    const da = dampfstoff(); this.dampf = Array.from({ length: 14 }, () => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: da, transparent: true, depthWrite: false, opacity: 0 })); q.visible = false; q.userData = { t: 9, v: new THREE.Vector3() }; schuss.halter.add(q); return q; });
    // ---- Welt: Seil, Haken, Ösen, Zielring, Schild
    const w = this.welt = new THREE.Group(); scene.add(w);
    const gelb = new THREE.MeshStandardMaterial({ color: 0xf5ad21, roughness: 0.4, metalness: 0.1 });
    const n = (RINGE + 1) * (SEITEN + 1), idx = [], g = this.seilform = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    for (let i = 0; i < RINGE; i++) for (let j = 0; j < SEITEN; j++) { const q = i * (SEITEN + 1) + j; idx.push(q, q + 1, q + SEITEN + 1, q + 1, q + SEITEN + 2, q + SEITEN + 1); } g.setIndex(idx);
    this.seil = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: litzen(), roughness: 0.4, metalness: 0.5 })); this.seil.frustumCulled = false; w.add(this.seil);
    this.kopf = ballastKlaue(); this.kopf.scale.setScalar(1.5); w.add(this.kopf);
    this.haken = haken;
    if (haken.length) {
      const o = this.oesen = new THREE.InstancedMesh(new THREE.TorusGeometry(0.24, 0.055, 8, 18), gelb, haken.length); o.castShadow = true;
      haken.forEach((h, i) => o.setMatrixAt(i, _m.makeRotationY(i * 0.9).setPosition(h.x, h.y - 0.2, h.z))); o.computeBoundingSphere(); w.add(o);
    }
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 4, 1, Math.PI / 4), new THREE.MeshBasicMaterial({ color: TUERKIS, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide }));
    this.ring.renderOrder = 20; w.add(this.ring);
    this.kuppel = new THREE.Mesh(new THREE.SphereGeometry(2.1, 28, 14, 0, 6.2832, 0, 1.9), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uAn: { value: 0 }, uTreffer: { value: 0 }, uZeit: { value: 0 }, uFarbe: { value: TUERKIS } },
      vertexShader: 'varying vec3 vP; void main() { vP = position / 2.1; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uAn, uTreffer, uZeit; uniform vec3 uFarbe; varying vec3 vP;
        void main() {
          vec2 q = vec2(atan(vP.x, vP.z) * 5.0, vP.y * 6.0); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = abs(fract(q) - 0.5);
          float linie = smoothstep(0.44, 0.49, max(f.x, f.y)), rand = 1.0 - smoothstep(-0.25, 0.35, vP.y), lauf = smoothstep(0.9, 1.0, sin(vP.y * 9.0 - uZeit * 5.0));
          float a = uAn * (0.05 + 0.3 * linie * (0.35 + rand) + 0.18 * rand + 0.1 * lauf + uTreffer * (0.18 + 0.5 * linie));
          gl_FragColor = vec4(uFarbe * a, 1.0);
        }` }));
    this.kuppel.frustumCulled = false; w.add(this.kuppel);
    this._anzeige();
    this.zeige(false);
  }

  zeige(an) { this.an = an; this.nah.visible = this.welt.visible = an; for (const d of this.dampf) d.visible = false; if (this.hud) this.hud.hidden = !an; if (!an && this.kreuz) this.kreuz.classList.remove('b-ziel', 'b-dran', 'b-rob'); }

  // ---------- Ereignisse
  ausholen(nr) { this.nr = nr; this.sitz = 0; }
  schiene(f) { this.nr = 3; this.sitz = 0; this.wuchtig = f; this._puste(1, 5, 1.3); this._puste(0, 1, 0.8); }
  bremse() { this.stauch = 1; this._puste(0, 3, 1.3); this._puste(1, 3, 1.3); }
  werfen() { this.wurf = 0; this.ruck = 1; }
  ansehen() { if (this.sehen > 3.6) this.sehen = 0; }   // Blick auf Mias Zeichnung
  schwer() { this.last = 1; }   // ein Koloss hängt am Seil: der ganze Körper stemmt sich dagegen
  schildTreffer() { this.traf = 1; }
  // Dampfstoß aus dem Ventil eines Arms (0 links, 1 rechts)
  _puste(arm, n, gross = 1) {
    const A = this.arme[arm]; A.g.updateWorldMatrix(true, true); this.schuss.halter.worldToLocal(A.ventil.getWorldPosition(_a));
    for (const d of this.dampf) { if (n <= 0) break; if (d.visible) continue; n--; const u = d.userData; u.t = 0; u.dauer = 0.35 + 0.25 * Math.random(); u.g = gross * (0.09 + 0.05 * Math.random()); u.v.set(A.s * (0.25 + 0.4 * Math.random()), 0.25 + 0.35 * Math.random(), -0.1 + 0.2 * Math.random()); d.position.copy(_a); d.material.rotation = Math.random() * 6; d.visible = true; }
  }
  // Handpunkt des Hakenwerfers in der Welt (die Arme haben ein eigenes Sichtfeld: auf das der Welt umgerechnet)
  _hand(kamera, ziel) {
    this.arme[0].haken.getWorldPosition(ziel); kamera.worldToLocal(ziel);
    const f = Math.tan(kamera.fov * Math.PI / 360) / Math.tan(this.schuss.kamera.fov * Math.PI / 360);
    ziel.x *= f; ziel.y *= f; return kamera.localToWorld(ziel);
  }

  _seilzug(a, d, l, hang, straff) {
    const P = this.seilform.attributes.position, N = this.seilform.attributes.normal, U = this.seilform.attributes.uv; _c.crossVectors(d, _hoch).normalize(); _d.crossVectors(_c, d);
    for (let i = 0, q = 0; i <= RINGE; i++) { const u = i / RINGE, x = u * l, y = -4 * hang * u * (1 - u), schwirr = 0.012 * straff * Math.sin(u * Math.PI) * Math.sin(this.zeit * 90), r = 0.034;
      for (let j = 0; j <= SEITEN; j++, q++) { const w = j / SEITEN * 6.2832, c = Math.cos(w), si = Math.sin(w), nx = _c.x * c + _d.x * si, ny = _c.y * c + _d.y * si, nz = _c.z * c + _d.z * si; P.setXYZ(q, a.x + d.x * x + nx * r + _c.x * schwirr, a.y + d.y * x + ny * r + y, a.z + d.z * x + nz * r + _c.z * schwirr); N.setXYZ(q, nx, ny, nz); U.setXY(q, j / SEITEN, x * 5); } }
    P.needsUpdate = N.needsUpdate = U.needsUpdate = true;
  }

  // Mias Zeichnung: Risse nach Schaden, Schutzgeste bei wenig Leben, Blick darauf in Ruhe und nach einem Boss
  _zeichnung(dt, b, l, ruhe) {
    this.sehen += dt; this.deckt += dt; this.sehPause -= dt; this.deckPause -= dt;
    const g = l > 0.98 ? 1 : Math.min(this.glas, l); if (g !== this.glas) risse(this.arme[0].T, this.glas = g);
    const tut = b.laedt || b.seil || b.schild || b.ramme || b.aktiv || b.sturz || b.tempo > 2 || this.sitz < 1 || this.wurf < 1 || this.stauch > 0.1;
    if (l < 0.3 && l > 0 && this.lebte >= 0.3 && this.deckPause <= 0) { this.deckt = 0; this.deckPause = 15; } this.lebte = l;
    this.still = tut || !ruhe ? 0 : this.still + dt;
    if (this.nachBoss > 0 && this.still > 1.2) { this.nachBoss = 0; this.ansehen(); this.sehPause = 45; } else if (this.still > 7 && this.sehPause <= 0) { this.sehPause = 45; this.ansehen(); }
    if (tut) { this.sehen = 9; if (b.laedt || b.seil || this.sitz < 0.6) this.deckt = 9; }
  }

  // b: Ballast, ziel: { x, y, z, oese } oder null, zug: gezogener Roboter
  schritt(dt, b, kamera, spieler, ziel, zug, leben = 1, ruhe = false) {
    this.zeit += dt; this.sitz += dt; this.wurf += dt; const t = this.zeit;
    this.stauch = Math.max(0, this.stauch - dt * 2.4); this.traf = Math.max(0, this.traf - dt * 5); this.ruck = Math.max(0, this.ruck - dt * 5); this.last = Math.max(0, this.last - dt * 1.4);
    const v = b.tempo, schnell = klemm((v - 6) / 6), boden = spieler.k.boden, F = BALLAST.faust, L = b.laedt ? klemm(b.ladung) : 0, zieht = b.seil || zug;
    this.phase += dt * (boden ? 4 + v * 0.75 : 1.5);
    if (b.laedt && L > 0.3 && Math.random() < dt * 7 * L) this._puste(1, 1, 0.55);
    this._zeichnung(dt, b, leben, ruhe);
    this.arme.forEach((A, nr) => {
      const links = nr === 0, T = A.T; let P = schnell > 0.5 ? H.lauf : H.ruhe, hart = 11, vor = 0, wucht = false;
      if (this.sehen < 3.4) { P = H.blick; hart = 6; } else if (this.deckt < 0.95) { P = H.schutz; hart = 14; }
      if (b.aktiv) P = H.schub;
      const dran = this.nr === 3 ? !links : this.nr === 2 || (this.nr === 0) === links;
      if (dran && this.nr >= 0 && this.sitz < 0.62) {
        // Kolben zurück, Zylinder schießen vor, Anschlag, Stange fährt nach, Ventil bläst ab, Faust rastet ein
        const aus = this.nr === 3 ? 0 : F.ausholen[this.nr], q = this.sitz - aus, halt = this.nr > 1 ? 0.2 : 0.13;
        if (q < 0) { P = H.holt; hart = 40; vor = -0.05; } else if (q < halt) { P = this.nr === 3 ? H.hieb : H.stoss; hart = 55; vor = 0.05 + (this.nr > 1 ? 0.13 : 0.07) * weich((q - 0.03) / 0.05); } else { hart = 9; vor = 0.12 * Math.max(0, 1 - (q - halt) * 9); }
        if (q >= halt && !A.blies) { A.blies = true; this._puste(nr, this.nr > 1 ? 3 : 1, this.nr > 1 ? 1 : 0.6); } if (q < 0) A.blies = false;
      } else A.blies = false;
      if (dran && this.nr > 1 && this.sitz < 0.62) wucht = true;
      if (b.laedt) { P = H.laden; hart = 12; if (!links) vor = -0.07 * L; }
      if (b.ramme) { P = H.ramme; hart = 26; }
      if (zieht || this.wurf < 0.25) { P = this.wurf < 0.18 ? H.wurf : zug || this.last > 0 ? H.zieht : H.wurf; if (links || P === H.zieht) hart = 22; }
      if (this.last > 0) { P = H.zieht; hart = 18; }
      if (b.sturz || this.stauch > 0.45) { P = H.runter; hart = 24; }
      const Z = P[nr]; for (let i = 0; i < 6; i++) A.p[i] += (Z[i] - A.p[i]) * (1 - Math.exp(-hart * dt));
      A.vor += (vor - A.vor) * (1 - Math.exp(-(vor > A.vor ? 60 : 22) * dt));
      // ---- Hand: im Stand öffnet und schließt sie sich ab und zu; beim Laden schließen die Finger nacheinander
      const stand = (1 - klemm(v / 3)) * (P === H.ruhe ? 1 : 0), spiel = stand * weich(Math.sin(t * 0.7 + nr * 2.4) * 3 - 1.8); let f = Z[6] + (0.02 * Math.sin(t * 1.4 + nr) - 0.34 * spiel);
      A.p[6] += (f - A.p[6]) * (1 - Math.exp(-(hart > 20 ? 30 : 7) * dt));
      finger(T, links ? 'l' : 'r', wucht ? [0, 1, 2, 3, 4].map((i) => weich(klemm((this.sitz - i * 0.028) / 0.05))) : b.laedt && !links ? [0, 1, 2, 3, 4].map((i) => weich(L * 5.2 - 0.5 - i * 0.75)) : spiel > 0.01 ? [0, 1, 2, 3, 4].map((i) => klemm(A.p[6] + spiel * 0.16 * Math.sin(t * 2.6 - i * 0.8))) : klemm(A.p[6]));
      // ---- Haltung im Bild: Gang, Atem, Hydraulik, Rückstoß
      const [x, y, z, rx, ry, rz] = A.p, w = Math.sin(this.phase + (links ? 0 : Math.PI)), gang = boden ? klemm(v / 5) * (1 - 0.4 * (b.laedt ? 1 : 0)) : 0.15, atem = Math.sin(t * 1.35 + nr * 0.5);
      const zitter = L * L * (links ? 0.002 : 0.007) + (b.aktiv ? 0.006 : 0) + klemm((v - 12) / 8) * 0.003 + this.last * 0.006, zurueck = links ? this.ruck : 0;
      A.g.position.set(A.s * x + Math.sin(t * 71 + A.s) * zitter, y + Math.abs(w) * 0.022 * gang - spieler.senke * 0.5 - this.stauch * 0.05 + atem * 0.007 + zurueck * 0.03, z + w * (0.03 + 0.07 * schnell) * gang + Math.sin(t * 83) * zitter + zurueck * 0.16 + atem * 0.004);
      A.g.rotation.set(rx + w * 0.05 * gang + atem * 0.008 + zurueck * 0.12, A.s * ry, A.s * -rz + b.lage * 0.05);
      if (links && b.seil) { _a.set(b.seil.x, b.seil.y, b.seil.z); kamera.worldToLocal(_a); if (_a.z < -0.5) { A.g.rotation.y += klemm(Math.atan2(-_a.x, -_a.z) - 0.1, -0.35, 0.5) * 0.6; A.g.rotation.x += klemm(Math.atan2(_a.y, -_a.z), -0.3, 0.5) * 0.4; } }
      A.hand.position.y = -0.585 - A.vor; A.hand.rotation.set(0.05 * Math.sin(t * 0.9 + nr), A.s * 0.06 * Math.sin(t * 0.6), A.s * -0.12);
    });
    const [li, re] = this.arme, G = li.glut, R = re.glut;
    // Rammarm: Hauptkolben, Klappen, drei Ladelichter
    this.klappe += ((b.laedt ? weich(L * 1.6) : 0) - this.klappe) * (1 - Math.exp(-14 * dt));
    re.T.ramme.position.y = -0.27 - re.vor * 0.8 + 0.004 * Math.sin(t * 2.2); re.T.klappe_a.rotation.y = 0.95 * this.klappe; re.T.klappe_b.rotation.y = -0.95 * this.klappe; re.T.klappe_a.position.z = re.T.klappe_b.position.z = 0.165 + 0.03 * this.klappe;
    for (let i = 0; i < 3; i++) R[i + 1] = b.laedt ? 0.1 + 1.3 * klemm(L * 3 - i) * (L >= 1 ? 0.8 + 0.3 * Math.sin(t * 40) : 1) : 0.22 + (this.sitz < 0.3 && this.nr > 1 ? 1 : 0); R[GLUT.ladung] = 0.35 + 1.1 * L;
    // Seilarm: Trommel läuft, Klaue am Arm nur, wenn sie nicht unterwegs ist; drei Turbinenanzeigen wie die Rotoren am Rücken
    this.trommel += dt * (this.wurf < 0.12 ? 60 : zieht ? -6 - v : 0); li.T.trommel.rotation.x = this.trommel; li.T.klaue.scale.setScalar(zieht || this.wurf < 0.1 ? 0.0001 : 1);
    this.radV.forEach((q, i) => { const an = b.aktiv ? 1.6 : b.rad[RAEDER[i]] ? 1 : i === 0 ? b.antrieb * 0.5 : 0.04; this.radV[i] += (an - q) * (1 - Math.exp(-2.5 * dt)); if (b.bereit) this.radV[i] += (1 - this.radV[i]) * 0.2; this.rad[i] = b.bereit ? this.rad[0] : this.rad[i] + dt * 22 * this.radV[i]; li.T['anz_' + (i + 1)].rotation.z = this.rad[i]; G[i + 1] = 0.12 + 1.1 * this.radV[i] + (b.bereit ? 0.35 * Math.sin(t * 9) : 0); });
    for (const d of this.dampf) { if (!d.visible) continue; const u = d.userData; u.t += dt; const q = u.t / u.dauer; if (q >= 1) { d.visible = false; continue; } d.position.addScaledVector(u.v, dt * (1 - 0.6 * q)); d.scale.setScalar(u.g * (0.5 + 1.6 * Math.sqrt(q))); d.material.opacity = 0.75 * (1 - q) * Math.min(1, q * 8); }

    // Seil: schießt in 0,08 s hinaus, hängt bei wenig Zug durch, strafft sich mit Tempo und Last
    const s = b.seil || (zug && { x: zug.k.x, y: zug.k.y + zug.a.h * 0.6, z: zug.k.z });
    this.seil.visible = this.kopf.visible = !!s;
    if (s) {
      this.nah.updateWorldMatrix(true, true); this._hand(kamera, _a); _b.set(s.x, s.y, s.z).sub(_a); const l = _b.length() * klemm(this.wurf / 0.08); _b.normalize();
      const straff = zug ? 1 : klemm((b.seil.straff ? 0.45 : 0) + v / 14), ziel_ = Math.min(1.6, l * 0.09) * (1 - straff); this.hang = (this.hang || 0) + (ziel_ - (this.hang || 0)) * (1 - Math.exp(-9 * dt)); this._seilzug(_a, _b, l, this.hang, straff);
      this.kopf.position.copy(_a).addScaledVector(_b, l); this.kopf.quaternion.setFromUnitVectors(_unten, _b); const auf = this.wurf < 0.1 ? -0.75 : 0.35; for (let i = 0; i < 3; i++) { const f = this.kopf.teil['kralle_' + i]; f.rotation.x += (auf - f.rotation.x) * (1 - Math.exp(-30 * dt)); }
    }
    // Zielring: nur solange kein Seil hängt
    const r = this.ring; r.visible = !!ziel && !s;
    if (r.visible) { r.position.set(ziel.x, ziel.y, ziel.z); r.quaternion.copy(kamera.quaternion); const d = r.position.distanceTo(kamera.position); r.scale.setScalar(d * (ziel.oese ? 0.026 : 0.014)); r.material.opacity = ziel.oese ? 0.95 : 0.55; }
    // Schild
    const S = b.schild, U = this.kuppel.material.uniforms; this.kuppel.visible = !!S;
    if (S) { this.kuppel.position.set(spieler.k.x, spieler.k.y + 0.7, spieler.k.z); U.uAn.value = klemm(S.rest * 3) * (0.45 + 0.55 * S.punkte / S.voll); U.uTreffer.value = this.traf; U.uZeit.value = this.zeit; }
    this._zeige(b, ziel, zug);
  }

  // ---------- Anzeige unten in der Mitte
  _anzeige() {
    const hud = typeof document !== 'undefined' && document.getElementById('hud'); if (!hud) return;
    const el = this.hud = document.createElement('div'); el.id = 'ballast';
    const bogen = (kl) => `<path class="${kl}" pathLength="100" d="M22 74 A62 62 0 0 1 138 74"/>`;
    const rad = (i, x, y) => `<g class="rad" data-nr="${i}" transform="translate(${x} ${y})"><circle r="11.5" class="rand"/><g class="lauf"><path d="M0-8a8 8 0 0 1 7 4L0 0zM7 4a8 8 0 0 1-7 4L0 0zM-7 4a8 8 0 0 1 0-8L0 0z"/></g></g>`;
    el.innerHTML = `<svg viewBox="0 0 160 92" aria-hidden="true">${bogen('grund')}${bogen('kraft')}${bogen('tempo')}<path class="kette" d="M80 34L66 58H94z"/>${rad(0, 80, 32)}${rad(1, 65, 57)}${rad(2, 95, 57)}</svg><b></b><small>KM/H</small><em></em>`;
    hud.append(el);
    this.kreuz = document.getElementById('kreuz');
    if (this.kreuz) { const u = document.createElement('u'); u.className = 'b-klammer'; this.kreuz.append(u); }
    const q = (s) => el.querySelector(s); this.h = { zahl: q('b'), text: q('em'), tempo: q('.tempo'), kraft: q('.kraft'), rad: [...el.querySelectorAll('.rad')], lauf: [...el.querySelectorAll('.lauf')] }; this.alt = {};
    this.w = [0, 0, 0];
  }
  _setz(k, wert, tu) { if (this.alt[k] !== wert) { this.alt[k] = wert; tu(wert); } }
  _zeige(b, ziel, zug) {
    if (!this.hud) return;
    const h = this.h, v = b.tempo, max = BALLAST.ulti.max;
    this._setz('v', Math.round(v * 3.6), (x) => { h.zahl.textContent = x; });
    // hell: Tempo jetzt, dahinter die Marke, ab der er rammt
    this._setz('t', Math.round(klemm(v / BALLAST.lauf.max) * 50) * 2, (x) => { h.tempo.style.strokeDasharray = `${x} 200`; });
    this._setz('k', Math.round((1 - b.bremsUhr / BALLAST.bremse.abklingen) * 25) * 4, (x) => { h.kraft.style.strokeDasharray = `${x} 200`; });
    this._setz('zu', (b.aktiv ? 'ulti ' : b.bereit ? 'bereit ' : '') + (v >= BALLAST.ramme.ab ? 'heiss ' : '') + (b.schild ? 'schild ' : ''), (x) => { this.hud.className = x.trim(); });
    const wo = b.aktiv ? 'DERAILMENT' : b.bereit ? (this.taste ? 'Q – ' : '') + 'DERAILMENT' : b.schild ? 'SHIELD ' + Math.ceil(b.schild.punkte) : b.laedt ? 'CHARGE ' + Math.round(klemm(b.ladung) * 100) : v >= BALLAST.ramme.ab ? 'RAM' : b.bremsUhr > 0 ? '' : 'BRAKE ' + ['LOW', 'MID', 'HIGH', 'MAX'][Math.min(3, Math.floor(b.bremskraft * 4))];
    this._setz('w', wo, (x) => { h.text.textContent = x; });
    h.rad.forEach((r, i) => {
      const an = b.rad[RAEDER[i]] || b.aktiv; this._setz('r' + i, an, (x) => { r.classList.toggle('an', !!x); });
      this.w[i] = (this.w[i] + (an ? 9 : i ? 0 : b.antrieb * 6)) % 360; this._setz('d' + i, Math.round(this.w[i] / 3) * 3, (x) => { h.lauf[i].setAttribute('transform', `rotate(${x})`); });
    });
    if (this.kreuz) this._setz('z', b.seil || zug ? 'b-dran' : ziel ? 'b-ziel' : '', (x) => { this.kreuz.classList.remove('b-ziel', 'b-dran'); if (x) this.kreuz.classList.add(x); });
  }
}
