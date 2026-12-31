// The Daily Pulse's own light in the manner of raumlicht.js: daylight through the west windows (their blinds draw stripes),
// desk and pendant lamps, the red lamp of the photo corner, old boards, whitewashed brick and dark blue panelling.
// World coordinates (the room is not square), y 0 = floor. Geometry of the house: 'zeitung' in stadt_grandavenue.js.
const Y = 0.45, DECKE_H = 3.95;
export const LAMPEN_PULSE = {   // [x, y, z, colour, strength]; stadt_pulse_innen.js hangs or stands a lamp at every one
  pendel: [[-166.3, 2.55, -16.6, [1.0, 0.72, 0.36], 1.7], [-168.4, 2.6, -22.4, [1.0, 0.74, 0.4], 1.2], [-168.4, 2.6, -26.2, [1.0, 0.74, 0.4], 1.0], [-163.4, 2.5, -21.0, [1.0, 0.7, 0.34], 1.2], [-162.0, 2.55, -24.4, [1.0, 0.7, 0.34], 0.9], [-167.4, 2.6, -27.6, [1.0, 0.66, 0.32], 0.7]],
  tisch: [[-165.62, 1.3, -16.3, [1.0, 0.68, 0.28], 0.45], [-169.05, 1.3, -22.35, [1.0, 0.68, 0.28], 0.3]],
  wand: [[-168.2, 3.2, -14.1, [1.0, 0.8, 0.55], 1.3], [-169.3, 2.2, -10.0, [1.0, 0.62, 0.3], 0.7], [-168.6, 2.5, -11.7, [0.9, 0.1, 0.07], 0.8]],
};
// west windows: centres (world z) as oeffnungen() in stadt_ga_innen.js cuts them: 8 over the side's 24.25 m, 1.7 wide, 1.5 to 3.1
export const FENSTER_W = Array.from({ length: 8 }, (_, k) => -29 + (k + 0.5) * 24.25 / 8);
const MOEBEL = [[-167.1, -165.5, -16.5, -15.7, 0.82], [-169.2, -167.6, -22.6, -21.8, 0.82], [-169.2, -167.6, -26.4, -25.6, 0.82], [-170.7, -170.1, -20.5, -14.5, 2.1], [-169.6, -166.75, -13.06, -12.94, 2.85]];

const z = (v) => v.toFixed(4), v3 = (a) => `vec3( ${a.map(z).join(', ')} )`;
export const PULSE_GLSL = `
  float pmoebel( vec3 p, vec3 l ) { float frei = 1.0;
    ${MOEBEL.map(([x0, x1, z0, z1, h]) => `{ vec3 t0 = ( vec3( ${z(x0)}, 0.0, ${z(z0)} ) - p ) / l, t1 = ( vec3( ${z(x1)}, ${z(h)}, ${z(z1)} ) - p ) / l, n = min( t0, t1 ), f = max( t0, t1 ); float a = max( max( n.x, n.y ), n.z ), e = min( min( f.x, f.y ), f.z ); frei *= 1.0 - smoothstep( 0.0, 0.08, e - max( a, 0.0 ) ); }`).join('\n    ')}
    return frei; }
  float pfenster( vec3 p, vec3 l ) { float t = ( -170.85 - p.x ) / l.x; if ( t < 0.0 ) return 0.0; vec3 q = p + l * t;
    float u = q.z + 29.0, k = floor( u / 3.03125 ); if ( k < 0.0 || k > 7.0 ) return 0.0; float m = u - ( k + 0.5 ) * 3.03125;
    float s = smoothstep( 0.85, 0.8, abs( m ) ) * smoothstep( 1.5, 1.56, q.y ) * smoothstep( 3.1, 3.04, q.y ) * smoothstep( 0.02, 0.05, abs( m ) );
    if ( q.y > 2.42 ) s *= 0.15 + 0.85 * smoothstep( 0.35, 0.55, fract( q.y / 0.13 ) );   // the half-drawn blinds
    return s; }
  void pulseFarbe( inout vec3 farbe, vec3 albedo, int stoff, vec3 wp, vec3 wn ) {
    if ( wp.x < -171.0 || wp.x > -159.0 || wp.z < -28.94 || wp.z > -4.7 ) return;
    float d3 = dot( wp.xz - vec2( -171.0, -4.75 ), vec2( -0.8682, -0.4962 ) ), d0 = dot( wp.xz - vec2( -159.2, -25.4 ), vec2( -0.7475, 0.6644 ) );
    vec3 p = vec3( wp.x, wp.y - ${z(Y)}, wp.z ), n = wn, cam = cameraPosition - vec3( 0.0, ${z(Y)}, 0.0 );
    if ( d3 < 0.06 || d0 < 0.06 || p.x < -170.95 || p.y < -0.05 || p.y > ${z(DECKE_H + 0.02)} ) return;
    float rand = min( min( p.x + 170.7, p.z + 28.7 ), min( d3, d0 ) - 0.3 );   // distance to the inner face of the nearest wall
    vec3 c = albedo, v = normalize( cam - p ); float glanz = stoff == 3 || stoff == 5 ? 0.5 : stoff == 4 || stoff == 16 || stoff == 17 ? 0.8 : 0.0;
    bool boden = n.y > 0.9 && p.y < 0.03;
    if ( boden ) {   // old oak boards along the room, worn pale from the door to the desks
      float br = floor( p.x / 0.19 ), lang = p.z / 1.5 + rzahl( vec2( br, 7.0 ) ), h1 = rzahl( vec2( br, floor( lang ) ) );
      c = vec3( 0.25, 0.125, 0.058 ) * ( 0.7 + 0.6 * h1 ); c *= 1.0 + 0.25 * ( rrausch( vec2( p.x * 36.0, p.z * 2.0 + h1 * 20.0 ) ) - 0.5 );
      c *= mix( 0.45, 1.0, smoothstep( 0.0, 0.06, fract( p.x / 0.19 ) ) * smoothstep( 0.0, 0.008, fract( lang ) ) );
      vec2 wa = vec2( -161.6, -26.6 ), wb = vec2( -166.3, -17.6 ) - wa, q = p.xz - wa; float weg = length( q - wb * clamp( dot( q, wb ) / dot( wb, wb ), 0.0, 1.0 ) );
      float ab = 1.0 - smoothstep( 0.3, 1.2, weg + 0.6 * ( rrausch( p.xz * 2.5 ) - 0.5 ) ); c = mix( c, c * 1.4 + 0.015, ab * 0.7 ); glanz = 0.3 * ( 1.0 - ab );
      c *= 1.0 - 0.3 * smoothstep( 0.7, 0.82, rrausch( p.xz * 6.0 + 11.0 ) ) * rrausch( p.xz * 1.1 );
    } else if ( n.y < -0.9 && p.y > ${z(DECKE_H - 0.05)} ) {   // boards overhead, dark between the beams
      float f = fract( p.z / 0.24 ); c = vec3( 0.52, 0.4, 0.27 ) * ( 0.8 + 0.3 * rrausch( vec2( p.x * 1.2, floor( p.z / 0.24 ) ) ) ) * mix( 0.6, 1.0, smoothstep( 0.0, 0.08, f ) );
    } else if ( abs( n.y ) < 0.3 && rand < 0.012 ) {   // the walls themselves
      vec2 q = vec2( abs( n.x ) > 0.6 ? p.z : p.x, p.y );
      if ( p.y > 1.22 ) {
        if ( p.x < -170.65 || p.z < -28.65 ) {   // whitewashed brick on the two old outer walls
          vec2 t = vec2( q.x / 0.23, q.y / 0.085 ); t.x += 0.5 * mod( floor( t.y ), 2.0 ); vec2 f = fract( t ); float fuge = smoothstep( 0.0, 0.07, f.x ) * smoothstep( 0.0, 0.16, f.y ), h = rzahl( floor( t ) );
          c = mix( vec3( 0.33, 0.27, 0.2 ), vec3( 0.72, 0.64, 0.5 ) * ( 0.85 + 0.25 * h ), fuge ); c = mix( c, vec3( 0.45, 0.2, 0.11 ) * ( 0.8 + 0.4 * h ), 0.75 * smoothstep( 0.72, 0.84, rrausch( q * 1.4 + 5.0 ) ) * fuge );
        } else { c = vec3( 0.66, 0.56, 0.38 ) * ( 0.93 + 0.14 * rrausch( q * 3.0 ) ); c *= 1.0 - 0.12 * smoothstep( 0.55, 0.8, rrausch( q * 0.9 ) ); }
        c *= 1.0 - 0.22 * smoothstep( 3.0, 3.9, p.y ) * rrausch( q * vec2( 3.0, 0.7 ) );
      } else { float f = fract( q.x / 0.42 ); c = vec3( 0.018, 0.035, 0.115 ) * ( 0.85 + 0.3 * rrausch( vec2( q.x * 22.0, q.y * 1.6 ) ) ); c *= mix( 0.6, 1.0, smoothstep( 0.0, 0.035, f ) ); c += 0.02 * smoothstep( 0.035, 0.06, f ) * ( 1.0 - smoothstep( 0.06, 0.09, f ) );
        c = mix( c, c * 2.4 + 0.02, smoothstep( 0.62, 0.76, rrausch( q * vec2( 5.0, 9.0 ) ) ) * smoothstep( 0.4, 0.05, p.y ) ); glanz = 0.35; }
    } else if ( stoff == 2 || stoff == 16 ) { float l = abs( n.y ) > 0.6 ? p.z : p.y; c *= 0.82 + 0.34 * rrausch( vec2( ( p.x + p.z ) * 34.0, l * 2.5 ) ) * 0.6 + 0.2 * rrausch( vec2( p.x + p.z, l ) * 5.0 ); }
    else c *= 0.92 + 0.16 * rrausch( vec2( p.x + p.z, p.y ) * 4.0 );
    // light
    float tag = 1.0 - smoothstep( 0.02, 0.6, uFenster ), sonne = tag * ( 1.0 - 0.75 * uRegen );
    vec3 L = normalize( vec3( -0.55, 0.52, 0.36 ) );
    vec3 licht = mix( vec3( 0.07, 0.085, 0.18 ), vec3( 0.34, 0.31, 0.38 ), tag ) * ( 1.0 + 0.25 * n.y );
    float west = p.x + 170.7; licht += mix( vec3( 0.02, 0.03, 0.08 ), vec3( 0.5, 0.48, 0.48 ), tag ) * ( 0.55 - 0.45 * n.x ) / ( 1.0 + west * west * 0.08 );   // sky through the glass
    float nl = dot( n, L ); if ( nl > 0.0 && sonne > 0.0 ) { vec3 q = p + n * 0.015; float s = pfenster( q, L ); if ( s > 0.001 ) licht += vec3( 2.3, 1.45, 0.62 ) * s * pmoebel( q, L ) * ( 0.35 + 0.65 * nl ) * sonne; }
    vec3 spitze = vec3( 0.0 );
    ${[...LAMPEN_PULSE.pendel, ...LAMPEN_PULSE.tisch, ...LAMPEN_PULSE.wand].map(([x, y, zz, f, k]) => `{ vec3 w = ${v3([x, y - 0.12, zz])} - p; float e = dot( w, w ); if ( e < 30.0 ) { w *= inversesqrt( e + 1e-4 ); vec3 li = ${v3(f)} * ( ${z(k)} / ( 1.0 + e * 0.85 ) ) * ( 0.18 + 0.82 * smoothstep( -0.25, 0.55, w.y ) ); licht += li * ( 0.3 + 0.7 * max( dot( n, w ), 0.0 ) ) * ( 1.45 - 0.3 * tag ); spitze += li * pow( max( dot( n, normalize( w + v ) ), 0.0 ), 40.0 ); } }`).join('\n    ')}
    float ao = 1.0;
    if ( rand > 0.02 && abs( n.y ) > 0.7 ) ao *= mix( 0.66, 1.0, smoothstep( 0.0, 0.6, rand ) );
    if ( abs( n.y ) < 0.7 ) ao *= mix( 0.55, 1.0, smoothstep( 0.0, 0.45, p.y ) ) * mix( 0.72, 1.0, smoothstep( 0.0, 0.6, ${z(DECKE_H)} - p.y ) );
    if ( boden ) { ${MOEBEL.map(([x0, x1, z0, z1]) => `ao *= mix( 0.45, 1.0, smoothstep( 0.0, 0.32, length( max( max( vec2( ${z(x0)}, ${z(z0)} ) - p.xz, p.xz - vec2( ${z(x1)}, ${z(z1)} ) ), 0.0 ) ) ) );`).join(' ')} }
    farbe = c * licht * ao + spitze * glanz * 0.45;
    if ( sonne > 0.0 ) { vec3 w = p - cam; float lang = min( length( w ), 10.0 ), start = rzahl( gl_FragCoord.xy ); w = normalize( w ); float s = 0.0; for ( int k = 0; k < 9; k++ ) { vec3 q = p - w * lang * ( float( k ) + start ) / 9.0; if ( q.x > -170.6 && q.x < -167.0 && q.y > 0.0 && q.z > -28.6 ) s += pfenster( q, L ) * ( 0.6 + 0.8 * rrausch( q.zy * 5.0 + q.x ) ); } farbe += vec3( 1.0, 0.7, 0.34 ) * s / 9.0 * lang * 0.035 * sonne; }
  }`;
