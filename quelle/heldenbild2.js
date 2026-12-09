// Wie die vier neuen Helden aussehen und was ihre Kräfte in der Welt zeigen:
//   Haken    – Schrotflinte, linker Arm mit Hakenwerfer, Kette zum Anker, Kettenwirbel
//   Frost    – Eishandschuhe, Froststrahl, Eiszapfen, Eisbahn, Eiswand, Schneesturm
//   Kurbel   – Nietenwerfer, Drohne, Geschütz, Minen, Kanonen des Kampfanzugs
//   Schatten – Präzisionsgewehr, Trugbild, lange Leuchtspur
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bolzenNetz } from './schuss.js';
import { FROST, KURBEL } from './helden2.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const _a = V(), _b = V(), _c = V(), _d = V(), _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V(), _col = new THREE.Color();
const glatt = (a, b, t) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const leucht = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), toneMapped: false });
const metall = (farbe, m = 0.8, rau = 0.35) => new THREE.MeshStandardMaterial({ color: farbe, metalness: m, roughness: rau });

// Ein Teil an eine Gruppe hängen
function teil(g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m;
}
const rohr = (r, l, n = 12) => { const c = new THREE.CylinderGeometry(r, r, l, n, 1); c.rotateX(Math.PI / 2); return c; };   // Zylinder entlang z
const kiste = (b, h, t, r = 0.01) => new RoundedBoxGeometry(b, h, t, 2, Math.min(r, b / 2.2, h / 2.2, t / 2.2));

// Handschuh am Griff, Unterarm nach hinten unten
function hand(g, stoff, x, y, z, seite = 1) {
  const h = new THREE.Group(); h.position.set(x, y, z); g.add(h);
  teil(h, kiste(0.07, 0.075, 0.085, 0.022), stoff, 0, 0, 0);
  for (let i = 0; i < 4; i++) teil(h, kiste(0.068, 0.017, 0.03, 0.008), stoff, 0, 0.026 - i * 0.019, -0.045);
  teil(h, kiste(0.024, 0.03, 0.06, 0.01), stoff, -seite * 0.04, 0.02, -0.02, 0, seite * 0.4, 0);
  const arm = new THREE.CylinderGeometry(0.036, 0.05, 0.42, 10); arm.rotateX(Math.PI / 2);
  teil(h, arm, stoff, seite * 0.035, -0.06, 0.24, -0.22, seite * 0.14, 0);
  return h;
}

function eisGeometrie() {
  // Kasten mit gebrochenen Flächen und Zacken obenauf (Einheitsgröße, Fuß bei y = 0)
  const g = new THREE.BoxGeometry(1, 1, 1, 9, 5, 2).toNonIndexed(); g.translate(0, 0.5, 0);
  const p = g.attributes.position, zufall = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const r = zufall(x, y, z), r2 = zufall(z, x, y);
    if (y > 0.99) y += -0.22 + 0.34 * zufall(Math.round(x * 9), 0, 0) + (Math.abs(z) < 0.1 ? 0.1 : 0);
    else if (y > 0.01) { x += (r - 0.5) * 0.03; z += (r2 - 0.5) * 0.5 * (1 - y * 0.5); }
    else z *= 1.5;
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

export class Heldenbild2 {
  constructor(schuss, scene, heldenbild) {
    this.schuss = schuss; this.scene = scene; this.hb = heldenbild;
    this.id = 'funke'; this.zeit = 0;
    this.waffe = new THREE.Group(); schuss.gelenk.add(this.waffe);      // wippt und stößt mit dem Gelenk der Waffe
    this.nah = new THREE.Group(); schuss.halter.add(this.nah);          // fest vor der Kamera (Arme, Drohne, Kanonen)
    this.standard = { muendung: schuss.muendung, blitz: schuss.blitz.material.color.clone(), licht: schuss.blitzLicht.color.clone(), welt: schuss.weltBlitz.color.clone() };
    this.stoff = new THREE.MeshStandardMaterial({ color: 0x17191e, roughness: 0.78, metalness: 0.1 });
    this.dunkel = metall(0x23262c, 0.8, 0.36); this.stahl = metall(0x8d939c, 0.92, 0.24);
    this.muend = {}; this.gruppen = {};
    this._haken(); this._frost(); this._kurbel(); this._schatten(); this._welt();
    for (const g of [this.waffe, this.nah]) g.traverse((o) => { o.frustumCulled = false; o.castShadow = false; });
    this.kickT = 9; this.kickSeite = 0; this.kurz = null; this.turmBlitz = 0; this.ringUhr = 0;
    this.setze('funke');
  }

  // ---------- Haken: Schrotflinte + Hakenwerfer am linken Arm
  _haken() {
    const g = this.gruppen.haken = new THREE.Group(); this.waffe.add(g);
    const gelb = metall(0xe0b022, 0.55, 0.4), glut = this.hakenGlut = leucht(1.6, 1.1, 0.25), holz = new THREE.MeshStandardMaterial({ color: 0x4a2f1c, roughness: 0.6, metalness: 0.05 });
    for (const x of [-0.0175, 0.0175]) { teil(g, rohr(0.0165, 0.48), this.stahl, x, 0.047, -0.29); teil(g, rohr(0.0125, 0.01), leucht(0.02, 0.02, 0.02), x, 0.047, -0.531); }
    teil(g, kiste(0.078, 0.024, 0.03, 0.006), this.dunkel, 0, 0.047, -0.47);
    teil(g, kiste(0.078, 0.024, 0.02, 0.006), gelb, 0, 0.047, -0.36);
    teil(g, kiste(0.064, 0.088, 0.21, 0.014), this.dunkel, 0, 0.03, -0.01);
    teil(g, kiste(0.009, 0.004, 0.17, 0.002), glut, 0, 0.0765, -0.02);
    this.pumpe = teil(g, kiste(0.072, 0.05, 0.17, 0.016), holz, 0, 0.002, -0.23);
    for (let i = 0; i < 4; i++) teil(this.pumpe, kiste(0.074, 0.006, 0.012, 0.002), this.dunkel, 0, 0, -0.06 + i * 0.04);
    teil(g, kiste(0.042, 0.105, 0.05, 0.012), holz, 0, -0.05, 0.065, 0.32);
    teil(g, kiste(0.046, 0.075, 0.24, 0.016), holz, 0, 0.0, 0.215, -0.13);
    for (let i = 0; i < 3; i++) { const p = teil(g, rohr(0.0095, 0.05, 8), gelb, -0.037, 0.05 - i * 0.024, -0.02); p.rotation.x = 0.0; }
    hand(g, this.stoff, 0.004, -0.055, 0.075);
    this.muend.haken = new THREE.Object3D(); this.muend.haken.position.set(0, 0.047, -0.56); g.add(this.muend.haken);
    // linker Arm mit Werfer
    const a = this.hakenArm = new THREE.Group(); this.nah.add(a);
    const arm = new THREE.CylinderGeometry(0.043, 0.055, 0.44, 10); arm.rotateX(Math.PI / 2);
    teil(a, arm, this.stoff, 0, 0, 0.24);
    teil(a, kiste(0.1, 0.085, 0.16, 0.02), this.dunkel, 0, 0.005, 0.1);
    for (const z of [0.05, 0.15]) teil(a, kiste(0.104, 0.089, 0.018, 0.004), gelb, 0, 0.005, z);
    teil(a, rohr(0.027, 0.15, 10), this.stahl, 0, 0.062, 0.06);
    const spule = teil(a, new THREE.TorusGeometry(0.034, 0.008, 6, 18), glut, 0, 0.062, 0.135);
    spule.userData.dreh = true; this.spule = spule;
    teil(a, kiste(0.085, 0.05, 0.09, 0.02), this.stoff, 0, -0.012, -0.03);
    const kopf = this.hakenKopf = new THREE.Group(); kopf.position.set(0, 0.062, -0.03); a.add(kopf);
    const spitze = new THREE.ConeGeometry(0.016, 0.06, 8); spitze.rotateX(-Math.PI / 2);
    teil(kopf, spitze, this.stahl, 0, 0, -0.03);
    for (let i = 0; i < 3; i++) { const w = i / 3 * 6.283, k = teil(kopf, kiste(0.008, 0.05, 0.012, 0.003), this.stahl, Math.cos(w) * 0.026, Math.sin(w) * 0.026, -0.012); k.rotation.z = w - Math.PI / 2; k.rotation.y = 0; k.rotateX(0.5); }
    this.hakenAn = 0;
  }

  // ---------- Frost: zwei Eishandschuhe
  _frost() {
    const g = this.gruppen.frost = new THREE.Group(); this.nah.add(g);
    const haut = metall(0x1c3040, 0.55, 0.4), platte = metall(0x5b8aa4, 0.8, 0.22);
    this.eisStoff = new THREE.MeshStandardMaterial({ color: 0xc6ecff, emissive: 0x2f8fc4, emissiveIntensity: 0.6, roughness: 0.1, metalness: 0.05, flatShading: true });
    this.eisGlut = leucht(0.9, 1.6, 2.2);
    const handschuh = (s) => {
      const h = new THREE.Group(); g.add(h);
      const arm = new THREE.CylinderGeometry(0.048, 0.062, 0.44, 12); arm.rotateX(Math.PI / 2);
      teil(h, arm, haut, 0, 0, 0.27);
      teil(h, kiste(0.08, 0.03, 0.26, 0.012), platte, 0, 0.05, 0.25);
      // Kristalle wachsen aus dem Unterarm
      [[0.0, 0.075, 0.2, 0.038, 1.9], [s * 0.025, 0.07, 0.3, 0.03, 1.6], [-s * 0.02, 0.068, 0.11, 0.026, 1.5]].forEach(([x, y, z, r, l], i) => {
        const k = teil(h, new THREE.OctahedronGeometry(r, 0), this.eisStoff, x, y, z, 0.5 + i * 0.3, i * 0.9, s * 0.35);
        k.scale.set(0.8, l, 0.8);
      });
      teil(h, new THREE.TorusGeometry(0.058, 0.004, 6, 22), this.eisGlut, 0, 0, 0.055);
      teil(h, kiste(0.094, 0.036, 0.1, 0.014), haut, 0, 0, -0.015);
      const finger = [];
      for (let i = 0; i < 4; i++) {
        const f = new THREE.Group(); f.position.set(-0.033 + i * 0.022, 0, -0.065); h.add(f);
        const m = teil(f, new THREE.CapsuleGeometry(0.0105, 0.05, 3, 6), haut, 0, 0, -0.03, Math.PI / 2);
        const sp = teil(f, new THREE.ConeGeometry(0.009, 0.03, 5), this.eisStoff, 0, 0, -0.07, -Math.PI / 2);
        finger.push(f);
      }
      const d = new THREE.Group(); d.position.set(-s * 0.05, -0.008, -0.01); d.rotation.y = s * 0.9; h.add(d);
      teil(d, new THREE.CapsuleGeometry(0.012, 0.04, 3, 6), haut, 0, 0, -0.025, Math.PI / 2);
      h.userData.finger = finger;
      return h;
    };
    this.frostR = handschuh(1); this.frostL = handschuh(-1);
    this.kristall = teil(this.frostR, new THREE.OctahedronGeometry(0.022, 0), this.eisGlut, 0, -0.045, -0.03);
    this.muend.frost = new THREE.Object3D(); this.muend.frost.position.set(0, -0.06, -0.05); this.frostR.add(this.muend.frost);
    this.frostLicht = new THREE.PointLight(0x7fdcff, 0, 1.6, 1.4); g.add(this.frostLicht);
    this.strahlAn = 0; this.zapfenT = 9; this.wandT = 9;
  }

  // ---------- Kurbel: Nietenwerfer, Drohne, Kanonen des Kampfanzugs
  _kurbel() {
    const g = this.gruppen.kurbel = new THREE.Group(); this.waffe.add(g);
    const lack = metall(0xc4472b, 0.45, 0.42), glut = this.kurbelGlut = leucht(1.8, 0.75, 0.2), gelb = metall(0xe7b320, 0.4, 0.5);
    teil(g, kiste(0.076, 0.1, 0.32, 0.018), lack, 0, 0.03, -0.07);
    teil(g, kiste(0.03, 0.016, 0.3, 0.005), this.dunkel, 0, 0.088, -0.07);
    teil(g, kiste(0.08, 0.03, 0.06, 0.008), gelb, 0, 0.05, 0.06);
    teil(g, rohr(0.031, 0.14, 12), this.stahl, 0, 0.04, -0.29);
    for (let i = 0; i < 3; i++) teil(g, new THREE.TorusGeometry(0.032, 0.005, 6, 16), this.dunkel, 0, 0.04, -0.25 - i * 0.04);
    teil(g, rohr(0.019, 0.1, 10), this.dunkel, 0, 0.04, -0.4);
    const tr = this.trommel = new THREE.Group(); tr.position.set(0, -0.04, -0.1); g.add(tr);
    const tg = new THREE.CylinderGeometry(0.056, 0.056, 0.052, 16); tg.rotateZ(Math.PI / 2);
    teil(tr, tg, this.dunkel);
    for (let i = 0; i < 6; i++) { const w = i / 6 * 6.283; teil(tr, new THREE.SphereGeometry(0.008, 6, 6), this.stahl, 0.028, Math.cos(w) * 0.036, Math.sin(w) * 0.036); teil(tr, new THREE.SphereGeometry(0.008, 6, 6), this.stahl, -0.028, Math.cos(w) * 0.036, Math.sin(w) * 0.036); }
    for (const x of [-0.039, 0.039]) for (let i = 0; i < 4; i++) teil(g, new THREE.SphereGeometry(0.006, 6, 6), this.stahl, x, 0.065, -0.2 + i * 0.075);
    const uhr = teil(g, new THREE.CircleGeometry(0.02, 16), glut, -0.0395, 0.035, 0.03, 0, -Math.PI / 2);
    teil(g, new THREE.RingGeometry(0.021, 0.026, 16), this.stahl, -0.0398, 0.035, 0.03, 0, -Math.PI / 2);
    teil(g, kiste(0.042, 0.1, 0.05, 0.012), this.dunkel, 0, -0.05, 0.07, 0.3);
    teil(g, kiste(0.05, 0.07, 0.1, 0.014), this.dunkel, 0, 0.02, 0.14);
    hand(g, this.stoff, 0.004, -0.055, 0.08);
    this.muend.kurbel = new THREE.Object3D(); this.muend.kurbel.position.set(0, 0.04, -0.47); g.add(this.muend.kurbel);
    // Drohne oben links
    const d = this.drohne = new THREE.Group(); this.nah.add(d);
    teil(d, new THREE.SphereGeometry(0.035, 12, 10), lack);
    teil(d, new THREE.TorusGeometry(0.05, 0.006, 6, 20), this.stahl, 0, 0, 0, Math.PI / 2);
    this.drohnenAuge = teil(d, new THREE.SphereGeometry(0.013, 8, 8), leucht(0.4, 2.0, 0.8), 0, -0.005, -0.031);
    this.rotoren = [-1, 1].map((s) => { const r = teil(d, kiste(0.09, 0.003, 0.012, 0.001), this.dunkel, s * 0.062, 0.03, 0); teil(d, rohr(0.004, 0.03, 6), this.stahl, s * 0.062, 0.015, 0, Math.PI / 2); return r; });
    this.drohnenLicht = new THREE.PointLight(0x58ff9a, 0, 1.2, 1.5); d.add(this.drohnenLicht);
    // Kampfanzug: zwei Kanonen
    const mech = this.gruppen.mech = new THREE.Group(); this.nah.add(mech);
    this.kanonen = [-1, 1].map((s) => {
      const k = new THREE.Group(); mech.add(k);
      teil(k, kiste(0.17, 0.17, 0.4, 0.03), lack, 0, 0, 0.05);
      teil(k, rohr(0.052, 0.36, 14), this.dunkel, 0, 0.01, -0.3);
      teil(k, rohr(0.062, 0.05, 14), this.stahl, 0, 0.01, -0.47);
      teil(k, new THREE.TorusGeometry(0.045, 0.007, 6, 18), glut, 0, 0.01, -0.5);
      for (let i = 0; i < 4; i++) teil(k, kiste(0.03, 0.004, 0.2, 0.001), i % 2 ? this.dunkel : gelb, -0.06 + i * 0.04, 0.087, 0.05, 0, 0.5, 0);
      teil(k, rohr(0.018, 0.3, 8), this.stahl, -s * 0.07, -0.07, -0.05);
      teil(k, kiste(0.06, 0.03, 0.03, 0.004), glut, -s * 0.03, 0.04, -0.152);
      const m = new THREE.Object3D(); m.position.set(0, 0.01, -0.52); k.add(m);
      k.userData = { s, kick: 0, muend: m };
      return k;
    });
  }

  // ---------- Schatten: Präzisionsgewehr
  _schatten() {
    const g = this.gruppen.schatten = new THREE.Group(); this.waffe.add(g);
    const M = this.schattenStoffe = {
      dunkel: new THREE.MeshStandardMaterial({ color: 0x191c22, metalness: 0.75, roughness: 0.32, transparent: true }),
      stahl: new THREE.MeshStandardMaterial({ color: 0x6f7a84, metalness: 0.9, roughness: 0.22, transparent: true }),
      stoff: new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.8, metalness: 0.1, transparent: true }),
      glut: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.0, 1.0), toneMapped: false, transparent: true }),
    };
    teil(g, rohr(0.0105, 0.64, 10), M.stahl, 0, 0.05, -0.47);
    teil(g, rohr(0.02, 0.11, 12), M.dunkel, 0, 0.05, -0.8);
    for (let i = 0; i < 3; i++) teil(g, kiste(0.044, 0.006, 0.012, 0.002), M.stahl, 0, 0.05, -0.77 - i * 0.03);
    teil(g, kiste(0.042, 0.048, 0.32, 0.012), M.dunkel, 0, 0.045, -0.2);
    for (const x of [-0.0215, 0.0215]) teil(g, kiste(0.002, 0.005, 0.26, 0.001), M.glut, x, 0.05, -0.2);
    teil(g, kiste(0.046, 0.072, 0.2, 0.012), M.dunkel, 0, 0.034, 0.04);
    teil(g, rohr(0.023, 0.2, 14), M.dunkel, 0, 0.108, -0.01);
    teil(g, rohr(0.029, 0.05, 14), M.dunkel, 0, 0.108, -0.13);
    teil(g, rohr(0.027, 0.03, 14), M.dunkel, 0, 0.108, 0.1);
    teil(g, new THREE.CircleGeometry(0.024, 16), M.glut, 0, 0.108, 0.1151);
    for (const z of [-0.07, 0.05]) teil(g, kiste(0.02, 0.03, 0.02, 0.004), M.stahl, 0, 0.082, z);
    teil(g, kiste(0.03, 0.075, 0.048, 0.008), M.stahl, 0, -0.035, -0.02, 0.12);
    teil(g, kiste(0.04, 0.1, 0.046, 0.012), M.dunkel, 0, -0.05, 0.085, 0.3);
    teil(g, kiste(0.028, 0.028, 0.24, 0.008), M.stahl, 0, 0.045, 0.25);
    teil(g, kiste(0.036, 0.1, 0.03, 0.008), M.dunkel, 0, 0.02, 0.365);
    teil(g, kiste(0.012, 0.012, 0.2, 0.004), M.stahl, 0, -0.012, 0.27, 0.22);
    const h = hand(g, M.stoff, 0.004, -0.058, 0.095);
    this.muend.schatten = new THREE.Object3D(); this.muend.schatten.position.set(0, 0.05, -0.87); g.add(this.muend.schatten);
    this.tarnAn = 0; this.zoomAn = 0;
  }

  // ---------- Effekte und Bauten in der Welt
  _welt() {
    const sc = this.scene;
    this.netze = { gelb: bolzenNetz(64, [1.0, 0.72, 0.22], 0.5), eis: bolzenNetz(120, [0.45, 0.85, 1.0], 0.9), rot: bolzenNetz(48, [1.0, 0.45, 0.14], 0.7), gruen: bolzenNetz(24, [0.35, 1.0, 0.6], 0.9) };
    this.kette = bolzenNetz(110, [1.0, 0.8, 0.32], 0.34);
    for (const n of [...Object.values(this.netze), this.kette]) sc.add(n.netz);
    this.spuren = [];        // { a, b, rest, dauer, stark, art }
    this.licht = new THREE.PointLight(0x8fe4ff, 0, 22, 1.6); sc.add(this.licht);

    // Geschütz
    const lack = metall(0xc4472b, 0.45, 0.42);
    const t = this.turm = new THREE.Group(); t.visible = false; sc.add(t);
    for (let i = 0; i < 3; i++) { const w = i / 3 * 6.283 + 0.5, bein = teil(t, kiste(0.09, 0.09, 0.85, 0.02), this.dunkel, Math.cos(w) * 0.34, 0.26, Math.sin(w) * 0.34); bein.rotation.order = 'YXZ'; bein.rotation.set(0.62, Math.PI / 2 - w, 0); }
    teil(t, new THREE.CylinderGeometry(0.1, 0.14, 0.75, 10), this.stahl, 0, 0.72, 0);
    const kopf = this.turmKopf = new THREE.Group(); kopf.position.y = 1.2; t.add(kopf);
    teil(kopf, kiste(0.5, 0.36, 0.62, 0.06), lack, 0, 0.06, 0.05);
    teil(kopf, kiste(0.54, 0.08, 0.3, 0.02), metall(0xe7b320, 0.4, 0.5), 0, 0.26, 0.1);
    for (const x of [-0.13, 0.13]) { teil(kopf, rohr(0.045, 0.7, 10), this.dunkel, x, 0.06, -0.55); teil(kopf, rohr(0.058, 0.08, 10), this.stahl, x, 0.06, -0.88); }
    this.turmAuge = teil(kopf, new THREE.SphereGeometry(0.07, 10, 8), leucht(2.2, 0.6, 0.15), 0, 0.2, -0.27);
    this.turmFlamme = teil(kopf, new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.6, 0.5), toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0.06, -0.98);
    t.traverse((o) => { if (o.isMesh && o !== this.turmFlamme) o.castShadow = true; });

    // Minen
    this.minen = [];
    for (let i = 0; i < KURBEL.mine.max; i++) {
      const m = new THREE.Group(); m.visible = false; sc.add(m);
      teil(m, new THREE.CylinderGeometry(0.3, 0.36, 0.1, 12), this.dunkel, 0, 0.05, 0).castShadow = true;
      teil(m, new THREE.TorusGeometry(0.3, 0.025, 6, 16), lack, 0, 0.1, 0, Math.PI / 2);
      const auge = teil(m, new THREE.SphereGeometry(0.09, 10, 8), leucht(2.4, 0.4, 0.1), 0, 0.12, 0);
      this.minen.push({ m, auge });
    }

    // Eiswände
    const eg = eisGeometrie();
    this.waende = [];
    for (let i = 0; i < 4; i++) {
      const mat = new THREE.MeshStandardMaterial({ color: 0xbfe9ff, emissive: 0x2a86b8, emissiveIntensity: 0.5, roughness: 0.1, metalness: 0, transparent: true, opacity: 0.82, flatShading: true });
      const m = new THREE.Mesh(eg, mat); m.visible = false; m.castShadow = true; sc.add(m);
      this.waende.push({ m, nr: 0 });
    }

    // Trugbild
    const holo = this.holoStoff = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 1.5, 0.8), toneMapped: false, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
    const k = this.koeder = new THREE.Group(); k.visible = false; sc.add(k);
    teil(k, new THREE.CapsuleGeometry(0.21, 0.5, 4, 10), holo, 0, 1.15, 0);
    teil(k, new THREE.SphereGeometry(0.15, 12, 10), holo, 0, 1.72, 0);
    for (const s of [-1, 1]) { teil(k, new THREE.CapsuleGeometry(0.075, 0.6, 3, 8), holo, s * 0.11, 0.42, 0); teil(k, new THREE.CapsuleGeometry(0.06, 0.5, 3, 8), holo, s * 0.3, 1.18, -0.05, 0.3, 0, s * 0.18); }
    teil(k, rohr(0.02, 0.9, 6), holo, 0.18, 1.25, -0.4);
    this.koederRing = teil(k, new THREE.RingGeometry(0.5, 0.58, 28), holo, 0, 0.06, 0, -Math.PI / 2);

    // Eisbahn: Platten auf dem Boden, die verblassen
    const N = 44;
    const pg = new THREE.PlaneGeometry(1.5, 1.1); pg.rotateX(-Math.PI / 2);
    this.bahn = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), N);
    this.bahn.frustumCulled = false; this.bahn.renderOrder = 3;
    this.bahnTeile = [];
    for (let i = 0; i < N; i++) { this.bahn.setMatrixAt(i, _m4.makeScale(0, 0, 0)); this.bahn.setColorAt(i, _col.setRGB(0, 0, 0)); this.bahnTeile.push({ rest: 0, x: 0, y: 0, z: 0, gier: 0 }); }
    this.bahnNr = 0; sc.add(this.bahn);
  }

  setze(id) {
    this.id = id;
    const neu = id === 'haken' || id === 'frost' || id === 'kurbel' || id === 'schatten';
    for (const n of ['haken', 'frost', 'kurbel', 'schatten']) this.gruppen[n].visible = n === id;
    this.hakenArm.visible = id === 'haken'; this.drohne.visible = id === 'kurbel'; this.gruppen.mech.visible = false;
    const S = this.schuss, st = this.standard;
    S.muendung = neu ? this.muend[id] : st.muendung;
    if (!neu) { S.blitz.material.color.copy(st.blitz); S.blitzLicht.color.copy(st.licht); S.weltBlitz.color.copy(st.welt); }
    this.leise();
  }
  leise() { this.spuren.length = 0; this.kurz = null; this.strahlAn = 0; }

  // ---------- Auslöser
  // Leuchtspur von a nach b; art: 'gelb' | 'eis' | 'rot' | 'gruen'
  spur(a, b, art, dauer = 0.08, stark = 1) {
    this.spuren.push({ a: a.clone(), b: b.clone(), rest: dauer, dauer, stark, art });
    if (this.spuren.length > 90) this.spuren.shift();
  }
  // Rückstoß und Mündungsfeuer in der Farbe des Helden; seite: Kanone links (−1) oder rechts (1)
  kick(stark, farbe, seite = 0) {
    const S = this.schuss;
    S.tritt = Math.min(1.35, stark); S.blitzAn = Math.min(1, 0.6 + stark * 0.3); S.blitzDreh = Math.random() * 6.28;
    S.blitz.material.color.setRGB(farbe[0], farbe[1], farbe[2]); S.blitzLicht.color.setRGB(farbe[0], farbe[1], farbe[2]); S.weltBlitz.color.setRGB(farbe[0], farbe[1], farbe[2]);
    this.kickT = 0; this.kickSeite = seite;
    if (seite) { const k = this.kanonen[seite < 0 ? 0 : 1]; k.userData.kick = 1; S.muendung = k.userData.muend; S.tritt = 0; }
    if (this.id === 'frost') this.zapfenT = 0;
  }
  // Wo der Schuss die Waffe verlässt (Welt)
  muendung(kamera, ziel, seite = 0) {
    const id = this.id;
    if (seite) ziel.set(seite * 0.34, -0.2, -1.0);
    else if (id === 'haken') ziel.set(0.17, -0.14, -1.0);
    else if (id === 'frost') ziel.set(0.17, -0.15, -0.72);
    else if (id === 'kurbel') ziel.set(0.17, -0.15, -0.92);
    else ziel.set(this.zoomAn > 0.5 ? 0 : 0.17, this.zoomAn > 0.5 ? -0.06 : -0.14, -1.25);
    return ziel.applyQuaternion(kamera.quaternion).add(kamera.position);
  }
  // Kette fliegt ins Leere und schnellt zurück
  ketteKurz(ziel) { this.kurz = { ziel: ziel.clone(), t: 0, dauer: 0.3 }; }
  eisSpur(x, y, z, gier) {
    const p = this.bahnTeile[this.bahnNr]; this.bahnNr = (this.bahnNr + 1) % this.bahnTeile.length;
    p.rest = 2.4; p.x = x; p.y = y + 0.04; p.z = z; p.gier = gier + (Math.random() - 0.5) * 0.5;
  }
  turmFeuer() { this.turmBlitz = 1; }

  // Z: Zustand aus kraefte.js (haken, frost, kurbel, schatten, bauten, anker, zugRob, wirbel, sturm, mech, flickt …)
  schritt(dt, kamera, spieler, Z) {
    this.zeit += dt; this.kickT += dt;
    const id = this.id, t = this.zeit, k = spieler.k;
    const hand = _a.set(-0.2, -0.16, -0.62).applyQuaternion(kamera.quaternion).add(kamera.position);   // linke Hand in der Welt

    if (id === 'haken') {
      // Pumpe repetiert nach dem Schuss
      const p = this.kickT < 0.5 ? glatt(0.12, 0.26, this.kickT) * (1 - glatt(0.3, 0.46, this.kickT)) : 0;
      this.pumpe.position.z = -0.23 + p * 0.075;
      const aus = Z.anker || Z.zugRob || this.kurz ? 1 : 0;
      this.hakenAn += (aus - this.hakenAn) * Math.min(1, 16 * dt);
      const a = this.hakenAn, gang = Math.min(1, spieler.tempo / 5);
      this.hakenArm.position.set(-0.25 + a * 0.05, -0.21 + a * 0.07 + Math.abs(Math.cos(spieler.schritt_)) * 0.012 * gang, -0.4 - a * 0.12);
      this.hakenArm.rotation.set(0.1 + a * 0.12, 0.22 - a * 0.2, -0.12);
      this.hakenKopf.visible = a < 0.3;
      this.spule.rotation.z += dt * (aus ? 30 : 1.5);
      this.hakenGlut.color.setRGB(1.6 + (Z.wirbel ? 1.2 : 0), 1.1, 0.25);
    }
    if (id === 'frost') {
      const F = Z.frost, gang = Math.min(1, spieler.tempo / 5), ph = spieler.schritt_;
      this.strahlAn += ((F.strahlt ? 1 : 0) - this.strahlAn) * Math.min(1, 16 * dt);
      this.zapfenT += dt;
      const f = this.strahlAn, wipp = Math.sin(ph) * 0.012 * gang, hub = Math.abs(Math.cos(ph)) * 0.01 * gang;
      const R = { x: 0.2 + wipp, y: -0.135 + hub, z: -0.42, rx: 0.25, ry: -0.25, rz: 0.2 }, L = { x: -0.2 + wipp, y: -0.15 + hub, z: -0.4, rx: 0.3, ry: 0.3, rz: -0.25 };
      R.y += Math.sin(t * 2) * 0.006; L.y -= Math.sin(t * 2) * 0.006;
      // Strahl: rechte Hand weit vor, Handfläche nach vorn
      R.x += (0.14 - R.x) * f; R.y += (-0.12 - R.y) * f; R.z += (-0.56 - R.z) * f; R.rx += (-1.3 - R.rx) * f; R.rz += (0 - R.rz) * f;
      R.x += (Math.random() - 0.5) * 0.004 * f; R.y += (Math.random() - 0.5) * 0.004 * f;
      // Eiszapfen: linke Hand schnellt vor
      if (this.zapfenT < 0.4) { const z = glatt(0, 0.06, this.zapfenT) * (1 - glatt(0.15, 0.4, this.zapfenT)); L.z -= z * 0.2; L.y += z * 0.07; L.x += z * 0.08; L.rx -= z * 1.3; }
      if (F.rutscht > 0) { for (const [H, s] of [[R, 1], [L, -1]]) { H.x += s * 0.05 * (H === R ? 1 - f : 1); H.y -= 0.05; H.rz += s * 0.4; } }
      const setze = (o, H) => { o.position.set(H.x, H.y, H.z); o.rotation.set(H.rx, H.ry, H.rz); };
      setze(this.frostR, R); setze(this.frostL, L);
      this.frostR.userData.finger.forEach((fi, i) => { fi.rotation.x = 0.75 * (1 - f) + 0.1; fi.rotation.y = (i - 1.5) * 0.14 * f; });
      this.frostL.userData.finger.forEach((fi) => { fi.rotation.x = this.zapfenT < 0.3 ? 0.1 : 0.8; });
      const e = F.energie / FROST.max, puls = 0.5 + 0.5 * e + f * (0.5 + 0.3 * Math.sin(t * 22)) + (Z.sturm ? 1 : 0);
      this.eisGlut.color.setRGB(0.9 * puls, 1.6 * puls, 2.2 * puls);
      this.eisStoff.emissiveIntensity = 0.35 + 0.5 * e + f * 0.8;
      this.kristall.rotation.y += dt * (2 + f * 14); this.kristall.scale.setScalar(0.8 + 0.6 * f);
      this.frostLicht.position.copy(this.frostR.position); this.frostLicht.intensity = 0.4 + 1.8 * f;
    }
    if (id === 'kurbel') {
      const mech = !!Z.mech;
      this.gruppen.kurbel.visible = !mech; this.gruppen.mech.visible = mech;
      if (!mech) this.schuss.muendung = this.muend.kurbel;
      if (this.kickT < 0.12) this.trommel.rotation.x -= dt * 26;
      // Drohne schwebt links oben; leuchtet grün, wenn sie flickt
      const d = this.drohne;
      d.position.set(-0.36 + Math.sin(t * 0.9) * 0.02, 0.15 + Math.sin(t * 1.7) * 0.015 - (Z.flickt ? 0.05 : 0), -0.8);
      d.rotation.set(0.1, 0.5 + Math.sin(t * 0.6) * 0.2, Math.sin(t * 1.3) * 0.08);
      this.rotoren.forEach((r, i) => { r.rotation.y += dt * 60 * (i ? 1 : -1); });
      this.drohnenLicht.intensity = Z.flickt ? 1.2 + 0.5 * Math.sin(t * 12) : 0.15;
      this.drohnenAuge.material.color.setRGB(Z.flickt ? 0.6 : 0.3, Z.flickt ? 3 : 1.2, Z.flickt ? 1.2 : 0.6);
      d.visible = !mech;
      for (const kn of this.kanonen) {
        const u = kn.userData; u.kick = Math.max(0, u.kick - dt * 9);
        const gang = Math.min(1, spieler.tempo / 5), tritt = Math.abs(Math.cos(spieler.schritt_ * 0.6 + (u.s > 0 ? 0 : 1.57))) * 0.03 * gang;
        kn.position.set(u.s * 0.37, -0.25 - tritt, -0.42 + u.kick * u.kick * 0.1);
        kn.rotation.set(u.kick * 0.06, -u.s * 0.07, u.s * 0.05);
      }
      this.kurbelGlut.color.setRGB(1.8 + (mech ? 1 : 0), 0.75, 0.2);
    }
    if (id === 'schatten') {
      const Sc = Z.schatten;
      this.zoomAn += ((Sc.zoom ? 1 : 0) - this.zoomAn) * Math.min(1, 18 * dt);
      this.tarnAn += ((Sc.getarnt ? 1 : 0) - this.tarnAn) * Math.min(1, 10 * dt);
      const g = this.gruppen.schatten, z = this.zoomAn;
      // Zielfernrohr: Gewehr vor das Auge und ausblenden
      g.position.set(-0.19 * z, 0.11 * z, 0.1 * z); g.visible = z < 0.75;
      const op = (1 - 0.72 * this.tarnAn) * (1 - glatt(0.3, 0.75, z)) * (this.tarnAn > 0.05 ? 0.85 + 0.15 * Math.sin(t * 30) : 1);
      for (const n in this.schattenStoffe) this.schattenStoffe[n].opacity = op;
      this.schattenStoffe.glut.color.setRGB(0.5, 2.0 + this.tarnAn, 1.0);
    }

    // ---------- Welt
    const N = this.netze, zaehler = { gelb: 0, eis: 0, rot: 0, gruen: 0 };
    const strich = (art, a, b, stark) => { const n = N[art]; if (zaehler[art] < n.n) n.setze(zaehler[art]++, a.x, a.y, a.z, b.x, b.y, b.z, stark); };
    for (let i = this.spuren.length - 1; i >= 0; i--) {
      const s = this.spuren[i]; s.rest -= dt;
      if (s.rest <= 0) { this.spuren.splice(i, 1); continue; }
      strich(s.art, s.a, s.b, s.stark * (s.rest / s.dauer));
    }
    // Froststrahl: kurze Eisstriche im Kegel vor der Hand
    if (id === 'frost' && this.strahlAn > 0.3) {
      const von = this.muendung(kamera, _b), d = kamera.getWorldDirection(_c), W = FROST.strahl;
      const r = _d.set(1, 0, 0).applyQuaternion(kamera.quaternion), u = _s.set(0, 1, 0).applyQuaternion(kamera.quaternion);
      for (let i = 0; i < 26; i++) {
        const w = Math.random() * 6.283, s = Math.sqrt(Math.random()) * W.winkel, l0 = Math.random() * Math.random() * W.weit, l1 = l0 + 0.8 + Math.random() * 2.2;
        const x = Math.cos(w) * s, y = Math.sin(w) * s;
        const pa = new THREE.Vector3().copy(von).addScaledVector(d, l0).addScaledVector(r, x * l0).addScaledVector(u, y * l0);
        const pb = new THREE.Vector3().copy(von).addScaledVector(d, l1).addScaledVector(r, x * l1).addScaledVector(u, y * l1);
        strich('eis', pa, pb, (0.5 + Math.random() * 0.9) * (1 - l0 / W.weit * 0.6));
      }
      this.licht.position.copy(von).addScaledVector(d, 5); this.licht.intensity = 30 + Math.random() * 14; this.licht.color.setRGB(0.5, 0.88, 1);
      if (Math.random() < 0.6) this.schuss.funkenWurf(_d.copy(von).addScaledVector(d, 2 + Math.random() * 12), { x: d.x, y: d.y + 0.2, z: d.z }, 1, [0.6, 0.92, 1.0], 6);
    } else this.licht.intensity *= Math.max(0, 1 - 10 * dt);
    // Schneesturm: Flocken jagen im Kreis um den Helden
    if (Z.sturm) {
      for (let i = 0; i < 46; i++) {
        const w = Math.random() * 6.283, rr = 2 + Math.sqrt(Math.random()) * (FROST.sturm.radius - 2), y = k.y + Math.random() * 7, l = 1.2 + Math.random() * 2.5;
        const x = k.x + Math.cos(w) * rr, z = k.z + Math.sin(w) * rr;
        strich('eis', _b.set(x, y, z), _c.set(x - Math.sin(w) * l, y - 0.3, z + Math.cos(w) * l), 0.5 + Math.random() * 0.7);
      }
      this.ringUhr -= dt;
      if (this.ringUhr <= 0) { this.ringUhr = 0.55; this.hb.ring(k.x, k.z, FROST.sturm.radius, [0.5, 0.85, 1.0], 0.9, 0.06); }
      this.licht.position.set(k.x, k.y + 3, k.z); this.licht.intensity = 26; this.licht.color.setRGB(0.5, 0.88, 1);
    }
    for (const art in N) { const n = N[art]; for (let i = zaehler[art]; i < n.n; i++) n.aus(i); n.fertig(); }

    // Kette: Glieder von der Hand zum Anker, zum herangezogenen Roboter oder kurz ins Leere
    const K = this.kette; let nk = 0;
    const glieder = (a, b, stark) => {
      const l = a.distanceTo(b), n = Math.max(2, Math.min(46, Math.round(l / 0.42)));
      for (let i = 0; i < n && nk < K.n; i++) {
        const t0 = i / n, t1 = (i + 0.68) / n, h = Math.sin(t0 * Math.PI) * Math.min(0.5, l * 0.012);
        K.setze(nk++, a.x + (b.x - a.x) * t0, a.y + (b.y - a.y) * t0 - h, a.z + (b.z - a.z) * t0, a.x + (b.x - a.x) * t1, a.y + (b.y - a.y) * t1 - h, a.z + (b.z - a.z) * t1, stark);
      }
    };
    if (Z.anker) glieder(hand, Z.anker, 1.1);
    if (Z.zugRob) { const g = Z.zugRob; glieder(hand, _b.set(g.k.x, g.k.y + g.a.h * 0.6, g.k.z), 1.1); }
    if (this.kurz) {
      const q = this.kurz; q.t += dt;
      const f = q.t / q.dauer, weg = f < 0.55 ? f / 0.55 : 1 - (f - 0.55) / 0.45;
      if (f >= 1) this.kurz = null; else glieder(hand, _b.copy(hand).lerp(q.ziel, Math.max(0.02, weg)), 0.9);
    }
    if (Z.wirbel) {
      // zwei Ketten kreisen um den Helden
      for (let arm = 0; arm < 2; arm++) {
        const w0 = t * 9 + arm * Math.PI, R = 6.2, y = k.y + 1.1 + arm * 0.35;
        for (let i = 0; i < 16 && nk < K.n; i++) {
          const r0 = 0.6 + (R - 0.6) * i / 16, r1 = 0.6 + (R - 0.6) * (i + 0.7) / 16, wa = w0 - i * 0.07, wb = w0 - (i + 0.7) * 0.07;
          K.setze(nk++, k.x + Math.cos(wa) * r0, y, k.z + Math.sin(wa) * r0, k.x + Math.cos(wb) * r1, y, k.z + Math.sin(wb) * r1, 1.3);
        }
        if (Math.random() < 0.5) this.schuss.funkenWurf(_b.set(k.x + Math.cos(w0 - 1.1) * R, y, k.z + Math.sin(w0 - 1.1) * R), { x: 0, y: 0.4, z: 0 }, 1, [1.0, 0.8, 0.3], 4);
      }
    }
    for (let i = nk; i < K.n; i++) K.aus(i);
    K.fertig();

    // Geschütz
    const B = Z.bauten, T = B.turm;
    this.turm.visible = !!T;
    this.turmBlitz = Math.max(0, this.turmBlitz - dt * 14);
    if (T) {
      const auf = Math.min(1, (KURBEL.geschuetz.dauer - T.rest) / 0.25), ab = Math.min(1, T.rest / 0.3);
      this.turm.position.set(T.x, T.y, T.z); this.turm.scale.setScalar(Math.min(auf, ab) * 0.999 + 0.001);
      let dg = T.gier - this.turmKopf.rotation.y; while (dg > Math.PI) dg -= 6.283; while (dg < -Math.PI) dg += 6.283;
      this.turmKopf.rotation.y += dg * Math.min(1, 12 * dt);
      this.turmKopf.position.z = 0; this.turmKopf.rotation.x = this.turmBlitz * 0.04;
      this.turmFlamme.material.opacity = this.turmBlitz; this.turmFlamme.scale.setScalar(0.6 + this.turmBlitz);
      this.turmAuge.material.color.setRGB(T.ziel ? 3 : 0.5, T.ziel ? 0.5 : 2.0, 0.2);
    }
    // Minen
    this.minen.forEach((o, i) => {
      const m = B.minen[i];
      o.m.visible = !!m;
      if (m) { o.m.position.set(m.x, m.y, m.z); const scharf = m.scharf <= 0, bl = scharf ? (Math.sin(t * 9 + i) > 0.2 ? 2.6 : 0.5) : 0.25; o.auge.material.color.setRGB(bl, scharf ? 0.35 * bl : 0.8, 0.1); }
    });
    // Eiswände wachsen und schmelzen
    this.waende.forEach((o, i) => {
      const w = B.waende[i];
      o.m.visible = !!w;
      if (!w) return;
      const W = FROST.wand, auf = glatt(0, 0.28, w.dauer - w.rest), weg = glatt(0, 0.7, w.rest);
      o.m.position.set(w.x, w.y, w.z); o.m.rotation.y = w.quer ? 0 : Math.PI / 2;
      o.m.scale.set(W.breit, W.hoch * auf * (0.25 + 0.75 * weg), W.dick);
      o.m.material.opacity = 0.82 * (0.4 + 0.6 * weg); o.m.material.emissiveIntensity = 0.45 + 0.5 * (1 - auf) + 0.25 * (1 - weg);
    });
    // Trugbild
    const kd = B.koeder;
    this.koeder.visible = !!kd;
    if (kd) {
      this.koeder.position.set(kd.x, kd.y, kd.z); this.koeder.rotation.y = kd.gier;
      const fl = Math.random() < 0.08 ? 0.15 : 0.42 + 0.14 * Math.sin(t * 17);
      this.holoStoff.opacity = fl * Math.min(1, kd.rest * 2 + 0.3);
      this.koederRing.scale.setScalar(1 + 0.25 * Math.sin(t * 4));
    }
    // Eisbahn verblasst
    let neu = false;
    this.bahnTeile.forEach((p, i) => {
      if (p.rest <= 0) return;
      p.rest -= dt; neu = true;
      const f = Math.max(0, p.rest / 2.4);
      if (p.rest <= 0) { this.bahn.setMatrixAt(i, _m4.makeScale(0, 0, 0)); return; }
      this.bahn.setMatrixAt(i, _m4.compose(_b.set(p.x, p.y, p.z), _q.setFromAxisAngle(_c.set(0, 1, 0), p.gier), _s.set(1, 1, 1)));
      this.bahn.setColorAt(i, _col.setRGB(0.16 * f, 0.42 * f, 0.6 * f));
    });
    if (neu) { this.bahn.instanceMatrix.needsUpdate = true; if (this.bahn.instanceColor) this.bahn.instanceColor.needsUpdate = true; }
  }
}
