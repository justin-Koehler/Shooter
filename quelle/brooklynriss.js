// What the rift does to Fulton Avenue: paper and leaves spiral up to it, road and houses come loose, lamps bend, cables spark.
// Everything that moves is one mesh (Bewegt) with the city's painted material; its vertex shader moves it by the shared clock WIND,
// so nothing runs per picture in JavaScript. Steam, glow and soft ground shadows are a second mesh (Dunst).
import * as THREE from 'three';
import { S, F, Form, lcg } from './brooklynform.js';
import { WIND } from './material.js';
import { bauStoff, STUFE } from './brooklynstoff.js';
import { rissPuls, flaechenrisse } from './goldriss.js';
import { BORD, HAEUSER, RISS_B, biege, lage } from './brooklynplan.js';

export const GOLD = '#ffe58b', EISEN = '#23262b';
export const eul = (x, y, z, a = 0, b = 0, c = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(b, a, c, 'YXZ')).setPosition(x, y, z);
const _p = new THREE.Vector3();

// ways to move: number, then phase and two values (see the shader)
export const B = { schweben: 1, flug: 2, pendel: 3, blinken: 4, funke: 5, fahne: 6, vogel: 7, klingel: 8, wechsel: 9, schleife: 10, rotor: 11, seil: 12, steigen: 13, tropfen: 14, treiben: 15, schub: 16, blatt: 17, wehen: 18, hang: 19 };
// the kind carries the stage of the rift from which on a piece exists (+32 per stage): 0 always, 1 broken, 2 distorted, 3 collapse,
// 4 unstable (first small things, none in the prologue); 5 only while the city is whole (the other way round); it grows from nothing. Values of STUFE in the game: 0 prologue, 0.3 first cracks, 0.6 free roam, 1 mission, 1.5 Infinity, 1.7 menu, 2 boss
const STUFEN_G = 'float stufenG( int n ) { return n == 0 ? 1.0 : n == 1 ? smoothstep( 0.6, 0.9, uStufe ) : n == 2 ? smoothstep( 1.1, 1.5, uStufe ) : n == 3 ? smoothstep( 1.72, 2.0, uStufe ) : n == 4 ? smoothstep( 0.02, 0.28, uStufe ) : 1.0 - smoothstep( 0.02, 0.28, uStufe ); }\n', AB = [0.6, 1.1, 1.72];
// materials only this mesh knows: a trench with real depth (colour: across 0..1, width / 4), water that runs upwards, a winter night behind a pane (colour: u, v)
export const BS = { tiefe: 40, wasser: 41, nacht: 42 };
const BEWEGUNG = `
  float bh( float n ) { return fract( sin( n * 91.345 ) * 4785.31 ); }
  const vec2 bW = vec2( 0.94, 0.34 );   // one wind for the whole city; a gust runs along it, so things answer one after another
  float boe( vec3 p, float t ) { return pow( 0.5 + 0.5 * sin( t * 0.7 - dot( p.xz, bW ) * 0.08 ), 6.0 ); }
  mat3 bRot( vec3 a, float w ) { float s = sin( w ), c = cos( w ), o = 1.0 - c; return mat3( o * a.x * a.x + c, o * a.x * a.y + a.z * s, o * a.z * a.x - a.y * s, o * a.x * a.y - a.z * s, o * a.y * a.y + c, o * a.y * a.z + a.x * s, o * a.z * a.x + a.y * s, o * a.y * a.z - a.x * s, o * a.z * a.z + c ); }
`;
const SCHRITT = `
  mat3 bR = mat3( 1.0 ); vec3 bV = vec3( 0.0 ), bQ = position - aOrt; float bL = 1.0, bT = uWind, bP = aBew.y, bA = aBew.z, bB = aBew.w; int bSt = int( aBew.x + 0.5 ) / 32, bN = int( aBew.x + 0.5 ) - 32 * bSt; float bG = stufenG( bSt );
  if ( bN != 12 && bN != 16 ) bQ *= bG;
  float bS = sin( uPuls * 3.14159 );   // the surge of the rift lifts what already floats
  if ( bN == 1 ) { bR = bRot( vec3( 0.0, 1.0, 0.0 ), bT * bA + sin( bT * 0.31 + bP ) * 0.12 ) * bRot( normalize( vec3( sin( bP ), 0.0, cos( bP ) ) ), sin( bT * 0.47 + bP * 2.0 ) * 0.09 ); bV.y = sin( bT * 0.8 + bP ) * bB + bS * bB * 5.0; }
  else if ( bN == 2 ) {   // up in a widening spiral, first upright, then along the line to the rift
    float u = fract( bP + bT * bA ), h = bh( bP + 0.3 ), w = u * 15.0 + h * 6.28, r = ( 0.7 + 1.1 * h ) * ( 0.5 + 2.6 * u );
    bV = vec3( 0.117 * u * u, 0.62 * u, -0.83 * u * u ) * bB + vec3( cos( w ), 0.12 * sin( w * 2.0 ), sin( w ) ) * r;
    bR = bRot( normalize( vec3( h - 0.5, 0.6, bh( bP + 2.0 ) - 0.5 ) ), bT * ( 0.8 + 1.4 * h ) + bP * 40.0 ); bQ *= smoothstep( 0.0, 0.05, u ) * smoothstep( 1.0, 0.8, u ) * ( 1.0 + 0.7 * u ); }
  else if ( bN == 3 ) { float w = bA * ( 0.35 + 0.2 * length( bQ ) ); bR = bRot( vec3( 0.0, 0.0, 1.0 ), sin( bT * bB + bP ) * w ) * bRot( vec3( 1.0, 0.0, 0.0 ), sin( bT * bB * 0.73 + bP * 1.7 ) * w * 0.7 ); }
  else if ( bN == 4 ) { float k = fract( bT * bA + bP ); bL = bB < 0.5 ? step( k, 0.5 ) * ( 0.75 + 0.25 * step( 0.5, fract( k * 4.0 ) ) ) : bB < 1.5 ? ( bh( floor( bT * 9.0 ) + bP ) > 0.32 || fract( bT * bA + bP ) > 0.35 ? 1.0 : 0.12 ) : 0.25 + 0.75 * smoothstep( 0.35, 0.0, abs( k - 0.5 ) ); bL = max( bL, 0.06 ); }
  else if ( bN == 5 ) {   // sparks in short bursts, falling
    float u = fract( bT * bA + bP ), n = floor( bT * bA + bP ), an = step( 0.45, bh( floor( bT * 0.7 + aOrt.x ) ) ), a = bh( n + bP * 7.0 ) * 6.28, v = ( 0.4 + bh( n * 1.7 + bP ) ) * bB;
    bV = vec3( cos( a ) * v * u, ( 1.1 * u - 2.6 * u * u ) * bB, sin( a ) * v * u ); bQ *= an * ( 1.0 - u ); }
  else if ( bN == 6 ) { float l = length( bQ.xz ); bV.x = sin( l * 2.6 - bT * bB + bP ) * bA * l; bV.y = sin( l * 1.7 - bT * bB * 0.8 + bP ) * bA * 0.35 * l; }
  else if ( bN == 7 ) { float h = bh( bP ), w = bP * 0.7 + bT * bA * ( 0.85 + 0.3 * h ), r = bB * ( 0.7 + 0.5 * h ); bQ.y += abs( bQ.x ) * ( 0.25 + 0.75 * sin( bT * ( 9.0 + 3.0 * h ) + bP * 9.0 ) ); bR = bRot( vec3( 0.0, 1.0, 0.0 ), -w ) * bRot( vec3( 0.0, 0.0, 1.0 ), -0.3 ); bV = vec3( cos( w ) * r, sin( w * 2.0 + bP ) * 1.4 + h * 4.0, sin( w ) * r * 0.8 ); }
  else if ( bN == 8 ) bR = bRot( vec3( 0.0, 0.0, 1.0 ), sin( bT * 62.0 ) * bA * step( 0.45, fract( bT * 0.4 ) ) );
  else if ( bN == 9 ) { bQ *= step( abs( mod( floor( bT * bA + aOrt.y * 1.7 ), bB ) - bP ), 0.5 ); bV.y = sin( bT * 0.8 + 1.1 ) * 0.07 + bS * 0.35; }   // one of several signs, on the floating traffic light
  else if ( bN == 10 ) {   // the same short flight again and again; at its end it jumps back
    float u = fract( bT * bA + bP ), e = u * u * ( 3.0 - 2.0 * u ); bQ.y += abs( bQ.x ) * 0.32 * sin( u * 31.0 ); bQ *= smoothstep( 0.0, 0.03, u ) * smoothstep( 1.0, 0.97, u );
    bR = bRot( vec3( 0.0, 1.0, 0.0 ), u * 5.0 ) * bRot( vec3( 1.0, 0.0, 0.0 ), 0.5 * sin( u * 12.6 ) ); bV = vec3( 0.55 * e + 0.12 * sin( u * 18.8 ), 0.72 * sin( u * 3.14159 ) + 0.1 * sin( u * 18.8 ), -e ) * bB; }
  else if ( bN == 11 ) bR = bRot( bB > 8.0 ? vec3( 0.0, 1.0, 0.0 ) : vec3( sin( bB ), 0.0, cos( bB ) ), bT * bA + bP );
  else if ( bN == 12 ) { bV = aOrt * ( sin( bT * bA + bP ) + 0.35 * sin( bT * bA * 2.3 + bP * 2.0 ) ); if ( bB > 0.0 ) bL = bh( floor( bT * 9.0 ) + bB ) > 0.35 || fract( bT * 0.21 + bB ) > 0.4 ? 1.0 : 0.1; }   // aOrt: how far this corner swings
  else if ( bN == 13 ) { float u = fract( bT * bA + bP ); bV.y = u * bB; bV.x = 0.05 * sin( u * 9.0 + bP * 40.0 ); bQ *= smoothstep( 0.0, 0.08, u ) * smoothstep( 1.0, 0.85, u ); }
  else if ( bN == 14 ) { float u = fract( bT * bA + bP ), f = max( 0.0, u - 0.3 ) / 0.7; bV.y = -bB * f * f; bQ *= smoothstep( 0.0, 0.3, u ); bQ.y *= 1.0 + 1.5 * f; }
  else if ( bN == 15 ) {   // litter: a gust takes it along the street, a later one brings it back
    float u = fract( bT * bA + bP ), w = smoothstep( 0.0, 0.2, u ) - smoothstep( 0.5, 0.75, u ); bV = vec3( 0.12 * sin( w * 7.0 ), 0.16 * abs( sin( w * 11.0 ) ), -w ) * bB; bV.y *= 0.5; bR = bRot( normalize( vec3( 1.0, 0.25, 0.1 ) ), -w * bB * 3.0 ); }
  else if ( bN == 16 ) bV = aOrt * ( bG - 1.0 + 0.02 * sin( bT * 0.5 + bP ) );   // slides out of the wall along aOrt
  else if ( bN == 17 ) {   // a leaf lets go of its crown and tumbles down with the wind
    float u = fract( bP + bT * bA ), w = ( 1.6 + 1.4 * boe( aOrt, bT ) ) * u; bV = vec3( bW.x * w + sin( u * 13.0 + bP * 40.0 ) * 0.35, -bB * u, bW.y * w + cos( u * 9.0 + bP * 20.0 ) * 0.3 );
    bR = bRot( normalize( vec3( bh( bP ) - 0.5, 0.5, 0.3 ) ), bT * 2.2 + bP * 30.0 ); bQ *= smoothstep( 0.0, 0.06, u ) * smoothstep( 1.0, 0.92, u ); }
  else if ( bN == 18 ) {   // leaves on the ground, carried on by the gust as it passes
    float u = fract( ( bT * 0.7 - dot( aOrt.xz, bW ) * 0.08 ) / 6.2832 + 0.25 + bh( bP ) * 0.1 ), m = smoothstep( 0.4, 0.72, u ); bV = vec3( bW.x * m * bB, abs( sin( m * 12.6 + bP * 9.0 ) ) * 0.2 * step( 0.01, m ) * step( m, 0.99 ), bW.y * m * bB );
    bR = bRot( vec3( 0.0, 1.0, 0.0 ), m * 9.0 + bP * 20.0 ); bQ *= smoothstep( 0.0, 0.12, u ) * smoothstep( 1.0, 0.88, u ); }
  else if ( bN == 19 ) bR = bRot( vec3( -bW.y, 0.0, bW.x ), bA * ( 0.35 * sin( bT * 1.9 + bP ) + boe( aOrt, bT ) ) );   // hangs from aOrt and swings with the gusts
`;
const BESONDERS = `
  vec3 besonders( int a, vec3 e, vec3 p ) { vec3 d = normalize( p - cameraPosition );
    if ( a == 40 ) {   // look down into the torn road: the ray meets one of the two walls or the violet below
      float w = e.g * 4.0, x = e.r * w, k = ( d.x > 0.0 ? w - x : x ) / max( abs( d.x ), 0.02 ), ab = max( -d.y, 0.02 ), h = k * ab, T = 2.6; vec3 c;
      if ( h > T ) k = T / ab; vec3 q = p + d * k; float tief = min( h, T ), n = rz( q.xz * 1.3 + uWind * 0.12 ), m = rz( q.xz * 3.1 - uWind * 0.09 );
      vec3 glut = mix( vec3( 0.04, 0.005, 0.16 ), vec3( 0.42, 0.08, 1.05 ), smoothstep( 0.25, 0.75, n * 0.65 + m * 0.35 ) );
      if ( h > T ) { vec2 z = q.xz * 5.0; c = glut + vec3( 1.2, 0.9, 1.6 ) * step( 0.9, hz( floor( z ) ) ) * smoothstep( 0.3, 0.1, length( fract( z ) - 0.5 ) ); }
      else { vec2 z = vec2( q.z * 1.4 + 0.5 * mod( floor( h * 4.0 ), 2.0 ), h * 4.0 ), f = fract( z ); float s = hz( floor( z ) ), fu = step( 0.07, f.x ) * step( 0.12, f.y );
        c = h < 0.24 ? vec3( 0.2, 0.2, 0.34 ) : h < 0.31 ? vec3( 1.1, 0.62, 0.16 ) : mix( vec3( 0.1, 0.04, 0.12 ), mix( vec3( 0.36, 0.15, 0.17 ), vec3( 0.24, 0.13, 0.3 ), s ), fu ); c *= d.x > 0.0 ? 1.0 : 0.7; c = mix( c, glut * 0.7, smoothstep( 0.5, T, h ) ); }
      return c; }
    if ( a == 41 ) { float s = p.x * 1.0 + p.z * 0.7, w = rz( vec2( s * 7.0, p.y * 1.5 - uWind * 1.9 ) ), g = rz( vec2( s * 15.0, p.y * 1.1 - uWind * 2.8 ) );
      return mix( mix( vec3( 0.03, 0.2, 0.46 ), vec3( 0.1, 0.48, 0.8 ), step( 0.47, w ) ), vec3( 0.85, 0.98, 1.05 ), smoothstep( 0.66, 0.69, g ) ); }
    vec2 u = e.rg; vec3 c = mix( vec3( 0.06, 0.14, 0.42 ), vec3( 0.01, 0.025, 0.14 ), u.y ); u += vec2( d.x + d.z, d.y ) * 0.12; vec2 z = u * vec2( 15.0, 22.0 );   // winter night: stars, moon, white roofs, snow falling
    c += step( 0.92, hz( floor( z ) ) ) * smoothstep( 0.25, 0.1, length( fract( z ) - 0.5 ) ); c = mix( c, vec3( 0.95, 0.95, 0.8 ), smoothstep( 0.105, 0.095, length( ( u - vec2( 0.72, 0.68 ) ) * vec2( 1.0, 1.5 ) ) ) );
    float n = floor( u.x * 4.0 + 0.2 ), h = 0.2 + 0.24 * hz( vec2( n, 5.0 ) ); if ( u.y < h ) { vec2 f = vec2( fract( u.x * 4.0 + 0.2 ) * 3.0, u.y * 16.0 ); c = u.y > h - 0.05 ? vec3( 0.75, 0.86, 1.0 ) : vec3( 0.05, 0.06, 0.2 ) + vec3( 1.2, 0.7, 0.22 ) * step( 0.55, hz( floor( f ) + n * 3.0 ) ) * step( 0.3, fract( f.x ) ) * step( 0.35, fract( f.y ) ); }
    for ( int i = 0; i < 3; i++ ) { float k = float( i ), g = 7.0 + 4.0 * k; vec2 q = vec2( e.r + 0.05 * sin( e.g * 6.0 + uWind + k ), e.g * 1.5 + uWind * ( 0.3 - 0.06 * k ) ) * g + k * 7.0, o = 0.5 * ( vec2( hz( floor( q ) ), hz( floor( q ) + 3.0 ) ) - 0.5 ); c = mix( c, vec3( 0.95, 1.0, 1.1 ), step( 0.5, hz( floor( q ) + 9.0 ) ) * smoothstep( 0.2, 0.14, length( fract( q ) - 0.5 - o ) ) ); }
    return c; }
`;
export class Bewegt extends Form {
  constructor() { super(); this.o = []; this.b = []; this.ort = [0, 0, 0]; this.art = [0, 0, 0, 0]; this.st = 0; }
  _ecke(q, n, c, st) { this.o.push(...this.ort); this.b.push(this.art[0] + 32 * this.st, this.art[1], this.art[2], this.art[3]); return super._ecke(q, n, c, st); }
  // run fn; what it builds moves as `art` round the point p (both in the current space)
  weg(art, phase, a, b, p, fn) { const o = this.ort, v = this.art; _p.set(...p).applyMatrix4(this.m); this.ort = [_p.x, _p.y, _p.z]; this.art = [art, phase, a, b]; fn(this); this.ort = o; this.art = v; }
  ab(st, fn, p = null) { const v = this.st; this.st = st; if (p) this.weg(0, 0, 0, 0, p, fn); else fn(this); this.st = v; }   // what fn builds exists only from this stage on and grows out of p
  // what fn builds swings or slides: wie(x, y, z) gives every corner (in the world) its own way
  zug(art, phase, a, b, wie, fn) { const i = this.s.length; this.weg(art, phase, a, b, [0, 0, 0], fn); for (let k = i * 3; k < this.p.length; k += 3) this.o.splice(k, 3, ...wie(this.p[k], this.p[k + 1], this.p[k + 2])); }
  // triangles in the order of the stages, so that the later ones are not even sent to the graphics card (netz)
  geometrie() { const T = [[], [], [], [], [], []]; for (let i = 0; i < this.i.length; i += 3) T[this.b[this.i[i] * 4] / 32 | 0].push(this.i[i], this.i[i + 1], this.i[i + 2]); T[0] = T[0].concat(T.pop(), T.pop()); let n = 0; this.ende = T.map((t) => (n += t.length)); this.i = T.flat();
    const g = super.geometrie(); g.setAttribute('aOrt', new THREE.BufferAttribute(new Float32Array(this.o), 3)); g.setAttribute('aBew', new THREE.BufferAttribute(new Float32Array(this.b), 4)); return g; }
  netz() {
    const m = bauStoff(), vor = m.onBeforeCompile;
    m.onBeforeCompile = (sh) => { vor(sh); sh.uniforms.uPuls = rissPuls; sh.vertexShader = 'attribute vec3 aOrt; attribute vec4 aBew; uniform float uPuls, uStufe;\n' + STUFEN_G + BEWEGUNG + sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>' + SCHRITT + 'objectNormal = bR * objectNormal;').replace('#include <project_vertex>', 'transformed = aOrt + bR * bQ + bV; vColor.rgb *= bL; if ( aStoff > 39.5 ) vWP = transformed;\n#include <project_vertex>');
      sh.fragmentShader = sh.fragmentShader.replace('raum = stoff - 13;', 'raum = stoff - 13, eigenart = stoff; if ( eigenart > 39 ) { stoff = 8; raum = 0; }').replace('if ( stoff == 6 ) totalEmissiveRadiance', 'if ( eigenart > 39 ) { innenLicht = besonders( eigenart, vColor.rgb, vWP ); diffuseColor.rgb = vec3( 0.0 ); }\nif ( stoff == 6 ) totalEmissiveRadiance').replace('void main() {', BESONDERS + 'void main() {'); };
    m.customProgramCacheKey = () => 'brooklyn_bewegt';
    const me = new THREE.Mesh(this.geometrie(), m); me.name = 'b_bewegt'; me.frustumCulled = false; me.receiveShadow = true; const E = this.ende; me.onBeforeRender = () => { const v = STUFE.value; me.geometry.setDrawRange(0, E[v <= AB[0] ? 0 : v <= AB[1] ? 1 : v <= AB[2] ? 2 : 3]); }; return me;
  }
}

// soft things: 0 steam puff, 5 steam indoors, 1 glow, 2 glow that blinks like the lamps of kind 4, 3 shadow flat on the ground
export class Dunst {
  constructor() { this.p = []; this.e = []; this.b = []; this.c = []; this.i = []; this.st = 0; }
  ab(st, fn) { const v = this.st; this.st = st; fn(this); this.st = v; }
  _q(p, art, phase, gross, wert, farbe, hoch = 1) { const n = this.p.length / 3, c = F(farbe); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { this.p.push(...p); this.e.push(x, y, hoch); this.b.push(art + 32 * this.st, phase, gross, wert); this.c.push(...c); } this.i.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  dampf(x, y, z, gross = 0.5, hoch = 2.6, n = 7, farbe = '#f3e6ee') { for (let i = 0; i < n; i++) this._q([x, y, z], 0, i / n + (x * 0.37 + 9) % 1, gross, 0.2, farbe, hoch); }
  // steam indoors: small, and seen from close up too (dampf fades near the camera)
  brodem(x, y, z, gross = 0.05, hoch = 0.5, n = 5, farbe = '#f3e6ee') { for (let i = 0; i < n; i++) this._q([x, y, z], 5, i / n + (x * 0.37 + 9) % 1, gross, 0.22, farbe, hoch); }
  schein(x, y, z, gross, farbe, blink = 0, phase = 0) { this._q([x, y, z], blink ? 2 : 1, phase, gross, blink, farbe); }
  schatten(x, y, z, r) { this._q([x, y, z], 3, 0, r, 0, '#0a0718'); }
  zeiger(x, y, z, lang) { this._q([x, y, z], 4, 0, lang, 0, '#0a0718'); }   // shadow of a sign that walks round its foot like the hand of a clock
  netz() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('aEck', new THREE.Float32BufferAttribute(this.e, 3)); g.setAttribute('aBew', new THREE.Float32BufferAttribute(this.b, 4)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i);
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, uniforms: { uWind: WIND, uStufe: STUFE },
      vertexShader: `attribute vec3 aEck, color; attribute vec4 aBew; uniform float uWind, uStufe; varying vec2 vE; varying vec4 vF; varying float vU; flat varying int vN;
        ${STUFEN_G}
        void main() { vE = aEck.xy; int bK = int( aBew.x + 0.5 ); vN = bK - bK / 32 * 32; vU = 0.0; float g = aBew.z * stufenG( bK / 32 ), a = 1.0; vec3 p = position;
          if ( vN == 0 || vN == 5 ) { float u = fract( aBew.y + uWind * aBew.w ); vU = u + aBew.y * 7.0; p += vec3( sin( u * 5.0 + aBew.y * 9.0 ) * 0.16 * aEck.z * u, u * aEck.z, -0.35 * u * u * aEck.z ); g *= 0.35 + 1.1 * u; a = smoothstep( 0.0, 0.12, u ) * smoothstep( 0.95, 0.2, u ) * 0.6; }
          else if ( vN == 1 ) a = 0.88 + 0.12 * sin( uWind * 2.0 + aBew.y );
          else if ( vN == 2 ) a = step( fract( uWind * aBew.w + aBew.y ), 0.5 );
          vF = vec4( color, a ); vec4 v;
          if ( vN == 4 ) { float w = floor( uWind ) + smoothstep( 0.0, 0.22, fract( uWind ) ); w = ( abs( mod( w, 14.0 ) - 7.0 ) / 3.5 - 1.0 ) * 1.35; vec2 q = vec2( aEck.x * 0.42, 0.5 + 0.5 * aEck.y ) * g; v = viewMatrix * vec4( p + vec3( q.x * cos( w ) - q.y * sin( w ), 0.0, q.x * sin( w ) + q.y * cos( w ) ), 1.0 ); } else if ( vN == 3 ) v = viewMatrix * vec4( p + vec3( aEck.x, 0.0, aEck.y ) * g, 1.0 ); else { v = viewMatrix * vec4( p, 1.0 ); v.xy += aEck.xy * g; if ( vN > 0 ) v.xyz *= 0.985; }
          gl_Position = projectionMatrix * v; }`,
      fragmentShader: `varying vec2 vE; varying vec4 vF; varying float vU; flat varying int vN;
        void main() { float d = length( vE ), a; vec3 c = vF.rgb;
          if ( vN == 0 || vN == 5 ) { float w = atan( vE.y, vE.x ), r = d + 0.09 * sin( w * 5.0 + vU * 3.0 ) + 0.05 * sin( w * 3.0 - vU * 5.0 ); a = smoothstep( 0.9, 0.62, r ) * vF.a; c *= mix( 0.72, 1.0, smoothstep( -0.25, 0.15, vE.y - vE.x * 0.4 ) ); a *= vN == 5 ? smoothstep( 0.25, 0.9, 1.0 / gl_FragCoord.w ) : smoothstep( 2.0, 6.0, 1.0 / gl_FragCoord.w ); gl_FragColor = vec4( c * a, a ); }
          else if ( vN == 4 ) { vec2 q = vec2( vE.x * 0.42, 0.5 + 0.5 * vE.y ), k = abs( q - vec2( 0.0, 0.72 ) ); a = 0.62 * max( smoothstep( 0.028, 0.018, abs( q.x ) ) * step( q.y, 0.72 ), smoothstep( 0.262, 0.25, k.x + k.y ) ); gl_FragColor = vec4( c * a, a ); }
          else if ( vN == 3 ) { a = 0.55 * smoothstep( 1.0, 0.2, d ); gl_FragColor = vec4( c * a, a ); }
          else { a = pow( max( 0.0, 1.0 - d ), 2.0 ) * vF.a; gl_FragColor = vec4( c * a, 0.0 ); }
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    const me = new THREE.Mesh(g, m); me.name = 'b_dunst'; me.frustumCulled = false; me.renderOrder = 5; return me;
  }
}

// broken slab with a jagged outline, standing on y = 0 in its own space, h thick; returns nothing, paints its edge lighter
export function scholle(f, w, l, h, r, farbe, st, oben = farbe) {
  const n = 9, P = Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, k = 0.86 + r() * 0.26, q = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); return [Math.cos(a) / q * w / 2 * k, Math.sin(a) / q * l / 2 * k]; }), U = P.map(([x, z]) => [x * (0.62 + r() * 0.2), z * (0.62 + r() * 0.2)]);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, [a, b, c, d] = [P[i], P[j], U[i], U[j]], aus = [a[0] + b[0], -0.3, a[1] + b[1]]; f.dreieck([0, h, 0], [a[0], h, a[1]], [b[0], h, b[1]], F(oben), st, [0, 1, 0]); f.dreieck([0, 0, 0], [c[0], 0, c[1]], [d[0], 0, d[1]], F(farbe, 0.5), st, [0, -1, 0]); f.quad([a[0], h, a[1]], [b[0], h, b[1]], [d[0], 0, d[1]], [c[0], 0, c[1]], F(farbe, i % 2 ? 1.25 : 0.85), st, aus); }
}
// loose cable from p down: hangs, swings at its lower end, may spark there
export function kabel(b, p, lang, phase, farbe = EISEN, funken = 10) {
  b.weg(B.pendel, phase, 0.42, 1.1, p, () => { let v = p; for (let i = 1; i <= 7; i++) { const u = i / 7, q = [p[0] + Math.sin(u * 2.2 + phase) * 0.22 * u, p[1] - lang * u, p[2] + Math.cos(u * 2.6 + phase) * 0.18 * u]; b.stab(v, q, 0.05, F(farbe), S.stoff); v = q; } b.stab(v, [v[0], v[1] - 0.12, v[2]], 0.03, F('#ffb060'), S.leucht); });
  for (let i = 0; i < funken; i++) b.weg(B.funke, i / funken + phase, 1.3 + (i % 3) * 0.3, 1.0, [p[0], p[1] - lang - 0.1, p[2]], () => b.k(p[0] - 0.022, p[0] + 0.022, p[1] - lang - 0.17, p[1] - lang - 0.03, p[2] - 0.022, p[2] + 0.022, F(i % 3 ? '#ffd27a' : '#fff4d0'), S.leucht));
}

function wirbel(b, x, y, z, n, r, saat) {   // leaves on their way up
  for (let i = 0; i < n; i++) if (i % 5 < 2) b.weg(B.flug, (i + r() * 0.7) / n + saat, 0.021 + r() * 0.006, 38, [x, y, z], () => {
    const c = F(['#f5ad38', '#e0702a', '#c94f2a', '#f0c44a'][i % 4]);
    b.in(x, y, z, r() * 6, () => {
      { const g = 0.22 + r() * 0.14, P = [[0, -1.25], [0.32, -0.5], [0.95, -0.35], [0.45, 0.2], [0.55, 0.85], [0, 0.6], [-0.55, 0.85], [-0.45, 0.2], [-0.95, -0.35], [-0.32, -0.5]].map(([u, v]) => [u * g, Math.abs(u) * g * 0.45, v * g]); for (const s of [1, -1]) for (let j = 0; j < 10; j++) b.dreieck([0, 0, 0], P[j], P[(j + 1) % 10], s > 0 ? c : c.map((q) => q * 0.75), S.stoff, [0, s, 0]); }
    });
  });
}
function strasse(b, d, r) {   // a strip of road marking with a manhole cover lifts off at the kerb
  const [x, z] = RISS_B.streifen, f = b, ASPHALT = '#6b7192';
  [[0.2, 1.3, 0.38, 0.12, 0.08, 0], [-0.1, -0.2, 0.7, 0.24, -0.16, 1], [0.12, -1.6, 1.12, 0.36, 0.16, 2]].forEach(([u, v, y, kipp, roll, i]) => {
    f.in(x + u, 0.02, z + v, 0.06 * i, () => { const n = 11, P = Array.from({ length: n }, (_, k) => { const a = k / n * 6.2832, q = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), g = 0.94 + r() * 0.2; return [Math.cos(a) / q * 0.44 * g, 0, Math.sin(a) / q * 0.64 * g]; }); for (let k = 0; k < n; k++) { const a = P[k], e = P[(k + 1) % n], i2 = (q) => [q[0] * 0.86, 0.002, q[2] * 0.9]; f.dreieck([0, 0, 0], a, e, F('#8d86a8'), S.beton, [0, 1, 0]); f.dreieck([0, 0.002, 0], i2(a), i2(e), F('#170f2b'), S.stoff, [0, 1, 0]); } });
    b.weg(B.schweben, i * 1.9 + 0.4, 0, 0.05, [x + u, y, z + v], () => b.mit(eul(x + u, y, z + v, 0.08 * i, kipp, roll), () => { scholle(b, 0.84, 1.26, 0.2, r, ASPHALT, S.beton); b.k(-0.14, 0.14, 0.2, 0.214, -0.5, 0.5, F(i === 1 ? '#f2ead8' : '#f5b731'), S.putz, 'u'); }));
    d.schatten(x + u, 0.03, z + v, 0.95);
  });
  const mx = x - 0.1, my = 1.62, mz = z - 2.75;   // the cover, on edge like a coin
  f.zyl(mx, mz, 0.012, 0.02, 0.4, 0.4, 18, F('#8d86a8'), S.metall); f.zyl(mx, mz, 0.02, 0.024, 0.33, 0.33, 18, F('#170f2b'), S.stoff);
  b.weg(B.schweben, 2.2, 0.35, 0.07, [mx, my, mz], () => b.mit(eul(mx, my, mz, 0.5, 0.95, 0.1), () => { b.zyl(0, 0, -0.045, 0.045, 0.37, 0.37, 20, F('#59607e'), S.metall, 'ou'); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const u = (i % 3 - 1) * 0.19, v = ((i / 3 | 0) - 1) * 0.19; b.k(u - 0.06, u + 0.06, s > 0 ? 0.045 : -0.06, s > 0 ? 0.06 : -0.045, v - 0.06, v + 0.06, F('#8c94b4'), S.metall); } }));
  d.schein(mx, 0.12, mz, 0.9, '#8a3ae0'); d.schein(x, 0.2, z, 1.6, '#5a22a8'); d.schatten(mx, 0.03, mz, 0.6);
}
function brocken(b, r) {   // the crumbs round it; every second one floats before the road breaks
  const [x, z] = RISS_B.streifen, ASPHALT = '#6b7192'; for (let i = 0; i < 16; i++) b.ab(i % 2 || 4, () => { const u = (r() - 0.5) * 2.1, v = (r() - 0.5) * 5.4, y = 0.2 + r() * r() * 2.3, s = 0.035 + r() * 0.085; b.weg(B.schweben, r() * 6, (r() - 0.5) * 1.6, 0.09, [x + u, y, z + v], () => b.mit(eul(x + u, y, z + v, r() * 6, r() * 6), () => b.k(-s, s, -s * 0.6, s * 0.6, -s * 0.8, s * 0.8, F(i % 5 ? ASPHALT : '#f5b731', 0.8 + r() * 0.5), S.beton, '', s * 0.3))); });
}
function fassade(b, id, x, y, r, G = 1) {   // window, cornice and bricks hang in front of the wound they left
  const h = HAEUSER.find((q) => q.id === id), a = lage(h).a, m = eul(h.x, 0, h.z, a), farbe = h.farbe;
  b.mit(m, (f) => b.ab(1, () => { const n = 13, P = Array.from({ length: n }, (_, i) => { const w = i / n * 6.2832, k = 0.8 + r() * 0.35; return [x + Math.cos(w) * 1.35 * G * k, y + Math.sin(w) * 1.9 * G * k]; }); for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], k = (e, s, z) => [x + (e[0] - x) * s, y + (e[1] - y) * s, z]; f.dreieck([x, y, 0.06], k(p, 1, 0.06), k(q, 1, 0.06), F('#e8a06a'), S.beton, [0, 0, 1]); f.dreieck([x, y, 0.07], k(p, 0.88, 0.07), k(q, 0.88, 0.07), F('#2b1b3f'), S.stoff, [0, 0, 1]); } }, [x, y, 0.06]));
  b.mit(m, () => {
    const st = F('#ecd9b8'), teil = (u, v, z, ph, spin, bob, dreh, fn) => b.weg(B.schweben, ph, spin, bob, [u, v, z], () => b.mit(eul(u, v, z, ...dreh), fn));
    b.ab(1, () => teil(x + 0.2, y + 0.3, 1.0, 0.5, 0, 0.1, [0.35, -0.12, 0.14], () => { b.k(-0.95, 0.95, -1.25, 1.35, -0.16, 0.1, F(farbe), S.ziegel, '', 0.05); b.k(-0.62, 0.62, -0.95, 1.0, 0.1, 0.16, F('#1f5a58'), S.lack, 'h', 0.03); for (const v of [-0.86, 0.06]) b.k(-0.52, 0.52, v, v + 0.84, 0.16, 0.175, F('#4f8fa8'), S.glas, 'h'); b.k(-0.8, 0.8, -1.18, -0.95, 0.08, 0.34, st, S.stein, 'h', 0.05); b.k(-0.8, 0.8, 1.0, 1.28, 0.08, 0.26, st, S.stein, 'h', 0.05); }));
    b.ab(1, () => teil(x - 0.3, y + 2.35 * G, 1.25, 2.1, 0, 0.12, [-0.28, 0.2, -0.24], () => { b.k(-1.3, 1.1, -0.2, 0.22, -0.3, 0.3, F(h.sims, 1.2), S.lack, '', 0.08); b.k(-1.3, 1.1, 0.22, 0.36, -0.3, 0.48, F(h.sims, 1.6), S.lack, '', 0.05); for (let i = 0; i < 5; i++) b.k(-1.15 + i * 0.48, -0.95 + i * 0.48, -0.36, 0.18, 0.2, 0.42, F(h.sims, 1.6), S.lack, '', 0.04); }));
    for (let i = 0; i < 30; i++) { const w = r() * 6.28, R = 0.4 + r() * 2.0, g = i % 6 === 0 ? 2.3 : 1, v = y + Math.sin(w) * R * 1.2 + r() * 1.6, z = 0.25 + r() * r() * 2.6; b.ab(i % 3 ? 1 : 4, () => teil(x + Math.cos(w) * R + r() * 0.8, v, z, r() * 6, (r() - 0.5) * 0.9, 0.12, [r() * 6, r() * 2, r() * 6], () => b.k(-0.15 * g, 0.15 * g, -0.07 * g, 0.07 * g, -0.08 * g, 0.08 * g, F(farbe, 0.75 + r() * 0.5), g > 1 ? S.ziegel : S.putz, '', 0.02))); }
  });
  const n = [Math.sin(a), 0, Math.cos(a)], p = new THREE.Vector3(x, y, 0.09).applyMatrix4(m); return { x: p.x, y: p.y, z: p.z, normal: n, r: 3.1 * G, seed: id.length * 5 };
}
// signs no one here can read, as strokes in a circle of radius 1
const bogen = (x, y, r, a, e, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const w = a + (e - a) * i / n; return [x + Math.cos(w) * r, y + Math.sin(w) * r]; });
const GLYPHEN = [
  [Array.from({ length: 15 }, (_, i) => [Math.cos(i * 0.75) * (0.08 + i * 0.055), Math.sin(i * 0.75) * (0.08 + i * 0.055)])], [bogen(0, -0.55, 1.05, 0.55, 2.59), bogen(0, 0.55, 1.05, -0.55, -2.59), bogen(0, 0, 0.2, 0, 6.283, 6)], [[[-0.6, 0.75], [0.6, 0.75], [-0.6, -0.75], [0.6, -0.75], [-0.6, 0.75]]],
  [[[0, 0.85], [0.8, -0.6], [-0.8, -0.6], [0, 0.85]], [[0, 0.25], [0, -0.3]]], [bogen(-0.42, 0, 0.38, 0, 6.283), bogen(0.42, 0, 0.38, 3.14, 9.42)], [[[0.3, 0.9], [-0.45, 0.05], [0.4, 0], [-0.3, -0.9]]],
  [bogen(0, 0.3, 0.6, 3.14, 6.283), [[0, 0.85], [0, -0.85]], [[-0.4, -0.5], [0.4, -0.5]]], [[[0, 0.9], [0.8, 0], [0, -0.9], [-0.8, 0], [0, 0.9]], bogen(0, 0, 0.25, 0, 6.283, 6)], [bogen(0, 0, 0.8, 0.9, 5.4), [[-0.1, 0], [0.85, 0]]]];
function ampel(zelle, b, d) {   // the head has left its bracket; its three lamps go through signs from somewhere else
  const [x, z] = RISS_B.ampel, f = zelle(x, z), c = F('#3c5a5e'), GELB = '#f2ad1f', kx = x - 0.95, ky = 3.75;
  f.k(x - 0.24, x + 0.24, BORD, BORD + 0.35, z - 0.24, z + 0.24, F('#8b94a0'), S.beton, 'u', 0.05); f.zyl(x, z, BORD + 0.35, 4.5, 0.1, 0.075, 10, c, S.lack); f.stab([x, 4.36, z], [x - 0.5, 4.5, z], 0.09, c, S.lack); f.stab([x - 0.5, 4.5, z], [x - 0.62, 4.42, z + 0.05], 0.05, F('#e07a3a'), S.metall); f.k(x - 0.17, x + 0.17, 1.15, 1.55, z + 0.08, z + 0.2, F(GELB), S.lack, '', 0.03); f.k(x - 0.07, x + 0.07, 1.25, 1.42, z + 0.2, z + 0.22, F('#ff5a3a'), S.leucht);
  const hx = x - 0.62, hy = 3.66;
  b.ab(5, () => { b.stab([hx, hy + 0.7, z], [hx, 4.42, z + 0.05], 0.06, c, S.lack); b.k(hx - 0.24, hx + 0.24, hy - 0.7, hy + 0.7, z - 0.2, z + 0.2, F(GELB), S.lack, '', 0.05);
    ['#e23b2e', '#6b5320', '#1f5a48'].forEach((q, i) => { for (const s of [1, -1]) b.in(hx, hy + 0.43 - i * 0.43, z + s * 0.2, s > 0 ? 0 : Math.PI, () => b.mit(eul(0, 0, 0, 0, Math.PI / 2), () => b.zyl(0, 0, 0, 0.03, 0.17, 0.16, 16, F(q), i ? S.glas : S.leucht))); }); }, [hx, hy, z]);
  b.ab(4, () => b.weg(B.schweben, 1.1, 0, 0.07, [kx, ky, z], () => b.mit(eul(kx, ky, z + 0.05, 0.12, 0.06, 0.2), () => {
    b.k(-0.36, 0.36, -0.78, 0.78, -0.03, 0.03, F('#1d2136'), S.lack, '', 0.02); b.k(-0.24, 0.24, -0.68, 0.68, -0.2, 0.2, F(GELB), S.lack, '', 0.05);
    ['#ff4fa8', '#ffd23a', '#42e8da'].forEach((q, i) => { const y = 0.43 - i * 0.43; for (const s of [1, -1]) b.mit(eul(0, y, s * 0.2, s > 0 ? 0 : Math.PI, Math.PI / 2), () => { b.zyl(0, 0, 0, 0.03, 0.185, 0.175, 16, F(q), S.leucht); b.zyl(0, 0, 0.03, 0.034, 0.16, 0.16, 16, F('#160d2c'), S.stoff); for (let k = 0; k < 7; k++) { const a = Math.PI + k / 7 * Math.PI, e = a + Math.PI / 7; for (const o of [1, -1]) b.quad([Math.cos(a) * 0.185, 0, Math.sin(a) * 0.185], [Math.cos(e) * 0.185, 0, Math.sin(e) * 0.185], [Math.cos(e) * 0.185, 0.24, Math.sin(e) * 0.185], [Math.cos(a) * 0.185, 0.24, Math.sin(a) * 0.185], F('#c98a12'), S.lack, [Math.cos(a) * o, 0, Math.sin(a) * o]); } }); });
    ['#ff7cc0', '#ffe27a', '#7dfff2'].forEach((q, i) => { const y = 0.43 - i * 0.43; for (const s of [1, -1]) b.in(0, y, 0, s > 0 ? 0 : Math.PI, () => { for (let k = 0; k < 3; k++) b.weg(B.wechsel, k, 0.55, 3, [0, 0, 0.24], () => { for (const L of GLYPHEN[i * 3 + k]) for (let j = 0; j + 1 < L.length; j++) { const p = L[j], e = L[j + 1], l = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1, u = (e[0] - p[0]) / l, v = (e[1] - p[1]) / l, w = 0.13, g = 0.135, o = (a, m, t) => [(a[0] + u * m * w - v * t * w) * g, (a[1] + v * m * w + u * t * w) * g, 0.24]; b.quad(o(p, -0.6, -1), o(e, 0.6, -1), o(e, 0.6, 1), o(p, -0.6, 1), F(q, 1.1), S.leucht, [0, 0, 1]); } }); }); });
  })), [kx, ky, z]);
  d.ab(4, () => [['#a01c62', 0.43], ['#8a5a10', 0], ['#127a7c', -0.43]].forEach(([q, y], i) => d.schein(kx - y * 0.2, ky + y, z + 0.32, 0.5, q, 0, i)));
  b.ab(4, () => { kabel(b, [x - 0.62, 4.42, z + 0.05], 1.0, 0.7); kabel(b, [x - 0.5, 4.48, z], 0.65, 2.9, '#c9382a', 0); }, [x - 0.5, 4.48, z]);
}
function lampe(zelle, f, d, [x, z], links) {   // a street lamp: upright before the rift, then drawn out like toffee towards it, its globe on ahead
  const s = zelle(x, z), c = F('#1f3a33'), P = []; s.zyl(x, z, BORD, 0.75, 0.2, 0.15, 10, c, S.lack); s.zyl(x, z, 0.75, 0.86, 0.17, 0.12, 10, F('#c39a3f'), S.metall);
  f.ab(5, () => { f.zyl(x, z, 0.86, 4.5, 0.1, 0.07, 10, c, S.lack); f.zyl(x, z, 4.5, 4.66, 0.06, 0.22, 10, c, S.lack); f.kugel(x, 4.86, z, 0.27, 14, F('#ffd27a', 1.1), S.leucht, 1); f.zyl(x, z, 5.08, 5.2, 0.24, 0.05, 10, c, S.lack); }, [x, 0.86, z]);
  f.ab(4, () => {
  for (let i = 0; i <= 14; i++) { const u = i / 14, w = u * u * 1.25; P.push([x + 0.45 * u * u + links * 0.12 * Math.sin(u * 6), 0.8 + 4.6 * Math.sin(w) / 1.25 * (1 - 0.1 * u) + 1.1 * u, z - 2.9 * u * u * u]); }
  for (let i = 0; i < 14; i++) f.stab(P[i], P[i + 1], 0.2 - i * 0.007, c, S.lack); const e = P[14], q = [e[0] + 0.06, e[1] + 0.22, e[2] - 0.42];
  f.mit(eul(...e, 0, -0.9), () => { f.zyl(0, 0, -0.05, 0.16, 0.06, 0.22, 10, c, S.lack); for (let i = 0; i < 4; i++) { const a = i * 1.5708; f.stab([Math.cos(a) * 0.2, 0.16, Math.sin(a) * 0.2], [Math.cos(a) * 0.33, 0.42, Math.sin(a) * 0.33], 0.035, c, S.lack); } }); f.kugel(...q, 0.27, 14, F('#ffd27a', 1.1), S.leucht, 1); for (let i = 1; i < 4; i++) f.kugel(q[0] + i * 0.05, q[1] + i * 0.24, q[2] - i * 0.36, 0.13 - i * 0.028, 8, F(i > 1 ? '#c98aff' : '#ffc98a'), S.leucht);
  d.ab(4, () => d.schein(...q, 1.3, '#a8622a'));
  }, [x, 0.86, z]);
  d.ab(5, () => d.schein(x, 4.86, z, 1.3, '#a8622a'));
}
function vogel(b, r, x, y, z, n, R) { for (let i = 0; i < n; i++) b.weg(B.vogel, i * 6.2832 / 0.7 / n + r() * 0.5, 0.16, R, [x, y, z], () => b.in(x, y, z, 0, () => { const c = F(i % 4 ? '#5a5c86' : '#e8e4ee'), h = F('#8486ae'); for (const s of [1, -1]) for (const e of [-1, 1]) { b.quad([0, 0, -0.16], [e * 0.36, 0, -0.1], [e * 0.36, 0, 0.14], [0, 0, 0.2], c, S.stoff, [0, s, 0]); b.dreieck([e * 0.36, 0, -0.1], [e * 0.78, 0, 0.22], [e * 0.36, 0, 0.14], h, S.stoff, [0, s, 0]); } b.k(-0.07, 0.07, -0.07, 0.07, -0.34, 0.2, c, S.stoff, '', 0.03); b.k(-0.1, 0.1, -0.02, 0.02, 0.2, 0.42, h, S.stoff); })); }

// golden cracks belong to the broken street: they fade in between the first two stages
export function abGebrochen(m) { m.material.uniforms.uStark = { get value() { return Math.min(1, Math.max(0, (STUFE.value - 0.6) / 0.3)); } }; return m; }
export function baueRiss(zelle, b, d) {
  const r = lcg(172);
  b.ab(1, () => d.ab(1, () => strasse(b, d, r)), [RISS_B.streifen[0], 0.02, RISS_B.streifen[1]]); brocken(b, r); ampel(zelle, b, d); RISS_B.lampen.forEach((q, i) => lampe(zelle, b, d, q, i ? -1 : 1));
  b.ab(4, () => { wirbel(b, 3.6, 0.6, 46, 18, r, 0); wirbel(b, biege(-8.5, 21), 0.5, 21, 12, r, 0.11); wirbel(b, 45.4, 0.6, 5.4, 12, r, 0.23); });
  const wunden = [fassade(b, 'musik', 14.2, 14.5, r, 1.15), fassade(b, 'eckhaus', 15, 10.4, r)];
  // torn cables on the railway girder and over the road
  for (const [x, z, l, p] of [[9.2, 53, 2.4, 1], [biege(9.3, 21), 21, 2.2, 4], [biege(8.9, 3), 3, 2.6, 2.4]]) b.ab(4, () => kabel(b, [x, 6.3, z], l, p), [x, 6.3, z]);
  vogel(b, r, -24, 27, 8, 4, 17); vogel(b, r, 20, 24, -44, 3, 14);
  const [sx, sz] = RISS_B.streifen;
  return abGebrochen(flaechenrisse([{ x: biege(-4.6, 33.6), y: 0.02, z: 33.4, normal: [0, 1, 0], r: 2.6, seed: 47 }, { x: sx, y: 0.02, z: sz - 0.2, normal: [0, 1, 0], r: 3.3, seed: 31 }, { x: sx - 0.4, y: 0.02, z: sz - 3, normal: [0, 1, 0], r: 2.2, seed: 37 }, ...wunden, ...RISS_B.lampen.map(([x, z], i) => ({ x, y: BORD + 0.02, z, normal: [0, 1, 0], r: 1.5, seed: 41 + i }))]));
}
