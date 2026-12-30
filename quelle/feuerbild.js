// Picture of Funke's fire: burning patches on the ground (flickering glow) and his pressure tank (E).
import * as THREE from 'three';
import { PRIO, erlaubt, partikelTopf } from './partikel.js';

const MAX = 32;

function glutTextur() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), v = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  v.addColorStop(0, 'rgba(255,200,110,1)'); v.addColorStop(0.35, 'rgba(255,110,25,0.8)'); v.addColorStop(0.75, 'rgba(200,60,10,0.3)'); v.addColorStop(1, 'rgba(120,20,0,0)');
  g.fillStyle = v; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// cel-shaded flame puffs (stylised like the explosion in knallbild.js): hard steps from white-hot through orange to red,
// then dark smoke that breaks into flakes. aLeben: x = age 0..1 (below 0: off), y = seed.
const PUFF_V = `
  attribute vec2 aLeben;
  varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec2 vL;
  void main() {
    vec4 wp = modelMatrix * instanceMatrix * vec4( position, 1.0 );
    vN = normalize( mat3( modelMatrix * instanceMatrix ) * normal ); vV = cameraPosition - wp.xyz; vP = position + aLeben.y * 17.0; vL = aLeben;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`;
const PUFF_F = `
  varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec2 vL;
  float h( vec3 p ) { return fract( sin( dot( p, vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 ); }
  void main() {
    float t = vL.x;
    if ( t < 0.0 || h( floor( vP * 4.0 ) ) < ( t - 0.62 ) * 2.8 ) discard;
    float f = dot( normalize( vN ), normalize( vV ) ), heiss = f * ( 1.0 - t * 1.25 ) + 0.3 * ( 1.0 - t );
    vec3 c = heiss > 0.88 ? vec3( 1.0, 0.95, 0.72 ) : heiss > 0.64 ? vec3( 1.0, 0.66, 0.14 ) : heiss > 0.38 ? vec3( 0.95, 0.32, 0.06 ) : vec3( 0.46, 0.1, 0.05 );
    c = mix( c, vec3( 0.16, 0.14, 0.13 ), smoothstep( 0.55, 0.88, t ) );
    gl_FragColor = vec4( c * ( 1.25 - 0.85 * t ), 1.0 );
  }`;
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();

export class Feuerbild {
  constructor(scene) {
    const tex = glutTextur(), kreis = new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2);
    this.flecken = [];
    for (let i = 0; i < MAX; i++) {
      const m = new THREE.Mesh(kreis, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.renderOrder = 2; m.visible = false; scene.add(m); this.flecken.push(m);
    }
    // the pressure tank: a red cylinder from the breathing set, grey shoulder and valve, an orange warning light
    const tank = this.tank = new THREE.Group();
    const rot = new THREE.MeshStandardMaterial({ color: 0xb8241a, roughness: 0.35, metalness: 0.55 });
    const grau = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.3, metalness: 0.85 });
    const rumpf = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.62, 14), rot); tank.add(rumpf);
    const kopf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), rot); kopf.position.y = 0.31; tank.add(kopf);
    const ventil = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.16, 8), grau); ventil.position.y = 0.5; tank.add(ventil);
    const rad = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 12), grau); rad.position.y = 0.58; rad.rotation.x = Math.PI / 2; tank.add(rad);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.06, 14), new THREE.MeshBasicMaterial({ color: 0xf2f0e8 })); band.position.y = 0.1; tank.add(band);
    this.tankLicht = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.2, 0.2), toneMapped: false }));
    this.tankLicht.position.set(0, 0.2, 0.16); tank.add(this.tankLicht);
    // a blinking orange glow so the tank can be found again on a dark street
    this.tankSchein = new THREE.Sprite(new THREE.SpriteMaterial({ map: glutTextur(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    this.tankSchein.scale.setScalar(0.9); this.tankSchein.position.set(0, 0.2, 0.2); tank.add(this.tankSchein);
    tank.scale.setScalar(1.4); tank.visible = false; scene.add(tank);
    // flamethrower: a pool of flame puffs that fly out of the muzzle, grow and cool from white-yellow to dark red
    this.puffs = [];
    const ptex = glutTextur();
    for (let i = 0; i < 170; i++) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: ptex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      m.material.visible = false;   // only carries position and life now: the drawn puffs (this.celle) show the fire
      m.visible = false; scene.add(m);
      this.puffs.push({ m, alter: 9, leben: 0.5, v: new THREE.Vector3() });
    }
    const n = this.puffs.length; this.zahl = 0; partikelTopf(() => this.zahl);
    this.leben = new THREE.InstancedBufferAttribute(new Float32Array(n * 2).fill(-1), 2);
    const kugel = new THREE.IcosahedronGeometry(1, 1); kugel.setAttribute('aLeben', this.leben);
    this.celle = new THREE.InstancedMesh(kugel, new THREE.ShaderMaterial({ vertexShader: PUFF_V, fragmentShader: PUFF_F }), n);
    this.celle.frustumCulled = false; this.celle.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    _m4.makeScale(0, 0, 0); for (let i = 0; i < n; i++) this.celle.setMatrixAt(i, _m4);
    scene.add(this.celle);
    this.puffs.forEach((P, i) => { P.i = i; P.saat = Math.random(); });
    this.naechster = 0; this.zeit = 0;
  }

  // o: muzzle, d: direction (unit), dt: frame time. Call every frame while the flamethrower burns.
  flamme(o, d, dt, reichweite = 12) {
    const n = erlaubt(Math.max(2, Math.round(dt * 160)), PRIO.eigene);
    const tempo = reichweite / 0.45;
    for (let i = 0; i < n; i++) {
      const P = this.puffs[this.naechster]; this.naechster = (this.naechster + 1) % this.puffs.length;
      P.alter = Math.random() * dt; P.leben = 0.38 + Math.random() * 0.14;
      P.m.position.copy(o).addScaledVector(d, Math.random() * 0.4);
      P.v.set(d.x + (Math.random() - 0.5) * 0.22, d.y + (Math.random() - 0.5) * 0.16, d.z + (Math.random() - 0.5) * 0.22).normalize().multiplyScalar(tempo * (0.85 + Math.random() * 0.3));
      P.m.visible = true;
    }
  }

  _zunge(f) {
    if (!erlaubt(1, PRIO.warnung)) return;   // burning ground hurts: it must stay readable
    const P = this.puffs[this.naechster]; this.naechster = (this.naechster + 1) % this.puffs.length;
    const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * f.r * 0.85;
    P.alter = 0; P.leben = 0.55 + Math.random() * 0.35; P.m.visible = true;
    P.m.position.set(f.x + Math.cos(a) * r, 0.25, f.z + Math.sin(a) * r);
    P.v.set((Math.random() - 0.5) * 0.6, 2.2 + Math.random() * 1.6, (Math.random() - 0.5) * 0.6);
  }

  _puffs(dt) {
    const L = this.leben.array;
    let neu = false; this.zahl = 0;
    for (const P of this.puffs) {
      if (!P.m.visible) { if (L[P.i * 2] >= 0) { L[P.i * 2] = -1; _m4.makeScale(0, 0, 0); this.celle.setMatrixAt(P.i, _m4); neu = true; } continue; }
      P.alter += dt; neu = true; this.zahl++;
      const t = P.alter / P.leben;
      if (t >= 1) { P.m.visible = false; L[P.i * 2] = -1; _m4.makeScale(0, 0, 0); this.celle.setMatrixAt(P.i, _m4); continue; }
      P.v.multiplyScalar(Math.pow(0.18, dt)); P.v.y += 6 * dt;   // slows down and rises
      P.m.position.addScaledVector(P.v, dt);
      const g = 0.2 + t * 2.6; P.m.scale.set(g, g, 1);
      // white-yellow → orange → dark red
      P.m.material.color.setRGB(1, Math.max(0.15, 0.95 - t * 1.2), Math.max(0, 0.6 - t * 1.6));
      // the soft glow stays only around the hot part; the shape comes from the drawn puff
      P.m.material.opacity = (t < 0.1 ? t / 0.1 : Math.max(0, 1 - (t - 0.1) / 0.4)) * 0.07;
      const r = g * (0.3 + 0.08 * P.saat);
      this.celle.setMatrixAt(P.i, _m4.compose(P.m.position, _q, _s.set(r, r * (0.85 + 0.3 * P.saat), r)));
      L[P.i * 2] = t; L[P.i * 2 + 1] = P.saat;
    }
    if (neu) { this.celle.instanceMatrix.needsUpdate = true; this.leben.needsUpdate = true; }
  }

  // felder: [{ x, z, r, t }], flaschen: [{ p: {x,y,z}, v, zustand, dreh }]
  schritt(dt, felder, flaschen = []) {
    this.zeit += dt; this._puffs(dt);
    for (let i = 0; i < MAX; i++) {
      const m = this.flecken[i], f = felder && felder[i];
      m.visible = !!f;
      if (!f) continue;
      const fl = 0.85 + 0.15 * Math.sin(this.zeit * 17 + i * 2.1) * Math.sin(this.zeit * 7.3 + i);
      m.position.set(f.x, 0.07 + i * 0.002, f.z); m.scale.setScalar(f.r * 1.15 * fl);
      m.material.opacity = Math.min(1, f.t * 1.5) * 0.6;
      // flame tongues rising out of the patch
      if (Math.random() < dt * 14 * f.r / 3) this._zunge(f);
    }
    const f = flaschen[0], T = this.tank;
    T.visible = !!f;
    if (f) {
      T.position.set(f.p.x, f.p.y, f.p.z);
      if (f.zustand === 'fliegt') T.rotation.set(f.dreh, 0, f.dreh * 0.4);
      else if (f.zustand === 'liegt') { T.rotation.set(0, f.nr * 1.7, Math.PI / 2); T.position.y = Math.max(f.p.y, 0.16); }
      else { T.rotation.set(0, Math.atan2(f.v.x, f.v.z), 0); T.rotateX(-Math.PI / 2); }   // rocket: the torn valve points back, the gas jet pushes it
      const an = f.zustand !== 'liegt' || Math.sin(this.zeit * 8) > 0;
      this.tankLicht.visible = an; this.tankSchein.visible = an;
    }
  }
}
