// A room's own painted light (doku/art: Painted Fracture): inside a described room the picture no longer takes the light of the
// street, but sun through the shop windows (with the shadows of awning, mullions and furniture), lamps, cold fridges, soft corners
// and painted floor, walls and ceiling. Follows the time of day (uFenster) and the rain (uRegen). Frame of the room as in
// stadt_laeden_innen.js: x along the front, z < 0 inwards, y 0 = floor. Another room: one more entry in RAEUME.
import { HAUS_GA, lokalGA, DECKE as DECKE_GA } from './stadt_grandavenue.js';
import { WOHNUNGEN } from './wohnung.js';
import { MOEBEL_LAEDEN } from './stadt_laeden.js';
import { G as GM } from './material.js';

// The Basement: worn boards, old brick with what is left of the plaster, joists overhead
const ANSTRICH_KELLER = (r) => ({
  boden: BODEN_DIELEN(r, [13.75, -1.0], [10.6, -3.4]),
  decke: `c *= 0.8 + 0.2 * rrausch( p.xz * 2.0 ) - 0.25 * smoothstep( 0.6, 0.75, rrausch( p.xz * 0.9 + 3.0 ) );`,
  wand: `( p.x > ${z(r.x[1] - 0.03)} || p.x < ${z(r.x[0] + 0.03)} || p.z < ${z(r.z[0] + 0.03)} || p.z > ${z(r.z[1] - 0.03)} )`,
  waende: `
      vec2 t = vec2( q.x / 0.24, q.y / 0.08 ); t.x += 0.5 * mod( floor( t.y ), 2.0 ); vec2 f = fract( t ); float fuge = smoothstep( 0.0, 0.07, f.x ) * smoothstep( 0.0, 0.16, f.y ), putz = smoothstep( 0.76, 0.775, rrausch( q * 1.3 + 9.0 ) + 0.1 * rrausch( q * 14.0 ) );
      vec3 stein = mix( vec3( 0.2, 0.14, 0.11 ), vec3( 0.42, 0.17, 0.1 ) * ( 0.65 + 0.7 * rzahl( floor( t ) ) ), fuge ); c = mix( stein, vec3( 0.36, 0.27, 0.2 ) * ( 0.8 + 0.3 * rrausch( q * 9.0 ) ), putz );
      c *= 1.0 - 0.35 * smoothstep( 0.5, 0.75, rrausch( q * vec2( 2.0, 4.0 ) + 2.0 ) ) * smoothstep( 0.9, 0.0, p.y );   // damp at the foot`,
});
export const LAMPEN_KIOSK = [   // [x, y, z, colour, strength]: stadt_kiosk_innen.js hangs a lamp at every one of these
  [2.6, 2.75, -2.4, [1.0, 0.72, 0.4], 1.5], [2.0, 2.75, -5.6, [1.0, 0.72, 0.4], 1.1], [6.6, 2.55, -2.2, [1.0, 0.66, 0.36], 1.4], [6.6, 2.55, -4.6, [1.0, 0.66, 0.36], 1.4], [4.5, 3.0, -7.0, [1.0, 0.8, 0.55], 1.0], [8.2, 2.4, -3.4, [1.0, 0.6, 0.3], 0.6], [4.6, 3.2, -10.8, [0.9, 0.75, 0.6], 0.9],
];
// RESTWERT: dim petrol, orange work lamps, narrow cones over the pieces worth something, violet at the forbidden cabinet.
// A sixth number narrows a lamp to a cone straight down (the cosine where it begins).
export const LAMPEN_RESTWERT = [
  [1.55, 2.6, -2.3, [1.0, 0.6, 0.28], 1.0], [3.9, 2.75, -3.6, [1.0, 0.62, 0.3], 0.9], [1.6, 2.35, -6.4, [1.0, 0.7, 0.38], 1.6, 0.45], [6.2, 2.6, -7.6, [1.0, 0.62, 0.3], 1.2],
  [3.4, 2.3, -10.2, [1.0, 0.72, 0.4], 1.5, 0.3], [3.6, 3.4, -11.7, [1.0, 0.7, 0.4], 1.7, 0.35], [7.0, 2.55, -3.6, [1.0, 0.78, 0.48], 2.4, 0.8], [5.7, 2.5, -3.8, [1.0, 0.68, 0.34], 1.6, 0.65], [6.9, 1.9, -11.6, [0.55, 0.22, 1.0], 0.9],
];
const M = MOEBEL_LAEDEN.spaetschicht, R = MOEBEL_LAEDEN.restwert, K = WOHNUNGEN.keller;

// how a room's surfaces are painted (GLSL; in: p, n in the room, stoff; changes c and glanz)
const BODEN_DIELEN = (r, a, b) => `
      float br = floor( p.x / 0.17 ), lang = p.z / 1.3 + rzahl( vec2( br, 3.0 ) ), h1 = rzahl( vec2( br, floor( lang ) ) );
      c *= 0.72 + 0.56 * h1; c *= 1.0 + 0.22 * ( rrausch( vec2( p.x * 38.0, p.z * 2.2 + h1 * 20.0 ) ) - 0.5 );
      c *= mix( 0.45, 1.0, smoothstep( 0.0, 0.07, fract( p.x / 0.17 ) ) * smoothstep( 0.0, 0.01, fract( lang ) ) );
      vec2 wa = vec2( ${z(a[0])}, ${z(a[1])} ), wb = vec2( ${z(b[0])}, ${z(b[1])} ) - wa, q = p.xz - wa; float weg = length( q - wb * clamp( dot( q, wb ) / dot( wb, wb ), 0.0, 1.0 ) );
      float ab = ( 1.0 - smoothstep( 0.25, 0.95, weg + 0.5 * ( rrausch( p.xz * 3.0 ) - 0.5 ) ) ); c = mix( c, c * 1.45 + 0.02, ab * 0.7 ); glanz = 0.25 * ( 1.0 - ab );
      c *= 1.0 - 0.3 * smoothstep( 0.7, 0.82, rrausch( p.xz * 7.0 + 30.0 ) ) * rrausch( p.xz * 1.3 );`;
const ANSTRICH_KIOSK = (r) => ({
  boden: BODEN_DIELEN(r, ...r.weg),   // dark boards, worn pale where everybody walks, scuffed
  decke: `vec2 f = fract( p.xz / 0.62 ) - 0.5; float m = max( abs( f.x ), abs( f.y ) ); c *= 0.9 + 0.16 * smoothstep( 0.3, 0.32, m ) - 0.3 * smoothstep( 0.47, 0.49, m ) + 0.1 * smoothstep( 0.14, 0.12, length( f ) );`,   // pressed tin squares overhead
  wand: `( p.x > 8.68 || p.x < 0.32 || p.z < -12.66 || ( p.z < -8.49 && p.z > -8.52 ) )`,
  waende: `
      if ( p.x > 8.68 && p.y > 0.3 && p.y < 2.0 && p.z > -5.9 && p.z < -0.9 ) {   // cream tiles behind the counter
        vec2 t = vec2( q.x / 0.2, q.y / 0.1 ); t.x += 0.5 * mod( floor( t.y ), 2.0 ); vec2 f = fract( t ); float fuge = smoothstep( 0.0, 0.05, f.x ) * smoothstep( 0.0, 0.1, f.y );
        c = mix( vec3( 0.3, 0.22, 0.16 ), vec3( 0.83, 0.72, 0.52 ) * ( 0.88 + 0.2 * rzahl( floor( t ) ) ), fuge ); c *= 1.0 + 0.12 * smoothstep( 0.6, 0.95, f.y ); glanz = 0.7 * fuge;
      } else if ( p.y > 1.25 ) { c *= 1.0 + 0.07 * step( 0.5, fract( q.x / 0.24 ) ) - 0.12 * smoothstep( 0.55, 0.8, rrausch( q * 1.1 ) ) - 0.14 * smoothstep( 2.6, 3.9, p.y ) * rrausch( q * vec2( 3.0, 0.6 ) ); }   // faded striped paper, soot under the ceiling
      else { float f = fract( q.x / 0.16 ); c *= mix( 0.55, 1.0, smoothstep( 0.0, 0.08, f ) ) * ( 0.85 + 0.3 * rrausch( vec2( q.x * 30.0, q.y * 1.5 ) ) ); c = mix( c, c * 2.0 + 0.02, smoothstep( 0.62, 0.75, rrausch( q * vec2( 5.0, 9.0 ) ) ) * smoothstep( 0.45, 0.05, p.y ) ); }   // red wainscot, kicked at the foot`,
});
const ANSTRICH_RESTWERT = () => ({
  boden: `vec2 t = p.xz / 1.45, f = fract( t ); c *= 0.62 + 0.14 * rzahl( floor( t ) ) + 0.3 * rrausch( p.xz * 2.3 ) + 0.12 * rrausch( p.xz * 19.0 );
      c *= mix( 0.55, 1.0, smoothstep( 0.0, 0.012, f.x ) * smoothstep( 0.0, 0.012, f.y ) );
      float oel = smoothstep( 0.64, 0.86, rrausch( p.xz * 1.7 + 11.0 + rrausch( p.xz * 6.0 ) ) ); c *= 1.0 - 0.32 * oel; glanz = 0.6 * oel + 0.1;`,   // concrete slabs with oil stains
  decke: `c *= 0.7 + 0.3 * rrausch( p.xz * 1.8 ) + 0.1 * rrausch( p.xz * 14.0 );`,
  wand: `( p.x > 7.68 || p.x < 0.32 || p.z < -12.66 )`,
  waende: `
      if ( p.y > 1.25 ) {   // old brick under flaking whitewash
        vec2 t = vec2( q.x / 0.24, q.y / 0.08 ); t.x += 0.5 * mod( floor( t.y ), 2.0 ); vec2 f = fract( t ); float fuge = smoothstep( 0.0, 0.07, f.x ) * smoothstep( 0.0, 0.16, f.y ), putz = smoothstep( 0.4, 0.55, rrausch( q * 0.9 + 4.0 ) );
        vec3 stein = mix( vec3( 0.14, 0.1, 0.09 ), vec3( 0.32, 0.13, 0.09 ) * ( 0.7 + 0.6 * rzahl( floor( t ) ) ), fuge ); c = mix( stein, c * ( 0.85 + 0.25 * rrausch( q * 5.0 ) ), putz );
        c *= 1.0 - 0.2 * smoothstep( 2.6, 3.9, p.y ) * rrausch( q * vec2( 3.0, 0.6 ) ); }
      else { float f = fract( q.x / 0.55 ); c *= mix( 0.6, 1.0, smoothstep( 0.0, 0.03, f ) ) * ( 0.85 + 0.3 * rrausch( q * vec2( 4.0, 2.0 ) ) ); c = mix( c, vec3( 0.2, 0.11, 0.07 ), 0.6 * smoothstep( 0.6, 0.84, rrausch( q * vec2( 3.0, 5.0 ) + 7.0 ) ) * smoothstep( 1.1, 0.0, p.y ) ); glanz = 0.3; }   // petrol sheet metal, rusting from the foot`,
});
export const RAEUME = [{
  haus: 'spaetschicht', anstrich: ANSTRICH_KIOSK, markise: true,
  schatten: [[0.07, 0.07, 0.15], [0.2, 0.15, 0.24]], himmel: [[0.02, 0.03, 0.07], [0.34, 0.3, 0.3]], sonne: [2.4, 1.5, 0.7],
  x: [0.29, 8.71], z: [-12.69, -0.28], lampen: LAMPEN_KIOSK,
  fenster: [[0.55, 3.3, 0.65, 3.1], [5.7, 8.45, 0.65, 3.1], [3.74, 5.26, 0.0, 2.75]],
  moebel: [...M.regale, M.theke, M.truhe, [M.lager[0], 6.2, M.lager[2], M.lager[3], M.lager[4]]],   // they throw shadows and darken the floor round them
  kalt: [M.kuehl[0], M.kuehl[1], M.kuehl[3]],   // the fridges' front: x0, x1, z
  weg: [[4.5, -0.4], [5.7, -3.4]],   // where the floor is walked pale: from the door to the till
}, {
  haus: 'restwert', anstrich: ANSTRICH_RESTWERT, x: [0.29, 7.71], z: [-12.72, -0.28], staub: 0.02, lampen: LAMPEN_RESTWERT,
  schatten: [[0.06, 0.13, 0.16], [0.13, 0.25, 0.28]], himmel: [[0.02, 0.04, 0.08], [0.28, 0.38, 0.4]], sonne: [1.7, 1.15, 0.6],
  fenster: [[0.55, 2.8, 0.65, 3.1], [5.2, 7.45, 0.65, 3.1], [3.2, 4.8, 0.0, 2.8]],
  moebel: [...R.regale, R.theke, R.bank, R.wuehl, R.tvs, R.schraenke, R.hinten, R.verboten, R.automat],
}, {   // The Basement: dim, warm by the sofa, a tube that will not make up its mind, headlights wandering over the ceiling
  h: { y: K.boden, S: [K.s] }, decke: K.decke, anstrich: ANSTRICH_KELLER, x: [K.raum[0] - 0.01, K.raum[1] + 0.01], z: [K.raum[2] - 0.01, K.raum[3] + 0.01], staub: 0.03,
  lampen: [[12.75, 1.45, -4.55, [1.0, 0.62, 0.3], 1.3], [9.05, 1.15, -4.7, [1.0, 0.66, 0.36], 0.7], [13.4, 1.75, -4.55, [1.0, 0.78, 0.5], 0.9], [13.8, 2.25, -2.6, [0.85, 0.9, 1.0], 0.7], [9.2, 1.6, -1.3, [1.0, 0.7, 0.4], 0.8, 0.45]],
  schatten: [[0.11, 0.09, 0.14], [0.22, 0.2, 0.24]], himmel: [[0.03, 0.04, 0.09], [0.3, 0.3, 0.32]], sonne: [1.8, 1.2, 0.6],
  fenster: K.fenster, moebel: Object.values(K.moebel),
  extra: `
    { float f = 1.0 - 0.75 * step( 0.9, fract( sin( floor( uUhr * 13.0 ) * 12.9898 ) * 43758.5453 ) ) * step( 0.55, sin( uUhr * 0.8 ) );   // the neon tube
      vec3 w = vec3( clamp( p.x, 11.1, 12.3 ), 2.32, -2.4 ) - p; float e = dot( w, w ); licht += vec3( 0.62, 0.85, 0.78 ) * f * 0.85 / ( 1.0 + e * 1.1 ) * ( 0.35 + 0.65 * max( dot( n, w * inversesqrt( e + 1e-4 ) ), 0.0 ) ); }
    if ( n.y < -0.5 || abs( n.z ) > 0.7 ) { float lauf = fract( uUhr / 8.0 ) * 3.2, mitte = 7.0 + lauf * 9.0;   // a car passes outside
      licht += vec3( 1.0, 0.86, 0.6 ) * smoothstep( 0.5, 0.0, abs( p.x + p.z * 0.55 - mitte ) ) * smoothstep( 1.4, 2.3, p.y ) * ( 0.12 + 0.6 * ( 1.0 - tag ) ); }`,
}];

const z = (v) => v.toFixed(4), v3 = (a) => `vec3( ${a.map(z).join(', ')} )`, v4 = (a) => `vec4( ${a.map(z).join(', ')} )`;
function raum(r, i) {
  const h = r.h || HAUS_GA[r.haus], s = h.S[0], DECKE = r.decke || DECKE_GA, o = lokalGA(s, 0, 0), X = lokalGA(s, 1, 0), Z = lokalGA(s, 0, 1), ex = [X[0] - o[0], X[1] - o[1]], ez = [Z[0] - o[0], Z[1] - o[1]], A = r.anstrich(r);
  return `
  float moebel${i}( vec3 p, vec3 l ) { float frei = 1.0;   // sun behind a piece of furniture
    ${r.moebel.map(([x0, x1, z0, z1, hh]) => `{ vec3 t0 = ( vec3( ${z(x0)}, 0.0, ${z(z0)} ) - p ) / l, t1 = ( vec3( ${z(x1)}, ${z(hh)}, ${z(z1)} ) - p ) / l, n = min( t0, t1 ), f = max( t0, t1 ); float a = max( max( n.x, n.y ), n.z ), e = min( min( f.x, f.y ), f.z ); frei *= 1.0 - smoothstep( 0.0, 0.08, e - max( a, 0.0 ) ); }`).join('\n    ')}
    return frei; }
  float fenster${i}( vec3 p, vec3 l ) { float t = ( -0.3 - p.z ) / l.z; vec2 q = p.xy + l.xy * t; float s = 0.0;   // does the ray to the sun leave through a window?
    ${r.fenster.map(([x0, x1, y0, y1]) => `s += smoothstep( 0.0, 0.05, q.x - ${z(x0)} ) * smoothstep( 0.0, 0.05, ${z(x1)} - q.x ) * smoothstep( 0.0, 0.05, q.y - ${z(y0)} ) * step( q.y, ${z(y1)} )${y0 > 0.1 ? ` * smoothstep( 0.035, 0.065, abs( q.x - ${z((x0 + x1) / 2)} ) ) * smoothstep( 0.03, 0.06, abs( q.y - ${z(y1 - 0.6)} ) )` : ''};`).join('\n    ')}
    return s${r.markise ? ' * smoothstep( 0.0, 0.05, 2.5 - 0.13 * abs( sin( q.x * 7.854 ) ) - q.y )' : ''}; }${r.markise ? "   // the awning's scallops cut the top off" : ''}
  bool raum${i}( inout vec3 farbe, vec3 albedo, int stoff, vec3 wp, vec3 wn ) {
    vec2 d = wp.xz - vec2( ${z(o[0])}, ${z(o[1])} ); vec3 p = vec3( dot( d, vec2( ${z(ex[0])}, ${z(ex[1])} ) ), wp.y - ${z(h.y)}, dot( d, vec2( ${z(ez[0])}, ${z(ez[1])} ) ) );
    if ( p.x < ${z(r.x[0])} || p.x > ${z(r.x[1])} || p.z < ${z(r.z[0])} || p.z > ${z(r.z[1])} || p.y < -0.05 || p.y > ${z(DECKE + 0.02)} ) return false;
    vec3 n = vec3( dot( wn.xz, vec2( ${z(ex[0])}, ${z(ex[1])} ) ), wn.y, dot( wn.xz, vec2( ${z(ez[0])}, ${z(ez[1])} ) ) ), cam; d = cameraPosition.xz - vec2( ${z(o[0])}, ${z(o[1])} ); cam = vec3( dot( d, vec2( ${z(ex[0])}, ${z(ex[1])} ) ), cameraPosition.y - ${z(h.y)}, dot( d, vec2( ${z(ez[0])}, ${z(ez[1])} ) ) );
    vec3 c = albedo, v = normalize( cam - p ); float glanz = stoff == 3 || stoff == 5 ? 0.5 : stoff == 4 || stoff == 16 || stoff == 17 ? 0.8 : 0.0;
    bool boden = n.y > 0.9 && p.y < 0.03;
    if ( boden ) {
      ${A.boden}
    } else if ( n.y < -0.9 && p.y > ${z(DECKE - 0.05)} ) {
      ${A.decke}
    } else if ( abs( n.y ) < 0.3 && ${A.wand} ) {   // the walls themselves
      vec2 q = vec2( abs( n.x ) > 0.5 ? p.z : p.x, p.y );${A.waende}
    } else if ( stoff == 2 || stoff == 16 ) { float l = abs( n.y ) > 0.6 ? p.z : p.y; c *= 0.82 + 0.34 * rrausch( vec2( ( p.x + p.z ) * 34.0, l * 2.5 ) ) * 0.6 + 0.2 * rrausch( vec2( p.x + p.z, l ) * 5.0 ); }   // grain
    else c *= 0.92 + 0.16 * rrausch( vec2( p.x + p.z, p.y ) * 4.0 );
    // light
    float tag = 1.0 - smoothstep( 0.02, 0.6, uFenster ), sonne = tag * ( 1.0 - 0.75 * uRegen );
    vec3 L = normalize( vec3( -0.34, 0.44, 0.72 ) );
    vec3 licht = mix( ${v3(r.schatten[0])}, ${v3(r.schatten[1])}, tag ) * ( 1.0 + 0.25 * n.y );   // violet shade
    float tief = -p.z; licht += mix( ${v3(r.himmel[0])}, ${v3(r.himmel[1])}, tag ) * ( 0.55 + 0.45 * n.z ) / ( 1.0 + tief * tief * 0.09 );   // sky through the glass
    float nl = dot( n, L ); if ( nl > 0.0 && sonne > 0.0 ) { vec3 q = p + n * 0.015; float s = fenster${i}( q, L ); if ( s > 0.001 ) licht += ${v3(r.sonne)} * s * moebel${i}( q, L ) * ( 0.35 + 0.65 * nl ) * sonne; }
    vec3 spitze = vec3( 0.0 );
    ${r.lampen.map(([x, y, zz, f, k, eng]) => `{ vec3 w = ${v3([x, y - 0.12, zz])} - p; float e = dot( w, w ); w *= inversesqrt( e + 1e-4 ); vec3 li = ${v3(f)} * ( ${z(k)} / ( 1.0 + e * 0.85 ) ) * ${eng ? `smoothstep( ${z(eng)}, ${z(eng + 0.12)}, w.y )` : '( 0.18 + 0.82 * smoothstep( -0.25, 0.55, w.y ) )'}; licht += li * ( 0.3 + 0.7 * max( dot( n, w ), 0.0 ) ) * ( 1.15 - 0.3 * tag ); spitze += li * pow( max( dot( n, normalize( w + v ) ), 0.0 ), 40.0 ); }`).join('\n    ')}
    ${r.extra || ''}
    ${r.kalt ? `{ vec3 w = vec3( clamp( p.x, ${z(r.kalt[0])}, ${z(r.kalt[1])} ), clamp( p.y, 0.3, 1.9 ), ${z(r.kalt[2])} ) - p; float e = dot( w, w ); vec3 li = vec3( 0.16, 0.75, 0.78 ) * 1.1 / ( 1.0 + e * 1.7 ); licht += li * ( p.z > ${z(r.kalt[2] - 0.02)} ? 0.35 + 0.65 * max( dot( n, w * inversesqrt( e + 1e-4 ) ), 0.0 ) : 0.9 ); }` : ''}
    // corners and feet of things
    float ao = 1.0, ecke = min( p.x - ${z(r.x[0] + 0.01)}, ${z(r.x[1] - 0.01)} - p.x );
    if ( abs( n.x ) < 0.7 ) ao *= mix( 0.62, 1.0, smoothstep( 0.0, 0.7, ecke ) );
    if ( abs( n.y ) < 0.7 ) ao *= mix( 0.55, 1.0, smoothstep( 0.0, 0.45, p.y ) ) * mix( 0.72, 1.0, smoothstep( 0.0, 0.6, ${z(DECKE)} - p.y ) );
    if ( boden ) { ${r.moebel.map(([x0, x1, z0, z1]) => `ao *= mix( 0.42, 1.0, smoothstep( 0.0, 0.32, length( max( max( vec2( ${z(x0)}, ${z(z0)} ) - p.xz, p.xz - vec2( ${z(x1)}, ${z(z1)} ) ), 0.0 ) ) ) );`).join(' ')} ao *= mix( 0.65, 1.0, smoothstep( 0.0, 0.35, p.z - ${z(r.z[0])} ) ); }
    farbe = c * licht * ao + spitze * glanz * 0.45;
    // dust in the beams
    if ( sonne > 0.0 ) { vec3 w = p - cam; float lang = min( length( w ), 9.0 ), start = rzahl( gl_FragCoord.xy ); w = normalize( w ); float s = 0.0; for ( int k = 0; k < 9; k++ ) { vec3 q = p - w * lang * ( float( k ) + start ) / 9.0; if ( q.z < -0.32 && q.z > -6.0 && q.y > 0.0 ) s += fenster${i}( q, L ) * ( 0.6 + 0.8 * rrausch( q.xy * 5.0 + q.z ) ); } farbe += vec3( 1.0, 0.68, 0.34 ) * s / 9.0 * lang * ${z(r.staub ?? 0.05)} * sonne; }
    return true;
  }`;
}
export const RAUMFARBE = `
  uniform float uRegen, uUhr;
  float rzahl( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
  float rrausch( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( rzahl( i ), rzahl( i + vec2( 1, 0 ) ), f.x ), mix( rzahl( i + vec2( 0, 1 ) ), rzahl( i + vec2( 1, 1 ) ), f.x ), f.y ); }
  ${RAEUME.map(raum).join('')}
  void raumFarbe( inout vec3 farbe, vec3 albedo, int stoff, vec3 wp, vec3 wn ) { ${RAEUME.map((_, i) => `raum${i}( farbe, albedo, stoff, wp, wn );`).join(' ')} }
`;
export const raumUniforms = (sh) => { sh.uniforms.uRegen = GM.uRegen; sh.uniforms.uFenster = GM.uFenster; sh.uniforms.uUhr = GM.uZeit; };
// a textured material (signs, labels) under the same light: stands in the room like painted enamel
export function raumStoff(m) {
  m.onBeforeCompile = (sh) => {
    raumUniforms(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRP; varying vec3 vRN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRP = ( modelMatrix * vec4( position, 1.0 ) ).xyz; vRN = normalize( mat3( modelMatrix ) * objectNormal );');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRP; varying vec3 vRN; uniform float uFenster;' + RAUMFARBE).replace('#include <opaque_fragment>', '#include <opaque_fragment>\nraumFarbe( gl_FragColor.rgb, diffuseColor.rgb, 8, vRP, normalize( vRN ) );');
  };
  m.customProgramCacheKey = () => 'raumstoff';
  return m;
}
