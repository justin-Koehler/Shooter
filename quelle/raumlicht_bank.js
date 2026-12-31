// The Meridian Bank's own light in the manner of raumlicht.js (Justin, 31 Dec: every room as good as Nora's Kiosk): the sun
// through the tall east windows with the shadows of gallery, counters and benches, brass chandeliers, bankers' lamps, a cold
// vault with the gold lit; veined marble, stone blocks, a painted ceiling. World coordinates, y 0 = floor of the hall.
import { BANK, FL, OG, DACH } from './stadt_bank.js';

const z = (v) => v.toFixed(3), v3 = (a) => `vec3( ${a.map(z).join(', ')} )`;
const O = OG - FL, H = DACH - 0.3 - FL, IX0 = BANK.x0 + 0.4, IX1 = BANK.x1 - 0.4, IZ0 = BANK.z0 + 0.4, IZ1 = BANK.z1 - 0.4;
const WARM = [1.0, 0.72, 0.38], KERZE = [1.0, 0.66, 0.3], KALT = [0.6, 0.8, 1.0];
const LAMPEN = [   // [x, world y, z, colour, strength, falloff]; stadt_bank_bild.js hangs a lamp at every one
  [-18.9, 6.5, -60.6, KERZE, 2.3, 0.14], [-18.9, 6.5, -64.8, KERZE, 2.0, 0.14],
  ...[-25, -21.5, -17.8, -14.1].map((x) => [x, OG - 0.45, -68.6, WARM, 1.1, 0.5]),
  ...[-22.3, -18.6, -14.9].map((x) => [x, FL + 1.65, -67.55, KERZE, 0.55, 2.6]),
  ...[-58.6, -65].flatMap((zz) => [[BANK.x0 + 0.65, 4.0, zz, KERZE, 0.8, 1.1], [BANK.x1 - 0.65, 4.0, zz, KERZE, 0.8, 1.1]]),
  [-13.9, OG - 0.45, -70.8, KERZE, 1.3, 0.55],
  [-22, DACH - 0.55, -70, WARM, 1.0, 0.3], [-15.5, DACH - 0.55, -70, WARM, 1.0, 0.3], [-25, DACH - 0.55, -61, WARM, 0.8, 0.3],
  [-24.6, OG - 0.45, -77, KALT, 1.3, 0.3], [-21, OG - 0.45, -77, KALT, 1.3, 0.3], [-15, OG - 0.45, -77, [1.0, 0.7, 0.26], 3.6, 0.3],
  [-19.3, FL + 1.6, -75.4, [0.25, 0.9, 0.9], 0.7, 1.6],   // the HELIOS lock
];
const KAESTEN = [   // [x0, x1, y0, y1, z0, z1] above the floor: what throws a shadow and darkens what it stands on
  [-23.8, IX1, 0, 1.2, -68, -66.95], [-25.9, -23.9, 0, 0.5, -58.2, -57.6], [-16.2, -14.4, 0, 0.5, -58.2, -57.6], [-19.8, -18, 0, 0.5, -63.2, -62.6], [-25.4, -23.6, 0, 1.05, -64.7, -63.9],
  [-14.6, -12.4, 0, 0.82, -71.6, -70.5], [-23.2, -21.6, 0, 0.9, -77.4, -76.4], [-16.2, -13.8, 0, 0.9, -78, -76.6],
];
const WAENDE = [   // above: shadow only, no dark foot
  [-23.8, IX1, O - 0.32, O, -73.2, -66.5], [IX0, -23.75, O - 0.32, O, -66.6, IZ1], [-13.3, IX1, 0, 2.2, -63.5, -59], [-26.0, -25.7, 0, O, -62.2, -61.9], [-23.95, -23.65, 0, O, -62.2, -61.9],
];
const kasten = ([x0, x1, y0, y1, z0, z1]) => `{ vec3 t0 = ( vec3( ${z(x0)}, ${z(y0)}, ${z(z0)} ) - p ) / l, t1 = ( vec3( ${z(x1)}, ${z(y1)}, ${z(z1)} ) - p ) / l, a = min( t0, t1 ), b = max( t0, t1 ); float e = min( min( b.x, b.y ), b.z ); frei *= 1.0 - smoothstep( 0.0, 0.06, e - max( max( max( a.x, a.y ), a.z ), 0.0 ) ); }`;

export const BANK_GLSL = `
  float bmoebel( vec3 p, vec3 l ) { float frei = 1.0;
    ${[...KAESTEN, ...WAENDE].map(kasten).join('\n    ')}
    return frei; }
  float bfenster( vec3 p, vec3 l ) { float t = ( ${z(IX1)} - p.x ) / l.x; if ( t < 0.0 ) return 0.0; vec3 q = p + l * t; float y = q.y + ${z(FL)};
    float m = mod( q.z + 59.6 + 1.8, 3.6 ) - 1.8; if ( q.z > -58.6 || q.z < -72.0 ) return 0.0;   // four tall arched windows
    float s = step( y, 5.3 ) * smoothstep( 1.7, 1.76, y ) * smoothstep( 0.8, 0.76, abs( m ) ) + step( 5.3, y ) * smoothstep( 0.8, 0.76, length( vec2( m, y - 5.3 ) ) );
    return s * smoothstep( 0.02, 0.05, abs( m ) ) * smoothstep( 0.02, 0.05, abs( abs( m ) - 0.53 ) ) * smoothstep( 0.02, 0.05, abs( fract( ( y - 1.7 ) / 1.1 + 0.5 ) - 0.5 ) * 1.1 ); }
  float bader( vec2 q ) { q += 0.55 * vec2( rrausch( q * 2.3 ), rrausch( q * 2.3 + 9.0 ) ); return smoothstep( 0.05, 0.0, abs( rrausch( q * 1.7 ) - 0.5 ) ) + 0.5 * smoothstep( 0.04, 0.0, abs( rrausch( q * 4.3 + 3.0 ) - 0.5 ) ); }   // veins
  void bankFarbe( inout vec3 farbe, vec3 albedo, int stoff, vec3 wp, vec3 wn ) {
    if ( wp.x < ${z(BANK.x0 + 0.37)} || wp.x > ${z(BANK.x1 - 0.37)} || wp.z < ${z(BANK.z0 + 0.37)} || wp.z > ${z(BANK.z1 - 0.37)} || wp.y < ${z(FL - 0.05)} || wp.y > ${z(DACH - 0.25)} ) return;
    if ( stoff == 5 && albedo.r > 0.55 && albedo.b > 0.75 ) { float t = 1.0 - smoothstep( 0.02, 0.6, uFenster ); farbe = mix( vec3( 0.02, 0.035, 0.1 ) + vec3( 1.0, 0.66, 0.3 ) * 0.12 * step( 0.93, rzahl( floor( vec2( wp.x + wp.z, wp.y ) * 4.0 ) ) ), mix( vec3( 1.0, 0.78, 0.55 ), vec3( 0.55, 0.75, 1.0 ), smoothstep( 1.8, 5.5, wp.y ) ) * ( 1.0 - 0.3 * uRegen ), t ); return; }   // the sky in the windows, night blue with lit flats across the street
    vec3 p = wp - vec3( 0.0, ${z(FL)}, 0.0 ), n = wn, c = albedo, v = normalize( cameraPosition - wp );
    float glanz = stoff == 3 || stoff == 5 ? 0.5 : stoff == 4 || stoff == 15 || stoff == 17 ? 0.9 : 0.0;
    bool tresor = p.z < -73.4 && p.y < ${z(O)}, boden = n.y > 0.9 && ( p.y < 0.035 || abs( p.y - ${z(O)} ) < 0.02 );
    bool gruen = albedo.g > albedo.r * 1.7 && albedo.g < 0.2, hell = albedo.r > 0.45 && albedo.g > 0.4;
    float wand = min( min( p.x - ${z(IX0)}, ${z(IX1)} - p.x ), min( p.z - ${z(IZ0)}, ${z(IZ1)} - p.z ) );
    if ( p.z > -73.8 ) wand = min( wand, abs( p.z + 73.2 ) );
    if ( boden && tresor ) {   // riveted steel plates, scratched where the trolleys run
      vec2 f = fract( p.xz / 0.9 ); c *= 0.8 + 0.3 * rrausch( p.xz * 2.1 ) + 0.16 * rrausch( vec2( p.x * 40.0, p.z * 3.0 ) ); c *= 1.0 + 0.5 * step( length( min( f, 1.0 - f ) - 0.06 ), 0.025 ); glanz = 0.55;
    } else if ( boden && p.y > 1.0 && stoff == 2 ) { float br = floor( p.x / 0.16 ), h = rzahl( vec2( br, floor( p.z / 1.4 + rzahl( vec2( br, 3.0 ) ) ) ) );
      c *= ( 0.7 + 0.55 * h ) * ( 0.9 + 0.2 * rrausch( vec2( p.x * 38.0, p.z * 2.0 ) ) ) * mix( 0.5, 1.0, smoothstep( 0.0, 0.08, fract( p.x / 0.16 ) ) ); glanz = 0.3;
    } else if ( boden && stoff == 1 && albedo.b > albedo.r * 1.05 && albedo.r > 0.06 && albedo.r < 0.2 ) {   // behind the counters: the staff's herringbone boards
      vec2 t = vec2( p.x + p.z, p.x - p.z ) / 0.22; float br = floor( t.x ), h = rzahl( vec2( br, floor( t.y / 4.0 ) ) ); c = vec3( 0.2, 0.09, 0.04 ) * ( 0.7 + 0.6 * h ) * ( 0.9 + 0.2 * rrausch( t * vec2( 9.0, 0.6 ) ) ) * mix( 0.55, 1.0, smoothstep( 0.0, 0.09, fract( t.x ) ) ); glanz = 0.25;
    } else if ( boden && stoff == 1 ) {   // polished marble, veined, dulled along the way to the counters
      float a = bader( p.xz * 1.3 ); c = mix( c, c.r > 0.3 ? c * vec3( 0.55, 0.52, 0.5 ) : c * 2.2 + 0.07, a * 0.55 ); c *= 0.9 + 0.18 * rrausch( p.xz * 3.0 );
      float weg = ( 1.0 - smoothstep( 0.5, 1.8, abs( p.x + 18.9 ) + 0.8 * rrausch( p.xz * 2.0 ) ) ); c = mix( c, c * 0.8 + 0.03, weg * 0.5 ); glanz = 1.0 - 0.6 * weg;
    } else if ( n.y < -0.9 && p.y > ${z(H - 0.2)} ) {
      if ( hell ) c *= 0.85 + 0.25 * rrausch( p.xz * 7.0 );
      else if ( albedo.b > albedo.r * 0.9 ) { vec2 f = fract( vec2( p.x + 26.3, p.z + 57.5 ) / vec2( 1.25, 1.165 ) ) - 0.5; float d = abs( f.x ) + abs( f.y );
        c = vec3( 0.014, 0.06, 0.052 ) * ( 0.85 + 0.3 * rrausch( p.xz * 6.0 ) ); c = mix( c, vec3( 0.52, 0.32, 0.07 ), smoothstep( 0.025, 0.012, abs( d - 0.32 ) ) + step( d, 0.07 ) ); }   // green coffers with gold lozenges
    } else if ( n.y < -0.9 && stoff == 2 ) { float f = fract( p.x / 0.7 ); c = vec3( 0.2, 0.09, 0.04 ) * ( 0.8 + 0.4 * rrausch( vec2( p.x * 24.0, p.z * 1.5 ) ) ) * mix( 0.55, 1.0, smoothstep( 0.0, 0.08, f ) * smoothstep( 1.0, 0.92, f ) ); }   // panelled underside of the gallery
    else if ( gruen && stoff == 1 ) { vec2 q = vec2( p.x + p.z, p.y * 1.3 + p.z * 0.2 ); c *= 0.8 + 0.35 * rrausch( q * 2.0 ); c = mix( c, vec3( 0.42, 0.5, 0.36 ), bader( q * 1.5 ) * 0.32 ); glanz = 0.6; }   // green marble
    else if ( abs( n.y ) < 0.3 && wand < 0.04 && hell ) { vec2 q = vec2( abs( n.x ) > 0.5 ? p.z : p.x, p.y );
      if ( tresor ) { vec2 t = q / vec2( 1.1, 0.55 ); vec2 f = fract( t ); c = vec3( 0.11, 0.13, 0.17 ) * ( 0.85 + 0.3 * rzahl( floor( t ) ) + 0.2 * rrausch( q * vec2( 30.0, 3.0 ) ) ) * mix( 0.5, 1.0, smoothstep( 0.0, 0.02, f.x ) * smoothstep( 0.0, 0.035, f.y ) ); glanz = 0.45; }
      else { vec2 t = vec2( q.x / 0.95, q.y / 0.44 ); t.x += 0.5 * mod( floor( t.y ), 2.0 ); vec2 f = fract( t ); float fuge = smoothstep( 0.0, 0.015, f.x ) * smoothstep( 0.0, 0.035, f.y );
        c = vec3( 0.66, 0.5, 0.3 ) * ( 0.86 + 0.22 * rzahl( floor( t ) ) + 0.14 * rrausch( q * 6.0 ) ); c = mix( vec3( 0.27, 0.19, 0.11 ), c, fuge ); c *= 1.0 + 0.14 * smoothstep( 0.8, 0.95, f.y ) - 0.22 * smoothstep( 5.5, 8.2, p.y ) * rrausch( q * vec2( 2.0, 0.5 ) ); } }   // honey-coloured ashlar
    else if ( stoff == 2 || stoff == 14 ) { float l = abs( n.y ) > 0.6 ? p.z : p.y; c *= 0.75 + 0.3 * rrausch( vec2( ( p.x + p.z ) * 34.0, l * 2.5 ) ) + 0.2 * rrausch( vec2( p.x + p.z, l ) * 5.0 ); glanz = 0.45; }
    else if ( stoff == 8 || stoff == 12 ) c *= 0.82 + 0.22 * rrausch( p.xz * 40.0 + p.y * 17.0 ) + 0.14 * rrausch( p.xz * 5.0 + p.y );
    else if ( stoff == 15 || stoff == 17 ) c *= 0.8 + 0.4 * rrausch( vec2( ( p.x + p.z ) * 6.0, p.y * 30.0 ) );
    else c *= 0.9 + 0.2 * rrausch( vec2( p.x + p.z, p.y ) * 4.0 );
    float tag = 1.0 - smoothstep( 0.02, 0.6, uFenster ), sonne = tag * ( 1.0 - 0.75 * uRegen );
    vec3 licht = mix( vec3( 0.09, 0.08, 0.15 ), vec3( 0.27, 0.22, 0.25 ), tag ) * ( 1.0 + 0.2 * n.y );
    if ( tresor ) licht = vec3( 0.19, 0.22, 0.34 ) * ( 1.0 + 0.2 * n.y );
    else { float o = ${z(IX1)} - p.x, s = ${z(IZ1)} - p.z; licht += mix( vec3( 0.02, 0.03, 0.07 ), vec3( 0.34, 0.33, 0.34 ), tag ) * ( ( 0.6 + 0.4 * n.x ) / ( 1.0 + o * o * 0.03 ) + 0.7 * ( 0.6 + 0.4 * n.z ) / ( 1.0 + s * s * 0.05 ) ); }   // the sky through the windows
    vec3 L = normalize( vec3( 6.15, 4.34, -1.1 ) );
    float nl = dot( n, L ); if ( !tresor && nl > 0.0 && sonne > 0.0 ) { vec3 q = p + n * 0.02; float s = bfenster( q, L ); if ( s > 0.001 ) licht += vec3( 2.1, 1.35, 0.6 ) * s * bmoebel( q, L ) * ( 0.35 + 0.65 * nl ) * sonne; }
    vec3 spitze = vec3( 0.0 );
    { const vec3 P[ ${LAMPEN.length} ] = vec3[ ${LAMPEN.length} ]( ${LAMPEN.map(([x, y, zz]) => v3([x, y - FL - 0.12, zz])).join(', ')} );
      const vec4 F[ ${LAMPEN.length} ] = vec4[ ${LAMPEN.length} ]( ${LAMPEN.map(([, , , f, k, R]) => `vec4( ${[...f.map((q) => q * k), R].map(z).join(', ')} )`).join(', ')} );
      for ( int i = 0; i < ${LAMPEN.length}; i++ ) { vec3 w = P[ i ] - p;
        if ( ( P[ i ].z < -73.4 && P[ i ].y < ${z(O)} ) != tresor ) continue;
        if ( p.y > ${z(O - 0.05)} && P[ i ].y < ${z(O)} ) continue;   // no light through the floor above
        float e = dot( w, w ); w *= inversesqrt( e + 1e-4 ); vec3 li = F[ i ].rgb / ( 1.0 + e * F[ i ].a ) * ( 0.3 + 0.7 * smoothstep( -0.3, 0.6, w.y ) );
        licht += li * ( 0.3 + 0.7 * max( dot( n, w ), 0.0 ) ) * ( 1.1 - 0.35 * tag ); spitze += li * pow( max( dot( n, normalize( w + v ) ), 0.0 ), 60.0 ); } }
    float ao = 1.0, ecke = min( p.x - ${z(IX0)}, ${z(IX1)} - p.x );
    if ( abs( n.x ) < 0.7 ) ao *= mix( 0.66, 1.0, smoothstep( 0.0, 0.8, ecke ) );
    if ( abs( n.y ) < 0.7 ) ao *= mix( 0.55, 1.0, smoothstep( 0.0, 0.45, p.y > ${z(O)} ? p.y - ${z(O)} : p.y ) );
    if ( n.y > 0.7 && p.y < 0.035 ) { ${KAESTEN.map(([x0, x1, , , z0, z1]) => `ao *= mix( 0.5, 1.0, smoothstep( 0.0, 0.3, length( max( max( vec2( ${z(x0)}, ${z(z0)} ) - p.xz, p.xz - vec2( ${z(x1)}, ${z(z1)} ) ), 0.0 ) ) ) );`).join(' ')} ao *= mix( 0.65, 1.0, smoothstep( 0.0, 0.45, wand ) ); }
    farbe = c * licht * ao + spitze * glanz * 0.6;
    if ( sonne > 0.0 && !tresor ) { vec3 m = cameraPosition - vec3( 0.0, ${z(FL)}, 0.0 ), w = p - m; float lang = min( length( w ), 12.0 ), start = rzahl( gl_FragCoord.xy ); w = normalize( w ); float s = 0.0; for ( int k = 0; k < 7; k++ ) { vec3 q = p - w * lang * ( float( k ) + start ) / 7.0; if ( q.x > -19.0 && q.x < ${z(IX1)} && q.y > 0.0 && q.z < -57.5 && q.z > -72.0 ) s += bfenster( q, L ); } farbe += vec3( 1.0, 0.72, 0.36 ) * s / 7.0 * lang * 0.012 * sonne; }   // dust in the beams
  }`;
