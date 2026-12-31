// Zeigt die Schlacht: Roboter-Modelle bewegen, Geschosse, Explosionen, Trümmer, Aufsammler, Wegmarken.
import * as THREE from 'three';
import { alsObjekt, flach } from './modelle.js';
import { artMaterial } from './material.js';
import { bolzenNetz, Feder } from './schuss.js';
import { bewohnerFigur } from './leute.js';
import { Bossbild } from './bossbild.js';
import { Rauch } from './rauch.js';
import { Knallbild } from './knallbild.js';
import { Schwarmbild } from './schwarmbild.js';
import { PARTIKEL } from './partikel.js';
import { aegisFigur, figurFrei, figurStufe } from './aegisfigur.js';
import { Warnbild } from './warnbild.js';

const _bl = new THREE.Vector3();
const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler();
const _farbe = new THREE.Color(), _mz = new THREE.Matrix4(), _qz = new THREE.Quaternion(), _ez = new THREE.Euler(), _sz = new THREE.Vector3();
const ZERFALL = { drifter: [0x8e44ff, 0x1f1036, 0x6437a6, 0xffd871], crawler: [0xff38be, 0x1f1036, 0x6437a6, 0xffb4ea], splinter: [0xff7ad6, 0xfff3fb, 0x6437a6, 0xffd871], splitter: [0xff7ad6, 0x1f1036, 0x6437a6], screamer: [0xb9a4ff, 0xfaf6ff, 0x1f1036, 0xf1eaf6, 0xffd871] };
const WEISS = new THREE.MeshBasicMaterial({ color: 0xffffff });

// Role kit (29 Dec, enemy roles): each role reads at a glance by its silhouette and one colour – a riot shield (yellow
// chevrons), a long rifle with a red scope, a green-cross repair pack, a radio mast with an orange beacon, a gold crest.
const KIT = {
  stahl: new THREE.MeshStandardMaterial({ color: 0x2c3440, roughness: 0.45, metalness: 0.6 }),
  gelb: new THREE.MeshStandardMaterial({ color: 0xffc21a, roughness: 0.5, emissive: 0x332200 }),
  rot: new THREE.MeshBasicMaterial({ color: 0xff2a1a }),
  gruen: new THREE.MeshBasicMaterial({ color: 0x4dff7a }),
  orange: new THREE.MeshBasicMaterial({ color: 0xff8a1a }),
  gold: new THREE.MeshStandardMaterial({ color: 0xf0b93a, roughness: 0.3, metalness: 0.8, emissive: 0x3a2400 }),
};
function ausruesten(o, g) {
  const h = g.a.h, T = o.teil || {};
  const kasten = (eltern, w, hh, t, x, y, z, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, hh, t), m); q.position.set(x, y, z); q.castShadow = true; q.userData.mat = m; eltern.add(q); return q; };
  const rohr = (eltern, r, l, x, y, z, m, achse = 'x') => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 8), m); if (achse === 'x') q.rotation.z = Math.PI / 2; q.position.set(x, y, z); q.userData.mat = m; eltern.add(q); return q; };
  // a chest plate in the role's colour, facing forward: readable from the front at any distance
  const brust = { scharfschuetze: KIT.rot, reparateur: KIT.gruen, rufer: KIT.orange, anfuehrer: KIT.gold }[g.typ];
  if (brust) { kasten(o, 0.04, h * 0.16, g.a.r * 1.1, g.a.r * 0.95, h * 0.66, 0, brust); kasten(o, 0.04, h * 0.05, g.a.r * 1.5, g.a.r * 0.95, h * 0.56, 0, brust); }
  if (g.typ === 'schildtraeger') {
    const s = new THREE.Group(); s.position.set(0.62, h * 0.5, -0.08); o.add(s); o.userData.schild = s;
    kasten(s, 0.07, h * 0.62, 0.82, 0, 0, 0, KIT.stahl);
    for (const y of [-0.28, 0.0, 0.28]) kasten(s, 0.02, 0.07, 0.7, 0.045, y * h * 0.5, 0, KIT.gelb);
    kasten(s, 0.02, 0.1, 0.36, 0.045, h * 0.24, 0, KIT.rot);   // the visor slit glows
  } else if (g.typ === 'scharfschuetze') {
    // a long rifle held across the chest, a red scope on top
    rohr(o, 0.055, 1.9, 0.75, h * 0.6, 0.18, KIT.stahl);
    rohr(o, 0.075, 0.34, 0.45, h * 0.66, 0.18, KIT.rot);
    kasten(o, 0.3, 0.2, 0.12, 0.0, h * 0.57, 0.18, KIT.stahl);
  } else if (g.typ === 'reparateur') {
    const p = T.rumpf || o, y = T.rumpf ? h * 0.2 : h * 0.7;
    kasten(p, 0.36, 0.48, 0.5, -0.42, y, 0, KIT.stahl);
    rohr(o, 0.025, 0.7, 0.55, h * 0.45, -0.3, KIT.gruen);   // the repair torch in its left hand
    kasten(p, 0.02, 0.3, 0.08, -0.61, y, 0, KIT.gruen); kasten(p, 0.02, 0.08, 0.3, -0.61, y, 0, KIT.gruen);
  } else if (g.typ === 'rufer') {
    const p = T.rumpf || o, y = T.rumpf ? h * 0.35 : h * 0.85;
    rohr(p, 0.03, 1.6, -0.3, y + 0.75, 0.25, KIT.stahl, 'y');
    o.userData.bake = kasten(p, 0.2, 0.2, 0.2, -0.3, y + 1.6, 0.25, KIT.orange);
  } else if (g.typ === 'anfuehrer') {
    const p = T.kopf || o, y = T.kopf ? h * 0.12 : h * 1.02;
    kasten(p, 0.55, 0.32, 0.07, 0, y + 0.06, 0, KIT.gold);   // a tall crest over the head
    for (const z of [-1, 1]) kasten(o, 0.4, 0.1, 0.36, 0, h * 0.8, z * g.a.r * 1.25, KIT.gold);   // gold shoulder plates
    o.scale.setScalar(1.15);
  }
}

// Ersatzfigur aus Quadern, solange ein Blender-Modell fehlt. Gleiche Gelenknamen wie die Modelle.
function ersatz(art, a) {
  const dunkel = new THREE.MeshStandardMaterial({ color: art === 'koloss' ? 0x3a3f46 : 0x24272c, roughness: 0.5, metalness: 0.6 });
  const auge = new THREE.MeshBasicMaterial({ color: 0xff3a1a });
  const o = new THREE.Group(); o.teil = {};
  const h = a.h, b = a.r * 1.5;
  const kasten = (eltern, name, w, hh, t, x, y, z, mat = dunkel, oy = 0) => {
    const g = new THREE.Group(); g.position.set(x, y, z); eltern.add(g);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, t), mat); m.position.y = oy; g.add(m);
    if (name) o.teil[name] = g;
    return g;
  };
  if (art === 'spaeher') {
    kasten(o, null, 0.7, 0.3, 0.5, 0, 0.3, 0);
    kasten(o, 'auge', 0.12, 0.12, 0.2, 0.36, 0.3, 0, auge);
    kasten(o, 'rotor_l', 0.5, 0.03, 0.08, 0, 0.5, -0.4); kasten(o, 'rotor_r', 0.5, 0.03, 0.08, 0, 0.5, 0.4);
    return o;
  }
  const rumpf = kasten(o, 'rumpf', b * 0.8, h * 0.34, b * 1.3, 0, h * 0.52, 0, dunkel, h * 0.17);
  const kopf = kasten(rumpf, 'kopf', b * 0.45, h * 0.1, b * 0.5, 0, h * 0.36, 0, dunkel, h * 0.05);
  kasten(kopf, null, 0.04, h * 0.03, b * 0.4, b * 0.23, h * 0.06, 0, auge);
  if (art === 'koloss') kasten(rumpf, 'kern', 0.1, h * 0.12, b * 0.5, b * 0.41, h * 0.17, 0, new THREE.MeshBasicMaterial({ color: 0xff7a1a }));
  for (const [n, z] of [['l', -1], ['r', 1]]) {
    const bein = kasten(o, 'bein_' + n, b * 0.4, h * 0.26, b * 0.4, 0, h * 0.5, z * b * 0.4, dunkel, -h * 0.13);
    kasten(bein, 'schenkel_' + n, b * 0.34, h * 0.24, b * 0.34, 0, -h * 0.26, 0, dunkel, -h * 0.12);
    const arm = kasten(rumpf, 'arm_' + n, b * 0.32, h * 0.18, b * 0.32, 0, h * 0.3, z * b * 0.85, dunkel, -h * 0.09);
    kasten(arm, 'unterarm_' + n, b * 0.36, h * 0.2, b * 0.36, 0, -h * 0.18, 0, dunkel, -h * 0.1);
  }
  return o;
}

// Ersatz für die Ziele der Stahllegion, solange das Blender-Modell fehlt.
// Mikesch, Mrs. Brandt's tomcat, hiding under the stairs (mission 1): a small grey cat, eyes catching the light
function katerFigur() {
  const g = new THREE.Group(), fell = new THREE.MeshStandardMaterial({ color: 0x6b6460, roughness: 0.9 });
  const m = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); g.add(o); return o; };
  m(new THREE.CapsuleGeometry(0.11, 0.3, 4, 8), fell, 0, 0.17, 0).rotation.z = Math.PI / 2;
  m(new THREE.SphereGeometry(0.1, 10, 8), fell, 0.24, 0.27, 0);
  m(new THREE.ConeGeometry(0.035, 0.07, 4), fell, 0.25, 0.38, 0.05); m(new THREE.ConeGeometry(0.035, 0.07, 4), fell, 0.25, 0.38, -0.05);
  const auge = new THREE.MeshBasicMaterial({ color: 0xc8ff60, toneMapped: false });
  m(new THREE.SphereGeometry(0.016, 6, 4), auge, 0.33, 0.29, 0.035); m(new THREE.SphereGeometry(0.016, 6, 4), auge, 0.33, 0.29, -0.035);
  const schwanz = m(new THREE.CylinderGeometry(0.025, 0.02, 0.32, 6), fell, -0.27, 0.3, 0); schwanz.rotation.z = 0.6;
  return g;
}

// looks of targets other files bring along: { art: () => Object3D } (infinitybild.js)
export const ZIELBILD = {};
function ersatzZiel(art) {
  if (ZIELBILD[art]) return ZIELBILD[art]();
  const dunkel = new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.5, metalness: 0.6 });
  const rot = new THREE.MeshBasicMaterial({ color: 0xff3a1a }), o = new THREE.Group();
  const teil = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; o.add(m); return m; };
  if (art === 'sendemast') { teil(new THREE.BoxGeometry(1.6, 0.6, 1.6), dunkel, 0.3); teil(new THREE.CylinderGeometry(0.12, 0.3, 7.6, 8), dunkel, 4.4); teil(new THREE.SphereGeometry(0.3, 10, 8), rot, 8.3); }
  else if (art === 'kapsel') { teil(new THREE.IcosahedronGeometry(1.3, 1), dunkel, 1.4); teil(new THREE.TorusGeometry(1.32, 0.07, 6, 24), rot, 1.4).rotation.x = Math.PI / 2; }
  else if (art === 'stahltuer') {   // a steel shutter welded across a shop door, AEGIS stripes, a number, three hinges
    const stahl = new THREE.MeshStandardMaterial({ color: 0x5b6b7c, roughness: 0.45, metalness: 0.7 }), warn = new THREE.MeshStandardMaterial({ color: 0xff8a1e, roughness: 0.6 });
    const b = (w, h, t, m, x, y, z) => { const o2 = teil(new THREE.BoxGeometry(w, h, t), m, y); o2.position.x = x; o2.position.z = z; return o2; };
    b(0.16, 2.78, 1.86, stahl, 0, 1.39, 0);
    for (const s of [-1, 1]) { for (const y of [0.35, 1.4, 2.45]) b(0.06, 0.12, 1.7, dunkel, s * 0.1, y, 0); for (const z of [-0.84, 0.84]) b(0.08, 2.7, 0.12, dunkel, s * 0.1, 1.38, z); b(0.04, 0.3, 1.5, warn, s * 0.1, 1.95, 0); b(0.1, 0.34, 0.1, dunkel, s * 0.14, 1.1, 0.6); }
  }
  else if (art === 'puppe') {   // a padded training dummy on a post: canvas body, straw-yellow arms, a red-white target on the chest
    const holz = new THREE.MeshStandardMaterial({ color: 0x7a5636, roughness: 0.85 }), stoff = new THREE.MeshStandardMaterial({ color: 0xc9b48a, roughness: 0.95 });
    const gurt = new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 0.8 }), weiss = new THREE.MeshStandardMaterial({ color: 0xf2ece0, roughness: 0.7 }), rotS = new THREE.MeshStandardMaterial({ color: 0xc8261a, roughness: 0.6 });
    teil(new THREE.CylinderGeometry(0.42, 0.5, 0.16, 12), holz, 0.08);
    teil(new THREE.CylinderGeometry(0.06, 0.07, 1.0, 8), holz, 0.6);
    teil(new THREE.CapsuleGeometry(0.3, 0.55, 4, 12), stoff, 1.25);
    teil(new THREE.SphereGeometry(0.2, 14, 10), stoff, 1.85);
    for (const y of [1.05, 1.45]) teil(new THREE.TorusGeometry(0.31, 0.025, 6, 20), gurt, y).rotation.x = Math.PI / 2;
    const arm = teil(new THREE.CylinderGeometry(0.07, 0.07, 1.1, 8), stoff, 1.55); arm.rotation.z = Math.PI / 2;
    for (const [r, m, z] of [[0.17, weiss, 0.29], [0.11, rotS, 0.3], [0.05, weiss, 0.31]]) { const sch = teil(new THREE.CircleGeometry(r, 18), m, 1.32); sch.position.z = z; }
  }
  else { teil(new THREE.BoxGeometry(1.2, 2.0, 1.2), dunkel, 1.0); teil(new THREE.BoxGeometry(0.9, 0.16, 0.9), rot, 2.1); teil(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), dunkel, 2.6); }
  return o;
}

// Bibel: Orange ist die Legion und ihre Kerne. Das Glühen der Roboter hängt nicht am Stadtlicht –
// in der dunklen Minute (Auftrag 1) ist es das Einzige, was man von ihnen sieht.
const GLUT = new THREE.MeshBasicMaterial({ vertexColors: true });
GLUT.color.setScalar(2.2);
const HALO = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,170,80,1)'); g.addColorStop(0.35, 'rgba(255,110,30,0.55)'); g.addColorStop(1, 'rgba(255,90,20,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.18 });
})();
// Lichthof um die Kerne: im Dunkeln deutlich, sonst nur ein Hauch
export const kernHalo = (dunkel) => { HALO.opacity = dunkel ? 0.95 : 0.18; };

const EIS = new THREE.MeshStandardMaterial({ color: 0xc4ecff, emissive: 0x2c7fb0, emissiveIntensity: 0.55, roughness: 0.16, metalness: 0.15, flatShading: true });
const REIF = new THREE.MeshStandardMaterial({ color: 0x8fb4c8, emissive: 0x16425c, emissiveIntensity: 0.35, roughness: 0.5, metalness: 0.4 });
const a_r = (g) => g.a.r * 1.6;

export class Kampfbild {
  constructor(scene, modelle, M, schuss, leute = null) {
    this.scene = scene; this.modelle = modelle || {}; this.M = M; this.schuss = schuss; this.leute = leute;
    this.bilder = new Map();       // Gegner-Nummer -> { o, g }
    this.gruppe = new THREE.Group(); scene.add(this.gruppe);
    this.bolzen = bolzenNetz(90, [1.0, 0.25, 0.1]);
    this.strahlen = bolzenNetz(24, [1.0, 0.55, 0.15], 6);   // Lichtsäulen beim Absetzen, Wegmarken
    this.messung = bolzenNetz(10, [1.0, 0.06, 0.04], 0.14);   // Scouts measure you with a red beam (player's table)
    scene.add(this.bolzen.netz, this.strahlen.netz, this.messung.netz);
    this.saeulen = [];             // { x, z, rest, dauer }
    this.marken = [];              // dauerhafte Lichtsäulen: { x, z, farbe }
    this.marke = bolzenNetz(6, [0.2, 0.85, 1.0], 2.6); scene.add(this.marke.netz);   // Justin (9 Dec): a thin, faint thread of light, not a wall
    this.licht = new THREE.PointLight(0xffa040, 0, 40, 1.4); scene.add(this.licht);
    this.knall = new Knallbild(scene);
    // Trümmer
    const N = 70;
    // splinters of fallen Hollow: made at the start, so that no shader is translated in the middle of a fight
    { const m = this.scherben = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0).scale(0.32, 1, 0.45), new THREE.MeshBasicMaterial({ color: 0xffffff }), 140); m.frustumCulled = false; m.count = 0; m.userData.L = []; m.setColorAt(0, _farbe.set(0xffffff)); (this.scene || this.gruppe).add(m); }
    this.nT = N; this.tr = []; this.tNaechster = 0;
    const teile = ['truemmer1', 'truemmer2', 'truemmer3'].map((n) => this.modelle[n]).filter(Boolean);
    this.trNetze = (teile.length ? teile.map((m) => flach(m)[0].geo) : [new THREE.BoxGeometry(0.3, 0.12, 0.2), new THREE.BoxGeometry(0.16, 0.16, 0.4)]).map((geo) => {
      const im = new THREE.InstancedMesh(geo, M.panzer, N);
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.castShadow = true;
      for (let k = 0; k < N; k++) im.setMatrixAt(k, _m.makeScale(0, 0, 0));
      scene.add(im);
      return im;
    });
    for (let k = 0; k < N; k++) this.tr.push({ rest: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), d: new THREE.Vector3(), w: new THREE.Vector3(), netz: k % this.trNetze.length });
    // Aufsammler
    this.dinge = new Map();        // Ding-Nummer -> { o, d }
    this.zeit = 0;
    this.rauch = new Rauch(scene, modelle && modelle.viele !== undefined ? modelle.viele : 1);
    this.boss = new Bossbild(scene, schuss); this.boss.rauch = this.rauch;
    this.warnung = new Warnbild(scene, schuss, this.rauch);   // announced attacks of AEGIS, Hollow and Goliath
    this.schwarm = new Schwarmbild(scene, 170, !(modelle && modelle.viele < 1), modelle && modelle.krabbler);
  }

  _figur(art, a) {
    const mod = this.modelle[art];
    const o = mod ? alsObjekt(mod, (ar) => artMaterial(this.M, ar)) : ersatz(art, a);
    let halo = null;
    o.traverse((x) => {
      if (!x.isMesh) return;
      if (x.material === this.M.glimm) {   // leuchtende Teile: eigenes Glühen, und ein Lichthof am ersten davon
        x.material = GLUT;
        if (!halo && art !== 'krabbler') { x.geometry.computeBoundingSphere(); halo = new THREE.Sprite(HALO); halo.position.copy(x.geometry.boundingSphere.center); const s = Math.max(0.9, a.r * 2.2); halo.scale.set(s, s, 1); x.add(halo); }
      }
      x.castShadow = true; x.userData.mat = x.material;
    });
    // eigener Stoff für den Kern des Kolosses, damit er je nach Lage glühen kann
    if (o.teil && o.teil.kern) {
      const km = new THREE.MeshBasicMaterial({ color: 0xff7a1a });
      o.teil.kern.traverse((x) => { if (x.isMesh) { x.material = km; x.userData.mat = km; } });
      o.userData.kernMat = km;
    }
    return o;
  }

  // ausSchiff: fällt aus einem Landeschiff (keine Lichtsäule)
  dazu(g, ausSchiff = false) {
    if (g.a.schwarm) { this.schwarm.dazu(g); return; }
    const o = g.figur ? g.figur() : g.a.aegis ? aegisFigur(g.art) : this._figur(g.art, g.a);
    if (g.figur) o.traverse((x) => { if (x.isMesh) x.userData.mat = x.material; });
    if (g.typ) ausruesten(o, g);
    this.gruppe.add(o);
    this.bilder.set(g.nr, { o, g, blitz: false, feuer: 0 });
    if (ausSchiff) return;
    this.saeulen.push({ x: g.k.x, z: g.k.z, rest: 0.7, dauer: 0.7 });
    this.schuss.funkenWurf(_v.set(g.k.x, g.k.y + 0.3, g.k.z), { x: 0, y: 1, z: 0 }, 18, [1.0, 0.6, 0.2], 6);
  }

  leeren() {
    for (const b of this.bilder.values()) { this.gruppe.remove(b.o); figurFrei(b.o); }
    this.bilder.clear();
    this.boss.leeren(); this.schwarm.leeren(); this.warnung.leeren();
    for (const b of this.dinge.values()) this.scene.remove(b.o);
    this.dinge.clear(); this.saeulen.length = 0;
  }

  // Ein Ding aus dinge.js zeigen: zerstörbares Ziel oder Aufsammler.
  zeige(d) {
    const mod = this.modelle[d.art];
    const ex = this.extra && this.extra[d.art] && this.extra[d.art]();   // real props for story pickups (the prologue's axe and coffee)
    const o = ex ? ex : d.art === 'bewohner' ? bewohnerFigur(d.nr || d.id, this.leute) : d.art === 'kater' ? katerFigur() : mod ? alsObjekt(mod, (ar) => artMaterial(this.M, ar)) : d.ziel ? ersatzZiel(d.art) : new THREE.Mesh(new THREE.OctahedronGeometry(0.3), new THREE.MeshBasicMaterial({ color: d.art === 'herz' ? 0x3dff8a : d.art === 'kern' ? 0xff6a1a : d.art === 'axt' ? 0xff2a1a : d.art === 'akte' ? 0xf4f0e0 : 0x3fd0ff }));
    o.position.set(d.x, d.art === 'bewohner' || d.art === 'kater' || ex ? (d.y || 0) : d.ziel ? 0 : 0.9, d.z);
    if (ex) { d.still = true; o.rotation.y = d.dreh || 0; }
    o.traverse((x) => { if (x.isMesh) { x.castShadow = !!d.ziel; x.userData.mat = x.material; } });
    this.scene.add(o);
    this.dinge.set(d.id, { o, d, blitz: false });
    if (d.ziel) this.saeulen.push({ x: d.x, z: d.z, rest: 0.7, dauer: 0.7 });
  }
  entferne(d) {
    const b = this.dinge.get(d.id);
    if (!b) return;
    this.scene.remove(b.o); this.dinge.delete(d.id);
  }

  explosion(x, y, z, gross) {
    // direkt vor der Kamera (Nahkampf) nicht das ganze Bild überstrahlen
    const c = this.kamPos, d = c ? Math.hypot(x - c.x, y - c.y, z - c.z) : 99, nah = Math.min(1, d / 8);
    const p = _v.set(x, y, z), oben = { x: 0, y: 1, z: 0 };
    this.schuss.funkenWurf(p, oben, Math.round(26 * gross * (0.3 + 0.7 * nah)), [1.0, 0.6, 0.2], 9 * Math.sqrt(gross) * (0.5 + 0.5 * nah));
    this.schuss.funkenWurf(p, oben, Math.round(12 * gross * nah), [1.0, 0.9, 0.7], 5);
    this.schuss.fleck(_v.set(x, 0.02, z), new THREE.Vector3(0, 1, 0), 4 * gross);
    this.licht.position.set(x, y + 1, z); this.licht.intensity = 130 * gross * (0.06 + 0.94 * nah * nah * nah); this.licht.distance = 30 + 20 * gross;
    if (c && d < 9) { const dh = Math.max(Math.hypot(x - c.x, z - c.z), 0.5), f = 9 / dh; x = c.x + (x - c.x) * f; z = c.z + (z - c.z) * f; }   // Feuerball hinter den Roboter, nicht ins Gesicht
    const ball = nah > 0.5;   // gezeichneter Feuerball: weiche Glut nur schwach dahinter
    this.rauch.explosion(x, y, z, gross * (0.35 + 0.65 * nah) * (ball ? 0.7 : 1), (0.12 + 0.88 * nah * nah) * (ball ? 0.25 : 1));
    if (ball) this.knall.zeige(x, y, z, 0.9 * Math.sqrt(gross));
    const n = Math.round(5 * gross);
    for (let k = 0; k < n; k++) {
      const t = this.tr[this.tNaechster]; this.tNaechster = (this.tNaechster + 1) % this.nT;
      t.rest = 3 + Math.random() * 2; t.p.set(x, y, z);
      t.v.set((Math.random() - 0.5) * 12, 3 + Math.random() * 8, (Math.random() - 0.5) * 12);
      t.w.set(Math.random() * 10, Math.random() * 10, Math.random() * 10); t.d.set(0, 0, 0);
      t.gross = 0.8 + Math.random() * 0.9 * Math.sqrt(gross);
    }
  }

  // a Hollow comes apart: splinters of the other dimension that rise, shrink and are gone. One draw call for all of them
  zerfall(g, o) {
    const L = this.scherben.userData.L, F = ZERFALL[g.art] || ZERFALL.drifter, orte = o ? Object.values(o.teil) : [], n = g.art === 'crawler' || g.art === 'splitter' ? 16 : 32;
    if (o) o.updateMatrixWorld(true);
    for (let i = 0; i < n; i++) {
      const p = new THREE.Vector3(g.k.x, g.k.y + g.a.h * 0.5, g.k.z); if (orte.length) p.setFromMatrixPosition(orte[i % orte.length].matrixWorld); p.x += (Math.random() - 0.5) * 0.25; p.y += (Math.random() - 0.5) * 0.25; p.z += (Math.random() - 0.5) * 0.25;
      if (L.length >= 140) L.shift(); L.push({ p, v: new THREE.Vector3(p.x - g.k.x, 0.1, p.z - g.k.z).normalize().multiplyScalar(1 + Math.random() * 3.5), w: Math.random() * 6, d: (Math.random() - 0.5) * 9, t: 0, dauer: 0.7 + Math.random() * 0.9, r: 0.05 + Math.random() * 0.11, f: F[i % F.length] });
    }
    this.schuss.funkenWurf(_v.set(g.k.x, g.k.y + g.a.h * 0.5, g.k.z), { x: 0, y: 0.5, z: 0 }, 12, [0.85, 0.45, 1.0], 6);
  }
  zerfallSchritt(dt) {
    const m = this.scherben; if (!m || (!m.userData.L.length && !m.count)) return; const L = m.userData.L = m.userData.L.filter((q) => (q.t += dt) < q.dauer);
    L.forEach((q, i) => { q.v.multiplyScalar(Math.exp(-3 * dt)); q.v.y += 3.4 * dt; q.p.addScaledVector(q.v, dt); q.w += q.d * dt; const s = q.r * Math.min(1, (1 - q.t / q.dauer) * 1.6); m.setMatrixAt(i, _mz.compose(q.p, _qz.setFromEuler(_ez.set(q.w, q.w * 0.7, q.w * 0.4)), _sz.set(s, s, s))); m.setColorAt(i, _farbe.set(q.f)); });
    m.count = L.length; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }

  // Ereignisse aus Schlacht.schritt; liefert nichts, zeigt nur.
  ereignis(e) {
    if (e.typ === 'schuss') { const b = this.bilder.get(e.g.nr); if (b) b.feuer = 0.12; }
    else if (e.typ === 'tot' && e.g.leise) { if (e.g.a.schwarm) this.schwarm.weg(e.g); else this.weg(e.g); }   // folded into a crane (Ori) or gone down a hole (Chalk)
    else if (e.typ === 'tot' && e.g.a.schwarm) {
      // Krabbler: kurzes Zerplatzen statt großer Explosion (es sind viele)
      this.schwarm.weg(e.g);
      const k = e.g.k;
      this.schuss.funkenWurf(_v.set(k.x, k.y + 0.25, k.z), { x: 0, y: 1, z: 0 }, 7, [1.0, 0.55, 0.2], 4.5);
      if (Math.random() < 0.35) this.rauch.puff(k.x, k.y + 0.3, k.z, 0.35, 0.5, 'rauch');
    } else if (e.typ === 'tot') {
      const b = this.bilder.get(e.g.nr);
      if (b && this.falte && this.falte(e.g, b.o)) { this.bilder.delete(e.g.nr); return; }   // beaten by Ori: folds up like a sheet (orifalz.js puts the figure away)
      if (e.g.a.hollow) { this.zerfall(e.g, b && b.o); if (b) { this.gruppe.remove(b.o); figurFrei(b.o); this.bilder.delete(e.g.nr); } return; }   // nothing is left of a Hollow
      if (b) { if (this.wrack) this.wrack(b.o, e.g); this.gruppe.remove(b.o); figurFrei(b.o); this.bilder.delete(e.g.nr); }
      const gross = e.g.a.knall ? e.g.a.knall : e.g.art === 'koloss' ? 5 : e.g.art === 'brecher' ? 2 : e.g.art === 'spaeher' ? 0.7 : 1;
      this.explosion(e.g.k.x, e.g.k.y + e.g.a.h * 0.5, e.g.k.z, gross);
    } else if (e.typ === 'ab') {
      // a part flies off: hide it, throw a piece of scrap and a burst of sparks from the stump
      const b = this.bilder.get(e.g.nr); if (!b) return;
      const T = b.o.teil || {}, teil = e.teil === 'bein' ? (T.bein_l || T.schenkel_l) : T[e.teil];
      const k = e.g.k, hoch = e.teil === 'kopf' ? 0.92 : e.teil === 'bein' ? 0.25 : 0.65;
      if (teil) teil.visible = false;
      if (e.teil === 'arm_l' && b.o.userData.schild) b.o.userData.schild.visible = false;
      this.schuss.funkenWurf(_v.set(k.x, k.y + e.g.a.h * hoch, k.z), { x: 0, y: 1, z: 0 }, 22, [1.0, 0.65, 0.25], 7);
      this.rauch.puff(k.x, k.y + e.g.a.h * hoch, k.z, 0.4, 0.7, 'rauch');
      const t = this.tr[this.tNaechster]; this.tNaechster = (this.tNaechster + 1) % this.nT;
      t.rest = 4; t.p.set(k.x, k.y + e.g.a.h * hoch, k.z); t.v.set((Math.random() - 0.5) * 6, 4 + Math.random() * 3, (Math.random() - 0.5) * 6); t.w.set(Math.random() * 8, Math.random() * 8, Math.random() * 8); t.d.set(0, 0, 0); t.gross = 1.1;
    } else if (e.typ === 'phase' && e.g && e.g.a && e.g.a.h > 4) {   // Goliath loses armour: big plates off the shoulder and the chest
      const k = e.g.k, y = k.y + e.g.a.h * 0.78, r = e.g.gier || 0; this.schuss.funkenWurf(_v.set(k.x + Math.cos(r) * 1.4, y, k.z - Math.sin(r) * 1.4), { x: 0, y: 1, z: 0 }, 44, [1.0, 0.7, 0.3], 11); this.rauch.puff(k.x, y, k.z, 1.6, 1.4, 'rauch');
      for (let i = 0; i < 9; i++) { const t = this.tr[this.tNaechster]; this.tNaechster = (this.tNaechster + 1) % this.nT; t.rest = 5; t.p.set(k.x + Math.cos(r) * 1.4, y, k.z - Math.sin(r) * 1.4); t.v.set((Math.random() - 0.5) * 9, 4 + Math.random() * 5, (Math.random() - 0.5) * 9); t.w.set(Math.random() * 7, Math.random() * 7, Math.random() * 7); t.d.set(0, 0, 0); t.gross = 1.4 + Math.random() * 1.6; }
    } else if (e.typ === 'ruestungAb' || e.typ === 'schildWeg' || e.typ === 'kernAus' || e.typ === 'feldAus') {   // plates, shield panes, a core: pieces fly
      const k = e.g.k, v = e.typ === 'kernAus', kalt = e.typ === 'schildWeg' || e.typ === 'feldAus', y = k.y + e.g.a.h * 0.65;
      this.schuss.funkenWurf(_v.set(k.x, y, k.z), { x: 0, y: 0.8, z: 0 }, 26, v ? [0.8, 0.4, 1.0] : kalt ? [0.5, 0.8, 1.0] : [0.9, 0.95, 1.0], 8);
      if (!v) for (let i = 0; i < 4; i++) { const t = this.tr[this.tNaechster]; this.tNaechster = (this.tNaechster + 1) % this.nT; t.rest = 3; t.p.set(k.x, y, k.z); t.v.set((Math.random() - 0.5) * 8, 3 + Math.random() * 4, (Math.random() - 0.5) * 8); t.w.set(Math.random() * 9, Math.random() * 9, Math.random() * 9); t.d.set(0, 0, 0); t.gross = 0.7; }
    } else if (e.typ === 'schrei') { for (let i = 0; i < 28; i++) { const w = i / 28 * 6.283; this.schuss.funkenWurf(_v.set(e.x + Math.sin(w) * 1.2, e.g.k.y + 0.6, e.z + Math.cos(w) * 1.2), { x: Math.sin(w) * 3, y: 0.1, z: Math.cos(w) * 3 }, 2, [0.75, 0.4, 1.0], 13); }
    } else if (e.typ === 'einschlagen') this.rauch.staub(e.x, e.z, 2.4);
    else if (e.typ === 'abgelaufen') {
      this.schuss.funkenWurf(_v.set(e.g.k.x, e.g.k.y + 0.6, e.g.k.z), { x: 0, y: 1, z: 0 }, 14, [1.0, 0.5, 0.2], 4); this.rauch.puff(e.g.k.x, e.g.k.y + 0.6, e.g.k.z, 0.6, 0.8, 'rauch'); this.weg(e.g);
    } else if (e.typ === 'einschlag') this.schuss.funkenWurf(_v.set(e.x, e.y, e.z), { x: 0, y: 0.6, z: 0 }, 6, [1.0, 0.35, 0.15], 4);
    else if (e.typ === 'explosion') this.explosion(e.x, e.y, e.z, 1.6);
    else if (e.typ === 'stampf') { this.schuss.funkenWurf(_v.set(e.x, 0.2, e.z), { x: 0, y: 0.4, z: 0 }, 60, [1.0, 0.7, 0.3], 14); this.schuss.fleck(_v.set(e.x, 0.02, e.z), new THREE.Vector3(0, 1, 0), 9); this.rauch.staub(e.x, e.z, 7); }
    else if (e.typ === 'warnung') this.boss.warnung(e);
    else if (e.typ === 'welleStart') { this.rauch.staub(e.x, e.z, 9); this.licht.position.set(e.x, 2, e.z); this.licht.intensity = 140; this.licht.distance = 50; }
  }

  _truemmer(x, y, z, gross) { const t = this.tr[this.tNaechster]; this.tNaechster = (this.tNaechster + 1) % this.nT; t.rest = 3; t.p.set(x, y, z); t.v.set((Math.random() - 0.5) * 5, 2 + Math.random() * 2.5, (Math.random() - 0.5) * 5); t.w.set(Math.random() * 9, Math.random() * 9, Math.random() * 9); t.d.set(0, 0, 0); t.gross = gross; }

  // a robot leaves without dying (it fell back out of the fight): its picture goes, no explosion
  weg(g) {
    if (g.a && g.a.schwarm) { this.schwarm.weg(g); return; }
    const b = this.bilder.get(g.nr);
    if (b) { this.gruppe.remove(b.o); figurFrei(b.o); this.bilder.delete(g.nr); }
  }

  schritt(dt, schlacht, kamera, bosse = [], arena = null, licht = 1) {
    this.knall.schritt(dt); this.zerfallSchritt(dt);
    this.zeit += dt; this.kamPos = kamera.position; kamera.getWorldDirection(_bl); this.posen = 0;
    // Roboter
    for (const b of this.bilder.values()) {
      const g = b.g, o = b.o, k = g.k, T = o.teil;
      const landet = g.zustand === 'landet' && !g.ausSchiff ? Math.max(0, g.uhr) : 0;
      o.position.set(k.x, k.y + landet * landet * 14, k.z);
      o.rotation.y = g.gier + Math.PI / 2;
      // den Treffer-Ausschlag vom letzten Bild abziehen, bevor die Haltung neu rechnet (sonst schaukelt er sich je nach Bildrate auf)
      if (b.zuck) for (const [j, x, z] of b.zuck.drauf.splice(0)) { j.rotation.x -= x; j.rotation.z -= z; }
      b.feuer = Math.max(0, b.feuer - dt);
      o.userData.tick?.(dt, g);
      if (g.art === 'spaeher') {
        const dreh = g.frost ? 0 : 40 * dt;
        if (T.rotor_l) T.rotor_l.rotation.y += dreh;
        if (T.rotor_r) T.rotor_r.rotation.y -= dreh;
        if (T.rotor_h) T.rotor_h.rotation.y += dreh * 1.1;
        o.rotation.z = -Math.min(0.35, g.tempo * 0.04);
      } else if (!o.userData.eigen) {
        const f = g.art === 'koloss' ? 0.75 : g.art === 'brecher' ? 1.5 : 2.6, ph = (g.art === 'laeufer' || g.art === 'brecher' ? performance.now() / 1000 * g.a.tempo : g.gang) * f, st = g.starr > 0 ? 0 : Math.min(1, g.tempo / 2);
        const sw = Math.sin(ph) * 0.62 * st;
        if (T.bein_l) T.bein_l.rotation.z = sw;
        if (T.bein_r) T.bein_r.rotation.z = -sw;
        if (T.schenkel_l) T.schenkel_l.rotation.z = -Math.max(0, Math.cos(ph)) * 0.8 * st;
        if (T.schenkel_r) T.schenkel_r.rotation.z = -Math.max(0, -Math.cos(ph)) * 0.8 * st;
        o.position.y += Math.abs(Math.cos(ph)) * 0.05 * st * g.a.h / 1.9;
        const zielt = g.sieht && g.a.reichweite, schlag = g.schlag > 0 ? 1 - g.schlag / 0.42 : 0, stampf = g.stampf > 0 ? 1 - g.stampf / 0.7 : 0;
        if (T.arm_l) T.arm_l.rotation.z = -sw * 0.6 + (g.art === 'brecher' ? schlag * 2.2 - (g.schlag > 0 ? 1.0 : 0) : 0);
        if (T.arm_r) T.arm_r.rotation.z = (zielt ? 1.0 : sw * 0.6) + (g.art === 'brecher' ? schlag * 2.2 - (g.schlag > 0 ? 1.0 : 0) : 0) - b.feuer * 1.5;
        if (T.unterarm_r) T.unterarm_r.rotation.z = zielt ? 0.5 : 0.15;
        if (T.unterarm_l) T.unterarm_l.rotation.z = 0.2;
        if (T.rumpf) T.rumpf.rotation.z = (g.art === 'brecher' && g.tempo > 6 ? -0.25 : 0) - stampf * 0.2;
        if (stampf > 0 && T.bein_r) T.bein_r.rotation.z = Math.sin(stampf * Math.PI) * 0.9;
      }
      // Treffer: der Oberkörper federt in Schussrichtung weg und zurück, der Kopf schlägt nach
      if (!g.boss && (T.rumpf || g.art === 'spaeher')) {
        const z = b.zuck || (b.zuck = { vor: new Feder(170, 11), seit: new Feder(170, 11), ruck: new Feder(130, 14), dx: 0, dz: 0, alt: 0, drauf: [] });
        if (g.getroffen > z.alt + 0.001 && g.getroffen > 0.06) {   // echter Treffer (Brand zählt nicht); ohne Rückstoß der Waffe (Funkes Gewehr) weg vom Helden
          const q = g.stoss || { x: k.x - kamera.position.x, z: k.z - kamera.position.z }, l = Math.hypot(q.x, q.z) || 1, sx = q.x / l, sz = q.z / l, sg = Math.sin(g.gier), cg = Math.cos(g.gier), w = Math.min(7, 2.6 + (g.stoss ? l : 0) * 0.5) * (g.art === 'brecher' || g.art === 'koloss' ? 0.4 : 1);
          z.vor.v += (-sg * sx - cg * sz) * w; z.seit.v += (cg * sx - sg * sz) * w;
          // Gewicht: der ganze Körper rutscht in Schussrichtung weg und sackt ein (nur Bild, die Trefferzone bleibt)
          z.dx = sx; z.dz = sz; z.ruck.v += 4.5 * Math.max(0.45, g.zuck ? g.zuck.f : 0.6) * (g.art === 'brecher' || g.art === 'koloss' ? 0.3 : 1);
        }
        z.alt = g.getroffen; z.vor.schritt(dt); z.seit.schritt(dt); z.ruck.schritt(dt);
        { const r = Math.max(-0.1, Math.min(0.28, z.ruck.x)); o.position.x += z.dx * r; o.position.z += z.dz * r; o.position.y -= Math.max(0, r) * 0.45; }
        const R = T.rumpf || o, neig = (j, x, w) => { j.rotation.x += x; j.rotation.z += w; z.drauf.push([j, x, w]); }, kl = (v, m) => Math.max(-m, Math.min(m, v));
        neig(R, kl(z.seit.x * 2.2, 0.5), -kl(z.vor.x * 2.2, 0.5));
        if (T.kopf) neig(T.kopf, 0, -kl(z.vor.x * 1.8, 0.4));
      }
      if (g.typ === 'reparateur' && g.heilZiel && g.heilZiel.leben > 0 && Math.random() < dt * 14) {
        const z = g.heilZiel, f = Math.random();
        this.schuss.funkenWurf(_v.set(k.x + (z.k.x - k.x) * f, k.y + g.a.h * 0.7 + (z.k.y + z.a.h * 0.6 - k.y - g.a.h * 0.7) * f, k.z + (z.k.z - k.z) * f), { x: 0, y: 0.3, z: 0 }, 1, [0.3, 1.0, 0.5], 0.8);
      }
      if (o.userData.bake) o.userData.bake.visible = Math.sin(this.zeit * 8) > 0;
      if (o.userData.vorrat && !g.boss) {   // far away or behind you: fewer poses per second, no cast shadow; announcements always move at full rate
        const dx = k.x - kamera.position.x, dz = k.z - kamera.position.z, w = Math.hypot(dx, dz), hinten = dx * _bl.x + dz * _bl.z < -2;
        const takt = g.warn || g.linie || g.zuck || w < 20 && !hinten ? 0 : hinten ? 0.2 : w < 40 ? 1 / 30 : w < 70 ? 1 / 15 : 1 / 8;
        b.poseUhr = (b.poseUhr ?? 1) + dt; if (b.poseUhr >= takt - 1e-4) { o.userData.pose(g, b, Math.min(0.25, b.poseUhr)); b.poseUhr = 0; this.posen++; }
        o.userData.haut.castShadow = w < 45; if ((b.stufeUhr = (b.stufeUhr || 0) - dt) <= 0) { b.stufeUhr = 0.3; o.userData.stufe(figurStufe(w)); }
      } else if (o.userData.pose) o.userData.pose(g, b, dt);   // a figure's own moves (baustelle.js: the demolition unit's guard)
      if (g.boss && !g.a.aegis) this.boss.pose(g.boss, o, T, dt);
      // Schaden sieht man am Körper (aegisfigur.js): fällt etwas ab, fliegen Trümmer; danach ab und zu Funken, zuletzt feiner Rauch (Kartoffel: ohne)
      if (o.userData.vorrat) {
        const st = o.userData.stufeS || 0, y = k.y + g.a.h * 0.62, nah = Math.abs(k.x - kamera.position.x) + Math.abs(k.z - kamera.position.z) < 45, F = g.a.hollow ? [0.75, 0.4, 1.0] : [1.0, 0.7, 0.3];
        if (st > (b.st || 0) && st > 1 && nah) { this.schuss.funkenWurf(_v.set(k.x, y, k.z), { x: 0, y: 0.8, z: 0 }, 10, F, 6); if (!g.a.hollow) for (let i = 0; i < 2; i++) this._truemmer(k.x, y, k.z, 0.6); } b.st = st;
        if (st > 1 && nah && Math.random() < dt * (st > 2 ? 1.6 : 0.7)) for (let i = 0; i < 4; i++) this.schuss.funkenWurf(_v.set(k.x, y, k.z), { x: 0, y: 0.4, z: 0 }, 1, F, 3.5);
        if (st > 2 && PARTIKEL.max > 100 && nah && !g.a.hollow && Math.random() < dt * 3) this.rauch.puff(k.x, k.y + g.a.h * 0.8, k.z, g.a.h * 0.16, 0.8, 'rauch');
      } else if (g.leben < g.max * 0.35 && Math.random() < dt * (g.art === 'koloss' || g.boss ? 10 : 4)) this.rauch.puff(k.x, k.y + g.a.h * 0.75, k.z, g.a.h * 0.35, 0.8, 'rauch');
      // kurz weiß aufblitzen, wenn getroffen
      // 1 = getroffen (weiß), 2 = eingefroren (Eis), 3 = unterkühlt (bläulich bereift)
      const blitz = g.getroffen > 0.1 ? 1 : g.frost ? 2 : g.eis > 0.35 ? 3 : 0;
      if (blitz !== b.blitz) { b.blitz = blitz; const m = [null, WEISS, EIS, REIF][blitz]; o.traverse((x) => { if (x.isMesh && !x.userData.fest) x.material = m || x.userData.mat; }); }
      if (g.frost && Math.random() < dt * 3) this.schuss.funkenWurf(_v.set(k.x + (Math.random() - 0.5) * a_r(g), k.y + g.a.h * Math.random(), k.z + (Math.random() - 0.5) * a_r(g)), { x: 0, y: -0.3, z: 0 }, 1, [0.6, 0.9, 1.0], 0.6);
    }
    // red measuring beams of the Scouts, from the eye to the hero
    {
      const Mz = this.messung; let m = 0;
      for (const b of this.bilder.values()) {
        const g = b.g;
        if ((g.art !== 'spaeher' && g.typ !== 'scharfschuetze') || !(g.misst > 0) || m >= Mz.n) continue;
        const T = b.o.teil;
        if (T.auge) T.auge.getWorldPosition(_v); else _v.set(g.k.x, g.k.y, g.k.z);
        const flack = 0.55 + 0.25 * Math.sin(performance.now() / 40 + m);
        // the beam ends on the hero's chest, a little toward the scout – never through the camera itself
        const cx = kamera.position.x, cy = kamera.position.y - 0.55, cz = kamera.position.z;
        const dx = _v.x - cx, dy = _v.y - 0.15 - cy, dz = _v.z - cz, dl = Math.hypot(dx, dy, dz) || 1, rand = Math.min(1.4, dl * 0.4);
        Mz.setze(m++, _v.x, _v.y - 0.15, _v.z, cx + dx / dl * rand, cy + dy / dl * rand, cz + dz / dl * rand, Math.min(1, g.misst * 2) * flack * 0.6);
      }
      for (; m < Mz.n; m++) Mz.aus(m);
      Mz.fertig();
    }
    // Geschosse der Roboter
    const B = this.bolzen;
    let n = 0;
    for (const s of schlacht.geschosse) {
      if (n >= B.n) break;
      const rak = s.art === 'rakete', l = rak ? 0.05 : 0.035;
      B.setze(n++, s.x - s.vx * l, s.y - s.vy * l, s.z - s.vz * l, s.x, s.y, s.z, rak ? 2.6 : 1);
      if (rak && Math.random() < 0.6) this.schuss.funkenWurf(_v.set(s.x, s.y, s.z), { x: -s.vx * 0.05, y: 0.2, z: -s.vz * 0.05 }, 1, [1.0, 0.6, 0.25], 1.5);
    }
    for (; n < B.n; n++) B.aus(n);
    B.fertig();
    // Lichtsäulen beim Absetzen
    const S = this.strahlen;
    n = 0;
    for (let k = this.saeulen.length - 1; k >= 0; k--) {
      const s = this.saeulen[k]; s.rest -= dt;
      if (s.rest <= 0) { this.saeulen.splice(k, 1); continue; }
      if (n < S.n) S.setze(n++, s.x, 0, s.z, s.x, 70, s.z, 1.6 * s.rest / s.dauer);
    }
    for (; n < S.n; n++) S.aus(n);
    S.fertig();
    // Wegmarken (dauerhafte Lichtsäulen, pulsieren)
    const Mk = this.marke;
    n = 0;
    for (const m of this.marken) if (n < Mk.n) {
      // fades out as you come close (the arrow and the lanterns lead the last metres)
      const nah = kamera ? Math.max(0, Math.min(1, (Math.hypot(m.x - kamera.position.x, m.z - kamera.position.z) - 8) / 30)) : 1;
      Mk.setze(n++, m.x, 0, m.z, m.x, 55, m.z, (0.13 + 0.03 * Math.sin(this.zeit * 2)) * nah);
    }
    for (; n < Mk.n; n++) Mk.aus(n);
    Mk.fertig();
    this.boss.schritt(dt, bosse, arena, kamera);
    this.warnung.schritt(dt, schlacht, kamera, this.bilder);
    this.schwarm.schritt(dt);
    this.rauch.schritt(dt, licht);
    // Licht der Explosion klingt ab
    this.licht.intensity *= Math.max(0, 1 - 7 * dt);
    // Trümmer
    for (const im of this.trNetze) im.userData.neu = false;
    for (let k = 0; k < this.nT; k++) {
      const t = this.tr[k];
      if (t.rest <= 0) continue;
      t.rest -= dt;
      const im = this.trNetze[t.netz]; im.userData.neu = true;
      if (t.rest <= 0) { im.setMatrixAt(k, _m.makeScale(0, 0, 0)); continue; }
      t.v.y -= 20 * dt; t.p.addScaledVector(t.v, dt);
      if (t.p.y < 0.12) { t.p.y = 0.12; t.v.y *= -0.35; t.v.x *= 0.6; t.v.z *= 0.6; t.w.multiplyScalar(0.5); }
      t.d.addScaledVector(t.w, dt);
      const sk = t.gross * Math.min(1, t.rest * 2);
      im.setMatrixAt(k, _m.compose(t.p, _q.setFromEuler(_e.set(t.d.x, t.d.y, t.d.z)), _s.set(sk, sk, sk)));
    }
    for (const im of this.trNetze) { im.count = im.userData.neu ? this.nT : 0; if (im.userData.neu) im.instanceMatrix.needsUpdate = true; }
    // Aufsammler drehen sich und schweben
    for (const b of this.dinge.values()) {
      const d = b.d, o = b.o;
      if (d.still) continue;   // a prop lying where it belongs (axe in the cabinet, mug on the table)
      if (d.art === 'kater') { o.rotation.y = Math.sin(this.zeit * 0.4) * 0.8; continue; }
      if (d.art === 'bewohner') { o.rotation.y = Math.sin(this.zeit * 0.9 + d.x) * 0.5; continue; }   // a resident waits and looks around
      if (!d.ziel) { o.rotation.y += 2 * dt; o.position.y = 0.9 + Math.sin(this.zeit * 2.5 + d.x) * 0.12; continue; }
      const blitz = d.getroffen > 0.08;
      if (blitz !== b.blitz) { b.blitz = blitz; o.traverse((x) => { if (x.isMesh) x.material = blitz ? WEISS : x.userData.mat; }); }
      if (o.teil && o.teil.dreh) o.teil.dreh.rotation.y += 1.5 * dt;
    }
  }
}
