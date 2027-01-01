// A room's own painted light (doku/art: Painted Fracture): inside a described room the picture no longer takes the light of the
// street, but sun through the shop windows (with the shadows of awning, mullions and furniture), lamps, cold fridges, soft corners
// and painted floor, walls and ceiling. Follows the time of day (uFenster) and the rain (uRegen). Frame of the room as in
// stadt_laeden_innen.js: x along the front, z < 0 inwards, y 0 = floor. Another room: one more entry in RAEUME.
import { CAFE_R, SCHRAEG, SCHRAEG_BIS, HAUS_CAFE, HAUS_BODEGA, DECKE_B, MOEBEL_B, LAMPEN_CAFE, LAMPEN_BODEGA } from './stadt_brooklyn_raeume.js';
import { HAUS_GA, lokalGA, DECKE as DECKE_GA } from './stadt_grandavenue.js';
import { WOHNUNGEN } from './wohnung.js';
import { MOEBEL_LAEDEN } from './stadt_laeden.js';
import { MOEBEL_S9 } from './stadt_s9raeume.js';
import { G as GM } from './material.js';
import { WACHE_LICHT } from './raumlicht_wache.js';
import { WERK_LICHT } from './raumlicht_werkstatt.js';
import { PULSE_GLSL } from './raumlicht_pulse.js';
import { REVIER_LICHT } from './raumlicht_revier.js';
import { BANK_GLSL } from './raumlicht_bank.js';
import { STUDIO_RAUM } from './raumlicht_studio.js';

export const EIGENE_LAMPEN = 8;   // placed lamps that light at once (world places, colour times strength)

// The Basement: worn boards, old brick with what is left of the plaster, joists overhead
const ANSTRICH_KELLER = (r) => ({
  boden: BODEN_DIELEN(r, [13.75, -1.0], [10.6, -3.4]) + `
      if ( uRenoK.y > 0.5 ) { c = vec3( 0.44, 0.26, 0.12 ) * ( 0.85 + 0.3 * h1 ) * mix( 0.6, 1.0, smoothstep( 0.0, 0.05, fract( p.x / 0.17 ) ) ); glanz = 0.3; }   // new boards
      else c *= 1.0 - 0.4 * smoothstep( 0.55, 0.78, rrausch( p.xz * vec2( 3.0, 1.4 ) + 11.0 ) + 0.15 * rrausch( p.xz * 11.0 ) );`,
  decke: `c *= 0.8 + 0.2 * rrausch( p.xz * 2.0 ) - 0.25 * smoothstep( 0.6, 0.75, rrausch( p.xz * 0.9 + 3.0 ) );`,
  wand: `( p.x > ${z(r.x[1] - 0.03)} || p.x < ${z(r.x[0] + 0.03)} || p.z < ${z(r.z[0] + 0.03)} || p.z > ${z(r.z[1] - 0.03)} )`,
  waende: `
      vec2 t = vec2( q.x / 0.24, q.y / 0.08 ); t.x += 0.5 * mod( floor( t.y ), 2.0 ); vec2 f = fract( t ); float fuge = smoothstep( 0.0, 0.07, f.x ) * smoothstep( 0.0, 0.16, f.y ), putz = smoothstep( 0.76, 0.775, rrausch( q * 1.3 + 9.0 ) + 0.1 * rrausch( q * 14.0 ) );
      vec3 stein = mix( vec3( 0.2, 0.14, 0.11 ), vec3( 0.42, 0.17, 0.1 ) * ( 0.65 + 0.7 * rzahl( floor( t ) ) ), fuge ); c = mix( stein, vec3( 0.36, 0.27, 0.2 ) * ( 0.8 + 0.3 * rrausch( q * 9.0 ) ), putz );
      if ( uRenoK.x > 0.5 && ( p.z > ${z(r.z[1] - 0.03)} || p.x > ${z(r.x[1] - 0.03)} ) ) c = vec3( 0.66, 0.57, 0.43 ) * ( 0.92 + 0.1 * rrausch( q * 11.0 ) ) * mix( 0.82, 1.0, fuge );   // limewashed
      else c *= 1.0 - ( 0.6 - 0.45 * uRenoK.x ) * smoothstep( 0.5, 0.75, rrausch( q * vec2( 2.0, 4.0 ) + 2.0 ) ) * smoothstep( 1.4, 0.0, p.y );   // damp at the foot`,
});
// Myrtle Apartment: dark boards, a wall of bare brick (the bedroom side), warm plaster elsewhere, a high white ceiling
const ANSTRICH_MYRTLE = (r) => ({
  boden: BODEN_DIELEN(r, [9.7, -0.95], [6.5, -3.5]) + ` c *= vec3( 0.62, 0.55, 0.52 );`,
  decke: `c *= 0.95 + 0.08 * rrausch( p.xz * 2.0 );`,
  wand: `( p.x > ${z(r.x[1] - 0.03)} || p.x < ${z(r.x[0] + 0.03)} || p.z < ${z(r.z[0] + 0.03)} || p.z > ${z(r.z[1] - 0.03)} )`,
  waende: `
      vec2 t = vec2( q.x / 0.24, q.y / 0.08 ); t.x += 0.5 * mod( floor( t.y ), 2.0 ); vec2 f = fract( t ); float fuge = smoothstep( 0.0, 0.07, f.x ) * smoothstep( 0.0, 0.16, f.y );
      if ( p.x < ${z(r.x[0] + 0.03)} ) c = mix( vec3( 0.34, 0.24, 0.19 ), vec3( 0.5, 0.2, 0.12 ) * ( 0.65 + 0.7 * rzahl( floor( t ) ) ), fuge );
      else c *= 0.93 + 0.1 * rrausch( q * 7.0 );`,
});
// Engine House 09: stained concrete below, old boards above, tired plaster; cold daylight, few warm lamps
const ANSTRICH_ENGINE = (boden) => (r) => ({
  boden,
  decke: `c *= 0.85 + 0.2 * rrausch( p.xz * 1.5 ) - 0.2 * smoothstep( 0.6, 0.75, rrausch( p.xz * 0.7 + 3.0 ) );`,
  wand: `( p.x > ${z(r.x[1] - 0.03)} || p.x < ${z(r.x[0] + 0.03)} || p.z < ${z(r.z[0] + 0.03)} || p.z > ${z(r.z[1] - 0.03)} )`,
  waende: `
      if ( uRenoE.x > 0.5 ) c = ( q.y - ( p.y > 4.2 ? 4.3 : 0.0 ) < 1.3 && p.y < 4.2 ? vec3( 0.42, 0.07, 0.05 ) : vec3( 0.72, 0.64, 0.48 ) ) * ( 0.95 + 0.08 * rrausch( q * 7.0 ) );   // fresh paint
      else c *= 0.8 + 0.2 * rrausch( q * 3.0 ) - 0.4 * smoothstep( 0.5, 0.74, rrausch( q * vec2( 1.6, 0.5 ) + 5.0 ) );`,   // damp streaks
});
const engine = (y, decke, moebel, lampen, fenster, boden) => ({
  h: { y, S: [E.s], heim: true }, decke, anstrich: ANSTRICH_ENGINE(boden), extra: `licht *= 0.75 + 0.4 * uRenoE.z;`, x: [E.raum[0] - 0.01, E.raum[1] + 0.01], z: [E.raum[2] - 0.01, E.raum[3] + 0.01], staub: 0.04,
  schatten: [[0.11, 0.11, 0.19], [0.3, 0.3, 0.38]], himmel: [[0.03, 0.05, 0.1], [0.36, 0.4, 0.46]], sonne: [1.8, 1.25, 0.65],
  lampen, fenster, moebel: Object.values(moebel),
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
// Pixel & Pappe: violet dusk, warm islands over the comics and the table, turquoise and pink in the arcade corner and the cabinet.
export const LAMPEN_PIXEL = [
  [1.7, 2.75, -3.6, [1.0, 0.74, 0.42], 1.5, 0.2], [2.4, 2.75, -9.4, [1.0, 0.7, 0.4], 1.4], [5.5, 2.45, -8.1, [1.0, 0.76, 0.4], 1.9, 0.45], [4.1, 2.7, -5.4, [1.0, 0.6, 0.55], 1.2, 0.4],
  [5.9, 2.9, -10.1, [0.35, 0.8, 0.9], 1.3], [6.2, 3.2, -3.0, [0.4, 0.85, 0.9], 0.9], [6.2, 3.2, -6.0, [1.0, 0.4, 0.7], 0.8], [1.3, 3.2, -7.6, [0.95, 0.45, 0.8], 0.8], [3.9, 3.5, -1.8, [1.0, 0.82, 0.55], 0.9],
];
// Frau Aydin's flat (stadt_aydin_innen.js), places in world coordinates: [x, y, z, strength, colour, what hangs there]
export const LAMPEN_AYDIN = [
  [-166.6, 2.6, -76.2, 1.3, [1.0, 0.7, 0.36], 'haenge'], [-168.1, 1.55, -73.75, 0.9, [1.0, 0.62, 0.28], 'steht'], [-165.0, 2.5, -79.0, 0.5, [1.0, 0.66, 0.34], 'haenge'],
  [-160.6, 2.15, -77.1, 1.6, [1.0, 0.7, 0.36], 'haenge'], [-160.0, 2.75, -79.2, 0.7, [1.0, 0.82, 0.6], ''], [-158.2, 1.9, -76.4, 0.8, [1.0, 0.55, 0.3], ''], [-162.2, 2.7, -74.6, 0.45, [1.0, 0.7, 0.4], 'haenge'],
];
const ayX = (wz) => wz + 80.6, ayZ = (wx) => -(wx + 169.4);   // world to the frame of her front
const M = MOEBEL_LAEDEN.spaetschicht, R = MOEBEL_LAEDEN.restwert, P = MOEBEL_LAEDEN.pixel, Q = MOEBEL_LAEDEN.forma, G = MOEBEL_LAEDEN.greenhouse, V = MOEBEL_LAEDEN.volt, I = MOEBEL_LAEDEN.ironworks, K = WOHNUNGEN.keller, Y = WOHNUNGEN.myrtle, E = WOHNUNGEN.engine;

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
const ANSTRICH_PIXEL = (r) => ({
  boden: BODEN_DIELEN(r, ...r.weg) + `
      if ( p.z < -9.0 && p.x > 4.2 ) { vec2 t = p.xz / 0.34, f = fract( t ) - 0.5; float h = rzahl( floor( t ) ); c = vec3( 0.07, 0.035, 0.14 ) * ( 0.85 + 0.3 * rrausch( p.xz * 30.0 ) );   // the arcade's carpet
        float form = h < 0.33 ? step( abs( length( f ) - 0.2 ), 0.04 ) : h < 0.66 ? step( abs( f.x + f.y ), 0.05 ) * step( length( f ), 0.3 ) : step( length( f ), 0.09 );
        c = mix( c, h < 0.33 ? vec3( 0.05, 0.55, 0.55 ) : h < 0.66 ? vec3( 0.8, 0.12, 0.35 ) : vec3( 0.85, 0.6, 0.05 ), form ); glanz = 0.0; }`,
  decke: `c *= 0.8 + 0.3 * rrausch( p.xz * 1.6 ) + 0.1 * step( 0.5, fract( p.x / 0.4 ) );`,
  wand: `( p.x > 7.58 || p.x < 0.32 || p.z < -11.66 )`,
  waende: `
      if ( p.y > 1.25 ) {   // violet paper with a faint pattern of little squares, painted by hand
        vec2 t = q / 0.26; t.x += 0.5 * mod( floor( t.y ), 2.0 ); vec2 f = abs( fract( t ) - 0.5 ); c *= 1.0 + 0.16 * step( max( f.x, f.y ), 0.12 ) * step( 0.4, rzahl( floor( t ) ) );
        c *= 0.86 + 0.3 * rrausch( q * vec2( 2.2, 1.3 ) ) - 0.14 * smoothstep( 2.8, 3.9, p.y ); }
      else { float f = fract( q.x / 0.2 ); c *= mix( 0.55, 1.0, smoothstep( 0.0, 0.07, f ) ) * ( 0.85 + 0.3 * rrausch( vec2( q.x * 26.0, q.y * 1.4 ) ) ); glanz = 0.2; }   // warm boards`,
});
// her floor, walls and ceiling: honey boards and a tiled kitchen floor, papered living room over terracotta, tiles in the kitchen
const ANSTRICH_AYDIN = () => ({
  boden: `bool kue = p.z < -6.1;
      if ( boden && kue ) {   // terracotta and cream squares
      vec2 t = p.xz / 0.32, f = fract( t ); float k = mod( floor( t.x ) + floor( t.y ), 2.0 ), fuge = smoothstep( 0.0, 0.03, f.x ) * smoothstep( 0.0, 0.03, f.y );
      c = mix( vec3( 0.14, 0.07, 0.05 ), mix( vec3( 0.46, 0.14, 0.07 ), vec3( 0.66, 0.48, 0.28 ), k ) * ( 0.85 + 0.3 * rzahl( floor( t ) ) ), fuge ); c *= 1.0 - 0.3 * smoothstep( 0.6, 0.8, rrausch( p.xz * 5.0 ) ) * rrausch( p.xz * 1.1 ); glanz = 0.45 * fuge;
    } else if ( boden ) {
      float br = floor( p.x / 0.14 ), lang = p.z / 0.9 + rzahl( vec2( br, 3.0 ) ), h1 = rzahl( vec2( br, floor( lang ) ) );
      c = mix( vec3( 0.3, 0.13, 0.05 ), vec3( 0.52, 0.27, 0.1 ), h1 ); c *= 1.0 + 0.24 * ( rrausch( vec2( p.x * 46.0, p.z * 3.0 + h1 * 20.0 ) ) - 0.5 );
      c *= mix( 0.45, 1.0, smoothstep( 0.0, 0.08, fract( p.x / 0.14 ) ) * smoothstep( 0.0, 0.012, fract( lang ) ) );
      float ab = 1.0 - smoothstep( 0.2, 1.1, length( vec2( p.x - 3.9, max( abs( p.z + 1.4 ) - 0.9, 0.0 ) ) ) + 0.5 * ( rrausch( p.xz * 3.0 ) - 0.5 ) ); c = mix( c, c * 1.4 + 0.02, ab * 0.6 ); glanz = 0.3 * ( 1.0 - ab );
    }`,
  decke: `c = vec3( 0.78, 0.66, 0.46 ) * ( 0.92 + 0.14 * rrausch( p.xz * 1.6 ) );`,
  wand: `( p.x < 0.32 || p.x > 7.18 || p.z < -11.68 || p.z > -0.32 || ( p.z < -5.98 && p.z > -6.22 && abs( n.z ) > 0.7 ) )`,
  waende: `
      bool kue = p.z < -6.1;
      if ( kue && p.y < 1.62 ) { vec2 t = q / 0.18, f = fract( t ) - 0.5; float fuge = smoothstep( 0.5, 0.46, max( abs( f.x ), abs( f.y ) ) ), bunt = step( 0.84, rzahl( floor( t ) + 7.0 ) );
        c = mix( vec3( 0.34, 0.24, 0.17 ), vec3( 0.8, 0.72, 0.56 ) * ( 0.88 + 0.2 * rzahl( floor( t ) ) ), fuge ); c = mix( c, vec3( 0.06, 0.24, 0.27 ), bunt * fuge * smoothstep( 0.34, 0.3, abs( f.x ) + abs( f.y ) ) ); c = mix( c, vec3( 0.55, 0.16, 0.08 ), bunt * fuge * smoothstep( 0.12, 0.1, length( f ) ) ); glanz = 0.6 * fuge;
        if ( p.y > 1.55 ) c = vec3( 0.42, 0.13, 0.07 ); }
      else if ( kue ) c = vec3( 0.72, 0.46, 0.2 ) * ( 0.9 + 0.18 * rrausch( q * 1.7 ) );
      else if ( p.y > 1.15 ) { vec2 t = q / vec2( 0.26, 0.32 ); t.x += 0.5 * mod( floor( t.y ), 2.0 ); vec2 f = ( fract( t ) - 0.5 ) * vec2( 0.26, 0.32 ); float a = atan( f.y, f.x ), bl = smoothstep( 0.038, 0.03, length( f ) * ( 1.0 - 0.28 * cos( 5.0 * a ) ) );
        c = vec3( 0.76, 0.55, 0.26 ) * ( 0.94 + 0.1 * step( 0.5, fract( q.x / 0.13 ) ) ); c = mix( c, vec3( 0.55, 0.18, 0.1 ), bl ); c = mix( c, vec3( 0.86, 0.66, 0.2 ), smoothstep( 0.012, 0.009, length( f ) ) ); c = mix( c, vec3( 0.2, 0.28, 0.12 ), smoothstep( 0.022, 0.016, length( ( f - vec2( 0.03, -0.055 ) ) * vec2( 1.0, 2.2 ) ) ) );
        c *= 1.0 - 0.18 * smoothstep( 0.55, 0.8, rrausch( q * 1.1 ) ) - 0.12 * smoothstep( 2.6, 3.9, p.y ); if ( p.y < 1.23 ) c = vec3( 0.22, 0.09, 0.05 ); }
      else { vec2 f = vec2( fract( q.x / 0.62 ), q.y ); float feld = step( 0.14, f.x ) * step( f.x, 0.86 ) * step( 0.22, f.y ) * step( f.y, 0.98 ); c = vec3( 0.42, 0.12, 0.06 ) * ( 0.85 + 0.25 * rrausch( q * vec2( 4.0, 6.0 ) ) ) * ( 1.0 + 0.18 * feld ); if ( p.y < 0.1 ) c = vec3( 0.16, 0.07, 0.04 ); }`,
});
// FORMA: a calm showroom. Herringbone oak, limewash in warm white with painted arches (sage, terracotta) behind the
// arrangements, an ink blue back wall with oak slats, a smooth white ceiling.
const ANSTRICH_FORMA = () => ({
  boden: `{ vec2 t = p.xz / 0.11; float s = floor( t.x / 4.0 ), hin = mod( s, 2.0 ) * 2.0 - 1.0, br = t.y + hin * t.x, i = floor( br / 1.4 ); vec2 h = vec2( i, s );
      c = mix( vec3( 0.4, 0.22, 0.1 ), vec3( 0.62, 0.4, 0.2 ), rzahl( h ) ) * ( 1.0 + 0.18 * ( rrausch( vec2( br * 9.0, t.x * 0.7 + i ) ) - 0.5 ) );
      c *= mix( 0.6, 1.0, smoothstep( 0.0, 0.1, fract( br / 1.4 ) ) * smoothstep( 0.0, 0.08, fract( t.x / 4.0 ) ) ); glanz = 0.35; }`,
  decke: `c = vec3( 0.8, 0.74, 0.62 ) * ( 0.94 + 0.1 * rrausch( p.xz * 1.4 ) );`,
  wand: `( p.x < 0.32 || p.x > 8.28 || p.z < -12.68 || p.z > -0.32 )`,
  waende: `
      float putz = 0.9 + 0.2 * rrausch( q * vec2( 2.2, 3.0 ) ) * rrausch( q * 0.7 + 5.0 ) + 0.06 * rrausch( q * 14.0 );
      c = vec3( 0.74, 0.65, 0.5 ) * putz;
      if ( p.z < -12.68 ) { c = vec3( 0.05, 0.1, 0.17 ) * putz; if ( p.x > 4.75 && p.y < 2.9 ) { float l = fract( p.x / 0.12 ); c = mix( vec3( 0.08, 0.045, 0.025 ), vec3( 0.5, 0.29, 0.13 ) * ( 0.85 + 0.3 * rrausch( vec2( p.x * 40.0, p.y * 2.0 ) ) ), smoothstep( 0.22, 0.32, l ) * smoothstep( 1.0, 0.9, l ) ); } }
      if ( abs( n.x ) > 0.5 ) {   // the arches
        bool links = p.x < 4.0; float m = links ? -3.0 : -2.5, b = links ? 1.45 : 1.1, k = 2.15;
        float d = length( vec2( p.z - m, max( p.y - k, 0.0 ) ) ); if ( abs( p.z - m ) < b && d < b ) c = ( links ? vec3( 0.22, 0.3, 0.17 ) : vec3( 0.5, 0.17, 0.08 ) ) * putz;
        m = links ? -7.3 : -7.0; b = links ? 1.2 : 1.25; k = 1.75; d = length( vec2( p.z - m, max( p.y - k, 0.0 ) ) ); if ( abs( p.z - m ) < b && d < b ) c = ( links ? vec3( 0.5, 0.17, 0.08 ) : vec3( 0.22, 0.3, 0.17 ) ) * putz; }
      if ( p.y < 0.12 ) c = vec3( 0.2, 0.14, 0.09 );`,
});
export const LAMPEN_FORMA = [   // [x, y, z, colour, strength]: stadt_forma_innen.js hangs or stands something at every one of these
  [1.55, 1.85, -4.1, [1.0, 0.72, 0.42], 1.0], [2.0, 2.35, -7.25, [1.0, 0.74, 0.44], 1.5, 0.15], [6.1, 2.9, -5.5, [1.0, 0.85, 0.62], 1.6, 0.7], [7.7, 1.15, -4.0, [1.0, 0.66, 0.36], 0.6],
  [6.0, 2.7, -10.2, [1.0, 0.72, 0.42], 1.0], [7.2, 2.3, -11.1, [1.0, 0.68, 0.38], 0.9], [4.7, 3.05, -9.4, [1.0, 0.76, 0.46], 1.4, 0.2], [4.3, 3.35, -2.6, [1.0, 0.86, 0.66], 1.1], [4.3, 3.35, -8.4, [1.0, 0.86, 0.66], 1.0],
];
// the record shop's walls where they reach into the café (side slanting, its back behind it)
const NACHBAR = `( p.x > ${SCHRAEG(0) - 0.015} + ${SCHRAEG(1) - SCHRAEG(0)} * p.z && p.z > ${SCHRAEG_BIS - 1.0} && p.z < -0.42 )`;
// Brick & Bean: dark boards, brick behind the roaster's side, petrol boards under warm plaster, dark beams
const ANSTRICH_CAFE = (r) => ({
  boden: BODEN_DIELEN(r, ...r.weg),
  decke: `c *= 0.72 + 0.12 * step( 0.5, fract( p.x / 0.32 ) ) + 0.2 * rrausch( p.xz * 2.0 );`,
  wand: `( p.x < 0.42 || p.x > ${z(CAFE_R - 0.02)} || p.z < -13.58 || p.z > -0.42 || ${NACHBAR} )`,
  waende: `
      if ( p.x > ${z(CAFE_R - 0.02)} || ${NACHBAR} || ( p.z < -13.58 && p.x > 7.2 ) ) {   // old brick
        vec2 t = vec2( q.x / 0.24, q.y / 0.08 ); t.x += 0.5 * mod( floor( t.y ), 2.0 ); vec2 f = fract( t ); float fuge = smoothstep( 0.0, 0.07, f.x ) * smoothstep( 0.0, 0.16, f.y );
        c = mix( vec3( 0.34, 0.24, 0.18 ), vec3( 0.46, 0.16, 0.09 ) * ( 0.65 + 0.7 * rzahl( floor( t ) ) ), fuge ); c *= 1.0 - 0.2 * smoothstep( 2.6, 3.8, p.y ) * rrausch( q * vec2( 3.0, 0.6 ) ); }
      else if ( p.y > 1.04 ) { c = vec3( 0.78, 0.6, 0.38 ) * ( 0.9 + 0.18 * rrausch( q * 1.4 ) ) - 0.05 * smoothstep( 0.6, 0.8, rrausch( q * 0.8 + 3.0 ) ); }   // warm plaster
      else { float f = fract( q.x / 0.15 ); c = vec3( 0.04, 0.17, 0.16 ) * mix( 0.5, 1.0, smoothstep( 0.0, 0.09, f ) ) * ( 0.85 + 0.3 * rrausch( vec2( q.x * 30.0, q.y * 1.5 ) ) ); glanz = 0.25; }   // petrol boards`,
});
// the bodega: little square tiles in cream and green, white tiles halfway up, sunny yellow above
const ANSTRICH_BODEGA = () => ({
  boden: `vec2 t = p.xz / 0.3, f = fract( t ); float k = mod( floor( t.x ) + floor( t.y ), 2.0 ), fuge = smoothstep( 0.0, 0.03, f.x ) * smoothstep( 0.0, 0.03, f.y );
      c = mix( vec3( 0.12, 0.09, 0.07 ), mix( vec3( 0.62, 0.52, 0.36 ), vec3( 0.05, 0.2, 0.16 ), k ) * ( 0.85 + 0.25 * rzahl( floor( t ) ) ), fuge ); c *= 1.0 - 0.35 * smoothstep( 0.55, 0.8, rrausch( p.xz * 4.0 ) ) * rrausch( p.xz * 0.9 ); glanz = 0.4 * fuge;`,
  decke: `vec2 f = fract( p.xz / 0.62 ) - 0.5; c *= 0.82 + 0.16 * step( max( abs( f.x ), abs( f.y ) ), 0.47 ) + 0.1 * rrausch( p.xz * 1.5 );`,
  wand: `( p.x < 0.42 || p.x > 13.58 || p.z < -12.58 || p.z > -0.42 )`,
  waende: `
      if ( p.y < 1.25 ) { vec2 t = vec2( q.x / 0.2, q.y / 0.1 ); t.x += 0.5 * mod( floor( t.y ), 2.0 ); vec2 f = fract( t ); float fuge = smoothstep( 0.0, 0.05, f.x ) * smoothstep( 0.0, 0.1, f.y );
        c = mix( vec3( 0.28, 0.22, 0.17 ), vec3( 0.8, 0.76, 0.62 ) * ( 0.88 + 0.2 * rzahl( floor( t ) ) ), fuge ); if ( p.y > 1.15 ) c = vec3( 0.45, 0.07, 0.05 ); glanz = 0.6 * fuge; }
      else { c = vec3( 0.82, 0.55, 0.2 ) * ( 0.9 + 0.18 * rrausch( q * 1.5 ) ); c *= 1.0 - 0.18 * smoothstep( 2.5, 3.8, p.y ) * rrausch( q * vec2( 3.0, 0.6 ) ); }`,
});
const feste = (m) => Object.values(m);
// GREENHOUSE: terracotta tiles with moss in the joints, sage limewash over old white brick, and at the back right the sky behind
// the iron glass arch (the mullions are geometry: stadt_greenhouse_innen.js).
const ANSTRICH_GREENHOUSE = () => ({
  boden: `{ vec2 t = p.xz / 0.34, i = floor( t ), f = abs( fract( t ) - 0.5 ); float fuge = smoothstep( 0.43, 0.48, max( f.x, f.y ) );
      c = mix( vec3( 0.42, 0.15, 0.07 ), vec3( 0.6, 0.27, 0.12 ), rzahl( i ) ) * ( 0.86 + 0.28 * rrausch( p.xz * 7.0 ) );
      c = mix( c, mix( vec3( 0.2, 0.15, 0.1 ), vec3( 0.12, 0.22, 0.06 ), smoothstep( 0.45, 0.65, rrausch( p.xz * 1.7 ) ) ), fuge ); glanz = 0.15; }`,
  decke: `c = vec3( 0.78, 0.74, 0.62 ) * ( 0.94 + 0.1 * rrausch( p.xz * 1.4 ) );`,
  wand: `( p.x < 0.32 || p.x > 8.08 || p.z < -9.68 || p.z > -0.32 )`,
  waende: `
      float putz = 0.88 + 0.22 * rrausch( q * vec2( 2.0, 2.6 ) ) * rrausch( q * 0.6 + 3.0 ) + 0.07 * rrausch( q * 13.0 );
      c = vec3( 0.36, 0.45, 0.28 ) * putz;
      float rand = 1.15 + 0.22 * ( rrausch( q * vec2( 1.7, 0.4 ) ) - 0.5 );
      if ( p.y < rand ) { vec2 z = vec2( q.x / 0.24, q.y / 0.085 ); z.x += mod( floor( z.y ), 2.0 ) * 0.5; vec2 f = fract( z ); float fuge = step( f.x, 0.05 ) + step( f.y, 0.12 ); c = mix( vec3( 0.68, 0.62, 0.5 ) * ( 0.85 + 0.3 * rzahl( floor( z ) ) ), vec3( 0.36, 0.3, 0.22 ), min( fuge, 1.0 ) ); }
      if ( abs( n.z ) > 0.5 && p.z < -9.68 ) { float u = p.x - 6.5; if ( abs( u ) < 1.55 && p.y > 0.4 && length( vec2( u, max( p.y - 1.75, 0.0 ) ) ) < 1.55 ) {
        float hell = 1.0 - smoothstep( 0.02, 0.6, uFenster );
        c = mix( vec3( 0.04, 0.07, 0.16 ), mix( vec3( 0.95, 0.72, 0.45 ), vec3( 0.42, 0.62, 0.85 ), smoothstep( 0.8, 3.1, p.y ) ), hell ) * 1.25;
        float laub = rrausch( vec2( p.x * 3.4, p.y * 3.0 ) ) + 0.5 * rrausch( vec2( p.x * 9.0, p.y * 8.0 ) ) - ( p.y - 1.2 ) * 0.55; c = mix( c, vec3( 0.06, 0.18, 0.07 ) * ( 0.7 + rrausch( q * 11.0 ) ), smoothstep( 0.72, 0.86, laub ) ); } }
      if ( p.y < 0.1 ) c = vec3( 0.16, 0.12, 0.08 );`,
});
export const LAMPEN_GREENHOUSE = [   // [x, y, z, colour, strength]: the strings of bulbs, the fire bowl, the grow light over the back
  [2.7, 3.4, -2.2, [1.0, 0.82, 0.52], 1.5], [5.9, 3.4, -2.2, [1.0, 0.82, 0.52], 1.5], [2.7, 3.4, -6.2, [1.0, 0.8, 0.5], 1.5], [5.9, 3.4, -6.0, [1.0, 0.8, 0.5], 1.4],
  [6.5, 0.95, -3.0, [1.0, 0.5, 0.2], 0.5], [6.4, 2.8, -8.5, [0.85, 0.95, 0.8], 1.5], [2.3, 2.6, -8.6, [1.0, 0.72, 0.4], 1.1],
];
// VOLT: dark polished floor with a yellow guide line, ink-blue panels with thin light joints, violet behind the lamps at the back
const ANSTRICH_VOLT = () => ({
  boden: `{ vec2 t = p.xz / 0.9, f = abs( fract( t ) - 0.5 ); c = vec3( 0.07, 0.08, 0.11 ) * ( 0.85 + 0.3 * rrausch( p.xz * 5.0 ) ); c = mix( c, vec3( 0.03 ), smoothstep( 0.485, 0.497, max( f.x, f.y ) ) );
      if ( abs( p.x - 4.15 ) < 0.04 && p.z > -7.2 ) c = vec3( 0.9, 0.65, 0.08 ); glanz = 0.45; }`,
  decke: `c = vec3( 0.06, 0.07, 0.11 ) * ( 0.9 + 0.2 * rrausch( p.xz * 2.0 ) );`,
  wand: `( p.x < 0.32 || p.x > 5.68 || p.z < -11.68 || p.z > -0.32 )`,
  waende: `
      c = vec3( 0.1, 0.16, 0.32 ) * ( 0.88 + 0.24 * rrausch( q * 1.6 ) );
      float fuge = step( abs( fract( q.x / 1.2 ) - 0.5 ), 0.008 ); c = mix( c, vec3( 0.03, 0.05, 0.1 ), fuge );
      if ( p.z < -11.68 ) c = mix( vec3( 0.24, 0.1, 0.38 ), vec3( 0.07, 0.07, 0.2 ), smoothstep( 0.4, 3.2, p.y ) );
      if ( abs( p.y - 3.25 ) < 0.018 ) c = vec3( 0.25, 0.85, 0.95 ) * 1.4;
      if ( p.y < 0.14 ) c = vec3( 0.03, 0.03, 0.05 );`,
});
export const LAMPEN_VOLT = [   // [x, y, z, colour, strength]: stadt_volt_innen.js
  [1.8, 3.4, -1.8, [1.0, 0.86, 0.62], 1.5], [4.4, 3.4, -3.2, [0.8, 0.9, 1.0], 1.4], [1.4, 2.6, -4.4, [0.4, 0.9, 1.0], 1.0], [4.9, 2.4, -4.8, [0.5, 0.6, 1.0], 0.9],
  [2.1, 3.0, -8.2, [1.0, 0.76, 0.46], 1.5], [1.2, 1.6, -11.0, [1.0, 0.72, 0.4], 1.2], [3.4, 2.2, -11.2, [1.0, 0.4, 0.75], 1.3], [4.9, 3.0, -9.6, [0.5, 0.85, 1.0], 1.2],
];
export const RAEUME = [STUDIO_RAUM, {
  haus: 'volt', anstrich: ANSTRICH_VOLT, x: [0.29, 5.71], z: [-11.72, -0.28], staub: 0.02, lampen: LAMPEN_VOLT,
  schatten: [[0.11, 0.11, 0.18], [0.28, 0.28, 0.36]], himmel: [[0.02, 0.04, 0.08], [0.42, 0.44, 0.5]], sonne: [1.8, 1.3, 0.75],
  fenster: [[0.55, 3.5, 0.65, 3.1], [3.9, 5.2, 0.0, 2.8]],
  moebel: [V.theke, V.regal, V.insel, V.fernseher, V.galerie, V.anlage, V.schau],
  weg: [[4.5, -0.4], [4.0, -7.0]],
}, {
  haus: 'greenhouse', anstrich: ANSTRICH_GREENHOUSE, x: [0.29, 8.11], z: [-9.72, -0.28], staub: 0.04, lampen: LAMPEN_GREENHOUSE,
  schatten: [[0.11, 0.13, 0.17], [0.27, 0.32, 0.3]], himmel: [[0.02, 0.04, 0.08], [0.44, 0.48, 0.46]], sonne: [2.2, 1.6, 0.8],
  fenster: [[0.55, 2.9, 0.65, 3.1], [5.2, 7.85, 0.65, 3.1], [3.3, 4.8, 0.0, 2.8]],
  moebel: [G.theke, G.regal, G.stand, G.bank, G.insel, G.schau1, G.schau2],
  weg: [[4.1, -0.4], [2.4, -7.0]],
}, {
  haus: 'forma', anstrich: ANSTRICH_FORMA, x: [0.29, 8.31], z: [-12.72, -0.28], staub: 0.02, lampen: LAMPEN_FORMA,
  schatten: [[0.12, 0.11, 0.17], [0.3, 0.28, 0.32]], himmel: [[0.02, 0.04, 0.08], [0.44, 0.44, 0.46]], sonne: [2.0, 1.4, 0.75],
  fenster: [[0.55, 3.1, 0.65, 3.1], [5.5, 8.05, 0.65, 3.1], [3.5, 5.1, 0.0, 2.8]],
  moebel: [Q.theke, Q.nische, Q.sofa, Q.tisch, Q.sessel, Q.beistell, Q.sideboard, Q.podest, Q.sofa2, Q.regal],
  weg: [[4.3, -0.4], [2.6, -9.6]],
}, {
  haus: 'aydin', anstrich: ANSTRICH_AYDIN, x: [0.29, 7.21], z: [-11.71, -0.28], lampen: LAMPEN_AYDIN.map(([x, y, zz, k, f]) => [ayX(zz), y, ayZ(x), f, k]),
  schatten: [[0.07, 0.07, 0.15], [0.2, 0.15, 0.24]], himmel: [[0.02, 0.03, 0.07], [0.34, 0.3, 0.3]], sonne: [2.4, 1.5, 0.7],
  fenster: [[0.55, 2.6, 0.65, 3.1], [5.0, 6.95, 0.65, 3.1], [3.0, 4.6, 0.0, 2.8]],
  moebel: Object.values(MOEBEL_S9.aydin).filter((q) => !q[5]).map(([x0, x1, z0, z1, hh]) => [ayX(z0), ayX(z1), ayZ(x1), ayZ(x0), hh]),
}, {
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
}, {   // Myrtle Apartment: morning sun through the big windows, warm lamps, the neon of the shops across on the ceiling at night
  h: { y: Y.boden, S: [Y.s], heim: true }, decke: Y.decke, anstrich: ANSTRICH_MYRTLE, x: [Y.raum[0] - 0.01, Y.raum[1] + 0.01], z: [Y.raum[2] - 0.01, Y.raum[3] + 0.01], staub: 0.04,
  lampen: [[5.1, 1.6, -2.3, [1.0, 0.64, 0.32], 1.2], [3.35, 1.1, -6.0, [1.0, 0.62, 0.34], 0.8], [7.25, 2.5, -3.55, [1.0, 0.72, 0.42], 1.2, 0.3], [8.6, 2.3, -5.4, [1.0, 0.8, 0.55], 0.9, 0.35]],
  schatten: [[0.13, 0.11, 0.19], [0.34, 0.3, 0.38]], himmel: [[0.03, 0.05, 0.11], [0.42, 0.42, 0.46]], sonne: [2.0, 1.35, 0.66],
  fenster: Y.luken.vorn.map(([a, b, u, o]) => [a + Y.raum[0], b + Y.raum[0], u, o]), moebel: Object.values(Y.moebel),
  extra: `
    if ( n.y < -0.5 ) { float nacht = 1.0 - tag, an = step( 0.3, fract( uUhr * 0.21 ) ), weit = smoothstep( -4.0, -0.6, p.z );   // the signs across the street
      licht += nacht * weit * ( vec3( 1.0, 0.2, 0.55 ) * smoothstep( 0.9, 0.0, abs( p.x - 4.0 + p.z * 0.4 ) ) * ( 0.25 + 0.45 * an ) + vec3( 0.15, 0.85, 0.9 ) * smoothstep( 0.7, 0.0, abs( p.x - 8.0 - p.z * 0.3 ) ) * ( 0.7 - 0.45 * an ) ); }`,
}, {   // The Basement: dim, warm by the sofa, a tube that will not make up its mind, headlights wandering over the ceiling
  h: { y: K.boden, S: [K.s], heim: true }, decke: K.decke, anstrich: ANSTRICH_KELLER, x: [K.raum[0] - 0.01, K.raum[1] + 0.01], z: [K.raum[2] - 0.01, K.raum[3] + 0.01], staub: 0.03,
  lampen: [[12.75, 1.45, -4.55, [1.0, 0.62, 0.3], 1.3], [9.05, 1.15, -4.7, [1.0, 0.66, 0.36], 0.7], [13.4, 1.75, -4.55, [1.0, 0.78, 0.5], 0.9], [13.8, 2.25, -2.6, [0.85, 0.9, 1.0], 0.7], [9.2, 1.6, -1.3, [1.0, 0.7, 0.4], 0.8, 0.45]],
  schatten: [[0.11, 0.09, 0.14], [0.22, 0.2, 0.24]], himmel: [[0.03, 0.04, 0.09], [0.3, 0.3, 0.32]], sonne: [1.8, 1.2, 0.6],
  fenster: K.fenster, moebel: Object.values(K.moebel),
  extra: `
    { float f = 1.0 - 0.75 * step( 0.9, fract( sin( floor( uUhr * 13.0 ) * 12.9898 ) * 43758.5453 ) ) * step( 0.55, sin( uUhr * 0.8 ) ) * ( 1.0 - uRenoK.z );   // the neon tube
      vec3 w = vec3( clamp( p.x, 11.1, 12.3 ), 2.32, -2.4 ) - p; float e = dot( w, w ); licht += mix( vec3( 0.62, 0.85, 0.78 ), vec3( 1.25, 0.85, 0.5 ), uRenoK.z ) * f * 0.85 / ( 1.0 + e * 1.1 ) * ( 0.35 + 0.65 * max( dot( n, w * inversesqrt( e + 1e-4 ) ), 0.0 ) ); }
    if ( n.y < -0.5 || abs( n.z ) > 0.7 ) { float lauf = fract( uUhr / 8.0 ) * 3.2, mitte = 7.0 + lauf * 9.0;   // a car passes outside
      licht += vec3( 1.0, 0.86, 0.6 ) * smoothstep( 0.5, 0.0, abs( p.x + p.z * 0.55 - mitte ) ) * smoothstep( 1.4, 2.3, p.y ) * ( 0.12 + 0.6 * ( 1.0 - tag ) ); }`,
}, {
  haus: 'pixel', anstrich: ANSTRICH_PIXEL, markise: true, x: [0.29, 7.61], z: [-11.72, -0.28], staub: 0.03, lampen: LAMPEN_PIXEL,
  schatten: [[0.13, 0.1, 0.25], [0.31, 0.27, 0.43]], himmel: [[0.02, 0.03, 0.08], [0.36, 0.36, 0.42]], sonne: [2.0, 1.35, 0.7],
  fenster: [[0.55, 2.8, 0.65, 3.1], [5.2, 7.35, 0.65, 3.1], [3.2, 4.8, 0.0, 2.8]],
  moebel: [P.kisten, P.figuren, P.vitrine, P.theke, P.automat, P.tisch, P.spiele],
  weg: [[4.0, -0.4], [2.6, -8.2]],
}, engine(E.boden, E.decke, E.moebel, [[2.2, 3.2, -4.2, [1.0, 0.74, 0.44], 2.0], [5.8, 3.2, -4.2, [1.0, 0.74, 0.44], 1.8], [11.1, 3.2, -4.8, [1.0, 0.68, 0.36], 2.2], [6.1, 2.2, -8.8, [1.0, 0.7, 0.4], 1.0]], [E.lukeUnten],
  `c *= 0.86 + 0.24 * rrausch( p.xz * 1.3 ) - ( 0.45 - 0.45 * uRenoE.y ) * smoothstep( 0.52, 0.74, rrausch( p.xz * 0.8 + 7.0 ) ); c *= 1.0 + 0.2 * uRenoE.y;`),
engine(E.boden + E.oben, E.deckeOben, E.oben_moebel, [[2.0, 2.35, -6.4, [1.0, 0.7, 0.4], 1.6], [6.3, 2.35, -5.8, [1.0, 0.7, 0.4], 1.8], [11.6, 2.35, -5.6, [1.0, 0.72, 0.42], 1.6]], E.luken,
  `c *= 0.9 + 0.16 * rrausch( p.xz * vec2( 2.0, 14.0 ) ); c *= mix( vec3( 0.65, 0.62, 0.6 ), vec3( 1.2, 1.08, 0.9 ), uRenoE.y );`), {
  h: HAUS_CAFE, decke: DECKE_B, anstrich: ANSTRICH_CAFE, markise: true, x: [0.38, CAFE_R + 0.02], z: [-13.62, -0.38], lampen: LAMPEN_CAFE,
  schatten: [[0.08, 0.07, 0.15], [0.22, 0.17, 0.24]], himmel: [[0.02, 0.03, 0.07], [0.36, 0.32, 0.3]], sonne: [2.4, 1.5, 0.7],
  fenster: [[0.9, HAUS_CAFE.w * 0.44 - 0.7, 0.5, 2.9], [HAUS_CAFE.w * 0.44 + 2.4, HAUS_CAFE.w - 0.9, 0.5, 2.9], [HAUS_CAFE.w * 0.44, HAUS_CAFE.w * 0.44 + 1.7, 0.0, 2.65]],
  moebel: feste(MOEBEL_B.cafe), weg: [[6.1, -0.4], [3.2, -8.0]],
}, {
  h: HAUS_BODEGA, decke: DECKE_B, anstrich: ANSTRICH_BODEGA, markise: true, x: [0.38, 13.62], z: [-12.62, -0.38], lampen: LAMPEN_BODEGA, staub: 0.03,
  schatten: [[0.1, 0.1, 0.18], [0.24, 0.22, 0.28]], himmel: [[0.02, 0.04, 0.08], [0.36, 0.36, 0.36]], sonne: [2.0, 1.4, 0.75],
  fenster: [[1.0, 5.6, 0.5, 2.9], [8.6, 13.0, 0.5, 2.9], [6.2, 8.0, 0.0, 2.65]],
  moebel: feste(MOEBEL_B.bodega), kalt: [5.5, 9.3, -11.9],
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
    ${r.h?.heim ? `for ( int i = 0; i < ${EIGENE_LAMPEN}; i++ ) { if ( i >= uLampen ) break; vec3 o = uLampOrt[ i ]; if ( o.y < ${z(h.y - 0.05)} || o.y > ${z(h.y + DECKE)} ) continue;   // lamps one has put up (einrichten.js), not through the floor
      vec3 w = o - wp; float e = dot( w, w ); licht += uLampFarbe[ i ] / ( 1.0 + e * 0.7 ) * ( 0.3 + 0.7 * max( dot( wn, w * inversesqrt( e + 1e-4 ) ), 0.0 ) ) * ( 1.15 - 0.3 * tag ); }` : ''}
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
  uniform float uRegen, uUhr; uniform vec3 uRenoK, uRenoE;
  uniform int uLampen; uniform vec3 uLampOrt[ ${EIGENE_LAMPEN} ], uLampFarbe[ ${EIGENE_LAMPEN} ];
  float rzahl( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
  float rrausch( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( rzahl( i ), rzahl( i + vec2( 1, 0 ) ), f.x ), mix( rzahl( i + vec2( 0, 1 ) ), rzahl( i + vec2( 1, 1 ) ), f.x ), f.y ); }
  ${RAEUME.map(raum).join('')}${WACHE_LICHT}${WERK_LICHT}${REVIER_LICHT}
  ${PULSE_GLSL}
  ${BANK_GLSL}
  void raumFarbe( inout vec3 farbe, vec3 albedo, int stoff, vec3 wp, vec3 wn ) { ${RAEUME.map((_, i) => `raum${i}( farbe, albedo, stoff, wp, wn );`).join(' ')} raumWache( farbe, albedo, stoff, wp, wn ); raumWerk( farbe, albedo, stoff, wp, wn ); pulseFarbe( farbe, albedo, stoff, wp, wn ); raumRevier( farbe, albedo, stoff, wp, wn ); bankFarbe( farbe, albedo, stoff, wp, wn ); }
`;
// walls, floor, light of the two run-down flats: 1 where renovated (renovierbild.js)
export const RENO = { keller: { value: [0, 0, 0] }, engine: { value: [0, 0, 0] } };
export const LAMPEN_EIGEN = { n: { value: 0 }, ort: { value: new Float32Array(EIGENE_LAMPEN * 3) }, farbe: { value: new Float32Array(EIGENE_LAMPEN * 3) } };
export const raumUniforms = (sh) => { sh.uniforms.uLampen = LAMPEN_EIGEN.n; sh.uniforms.uLampOrt = LAMPEN_EIGEN.ort; sh.uniforms.uLampFarbe = LAMPEN_EIGEN.farbe; sh.uniforms.uRenoK = RENO.keller; sh.uniforms.uRenoE = RENO.engine; sh.uniforms.uRegen = GM.uRegen; sh.uniforms.uFenster = GM.uFenster; sh.uniforms.uUhr = GM.uZeit; };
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
