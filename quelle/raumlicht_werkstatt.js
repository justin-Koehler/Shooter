// The light of the workshop on Station Street (like raumlicht_wache.js, in world frame): one warm work lamp under the raised car,
// enamel lamps from the beams, a lamp over the bench, petrol shade in the corners, afternoon sun through the gate and the west
// windows, cool sky from the skylight. Painted concrete with oil, painted walls, the window panes show the sky.
// Its own measures: the room is read before stadt_werkstatt_innen.js has loaded anything else.

export const WERK_RAUM = { x0: -79.6, x1: -70.4, z0: 37.4, z1: 52.6 };   // inner faces
export const WERK_LAMPEN = [[-76.6, 43.4], [-74, 45.8], [-72, 49.8], [-77, 49.6], [-72, 40.5]];   // hung from the beams, rim at 3.45
const BORD = 0.14, z = (v) => v.toFixed(3), R = WERK_RAUM;
const LAMPEN = [   // [x, y above the floor, z, colour, strength, reach, 1 = shines downwards]
  ...WERK_LAMPEN.map(([x, zz]) => [x, 3.3, zz, [1.0, 0.66, 0.34], 1.3, 0.34, 1]),
  [-74.55, 0.55, 46.3, [1.0, 0.72, 0.4], 2.1, 0.8, 0], [-70.95, 1.55, 46.9, [1.0, 0.72, 0.4], 1.1, 1.6, 1], [-70.75, 1.3, 38.1, [1.0, 0.66, 0.34], 0.7, 1.4, 0], [-77.7, 1.9, 38.3, [1.0, 0.62, 0.3], 0.9, 0.9, 1],
];
const KAESTEN = [[-71.4, -70.45, 43, 48.4], [-74.9, -72, 52.05, 52.6], [-79.55, -78.9, 48.4, 52.4], [-75.3, -75, 45.65, 45.95], [-72.6, -72.3, 45.65, 45.95], [-77.1, -76.1, 47.6, 48.25], [-71.6, -70.7, 51.2, 52.4], [-76.1, -75, 51.1, 52.3], [-72.6, -70.45, 37.45, 38.3], [-78.8, -77.2, 39.2, 39.8]];
const OEL = [[-74.2, 45.3, 1.5], [-73.2, 47.4, 0.9], [-75.4, 50.9, 0.9], [-71.3, 42.5, 0.9], [-77.9, 39.6, 0.8]];

export const WERK_LICHT = `
  bool raumWerk( inout vec3 farbe, vec3 albedo, int stoff, vec3 wp, vec3 wn ) {
    if ( wp.x < ${z(R.x0 - 0.21)} || wp.x > ${z(R.x1 + 0.2)} || wp.z < ${z(R.z0 - 0.2)} || wp.z > ${z(R.z1 + 0.2)} || wp.y < ${z(BORD - 0.05)} || wp.y > 5.65 ) return false;
    // faces beyond the inner walls that look outwards belong to the street
    if ( ( wp.x < ${z(R.x0 - 0.02)} && wn.x < -0.5 ) || ( wp.x > ${z(R.x1 + 0.02)} && wn.x > 0.5 ) || ( wp.z < ${z(R.z0 - 0.02)} && wn.z < -0.5 ) || ( wp.z > ${z(R.z1 + 0.02)} && wn.z > 0.5 ) ) return false;
    vec3 p = wp - vec3( 0.0, ${z(BORD)}, 0.0 ), n = wn, c = albedo, v = normalize( cameraPosition - wp );
    float glanz = stoff == 3 || stoff == 5 ? 0.45 : stoff == 4 || stoff == 16 || stoff == 17 ? 0.7 : 0.0;
    float tag = 1.0 - smoothstep( 0.02, 0.6, uFenster ), sonne = tag * ( 1.0 - 0.75 * uRegen );
    float wand = min( min( p.x - ${z(R.x0)}, ${z(R.x1)} - p.x ), min( p.z - ${z(R.z0)}, ${z(R.z1)} - p.z ) ), q = abs( n.x ) > 0.5 ? p.z : p.x;
    // the panes of the steel windows: sky, grimy towards the frames
    if ( stoff == 3 && wand < 0.0 && p.y > 1.6 && p.y < 3.85 && c.r > 0.9 && c.g > 0.5 && c.b < 0.45 ) {
      vec3 himmel = mix( vec3( 0.03, 0.05, 0.13 ), mix( vec3( 1.0, 0.62, 0.34 ), vec3( 0.42, 0.55, 0.75 ), smoothstep( 1.8, 3.8, p.y ) ), tag );
      farbe = himmel * ( 0.75 + 0.35 * rrausch( vec2( q, p.y ) * 1.6 ) ) * ( 0.9 + 0.2 * smoothstep( 0.35, 0.65, rrausch( vec2( q * 7.0, p.y * 2.0 ) ) ) ); return true; }
    bool boden = n.y > 0.9 && p.y < 0.035;
    if ( boden && stoff == 13 ) {   // the concrete: slabs, a drain, oil where the cars stand
      vec2 f = fract( p.xz / 2.3 ); c = vec3( 0.2, 0.17, 0.15 ) * ( 0.8 + 0.32 * rrausch( p.xz * 0.8 ) + 0.14 * rrausch( p.xz * 17.0 ) );
      c *= mix( 0.55, 1.0, smoothstep( 0.0, 0.01, f.x ) * smoothstep( 0.0, 0.01, f.y ) );
      float nass = 0.0;
      ${OEL.map(([x, zz, r]) => `nass = max( nass, smoothstep( ${z(r)}, 0.0, length( p.xz - vec2( ${z(x)}, ${z(zz)} ) ) + 0.9 * rrausch( p.xz * 3.1 ) - 0.45 ) );`).join('\n      ')}
      float fleck = smoothstep( 0.3, 0.55, nass + 0.25 * rrausch( p.xz * 9.0 ) - 0.1 ); c = mix( c, c * vec3( 0.32, 0.27, 0.25 ), fleck ); glanz = 0.1 + 0.7 * fleck;
      c *= 1.0 - 0.25 * smoothstep( 0.64, 0.82, rrausch( p.xz * 6.0 + 30.0 ) ) * rrausch( p.xz * 0.9 );
    } else if ( abs( n.y ) < 0.3 && stoff == 9 && wand < 0.05 ) {   // the walls: petrol oil paint to shoulder height, a red line, whitewashed brick
      if ( p.y < 1.3 ) { c = vec3( 0.035, 0.15, 0.16 ) * ( 0.85 + 0.3 * rrausch( vec2( q * 1.5, p.y * 4.0 ) ) );
        c = mix( c, vec3( 0.3, 0.22, 0.17 ), smoothstep( 0.66, 0.74, rrausch( vec2( q * 4.0, p.y * 6.0 ) ) ) * smoothstep( 0.7, 0.05, p.y ) ); c *= 1.0 - 0.4 * smoothstep( 0.5, 0.0, p.y ) * rrausch( vec2( q * 2.0, p.y * 9.0 ) ); glanz = 0.3; }
      else if ( p.y < 1.38 ) c = vec3( 0.4, 0.045, 0.025 );
      else { vec2 t = vec2( q / 0.34, p.y / 0.12 ); t.x += 0.5 * mod( floor( t.y ), 2.0 ); vec2 f = fract( t ); float h = rzahl( floor( t ) ), fuge = smoothstep( 0.0, 0.05, f.x ) * smoothstep( 0.0, 0.12, f.y );
        c = vec3( 0.55, 0.44, 0.3 ) * ( 0.9 + 0.14 * h ) * ( 0.82 + 0.18 * fuge ); float ab = smoothstep( 0.8, 0.86, rrausch( vec2( q, p.y ) * 0.8 + 4.0 ) + 0.2 * ( rrausch( vec2( q, p.y ) * 4.0 ) - 0.5 ) );
        c = mix( c, vec3( 0.36, 0.16, 0.09 ) * ( 0.75 + 0.5 * h ) * ( 0.55 + 0.45 * fuge ), ab * 0.85 );
        c *= 1.0 - 0.45 * smoothstep( 2.8, 5.2, p.y ) * rrausch( vec2( q * 2.0, p.y * 0.5 ) ) - 0.2 * smoothstep( 0.6, 0.8, rrausch( vec2( q * 5.0, p.y * 0.7 ) ) ); }
    } else if ( stoff == 2 || stoff == 16 ) { float l = abs( n.y ) > 0.6 ? p.z : p.y; c *= 0.84 + 0.2 * rrausch( vec2( ( p.x + p.z ) * 34.0, l * 2.5 ) ) + 0.14 * rrausch( vec2( p.x + p.z, l ) * 5.0 ); }
    else c *= 0.9 + 0.2 * rrausch( vec2( p.x + p.z, p.y ) * 3.0 );
    vec3 licht = mix( vec3( 0.055, 0.095, 0.15 ), vec3( 0.19, 0.27, 0.32 ), tag ) * ( 1.0 + 0.2 * n.y );   // petrol shade
    // daylight through the half open gate, sky through the skylight
    { float a = length( vec3( p.x - ${z(R.x0)}, max( p.y - 2.3, 0.0 ), max( abs( p.z - 45.0 ) - 2.0, 0.0 ) ) );
      licht += mix( vec3( 0.02, 0.03, 0.07 ), vec3( 0.55, 0.45, 0.36 ), tag ) * ( 0.6 - 0.4 * n.x ) / ( 1.0 + a * a * 0.16 );
      float o = length( max( abs( p.xz - vec2( -75.0, 44.6 ) ) - vec2( 1.6, 2.6 ), 0.0 ) ); licht += mix( vec3( 0.01, 0.02, 0.05 ), vec3( 0.14, 0.2, 0.3 ), tag ) * ( 0.5 + 0.5 * n.y ) / ( 1.0 + o * o * 0.4 ); }
    // afternoon sun from the west: under the roller door and through the two windows with their glazing bars
    vec3 L = vec3( -0.81, 0.52, 0.27 );
    if ( sonne > 0.0 && dot( n, L ) > 0.0 && p.x > ${z(R.x0 - 0.02)} ) { float t = ( ${z(R.x0)} - p.x ) / L.x, qy = p.y + L.y * t, qz = p.z + L.z * t;
      float s = smoothstep( 0.0, 0.08, 2.0 - abs( qz - 45.0 ) ) * smoothstep( 2.25, 2.15, qy );
      ${[[39.7, 1.7], [50.3, 1.7]].map(([m, w]) => `s += smoothstep( 0.0, 0.08, ${z(w)} - abs( qz - ${z(m)} ) ) * smoothstep( 0.0, 0.08, qy - 1.66 ) * smoothstep( 0.0, 0.08, 3.76 - qy ) * smoothstep( 0.03, 0.07, abs( fract( ( qz - ${z(m - w)} ) / 0.68 + 0.5 ) - 0.5 ) * 0.68 ) * smoothstep( 0.03, 0.07, abs( fract( ( qy - 1.66 ) / 0.7 + 0.5 ) - 0.5 ) * 0.7 );`).join('\n      ')}
      licht += vec3( 2.1, 1.3, 0.62 ) * s * ( 0.35 + 0.65 * dot( n, L ) ) * sonne; }
    vec3 spitze = vec3( 0.0 );
    { const vec3 O[ ${LAMPEN.length} ] = vec3[ ${LAMPEN.length} ]( ${LAMPEN.map(([x, y, zz]) => `vec3( ${z(x)}, ${z(y)}, ${z(zz)} )`).join(', ')} );
      const vec3 F[ ${LAMPEN.length} ] = vec3[ ${LAMPEN.length} ]( ${LAMPEN.map(([, , , f, k]) => `vec3( ${f.map((q) => z(q * k)).join(', ')} )`).join(', ')} );
      const vec2 A[ ${LAMPEN.length} ] = vec2[ ${LAMPEN.length} ]( ${LAMPEN.map((q) => `vec2( ${z(q[5])}, ${z(q[6])} )`).join(', ')} );
      for ( int i = 0; i < ${LAMPEN.length}; i++ ) { vec3 w = O[ i ] - p; float e = dot( w, w ); w *= inversesqrt( e + 1e-4 ); vec3 li = F[ i ] / ( 1.0 + e * A[ i ].x ) * mix( 1.0, 0.14 + 0.86 * smoothstep( -0.2, 0.75, w.y ), A[ i ].y ); licht += li * ( 0.3 + 0.7 * max( dot( n, w ), 0.0 ) ) * ( 1.1 - 0.35 * tag ); spitze += li * pow( max( dot( n, normalize( w + v ) ), 0.0 ), 40.0 ); } }
    // corners, ceiling and feet of things
    float ao = 1.0;
    if ( abs( n.x ) < 0.7 ) ao *= mix( 0.6, 1.0, smoothstep( 0.0, 0.9, min( p.x - ${z(R.x0)}, ${z(R.x1)} - p.x ) ) );
    if ( abs( n.z ) < 0.7 ) ao *= mix( 0.6, 1.0, smoothstep( 0.0, 0.9, min( p.z - ${z(R.z0)}, ${z(R.z1)} - p.z ) ) );
    if ( abs( n.y ) < 0.7 ) ao *= mix( 0.6, 1.0, smoothstep( 0.0, 0.45, p.y ) ) * mix( 0.55, 1.0, smoothstep( 0.0, 1.6, 5.46 - p.y ) );
    if ( boden ) { ${KAESTEN.map(([x0, x1, z0, z1]) => `ao *= mix( 0.45, 1.0, smoothstep( 0.0, 0.35, length( max( max( vec2( ${z(x0)}, ${z(z0)} ) - p.xz, p.xz - vec2( ${z(x1)}, ${z(z1)} ) ), 0.0 ) ) ) );`).join('\n      ')}
      ao *= mix( 0.62, 1.0, smoothstep( 0.4, 1.3, length( ( p.xz - vec2( -73.8, 45.8 ) ) * vec2( 1.0, 0.45 ) ) ) ); }   // under the car
    farbe = c * licht * ao + spitze * glanz * 0.4;
    return true;
  }`;
