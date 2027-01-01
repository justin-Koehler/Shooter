// Rooms behind the glass of the Brooklyn houses, all painted in the shader: one ray per pixel into a box, no geometry.
// A pane needs no extra attribute: its vertex colour carries the place in the opening (r, g: metres / 16 from the lower
// left corner) and b packs a number of the room and the width of the opening. So every room fits its own window.
import * as THREE from 'three';

export const INNEN = { value: 1 };   // 1: rooms with depth, 0: the old flat paint (weak computers)
export const WARE = 16;   // goods in a shop window: painted colour with the shop's own warm light
const FENSTER = 14, LADEN = 15, LADENART = ['buch', 'cafe', 'musik', 'friseur', 'pizza', 'fisch', 'rad', 'wascherei', 'apotheke', 'eule', 'helios'], _v = new THREE.Vector3();

// pane a b c d (lower left, lower right, upper right, upper left seen from the street); w: width of the whole opening,
// u0 v0: where the pane starts in it; laden: name of the shop, offen: the sash is up, so no glass and no blind
// shops: zust 0 lit, 1 dark, 2 the rift is inside, 3 night light; echt: real goods stand before the pane, none are painted;
// tuer: pane of a shop door, v0 counts from the pavement
export function scheibe(f, a, b, c, d, w, { u0 = 0, v0 = 0, laden = null, offen = false, zust = 0, echt = false, tuer = false } = {}) {
  _v.set(a[0] - u0, a[1] - v0, 0).applyMatrix4(f.m);
  const z = Math.abs(Math.sin(Math.round(_v.x * 4) * 12.9898 + Math.round(_v.y * 4) * 78.233 + Math.round(_v.z * 4) * 37.719) * 43758.5453), k = laden ? Math.max(0, LADENART.indexOf(laden)) * 16 + zust * 4 + (echt ? 2 : 0) + Math.floor(z % 2) : Math.floor(z % 256);
  const pack = (k * 256 + (tuer ? (offen ? 10 : 20) : Math.min(laden ? 255 : 127, Math.round(w * 40)) + (offen ? 128 : 0))) / 65535, br = Math.hypot(b[0] - a[0], b[2] - a[2]), h = d[1] - a[1], i = f.c.length;
  f.quad(a, b, c, d, [0, 0, pack], laden ? LADEN : FENSTER);
  [[0, 0], [br, 0], [br, h], [0, h]].forEach(([u, v], q) => { f.c[i + q * 3] = (u0 + u) / 16; f.c[i + q * 3 + 1] = (v0 + v) / 16; });
}

export const ZIMMER = `
  uniform float uInnen, uWind; float weich = 0.002;   // weich: width of a pixel at the pane, keeps edges calm
  float feld( vec2 q, vec2 a, vec2 b ) { vec2 s = clamp( ( q - a ) / weich + 0.5, 0.0, 1.0 ) * clamp( ( b - q ) / weich + 0.5, 0.0, 1.0 ); return s.x * s.y; }
  float rund( vec2 q, float r ) { return clamp( ( r - length( q ) ) / weich + 0.5, 0.0, 1.0 ); }
  vec3 tonWand( float h ) { return h < 0.2 ? vec3( 0.68, 0.42, 0.2 ) : h < 0.4 ? vec3( 0.14, 0.4, 0.33 ) : h < 0.6 ? vec3( 0.66, 0.2, 0.15 ) : h < 0.8 ? vec3( 0.12, 0.3, 0.55 ) : vec3( 0.74, 0.45, 0.08 ); }
  vec3 tonWare( float h ) { return h < 0.17 ? vec3( 0.75, 0.1, 0.06 ) : h < 0.34 ? vec3( 0.88, 0.45, 0.05 ) : h < 0.5 ? vec3( 0.07, 0.36, 0.34 ) : h < 0.66 ? vec3( 0.85, 0.72, 0.5 ) : h < 0.83 ? vec3( 0.08, 0.2, 0.46 ) : vec3( 0.32, 0.12, 0.42 ); }
  // shelf; b: width of a piece, r: height of a board, q.y from the floor. By fours the goods stand, lean, lie in a stack or are sold out
  vec3 regal( vec2 q, float b, float r, float s ) {
    float j = floor( q.y / r ), y = q.y - j * r, X = q.x / ( b * 4.0 ) + hz( vec2( j, s ) ) * 5.0, z = floor( X ), u = fract( X ) * b * 4.0, a = hz( vec2( z * 1.3 + 0.7, j * 2.1 + s ) ), da, g, oben = r * 0.5; vec3 c;
    if ( a < 0.17 ) { float d = min( r * 0.17, 0.075 ), k = floor( ( y - 0.03 ) / d ); g = hz( vec2( z + k * 0.37, j + s ) ); c = tonWare( g ) * ( fract( ( y - 0.03 ) / d ) > 0.82 ? 0.5 : 1.0 ); da = feld( vec2( u, y ), vec2( b * ( 0.2 + 0.5 * g ), 0.03 ), vec2( b * ( 3.1 + 0.6 * g ), 0.03 + d * ( 2.0 + floor( a * 17.0 ) ) ) ); }
    else if ( a < 0.29 ) { c = tonWare( fract( a * 37.0 ) ); da = rund( vec2( u - b * 1.4, y - 0.03 - b * 0.62 ), b * 0.62 ); }
    else {
      float l = a < 0.45 ? 0.24 : 0.0, x = ( u - l * y ) / b, i = floor( x ) + z * 4.0, h = hz( vec2( i, j + s ) ); g = hz( vec2( floor( i / 3.0 + h * 0.4 ), j * 3.0 + s ) ); c = tonWare( g ) * ( 0.8 + 0.4 * h ); oben = r * ( 0.4 + 0.3 * fract( g * 7.0 ) + 0.17 * h );
      float fo = fract( g * 23.0 ), rx = b * 0.45; if ( b > 0.095 ) rx *= fo < 0.34 ? mix( 0.8, 0.3, smoothstep( 0.55, 0.72, y / oben ) ) : fo < 0.6 ? sqrt( max( 0.0, 1.0 - pow( max( 0.0, y / oben - 0.6 ) * 2.5, 2.0 ) ) ) : fo < 0.75 ? 0.72 + 0.28 * step( oben * 0.8, y ) : 1.0;   // bottles, jars, tins with a lid, boxes
      da = feld( vec2( fract( x ) * b, y ), vec2( b * 0.49 - rx, 0.03 ), vec2( b * 0.49 + rx, oben ) ) * step( 0.1, fract( h * 13.0 ) ) * step( 0.0, x ) * ( l > 0.0 ? step( x, 3.0 ) : 1.0 );
      c = mix( c, c * 0.45 + 0.4, feld( vec2( 0.5, y ), vec2( 0.0, oben * 0.4 ), vec2( 1.0, oben * 0.62 ) ) * step( 0.4, g ) ); }   // labels
    vec3 v = mix( vec3( 0.13, 0.07, 0.05 ), c, da ); v = mix( v, vec3( 0.46, 0.25, 0.12 ), feld( vec2( 0.5, y ), vec2( 0.0, -0.1 ), vec2( 1.0, 0.035 ) ) );
    return mix( v, mix( vec3( 0.2, 0.12, 0.08 ), c, 0.4 ), smoothstep( b * 0.35, b * 1.2, weich ) );
  }
  // back wall of a shop, by trade; q from the floor, w: width of the room
  vec3 ladenwand( vec2 q, float w, float art, float s, inout float glut ) {
    vec2 z; float r;
    if ( art < 0.5 ) return regal( q, 0.085, 0.42, s );
    if ( art < 1.5 ) { vec3 c = vec3( 0.06, 0.09, 0.08 );   // chalk board over boards with cups and bags of coffee
      if ( q.y < 2.0 ) { vec2 k = vec2( 0.27, 0.5 ), i = floor( q / k ); z = fract( q / k ) * k - vec2( 0.12, 0.045 ); float h = hz( i + s ), tu = step( h, 0.4 ); c = mix( vec3( 0.12, 0.3, 0.27 ) * ( fract( q.x / 0.135 ) < 0.06 || fract( q.y / 0.125 ) < 0.06 ? 0.75 : 1.0 ), vec3( 0.5, 0.28, 0.13 ), step( z.y, 0.0 ) );
        c = mix( c, h < 0.2 ? vec3( 0.5, 0.26, 0.1 ) : vec3( 0.7, 0.2, 0.08 ), tu * feld( z, vec2( -0.085, 0.0 ), vec2( 0.085, 0.24 + 0.3 * h ) ) ); c = mix( c, vec3( 0.95, 0.85, 0.62 ), tu * feld( z, vec2( -0.055, 0.08 ), vec2( 0.055, 0.18 ) ) );
        c = mix( c, h < 0.75 ? vec3( 0.95, 0.88, 0.7 ) : vec3( 0.85, 0.5, 0.1 ), ( 1.0 - tu ) * step( h, 0.9 ) * max( feld( z, vec2( -0.06, 0.0 ), vec2( 0.05, 0.12 ) ), rund( z - vec2( 0.055, 0.065 ), 0.04 ) - rund( z - vec2( 0.055, 0.065 ), 0.02 ) ) ); }
      return mix( c, vec3( 0.8, 0.72, 0.55 ), step( 2.0, q.y ) * step( 0.5, fract( q.y * 6.0 ) ) * step( hz( floor( q * vec2( 1.1, 6.0 ) ) ), 0.75 ) * feld( vec2( fract( q.x * 1.1 ), 0.5 ), vec2( 0.12, 0.0 ), vec2( 0.8, 1.0 ) ) * 0.8 ); }
    if ( art < 2.5 ) {   // record sleeves, on every second a disc
      if ( q.y < 0.8 ) return regal( q, 0.05, 0.4, s ); z = fract( q / 0.52 ) - 0.5; float h = hz( floor( q / 0.52 ) + s ); vec3 c = mix( vec3( 0.12, 0.13, 0.26 ), tonWare( h ), feld( z, vec2( -0.4 ), vec2( 0.4 ) ) );
      return mix( c, mix( vec3( 0.03 ), tonWare( fract( h * 5.0 ) ), rund( z, 0.11 ) ), rund( z, 0.32 ) * step( 0.45, h ) ); }
    if ( art < 3.5 ) {   // mirrors with lamps
      z = vec2( ( fract( q.x / 1.3 ) - 0.5 ) * 1.3, q.y - 1.55 ); r = feld( z, vec2( -0.42, -0.6 ), vec2( 0.42, 0.6 ) ); glut += r - feld( z, vec2( -0.37, -0.55 ), vec2( 0.37, 0.55 ) );
      vec3 c = mix( q.y < 0.9 ? vec3( 0.36, 0.05, 0.05 ) : vec3( 0.7, 0.62, 0.5 ), mix( vec3( 0.3, 0.46, 0.52 ), vec3( 0.66, 0.78, 0.78 ), step( 0.2, fract( z.x * 0.9 + z.y * 0.7 ) ) ), r ); return mix( c, vec3( 0.12, 0.07, 0.06 ), feld( q, vec2( -1.0, 0.86 ), vec2( 99.0, 0.94 ) ) ); }
    if ( art < 4.5 ) {   // brick oven with a fire
      z = q - vec2( w * 0.5, 1.0 ); r = max( feld( z, vec2( -0.5, -0.1 ), vec2( 0.5, 0.15 ) ), rund( ( z - vec2( 0.0, 0.15 ) ) * vec2( 1.0, 1.15 ), 0.5 ) * step( 0.15, z.y ) ); glut += r * ( 0.35 - 0.3 * smoothstep( 0.0, 0.55, z.y + 0.12 * sin( z.x * 9.0 + uWind * 2.0 ) ) );
      vec3 c = abs( z.x ) < 1.0 || q.y > 1.7 ? vec3( 0.55, 0.2, 0.12 ) * ( 0.85 + 0.3 * hz( floor( vec2( q.x / 0.3 + 0.5 * mod( floor( q.y / 0.14 ), 2.0 ), q.y / 0.14 ) ) ) ) : regal( q, 0.2, 0.5, s ); c = mix( c, mix( vec3( 1.0, 0.36, 0.05 ), vec3( 0.25, 0.04, 0.02 ), smoothstep( 0.0, 0.5, z.y ) ), r );
      vec2 k = vec2( ( fract( q.x / 1.9 ) - 0.5 ) * 1.9, q.y - 2.28 ); float ta = feld( k, vec2( -0.72, -0.4 ), vec2( 0.72, 0.4 ) ), ze = floor( k.y / 0.1 ); vec3 m = vec3( 1.0, 0.68, 0.26 );   // lit menu: a pizza, prices
      m = mix( m, vec3( 0.75, 0.16, 0.06 ), rund( k - vec2( -0.36, -0.01 ), 0.29 ) ); m = mix( m, vec3( 1.0, 0.8, 0.3 ), rund( k - vec2( -0.36, -0.01 ), 0.23 ) ); m = mix( m, vec3( 0.75, 0.12, 0.05 ), rund( ( fract( k * 9.0 ) - 0.5 ) / 9.0, 0.022 ) * rund( k - vec2( -0.36, -0.01 ), 0.2 ) );
      m = mix( m, vec3( 0.3, 0.08, 0.06 ), feld( vec2( k.x, fract( k.y / 0.1 ) ), vec2( 0.02, 0.3 ), vec2( 0.36 + 0.26 * hz( vec2( ze, floor( q.x / 1.9 ) ) ), 0.72 ) ) * step( abs( k.y ), 0.28 ) ); glut += ta * 0.3 * m.g; return mix( c, m, ta ); }
    if ( art < 5.5 ) {   // tiles, a board with fish
      vec3 c = vec3( 0.42, 0.64, 0.68 ) * ( 0.9 + 0.14 * hz( floor( q / 0.3 ) ) ); vec2 k = vec2( 1.15, 0.52 ), i = floor( q / k ); z = ( fract( q / k ) - 0.5 ) * k; z.x *= hz( i ) > 0.5 ? 1.0 : -1.0;
      float fi = max( rund( z * vec2( 0.42, 1.0 ), 0.13 ), clamp( ( ( z.x - 0.2 ) * 0.8 - abs( z.y ) ) / weich + 0.5, 0.0, 1.0 ) * step( z.x, 0.42 ) ); return mix( c, hz( i + 3.0 ) > 0.4 ? vec3( 0.12, 0.27, 0.42 ) : vec3( 0.85, 0.34, 0.2 ), fi * step( 0.9, q.y ) ); }
    if ( art < 6.5 ) {   // bicycles on the wall
      vec2 k = vec2( 1.9, 1.15 ), i = floor( q / k ); z = ( fract( q / k ) - 0.5 ) * k; vec3 c = q.y < 0.3 ? vec3( 0.2, 0.12, 0.1 ) : vec3( 0.66, 0.5, 0.34 ); vec2 a = vec2( abs( z.x ) - 0.48, z.y + 0.12 ); r = rund( a, 0.33 ) - rund( a, 0.28 ); c = mix( c, vec3( 0.05 ), r );
      float g = max( feld( vec2( z.x, z.y - 0.2 ), vec2( -0.3, -0.03 ), vec2( 0.36, 0.03 ) ), max( feld( vec2( z.x + z.y * 0.55, z.y ), vec2( -0.27, -0.14 ), vec2( -0.21, 0.32 ) ), max( feld( vec2( z.x - z.y * 0.95, z.y ), vec2( 0.09, -0.14 ), vec2( 0.16, 0.2 ) ), feld( vec2( z.x + z.y * 0.4, z.y ), vec2( 0.38, -0.12 ), vec2( 0.44, 0.36 ) ) ) ) ); return mix( c, tonWare( hz( i + s ) ), g ); }
    if ( art > 9.5 ) {   // HELIOS: white panels, a golden sun with eleven rays, a line of light
      z = q - vec2( w * 0.5, 1.75 ); float a = atan( z.y, z.x ) / 6.2832 * 11.0, l = length( z ); r = max( rund( z, 0.36 ), rund( vec2( ( fract( a ) - 0.5 ) * l * 0.571, l - 0.58 ), 0.065 ) ); float s1 = feld( q, vec2( -1.0, 0.92 ), vec2( 99.0, 0.97 ) ); glut += r * 0.55 + s1 * 0.8;
      return mix( mix( vec3( 0.62, 0.7, 0.78 ) * ( fract( q.x / 0.9 ) < 0.025 ? 0.7 : 1.0 ), vec3( 0.07, 0.1, 0.26 ), step( q.y, 0.92 ) ), vec3( 1.0, 0.7, 0.2 ), max( r, s1 ) ); }
    if ( art > 8.5 ) {   // NIGHT OWL: cold drinks behind lit doors
      if ( q.y > 2.15 ) return mix( vec3( 0.2, 0.1, 0.42 ), vec3( 0.95, 0.88, 0.3 ), feld( q, vec2( -1.0, 2.25 ), vec2( 99.0, 2.33 ) ) ); z = vec2( fract( q.x / 0.9 ) * 0.9, q.y ); r = feld( z, vec2( 0.06, 0.12 ), vec2( 0.84, 2.0 ) ); glut += r * 0.1;
      return mix( vec3( 0.16, 0.17, 0.24 ), regal( q, 0.1, 0.36, s ) * vec3( 0.75, 1.0, 1.35 ) + vec3( 0.02, 0.07, 0.12 ), r ); }
    if ( art > 7.5 ) {   // pharmacy: white shelves half cleared, a green cross
      z = q - vec2( w * 0.5, 2.3 ); r = max( feld( z, vec2( -0.3, -0.1 ), vec2( 0.3, 0.1 ) ), feld( z, vec2( -0.1, -0.3 ), vec2( 0.1, 0.3 ) ) ); glut += r * 0.3; if ( q.y > 1.92 ) return mix( vec3( 0.62, 0.74, 0.68 ), vec3( 0.05, 0.75, 0.4 ), r );
      vec2 k = vec2( 0.13, 0.38 ), i = floor( q / k ); z = fract( q / k ) * k; float leer = step( hz( floor( i / vec2( 5.0, 1.0 ) ) + s ), 0.6 ), h = hz( i + s ); vec3 c = mix( vec3( 0.5, 0.6, 0.58 ), vec3( 0.86, 0.9, 0.86 ), step( z.y, 0.035 ) );
      vec3 p = mix( vec3( 0.88 ), tonWare( h ), step( 0.45, fract( z.y * 7.0 + h ) ) ); return mix( c, p, feld( z, vec2( 0.012, 0.035 ), vec2( 0.118, 0.13 + 0.13 * h ) ) * ( 1.0 - leer ) * step( 0.25, fract( h * 9.0 ) ) ); }
    // washing machines, two rows
    vec2 k = vec2( 0.78, 0.95 ), i = floor( q / k ); if ( q.y > 1.9 ) return vec3( 0.2, 0.5, 0.54 ); z = ( fract( q / k ) - 0.5 ) * k; vec3 c = mix( vec3( 0.16, 0.2, 0.26 ), vec3( 0.8, 0.82, 0.8 ), feld( z, vec2( -0.36, -0.45 ), vec2( 0.36, 0.45 ) ) ); z.y += 0.06;
    float a = uWind * 1.4 + hz( i ) * 6.0; c = mix( c, vec3( 0.36, 0.42, 0.46 ), rund( z, 0.27 ) ); c = mix( c, mix( vec3( 0.05, 0.16, 0.26 ), tonWare( hz( i + s ) ), step( z.x * sin( a ) + z.y * cos( a ), -0.02 ) ), rund( z, 0.21 ) ); return mix( c, vec3( 0.9, 0.4, 0.08 ), feld( z, vec2( 0.12, 0.36 ), vec2( 0.3, 0.43 ) ) );
  }
  // side walls of the trades that have no shelves: two tones, a rail and big posters
  vec3 seitenwand( vec2 q, float art, float s ) {
    if ( art > 9.5 ) return mix( vec3( 0.6, 0.68, 0.76 ), vec3( 0.07, 0.1, 0.26 ), step( q.y, 0.92 ) ); if ( art > 8.5 ) return regal( q, 0.14, 0.42, s );
    vec3 a = art > 7.5 ? vec3( 0.6, 0.72, 0.66 ) : art < 3.5 ? vec3( 0.7, 0.6, 0.46 ) : art < 4.5 ? vec3( 0.72, 0.42, 0.2 ) : art < 5.5 ? vec3( 0.36, 0.6, 0.66 ) : art < 6.5 ? vec3( 0.66, 0.5, 0.34 ) : vec3( 0.24, 0.56, 0.58 ), b = art < 3.5 ? vec3( 0.42, 0.06, 0.05 ) : art < 4.5 ? vec3( 0.1, 0.32, 0.16 ) : vec3( 0.08, 0.2, 0.34 );
    vec3 c = q.y < 1.05 ? b * ( fract( q.x / 0.5 ) < 0.06 ? 0.7 : 1.0 ) : a; c = mix( c, vec3( 0.8, 0.66, 0.44 ), step( abs( q.y - 1.07 ), 0.04 ) );
    float k = 1.35, h = hz( vec2( floor( q.x / k ), s ) ); vec2 z = vec2( ( fract( q.x / k ) - 0.5 ) * k, q.y - 1.95 ); float bi = feld( z, vec2( -0.36, -0.48 ), vec2( 0.36, 0.48 ) );
    c = mix( c, vec3( 0.12, 0.07, 0.06 ), bi ); c = mix( c, tonWare( h ), feld( z, vec2( -0.31, -0.43 ), vec2( 0.31, 0.43 ) ) ); c = mix( c, tonWare( fract( h * 7.0 + 0.3 ) ), rund( z - vec2( 0.0, 0.08 ), 0.2 ) ); return mix( c, vec3( 0.9, 0.8, 0.6 ), feld( z, vec2( -0.22, -0.32 ), vec2( 0.22, -0.22 ) ) );
  }
  // p: place in the opening (x right, y up from its lower edge), d: ray (z into the house), l: to the sun in the same space
  // gives back the light that comes out of the window; stoffe: colour and share of the blind, which takes real light
  vec3 zimmer( vec3 p, vec3 d, vec3 l, float w, float nr, bool laden, bool offen, float tag, vec3 himmelF, vec3 sonneF, out vec4 stoffe ) {
    vec4 h = vec4( hz( vec2( nr, 1.7 ) ), hz( vec2( nr, 5.3 ) ), hz( vec2( nr, 9.1 ) ), hz( vec2( nr, 13.9 ) ) ); stoffe = vec4( 0.0 );
    d.xy += step( abs( d.xy ), vec2( 1e-4 ) ) * 2e-4; d.z = max( d.z, 1e-3 );
    float rand = laden ? 0.35 : 0.35 + 0.5 * h.x, bo = laden ? -0.55 : -0.85, T = laden ? 4.4 : 2.3 + 1.3 * h.y, glut = 0.0, r1 = 0.0;
    vec3 lo = vec3( -rand, bo, 0.0 ), hi = vec3( w + ( laden ? 0.35 : 1.2 - rand ), laden ? 2.75 : 2.3, T ), k = ( mix( lo, hi, step( 0.0, d ) ) - p ) / d; float t = min( k.x, min( k.y, k.z ) ); vec3 q = p + d * t, c, e = min( q - lo, hi - q );
    bool hin = k.z <= t, seite = k.x <= t, decke = !hin && !seite && d.y > 0.0; float B = hi.x - lo.x, art = floor( nr / 16.0 ), zu = laden ? floor( mod( nr, 16.0 ) / 4.0 ) : 0.0; bool echt = mod( nr, 4.0 ) > 1.5;
    if ( laden ) {
      vec2 r = vec2( hin ? q.x - lo.x : q.z + 7.0 * step( 0.0, d.x ), q.y - bo );
      c = hin ? ladenwand( r, B, art, mod( nr, 16.0 ), glut ) : seite ? 0.85 * ( art < 2.5 && art != 1.0 ? regal( r, art < 0.5 ? 0.085 : 0.2, 0.46, nr ) : seitenwand( r, art, nr ) ) : decke ? vec3( 0.5, 0.42, 0.34 ) : mix( vec3( 0.34, 0.2, 0.12 ), vec3( 0.52, 0.36, 0.22 ), step( 0.5, fract( ( floor( q.x / 0.5 ) + floor( q.z / 0.5 ) ) * 0.5 ) ) );
    } else {
      vec3 wa = tonWand( h.z ); c = decke ? mix( vec3( 0.5, 0.36, 0.26 ), wa, 0.5 ) : hin || seite ? wa * ( seite ? 0.78 : 1.0 ) : vec3( 0.36, 0.19, 0.1 ) * ( 0.8 + 0.35 * hz( vec2( floor( q.x / 0.22 ), nr ) ) );
      if ( hin || seite ) { c = mix( c, wa * 0.55, step( q.y, bo + 0.95 ) ); c = mix( c, vec3( 0.75, 0.64, 0.5 ), step( abs( q.y - bo - 0.98 ), 0.035 ) + step( 2.17, q.y ) ); }
      if ( decke ) { float g = length( q.xz - vec2( lo.x + B * 0.5, T * 0.42 ) ); c = mix( c, c * 1.35, rund( vec2( g, 0.0 ), 0.5 ) - rund( vec2( g, 0.0 ), 0.43 ) ); r1 = rund( vec2( g, 0.0 ), 0.23 ); c = mix( c, vec3( 0.7, 0.62, 0.5 ), r1 ); }   // round lamp and stucco ring: what one sees from the street
      if ( hin ) {   // on the back wall: pictures, a shelf of books or a door
        vec2 r = q.xy - vec2( lo.x + B * ( 0.3 + 0.4 * h.w ), 1.0 );
        if ( h.x < 0.4 ) { vec2 g = vec2( 0.42, 0.32 ) * ( 0.8 + 0.5 * h.y ); c = mix( c, vec3( 0.1, 0.06, 0.05 ), feld( r, -g - 0.05, g + 0.05 ) ); c = mix( c, mix( r.y > 0.12 * sin( r.x * 7.0 + nr ) ? vec3( 0.85, 0.6, 0.34 ) : tonWare( h.y ), vec3( 0.95, 0.85, 0.6 ), rund( r - vec2( 0.14, 0.13 ), 0.08 ) ), feld( r, -g, g ) ); }
        else if ( h.x < 0.75 ) c = mix( c, regal( q.xy - lo.xy, 0.1, 0.4, nr ), feld( vec2( r.x, q.y ), vec2( -0.62, bo ), vec2( 0.62, 1.55 ) ) );
        else { c = mix( c, vec3( 0.72, 0.62, 0.5 ), feld( vec2( r.x, q.y ), vec2( -0.5, bo ), vec2( 0.5, 1.35 ) ) ); c = mix( c, vec3( 0.16, 0.1, 0.12 ), feld( vec2( r.x, q.y ), vec2( -0.42, bo ), vec2( 0.42, 1.27 ) ) ); }
      }
    }
    c *= 0.62 + 0.38 * smoothstep( 0.0, 0.45, min( hin ? min( e.x, e.y ) : seite ? min( e.y, e.z ) : min( e.x, e.z ), 0.45 ) );   // soft dark corners
    float an = laden ? ( zu < 0.5 ? 1.0 : zu < 1.5 ? 0.0 : zu < 2.5 ? 0.12 : 0.2 ) : step( 1.0 - max( 0.3, uAnteil * 1.3 ), h.w ), tv = !laden && hz( vec2( nr, 21.0 ) ) > 0.95 ? 1.0 : 0.0; vec3 li = laden ? vec3( 1.0, 0.68, 0.36 ) : lampe( h.y > 0.95 ? 0.97 : h.y * 0.85 );
    an *= step( 0.001, uAnteil ); tv *= an;   // anteil 0: the power is out
    float hell = laden ? 0.95 : 1.8, flack = 0.62 + 0.38 * rz( vec2( uWind * 1.1, nr ) );
    if ( decke && !laden ) glut += an * ( r1 + 0.3 * exp( -length( q.xz - vec2( lo.x + B * 0.5, T * 0.42 ) ) * 2.2 ) );
    // flat things standing in the room, from back to front
    float zt = laden ? 2.7 : T * 0.66; vec2 m = p.xy + d.xy / d.z * zt; vec2 mb = m - vec2( lo.x, bo );
    if ( zt < q.z ) {
      if ( laden ) {   // counter with a top
        float x1 = B * ( h.x > 0.5 ? 0.62 : 0.95 ), x0 = x1 - B * 0.55; float th = feld( mb, vec2( x0, 0.0 ), vec2( x1, 0.95 ) ); c = mix( c, mix( vec3( 0.3, 0.14, 0.08 ), vec3( 0.42, 0.2, 0.1 ), feld( vec2( fract( ( mb.x - x0 ) / 0.6 ) * 0.6, mb.y ), vec2( 0.07, 0.15 ), vec2( 0.53, 0.8 ) ) ), th ); q.z = mix( q.z, zt, step( 0.5, th ) );
        c = mix( c, vec3( 0.85, 0.7, 0.5 ), feld( mb, vec2( x0 - 0.06, 0.95 ), vec2( x1 + 0.06, 1.02 ) ) ); c = mix( c, vec3( 0.1, 0.16, 0.18 ), feld( mb, vec2( x0 + 0.25, 1.02 ), vec2( x0 + 0.65, 1.34 ) ) );
        if ( mb.y > 1.02 && mb.y < 1.4 && mb.x > x0 + 0.9 && mb.x < x1 - 0.1 ) { vec3 g = tonWare( hz( vec2( floor( mb.x / 0.24 ), nr ) ) ); c = mix( c, g, feld( vec2( fract( mb.x / 0.24 ) * 0.24, mb.y ), vec2( 0.03, 1.02 ), vec2( 0.2, 1.16 + 0.16 * hz( vec2( floor( mb.x / 0.24 ), 4.0 ) ) ) ) ); }
        // what stands in the middle of the room, by trade
        vec2 i = p.xy + d.xy / d.z * 1.8 - lo.xy; if ( 1.8 < q.z ) { float n = floor( i.x / 1.7 ), e = hz( vec2( n, nr + 3.0 ) ), x = ( fract( i.x / 1.7 ) - 0.5 ) * 1.7 + ( e - 0.5 ) * 0.5, y = i.y, a = 0.0; vec3 f = vec3( 0.34, 0.17, 0.09 );
          if ( art == 1.0 || art == 4.0 ) { a = max( feld( vec2( x, y ), vec2( -0.4, 0.93 ), vec2( 0.4, 0.99 ) ), max( feld( vec2( x, y ), vec2( -0.03, 0.0 ), vec2( 0.03, 0.95 ) ), feld( vec2( abs( x - 0.12 ), y ), vec2( -1.0, 0.99 ), vec2( 0.05, 1.1 ) ) ) ); f = y > 0.98 ? vec3( 0.9, 0.82, 0.66 ) : y > 0.92 ? vec3( 0.62, 0.34, 0.15 ) : vec3( 0.06 ); }   // table and cup
          else if ( art == 3.0 ) { a = max( feld( vec2( x, y ), vec2( -0.27, 0.55 ), vec2( 0.27, 0.74 ) ), max( feld( vec2( x, y ), vec2( -0.22, 0.7 ), vec2( 0.22, 1.28 ) ), max( feld( vec2( x, y ), vec2( -0.12, 1.31 ), vec2( 0.12, 1.45 ) ), feld( vec2( x, y ), vec2( -0.06, 0.0 ), vec2( 0.06, 0.6 ) ) ) ) ); f = y < 0.55 ? vec3( 0.6 ) : vec3( 0.6, 0.09, 0.06 ) * ( abs( x ) < 0.015 ? 0.6 : 1.0 ); }   // barber's chair
          else if ( art == 6.0 ) { float l = length( vec2( x, y - 1.15 ) ); a = max( clamp( ( 0.028 - abs( l - 0.32 ) ) / weich, 0.0, 1.0 ), max( feld( vec2( x, y ), vec2( -0.025, 0.0 ), vec2( 0.025, 1.18 ) ), feld( vec2( x, y ), vec2( -0.26, 0.0 ), vec2( 0.26, 0.05 ) ) ) ); f = vec3( 0.1, 0.12, 0.2 ); }   // wheel in a stand
          else if ( art == 7.0 ) { float h = hz( vec2( floor( x / 0.19 ), n ) ); a = max( feld( vec2( abs( x ), y ), vec2( 0.42, 0.0 ), vec2( 0.45, 1.62 ) ), max( feld( vec2( x, y ), vec2( -0.45, 1.58 ), vec2( 0.45, 1.62 ) ), feld( vec2( fract( x / 0.19 ) * 0.19, y ), vec2( 0.015, 0.8 + 0.35 * h ), vec2( 0.175, 1.56 ) ) * step( abs( x ), 0.38 ) ) ); f = abs( x ) < 0.38 && y < 1.57 ? tonWare( h ) * 1.1 : vec3( 0.55, 0.6, 0.64 ); }   // rail with clothes
          else if ( art < 9.5 ) { float h = hz( vec2( floor( x / 0.2 ), n + 5.0 ) ); a = max( feld( vec2( x, y ), vec2( -0.6, 0.0 ), vec2( 0.6, 0.78 ) ), feld( vec2( fract( x / 0.2 ) * 0.2, y ), vec2( 0.012, 0.7 ), vec2( 0.185, 0.84 + 0.3 * h ) ) * step( abs( x ), 0.59 ) ); f = y > 0.78 ? tonWare( h ) : f * ( y > 0.72 ? 1.7 : 1.0 ); }   // island with goods
          else { a = max( feld( vec2( x, y ), vec2( -0.18, 0.0 ), vec2( 0.18, 0.85 ) ), rund( vec2( x, y - 1.08 ), 0.2 ) ); f = y > 0.86 ? vec3( 0.2, 0.75, 0.75 ) * ( 0.7 + 0.5 * step( 0.5, fract( y * 14.0 ) ) ) : vec3( 0.7, 0.76, 0.82 ); }   // globe
          a *= step( 0.35, e ); c = mix( c, f, a ); q.z = mix( q.z, 1.8, step( 0.5, a ) ); glut *= 1.0 - a; }
      } else {
        float mx = B * ( 0.34 + 0.32 * h.y ), a = 0.0; vec3 f = tonWare( fract( h.z * 3.7 + 0.2 ) );
        if ( h.w < 0.55 || tv > 0.5 ) { vec2 s = mb - vec2( mx, 0.0 ); a = max( feld( s, vec2( -0.75, 0.0 ), vec2( 0.75, 1.02 ) ), max( feld( s, vec2( -0.92, 0.0 ), vec2( -0.7, 0.78 ) ), feld( s, vec2( 0.7, 0.0 ), vec2( 0.92, 0.78 ) ) ) ); c = mix( c, f * ( abs( s.x ) < 0.015 ? 0.45 : s.y > 0.95 ? 1.25 : 0.8 ), a ); c = mix( c, vec3( 0.9, 0.72, 0.4 ), feld( vec2( s.x + s.y * 0.15 - 0.55, s.y ), vec2( -0.2, 0.72 ), vec2( 0.2, 1.1 ) ) ); }   // sofa and cushion
        else if ( h.w < 0.8 ) { vec2 s = mb - vec2( mx, 1.25 ); float bl = 0.0; for ( int i = 0; i < 5; i ++ ) { float g = ( float( i ) - 2.0 ) * 0.55; vec2 r = vec2( s.x * cos( g ) - s.y * sin( g ), s.x * sin( g ) + s.y * cos( g ) ); bl = max( bl, rund( ( r - vec2( 0.0, 0.32 ) ) * vec2( 2.9, 1.0 ), 0.34 ) ); } c = mix( c, vec3( 0.1, 0.34, 0.16 ) * ( s.x > 0.0 ? 1.25 : 0.85 ), bl ); c = mix( c, vec3( 0.7, 0.3, 0.16 ), feld( vec2( s.x, mb.y ), vec2( -0.2, 0.75 ), vec2( 0.2, 1.22 ) ) ); }   // plant in a pot
        vec2 s = mb - vec2( B * ( h.y > 0.5 ? 0.14 : 0.86 ), 0.0 ); c = mix( c, vec3( 0.12, 0.08, 0.07 ), feld( s, vec2( -0.02, 0.0 ), vec2( 0.02, 1.5 ) ) ); float sch = clamp( ( 0.28 - ( s.y - 1.45 ) * 0.35 - abs( s.x ) ) / weich, 0.0, 1.0 ) * feld( vec2( 0.0, s.y ), vec2( -1.0, 1.45 ), vec2( 1.0, 1.85 ) ); c = mix( c, vec3( 0.85, 0.62, 0.36 ), sch ); glut += sch * an;   // floor lamp
      }
    }
    if ( zu > 0.5 && zu < 1.5 ) c = mix( vec3( dot( c, vec3( 0.33 ) ) ), c, 0.45 ) * 0.8 + vec3( 0.045, 0.04, 0.035 );   // dust
    // light: lamps, or the evening sky through the window and a patch of sun on what it reaches
    vec3 r = c * li * an * hell * ( 0.7 + 0.3 * smoothstep( -0.8, 2.0, q.y ) ) * ( 0.75 + 0.6 * uFenster ) + c * himmelF * tag * ( laden ? ( zu < 0.5 ? 0.12 : 0.42 ) : ( 0.16 + 0.55 * exp( -q.z * 0.8 ) ) * ( decke ? 0.75 : 1.0 ) );
    if ( l.z > 0.05 ) { vec2 s = q.xy + l.xy * q.z / l.z; r += c * sonneF * tag * feld( s, vec2( 0.14 ), vec2( w - 0.14, laden ? 2.3 : 1.76 ) ) * step( 0.02, q.z ) * ( laden ? 0.25 : 0.75 ); }
    r += li * glut * ( laden ? 0.9 * an : 1.1 );
    if ( zu > 1.5 && zu < 2.5 && w > 1.75 ) {   // the rift has come in: a golden tear in the back wall, violet light on everything
      vec2 s = vec2( p.xy + d.xy / d.z * ( T - 0.02 ) ) - vec2( lo.x + B * 0.55, 0.9 ); float za = ( abs( fract( s.y * 0.9 ) - 0.5 ) - 0.25 ) * 0.7 + ( abs( fract( s.y * 2.7 + 0.3 ) - 0.5 ) - 0.25 ) * 0.22, br = 0.3 * ( 1.0 - smoothstep( 0.4, 1.5, abs( s.y ) ) ), ab = abs( s.x + za ) - br; r += c * vec3( 0.55, 0.16, 1.3 ) * ( 0.35 + 1.5 * exp( -length( q - vec3( lo.x + B * 0.55, 0.9, T ) ) * 0.75 ) );
      if ( hin ) { r = mix( r, mix( vec3( 0.1, 0.02, 0.32 ), vec3( 0.75, 0.3, 1.5 ), rz( s * 4.0 + uWind * 0.2 ) ), clamp( -ab / weich, 0.0, 1.0 ) ); r = mix( r, vec3( 1.5, 0.95, 0.3 ), clamp( ( 0.035 - abs( ab ) ) / weich, 0.0, 1.0 ) * step( abs( s.y ), 1.45 ) ); } }
    if ( tv > 0.5 ) { vec2 s = p.xy + d.xy / d.z * ( T - 0.06 ) - vec2( lo.x + B * 0.5, 0.95 ); r = r * 0.55 + c * vec3( 0.16, 0.42, 1.0 ) * flack * 1.1; float sm = feld( s, vec2( -0.62, -0.36 ), vec2( 0.62, 0.36 ) ); r = mix( r, mix( vec3( 0.1, 0.35, 1.0 ), vec3( 0.65, 0.9, 1.0 ), smoothstep( 0.4, 0.6, rz( s * 3.0 + vec2( uWind * 0.35, floor( uWind * 0.23 ) * 7.0 ) ) ) ) * ( 0.6 + 0.8 * flack ), sm ); }
    if ( laden ) {
      if ( w > 2.0 ) {   // pendant lamps, and the show table right behind the glass: a real top, big pieces standing on it
        vec2 s = p.xy + d.xy / d.z * 1.5; if ( 1.5 < q.z ) { float g = w / max( 1.0, floor( w / 1.4 + 0.5 ) ); s.x = ( fract( s.x / g ) - 0.5 ) * g; r = mix( r, vec3( 0.04, 0.03, 0.04 ), feld( s, vec2( -0.012, 2.0 ), vec2( 0.012, 3.0 ) ) ); float gl = rund( ( s - vec2( 0.0, 1.8 ) ), 0.1 ), sr = rund( s - vec2( 0.0, 1.8 ), 0.24 ) * step( 1.8, s.y ); r = mix( mix( r, vec3( 1.5, 1.0, 0.5 ) * max( an, 0.12 ), gl ), vec3( 0.05, 0.24, 0.25 ), sr ); r += vec3( 0.5, 0.26, 0.08 ) * exp( -dot( s - vec2( 0.0, 1.75 ), s - vec2( 0.0, 1.75 ) ) * 9.0 ) * 0.5 * an; }
        if ( echt ) return r;
        float tz = ( 0.08 - p.y ) / d.y * d.z; if ( p.y < 0.08 ) r = vec3( 0.3, 0.14, 0.07 ); else if ( d.y < 0.0 && tz < 0.95 ) r = vec3( 0.55, 0.3, 0.14 ) * ( tz > 0.9 ? 0.5 : 0.95 );
        s = p.xy + d.xy / d.z * 0.5; float g = 0.62, i = floor( s.x / g ), a = hz( vec2( i, nr ) ), H = 0.3 + 0.28 * fract( a * 9.0 ), x = ( fract( s.x / g ) - 0.5 ) * g, y = s.y - 0.08; vec3 f = tonWare( fract( a * 3.0 ) ); float ma;
        if ( s.y > 0.08 && s.y < 1.0 && s.x > 0.05 && s.x < w - 0.05 && a > 0.16 ) {
          if ( art == 2.0 ) { ma = feld( vec2( x, y ), vec2( -0.22, 0.0 ), vec2( 0.22, 0.44 ) ); f = mix( f, mix( vec3( 0.03 ), vec3( 0.9, 0.6, 0.2 ), rund( vec2( x, y - 0.22 ), 0.05 ) ), rund( vec2( x, y - 0.22 ), 0.17 ) ); }
          else if ( art == 4.0 || art == 1.0 || art == 5.0 ) { ma = max( feld( vec2( x, y ), vec2( -0.02, 0.0 ), vec2( 0.02, 0.2 ) ), rund( vec2( x, ( y - 0.2 ) * ( y > 0.2 ? 1.7 : 6.0 ) ), 0.25 ) ); f = y < 0.2 ? vec3( 0.75, 0.68, 0.55 ) : art == 5.0 ? mix( vec3( 0.7, 0.85, 0.9 ), vec3( 0.95, 0.4, 0.25 ), step( 0.5, fract( x * 9.0 + y * 6.0 ) ) ) : mix( vec3( 0.75, 0.38, 0.12 ), vec3( 0.95, 0.72, 0.3 ), step( 0.5, fract( x * 8.0 + a ) ) ); }
          else if ( art == 0.0 ) { ma = feld( vec2( x + y * 0.1, y ), vec2( -0.19, 0.0 ), vec2( 0.19, H ) ); f = mix( f, vec3( 0.95, 0.85, 0.6 ), feld( vec2( x, y ), vec2( -0.12, H * 0.62 ), vec2( 0.1, H * 0.8 ) ) + rund( vec2( x, y - H * 0.32 ), 0.07 ) ); }
          else { ma = max( feld( vec2( x, y ), vec2( -0.13, 0.0 ), vec2( 0.13, H ) ), feld( vec2( x, y ), vec2( -0.05, H ), vec2( 0.05, H + 0.1 ) ) ); f = mix( f, vec3( 0.95, 0.88, 0.7 ), feld( vec2( x, y ), vec2( -0.2, H * 0.3 ), vec2( 0.2, H * 0.65 ) ) ); }
          r = mix( r, f * vec3( 1.0, 0.84, 0.62 ) * ( x > 0.08 ? 0.72 : 0.95 ), ma ); }
      }
      return r;
    }
    if ( offen ) return r * 0.9;
    // blinds and curtains hang a hand behind the glass
    vec2 s = p.xy + d.xy / d.z * 0.09; float a = 0.0, v = hz( vec2( nr, 31.0 ) ), u = hz( vec2( nr, 37.0 ) ), falte = 1.0; vec3 f = v < 0.3 ? vec3( 0.85, 0.62, 0.36 ) : v < 0.5 ? vec3( 0.55, 0.13, 0.1 ) : v < 0.7 ? vec3( 0.12, 0.34, 0.36 ) : v < 0.85 ? vec3( 0.85, 0.5, 0.16 ) : vec3( 0.42, 0.34, 0.55 );
    if ( u < 0.42 ) { float x = min( s.x, w - s.x ), br = w * ( 0.2 + 0.18 * v ) * ( 0.72 + 0.28 * smoothstep( 0.0, 0.8, abs( s.y - 0.62 ) ) ); a = clamp( ( br - x ) / weich, 0.0, 1.0 ); falte = 0.82 + 0.26 * smoothstep( -0.3, 0.3, sin( x / br * 17.0 ) ); }
    else if ( u < 0.68 ) { float y = 0.75 + 0.8 * v; a = clamp( ( s.y - y ) / weich, 0.0, 1.0 ); falte = s.y < y + 0.07 ? 0.7 : 1.0; }
    else if ( u < 0.86 ) { float y = 0.5 + 0.7 * v; a = step( y, s.y ) * mix( smoothstep( 0.3, 0.42, fract( s.y / 0.095 ) ), 0.65, smoothstep( 0.02, 0.05, weich ) ); f = mix( f, vec3( 0.85, 0.76, 0.62 ), 0.7 ); }
    stoffe = vec4( f * falte, a ); return mix( r, f * falte * ( li * an * ( 0.38 + 0.3 * uFenster ) + himmelF * tag * 0.12 + tv * flack * vec3( 0.04, 0.1, 0.3 ) ), a );
  }
  // what the glass mirrors: roofs, the painted sky, the low sun; rgb light, a its share.
  vec4 spiegelung( vec2 q, vec3 r, float kos, vec3 so, float w, float nr, bool laden, float tag, float schub ) {
    float fr = pow( 1.0 - kos, 3.0 ), sonne = max( dot( r, so ), 0.0 ), dach = 0.12 + 0.2 * hz( vec2( floor( ( r.x * 1.3 + r.z * 2.1 ) * 4.0 ), 2.0 ) );
    vec3 c = mix( vec3( 0.13, 0.1, 0.25 ), mix( vec3( 0.5, 0.78, 0.9 ), vec3( 0.06, 0.34, 0.8 ), smoothstep( 0.1, 0.8, r.y ) ), smoothstep( dach, dach + 0.015, r.y ) ); float warm = smoothstep( 0.8, 0.98, sonne ) * ( laden ? 0.35 : 1.0 ); c = mix( c, vec3( 1.0, 0.56, 0.2 ) * 1.25, warm ); { float rd = dot( r, uRissDir ); c = mix( c, mix( vec3( 0.4, 0.1, 1.0 ), vec3( 1.3, 0.8, 0.3 ), smoothstep( 0.045, 0.02, abs( rd - 0.8 ) ) ), smoothstep( 0.77, 0.83, rd ) * min( uStufe, 1.0 ) * 0.85 ); }   // the rift itself
    // two or three clean diagonal glints; straight, and they slide as the eye walks past
    float s = q.x * 0.82 + q.y * 0.6 + hz( vec2( nr, 3.0 ) ) * 2.0 + schub, b = fract( s / 1.9 ) * 1.9, we = weich * 1.5, g = clamp( ( b - 0.2 ) / we, 0.0, 1.0 ) * clamp( ( 0.58 - b ) / we, 0.0, 1.0 ) + 0.7 * clamp( ( b - 0.68 ) / we, 0.0, 1.0 ) * clamp( ( 0.78 - b ) / we, 0.0, 1.0 ) + fr * clamp( ( b - 1.15 ) / we, 0.0, 1.0 ) * clamp( ( 1.55 - b ) / we, 0.0, 1.0 );
    vec3 gf = mix( vec3( 0.55, 0.78, 0.95 ), vec3( 1.3, 0.8, 0.36 ), warm ); float aF = ( laden ? 0.02 : 0.1 ) + 0.72 * fr + 0.3 * warm * fr, aG = g * ( ( laden ? 0.1 : 0.17 ) + 0.45 * fr + 0.25 * warm ); vec4 e = vec4( mix( c, gf, aG / max( aG + aF, 0.001 ) ) * tag, clamp( aF + aG, 0.0, 0.92 ) );
    if ( !laden && hz( vec2( nr, 41.0 ) ) > 0.965 ) {   // the rift: a torn piece of a foreign sky, far away behind the pane
      vec2 m = q / vec2( w, 1.9 ) - 0.5; float za = abs( fract( m.y * 1.7 + 0.3 * hz( vec2( nr, 7.0 ) ) ) - 0.5 ) * 0.36 + abs( fract( m.y * 4.3 ) - 0.5 ) * 0.1, d = 0.4 - abs( m.x + za - 0.12 ); vec2 st = r.xy * 6.0 + r.zz * vec2( 4.0, 1.5 );
      vec3 f = mix( vec3( 0.09, 0.015, 0.3 ), vec3( 0.42, 0.08, 0.95 ), smoothstep( 0.35, 0.75, rz( st + 0.6 * rz( st * 2.0 + uWind * 0.05 ) ) ) ); vec2 si = floor( st * 6.0 ); f += vec3( 0.9, 0.8, 1.0 ) * step( 0.8, hz( si ) ) * ( 1.0 - smoothstep( 0.05, 0.12, length( fract( st * 6.0 ) - 0.5 ) ) );
      float in_ = clamp( d / 0.01, 0.0, 1.0 ), gold = clamp( ( 0.035 - abs( d ) ) / 0.01, 0.0, 1.0 ); f = mix( f, vec3( 1.25, 0.66, 0.1 ), gold ); e = mix( e, vec4( f, 1.0 ), max( in_, gold ) ); }
    return e;
  }
  // everything together for one pane; col: the vertex colour of scheibe()
  void glasraum( vec3 col, bool laden, vec3 wp, vec3 n, inout vec3 c, inout vec3 licht, inout float rauh ) {
    if ( vStoff > 15.5 ) { c = col * 0.4; licht = col * vec3( 1.0, 0.8, 0.56 ) * ( 0.46 + 0.22 * n.y + 0.12 * ( n.x + n.z ) ); rauh = 0.8; return; }   // goods in the window
    float code = floor( col.b * 65535.0 + 0.5 ), nr = floor( code / 256.0 ), wb = code - nr * 256.0; bool offen = !laden && wb > 127.5; float w = ( offen ? wb - 128.0 : wb ) / 40.0; vec2 q = col.rg * 16.0; bool echt = laden && mod( nr, 4.0 ) > 1.5; if ( laden && w < 0.6 ) { offen = w < 0.3; w = 1.7; q.y -= 0.65; }
    if ( uInnen < 0.5 ) { if ( laden ) { licht = regal( q + vec2( 0.0, 0.55 ), 0.2, 0.46, nr ) * vec3( 0.75, 0.5, 0.28 ) * ( 0.5 + 0.2 * q.y ); c = vec3( 0.05 ); float zu = floor( mod( nr, 16.0 ) / 4.0 ); if ( zu > 0.5 ) licht *= zu > 1.5 && zu < 2.5 ? vec3( 0.5, 0.3, 1.6 ) : vec3( 0.22, 0.26, 0.4 ); } return; }
    vec3 v = wp - cameraPosition, t = normalize( vec3( n.z, 0.0, -n.x ) ), so = vec3( 0.0, 1.0, 0.0 ), himmelF = vec3( 0.36, 0.5, 1.05 ), sonneF = vec3( 1.0, 0.6, 0.28 ); float weit = length( v ), tag = 1.0; v /= weit; float kos = max( dot( -v, n ), 0.02 ); weich = clamp( weit * 0.0012, 0.002, 0.2 );
    #if NUM_DIR_LIGHTS > 0
      so = normalize( ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz );
    #endif
    #if NUM_HEMI_LIGHTS > 0
      tag = clamp( dot( hemisphereLights[ 0 ].skyColor, vec3( 0.55 ) ), 0.05, 1.0 );
    #endif
    vec4 st; vec3 r = zimmer( vec3( q, 0.0 ), vec3( dot( v, t ), v.y, -dot( v, n ) ), vec3( dot( so, t ), so.y, dot( so, n ) ), w, nr, laden, offen, tag, himmelF, sonneF, st );
    vec4 sp = offen || echt ? vec4( 0.0 ) : spiegelung( q, reflect( v, n ), kos, so, w, nr, laden, tag, dot( cameraPosition, t ) * 0.11 + cameraPosition.y * 0.07 );
    licht = mix( r, sp.rgb, sp.a ); c = mix( vec3( 0.012 ), st.rgb * 0.55, st.a ) * ( 1.0 - sp.a ); rauh = 0.85;   // the mirror is painted, so no second one from the sky map
  }`;
