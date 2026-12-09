// Wie die Helden aussehen und was ihre Kräfte in der Welt zeigen:
//   Granit – Fäuste aus Basalt mit Glutrissen, Energieschild aus Waben, Erdstoß mit Schockwelle
//   Volta  – Handschuhe mit Sturmadern, knisternde Bögen zwischen den Fingern, Kettenblitz, Donnerschlag vom Himmel
// Funke benutzt den Blaster aus schuss.js.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bolzenNetz } from './schuss.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const _a = V(0, 0, 0), _b = V(0, 0, 0), _c = V(0, 0, 0), _s = V(0, 0, 0), _u = V(0, 0, 0);
const OBEN = { x: 0, y: 1, z: 0 };
const glatt = (a, b, t) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); };

// --- Texturen aus dem Zeichenbrett
function steinTexturen() {
  const n = 256, c1 = document.createElement('canvas'), c2 = document.createElement('canvas');
  c1.width = c1.height = c2.width = c2.height = n;
  const a = c1.getContext('2d'), b = c2.getContext('2d');
  a.fillStyle = '#3b3632'; a.fillRect(0, 0, n, n);
  for (let i = 0; i < 5000; i++) { const g = 40 + Math.random() * 40 | 0; a.fillStyle = `rgba(${g},${g - 4},${g - 8},0.5)`; a.fillRect(Math.random() * n, Math.random() * n, 1 + Math.random() * 3, 1 + Math.random() * 3); }
  for (let i = 0; i < 24; i++) { a.fillStyle = `rgba(15,12,10,${0.08 + Math.random() * 0.12})`; a.beginPath(); a.arc(Math.random() * n, Math.random() * n, 8 + Math.random() * 26, 0, 7); a.fill(); }
  b.fillStyle = '#000'; b.fillRect(0, 0, n, n);
  for (let i = 0; i < 11; i++) {
    let x = Math.random() * n, y = Math.random() * n, w = Math.random() * 6.28;
    const pts = [[x, y]];
    for (let k = 0; k < 16; k++) { w += (Math.random() - 0.5) * 1.3; x += Math.cos(w) * 9; y += Math.sin(w) * 9; pts.push([x, y]); }
    const zug = (ctx, breit, farbe, blur) => { ctx.strokeStyle = farbe; ctx.lineWidth = breit; ctx.shadowBlur = blur; ctx.shadowColor = farbe; ctx.beginPath(); pts.forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); };
    a.lineJoin = b.lineJoin = 'round';
    zug(a, 3.5, '#120d0a', 0);
    zug(b, 3, '#ff5a0a', 8); zug(b, 1.1, '#ffd890', 2);
  }
  const t1 = new THREE.CanvasTexture(c1), t2 = new THREE.CanvasTexture(c2);
  t1.colorSpace = t2.colorSpace = THREE.SRGBColorSpace;
  t1.wrapS = t1.wrapT = t2.wrapS = t2.wrapT = THREE.RepeatWrapping;
  return { map: t1, glut: t2 };
}
function glanzTextur(farbe) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, farbe); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Schild aus Waben (vor Granit, in der Szene der Waffe)
const SCHILD_F = `
uniform float uZeit, uAn, uBlitz; varying vec2 vUv;
void main() {
  vec2 q = (vUv - 0.5) * vec2(1.0, 1.25);
  float m = 1.0 - smoothstep(0.36, 0.5, length(q));
  vec2 p = (vUv - 0.5) * vec2(10.0, 8.0);
  vec2 r = vec2(1.0, 1.732), h = r * 0.5;
  vec2 a = mod(p, r) - h, b = mod(p - h, r) - h;
  vec2 gv = dot(a, a) < dot(b, b) ? a : b;
  float d = max(dot(abs(gv), normalize(vec2(1.0, 1.732))), abs(gv.x));
  float kante = smoothstep(0.38, 0.49, d);
  float rand = smoothstep(0.22, 0.5, length(q)) * m;
  float welle = 0.5 + 0.5 * sin(length(q) * 30.0 - uZeit * 6.0);
  vec3 c = vec3(1.0, 0.42, 0.08) * (kante * (0.55 + 0.45 * welle) + 0.06 + rand * 1.2 + uBlitz * (0.8 + kante * 2.0));
  gl_FragColor = vec4(c * m * uAn, 1.0);
}`;
// Schockwelle am Boden
const RING_F = `
uniform float uFort, uBreit; uniform vec3 uFarbe; varying vec2 vUv;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  float ring = smoothstep(uBreit, 0.0, abs(d - uFort)) ;
  float innen = smoothstep(uFort, 0.0, d) * 0.25;
  float a = (ring + innen) * pow(1.0 - uFort, 1.4);
  if (a < 0.005) discard;
  gl_FragColor = vec4(uFarbe * a * 2.5, 1.0);
}`;
const EINFACH_V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

export class Heldenbild {
  constructor(schuss, scene, rauch) {
    this.schuss = schuss; this.scene = scene; this.rauch = rauch;
    this.id = 'funke'; this.zeit = 0;
    const halter = this.halter = new THREE.Group();     // in der Szene der Waffe, folgt dem Gelenk der Kamera
    schuss.halter.add(halter);
    this._granit(); this._volta(); this._welt();
    this.setze('funke');
  }

  // ---------- Granit
  _granit() {
    const T = steinTexturen();
    this.stein = new THREE.MeshStandardMaterial({ map: T.map, bumpMap: T.map, bumpScale: 0.6, emissiveMap: T.glut, emissive: new THREE.Color(1.0, 0.42, 0.08), emissiveIntensity: 1.6, roughness: 0.88, metalness: 0.04 });
    const metall = new THREE.MeshStandardMaterial({ color: 0x2b2a2c, metalness: 0.85, roughness: 0.32 });
    this.platte = new THREE.MeshStandardMaterial({ map: T.map, color: 0x6a625c, roughness: 0.75, metalness: 0.1, flatShading: true });
    this.glutRing = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 0.42, 0.08), toneMapped: false });
    const g = this.granit = new THREE.Group();
    const faust = (s) => {
      const f = new THREE.Group();
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.084, 0.36, 10, 1), this.stein);
      arm.rotation.x = Math.PI / 2; arm.position.z = 0.25; f.add(arm);
      const block = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.135, 0.16, 3, 0.04), this.stein); f.add(block);
      for (let i = 0; i < 4; i++) { const k = new THREE.Mesh(new RoundedBoxGeometry(0.036, 0.042, 0.05, 2, 0.012), this.platte); k.position.set(-0.054 + i * 0.036, 0.034, -0.082); k.rotation.z = (i - 1.5) * 0.06; f.add(k); }
      const daumen = new THREE.Mesh(new RoundedBoxGeometry(0.046, 0.05, 0.085, 2, 0.016), this.stein); daumen.position.set(-s * 0.082, -0.022, -0.03); daumen.rotation.y = s * 0.3; f.add(daumen);
      // Steinplatten auf dem Unterarm, kantig wie gebrochener Fels
      [[0.068, 0.11, 0.042, 1.5], [0.064, 0.19, 0.036, 1.35]].forEach(([y, z, r, l], i) => {
        const p = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), this.platte);
        p.scale.set(1.25, 0.55, l); p.position.set(s * (i % 2 ? 0.012 : -0.01), y, z); p.rotation.set(0.15, s * 0.3 * (i - 1), s * 0.2); f.add(p);
      });
      // schmales Metallband am Handgelenk
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.009, 6, 20), metall); band.position.z = 0.085; f.add(band);
      // glühende Rune auf dem Handrücken
      const rune = new THREE.Mesh(new THREE.CircleGeometry(0.026, 6), this.glutRing);
      rune.rotation.x = -Math.PI / 2; rune.position.set(0, 0.069, 0.012); f.add(rune);
      const runeRand = new THREE.Mesh(new THREE.RingGeometry(0.031, 0.037, 6), metall);
      runeRand.rotation.x = -Math.PI / 2; runeRand.position.set(0, 0.0685, 0.012); f.add(runeRand);
      f.traverse((o) => { o.frustumCulled = false; o.castShadow = false; });
      g.add(f); return f;
    };
    this.faustR = faust(1); this.faustL = faust(-1);
    this.schild = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.78), new THREE.ShaderMaterial({ uniforms: { uZeit: { value: 0 }, uAn: { value: 0 }, uBlitz: { value: 0 } }, vertexShader: EINFACH_V, fragmentShader: SCHILD_F, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
    this.schild.position.set(0, -0.06, -0.66); this.schild.renderOrder = 8; this.schild.frustumCulled = false;
    g.add(this.schild);
    this.glutLicht = new THREE.PointLight(0xff6a18, 0, 1.6, 1.4); g.add(this.glutLicht);
    this.halter.add(g);
    this.schlag = { t: 9, nr: 0 }; this.schildAn = 0; this.schildBlitz = 0; this.erdT = 9; this.ansturmAn = 0; this.erdHoch = 0;
  }

  // ---------- Volta
  _volta() {
    const g = this.volta = new THREE.Group();
    const haut = new THREE.MeshStandardMaterial({ color: 0x251b3d, metalness: 0.7, roughness: 0.28 });
    const platte = new THREE.MeshStandardMaterial({ color: 0x5b4a86, metalness: 0.85, roughness: 0.22 });
    this.ader = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 0.5, 1.7), toneMapped: false });
    const hand = (s) => {
      const h = new THREE.Group();
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.064, 0.44, 12, 1), haut); arm.rotation.x = Math.PI / 2; arm.position.z = 0.27; h.add(arm);
      const schiene = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.03, 0.3, 2, 0.012), platte); schiene.position.set(0, 0.052, 0.25); h.add(schiene);
      for (const x of [-0.022, 0.022]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.006, 0.28), this.ader); a.position.set(x, 0.07, 0.25); h.add(a); }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.0035, 6, 24), this.ader); ring.position.z = 0.05; h.add(ring);
      const hand = new THREE.Mesh(new RoundedBoxGeometry(0.095, 0.036, 0.1, 2, 0.014), haut); hand.position.z = -0.015; h.add(hand);
      const finger = [];
      for (let i = 0; i < 4; i++) {
        const f = new THREE.Group(); f.position.set(-0.033 + i * 0.022, 0, -0.065);
        const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.0105, 0.05, 3, 6), haut); m.rotation.x = Math.PI / 2; m.position.z = -0.03; f.add(m);
        const spitze = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), this.ader); spitze.position.z = -0.062; f.add(spitze);
        f.userData.spitze = spitze;
        h.add(f); finger.push(f);
      }
      const daumen = new THREE.Group(); daumen.position.set(-s * 0.05, -0.008, -0.01); daumen.rotation.y = s * 0.9;
      const dm = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.04, 3, 6), haut); dm.rotation.x = Math.PI / 2; dm.position.z = -0.025; daumen.add(dm); h.add(daumen);
      h.userData.finger = finger;
      h.traverse((o) => { o.frustumCulled = false; o.castShadow = false; });
      g.add(h); return h;
    };
    this.handR = hand(1); this.handL = hand(-1);
    // Kugel in der rechten Hand
    this.kugel = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 2.2, 4), toneMapped: false }));
    this.kugel.position.set(0, -0.045, -0.03); this.handR.add(this.kugel);
    this.kugelGlanz = new THREE.Sprite(new THREE.SpriteMaterial({ map: glanzTextur('rgba(170,130,255,0.7)'), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true }));
    this.kugelGlanz.scale.setScalar(0.16); this.kugelGlanz.renderOrder = 9; this.kugel.add(this.kugelGlanz);
    // knisternde Bögen zwischen den Fingern
    const N = 48;
    this.boegenPos = new Float32Array(N * 2 * 3);
    const bg = new THREE.BufferGeometry(); this.boegenAttr = new THREE.BufferAttribute(this.boegenPos, 3).setUsage(THREE.DynamicDrawUsage);
    bg.setAttribute('position', this.boegenAttr);
    this.boegen = new THREE.LineSegments(bg, new THREE.LineBasicMaterial({ color: new THREE.Color(1.6, 1.3, 3.5), toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false }));
    this.boegen.frustumCulled = false; this.boegen.renderOrder = 9; this.nBoegen = N;
    this.halter.add(this.boegen);    // in Kamera-Koordinaten (Halter), nicht im Gelenk
    this.handLicht = new THREE.PointLight(0x9a7cff, 0, 1.4, 1.3); g.add(this.handLicht);
    this.halter.add(g);
    this.boegenUhr = 0; this.feuerAn = 0; this.donnerT = 9; this.sprungT = 9;
  }

  // ---------- Effekte in der Welt
  _welt() {
    // Blitze: viele kurze Stücke, ein heller Kern darüber
    this.blitzNetz = bolzenNetz(160, [0.62, 0.45, 1.0], 0.5);
    this.blitzKern = bolzenNetz(160, [1.0, 1.0, 1.0], 0.16);
    this.scene.add(this.blitzNetz.netz, this.blitzKern.netz);
    this.blitze = [];          // { pkte: [Vector3...], rest, dauer, stark }
    this.strahl = null;        // laufender Kettenblitz: [Vector3 ...] (Hand, Ziel 1, Ziel 2, ...)
    this.strahlUhr = 0; this.strahlZacken = [];
    this.blitzLicht = new THREE.PointLight(0xa27cff, 0, 18, 1.6); this.scene.add(this.blitzLicht);
    this.wuchtLicht = new THREE.PointLight(0xff7a2a, 0, 26, 1.6); this.scene.add(this.wuchtLicht);
    // Ringe
    this.ringe = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { uFort: { value: 1 }, uBreit: { value: 0.08 }, uFarbe: { value: new THREE.Color(1, 0.5, 0.1) } }, vertexShader: EINFACH_V, fragmentShader: RING_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.rotation.x = -Math.PI / 2; m.visible = false; m.frustumCulled = false; m.renderOrder = 6;
      this.scene.add(m); this.ringe.push({ m, t: 1, dauer: 1, r: 1 });
    }
  }

  setze(id) {
    this.id = id;
    this.granit.visible = id === 'granit';
    this.volta.visible = id === 'volta'; this.boegen.visible = id === 'volta';
    this.schuss.blaster.visible = id === 'funke';
    this.strahl = null;
  }

  // ---------- Auslöser
  ausholen(nr) { this.schlag = { t: 0, nr }; }
  schildTreffer() { this.schildBlitz = 1; }
  ring(x, z, radius, farbe, dauer = 0.6, breit = 0.08) {
    const r = this.ringe.find((q) => q.t >= q.dauer) || this.ringe[0];
    r.t = 0; r.dauer = dauer; r.r = radius; r.m.visible = true;
    r.m.position.set(x, 0.12, z); r.m.material.uniforms.uFarbe.value.setRGB(farbe[0], farbe[1], farbe[2]); r.m.material.uniforms.uBreit.value = breit;
  }
  // Granit schlägt auf den Boden
  erdstoss(x, z, radius, hoch) {
    this.erdT = 0; this.erdHoch = hoch ? 1 : 0;
    this.ring(x, z, radius, [1.0, 0.45, 0.08], 0.7, 0.1);
    this.ring(x, z, radius * 0.6, [1.0, 0.8, 0.4], 0.45, 0.16);
    if (this.rauch) { this.rauch.staub(x, z, radius * 0.55, 4); this.rauch.puff(x, 0.4, z, 1.2, 3, 'feuer'); }
    const S = this.schuss;
    for (let i = 0; i < 14; i++) { const w = i / 14 * 6.283; S.funkenWurf(_a.set(x + Math.cos(w) * 1.5, 0.2, z + Math.sin(w) * 1.5), _b.set(Math.cos(w), 0.9, Math.sin(w)), 4, [1.0, 0.55, 0.15], 9); }
    S.fleck(_a.set(x, 0.02, z), _b.set(0, 1, 0), 6 + radius * 0.3);
    this.wuchtLicht.position.set(x, 2.5, z); this.wuchtLicht.intensity = 90;
  }
  // Volta: Donnerschlag – Blitze aus dem Himmel auf die getroffenen Roboter und an den Aufschlag
  donner(x, z, radius, ziele) {
    this.donnerT = 0;
    this.ring(x, z, radius, [0.7, 0.5, 1.4], 0.55, 0.12);
    this.ring(x, z, radius * 0.5, [1.2, 1.1, 1.6], 0.35, 0.2);
    this._schlag(x, z, 1.6);
    for (const p of ziele) this._schlag(p.x, p.z, 1.1, p.y);
    this.schuss.fleck(_a.set(x, 0.02, z), _b.set(0, 1, 0), 5);
    this.blitzLicht.position.set(x, 4, z); this.blitzLicht.intensity = 120;
  }
  _schlag(x, z, stark, y = 0) {
    const pkte = [V(x + (Math.random() - 0.5) * 6, y + 34, z + (Math.random() - 0.5) * 6), V(x, y + 0.2, z)];
    this.blitze.push({ pkte: this._zacken(pkte, 14, 0.12), rest: 0.32, dauer: 0.32, stark });
    this.schuss.funkenWurf(_a.set(x, y + 0.3, z), OBEN, 12, [0.75, 0.6, 1.0], 8);
  }
  sprung(von, nach) {
    this.sprungT = 0;
    const pk = this._zacken([von.clone(), nach.clone()], 8, 0.08);
    this.blitze.push({ pkte: pk, rest: 0.22, dauer: 0.22, stark: 0.8 });
    this.schuss.funkenWurf(von, OBEN, 10, [0.7, 0.55, 1.0], 5);
  }
  // Kettenblitz dieser Runde: pkte = [Hand, Ziel 1, ...]; null = aus
  kettenblitz(pkte) { this.strahl = pkte; }

  // Zackenlinie zwischen Punkten (neu gewürfelt)
  _zacken(pkte, teile, zack) {
    const aus = [pkte[0].clone()];
    for (let i = 1; i < pkte.length; i++) {
      const a = pkte[i - 1], b = pkte[i], l = a.distanceTo(b);
      for (let k = 1; k <= teile; k++) {
        const t = k / teile, p = a.clone().lerp(b, t);
        if (k < teile) { const z = zack * l * Math.sin(t * Math.PI); p.x += (Math.random() - 0.5) * z; p.y += (Math.random() - 0.5) * z; p.z += (Math.random() - 0.5) * z; }
        aus.push(p);
      }
    }
    return aus;
  }

  // zustand: { block, ansturm, feuert, schwebt, energie (0..1), geblockt }
  schritt(dt, kamera, spieler, zustand) {
    this.zeit += dt;
    const Z = zustand || {};
    if (this.id === 'granit') this._granitSchritt(dt, spieler, Z);
    if (this.id === 'volta') this._voltaSchritt(dt, spieler, Z, kamera);
    this._weltSchritt(dt, kamera);
  }

  _granitSchritt(dt, spieler, Z) {
    const gang = Math.min(1, spieler.tempo / 5), ph = spieler.schritt_;
    this.schildAn += ((Z.block ? 1 : 0) - this.schildAn) * Math.min(1, 14 * dt);
    this.schildBlitz = Math.max(0, this.schildBlitz - dt * 4);
    this.ansturmAn += ((Z.ansturm ? 1 : 0) - this.ansturmAn) * Math.min(1, 16 * dt);
    this.schlag.t += dt; this.erdT += dt;
    const S = this.schlag, b = this.schildAn, an = this.ansturmAn;
    // Ruhehaltung, Gehen
    const wipp = Math.sin(ph) * 0.016 * gang, hub = Math.abs(Math.cos(ph)) * 0.014 * gang;
    const R = { x: 0.215, y: -0.175 + hub, z: -0.47, rx: 0.12, ry: -0.14, rz: 0.12 }, L = { x: -0.215, y: -0.175 + hub, z: -0.47, rx: 0.12, ry: 0.14, rz: -0.12 };
    R.x += wipp; L.x += wipp;
    // Atmen
    R.y += Math.sin(this.zeit * 1.6) * 0.004; L.y += Math.sin(this.zeit * 1.6 + 0.5) * 0.004;
    // Schlag: Ausholen (zurück), Stoß (vor), Zurückziehen
    if (S.t < 0.45) {
      const F = S.nr === 1 ? L : R, s = S.nr === 1 ? -1 : 1;
      const zur = glatt(0, 0.11, S.t) * (1 - glatt(0.11, 0.16, S.t)), vor = glatt(0.1, 0.17, S.t) * (1 - glatt(0.24, 0.45, S.t));
      if (S.nr < 2) {
        F.z += zur * 0.08 - vor * 0.36; F.x -= s * vor * 0.17; F.y += vor * 0.1 - zur * 0.02; F.rz -= s * vor * 0.35; F.ry -= s * vor * 0.2;
      } else {
        // Haken: tief ausholen, steil nach vorn oben
        F.y -= zur * 0.12 - vor * 0.24; F.z += zur * 0.05 - vor * 0.3; F.x -= vor * 0.15; F.rx -= zur * 0.3 - vor * 0.9;
      }
    }
    // Schild: beide Fäuste gekreuzt vor das Gesicht
    R.x += (0.11 - R.x) * b; R.y += (-0.11 - R.y) * b; R.z += (-0.36 - R.z) * b; R.rz += (-0.55 - R.rz) * b; R.rx += 0.25 * b;
    L.x += (-0.11 - L.x) * b; L.y += (-0.13 - L.y) * b; L.z += (-0.38 - L.z) * b; L.rz += (0.55 - L.rz) * b; L.rx += 0.25 * b;
    // Ansturm: Schulter vor, Fäuste zusammen nach vorn
    R.x += (0.14 - R.x) * an; R.y += (-0.2 - R.y) * an; R.z += (-0.62 - R.z) * an;
    L.x += (-0.14 - L.x) * an; L.y += (-0.2 - L.y) * an; L.z += (-0.62 - L.z) * an;
    // Erdstoß: hoch und mit Wucht hinunter
    if (this.erdT < 0.55) {
      const runter = glatt(0, 0.08, this.erdT) * (1 - glatt(0.25, 0.55, this.erdT));
      for (const F of [R, L]) { F.y -= runter * 0.22; F.z -= runter * 0.18; F.rx -= runter * 0.9; }
    }
    if (Z.sturz) { for (const F of [R, L]) { F.y += 0.12; F.z += 0.04; F.rx += 0.5; } }
    const setze = (o, F) => { o.position.set(F.x, F.y, F.z); o.rotation.set(F.rx, F.ry, F.rz); };
    setze(this.faustR, R); setze(this.faustL, L);
    // Glut pulsiert, lodert beim Schlagen und beim Erdstoß
    const lodern = (S.t < 0.3 ? 1 - S.t / 0.3 : 0) * 0.8 + (this.erdT < 0.8 ? 1 - this.erdT / 0.8 : 0) * 2 + an * 0.6 + (Z.sturz ? 1 : 0);
    this.stein.emissiveIntensity = 1.3 + 0.35 * Math.sin(this.zeit * 2.3) + lodern;
    this.glutRing.color.setRGB(1.0 + lodern * 0.6, 0.36 + lodern * 0.2, 0.07);
    this.glutLicht.position.set(0, -0.15, -0.45); this.glutLicht.intensity = 0.6 + lodern * 1.5;
    const u = this.schild.material.uniforms;
    u.uZeit.value = this.zeit; u.uAn.value = b * (0.6 + 0.1 * Math.sin(this.zeit * 20)); u.uBlitz.value = this.schildBlitz;
    this.schild.visible = b > 0.02;
    this.schild.scale.setScalar(0.9 + 0.1 * b + this.schildBlitz * 0.05);
  }

  _voltaSchritt(dt, spieler, Z, kamera) {
    const gang = Math.min(1, spieler.tempo / 5), ph = spieler.schritt_;
    this.feuerAn += ((Z.feuert ? 1 : 0) - this.feuerAn) * Math.min(1, 18 * dt);
    this.donnerT += dt; this.sprungT += dt;
    const f = this.feuerAn, sw = Z.schwebt ? 1 : 0;
    const wipp = Math.sin(ph) * 0.012 * gang, hub = Math.abs(Math.cos(ph)) * 0.01 * gang;
    const R = { x: 0.19 + wipp, y: -0.12 + hub, z: -0.42, rx: 0.25, ry: -0.25, rz: 0.2 };
    const L = { x: -0.19 + wipp, y: -0.14 + hub, z: -0.4, rx: 0.3, ry: 0.3, rz: -0.25 };
    const schweb = Math.sin(this.zeit * 2.2) * 0.008;
    R.y += schweb; L.y -= schweb;
    // Feuern: rechte Hand weit vor, Handfläche nach vorn, Finger gespreizt
    R.x += (0.13 - R.x) * f; R.y += (-0.11 - R.y) * f; R.z += (-0.56 - R.z) * f; R.rx += (-1.35 - R.rx) * f; R.rz += (0 - R.rz) * f;
    R.x += (Math.random() - 0.5) * 0.006 * f; R.y += (Math.random() - 0.5) * 0.006 * f;
    // Schweben: Arme leicht nach unten außen gespreizt
    for (const [F, s] of [[R, 1], [L, -1]]) { F.x += s * 0.05 * sw * (F === R ? 1 - f : 1); F.y -= 0.05 * sw; F.rz += s * 0.35 * sw; }
    // Donnerschlag: beide Hände nach unten geschleudert
    if (this.donnerT < 0.5) { const d = glatt(0, 0.07, this.donnerT) * (1 - glatt(0.2, 0.5, this.donnerT)); for (const F of [R, L]) { F.y -= d * 0.2; F.rx -= d * 0.8; F.z -= d * 0.1; } }
    if (Z.sturz) { for (const F of [R, L]) { F.y += 0.1; F.rx += 0.6; } }
    const setze = (o, F) => { o.position.set(F.x, F.y, F.z); o.rotation.set(F.rx, F.ry, F.rz); };
    setze(this.handR, R); setze(this.handL, L);
    this.handR.userData.finger.forEach((fi, i) => { fi.rotation.x = 0.7 * (1 - f) + 0.1; fi.rotation.y = (i - 1.5) * 0.14 * f; });
    this.handL.userData.finger.forEach((fi) => { fi.rotation.x = 0.8; });
    // Adern pulsieren mit der Energie
    const e = Z.energie === undefined ? 1 : Z.energie;
    const puls = 0.6 + 0.4 * e + 0.35 * Math.sin(this.zeit * 9) * f + (this.donnerT < 0.4 ? 1.5 : 0);
    this.ader.color.setRGB(0.7 * puls, 0.5 * puls, 1.7 * puls);
    this.kugel.scale.setScalar(0.8 + 0.5 * f + 0.1 * Math.sin(this.zeit * 14));
    this.kugelGlanz.material.opacity = 0.55 + 0.45 * f;
    this.handLicht.position.copy(this.handR.position); this.handLicht.intensity = 0.4 + 1.6 * f * (0.7 + Math.random() * 0.6);
    // Bögen neu würfeln
    this.boegenUhr -= dt;
    if (this.boegenUhr <= 0) {
      this.boegenUhr = 0.035;
      this._boegen(e, f);
    }
  }

  _boegen(e, f) {
    const P = this.boegenPos; let n = 0;
    this.volta.updateMatrixWorld(true);
    const inv = this.halter.matrixWorld.clone().invert();
    const spitze = (h, i) => h.userData.finger[i].userData.spitze.getWorldPosition(_s).applyMatrix4(inv).clone();
    const bogen = (a, b, teile) => {
      let p = a.clone();
      for (let k = 1; k <= teile && n < this.nBoegen; k++) {
        const q = a.clone().lerp(b, k / teile);
        if (k < teile) { const z = a.distanceTo(b) * 0.25; q.x += (Math.random() - 0.5) * z; q.y += (Math.random() - 0.5) * z; q.z += (Math.random() - 0.5) * z; }
        P.set([p.x, p.y, p.z, q.x, q.y, q.z], n * 6); n++; p = q;
      }
    };
    const mitte = this.kugel.getWorldPosition(_u).applyMatrix4(inv).clone();
    const wie = Math.random() < 0.35 + 0.6 * e;
    for (let i = 0; i < 4; i++) if (wie && Math.random() < 0.4 + 0.6 * f) bogen(spitze(this.handR, i), mitte, 3);
    if (Math.random() < 0.5 * e) { const i = Math.random() * 3 | 0; bogen(spitze(this.handL, i), spitze(this.handL, i + 1), 3); }
    if (f > 0.5 && Math.random() < 0.6) { const i = Math.random() * 4 | 0; bogen(mitte, mitte.clone().add(_a.set((Math.random() - 0.5) * 0.25, (Math.random() - 0.3) * 0.2, -0.1 - Math.random() * 0.2)), 4); }
    for (let k = n; k < this.nBoegen; k++) P.fill(0, k * 6, k * 6 + 6);
    this.boegenAttr.needsUpdate = true;
  }

  _weltSchritt(dt, kamera) {
    const N = this.blitzNetz, K = this.blitzKern;
    let ns = 0;
    const strich = (pk, stark) => {
      for (let i = 1; i < pk.length && ns < N.n; i++) {
        const a = pk[i - 1], b = pk[i];
        N.setze(ns, a.x, a.y, a.z, b.x, b.y, b.z, stark); K.setze(ns, a.x, a.y, a.z, b.x, b.y, b.z, stark * 0.9); ns++;
      }
    };
    // Kettenblitz: alle paar Hundertstel neu gezackt
    this.strahlUhr -= dt;
    if (this.strahl && this.strahl.length > 1) {
      if (this.strahlUhr <= 0 || this.strahlZacken.length === 0) {
        this.strahlUhr = 0.045;
        this.strahlZacken = [];
        for (let i = 1; i < this.strahl.length; i++) {
          const a = this.strahl[i - 1], b = this.strahl[i], teile = Math.max(4, Math.min(16, Math.round(a.distanceTo(b) / 1.6)));
          this.strahlZacken.push(this._zacken([a, b], teile, i === 1 ? 0.07 : 0.12));
          if (Math.random() < 0.5) {
            const z = this.strahlZacken[this.strahlZacken.length - 1], s = z[Math.random() * (z.length - 2) + 1 | 0];
            this.strahlZacken.push(this._zacken([s, s.clone().add(_a.set((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 3))], 4, 0.25));
          }
        }
      }
      this.strahlZacken.forEach((z, i) => strich(z, i === 0 ? 1.1 : 0.75));
      const ende = this.strahl[1];
      this.blitzLicht.position.copy(ende); this.blitzLicht.intensity = Math.max(this.blitzLicht.intensity, 24 + Math.random() * 30);
      if (Math.random() < 0.5) this.schuss.funkenWurf(this.strahl[this.strahl.length - 1], OBEN, 2, [0.75, 0.6, 1.0], 5);
    } else this.strahlZacken = [];
    for (let i = this.blitze.length - 1; i >= 0; i--) {
      const b = this.blitze[i]; b.rest -= dt;
      if (b.rest <= 0) { this.blitze.splice(i, 1); continue; }
      const f = b.rest / b.dauer, flacker = Math.random() < 0.8 ? 1 : 0.3;
      strich(b.pkte, b.stark * (0.4 + 1.6 * f) * flacker);
    }
    for (let k = ns; k < N.n; k++) { N.aus(k); K.aus(k); }
    N.fertig(); K.fertig();
    this.blitzLicht.intensity *= Math.max(0, 1 - 9 * dt);
    this.wuchtLicht.intensity *= Math.max(0, 1 - 6 * dt);
    for (const r of this.ringe) {
      if (r.t >= r.dauer) { r.m.visible = false; continue; }
      r.t += dt;
      const p = Math.min(1, r.t / r.dauer), e = 1 - (1 - p) * (1 - p);
      r.m.material.uniforms.uFort.value = e * 0.98;
      r.m.scale.setScalar(r.r * 1.05);
    }
  }

  // Wo der Blitz die Hand verlässt (Welt)
  handOrt(kamera, ziel) { return ziel.set(0.16, -0.1, -0.85).applyQuaternion(kamera.quaternion).add(kamera.position); }
}
