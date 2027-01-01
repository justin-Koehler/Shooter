// Picture of the breakable things (rules: bruch.js, shapes: bruchformen.js, places: bruchplan.js, materials: bruchstoffe.js).
// Two BatchedMesh draw everything: one solid, one glass. A thing at rest is ONE instance with a merged geometry per state;
// only when it breaks do its prepared pieces come out of a fixed pool. The biggest pieces near the player get real physics
// (Jolt, physik.js), the rest fall on a simple arc. Water, steam, powder, fire and arcs share one instanced puff mesh. Nothing is allocated in play.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bauBruch } from './bruchformen.js';
import { bauStoff } from './brooklynstoff.js';
import { sortiere, abHoehe } from './brooklynferne.js';
import { BORD, mitte } from './brooklynplan.js';
import { ARTEN, BRUCH, FIZZY } from './bruch.js';
import { GRENZEN, STOFFE, FLECK, Splitter, Flecken, Comicwort, wind } from './bruchstoffe.js';

export { GRENZEN };
const NAH = 35, DAUER = 11, SCHERBEN = 120;   // physics only this near; seconds a piece lies about
// weak levels: from `ab` metres on a standing thing is drawn without its triangles thinner than DUENN (bevels, screws, thin trim)
const GROB_AB = { niedrig: 16, kartoffel: 10 }, DUENN = 0.022;
function grob(g) { const k = g.clone(), n = abHoehe(sortiere(k), DUENN) * 3; if (!n || n > g.index.count * 0.8) return null; k.setIndex(new THREE.BufferAttribute(k.index.array.slice(0, n), 1)); return k; }
const _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler(), _v = new THREE.Vector3(), _o = new THREE.Vector3(), Z = () => Math.random() - 0.5;
const ZUSTAND = (art) => (ARTEN[art] && ARTEN[art].bilder ? 'haskt' : 'hst');
const RISS = new THREE.Vector3(Math.cos(33 * Math.PI / 180) * Math.sin(172 * Math.PI / 180), Math.sin(33 * Math.PI / 180), Math.cos(33 * Math.PI / 180) * Math.cos(172 * Math.PI / 180));   // where the Fracture stands (goldriss.js)
const OBST = [['orange', {}, '#f28a1d', 0.09], ['apfel', { farbe: '#d92f2a' }, '#e8c06a', 0.09], ['apfel', { farbe: '#77b82e' }, '#cfe08a', 0.09], ['melone', {}, '#e8413f', 0.17]];
const BLAU = [0.5, 0.82, 1.0];

const WOLKE = 0, TROPFEN = 1, FLAMME = 2, BOGEN = 3, SCHAUM = 4;
const PUFF_V = `
  attribute vec4 aOrt; attribute vec4 aFarbe; attribute vec2 aArt; varying vec2 vQ; varying vec4 vF; varying vec2 vA;
  void main() {
    vec4 mv = viewMatrix * vec4( aOrt.xyz, 1.0 ); float c = cos( aArt.y ), s = sin( aArt.y );
    vec2 q = aArt.x > 0.5 && aArt.x < 1.5 ? vec2( position.x * 0.45, position.y * 1.5 ) : aArt.x > 1.5 && aArt.x < 2.5 ? vec2( position.x * 0.7, position.y * 1.25 ) : mat2( c, s, -s, c ) * position.xy;   // drops and flames are drawn long
    mv.xy += q * aOrt.w; vQ = position.xy; vF = aFarbe; vA = aArt; vF.a *= smoothstep( 0.4, 2.2, -mv.z );
    gl_Position = projectionMatrix * mv;
  }`;
const PUFF_F = `
  varying vec2 vQ; varying vec4 vF; varying vec2 vA;
  float h( float n ) { return fract( sin( n * 91.17 ) * 43758.5453 ); }
  void main() {
    float d = length( vQ ), w = atan( vQ.y, vQ.x ), a = 0.0, z = vA.y; vec3 c = vF.rgb;
    if ( vA.x < 0.5 ) {   // cloud: lumpy drawn edge, curls inside, print dots where the shade begins
      float saum = d * 1.2 + 0.1 * sin( w * 5.0 + z * 7.0 ) + 0.06 * sin( w * 9.0 - z * 5.0 ) + 0.035 * sin( w * 17.0 + z * 11.0 ), dicht = clamp( vF.a * 1.5, 0.0, 1.0 );
      a = smoothstep( 1.0, 0.5 + 0.35 * dicht, saum ) * vF.a;
      float l = vQ.y * 0.8 + vQ.x * 0.35 + 0.16 * sin( vQ.x * 7.0 + z * 3.0 ) + 0.1 * sin( vQ.y * 11.0 + z * 5.0 + vQ.x * 4.0 );
      vec2 r = fract( mat2( 0.707, 0.707, -0.707, 0.707 ) * gl_FragCoord.xy / 7.0 ) - 0.5; float punkt = step( length( r ), 0.75 * smoothstep( 0.3, -0.35, l ) );
      c *= mix( vec3( 1.0 ), vec3( 0.74, 0.77, 0.95 ), max( smoothstep( -0.28, -0.4, l ), punkt * 0.7 ) );
    } else if ( vA.x < 1.5 ) { a = smoothstep( 1.0, 0.7, d ) * vF.a; c *= vQ.y > 0.1 && vQ.x < 0.1 ? 1.35 : 0.9; }
    else if ( vA.x < 2.5 ) {   // flame: tongue in three flat tones
      float u = vQ.y * 0.5 + 0.5, x = vQ.x + 0.3 * u * sin( vQ.y * 4.0 + z * 9.0 ), br = 1.35 * pow( u + 0.001, 0.4 ) * ( 1.0 - u ), k = 1.0 - abs( x ) / max( br, 0.001 ); if ( k < 0.0 ) discard;
      a = vF.a; c = k > 0.66 + 0.6 * u ? vec3( 1.15, 0.8, 0.22 ) : k > 0.3 ? vec3( 1.0, 0.3, 0.02 ) : vec3( 0.72, 0.09, 0.02 );
    } else if ( vA.x < 3.5 ) {   // electric arc: a jagged line with a glow
      float i = floor( vQ.y * 6.0 ), f = fract( vQ.y * 6.0 ), x0 = ( h( i + z * 13.0 ) - 0.5 ) * 0.9, x1 = ( h( i + 1.0 + z * 13.0 ) - 0.5 ) * 0.9, k = abs( vQ.x - mix( x0, x1, f ) );
      a = max( smoothstep( 0.1, 0.05, k ), 0.4 * smoothstep( 0.42, 0.0, k ) ) * smoothstep( 1.0, 0.8, abs( vQ.y ) ) * vF.a; c = mix( c * 1.3, vec3( 2.4, 2.6, 3.0 ), smoothstep( 0.1, 0.04, k ) );
    } else { float e = d * 1.08 + 0.05 * sin( w * 5.0 + z * 9.0 ) + 0.03 * sin( w * 8.0 - z * 4.0 ); a = smoothstep( 1.0, 0.86, e ) * vF.a; c *= 0.86 + 0.24 * step( 0.0, vQ.y + 0.2 * sin( vQ.x * 8.0 + z ) ); }   // foam
    if ( a < 0.01 ) discard;
    gl_FragColor = vec4( c, a );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
// the core of the jet: only the pressed lower part, soft at its sides, torn at the top. The rest of the water are drops (GISCHT)
const STRAHL_V = `
  uniform float uZeit, uStark; varying vec2 vU; varying float vR;
  void main() {
    vU = uv; float y = uv.y, te = uZeit - y * 0.35, p = 0.5 + 0.5 * sin( te * 11.0 ) * sin( te * 4.3 + 1.0 ), a = atan( position.z, position.x ); vec3 q = position;
    float r = 0.075 + 0.05 * y + 0.16 * y * y * y + 0.045 * p * ( 0.3 + y ) + ( 0.012 + 0.07 * y ) * ( sin( a * 3.0 + y * 6.0 - uZeit * 15.0 ) + 0.7 * sin( a * 5.0 - y * 10.0 - uZeit * 23.0 ) );
    q.xz = normalize( position.xz ) * r; q.x += 0.1 * y * y * sin( te * 3.1 ) + 0.03 * y * sin( te * 13.0 ); q.z += 0.1 * y * y * cos( te * 2.3 );
    vec4 mv = modelViewMatrix * vec4( q, 1.0 ); vR = abs( dot( normalize( normalMatrix * vec3( position.x, 0.0, position.z ) ), normalize( - mv.xyz ) ) ); gl_Position = projectionMatrix * mv;
  }`;
const STRAHL_F = `
  uniform float uZeit, uStark; varying vec2 vU; varying float vR;
  float h( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }
  float n( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h( i ), h( i + vec2( 1, 0 ) ), f.x ), mix( h( i + vec2( 0, 1 ) ), h( i + vec2( 1, 1 ) ), f.x ), f.y ); }
  void main() {
    vec2 q = vec2( vU.x * 14.0, vU.y * 3.2 - uZeit * 8.0 ); float t = n( q * vec2( 1.0, 0.45 ) ) * 0.6 + n( q * vec2( 2.6, 1.0 ) + 7.0 ) * 0.4;
    vec3 c = mix( vec3( 0.3, 0.62, 0.8 ), vec3( 0.95, 1.0, 1.02 ), smoothstep( 0.3, 0.68, t + 0.12 * vU.y ) ) + vec3( 0.5, 0.36, 0.2 ) * smoothstep( 0.8, 0.95, t );
    float a = smoothstep( 0.04, 0.6, vR ) * mix( 0.9, smoothstep( vU.y * 0.9 - 0.15, vU.y * 0.9 + 0.2, t ), smoothstep( 0.2, 0.9, vU.y ) ) * ( 1.0 - smoothstep( 0.75, 1.0, vU.y ) ); if ( a < 0.02 ) discard;
    gl_FragColor = vec4( c, a * 0.85 );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
// spray: every drop flies its own arc, worked out on the graphics card from the time alone (no cost per drop on the processor).
// Pressure pulses, whole strands break away to a side, the wind bends all of it. aS.z: below .7 drops, below .86 torn sheets, else mist
const GISCHT_V = `
  attribute vec4 aS; uniform float uZeit, uStark; uniform vec2 uWind; varying vec2 vQ; varying vec3 vA;
  float h( float n ) { return fract( sin( n * 91.17 ) * 43758.5453 ); }
  void main() {
    float T = 0.95 + 0.55 * aS.x, t = mod( uZeit + aS.y * T, T ), te = uZeit - t, nr = floor( ( uZeit + aS.y * T ) / T ), z = h( aS.x * 37.0 + nr * 0.731 ), z2 = h( aS.y * 53.0 + nr * 0.317 );
    float puls = 0.86 + 0.17 * sin( te * 5.3 ) * sin( te * 2.1 + 1.0 ) + 0.07 * sin( te * 17.0 ), v = sqrt( 2.0 * 11.0 * 3.9 * uStark ) * puls * ( 0.62 + 0.42 * z2 );
    float a = z * 6.2832, zeit = floor( te * 1.7 ), strang = floor( aS.w * 7.0 ), as = strang * 2.4 + zeit * 1.9; vec2 seit = vec2( cos( a ), sin( a ) ) * ( 0.12 + 0.95 * z2 * aS.w ) + vec2( cos( as ), sin( as ) ) * step( 0.62, h( strang + zeit * 7.0 ) ) * 1.5;
    vec3 v0 = vec3( seit.x, v, seit.y ), p = vec3( seit.x * t + uWind.x * t * t * 0.32, 0.28 + v * t - 5.5 * t * t, seit.y * t + uWind.y * t * t * 0.32 ); float nebel = step( 0.86, aS.z ), fetzen = step( 0.7, aS.z ) - nebel;
    if ( nebel > 0.5 ) { p.y = 0.6 + v * t * 0.42 - 0.6 * t * t; p.xz *= 1.25; p.xz += uWind * t * 0.35; }
    vec4 mv = modelViewMatrix * vec4( p, 1.0 ); vec2 w = ( viewMatrix * vec4( v0 - vec3( 0.0, 11.0 * t, 0.0 ) + vec3( uWind.x, 0.0, uWind.y ) * t * 0.6, 0.0 ) ).xy; float l = length( w ); w /= max( l, 0.01 );
    float u = t / T, g = nebel > 0.5 ? 0.3 + 0.75 * u : fetzen > 0.5 ? 0.09 + 0.09 * z : 0.016 + 0.03 * z * z; g *= smoothstep( 0.0, 0.06, t ) * step( 0.02, p.y ) * step( 0.03, uStark );
    vec2 q = position.xy * g; if ( nebel < 0.5 ) { q.y *= 1.0 + min( l * ( fetzen > 0.5 ? 0.16 : 0.34 ), 3.2 ); q = vec2( q.x * w.y + q.y * w.x, q.y * w.y - q.x * w.x ); }
    mv.xy += q; vQ = position.xy; vA = vec3( nebel > 0.5 ? 2.0 : fetzen, u, z ); gl_Position = projectionMatrix * mv;
  }`;
const GISCHT_F = `
  varying vec2 vQ; varying vec3 vA;
  void main() {
    float d = length( vQ ), w = atan( vQ.y, vQ.x ), a; vec3 c;
    if ( vA.x > 1.5 ) { a = smoothstep( 1.0, 0.1, d + 0.12 * sin( w * 3.0 + vA.z * 40.0 ) ) * 0.12 * ( 1.0 - vA.y ) * smoothstep( 0.0, 0.15, vA.y ); c = vec3( 1.0, 0.97, 0.92 ); }
    else if ( vA.x > 0.5 ) { float e = d + 0.22 * sin( w * 3.0 + vA.z * 50.0 ) + 0.13 * sin( w * 7.0 - vA.z * 30.0 ); a = smoothstep( 0.95, 0.55, e ) * 0.62 * ( 1.0 - 0.6 * vA.y ); c = mix( vec3( 0.55, 0.82, 0.93 ), vec3( 1.0 ), smoothstep( 0.8, 0.25, e ) ); }
    else { a = smoothstep( 1.0, 0.6, d ) * 0.9; c = mix( vec3( 0.42, 0.76, 0.92 ), vec3( 1.08, 1.05, 1.0 ), step( 0.45, vA.z + 0.25 * vQ.y ) ); }
    if ( a < 0.01 ) discard; gl_FragColor = vec4( c, a );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
// the bow in the spray, only with the sun at your back
const BOGEN_V = 'varying vec2 vQ; void main() { vQ = position.xy; vec4 mv = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ); mv.xy += position.xy * 2.3; gl_Position = projectionMatrix * mv; }';
const BOGEN_F = `
  uniform float uZeit, uStark, uBogen; varying vec2 vQ;
  void main() {
    float d = ( length( vQ * vec2( 1.0, 1.05 ) + vec2( 0.0, 0.35 ) ) - 0.86 ) / 0.16; if ( d < 0.0 || d > 1.0 || vQ.y < -0.3 ) discard; vec3 c = clamp( vec3( 1.6 - abs( d - 0.95 ) * 3.0, 1.35 - abs( d - 0.55 ) * 3.2, 1.5 - abs( d - 0.18 ) * 3.2 ), 0.0, 1.2 );
    float a = 0.42 * uBogen * uStark * smoothstep( 0.0, 0.25, d ) * smoothstep( 1.0, 0.75, d ) * smoothstep( -0.3, 0.05, vQ.y ) * ( 0.75 + 0.25 * sin( uZeit * 3.0 + vQ.x * 5.0 ) ); if ( a < 0.01 ) discard;
    gl_FragColor = vec4( c, a );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
// the puddle: dark wet asphalt around, water that mirrors the evening sky at a flat angle; under current it pulses and forked lightning runs over it
const LACHE_V = 'varying vec2 vU; varying vec3 vW; void main() { vU = uv; vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const LACHE_F = `
  uniform float uZeit, uTief, uStrom; varying vec2 vU; varying vec3 vW;
  float h( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }
  float n( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h( i ), h( i + vec2( 1, 0 ) ), f.x ), mix( h( i + vec2( 0, 1 ) ), h( i + vec2( 1, 1 ) ), f.x ), f.y ); }
  float ader( vec2 p, float br ) { return smoothstep( br, br * 0.25, abs( n( p ) - 0.5 ) ); }
  void main() {
    vec2 q = vU * 2.0 - 1.0, m = vW.xz; float d = length( q ), w = atan( q.y, q.x ), rand = 0.9 + 0.05 * sin( w * 3.0 + 1.0 ) + 0.035 * sin( w * 5.0 ) + 0.02 * sin( w * 11.0 + 2.0 ) + 0.05 * ( n( m * 3.0 ) - 0.5 ); if ( d > rand ) discard;
    float innen = rand - 0.2 - 0.05 * n( m * 5.0 ), puls = uStrom * ( 0.5 + 0.5 * sin( uZeit * 12.0 - d * 14.0 ) );
    vec4 c = vec4( 0.03, 0.035, 0.085, 0.6 * smoothstep( rand, rand - 0.1, d ) );   // soaked asphalt
    if ( d < innen ) {
      float welle = sin( d * 30.0 - uZeit * 8.0 + 2.0 * n( m * 2.0 ) ) * uTief * ( 1.0 - 0.5 * d ) + 0.8 * ( n( m * 6.0 + uZeit * 1.3 ) - 0.5 ) + puls * 0.8;
      vec3 V = normalize( cameraPosition - vW ), R = reflect( -V, normalize( vec3( 0.07 * welle, 1.0, 0.06 * welle * cos( w * 3.0 ) ) ) ); float f = 0.12 + 0.88 * pow( 1.0 - clamp( V.y, 0.0, 1.0 ), 2.6 );
      float sonne = max( dot( normalize( R.xz ), vec2( 0.848, -0.53 ) ), 0.0 ); vec3 himmel = mix( vec3( 0.34, 0.5, 0.88 ), vec3( 1.0, 0.66, 0.36 ), sonne ) * ( 0.75 + 0.35 * R.y ); himmel = mix( himmel, vec3( 0.09, 0.2, 0.24 ), step( 0.56, n( R.xz * 5.0 / max( R.y, 0.2 ) + m * 0.25 ) ) * 0.55 );   // the elevated line and roofs, broken up
      c = vec4( mix( vec3( 0.05, 0.13, 0.22 ), himmel, f ), mix( 0.5, 0.86, f ) ); float glanz = pow( max( dot( R, vec3( 0.768, 0.4226, -0.48 ) ), 0.0 ), 60.0 ); c.rgb += vec3( 1.3, 1.0, 0.6 ) * glanz;
      if ( welle > 0.93 && n( m * 4.0 - uZeit ) > 0.42 ) c = vec4( mix( c.rgb, vec3( 0.85, 0.95, 1.0 ), 0.6 ), 0.8 );
    }
    if ( uStrom > 0.0 && d < innen + 0.03 ) {
      float k = floor( uZeit * 13.0 ), s = h( vec2( k, 3.0 ) ) * 40.0; vec2 p = m * 1.15 + 0.35 * vec2( n( m * 5.0 + s ), n( m * 5.0 + s + 9.0 ) );
      float haupt = ader( p + s, 0.028 ) * step( 0.36, n( m * 0.9 + s * 2.0 ) ), zweig = ader( p * 2.7 + s * 1.7, 0.034 ) * smoothstep( 0.2, 0.02, abs( n( p + s ) - 0.5 ) ), hof = smoothstep( 0.17, 0.0, abs( n( p + s ) - 0.5 ) ) * step( 0.36, n( m * 0.9 + s * 2.0 ) ), an = 0.55 + 0.45 * step( 0.3, h( vec2( k, 7.0 ) ) );
      c.rgb += vec3( 0.05, 0.22, 0.6 ) * ( 0.35 + puls ) + vec3( 0.1, 0.35, 0.95 ) * hof * 0.6 * an; float l = max( haupt, zweig * 0.9 ) * an; c = mix( c, vec4( 1.9, 2.3, 2.9, 1.0 ), l );
    }
    gl_FragColor = c;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export class Bruchbild {
  // d: { scene, bruch, lichtAn(index, an), stufe() }
  constructor(d) {
    this.d = d; this.zeit = 0; const L = d.bruch.liste;
    this.formen = new Map();
    for (const o of L) this._form(o);
    const eins = (art, o) => this._teil(bauBruch(art, o)[0]), tonne = bauBruch('muelltonne');
    this.klein = { dose: FIZZY.map((f) => eins('dose', { farbe: f.farbe, band: f.band })), leer: eins('dose', { farbe: '#8d949c', band: '#b9bfc6' }), obst: OBST.map(([a, o]) => eins(a, o)), haelfte: bauBruch('melone').filter((t) => t.da === 't').map((t) => this._teil(t)), deckel: this._teil(tonne.find((t) => t.n === 'deckel')) };
    for (const a of ['sack', 'pizza', 'katze', 'zeitung']) this.klein[a] = eins(a);
    this.tonne = mergeGeometries(tonne.map((t) => t.f.geometrie())).translate(0, -0.45, 0); this.tonneleer = bauBruch('muelltonne').find((t) => t.n === 'tonne').f.geometrie().translate(0, -0.45, 0);
    this.splitter = new Splitter(d.scene); this.flecken = new Flecken(d.scene); this.wort = new Comicwort(d.scene); this.katzen = []; this.spritzt = []; this.reste = []; this.glut = []; this.wind = wind(0);
    // every geometry once into its batch
    const geos = { fest: [], glas: [] };
    for (const F of [...this.formen.values()]) for (const k of ['fest', 'glas']) { for (const z of F.zustand) if (z[k]) geos[k].push(z[k]); if (F.dunkel && k === 'fest') geos.fest.push(F.dunkel); }
    for (const F of this.formen.values()) for (const g of [...F.zustand.map((z) => z.fest), F.dunkel]) if (g) { const k = grob(g); if (k) geos.fest.push((g.userData.grob = k)); }
    for (const F of this.formen.values()) for (const t of F.teile) if (t.fliegt) geos[t.glas ? 'glas' : 'fest'].push(t.g);
    for (const t of Object.values(this.klein).flat()) geos.fest.push(t.g);
    const glas = new THREE.MeshStandardMaterial({ vertexColors: true, color: '#d4ecf2', roughness: 0.06, metalness: 0.35, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide }); glas.defines.COMIC_GLATT = 1;
    const batch = (liste, n, stoff, name) => {
      const m = new THREE.BatchedMesh(n, liste.reduce((a, g) => a + g.attributes.position.count, 0), liste.reduce((a, g) => a + g.index.count, 0), stoff); m.name = name; m.sortObjects = false; m.frustumCulled = false; d.scene.add(m);
      for (const g of liste) { g.nr = m.addGeometry(g); } return m;
    };
    this.fest = batch(geos.fest, L.length + GRENZEN.hoch.stuecke + GRENZEN.hoch.zeitungen, bauStoff(), 'bruch_fest'); this.fest.castShadow = this.fest.receiveShadow = true;
    // the city's shadow is drawn once (brooklynlicht.js): what stands counts, flying and lying pieces do not
    this.fest.userData.stehtFest = true; const schatten = this.fest.onBeforeShadow, zeige = (an) => { for (const s of this.lose) if (s.art === 'fest') this.fest.setVisibleAt(s.id, an); for (const z of this.zeitungen) this.fest.setVisibleAt(z.id, an && z.an); };
    this.fest.onBeforeShadow = (...x) => { zeige(false); schatten.apply(this.fest, x); }; this.fest.onAfterShadow = () => zeige(true);
    this.glas = batch(geos.glas, L.length + SCHERBEN, glas, 'bruch_glas'); this.glas.renderOrder = 2;
    this.dinge = L.map((o) => { const F = this.formen.get(o.formNr), i = this.fest.addInstance(F.zustand[0].fest.nr), g = F.zustand.some((z) => z.glas) ? this.glas.addInstance((F.zustand[0].glas || F.zustand[2].glas).nr) : -1; _w.makeRotationY(o.a).setPosition(o.x, o.y, o.z); this.fest.setMatrixAt(i, _w); if (g >= 0) this.glas.setMatrixAt(g, _w); return { o, F, i, g, m: _w.clone(), ruck: 0, voll: F.zustand[0].fest, fern: false }; });
    // pools of pieces
    this.vorrat = { fest: [], glas: [] }; this.lose = [];
    for (const [k, m, n, g] of [['fest', this.fest, GRENZEN.hoch.stuecke, geos.fest[0]], ['glas', this.glas, SCHERBEN, geos.glas[0]]]) for (let i = 0; i < n; i++) { const id = m.addInstance(g.nr); m.setVisibleAt(id, false); this.vorrat[k].push({ id, m, art: k, p: new THREE.Vector3(), q: new THREE.Quaternion(), v: new THREE.Vector3(), w: new THREE.Vector3(), t: 0, dauer: 0, h: 0.1, boden: 0, ruht: false, k: null }); }
    this._wolke(d.scene); this._wasser(d.scene); this.masten = []; this._strasse(d);
  }
  // sheets of newspaper in the wind, dark covers for the map's globe lamps
  _strasse(d) {
    this.zeitungen = Array.from({ length: GRENZEN.hoch.zeitungen }, () => { const id = this.fest.addInstance(this.klein.zeitung.g.nr); this.fest.setVisibleAt(id, false); return { id, an: false, p: new THREE.Vector3(0, -9, 0), v: new THREE.Vector3(), q: new THREE.Quaternion(), ax: new THREE.Vector3(Z(), Z(), Z()).normalize(), z: Math.random() * 9 }; });
    const K = d.bruch.kugeln; this.kugeln = K.map((q) => ({ q, an: true, flacker: 0, platzt: 0, hin: false })); this.kugelaus = new THREE.InstancedMesh(new THREE.SphereGeometry(0.29, 14, 10), new THREE.MeshStandardMaterial({ color: '#4a4c5c', roughness: 0.35 }), Math.max(1, K.length)); this.kugelaus.name = 'bruch_kugel'; this.kugelaus.frustumCulled = false; this.kugelaus.visible = false; d.scene.add(this.kugelaus); for (const k of this.kugeln) this._kugel(k, true);
  }
  _kugel(K, an) { if (K.zeigt === an) return; K.zeigt = an; const q = K.q; this.kugelaus.setMatrixAt(q.i, an ? _m.makeScale(0, 0, 0) : _m.makeTranslation(q.x, q.y, q.z)); this.kugelaus.instanceMatrix.needsUpdate = true; this.kugelaus.visible = this.kugeln.some((k) => k.zeigt === false); if (q.licht !== undefined) this.d.lichtAn(q.licht, an); }
  _wehen(dt, c) {
    const W = this.wind, H = c.held, ab = GROB_AB[this.d.stufe?.()] || Infinity;
    for (const D of this.dinge) { const fern = Math.hypot(D.o.x - H.x, D.o.z - H.z) > ab + (D.fern ? 0 : 2); if (fern !== D.fern) { D.fern = fern; this._gestalt(D); } }
    for (const K of this.kugeln) {
      if (K.platzt > 0 && (K.platzt -= dt) <= 0) { K.hin = true; const q = K.q; this.splitter.wirf('glas', q.x, q.y, q.z, 0.2, 0.2, 0.2, 0, { x: 0, y: 0.3, z: 0 }, 2, 0.6, this._boden(q.x, q.z)); c.funken(q.x, q.y, q.z, { x: 0, y: 1, z: 0 }, 26, [1, 0.8, 0.45], 7); this.flecken.setze(FLECK.glas, q.x, this._boden(q.x, q.z) + 0.015, q.z, 0.8, [1, 1, 1], 0.9, 0, 0, -1, Infinity); if (c.klirr) c.klirr(q.x, q.z); }
      if (K.flacker > 0) { K.flacker -= dt; this._kugel(K, K.flacker > 0 ? !K.hin && Math.sin(K.flacker * 47) + Math.sin(K.flacker * 83) > 0 : K.an && !K.hin); }
    }
    for (let i = this.glut.length - 1; i >= 0; i--) { const g = this.glut[i]; if ((g.t -= dt) <= 0) { this.glut.splice(i, 1); continue; } if (Math.random() < dt * 2.2 * g.t / 7) this._puff(g.x + Z() * 0.1, g.y, g.z + Z() * 0.1, 0, 0.7, 0, 0.07, 0.36, 1.6, WOLKE, [0.3, 0.27, 0.3], 0.34); if (Math.random() < dt * g.t * 0.5) this._puff(g.x, g.y, g.z, Z() * 0.6, 0.3, Z() * 0.6, 0.026, 0.016, 0.6, TROPFEN, [1.9, 0.75, 0.15], 1, 10); }
    // a lock under heat drips and smokes
    for (const D of this.schloss || (this.schloss = this.dinge.filter((q) => q.o.A.schmilzt))) { const o = D.o; if (o.stufe === 2 || !(o.schmelz > 25)) continue; const k = o.schmelz / 100, x = o.x + Math.sin(o.a) * 0.12, z = o.z + Math.cos(o.a) * 0.12; if (Math.random() < dt * 22 * k) this._puff(x + Z() * 0.16, o.y + 1.12, z + Z() * 0.16, Math.sin(o.a) * 0.5 + Z() * 0.5, Math.random() * 0.8, Math.cos(o.a) * 0.5 + Z() * 0.5, 0.034, 0.02, 0.55, TROPFEN, [2, 0.8, 0.15], 1, 10); if (Math.random() < dt * 7 * k) this._puff(x, o.y + 1.3, z, 0, 0.8, 0, 0.08, 0.5, 1.7, WOLKE, [0.24, 0.22, 0.26], 0.42); }
    // parked cars with the alarm on: all four indicators
    for (const q of this.d.bruch.autos) if (q.alarm > 0 && Math.floor(q.alarm * 2.6 + 0.02) !== Math.floor((q.alarm + dt) * 2.6 + 0.02)) for (const u of [-2.62, 2.62]) for (const v of [-0.62, 0.62]) this._puff(q.x + u * Math.cos(q.a) + v * Math.sin(q.a), 0.68, q.z - u * Math.sin(q.a) + v * Math.cos(q.a), 0, 0, 0, 0.1, 0.2, 0.2, SCHAUM, [2.4, 1.15, 0.2], 0.95);
    // newspapers: lie, are picked up by a gust, tumble on
    for (let i = 0; i < this.zeitungen.length; i++) {
      const z = this.zeitungen[i], an = i < this.G.zeitungen && !(H.x === 0 && H.z === 0); if (z.an !== an) { z.an = an; this.fest.setVisibleAt(z.id, an); } if (!an) continue;
      if (Math.hypot(z.p.x - H.x, z.p.z - H.z) > 32 || z.p.y < -5) { const m = mitte(H.z), a = Math.random(); z.p.set(m + Z() * 9, 0.03 + (a < 0.5 ? 0 : 1.5), H.z + Z() * 50); z.p.y += this._boden(z.p.x, z.p.z); z.v.set(0, 0, 0); }
      const b = this._boden(z.p.x, z.p.z) + 0.025, luft = z.p.y > b + 0.01, zug = Math.max(0, W.boe - 0.55 - 0.1 * Math.sin(z.z)); if (!luft && !zug) continue;
      if (!luft && Math.random() < dt * 2.5) { z.v.y = 0.8 + 2.4 * Math.random() * W.boe; z.ax.set(Z(), Z() * 0.6, Z()).normalize(); }
      const f = luft ? 1 : zug * 0.8; z.v.x += (W.x * 1.1 * f - z.v.x) * dt * 1.7; z.v.z += (W.z * 1.1 * f + Math.sin(this.zeit * 1.3 + z.z) * 0.6 * f - z.v.z) * dt * 1.7; z.v.y += (-2.1 + W.boe * 1.7 + Math.sin(this.zeit * 2.3 + z.z) * 0.7) * dt; z.v.y *= Math.exp(-0.6 * dt); z.p.addScaledVector(z.v, dt);
      if (z.p.y <= b) { z.p.y = b; z.v.y = Math.max(0, z.v.y); z.q.slerp(_q.setFromAxisAngle(_v.set(0, 1, 0), z.z), Math.min(1, dt * 9)); } else z.q.premultiply(_q.setFromAxisAngle(z.ax, (1.2 + W.boe * 3) * dt));
      if (Math.abs(z.p.x - mitte(z.p.z)) > 11.2 && z.p.z > -30 && z.p.x < 0) z.v.x = Math.abs(z.v.x);
      this.fest.setMatrixAt(z.id, _m.compose(z.p, z.q, _s));
    }
  }
  get G() { return GRENZEN[this.d.stufe ? this.d.stufe() : 'hoch'] || GRENZEN.mittel; }
  _teil(t) {   // geometry round its own middle, with half edges
    const g = t.f.geometrie(), b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), h = b.getSize(new THREE.Vector3()).multiplyScalar(0.5);
    g.translate(-c.x, -c.y, -c.z); return { ...t, g, c, h, f: null };
  }
  _form(o) {
    const opt = o.art === 'schaufenster' || o.art === 'holztuer' || o.art === 'metalltuer' ? { w: o.w, h: o.h, felder: o.felder, farbe: o.farbe } : {}, nr = o.art + JSON.stringify(opt); o.formNr = nr;
    if (this.formen.has(nr)) return;
    const teile = bauBruch(o.art, opt).map((t) => this._teil(t));
    for (const t of teile) t.fliegt = t.n === 'mastdunkel' || t.n === 'mastkrumm' || (!t.still && !!t.da && !t.da.includes('t'));
    const Z0 = ZUSTAND(o.art), pose = (t, c) => (Array.isArray(t.s) ? (c === 's' ? t.s : null) : t.s && t.s[c]);
    const lege = (t, st) => { const g = t.g.clone(); const S = pose(t, st); if (S) g.applyMatrix4(_m.compose(_v.set(t.c.x + S[0], t.c.y + S[1], t.c.z + S[2]), _q.setFromEuler(_e.set(S[3], S[4], S[5])), _s)); else g.translate(t.c.x, t.c.y, t.c.z); return g; };
    const zu = (L, st) => (L.length ? mergeGeometries(L.map((t) => lege(t, st))) : null);
    const zustand = [...Z0].map((st) => { const D = teile.filter((t) => t.da.includes(st)); return { fest: zu(D.filter((t) => !t.glas), st), glas: zu(D.filter((t) => t.glas), st) }; });
    const leer = () => { const g = teile.find((t) => !t.glas).g.clone(); g.scale(0, 0, 0); return g; };   // a state with nothing standing
    for (const z of zustand) if (!z.fest) z.fest = leer();
    const mastDunkel = teile.find((t) => t.n === 'mastdunkel');
    const dunkel = mastDunkel ? zu([...teile.filter((t) => t.da.includes('h') && t.n !== 'mast'), mastDunkel], 'h') : o.art === 'automat' ? zu(teile.filter((t) => t.da.includes('h') && t.n !== 'licht' && !t.glas), 'h') : null;   // without power
    this.formen.set(nr, { teile, zustand, dunkel });
  }

  _wolke(scene) {
    const n = GRENZEN.hoch.puffs, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.pOrt = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.pFarbe = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.pArt = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    for (const [k, a] of [['aOrt', this.pOrt], ['aFarbe', this.pFarbe], ['aArt', this.pArt]]) { a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
    g.instanceCount = 0; this.puff = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: PUFF_V, fragmentShader: PUFF_F, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor /* dense clouds wipe the ink (bild.js) */ })); this.puff.name = 'bruch_puff'; this.puff.frustumCulled = false; this.puff.renderOrder = 4; this.puff.visible = false; scene.add(this.puff);
    this.puffs = Array.from({ length: n }, () => ({ t: 1, d: 0 })); this.pn = 0; this.lebend = 0;
  }
  // art: WOLKE, TROPFEN, FLAMME, BOGEN, SCHAUM
  _puff(x, y, z, vx, vy, vz, r0, r1, d, art, c, a, schwere = 0) {
    const P = this.puffs[this.pn]; this.pn = (this.pn + 1) % this.G.puffs;
    P.x = x; P.y = y; P.z = z; P.vx = vx; P.vy = vy; P.vz = vz; P.r0 = r0; P.r1 = r1; P.t = 0; P.d = d; P.art = art; P.c = c; P.a = a; P.g = schwere; P.w = Math.random() * 6.28;
  }
  _wasser(scene) {
    const g = new THREE.CylinderGeometry(1, 1, 2.7, 14, 14, true).translate(0, 1.35, 0), kreis = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), u = () => ({ uZeit: { value: 0 }, uStark: { value: 0 }, uTief: { value: 1 }, uStrom: { value: 0 }, uBogen: { value: 0 }, uWind: { value: new THREE.Vector2() } });
    const q0 = new THREE.PlaneGeometry(2, 2), viele = new THREE.InstancedBufferGeometry(); viele.index = q0.index; viele.setAttribute('position', q0.attributes.position); viele.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(GRENZEN.hoch.strahl * 4).map(() => Math.random()), 4));
    this.gischt = viele; const M = (U, v, f, x = {}) => new THREE.ShaderMaterial({ uniforms: U, vertexShader: v, fragmentShader: f, transparent: true, depthWrite: false, ...x });
    this.quellen = Array.from({ length: BRUCH.wasser.max }, () => {
      const U = u(), st = new THREE.Mesh(g, M(U, STRAHL_V, STRAHL_F)), gi = new THREE.Mesh(viele, M(U, GISCHT_V, GISCHT_F)), bo = new THREE.Mesh(q0, M(U, BOGEN_V, BOGEN_F, { blending: THREE.AdditiveBlending }));
      const la = new THREE.Mesh(kreis, M(U, LACHE_V, LACHE_F, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }));
      for (const m of [st, gi, bo, la]) { m.frustumCulled = m === la; m.visible = false; scene.add(m); } st.renderOrder = gi.renderOrder = 3; bo.renderOrder = 4; st.name = 'bruch_strahl'; gi.name = 'bruch_gischt';
      gi.onBeforeRender = (_a, _b, cam) => { cam.getWorldDirection(_v); this.blickX = _v.x; this.blickZ = _v.z; };
      return { st, gi, bo, la, U, w: null, uhr: 0, neb: 0 };
    });
  }

  _gestalt(D) { this.fest.setGeometryIdAt(D.i, ((D.fern && D.voll.userData.grob) || D.voll).nr); }
  _stelle(D, st) {   // state picture of one thing
    const z = D.F.zustand[st]; D.voll = st === 0 && D.dunkel && D.F.dunkel ? D.F.dunkel : z.fest; this._gestalt(D);
    if (D.g >= 0) { this.glas.setVisibleAt(D.g, !!z.glas); if (z.glas) this.glas.setGeometryIdAt(D.g, z.glas.nr); }
  }
  _hol(art) {   // pool empty or level limit reached: the oldest piece gives way (never a fallen lamp or something to pick up)
    const V = this.vorrat[art]; let n = 0, alt = -1; for (let i = 0; i < this.lose.length; i++) if (this.lose[i].art === art && !this.lose[i].bleibt) { n++; if (alt < 0) alt = i; }
    if (V.length && n < (art === 'fest' ? this.G.stuecke : SCHERBEN)) return V.pop(); if (alt < 0) return V.pop() || null; const s = this.lose.splice(alt, 1)[0]; this._frei(s, false); return s;
  }
  // big pieces of rubble stay where the thing stood; the oldest go when there are too many
  _bleibt(s) { s.bleibt = true; s.dauer = Infinity; if (s.k) s.k.rest = Infinity; this.reste.push(s); while (this.reste.length > this.G.reste) { const a = this.reste.shift(); a.bleibt = false; a.dauer = a.t + 1; } }
  _frei(s, zurueck = true) { const i = this.reste.indexOf(s); if (i >= 0) this.reste.splice(i, 1); s.m.setVisibleAt(s.id, false); if (s.k) { s.k.rest = Math.min(s.k.rest, 0.01); s.k = null; } if (zurueck) this.vorrat[s.art].push(s); }

  // one prepared piece starts to fly. ort/dreh: world pose, v/w: speed and spin
  _stueck(t, ort, dreh, v, w, boden, physik, dauer = DAUER, rund = null, o = null) {
    const s = this._hol(t.glas ? 'glas' : 'fest'); if (!s) return null;
    s.m.setGeometryIdAt(s.id, t.g.nr); s.p.copy(ort); s.q.copy(dreh); s.v.copy(v); s.w.copy(w); s.t = 0; s.dauer = dauer * (0.75 + Math.random() * 0.5); s.h = Math.max(0.02, Math.min(t.h.x, t.h.y, t.h.z)); s.boden = boden; s.ruht = s.bleibt = s.fremd = false; s.k = null; s.schwer = t.masse > 25 ? t.masse : 0; s.klirrt = null; s.masse = t.masse; const [prall, reib, roll] = o || (t.masse < 1.5 ? [0.52, 0.45, 0.12] : t.masse < 8 ? [0.36, 0.5, 0.2] : t.masse < 25 ? [0.18, 0.42, 0.3] : [0.05, 0.26, 0.5]); s.prall = prall; s.reib = reib;   // light things hop several times, heavy ones land and slide
    if (physik && physik.teile.length < this.G.koerper) { s.k = physik.teil(rund ? t.h.x : t.h.x * 0.92, rund ? t.h.y : t.h.y * 0.92, t.h.z * 0.92, ort.x, ort.y, ort.z, dreh, v, w, Math.max(0.6, t.masse), s.dauer, rund, { prall, reib, roll, fall: 1.35 }); s.k.bruch = true; }
    s.m.setMatrixAt(s.id, _m.compose(s.p, s.q, _s)); s.m.setVisibleAt(s.id, true); this.lose.push(s); return s;
  }
  _boden(x, z) { return Math.abs(x - mitte(z)) < 6 || (z < -34 && z > -46) ? 0 : BORD; }

  // splinters, sparks and dust of the materials a thing is made of. viel 0..1
  _stoffe(o, d, kraft, viel, c, nur = null, x = o.x, y = o.y + o.h * 0.5, z = o.z, klein = 1) {
    const f = Math.min(1, this.G.splitter / 1500 * 1.4), b = this._boden(o.x, o.z), hy = Math.min(o.h * 0.45, 1) * klein;
    for (const n of nur || o.A.stoffe) {
      const S = STOFFE[n], anteil = n === 'holz' && o.art === 'holztuer' ? this.G.holz / 20 : f;
      this.splitter.wirf(n, x, y, z, o.w * 0.45 * klein, hy, o.d * 0.4 * klein, o.a, d, kraft, viel, b, anteil);
      if (S.funken) c.funken(x, y, z, d, Math.ceil(S.funken[0] * viel), S.funken[1], S.funken[2]);
      if (S.staub) { const [m, farbe, a, r] = S.staub; for (let i = 0; i < m * viel; i++) this._puff(x + Z() * o.w * klein, y - hy * 0.6 + Math.random() * hy, z + Z() * o.w * klein, d.x * 0.8 + Z(), 0.3 + Math.random() * 0.4, d.z * 0.8 + Z(), r * 0.4, r * 1.6, 0.7 + Math.random() * 0.5, WOLKE, farbe, a); }
    }
  }
  // a rule event (bruch.js); c: { held, physik, funken(x, y, z, dir, n, colour, speed), aufprall(masse, x, y, z) }
  ereignis(e, c) {
    const o = e.o;
    if (e.typ === 'neu') {
      for (const s of this.lose.splice(0)) this._frei(s); for (const D of this.dinge) { D.dunkel = false; D.ruck = 0; D.flacker = 0; this.fest.setMatrixAt(D.i, D.m); if (D.g >= 0) this.glas.setMatrixAt(D.g, D.m); this._stelle(D, 0); if (D.o.licht !== undefined) this.d.lichtAn(D.o.licht, true); }
      for (const q of this.quellen) this._zu(q); this.masten.length = this.katzen.length = this.spritzt.length = this.reste.length = this.glut.length = 0; for (const K of this.kugeln) { K.an = true; K.flacker = 0; K.platzt = 0; K.hin = false; this._kugel(K, true); } for (const P of this.puffs) P.d = 0; this.splitter.leeren(); this.flecken.leeren(); return;
    }
    if (e.typ === 'licht') { const D = this.dinge[o.id]; if (!e.an && o.stufe < 2) { D.flacker = 0.9; D.dunkel = true; return; } D.dunkel = !e.an; D.flacker = 0; if (o.stufe < 2) this._stelle(D, o.bild); if (o.licht !== undefined) this.d.lichtAn(o.licht, e.an); return; }
    if (e.typ === 'wolke') return this._wolkeAn(e.w);
    if (e.typ === 'spur') return this._spur(e, c);
    if (e.typ === 'unterStrom') { if (e.wort !== false) this.wort.zeige('ZAP', e.w.x + (c.held.x - e.w.x) * 0.2, e.w.y + 1.7, e.w.z + (c.held.z - e.w.z) * 0.2, 0.8); return; }
    if (e.typ === 'ueberladen') { this.wort.pause = 0; this.wort.zeige('ZAP', e.g.k.x, e.g.k.y + e.g.a.h * 0.8, e.g.k.z, 1.5); for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, r = e.g.a.r * (0.7 + Math.random() * 0.5); this._puff(e.g.k.x + Math.cos(a) * r, e.g.k.y + Math.random() * e.g.a.h, e.g.k.z + Math.sin(a) * r, 0, 0.5, 0, 0.35 + Math.random() * 0.4, 0.6, 0.12 + Math.random() * 0.7, BOGEN, BLAU, 1); } c.funken(e.g.k.x, e.g.k.y + 2, e.g.k.z, { x: 0, y: 1, z: 0 }, 60, [0.5, 0.8, 1], 11); return; }
    if (e.typ === 'kugel') { const K = this.kugeln[e.q.i]; K.an = e.an; K.flacker = e.an ? 0.4 : 0.9 + Math.random() * 0.5; if (e.q.hin) { K.platzt = 0.25 + Math.random() * 0.5; } return; }
    if (e.typ === 'einschlag') { const b = this._boden(e.x, e.z); if (e.y - b < 1.3) this.flecken.setze(FLECK.boden, e.x, b + 0.011, e.z, 0.9 + e.stark, [0, 0, 0], 0.9, 0, 0, -1, Infinity); return; }
    if (e.typ === 'mastLiegt') return this._mastLiegt(e, c);
    if (e.typ === 'gratis') { this._dose(o, this._sorte(), c); this.dinge[o.id].ruck = 0.25; return; }
    if (e.typ === 'ausgerutscht') { this._saft(e.x, e.z, e.farbe, c); return; }
    if (e.typ === 'gegessen') { this.splitter.wirf('saft', e.x, e.y + 0.3, e.z, 0.05, 0.05, 0.05, 0, { x: 0, y: 1, z: 0 }, 1, 0.5, this._boden(e.x, e.z)); return; }
    if (e.typ !== 'bild') return;
    const D = this.dinge[o.id], Z0 = ZUSTAND(o.art), viel = e.ganz ? 1 : 0.35; this._stelle(D, e.neu); D.ruck = e.ganz ? 0 : 0.28;
    if (e.neu <= e.alt) return;
    if (e.ganz) this.flecken.weg(o.id);
    const alt = Z0[e.alt], neu = Z0[e.neu], weg = D.F.teile.filter((t) => t.da.includes(alt) && !t.da.includes(neu) && !t.still);
    const hart = { knall: 7, axt: 4.2, robot: 5, sprung: 5, stoss: 5, schuss: 2.4, hitze: 1.5, feuer: 0.8 }[e.quelle] || 3, b = this._boden(o.x, o.z);
    if (o.art === 'laterne') { if (e.ganz) this._mast(D, o, e, c); }
    else {
      weg.sort((x, y) => y.masse - x.masse); const nah = c.physik && Math.hypot(o.x - c.held.x, o.z - c.held.z) < NAH; let n = 0, glas = 0, rest = 0;
      _r.setFromRotationMatrix(D.m);
      for (const t of weg) {
        if (t.glas && ++glas > this.G.scherben) continue;
        const ort = _p.copy(t.c).applyMatrix4(D.m), leicht = 1 / (1 + t.masse * 0.05), k = hart * leicht * (0.35 + 1.3 * Math.random() ** 1.5), blatt = o.art === 'metalltuer' && t.masse > 25;
        const v = new THREE.Vector3(e.d.x * k + Z() * 2.2 * leicht, Math.max(0, e.d.y * k) + (1 + Math.random() * 2.4) * leicht * (blatt ? 0.2 : 1), e.d.z * k + Z() * 2.2 * leicht);
        if (t.glas && o.art === 'schaufenster' && Math.random() < 0.45) { v.x = -e.d.x * k * 0.55 + Z() * 1.5; v.z = -e.d.z * k * 0.55 + Z() * 1.5; }   // part of the pane drops back onto the pavement
        if (o.art === 'hydrant') { v.y += 5 + Math.random() * 4; if (t.n === 'kappe') { v.y = 17; v.x = Z() * 5; v.z = Z() * 5; } }   // the cap shoots sky-high
        const w = new THREE.Vector3(Z(), Z(), Z()).multiplyScalar(blatt ? 0.6 : (4 + 26 * Math.random() ** 2) * leicht), koerper = nah && t.masse >= 1 && n < 16; if (koerper) n++;
        const s = this._stueck(t, ort, _r, v, w, this._boden(ort.x, ort.z), koerper ? c.physik : null);
        if (s && t.masse > 3 && o.art !== 'loescher' && ++rest <= 4) this._bleibt(s);
        if (s && s.k) { s.k.von = o.art; s.k.vonId = o.id; if (blatt) { const f = _v.set(0, 0, 1).applyQuaternion(_r), sg = f.x * e.d.x + f.z * e.d.z < 0 ? -1 : 1; c.physik.stupse(s.k, f.x * sg * 1.6, 0, f.z * sg * 1.6, f.z * sg * 1.5, 0, -f.x * sg * 1.5); } }
        if (s && o.art === 'loescher' && t.n === 'loescher') { s.fremd = true; s.dauer = 14; if (s.k) { s.k.rest = 0; s.k = null; } this.rakete = s; s.p.y = o.y + 0.6; }
      }
    }
    this._stoffe(o, e.d, hart * 0.6, viel, c, o.art === 'laterne' ? ['metall'] : null);   // its glass breaks when it lands
    if (!e.ganz) return;
    const y = o.y + o.h * 0.6;
    if (o.art === 'schaufenster') { this.splitter.wirf('ware', o.x - Math.sin(o.a) * 0.6, o.y + 0.5, o.z - Math.cos(o.a) * 0.6, o.w * 0.42, 0.25, 0.2, o.a, e.d, hart * 0.3, 1, b + 0.4); this.splitter.wirf('glas', o.x, o.y + o.h * 0.6, o.z, o.w * 0.45, o.h * 0.3, 0.05, o.a, { x: -e.d.x, y: 0.1, z: -e.d.z }, hart * 0.35, 0.7, b, this.G.splitter / 1500); this.flecken.setze(FLECK.glas, o.x + Math.sin(o.a) * 0.9, b + 0.015, o.z + Math.cos(o.a) * 0.9, 1.5, [1, 1, 1], 0.9, 0, 0, -1, Infinity); if (e.quelle === 'sprung' || e.quelle === 'robot') this.wort.zeige('CRASH', o.x, y + 0.5, o.z, 1); }
    else if (o.art === 'marktstand') this._obst(o, e, hart, c, D);
    else if (o.art === 'automat') { const n = this.G.koerper > 30 ? 6 : 4; for (let i = 0; i < n; i++) this._dose(o, this._sorte(), c, i); for (let i = 0; i < 9; i++) this._puff(o.x + Math.sin(o.a) * 0.4, o.y + 0.6 + Math.random(), o.z + Math.cos(o.a) * 0.4, Math.sin(o.a) * 3 + Z() * 2, 1 + Math.random() * 2, Math.cos(o.a) * 3 + Z() * 2, 0.07, 0.05, 0.7, TROPFEN, [1, 0.86, 0.95], 0.9, 11); }
    else if (o.art === 'metalltuer') {   // the edges of the frame go on glowing, molten metal sprays
      const x = o.x + Math.sin(o.a) * 0.08, z = o.z + Math.cos(o.a) * 0.08, q = Math.cos(o.a), p = -Math.sin(o.a); this.splitter.wirf('glut', x, o.y + 1.2, z, 0.5, 0.3, 0.05, o.a, { x: Math.sin(o.a) * 0.6, y: 0.5, z: Math.cos(o.a) * 0.6 }, 3, 1, b);
      for (const [u, h, r] of [[-0.86, 0.45, 0.17], [-0.86, 1.95, 0.2], [0.86, 1.15, 0.26]]) this.glut.push({ x: x + q * u, y: o.y + h, z: z + p * u, t: 7 }), this.flecken.setze(FLECK.glut, x + q * u + Math.sin(o.a) * 0.05, o.y + h, z + p * u + Math.cos(o.a) * 0.05, r, [1, 1, 1], 0.95, Math.sin(o.a), Math.cos(o.a), -1, 7);
    }
    else if (o.art === 'stromkasten') { this.flecken.setze(FLECK.russ, o.x + Math.sin(o.a) * 0.75, b + 0.012, o.z + Math.cos(o.a) * 0.75, 1.15, [0.03, 0.03, 0.05], 0.85, 0, 0, -1, Infinity);  for (let i = 0; i < 6; i++) this._puff(o.x + Math.sin(o.a) * 0.4 + Z() * 0.5, y - 0.3 + Z() * 0.6, o.z + Math.cos(o.a) * 0.4, Math.sin(o.a) * 2.4 + Z(), 0.8 + Math.random(), Math.cos(o.a) * 2.4 + Z(), 0.2, 0.8, 1.4 + Math.random(), WOLKE, [0.15, 0.14, 0.18], 0.6); }
    else if (o.art === 'hydrant') { for (let i = 0; i < 12; i++) this._puff(o.x, o.y + 0.4, o.z, Z() * 5, 2 + Math.random() * 5, Z() * 5, 0.12, 0.4, 0.7, SCHAUM, [0.93, 1, 1], 0.95, 9); }
  }
  // bullet holes, star cracks, dents, axe cuts
  _spur(e, c) {
    const o = e.o, axt = e.art === 'axt', nx = Math.sin(o.a), nz = Math.cos(o.a), S = o.A.stoffe[0], s = (e.x - o.x) * nx + (e.z - o.z) * nz >= 0 ? 1 : -1, flach = o.art === 'holztuer' || o.art === 'metalltuer' || o.art === 'schaufenster' || (o.art === 'automat' && s > 0) || (o.art === 'stromkasten' && s > 0), v = o.art === 'schaufenster' ? 0.02 : 0.03;
    if (flach) { const tief = ((e.x - o.x) * nx + (e.z - o.z) * nz) * s, k = o.d * 0.5 + v - tief, art = S === 'glas' ? FLECK.riss : S === 'holz' ? FLECK.loch : FLECK.delle, r = S === 'glas' ? 0.2 + Math.random() * 0.22 : S === 'holz' ? (axt ? 0.2 : 0.06 + Math.random() * 0.03) : axt ? 0.2 : 0.055; this.flecken.setze(art, e.x + nx * s * k, e.y, e.z + nz * s * k, r, [1, 1, 1], 1, nx * s, nz * s, o.id); }
    const d = { x: nx * s, y: 0.3, z: nz * s }, viel = axt ? 0.3 : 0.12; this._stoffe(o, d, 1.6, viel, c, [S], e.x + d.x * 0.05, e.y, e.z + d.z * 0.05, 0.06);
  }
  _mast(D, o, e, c) {
    const T = (n) => D.F.teile.find((q) => q.n === n), t = T('mastdunkel'), krumm = T('mastkrumm') || t, hell = T('mast'); if (!e) return;
    const s = this._stueck({ ...t, glas: false, g: hell.g }, _p.copy(t.c).applyMatrix4(D.m), _q.identity(), _v.set(0, 0, 0), _o.set(0, 0, 0), o.y, null, 60); if (!s) return;
    const l = Math.hypot(e.d.x, e.d.z) || 1; s.ruht = s.bleibt = s.fremd = true; s.dauer = Infinity; this.masten.push({ s, o, t: 0, warte: BRUCH.mast.flackert, c: t.c, ck: krumm.c, dx: e.d.x / l, dz: e.d.z / l, hell: hell.g, g: t.g, krumm: krumm.g });
  }
  _mastLiegt(e, c) {
    const M = this.masten.find((m) => m.o === e.o); if (M) { M.t = 1; M.liegt = true; }
    const M0 = M || { dx: 0, dz: 0 }, b = this._boden(e.x, e.z), d = M ? { x: M.dx, y: 0.6, z: M.dz } : { x: 0, y: 1, z: 0 }; this.splitter.wirf('glas', e.x, b + 0.3, e.z, 0.3, 0.2, 0.3, 0, d, 3, 0.6, b, this.G.splitter / 1500); c.funken(e.x, b + 0.2, e.z, { x: 0, y: 1, z: 0 }, 40, [1, 0.8, 0.45], 9);
    this.splitter.wirf('beton', e.x, b + 0.1, e.z, 0.5, 0.05, 0.5, 0, d, 2, 1, b); for (let i = 0; i < 4; i++) this._puff(e.x + Z(), b + 0.2, e.z + Z(), Z() * 2, 0.4, Z() * 2, 0.2, 0.7, 0.8, WOLKE, STOFFE.beton.staub[1], 0.4); if (e.n) this.wort.zeige('BOOM', e.x, b + 1.5, e.z, 0.6 + 0.3 * e.n); this.flecken.setze(FLECK.boden, e.x, b + 0.011, e.z, 1.25, [0, 0, 0], 0.9, 0, 0, -1, Infinity); this.flecken.setze(FLECK.glas, e.x + M0.dx * 0.5, b + 0.015, e.z + M0.dz * 0.5, 0.8, [1, 1, 1], 0.95, 0, 0, -1, Infinity);
  }
  _saft(x, z, farbe, c) { const F = new THREE.Color(farbe), b = this._boden(x, z); this.splitter.wirf('saft', x, b + 0.08, z, 0.06, 0.03, 0.06, 0, { x: 0, y: 0.6, z: 0 }, 1.6, 0.8, b, 1, F); this.flecken.setze(FLECK.saft, x, b + 0.014, z, 0.2 + Math.random() * 0.14, [F.r, F.g, F.b], 0.92); }
  // the fruit rolls away over the street
  _obst(o, e, hart, c, D) {
    const n = this.G.obst, nah = Math.hypot(o.x - c.held.x, o.z - c.held.z) < NAH;
    for (let i = 0; i < n; i++) {
      const j = i % 7 === 3 ? 3 : i % 3, t = this.klein.obst[j], [, , saft, r] = OBST[j]; _p.set((Math.random() - 0.5) * 2, 1 + Math.random() * 0.3, 0.2 + Math.random() * 0.4).applyMatrix4(D.m);
      const v = new THREE.Vector3(0, 0, 0), wu = 0.25 + 1.9 * Math.random() ** 1.6; v.set((e.d.x * hart * 0.5 + Math.sin(o.a) * 2.4) * wu + Z() * 3.4, 1 + Math.random() * 3 * wu, (e.d.z * hart * 0.5 + Math.cos(o.a) * 2.4) * wu + Z() * 3.4); const s = this._stueck({ ...t, masse: j === 3 ? 2.6 : 0.5 + Math.random() * 0.4 }, _p, _q.setFromEuler(_e.set(Z() * 6, Z() * 6, 0)), v, _o.set(v.z * 8, 0, -v.x * 8), this._boden(_p.x, _p.z), nah ? c.physik : null, 22, 'kugel', j === 3 ? [0.08, 0.6, 1.4] : j ? [0.5, 0.45, 0.5 + Math.random()] : [0.42, 0.5, 0.12 + Math.random() * 0.5]);
      if (s) { s.saft = saft; s.klirrt = 'obst'; s.sorte = j; if (s.k) s.k.frucht = saft; }
    }
  }
  _sorte() { let r = Math.random() * FIZZY.reduce((a, f) => a + f.oft, 0); return FIZZY.findIndex((f) => (r -= f.oft) < 0); }
  _dose(o, i, c, nr = 0) {
    const v = new THREE.Vector3(Math.sin(o.a), 0.5, Math.cos(o.a)).multiplyScalar(2 + Math.random() * 2.5); v.x += Z() * 2.4; v.z += Z() * 2.4;
    const s = this._stueck({ ...this.klein.dose[i], masse: 0.8 }, _p.set((nr % 4) * 0.2 - 0.3, 0.4 + (nr >> 2) * 0.4, 0.62).applyMatrix4(this.dinge[o.id].m), _q.setFromEuler(_e.set(Math.PI / 2, 0, Z() * 3)), v, _o.set(Z() * 4, Z() * 5, v.z > 0 ? 11 : -11), this._boden(o.x, o.z), c.physik, 40, 'zyl', [0.42, 0.34, 0.03]);
    if (s) { s.bleibt = true; if (s.k) s.k.dose = i; if (nr % 3 === 1) this.spritzt.push({ s, t: 1.6 }); } return s;
  }
  // a street bin loses its lid and its contents. fund: null | 'katze' | 'pizza'
  tonneAuf(k, fund, c) {
    let wu = 1; const P = c.physik, b = this._boden(k.x, k.z), q = _r.set(k.qx, k.qy, k.qz, k.qw), oben = _o.set(0, 0.42, 0).applyQuaternion(q), x = k.x + oben.x, y = Math.max(b + 0.2, k.y + oben.y), z = k.z + oben.z, los = (t, masse, hoch, dauer, rund) => this._stueck({ ...t, masse }, _p.set(x + Z() * 0.3, y + 0.15, z + Z() * 0.3), q, new THREE.Vector3(oben.x * 7 * (wu = 0.2 + 1.5 * Math.random()) + Z() * 4, (hoch + Math.random() * 2) * (0.45 + 0.55 * wu), oben.z * 7 * wu + Z() * 4), new THREE.Vector3(Z() * 14, Z() * 9, Z() * 14), b, P, dauer, rund);
    los(this.klein.deckel, 3, 5, 14); los(this.klein.sack, 2, 2, 14, 'kugel'); los(this.klein.zeitung, 0.6, 3, 14); for (let i = 0; i < 3; i++) los(this.klein.leer, 0.6, 2.5, 12, 'zyl');
    this.splitter.wirf('papier', x, y + 0.2, z, 0.2, 0.1, 0.2, 0, { x: oben.x * 2, y: 0.6, z: oben.z * 2 }, 3, 1, b, this.G.splitter > 300 ? 1 : 0.4);
    if (fund === 'pizza') { const s = los(this.klein.pizza, 1.5, 3, 60); if (s) { s.bleibt = true; if (s.k) s.k.pizza = true; } }
    if (fund === 'katze') { const s = this._stueck(this.klein.katze, _p.set(x, y + 0.2, z), _q.identity(), _v.set(0, 0, 0), _e, b, null, 60); if (s) { s.fremd = s.bleibt = true; const l = Math.hypot(x - c.held.x, z - c.held.z) || 1; this.katzen.push({ s, x, y, z, a: Math.atan2((x - c.held.x) / l, (z - c.held.z) / l) + (Math.random() < 0.5 ? -1 : 1) * (0.9 + Math.random() * 0.6), t: 0, vy: 4.6, b }); } }
  }
  _wolkeAn(w) {
    const G = this.G; this.sicht = (this.sicht || []).filter((q) => q.t > 0); if (this.sicht.length >= G.wolken) return; this.sicht.push(w);
    if (w.art === 'dampf') { for (let i = 0, n = 0.066 * G.puffs; i < n; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * w.r * 0.78, h = Math.random(); this._puff(w.x + Math.cos(a) * r * 0.35, w.y - 0.8 + h * 0.8, w.z + Math.sin(a) * r * 0.35, Math.cos(a) * r * 0.75, 0.5 + h * 1.1, Math.sin(a) * r * 0.75, 0.4, 0.9 + Math.random() * 1.1, w.t * (0.6 + Math.random() * 0.4), WOLKE, [0.86, 0.93, 0.97], 0.52, -0.05); } return; }
    // powder: a hard jet near the ground that curls up and drifts with the wind
    const gross = w.art === 'pulver', n = (gross ? 0.17 : 0.035) * G.puffs, b = this._boden(w.x, w.z), q = this.d.bruch.fluege[0], rx = q ? Math.cos(q.a) : 0, rz = q ? Math.sin(q.a) : 0;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * w.r * 0.8, h = Math.random() ** 1.6, u = Math.random(); this._puff(w.x - rx * 1.4, b + 0.25 + h * 0.6, w.z - rz * 1.4, rx * 3.2 * (1 - h) + Math.cos(a) * r * 1.3, h * 2.1, rz * 3.2 * (1 - h) + Math.sin(a) * r * 1.3, 0.25, 0.6 + u * u * (gross ? 2 : 1.1), w.t * (0.72 + Math.random() * 0.28), WOLKE, u > 0.5 ? [0.97, 0.95, 0.9] : [0.86, 0.86, 0.9], gross ? 0.92 : 0.8, -0.02); }
    this.flecken.setze(FLECK.pulver, w.x, b + 0.013, w.z, w.r * 0.62, [0.93, 0.92, 0.88], gross ? 0.75 : 0.5);
  }
  _zu(q) { q.w = null; q.st.visible = q.gi.visible = q.bo.visible = q.la.visible = false; }

  schritt(dt, c) {
    this.zeit += dt; this.wind = wind(this.zeit); const g = this.G; this.splitter.max = g.splitter; this.splitter.je = g.jeBruch; this.splitter.lebt = g.lebt; const B = this.d.bruch, S = BRUCH, H = c.held;
    for (const D of this.dinge) {
      if (D.flacker > 0) { D.flacker -= dt; const an = D.flacker > 0 && Math.sin(D.flacker * 47) + Math.sin(D.flacker * 83) > 0.2; if (D.an !== an) { D.an = an; if (D.o.licht !== undefined) this.d.lichtAn(D.o.licht, an); if (D.o.stufe < 2) { D.dunkel = !an; this._stelle(D, D.o.bild); D.dunkel = true; } } }
      // shake of something that was hit but holds
      if (D.ruck > 0) { D.ruck = Math.max(0, D.ruck - dt); const k = Math.sin(D.ruck * 55) * D.ruck * 0.12; _w.makeRotationZ(k).premultiply(D.m); this.fest.setMatrixAt(D.i, _w); if (D.g >= 0) this.glas.setMatrixAt(D.g, _w); }
      // fire
      const o = D.o; if (o.brand > 0 && Math.hypot(o.x - H.x, o.z - H.z) < 60) { const k = Math.min(1, o.brand), h = o.stufe === 2 ? 0.5 : o.h; for (D.feuer = (D.feuer || 0) + dt * 60 * this.G.puffs / 360 * k; D.feuer >= 1; D.feuer--) { const u = Z() * o.w, y = Math.random() ** 1.5 * h * 0.8, r = 0.2 + Math.random() * 0.3, t = (Math.random() < 0.7 ? 0.55 : -0.2) * o.d; this._puff(o.x + u * Math.cos(o.a) + t * Math.sin(o.a), o.y + y + r, o.z - u * Math.sin(o.a) + t * Math.cos(o.a), Z() * 0.3, 1.1 + Math.random(), Z() * 0.3, r, r * 0.4, 0.45 + Math.random() * 0.3, FLAMME, [1, 1, 1], 0.95); if (Math.random() < 0.13) this._puff(o.x + u, o.y + h + 0.3, o.z, 0.3, 1.3, 0, 0.2, 0.8, 1.8, WOLKE, [0.17, 0.15, 0.19], 0.4); } }
    }
    // pieces
    for (let i = this.lose.length - 1; i >= 0; i--) {
      const s = this.lose[i]; s.t += dt;
      if (s.t >= s.dauer || (s.k && s.k.weg)) { this.lose.splice(i, 1); if (s.k && s.k.weg) s.k = null; this._frei(s); continue; }
      if (s.fremd) continue;
      const rest = s.dauer - s.t, gr = rest < 0.6 ? Math.max(0.01, rest / 0.6) : 1, vy = s.p.y;
      if (s.k) {
        if (!s.k.wach && gr === 1) { if (s.dauer === Infinity && s.t > 5) { s.k.rest = 0.01; s.k = null; s.ruht = s.liegt = true; } continue; } s.p.set(s.k.x, s.k.y, s.k.z); s.q.set(s.k.qx, s.k.qy, s.k.qz, s.k.qw);
        if (s.schwer && s.t > 0.25 && Math.abs(_v.set(0, 0, 1).applyQuaternion(s.q).y) > 0.94 && s.p.y < s.boden + 0.4) { c.aufprall(s.schwer, s.p.x, s.boden, s.p.z); if (s.schwer > 60) { this.wort.zeige('CLANK', s.p.x, s.boden + 1.6, s.p.z, 0.9); this.flecken.setze(FLECK.boden, s.p.x, s.boden + 0.011, s.p.z, 1.3, [0, 0, 0], 0.9, 0, 0, -1, Infinity); } s.schwer = 0; this.splitter.wirf('beton', s.p.x, s.boden + 0.08, s.p.z, 0.8, 0.03, 0.8, 0, { x: 0, y: 1, z: 0 }, 1.5, 1, s.boden); for (let j = 0; j < 5; j++) this._puff(s.p.x + Z() * 2, s.boden + 0.15, s.p.z + Z() * 2, Z() * 3, 0.3, Z() * 3, 0.2, 0.7, 0.9, WOLKE, STOFFE.beton.staub[1], 0.42); }
        if (s.klirrt === 'obst' && s.p.y < s.boden + 0.3 && s.t > 0.2) { s.klirrt = null; if (s.sorte === 3) { this._saft(s.p.x, s.p.z, s.saft, c); for (const h of this.klein.haelfte) this._stueck({ ...h, masse: 1 }, _p.copy(s.p), s.q, new THREE.Vector3(Z() * 4, 1.5, Z() * 4), new THREE.Vector3(Z() * 9, Z() * 9, Z() * 9), s.boden, c.physik, 16); this.lose.splice(this.lose.indexOf(s), 1); this._frei(s); continue; } if (Math.random() < 0.3) this._saft(s.p.x, s.p.z, s.saft, c); }
      } else if (!s.ruht) {
        s.v.y -= 14 * dt; s.p.addScaledVector(s.v, dt); const w = s.w.length(); if (w > 0.01) s.q.premultiply(_q.setFromAxisAngle(_v.copy(s.w).multiplyScalar(1 / w), w * dt));
        if (s.p.y < s.boden + s.h) { s.p.y = s.boden + s.h; if (s.v.y < (s.masse > 8 ? -2.2 : -0.7)) { if (s.art === 'glas' && s.v.y < -3) this.splitter.wirf('glas', s.p.x, s.p.y, s.p.z, 0.15, 0.02, 0.15, 0, { x: s.v.x * 0.2, y: 0.5, z: s.v.z * 0.2 }, 1.2, 0.09, s.boden); s.v.y *= -s.prall; s.v.x *= 1 - s.reib * 0.7; s.v.z *= 1 - s.reib * 0.7; s.w.multiplyScalar(0.6); }
          else if (s.masse > 8 && s.v.x * s.v.x + s.v.z * s.v.z > 0.05) { const l = Math.hypot(s.v.x, s.v.z), f = Math.max(0, 1 - 14 * s.reib * dt / l); s.v.y = 0; s.v.x *= f; s.v.z *= f; s.w.multiplyScalar(Math.exp(-9 * dt)); } else { s.ruht = true; if (s.art === 'glas') { s.q.setFromEuler(_e.set(-Math.PI / 2, 0, s.t * 9)); s.p.y = s.boden + 0.02 + (s.id % 7) * 0.002; } } }
      } else if (gr === 1 && s.liegt) continue;
      s.liegt = s.ruht; s.m.setMatrixAt(s.id, _m.compose(s.p, s.q, _v.setScalar(gr)));
    }
    // falling lamp posts: the lamp flickers, then the post turns about its foot, bends and stays there
    for (let i = this.masten.length - 1; i >= 0; i--) {
      const M = this.masten[i]; let ct = M.c;
      if (M.warte > 0) { M.warte -= dt; const an = Math.sin(this.zeit * 60) > 0; M.s.m.setGeometryIdAt(M.s.id, (an ? M.hell : M.g).nr); if (M.warte <= 0) M.s.m.setGeometryIdAt(M.s.id, M.g.nr); }
      else M.t = Math.min(1, M.t + dt / S.mast.fall);
      if (M.liegt) { M.s.m.setGeometryIdAt(M.s.id, M.krumm.nr); ct = M.ck; }
      const a = (Math.PI / 2 - 0.05) * (M.t < 1 ? M.t * M.t * M.t : 1); M.s.q.setFromAxisAngle(_v.set(M.dz, 0, -M.dx), a); _p.set(ct.x, ct.y - 0.75, ct.z).applyQuaternion(M.s.q); M.s.p.set(M.o.x + _p.x, M.o.y + 0.75 * (1 - 0.72 * M.t) + _p.y, M.o.z + _p.z);
      M.s.m.setMatrixAt(M.s.id, _m.compose(M.s.p, M.s.q, _s)); if (M.liegt) this.masten.splice(i, 1);
    }
    this._leben(dt, c); this._wehen(dt, c);
    this.splitter.schritt(dt, RISS, this.wind); this.flecken.schritt(dt); this.wort.schritt(dt); this._puffs(dt, c);
  }
  // water, cables, the flying extinguisher, spraying cans, the cat
  _leben(dt, c) {
    const W = this.wind, B = this.d.bruch, H = c.held, voll = this.G.puffs / 360, fern = (x, z) => Math.hypot(x - H.x, z - H.z) > 60;
    for (const q of this.quellen) if (q.w && !B.wasser.includes(q.w)) this._zu(q);
    for (const w of B.wasser) if (!this.quellen.some((q) => q.w === w)) { const q = this.quellen.find((x) => !x.w); if (q) { q.w = w; q.uhr = q.neb = 0; for (const m of [q.st, q.gi]) m.position.set(w.x, w.y + 0.12, w.z); q.bo.position.set(w.x, w.y + 2.1, w.z); q.la.position.set(w.x, this._boden(w.x, w.z) + 0.03, w.z); q.la.visible = true; } }
    this.gischt.instanceCount = this.G.strahl;
    for (const q of this.quellen) {
      const w = q.w; if (!w) continue; const U = q.U, y0 = this._boden(w.x, w.z), nah = !fern(w.x, w.z), h = w.druck, l = Math.hypot(this.blickX || 0, this.blickZ || 0) || 1;
      U.uZeit.value = this.zeit; U.uStark.value = h; U.uTief.value = w.druck; U.uStrom.value = w.strom ? 1 : 0; U.uWind.value.set(W.x * 0.5, W.z * 0.5); U.uBogen.value = Math.max(0, ((this.blickX || 0) * -0.848 + (this.blickZ || 0) * 0.53) / l - 0.55) / 0.45;
      q.la.scale.setScalar(Math.max(0.05, w.r * 1.3)); q.st.visible = w.druck > 0.02; q.gi.visible = w.druck > 0.02 && nah; q.bo.visible = q.gi.visible && this.G.strahl > 100 && U.uBogen.value > 0.02; q.st.scale.set(1, (0.15 + 0.85 * h) * (0.9 + 0.12 * Math.sin(this.zeit * 5.3) * Math.sin(this.zeit * 2.1 + 1)), 1);
      if (!nah) continue;
      if (w.druck > 0.02) for (q.uhr += dt * (20 + 10 * h) * voll; q.uhr >= 1; q.uhr--) {
        const a = Math.random() * 6.283, u = Math.random();
        if (u < 0.45) this._puff(w.x + Math.cos(a) * 0.12, w.y + 0.24, w.z + Math.sin(a) * 0.12, Math.cos(a) * 1.5, 1 + Math.random() * 1.6, Math.sin(a) * 1.5, 0.05, 0.13, 0.32, SCHAUM, [0.95, 1, 1], 0.9, 8);   // foam at the mouth
        else { const r = 0.4 + Math.random() * w.r * 0.8; this._puff(w.x + Math.cos(a) * r, y0 + 0.05, w.z + Math.sin(a) * r, 0, 0.8, 0, 0.03, 0.06 + Math.random() * 0.04, 0.2, SCHAUM, [0.85, 0.97, 1], 0.75, 6); }   // splashes in the puddle
      }
      if (w.strom) for (q.neb += dt * 13 * voll; q.neb >= 1; q.neb--) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * w.r; this._puff(w.x + Math.cos(a) * r, y0 + 0.2, w.z + Math.sin(a) * r, 0, 0.5, 0, 0.16 + Math.random() * 0.22, 0.3, 0.13, BOGEN, BLAU, 1); }
    }
    for (const K of B.kabel) {
      if (fern(K.x, K.z)) continue; const an = Math.sin(this.zeit * 3 + K.o.id) + Math.sin(this.zeit * 7.3) > -0.4;
      for (K.uhr = (K.uhr || 0) + dt * (an ? 15 : 2) * voll; K.uhr >= 1; K.uhr--) this._puff(K.x + Z() * 0.6, K.y + Z() * 0.6, K.z + Z() * 0.6, 0, 0, 0, 0.16 + Math.random() * 0.28, 0.3, 0.1, BOGEN, BLAU, 1);
      if (Math.random() < dt * 2.6) c.funken(K.x, K.y, K.z, { x: Math.sin(K.o.a), y: 0.4, z: Math.cos(K.o.a) }, 12, Math.random() < 0.5 ? [0.5, 0.8, 1] : [1, 0.6, 0.2], 5);
      if (K.o.art === 'stromkasten') for (K.rauch = (K.rauch || 0) + dt * 5 * voll; K.rauch >= 1; K.rauch--) this._puff(K.o.x + Z() * 0.3, K.o.y + 1.45, K.o.z, 0.25, 0.9, 0.05, 0.09, 0.42, 1.9, WOLKE, [0.15, 0.15, 0.19], 0.42);   // a thin thread of smoke
    }
    const f = B.fluege[0], R = this.rakete;
    if (R) { if (f && f.t > 0) { R.p.set(f.x, f.y + Math.sin(f.t * 9) * 0.25, f.z); R.q.setFromEuler(_e.set(Math.PI / 2, 0, 0)).premultiply(_q.setFromAxisAngle(_v.set(0, 1, 0), Math.atan2(f.vx || 0, f.vz || 1))); R.v.set(f.vx || 0, 1, f.vz || 0).multiplyScalar(0.5); R.w.set(3, 9, 2); R.boden = this._boden(f.x, f.z); R.m.setMatrixAt(R.id, _m.compose(R.p, R.q, _s)); for (let i = 0; i < 3 * voll; i++) this._puff(f.x, f.y, f.z, -(f.vx || 0) * 0.5 + Z() * 2, Z() * 1.5, -(f.vz || 0) * 0.5 + Z() * 2, 0.08, 0.4, 0.5, WOLKE, [0.97, 0.96, 0.92], 0.6); } else if (R.t > 0.3 || !f) { R.fremd = false; this.rakete = null; } }
    for (let i = this.spritzt.length - 1; i >= 0; i--) { const q = this.spritzt[i], s = q.s; if ((q.t -= dt) <= 0 || !s.k) { this.spritzt.splice(i, 1); continue; } _v.set(0, 1, 0).applyQuaternion(s.q); for (let j = 0; j < 3; j++) { const f = 1.2 + Math.random() * 3; this._puff(s.p.x + Z() * 0.06, s.p.y, s.p.z + Z() * 0.06, _v.x * f + Z() * 1.6, 0.6 + Math.random() * 1.6 + _v.y * 2, _v.z * f + Z() * 1.6, 0.012 + Math.random() * 0.025, 0.012, 0.25 + Math.random() * 0.3, TROPFEN, [1, 0.88, 0.94], 0.9, 11); } if (c.physik) c.physik.stupse(s.k, -_v.x * 14 * dt, 0, -_v.z * 14 * dt, 0, 22 * dt, 0); }
    for (let i = this.katzen.length - 1; i >= 0; i--) {
      const k = this.katzen[i]; k.t += dt; k.vy -= 15 * dt; k.y += k.vy * dt; if (k.y < k.b + 0.02) { k.y = k.b + 0.02; k.vy = 2; k.a += Z() * 0.5; } k.x += Math.sin(k.a) * 5.2 * dt; k.z += Math.cos(k.a) * 5.2 * dt; const gr = Math.min(1, (4 - k.t) * 3);
      if (k.t > 4) { k.s.fremd = false; k.s.t = k.s.dauer; this.katzen.splice(i, 1); continue; } k.s.p.set(k.x, k.y + 0.2, k.z); k.s.m.setMatrixAt(k.s.id, _m.compose(k.s.p, _q.setFromEuler(_e.set(-k.vy * 0.09, k.a, 0, 'YXZ')), _v.setScalar(gr)));
    }
  }
  _puffs(dt, c) {   // only the living ones are drawn
    let n = 0; const hell = c.licht || 1, O = this.pOrt.array, C = this.pFarbe.array, A = this.pArt.array;
    for (const P of this.puffs) {
      if (P.t >= P.d) continue; P.t += dt; const u = Math.min(1, P.t / P.d);
      if (P.art === WOLKE) { const b = Math.exp(-2.2 * dt); P.vx = P.vx * b + this.wind.x * 0.45 * dt; P.vy *= b; P.vz = P.vz * b + this.wind.z * 0.45 * dt; } P.vy -= P.g * dt; P.x += P.vx * dt; P.y += P.vy * dt; P.z += P.vz * dt; if (P.art === WOLKE) P.y = Math.max(P.y, 0.75 * (P.r0 + (P.r1 - P.r0) * u));   // no cut line on the ground
      const l = P.art === FLAMME || P.art === BOGEN ? 1 : hell, weich = P.art === WOLKE ? Math.min(1, P.t * 9) * Math.min(1, (1 - u) * (P.d > 5 ? 3 : 1.8)) : Math.min(1, (1 - u) * 4);
      O[n * 4] = P.x; O[n * 4 + 1] = P.y; O[n * 4 + 2] = P.z; O[n * 4 + 3] = P.r0 + (P.r1 - P.r0) * (1 - (1 - u) * (1 - u) * (1 - u)); for (let j = 0; j < 3; j++) C[n * 4 + j] = P.c[j] * l; C[n * 4 + 3] = P.a * weich; A[n * 2] = P.art; A[n * 2 + 1] = P.art === BOGEN ? P.w + Math.floor(P.t * 30) : P.w + P.t * (P.art === FLAMME ? 1.2 : 0.22); n++;
    }
    this.lebend = n; this.puff.visible = n > 0; this.puff.geometry.instanceCount = n;
    if (n) for (const [a, k] of [[this.pOrt, 4], [this.pFarbe, 4], [this.pArt, 2]]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * k); a.needsUpdate = true; }
  }
}
