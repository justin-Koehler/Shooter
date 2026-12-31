// The hero in the main menu stands in the city itself, each in a place of his own (Justin, 30 Dec, 04:57): Funke before the
// open gate of Fire Station 9 with the engine behind him, Patch at his workbench inside, Ballast in the train depot. No
// pedestal: real ground, a real shadow along the sun, the same light as the street. He breathes, shifts his weight and does
// something of his own every 20 to 40 seconds. Small events run behind him. Other cities keep lobby.js.
// Pivots of Funke: bein_l, bein_r, rumpf, arm_l, arm_r, kopf, waffe. Patch: rumpf, kopf, arm_l, arm_r, antenne. Ballast moves himself (figur.leben).
import * as THREE from 'three';
import { zufall as rng } from './zufall.js';
import { alsObjekt, gesicht, ladeGlb } from './modelle.js';
import { ladeButton } from './buttonform.js';
import { buttonModell, SCHALEN } from './buttonfigur.js';
import { ballastModell } from './ballastfigur.js';
import { chalkModell } from './chalkfigur.js';
import { Display } from './patchgesicht.js';
import { Figurenschatten } from './figurenschatten.js';
import { baueDepot } from './depotszene.js';
import { PLATTE, werkbank } from './werkbank.js';

const G = Math.PI / 180, ein = (x) => x * x * (3 - 2 * x), klemm = (x) => Math.max(0, Math.min(1, x));
// up, hold, down: 0..1 over the time of a gesture
const huelle = (t, d, rein = 0.5, raus = 0.6) => ein(klemm(Math.min(t / rein, (d - t) / raus)));

// where each hero stands. fuss: his feet; hoch: his height; az: where the camera looks (degrees, 180 = down the street, less =
// right); riss: where the menu hangs the rift [azimuth, elevation]; dreh: how far he is turned from the camera (degrees)
export const SZENEN = {
  funke: { fuss: [39.6, 0.15, 34.8], hoch: 1.98, az: 331, auge: 1.15, fov: 52, riss: [301, 24], dreh: -22, blaetter: true },
  ballast: { fuss: [0, 0, 0], hoch: 2.2, az: 180, auge: 1.25, fov: 46, riss: [172, 33], dreh: -12, depot: true, neben: 'button', daneben: [1.75, -0.75] },
  button: { fuss: [0, 0, 0], hoch: 2.7, az: 180, auge: 1.3, fov: 46, riss: [172, 33], dreh: -14, depot: true, neben: 'ballast', daneben: [1.72, -0.35] },   // the two stand together: Ballast straightens the scarf
  chalk: { fuss: [40.6, 0.15, 24.6], hoch: 1.9, az: 200, auge: 1.2, fov: 50, riss: [170, 26], dreh: -18, blaetter: true },
  ori: { fuss: [47, 0.15, 33], hoch: 1.95, az: 163, auge: 1.0, fov: 46, riss: [150, 28], dreh: -10, blaetter: true, gross: 0.99, unscharf: 0.22, runter: 0.9 },
  patch: { fuss: [50.6, 0.15, 60.5], hoch: 1.8, az: 28, auge: 1.4, fov: 44, riss: [322, 24], dreh: -16, bank: true },
};
// per page: how much of the picture height the hero fills, how far right he stands (-1..1), extra pitch, blur of the background
const SICHT = {
  haupt: { fuellt: 0.8, rechts: 0.26, scharf: 0.2 },
  helden: { fuellt: 0.7, rechts: 0.3, scharf: 0.5 },
  heldblatt: { fuellt: 0.84, rechts: 0.4, scharf: 0.3 },
  spielen: { fuellt: 0.62, rechts: 0.9, scharf: 0.5 },
  sonst: { fuellt: 0.8, rechts: 0.72, scharf: 0.4 },
  tafel: { fuellt: 0.82, rechts: 0, scharf: 0.12 },   // only for the artworks (werkzeuge/kartenbilder.mjs)
};

export class Menuebuehne {
  // werfe: called with the name of an event that needs others ('blitz', 'puls'); klang(name) for small sounds
  constructor(scene, quelle, { patch = null, ori = null, sonne = null, werfe = () => {}, klang = () => {} } = {}) {
    Object.assign(this, { quelle, patch, ori, werfe, klang, t: 0, zug: 0, geste: null, naechste: 7, ereignis: 6, seite: 'haupt', bereit: false });
    this.stoffe = {}; this.cam = { p: new THREE.Vector3(), az: 350, nick: 5, fov: 42, scharf: 0.24, d: 3 }; this.neu = true; this.S = SZENEN.funke; this.vor = new THREE.Vector3(0, 0, 1); this.quer = new THREE.Vector3(-1, 0, 0);
    const g = this.gruppe = new THREE.Group(); g.name = 'menuebuehne'; g.visible = false; scene.add(g);
    this.schatten = new Figurenschatten(g, sonne); this._dampf(); this._drohne(); this._stueck(); this._blaetter();
  }

  // steam from the valve: a few soft puffs
  _dampf() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), v = x.createRadialGradient(32, 32, 2, 32, 32, 31); v.addColorStop(0, 'rgba(255,255,255,0.8)'); v.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = v; x.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); this.dampf = Array.from({ length: 14 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: 0xf3e6ff, transparent: true, depthWrite: false, opacity: 0 })); s.userData.alter = 9; this.gruppe.add(s); return s; }); this.dampfRest = 0;
  }
  // a small watch drone of AEGIS that crosses between the houses
  _drohne() {
    const d = this.drohne = new THREE.Group(), st = (f, r = 0.5, m = 0.3) => new THREE.MeshStandardMaterial({ color: f, roughness: r, metalness: m });
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), st(0xe6e8ea)); k.scale.set(1, 0.62, 1.25); d.add(k);
    for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.2), st(0x2a2d33)); a.position.x = s * 0.65; d.add(a); const f = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.06, 6, 18), st(0x2a2d33)); f.rotation.x = Math.PI / 2; f.position.x = s * 1.1; d.add(f); }
    const auge = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 0.5, 0.3) })); auge.position.z = 0.46; d.add(auge); d.visible = false; this.gruppe.add(d);
  }
  // a corner of a house front that comes loose and rises towards the rift, turning slowly, small bricks after it
  _stueck() {
    const g = this.stueck = new THREE.Group(), r = rng(21), m = [0xb4503e, 0x94403a, 0xcdb79a].map((f) => new THREE.MeshStandardMaterial({ color: f, roughness: 0.9 }));
    for (let i = 0; i < 12; i++) { const k = new THREE.Mesh(new THREE.BoxGeometry(...(i < 4 ? [0.9 + r(), 0.6 + 0.8 * r(), 0.5 + 0.4 * r()] : [0.24, 0.12, 0.14]).map((x) => x * (0.8 + 0.4 * r()))), m[i === 1 ? 2 : i % 2]); k.position.set((r() - 0.5) * 1.6, i < 4 ? (r() - 0.5) * 1.3 : -1 - 2.4 * r(), (r() - 0.5) * 0.7); k.rotation.set(r() * 0.5, r() * 0.6, r() * 0.7); g.add(k); }
    g.visible = false; this.gruppe.add(g);
  }
  // autumn leaves that drift through the picture; the shader moves them
  _blaetter() {
    const n = 34, r = rng(5), g = new THREE.InstancedBufferGeometry(), a = [], b = []; g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.5, 0.32, 0.06, 0, 0, 0, 0.5, -0.32, 0.06, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    for (let i = 0; i < n; i++) { a.push(r(), r(), r(), r()); b.push(...[[0.96, 0.68, 0.22], [0.9, 0.42, 0.16], [0.78, 0.24, 0.16]][i % 3]); }
    g.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.setAttribute('aF', new THREE.InstancedBufferAttribute(new Float32Array(b), 3)); g.instanceCount = n;
    this.uB = { value: 0 }; const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uZeit: this.uB, uOrt: { value: this.blattOrt = new THREE.Vector3() }, uVor: { value: this.vor }, uQuer: { value: this.quer } }, vertexShader: `attribute vec4 aA; attribute vec3 aF; uniform float uZeit; uniform vec3 uOrt, uVor, uQuer; varying vec3 vF;
void main() { float t = fract( aA.x + uZeit * ( 0.03 + 0.03 * aA.y ) ), w = uZeit * ( 1.2 + 2.0 * aA.w ) + aA.z * 40.0, c = cos( w ), s = sin( w );
  vec3 p = position * ( 0.07 + 0.05 * aA.y ); p.yz = mat2( c, s, -s, c ) * p.yz; p.xy = mat2( cos( w * 0.6 ), sin( w * 0.6 ), -sin( w * 0.6 ), cos( w * 0.6 ) ) * p.xy;
  vec3 o = uOrt + uQuer * mix( 7.0, -7.0, t ) + uVor * ( 1.4 + 9.0 * aA.w * aA.w ) + vec3( 0.0, 0.3 + 3.4 * aA.z + 0.5 * sin( t * 9.0 + aA.w * 6.0 ), 0.0 ); vF = aF * ( 0.75 + 0.6 * abs( s ) ); gl_Position = projectionMatrix * viewMatrix * vec4( o + p, 1.0 ); }`,
      fragmentShader: 'varying vec3 vF; void main() { gl_FragColor = vec4( vF, 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; this.gruppe.add(this.laub = m);
  }

  _stoff(art) {
    if (this.stoffe[art]) return this.stoffe[art];
    const w = { scheibe: [0.1, 0.2], lack: [0.32, 0.1], panzer: [0.42, 0.15], metall: [0.3, 0.75], chrom: [0.15, 0.9], glas: [0.08, 0.2], gummi: [0.8, 0], stoff: [0.9, 0], matt: [0.85, 0] }[art.split('_')[0]] || [0.6, 0.05];
    if (/^(leucht|licht|glimm)/.test(art)) return (this.stoffe[art] = new THREE.MeshBasicMaterial({ vertexColors: true }));
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: w[0], metalness: w[1] }); m.defines.COMIC_FIGUR = 1; m.defines.COMIC_BUEHNE = 1; m.defines.COMIC_GLATT = 1;
    if (art === 'bild') { m.color.setRGB(0.93, 0.87, 0.77); m.defines.COMIC_BUEHNE = 0.62; }   // painted figures: ivory paper stays warm under the violet sky
    return (this.stoffe[art] = m);
  }
  async held(id) {
    this.id = id; if (!this.quelle) return;
    if (this.modelle === undefined) {
      this.modelle = null;
      try { const m = await ladeGlb(this.quelle); m.held_ballast = ballastModell(true); m.held_chalk = chalkModell(); if (this.patch) { this.helfer = await ladeGlb(this.patch); m.held_patch = this.helfer.held_patch; } this.modelle = m; } catch (e) { console.warn('helden.glb', e); }
    }
    if ((id === 'ori' || id === 'chalk') && this.ori && this.modelle && !(this.modelle['held_' + id] || {}).haut) try { const b = await this.ori(id); if (b) this.modelle['held_' + id] = (await ladeGlb(b))['held_' + id]; } catch (e) { console.warn(id + '.glb', e); }
    if (id === 'button') await this._button();
    if (!this.modelle || !this.modelle['held_' + id] || this.zeigt === id || this.id !== id) return;
    if (this.figur) this.figur.removeFromParent();
    const F = this.figur = alsObjekt(this.modelle['held_' + id], (a) => (a === 'display' ? (this.gesicht = this.gesicht || new Display(THREE)).stoff : this._stoff(a))); this.zeigt = id; this.geste = this.vor2 = null; this.nah = 0; if (this.mech) this.mech.visible = false;
    gesicht(F, true); if (this.maler) this.maler(F);   // off duty: Funke without helmet and mask
    F.traverse((o) => { if (o.isMesh) { o.receiveShadow = true; o.frustumCulled = false; } });
    for (const n in F.teil) { F.teil[n].userData.p0 = F.teil[n].position.clone(); F.teil[n].userData.q0 = F.teil[n].quaternion.clone(); }
    this.S = SZENEN[id] || SZENEN.funke; this.neu = true;
    if (this.S.bank && !this.bank) this._bank();
    if (this.bank) this.bank.visible = !!this.S.bank;
    this.laub.visible = !!this.S.blaetter; if (this.S.depot) { this._depot(); this.halle.szene.add(F); this._neben(this.S.neben); } else this.gruppe.add(F); F.position.set(...this.S.fuss); this.bereit = true;
  }
  // Ballast's train depot is a scene of its own: the city is not drawn while it shows
  _depot() {
    if (this.halle) return; const d = this.halle = baueDepot(), s = d.szene = new THREE.Scene(); s.background = new THREE.Color(0x140f28); s.fog = this.gruppe.parent.fog; s.environment = this.gruppe.parent.environment; s.environmentIntensity = 0.3;
    const l = new THREE.DirectionalLight(0xffc98a, 1.5); l.position.set(-3, 5, 6); s.add(d.gruppe, new THREE.HemisphereLight(0x9a90d8, 0x5a4038, 0.8), l, l.target);
  }
  get szene() { return this.an && this.S.depot && this.halle ? this.halle.szene : null; }   // drawn instead of the city
  // Patch's bench with his two helpers: Buddy runs along the floor, Medi hovers over his shoulder
  _bank() {
    const b = this.bank = werkbank(), S = SZENEN.patch, dreh = S.az * G + Math.PI; b.position.set(S.fuss[0], 0.15, S.fuss[2]); b.rotation.y = dreh; this.gruppe.add(b);
    for (const n of ['buddy', 'medi']) if (this.helfer && this.helfer['patch_' + n]) { const f = alsObjekt(this.helfer['patch_' + n], (a) => this._stoff(a === 'display' ? 'leucht' : a)); b.add(f); b.userData[n] = f; for (const t in f.teil) f.teil[t].userData.q0 = f.teil[t].quaternion.clone(); }
  }
  async _button() { try { if (this.ori && this.modelle && !this.modelle.held_button && await ladeButton(this.ori)) this.modelle.held_button = buttonModell(true, () => SCHALEN[this.stufe] ?? 8); } catch (e) { console.warn('button.fig', e); } return !!(this.modelle && this.modelle.held_button); }
  // the second hero in the depot. Now and then Ballast turns to Button, straightens his scarf or mends a seam
  _neben(id) {
    if (this.zweiter) { this.zweiter.removeFromParent(); this.zweiter = null; } const m = this.modelle['held_' + id]; if (!m) { if (id === 'button') this._button().then((da) => { if (da && this.S.neben === id && !this.zweiter) this._neben(id); }); return; }
    const F = this.zweiter = alsObjekt(m, (a) => this._stoff(a)); F.traverse((o) => { if (o.isMesh) { o.receiveShadow = true; o.frustumCulled = false; } }); this.halle.szene.add(F); this.schalUhr = 6; this.schalDreh = 0;
  }
  _zuzweit(dt) {
    const Z = this.zweiter, F = this.figur; if (!Z || !Z.leben) return; Z.visible = this.seite !== 'tafel' && F.visible; if (!Z.visible) return;
    const [q, v] = this.S.daneben; Z.position.set(...this.S.fuss).addScaledVector(this.quer, q).addScaledVector(this.vor, -v); Z.rotation.y = this.blick - 0.34;
    const B = this.zeigt === 'button' ? Z : F, T = this.zeigt === 'button' ? F : Z, L = B.leben; if ((this.schalUhr -= dt) < 0 && !this.vor2 && !this.zug0) { this.schalUhr = 24 + 16 * Math.random(); L.spiele('schal'); T.leben.spiele('stillhalten'); }
    const an = L.geste === 'schal' ? huelle(L.gt, 7.2, 0.9, 0.9) : 0; if (an > 0) {   // he steps up to him and turns; his hands find the scarf
      _v2.copy(T.position).sub(B.position); const w = Math.atan2(_v2.x, _v2.z), d = Math.hypot(_v2.x, _v2.z); let dr = w - B.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); B.rotation.y += dr * 0.92 * an; _v2.y = 0; B.position.addScaledVector(_v2, Math.max(0, 1 - 1.12 / d) * an);
      B.updateMatrixWorld(true); T.updateMatrixWorld(true); L.schalziel = B.teil.rumpf.worldToLocal(T.teil[L.gt < 4.1 || !T.teil.schal_a0 ? 'schal_a0' : 'schal_a1'].getWorldPosition(new THREE.Vector3())).toArray();
    }
    Z.leben.schritt(dt, { menue: true });
  }
  // can it be shown right now? In Brooklyn's menu only
  get an() { return this.gruppe.visible; }
  zeige(an, seite) { this.gruppe.visible = !!(an && this.bereit); if (seite && seite !== this.seite) this.seite = seite; if (!an) this.neu = true; }
  zieh(dx) { this.zug += dx * 0.009; }
  naeher(k) { this.nah = Math.max(0, Math.min(1, (this.nah || 0) + k)); }   // wheel on the hero page: down to the weapon
  // the hero page asks him to show an ability (key as in heldenkonfig.js)
  kraft(taste) { taste = taste.split(' ')[0]; this.vor2 = { taste, t: 0, d: taste === 'Q' ? 3.4 : 1.7 }; this.geste = null; if (this.zeigt === 'funke' && (taste === 'R' || taste === 'E')) this.dampfRest = 0.8; }
  _kraft(dt) {
    const w = this.vor2, F = this.figur, T = F.teil; F.scale.setScalar(1); if (this.mech) this.mech.visible = false; F.visible = true;
    if (!w) { if (this.stoffe.leucht && this.zeigt !== 'patch') this.glut = 0; return; }
    w.t += dt; if (w.t > w.d) { this.vor2 = null; this.glut = 0; return; }
    const a = huelle(w.t, w.d, 0.22, 0.4), s = w.taste, stoss = Math.max(0, Math.sin(w.t * 12)) * a, dreh = (n, x = 0, y = 0, z = 0) => { if (T[n]) T[n].quaternion.multiply(_q.setFromEuler(_e.set(x, y, z))); }, fern = _v2.set(Math.sin(F.rotation.y), 0, Math.cos(F.rotation.y));
    this.glut = s === 'Q' ? 3 * a : 0;
    if (this.zeigt === 'funke') {
      if (s === 'LMB') { T.waffe.position.z -= 0.05 * stoss; dreh('rumpf', -0.03 * stoss); }
      else if (s === 'Shift') { F.position.y -= 0.34 * a; F.position.addScaledVector(fern, 0.5 * a); dreh('rumpf', -0.42 * a); dreh('bein_l', -1.25 * a); dreh('bein_r', -0.75 * a, 0, -0.2 * a); dreh('kopf', 0.3 * a); }
      else if (s === 'V') { dreh('arm_l', -2.3 * Math.sin(Math.min(1, w.t / 0.8) * Math.PI), 0, 0.3 * a); dreh('rumpf', 0.2 * a, -0.5 * Math.sin(w.t * 3.7) * a); }
      else if (s === 'E') { dreh('arm_l', -2.4 * huelle(w.t, 0.9, 0.35, 0.3), 0, 0.2 * a); dreh('rumpf', 0, 0.3 * a); }
      else if (s === 'RMB') { for (const n of ['arm_l', 'arm_r', 'waffe']) T[n].position.y += 0.13 * a; dreh('kopf', 0.12 * a, -0.2 * a, 0.12 * a); dreh('bein_l', -0.2 * a); dreh('bein_r', 0.2 * a); }
      else { dreh('rumpf', -0.1 * a, 0.1 * Math.sin(w.t * 30) * 0.1); dreh('kopf', -0.15 * a); if (s === 'Q') F.position.y += 0.02 * Math.sin(w.t * 40) * a; }
    } else if (this.zeigt === 'ballast') {
      if (s === 'LMB') for (const [n, v] of [['l', 0], ['r', Math.PI]]) { const k = a * Math.max(0, Math.sin(w.t * 7.4 + v)); dreh('arm_' + n, -1.35 * k); dreh('unterarm_' + n, 0.5 * k); }
      else if (s === 'RMB') { const k = w.t < 0.9 ? w.t / 0.9 : Math.max(0, 1 - (w.t - 0.9) * 6), v = w.t > 0.9 ? a : 0; dreh('arm_r', 0.7 * k - 1.5 * v); dreh('unterarm_r', -0.5 * k + 0.55 * v); dreh('rumpf', 0.16 * v, 0.4 * k - 0.35 * v); if (T.ramme) T.ramme.position.y -= 0.16 * v; }
      else if (s === 'Shift') { dreh('arm_l', -2.2 * a, 0, 0.25 * a); dreh('unterarm_l', 0.55 * a); dreh('kopf', -0.25 * a, 0.2 * a); }
      else if (s === 'Space') { F.position.y += 0.7 * Math.max(0, Math.sin(Math.min(1, w.t / 0.9) * Math.PI)); dreh('bein_l', -0.5 * a); dreh('unterschenkel_l', 0.8 * a); dreh('bein_r', -0.3 * a); dreh('unterschenkel_r', 0.6 * a); }
      else if (s === 'E') { for (const [n, q] of [['l', 1], ['r', -1]]) { dreh('arm_' + n, -1.15 * a, 0, -0.35 * q * a); dreh('unterarm_' + n, -0.5 * a); } dreh('rumpf', 0.22 * a); }
      else { for (const [n, q] of [['l', 1], ['r', -1]]) dreh('arm_' + n, -0.3 * a, 0, 0.85 * q * a); dreh('kopf', -0.25 * a); F.position.y += 0.015 * Math.sin(w.t * 45) * a; F.leben.schwung = a; }
    } else if (this.zeigt === 'button') {   // his own body language does it (buttonleben.js)
      const L = F.leben, z = { menue: true }; if (s === 'RMB' || s === 'Passive') z.haltung = 'schutz'; else if (s === 'E') { z.haltung = 'naehen'; z.voll = 0.35 + 0.65 * klemm(w.t / 1.2); } else if (s === 'V') z.haltung = 'umarmung'; else if (s === 'LMB') { z.tatze = Math.max(0, Math.sin(w.t * 7)) * a; z.zorn = a; } else if (s === 'Q') { z.haltung = 'hoch'; z.zorn = a; F.scale.setScalar(1 + 0.3 * a); }
      else if (s === 'Shift') z.kugel = a > 0.5 ? 1 : 0; if (w.t > w.d - 0.35) { z.haltung = null; z.voll = 1; } L.schritt(0, z); if (s === 'Shift' && a > 0.3) F.rotation.z = Math.sin(w.t * 8) * 0.12 * a; else F.rotation.z = 0;
    } else if (this.zeigt === 'patch') {
      if (s === 'LMB') { dreh('arm_r', -1.1 * a + 0.12 * stoss); }
      else if (s === 'RMB') { dreh('arm_l', -1.5 * a, 0, 0.2 * a); }
      else if (s === 'Shift') { F.position.y += 0.5 * a; dreh('rumpf', 0, 6.283 * ein(klemm(w.t / 1.5))); }
      else if (s === 'V') dreh('arm_r', -2.2 * Math.sin(Math.min(1, w.t / 0.8) * Math.PI));
      else if (s === 'E') { dreh('arm_l', -1.6 * a); dreh('arm_r', -1.5 * a); const b = this.bank && this.bank.userData.buddy; if (b) b.scale.setScalar(Math.max(0.01, 1.7 * ein(klemm(w.t / 0.5)) * (1 + 0.25 * Math.sin(w.t * 14) * Math.exp(-w.t * 4)))); }
      else if (s === 'Q' && this.helfer && this.helfer.patch_mech) {   // the whole transformation: he sits in the cabin
        if (!this.mech) { this.mech = alsObjekt(this.helfer.patch_mech, (q) => this._stoff(q === 'display' ? 'leucht' : q)); this.gruppe.add(this.mech); }
        const m = this.mech, k = ein(klemm(w.t / 0.5)) * ein(klemm((w.d - w.t) / 0.35)); m.visible = k > 0.02; F.visible = !m.visible; m.position.set(...this.S.fuss).addScaledVector(this.vor, -0.45); m.rotation.y = F.rotation.y; m.scale.setScalar(Math.max(0.02, 0.4 * k * (1 + 0.12 * Math.sin(w.t * 11) * Math.exp(-w.t * 3)))); }
    }
  }

  // ---- the hero
  _pose(dt) {
    const T = this.figur.teil, t = this.t, F = this.figur;
    for (const n in T) { T[n].position.copy(T[n].userData.p0); T[n].quaternion.copy(T[n].userData.q0); }
    if (F.leben) { F.position.set(...this.S.fuss); F.leben.schritt(dt, { menue: true, kampf: this.zeigt === 'ori' && this.vor2 ? huelle(this.vor2.t, this.vor2.d, 0.25, 0.5) : this.kampf || 0, kraft: this.zeigt === 'chalk' ? this.vor2 : null }); this._stell(); if (this.S.neben) this._zuzweit(dt); return this._kraft(dt); }
    if (this.zeigt === 'patch') return this._posePatch(dt);
    // weight on one leg, changing over every ten seconds or so; breath in chest, shoulders and weapon
    const last = Math.tanh(3 * Math.sin(t * 0.31)) * 0.5 + 0.5, dx = -0.045 + 0.05 * last, atem = Math.sin(t * 1.75), roll = 0.05 - 0.06 * last;
    const dreh = (n, x = 0, y = 0, z = 0) => { if (T[n]) T[n].quaternion.multiply(_q.setFromEuler(_e.set(x, y, z))); };
    const huefte = 0.9; for (const [n, s] of [['bein_l', 1], ['bein_r', -1]]) { T[n].position.x += dx; T[n].position.y -= 0.006 * (1 - last); dreh(n, 0, 0, dx / huefte + (s > 0 ? 0.05 : -0.015)); }
    T.rumpf.position.x += dx; T.rumpf.position.y += 0.007 * atem - 0.008; dreh('rumpf', 0.02 + 0.012 * atem, 0.05 * Math.sin(t * 0.23), roll);
    dreh('kopf', -0.012 * atem, 0.12 * Math.sin(t * 0.37) * Math.sin(t * 0.13), -roll * 0.7);
    // both hands and the weapon as one piece, turned about the chest: held lower and looser
    const griff = (x, y, z, senk = 0) => { _q2.setFromEuler(_e.set(x, y, z)); for (const n of ['arm_l', 'arm_r', 'waffe']) if (T[n]) { const o = T[n]; o.position.sub(BRUST).applyQuaternion(_q2).add(BRUST); o.position.y -= senk; o.quaternion.premultiply(_q2); } };
    const w = this.geste, a = w ? huelle(w.t, w.d, w.rein, w.raus) : 0; let locker = 0.2 + 0.015 * Math.sin(t * 0.9), quer = 0.02 * Math.sin(t * 0.5);
    if (w) {
      w.t += dt; const s = Math.sin(w.t * 9);
      if (w.art === 'riss') { dreh('rumpf', -0.05 * a, 0.32 * a, 0); dreh('kopf', -0.24 * a, 0.62 * a, 0.05 * a); locker += 0.12 * a; }
      else if (w.art === 'zelle') { locker -= 0.42 * a; quer += 0.3 * a; dreh('kopf', 0.3 * a, -0.1 * a, 0.08 * a); this.zellGlut = a * (0.6 + 0.4 * Math.sin(w.t * 5)); }
      else if (w.art === 'ventil') { dreh('kopf', 0.06 * a, -0.55 * a, 0.08 * a); dreh('rumpf', -0.05 * a, 0, 0); if (w.t > 0.9 && !w.auf) { w.auf = true; this.dampfRest = 1.1; this.klang('ventil'); } }
      if (w.t > w.d) { this.geste = null; this.zellGlut = 0; }
      griff(locker, quer, 0, 0.01);
      if (w.art === 'helm') { dreh('arm_l', -1.2 * a, 0.12 * a, -0.25 * a + 0.03 * a * s * (w.t > 0.8 && w.t < 1.5)); dreh('kopf', 0.16 * a, 0.1 * a, -0.05 * a + 0.02 * a * s); }
      else if (w.art === 'russ') { dreh('arm_l', (-0.5 - 0.28 * Math.max(0, Math.sin(w.t * 5.5))) * a, -0.35 * a, 0.15 * a); dreh('kopf', 0.34 * a, 0.12 * a, 0); }
    } else griff(locker, quer, 0, 0.01);
    if (this.stoffe.leucht) this.stoffe.leucht.color.setScalar(1 + 1.6 * (this.zellGlut || 0) + (this.glut || 0));
    if (!w && !this.vor2 && (this.naechste -= dt) < 0) this.spiele(['riss', 'helm', 'zelle', 'ventil', 'russ'].filter((x) => x !== this.letzte)[Math.floor(Math.random() * 4)]);
    F.position.set(...this.S.fuss); this._stell(); this._kraft(dt);
  }
  // Patch works at his bench: looks from his hands to the picture and back, the antenna rocks, his face changes
  _posePatch(dt) {
    const T = this.figur.teil, t = this.t, dreh = (n, x = 0, y = 0, z = 0) => { if (T[n]) T[n].quaternion.multiply(_q.setFromEuler(_e.set(x, y, z))); }, blick = klemm(Math.sin(t * 0.35) * 4 + 0.6), arbeit = 1 - blick;
    dreh('rumpf', 0.1 * arbeit + 0.02 * Math.sin(t * 2), 0.06 * Math.sin(t * 0.5), 0.03 * Math.sin(t * 0.7)); dreh('kopf', 0.28 * arbeit - 0.06 * blick, 0.12 * Math.sin(t * 0.6), 0.08 * blick);
    dreh('arm_l', -0.55 - 0.12 * Math.sin(t * 7) * arbeit, 0, 0.1); dreh('arm_r', -0.35 - 0.05 * Math.sin(t * 1.4), 0, -0.05); dreh('antenne', 0, 0, 0.14 * Math.sin(t * 2.3));
    if (this.gesicht) this.gesicht.zeige(blick > 0.5 ? ['freude', 'normal', 'sterne'][Math.floor(t / 9) % 3] : 'fokus', t, dt);
    dreh('bein_l', -1.42, 0.12, 0); dreh('bein_r', -1.35 + 0.12 * Math.sin(t * 1.9), -0.12, 0);   // sits on the edge, one leg swings
    this._stell(); this.figur.position.set(...this.S.fuss); this.figur.position.y += PLATTE - 0.27; const b = this.bank; if (!b) return; const u = b.userData; u.schritt(dt, t);
    if (u.medi) { u.medi.position.set(0.62 + 0.12 * Math.sin(t * 0.7), PLATTE + 1.02 + 0.05 * Math.sin(t * 1.9), -0.35 + 0.1 * Math.cos(t * 0.5)); u.medi.rotation.set(0.1, -0.5 + 0.3 * Math.sin(t * 0.4), 0.08 * Math.sin(t * 0.7)); const T2 = u.medi.teil; for (const [n, s] of [['fluegel_l', 1], ['fluegel_r', -1]]) if (T2[n]) T2[n].quaternion.copy(T2[n].userData.q0).multiply(_q.setFromEuler(_e.set(0, 0, s * 0.35 * Math.sin(t * 22)))); }
    if (u.buddy) { const w = t * 0.55, x = 1.9 * Math.sin(w), T2 = u.buddy.teil; u.buddy.position.set(x, 0.02 * Math.abs(Math.sin(t * 9)), 0.75 + 0.25 * Math.sin(w * 2)); u.buddy.rotation.y = Math.atan2(1.9 * Math.cos(w), 0.5 * Math.cos(w * 2)); for (const [n, s] of [['bein_l', 1], ['bein_r', -1]]) if (T2[n]) T2[n].quaternion.copy(T2[n].userData.q0).multiply(_q.setFromEuler(_e.set(s * 0.7 * Math.sin(t * 9), 0, 0))); u.buddy.scale.setScalar(1); }
    this._kraft(dt);
  }
  // he stands turned a little towards the middle of the picture; dragging turns him, he comes back
  _stell() { const F = this.figur; if (this.seite !== 'heldblatt') this.zug *= Math.exp(-this._dtF * 1.1); F.rotation.y = this.blick + 0.02 * Math.sin(this.t * 0.21) + this.zug; }
  spiele(art) { this.letzte = art; this.geste = { art, t: 0, d: { riss: 4.6, helm: 2.6, zelle: 3.6, ventil: 2.8, russ: 2.9 }[art], rein: art === 'riss' ? 1 : 0.6, raus: art === 'riss' ? 1.2 : 0.7 }; this.naechste = 20 + Math.random() * 20; }

  // ---- the camera: far enough that he fills the asked part of the picture; keeps his place in any picture shape
  kamera(kamera, dt, seite) {
    const P = SICHT[seite] || SICHT.sonst, S = this.S, c = this.cam, k = this.neu ? 1 : 1 - Math.exp(-dt * 3.2), t = this.t, b = kamera.aspect, th = Math.tan(S.fov * G / 2);
    const nah = seite === 'heldblatt' ? this.nah || 0 : 0, fu = Math.min(S.gross ? 0.8 : 1, P.fuellt * (S.gross || 1)), d = S.hoch / (2 * th * fu) * (b < 1.2 ? 1.25 : 1) * (1 - 0.55 * nah), az = S.az * G, seitlich = P.rechts * th * b * d * (b < 1.2 ? 0.2 : 1);
    this.vor.set(Math.sin(az), 0, Math.cos(az)); this.quer.set(-this.vor.z, 0, this.vor.x);
    _v.set(...S.fuss).addScaledVector(this.vor, -d).addScaledVector(this.quer, -seitlich); _v.y = S.fuss[1] + S.auge;
    // pitch so that his feet stay just inside the lower edge
    const nick = S.fov / 2 * (1 - (1 - fu) * 0.8) - Math.atan(S.auge / d) / G - (S.runter || 0);
    c.p.lerp(_v, k); c.nick += (nick * (1 - nah) + 1 * nah - c.nick) * k; c.fov += (S.fov - c.fov) * k; c.scharf += (Math.min(1, P.scharf + (S.unscharf || 0)) - c.scharf) * k; c.az = S.az; this.neu = false;
    kamera.position.copy(c.p).addScaledVector(this.quer, 0.03 * Math.sin(t * 0.23)); kamera.position.y += 0.018 * Math.sin(t * 0.31);
    const g = (c.az + 0.3 * Math.sin(t * 0.17)) * G, n = (c.nick + 0.2 * Math.sin(t * 0.13)) * G;
    kamera.rotation.set(0, 0, 0); kamera.lookAt(kamera.position.x + Math.sin(g) * Math.cos(n), kamera.position.y + Math.sin(n), kamera.position.z + Math.cos(g) * Math.cos(n));
    if (Math.abs(kamera.fov - c.fov) > 0.01) { kamera.fov = c.fov; kamera.updateProjectionMatrix(); }
    this.weit = d; this.blick = Math.atan2(kamera.position.x - S.fuss[0], kamera.position.z - S.fuss[2]) + S.dreh * G; this.blattOrt.copy(kamera.position).setY(S.fuss[1]);
  }

  // a place seen from the camera: so far ahead, so far right, so high
  _fern(o, vor, rechts, hoch) { o.position.copy(this.cam.p).addScaledVector(this.vor, vor).addScaledVector(this.quer, rechts); o.position.y = hoch; }
  schritt(dt) {
    if (!this.an) return; const t = (this.t += dt); this._dtF = dt; this.uB.value = t; this.blick ??= 0;
    this._pose(dt);
    if (this.S.depot) { this.halle.schritt(dt); return; }
    // steam out of the left bottle
    if (this.dampfRest > 0) { this.dampfRest -= dt; const s = this.dampf.find((x) => x.userData.alter > 1.2); if (s && (this._dt = (this._dt || 0) + dt) > 0.07) { this._dt = 0; s.userData.alter = 0; s.position.set(0.16, 1.5, -0.24).applyAxisAngle(HOCH, this.figur.rotation.y).add(this.figur.position); s.userData.v = new THREE.Vector3((Math.random() - 0.5) * 0.4 + 0.5, 0.9 + Math.random() * 0.4, (Math.random() - 0.5) * 0.4); } }
    for (const s of this.dampf) { const u = s.userData; u.alter += dt; s.visible = u.alter < 1.2; if (s.visible) { s.position.addScaledVector(u.v, dt); u.v.multiplyScalar(Math.exp(-dt * 1.6)); s.scale.setScalar(0.1 + 0.42 * u.alter); s.material.opacity = 0.5 * Math.min(1, u.alter * 8) * (1 - u.alter / 1.2); } }
    // events in the background, one at a time
    if ((this.ereignis -= dt) < 0) { this.ereignis = 11 + Math.random() * 9; const was = ['drohne', 'blitz', 'stueck', 'puls'][(this._e = (this._e ?? -1) + 1) % 4]; if (was === 'drohne') this.flug = 0; else if (was === 'stueck') this.steig = 0; else { this.werfe(was); if (was === 'blitz' && this.figur.leben && this.figur.leben.schreck) this.figur.leben.schreck(); } }
    if (this.steig !== undefined) { const f = (this.steig += dt / 12), g = this.stueck; g.visible = f < 1; if (f >= 1) this.steig = undefined; else { this._fern(g, 30, 4 + 9 * f * f, 9 + 15 * f * f); g.rotation.set(1.6 * f * f, 0.6 + 1.2 * f, 0.9 * f * f); g.scale.setScalar(Math.min(1, (1 - f) * 5)); } }
    const d = this.drohne; if (this.flug !== undefined) { this.flug += dt / 9; const f = this.flug; d.visible = f < 1; if (f >= 1) this.flug = undefined; else { this._fern(d, 24 + 6 * Math.sin(f * 3.1), 14 - 12 * f + 1.5 * Math.sin(f * 9), 11 + 2.4 * Math.sin(f * 5)); d.rotation.set(0.12, 0.6 + Math.sin(f * 6) * 0.9, -0.25 * Math.cos(f * 7)); } }
  }
}
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), HOCH = new THREE.Vector3(0, 1, 0), BRUST = new THREE.Vector3(-0.02, 0.44, 0);
