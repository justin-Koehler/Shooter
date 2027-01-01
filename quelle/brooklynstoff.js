// Materials of the Brooklyn block: one painted material for everything built (number per corner, brooklynform.js S),
// one for the ground, leaves with their own light, and the sign atlas.
import { BODENFELD, LICHTNETZ, WIESE, WEIT, bodenfeldAn } from './bodenfeld.js';
import * as THREE from 'three';
import { G as GM, WIND } from './material.js';
import { HAEUSER } from './brooklynplan.js';
import { INNEN, ZIMMER } from './brooklynzimmer.js';
import { RAUMFARBE, raumUniforms } from './raumlicht.js';
import { ALT, v3, wahl } from './farben.js';

export const RAUSCH = `
  float cNaht = 0.0;   // where a joint runs: comic.js draws it with the pencil when the paint is gone
  float hz( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * .1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }
  float rz( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hz( i ), hz( i + vec2( 1, 0 ) ), f.x ), mix( hz( i + vec2( 0, 1 ) ), hz( i + vec2( 1, 1 ) ), f.x ), f.y ); }`;
// Painterly layer of the master shader (visual overhaul, phase 2), shared by walls and ground. g: size of a colour field in
// metres, s: strength by material. Big calm fields turn warmer or cooler, broken strokes follow one hand. World-bound, so
// nothing swims; the strokes leave with the distance. cRelief: how high the paint stands, for the light near by. Needs rz()
const PINSEL = `
  float cRelief = 0.0;
  void pinselschicht( inout vec3 c, vec2 q, float g, float s, inout float rau ) {
    if ( s <= 0.0 ) return;
    float nah = clamp( 1.4 - length( fwidth( q ) ) * 9.0 / g, 0.0, 1.0 );
    vec2 w = q + 0.2 * g * ( vec2( rz( q / g * 1.3 ), rz( q / g * 1.3 + 17.0 ) ) - 0.5 );
    float feld = smoothstep( 0.38, 0.62, rz( w / g + 3.0 ) ) - 0.5, strich = rz( vec2( w.x * 1.1 + w.y * 0.5, w.y * 5.5 - w.x * 1.4 ) / ( g * 0.45 ) ), hell = smoothstep( 0.6, 0.66, strich ) - smoothstep( 0.4, 0.34, strich );
    c *= ( 1.0 + s * feld * vec3( 0.13, 0.08, 0.0 ) ) * ( 1.0 + 0.07 * s * hell * nah );
    rau += 0.12 * s * ( hell * nah - feld ); cRelief = s * nah * ( strich - 0.5 );
  }`;
// rooms have their own soft light (bodega, depot): no real lamps needed
const LICHTFLECK = `vec3 lichtfleck( vec3 p, vec2 o, float r ) { return vec3( exp( -dot( p.xz - o, p.xz - o ) / ( r * r ) ) ); }\n`;
// the Meridian Bank: each room its own light (hall warm, staff strip neutral, the manager's amber, deposit boxes cold, the vault dim with the gold lit)
const BANKLICHT = `float bankDunkel( vec3 p ) { if ( !( p.x > -26.45 && p.x < -11.35 && p.z > -80.65 && p.z < -57.35 && p.y < 8.95 ) ) return 1.0;   // how much of the daylight gets into each room
  return p.y > 4.55 ? 0.72 : p.z < -73.4 ? ( p.x < -18.6 ? 0.34 : 0.1 ) : p.z < -68.0 ? ( p.x > -16.4 ? 0.42 : 0.6 ) : 0.74; }
vec3 bankLicht( vec3 p ) { vec3 c;
  if ( p.y > 4.55 ) c = vec3( 0.5, 0.45, 0.4 ) + vec3( 0.3, 0.26, 0.12 ) * ( lichtfleck( p, vec2( -22.0, -71.0 ), 1.3 ) + lichtfleck( p, vec2( -18.0, -71.0 ), 1.3 ) + lichtfleck( p, vec2( -14.0, -71.0 ), 1.3 ) );
  else if ( p.z < -73.4 && p.x < -18.6 ) c = vec3( 0.16, 0.28, 0.46 ) + vec3( 0.4, 0.5, 0.6 ) * lichtfleck( p, vec2( -22.4, -76.9 ), 1.4 );
  else if ( p.z < -73.4 ) c = vec3( 0.06, 0.05, 0.11 ) + vec3( 1.05, 0.7, 0.24 ) * lichtfleck( p, vec2( -15.0, -77.3 ), 1.9 ) + vec3( 0.1, 0.45, 0.45 ) * lichtfleck( p, vec2( -18.6, -76.2 ), 1.1 );
  else if ( p.z < -68.0 && p.x > -16.4 ) c = vec3( 0.36, 0.22, 0.13 ) + vec3( 0.55, 0.38, 0.18 ) * lichtfleck( p, vec2( -13.4, -71.0 ), 1.6 );
  else if ( p.z < -68.0 ) c = vec3( 0.47, 0.5, 0.52 );
  else c = vec3( 0.55, 0.41, 0.27 ) + vec3( 0.36, 0.27, 0.15 ) * ( lichtfleck( p, vec2( -18.9, -60.6 ), 2.8 ) + lichtfleck( p, vec2( -18.9, -64.8 ), 2.8 ) + 0.6 * ( lichtfleck( p, vec2( -21.5, -67.3 ), 1.2 ) + lichtfleck( p, vec2( -14.1, -67.3 ), 1.2 ) ) );
  return c; }\n`;
const RAUMLICHT = LICHTFLECK + BANKLICHT + 'vec3 raumlicht( vec3 p ) { if ( p.x > -26.45 && p.x < -11.35 && p.z > -80.65 && p.z < -57.35 && p.y < 8.95 ) return bankLicht( p ); if ( p.x > -23.7 && p.x < -11.25 && p.z > 48.3 && p.z < 61.7 && p.y < 3.96 ) return vec3( 0.85, 0.66, 0.42 ) * ( 0.5 + 0.12 * p.y ); if ( p.x > 30.4 && p.x < 55.6 && p.z > 44.4 && p.z < 71.6 && p.y < 9.2 ) return vec3( 0.5, 0.43, 0.34 ) * ( 0.45 + 0.05 * p.y ); CAFE return vec3( 0.0 ); }\n'.replace('CAFE', () => { const z = (v) => v.toFixed(4); return HAEUSER.filter((q) => q.durch).map((h) => `{ vec2 k = p.xz - vec2( ${z(h.x)}, ${z(h.z)} ); vec2 q = vec2( k.x * ${z(Math.cos(h.a))} - k.y * ${z(Math.sin(h.a))}, k.x * ${z(Math.sin(h.a))} + k.y * ${z(Math.cos(h.a))} ); if ( q.x > 0.3 && q.x < ${z(h.w - 0.3)} && q.y < -0.25 && q.y > ${z(-h.d + 0.3)} && p.y < 3.96 ) return ${h.id === 'musik' ? '( q.x > 8.3 && q.y < -8.6 ? vec3( 0.55, 0.4, 0.62 ) : vec3( 0.82, 0.6, 0.42 ) )' : 'vec3( 0.8, 0.58, 0.34 )'} * ( 0.5 + 0.12 * p.y ); }`).join(' '); });
// light that falls back from the city: the sunlit brick row glows red on pavement and road, the rift lays violet on what faces it
export const RISS_DIR = { value: new THREE.Vector3(0.117, 0.545, -0.83) };   // goldriss.js: az 172, el 33
export const STUFE = { value: 1 };   // how strongly the rift works on the city: 0 prologue, 1 normal story, 2 highest escalation
const MALLICHT = `uniform vec3 uRissDir; uniform float uStufe; vec3 malLicht( vec3 p, vec3 n ) {
    float m = p.z > 44.0 || p.z < -29.0 ? 0.0 : 3.75 * ( 1.0 - cos( ( 44.0 - p.z ) / 73.0 * 6.2831853 ) ), d = p.x - m + 11.0, wand = smoothstep( -0.4, 0.3, d ) * exp( -max( d, 0.0 ) / 5.5 ) * smoothstep( -34.0, -26.0, p.z ) * smoothstep( 82.0, 72.0, p.z );
    return vec3( 1.15, 0.36, 0.2 ) * wand * exp( -max( p.y, 0.0 ) / 7.0 ) * ( 0.2 + 0.8 * saturate( 0.65 * n.y - 0.75 * n.x + 0.1 ) ) * 0.42 + ${v3([0.55, 0.3, 0.75], [0.42, 0.1, 1.0])} * pow( saturate( dot( n, uRissDir ) * 0.9 + 0.1 ), 3.0 ) * ${wahl('0.11', '0.26')} * uStufe
      + ${v3([0.14, 0.5, 0.72], [0.2, 0.42, 0.95])} * smoothstep( -0.2, -0.9, n.y ) * smoothstep( 2.5, 6.0, p.y ) * 0.55; }`;   // cool light from the street under everything that looks down
const WELT_V = (s) => s.replace('#include <common>', '#include <common>\nattribute float aStoff; flat varying float vStoff; flat varying vec3 vEck; varying float vBrand; varying vec3 vWP; varying vec3 vWN; varying vec3 vOP; varying vec3 vON;')
  .replace('#include <begin_vertex>', '#include <begin_vertex>\nvStoff = aStoff; vBrand = aStoff; vOP = position; vON = objectNormal; vec4 ortP = vec4( position, 1.0 ); vec3 ortN = objectNormal;\n#ifdef USE_INSTANCING\nortP = instanceMatrix * ortP; ortN = mat3( instanceMatrix ) * ortN;\n#endif\nvWP = ( modelMatrix * ortP ).xyz; vEck = vWP; vWN = normalize( mat3( modelMatrix ) * ortN );');

export function bauStoff() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 }); m.defines.COMIC_NAHT = 1;
  m.onBeforeCompile = (sh) => {
    bodenfeldAn(sh); raumUniforms(sh); sh.uniforms.uStufe = STUFE; sh.uniforms.uRissDir = RISS_DIR; sh.uniforms.uAnteil = GM.uAnteil; sh.uniforms.uWind = WIND; sh.uniforms.uInnen = INNEN;
    // cloth of the awnings in the wind: it breathes, and with every gust it bellies harder; the free hem (S.saum) swings with it.
    // The gust is the one of brooklynriss.js: it runs along the wind, so shops answer one after another
    sh.vertexShader = 'uniform float uWind;\n' + WELT_V(sh.vertexShader).replace('vStoff = aStoff;', `vStoff = aStoff; if ( aStoff > 11.5 && aStoff < 12.5 || aStoff > 30.5 && aStoff < 31.5 ) {
      float boe = pow( 0.5 + 0.5 * sin( uWind * 0.7 - dot( position.xz, vec2( 0.94, 0.34 ) ) * 0.08 ), 3.0 ), w = sin( uWind * 2.3 + position.x * 1.1 + position.z * 1.7 ) + 0.5 * sin( uWind * 5.1 + position.z * 4.0 );
      transformed.y += w * ( 0.026 + 0.045 * boe );
      if ( aStoff > 30.5 ) transformed.xz += vec2( 0.94, 0.34 ) * ( 0.05 * sin( uWind * 3.1 + position.x * 2.3 + position.z * 2.9 ) + 0.09 * boe ); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      flat varying float vStoff; flat varying vec3 vEck; varying float vBrand; varying vec3 vWP; varying vec3 vWN; varying vec3 vOP; varying vec3 vON; uniform float uFenster, uAnteil;
      const float RAUH[ 16 ] = float[ 16 ]( 0.86, 0.78, 0.68, 0.42, 0.28, 0.1, 1.0, 0.92, 0.85, 0.82, 1.0, 0.92, 0.9, 0.82, 0.46, 0.3 ); const float METALL[ 16 ] = float[ 16 ]( 0.0, 0.0, 0.0, 0.12, 0.35, 0.3, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.45 );
      // brick, stone, wood, enamel, metal, glass, light, roof, cloth, plaster, grass, bark, awning, concrete, old wood, brass
      const float PINSEL_G[ 16 ] = float[ 16 ]( 2.6, 1.6, 0.9, 0.8, 0.7, 1.0, 1.0, 2.4, 0.6, 2.8, 1.0, 1.0, 0.9, 2.4, 1.0, 1.0 ); const float PINSEL_S[ 16 ] = float[ 16 ]( ${wahl('0.6, 0.8, 0.7, 0.5, 0.45, 0.0, 0.0, 0.6, 0.6, 1.0, 0.0, 0.0, 0.7, 0.9, 0.0, 0.0', Array(16).fill('0.0').join(', '))} ); const float RELIEF[ 16 ] = float[ 16 ]( 0.012, 0.008, 0.006, 0.002, 0.001, 0.0, 0.0, 0.006, 0.004, 0.006, 0.0, 0.0, 0.003, 0.006, 0.0, 0.0 );
      float rauhPlus = 0.0; ` + RAUMFARBE + RAUMLICHT + MALLICHT + BODENFELD + ` vec3 innenLicht = vec3( 0.0 );` + RAUSCH + LICHTNETZ + WIESE + PINSEL + `
      // painted bricks (doku/artbible.md, 7 and 10; Justin, 30 Dec, 13:44, section 12.1): several reds, a hand-painted light edge, uneven joints, faded areas,
      // repairs with newer stones, water marks, single broken bricks. Far away only the big tones stay
      vec3 ziegelwand( vec3 c, vec2 q ) {
        vec2 s0 = vec2( q.x / 0.52, q.y / 0.19 ); s0 += ( vec2( rz( q * 5.0 ), rz( q * 6.0 + 9.0 ) ) - 0.5 ) * vec2( 0.07, 0.17 );   // the hand is not a ruler
        vec2 st = s0; float reihe = floor( st.y ); st.x += mod( reihe, 2.0 ) * 0.5 + 0.12 * hz( vec2( reihe, 4.0 ) ); vec2 id = floor( st ), f = fract( st );
        float fein = clamp( 1.3 - fwidth( q.y / 0.19 ) * 1.6, 0.0, 1.0 ), h = hz( id ), h2 = hz( id + 71.0 ), feld = smoothstep( 0.44, 0.58, rz( q * vec2( 0.36, 0.5 ) + 11.0 ) + 0.16 * ( h - 0.5 ) );
        float blass = smoothstep( 0.52, 0.7, rz( q * vec2( 0.16, 0.24 ) + 31.0 ) + 0.1 * ( h - 0.5 ) ), hell = dot( c, vec3( 0.3, 0.59, 0.11 ) );
        c = mix( c, mix( vec3( hell ), c, 0.72 ) * vec3( 1.24, 1.2, 1.12 ), blass * 0.7 );   // the sun has taken the colour
        vec2 g = floor( q / vec2( 5.3, 4.1 ) ), gq = fract( q / vec2( 5.3, 4.1 ) ) - 0.2 - 0.3 * vec2( hz( g + 2.0 ), hz( g + 3.0 ) ); float neu = step( 0.74, hz( g + 8.0 ) ) * step( 0.0, gq.x + 0.03 * h ) * step( gq.x + 0.03 * h2, 0.16 + 0.2 * hz( g + 5.0 ) ) * step( 0.0, gq.y ) * step( gq.y, 0.14 + 0.16 * hz( g + 6.0 ) );
        c = mix( c, c * vec3( 1.02, 1.3, 1.35 ), neu * 0.75 );   // somebody mended this
        float nass = smoothstep( 0.6, 0.78, rz( vec2( q.x * 1.25, 5.0 + floor( q.y / 3.35 ) * 3.0 ) ) ) * smoothstep( 0.0, 0.9, fract( q.y / 3.35 + 0.18 ) ) * ( 0.7 + 0.5 * rz( q * vec2( 7.0, 0.6 ) ) ); c *= mix( vec3( 1.0 ), ${v3([0.7, 0.7, 0.74], [0.7, 0.68, 0.84])}, 0.55 * clamp( nass, 0.0, 1.0 ) );   // water runs from the sills
        float kante = smoothstep( 0.0, 0.045, f.x ) * smoothstep( 1.0, 0.955, f.x ) * smoothstep( 0.0, 0.12, f.y ) * smoothstep( 1.0, 0.88, f.y );
        vec3 ton = h > 0.9 ? vec3( 1.34, 1.24, 1.08 ) : h > 0.76 ? vec3( 1.15, 1.04, 0.96 ) : h < 0.1 ? ${v3([0.66, 0.6, 0.62], [0.62, 0.6, 0.86])} : h < 0.24 ? ${v3([0.85, 0.8, 0.78], [0.82, 0.8, 0.92])} : vec3( 1.0 );
        vec3 stein = c * ton * ( 0.9 + 0.2 * smoothstep( 0.35, 0.65, rz( q * vec2( 3.0, 26.0 ) + h * 40.0 ) ) );   // strokes along the stone
        stein *= 1.0 + 0.34 * step( 0.3, rz( vec2( q.x * 7.0, reihe * 3.0 ) ) ) * smoothstep( 0.7, 0.8, f.y ) * step( 0.35, h2 );   // light edge, not on every one
        stein = mix( stein, c * ${v3([0.44, 0.36, 0.37], [0.42, 0.36, 0.55])}, step( 0.965, h2 ) * smoothstep( 0.42, 0.5, rz( q * 14.0 ) ) );   // broken
        vec3 fuge = mix( c * ${v3([0.68, 0.6, 0.57], [0.62, 0.56, 0.72])}, c * 0.75 + vec3( 0.13, 0.11, 0.1 ), step( 0.55, rz( q * 0.7 + 50.0 ) ) );
        cNaht = ( 1.0 - kante ) * fein; return mix( c, mix( mix( c, fuge, 0.4 + 0.6 * feld ), mix( c, stein, 0.42 + 0.58 * feld ), kante ), fein );
      }
      // stone, plaster, concrete: broad strokes in three tones, mended places, stains that run down, a few drawn cracks with a light lip
      vec3 putzwand( vec3 c, vec2 q, float viel ) {
        float a = rz( q * vec2( 0.8, 2.6 ) + 0.8 * rz( q * 1.1 ) ), b = rz( q * vec2( 3.4, 11.0 ) + 20.0 ); c *= mix( ${v3([0.89, 0.89, 0.91], [0.88, 0.87, 0.96])}, vec3( 1.07, 1.05, 1.0 ), smoothstep( 0.38, 0.6, a ) ); c *= 0.94 + 0.12 * smoothstep( 0.42, 0.58, b );
        float fl = rz( q * 0.5 + 60.0 ) + 0.12 * rz( q * 4.0 ); c = mix( c, c * vec3( 0.86, 0.9, 0.95 ) + 0.015, viel * smoothstep( 0.72, 0.735, fl ) );
        c *= mix( vec3( 1.0 ), ${v3([0.76, 0.74, 0.74], [0.76, 0.72, 0.82])}, viel * 0.6 * smoothstep( 0.62, 0.8, rz( vec2( q.x * 2.3, 9.0 + q.y * 0.12 ) ) ) );
        float k = rz( q * 0.45 + 4.0 + 0.5 * vec2( rz( q * 2.2 ), rz( q * 2.2 + 7.0 ) ) ) - 0.5, da = viel * step( 0.6, rz( q * 0.23 + 15.0 ) ) * clamp( 1.4 - fwidth( q.y ) * 30.0, 0.0, 1.0 );
        c *= 1.0 - 0.6 * da * smoothstep( 0.007, 0.002, abs( k ) ); return c * ( 1.0 + 0.25 * da * smoothstep( 0.006, 0.002, abs( k - 0.012 ) ) );
      }
      // a blind wall gets a story (visual overhaul, phase 4): x from its left corner, y above its foot, W its width, s the wall's own number.
      // Calm brick first; a foot, a downpipe and one large thing: an old painted advertisement, bricked-up windows, a mural or a big repair
      float kasten( vec2 p, vec2 m, vec2 h ) { vec2 d = abs( p - m ) - h; return 1.0 - smoothstep( -0.015, 0.015, max( d.x, d.y ) ); }
      vec3 brandwand( vec3 c, float x, float y, float W, float s ) {
        vec2 p = vec2( x, y ); float alt = smoothstep( 0.3, 0.62, rz( p * vec2( 1.7, 2.6 ) + s * 40.0 ) ), mitte = W * 0.5, b = min( W * 0.34, 3.6 ), wurf = fract( s * 7.31 ), art = wurf < 0.28 ? 0.0 : wurf < 0.64 ? 1.0 : wurf < 0.78 ? 2.0 : 3.0, laden = fract( s * 3.7 );
        vec3 roh = c;
        if ( art == 0.0 ) {   // old painted advertisement: a panel with a border, a bottle in a sun and two lines of lettering
          vec3 grund = laden < 0.34 ? vec3( 0.07, 0.2, 0.2 ) : laden < 0.67 ? vec3( 0.55, 0.36, 0.15 ) : vec3( 0.1, 0.11, 0.24 ), schrift = vec3( 0.82, 0.72, 0.52 );
          float tafel = kasten( p, vec2( mitte, 9.0 ), vec2( b, 3.1 ) ), rand = tafel - kasten( p, vec2( mitte, 9.0 ), vec2( b - 0.18, 2.92 ) );
          float sonne = 1.0 - smoothstep( 1.1, 1.14, length( p - vec2( mitte, 9.9 ) ) ), flasche = max( kasten( p, vec2( mitte, 9.55 ), vec2( 0.36, 0.72 ) ), kasten( p, vec2( mitte, 10.55 ), vec2( 0.13, 0.36 ) ) );
          float zx = ( x - mitte + b ) / 0.46, buchst = step( 0.2, fract( zx ) ) * step( 0.22, hz( vec2( floor( zx ), 4.0 + s * 9.0 ) ) ) * ( 1.0 - 0.75 * step( 0.42, fract( zx ) ) * step( fract( zx ), 0.78 ) * step( abs( fract( ( y - 6.9 ) * 1.6 ) - 0.5 ), 0.22 ) );
          float zeile = buchst * ( kasten( p, vec2( mitte, 7.55 ), vec2( b - 0.5, 0.42 ) ) + 0.8 * kasten( p, vec2( mitte, 6.62 ), vec2( b * 0.62, 0.24 ) ) );
          vec3 farbe = mix( grund, vec3( 0.7, 0.3, 0.12 ), sonne ); farbe = mix( farbe, schrift, max( max( rand, flasche * sonne ), min( zeile, 1.0 ) ) ); c = mix( c, farbe * ( 0.7 + 0.6 * dot( roh, vec3( 0.33 ) ) / 0.2 ), tafel * ( 0.5 + 0.38 * alt ) );
        } else if ( art == 1.0 ) {   // windows someone bricked up, on the lines of the floors
          float sp = min( 2.0, floor( ( W - 2.4 ) / 3.1 ) ), u = x - ( mitte - sp * 1.55 ), i = floor( u / 3.1 ), fx = u - i * 3.1 - 1.55, fy = mod( y - 4.3, 3.35 ) - 1.9, st = floor( ( y - 4.3 ) / 3.35 );
          if ( y > 4.3 && i >= 0.0 && i < sp && hz( vec2( i + s * 30.0, st ) ) > 0.22 ) {
            vec2 f = vec2( fx, fy ); float loch = kasten( f, vec2( 0.0 ), vec2( 0.62, 0.95 ) ), sturz = kasten( f, vec2( 0.0, 1.07 ), vec2( 0.8, 0.13 ) ), bank = kasten( f, vec2( 0.0, -1.05 ), vec2( 0.76, 0.1 ) );
            vec3 neu = c * ( hz( vec2( i, st + s ) ) > 0.5 ? vec3( 1.28, 1.12, 0.98 ) : vec3( 0.72, 0.74, 0.8 ) ); neu *= 1.0 - 0.45 * smoothstep( 0.74, 0.95, fy ) - 0.3 * smoothstep( -0.46, -0.62, fx );   // it lies a little back
            c = mix( c, neu, loch ); c = mix( c, vec3( 0.5, 0.36, 0.27 ), max( sturz, bank ) ); c *= 1.0 - 0.35 * kasten( f, vec2( 0.03, -1.24 ), vec2( 0.74, 0.09 ) );
          }
        } else if ( art == 2.0 ) {   // a mural: an evening sun, hills of the city and the gold crack of the rift
          float tafel = kasten( p, vec2( mitte, 7.6 ), vec2( b + 0.4, 3.3 ) );
          float spiegel = laden < 0.5 ? 1.0 : -1.0; vec3 m = mix( laden < 0.33 ? vec3( 0.62, 0.2, 0.12 ) : laden < 0.66 ? vec3( 0.08, 0.3, 0.3 ) : vec3( 0.66, 0.4, 0.1 ), vec3( 0.1, 0.09, 0.26 ), smoothstep( 4.6, 10.6, y + 0.35 * sin( x * 1.3 + s * 9.0 ) ) );
          m = mix( m, vec3( 0.9, 0.5, 0.1 ), 1.0 - smoothstep( 1.25, 1.3, length( p - vec2( mitte - b * 0.35 * spiegel, 7.0 + 2.2 * fract( s * 17.0 ) ) ) ) );
          m = mix( m, vec3( 0.03, 0.17, 0.19 ), step( y, 6.2 + 0.9 * step( 0.5, hz( vec2( floor( x / 0.8 ), 2.0 + s ) ) ) + 0.5 * hz( vec2( floor( x / 0.8 ), 5.0 ) ) ) );
          float riss = abs( x - mitte - b * ( 0.1 + 0.4 * fract( s * 23.0 ) ) * spiegel - 0.5 * ( abs( fract( y * 0.45 ) - 0.5 ) - 0.25 ) * 3.0 - 0.2 * sin( y * 2.1 ) ); m = mix( m, vec3( 1.0, 0.68, 0.16 ), 1.0 - smoothstep( 0.1, 0.13, riss ) );
          c = mix( c, m, tafel * ( 0.66 + 0.3 * alt ) );
        } else {   // a big repair: plaster over the brick, its edge broken
          vec2 m = vec2( mitte + ( laden - 0.5 ) * W * 0.3, 6.5 + 3.0 * fract( s * 5.3 ) ), rau = 0.42 * ( vec2( rz( p * 1.9 + s ), rz( p * 1.9 + 9.0 ) ) - 0.5 ) + 0.12 * ( rz( p * 7.0 ) - 0.5 );
          float flaeche = max( max( kasten( p + rau, m, vec2( b * 0.55, 1.25 ) ), kasten( p + rau, m + vec2( b * 0.4, 1.5 ), vec2( b * 0.3, 0.8 ) ) ), kasten( p + rau, m - vec2( b * 0.35, 1.55 ), vec2( b * 0.36, 0.55 ) ) );
          c = mix( c, c * 0.6, kasten( p + rau, m - vec2( -0.07, 1.33 ), vec2( b * 0.55, 0.09 ) ) ); c = mix( c, putzwand( mix( roh, vec3( 0.42, 0.3, 0.23 ), 0.65 ), p, 1.0 ), flaeche * 0.92 );
        }
        // near the ground: where paint was painted over, and pasted posters
        float ux = x - 1.4 - laden * max( W - 5.0, 0.0 );
        c = mix( c, roh * vec3( 0.7, 0.78, 0.9 ) + 0.02, 0.8 * kasten( vec2( ux, y ), vec2( 1.3, 1.45 ), vec2( 1.15 + 0.2 * rz( vec2( y * 3.0, s ) ), 0.62 ) ) );
        for ( int i = 0; i < 3; i++ ) { float fi = float( i ), h = hz( vec2( fi, s * 50.0 ) ); vec2 m = vec2( W * fract( s * 11.0 ) * 0.6 + 1.2 + fi * 0.78, 2.0 + 0.12 * h ); if ( m.x > W - 0.6 || hz( vec2( s * 31.0, 2.0 ) ) > 0.55 ) continue;
          float blatt = kasten( p, m, vec2( 0.33, 0.47 ) ) * step( 0.06, rz( p * 5.0 + fi ) - 0.12 ); c = mix( c, h < 0.33 ? vec3( 0.72, 0.62, 0.45 ) : h < 0.66 ? vec3( 0.6, 0.17, 0.11 ) : vec3( 0.08, 0.3, 0.32 ), blatt ); c = mix( c, vec3( 0.1, 0.07, 0.1 ), blatt * ( kasten( p, m + vec2( 0.0, 0.16 ), vec2( 0.2, 0.14 ) ) + kasten( p, m - vec2( 0.0, 0.2 ), vec2( 0.24, 0.035 ) ) ) * 0.85 ); }
        // foot of darker stone, a downpipe with its brackets and shadow
        float sockel = 1.0 - smoothstep( 0.62, 0.66, y ); c = mix( c, vec3( 0.2, 0.15, 0.16 ) * ( 0.85 + 0.3 * rz( vec2( x * 1.4, 3.0 ) ) ) * ( 1.0 - 0.3 * step( 0.96, fract( x / 1.3 ) ) ), sockel ); c = mix( c, vec3( 0.55, 0.42, 0.33 ), kasten( p, vec2( mitte, 0.68 ), vec2( mitte, 0.045 ) ) );
        float rx = x - ( fract( s * 13.0 ) > 0.5 ? 0.5 : W - 0.5 );
        c *= 1.0 - 0.3 * kasten( vec2( rx, 0.0 ), vec2( 0.14, 0.0 ), vec2( 0.09, 1.0 ) );
        float rohr = 1.0 - smoothstep( 0.075, 0.09, abs( rx ) ); c = mix( c, vec3( 0.05, 0.14, 0.15 ) * ( 1.0 + 1.6 * smoothstep( 0.045, 0.02, abs( rx + 0.03 ) ) ), rohr );
        c = mix( c, vec3( 0.03, 0.06, 0.07 ), kasten( vec2( rx, fract( y / 1.7 ) ), vec2( 0.0, 0.5 ), vec2( 0.13, 0.025 ) ) );
        return c;
      }
      // painted metal answers the sky in hard, drawn bands instead of a soft shine
      float bandglanz( vec3 v, vec3 n, vec2 q ) { vec3 r = reflect( v, n ); float h = r.y + 0.05 * ( rz( q * vec2( 1.5, 5.0 ) ) - 0.5 ); return smoothstep( 0.3, 0.32, h ) * smoothstep( 0.52, 0.5, h ) + 0.6 * smoothstep( 0.58, 0.59, h ) * smoothstep( 0.64, 0.63, h ); }
      vec3 lampe( float h ) { return h < 0.45 ? ${v3([1.0, 0.66, 0.26], [1.0, 0.56, 0.22])} : h < 0.7 ? vec3( 1.0, 0.74, 0.42 ) : h < 0.84 ? vec3( 0.95, 0.9, 0.78 ) : h < 0.94 ? vec3( 0.35, 0.62, 1.0 ) : vec3( 0.85, 0.35, 0.8 ); }   // bulbs, neutral tubes, a TV, a coloured lamp
      float lauf( float y, float oben, float l ) { return step( y, oben ) * smoothstep( oben - l, oben, y ); }
      float pinsel( vec2 q ) { return smoothstep( 0.42, 0.58, rz( q * vec2( 0.5, 0.17 ) + 0.35 * rz( q * 1.3 ) ) ); }   // broad brush strokes, two tones`).replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>' + ZIMMER)   // after the lights: the rooms ask for the sun
      .replace('#include <color_fragment>', `#include <color_fragment>
      int stoff = vStoff > 31.5 ? 0 : vStoff > 30.5 ? 12 : int( vStoff + 0.5 ), raum = stoff - 13; if ( raum > 2 ) { stoff -= 2; raum = 0; } if ( raum > 0 ) stoff = 5; vec3 eigen = diffuseColor.rgb;
      { vec3 nn = normalize( vWN ), an = abs( nn ); float u = an.y > 0.6 ? vWP.x : an.x > an.z ? vWP.z : vWP.x, v = an.y > 0.6 ? vWP.z : vWP.y; vec2 q = vec2( u, v );
        vec3 c = eigen;
        if ( stoff == 5 ) {
          vec3 w = floor( vWP / vec3( 1.55, 3.35, 1.55 ) ); float hh = hz( w.xz + w.y * 5.1 ), y = fract( ( vWP.y - 5.25 ) / 3.35 ), s = u * 0.8 + v * 0.62 + hh * 3.0;
          c = mix( vec3( 0.035, 0.07, 0.1 ), vec3( 0.13, 0.25, 0.33 ), smoothstep( 0.0, 0.7, y ) );
          float a1 = fract( s * 0.55 ); c = mix( c, vec3( 0.42, 0.6, 0.68 ), 0.5 * smoothstep( 0.6, 0.62, a1 ) * smoothstep( 0.76, 0.74, a1 ) + 0.3 * smoothstep( 0.82, 0.83, a1 ) * smoothstep( 0.88, 0.87, a1 ) );
          if ( hh > 0.45 ) c = mix( c, ( hz( w.zx + w.y * 2.3 ) > 0.6 ? vec3( 0.55, 0.2, 0.13 ) : hz( w.xz * 2.1 + w.y ) > 0.55 ? vec3( 0.25, 0.4, 0.42 ) : vec3( 0.62, 0.55, 0.42 ) ) * ( 0.8 + 0.2 * sin( u * 26.0 ) ), step( 0.32 + 0.3 * hz( w.xz + 2.0 ), y ) * 0.85 );   // blinds
          if ( hz( w.xz * 1.7 + w.y ) > 0.8 ) innenLicht = lampe( hz( w.zx + w.y * 3.3 ) ) * ( 0.16 + 0.3 * uFenster ) * ( 0.5 + 0.6 * y ) * step( 0.001, uAnteil );   // anteil 0: the power is out
          if ( uFenster > 0.0 ) innenLicht += lampe( hz( w.zx + w.y * 3.3 ) ) * step( 1.0 - uAnteil, hz( w.xz + w.y * 7.1 ) ) * uFenster * 0.5;
          if ( raum > 0 ) glasraum( eigen, raum == 2, vWP, nn, c, innenLicht, rauhPlus );   // panes of scheibe(): a room behind the glass
        } else if ( stoff != 6 ) {
          float strichP = pinsel( vec2( u + v * 0.3, v - u * 0.15 ) );
          // the rift's light on metal: violet on tops of railway and cars; gold on the bevels along cornices and roof edges; petrol steel shows bright turquoise edges even in shade
          if ( stoff == 3 || stoff == 4 ) {
            if ( nn.y > 0.55 && ( vWP.y > 7.0 || ( vWP.y > 0.9 && vWP.y < 2.6 ) ) ) innenLicht += vec3( 0.36, 0.1, 0.95 ) * ${wahl('0.07', '0.17')} * uStufe * smoothstep( 0.55, 0.9, nn.y );
            if ( eigen.g > eigen.r * 2.2 && eigen.g > 0.05 && abs( eigen.g - eigen.b ) < eigen.g * 0.4 ) { innenLicht += eigen * ${v3([0.55, 0.78, 0.86], [0.6, 0.62, 0.95])} * 0.34 * smoothstep( 1.5, 5.0, vWP.y ); if ( eigen.g > 0.245 || abs( eigen.g - 0.158 ) < 0.01 ) innenLicht += vec3( 0.05, 0.36, 0.36 ) * 0.55; }
          }
          if ( vWP.y > 9.0 && stoff != 4 && nn.y > 0.28 && nn.y < 0.93 ) innenLicht += vec3( 1.0, 0.62, 0.2 ) * 0.5 * uStufe * smoothstep( -0.2, 0.5, dot( nn, uRissDir ) );
          if ( stoff == 0 ) { c = pow( c, vec3( 0.95 ) ); c = mix( vec3( dot( c, vec3( 0.3, 0.59, 0.11 ) ) ), c, ${wahl('0.94', '0.8')} ) * ${v3([1.06, 0.99, 0.9], [0.9, 0.95, 1.05])}; c = ziegelwand( c * mix( 0.95, 1.05, strichP ), q );
            if ( vStoff > 31.5 ) { float k = floor( ( vStoff - 32.0 ) / 16.0 ), t = clamp( ( vBrand - 32.0 - 16.0 * k ) / 15.0, 0.0, 1.0 ), W = 4.0 + 2.0 * k; c = brandwand( c, t * W, vWP.y - bodenBei( vWP.xz ), W, hz( floor( vEck.xz * 1.3 + 0.5 ) * 0.73 + floor( nn.x * 3.0 + nn.z * 5.0 + 0.5 ) ) ); } }
          else if ( stoff == 3 || stoff == 4 ) {   // enamel: two calm tones; the petrol steel chips in a few clear flakes
            c *= mix( 0.9, 1.08, strichP ) * ( 0.95 + 0.1 * smoothstep( 0.42, 0.58, rz( q * vec2( 2.0, 9.0 ) ) ) );
            innenLicht += ( eigen * 0.7 + 0.12 ) * mix( vec3( 0.5, 0.62, 1.0 ), vec3( 1.0, 0.8, 0.55 ), step( 0.0, dot( nn, vec3( 0.77, 0.42, -0.48 ) ) ) ) * bandglanz( normalize( vWP - cameraPosition ), nn, q ) * ( stoff == 3 ? 0.3 : 0.2 );
            if ( eigen.g > eigen.r * 1.8 && abs( eigen.g - eigen.b ) < eigen.g * 0.4 && eigen.g > 0.05 ) {   // railway and bridges: every girder has its own past
              float bodenY = bodenBei( vWP.xz ), hv = v - ( an.y > 0.6 ? 0.0 : bodenY ), teil = hz( floor( vWP.xz / 5.0 ) + 3.0 ), nahK = clamp( 1.5 - fwidth( u + v ) * 14.0, 0.0, 1.0 ); bool fase = eigen.g > 0.245 || abs( eigen.g - 0.158 ) < 0.01;
              c *= mix( vec3( 0.9, 0.96, 1.05 ), vec3( 1.08, 1.03, 0.94 ), teil ); c = mix( c, mix( vec3( dot( c, vec3( 0.33 ) ) ), c, 0.7 ) * 1.14, 0.8 * smoothstep( 0.56, 0.6, rz( q * vec2( 0.35, 0.5 ) + teil * 40.0 ) ) );   // where the sun has eaten the paint
              c *= 1.0 + 0.16 * step( 0.63, rz( q * vec2( 1.1, 7.0 ) + 30.0 ) ) * nahK;   // single light strokes of the brush
              // rust: only where water stands and runs, below plates, flanges and at the foot; a dark core, an orange rim, thin tears below
              float band = an.y > 0.6 ? 0.25 : max( max( lauf( hv, 0.8, 0.6 ), lauf( hv, 4.3, 1.5 ) ), max( lauf( hv, 7.6, 1.0 ), lauf( hv, 6.3, 0.6 ) ) );
              float s = 0.5 * rz( vec2( u * 7.0, 3.0 + floor( hv / 3.4 ) * 7.0 + v * 0.5 ) ) + 0.3 * rz( vec2( u * 19.0, v * 1.6 ) ) + 0.2 * rz( q * 9.0 ), r = ( s * ( 0.4 + 0.72 * band ) + 0.12 * ( teil - 0.5 ) ) * ( 0.7 + 0.34 * smoothstep( 0.4, 0.62, rz( vec2( u * 0.8, floor( hv / 3.4 ) * 5.0 + teil * 9.0 ) ) ) );
              float kern = smoothstep( 0.6, 0.62, r ), saum = smoothstep( 0.53, 0.545, r ) - kern; c = mix( c, mix( c, vec3( 0.5, 0.19, 0.04 ), 0.7 ), saum ); c = mix( c, mix( vec3( 0.17, 0.06, 0.02 ), vec3( 0.3, 0.11, 0.025 ), step( 0.5, rz( q * 12.0 ) ) ), kern );
              rauhPlus += 0.28 * ( kern + saum );
              // worn edges: bright where hands and weather polish, then the paint is off down to the red primer and the bare metal
              if ( fase ) { float ab = rz( vec2( ( u + v ) * 3.1, u * 1.3 + teil * 20.0 ) ) * 0.65 + rz( q * 17.0 ) * 0.35; c *= 1.12; c = mix( c, vec3( 0.26, 0.1, 0.04 ), smoothstep( 0.62, 0.635, ab ) * nahK ); c = mix( c, vec3( 0.42, 0.42, 0.44 ), smoothstep( 0.71, 0.725, ab ) * nahK ); }
              else { float fl = rz( q * 5.5 + teil * 30.0 ) * 0.7 + rz( q * 15.0 ) * 0.3; c = mix( c, c * 1.3, ( smoothstep( 0.745, 0.755, fl ) ) * nahK ); c = mix( c, vec3( 0.24, 0.09, 0.04 ), smoothstep( 0.765, 0.775, fl ) * nahK ); }   // a few flakes on the faces
              if ( fase ) innenLicht *= 0.7;
            }
          }
          else if ( stoff == 2 ) { float br = an.y > 0.6 ? floor( u / 0.26 ) : floor( v / 0.24 ), fu = an.y > 0.6 ? fract( u / 0.26 ) : 0.5; c *= 0.88 + 0.24 * hz( vec2( br, floor( ( an.y > 0.6 ? v : u ) / 2.3 + hz( vec2( br, 1.0 ) ) ) ) ); c *= mix( 0.62, 1.0, smoothstep( 0.0, 0.05, fu ) ); }
          else if ( stoff == 11 ) { float fu = u * 7.0 + 1.5 * rz( vec2( u * 3.0, v * 1.1 ) ), h = hz( vec2( floor( fu ), floor( v * 1.3 + hz( vec2( floor( fu ), 3.0 ) ) ) ) ); c *= mix( 0.86, 1.14, h ) * mix( 0.7, 1.0, smoothstep( 0.0, 0.16, fract( fu ) ) ); }   // bark in long painted plates
          else if ( stoff == 10 && nn.y > 0.8 && vWP.y - bodenBei( vWP.xz ) < 0.6 ) { float fe; c = wiese( q, eigen, fe ); rauhPlus -= 0.2 * fe; }
          else if ( stoff == 14 || stoff == 15 ) {   // 14 old painted wood, 15 brass (S.lackholz, S.messing). They live in the object's own metres, so a turning carousel keeps its paint
            vec3 on = abs( normalize( vON ) ); vec2 p = on.y > 0.6 ? vOP.xz : ( on.x > on.z ? vOP.zy : vOP.xy ); float nahL = clamp( 1.4 - length( fwidth( p ) ) * 26.0, 0.0, 1.0 );
            float rund = smoothstep( 5.0, 22.0, length( fwidth( vON ) ) / max( length( fwidth( vOP ) ), 1e-4 ) ), n1 = rz( p * 6.0 + vOP.y * 3.0 ), n2 = rz( p * 23.0 );   // how tightly the form bends here
            if ( stoff == 14 ) {
              c *= 0.9 + 0.2 * smoothstep( 0.4, 0.6, rz( p * vec2( 1.6, 7.0 ) + 2.0 * n1 ) ); c *= 1.0 - 0.14 * nahL * step( 0.62, rz( vec2( p.x * 3.0 + 0.6 * n1, p.y * 42.0 ) ) );   // brush, then the grain that shows through
              c = mix( c, c * 1.28 + 0.02, rund * smoothstep( 0.42, 0.5, n1 ) * 0.7 ); c = mix( c, c * ${v3([0.68, 0.6, 0.6], [0.66, 0.58, 0.72])}, smoothstep( 0.62, 0.8, rz( p * vec2( 2.3, 0.8 ) + 31.0 ) ) * 0.5 );
              float ab = 0.62 * n1 + 0.38 * n2 + 0.13 * rund; vec3 holz = mix( vec3( 0.136, 0.044, 0.031 ), vec3( 0.26, 0.11, 0.055 ), step( 0.5, rz( vec2( p.x * 5.0, p.y * 38.0 ) ) ) );   // dark wood #673B31
              c = mix( c, vec3( 0.8, 0.72, 0.58 ), smoothstep( 0.742, 0.752, ab ) * nahL ); c = mix( c, holz, smoothstep( 0.765, 0.775, ab ) * nahL ); rauhPlus += 0.35 * smoothstep( 0.745, 0.765, ab );
              innenLicht += ( c * 0.6 + 0.08 ) * bandglanz( normalize( vWP - cameraPosition ), nn, p ) * 0.16;
            } else {
              c *= 0.86 + 0.26 * smoothstep( 0.42, 0.58, rz( p * vec2( 2.0, 11.0 ) ) ); c = mix( c, c * vec3( 0.42, 0.4, 0.36 ), 0.75 * smoothstep( 0.6, 0.78, rz( p * 3.1 + 12.0 ) + 0.2 * ( n2 - 0.5 ) - 0.2 * rund ) );   // dark patina where no hand polishes
              c = mix( c, c * 1.5 + vec3( 0.06, 0.04, 0.0 ), rund * step( 0.4, n1 ) * 0.8 ); innenLicht += ( c * 1.1 + vec3( 0.1, 0.06, 0.015 ) ) * vec3( 1.0, 0.85, 0.55 ) * bandglanz( normalize( vWP - cameraPosition ), nn, p ) * 0.75;
            } }
          else if ( stoff == 10 ) c *= mix( 0.86, 1.12, smoothstep( 0.45, 0.55, rz( q * 2.2 ) ) );
          else if ( stoff == 1 || stoff == 9 || stoff == 13 || stoff == 7 ) c = putzwand( c, q, stoff == 1 ? 0.55 : 1.0 );
          else c *= mix( 0.92, 1.07, strichP );
          pinselschicht( c, vec2( u + v * 0.3, v - u * 0.15 ), PINSEL_G[ stoff ], PINSEL_S[ stoff ], rauhPlus );
          // painted edge light where a bevel looks up to the sky: broken, never a line all round
          if ( ${wahl('true', 'false')} && ( stoff == 1 || stoff == 2 || stoff == 3 || stoff == 13 ) && nn.y > 0.3 && nn.y < 0.93 ) c = mix( c, c * 1.3 + vec3( 0.05, 0.032, 0.012 ), 0.7 * smoothstep( 0.42, 0.5, rz( q * 2.6 ) ) );
          // painted light: warm at the top, cool at the foot
          float fuss = vWP.y - bodenBei( vWP.xz );
          if ( vWP.x > 56.0 && vWP.y < 1.2 && fuss < 0.1 && abs( nn.y ) < 0.6 || vWP.x > 56.0 && vWP.y < 0.2 && nn.y < -0.5 ) cSchein += ( c + 0.05 ) * vec3( 1.0, 0.85, 0.55 ) * lichtnetz( vec2( u, v * 0.6 ) * 0.8, uWind ) * smoothstep( 1.0, -1.4, vWP.y ) * 0.3;   // the river throws moving light on its walls and under the piers
          if ( nn.y < -0.5 ) { c *= ${v3([0.6, 0.66, 0.74], [0.66, 0.64, 0.8])}; cSchein += c * vec3( 0.3, 0.2, 0.12 ) * smoothstep( 14.0, 3.0, fuss ); }   // undersides stay in shade, only the bright street shines up to them
          if ( stoff != 8 && stoff != 12 ) { c *= mix( ${v3([0.92, 0.93, 0.95], [0.9, 0.87, 1.02])}, vec3( 1.07, 1.03, 0.97 ), smoothstep( 0.5, 15.0, fuss ) ); c *= mix( ${v3([0.46, 0.5, 0.6], [0.5, 0.44, 0.72])}, vec3( 1.0 ), smoothstep( -0.1, 1.2, fuss ) ); cRueck += c * vec3( 0.34, 0.2, 0.12 ) * smoothstep( 4.5, 0.0, fuss ); }
        }
        diffuseColor.rgb = stoff == 6 ? vec3( 0.0 ) : c; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = min( 1.0, RAUH[ stoff ] + rauhPlus );').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = METALL[ stoff ];')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      #ifndef COMIC_SPAR
      if ( PINSEL_S[ stoff ] > 0.0 ) { float h = RELIEF[ stoff ] * ( cRelief - 0.4 * cNaht ); vec3 sx = dFdx( - vViewPosition ), sy = dFdy( - vViewPosition ), r1 = cross( sy, normal ), r2 = cross( normal, sx ); float det = dot( sx, r1 );
        if ( abs( det ) > 1e-12 ) normal = normalize( abs( det ) * normal - sign( det ) * ( dFdx( h ) * r1 + dFdy( h ) * r2 ) ); }
      #endif`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n{ float bd = bankDunkel( vWP ); reflectedLight.indirectDiffuse *= bd; reflectedLight.directDiffuse *= bd; }')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif ( stoff == 6 ) totalEmissiveRadiance += eigen * ( uAnteil > 0.0 ? 0.95 + uFenster : 0.08 ); totalEmissiveRadiance += innenLicht + diffuseColor.rgb * ( raumlicht( vWP ) + malLicht( vWP, normalize( vWN ) ) );')
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\nif ( stoff != 6 ) raumFarbe( gl_FragColor.rgb, eigen, stoff, vWP, normalize( vWN ) );');   // rooms with a light of their own
  };
  m.customProgramCacheKey = () => 'brooklyn_bau';
  return m;
}

// ground: 0 asphalt, 1 pavement slabs, 2 cobbles, 3 white paint, 4 yellow paint, 5 kerb, 6 hall floor, 7 earth and grass
export function grundStoff() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, polygonOffset: false }); m.defines.COMIC_NAHT = 1;
  m.onBeforeCompile = (sh) => {
    bodenfeldAn(sh); sh.uniforms.uStufe = STUFE; sh.uniforms.uRissDir = RISS_DIR; sh.uniforms.uNass = GM.uNass; sh.vertexShader = WELT_V(sh.vertexShader);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nflat varying float vStoff; varying vec3 vWP; varying vec3 vWN; uniform float uNass;' + RAUMLICHT + MALLICHT + RAUSCH + BODENFELD + WIESE + PINSEL + `
      // distance to the rim of a slab with round corners, in metres
      // a puddle: the painted sky upside down in three clear tones, a cloud, dark fronts, the rift's violet; slightly wavy
      vec3 pfuetze( vec3 v, vec3 p ) { float w = 0.03 * sin( p.z * 7.0 + p.x * 3.0 ); vec3 r = vec3( v.x + w, -v.y, v.z ); float fr = 0.34 + 0.66 * pow( 1.0 + v.y, 2.0 ), rd = dot( r, uRissDir ), hoehe = r.y / length( r.xz );
        vec3 h = hoehe < 0.13 ? vec3( 1.0, 0.68, 0.58 ) : hoehe < 0.42 ? vec3( 0.36, 0.66, 1.0 ) : vec3( 0.13, 0.38, 0.9 ); vec2 g = p.xz * 0.75 + r.xz * 1.5; float wo = rz( g + 5.0 ) * 0.7 + rz( g * 2.6 ) * 0.3;
        h = mix( h, wo > 0.63 ? vec3( 1.0, 0.88, 0.8 ) : vec3( 0.9, 0.62, 0.8 ), step( 0.55, wo ) ); float front = 0.3 * smoothstep( 0.55, 0.95, abs( r.x ) / length( r.xz ) ) + 0.04 * step( 0.5, fract( r.x * 6.0 ) ); h = mix( vec3( 0.3, 0.1, 0.16 ), h, step( front, hoehe ) );
        h = mix( h, vec3( 0.42, 0.14, 1.0 ), smoothstep( 0.86, 0.89, rd ) * 0.85 * min( uStufe, 1.0 ) ); return h * fr * 0.62; }
      float platte( vec2 f, vec2 g, float r ) { vec2 d = abs( f - 0.5 ) * g - ( g * 0.5 - r ); return r - length( max( d, 0.0 ) ) - min( max( d.x, d.y ), 0.0 ); }
      float fleck( vec2 q, float g, float r, float n ) { vec2 i = floor( q / g ), f = fract( q / g ) - 0.5 - 0.5 * ( vec2( hz( i + n ), hz( i + n + 7.0 ) ) - 0.5 ); return step( length( f * g ), r * ( 0.5 + hz( i + n + 3.0 ) ) ) * step( 0.62, hz( i + n + 5.0 ) ); }
      // fallen leaves, one per cell: pointed ellipse with a dark rib
      vec3 laub( vec2 q, vec3 c, float dichte ) { vec2 z = q / 0.21, i = floor( z ); float h = hz( i + 41.0 ); if ( h > dichte ) return c; vec2 f = ( fract( z ) - 0.5 - 0.45 * vec2( hz( i + 13.0 ) - 0.5, hz( i + 23.0 ) - 0.5 ) ) * 0.21; float w = hz( i + 9.0 ) * 6.28; f = vec2( f.x * cos( w ) + f.y * sin( w ), f.y * cos( w ) - f.x * sin( w ) );
        float l = abs( f.x ) / 0.068, k = l * l + abs( f.y ) / 0.034; h = hz( i + 3.0 ); return k > 1.0 ? c : ( h < 0.4 ? vec3( 0.72, 0.3, 0.05 ) : h < 0.7 ? vec3( 0.84, 0.46, 0.08 ) : vec3( 0.45, 0.14, 0.05 ) ) * ( abs( f.y ) < 0.005 ? 0.6 : 1.0 ); }
      // painted asphalt for every street (doku/artbible.md 7; section 12.1): three greys, mended places with a bitumen seam, oil, streaks of tyres, coarse grain.
      // Works in world metres without knowing the street, so it holds on every road and slope
      vec3 asphalt( vec3 a, vec2 q, float aa, inout float glatt ) {
        float g = rz( q * 0.07 + 90.0 ) + 0.2 * rz( q * 0.9 + 3.0 ); a *= g > 0.72 ? vec3( 1.22, 1.17, 1.1 ) : g < 0.46 ? vec3( 0.84, 0.86, 0.95 ) : vec3( 1.0 );
        float nah = clamp( 1.3 - aa * 22.0, 0.0, 1.0 ); a *= 1.0 + nah * ( 0.16 * step( 0.72, rz( q * 16.0 ) ) - 0.13 * step( 0.74, rz( q * 14.0 + 30.0 ) ) );
        a *= 0.95 + 0.1 * smoothstep( 0.4, 0.6, rz( q * vec2( 0.5, 2.2 ) + rz( q * 0.8 ) ) );   // the brush
        vec2 z = vec2( 8.3, 9.7 ), i = floor( q / z ), f = fract( q / z ) * z; float h = hz( i + 51.0 );
        if ( h > 0.62 ) {   // a mended place, never cut by its cell
          vec2 halb = vec2( 0.6 + 1.3 * hz( i + 52.0 ), 0.5 + 2.0 * hz( i + 53.0 ) ), m = halb + 0.3 + ( z - 2.0 * halb - 0.6 ) * vec2( hz( i + 54.0 ), hz( i + 55.0 ) ), d2 = halb - abs( f - m + 0.22 * ( vec2( rz( q * 2.0 ), rz( q * 2.0 + 8.0 ) ) - 0.5 ) ); float d = min( d2.x, d2.y );
          a = mix( a, a * ( hz( i + 56.0 ) > 0.45 ? vec3( 0.8, 0.82, 0.9 ) : vec3( 1.15, 1.12, 1.07 ) ), smoothstep( 0.0, aa + 0.05, d ) ); a *= 1.0 - 0.35 * smoothstep( 0.05 + aa, 0.03, abs( d ) ) * step( 0.3, rz( q * 1.7 ) ); a *= 1.0 + 0.2 * smoothstep( 0.03, 0.0, abs( d - 0.09 ) ) * nah;
        } else if ( h < 0.16 ) {   // oil where cars stand
          vec2 m = z * ( 0.3 + 0.4 * vec2( hz( i + 57.0 ), hz( i + 58.0 ) ) ); float d = 0.3 + 0.5 * hz( i + 59.0 ) - length( ( f - m ) * vec2( 1.0, 0.7 ) ) + 0.5 * ( rz( q * 2.4 ) - 0.5 ) + 0.12 * ( rz( q * 9.0 ) - 0.5 ), k = smoothstep( 0.0, 0.02 + aa, d ); a *= 1.0 - 0.52 * k - 0.12 * smoothstep( -0.14, -0.12, d ); glatt = max( glatt, 0.45 * k ); }
        vec2 zs = vec2( 13.0, 19.0 ); i = floor( q / zs + 0.37 ); f = ( fract( q / zs + 0.37 ) - 0.5 ) * zs; h = hz( i + 61.0 );
        if ( h > 0.66 ) { float w = 0.22 * ( hz( i + 62.0 ) - 0.5 ); f.x += f.y * w + 0.02 * f.y * f.y * ( hz( i + 63.0 ) - 0.5 ); float l = 3.0 + 5.0 * hz( i + 64.0 ), sp = abs( abs( f.x ) - 0.78 );   // both wheels of one hard stop
          a *= 1.0 - 0.42 * smoothstep( 0.13 + aa, 0.1, sp ) * ( 1.0 - 0.6 * smoothstep( 0.03, 0.015, sp ) ) * smoothstep( l, l - 2.0, abs( f.y ) ) * smoothstep( 0.3, 0.5, rz( vec2( f.x * 9.0, q.y * 0.9 ) ) ); }
        return a;
      }
      float riss( vec2 p ) { p += ( vec2( hz( floor( p * 3.1 ) ), hz( floor( p * 3.1 ) + 5.0 ) ) - 0.5 ) * 0.09 + ( vec2( rz( p * 4.0 ), rz( p * 4.0 + 3.0 ) ) - 0.5 ) * 0.3; p += ( vec2( rz( p * 0.9 ), rz( p * 0.9 + 9.0 ) ) - 0.5 ) * 1.6; float a = abs( rz( p * 0.23 + 4.0 ) - 0.5 ); return smoothstep( 0.0045, 0.0, a ) * step( 0.52, rz( p * 0.11 + 20.0 ) ); }
      // concrete under the brush: strokes along the slab, slabs cast later in another grey, rain marks, cracks with a light lip
      vec3 beton( vec3 c, vec2 q, float h, float neu, float hs, float mittel, float nah ) {
        c *= 0.93 + 0.13 * smoothstep( 0.4, 0.58, rz( vec2( q.x * 1.3, q.y * 7.0 ) + h * 30.0 ) ); c = mix( c, c * vec3( 0.8, 0.85, 0.95 ), step( 0.86, neu ) );
        float fl = rz( q * 0.42 + 70.0 ) + 0.16 * mittel; c = mix( c, c * vec3( 0.76, 0.74, 0.86 ), 0.8 * smoothstep( 0.66, 0.675, fl ) ); c = mix( c, c * vec3( 1.1, 1.07, 1.0 ), smoothstep( 0.35, 0.34, fl ) );
        float an = step( 0.45, hs ), rs = riss( q * 0.9 + 5.0 ) * an; return c * ( 1.0 - 0.5 * rs ) * ( 1.0 + 0.22 * riss( q * 0.9 + 5.01 ) * an * ( 1.0 - rs ) * nah );
      }
      // pavement (visual overhaul, section 10): mended slabs and iron covers set into single slabs. p: metres from the slab's middle, g: its size, id: its number
      float kiste( vec2 p, vec2 h ) { vec2 d = abs( p ) - h; return max( d.x, d.y ); }
      vec3 flicken( vec3 c, vec3 stein, vec2 q, vec2 p, vec2 g, vec2 id, float aa ) {
        float h = hz( id + 53.0 );
        if ( h > 0.95 ) {   // cast anew: pale and smooth, cut round with the saw
          float d = kiste( p, g * 0.5 - 0.09 ); vec3 neu = stein * vec3( 1.1, 1.1, 1.12 ) * ( 0.95 + 0.1 * rz( q * vec2( 7.0, 1.5 ) ) );
          c = mix( c, neu, smoothstep( aa, -aa, d ) ); c *= 1.0 - 0.45 * smoothstep( 0.022 + aa, 0.012, abs( d ) );
        } else if ( h > 0.9 ) {   // a trench filled with asphalt, its edge torn
          vec2 halb = g * vec2( 0.16 + 0.2 * hz( id + 54.0 ), 0.2 + 0.2 * hz( id + 55.0 ) ); float d = kiste( p - ( g * 0.5 - halb - 0.1 ) * ( vec2( hz( id + 56.0 ), hz( id + 57.0 ) ) * 2.0 - 1.0 ), halb ) + 0.1 * ( rz( q * 6.0 ) - 0.5 );
          vec3 teer = vec3( 0.14, 0.14, 0.17 ) * ( 1.0 + 0.5 * step( 0.72, rz( q * 17.0 ) ) );
          c = mix( c, teer, smoothstep( aa, -aa, d ) ); c = mix( c, vec3( 0.04, 0.035, 0.05 ), 0.8 * smoothstep( 0.03 + aa, 0.015, abs( d ) ) );
        }
        return c;
      }
      vec3 deckel( vec3 c, vec2 p, vec2 g, vec2 id, float aa ) {
        float art = hz( id + 47.0 ), r = min( 0.36, g.y * 0.34 ); if ( hz( id + 43.0 ) < 0.93 || g.x < 0.9 ) return c;
        vec3 eisen = vec3( 0.12, 0.105, 0.11 ), rost = vec3( 0.24, 0.13, 0.08 ), licht = vec3( 0.42, 0.37, 0.34 ); float d, rille;
        if ( art < 0.5 ) { float l = length( p ); d = l - r;   // round manhole: rim ring, a field of studs, two holes for the hook
          vec2 z = fract( p / 0.085 ) - 0.5; rille = max( smoothstep( 0.016 + aa, 0.008, abs( l - r + 0.055 ) ), step( max( abs( z.x ), abs( z.y ) ), 0.24 ) * step( l, r - 0.1 ) * -1.0 );
          rille = max( rille, step( length( vec2( abs( p.x ) - r * 0.55, p.y ) ), 0.028 ) ); }
        else if ( art < 0.8 ) { d = kiste( p, vec2( r * 1.25, r * 0.85 ) );   // two lids of a cable shaft
          rille = max( smoothstep( 0.012 + aa, 0.006, abs( p.x ) ), step( kiste( vec2( abs( p.x ) - r * 0.6, p.y ), vec2( 0.06, 0.016 ) ), 0.0 ) ); rille = max( rille, -step( 0.6, fract( ( p.x + p.y ) / 0.11 ) ) * step( d, -0.05 ) ); }
        else { vec2 k = p - vec2( g.x * 0.22, 0.0 ); d = length( k ) - 0.13; rille = smoothstep( 0.012 + aa, 0.006, abs( d + 0.04 ) ); }   // a valve cap
        float nah = clamp( 1.5 - aa * 14.0, 0.0, 1.0 ); vec3 m = mix( eisen, rost, 0.6 * step( 0.55, rz( p * 9.0 + id ) ) );
        m = mix( m, licht * 0.8, max( -rille, 0.0 ) * 0.75 * nah ); m = mix( m, vec3( 0.025, 0.02, 0.035 ), max( rille, 0.0 ) * nah );
        m = mix( m, licht, smoothstep( 0.03, 0.012, abs( d + 0.018 ) ) * step( 0.0, p.y - p.x * 0.4 ) * nah );
        c *= 1.0 - 0.4 * smoothstep( 0.05 + aa, 0.02, abs( d - 0.025 ) );   // the dark gap of its bed
        return mix( c, m, smoothstep( aa, -aa, d ) );
      }
      // what gathers at the foot of the houses: grainy brown dust, a darker line in the corner, moss and leaves. haus: metres to the wall
      vec3 hausfuss( vec3 c, vec2 q, float haus, float nah ) {
        if ( haus > 1.7 ) return c;
        float s = haus + 0.6 * ( rz( q * 1.7 + 71.0 ) - 0.5 ) + 0.3 * ( rz( q * 7.0 ) - 0.5 ), korn = 0.55 + 0.45 * step( 0.42, rz( q * 19.0 ) * 0.6 + rz( q * 5.0 ) * 0.4 );
        c = mix( c, c * vec3( 0.84, 0.74, 0.62 ), korn * smoothstep( 1.1, 0.55, s ) ); c = mix( c, c * vec3( 0.76, 0.69, 0.64 ), smoothstep( 0.5, 0.34, s ) );
        c = mix( c, vec3( 0.12, 0.17, 0.07 ), 0.6 * smoothstep( 0.55, 0.3, s ) * step( 0.6, rz( q * 3.3 + 9.0 ) ) * step( 0.4, rz( q * 13.0 ) ) );
        return laub( q, c, smoothstep( 0.8, 0.15, s ) * 0.2 * nah );
      }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      int stoff = int( vStoff + 0.5 ); float nassen = 0.0, ufer = 0.0, glatt = 0.0; vec3 risslicht = vec3( 0.0 );
      { vec2 q = vWP.xz; vec3 c = diffuseColor.rgb; float gross = rz( q * 0.13 ), mittel = rz( q * 0.7 + 7.0 ), fein = rz( q * 9.0 ), nah = clamp( 1.0 - fwidth( q.x ) * 14.0, 0.0, 1.0 );
        float ton = smoothstep( 0.44, 0.56, gross + 0.12 * ( mittel - 0.5 ) );
        if ( stoff == 0 || stoff == 3 || stoff == 4 || ( stoff > 7 && stoff < 14 ) ) {   // cool blue-grey road, two painted tones; 8..13 marks of brooklynstrasse.js
          vec3 a = vec3( 0.13, 0.152, 0.18 ) * mix( 0.93, 1.08, ton ), feld = c;
          float mitte = q.y > 44.0 || q.y < -29.0 ? 0.0 : 3.75 * ( 1.0 - cos( ( 44.0 - q.y ) / 73.0 * 6.2831853 ) ), quer = q.x - mitte, aa = length( fwidth( q ) ) * 0.6;
          float spur = smoothstep( 0.75, 0.45, abs( abs( abs( quer ) - 3.0 ) - 0.8 ) ) * step( abs( quer ), 6.0 ); a *= 1.0 + 0.1 * spur;
          // two batches of asphalt with a bitumen seam
          float naht = quer - 2.9 + 0.12 * sin( q.y * 0.7 ) + 0.05 * sin( q.y * 2.3 );
          a *= mix( vec3( 1.09, 1.07, 1.03 ), vec3( 0.93, 0.95, 1.02 ), smoothstep( -0.02, 0.02, naht ) ); a *= 1.0 - 0.42 * smoothstep( 0.045 + aa, 0.03, abs( naht ) ) * step( abs( q.y + 40.0 ), 60.0 + step( -28.0, q.y ) * 200.0 );
          // dirt along the kerb: two crisp brown washes with leaves in them
          float rand = max( 6.0 - abs( quer ), 6.0 - abs( q.y + 40.0 ) ); if ( rand > -0.5 && rand < 1.8 ) {
            float s = rand + 0.75 * ( mittel - 0.5 ) + 0.14 * ( fein - 0.5 ); a = mix( a, vec3( 0.25, 0.19, 0.17 ), 0.34 * smoothstep( 0.86 + aa, 0.82, s ) + 0.34 * smoothstep( 0.36 + aa, 0.32, s ) );
            a = laub( q, a, smoothstep( 1.0, 0.1, s ) * 0.5 * nah * smoothstep( 0.3, 0.6, gross + 0.2 ) );
          }
          a = asphalt( a, q, aa, glatt );
          { float rs = riss( q ); a = mix( a, vec3( 0.03, 0.035, 0.06 ), rs * 0.8 );   // some cracks glow gold, with a violet breath beside them
            float gl = smoothstep( 0.5, 0.62, rz( q * 0.06 + 31.0 ) + 0.25 * max( uStufe - 1.0, 0.0 ) ) * uStufe * smoothstep( 0.55, 0.9, uStufe ); risslicht = vec3( 1.5, 0.75, 0.16 ) * rs * gl * smoothstep( 0.4, 0.62, mittel ); }
          if ( stoff == 0 ) c = a;
          else if ( stoff < 5 ) { float ab = rz( q * 5.2 + 2.0 ) * 0.5 + fein * 0.26 + mittel * 0.3 + 0.07 * spur; c = mix( c * mix( 1.0, 0.82, smoothstep( 0.5, 0.52, ab ) ), a * 1.07, smoothstep( 0.625, 0.635, ab ) ); }   // paint: fresh, dirty, gone (first where wheels run)
          else if ( stoff == 8 ) {   // repair patch: own tone, lighter cut edge, dark seam of bitumen
            float d = feld.r * 0.3 + 0.035 * ( fein - 0.5 ), t = feld.g; vec3 b = a * ( t < 0.5 ? mix( vec3( 0.66, 0.69, 0.78 ), vec3( 0.95 ), t * 2.0 ) : mix( vec3( 1.0 ), vec3( 1.35, 1.28, 1.22 ), t * 2.0 - 1.0 ) );
            b *= 1.0 + 0.09 * step( 0.5, fract( ( q.x * 0.9 + q.y * 0.25 ) * 0.62 + feld.b * 5.0 ) ); b *= 1.0 + 0.3 * smoothstep( 0.115, 0.1, d );
            c = mix( vec3( 0.03, 0.034, 0.06 ), b, smoothstep( 0.066, 0.076 + aa, d ) ); glatt = 0.4 * smoothstep( 0.08, 0.06, d ); if ( d < 0.0 ) c = a; }
          else if ( stoff == 9 ) {   // puddle: damp rim, bright edge of the water, sky
            float d = feld.r + 0.09 * ( mittel - 0.5 ) + 0.03 * ( fein - 0.5 ); c = a * mix( 1.0, 0.55, smoothstep( 0.05, 0.05 + aa, d ) ); nassen = smoothstep( 0.17, 0.175 + aa, d ); ufer = nassen * smoothstep( 0.2 + aa, 0.185, d ); glatt = 0.5 * step( 0.05, d ); }
          else if ( stoff == 10 ) {   // pothole: crumbled rim, lit on the far side from the sun, brown gravel in the ground
            float d = feld.r + 0.2 * ( fein - 0.5 ), l = feld.g; c = d < 0.1 ? a : d < 0.24 ? a * 1.75 : d < 0.52 ? mix( vec3( 0.022, 0.02, 0.05 ), vec3( 0.34, 0.24, 0.2 ), smoothstep( 0.45, 0.55, l ) ) : mix( vec3( 0.14, 0.09, 0.09 ), vec3( 0.2, 0.135, 0.11 ), step( 0.5, fein ) ); }
          else if ( stoff == 11 ) {   // oil with one clear ring of colours
            float d = feld.r + 0.16 * ( mittel - 0.5 ) + 0.05 * ( fein - 0.5 ), k = smoothstep( 0.1, 0.12 + aa, d ); c = mix( a, a * 0.36, k ); glatt = 0.6 * k;
            c += ( 0.5 + 0.5 * cos( d * 26.0 + vec3( 0.0, 2.1, 4.2 ) ) ) * vec3( 0.16, 0.11, 0.24 ) * smoothstep( 0.18, 0.3, d ) * smoothstep( 0.62, 0.5, d ); }
          else if ( stoff == 12 ) { float e = 1.0 - abs( 2.0 * feld.r - 1.0 ) + 0.5 * ( fein - 0.5 ), k = smoothstep( 0.3, 0.36 + aa * 4.0, e ); c = mix( a, vec3( 0.032, 0.036, 0.066 ), k ); glatt = 0.45 * k; }
          else { float e = 1.0 - abs( 2.0 * feld.r - 1.0 ), k = smoothstep( 1.0 - feld.b, 1.12 - feld.b, 0.25 + 0.55 * fein + 0.2 * step( 0.3, e ) ); c = mix( a, vec3( 0.034, 0.036, 0.055 ), 0.82 * k * ( 1.0 - 0.4 * step( 0.36, abs( 2.0 * feld.r - 1.0 ) ) * step( abs( 2.0 * feld.r - 1.0 ), 0.5 ) ) ); }   // rubber with two grooves
        } else if ( stoff == 1 || stoff == 5 || stoff == 6 ) {
          vec2 g = stoff == 5 ? vec2( 2.4 ) : vec2( stoff == 6 ? 4.5 : 2.1 ), id = floor( q / g ), f = fract( q / g );
          if ( stoff == 1 ) {   // slabs of different lengths, some rows split
            float z = hz( vec2( id.y, 3.0 ) ); f.x = q.x / g.x + z * 3.0; id.x = floor( f.x ); float o0 = 0.5 * hz( id ), o1 = 1.0 + 0.5 * hz( id + vec2( 1.0, 0.0 ) ), x = f.x - id.x; if ( x < o0 ) { id.x -= 1.0; o1 = o0 + 1.0; x += 1.0; o0 = 0.5 * hz( id ); }
            g.x *= o1 - o0; f.x = ( x - o0 ) / ( o1 - o0 ); if ( hz( id + 31.0 ) > 0.72 ) { f.y *= 2.0; id.y += 0.37 * floor( f.y ) + 0.11; f.y = fract( f.y ); g.y *= 0.5; }
          }
          float d = platte( f, g, stoff == 1 ? 0.07 : 0.02 ), h = hz( id ), aa = length( fwidth( q ) );
          if ( stoff == 1 ) d -= 0.09 * smoothstep( 0.6, 0.7, rz( q * 5.5 + 50.0 ) ) * smoothstep( 0.5, 0.62, rz( q * 0.8 + 12.0 ) );   // chips off the edges
          float fuge = mix( 1.0, smoothstep( 0.012 - aa * 0.5, 0.03 + aa * 0.5, d ), clamp( 1.6 - aa * 14.0, 0.25, 1.0 ) );
          c *= ( h > 0.93 ? 1.17 : h > 0.8 ? 1.08 : h < 0.08 ? 0.74 : h < 0.2 ? 0.87 : h < 0.35 ? 0.95 : 1.0 ) * mix( 0.95, 1.05, ton ); if ( h < 0.08 ) c *= vec3( 0.96, 0.97, 1.06 );
          if ( stoff == 1 ) {
            float hs = hz( id + 17.0 ), senk = step( 0.93, hs ), bruch = step( 0.9, hz( id + 23.0 ) );
            c *= 1.0 - 0.22 * senk * smoothstep( 0.32, 0.0, ( 1.0 - f.y ) * g.y );                                            // sunken slab: shade under one rim
            c *= 1.0 + dot( f - 0.5, vec2( hs, h ) - 0.5 ) * ( hs > 0.7 ? 0.62 : 0.26 );   // every slab lies a little tilted: painted light runs across it
            c = mix( c, c * vec3( 0.55, 0.5, 0.62 ), bruch * smoothstep( 0.03, 0.0, abs( f.x * g.x + f.y * g.y * 0.8 - 0.55 - 0.16 * rz( q * 5.0 ) ) ) );   // broken corner
            c *= 1.0 - 0.45 * fleck( q, 1.1, 0.032, 0.0 ) * nah; c *= 1.0 - 0.1 * smoothstep( 0.6, 0.63, rz( q * 0.9 + 40.0 ) * 0.75 + fein * 0.25 );   // gum, stains
            c = beton( c, q, h, hz( id + 37.0 ), hs, mittel, nah );
            float rd = smoothstep( 0.17, 0.05, d + 0.22 * ( rz( q * 3.1 + 15.0 ) - 0.3 ) ); c = mix( c, c * mix( vec3( 0.72, 0.66, 0.74 ), vec3( 0.62, 0.74, 0.5 ), step( 0.66, rz( q * 0.31 + 44.0 ) ) ), 0.75 * rd * nah );
            c *= 1.0 + 0.2 * nah * smoothstep( 0.075, 0.05, d ) * ( step( f.x * g.x, 0.09 ) + step( f.y * g.y, 0.09 ) ) * step( 0.35, rz( q * 2.7 + 8.0 ) );   // painted light on the rims that look at the sun
            float haus = feldBei( q ).x * ${WEIT.toFixed(1)}; vec2 p = ( f - 0.5 ) * g;
            if ( dot( raumlicht( vWP ), vec3( 1.0 ) ) < 0.01 ) {   // not on the floors of rooms
              c = flicken( c, diffuseColor.rgb, q, p, g, id, aa ); if ( haus > 0.9 ) c = deckel( c, p, g, id, aa ); c = hausfuss( c, q, haus, nah ); }
          }
          cNaht = 1.0 - fuge; c = mix( c * ${v3([0.5, 0.5, 0.54], [0.5, 0.46, 0.62])}, c * ( 1.0 + 0.13 * smoothstep( 0.1, 0.05, d ) ), stoff == 5 ? max( fuge, 0.6 ) : fuge );
        } else if ( stoff == 2 ) {   // plaza: cells laid with one to four stones each, round corners
          vec2 z = vec2( 1.7, 1.26 ), st = q / z; st.x += 0.5 * mod( floor( st.y ), 2.0 ) + 0.2 * hz( vec2( floor( st.y ), 9.0 ) ); vec2 id = floor( st ), f = fract( st ); float w = hz( id + 5.0 );
          vec2 t = w < 0.2 ? vec2( 1.0 ) : w < 0.45 ? vec2( 2.0, 1.0 ) : w < 0.62 ? vec2( 1.0, 2.0 ) : w < 0.86 ? vec2( 2.0 ) : vec2( 3.0, 2.0 ); f *= t; id += floor( f ) * 0.31; f = fract( f ); vec2 g = z / t; float d = platte( f, g, 0.09 ), h = hz( id );
          float fern = clamp( fwidth( q.x ) * 5.0, 0.0, 1.0 ); vec3 stein = c * ( h > 0.84 ? 1.1 : h < 0.16 ? 0.84 : h < 0.4 ? 0.94 : 1.0 ) * mix( vec3( 1.0 ), vec3( 0.96, 0.98, 1.06 ), step( 0.7, hz( id + 3.0 ) ) );
          stein *= 1.0 + 0.12 * smoothstep( 0.075, 0.045, d ) * step( 0.4, f.y ) - 0.1 * smoothstep( 0.075, 0.045, d ) * step( f.y, 0.4 ); stein *= 1.0 - 0.3 * fleck( q, 1.1, 0.03, 4.0 ) * nah - 0.09 * smoothstep( 0.6, 0.63, rz( q * 0.8 + 60.0 ) * 0.75 + fein * 0.25 );
          stein = beton( stein, q, h, hz( id + 37.0 ), hz( id + 17.0 ), mittel, nah );
          cNaht = ( 1.0 - smoothstep( 0.014, 0.036, d ) ) * ( 1.0 - fern ); c = mix( mix( c * ${v3([0.56, 0.54, 0.58], [0.55, 0.5, 0.66])}, stein, smoothstep( 0.014, 0.036, d ) ), stein * 0.96, fern ) * mix( 0.95, 1.05, ton );
          nassen = smoothstep( 0.72, 0.74, gross ) * uNass;
        } else if ( stoff == 7 && c.g > c.r * 0.98 ) { float fe; c = wiese( q, c, fe ); glatt = 0.2 * fe; }
        else if ( stoff != 14 ) c *= mix( 0.85, 1.12, ton );
        if ( stoff == 1 || stoff == 2 || stoff == 5 ) pinselschicht( c, q, 3.2, ${wahl('0.35', '0.0')}, glatt );   // pavements; the road has its own painting
        c = bodenlicht( c, q ); diffuseColor.rgb = c * mix( vec3( 1.0 ), vec3( 0.62 ), nassen ); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += risslicht + diffuseColor.rgb * ( raumlicht( vWP ) + malLicht( vWP, vec3( 0.0, 1.0, 0.0 ) ) ); if ( nassen > 0.0 ) totalEmissiveRadiance += pfuetze( normalize( vWP - cameraPosition ), vWP ) * nassen + vec3( 0.5, 0.42, 0.62 ) * ufer * 0.3;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix( stoff == 0 ? 0.88 : 0.8, 0.12, nassen ) - glatt;');
  };
  m.customProgramCacheKey = () => 'brooklyn_grund';
  return m;
}

// leaves: painted sprigs (brooklyngruen.js), lit as one round crown, sun shining through from behind
export function laubStoff(bild) {
  const m = new THREE.MeshStandardMaterial({ map: bild, vertexColors: true, roughness: 0.75, alphaTest: 0.45, side: THREE.DoubleSide });
  m.defines = { ...m.defines, COMIC_GLATT: '' };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = WIND; sh.vertexShader = 'uniform float uWind; varying vec2 vLaubTon;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 wo = vec3( 0.0 );
        #ifdef USE_INSTANCING
          wo = instanceMatrix[ 3 ].xyz;
        #endif
        float ph = wo.x * 0.21 + wo.z * 0.17, h = max( position.y - 2.5, 0.35 ); transformed.x += ( sin( uWind * 0.9 + ph ) * 0.035 + sin( uWind * 2.7 + position.x * 2.0 + position.y * 3.0 + ph ) * 0.018 ) * h; transformed.z += cos( uWind * 0.8 + ph * 1.3 + position.y ) * 0.03 * h;
        // every tree (and every patch of shrubs) has a tone of its own
        vec2 q = wo.xz + ( wo.x == 0.0 && wo.z == 0.0 ? floor( position.xz / 3.0 ) * 3.0 : vec2( 0.0 ) ); vLaubTon = fract( sin( vec2( dot( q, vec2( 12.9898, 78.233 ) ), dot( q, vec2( 39.346, 11.135 ) ) ) ) * 43758.5453 ); }`);
    // the card's own back side must not turn the crown's normal round
    sh.fragmentShader = 'varying vec2 vLaubTon;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix( 0.84, 1.14, vLaubTon.x ) * mix( vec3( 0.93, 1.02, 1.08 ), vec3( 1.12, 0.98, 0.86 ), vLaubTon.y );').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance += diffuseColor.rgb * vec3( 0.1, 0.11, 0.08 );
      #if NUM_DIR_LIGHTS > 0
        { float durch = pow( saturate( dot( normalize( vViewPosition ), -directionalLights[ 0 ].direction ) * 0.5 + 0.5 ), 3.0 ) * saturate( 0.55 - 0.45 * dot( normal, normalize( vViewPosition ) ) + 0.3 ); totalEmissiveRadiance += diffuseColor.rgb * diffuseColor.rgb * directionalLights[ 0 ].color * vec3( 1.0, 0.95, 0.5 ) * durch * 0.16; }
      #endif`);
  };
  m.customProgramCacheKey = () => 'brooklyn_laub';
  return m;
}

// sign atlas: one canvas, one material, every sign a quad on it
const SCHILDER = {
  bodega_gross: ['BODEGA', '#c9282d', '#efe2c4', 900], bodega: ['FRUIT · COFFEE · DELI', '#4a2a20', '#f6d58a', 700], buch: ['PANEL COMICS', '#2b2350', '#ffd23a', 900], cafe: ['BRICK & BEAN', '#5a3420', '#f8dca0', 700], musik: ['BLUE NOTE RECORDS', '#22314f', '#f2e2b8', 700],
  friseur: ['TONY’S BARBER SHOP', '#7a2520', '#f4e3c0', 700], pizza: ['PIZZA BY THE SLICE', '#7a2a20', '#ffe08a', 800], wascherei: ['WASH & FOLD', '#1f4a55', '#eaf4e8', 700], lager: ['STORAGE & SUPPLY', '#3f4a44', '#d8d2b8', 700], station: ['STATION 9  ·  SUBWAY', '#14201c', '#ffffff', 700], depot: ['FIRE STATION 9', '#8f2620', '#ffe9b8', 900], uptown: ['STATION 9  ·  UPTOWN', '#14201c', '#ffcd48', 800], gleis_zu: ['TRACK CLOSED', '#283d54', '#ffe9b8', 900], motor9: ['ENGINE 9', '#f7e9cb', '#a82a22', 900], hof: ['COURTYARD', '#23262b', '#f4dca4', 700],
  transit: ['BROOKLYN TRANSIT DEPOT', '#123f4a', '#ffe3ae', 800], yard: ['YARD CONTROL', '#c5352b', '#fff0d2', 800],
  taco: ['TACOS · BURGERS', '#b5402a', '#ffe6a8', 900], halle: ['EL MARKET', '#1f4a45', '#ffd98a', 800], blumen: ['FLOWERS', '#6a3558', '#ffe4c8', 800], fisch: ['PIER FISH CO.', '#1f4560', '#f0ead2', 800], rad: ['BIKE REPAIR', '#8a4a1c', '#fff0cc', 800],
  fizzy: ['FIZZY!  ·  ICE COLD', '#ff3d8f', '#fff36a', 900], apotheke: ['CORNER PHARMACY', '#14574a', '#eafff2', 800], eule: ['NIGHT OWL', '#33246a', '#f5e663', 900], helios: ['HELIOS  ·  HOME ENERGY', '#16295f', '#ffd86a', 700], personal: ['HELIOS · STAFF ONLY', '#16295f', '#fff4d8', 800], platten_riss: ['IT HUMS IN B FLAT', '#f4e6c8', '#c4322c', 900], platten_staff: ['STAFF', '#7a2520', '#ffe6b0', 900], hof_hier: ['HOLD THE CITY', '#2a1f5c', '#ffd28a', 900], sponsor: ['HELIOS  ✦  PROUD SPONSOR OF THE STREET FESTIVAL', '#1b2f6b', '#ffd86a', 800],
};
export function schilderNetz(liste) {
  const c = document.createElement('canvas'), n = Object.keys(SCHILDER), zeile = 128, H = Math.ceil(n.length * 136 / 512 + 0.25) * 512; c.width = 1024; c.height = H; const x = c.getContext('2d'), lage = {};
  let y = 0; for (const k of n) { const [t, g, v, dick] = SCHILDER[k], h = k === 'bodega_gross' ? 228 : zeile; x.fillStyle = g; x.fillRect(0, y, 1024, h); x.fillStyle = v; x.textAlign = 'center'; x.textBaseline = 'middle'; let gr = h * 0.82; do { x.font = `${dick} ${gr}px "Barlow Condensed", "Arial Narrow", "Liberation Sans Narrow", Arial, sans-serif`; gr -= 2; } while (x.measureText(t).width > 940); x.fillText(t, 512, y + h * 0.53); if (k !== 'bodega_gross') { x.strokeStyle = v; x.globalAlpha = 0.55; x.lineWidth = 4; x.strokeRect(9, y + 9, 1006, h - 18); x.globalAlpha = 1; } lage[k] = [y / H, (y + h) / H]; y += h + 8; }
  const p = [], uv = [], nrm = [], ix = [], v = new THREE.Vector3(), q = new THREE.Vector3();
  for (const s of liste) {
    const m = s.m.clone().multiply(new THREE.Matrix4().makeRotationX(-(s.neig ? s.neig : 0)).setPosition(s.x, s.y, s.z)), [a, b] = lage[s.name], i = p.length / 3;
    for (const [u, w] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { v.set((u - 0.5) * s.b, (w - 0.5) * s.h, 0).applyMatrix4(m); p.push(v.x, v.y, v.z); q.set(0, 0, 1).transformDirection(m); nrm.push(q.x, q.y, q.z); uv.push(u, 1 - (w ? a : b)); }
    ix.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const me = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.03, polygonOffset: true, polygonOffsetFactor: -2 })); me.name = 'schilder'; me.receiveShadow = true; return me;
}
