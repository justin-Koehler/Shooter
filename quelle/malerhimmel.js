// The painted sky (Justin, 30 Dec, 04:02): colours by height and by the way to the sun, a large low sun with rings, four layers
// of painted clouds and the pull of the rift. The clouds are painted once into a texture at the start (heaps of balls with
// light, underside and edge kept apart), so a frame only looks them up: no noise loops while playing. himmel.js switches it on
// for times with `maler2`; the other times keep their old sky.
import * as THREE from 'three';
import { zufall as rng } from './zufall.js';

// sky by story phase; colours are what the player should see on the screen. ?himmel=<name> shows one.
// luft: [above, upper, middle, horizon, towards the sun, near the sun, around the rift]; wolke: [top, edge, turn, underside, shade]
// riss: how open the rift is (0 none, 0.5 only fine golden cracks, 1 open), blitz: flashes a minute, platten: broken panes of sky,
// licht: factors for sun and sky light; stufe: how far the story has torn the city, 0 (prologue) … 0.5 (normal missions) … 1;
// stadt: colours of sun, sky light, ground light and haze on the city (missing: those of himmel.js)
const LUFT = ['#4266c5', '#528de0', '#87c4f1', '#d6c9ed', '#ffd2a0', '#fff2cb', '#9162dc'], WOLKE = ['#fff3de', '#ffd68a', '#f5bccb', '#bba7e4', '#8b98d8'];
export const PHASEN = {
  fulton: { luft: LUFT, wolke: WOLKE, riss: 1, blitz: 4, platten: 0, sonne: 1, licht: [1, 1], stufe: 0.3 },
  prolog: { luft: ['#2f6fd6', '#4a9cf0', '#8fd3f8', '#e6dcef', '#ffd9a0', '#fff4cf', '#9162dc'], wolke: ['#fff6e2', '#ffdc92', '#ffd2c4', '#c9bdec', '#9fb4e6'], riss: 0, blitz: 0, platten: 0, sonne: 1.1, licht: [1.05, 1], stufe: 0, stadt: ['#ffc880', '#8fb2f2', '#c49a88', '#cfe0f4'] },
  risse: { luft: LUFT, wolke: WOLKE, riss: 0.5, blitz: 1, platten: 0, sonne: 1, licht: [1, 1], stufe: 0.15 },
  invasion: { luft: ['#3a3fa8', '#5a62cc', '#9a8fe0', '#e0b4dc', '#ffbf9a', '#ffe6bd', '#8a3fe0'], wolke: ['#f4d9ee', '#ffc27a', '#d88fd0', '#8a62c8', '#5c4aa8'], riss: 1, blitz: 9, platten: 0.15, sonne: 0.8, licht: [0.85, 1], stufe: 0.5, stadt: ['#ffa05a', '#8f86e8', '#b46c86', '#c6b2e4'] },
  eskalation: { luft: ['#33308c', '#5450b4', '#8f74cc', '#d79ac8', '#ffa878', '#ffdca8', '#a040f0'], wolke: ['#e9c6e4', '#ffb464', '#b870c0', '#6c48ac', '#443a90'], riss: 1, blitz: 16, platten: 0.8, sonne: 0.65, licht: [0.7, 0.95], stufe: 0.75, stadt: ['#ff8c4e', '#8a70e2', '#aa5c80', '#b698d8'] },
  vorfinale: { luft: ['#14103c', '#231c5c', '#41318a', '#7a4fa4', '#c87860', '#ffcf90', '#8a2cf0'], wolke: ['#8f74b8', '#ffc050', '#64488e', '#33265e', '#221c4a'], riss: 1, blitz: 26, platten: 0.45, sonne: 0.35, licht: [0.55, 0.95], stufe: 1, stadt: ['#ffa650', '#6e5ccc', '#80486f', '#74589f'] },
  finale: { luft: ['#2a1160', '#6a35c0', '#d070c8', '#ffd0a8', '#ffc078', '#fff0c8', '#b050ff'], wolke: ['#ffe6d0', '#ffd070', '#f090b8', '#8a50c8', '#4a38a0'], riss: 1, blitz: 14, platten: 1, sonne: 1, licht: [0.9, 1.1], stufe: 0.85, stadt: ['#ffb469', '#9c80ea', '#cc8084', '#dcb4dc'] },
  // the hours of a day in the free city (tageszeit.js); 'fulton' is the evening. lampen: what the city's lamps do then (values as in ZEITEN, himmel.js), fern: light on far houses
  morgen: { luft: ['#5a8fd8', '#86b6ec', '#bcdcf4', '#f6dfe0', '#ffe2b8', '#fff6dc', '#9162dc'], wolke: ['#fffaf0', '#ffe6b0', '#ffd9d0', '#cfc4ec', '#a8b6e6'], riss: 1, blitz: 2, platten: 0, sonne: 0.9, licht: [0.9, 1.12], stufe: 0.3, stadt: ['#ffdca8', '#a4b4f4', '#b89098', '#dcdcf4'], lampen: { fenster: 0.15, strahlen: 0.7 } },
  mittag: { luft: ['#1f6fd8', '#3f97ec', '#8cccf4', '#d8ecf8', '#fff0d0', '#fffbe8', '#9162dc'], wolke: ['#ffffff', '#fff2d0', '#f0e4f0', '#c4cdf0', '#96a8dc'], riss: 1, blitz: 2, platten: 0, sonne: 0.8, licht: [1.05, 1.25], stufe: 0.3, stadt: ['#ffeccc', '#a8c4ff', '#a89884', '#c8dcf4'], lampen: { fenster: 0, lampe: [0.13, 0.13, 0.13], strahlen: 0.3, fleck: 0 } },
  daemmer: { luft: ['#2a2f7c', '#4a4aa4', '#8a6cc0', '#e08cb0', '#ff9a68', '#ffd0a0', '#9162dc'], wolke: ['#f0c0d0', '#ff9c60', '#c87cb4', '#7458a8', '#4c4694'], riss: 1, blitz: 5, platten: 0, sonne: 0.7, licht: [0.5, 1.15], stufe: 0.35, stadt: ['#ff8a50', '#7c78dc', '#8a5878', '#9c84c4'], fern: [0.62, 0.52, 0.78], nacht: 0.55, lampen: { fenster: 1, anteil: 0.45, lampe: [2.6, 2, 1.2], fleck: 0.35, schild: 0.8, werbung: 0.9, leucht: 1.1, vorn: 2.4, hinten: 1.8, innen: 0.75 } },
  nacht: { luft: ['#0a1030', '#141c4c', '#26306c', '#44468c', '#5a5494', '#8890d0', '#8a3cf0'], wolke: ['#5a64a4', '#98a4e0', '#444a8c', '#2a2f66', '#1a1f4c'], riss: 1, blitz: 6, platten: 0, sonne: 0.2, licht: [0.15, 1.35], stufe: 0.4, stadt: ['#8ea6ff', '#5868c4', '#403458', '#2c3464'], fern: [0.2, 0.22, 0.46], nacht: 1, lampen: { fenster: 1.3, anteil: 0.5, lampe: [3.2, 2.5, 1.5], fleck: 0.55, schild: 1.1, werbung: 1.1, leucht: 1.25, glimm: 2.6, vorn: 3.2, hinten: 2.4, innen: 0.75, strahlen: 0, neon: 2.6 } },
  danach: { luft: ['#5a86d8', '#8ab4ec', '#c8d8f4', '#ffd8c0', '#ffc08a', '#ffeebf', '#b48ae8'], wolke: ['#fff2dc', '#ffcf80', '#ffbfb0', '#d0aede', '#a0a8e0'], riss: 0.5, blitz: 0, platten: 0, sonne: 1.2, licht: [0.9, 1.05], stufe: 0.2, stadt: ['#ffc890', '#a8b4f0', '#d0a090', '#e4d4ec'] },
};

// the picture goes through the ACES curve afterwards: this runs a screen colour backwards through it, so it arrives as written
const REIN = new THREE.Matrix3().set(0.59719, 0.35458, 0.04823, 0.076, 0.90834, 0.01566, 0.0284, 0.13383, 0.83777).invert();
const RAUS = new THREE.Matrix3().set(1.60475, -0.53108, -0.07367, -0.10208, 1.10813, -0.00605, -0.00327, -0.07276, 1.07602).invert();
const _v = new THREE.Vector3(), _c = new THREE.Color();
export function vorAces(hex, belichtung, deckel = 1.75) {
  _c.set(hex); const hoch = Math.max(_c.r, _c.g, _c.b); if (hoch > 0.86) _c.multiplyScalar(0.86 / hoch);   // near white the curve would turn cream into orange
  _v.set(_c.r, _c.g, _c.b).applyMatrix3(RAUS);
  for (const k of ['x', 'y', 'z']) {
    const y = Math.min(Math.max(_v[k], 0), 0.97), a = 1 - 0.983729 * y, b = 0.0245786 - 0.432951 * y, c = -(0.000090537 + 0.238081 * y);
    _v[k] = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
  }
  _v.applyMatrix3(REIN).multiplyScalar(0.6 / belichtung); const m = Math.max(_v.x, _v.y, _v.z);
  if (m > deckel) _v.multiplyScalar(deckel / m);   // below the glow of lamps and sun: a cloud must not bloom
  return new THREE.Color(Math.max(0, _v.x), Math.max(0, _v.y), Math.max(0, _v.z));
}

const RAUSCH = `
float h2( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * .1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float ra( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + vec2( 1, 1 ) ), f.x ), f.y ); }
float fb( vec2 p ) { return ra( p ) * 0.55 + ra( p * 2.1 + 7.0 ) * 0.27 + ra( p * 4.3 + 19.0 ) * 0.13 + ra( p * 8.9 + 31.0 ) * 0.05; }`;

const KUPPEL_V = 'varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); gl_Position.z = gl_Position.w; }';
const KUPPEL_F = `
uniform vec3 uLuft[ 7 ]; uniform vec3 uSonneDir, uRissDir, uRissQuer, uRissHoch; uniform vec4 uRissLinie;
uniform float uZeit, uSonneK, uRissK, uRissWeit, uPlatten, uBlitz, uDunst; varying vec3 vDir;
${RAUSCH}
void main() {
  vec3 d = normalize( vDir ); float h = d.y;
  float platte = 0.0, bruch = 0.0;
  if ( uPlatten > 0.01 && h > -0.1 ) {   // the sky as broken panes: each one a little off, gold in the joints
    vec2 q = d.xz / ( h + 0.55 ) * 5.0, i = floor( q ), f = fract( q ); float a = 9.0, b = 9.0; vec2 n = i;
    for ( int x = -1; x <= 1; x++ ) for ( int y = -1; y <= 1; y++ ) { vec2 g = vec2( x, y ), o = g + vec2( h2( i + g ), h2( i + g + 57.0 ) ) - f; float e = dot( o, o ); if ( e < a ) { b = a; a = e; n = i + g; } else if ( e < b ) b = e; }
    platte = ( h2( n + 3.0 ) - 0.5 ) * uPlatten; float fein = 0.004 + 0.022 * pow( ra( q * 3.0 ), 2.0 ); bruch = smoothstep( fein, fein * 0.35, sqrt( b ) - sqrt( a ) + 0.02 * ( ra( q * 14.0 ) - 0.5 ) ) * step( h2( n + 11.0 ), uPlatten ) * smoothstep( 0.25, 0.55, ra( q * 1.7 + 5.0 ) );
    h += platte * 0.35;
  }
  // broad strokes of a wide brush: the colours change in slightly uneven, tilted bands
  float az = atan( d.x, d.z ), pinsel = ra( vec2( az * 3.0 + h * 5.0, h * 26.0 - az * 1.5 ) ) - 0.5, k = h + pinsel * 0.045 * smoothstep( 0.0, 0.2, h );
  vec3 c = mix( uLuft[ 3 ], uLuft[ 2 ], smoothstep( 0.0, 0.26, k ) );
  c = mix( c, uLuft[ 1 ], smoothstep( 0.16, 0.56, k ) ); c = mix( c, uLuft[ 0 ], smoothstep( 0.48, 0.95, k ) );
  c = mix( c, uLuft[ 3 ] * 0.8, smoothstep( 0.0, -0.2, h ) );
  float drift = fb( d.xz / ( h + 0.7 ) * 1.6 + 11.0 ) - 0.5; c *= vec3( 1.0 - 0.34 * drift, 1.0 + 0.16 * drift, 1.0 + 0.05 * drift ) * ( 1.0 + 0.1 * pinsel );   // the blue drifts between turquoise and violet
  // warm towards the sun, wide along the horizon; away from it the blue gets deeper
  float sd = dot( d, uSonneDir ), w = acos( clamp( sd, -1.0, 1.0 ) ), flach = 1.0 - smoothstep( 0.0, 0.5, abs( h ) );
  c = mix( c, mix( uLuft[ 2 ], uLuft[ 5 ], 0.55 ), uSonneK * 0.75 * exp( -w * w * 3.4 ) );   // first bright, then peach: blue straight into orange would turn mauve
  c = mix( c, uLuft[ 4 ], uSonneK * clamp( 0.85 * exp( -w * w * 11.0 ) + 0.3 * flach * smoothstep( -0.1, 1.0, sd ), 0.0, 0.92 ) );
  c = mix( c, uLuft[ 5 ], uSonneK * 0.9 * exp( -w * w * 22.0 ) );
  c *= 1.0 - 0.12 * smoothstep( 0.1, -0.9, sd );
  // the sun: a big painted disc, a halo, faint rings, and a few brushed rays that turn very slowly
  if ( w < 0.62 && uSonneK > 0.0 ) {
    vec3 sx = normalize( cross( vec3( 0.0, 1.0, 0.0 ), uSonneDir ) ), sy = cross( uSonneDir, sx ); float a = atan( dot( d, sy ), dot( d, sx ) );
    float R = 0.052, rand = R * ( 1.0 + 0.012 * sin( a * 9.0 ) + 0.01 * sin( a * 23.0 + 1.0 ) );
    float ringe = 0.0; for ( int i = 1; i < 4; i++ ) { float r = R * ( 1.0 + 0.95 * float( i ) ) ; ringe += ( smoothstep( r + 0.004, r, w ) - smoothstep( r - 0.001, r - 0.03, w ) ) * ( 0.2 - 0.045 * float( i ) ); }
    float st = pow( abs( sin( a * 6.0 + uZeit * 0.012 + 0.5 * sin( a * 3.0 ) ) ), 9.0 ) * smoothstep( 0.42, 0.06, w ) * smoothstep( R, R * 1.6, w );
    c += uSonneK * ( uLuft[ 5 ] * ( ringe + 0.22 * st * ( 0.6 + 0.4 * ra( vec2( a * 14.0, w * 20.0 ) ) ) ) + vec3( 1.0, 0.75, 0.4 ) * 0.5 * exp( -w * 13.0 ) );
    c = mix( c, vec3( 5.2, 4.3, 2.9 ) * ( 0.35 + 0.65 * uSonneK ), smoothstep( rand + 0.0025, rand - 0.0025, w ) );
  }
  // the rift stains the air around it, and its flashes light it up
  float vorn = dot( d, uRissDir );
  if ( uRissK > 0.01 && vorn > 0.1 ) {
    vec2 p = vec2( dot( d, uRissQuer ), dot( d, uRissHoch ) ) / ( vorn * uRissWeit ), ab = uRissLinie.zw - uRissLinie.xy;
    float r = length( p - uRissLinie.xy - ab * clamp( dot( p - uRissLinie.xy, ab ) / dot( ab, ab ), 0.0, 1.0 ) );
    float n = 0.75 + 0.5 * ra( p * 5.0 + uZeit * 0.05 );
    c = mix( c, uLuft[ 6 ], clamp( uRissK * n * ( 0.6 * exp( -r * 8.0 ) + 0.03 * exp( -r * 2.4 ) ), 0.0, 0.85 ) );
    c += uLuft[ 6 ] * uBlitz * exp( -r * 2.2 ) * 0.8;
  }
  c *= 1.0 + platte * 0.5; c = mix( c, vec3( 2.1, 1.25, 0.35 ), bruch * 0.85 );
  gl_FragColor = vec4( mix( c, vec3( dot( c, vec3( 0.33 ) ) ) * vec3( 0.86, 0.9, 1.0 ), uDunst * 0.7 ), 1.0 );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// ---- painting the clouds: 2 x 4 fields of 1024 x 512. r: light from the upper right, g: height and upward faces, b: edge, a: cover
const FELDER = 8, PUFF = 72;
const MAL_F = `
uniform vec4 uPuff[ ${PUFF} ]; uniform int uZahl; uniform float uSaat, uSchleier; varying vec2 vUv;
${RAUSCH}
void main() {
  vec2 p = vec2( vUv.x * 2.0, vUv.y );
  if ( uSchleier > 0.5 ) {   // high clouds: long curved strokes of a dry brush
    vec2 q = p; q.y += 0.16 * sin( q.x * 1.7 + uSaat ) - 0.06 * q.x + 0.05 * ( ra( q * 2.0 + uSaat ) - 0.5 );
    float a = 0.0; for ( int i = 0; i < 9; i++ ) {
      float k = float( i ), y = 0.18 + 0.075 * k + 0.05 * ( h2( vec2( k, uSaat ) ) - 0.5 ), l = 0.12 + 0.9 * h2( vec2( k, uSaat + 2.0 ) ), r = l + 0.25 + 0.75 * h2( vec2( k, uSaat + 4.0 ) );
      float t = clamp( ( q.x - l ) / ( r - l ), 0.0, 1.0 ), dick = 0.026 * ( 0.25 + 1.2 * h2( vec2( k, uSaat + 6.0 ) ) ) * pow( max( sin( 3.1416 * pow( t, 0.7 ) ), 0.0 ), 0.8 );
      float v = abs( q.y - y ) / max( dick, 0.0005 ), haar = fb( vec2( q.x * 5.0 + k * 9.0, q.y * 95.0 ) );
      a = max( a, smoothstep( 1.1, 0.3, v + 1.1 * ( haar - 0.4 ) ) * smoothstep( 0.0, 0.06, t ) * smoothstep( 1.0, 0.75, t ) );
    }
    gl_FragColor = vec4( 0.75, 0.8, 0.2, a * 0.85 ); return;
  }
  vec2 g = p; p += ( vec2( fb( g * 5.0 + uSaat ), fb( g * 5.0 + uSaat + 40.0 ) ) - 0.5 ) * 0.075 + ( vec2( ra( g * 34.0 + uSaat ), ra( g * 34.0 + 9.0 ) ) - 0.5 ) * 0.011;
  float hoch = -9.0, rand = 9.0, tief = 0.0; vec3 n = vec3( 0.0, 0.0, 1.0 );
  for ( int i = 0; i < ${PUFF}; i++ ) {
    if ( i >= uZahl ) break; vec4 b = uPuff[ i ]; vec2 o = ( p - b.xy ) * vec2( 0.76, 1.0 ); float l = length( o ) / b.z; rand = min( rand, ( l - 1.0 ) * b.z );
    if ( l < 1.0 ) { float z = b.w + b.z * sqrt( 1.0 - l * l ); if ( z > hoch ) { tief = min( 1.0, ( z - max( hoch, -0.2 ) ) * 9.0 ); hoch = z; n = vec3( o / b.z, sqrt( 1.0 - l * l ) ); } else tief = min( tief, ( hoch - z ) * 9.0 ); }
  }
  // the underside: cut flat and drawn out sideways into long dry strokes
  float boden = 0.185 + 0.035 * ( ra( vec2( g.x * 2.5, uSaat ) ) - 0.5 ), zug = ra( vec2( g.x * 3.0 + uSaat, g.y * 85.0 ) ) * 0.6 + ra( vec2( g.x * 7.0, g.y * 170.0 + uSaat ) ) * 0.4;
  float decke = smoothstep( 0.004, -0.004, rand ) * smoothstep( boden - 0.006, boden + 0.006, g.y + 0.055 * ( zug - 0.62 ) );
  float fahne = smoothstep( 0.62, 0.8, zug ) * smoothstep( boden - 0.075, boden, g.y ) * smoothstep( boden + 0.03, boden, g.y ) * smoothstep( 0.9, 0.45, abs( g.x - 1.0 ) ); decke = max( decke, fahne * 0.8 );
  float strich = fb( vec2( dot( g, vec2( 0.8, 0.6 ) ) * 9.0, dot( g, vec2( -0.6, 0.8 ) ) * 60.0 ) ) - 0.5;   // bristles
  n = normalize( n + vec3( ( g.x - 1.0 ) * 0.9, ( g.y - 0.42 ) * 1.7, 0.0 ) );   // the formation as one body, the puffs only on top of it
  float licht = dot( n, normalize( vec3( 0.62, 0.62, 0.48 ) ) ) * 0.5 + 0.5; licht = licht * ( 0.72 + 0.28 * clamp( tief, 0.0, 1.0 ) ) + strich * 0.14;
  float oben = clamp( ( g.y - 0.16 ) * 1.25, 0.0, 1.0 ) * 0.65 + ( n.y * 0.5 + 0.5 ) * 0.35 + strich * 0.08;
  gl_FragColor = vec4( clamp( licht, 0.0, 1.0 ), clamp( oben, 0.0, 1.0 ), smoothstep( -0.03, -0.004, rand ) * ( 0.45 + 0.55 * step( 0.4, ra( g * vec2( 26.0, 38.0 ) + uSaat ) ) ), decke );
}`;
// a heap: a few lobes standing on one flat base, each a stack of balls that get smaller upwards, small ones along the outline
// One formation: a long shelf that ties everything together, on it one or two real towers and low humps of very different size.
// puffs are wider than high (KUGEL_F squeezes x), so nothing reads as a ball. art: [towers, height, how far the shelf reaches]
function haufen(r, [tuerme, hoch, weit]) {
  const B = [], ein = (x, y, g, z) => { if (B.length < PUFF && x - g * 1.35 > 0.02 && x + g * 1.35 < 1.98 && y + g < 0.97) B.push(new THREE.Vector4(x, y, g, z)); };
  const T = Array.from({ length: tuerme }, (_, i) => ({ x: 1 + ((i + 0.5) / tuerme - 0.5) * weit * 1.1 + (r() - 0.5) * 0.24, h: hoch * (i === Math.floor(tuerme / 2) ? 1 : 0.35 + 0.45 * r()), b: 0.17 + 0.09 * r() }));
  for (const t of T) { const n = 2 + Math.round(t.h * 5), neig = (r() - 0.5) * 0.3;
    for (let j = 0; j < n; j++) { const k = j / n, g = t.b * (1 - 0.42 * k) * (0.85 + 0.3 * r()), x = t.x + (r() - 0.5) * 0.3 * (1 - 0.5 * k) + neig * k, y = 0.23 + t.h * k; ein(x, y, g, 0.14 * (1 - k) + 0.05 * r());
      for (let q = 0; q < 3; q++) { const a = -0.2 + r() * 3.5, m = g * (0.2 + 0.42 * r() * r()); ein(x + Math.cos(a) * g * 1.12, y + Math.sin(a) * g * 0.84, m, 0.1 + r() * 0.08); } } }
  for (let x = 1 - weit; x < 1 + weit; x += 0.085 + 0.07 * r()) { const k = 1 - Math.pow(Math.abs(x - 1) / weit, 2); ein(x, 0.2 + 0.05 * r() * k, 0.035 + (0.05 + 0.05 * r()) * k, 0.05 + 0.08 * r()); }
  return B;
}
const FORM = [[1, 0.26, 0.8], [2, 0.32, 0.9], [2, 0.5, 0.7], [3, 0.36, 0.94], [4, 0.5, 0.94], [3, 0.2, 0.95]];
function maleWolken(renderer) {
  const rt = new THREE.WebGLRenderTarget(2048, 2048, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  const leer = Array.from({ length: PUFF }, () => new THREE.Vector4()), u = { uPuff: { value: leer }, uZahl: { value: 0 }, uSaat: { value: 0 }, uSchleier: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }', fragmentShader: MAL_F, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), s = new THREE.Scene(), k = new THREE.Camera(); q.frustumCulled = false; s.add(q);
  const vorher = renderer.getRenderTarget(), auto = renderer.autoClear, mips = rt.texture.generateMipmaps; renderer.autoClear = false;
  for (let i = 0; i < FELDER; i++) {
    const r = rng(31 + i * 7), B = i < 6 ? haufen(r, FORM[i]) : [];
    u.uPuff.value = B.concat(leer).slice(0, PUFF); u.uZahl.value = B.length; u.uSaat.value = i * 13.7 + 1; u.uSchleier.value = i < 6 ? 0 : 1;
    rt.viewport.set((i % 2) * 1024, Math.floor(i / 2) * 512, 1024, 512); rt.texture.generateMipmaps = mips && i === FELDER - 1;
    renderer.setRenderTarget(rt); renderer.render(s, k);
  }
  renderer.setRenderTarget(vorher); renderer.autoClear = auto; rt.viewport.set(0, 0, 2048, 2048); m.dispose(); q.geometry.dispose();
  return rt.texture;
}

// ---- the clouds in the sky: one quad each, all in one draw call. aOrt: azimuth, height, width, tallness (radians); aArt: field,
// layer (0 high, 1 middle, 2 low banks, 3 at the rift), speed, a random number
const WOLKE_V = `
attribute vec4 aOrt, aArt; uniform float uZeit, uRissWeit, uRissK; uniform vec3 uSonneDir, uRissDir, uRissQuer, uRissHoch; uniform vec4 uRissLinie;
varying vec3 vP, vC, vT, vB; varying vec4 vM; varying vec2 vF;
void main() {
  float az = aOrt.x + aArt.z * uZeit, el = aOrt.y, s = 1.0; vec2 g = aOrt.zw;
  vC = vec3( cos( el ) * sin( az ), sin( el ), cos( el ) * cos( az ) ); vT = vec3( cos( az ), 0.0, -sin( az ) ); vB = cross( vC, vT );
  if ( aArt.y > 2.5 ) {   // rides a spiral into the gash, is drawn out on the way and dissolves
    float t = fract( uZeit * aArt.z + aArt.w ), rad = mix( 1.0, 0.16, t * t * 0.4 + t * 0.6 ), w = aOrt.x + t * 1.5;
    vec2 m = mix( uRissLinie.xy, uRissLinie.zw, 0.25 + 0.5 * fract( aArt.w * 7.3 ) ), a = vec2( cos( w ), sin( w ) ), z = normalize( vec2( -a.y, a.x ) - a * 0.9 );
    vC = normalize( uRissDir + ( uRissQuer * ( m.x + a.x * rad ) + uRissHoch * ( m.y + a.y * rad ) ) * uRissWeit );
    vT = normalize( uRissQuer * z.x + uRissHoch * z.y ); vT = normalize( vT - vC * dot( vT, vC ) ); vB = cross( vC, vT );
    if ( vB.y < 0.0 ) { vT = -vT; vB = -vB; }
    g *= vec2( 1.0 + 0.9 * t, 1.0 - 0.45 * t ) * ( 1.0 - 0.35 * t ); s = smoothstep( 0.0, 0.2, t ) * smoothstep( 1.0, 0.7, t ) * uRissK;
  }
  vM = vec4( g, aArt.y, s ); vF = vec2( aArt.x, dot( uSonneDir, vT ) );
  vP = vC + vT * position.x * g.x * 0.62 + vB * position.y * g.y * 0.62;
  gl_Position = projectionMatrix * vec4( mat3( viewMatrix ) * vP * 90.0, 1.0 ); gl_Position.z = gl_Position.w * 0.999999;
}`;
const WOLKE_F = `
uniform sampler2D uBild; uniform vec3 uLuft[ 7 ], uWolke[ 5 ]; uniform vec3 uSonneDir, uRissDir, uRissQuer, uRissHoch; uniform vec4 uRissLinie;
uniform float uZeit, uRissK, uRissWeit, uSonneK, uBlitz, uDunst, uRaster; varying vec3 vP, vC, vT, vB; varying vec4 vM; varying vec2 vF;
void main() {
  vec3 d = normalize( vP ), e = d; float vorn = dot( d, uRissDir ), nah = 0.0;
  if ( uRissK > 0.01 && vorn > 0.3 ) {   // whatever drifts past the rift is bent and stretched towards it
    vec2 p = vec2( dot( d, uRissQuer ), dot( d, uRissHoch ) ) / ( vorn * uRissWeit ), ab = uRissLinie.zw - uRissLinie.xy;
    vec2 n = uRissLinie.xy + ab * clamp( dot( p - uRissLinie.xy, ab ) / dot( ab, ab ), 0.1, 0.9 ), v = p - n; float r = length( v );
    nah = exp( -r * 3.6 ) * uRissK; float w = nah * 0.55 + 0.05 * nah * sin( r * 24.0 + uZeit * 0.5 ), c = cos( w ), s = sin( w );
    v = mat2( c, s, -s, c ) * v * ( 1.0 + 0.5 * nah ); if ( vM.z < 2.5 ) d = normalize( uRissDir + ( uRissQuer * ( n.x + v.x ) + uRissHoch * ( n.y + v.y ) ) * uRissWeit );
  }
  float q = dot( d, vC ); vec2 uv = vec2( dot( d, vT ), dot( d, vB ) ) / ( max( q, 0.05 ) * vM.xy ) + 0.5;
  if ( q < 0.1 || uv.x < 0.004 || uv.x > 0.996 || uv.y < 0.004 || uv.y > 0.996 ) discard;
  if ( vF.y < 0.0 ) uv.x = 1.0 - uv.x;   // the lit side faces the sun
  float feld = floor( vF.x + 0.5 );   // varyings arrive a hair off
  vec4 t = texture2D( uBild, ( vec2( mod( feld, 2.0 ), floor( feld * 0.5 ) ) + uv ) * vec2( 0.5, 0.25 ) );
  float a = t.a * vM.w; if ( a < 0.01 ) discard;
  float sd = max( dot( e, uSonneDir ), 0.0 ), ton = t.r * 0.72 + t.g * 0.4 - 0.11;
  // painted in steps: blue shade, lavender underside, rose turn, cream top, golden edge
  vec3 c = mix( uWolke[ 4 ] * 0.94, uWolke[ 3 ], smoothstep( 0.32, 0.42, ton ) );
  c = mix( c, uWolke[ 2 ], smoothstep( 0.5, 0.56, ton ) ); c = mix( c, uWolke[ 0 ], smoothstep( 0.6, 0.68, ton ) );
  // a few printed dots where the rose turns into lavender
  vec2 r = mat2( 0.8, -0.6, 0.6, 0.8 ) * uv * vec2( vM.x, vM.y ) * 125.0; float punkt = smoothstep( 0.34, 0.26, length( fract( r ) - 0.5 ) ) * smoothstep( 0.4, 0.46, ton ) * smoothstep( 0.6, 0.54, ton );
  c = mix( c, uWolke[ 4 ], punkt * 0.3 * uRaster );
  c = mix( c, uWolke[ 1 ] * 1.12, t.b * smoothstep( 0.52, 0.7, t.r ) * 0.92 );
  c += uLuft[ 4 ] * uSonneK * ( 0.5 * pow( sd, 14.0 ) + 1.1 * t.b * pow( sd, 5.0 ) );            // light comes through near the sun
  if ( vM.z > 1.5 && vM.z < 2.5 ) c = mix( c, mix( uLuft[ 3 ], uLuft[ 4 ], 0.6 * smoothstep( 0.2, 0.95, sd ) ), 0.34 + 0.4 * smoothstep( 0.12, 0.0, e.y ) );   // the far banks sit in haze
  if ( vM.z < 0.5 ) { c = mix( uWolke[ 0 ], uLuft[ 2 ], 0.25 ); a *= 0.42; }
  c = mix( c, uLuft[ 6 ] * ( 0.55 + 0.9 * ton ), clamp( nah * 0.85 + ( vM.z > 2.5 ? 0.22 : 0.0 ), 0.0, 0.8 ) ); c += uLuft[ 6 ] * uBlitz * nah * 1.5;
  gl_FragColor = vec4( mix( c, vec3( dot( c, vec3( 0.33 ) ) ) * vec3( 0.6, 0.64, 0.75 ), uDunst * 0.8 ), a * smoothstep( -0.03, 0.03, e.y ) );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const G = Math.PI / 180;
// [azimuth, height, width in degrees, field, layer]; the street in Brooklyn looks to 172, the sun stands at 122
const PLATZ = [
  // high strokes, thin and long
  [222, 50, 84, 6, 0], [140, 44, 74, 7, 0], [306, 52, 78, 7, 0], [44, 48, 80, 6, 0],
  // a few middle formations of very different size, with open sky between them
  [216, 27, 58, 3, 1], [140, 33, 26, 0, 1], [92, 30, 62, 4, 1], [262, 36, 30, 0, 1], [300, 24, 64, 3, 1], [350, 36, 34, 1, 1], [30, 27, 60, 4, 1], [62, 45, 20, 0, 1], [128, 18, 16, 2, 1], [196, 48, 17, 0, 1],
  // one mighty formation behind the skyline, then the long banks
  [158, 17, 88, 4, 2], [204, 8, 60, 5, 2], [112, 8, 62, 5, 2], [246, 9, 70, 3, 2], [292, 8, 66, 5, 2], [336, 12, 80, 4, 2], [22, 8, 64, 5, 2], [68, 9, 70, 3, 2],
];
export class Malerhimmel {
  constructor(renderer) {
    this.renderer = renderer;
    const farben = (n) => Array.from({ length: n }, () => new THREE.Color());
    const u = this.u = { uLuft: { value: farben(7) }, uWolke: { value: farben(5) }, uSonneDir: { value: new THREE.Vector3(0, 1, 0) }, uZeit: { value: 0 }, uSonneK: { value: 1 }, uRissK: { value: 0 }, uRissWeit: { value: 1 }, uPlatten: { value: 0 }, uBlitz: { value: 0 }, uDunst: { value: 0 }, uRaster: { value: 1 },
      uRissDir: { value: new THREE.Vector3(0, 1, 0) }, uRissQuer: { value: new THREE.Vector3(1, 0, 0) }, uRissHoch: { value: new THREE.Vector3(0, 0, 1) }, uRissLinie: { value: new THREE.Vector4(0, 0, 1, 1) }, uBild: { value: null } };
    this.kuppel = new THREE.ShaderMaterial({ uniforms: u, vertexShader: KUPPEL_V, fragmentShader: KUPPEL_F, side: THREE.BackSide, depthWrite: false, fog: false });
    const L = PLATZ.map(([az, el, w, f, e], i) => ({ az: az * G, el: el * G, w: w * G, f, e, v: [0.0007, 0.0011, 0.00035][e] * (0.8 + (i * 0.37) % 0.4), z: (i * 0.618) % 1 }));
    for (let i = 0; i < 9; i++) L.push({ az: i * 2.4, el: 0, w: (13 + (i * 5) % 9) * G, f: i % 5, e: 3, v: 0.0055 + 0.001 * (i % 3), z: (i * 0.618 + 0.1) % 1 });
    const hinten = L.filter((l, i) => l.e !== 3 || i % 3), vorn = L.filter((l, i) => l.e === 3 && i % 3 === 0);
    this.wolken = new THREE.Group(); this.wolken.name = 'wolken';
    const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: WOLKE_V, fragmentShader: WOLKE_F, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
    for (const [liste, ordnung] of [[hinten, -9.5], [vorn, -5.5]]) {   // some of the drawn-in clouds pass in front of the rift
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      g.setAttribute('aOrt', new THREE.InstancedBufferAttribute(new Float32Array(liste.flatMap((l) => [l.az, l.el, l.w, l.w * 0.5])), 4));
      g.setAttribute('aArt', new THREE.InstancedBufferAttribute(new Float32Array(liste.flatMap((l) => [l.f, l.e, l.v, l.z])), 4)); g.instanceCount = liste.length;
      const n = new THREE.Mesh(g, m); n.frustumCulled = false; n.renderOrder = ordnung; this.wolken.add(n);
    }
    this.blitzUhr = 6; this.blitz = 0;
  }
  // von, k: on the way from another phase (k 0..1)
  setze(phase, dir, belichtung, von = phase, k = 1) {
    const u = this.u, p = this.phase = PHASEN[phase] || PHASEN.fulton, q = PHASEN[von] || p, m = (a, b) => a + (b - a) * k; if (!u.uBild.value) u.uBild.value = maleWolken(this.renderer);
    for (const [ziel, art] of [[u.uLuft, 'luft'], [u.uWolke, 'wolke']]) p[art].forEach((f, i) => { ziel.value[i].copy(vorAces(q[art][i], belichtung)).lerp(vorAces(f, belichtung), k); });
    u.uSonneDir.value.copy(dir); u.uSonneK.value = m(q.sonne, p.sonne); u.uPlatten.value = m(q.platten, p.platten);
  }
  // blitze: may it flash at all (the player's setting)? Then a soft double flicker around the rift, at uneven times. True when one starts.
  schritt(dt, blitze) {
    const u = this.u; u.uZeit.value += dt; let neu = false;
    if (this.phase && this.phase.blitz && u.uRissK.value > 0.01 && (this.blitzUhr -= dt) < 0) { this.blitzUhr = 60 / this.phase.blitz * (0.5 + Math.random()); this.blitz = 1; neu = true; }
    this.blitz = Math.max(0, this.blitz - dt / 0.7); const b = this.blitz;
    u.uBlitz.value = b <= 0 ? 0 : (blitze ? Math.max(Math.exp(-Math.pow((b - 0.85) * 9, 2)), 0.7 * Math.exp(-Math.pow((b - 0.4) * 5, 2))) : 0.3 * Math.sin(b * Math.PI));
    return neu;
  }
}
