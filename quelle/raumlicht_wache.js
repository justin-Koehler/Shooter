// The light of Fire Station 9 (like raumlicht.js, but a hall with lamps, two open gates and high windows, in world frame):
// painted concrete with tyre tracks, boards in the lounge, checks in the kitchen, afternoon sun from the west, warm pools under the lamps.
import { DEPOT, WACHE_AUTO, WACHE_MOEBEL } from './brooklynwacheplan.js';

const BORD = 0.14;   // height of the pavement (brooklynplan.js, which loads later)

const z = (v) => v.toFixed(3), D = DEPOT, M = WACHE_MOEBEL;
const LAMPEN = [   // [x, y, z, colour, strength, reach]; the hanging ones are those of brooklynwacheinnen.js
  ...[33, 41.5, 45, 51.5].flatMap((x) => [48, 57.6, 66.5].map((zz) => [x, zz < 50 ? 5.4 : 6.1, zz, [1.0, 0.68, 0.36], 1.15, 0.13])),
  [54.6, 2.3, 47.6, [1.0, 0.66, 0.34], 1.0, 0.45], [54.2, 1.9, 58.1, [1.0, 0.6, 0.28], 0.9, 0.6], [54.7, 1.6, 55.6, [0.35, 0.65, 1.0], 0.8, 0.9], [45.25, 2.5, 63, [1.0, 0.82, 0.55], 0.8, 0.55], [51.4, 2.4, 70.7, [1.0, 0.75, 0.45], 1.1, 0.5], [33.4, 3.6, 70.8, [1.0, 0.75, 0.45], 0.9, 0.4],
  [31.9, 3.3, 49.4, [0.6, 0.76, 1.0], 0.9, 0.35], [32.0, 1.5, 67.6, [1.0, 0.8, 0.55], 0.7, 0.8],   // cool light over the lockers, Ruiz's desk lamp
];
const WEST = [[49.3, 3.3], [51.8, 3.3], [55.6, 6.6], [58.4, 6.6], [62.5, 3.3], [64.9, 3.3], [68.6, 3.3]];   // windows of the west wall: z of the middle, sill
const KAESTEN = [...Object.values(M), [WACHE_AUTO[0] - 1.25, WACHE_AUTO[0] + 1.25, WACHE_AUTO[1] - 3.7, WACHE_AUTO[1] + 3.7, 2.6], ...D.saeulen.map(([x, zz]) => [x - 0.5, x + 0.5, zz - 0.5, zz + 0.5, 9])];

export const WACHE_LICHT = `
  bool raumWache( inout vec3 farbe, vec3 albedo, int stoff, vec3 wp, vec3 wn ) {
    if ( wp.x < ${z(D.x0 + 0.45)} || wp.x > ${z(D.x1 - 0.45)} || wp.z < ${z(D.z0 + 0.45)} || wp.z > ${z(D.z1 - 0.45)} || wp.y < ${z(BORD - 0.05)} || wp.y > ${z(D.h - 0.35)} ) return false;
    vec3 p = wp - vec3( 0.0, ${z(BORD)}, 0.0 ), n = wn, c = albedo, v = normalize( cameraPosition - wp );
    float glanz = stoff == 3 || stoff == 5 ? 0.5 : stoff == 4 || stoff == 16 || stoff == 17 ? 0.7 : 0.0;
    bool boden = n.y > 0.9 && p.y < 0.03, lounge = p.x > 49.2 && p.z > 51.7 && p.z < 60.4, kueche = p.x > 49.2 && p.z <= 51.7;
    if ( boden && lounge ) {   // old boards under the couch
      float br = floor( p.z / 0.18 ), lang = p.x / 1.4 + rzahl( vec2( br, 3.0 ) ), h = rzahl( vec2( br, floor( lang ) ) );
      c = vec3( 0.27, 0.13, 0.06 ) * ( 0.7 + 0.6 * h ) * ( 0.9 + 0.2 * rrausch( vec2( p.z * 36.0, p.x * 2.0 + h * 20.0 ) ) ) * mix( 0.45, 1.0, smoothstep( 0.0, 0.08, fract( p.z / 0.18 ) ) * smoothstep( 0.0, 0.01, fract( lang ) ) ); glanz = 0.2;
    } else if ( boden && kueche ) {
      vec2 t = p.xz / 0.45; c = ( mod( floor( t.x ) + floor( t.y ), 2.0 ) < 0.5 ? vec3( 0.62, 0.52, 0.36 ) : vec3( 0.3, 0.07, 0.06 ) ) * ( 0.82 + 0.3 * rrausch( p.xz * 3.0 ) );
      c *= mix( 0.6, 1.0, smoothstep( 0.0, 0.03, fract( t.x ) ) * smoothstep( 0.0, 0.03, fract( t.y ) ) ); glanz = 0.35;
    } else if ( boden && c.b < 0.5 && c.r < c.g * 1.25 ) {   // the sealed concrete of the bay (painted lines keep their colour)
      vec2 f = fract( p.xz / 2.6 ); c *= 0.78 + 0.34 * rrausch( p.xz * 0.9 ) + 0.1 * rrausch( p.xz * 17.0 );
      c *= mix( 0.6, 1.0, smoothstep( 0.0, 0.008, f.x ) * smoothstep( 0.0, 0.008, f.y ) );
      float spur = ( 1.0 - smoothstep( 0.14, 0.24, abs( abs( p.x - ${z(WACHE_AUTO[0])} ) - 0.95 ) ) ) * ( 1.0 - smoothstep( 55.0, 57.0, p.z ) );
      c *= 1.0 - spur * ( 0.25 + 0.3 * rrausch( p.xz * vec2( 9.0, 1.5 ) ) );   // the engine's tracks
      float oel = smoothstep( 0.66, 0.86, rrausch( p.xz * 1.3 + rrausch( p.xz * 5.0 ) ) ) * smoothstep( 6.0, 1.0, length( p.xz - vec2( ${z(WACHE_AUTO[0] + 0.6)}, ${z(WACHE_AUTO[1])} ) ) );
      c *= 1.0 - 0.45 * oel; glanz = 0.15 + 0.6 * oel;
      c *= 1.0 - 0.22 * smoothstep( 0.62, 0.8, rrausch( p.xz * 6.0 + 30.0 ) ) * rrausch( p.xz * 0.7 );
    } else if ( abs( n.y ) < 0.3 && p.y < 2.0 && ( p.x < ${z(D.x0 + 0.52)} || p.x > ${z(D.x1 - 0.52)} || p.z < ${z(D.z0 + 0.52)} || p.z > ${z(D.z1 - 0.52)} ) ) {   // tongue and groove, kicked at the foot
      float q = abs( n.x ) > 0.5 ? p.z : p.x, f = fract( q / 0.22 ); c *= mix( 0.55, 1.0, smoothstep( 0.0, 0.07, f ) ) * ( 0.85 + 0.3 * rrausch( vec2( q * 25.0, p.y * 1.4 ) ) );
      c = mix( c, c * 1.8 + 0.03, smoothstep( 0.62, 0.78, rrausch( vec2( q * 4.0, p.y * 7.0 ) ) ) * smoothstep( 0.55, 0.05, p.y ) );
    } else if ( abs( n.y ) < 0.3 && p.y > 2.1 && ( p.x < ${z(D.x0 + 0.52)} || p.x > ${z(D.x1 - 0.52)} || p.z < ${z(D.z0 + 0.52)} || p.z > ${z(D.z1 - 0.52)} ) && c.r > c.b * 1.4 && c.g > c.r * 0.45 ) {   // the walls above: warm brick, soot at the top, a patch of old plaster here and there
      vec2 q = vec2( abs( n.x ) > 0.5 ? p.z : p.x, p.y ), t = vec2( q.x / 0.46, q.y / 0.17 ); t.x += 0.5 * mod( floor( t.y ), 2.0 ); vec2 f = fract( t ); float h = rzahl( floor( t ) ), fuge = smoothstep( 0.0, 0.05, f.x ) * smoothstep( 0.0, 0.12, f.y );
      vec3 stein = vec3( 0.36, 0.13, 0.07 ) * ( 0.7 + 0.65 * h ) * ( 0.9 + 0.2 * rrausch( q * vec2( 3.0, 24.0 ) ) ); stein *= 1.0 + 0.25 * smoothstep( 0.72, 0.85, f.y ) * step( 0.5, rzahl( floor( t ) + 7.0 ) );
      c = mix( vec3( 0.34, 0.24, 0.17 ), stein, fuge ); float putz = smoothstep( 0.7, 0.8, rrausch( q * 0.7 + 4.0 ) + 0.22 * ( rrausch( q * 3.7 ) - 0.5 ) + 0.1 * ( h - 0.5 ) ); c = mix( c, vec3( 0.4, 0.26, 0.16 ) * ( 0.8 + 0.4 * rrausch( q * 9.0 ) ), putz * 0.8 );
      c *= 1.0 - 0.25 * smoothstep( 6.0, 9.0, p.y ) * rrausch( q * vec2( 2.0, 0.5 ) );
    } else if ( stoff == 2 || stoff == 16 ) { float l = abs( n.y ) > 0.6 ? p.z : p.y; c *= 0.84 + 0.2 * rrausch( vec2( ( p.x + p.z ) * 34.0, l * 2.5 ) ) + 0.14 * rrausch( vec2( p.x + p.z, l ) * 5.0 ); }
    else c *= 0.9 + 0.2 * rrausch( vec2( p.x + p.z, p.y ) * 1.7 );
    float tag = 1.0 - smoothstep( 0.02, 0.6, uFenster ), sonne = tag * ( 1.0 - 0.75 * uRegen );
    vec3 licht = mix( vec3( 0.07, 0.11, 0.17 ), vec3( 0.2, 0.25, 0.3 ), tag ) * ( 1.0 + 0.2 * n.y );   // petrol shade
    // daylight spilling in at the three gates
    { float a = length( max( vec2( abs( p.x - 36.75 ) - 2.75, p.z - ${z(D.z0)} ), 0.0 ) ), b = length( max( vec2( p.x - ${z(D.x0)}, abs( p.z - 57.0 ) - 3.0 ), 0.0 ) ), s = length( vec2( max( abs( p.x - 43.0 ) - 2.0, 0.0 ), ${z(D.z1)} - p.z ) );
      licht += mix( vec3( 0.02, 0.03, 0.07 ), vec3( 0.5, 0.42, 0.34 ), tag ) * ( 1.0 / ( 1.0 + a * a * 0.09 ) * ( 0.6 - 0.4 * n.z ) + 1.0 / ( 1.0 + b * b * 0.09 ) * ( 0.6 - 0.4 * n.x ) + 0.7 / ( 1.0 + s * s * 0.12 ) * ( 0.6 + 0.4 * n.z ) ); }
    // afternoon sun through the west wall: its high windows and the gate
    vec3 L = vec3( -0.81, 0.52, 0.27 );
    if ( sonne > 0.0 && dot( n, L ) > 0.0 ) { float t = ( ${z(D.x0 + 0.5)} - p.x ) / L.x, qy = p.y + L.y * t, qz = p.z + L.z * t, s = smoothstep( 0.0, 0.1, qz - 54.0 ) * smoothstep( 0.0, 0.1, 60.0 - qz ) * step( qy, 5.0 );
      ${WEST.map(([w, u]) => `s += smoothstep( 0.0, 0.08, 0.85 - abs( qz - ${z(w)} ) ) * smoothstep( 0.0, 0.08, qy - ${z(u)} ) * step( qy, 8.0 ) * smoothstep( 0.03, 0.07, abs( qz - ${z(w)} ) ) * smoothstep( 0.03, 0.08, abs( fract( qy / 1.15 ) - 0.5 ) * 1.15 );`).join('\n      ')}
      licht += vec3( 2.0, 1.25, 0.6 ) * s * ( 0.35 + 0.65 * dot( n, L ) ) * sonne; }
    vec3 spitze = vec3( 0.0 );
    { const vec3 O[ ${LAMPEN.length} ] = vec3[ ${LAMPEN.length} ]( ${LAMPEN.map(([x, y, zz]) => `vec3( ${z(x)}, ${z(y - 0.15)}, ${z(zz)} )`).join(', ')} );
      const vec4 F[ ${LAMPEN.length} ] = vec4[ ${LAMPEN.length} ]( ${LAMPEN.map(([, , , f, k]) => `vec4( ${f.map((q) => z(q * k)).join(', ')}, 0.0 )`).join(', ')} );
      const float R[ ${LAMPEN.length} ] = float[ ${LAMPEN.length} ]( ${LAMPEN.map((q) => z(q[5])).join(', ')} );
      for ( int i = 0; i < ${LAMPEN.length}; i++ ) { vec3 w = O[ i ] - p; float e = dot( w, w ); w *= inversesqrt( e + 1e-4 ); vec3 li = F[ i ].rgb / ( 1.0 + e * R[ i ] ) * ( 0.16 + 0.84 * smoothstep( -0.2, 0.75, w.y ) ); licht += li * ( 0.3 + 0.7 * max( dot( n, w ), 0.0 ) ) * ( 1.1 - 0.35 * tag ); spitze += li * pow( max( dot( n, normalize( w + v ) ), 0.0 ), 40.0 ); } }
    // corners, ceiling and feet of things
    float ao = 1.0, ex = min( p.x - ${z(D.x0 + 0.5)}, ${z(D.x1 - 0.5)} - p.x ), ez = min( p.z - ${z(D.z0 + 0.5)}, ${z(D.z1 - 0.5)} - p.z );
    if ( abs( n.x ) < 0.7 ) ao *= mix( 0.66, 1.0, smoothstep( 0.0, 1.0, ex ) );
    if ( abs( n.z ) < 0.7 ) ao *= mix( 0.66, 1.0, smoothstep( 0.0, 1.0, ez ) );
    if ( abs( n.y ) < 0.7 ) ao *= mix( 0.6, 1.0, smoothstep( 0.0, 0.45, p.y ) ) * mix( 0.6, 1.0, smoothstep( 0.0, 1.8, ${z(D.h - 0.4)} - wp.y ) );
    if ( boden ) { ${KAESTEN.map(([x0, x1, z0, z1]) => `ao *= mix( 0.48, 1.0, smoothstep( 0.0, 0.4, length( max( max( vec2( ${z(x0)}, ${z(z0)} ) - p.xz, p.xz - vec2( ${z(x1)}, ${z(z1)} ) ), 0.0 ) ) ) );`).join('\n      ')} }
    farbe = c * licht * ao + spitze * glanz * 0.4;
    return true;
  }`;
