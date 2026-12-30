// How the painted city changes with the quarter (Justin, 30 Dec, "Brooklyn Alive"): the Iron District is rougher and less colourful,
// Ground Zero is another graphic reality. Part of the city's materials (brooklynstoff.js); works on places of the big map only.
import { WIND } from './material.js';

export const NULLPUNKT = [280, -296];                    // the core in the crater (stadt_zero.js)
export const VIERTELAN = { value: 0 };                   // 1 on the big map
export const vierteltonAn = (sh) => { sh.uniforms.uViertel = VIERTELAN; sh.uniforms.uNullUhr = WIND; };
// how deep inside Ground Zero, 0 .. 1
export const nullTiefe = (x, z) => { const t = Math.min(1, Math.max(0, (135 - Math.hypot(x - NULLPUNKT[0], z - NULLPUNKT[1])) / 85)); return VIERTELAN.value * t * t * (3 - 2 * t); };

export const VIERTELTON = `
  uniform float uViertel, uNullUhr;
  float nullTiefe( vec2 p ) { return uViertel * smoothstep( 135.0, 50.0, distance( p, vec2( ${NULLPUNKT.map((v) => v.toFixed(1)).join(', ')} ) ) ); }
  float eisenTiefe( vec2 p ) { return uViertel * smoothstep( -84.0, -104.0, p.x ) * smoothstep( -124.0, -144.0, p.y ); }
  // walls that have stood in the weather: soot at the foot with the edge of a brush, long runs of rain, a tone of their own, moss where no sun comes
  vec3 gebraucht( vec3 c, vec2 q, float fuss, vec3 n ) {
    float schatten = smoothstep( 0.1, -0.35, dot( n, vec3( 0.77, 0.0, -0.48 ) ) ), breit = rz( vec2( q.x * 0.33, 3.0 + floor( q.x / 9.0 ) ) ), fein = rz( q * vec2( 3.4, 1.5 ) );
    float ton = rz( q * vec2( 0.05, 0.035 ) + 17.0 ) + 0.1 * ( fein - 0.5 ); c *= mix( vec3( 0.86, 0.85, 1.02 ), vec3( 1.1, 1.03, 0.92 ), smoothstep( 0.36, 0.62, ton ) );
    float lauf = rz( vec2( q.x * 1.7, 5.0 + q.y * 0.07 ) ) + 0.14 * ( rz( vec2( q.x * 6.0, q.y * 0.4 ) ) - 0.5 ); c *= mix( vec3( 1.0 ), vec3( 0.64, 0.6, 0.76 ), 0.6 * smoothstep( 0.66, 0.72, lauf ) ); c = mix( c, c * 1.12 + 0.012, smoothstep( 0.27, 0.22, lauf ) );
    float rand = 0.35 + 1.5 * breit + 0.6 * ( fein - 0.5 ); c *= mix( vec3( 1.0 ), vec3( 0.6, 0.53, 0.68 ), 0.62 * smoothstep( rand + 0.09, rand - 0.05, fuss ) ); c *= mix( vec3( 1.0 ), vec3( 0.78, 0.74, 0.86 ), 0.6 * smoothstep( rand * 1.7 + 0.2, rand * 1.7, fuss ) );
    float moos = rz( q * vec2( 1.1, 1.7 ) + 40.0 ) + 0.3 * ( rz( q * 7.0 ) - 0.5 ); c = mix( c, vec3( 0.13, 0.19, 0.06 ) * ( 0.8 + 0.5 * rz( q * 19.0 ) ), 0.6 * smoothstep( 0.6, 0.66, moos - 0.32 * smoothstep( 0.15, 1.7, fuss ) ) * schatten );
    return c;
  }
  // steel blue-grey, rust a dark red-brown, everything a little dusty
  vec3 eisenton( vec3 c, float t ) { float l = dot( c, vec3( 0.3, 0.55, 0.15 ) ); vec3 grau = l * mix( vec3( 0.9, 0.97, 1.14 ), vec3( 1.2, 0.9, 0.82 ), smoothstep( 0.9, 1.5, c.r / max( c.b, 0.004 ) ) ); return mix( c, grau * 0.94, 0.5 * t ); }
  // Ground Zero: colour drains out, gold runs through the walls outwards from the core, patches of every wall are only a printed comic
  void grundnull( inout vec3 c, inout vec3 licht, vec3 p, vec3 n, vec2 q, float z ) {
    float t = uNullUhr, weg = distance( p.xz, vec2( ${NULLPUNKT.map((v) => v.toFixed(1)).join(', ')} ) ), welle = pow( 0.5 + 0.5 * sin( weg * 0.13 - t * 1.5 ), 8.0 ), l = dot( c, vec3( 0.3, 0.55, 0.15 ) );
    c = mix( c, l * vec3( 0.9, 0.84, 1.16 ), 0.62 * z );
    vec3 zumKern = normalize( vec3( ${NULLPUNKT[0].toFixed(1)}, 14.0, ${NULLPUNKT[1].toFixed(1)} ) - p ); licht += ( c + 0.03 ) * vec3( 0.42, 0.12, 1.1 ) * max( dot( n, zumKern ), 0.0 ) * z * ( 0.22 + 0.5 * welle ) * smoothstep( 120.0, 30.0, weg );
    float insel = rz( q * 0.085 + vec2( t * 0.006, 60.0 ) ) + 0.1 * ( rz( q * 0.7 ) - 0.5 ) - 0.62 + 0.1 * z, druck = smoothstep( 0.0, 0.006, insel ) * step( 0.25, z );
    if ( druck > 0.0 ) {   // illustration: three inks and hatching
      float h = l * 1.5 + 0.35 * dot( n, vec3( 0.77, 0.42, -0.48 ) ), aa = clamp( 1.5 - fwidth( q.x + q.y ) * 3.0, 0.0, 1.0 ); vec3 d = h < 0.18 ? vec3( 0.07, 0.035, 0.17 ) : h < 0.42 ? vec3( 0.27, 0.12, 0.46 ) : h < 0.62 ? vec3( 0.52, 0.3, 0.6 ) : vec3( 0.86, 0.66, 0.52 );
      float s = abs( fract( ( q.x + q.y ) * 2.1 + 0.25 * rz( q * 1.5 ) ) - 0.5 ); d = mix( d, d * 0.42, smoothstep( 0.17, 0.12, s ) * step( h, 0.5 ) * aa * 0.8 ); c = mix( c, d, druck * 0.85 );
    }
    licht += vec3( 1.7, 0.85, 0.16 ) * smoothstep( 0.008, 0.002, abs( insel ) ) * step( 0.25, z );
    float ader = abs( rz( q * 0.21 + 0.55 * vec2( rz( q * 0.8 ), rz( q * 0.8 + 9.0 ) ) + 3.0 ) - 0.5 ), duenn = max( 0.0045, fwidth( q.x + q.y ) * 0.05 ), da = clamp( 1.25 - fwidth( q.x + q.y ) * 2.2, 0.25, 1.0 ) * smoothstep( 0.52, 0.64, rz( q * 0.13 + 80.0 ) ) * z;
    licht += ( vec3( 1.9, 0.95, 0.2 ) * smoothstep( duenn, duenn * 0.35, ader ) + vec3( 0.5, 0.2, 0.05 ) * smoothstep( 0.035, 0.0, ader ) ) * da * ( 0.3 + 1.5 * welle );
  }
`;
