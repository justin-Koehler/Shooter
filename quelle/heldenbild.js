// Wie die Helden aussehen und was ihre Kräfte in der Welt zeigen:
//   Granit – Fäuste aus Basalt mit Glutrissen, Energieschild aus Waben, Erdstoß mit Schockwelle
//   Volta  – Sturmhandschuhe mit Spulenringen und Sturmkern, Bögen zwischen den Fingern; Kettenblitz mit Ästen,
//            Blitzableiter, Blitzsprung, Teleport mit Donnerschlag, Gewitterwolke mit Einschlägen vom Himmel
// Funke benutzt den Blaster aus schuss.js.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Blitzbild } from './blitzbild.js';
import { blitzPfad } from './blitzform.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const _a = V(0, 0, 0), _b = V(0, 0, 0), _c = V(0, 0, 0), _s = V(0, 0, 0), _u = V(0, 0, 0), _m = new THREE.Matrix4();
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
    const stoff = new THREE.MeshStandardMaterial({ color: 0x1a1426, metalness: 0.35, roughness: 0.6 });
    const haut = new THREE.MeshStandardMaterial({ color: 0x2a2140, metalness: 0.75, roughness: 0.26 });
    const platte = new THREE.MeshStandardMaterial({ color: 0x3e3366, metalness: 0.9, roughness: 0.25 });
    const kupfer = new THREE.MeshStandardMaterial({ color: 0xc07a48, metalness: 1, roughness: 0.3 });
    this.ader = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 0.5, 1.7), toneMapped: false });
    this.spulen = [];
    const hand = (s) => {
      const h = new THREE.Group();
      // Unterarm: Stoffärmel, darüber gepanzerte Schiene mit zwei Sturmadern
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.062, 0.46, 14, 1), stoff); arm.rotation.x = Math.PI / 2; arm.position.z = 0.29; h.add(arm);
      const schiene = new THREE.Mesh(new RoundedBoxGeometry(0.082, 0.034, 0.3, 2, 0.014), platte); schiene.position.set(0, 0.05, 0.26); h.add(schiene);
      for (const x of [-0.024, 0.024]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.005, 0.27), this.ader); a.position.set(x, 0.069, 0.26); h.add(a); }
      // drei Spulenringe aus Kupfer, jeder mit leuchtender Wicklung – sie pulsieren nacheinander zur Hand hin
      for (let k = 0; k < 3; k++) {
        const z = 0.36 - k * 0.11, r = 0.064 - k * 0.003;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 8, 28), kupfer); ring.position.z = z; h.add(ring);
        const glut = new THREE.Mesh(new THREE.TorusGeometry(r + 0.004, 0.0028, 6, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 0.5, 1.7), toneMapped: false }));
        glut.position.z = z; h.add(glut); this.spulen.push({ m: glut.material, k, s });
      }
      // Handrücken: Platte mit dem Sturmkern (ein Kristall, der mit der Energie leuchtet)
      const ruecken = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.03, 0.105, 2, 0.013), haut); ruecken.position.z = -0.012; h.add(ruecken);
      const deckel = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.012, 0.07, 2, 0.005), platte); deckel.position.set(0, 0.02, -0.005); h.add(deckel);
      const kern = new THREE.Mesh(new THREE.OctahedronGeometry(0.017, 0), this.ader); kern.position.set(0, 0.032, -0.005); kern.scale.set(1, 0.6, 1.5); h.add(kern);
      h.userData.kern = kern;
      // Handfläche: Strahler (hier tritt der Blitz aus)
      const palme = new THREE.Mesh(new THREE.CircleGeometry(0.022, 20), this.ader); palme.rotation.x = Math.PI / 2; palme.position.set(0, -0.0165, -0.01); h.add(palme);
      h.userData.palme = palme;
      // Finger aus zwei Gliedern; Kappen aus Metall mit glühender Spitze
      const finger = [];
      for (let i = 0; i < 4; i++) {
        const f = new THREE.Group(); f.position.set(-0.034 + i * 0.0225, 0, -0.064);
        const l1 = [0.03, 0.034, 0.032, 0.026][i];
        const g1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0108, l1, 3, 8), haut); g1.rotation.x = Math.PI / 2; g1.position.z = -l1 / 2; f.add(g1);
        const knoechel = new THREE.Mesh(new THREE.SphereGeometry(0.0118, 8, 6), platte); f.add(knoechel);
        const f2 = new THREE.Group(); f2.position.z = -l1 - 0.006; f.add(f2);
        const g2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0098, l1 * 0.8, 3, 8), haut); g2.rotation.x = Math.PI / 2; g2.position.z = -l1 * 0.4; f2.add(g2);
        const kappe = new THREE.Mesh(new THREE.CylinderGeometry(0.0102, 0.0108, 0.014, 8), platte); kappe.rotation.x = Math.PI / 2; kappe.position.z = -l1 * 0.8 - 0.004; f2.add(kappe);
        const spitze = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 8, 6), this.ader); spitze.position.z = -l1 * 0.8 - 0.013; f2.add(spitze);
        f.userData.spitze = spitze; f.userData.glied = f2;
        h.add(f); finger.push(f);
      }
      const daumen = new THREE.Group(); daumen.position.set(-s * 0.05, -0.006, -0.008); daumen.rotation.y = s * 0.9;
      const dm = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.038, 3, 8), haut); dm.rotation.x = Math.PI / 2; dm.position.z = -0.024; daumen.add(dm);
      const ds = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 6), this.ader); ds.position.z = -0.05; daumen.add(ds); daumen.userData.spitze = ds;
      h.add(daumen); h.userData.daumen = daumen;
      h.userData.finger = finger;
      h.traverse((o) => { o.frustumCulled = false; o.castShadow = false; });
      g.add(h); return h;
    };
    this.handR = hand(1); this.handL = hand(-1);
    // Glanz vor der rechten Handfläche (wächst beim Feuern)
    this.kugelGlanz = new THREE.Sprite(new THREE.SpriteMaterial({ map: glanzTextur('rgba(170,130,255,0.7)'), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true }));
    this.kugelGlanz.scale.setScalar(0.12); this.kugelGlanz.renderOrder = 9; this.kugelGlanz.position.set(0, -0.05, -0.04); this.handR.add(this.kugelGlanz);
    this.glanzL = new THREE.Sprite(this.kugelGlanz.material.clone()); this.glanzL.scale.setScalar(0.08); this.glanzL.renderOrder = 9; this.glanzL.position.set(0, -0.05, -0.02); this.handL.add(this.glanzL);
    // knisternde Bögen an den Händen: echte Blitzbänder, in Kamera-Koordinaten (Halter)
    this.handBlitz = new Blitzbild(260, [0.6, 0.45, 1.0]);
    this.handBlitz.netz.material.depthTest = false; this.handBlitz.netz.renderOrder = 9;
    this.boegen = this.handBlitz.netz; this.halter.add(this.boegen);
    this.handBoegen = [];
    this.handLicht = new THREE.PointLight(0x9a7cff, 0, 1.4, 1.3); g.add(this.handLicht);
    g.scale.setScalar(0.8); this.halter.add(g);
    this.boegenUhr = 0; this.feuerAn = 0; this.donnerT = 9; this.sprungT = 9; this.schwebAn = 0;
  }

  // ---------- Effekte in der Welt
  _welt() {
    // Blitze: viele kurze Stücke, ein heller Kern darüber
    this.weltBlitz = new Blitzbild(2400, [0.55, 0.4, 1.0]);
    this.scene.add(this.weltBlitz.netz);
    this.blitze = [];          // { aeste (blitzPfad), rest, dauer, hell, schlaege: [Zeitpunkte der Nachschläge] }
    this.strahl = null;        // laufender Kettenblitz: [[von, nach], ...] – Hand→Ziel→Ziel oder Hand→Stab→Nachbarn
    this.strahlUhr = 0; this.strahlAeste = []; this.strahlAlt = [];
    this._stabBau(); this._wolkeBau();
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
  ring(x, z, radius, farbe, dauer = 0.6, breit = 0.08, y = 0) {
    const r = this.ringe.find((q) => q.t >= q.dauer) || this.ringe[0];
    r.t = 0; r.dauer = dauer; r.r = radius; r.m.visible = true;
    r.m.position.set(x, y + 0.12, z); r.m.material.uniforms.uFarbe.value.setRGB(farbe[0], farbe[1], farbe[2]); r.m.material.uniforms.uBreit.value = breit;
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
  // Volta: Teleport-Einschlag – Donnerschlag am Stab, Blitze aus dem Himmel auf die getroffenen Roboter
  donner(x, z, radius, ziele, y = 0) {
    this.donnerT = 0;
    this.ring(x, z, radius, [0.7, 0.5, 1.4], 0.55, 0.12, y);
    this.ring(x, z, radius * 0.5, [1.2, 1.1, 1.6], 0.35, 0.2, y);
    this._einschlag(V(x + (Math.random() - 0.5) * 8, y + 40, z + (Math.random() - 0.5) * 8), V(x, y + 0.1, z), 1.6);
    for (const p of ziele) this._einschlag(V(p.x + (Math.random() - 0.5) * 10, p.y + 36, p.z + (Math.random() - 0.5) * 10), V(p.x, p.y, p.z), 1.1);
    this.schuss.fleck(_a.set(x, y + 0.02, z), _b.set(0, 1, 0), 5);
    this.blitzLicht.position.set(x, y + 4, z); this.blitzLicht.intensity = 140;
  }
  // ein Blitz von a nach b, der wie ein echter mehrmals nachschlägt (gleicher Kanal, flackernd)
  _einschlag(a, b, hell, aeste = 0.45) {
    const L = a.distanceTo(b);
    const pfad = blitzPfad(a, b, { zack: 0.13, tiefe: L > 20 ? 7 : 6, aeste, breit: 0.08 + 0.05 * hell });
    const n = 1 + (Math.random() * 3 | 0), schlaege = [0];
    for (let k = 1; k <= n; k++) schlaege.push(schlaege[k - 1] + 0.05 + Math.random() * 0.07);
    const dauer = schlaege[n] + 0.12;
    this.blitze.push({ aeste: pfad, rest: dauer, dauer, hell, schlaege });
    this.schuss.funkenWurf(_a.set(b.x, b.y + 0.3, b.z), OBEN, 14, [0.75, 0.6, 1.0], 9);
    if (this.rauch && b.y < 1) this.rauch.staub(b.x, b.z, 1.6, 2);
  }
  // Gewitterwolke: ein Blitz von oben; trifft er den Stab, springt er von dort weiter auf die Nachbarn
  himmelsblitz(oben, ziel, weiter = []) {
    const a = V(oben.x + (Math.random() - 0.5) * 7, oben.y - 1, oben.z + (Math.random() - 0.5) * 7), b = V(ziel.x, ziel.y, ziel.z);
    this._einschlag(a, b, 1.5, 0.55);
    for (const p of weiter) this._einschlag(b, V(p.x, p.y, p.z), 0.9, 0.2);
    this.ring(b.x, b.z, 3.5, [0.7, 0.5, 1.4], 0.35, 0.14, Math.max(0, b.y - 0.8));
    this.blitzLicht.position.set(b.x, b.y + 3, b.z); this.blitzLicht.intensity = 150;
    this.wolkeBlitz = 1;
    if (this.stabBild.visible && Math.hypot(b.x - this.stabBild.position.x, b.z - this.stabBild.position.z) < 1.5) this.stabGlut = 1;
  }
  // Blitzsprung und Teleport: ein heller, fast gerader Kanal von wo sie war, wo sie ist
  sprung(von, nach) {
    this.sprungT = 0;
    this.blitze.push({ aeste: blitzPfad(von, nach, { zack: 0.06, tiefe: 5, aeste: 0.5, breit: 0.12 }), rest: 0.28, dauer: 0.28, hell: 1.3, schlaege: [0, 0.09] });
    this.schuss.funkenWurf(von, OBEN, 10, [0.7, 0.55, 1.0], 5);
    this.blitzLicht.position.copy(nach); this.blitzLicht.intensity = Math.max(this.blitzLicht.intensity, 60);
  }
  // Kettenblitz dieser Runde: [[von, nach], ...]; null = aus
  kettenblitz(paare, stark = false) { this.strahl = paare; this.strahlStark = stark; }

  // ---------- Blitzableiter: ein Stab aus Kupfer mit leuchtender Spitze, steckt in Wand, Dach oder Straße
  _stabBau() {
    const g = this.stabBild = new THREE.Group();
    const metall = new THREE.MeshStandardMaterial({ color: 0xb07a50, metalness: 1, roughness: 0.28 });
    const dunkel = new THREE.MeshStandardMaterial({ color: 0x2a2140, metalness: 0.8, roughness: 0.3 });
    const stange = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 1.5, 10), metall); stange.position.y = 0.75; g.add(stange);
    const keramik = new THREE.MeshStandardMaterial({ color: 0xefe6d2, roughness: 0.3 });   // cream insulators, like the rod on her model
    for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.07 - k * 0.012, 0.012, 6, 16), keramik); r.rotation.x = Math.PI / 2; r.position.y = 0.55 + k * 0.28; g.add(r); }
    const fuss = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 10), dunkel); fuss.rotation.x = Math.PI; fuss.position.y = 0.02; g.add(fuss);
    this.stabSpitze = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.3, 3.2), toneMapped: false }));
    this.stabSpitze.position.y = 1.55; g.add(this.stabSpitze);
    this.stabGlanz = new THREE.Sprite(new THREE.SpriteMaterial({ map: glanzTextur('rgba(160,120,255,0.8)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    this.stabGlanz.scale.setScalar(1.4); this.stabSpitze.add(this.stabGlanz);
    this.stabLicht = new THREE.PointLight(0x9a7cff, 0, 9, 1.6); this.stabLicht.position.y = 1.6; g.add(this.stabLicht);
    g.visible = false; this.scene.add(g);
    this.stabWurf = null; this.stabGlut = 0; this.stabUhr = 0;
  }
  // s: { x, y, z, n } oder null; von: wo der Wurf beginnt (Welt)
  stab(s, von) {
    const g = this.stabBild;
    if (!s) { if (g.visible && this.rauch) this.rauch.puff(g.position.x, g.position.y + 0.5, g.position.z, 0.6, 1, 'staub'); g.visible = false; this.stabWurf = null; return; }
    g.visible = true; g.position.set(s.x, s.y, s.z);
    g.quaternion.setFromUnitVectors(_a.set(0, 1, 0), _b.set(s.n.x, s.n.y, s.n.z).normalize());
    this.stabWurf = von ? { von: von.clone(), nach: V(s.x, s.y, s.z), t: 0 } : null;
    this.stabGlut = 1;
  }
  stabOrt(x, y, z) { if (!this.stabWurf) this.stabBild.position.set(x, y, z); else this.stabWurf.nach.set(x, y, z); }
  stabSpitzeOrt(ziel) { this.stabBild.updateMatrixWorld(true); return this.stabSpitze.getWorldPosition(ziel); }

  // ---------- Gewitterwolke: dunkle Ballen über ihr, in denen es wetterleuchtet
  _wolkeBau() {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    for (let i = 0; i < 22; i++) {
      const px = 30 + Math.random() * 68, py = 34 + Math.random() * 60, r = 18 + Math.random() * 24, gr = x.createRadialGradient(px, py, 0, px, py, r);
      gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const g = this.wolkeBild = new THREE.Group(); this.wolkeBallen = [];
    for (let i = 0; i < 16; i++) {
      const m = new THREE.SpriteMaterial({ map: t, color: 0x2c2838, transparent: true, depthWrite: false, opacity: 0 });
      const sp = new THREE.Sprite(m), w = i / 16 * 6.283, r = 2 + Math.random() * 6;
      sp.position.set(Math.cos(w) * r, (Math.random() - 0.5) * 1.6, Math.sin(w) * r); sp.scale.setScalar(7 + Math.random() * 6);
      sp.userData.w = Math.random() * 6.28; g.add(sp); this.wolkeBallen.push(sp);
    }
    this.wolkeLicht = new THREE.PointLight(0xa080ff, 0, 40, 1.4); g.add(this.wolkeLicht);
    g.visible = false; this.scene.add(g);
    this.wolkeAn = 0; this.wolkeZiel = null; this.wolkeBlitz = 0;
  }
  // p: { x, y, z } (Mitte der Wolke) oder null
  wolke(p) { this.wolkeZiel = p; }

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
    this.schwebAn += ((Z.schwebt ? 1 : spieler.k && !spieler.k.boden ? 0.5 : 0) - this.schwebAn) * Math.min(1, 6 * dt);
    this.donnerT += dt; this.sprungT += dt;
    const f = this.feuerAn, sw = this.schwebAn;
    const wipp = Math.sin(ph) * 0.012 * gang * (1 - sw), hub = Math.abs(Math.cos(ph)) * 0.01 * gang * (1 - sw);
    const R = { x: 0.24 + wipp, y: -0.165 + hub, z: -0.5, rx: 0.42, ry: -0.25, rz: 0.3 };
    const L = { x: -0.24 + wipp, y: -0.175 + hub, z: -0.48, rx: 0.46, ry: 0.28, rz: -0.35 };
    const schweb = Math.sin(this.zeit * 2.2) * 0.008;
    R.y += schweb; L.y -= schweb;
    // Feuern: rechte Hand weit vor, Handfläche nach vorn, Finger gespreizt; links stützt nach
    R.x += (0.16 - R.x) * f; R.y += (-0.16 - R.y) * f; R.z += (-0.66 - R.z) * f; R.rx += (1.15 - R.rx) * f; R.ry += (-0.1 - R.ry) * f; R.rz += (0 - R.rz) * f;
    L.x += (-0.2 - L.x) * f * 0.5; L.z += (-0.56 - L.z) * f * 0.5; L.rx += (0.3 - L.rx) * f * 0.5;
    R.x += (Math.random() - 0.5) * 0.007 * f; R.y += (Math.random() - 0.5) * 0.007 * f;
    // Fliegen: Arme nach unten außen, Handflächen zum Boden – sie drückt sich mit Strom nach oben
    for (const [F, s] of [[R, 1], [L, -1]]) { F.x += s * 0.06 * sw * (F === R ? 1 - f : 1); F.y -= 0.06 * sw; F.rz += s * 0.45 * sw; F.rx += 0.15 * sw * (F === R ? 1 - f : 1); }
    // Blitzsprung: beide Hände nach hinten gerissen, dann zurück
    if (this.sprungT < 0.35) { const d = glatt(0, 0.04, this.sprungT) * (1 - glatt(0.15, 0.35, this.sprungT)); for (const [F, s] of [[R, 1], [L, -1]]) { F.z += d * 0.16; F.y -= d * 0.06; F.x += s * d * 0.05; F.rx -= d * 0.5; } }
    // Donnerschlag (Teleport): beide Hände nach unten geschleudert
    if (this.donnerT < 0.5) { const d = glatt(0, 0.07, this.donnerT) * (1 - glatt(0.2, 0.5, this.donnerT)); for (const F of [R, L]) { F.y -= d * 0.2; F.rx += d * 0.8; F.z -= d * 0.1; } }
    const setze = (o, F) => { o.position.set(F.x, F.y, F.z); o.rotation.set(F.rx, F.ry, F.rz); };
    setze(this.handR, R); setze(this.handL, L);
    // Finger: locker gekrümmt; beim Feuern gespreizt und gestreckt, beim Fliegen halb offen
    const krumm = (h, a, spreiz) => h.userData.finger.forEach((fi, i) => { fi.rotation.x = -a; fi.rotation.y = -(i - 1.5) * spreiz; fi.userData.glied.rotation.x = -a * 0.9; });
    krumm(this.handR, 0.55 * (1 - f) * (1 - 0.5 * sw) + 0.05 + Math.sin(this.zeit * 1.7) * 0.03, 0.05 + 0.16 * f + 0.08 * sw);
    krumm(this.handL, 0.6 * (1 - 0.5 * sw) + Math.sin(this.zeit * 1.3 + 1) * 0.03, 0.05 + 0.08 * sw);
    // Adern, Kern und Spulen leuchten mit der Energie; die Spulen pulsieren zur Hand hin
    const e = Z.energie === undefined ? 1 : Z.energie;
    const stoss = (this.donnerT < 0.4 ? 1.5 : 0) + (this.sprungT < 0.3 ? 1.2 : 0);
    const puls = 0.55 + 0.45 * e + 0.35 * Math.sin(this.zeit * 9) * f + stoss;
    this.ader.color.setRGB(0.7 * puls, 0.5 * puls, 1.7 * puls);
    const tempo = 3 + 9 * f + 4 * sw;
    for (const sp of this.spulen) {
      const w = Math.max(0, Math.sin(this.zeit * tempo - sp.k * 1.6 + (sp.s > 0 ? 0 : 1.3)));
      const h = (0.25 + 0.75 * e) * (0.35 + 1.6 * w * w * (0.4 + f + sw * 0.6)) + stoss * 0.6;
      sp.m.color.setRGB(0.6 * h, 0.45 * h, 1.6 * h);
    }
    for (const h of [this.handR, this.handL]) h.userData.kern.rotation.y += dt * (1.5 + 8 * f);
    this.kugelGlanz.material.opacity = 0.2 + 0.8 * f;
    this.kugelGlanz.scale.setScalar(0.08 + 0.1 * f * (0.8 + Math.random() * 0.4));
    this.glanzL.material.opacity = 0.15 + 0.6 * sw;
    this.handLicht.position.copy(this.handR.position); this.handLicht.intensity = 0.3 + 1.8 * f * (0.7 + Math.random() * 0.6) + sw * 0.6;
    // Bögen neu würfeln – schnell, wie echtes Knistern
    this.boegenUhr -= dt;
    if (this.boegenUhr <= 0) { this.boegenUhr = 0.03 + Math.random() * 0.03; this._boegen(e, f, sw); }
    const B = this.handBlitz; B.leeren();
    for (const b of this.handBoegen) B.pfad(b.aeste, b.hell * (0.35 + Math.random() * 0.45));
    B.fertig();
  }

  // kleine Blitze an den Händen (Halter-Koordinaten)
  _boegen(e, f, sw) {
    this.volta.updateMatrixWorld(true);
    const inv = _m.copy(this.halter.matrixWorld).invert();
    const ort = (o) => o.getWorldPosition(V(0, 0, 0)).applyMatrix4(inv);
    const spitze = (h, i) => ort(h.userData.finger[i].userData.spitze);
    const aus = this.handBoegen = [];
    const bogen = (a, b, hell, breit = 0.0016, aeste = 0.25) => aus.push({ aeste: blitzPfad(a, b, { zack: 0.3, tiefe: 3, aeste, breit }), hell });
    const palmeR = ort(this.handR.userData.palme), palmeL = ort(this.handL.userData.palme);
    const fern = (p, weit, unten) => p.clone().add(_a.set((Math.random() - 0.5) * weit, -Math.random() * unten - 0.01, (Math.random() - 0.5) * weit));
    const ruhig = 0.25 + 0.55 * e;
    // rechte Hand: Fingerspitzen → Handfläche; beim Feuern dichter und heller
    for (let i = 0; i < 4; i++) if (Math.random() < ruhig * 0.45 + 0.6 * f) bogen(spitze(this.handR, i), palmeR, 0.8 + f);
    if (Math.random() < ruhig * 0.4 + 0.4 * f) bogen(ort(this.handR.userData.daumen.userData.spitze), palmeR, 0.8 + f);
    // zwischen benachbarten Fingern springen Funken über
    for (const h of [this.handR, this.handL]) if (Math.random() < ruhig * 0.5) { const i = Math.random() * 3 | 0; bogen(spitze(h, i), spitze(h, i + 1), 0.7); }
    // die Spulen am Unterarm entladen sich ab und zu in den Handrücken
    if (Math.random() < 0.15 + 0.35 * f + 0.3 * sw) { const h = Math.random() < 0.6 ? this.handR : this.handL; bogen(h.localToWorld(V(0, 0.07, 0.25)).applyMatrix4(inv), ort(h.userData.kern), 0.9); }
    // beim Feuern: zuckende Fransen aus der Handfläche nach vorn
    if (f > 0.4) for (let k = 0; k < 2; k++) if (Math.random() < 0.7) bogen(palmeR, palmeR.clone().add(_a.set((Math.random() - 0.5) * 0.18, (Math.random() - 0.6) * 0.12, -0.06 - Math.random() * 0.2)), 1.3, 0.004, 0.4);
    // beim Fliegen: Entladungen aus beiden Handflächen nach unten
    if (sw > 0.3) for (const p of [palmeR, palmeL]) if (Math.random() < 0.7 * sw) bogen(p, fern(p, 0.18, 0.3), 1.1, 0.0035, 0.4);
  }

  _weltSchritt(dt, kamera) {
    const W = this.weltBlitz; W.leeren();
    // Kettenblitz: alle paar Hundertstel ein neuer Kanal mit Ästen; der alte glimmt kurz nach (wie im Auge)
    this.strahlUhr -= dt;
    if (this.strahl && this.strahl.length) {
      if (this.strahlUhr <= 0 || !this.strahlAeste.length) {
        this.strahlUhr = 0.04 + Math.random() * 0.03;
        this.strahlAlt = this.strahlAeste;
        this.strahlAeste = this.strahl.map(([a, b], i) => {
          const L = a.distanceTo(b);
          return blitzPfad(a, b, { zack: i === 0 ? 0.09 : 0.13, tiefe: L > 14 ? 6 : L > 5 ? 5 : 4, aeste: i === 0 ? 0.3 : 0.4, breit: i === 0 ? 0.07 : 0.055 });
        });
      }
      const fl = 0.85 + Math.random() * 0.4;
      const dick = this.strahlStark ? 2 : 1;   // into a nailed robot: much stronger
      this.strahlAeste.forEach((p, i) => W.pfad(p, (i === 0 ? 1.15 : 0.95) * fl * (dick > 1 ? 1.3 : 1), dick));
      if (dick > 1) this.stabGlut = Math.max(this.stabGlut, 0.8);
      this.strahlAlt.forEach((p) => W.pfad(p, 0.22));
      const ende = this.strahl[this.strahl.length - 1][1];
      this.blitzLicht.position.copy(this.strahl[0][1]); this.blitzLicht.intensity = Math.max(this.blitzLicht.intensity, 26 + Math.random() * 34);
      if (Math.random() < 0.5) this.schuss.funkenWurf(ende, OBEN, 2, [0.75, 0.6, 1.0], 5);
    } else { this.strahlAeste = []; this.strahlAlt = []; }
    // Einschläge: heller erster Schlag, dann Nachschläge im gleichen Kanal, dazwischen fast dunkel
    for (let i = this.blitze.length - 1; i >= 0; i--) {
      const b = this.blitze[i]; b.rest -= dt;
      if (b.rest <= 0) { this.blitze.splice(i, 1); continue; }
      const t = b.dauer - b.rest;
      let h = 0.12;
      for (const s0 of b.schlaege) { const d = t - s0; if (d >= 0 && d < 0.06) h = Math.max(h, 1.6 * (1 - d / 0.06) + 0.25); }
      W.pfad(b.aeste, b.hell * h * (0.85 + Math.random() * 0.3));
      if (h > 1) this.blitzLicht.intensity = Math.max(this.blitzLicht.intensity, 40 * b.hell * h);
    }
    // Blitzableiter: fliegt hin, glüht, knistert zur Umgebung
    const g = this.stabBild;
    if (g.visible) {
      this.stabUhr -= dt; this.stabGlut = Math.max(0, this.stabGlut - dt * 1.5);
      if (this.stabWurf) {
        const w = this.stabWurf; w.t += dt / 0.14;
        if (w.t >= 1) { this.stabWurf = null; g.position.copy(w.nach); this.schuss.funkenWurf(w.nach, OBEN, 10, [0.75, 0.6, 1.0], 6); if (this.rauch) this.rauch.puff(w.nach.x, w.nach.y + 0.2, w.nach.z, 0.4, 1, 'staub'); }
        else { g.position.lerpVectors(w.von, w.nach, w.t); W.linie([w.von, g.position], 0.03, 0.5 * (1 - w.t)); }
      }
      const p = this.stabSpitzeOrt(_c);
      const puls = 0.8 + 0.2 * Math.sin(this.zeit * 11) + this.stabGlut * 1.5;
      this.stabSpitze.material.color.setRGB(1.6 * puls, 1.3 * puls, 3.2 * puls);
      this.stabGlanz.scale.setScalar(1.2 + 0.4 * Math.random() + this.stabGlut * 2);
      this.stabLicht.intensity = 4 + 3 * Math.random() + this.stabGlut * 30;
      if (this.stabUhr <= 0) {
        this.stabUhr = 0.05 + Math.random() * 0.12;
        this.stabFunken = [];
        const n = 1 + (Math.random() * (2 + this.stabGlut * 4) | 0);
        for (let k = 0; k < n; k++) this.stabFunken.push(blitzPfad(p, V(p.x + (Math.random() - 0.5) * 1.6, p.y + (Math.random() - 0.4) * 1.2, p.z + (Math.random() - 0.5) * 1.6), { zack: 0.3, tiefe: 3, aeste: 0.3, breit: 0.02 }));
      }
      for (const f of this.stabFunken || []) W.pfad(f, 0.6 + Math.random() * 0.5);
    }
    // Gewitterwolke: wächst auf, folgt ihr, wetterleuchtet; bei jedem Einschlag blitzt sie innen hell auf
    const wz = this.wolkeZiel;
    this.wolkeAn += ((wz ? 1 : 0) - this.wolkeAn) * Math.min(1, (wz ? 2.5 : 1.5) * dt);
    const wb = this.wolkeBild;
    wb.visible = this.wolkeAn > 0.01;
    if (wb.visible) {
      if (wz) { if (!this.wolkeDa) wb.position.set(wz.x, wz.y, wz.z); else wb.position.lerp(_a.set(wz.x, wz.y, wz.z), Math.min(1, 2.5 * dt)); }
      this.wolkeDa = !!wz;
      this.wolkeBlitz = Math.max(0, this.wolkeBlitz - dt * 4);
      const leuchten = Math.random() < 0.04 ? 0.6 : 0;
      const hell = Math.max(this.wolkeBlitz, leuchten);
      for (const sp of this.wolkeBallen) {
        sp.userData.w += dt * 0.4; sp.material.rotation = sp.userData.w * 0.2;
        sp.material.opacity = Math.min(0.92, this.wolkeAn * 0.95);
        const c = 0.17 + hell * (0.7 + Math.random() * 0.5);
        sp.material.color.setRGB(c * 0.95, c * 0.9, c * 1.25);
      }
      wb.rotation.y += dt * 0.15;
      this.wolkeLicht.intensity = hell * 120;
      if (Math.random() < 0.06 * this.wolkeAn) {   // Wolke-zu-Wolke-Blitze, die nicht einschlagen
        const a = V((Math.random() - 0.5) * 9, -0.5, (Math.random() - 0.5) * 9).add(wb.position), b = V((Math.random() - 0.5) * 9, -1, (Math.random() - 0.5) * 9).add(wb.position);
        this.blitze.push({ aeste: blitzPfad(a, b, { zack: 0.2, tiefe: 5, aeste: 0.5, breit: 0.05 }), rest: 0.12, dauer: 0.12, hell: 0.6, schlaege: [0] });
      }
    } else this.wolkeDa = false;
    W.fertig();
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
