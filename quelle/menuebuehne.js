// The hero in the main menu stands in the city itself (Justin, 30 Dec, 04:27): on a torn-out piece of street that floats a
// little, lit by the same sun, with a violet edge from the rift, a real shadow and the street behind him slightly out of
// focus. He breathes, shifts his weight and does something of his own every 20 to 40 seconds. Small events run behind him.
// Pivots used: bein_l, bein_r, rumpf, arm_l, arm_r, kopf, waffe (werkzeuge/blender/helden.py). Other cities keep lobby.js.
import * as THREE from 'three';
import { zufall as rng } from './zufall.js';
import { alsObjekt, ladeGlb } from './modelle.js';
import { flaechenrisse } from './goldriss.js';

const G = Math.PI / 180, ein = (x) => x * x * (3 - 2 * x), klemm = (x) => Math.max(0, Math.min(1, x));
// up, hold, down: 0..1 over the time of a gesture
const huelle = (t, d, rein = 0.5, raus = 0.6) => ein(klemm(Math.min(t / rein, (d - t) / raus)));
export const ORT = { fuss: new THREE.Vector3(3.62, 0.72, 59.75), auge: [2.2, 1.55, 62] };

// where the camera stands per page: position, compass direction (degrees, 180 = down the street, less = right), pitch, lens,
// and how far right the hero stands in the picture (-1..1; null: the direction alone counts)
const SICHT = {
  haupt: { p: ORT.auge, nick: 4.3, fov: 51.5, rechts: 0.34, scharf: 1 },
  helden: { p: [2.35, 1.6, 61.75], nick: 4, fov: 46, rechts: 0.46, scharf: 1 },
  spielen: { p: [1.5, 1.75, 58.6], nick: 9, fov: 54, gier: 172, scharf: 0 },   // past him, on to the street
  sonst: { p: ORT.auge, nick: 4.3, fov: 51.5, rechts: 0.68, scharf: 1 },
};

export class Menuebuehne {
  // werfe: called with the name of an event that needs others ('blitz', 'puls'); klang(name) for small sounds
  constructor(scene, quelle, { werfe = () => {}, klang = () => {} } = {}) {
    Object.assign(this, { quelle, werfe, klang, t: 0, zug: 0, geste: null, naechste: 7, blickAb: 0, ereignis: 6, seite: 'haupt', bereit: false, kipp: 0 });
    this.stoffe = {}; this.cam = { p: new THREE.Vector3(...ORT.auge), gier: 160, nick: 5.5, fov: 48, scharf: 1 }; this.neu = true;
    const g = this.gruppe = new THREE.Group(); g.name = 'menuebuehne'; g.visible = false; scene.add(g);
    this.platte = this._platte(); g.add(this.platte); this._dampf(); this._drohne(); this._stueck(); this._blaetter();
  }

  // a slab of street: asphalt with a worn yellow line, layers of earth and pipes below, gold cracks on top, pieces under it
  _platte() {
    const o = new THREE.Group(), r = rng(12), form = new THREE.Shape(), n = 15, rand = [];
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832, l = (0.78 + 0.2 * r()) * (1 + 0.28 * Math.abs(Math.cos(a))); rand.push([Math.cos(a) * l, Math.sin(a) * l]); }
    rand.forEach(([x, y], i) => (i ? form.lineTo(x, y) : form.moveTo(x, y))); form.closePath();
    const netz = (geo, farbe, y, rau = 0.92, metall = 0) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: farbe, roughness: rau, metalness: metall })); m.position.y = y; m.castShadow = m.receiveShadow = true; o.add(m); return m; };
    const schicht = (hoch, eng, farbe, y, fase) => { const s = new THREE.Shape(rand.map(([x, z]) => { const k = eng * (0.94 + 0.12 * r()); return new THREE.Vector2(x * k, z * k); })), q = new THREE.ExtrudeGeometry(s, { depth: hoch, bevelEnabled: true, bevelSize: fase, bevelThickness: fase, bevelSegments: 2, steps: 1 }); q.rotateX(Math.PI / 2); return netz(q, farbe, y); };
    schicht(0.1, 0.97, 0x4b4f66, -0.022, 0.022); schicht(0.13, 0.9, 0x8d7f78, -0.15, 0.03); schicht(0.16, 0.74, 0x6a4a40, -0.3, 0.04); schicht(0.14, 0.46, 0x4c3634, -0.48, 0.05);
    const linie = new THREE.PlaneGeometry(0.09, 1.25, 1, 10); linie.rotateX(-Math.PI / 2); for (const x of [-0.42, -0.26]) { const l = netz(linie, 0xe0a52e, 0.004, 0.8); l.position.x = x; l.rotation.y = 0.32; l.castShadow = false; }
    for (const [x, z, l, a] of [[0.5, 0.35, 0.9, 0.5], [-0.35, 0.5, 0.7, -0.6]]) { const rohr = netz(new THREE.CylinderGeometry(0.045, 0.045, l, 10), 0x2c6d70, -0.25, 0.45, 0.5); rohr.rotation.set(Math.PI / 2, 0, a); rohr.position.x = x; rohr.position.z = z; }
    const risse = flaechenrisse([{ x: 0.45, y: 0.004, z: 0.3, normal: [0, 1, 0], r: 0.6, seed: 4 }, { x: -0.55, y: 0.004, z: -0.2, normal: [0, 1, 0], r: 0.4, seed: 9 }]); risse.position.y = -0.012; o.add(risse);
    // the soft dark where the boots touch
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), v = x.createRadialGradient(32, 32, 2, 32, 32, 32); v.addColorStop(0, 'rgba(16,12,40,0.85)'); v.addColorStop(0.5, 'rgba(16,12,40,0.4)'); v.addColorStop(1, 'rgba(16,12,40,0)'); x.fillStyle = v; x.fillRect(0, 0, 64, 64);
    const bild = new THREE.CanvasTexture(c); this.fleck = []; for (const [w, h] of [[0.42, 0.62], [0.42, 0.62], [1.25, 1.0]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: bild, transparent: true, depthWrite: false, opacity: w > 1 ? 0.5 : 0.9, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.01; m.renderOrder = 4; o.add(m); this.fleck.push(m); }
    this.brocken = Array.from({ length: 11 }, (_, i) => { const q = new THREE.IcosahedronGeometry(0.05 + 0.1 * r() * r(), 0), a = r() * 6.28, m = netz(q, [0x5b5f76, 0x7c5a4c, 0x8d7f78][i % 3], 0); m.userData = { x: Math.cos(a) * (0.5 + 0.8 * r()), z: Math.sin(a) * (0.5 + 0.8 * r()), y: -0.35 - 0.4 * r(), v: 0.2 + 0.5 * r() }; return m; });
    return o;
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
    this.uB = { value: 0 }; const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uZeit: this.uB }, vertexShader: `attribute vec4 aA; attribute vec3 aF; uniform float uZeit; varying vec3 vF;
void main() { float t = fract( aA.x + uZeit * ( 0.03 + 0.03 * aA.y ) ), w = uZeit * ( 1.2 + 2.0 * aA.w ) + aA.z * 40.0, c = cos( w ), s = sin( w );
  vec3 p = position * ( 0.07 + 0.05 * aA.y ); p.yz = mat2( c, s, -s, c ) * p.yz; p.xy = mat2( cos( w * 0.6 ), sin( w * 0.6 ), -sin( w * 0.6 ), cos( w * 0.6 ) ) * p.xy;
  vec3 o = vec3( mix( 9.0, -5.0, t ), 0.4 + 3.4 * aA.z + 0.5 * sin( t * 9.0 + aA.w * 6.0 ), 60.4 - 9.0 * aA.w * aA.w ); vF = aF * ( 0.75 + 0.6 * abs( s ) ); gl_Position = projectionMatrix * viewMatrix * vec4( o + p, 1.0 ); }`,
      fragmentShader: 'varying vec3 vF; void main() { gl_FragColor = vec4( vF, 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; this.gruppe.add(m);
  }

  _stoff(art) {
    if (this.stoffe[art]) return this.stoffe[art];
    const w = { lack: [0.32, 0.1], panzer: [0.42, 0.15], metall: [0.3, 0.75], chrom: [0.15, 0.9], glas: [0.08, 0.2], gummi: [0.8, 0], stoff: [0.9, 0], matt: [0.85, 0] }[art.split('_')[0]] || [0.6, 0.05];
    if (/^(leucht|licht|glimm)/.test(art)) return (this.stoffe[art] = new THREE.MeshBasicMaterial({ vertexColors: true }));
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: w[0], metalness: w[1] }); m.defines.COMIC_FIGUR = 1; m.defines.COMIC_BUEHNE = 1; m.defines.COMIC_GLATT = 1;
    return (this.stoffe[art] = m);
  }
  async held(id) {
    this.id = id; if (!this.quelle) return;
    if (this.modelle === undefined) { this.modelle = null; try { this.modelle = await ladeGlb(this.quelle); } catch (e) { console.warn('helden.glb', e); } }
    if (!this.modelle || !this.modelle['held_' + id] || this.zeigt === id) return;
    if (this.figur) this.gruppe.remove(this.figur);
    const F = this.figur = alsObjekt(this.modelle['held_' + id], (a) => this._stoff(a)); this.zeigt = id;
    F.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    for (const n in F.teil) F.teil[n].userData.p0 = F.teil[n].position.clone();
    for (const n in F.teil) F.teil[n].userData.q0 = F.teil[n].quaternion.clone();
    this.gruppe.add(F); this.bereit = true;
  }
  // can it be shown right now? In Brooklyn's menu only
  get an() { return this.gruppe.visible; }
  zeige(an, seite) { this.gruppe.visible = !!(an && this.bereit); if (seite && seite !== this.seite) this.seite = seite; if (!an) this.neu = true; }
  zieh(dx) { this.zug += dx * 0.009; }

  // ---- the hero
  _pose(dt) {
    const T = this.figur.teil, t = this.t, F = this.figur;
    for (const n in T) { T[n].position.copy(T[n].userData.p0); T[n].quaternion.copy(T[n].userData.q0); }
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
    if (this.stoffe.leucht) this.stoffe.leucht.color.setScalar(1 + 1.6 * (this.zellGlut || 0));
    if (!w && (this.naechste -= dt) < 0) this.spiele(['riss', 'helm', 'zelle', 'ventil', 'russ'].filter((x) => x !== this.letzte)[Math.floor(Math.random() * 4)]);
    // feet on the slab, turned about 20 degrees towards the middle of the picture; dragging turns him, he comes back
    this.zug *= Math.exp(-dt * 1.1); F.position.copy(this.platte.position); F.position.y += 0.012;
    F.rotation.y = this.blick + 0.03 * Math.sin(t * 0.21) + this.zug;
    for (const [i, n] of [[0, 'bein_l'], [1, 'bein_r']]) { _v.set(T[n].position.x + (i ? -0.02 : 0.1), 0, 0.08).applyAxisAngle(HOCH, F.rotation.y); this.fleck[i].position.set(_v.x, 0.01, _v.z); this.fleck[i].rotation.z = F.rotation.y; }
  }
  spiele(art) { this.letzte = art; this.geste = { art, t: 0, d: { riss: 4.6, helm: 2.6, zelle: 3.6, ventil: 2.8, russ: 2.9 }[art], rein: art === 'riss' ? 1 : 0.6, raus: art === 'riss' ? 1.2 : 0.7 }; this.naechste = 20 + Math.random() * 20; }

  // ---- the camera: eases between the pages, breathes a little; the hero keeps his place in any picture shape
  kamera(kamera, dt, seite) {
    const S = SICHT[seite] || SICHT.sonst, c = this.cam, k = this.neu ? 1 : 1 - Math.exp(-dt * 3.2), t = this.t, b = kamera.aspect;
    _v.set(...S.p); let gier = S.gier;
    if (S.rechts != null) { const winkel = Math.atan2(ORT.fuss.x - S.p[0], ORT.fuss.z - S.p[2]) / G; gier = (winkel + 360) % 360 + Math.atan(S.rechts * Math.tan(S.fov * G / 2) * b) / G; if (b < 1.2) gier -= (1.2 - b) * 12; }
    c.p.lerp(_v, k); c.gier += (gier - c.gier) * k; c.nick += (S.nick - c.nick) * k; c.fov += (S.fov - c.fov) * k; c.scharf += (S.scharf - c.scharf) * k; this.neu = false;
    kamera.position.copy(c.p); kamera.position.x += 0.035 * Math.sin(t * 0.23); kamera.position.y += 0.022 * Math.sin(t * 0.31);
    const g = (c.gier + 0.35 * Math.sin(t * 0.17)) * G, n = (c.nick + 0.25 * Math.sin(t * 0.13)) * G;
    kamera.rotation.set(0, 0, 0); kamera.lookAt(kamera.position.x + Math.sin(g) * Math.cos(n), kamera.position.y + Math.sin(n), kamera.position.z + Math.cos(g) * Math.cos(n));
    if (Math.abs(kamera.fov - c.fov) > 0.01) { kamera.fov = c.fov; kamera.updateProjectionMatrix(); }
    this.weit = kamera.position.distanceTo(ORT.fuss); this.blick = Math.atan2(kamera.position.x - ORT.fuss.x, kamera.position.z - ORT.fuss.z) - 20 * G;
  }

  schritt(dt) {
    if (!this.an) return; const t = (this.t += dt), P = this.platte; this.uB.value = t;
    P.position.copy(ORT.fuss); P.position.y += 0.018 * Math.sin(t * 0.7); P.rotation.set(0.01 * Math.sin(t * 0.5), 0, 0.012 * Math.sin(t * 0.43));
    for (const m of this.brocken) { const u = m.userData; m.position.set(u.x, u.y + 0.05 * Math.sin(t * u.v + u.x * 9), u.z); m.rotation.set(t * u.v * 0.4 + u.x * 5, t * u.v * 0.3, u.z * 5); }
    this._pose(dt);
    // steam out of the left bottle
    if (this.dampfRest > 0) { this.dampfRest -= dt; const s = this.dampf.find((x) => x.userData.alter > 1.2); if (s && (this._dt = (this._dt || 0) + dt) > 0.07) { this._dt = 0; s.userData.alter = 0; s.position.set(0.16, 1.5, -0.24).applyAxisAngle(HOCH, this.figur.rotation.y).add(this.figur.position); s.userData.v = new THREE.Vector3((Math.random() - 0.5) * 0.4 + 0.5, 0.9 + Math.random() * 0.4, (Math.random() - 0.5) * 0.4); } }
    for (const s of this.dampf) { const u = s.userData; u.alter += dt; s.visible = u.alter < 1.2; if (s.visible) { s.position.addScaledVector(u.v, dt); u.v.multiplyScalar(Math.exp(-dt * 1.6)); s.scale.setScalar(0.1 + 0.42 * u.alter); s.material.opacity = 0.5 * Math.min(1, u.alter * 8) * (1 - u.alter / 1.2); } }
    // events in the background, one at a time
    if ((this.ereignis -= dt) < 0) { this.ereignis = 11 + Math.random() * 9; const was = ['drohne', 'blitz', 'stueck', 'puls'][(this._e = (this._e ?? -1) + 1) % 4]; if (was === 'drohne') this.flug = 0; else if (was === 'stueck') this.steig = 0; else this.werfe(was); }
    if (this.steig !== undefined) { const f = (this.steig += dt / 12), g = this.stueck; g.visible = f < 1; if (f >= 1) this.steig = undefined; else { g.position.set(-9.5 + 11 * f * f, 11 + 17 * f * f, 30 - 22 * f); g.rotation.set(1.6 * f * f, 0.6 + 1.2 * f, 0.9 * f * f); g.scale.setScalar(Math.min(1, (1 - f) * 5)); } }
    const d = this.drohne; if (this.flug !== undefined) { this.flug += dt / 9; const f = this.flug; d.visible = f < 1; if (f >= 1) this.flug = undefined; else { d.position.set(-7 + 15 * f + 1.5 * Math.sin(f * 9), 9 + 3 * Math.sin(f * 5), 22 + 14 * Math.sin(f * 3.1)); d.rotation.set(0.12, 0.6 + Math.sin(f * 6) * 0.9, -0.25 * Math.cos(f * 7)); } }
  }
}
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), HOCH = new THREE.Vector3(0, 1, 0), BRUST = new THREE.Vector3(-0.02, 0.44, 0);
