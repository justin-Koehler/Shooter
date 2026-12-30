// The golden cracks (doku/stil.md): one large crack in the sky, small ones to lay on walls and streets, and the same
// veins running over a weapon or arms during the ultimate. One draw call per mesh, no textures.
import * as THREE from 'three';
import { risslinien, hauptriss } from './risslinien.js';
import { STIL } from './stil.js';

const VERT = `
attribute vec2 aRiss; attribute float aNr; varying vec2 vR; varying float vNr; uniform float uFern;
void main() {
  vR = aRiss; vNr = aNr;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
  if ( uFern > 0.5 ) gl_Position.z = gl_Position.w * 0.999999;   // behind everything but the sky dome
}`;
// vR.x: across the vein (-1..1), vR.y: distance from the centre. Gold at the heart, violet towards the tips; energy runs
// outwards along the lines. A slow pulse, never a flicker. uPuls: the rare surge (0 = none, else how far the wave has come).
const FRAG = `
uniform float uZeit, uStark, uPuls, uBlitz; uniform vec3 uGold, uKern, uViolett; varying vec2 vR; varying float vNr;
void main() {
  float q = abs( vR.x ), puls = 0.8 + 0.2 * sin( uZeit * 1.05 - vR.y * 5.0 );
  // small lights that travel outwards, every vein at its own time and pace: a bright head, a tail that fades behind it
  float eigen = fract( vNr * 0.618 ), lauf = fract( vR.y * 0.7 - uZeit * ( 0.035 + 0.05 * fract( vNr * 0.37 ) ) + eigen ), fluss = exp( ( lauf - 1.0 ) * 24.0 ) * smoothstep( 1.0, 0.985, lauf ) * step( 0.25, eigen );
  float welle = uBlitz * step( 0.35, fract( vR.y * 3.0 + uZeit * 0.7 ) ) + ( uPuls > 0.0 ? exp( -pow( ( vR.y - uPuls * 1.9 ) * 6.0, 2.0 ) ) : 0.0 );
  float kern = 1.0 - smoothstep( 0.08, 0.3, q ), hof = pow( 1.0 - q, 3.0 ) * 0.4, fern = smoothstep( 0.55, 1.25, vR.y );
  vec3 k = mix( uGold, uKern, 0.8 * fluss + welle ) * ( 0.8 + 0.25 * puls + 1.7 * fluss + 1.2 * welle );
  gl_FragColor = vec4( mix( mix( uGold * 0.8, uViolett, 0.35 + 0.65 * fern ), mix( k, uViolett * 1.25, fern * 0.7 * ( 1.0 - max( welle, fluss ) ) ), kern ), max( kern, hof * ( puls + welle ) ) * uStark );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const uBlitz = { value: 0 }, uZeit = { value: 0 }, uBlick = { value: new THREE.Vector2() };
export const rissPuls = { value: 0 };   // 0 at rest, 0..1 while a surge runs (about 5 s): for windows, leaves, sound
function stoff(fern) {
  return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    polygonOffset: !fern, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: { uZeit, uBlick, uBlitz, uPuls: rissPuls, uViolett: { value: new THREE.Color(STIL.fracture) }, uStark: { value: 1 }, uFern: { value: fern ? 1 : 0 }, uGold: { value: new THREE.Color(STIL.gold) }, uKern: { value: new THREE.Color(STIL.goldKern) } } });
}

// ribbons in the XY plane; the visible core is a fifth of the ribbon, the rest is glow
function baender(linien, r, m, pos, att, idx) {
  const v = new THREE.Vector3(); let nr = (pos.nr = pos.nr || []).length ? pos.nr.at(-1) + 1 : 1;
  for (const { p, w } of linien) {
    const n0 = pos.length / 3;
    p.forEach(([x, y], i) => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, h = w[i] * 2.4 + 0.0016, d = Math.hypot(x, y);
      for (const s of [-1, 1]) { v.set((x + nx * h * s) * r, (y + ny * h * s) * r, 0); if (m) v.applyMatrix4(m); pos.push(v.x, v.y, v.z); att.push(s, d); pos.nr.push(nr); }
      if (i) { const k = n0 + i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); }
    });
    nr++;
  }
}
function netz(pos, att, idx, fern) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aRiss', new THREE.Float32BufferAttribute(att, 2)); g.setAttribute('aNr', new THREE.Float32BufferAttribute(pos.nr, 1)); g.setIndex(idx);
  return new THREE.Mesh(g, stoff(fern));
}

// inside the rift, from the rim inwards: broken wall plates, then a hole of dark indigo with star dust, and in it another New
// York that hangs upside down, islands, a shattered planet, something huge that moves, and a white heart. vO in reach units;
// vR.x: 1 at the rim, 0 in the middle. uBlick shifts the layers by their depth when the player walks or turns: a hole, no picture.
const FRAG_INNEN = `
uniform float uZeit, uStark, uPuls, uBlitz; uniform vec2 uBlick, uAchse, uOben; uniform vec3 uGold; varying vec2 vR; varying vec2 vO;
float h2( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * .1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float ra( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + vec2( 1, 1 ) ), f.x ), f.y ); }
float fb( vec2 p ) { return ra( p ) * 0.6 + ra( p * 2.1 + 7.0 ) * 0.28 + ra( p * 4.3 + 19.0 ) * 0.12; }
vec3 zelle( vec2 p ) {   // broken plates: x a number of the piece, y distance to its border, z second number
  vec2 i = floor( p ), f = fract( p ), n = i; float a = 9.0, b = 9.0;
  for ( int x = -1; x <= 1; x++ ) for ( int y = -1; y <= 1; y++ ) { vec2 g = vec2( x, y ), o = g + vec2( h2( i + g ), h2( i + g + 57.0 ) ) - f; float e = dot( o, o ); if ( e < a ) { b = a; a = e; n = i + g; } else if ( e < b ) b = e; }
  return vec3( h2( n + 3.0 ), sqrt( b ) - sqrt( a ), h2( n + 21.0 ) ); }
// a hanging row of towers: x column, height down from the top end
vec4 reihe( vec2 a, float breit, float hoch, float saat, vec3 wand, vec3 licht ) {
  float n = floor( a.x / breit ), u = fract( a.x / breit ), h = hoch * ( 0.4 + 0.8 * h2( vec2( n, saat ) ) );
  h -= ( 0.05 * step( 0.22, abs( u - 0.5 ) ) + 0.05 * step( 0.36, abs( u - 0.5 ) ) ) * step( 0.3, h2( vec2( n, saat + 3.0 ) ) );   // stepped tops
  float spitze = step( abs( u - 0.5 ), 0.03 ) * step( a.y, h + 0.07 );
  vec2 f = vec2( u * 7.0, a.y * 130.0 ); float an = step( 0.9, h2( floor( f ) + n * 17.0 + saat ) ) * step( 0.3, fract( f.x ) ) * step( 0.45, fract( f.y ) );
  return vec4( wand * ( u < 0.42 ? 1.5 : 0.8 ) + licht * an, max( step( a.y, h ), spitze ) );
}
// a floating island seen from its side: flat top with towers (it hangs upside down as well), ragged root
float insel( vec2 p, float g ) { p /= g; float w = 1.0 - smoothstep( 0.0, 0.75, p.y ) * 0.9; float k = step( abs( p.x ), w * ( 0.85 + 0.3 * ra( vec2( p.y * 9.0, 2.0 ) ) ) ) * step( 0.0, p.y ) * step( p.y, 0.8 + 0.3 * ra( vec2( p.x * 6.0, 5.0 ) ) );
  float s = floor( p.x * 5.0 ); return max( k, step( p.y, 0.0 ) * step( -0.25 - 0.9 * h2( vec2( s, 4.0 ) ), p.y ) * step( abs( p.x ), 0.8 ) * step( 0.18, fract( p.x * 5.0 ) ) ); }
void main() {
  vec2 quer = vec2( -uAchse.y, uAchse.x ), d = vO - uOben, a = vec2( dot( d, quer ), dot( d, uAchse ) ), b = vec2( dot( uBlick, quer ), dot( uBlick, uAchse ) );   // a.x across, a.y down along the gash
  vec2 fern = a - b * 1.25, halb = a - b * 0.85, nah = a - b * 0.55; float seite = sign( a.x );
  float leben = sin( min( uPuls, 1.0 ) * 3.1416 ) + 1.6 * uBlitz;
  // depth: almost black indigo, clouds of star dust, stars of three sizes
  float staub = fb( fern * 5.0 + vec2( uZeit * 0.006, 3.0 ) ), faser = pow( 1.0 - abs( 2.0 * fb( fern * vec2( 8.0, 4.0 ) + staub * 2.0 - uZeit * 0.012 ) - 1.0 ), 6.0 );
  vec3 c = vec3( 0.012, 0.008, 0.06 ) + vec3( 0.2, 0.05, 0.5 ) * smoothstep( 0.42, 0.8, staub ) * 0.7 + vec3( 0.5, 0.1, 0.42 ) * faser * 0.3 * smoothstep( 0.3, 0.7, staub );
  for ( int i = 0; i < 3; i++ ) { float k = float( i ); vec2 z = fern * ( 60.0 + 55.0 * k ) + k * 9.0; float s = h2( floor( z ) ); c += step( 0.93 + 0.015 * k, s ) * smoothstep( 0.34 - 0.07 * k, 0.0, length( fract( z ) - 0.5 ) ) * ( 0.6 + 0.4 * sin( uZeit * ( 0.6 + s ) + s * 90.0 ) ) * mix( vec3( 1.0, 0.8, 0.55 ), vec3( 0.75, 0.8, 1.3 ), fract( s * 31.0 ) ) * 1.3; }
  // the heart: a white seam deep inside; everything nearer is a silhouette before it
  float naht = abs( a.x - b.x * 1.1 + 0.05 * ( ra( vec2( a.y * 11.0, uZeit * 0.1 ) ) - 0.5 ) + 0.02 * ( ra( vec2( a.y * 37.0, 4.0 - uZeit * 0.2 ) ) - 0.5 ) ), offen = smoothstep( 0.25, 0.55, fern.y ) * smoothstep( 1.35, 0.8, fern.y );
  float herz = ( 0.72 + 0.28 * sin( uZeit * 1.3 - a.y * 6.0 ) + leben ) * offen;
  c += ( vec3( 0.42, 0.12, 0.95 ) * exp( -naht * 26.0 ) * 0.8 + vec3( 1.2, 0.75, 1.5 ) * exp( -naht * 90.0 ) + vec3( 4.0, 3.6, 3.9 ) * smoothstep( 0.0025 + 0.011 * ra( vec2( a.y * 9.0, 2.0 + uZeit * 0.15 ) ), 0.001, naht ) ) * herz;
  // the shattered planet: one half whole, the other in pieces that drift apart
  vec2 m = ( fern - vec2( -0.015, 1.02 ) ) / 0.085; vec3 zp = zelle( m * 1.6 + 4.0 ); float risse = smoothstep( -0.55, 0.6, m.x * 0.8 + m.y * 0.5 );
  vec2 mm = m - normalize( vec2( 0.8, 0.5 ) ) * risse * risse * ( 0.1 + 0.75 * zp.x + 0.03 * sin( uZeit * 0.3 + zp.z * 20.0 ) ); float ml = length( mm );
  vec3 pl = mix( vec3( 0.2, 0.05, 0.36 ), vec3( 0.62, 0.16, 0.42 ), smoothstep( 0.4, 0.62, fb( mm * vec2( 1.2, 4.0 ) + 3.0 ) ) ) * mix( 0.22, 1.2, smoothstep( -0.25, 0.35, dot( mm, vec2( -0.75, -0.5 ) ) + 0.1 ) ) + vec3( 1.0, 0.5, 0.75 ) * smoothstep( 0.86, 1.0, ml ) * smoothstep( 0.0, 0.8, dot( mm, vec2( -0.75, -0.5 ) ) );
  float fuge = mix( 1.0, smoothstep( 0.02, 0.07, zp.y - 0.03 - 0.22 * risse ), step( 0.02, risse ) );
  c += vec3( 0.6, 0.25, 0.7 ) * exp( -length( m ) * 1.7 ) * 0.35; c = mix( c, pl, ( 1.0 - smoothstep( 0.97, 1.02, ml ) ) * fuge );
  c += vec3( 1.6, 0.8, 0.5 ) * ( 1.0 - fuge ) * step( length( m ), 1.0 ) * smoothstep( 1.0, 0.2, risse ) * 0.9;   // still glowing where it broke
  // something huge behind it all: shoulders and a head that slowly turn past, only seen because the dust goes dark
  float gx = 0.16 * sin( uZeit * 0.021 ), gy = 0.62 + 0.05 * sin( uZeit * 0.05 ); vec2 gp = fern - vec2( gx, gy );
  float riese = max( 1.0 - smoothstep( 0.055, 0.075, length( gp * vec2( 1.25, 1.0 ) ) ), smoothstep( 0.0, 0.03, gp.y - 0.055 - 0.9 * gp.x * gp.x * 4.0 ) * smoothstep( 0.4, 0.25, gp.y ) * smoothstep( 0.2, 0.15, abs( gp.x ) ) );
  c *= 1.0 - 0.72 * riese * smoothstep( -0.3, 0.4, sin( uZeit * 0.037 + 1.0 ) );
  // the hanging city in two rows, a gate no one here would build, islands
  vec4 t = reihe( halb + 0.3, 0.036, 0.9, 1.0, vec3( 0.34, 0.12, 0.52 ), vec3( 0.8, 0.4, 0.6 ) ); t.rgb += vec3( 0.3, 0.12, 0.5 ) * exp( -naht * 16.0 ) * offen; c = mix( c, t.rgb, t.a * 0.92 );
  vec2 tor = halb - vec2( 0.012, 0.86 ); float ring = abs( length( tor * vec2( 1.0, 0.62 ) ) - 0.062 ); c = mix( c, vec3( 0.1, 0.03, 0.24 ) + vec3( 0.9, 0.5, 1.3 ) * smoothstep( 0.0065, 0.0095, ring ) , step( ring, 0.0095 ) );
  t = reihe( nah + vec2( 0.31, 0.03 ), 0.052, 0.62, 5.0, vec3( 0.12, 0.045, 0.27 ), vec3( 1.5, 0.85, 0.35 ) ); c = mix( c, t.rgb, t.a );
  for ( int i = 0; i < 4; i++ ) { float k = float( i ), g = 0.02 + 0.014 * h2( vec2( k, 2.0 ) ); vec2 o = vec2( ( h2( vec2( k, 7.0 ) ) - 0.5 ) * 0.17, 0.5 + 0.23 * k + 0.012 * sin( uZeit * 0.25 + k * 2.0 ) );
    vec2 q = a - b * ( 0.95 - 0.16 * k ) - o; float s = insel( q, g ); c = mix( c, mix( vec3( 0.05, 0.02, 0.13 ), vec3( 0.36, 0.16, 0.6 ), step( q.x, -g * 0.2 ) ) + vec3( 0.6, 0.3, 1.0 ) * exp( -naht * 30.0 ) * offen * 0.5, s ); }
  // the walls of the hole: angular plates one behind the other, each throws a shadow on what lies deeper
  for ( int i = 0; i < 4; i++ ) {
    float k = float( i ); vec3 z = zelle( vO * ( 13.0 + 6.0 * k ) + k * 7.7 );
    float t = vR.x - seite * b.x * ( 3.6 - 1.0 * k ) - ( 0.6 + 0.115 * k ) + 0.3 * ( z.x - 0.5 );   // the whole plate is there or not: edges break in corners
    c *= 1.0 - 0.45 * smoothstep( -0.16, 0.0, t );
    float schraff = step( 0.62, fract( ( vO.x * ( 0.4 + z.z ) + vO.y ) * 62.0 ) ) * step( 0.55, z.z );
    vec3 pw = mix( vec3( 0.02, 0.006, 0.075 ), vec3( 0.17, 0.05, 0.42 ), z.z * z.z * ( 0.35 + 0.2 * k ) ) * ( 1.0 - 0.3 * schraff ) + vec3( 0.3, 0.1, 0.62 ) * herz * 0.25 * ( 1.0 - vR.x ) * z.x;
    float licht = smoothstep( 0.075, 0.02, z.y ); pw += mix( vec3( 0.55, 0.2, 1.1 ), uGold * 1.1, step( 2.5, k ) * z.x ) * licht * ( 0.25 + 0.75 * step( 0.6, z.x ) ) * ( 0.5 + 0.6 * leben );
    c = mix( c, pw, step( 0.0, t ) );
  }
  c += vec3( 1.6, 1.15, 0.5 ) * pow( vR.x, 26.0 ) * ( 0.8 * smoothstep( 0.55, 0.85, ra( vO * 13.0 ) ) + leben );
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
const _b = new THREE.Vector3();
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
    this.dir = new THREE.Vector3(); this.quer = new THREE.Vector3(); this.hoch = new THREE.Vector3(); this.az = az; this._richte(el); this.uhr = PULS.takt - PULS.erst;
    this.feld = { dir: this.dir, quer: this.quer, hoch: this.hoch, weit: Math.tan(gross * g), von, bis };   // for the sky (himmel.js) and the light it throws
    scene.add(G);
  }
  // 0 none, up to 0.5 only the fine golden cracks, then the hole opens
  set stark(k) { const o = Math.max(0, Math.min(1, (k - 0.5) * 2)); this.netz.children.forEach((m, i) => { m.material.uniforms.uStark.value = i === 1 ? Math.min(1, k * 2) : o; m.visible = i === 1 || o > 0; }); this.netz.visible = k > 0.001; }
  _richte(el) { const g = Math.PI / 180, G = this.netz; this.el = el; this.dir.set(Math.cos(el * g) * Math.sin(this.az * g), Math.sin(el * g), Math.cos(el * g) * Math.cos(this.az * g)); G.position.set(0, 0, 0); G.lookAt(_b.copy(this.dir).negate()); G.updateMatrix(); this.quer.setFromMatrixColumn(G.matrix, 0); this.hoch.setFromMatrixColumn(G.matrix, 1); }
  neige(el, az = this.az) { if (Math.abs(el - this.el) > 0.01 || az !== this.az) { this.az = az; this._richte(el); } }   // the menu hangs it where the picture needs it
  pulse() { if (this.uhr > PULS.dauer) this.uhr = PULS.takt; }           // a surge now
  set blitz(b) { uBlitz.value = b; }
  // true in the frame a surge begins
  schritt(dt, kamera) {
    uZeit.value += dt; this.netz.position.copy(kamera.position).addScaledVector(this.dir, 100);
    kamera.getWorldDirection(_b); const vorn = Math.max(0.4, _b.dot(this.dir)), nx = kamera.position.dot(this.quer) * 0.0028, ny = kamera.position.dot(this.hoch) * 0.0028;
    uBlick.value.set(0.1 * Math.tanh(nx * 8) + 0.05 * _b.dot(this.quer) / vorn, 0.1 * Math.tanh(ny * 8) + 0.05 * _b.dot(this.hoch) / vorn);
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
      if (schon.has(m) || m.userData.ohneAdern || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)) continue;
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
