// The golden cracks (doku/stil.md): one large crack in the sky, small ones to lay on walls and streets, and the same
// veins running over a weapon or arms during the ultimate. One draw call per mesh, no textures.
import * as THREE from 'three';
import { risslinien, hauptriss } from './risslinien.js';
import { STIL } from './stil.js';

const VERT = `
attribute vec2 aRiss; varying vec2 vR; uniform float uFern;
void main() {
  vR = aRiss;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
  if ( uFern > 0.5 ) gl_Position.z = gl_Position.w * 0.999999;   // behind everything but the sky dome
}`;
// vR.x: across the vein (-1..1), vR.y: distance from the centre. Gold at the heart, violet towards the tips; energy runs
// outwards along the lines. A slow pulse, never a flicker. uPuls: the rare surge (0 = none, else how far the wave has come).
const FRAG = `
uniform float uZeit, uStark, uPuls; uniform vec3 uGold, uKern, uViolett; varying vec2 vR;
void main() {
  float q = abs( vR.x ), puls = 0.8 + 0.2 * sin( uZeit * 1.05 - vR.y * 5.0 );
  float fluss = smoothstep( 0.8, 1.0, sin( vR.y * 16.0 - uZeit * 1.6 ) );
  float welle = uPuls > 0.0 ? exp( -pow( ( vR.y - uPuls * 1.9 ) * 6.0, 2.0 ) ) : 0.0;
  float kern = 1.0 - smoothstep( 0.08, 0.3, q ), hof = pow( 1.0 - q, 2.6 ) * 0.55, fern = smoothstep( 0.3, 1.0, vR.y );
  vec3 k = mix( uGold, uKern, 0.25 * fluss + welle ) * ( 0.85 + 0.25 * puls + 0.35 * fluss + 1.2 * welle );
  gl_FragColor = vec4( mix( mix( uGold * 0.8, uViolett, 0.35 + 0.65 * fern ), mix( k, uViolett * 1.25, fern * 0.7 * ( 1.0 - welle ) ), kern ), max( kern, hof * ( puls + welle ) ) * uStark );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const uZeit = { value: 0 }, uBlick = { value: new THREE.Vector2() };
export const rissPuls = { value: 0 };   // 0 at rest, 0..1 while a surge runs (about 5 s): for windows, leaves, sound
function stoff(fern) {
  return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    polygonOffset: !fern, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: { uZeit, uBlick, uPuls: rissPuls, uViolett: { value: new THREE.Color(STIL.fracture) }, uStark: { value: 1 }, uFern: { value: fern ? 1 : 0 }, uGold: { value: new THREE.Color(STIL.gold) }, uKern: { value: new THREE.Color(STIL.goldKern) } } });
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

// inside the rift: another New York that hangs upside down along the gash (vO in reach units; vR.x: 1 at the rim, 0 in the
// middle). uBlick moves its layers against each other when the player walks, so it reads as deep.
const FRAG_INNEN = `
uniform float uZeit, uStark, uPuls; uniform vec2 uBlick, uAchse, uOben; uniform vec3 uGold; varying vec2 vR; varying vec2 vO;
float h2( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * .1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float ra( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + vec2( 1, 1 ) ), f.x ), f.y ); }
float fb( vec2 p ) { return ra( p ) * 0.6 + ra( p * 2.1 + 7.0 ) * 0.28 + ra( p * 4.3 + 19.0 ) * 0.12; }
// a hanging row of towers: x column, height down from the top end
vec4 reihe( vec2 a, float breit, float hoch, float saat, vec3 wand, vec3 licht ) {
  float n = floor( a.x / breit ), h = hoch * ( 0.45 + 0.75 * h2( vec2( n, saat ) ) ), u = fract( a.x / breit );
  h -= 0.035 * step( 0.3, abs( u - 0.5 ) ) * step( 0.4, h2( vec2( n, saat + 3.0 ) ) );   // stepped tops
  vec2 f = vec2( u * 6.0, a.y * 95.0 ); float an = step( 0.62, h2( floor( f ) + n * 17.0 + saat ) ) * step( 0.25, fract( f.x ) ) * step( 0.4, fract( f.y ) );
  return vec4( wand * ( u < 0.4 ? 1.35 : 0.85 ) + licht * an, step( a.y, h ) );
}
float quadrat( vec2 p, float w, float g ) { float c = cos( w ), s = sin( w ); p = abs( mat2( c, -s, s, c ) * p ); float d = max( p.x, p.y ); return step( d, g ) * step( g * 0.72, d ); }
void main() {
  vec2 d = vO - uOben; vec2 a = vec2( dot( d, vec2( -uAchse.y, uAchse.x ) ), dot( d, uAchse ) );   // a.x across, a.y down along the gash
  vec2 fern = a + uBlick * 0.25, halb = a + uBlick * 0.6, nah = a + uBlick;
  // its sky: a magenta horizon at the top end, deep violet below, stars, slow energy
  vec3 c = mix( vec3( 0.75, 0.13, 0.3 ), vec3( 0.2, 0.04, 0.46 ), smoothstep( 0.45, 0.95, fern.y ) );
  c = mix( c, vec3( 0.03, 0.015, 0.17 ), smoothstep( 0.8, 1.3, fern.y ) );
  float e = fb( vec2( fern.x * 9.0, fern.y * 5.0 ) + vec2( uZeit * 0.03, -uZeit * 0.05 ) ), ader = pow( 1.0 - abs( 2.0 * fb( fern * 7.0 + e * 2.4 + uZeit * 0.03 ) - 1.0 ), 12.0 );
  c += vec3( 0.42, 0.13, 0.85 ) * ( ader * 0.8 + 0.12 * smoothstep( 0.55, 0.8, e ) );
  vec2 z = fern * 90.0; c += step( 0.975, h2( floor( z ) ) ) * smoothstep( 0.4, 0.0, length( fract( z ) - 0.5 ) ) * vec3( 1.0, 0.9, 0.8 );
  // the heart: an almost white seam deep inside, everything in front of it is a silhouette
  float naht = abs( vR.x + 0.3 * sign( a.x ) * uBlick.x * 6.0 + 0.16 * ( ra( vec2( a.y * 13.0, uZeit * 0.12 ) ) - 0.5 ) ), offen = smoothstep( 0.02, 0.25, fern.y ) * smoothstep( 1.5, 1.25, fern.y );
  float herz = ( 0.75 + 0.25 * sin( uZeit * 0.9 - a.y * 7.0 ) + sin( min( uPuls, 1.0 ) * 3.1416 ) ) * offen;
  c += ( vec3( 0.75, 0.3, 1.3 ) * exp( -naht * 5.0 ) * 0.9 + vec3( 1.6, 1.1, 1.7 ) * exp( -naht * 15.0 ) + vec3( 3.2, 2.9, 3.1 ) * smoothstep( 0.075, 0.02, naht ) ) * herz;
  // the second moon
  vec2 m = ( fern - vec2( 0.0, 1.17 ) ) / 0.066; float ml = length( m );
  vec3 mond = vec3( 1.0, 0.86, 0.6 ) * ( 0.8 - 0.35 * smoothstep( 0.5, 0.62, ra( m * 2.6 + 4.0 ) ) ) * mix( 0.28, 1.1, smoothstep( -0.25, 0.05, dot( m, vec2( -0.7, -0.4 ) ) + 0.25 ) );
  c += vec3( 0.75, 0.45, 0.8 ) * exp( -ml * 1.6 ) * 0.5; c = mix( c, mond, 1.0 - smoothstep( 0.97, 1.03, ml ) );
  // towers hanging from the far end, two rows deep, and the great one in front
  vec4 t = reihe( fern + 0.3, 0.034, 1.05, 1.0, vec3( 0.36, 0.08, 0.4 ), vec3( 0.5, 0.2, 0.3 ) ); t.a *= step( fern.y, 0.9 ); c = mix( c, t.rgb, t.a * 0.85 );
  t = reihe( halb + vec2( 0.3, 0.12 ), 0.05, 0.8, 5.0, vec3( 0.12, 0.04, 0.27 ), vec3( 1.0, 0.6, 0.25 ) ); c = mix( c, t.rgb, t.a );
  float s = nah.y - 0.15, x = nah.x - 0.012, w = s < 0.5 ? 0.092 : s < 0.62 ? 0.068 : s < 0.7 ? 0.045 : s < 0.75 ? 0.025 : s < 0.9 ? 0.0045 * ( 1.0 - ( s - 0.75 ) / 0.16 ) + 0.001 : 0.0;
  if ( abs( x ) < w ) {
    vec2 f = vec2( x * 95.0, s * 62.0 ); float an = step( 0.5, h2( floor( f ) + 3.0 ) ) * step( 0.32, fract( f.x ) ) * step( 0.36, fract( f.y ) );
    c = mix( vec3( 0.42, 0.13, 0.4 ), vec3( 0.05, 0.025, 0.16 ), step( -w * 0.25, x ) ) + ( s < 0.75 ? vec3( 1.0, 0.68, 0.28 ) * an * 0.95 : vec3( 0.9, 0.6, 0.3 ) );
  }
  // strange frames and torn-off parts, turning slowly, each at its own pace
  for ( int i = 0; i < 6; i++ ) {
    float k = float( i ); vec2 o = vec2( ( h2( vec2( k, 2.0 ) ) - 0.5 ) * 0.2, 0.5 + 0.14 * k + 0.01 * sin( uZeit * 0.4 + k ) );
    float q = quadrat( nah * ( 1.0 + 0.04 * k ) - o, ( k < 3.0 ? 1.0 : -1.0 ) * uZeit * ( 0.08 + 0.05 * k ) + k, 0.01 + 0.016 * h2( vec2( k, 9.0 ) ) );
    c = mix( c, i == 1 || i == 4 ? uGold * 1.1 : vec3( 0.62, 0.3, 0.98 ), q );
  }
  // the broken sky lies in plates one behind the other: each has a lit edge, throws a shadow on the next and slides against it
  for ( int i = 0; i < 3; i++ ) {
    float k = float( i ), grob = ra( vO * ( 15.0 + 9.0 * k ) + k * 7.0 ) + 0.5 * ra( vO * ( 42.0 + 11.0 * k ) );
    float rand = 0.4 + 0.19 * k + 0.17 * ( grob - 0.75 ) + sign( a.x ) * uBlick.x * ( 2.6 - 0.8 * k ), t = vR.x - rand;
    c *= 1.0 - 0.6 * smoothstep( -0.13, 0.0, t );
    float riefe = 0.75 + 0.5 * step( 0.5, fract( ( a.y * 1.4 + a.x * ( 1.0 + k ) ) * 19.0 + grob * 0.6 ) );   // hatched like stone in a comic
    vec3 platte = mix( mix( vec3( 0.045, 0.012, 0.13 ), vec3( 0.13, 0.035, 0.34 ), k * 0.5 ), vec3( 0.45, 0.17, 0.95 ), 0.16 * k * smoothstep( 0.2, 0.0, t ) ) * riefe;
    platte += mix( vec3( 1.1, 0.55, 1.6 ), uGold * 1.3, k * 0.5 ) * smoothstep( 0.035, 0.008, t ) * ( 0.7 + 0.5 * herz );
    c = mix( c, platte, smoothstep( -0.004, 0.004, t ) );
  }
  c += uGold * pow( vR.x, 14.0 ) * ( 0.8 + 0.8 * sin( min( uPuls, 1.0 ) * 3.1416 ) );
  gl_FragColor = vec4( c, uStark );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
// pieces of sky: glass with a gold edge (vR.y: 1 at the edge) and a gleam that wanders over it; vR.x: how near
const FRAG_SCHERBE = `
uniform float uZeit, uStark; uniform vec3 uGold, uViolett; varying vec2 vR; varying vec2 vO; varying vec3 vN;
void main() {
  vec3 n = normalize( vN ); float glanz = pow( max( dot( n, normalize( vec3( 0.5, 0.45, 0.75 ) ) ), 0.0 ), 9.0 ) * 1.3 + 0.25 * step( 0.6, fract( dot( vO, vec2( 21.0, 13.0 ) ) + n.x * 1.5 ) ), kante = smoothstep( 0.8, 0.92, vR.y );
  vec3 c = mix( mix( vec3( 0.2, 0.42, 0.85 ), uViolett, fract( vR.x * 7.3 ) ), vec3( 0.85, 0.95, 1.0 ), glanz * 0.6 );
  c *= 0.55 + 0.7 * abs( n.z );
  gl_FragColor = vec4( mix( c, mix( uViolett, uGold, vR.x ), kante ), mix( 0.6 + 0.35 * vR.x, 1.0, kante ) * uStark );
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
const PULS = { erst: 50, takt: 170, dauer: 5 };   // a surge every few minutes, so it keeps its effect
export class Himmelsriss {
  constructor(scene, { az = 172, el = 33, gross = 36, seed = 5 } = {}) {
    const g = Math.PI / 180, r = 100 * Math.tan(gross * g), { mitte, links, rechts, linien, scherben } = hauptriss(seed);
    const G = this.netz = new THREE.Group(); G.name = 'himmelsriss';
    const sp = [], sr = [], sm = [], ip = [], ir = [];
    for (const s of scherben) {
      const mx = s.p.reduce((a, p) => a + p[0], 0) / s.p.length, my = s.p.reduce((a, p) => a + p[1], 0) / s.p.length;
      s.p.forEach((p, k) => { const q = s.p[(k + 1) % s.p.length]; sp.push(mx * r, my * r, 0, p[0] * r, p[1] * r, 0, q[0] * r, q[1] * r, 0); sr.push(s.tiefe, 0, s.tiefe, 1, s.tiefe, 1); for (let j = 0; j < 3; j++) sm.push(mx * r, my * r, (mx * 91.7 + my * 47.3) % 1); });
    }
    for (const R of [links, rechts]) for (let i = 1; i < mitte.length; i++) for (const [q, e] of [[mitte[i - 1], 0], [R[i - 1], 1], [mitte[i], 0], [mitte[i], 0], [R[i - 1], 1], [R[i], 1]]) { ip.push(q[0] * r, q[1] * r, 0); ir.push(e, 0); }
    const pos = [], att = [], idx = []; baender(linien, r, null, pos, att, idx);
    const innen = flaeche(ip, ir, FRAG_INNEN, r), stuecke = flaeche(sp, sr, FRAG_SCHERBE, r), von = mitte[0], bis = mitte.at(-1);
    innen.material.uniforms.uOben = { value: new THREE.Vector2(...von) }; innen.material.uniforms.uAchse = { value: new THREE.Vector2(bis[0] - von[0], bis[1] - von[1]).normalize() };
    // near pieces drift more than far ones when the player walks
    stuecke.geometry.setAttribute('aMitte', new THREE.Float32BufferAttribute(sm, 3));
    stuecke.material.vertexShader = stuecke.material.vertexShader.replace('uniform float uFern;', `uniform float uFern, uZeit; uniform vec2 uBlick; attribute vec3 aMitte; varying vec3 vN;
vec3 dreh( vec3 v, vec3 k, float w ) { return v * cos( w ) + cross( k, v ) * sin( w ) + k * dot( k, v ) * ( 1.0 - cos( w ) ); }`)
      .replace('gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );', `
  // each piece tumbles around its own axis and rides slowly towards the gash and back
  vec3 achse = normalize( vec3( sin( aMitte.z * 40.0 ), cos( aMitte.z * 40.0 ), 0.35 ) ); float w = uZeit * ( 0.12 + 0.3 * abs( aMitte.z ) ) + aMitte.z * 60.0;
  vec3 l = dreh( vec3( position.xy - aMitte.xy, 0.0 ), achse, w ); vN = dreh( vec3( 0.0, 0.0, 1.0 ), achse, w ); vN *= sign( vN.z + 0.0001 );
  vec2 m = aMitte.xy * ( 1.0 - 0.05 * sin( uZeit * 0.13 + aMitte.z * 30.0 ) );
  gl_Position = projectionMatrix * modelViewMatrix * vec4( l * ( 0.7 + 0.9 * aRiss.x ) + vec3( m - uBlick * aRiss.x * ${(0.8 * r).toFixed(2)}, 0.0 ), 1.0 );`);
    G.add(innen, netz(pos, att, idx, true), stuecke);
    G.children.forEach((m, i) => { m.frustumCulled = false; m.renderOrder = -9 + i; });
    this.dir = new THREE.Vector3(Math.cos(el * g) * Math.sin(az * g), Math.sin(el * g), Math.cos(el * g) * Math.cos(az * g));
    G.position.copy(this.dir).multiplyScalar(100); G.lookAt(0, 0, 0); G.updateMatrix();
    this.quer = new THREE.Vector3().setFromMatrixColumn(G.matrix, 0); this.hoch = new THREE.Vector3().setFromMatrixColumn(G.matrix, 1); this.uhr = PULS.takt - PULS.erst;
    this.feld = { dir: this.dir, quer: this.quer, hoch: this.hoch, weit: Math.tan(gross * g), von, bis };   // for the sky (himmel.js) and the light it throws
    scene.add(G);
  }
  set stark(k) { for (const m of this.netz.children) m.material.uniforms.uStark.value = k; this.netz.visible = k > 0.001; }
  // true in the frame a surge begins
  schritt(dt, kamera) {
    uZeit.value += dt; this.netz.position.copy(kamera.position).addScaledVector(this.dir, 100);
    uBlick.value.set(kamera.position.dot(this.quer), kamera.position.dot(this.hoch)).multiplyScalar(0.0009).clampLength(0, 0.12);
    if (!this.netz.visible) { rissPuls.value = 0; return false; }
    const vorher = this.uhr; this.uhr += dt; if (this.uhr >= PULS.takt) this.uhr -= PULS.takt;
    rissPuls.value = this.uhr < PULS.dauer ? Math.max(0.001, this.uhr / PULS.dauer) : 0;
    return this.uhr < vorher;
  }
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
