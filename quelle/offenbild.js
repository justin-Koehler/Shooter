// What the open world puts into the city: flames, people to help, rubble, signs over heads, firefighters, posters, the props of the
// heroes' small scenes. Everything hangs in one group and is thrown away again; heights come from boden(x, z).
import { FIGUR } from './erste_grenze.js';
import { SZENEN } from './heldenszenen.js';
import * as THREE from 'three';
import { ZUNGE_F } from './feuerbild.js';
import { figurNetz } from './leute.js';
import { aegisFigur, LEUCHT } from './aegisfigur.js';
import { feuerwehr } from './feuerwehr.js';
import { alsObjekt, gesicht } from './modelle.js';
import { unfallauto } from './unfallauto.js';
import { Feuer } from './feuer.js';
import { Form } from './brooklynform.js';
import { bauStoff } from './brooklynstoff.js';
import { limousine } from './brooklynplatz.js';
import { zeichneSchild, zeichneErfolg } from './offenzeichen.js';
import { SYMBOLE } from './offenplan.js';

const DRINNEN = [[45, 49.5], [50.8, 49.6], [43, 52.5], [50.5, 53.6], [45, 56], [52.4, 57], [41.6, 49.8], [48.8, 56.6]];   // clear of the truck in the left bay and of the columns
// the relief robots wear blue eyes; when AEGIS turns they go back to the red of every other AEGIS unit (Justin, 30 Dec)
const HILFSBLAU = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.7, 2.6) });
export const klemm = (x) => Math.max(0, Math.min(1, x)), weich = (x) => x * x * (3 - 2 * x);
const MANTEL = [0x8a5a3a, 0x3f6f86, 0x7a3a4a, 0x4f7a52, 0x6a5a8a, 0xb07a3a, 0x3a4a6a];
const ZUNGE_V = `attribute vec4 aOrt; uniform vec3 uFuss; uniform float uGross; varying vec2 vU; varying float vS;
  void main() { vec3 o = uFuss + vec3( aOrt.x, 0.02, aOrt.y ) * uGross, z = cameraPosition - o; vec2 s = normalize( vec2( z.z, -z.x ) + 1e-4 ); float h = aOrt.z * uGross;
    vU = vec2( position.x * 2.0, position.y ); vS = aOrt.w; o.xz += s * position.x * h * 0.78; o.y += position.y * h; gl_Position = projectionMatrix * viewMatrix * vec4( o, 1.0 ); }`;
let _wolke = null;
const wolke = () => { if (_wolke) return _wolke; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), v = x.createRadialGradient(32, 32, 4, 32, 32, 31); v.addColorStop(0, 'rgba(255,255,255,0.75)'); v.addColorStop(0.6, 'rgba(255,255,255,0.4)'); v.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = v; x.fillRect(0, 0, 64, 64); return (_wolke = new THREE.CanvasTexture(c)); };
export const stoff = (f, r = 0.85, m = 0) => new THREE.MeshStandardMaterial({ color: f, roughness: r, metalness: m }), kiste = (w, h, d, s) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), s); q.castShadow = q.receiveShadow = true; return q; };
export const maltafel = (w, h, mal) => { const c = document.createElement('canvas'); c.width = w; c.height = h; mal(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// a paper crane (Ori's scenes)
function kranich(farbe) { const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.16, -0.24, 0.1, -0.02, 0, 0.03, -0.1, 0, 0, 0.16, 0, 0.03, -0.1, 0.24, 0.1, -0.02, 0, 0.02, 0.1, 0, 0.16, 0.24, 0, 0, 0.02, 0, 0.02, -0.04, 0, 0.12, -0.26, 0, 0, 0.04], 3)); g2.computeVertexNormals(); return new THREE.Mesh(g2, new THREE.MeshStandardMaterial({ color: farbe, side: THREE.DoubleSide, roughness: 0.9 })); }
// fire strength per car state: 1 crash, 2 catches, 3 on fire, 4 critical, 5 put out, 6 burnt out
const BRAND = [0, 0.25, 0.65, 1, 0, 0];
export const SCHILD_WEIT = 130;   // metres: from here on the sign of a mission is visible
const ERFOLG_DAUER = 5;
// both arms forward, the rifle away: a robot that has something heavy in its hands (d.traegt)
function heben(o, an) {
  const T = o.teil; if (!T) return; if (T.waffe) T.waffe.visible = !an; if (!an) return;
  for (const n of ['l', 'r']) { T['arm_' + n]?.rotation.set(0, 0, 0.75); T['unterarm_' + n]?.rotation.set(0, 0, 0.8); }
}

export class Offenbild {
  constructor(scene, { leute, helden, figurStoff, boden, funken = () => {}, stufe = () => 'mittel', kamera = null, wirkung = null }) { Object.assign(this, { leute, helden, figurStoff, boden, funken, stufe, kamera, wirkung, t: 0, dinge: [], zu: new Map(), schilder: new Map() }); this.g = new THREE.Group(); this.g.name = 'offenewelt'; scene.add(this.g); }
  ort(o, x, z, gier = 0, hoch = 0) { o.position.set(x, this.boden(x, z) + hoch, z); o.rotation.y = gier; return o; }
  _dazu(o, lauf = null, gruppe = null) { const d = { o, lauf, gruppe, t: 0 }; this.g.add(o); this.dinge.push(d); return d; }
  weg(d) { const i = this.dinge.indexOf(d); if (i >= 0) this.dinge.splice(i, 1); this.g.remove(d.o); d.ende?.(); if (d.eigen) d.o.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); }); }
  raeume(gruppe) { for (const d of this.dinge.filter((q) => q.gruppe === gruppe)) this.weg(d); for (const [id, d] of this.zu) if (d.gruppe === gruppe) this.zu.delete(id); }

  // painted flames with a column of smoke; stark 1..0 shrinks them
  feuer(x, z, gross = 1, gruppe = null, hoch = 0) {
    const o = new THREE.Group(), n = 15, A = new Float32Array(n * 4), e = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), g = new THREE.InstancedBufferGeometry(); g.index = e.index; g.setAttribute('position', e.attributes.position);
    for (let i = 0; i < n; i++) { const q = Math.sqrt((i + 0.4) / n), a = i * 2.39996, s = Math.abs(Math.sin(i * 12.9898 + x) * 43758.5453) % 1; A.set([Math.cos(a) * q * 0.75, Math.sin(a) * q * 0.75, 0.75 + (1 - q) * 1.15 + s * 0.5, s], i * 4); }
    g.setAttribute('aOrt', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
    const u = { uZeit: { value: 0 }, uFuss: { value: new THREE.Vector3(x, this.boden(x, z) + hoch, z) }, uGross: { value: gross } }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: ZUNGE_V, fragmentShader: ZUNGE_F, side: THREE.DoubleSide })); m.frustumCulled = false; o.add(m);
    const R = Array.from({ length: 6 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: wolke(), color: 0x2c2338, transparent: true, depthWrite: false })); s.userData.p = i / 6; o.add(s); return s; }), glut = new THREE.PointLight(0xff8a3a, 14 * gross, 11, 2); glut.position.set(x, u.uFuss.value.y + 1, z); o.add(glut);
    const d = this._dazu(o, (q, dt) => { u.uZeit.value = this.t; u.uGross.value = gross * Math.max(0.05, 1 - (q.stand || 0) * 0.85); glut.intensity = (11 + 3 * Math.sin(this.t * 17)) * gross * (1 - (q.stand || 0) * 0.8);
      for (const s of R) { const p = (s.userData.p + this.t * 0.16) % 1; s.position.set(x + Math.sin(p * 5 + s.userData.p * 9) * 0.5 + p * 1.4, u.uFuss.value.y + 1.2 + p * 7 * gross, z); s.scale.setScalar((0.8 + p * 3) * gross); s.material.opacity = 0.62 * Math.min(1, p * 5) * (1 - p); s.material.color.setHex((q.stand || 0) > 0.15 ? 0xe9e2ea : 0x2c2338); } }, gruppe); d.eigen = true; return d;
  }
  mensch(x, z, i = 0, { kind = false, gier = i * 2.4, gruppe = null, farbe = MANTEL[i % 7], wer = null, fein = false } = {}) { const f = figurNetz(farbe, this.leute, null, i, wer, { fein }); if (kind) f.scale.setScalar(0.68); f.traverse((m) => { if (m.isMesh) m.castShadow = true; }); this.ort(f, x, z, gier); return Object.assign(this._dazu(f, null, gruppe), { fig: f }); }
  // someone of Station 9 (feuerwehr.js): 'ruiz', 'wehr1'..'wehr3'; helmet colour and axe only matter until the model has come
  wehrmann(wer, x, z, { gier = 0, gruppe = null, axt = false, helm = '#e0a92e' } = {}) { const f = feuerwehr(wer); if (f.userData.alt) { this.helm(f, helm); if (axt) this.axt(f); } if (axt) { f.userData.beuge(0.7); f.userData.axt(true); } this.ort(f, x, z, gier); return Object.assign(this._dazu(f, null, gruppe), { fig: f }); }
  // stands about: breathes and turns to whoever is close
  steht(d, zu = null) { const f = d.fig, g0 = f.rotation.y, ph = f.position.x * 3; d.lauf = () => { const p = this.spieler, w = p && Math.hypot(p.x - f.position.x, p.z - f.position.z) < 9 ? Math.atan2(p.x - f.position.x, p.z - f.position.z) : zu ?? g0; f.rotation.y += Math.atan2(Math.sin(w - f.rotation.y), Math.cos(w - f.rotation.y)) * 0.08; f.rotation.z = Math.sin(this.t * 1.1 + ph) * 0.012; }; return d; }
  geht(d, nach, tempo = 2.1, dann = null) {
    const f = d.fig; f.userData.hocke && f.userData.hocke(false);
    d.lauf = (q, dt) => { const dx = nach[0] - f.position.x, dz = nach[1] - f.position.z, l = Math.hypot(dx, dz); q.t += dt; if (l < 0.6 || q.t > 40) { if (dann) dann(d); else this.weg(d); return; } const s = Math.min(l, tempo * dt); f.position.x += dx / l * s; f.position.z += dz / l * s; f.position.y = this.boden(f.position.x, f.position.z); f.rotation.y = Math.atan2(dx, dz); if (f.userData.gehe) f.userData.gehe(Math.sin(q.t * tempo * 3.2) * 0.5); };
  }
  helm(f, farbe) {   // a fire helmet and the bright stripes of the turnout coat
    const R = f.children[0].teil && f.children[0].teil.rumpf; if (!R) return; const b = new THREE.Box3(), i = new THREE.Matrix4(); f.updateMatrixWorld(true); i.copy(R.matrixWorld).invert(); R.traverse((m) => { if (m.isMesh && m.parent === R) { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox); } });
    const h = new THREE.Group(), s = stoff(farbe, 0.42), k = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 10, 0, 7, 0, 1.6), s); k.scale.set(1, 1.05, 1.2); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.215, 0.022, 22), s); r.scale.set(0.95, 1, 1.28); r.position.set(0, 0.01, 0.035); const l = kiste(0.035, 0.05, 0.3, s); l.position.set(0, 0.145, 0); const m = kiste(0.09, 0.1, 0.02, stoff('#a3423d', 0.5)); m.position.set(0, 0.075, -0.185); m.rotation.x = 0.25; h.add(k, r, l, m); h.position.set(0, b.max.y - 0.13, (b.min.z + b.max.z) / 2 * 0.3); R.add(h);
    for (const y of [0.34, 0.2]) { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.235, 0.04, 18, 1, true), stoff('#e8dc6a', 0.4)); q.scale.set(1, 1, 0.72); q.position.y = b.min.y + (b.max.y - b.min.y) * y; R.add(q); }
  }
  truemmer(x, z, gruppe, gross = 1) {
    const o = new THREE.Group(), r = (i) => Math.abs(Math.sin(i * 91.7 + x * 3.1 + z) * 4375.5) % 1, S = [stoff('#b8705a'), stoff('#d9c3a8'), stoff('#8c6070')];
    for (let i = 0; i < 9; i++) { const q = kiste(0.4 + r(i) * 0.7, 0.18 + r(i + 9) * 0.24, 0.3 + r(i + 5) * 0.5, S[i % 3]); q.position.set((r(i + 1) - 0.5) * 1.7, 0.1 + r(i + 2) * 0.35, (r(i + 3) - 0.5) * 1.4); q.rotation.set((r(i + 4) - 0.5) * 0.7, r(i + 6) * 3, (r(i + 7) - 0.5) * 0.7); o.add(q); }
    const p = kiste(2.3, 0.22, 1.3, S[1]); p.position.y = 0.62; p.rotation.set(0.12, 0.3, 0.2); o.add(p); o.userData.platte = p; o.scale.setScalar(gross); this.ort(o, x, z, r(3) * 6); const d = this._dazu(o, null, gruppe); d.eigen = true; return d;
  }
  // a figure or thing for something to be done (offenwelt.js, Handgriffe)
  handgriff(h, gruppe = h.gruppe) {
    let d = null; const { x, z } = h;
    if (h.was === 'feuer' || h.was === 'hitze') d = h.flamme ? this.feuer(h.flamme[0], h.flamme[1], 0.6, gruppe, h.flamme[2]) : this.feuer(x, z, h.was === 'hitze' ? 1.55 : 1, gruppe);   // flamme: in a window, away from the handle
    else if (h.was === 'mensch' || h.was === 'kind') { d = this.mensch(x, z, h.id * 3 + 1, { kind: h.was === 'kind', gruppe }); d.fig.userData.hocke && d.fig.userData.hocke(true); }
    else if (h.was === 'schweber') { d = this.mensch(x, z, h.id * 3 + 2, { gruppe }); const f = d.fig, y0 = f.position.y; d.lauf = (q) => { const s = 1 - (q.stand || 0); f.position.y = y0 + (1.5 + 0.25 * Math.sin(this.t * 1.4 + x)) * s; f.rotation.z = Math.sin(this.t * 0.7 + z) * 0.5 * s; f.rotation.x = 0.35 * s; f.userData.gehe && f.userData.gehe(Math.sin(this.t * 3 + x) * 0.5 * s); }; }
    else if (h.was === 'truemmer') { d = this.truemmer(x, z, gruppe); const p = d.o.userData.platte; d.lauf = (q) => { const s = weich(klemm(q.stand || 0)); p.position.y = 0.62 + s * 0.9; p.rotation.z = 0.2 + s * 0.6; }; }
    else if (h.was === 'kasten') { const o = new THREE.Group(), k = kiste(0.7, 1.25, 0.4, stoff('#2c5f5a', 0.5, 0.3)), t = kiste(0.52, 0.7, 0.03, stoff('#d6a23c', 0.5)), l = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.3, 0.3) })); k.position.y = 0.63; t.position.set(0, 0.72, 0.21); l.position.set(0, 1.34, 0); o.add(k, t, l); this.ort(o, x, z, h.id); d = this._dazu(o, null, gruppe); d.lampe = l; d.eigen = true; }
    else if (h.was === 'riss') {
      const P = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.2832, r = i % 2 ? 0.55 : 1; return [Math.cos(a) * r * 0.75, Math.sin(a) * r * 1.35]; }), flach = (k, f, zz) => { const s = new THREE.Shape(P.map(([a, b]) => new THREE.Vector2(a * k, b * k))); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: f, side: THREE.DoubleSide })); m.position.z = zz; return m; };
      const o = new THREE.Group(); o.add(flach(1.09, new THREE.Color(2.4, 1.5, 0.4), 0), flach(1, new THREE.Color('#813bdb'), 0.02), flach(0.78, new THREE.Color('#2b1150'), 0.04), flach(1, new THREE.Color('#813bdb'), -0.02), flach(0.78, new THREE.Color('#2b1150'), -0.04)); this.ort(o, x, z, 0.4, 1.7);
      for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(0.09 + (i % 3) * 0.05), stoff(i % 2 ? '#e048ac' : '#ffbc48', 0.4)); s.userData.a = i; o.add(s); }
      d = this._dazu(o, (q) => { const k = 1 - 0.9 * (q.stand || 0); o.scale.set(k * (1 + 0.04 * Math.sin(this.t * 5)), k, 1); o.children.slice(5).forEach((s) => { const a = s.userData.a * 0.785 + this.t * 0.6; s.position.set(Math.cos(a) * 1.3, Math.sin(a * 1.3) * 1.5, Math.sin(a) * 0.7); s.rotation.set(a * 2, a, 0); }); }, gruppe); d.eigen = true;
    }
    if (d) this.zu.set(h.id, d); return d;
  }
  stand(h) { const d = this.zu.get(h.id); if (d) d.stand = h.stand; }
  // the rescued go through the free right-hand gate into the station and stay there (mission 2)
  inDieWache(d, tempo = 2.1) {
    const n = this.drin = ((this.drin ?? -1) + 1) % DRINNEN.length, weg = [[49.2, 42.4], [49.2, 47], DRINNEN[n]]; let i = 0; d.gruppe = 'drinnen';
    const weiter = () => { if (i < weg.length) this.geht(d, weg[i++], tempo, weiter); else { d.fig.userData.gehe && d.fig.userData.gehe(0); this.steht(d); } }; weiter();
  }
  // a friendly AEGIS trooper: walks where it is sent (d.ziel), stands and breathes there
  roboter(x, z, gier = 0, gruppe = 'relief') {
    const o = aegisFigur('trooper'); if (o.userData.lampen) o.userData.lampen.material = HILFSBLAU;
    this.ort(o, x, z, gier); const g = { nr: (this.robos = (this.robos || 0) + 1), art: 'trooper', a: { h: 1.9, r: 0.45 }, k: o.position, az: 'marsch', at: 0, atVoll: 1, gang: 0, tempo: 0, leben: 1, sieht: false, kerne: null };
    const d = this._dazu(o, null, gruppe); d.g = g; d.ziel = null; d.tempo = 0; d.traegt = false; d.hoch = o.position.y;   // flat street: they must not climb the elevated stairs they pass under
    d.lauf = (q, dt) => {
      let v = 0; if (q.ziel) { const dx = q.ziel[0] - o.position.x, dz = q.ziel[1] - o.position.z, l = Math.hypot(dx, dz); if (l < 0.3) q.ziel = null; else { v = 2.8; const s = Math.min(l, v * dt); o.position.x += dx / l * s; o.position.z += dz / l * s; o.rotation.y = Math.atan2(-dz, dx); } }
      if (!q.ziel && q.blick) o.rotation.y = Math.atan2(-(q.blick[1] - o.position.z), q.blick[0] - o.position.x);
      o.position.y = q.hoch; v ||= q.tempo; g.tempo = v; g.gang += v * dt; g.at += dt; o.userData.pose(g, { feuer: 0 }, dt); heben(o, q.traegt);
    };
    return d;
  }
  // the turn: red eyes, rifle up, aimed at one spot
  scharf(d, x, z) { const o = d.o; if (o.userData.lampen) o.userData.lampen.material = LEUCHT; d.blick = [x, z]; d.g.az = 'zielen'; d.g.fix = { x, y: this.boden(x, z) + 1.3, z }; }
  // the relief tent of HELIOS and the fence that goes up behind it
  zelt(x, z, gruppe = 'relief') {
    const o = new THREE.Group(), weiss = stoff('#eef1f4', 0.8), dunkel = stoff('#4a515c', 0.6), dach = kiste(4.4, 0.18, 3.2, weiss); dach.position.y = 2.6; o.add(dach);
    for (const [a, b] of [[-2, -1.45], [2, -1.45], [-2, 1.45], [2, 1.45]]) { const m = kiste(0.1, 2.6, 0.1, dunkel); m.position.set(a, 1.3, b); o.add(m); }
    const tafel = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.7), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: maltafel(512, 100, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8313b'; c.fillRect(22, 38, 56, 20); c.fillRect(40, 20, 20, 56); c.fillStyle = '#1d3a66'; c.font = 'italic 900 52px sans-serif'; c.fillText('HELIOS RELIEF', 104, 70); }) }));
    tafel.material.side = THREE.FrontSide; tafel.position.set(0, 2.25, 1.62); const hinten = tafel.clone(); hinten.rotation.y = Math.PI; hinten.position.z = 1.6; o.add(tafel, hinten); const liege = kiste(1.9, 0.4, 0.8, stoff('#8fb7d8', 0.7)); liege.position.set(-0.6, 0.35, 0); o.add(liege); this.ort(o, x, z); return this._dazu(o, null, gruppe);
  }
  zaun(x, z0, z1, gruppe = 'relief') {
    const o = new THREE.Group(), stahl = stoff('#aab2bc', 0.4, 0.6), lampe = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.5, 0.4) }), l = z1 - z0;
    for (let i = 0; i <= l / 1.6; i++) { const m = kiste(0.1, 1.9, 0.1, stahl); m.position.set(0, 0.95, i * 1.6); o.add(m); const k = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.14), lampe); k.position.set(0, 1.95, i * 1.6); o.add(k); }
    for (const y of [0.5, 1.05, 1.6]) { const m = kiste(0.05, 0.08, l, stahl); m.position.set(0, y, l / 2); o.add(m); }
    this.ort(o, x, z0); const y0 = o.position.y; return this._dazu(o, (q, dt) => { q.t += dt; o.position.y = y0 - 2 + 2 * weich(klemm(q.t / 1.4)); }, gruppe);
  }
  // inside the front car (offenzug.js): the girl crouched between two torn seats with a paper star, later the beam
  versteck(gruppe = 'relief') {
    const o = new THREE.Group(), sitz = stoff('#3f6f86', 0.8), stahl = stoff('#aab2bc', 0.4, 0.6), kind = figurNetz(0xd9a32b, this.leute, null, FIGUR.kind);   // the same girl as at the fence
    kind.scale.setScalar(0.62); kind.rotation.y = -Math.PI / 2; kind.userData.hocke && kind.userData.hocke(true); o.add(kind);
    for (const s of [-1, 1]) { const b = kiste(0.7, 0.45, 0.35, sitz), l = kiste(0.7, 0.6, 0.12, sitz); b.position.set(0, 0.22, s * 0.55); l.position.set(0, 0.7, s * 0.72); l.rotation.x = s * 0.2; o.add(b, l); }
    const stern = new THREE.Mesh(new THREE.OctahedronGeometry(0.09), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.6, 1.1) })); stern.scale.set(1, 1, 0.3); stern.position.set(-0.28, 0.5, 0); o.add(stern);
    const balken = kiste(0.22, 0.22, 2, stahl); balken.visible = false; o.add(balken);
    let traeger = null, hoch = 0;
    const d = this._dazu(o, (q, dt) => {
      q.t += dt; if (balken.visible) { balken.position.y += (hoch - balken.position.y) * Math.min(1, dt * 7); }
      if (traeger && traeger.position.x < -0.8) { traeger.position.x = Math.min(-0.8, traeger.position.x + dt * 1.4); traeger.userData.gehe?.(Math.sin(q.t * 7) * 0.5); } else traeger?.userData.gehe?.(0);
    }, gruppe);
    d.balken = () => { balken.visible = true; balken.position.set(-0.35, 2.2, 0); hoch = 0.75; };
    d.heben = () => { hoch = 1.25; traeger = feuerwehr('wehr2'); traeger.position.set(-3, 0, 0.35); traeger.rotation.y = Math.PI / 2; o.add(traeger); };
    d.abgeben = () => { hoch = 1.45; kind.userData.hocke && kind.userData.hocke(false); };
    return d;
  }
  // Voss's drone: hangs over someone and reads them
  drohne(ueber, gruppe) {
    const o = new THREE.Group(), rumpf = kiste(0.45, 0.16, 0.45, stoff('#eef1f4', 0.5, 0.3)), strahl = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2, 16, 1, true).translate(0, -1, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.7, 2.6), transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }));
    o.add(rumpf, strahl);
    const d = this._dazu(o, (q, dt) => { q.t += dt; const p = ueber.position; o.position.set(p.x + Math.sin(q.t * 0.8) * 0.3, p.y + 2.4 + Math.sin(q.t * 2) * 0.08, p.z + 0.4); strahl.rotation.z = Math.sin(q.t * 2.4) * 0.25; }, gruppe); d.eigen = true; return d;
  }
  // an axe in the right hand
  axt(f) {
    const arm = f.children[0].teil && f.children[0].teil.arm_r; if (!arm) return; const o = new THREE.Group(), stiel = kiste(0.05, 0.05, 0.72, stoff('#7a5030', 0.7)), kopf = kiste(0.07, 0.26, 0.14, stoff('#c8382c', 0.35, 0.5)), schneide = kiste(0.04, 0.08, 0.15, stoff('#e4e8ee', 0.25, 0.8));
    stiel.position.z = -0.26; kopf.position.set(0, -0.07, -0.56); schneide.position.set(0, -0.23, -0.56); o.add(stiel, kopf, schneide); o.position.set(0, -0.6, 0); o.name = 'axt'; arm.add(o);
  }
  fertig(h, nach = null) {
    if (h.was === 'tuer' && this.wagen) this.wagen.tuer(1.15);
    const d = this.zu.get(h.id); if (!d) return; this.zu.delete(h.id); d.gruppe = 'nach';
    if (d.fig && nach === 'wache') { this.inDieWache(d, h.was === 'kind' ? 2.8 : 2.1); }
    else if (d.fig) { if (h.was === 'schweber') { d.fig.rotation.set(0, d.fig.rotation.y, 0); this.ort(d.fig, h.x, h.z, d.fig.rotation.y); } this.geht(d, nach || [h.x + 14 * Math.sin(h.id), h.z + 14 * Math.cos(h.id)], h.was === 'kind' ? 2.8 : 2.1); }
    else if (d.lampe) { d.lampe.material.color.setRGB(0.4, 3, 0.9); d.gruppe = h.gruppe; }
    else if (h.was === 'truemmer') { const o = d.o, y0 = o.position.y; d.t = 0; d.lauf = (q, dt) => { q.t += dt; o.position.y = y0 - weich(klemm(q.t / 0.7)) * 1.4; if (q.t > 0.7) this.weg(d); }; }
    else { const u = d.o; d.t = 0; const alt = d.lauf; d.lauf = (q, dt) => { q.t += dt; q.stand = 1; if (alt) alt(q, dt); if (q.t > 0.6) this.weg(d); }; u.visible = true; }
  }
  auto(x, z, gier, gruppe, farbe = '#c9453a', taxi = false) { const o = new THREE.Group(); const f = new Form(); limousine(f, farbe, taxi); const m = new THREE.Mesh(f.geometrie(), bauStoff()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; o.add(m); this.ort(o, x, z, gier); return this._dazu(o, null, gruppe); }
  // the crashed car (unfallauto.js); zustand 1 crash .. 6 burnt out. The door opens when the 'tuer' handle is done.
  // its fire (feuer.js) follows the state: engine bay first, at "critical" up to the windscreen; put out it sinks away smoothly
  unfall(x, z, gier, gruppe, zustand = 1) {
    const u = unfallauto(); u.zustand(zustand); this.ort(u.o, x, z, gier); this.wagen = u; u.o.updateMatrixWorld(true);
    const ort = (n, r, ab) => ({ ...u.ansatz[n].getWorldPosition(new THREE.Vector3()), r, ab });
    const f = u.feuer = new Feuer(this.g, { stufe: this.stufe(), boden: u.o.position.y, staerke: BRAND[zustand - 1] || 0, orte: [ort('motorraum', 0.6, 0), ort('haube', 0.35, 0.4), ort('windschutzscheibe', 0.45, 0.75)] });
    f.gruppe.visible = false; u.geladen.then(() => { f.gruppe.visible = true; });   // no fire before the car is there
    const zeige = u.zustand; u.zustand = (n) => { zeige(n); f.setStaerke(BRAND[n - 1] || 0); };
    const d = this._dazu(u.o, (q, dt) => { u.schritt(dt); f.stufe = this.stufe(); f.schritt(dt, this.kamera, this.wirkung); }, gruppe); d.ende = () => f.weg(); return d;
  }
  // the sign over a place, in the world: far off the shape and its word with a thin column of light under it, close by
  // also the name and the key. nah: see zeichneSchild
  schild(id, art, wer, x, z, hoch, nah = null) {
    let s = this.schilder.get(id);
    if (s && s.userData.art !== art) { this._schildWeg(id, s); s = null; }
    if (!s) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 384;
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false })); s.renderOrder = 8; s.center.set(0.5, 0.45);
      const stoffL = new THREE.MeshBasicMaterial({ color: SYMBOLE[art].farbe, transparent: true, depthWrite: false, fog: false, toneMapped: false }), licht = new THREE.Group();
      const saeule = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.16, 14, 8, 1, true).translate(0, 7, 0), stoffL), kreis = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.05, 6, 36).rotateX(Math.PI / 2).translate(0, 0.08, 0), stoffL);
      licht.add(saeule, kreis); licht.position.set(x, this.boden(x, z), z);
      s.userData = { art, c, licht }; this.g.add(s, licht); this.schilder.set(id, s);
    }
    const u = s.userData, stand = JSON.stringify([wer, nah]);
    if (u.stand !== stand) { u.stand = stand; zeichneSchild(u.c.getContext('2d'), art, wer, nah); s.material.map.needsUpdate = true; }
    u.licht.position.x = x; u.licht.position.z = z; u.nah = !!nah; u.x = x; u.z = z; u.y = this.boden(x, z) + (nah ? 1.8 : hoch); u.an = true; return s;
  }
  _schildWeg(id, s) { const { licht } = s.userData; this.g.remove(s, licht); s.material.map.dispose(); s.material.dispose(); licht.children[0].material.dispose(); for (const m of licht.children) m.geometry.dispose(); this.schilder.delete(id); }
  schilderEnde(kamera) {
    const vorn = kamera.getWorldDirection(this._vorn || (this._vorn = new THREE.Vector3()));
    for (const [id, s] of this.schilder) {
      const u = s.userData; if (!u.an) { this._schildWeg(id, s); continue; } u.an = false;
      s.position.set(u.x, u.y + Math.sin(this.t * 1.6 + u.x) * 0.05, u.z);
      let d = Math.hypot(u.x - kamera.position.x, u.z - kamera.position.z);
      // standing right at it, the board stays in sight in front of the eyes
      if (u.nah && d < 2.6) { const l = Math.hypot(vorn.x, vorn.z) || 1; s.position.x = kamera.position.x + vorn.x / l * 2.6; s.position.z = kamera.position.z + vorn.z / l * 2.6; d = 2.6; }
      const b = u.nah ? 0.52 * Math.max(2.6, d) : 0.3 * Math.max(9, d); s.scale.set(b, b * 0.75, 1); s.material.depthTest = !u.nah;
      const fern = klemm((SCHILD_WEIT - d) / 20); s.material.opacity = fern; u.licht.children[0].material.opacity = 0.75 * fern * klemm((d - 2) / 6);
    }
    this._erfolg(kamera, vorn);
  }
  // the moment after a race: a board that floats in front of the hero for a few seconds
  erfolg(e) {
    this.erfolgWeg();
    const c = document.createElement('canvas'); c.width = 768; c.height = 420; zeichneErfolg(c.getContext('2d'), e);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); s.renderOrder = 20; this.g.add(s); this.tafel = { s, t0: this.t };
  }
  erfolgWeg() { const E = this.tafel; if (!E) return; this.g.remove(E.s); E.s.material.map.dispose(); E.s.material.dispose(); this.tafel = null; }
  _erfolg(kamera, vorn) {
    const E = this.tafel; if (!E) return; const alt = this.t - E.t0; if (alt > ERFOLG_DAUER) { this.erfolgWeg(); return; }
    E.s.position.copy(kamera.position).addScaledVector(vorn, 3); E.s.position.y += 0.75;
    const b = 1.9 * (1 + 0.35 * Math.max(0, 1 - alt / 0.25)); E.s.scale.set(b, b * 420 / 768, 1); E.s.material.opacity = klemm(alt * 8) * klemm((ERFOLG_DAUER - alt) * 2);
  }
  // a pages of a comic, turning slowly
  seite(p) { const t = maltafel(128, 180, (x, w, h) => { x.fillStyle = '#f5e9d3'; x.fillRect(0, 0, w, h); x.fillStyle = '#a3423d'; x.fillRect(8, 8, 112, 40); x.fillStyle = '#f5e9d3'; x.font = 'italic 900 22px sans-serif'; x.fillText('IRON', 14, 26); x.font = 'italic 900 16px sans-serif'; x.fillText('PANTHEON', 14, 43); for (const [a, b, c, d, f] of [[8, 54, 54, 56, '#42dccb'], [66, 54, 54, 56, '#ffbc48'], [8, 116, 112, 56, '#813bdb']]) { x.fillStyle = f; x.fillRect(a, b, c, d); x.fillStyle = '#191724'; x.beginPath(); x.arc(a + c / 2, b + d * 0.42, 9, 0, 7); x.fill(); x.fillRect(a + c / 2 - 12, b + d * 0.55, 24, d * 0.4); } }), o = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.48), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.25 })); o.add(m); this.ort(o, p.ort[0], p.ort[1], 0, 1.1); return this._dazu(o, () => { o.rotation.y = this.t * 0.9; m.position.y = Math.sin(this.t * 1.7) * 0.08; }, 'seite' + p.id); }
  ring(x, z, gruppe) { const m = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.09, 8, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 1.4, 2.6) })), i = new THREE.Mesh(new THREE.TorusGeometry(1.86, 0.035, 6, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.7, 1.5) })); const o = new THREE.Group(); o.add(m, i); this.ort(o, x, z, 0, 2); const d = this._dazu(o, () => { const p = this.spieler; if (p) o.rotation.y = Math.atan2(p.x - x, p.z - z); }, gruppe); d.eigen = true; return d; }
  // The way to the goal without a map (Justin 30.12.): a golden beam over it, and golden cracks on the ground that run a few
  // steps ahead when he sets off or asks (N). von: the hero { x, z }, nach: [x, z] or null, zeig: draw the cracks now
  fuehrung(von, nach, zeig = false, frei = () => true) {
    const gold = () => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.72, 0.04), transparent: true, depthWrite: false, fog: false, toneMapped: false });
    if (!this.strahl) { this.strahl = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.1, 90, 10, 1, true).translate(0, 45, 0), gold()); this.strahl.material.opacity = 0.7; this.g.add(this.strahl); this.spur = new THREE.Mesh(new THREE.BufferGeometry(), gold()); this.spur.frustumCulled = false; this.g.add(this.spur); this.spurT = -9; }
    this.strahl.visible = !!nach; if (!nach) { this.spur.visible = false; return; }
    this.strahl.position.set(nach[0], this.boden(nach[0], nach[1]), nach[1]); this.strahl.scale.x = this.strahl.scale.z = Math.max(0.3, Math.min(5, Math.hypot(nach[0] - von.x, nach[1] - von.z) / 30));
    const weit = Math.hypot(nach[0] - von.x, nach[1] - von.z);
    this.strahl.material.opacity = 0.7 * klemm((weit - 1.5) / 4);   // from close by it would lie across the whole view
    if (zeig && weit > 8) {
      const dx = (nach[0] - von.x) / weit, dz = (nach[1] - von.z) / weit, P = [], punkt = (s, q) => [von.x + dx * s - dz * q, 0, von.z + dz * s + dx * q];
      let vor = punkt(2, 0); for (let s = 3.2, i = 0; s < Math.min(weit, 26); s += 1.2, i++) {
        const jetzt = punkt(s, (i % 2 ? 0.28 : -0.28) * (1 + (i % 3) * 0.4)), breit = 0.11 * (1 - s / 34), ecke = ([x, , z], k) => [x - dz * k, Math.min(this.boden(x, z), von.y + 0.2) + 0.06, z + dx * k];
        const a = ecke(vor, -breit), b = ecke(vor, breit), c = ecke(jetzt, breit), e = ecke(jetzt, -breit); if (!frei(vor, jetzt)) break;   // the cracks end at a wall or a container
        P.push(...a, ...b, ...c, ...a, ...c, ...e); vor = jetzt;
      }
      this.spur.geometry.dispose(); this.spur.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); this.spur.material.side = THREE.DoubleSide; this.spurT = this.t;
    }
    const alt = this.t - this.spurT; this.spur.visible = alt < 3.5; this.spur.material.opacity = Math.max(0, Math.min(1, alt * 4, (3.5 - alt)));
  }
  // children's drawings and thank-you posters on the front of the station; n grows with trust
  dank(n) {
    this.raeume('dank'); const T = ['THANK YOU', 'STATION 9', 'WE ARE STILL HERE', 'OUR HEROES', 'FUNKE!'], F = ['#f06b38', '#42dccb', '#ffbc48', '#e048ac', '#6fae4a'];
    for (let i = 0; i < n; i++) { const t = maltafel(256, 200, (x, w, h) => { x.fillStyle = ['#fff6e0', '#f3e2c2', '#e9eef2'][i % 3]; x.fillRect(0, 0, w, h); x.strokeStyle = F[i]; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.arc(200, 44, 20, 0, 6); for (let k = 0; k < 7; k++) { x.moveTo(200 + Math.cos(k * 0.9) * 28, 44 + Math.sin(k * 0.9) * 28); x.lineTo(200 + Math.cos(k * 0.9) * 38, 44 + Math.sin(k * 0.9) * 38); } x.stroke(); x.strokeStyle = '#a3423d'; x.strokeRect(24, 74, 76, 62); x.strokeRect(50, 100, 24, 36); x.strokeStyle = '#49345f'; for (const a of [134, 170]) { x.beginPath(); x.arc(a, 90, 9, 0, 6.3); x.moveTo(a, 100); x.lineTo(a, 124); x.lineTo(a - 9, 138); x.moveTo(a, 124); x.lineTo(a + 9, 138); x.moveTo(a - 13, 108); x.lineTo(a + 13, 112); x.stroke(); } x.fillStyle = F[(i + 1) % 5]; x.font = `900 ${T[i].length > 11 ? 21 : 31}px "Comic Sans MS", "Barlow Condensed", sans-serif`; x.fillText(T[i], 22, 180); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.56), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 })); m.position.set(40.35 + (i % 3) * 0.86 + 0.5, 1.25 + (i > 2 ? 0.72 : 0) + (i % 2) * 0.07, 43.78); m.rotation.set(0, Math.PI, (i % 2 ? 1 : -1) * 0.05); this._dazu(m, null, 'dank'); }
  }
  // the operations table: a map of the quarters under glass, small flags, a lamp, folders
  einsatztisch(x, z, gruppe) {
    const o = new THREE.Group(), holz = stoff('#673b31', 0.6), messing = stoff('#d6a34c', 0.35, 0.7), t = maltafel(512, 320, (c, w, h) => { c.fillStyle = '#17324a'; c.fillRect(0, 0, w, h); c.fillStyle = '#29485e'; for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) if ((i * 5 + j * 3) % 7) c.fillRect(18 + i * 62, 16 + j * 76, 50 - (i * j) % 9, 62 - (i + j) % 3 * 6); c.strokeStyle = '#a4b5c4'; c.lineWidth = 9; c.beginPath(); c.moveTo(70, h); c.lineTo(300, 0); c.moveTo(0, 168); c.lineTo(w, 168); c.stroke(); c.strokeStyle = '#ad3946'; c.lineWidth = 5; for (const [a, b, r] of [[330, 190, 32], [150, 90, 24], [440, 60, 28]]) { c.beginPath(); c.arc(a, b, r, 0.3, 6.4); c.stroke(); } });
    const p = kiste(2.3, 0.09, 1.3, holz), m = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 1.1), new THREE.MeshStandardMaterial({ map: t, roughness: 0.35 })), kante = kiste(2.36, 0.035, 1.36, messing); p.position.y = 0.88; kante.position.y = 0.845; m.rotation.x = -Math.PI / 2; m.position.y = 0.93; o.add(p, m, kante); for (const a of [-1.02, 1.02]) for (const b of [-0.52, 0.52]) { const q = kiste(0.1, 0.83, 0.1, holz); q.position.set(a, 0.415, b); o.add(q); }
    for (const [a, b, f] of [[0.3, 0.1, '#ffc857'], [-0.42, -0.24, '#ff565f'], [0.76, -0.34, '#bb78ff'], [-0.7, 0.3, '#43d6d0']]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6), messing), q = kiste(0.11, 0.07, 0.008, stoff(f, 0.6)); s.position.set(a, 1.05, b); q.position.set(a + 0.055, 1.13, b); o.add(s, q); }
    const h = kiste(0.32, 0.03, 0.42, stoff('#ad3946', 0.8)), h2 = kiste(0.3, 0.03, 0.4, stoff('#e2c79a', 0.8)); h.position.set(0.9, 0.95, 0.36); h.rotation.y = 0.25; h2.position.set(0.88, 0.98, 0.37); h2.rotation.y = 0.05; o.add(h, h2); const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.5, 8), messing), s = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.16, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#278d91', side: THREE.DoubleSide, roughness: 0.4 })), l = new THREE.PointLight(0xffd68a, 3, 4, 2); arm.position.set(-0.95, 1.18, -0.45); s.position.set(-0.86, 1.45, -0.4); l.position.set(-0.8, 1.36, -0.34); o.add(arm, s, l);
    this.ort(o, x, z, 0); const d = this._dazu(o, null, gruppe); d.eigen = true; return d;
  }
  held(id) { const m = this.helden && this.helden['held_' + id]; if (!m) return null; const f = gesicht(alsObjekt(m, this.figurStoff), true); f.traverse((q) => { if (q.isMesh) { q.castShadow = true; q.frustumCulled = false; } }); return f; }
  // the small scene around a hero; → { fig, lauf(t) }
  // da: an already standing figure that takes up something new (heldenalltag); h.hoehe: left on a roof or upstairs; h.dreh: facing
  szene(h, g = 'heldszene', da = null) {
    const [x, z] = h.ort, o = da || this.held(h.held); this.raeume(g); if (!o) return null; const T = o.teil || {}, a = this._dazu(o, null, g); o.rotation.set(0, 0, 0, 'XYZ'); this.ort(o, x, z, h.dreh || 0); if (h.hoehe !== undefined) o.position.y = h.hoehe; if (T.waffe && SZENEN[h.szene]) T.waffe.visible = false; const y = o.position.y, arm = (l, r, k = 0) => { if (o.leben) return; if (T.arm_l) T.arm_l.rotation.x = l; if (T.arm_r) { T.arm_r.rotation.x = r; T.arm_r.rotation.z = k; } };
    const sch = (q, i) => { q.position.add(o.position); this._dazu(q, i, g).eigen = true; return q; }; let lauf = () => {};
    if (h.szene === 'feuer') { const f = this.feuer(x, z + 1.7, 0.7, g); lauf = (t) => { f.stand = klemm(t / 2.6); arm(-1.1 + Math.sin(t * 9) * 0.2, -1.2 + Math.cos(t * 8) * 0.2); }; }
    else if (h.szene === 'zug') { const w = new THREE.Group(), r = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.12, 10, 28), stoff('#5a5f6a', 0.35, 0.8)), n = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.5, 12), stoff('#8a5a3a', 0.4, 0.7)), r2 = r.clone(); n.rotation.z = 1.5708; r.rotation.y = r2.rotation.y = 1.5708; r.position.x = -0.62; r2.position.x = 0.62; const k = kiste(1.5, 0.16, 0.42, stoff('#33475a', 0.45, 0.5)), g1 = kiste(1.52, 0.05, 0.44, stoff('#d6a23c', 0.5)); k.position.y = 0.62; g1.position.y = 0.72; for (const q of [-0.62, 0.62]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.07, 24), stoff('#7a4a34', 0.6, 0.5)); s.rotation.z = 1.5708; s.position.x = q; w.add(s); } w.add(r, r2, n, k, g1); w.position.set(0, 0.6, 1.5); sch(w); lauf = (t) => { w.position.y = y + 0.6 + 0.28 * weich(klemm(Math.sin(t * 1.2))); w.rotation.x = Math.sin(t * 22) * 0.012; arm(-1.25, -1.25); if (Math.random() < 0.3) this.funken(x + 0.5, y + 1, z + 1.3); }; }
    else if (h.szene === 'automat') { const t2 = maltafel(256, 480, (c, w, hh) => { c.fillStyle = '#a3423d'; c.fillRect(0, 0, w, hh); c.fillStyle = '#ffbc48'; c.font = 'italic 900 70px sans-serif'; c.fillText('FIZZ!', 26, 78); c.fillStyle = '#17324a'; c.fillRect(20, 100, 160, 250); const f = ['#42dccb', '#f06b38', '#e048ac', '#ffbc48', '#6fae4a']; for (let i = 0; i < 20; i++) { c.fillStyle = f[i % 5]; c.fillRect(30 + (i % 4) * 37, 112 + (i / 4 | 0) * 47, 24, 36); } c.fillStyle = '#f5e9d3'; c.fillRect(196, 130, 40, 60); c.fillStyle = '#191724'; c.fillRect(36, 380, 150, 60); }), b = kiste(1.05, 1.95, 0.8, stoff('#7c2f33', 0.45, 0.2)), v = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.9), new THREE.MeshStandardMaterial({ map: t2, roughness: 0.5, emissive: 0xffffff, emissiveMap: t2, emissiveIntensity: 0.35 })), w = new THREE.Group(); v.position.set(0, 0, 0.41); v.rotation.y = 0; w.add(b, v); w.position.set(0, 0.98, -0.75); sch(w); lauf = (t) => { o.position.y = y + 0.05; o.rotation.x = 0.5 + Math.sin(t * 11) * 0.04; o.rotation.y = Math.PI + Math.sin(t * 7) * 0.12; w.rotation.z = Math.sin(t * 11) * 0.025; }; }
    else if (h.szene === 'wand') { const n = 5, c = document.createElement('canvas'); c.width = 512; c.height = 320; const k = c.getContext('2d'), t2 = new THREE.CanvasTexture(c); t2.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.25), new THREE.MeshStandardMaterial({ map: t2, transparent: true, roughness: 0.9 })), w = kiste(3.9, 2.6, 0.24, stoff('#b8705a')), q = new THREE.Group(); w.position.set(0, 1.3, 0); m.position.set(0, 1.35, -0.13); m.rotation.y = Math.PI; q.add(w, m); q.position.set(0, 0, 1.5); sch(q); let bis = 0; const F = ['#ffbc48', '#e048ac', '#42dccb', '#f06b38', '#f5e9d3'];
      lauf = (t) => { arm(0, -1.6 + Math.sin(t * 3) * 0.4, Math.cos(t * 3) * 0.3); const z1 = Math.min(150, t * 34 | 0); for (; bis < z1; bis++) { const i = bis, s = i / 150 * n | 0, a = i * 0.42; k.strokeStyle = k.fillStyle = F[s]; k.lineWidth = 16; k.lineCap = 'round'; if (s === 0) { k.beginPath(); k.arc(256, 190, 66, a, a + 0.6); k.stroke(); k.beginPath(); k.arc(256, 190, 52 * ((i % 30) / 30), 0, 7); k.fill(); } else if (s === 1) { const b = (i % 30) / 30 * 6.28; k.beginPath(); k.moveTo(256 + Math.cos(b) * 88, 190 + Math.sin(b) * 88); k.lineTo(256 + Math.cos(b) * 132, 190 + Math.sin(b) * 132); k.stroke(); } else if (s === 2) { const u = (i % 30) / 30; k.beginPath(); k.arc(30 + u * 452, 286 + Math.sin(u * 14) * 14, 12, 0, 7); k.fill(); } else if (s === 3) { k.fillStyle = 'rgba(240,107,56,0.5)'; k.beginPath(); k.arc((i * 97) % 512, (i * 53) % 300, 5 + i % 9, 0, 7); k.fill(); } else { k.beginPath(); k.arc(232 + (i % 2) * 48, 176, 7, 0, 7); k.fill(); k.beginPath(); k.lineWidth = 7; k.arc(256, 196, 26, 0.3, 2.8); k.stroke(); } } t2.needsUpdate = true; }; }
    else if (h.szene === 'kraniche') { a.ritual = true; const L = Array.from({ length: 9 }, (_, i) => { const m = kranich(i % 3 ? '#f5e9d3' : '#d8432f'); sch(m); return m; }); lauf = (t) => { arm(-0.95, -0.95 + Math.sin(t * 6) * 0.08); L.forEach((m, i) => { const p = klemm(t * 0.7 - i * 0.22), a = i * 0.7 + t * 0.7; m.visible = p > 0; m.position.set(x + Math.cos(a) * (0.35 + p * 1.1), y + 1.15 + p * (0.5 + (i % 4) * 0.32), z + 0.5 + Math.sin(a) * (0.2 + p)); m.rotation.set(Math.sin(t * 7 + i) * 0.25, -a, 0); m.scale.setScalar(0.5 + p * 0.6); }); }; }
    else if (SZENEN[h.szene]) { a.ritual = h.szene === 'dose'; const halter = new THREE.Group(); halter.position.copy(o.position); halter.rotation.y = h.dreh || 0; this._dazu(halter, null, g).eigen = true; halter.updateMatrixWorld(true); lauf = SZENEN[h.szene]({ o, y, prop: (q) => halter.add(q), kranich }); }
    a.szene = lauf; return { fig: o, lauf };
  }
  schritt(dt, spieler) { this.t += dt; this.spieler = spieler; for (const d of [...this.dinge]) { if (d.o.leben) { d.o.leben.schritt(dt, { menue: !!d.ritual, tempo: d.tempo || 0 }); if (d.sitzt) for (const s of ['l', 'r']) { d.o.leben._dreh('bein_' + s, -1.42); d.o.leben._dreh('schenkel_' + s, 1.3); } } if (d.lauf) d.lauf(d, dt); if (d.nach) d.nach(d, dt); } }
}
