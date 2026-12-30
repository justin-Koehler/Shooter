// The golden cracks (doku/stil.md): one large crack in the sky, small ones to lay on walls and streets, and the same
// veins running over a weapon or arms during the ultimate. One draw call per mesh, no textures.
import * as THREE from 'three';
import { risslinien, glasriss } from './risslinien.js';
import { STIL } from './stil.js';

const VERT = `
attribute vec2 aRiss; varying vec2 vR; uniform float uFern;
void main() {
  vR = aRiss;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
  if ( uFern > 0.5 ) gl_Position.z = gl_Position.w * 0.999999;   // behind everything but the sky dome
}`;
// vR.x: across the vein (-1..1), vR.y: distance from the centre. A slow pulse walks outwards, never a flicker.
const FRAG = `
uniform float uZeit, uStark; uniform vec3 uGold, uKern; varying vec2 vR;
void main() {
  float q = abs( vR.x ), puls = 0.82 + 0.18 * sin( uZeit * 1.05 - vR.y * 5.0 );
  float kern = 1.0 - smoothstep( 0.08, 0.3, q ), hof = pow( 1.0 - q, 2.6 ) * 0.5;
  float a = max( kern, hof * puls ) * uStark;
  gl_FragColor = vec4( mix( uGold, uKern * ( 0.9 + 0.35 * puls ), kern ), a );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const uZeit = { value: 0 };
function stoff(fern) {
  return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    polygonOffset: !fern, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: { uZeit, uStark: { value: 1 }, uFern: { value: fern ? 1 : 0 }, uGold: { value: new THREE.Color(STIL.gold) }, uKern: { value: new THREE.Color(STIL.goldKern) } } });
}

// ribbons in the XY plane; the visible core is a fifth of the ribbon, the rest is glow
function baender(linien, r, m, pos, att, idx) {
  const v = new THREE.Vector3();
  for (const { p, w } of linien) {
    const n0 = pos.length / 3;
    p.forEach(([x, y], i) => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, h = w[i] * 2.4 + 0.002, d = Math.hypot(x, y);
      for (const s of [-1, 1]) { v.set((x + nx * h * s) * r, (y + ny * h * s) * r, 0); if (m) v.applyMatrix4(m); pos.push(v.x, v.y, v.z); att.push(s, d); }
      if (i) { const k = n0 + i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); }
    });
  }
}
function netz(pos, att, idx, fern) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aRiss', new THREE.Float32BufferAttribute(att, 2)); g.setIndex(idx);
  return new THREE.Mesh(g, stoff(fern));
}

// inside the rift: another sky that swims and bends, brightest where it touches the rim (vR.x: 1 at the rim, 0 in the middle)
const FRAG_INNEN = `
uniform float uZeit, uStark; uniform vec3 uGold; varying vec2 vR; varying vec2 vO;
float h2( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * .1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float ra( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + vec2( 1, 1 ) ), f.x ), f.y ); }
float fb( vec2 p ) { return ra( p ) * 0.55 + ra( p * 2.1 + 7.0 ) * 0.3 + ra( p * 4.3 + 19.0 ) * 0.15; }
void main() {
  float t = uZeit * 0.11, l = length( vO );
  float w = 2.4 * exp( -l * 5.0 ) + t; vec2 p = mat2( cos( w ), -sin( w ), sin( w ), cos( w ) ) * vO * 17.0;   // a slow whirl towards the middle
  vec2 q = vec2( fb( p + t ), fb( p + 5.2 - t ) );
  float n = fb( p + 3.4 * q ), falte = 1.0 - abs( 2.0 * fb( p * 1.3 + 2.6 * q.yx ) - 1.0 );
  vec3 c = mix( vec3( 0.02, 0.008, 0.09 ), vec3( 0.17, 0.04, 0.32 ), smoothstep( 0.3, 0.7, n ) );
  c = mix( c, vec3( 0.95, 0.05, 0.5 ), smoothstep( 0.52, 0.8, q.x + 0.12 * vR.x ) * 0.6 );
  c += vec3( 1.0, 0.78, 0.4 ) * pow( falte, 14.0 ) * 0.8;
  vec2 z = floor( vO * 150.0 ); c += vec3( 1.0, 0.92, 0.75 ) * step( 0.985, h2( z ) ) * smoothstep( 0.45, 0.0, length( fract( vO * 150.0 ) - 0.5 ) ) * 1.4;
  c += uGold * pow( vR.x, 9.0 ) * 0.8;
  gl_FragColor = vec4( c, uStark );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
// the shards: panes of sky knocked out of place – each a little lighter or darker, with a gleam that wanders over it
const FRAG_SCHERBE = `
uniform float uZeit, uStark; varying vec2 vR; varying vec2 vO;
void main() {
  float a = vR.x * 6.283, z = dot( vO, vec2( cos( a ), sin( a ) ) ) * 9.0 + vR.x * 20.0 + uZeit * 0.13;
  float glanz = pow( 0.5 + 0.5 * sin( z ), 6.0 ), hell = fract( vR.x * 7.31 );
  vec3 c = mix( vec3( 0.1, 0.22, 0.62 ), mix( vec3( 0.62, 0.84, 1.0 ), vec3( 1.0, 0.86, 0.6 ), fract( vR.x * 3.7 ) ), step( 0.45, hell ) );
  float alpha = ( 0.1 + 0.18 * hell + 0.34 * glanz ) * pow( 1.0 - vR.y, 1.4 );
  gl_FragColor = vec4( mix( c, vec3( 1.0, 0.95, 0.82 ), glanz * 0.7 ), alpha * uStark );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function flaeche(dreiecke, rissWert, frag, skala) {
  const g = new THREE.BufferGeometry(), m = stoff(true);
  g.setAttribute('position', new THREE.Float32BufferAttribute(dreiecke, 3)); g.setAttribute('aRiss', new THREE.Float32BufferAttribute(rissWert, 2));
  m.vertexShader = VERT.replace('varying vec2 vR;', 'varying vec2 vR; varying vec2 vO;').replace('vR = aRiss;', `vR = aRiss; vO = position.xy * ${(1 / skala).toFixed(6)};`);
  m.fragmentShader = frag; return new THREE.Mesh(g, m);
}

// The rift in the sky. az/el in degrees as in himmel.js (180 = north, −z), gross: reach in degrees. Call schritt() every frame.
// Three draw calls. stark = 0 hides it. The group's own XY plane is the pane, so rubble can be laid out around it.
export class Himmelsriss {
  constructor(scene, { az = 172, el = 33, gross = 36, seed = 11 } = {}) {
    const g = Math.PI / 180, r = 100 * Math.tan(gross * g), { rand, linien, scherben } = glasriss(seed);
    const G = this.netz = new THREE.Group(); G.name = 'himmelsriss';
    const sp = [], sr = [];
    scherben.forEach((s, i) => {
      const w = (i * 0.618034 + 0.13) % 1, mx = s.p.reduce((a, p) => a + p[0], 0) / s.p.length, my = s.p.reduce((a, p) => a + p[1], 0) / s.p.length;
      s.p.forEach((p, k) => { const q = s.p[(k + 1) % s.p.length]; sp.push(mx * r, my * r, 0, p[0] * r, p[1] * r, 0, q[0] * r, q[1] * r, 0); for (const v of [[mx, my], p, q]) sr.push(w, Math.min(1, Math.hypot(v[0] / 1.5, v[1]) * 1.05)); });
    });
    const ip = [], ir = [];
    rand.forEach((p, k) => { const q = rand[(k + 1) % rand.length]; ip.push(0, 0, 0, p[0] * r, p[1] * r, 0, q[0] * r, q[1] * r, 0); ir.push(0, 0, 1, 0, 1, 0); });
    const pos = [], att = [], idx = []; baender(linien, r, null, pos, att, idx);
    G.add(flaeche(sp, sr, FRAG_SCHERBE, r), flaeche(ip, ir, FRAG_INNEN, r), netz(pos, att, idx, true));
    G.children.forEach((m, i) => { m.frustumCulled = false; m.renderOrder = -9 + i; });
    this.dir = new THREE.Vector3(Math.cos(el * g) * Math.sin(az * g), Math.sin(el * g), Math.cos(el * g) * Math.cos(az * g));
    G.position.copy(this.dir).multiplyScalar(100); G.lookAt(0, 0, 0);
    scene.add(G);
  }
  set stark(k) { for (const m of this.netz.children) m.material.uniforms.uStark.value = k; this.netz.visible = k > 0.001; }
  schritt(dt, kamera) { uZeit.value += dt; this.netz.position.copy(kamera.position).addScaledVector(this.dir, 100); }
}

// Cracks on surfaces, all in one mesh: liste [{ x, y, z, normal: [nx, ny, nz], r (metres), seed }]
export function flaechenrisse(liste) {
  const pos = [], att = [], idx = [], o = new THREE.Object3D(), z = new THREE.Vector3(0, 0, 1), n = new THREE.Vector3();
  for (const e of liste) {
    n.fromArray(e.normal).normalize(); o.quaternion.setFromUnitVectors(z, n); o.position.set(e.x, e.y, e.z).addScaledVector(n, 0.02); o.updateMatrix();
    baender(risslinien(e.seed ?? 3, { arme: 4, breit: 0.022 }), e.r, o.matrix, pos, att, idx);
  }
  const m = netz(pos, att, idx, false); m.name = 'flaechenrisse'; m.renderOrder = 3;
  return m;
}

// Veins over a weapon or arms: patches the lit materials below obj once; the returned .value (0..1) fades them in.
// They stick to obj while it moves. Call after the model is complete.
export function aetherAdern(obj, skala = 13) {
  const stark = { value: 0 }, inv = { value: new THREE.Matrix4() }, schon = new Set();
  obj.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) {
      if (schon.has(m) || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)) continue;
      schon.add(m);
      const vorher = m.onBeforeCompile, key = m.customProgramCacheKey();
      m.onBeforeCompile = function (sh, r) {
        vorher.call(this, sh, r);
        Object.assign(sh.uniforms, { uAder: stark, uAderInv: inv, uAderZeit: uZeit });
        sh.vertexShader = 'uniform mat4 uAderInv; varying vec3 vAder;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vAder = ( uAderInv * modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
        sh.fragmentShader = `uniform float uAder, uAderZeit; varying vec3 vAder;
vec3 aderZ( vec3 p ) { p = fract( p * vec3( .1031, .1030, .0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.xxy + p.yxx ) * p.zyx ); }
float ader( vec3 p ) {   // distance to the cell borders: a net of thin cracks
  vec3 i = floor( p ), f = fract( p ); float a = 9.0, b = 9.0;
  for ( int x = -1; x <= 1; x ++ ) for ( int y = -1; y <= 1; y ++ ) for ( int z = -1; z <= 1; z ++ ) {
    vec3 g = vec3( x, y, z ), d = g + aderZ( i + g ) - f; float e = dot( d, d );
    if ( e < a ) { b = a; a = e; } else if ( e < b ) b = e; }
  return sqrt( b ) - sqrt( a ); }
` + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  if ( uAder > 0.001 ) { float ad = ader( vAder * ${skala.toFixed(1)} );
    totalEmissiveRadiance += uAder * ( 0.85 + 0.15 * sin( uAderZeit * 2.0 + vAder.z * 8.0 ) ) * ( vec3( 1.0, 0.86, 0.5 ) * 2.2 * ( 1.0 - smoothstep( 0.012, 0.03, ad ) ) + vec3( 1.0, 0.6, 0.18 ) * 0.3 * ( 1.0 - smoothstep( 0.0, 0.13, ad ) ) ); }`);
      };
      m.customProgramCacheKey = () => key + 'ader' + skala; m.needsUpdate = true;
    }
  });
  return { get value() { return stark.value; }, set value(k) { stark.value = k; if (k > 0) { obj.updateWorldMatrix(true, false); inv.value.copy(obj.matrixWorld).invert(); } } };
}
