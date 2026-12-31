// A room's own painted light (doku/art: Painted Fracture): inside a described room the picture no longer takes the light of the
// street, but sun through the shop windows (with the shadows of awning, mullions and furniture), lamps, cold fridges, soft corners
// and painted floor, walls and ceiling. Follows the time of day (uFenster) and the rain (uRegen). Frame of the room as in
// stadt_laeden_innen.js: x along the front, z < 0 inwards, y 0 = floor. Another room: one more entry in RAEUME.
import { HAUS_GA, lokalGA, DECKE } from './stadt_grandavenue.js';
import { MOEBEL_LAEDEN } from './stadt_laeden.js';
import { MOEBEL_S9 } from './stadt_s9raeume.js';
import { G as GM } from './material.js';

export const LAMPEN_KIOSK = [   // [x, y, z, colour, strength]: stadt_kiosk_innen.js hangs a lamp at every one of these
  [2.6, 2.75, -2.4, [1.0, 0.72, 0.4], 1.5], [2.0, 2.75, -5.6, [1.0, 0.72, 0.4], 1.1], [6.6, 2.55, -2.2, [1.0, 0.66, 0.36], 1.4], [6.6, 2.55, -4.6, [1.0, 0.66, 0.36], 1.4], [4.5, 3.0, -7.0, [1.0, 0.8, 0.55], 1.0], [8.2, 2.4, -3.4, [1.0, 0.6, 0.3], 0.6], [4.6, 3.2, -10.8, [0.9, 0.75, 0.6], 0.9],
];
// Frau Aydin's flat (stadt_aydin_innen.js), places in world coordinates: [x, y, z, strength, colour, what hangs there]
export const LAMPEN_AYDIN = [
  [-166.6, 2.6, -76.2, 1.3, [1.0, 0.7, 0.36], 'haenge'], [-168.1, 1.55, -73.75, 0.9, [1.0, 0.62, 0.28], 'steht'], [-165.0, 2.5, -79.0, 0.5, [1.0, 0.66, 0.34], 'haenge'],
  [-160.6, 2.15, -77.1, 1.6, [1.0, 0.7, 0.36], 'haenge'], [-160.0, 2.75, -79.2, 0.7, [1.0, 0.82, 0.6], ''], [-158.2, 1.9, -76.4, 0.8, [1.0, 0.55, 0.3], ''], [-162.2, 2.7, -74.6, 0.45, [1.0, 0.7, 0.4], 'haenge'],
];
const ayX = (wz) => wz + 80.6, ayZ = (wx) => -(wx + 169.4);   // world to the frame of her front
const M = MOEBEL_LAEDEN.spaetschicht;
// her floor, walls and ceiling: honey boards and a tiled kitchen floor, papered living room over terracotta, tiles in the kitchen
const MALER_AYDIN = `
    bool boden = n.y > 0.9 && p.y < 0.03, kue = p.z < -6.1;
    if ( boden && kue ) {   // terracotta and cream squares
      vec2 t = p.xz / 0.32, f = fract( t ); float k = mod( floor( t.x ) + floor( t.y ), 2.0 ), fuge = smoothstep( 0.0, 0.03, f.x ) * smoothstep( 0.0, 0.03, f.y );
      c = mix( vec3( 0.14, 0.07, 0.05 ), mix( vec3( 0.46, 0.14, 0.07 ), vec3( 0.66, 0.48, 0.28 ), k ) * ( 0.85 + 0.3 * rzahl( floor( t ) ) ), fuge ); c *= 1.0 - 0.3 * smoothstep( 0.6, 0.8, rrausch( p.xz * 5.0 ) ) * rrausch( p.xz * 1.1 ); glanz = 0.45 * fuge;
    } else if ( boden ) {
      float br = floor( p.x / 0.14 ), lang = p.z / 0.9 + rzahl( vec2( br, 3.0 ) ), h1 = rzahl( vec2( br, floor( lang ) ) );
      c = mix( vec3( 0.3, 0.13, 0.05 ), vec3( 0.52, 0.27, 0.1 ), h1 ); c *= 1.0 + 0.24 * ( rrausch( vec2( p.x * 46.0, p.z * 3.0 + h1 * 20.0 ) ) - 0.5 );
      c *= mix( 0.45, 1.0, smoothstep( 0.0, 0.08, fract( p.x / 0.14 ) ) * smoothstep( 0.0, 0.012, fract( lang ) ) );
      float ab = 1.0 - smoothstep( 0.2, 1.1, length( vec2( p.x - 3.9, max( abs( p.z + 1.4 ) - 0.9, 0.0 ) ) ) + 0.5 * ( rrausch( p.xz * 3.0 ) - 0.5 ) ); c = mix( c, c * 1.4 + 0.02, ab * 0.6 ); glanz = 0.3 * ( 1.0 - ab );
    } else if ( n.y < -0.9 && p.y > 3.9 ) { c = vec3( 0.78, 0.66, 0.46 ) * ( 0.92 + 0.14 * rrausch( p.xz * 1.6 ) ); }
    else if ( abs( n.y ) < 0.3 && ( p.x < 0.32 || p.x > 7.18 || p.z < -11.68 || p.z > -0.32 || ( p.z < -5.98 && p.z > -6.22 && abs( n.z ) > 0.7 ) ) ) {
      vec2 q = vec2( abs( n.x ) > 0.5 ? p.z : p.x, p.y );
      if ( kue && p.y < 1.62 ) { vec2 t = q / 0.18, f = fract( t ) - 0.5; float fuge = smoothstep( 0.5, 0.46, max( abs( f.x ), abs( f.y ) ) ), bunt = step( 0.84, rzahl( floor( t ) + 7.0 ) );
        c = mix( vec3( 0.34, 0.24, 0.17 ), vec3( 0.8, 0.72, 0.56 ) * ( 0.88 + 0.2 * rzahl( floor( t ) ) ), fuge ); c = mix( c, vec3( 0.06, 0.24, 0.27 ), bunt * fuge * smoothstep( 0.34, 0.3, abs( f.x ) + abs( f.y ) ) ); c = mix( c, vec3( 0.55, 0.16, 0.08 ), bunt * fuge * smoothstep( 0.12, 0.1, length( f ) ) ); glanz = 0.6 * fuge;
        if ( p.y > 1.55 ) c = vec3( 0.42, 0.13, 0.07 ); }
      else if ( kue ) c = vec3( 0.72, 0.46, 0.2 ) * ( 0.9 + 0.18 * rrausch( q * 1.7 ) );
      else if ( p.y > 1.15 ) { vec2 t = q / vec2( 0.26, 0.32 ); t.x += 0.5 * mod( floor( t.y ), 2.0 ); vec2 f = ( fract( t ) - 0.5 ) * vec2( 0.26, 0.32 ); float a = atan( f.y, f.x ), bl = smoothstep( 0.038, 0.03, length( f ) * ( 1.0 - 0.28 * cos( 5.0 * a ) ) );
        c = vec3( 0.76, 0.55, 0.26 ) * ( 0.94 + 0.1 * step( 0.5, fract( q.x / 0.13 ) ) ); c = mix( c, vec3( 0.55, 0.18, 0.1 ), bl ); c = mix( c, vec3( 0.86, 0.66, 0.2 ), smoothstep( 0.012, 0.009, length( f ) ) ); c = mix( c, vec3( 0.2, 0.28, 0.12 ), smoothstep( 0.022, 0.016, length( ( f - vec2( 0.03, -0.055 ) ) * vec2( 1.0, 2.2 ) ) ) );
        c *= 1.0 - 0.18 * smoothstep( 0.55, 0.8, rrausch( q * 1.1 ) ) - 0.12 * smoothstep( 2.6, 3.9, p.y ); if ( p.y < 1.23 ) c = vec3( 0.22, 0.09, 0.05 ); }
      else { vec2 f = vec2( fract( q.x / 0.62 ), q.y ); float feld = step( 0.14, f.x ) * step( f.x, 0.86 ) * step( 0.22, f.y ) * step( f.y, 0.98 ); c = vec3( 0.42, 0.12, 0.06 ) * ( 0.85 + 0.25 * rrausch( q * vec2( 4.0, 6.0 ) ) ) * ( 1.0 + 0.18 * feld ); if ( p.y < 0.1 ) c = vec3( 0.16, 0.07, 0.04 ); }
    } else if ( stoff == 2 || stoff == 16 ) { float l = abs( n.y ) > 0.6 ? p.z : p.y; c *= 0.82 + 0.34 * rrausch( vec2( ( p.x + p.z ) * 34.0, l * 2.5 ) ) * 0.6 + 0.2 * rrausch( vec2( p.x + p.z, l ) * 5.0 ); }
    else c *= 0.92 + 0.16 * rrausch( vec2( p.x + p.z, p.y ) * 4.0 );`;
export const RAEUME = [{
  haus: 'aydin', x: [0.29, 7.21], z: [-11.71, -0.28], lampen: LAMPEN_AYDIN.map(([x, y, zz, k, f]) => [ayX(zz), y, ayZ(x), f, k]), maler: MALER_AYDIN, oben: 3.2, zacken: 0,
  fenster: [[0.55, 2.6, 0.65, 3.1], [5.0, 6.95, 0.65, 3.1], [3.0, 4.6, 0.0, 2.8]],
  moebel: Object.values(MOEBEL_S9.aydin).filter((q) => !q[5]).map(([x0, x1, z0, z1, hh]) => [ayX(z0), ayX(z1), ayZ(x1), ayZ(x0), hh]),
  weg: [[3.8, -0.4], [4.0, -3.0]],
}, {
  haus: 'spaetschicht', x: [0.29, 8.71], z: [-12.69, -0.28], lampen: LAMPEN_KIOSK,
  fenster: [[0.55, 3.3, 0.65, 3.1], [5.7, 8.45, 0.65, 3.1], [3.74, 5.26, 0.0, 2.75]],
  moebel: [...M.regale, M.theke, M.truhe, [M.lager[0], 6.2, M.lager[2], M.lager[3], M.lager[4]]],   // they throw shadows and darken the floor round them
  kalt: [M.kuehl[0], M.kuehl[1], M.kuehl[3]],   // the fridges' front: x0, x1, z
  weg: [[4.5, -0.4], [5.7, -3.4]],   // where the floor is walked pale: from the door to the till
}];

const z = (v) => v.toFixed(4), v3 = (a) => `vec3( ${a.map(z).join(', ')} )`, v4 = (a) => `vec4( ${a.map(z).join(', ')} )`;
function raum(r, i) {
  const h = HAUS_GA[r.haus], s = h.S[0], o = lokalGA(s, 0, 0), X = lokalGA(s, 1, 0), Z = lokalGA(s, 0, 1), ex = [X[0] - o[0], X[1] - o[1]], ez = [Z[0] - o[0], Z[1] - o[1]], [a, b] = r.weg;
  return `
  float moebel${i}( vec3 p, vec3 l ) { float frei = 1.0;   // sun behind a piece of furniture
    ${r.moebel.map(([x0, x1, z0, z1, hh]) => `{ vec3 t0 = ( vec3( ${z(x0)}, 0.0, ${z(z0)} ) - p ) / l, t1 = ( vec3( ${z(x1)}, ${z(hh)}, ${z(z1)} ) - p ) / l, n = min( t0, t1 ), f = max( t0, t1 ); float a = max( max( n.x, n.y ), n.z ), e = min( min( f.x, f.y ), f.z ); frei *= 1.0 - smoothstep( 0.0, 0.08, e - max( a, 0.0 ) ); }`).join('\n    ')}
    return frei; }
  float fenster${i}( vec3 p, vec3 l ) { float t = ( -0.3 - p.z ) / l.z; vec2 q = p.xy + l.xy * t; float s = 0.0;   // does the ray to the sun leave through a window?
    ${r.fenster.map(([x0, x1, y0, y1]) => `s += smoothstep( 0.0, 0.05, q.x - ${z(x0)} ) * smoothstep( 0.0, 0.05, ${z(x1)} - q.x ) * smoothstep( 0.0, 0.05, q.y - ${z(y0)} ) * step( q.y, ${z(y1)} )${y0 > 0.1 ? ` * smoothstep( 0.035, 0.065, abs( q.x - ${z((x0 + x1) / 2)} ) ) * smoothstep( 0.03, 0.06, abs( q.y - ${z(y1 - 0.6)} ) )` : ''};`).join('\n    ')}
    return s * smoothstep( 0.0, 0.05, ${z(r.oben ?? 2.5)} - ${z(r.zacken ?? 0.13)} * abs( sin( q.x * 7.854 ) ) - q.y ); }   // the awning's scallops cut the top off
  bool raum${i}( inout vec3 farbe, vec3 albedo, int stoff, vec3 wp, vec3 wn ) {
    vec2 d = wp.xz - vec2( ${z(o[0])}, ${z(o[1])} ); vec3 p = vec3( dot( d, vec2( ${z(ex[0])}, ${z(ex[1])} ) ), wp.y - ${z(h.y)}, dot( d, vec2( ${z(ez[0])}, ${z(ez[1])} ) ) );
    if ( p.x < ${z(r.x[0])} || p.x > ${z(r.x[1])} || p.z < ${z(r.z[0])} || p.z > ${z(r.z[1])} || p.y < -0.05 || p.y > ${z(DECKE + 0.02)} ) return false;
    vec3 n = vec3( dot( wn.xz, vec2( ${z(ex[0])}, ${z(ex[1])} ) ), wn.y, dot( wn.xz, vec2( ${z(ez[0])}, ${z(ez[1])} ) ) ), cam; d = cameraPosition.xz - vec2( ${z(o[0])}, ${z(o[1])} ); cam = vec3( dot( d, vec2( ${z(ex[0])}, ${z(ex[1])} ) ), cameraPosition.y - ${z(h.y)}, dot( d, vec2( ${z(ez[0])}, ${z(ez[1])} ) ) );
    vec3 c = albedo, v = normalize( cam - p ); float glanz = stoff == 3 || stoff == 5 ? 0.5 : stoff == 4 || stoff == 16 || stoff == 17 ? 0.8 : 0.0;
    ${r.maler || `bool boden = n.y > 0.9 && p.y < 0.03;
    if ( boden ) {   // dark boards, worn pale where everybody walks, scuffed
      float br = floor( p.x / 0.17 ), lang = p.z / 1.3 + rzahl( vec2( br, 3.0 ) ), h1 = rzahl( vec2( br, floor( lang ) ) );
      c *= 0.72 + 0.56 * h1; c *= 1.0 + 0.22 * ( rrausch( vec2( p.x * 38.0, p.z * 2.2 + h1 * 20.0 ) ) - 0.5 );
      c *= mix( 0.45, 1.0, smoothstep( 0.0, 0.07, fract( p.x / 0.17 ) ) * smoothstep( 0.0, 0.01, fract( lang ) ) );
      vec2 wa = vec2( ${z(a[0])}, ${z(a[1])} ), wb = vec2( ${z(b[0])}, ${z(b[1])} ) - wa, q = p.xz - wa; float weg = length( q - wb * clamp( dot( q, wb ) / dot( wb, wb ), 0.0, 1.0 ) );
      float ab = ( 1.0 - smoothstep( 0.25, 0.95, weg + 0.5 * ( rrausch( p.xz * 3.0 ) - 0.5 ) ) ); c = mix( c, c * 1.45 + 0.02, ab * 0.7 ); glanz = 0.25 * ( 1.0 - ab );
      c *= 1.0 - 0.3 * smoothstep( 0.7, 0.82, rrausch( p.xz * 7.0 + 30.0 ) ) * rrausch( p.xz * 1.3 );
    } else if ( n.y < -0.9 && p.y > ${z(DECKE - 0.05)} ) {   // pressed tin squares overhead
      vec2 f = fract( p.xz / 0.62 ) - 0.5; float m = max( abs( f.x ), abs( f.y ) ); c *= 0.9 + 0.16 * smoothstep( 0.3, 0.32, m ) - 0.3 * smoothstep( 0.47, 0.49, m ) + 0.1 * smoothstep( 0.14, 0.12, length( f ) );
    } else if ( abs( n.y ) < 0.3 && ( p.x > 8.68 || p.x < 0.32 || p.z < -12.66 || ( p.z < -8.49 && p.z > -8.52 ) ) ) {   // the walls themselves
      vec2 q = vec2( abs( n.x ) > 0.5 ? p.z : p.x, p.y );
      if ( p.x > 8.68 && p.y > 0.3 && p.y < 2.0 && p.z > -5.9 && p.z < -0.9 ) {   // cream tiles behind the counter
        vec2 t = vec2( q.x / 0.2, q.y / 0.1 ); t.x += 0.5 * mod( floor( t.y ), 2.0 ); vec2 f = fract( t ); float fuge = smoothstep( 0.0, 0.05, f.x ) * smoothstep( 0.0, 0.1, f.y );
        c = mix( vec3( 0.3, 0.22, 0.16 ), vec3( 0.83, 0.72, 0.52 ) * ( 0.88 + 0.2 * rzahl( floor( t ) ) ), fuge ); c *= 1.0 + 0.12 * smoothstep( 0.6, 0.95, f.y ); glanz = 0.7 * fuge;
      } else if ( p.y > 1.25 ) { c *= 1.0 + 0.07 * step( 0.5, fract( q.x / 0.24 ) ) - 0.12 * smoothstep( 0.55, 0.8, rrausch( q * 1.1 ) ) - 0.14 * smoothstep( 2.6, 3.9, p.y ) * rrausch( q * vec2( 3.0, 0.6 ) ); }   // faded striped paper, soot under the ceiling
      else { float f = fract( q.x / 0.16 ); c *= mix( 0.55, 1.0, smoothstep( 0.0, 0.08, f ) ) * ( 0.85 + 0.3 * rrausch( vec2( q.x * 30.0, q.y * 1.5 ) ) ); c = mix( c, c * 2.0 + 0.02, smoothstep( 0.62, 0.75, rrausch( q * vec2( 5.0, 9.0 ) ) ) * smoothstep( 0.45, 0.05, p.y ) ); }   // red wainscot, kicked at the foot
    } else if ( stoff == 2 || stoff == 16 ) { float l = abs( n.y ) > 0.6 ? p.z : p.y; c *= 0.82 + 0.34 * rrausch( vec2( ( p.x + p.z ) * 34.0, l * 2.5 ) ) * 0.6 + 0.2 * rrausch( vec2( p.x + p.z, l ) * 5.0 ); }   // grain
    else c *= 0.92 + 0.16 * rrausch( vec2( p.x + p.z, p.y ) * 4.0 );`}
    // light
    float tag = 1.0 - smoothstep( 0.02, 0.6, uFenster ), sonne = tag * ( 1.0 - 0.75 * uRegen );
    vec3 L = normalize( vec3( -0.34, 0.44, 0.72 ) );
    vec3 licht = mix( vec3( 0.07, 0.07, 0.15 ), vec3( 0.2, 0.15, 0.24 ), tag ) * ( 1.0 + 0.25 * n.y );   // violet shade
    float tief = -p.z; licht += mix( vec3( 0.02, 0.03, 0.07 ), vec3( 0.34, 0.3, 0.3 ), tag ) * ( 0.55 + 0.45 * n.z ) / ( 1.0 + tief * tief * 0.09 );   // sky through the glass
    float nl = dot( n, L ); if ( nl > 0.0 && sonne > 0.0 ) { vec3 q = p + n * 0.015; float s = fenster${i}( q, L ); if ( s > 0.001 ) licht += vec3( 2.4, 1.5, 0.7 ) * s * moebel${i}( q, L ) * ( 0.35 + 0.65 * nl ) * sonne; }
    vec3 spitze = vec3( 0.0 );
    ${r.lampen.map(([x, y, zz, f, k]) => `{ vec3 w = ${v3([x, y - 0.12, zz])} - p; float e = dot( w, w ); w *= inversesqrt( e + 1e-4 ); vec3 li = ${v3(f)} * ( ${z(k)} / ( 1.0 + e * 0.85 ) ) * ( 0.18 + 0.82 * smoothstep( -0.25, 0.55, w.y ) ); licht += li * ( 0.3 + 0.7 * max( dot( n, w ), 0.0 ) ) * ( 1.15 - 0.3 * tag ); spitze += li * pow( max( dot( n, normalize( w + v ) ), 0.0 ), 40.0 ); }`).join('\n    ')}
    ${r.kalt ? `{ vec3 w = vec3( clamp( p.x, ${z(r.kalt[0])}, ${z(r.kalt[1])} ), clamp( p.y, 0.3, 1.9 ), ${z(r.kalt[2])} ) - p; float e = dot( w, w ); vec3 li = vec3( 0.16, 0.75, 0.78 ) * 1.1 / ( 1.0 + e * 1.7 ); licht += li * ( p.z > ${z(r.kalt[2] - 0.02)} ? 0.35 + 0.65 * max( dot( n, w * inversesqrt( e + 1e-4 ) ), 0.0 ) : 0.9 ); }` : ''}
    // corners and feet of things
    float ao = 1.0, ecke = min( p.x - ${z(r.x[0] + 0.01)}, ${z(r.x[1] - 0.01)} - p.x );
    if ( abs( n.x ) < 0.7 ) ao *= mix( 0.62, 1.0, smoothstep( 0.0, 0.7, ecke ) );
    if ( abs( n.y ) < 0.7 ) ao *= mix( 0.55, 1.0, smoothstep( 0.0, 0.45, p.y ) ) * mix( 0.72, 1.0, smoothstep( 0.0, 0.6, ${z(DECKE)} - p.y ) );
    if ( boden ) { ${r.moebel.map(([x0, x1, z0, z1]) => `ao *= mix( 0.42, 1.0, smoothstep( 0.0, 0.32, length( max( max( vec2( ${z(x0)}, ${z(z0)} ) - p.xz, p.xz - vec2( ${z(x1)}, ${z(z1)} ) ), 0.0 ) ) ) );`).join(' ')} ao *= mix( 0.65, 1.0, smoothstep( 0.0, 0.35, p.z - ${z(r.z[0])} ) ); }
    farbe = c * licht * ao + spitze * glanz * 0.45;
    // dust in the beams
    if ( sonne > 0.0 ) { vec3 w = p - cam; float lang = min( length( w ), 9.0 ), start = rzahl( gl_FragCoord.xy ); w = normalize( w ); float s = 0.0; for ( int k = 0; k < 9; k++ ) { vec3 q = p - w * lang * ( float( k ) + start ) / 9.0; if ( q.z < -0.32 && q.z > -6.0 && q.y > 0.0 ) s += fenster${i}( q, L ) * ( 0.6 + 0.8 * rrausch( q.xy * 5.0 + q.z ) ); } farbe += vec3( 1.0, 0.68, 0.34 ) * s / 9.0 * lang * 0.05 * sonne; }
    return true;
  }`;
}
export const RAUMFARBE = `
  uniform float uRegen;
  float rzahl( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
  float rrausch( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( rzahl( i ), rzahl( i + vec2( 1, 0 ) ), f.x ), mix( rzahl( i + vec2( 0, 1 ) ), rzahl( i + vec2( 1, 1 ) ), f.x ), f.y ); }
  ${RAEUME.map(raum).join('')}
  void raumFarbe( inout vec3 farbe, vec3 albedo, int stoff, vec3 wp, vec3 wn ) { ${RAEUME.map((_, i) => `raum${i}( farbe, albedo, stoff, wp, wn );`).join(' ')} }
`;
export const raumUniforms = (sh) => { sh.uniforms.uRegen = GM.uRegen; sh.uniforms.uFenster = GM.uFenster; };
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
