// Infinity, what you see besides the fight: portals with their preview, the stations of the quiet rooms, crystals, the
// generator, the marks over robots, helpers. Draws only what infinityspiel.js and infinity_wunder.js hand over. Few, shared
// geometries: portals, stations and helpers are there or hidden, nothing is built during a fight.
import { portalBild, portalStoff } from './infinity_portalbild.js';
import * as THREE from 'three';
import { bolzenNetz } from './schuss.js';
import { ZIELBILD } from './kampfbild.js';
import { MARKEN } from './infinity_wunder.js';
import { alsObjekt } from './modelle.js';

const css = (f) => '#' + f.toString(16).padStart(6, '0');
const NETZE = 96, HELFER = 4;
const stoff = (color, mehr = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.15, ...mehr });
const glut = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });

// words in the world: a dark plate with a coloured edge, readable from 25 m
function tafel(zeilen, farbe, gefahr = 0) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 220;
  const x = c.getContext('2d'), rahmen = farbe === 0x3a3350 ? '#8f7bd6' : css(farbe);
  x.fillStyle = 'rgba(12,16,30,0.88)'; x.strokeStyle = rahmen; x.lineWidth = 8; x.beginPath(); x.roundRect(6, 6, 500, 208, 22); x.fill(); x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle';
  const groesse = [40, 72, 36], y = [46, 108, 172], ton = [rahmen, '#ffffff', '#e6dfd0'];
  zeilen.forEach((t, i) => { let g = groesse[i]; do { x.font = `${i === 1 ? 800 : 600} ${g}px "Barlow Condensed", sans-serif`; g -= 2; } while (x.measureText(t).width > 470 && g > 16); x.fillStyle = ton[i]; x.fillText(t, 256, y[i]); });
  // how dangerous it is: up to three red teeth in the corner
  for (let i = 0; i < gefahr; i++) { x.fillStyle = '#ff4a3a'; x.beginPath(); x.moveTo(480 - i * 30, 66); x.lineTo(466 - i * 30, 32); x.lineTo(494 - i * 30, 32); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  s.scale.set(5, 2.15, 1); s.renderOrder = 9;
  return s;
}

ZIELBILD.kristall = () => {
  const o = new THREE.Group(), m = stoff(0x5fe6ff, { emissive: 0x1aa0d0, emissiveIntensity: 0.9, flatShading: true });
  for (const [x, z, h, n] of [[0, 0, 1.6, 0.06], [0.32, 0.1, 1.0, 0.35], [-0.28, 0.2, 0.85, -0.3], [0.05, -0.32, 0.7, 0.1]]) { const k = new THREE.Mesh(new THREE.ConeGeometry(0.24, h, 5), m); k.position.set(x, h / 2, z); k.rotation.z = -n; o.add(k); }
  return o;
};
ZIELBILD.magnet = () => {
  const o = new THREE.Group(), rot = stoff(0xd8352a), hell = stoff(0xe8edf4), licht = glut(0xff4fa0), b = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.17, 8, 16, Math.PI), rot); b.position.y = 1.35; o.add(b);
  for (const x of [-0.5, 0.5]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.35, 8), hell); s.position.set(x, 1.18, 0); o.add(s); } const f = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 0.7, 6), stoff(0x26314a)); f.position.y = 0.35; const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), licht); l.position.y = 0.95; o.add(f, l);
  return o;
};
ZIELBILD.generator = () => {
  const o = new THREE.Group(), dunkel = stoff(0x26314a), gelb = stoff(0xffc53d), licht = glut(0x5fe6ff);
  const t = (g, m, y) => { const k = new THREE.Mesh(g, m); k.position.y = y; o.add(k); return k; };
  t(new THREE.CylinderGeometry(1.05, 1.2, 0.4, 8), dunkel, 0.2); t(new THREE.CylinderGeometry(0.55, 0.55, 1.6, 12), licht, 1.2);
  t(new THREE.CylinderGeometry(0.95, 0.75, 0.35, 8), gelb, 2.2); t(new THREE.SphereGeometry(0.35, 12, 8), licht, 2.55);
  for (let i = 0; i < 4; i++) { const w = i * Math.PI / 2 + 0.4, k = t(new THREE.BoxGeometry(0.18, 1.8, 0.18), gelb, 1.2); k.position.x = Math.cos(w) * 0.8; k.position.z = Math.sin(w) * 0.8; }
  return o;
};

// a tiny cleaning robot with a broom and very large eyes: the false boss
export function putzroboter() {
  const o = new THREE.Group(); o.teil = {}; const weiss = stoff(0xf4ecdc), blau = stoff(0x2f7fd0), dunkel = glut(0x10131c), auge = glut(0x8dfaff);
  const t = (g, m, x, y, z) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); k.castShadow = true; o.add(k); return k; };
  t(new THREE.SphereGeometry(0.3, 16, 12), weiss, 0, 0.38, 0); t(new THREE.CylinderGeometry(0.31, 0.31, 0.1, 16), blau, 0, 0.3, 0);
  t(new THREE.BoxGeometry(0.12, 0.22, 0.4), dunkel, 0.23, 0.46, 0); for (const z of [-0.1, 0.1]) t(new THREE.SphereGeometry(0.065, 10, 8), auge, 0.29, 0.47, z);
  const stiel = t(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6), stoff(0x9a6a3c), 0.25, 0.42, 0.32); stiel.rotation.z = 0.5;
  t(new THREE.BoxGeometry(0.12, 0.14, 0.3), stoff(0xffc53d), 0.44, 0.08, 0.32); for (const z of [-0.2, 0.2]) { const r = t(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 12), dunkel, 0, 0.1, z); r.rotation.x = Math.PI / 2; }
  return o;
}
// a boss body: an AEGIS body made big, with something of its own on top (front +x)
const AUFSATZ = {
  schrott(o) { const g = stoff(0xd9a63a, { metalness: 0.5 }); for (let i = 0; i < 6; i++) { const w = i / 6 * 6.283, z = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.5, 4), g); z.position.set(Math.cos(w) * 0.34, 2.95, Math.sin(w) * 0.34); o.add(z); } const r = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.22, 10), g); r.position.y = 2.68; o.add(r); },
  schaffner(o) { const K = o.teil && o.teil.kopf, y = K ? 0 : 1.72, b = stoff(0x2a3f7a), g = stoff(0xffc53d, { metalness: 0.4 }), m = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.23, 0.16, 16), b), s = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.06, 16), g), v = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.035, 0.34), b); m.position.y = y + 0.31; s.position.y = y + 0.22; v.position.set(0.24, y + 0.2, 0); (K || o).add(m, s, v);
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), glut(0x3ddc84)), H = o.teil && o.teil.unterarm_l; if (H) l.position.set(0.12, -0.34, 0); else l.position.set(0.35, 1.0, -0.5); (H || o).add(l); },   // the signal lamp in his hand
  architekt(o) { const w = glut(0xb8a0ff), K = o.teil && o.teil.kopf, y = K ? 0.5 : 2.2; for (let i = 0; i < 3; i++) { const q = new THREE.Mesh(new THREE.TorusGeometry(0.3 + i * 0.13, 0.018, 4, 4), w); q.position.y = y + i * 0.1; q.rotation.set(Math.PI / 2, 0, i * 0.5); (K || o).add(q); } const s = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.8, 0.5), stoff(0xf4ecdc)); s.position.set(-0.32, 1.1, 0); o.add(s); },
  laeufer(o) { const g = glut(0xffc53d), k = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.42), g); k.position.set(-0.4, 1.35, 0); o.add(k); },
};
export function bossFigur(wer, koerper, gross) {
  const w = new THREE.Group(), o = koerper; AUFSATZ[wer] && AUFSATZ[wer](o); o.scale.setScalar(gross); w.add(o); w.teil = o.teil || {}; const P = o.userData.pose; w.userData = { ...o.userData };
  if (P) w.userData.pose = (g, b, dt) => { o.position.set(0, 0, 0); P(g, b, dt); o.position.multiplyScalar(gross); };   // poses add to the height of the body
  return w;
}
// the echo: Funke's own body, all of it violet light. Without the model: a violet body of simple shapes
export function echoFigur(modell) {
  const o = new THREE.Group(); o.teil = {}; const koerper = stoff(0x4b2f8f, { emissive: 0x6a35d8, emissiveIntensity: 0.55 }), hell = glut(0xc79bff);
  if (modell) { const f = alsObjekt(modell, (art) => (/^(leucht|licht|glimm)/.test(art) ? hell : koerper)); f.rotation.y = Math.PI / 2; o.add(f);
    const T = f.teil; o.userData.pose = (g) => { const s = Math.sin(g.gang * 2.2) * Math.min(0.7, g.tempo * 0.12); if (T.bein_l) T.bein_l.rotation.x = s; if (T.bein_r) T.bein_r.rotation.x = -s; }; }   // models face +z, robots +x
  else { const k = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.0, 4, 10), koerper); k.position.y = 0.95; const v = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.3), hell); v.position.set(0.3, 1.6, 0); o.add(k, v); }
  return o;
}

function stand(art) {
  const o = new THREE.Group(), t = (g, m, x, y, z) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); k.castShadow = true; o.add(k); return k; };
  if (art === 'haendler') {   // a small bodega counter with a striped awning, the traveller behind it
    const holz = stoff(0x8a5a34), rot = stoff(0xd8483a), weiss = stoff(0xf4ecdc), mantel = stoff(0x2c2350);
    t(new THREE.BoxGeometry(2.6, 1.0, 0.8), holz, 0, 0.5, 0.6); t(new THREE.BoxGeometry(2.8, 0.1, 1.0), weiss, 0, 1.05, 0.6);
    for (const x of [-1.3, 1.3]) t(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), holz, x, 1.3, 1.0);
    for (let i = 0; i < 7; i++) { const s = t(new THREE.BoxGeometry(0.4, 0.06, 1.7), i % 2 ? weiss : rot, -1.2 + i * 0.4, 2.6, 0.5); s.rotation.x = 0.22; }
    t(new THREE.ConeGeometry(0.5, 1.6, 10), mantel, 0, 0.9, -0.3); t(new THREE.SphereGeometry(0.26, 12, 10), mantel, 0, 1.75, -0.3);
    for (const x of [-0.09, 0.09]) t(new THREE.SphereGeometry(0.04, 6, 6), glut(0xffd36a), x, 1.77, -0.06);
    for (const [x, f] of [[-0.8, 0x5fe6ff], [0, 0xb56bff], [0.8, 0xffc53d]]) t(new THREE.OctahedronGeometry(0.17), glut(f), x, 1.35, 0.6);
  } else if (art === 'opfer') {   // a black altar, a violet flame
    const stein = stoff(0x1d1a2b), gold = stoff(0xd9a63a, { metalness: 0.5, roughness: 0.4 });
    t(new THREE.CylinderGeometry(1.5, 1.7, 0.3, 6), stein, 0, 0.15, 0); t(new THREE.CylinderGeometry(0.6, 0.9, 0.9, 6), stein, 0, 0.75, 0); t(new THREE.TorusGeometry(0.62, 0.05, 6, 24), gold, 0, 1.2, 0).rotation.x = Math.PI / 2;
    t(new THREE.ConeGeometry(0.32, 1.1, 8), glut(0xa45cff), 0, 1.75, 0); t(new THREE.ConeGeometry(0.17, 0.7, 8), glut(0xf0dcff), 0, 1.6, 0);
  } else {   // healing: a green light column with a cross
    const weiss = stoff(0xf4ecdc), gruen = glut(0x3ddc84);
    t(new THREE.CylinderGeometry(1.2, 1.4, 0.25, 20), weiss, 0, 0.12, 0); t(new THREE.TorusGeometry(1.15, 0.07, 6, 32), gruen, 0, 0.27, 0).rotation.x = Math.PI / 2;
    t(new THREE.BoxGeometry(0.3, 1.1, 0.3), gruen, 0, 2.0, 0); t(new THREE.BoxGeometry(1.1, 0.3, 0.3), gruen, 0, 2.0, 0);
  }
  return o;
}

export class Infinitybild {
  constructor(scene) {
    this.scene = scene; this.zeit = 0; this.stationen = {}; this.offen = [];
    // portals
    const ring = new THREE.TorusGeometry(1.62, 0.1, 7, 40), flaeche = new THREE.CircleGeometry(1.68, 48), stein = new THREE.DodecahedronGeometry(0.2, 0), fels = stoff(0x2a3150, { flatShading: true });
    this.tore = [0, 1, 2].map((nr) => {
      const o = new THREE.Group(), R = new THREE.Mesh(ring, glut(0xffffff)), F = new THREE.Mesh(flaeche, portalStoff()), S = new THREE.InstancedMesh(stein, fels, 16);
      // broken stones hang around the rim and drift
      for (let i = 0; i < 16; i++) { const w = i / 16 * 6.283, r = 1.86 + (i * 7 % 5) * 0.07; S.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(w) * r, Math.sin(w) * r, (i % 3 - 1) * 0.12), new THREE.Quaternion().setFromEuler(new THREE.Euler(i, i * 2.1, 0)), new THREE.Vector3(1 + i % 3 * 0.35, 0.8 + i % 4 * 0.25, 1))); }
      R.position.y = F.position.y = S.position.y = 1.85; F.position.z = 0.02; S.castShadow = true; o.add(R, F, S); o.visible = false; scene.add(o);
      return { o, R, F, S, tafel: null, t: 0 };
    });
    // marks: a diamond over the head and a ring at the feet
    const M = (g) => { const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.95 }), NETZE); m.count = 0; m.frustumCulled = false; m.setColorAt(0, new THREE.Color()); scene.add(m); return m; };
    this.raute = M(new THREE.OctahedronGeometry(0.17)); this.fuss = M(new THREE.TorusGeometry(1, 0.06, 5, 24).rotateX(Math.PI / 2));
    this.band = bolzenNetz(10, [1.0, 0.3, 0.65], 0.7); scene.add(this.band.netz);
    this.helfer = M(new THREE.IcosahedronGeometry(0.28, 0)); this.spuren = [];
    this.schuesse = bolzenNetz(24, [0.7, 0.5, 1.0], 0.5); scene.add(this.schuesse.netz);
    // what the big cards set loose (infinity_effekte.js): axes, suns, pulls, small tanks; and what the fusions change on the rifle
    this.sonne = M(new THREE.IcosahedronGeometry(1, 1)); this.huelle = M(new THREE.IcosahedronGeometry(1, 1)); this.huelle.material.opacity = 0.35; this.huelle.material.depthWrite = false;
    this.ring2 = M(new THREE.TorusGeometry(1, 0.035, 5, 40).rotateX(Math.PI / 2)); this.kleine = M(new THREE.CapsuleGeometry(0.13, 0.3, 4, 8));
    this.leer = new THREE.DataTexture(new Uint8Array(4), 1, 1); this.leer.needsUpdate = true;
    // warnings on the ground: the whole area at once, a disc that fills it until the blow
    this.scheibe = M(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2)); this.scheibe.material.opacity = 0.34; this.scheibe.material.depthWrite = false; this.gefahren = [];
    this.aexte = []; this.faden = []; this.kreisel = null; this.fs = null; this.wrack = M(new THREE.BoxGeometry(0.7, 0.45, 0.5)); this.zierde = new THREE.Group(); this.zierden = {}; this.fus = [];
    this._m = new THREE.Matrix4(); this._f = new THREE.Color(); this._q = new THREE.Quaternion(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3();
  }
  // everything that is only there for the fight (the comic pictures leave it out)
  alles() { return [...this.tore.map((T) => T.o), this.raute, this.fuss, this.band.netz, this.helfer, this.schuesse.netz, this.sonne, this.huelle, this.ring2, this.kleine, this.scheibe, this.wrack, ...this.aexte]; }
  // L: [{ x, z, farbe, zeilen: [colour name, room, reward] }]; empty: closed
  portale(L) {
    this.tore.forEach((T, i) => {
      const p = L[i]; T.o.visible = !!p; const b = T.F.material.uniforms.uBild; if (b.value && b.value !== this.leer) b.value.dispose(); b.value = null;
      if (T.tafel) { T.o.remove(T.tafel); T.tafel.material.map.dispose(); T.tafel.material.dispose(); T.tafel = null; }
      if (!p) return;
      T.o.position.set(p.x, p.y || 0, p.z); T.R.material.color.setHex(p.farbe === 0x3a3350 ? 0x8f7bd6 : p.farbe); T.F.material.uniforms.uFarbe.value.setHex(p.farbe === 0x3a3350 ? 0x6a4fc0 : p.farbe); T.t = -0.12 * i;
      T.o.scale.setScalar(p.raum === undefined ? 0.85 : 1.15); T.F.material.uniforms.uBild.value = p.raum === undefined ? this.leer : portalBild(p.raum, p.farbe);
      T.tafel = tafel(p.zeilen, p.farbe, p.gefahr); T.tafel.position.y = 4.75; T.o.add(T.tafel);
    });
  }
  // the axe of the hero as a model for the flying ones: a function that makes one
  setzeAxt(mach) {
    for (let i = 0; i < 4; i++) {
      const o = new THREE.Group(), a = mach && mach(), glutH = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 5, 22, Math.PI * 1.3), new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.75, toneMapped: false, depthWrite: false }));
      if (a) { a.position.y = -0.35; o.add(a); } else { const s = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.1, 0.08), stoff(0x9a6a3c)), k = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.06), glut(0xffa03a)); k.position.set(0.2, 0.45, 0); o.add(s, k); }
      const d = new THREE.Group(); d.add(o, glutH); o.scale.setScalar(1.25); d.visible = false; this.scene.add(d); this.aexte.push(d);
    }
  }
  gefahr(x, z, r, dauer, farbe = 0xff3b20, y = 0) { if (this.gefahren.length < 44) this.gefahren.push({ x, z, r, dauer, farbe, y, t: 0 }); }
  // bosses: beams from the magnets, scrap that circles the Scrap King, the echo's sun and axe
  baender(L, g) { this.faden = L.map((m) => [m.x, 1.3, m.z, g.k.x, g.k.y + g.a.h * 0.6, g.k.z]); }
  schrott(g, f) { this.kreisel = g && f > 0.02 ? { g, n: Math.ceil(f * 14) } : null; }
  feindSonne(s) { this.fs = s; }
  feindAxt(w) { if (!this.aexte.length) return; if (!this.fa) { this.fa = this.aexte[0].clone(); this.scene.add(this.fa); } this.fa.visible = !!w; if (w) { this.fa.position.set(w.x, 1.2, w.z); this.fa.rotation.set(Math.PI / 2, 0, -this.zeit * 22); } }
  // the fusions of this run: small lights that circle the rifle (they hang on the camera, see schritt)
  zier(ids) {
    this.fus = ids; this.zierde.clear();
    const kugel = (f, r) => new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), glut(f));
    if (ids.includes('x_labyrinth')) for (let i = 0; i < 3; i++) { const k = kugel(0x42f0e0, 0.012); k.userData = { w: i * 2.1, r: 0.075, v: 4, z: -0.62 }; this.zierde.add(k); }
    if (ids.includes('x_sonne')) for (let i = 0; i < 6; i++) { const k = kugel(i % 2 ? 0xffd36a : 0xff7a1f, 0.009); k.userData = { w: i * 1.05, r: 0.05, v: -6, z: -0.42 }; this.zierde.add(k); }
    if (ids.includes('x_bumerang')) for (let i = 0; i < 2; i++) { const k = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.006, 4, 16, 1.6), glut(0xffc53d)); k.userData = { w: i * Math.PI, r: 0, v: 7, z: -0.5, dreh: true }; this.zierde.add(k); }
  }
  station(art, x, z) {
    for (const o of Object.values(this.stationen)) o.visible = false;
    if (!art) return;
    let o = this.stationen[art];
    if (!o) { o = this.stationen[art] = stand(art); this.scene.add(o); }
    o.position.set(x, 0, z); o.visible = true; this.dreh = art === 'haendler';
  }
  // a helper's or a card's extra round
  strahl(ax, ay, az, bx, by, bz) { this.spuren.push([ax, ay, az, bx, by, bz, 0.12]); if (this.spuren.length > this.schuesse.n) this.spuren.shift(); }
  weg() { this.portale([]); this.station(null); this.spuren.length = 0; this.gefahren.length = 0; this.zier([]); this.schritt(0, null, null, null); }

  _effekte(P, k, kamera, t, dt) {
    const E = P && P.effekte, S = E ? E.sonnen : [], F = E ? E.felder : [], kl = P ? P.spaeter : []; let n = 0, r = 0;
    for (const s of S) {
      const g = Math.min(1, s.uhr * 2) * (1 + 0.08 * Math.sin(t * 11)); this._f.setHex(0xffe08a); this._setze(this.sonne, n, s.x, 1.5, s.z, 0.75 * g, t * 3); this._f.setHex(0xff6a1a); this._setze(this.huelle, n++, s.x, 1.5, s.z, 1.35 * g, -t * 2);
      this._f.setHex(0xff8a2a); this._setze(this.ring2, r++, s.x, 0.14, s.z, s.r * g, t);
    }
    for (const f of F) { const g = 0.3 + f.uhr % 0.8; this._f.setHex(0x1a0f33); this._setze(this.sonne, n, f.x, 1.1, f.z, 0.55, t * 4); this._f.setHex(0x8a4dff); this._setze(this.huelle, n++, f.x, 1.1, f.z, 0.85, -t * 5); this._setze(this.ring2, r++, f.x, 0.14, f.z, f.r * g, t); }
    if (this.fs) { const f = this.fs; this._f.setHex(0xf0dcff); this._setze(this.sonne, n, f.x, 1.5, f.z, 0.8, t * 3); this._f.setHex(0x8a35ff); this._setze(this.huelle, n++, f.x, 1.5, f.z, 1.4, -t * 2); this._setze(this.ring2, r++, f.x, 0.14, f.z, 2.6, t); }
    let u = 0; this.gefahren = this.gefahren.filter((g) => (g.t += dt) < g.dauer);
    for (const g of this.gefahren) { if (u > NETZE - 3) break; this._f.setHex(g.farbe); this._setze(this.scheibe, u++, g.x, g.y + 0.1, g.z, g.r, 0); this._setze(this.scheibe, u++, g.x, g.y + 0.12, g.z, g.r * Math.min(1, g.t / g.dauer), 0); if (r < NETZE) this._setze(this.ring2, r++, g.x, g.y + 0.14, g.z, g.r, 0); } this._fertig(this.scheibe, u);
    let q = 0; if (this.kreisel) { const { g, n: m } = this.kreisel; for (; q < m; q++) { this._f.setHex([0x8a93a6, 0xb5482f, 0x3d5a8c, 0xd9a63a][q % 4]); const a = t * 1.6 + q * 2.4; this._setze(this.wrack, q, g.k.x + Math.cos(a) * (1.7 + q % 3 * 0.35), g.k.y + 0.6 + q % 5 * 0.55, g.k.z + Math.sin(a) * (1.7 + q % 3 * 0.35), 1 + q % 2 * 0.6, a * 2); } } this._fertig(this.wrack, q);
    this._fertig(this.sonne, n); this._fertig(this.huelle, n); this._fertig(this.ring2, r);
    let m = 0; this._f.setHex(0xe4e9f0);
    for (const s of kl) if (s.von && m < NETZE) { const q = 1 - s.uhr / s.ganz; this._setze(this.kleine, m++, s.von[0] + (s.x - s.von[0]) * q, s.von[1] + (s.y + 0.3 - s.von[1]) * q + Math.sin(q * Math.PI) * 2.4, s.von[2] + (s.z - s.von[2]) * q, 1.4, t * 9); }
    this._fertig(this.kleine, m);
    // axes: the thrown one, then those of the firestorm
    const w = E && E.wurf, A = this.aexte; if (!A.length) return;
    A[0].visible = !!w; if (w) { A[0].position.set(w.x, w.y, w.z); A[0].rotation.set(Math.PI / 2, 0, -t * 24); }
    for (let i = 1; i < A.length; i++) { const an = !!(E && k && i <= E.kreis), a = E ? E.dreh + i * 2 * Math.PI / 3 : 0; A[i].visible = an; if (an) { A[i].position.set(k.x + Math.cos(a) * 2.7, k.y + 1.2 + 0.2 * Math.sin(t * 3 + i), k.z + Math.sin(a) * 2.7); A[i].rotation.set(Math.PI / 2, 0, -t * 18); } }
    this.zierde.visible = !!(kamera && this.fus.length);
    if (this.zierde.visible) {
      if (this.zierde.parent !== this.scene) this.scene.add(this.zierde);
      this.zierde.position.copy(kamera.position); this.zierde.quaternion.copy(kamera.quaternion);
      for (const o of this.zierde.children) { const u = o.userData, a = u.w + t * u.v; o.position.set(0.17 + Math.cos(a) * u.r, -0.14 + Math.sin(a) * u.r, u.z); if (u.dreh) o.rotation.z = a; }
    }
  }
  schritt(dt, wunder, gegner, k, P = null, kamera = null) {
    this.zeit += dt; const t = this.zeit; this._effekte(P, k, kamera, t, dt);
    for (const T of this.tore) if (T.o.visible && k) { T.o.rotation.y = Math.atan2(k.x - T.o.position.x, k.z - T.o.position.z); T.F.material.uniforms.uZeit.value = t + T.o.position.x; T.t += dt; const a = Math.max(0.01, Math.min(1, T.t / 0.45)), f = a < 1 ? a * (2 - a) * 1.08 : 1; T.F.material.uniforms.uAuf.value = Math.min(1, f); T.R.scale.setScalar(f * (1 + 0.015 * Math.sin(t * 3))); T.S.scale.setScalar(f); T.S.rotation.z = t * 0.12; }
    if (k) for (const o of Object.values(this.stationen)) if (o.visible && this.dreh) o.rotation.y = Math.atan2(k.x - o.position.x, k.z - o.position.z);
    let n = 0, b = 0;
    if (gegner) for (const g of gegner) {
      if (!g.marken || g.leben <= 0) continue;
      for (let i = 0; i < g.marken.length && n < NETZE; i++, n++) {
        this._f.setHex(MARKEN[g.marken[i]].farbe);
        const s = (i - (g.marken.length - 1) / 2) * 0.45;
        this._setze(this.raute, n, g.k.x + s, g.k.y + g.a.h + 0.75 + 0.06 * Math.sin(t * 4 + g.nr), g.k.z, 1, t * 2);
        this._setze(this.fuss, n, g.k.x, g.k.y + 0.12, g.k.z, g.a.r + 0.35 + i * 0.2, 0);
      }
      if (g.band && g.band.leben > 0 && g.nr < g.band.nr && b < this.band.n) this.band.setze(b++, g.k.x, g.k.y + g.a.h * 0.6, g.k.z, g.band.k.x, g.band.k.y + g.band.a.h * 0.6, g.band.k.z, 0.9);
    }
    for (const M of [this.raute, this.fuss]) this._fertig(M, n);
    for (const f of this.faden) if (b < this.band.n) this.band.setze(b++, ...f, 1.6);
    this.band.netz.visible = b > 0;
    for (; b < this.band.n; b++) this.band.aus(b); this.band.fertig();
    const H = wunder ? wunder.helfer : []; let h = 0;
    for (const x of H.slice(0, HELFER)) { this._f.setHex(x.art === 'turm' ? 0xffc53d : x.art === 'geist' ? 0x7dffb0 : 0xff9a3d); this._setze(this.helfer, h++, x.x, x.y + 0.1 * Math.sin(t * 5 + h), x.z, 1, t * 3); }
    this._fertig(this.helfer, h);
    let s = 0;
    this.spuren = this.spuren.filter((x) => (x[6] -= dt) > 0);
    for (const x of this.spuren) this.schuesse.setze(s++, x[0], x[1], x[2], x[3], x[4], x[5], x[6] * 9);
    this.schuesse.netz.visible = s > 0;
    for (; s < this.schuesse.n; s++) this.schuesse.aus(s); this.schuesse.fertig();
  }
  _setze(M, i, x, y, z, g, w) { this._q.setFromAxisAngle(OBEN, w); M.setMatrixAt(i, this._m.compose(this._p.set(x, y, z), this._q, this._s.set(g, 1, g))); M.setColorAt(i, this._f); }
  _fertig(M, n) { M.count = n; M.instanceMatrix.needsUpdate = true; if (M.instanceColor) M.instanceColor.needsUpdate = true; }
}
const OBEN = new THREE.Vector3(0, 1, 0);
