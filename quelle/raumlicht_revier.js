// The light of the 9th Precinct inside (like raumlicht.js, but eight rooms of one house, in world frame): painted floor,
// walls and ceiling per room, pools under the lamps that hang there (stadt_revier_innen.js), daylight from the windows,
// the afternoon sun through the front, the shadows of the cell bars. Justin, 31 Dec: every room its own light.
import { EG, OG } from './stadt_revier.js';

const z = (v) => v.toFixed(3), v3 = (a) => `vec3( ${a.map(z).join(', ')} )`;
const WARM = [1.0, 0.68, 0.36], NEUTRAL = [1.0, 0.86, 0.66], KALT = [0.45, 0.72, 0.9], CYAN = [0.2, 0.85, 0.85];

// floors (in: p in the room's height, wp; changes c, glanz)
const DIELEN = (ton) => `float br = floor( wp.x / 0.17 ), lang = wp.z / 1.3 + rzahl( vec2( br, 3.0 ) ), h = rzahl( vec2( br, floor( lang ) ) );
      c = ${v3(ton)} * ( 0.72 + 0.56 * h ) * ( 0.9 + 0.2 * rrausch( vec2( wp.x * 38.0, wp.z * 2.2 + h * 20.0 ) ) );
      c *= mix( 0.45, 1.0, smoothstep( 0.0, 0.07, fract( wp.x / 0.17 ) ) * smoothstep( 0.0, 0.01, fract( lang ) ) );
      c *= 1.0 - 0.3 * smoothstep( 0.68, 0.82, rrausch( wp.xz * 5.0 ) ) * rrausch( wp.xz * 1.1 ); glanz = 0.2;`;
const BETONBODEN = (ton) => `vec2 f = fract( wp.xz / 1.3 ); c = ${v3(ton)} * ( 0.72 + 0.34 * rrausch( wp.xz * 1.4 ) + 0.16 * rrausch( wp.xz * 19.0 ) );
      c *= mix( 0.6, 1.0, smoothstep( 0.0, 0.012, f.x ) * smoothstep( 0.0, 0.012, f.y ) );
      float fleck = smoothstep( 0.64, 0.86, rrausch( wp.xz * 1.7 + 11.0 + rrausch( wp.xz * 6.0 ) ) ); c *= 1.0 - 0.35 * fleck; glanz = 0.1 + 0.4 * fleck;`;
// the lobby: old cream and slate squares, walked pale from the door to the desk and on to the cells
const FLIESEN = `vec2 t = wp.xz / 0.6, f = fract( t ); float k = mod( floor( t.x ) + floor( t.y ), 2.0 ), fuge = smoothstep( 0.0, 0.025, f.x ) * smoothstep( 0.0, 0.025, f.y );
      c = mix( vec3( 0.1, 0.07, 0.05 ), mix( vec3( 0.58, 0.45, 0.28 ), vec3( 0.07, 0.11, 0.15 ), k ) * ( 0.82 + 0.3 * rzahl( floor( t ) ) ) * ( 0.88 + 0.24 * rrausch( wp.xz * 9.0 ) ), fuge );
      float weg = 1e3; { vec2 a = vec2( 22.0, -51.4 ), b = vec2( 17.0, -55.4 ) - a, q = wp.xz - a; weg = length( q - b * clamp( dot( q, b ) / dot( b, b ), 0.0, 1.0 ) ); a = vec2( 22.0, -54.0 ); b = vec2( 24.9, -60.0 ) - a; q = wp.xz - a; weg = min( weg, length( q - b * clamp( dot( q, b ) / dot( b, b ), 0.0, 1.0 ) ) ); }
      float ab = 1.0 - smoothstep( 0.3, 1.1, weg + 0.6 * ( rrausch( wp.xz * 3.0 ) - 0.5 ) ); c = mix( c, c * 1.25 + 0.03, ab * 0.6 ); glanz = 0.45 * fuge * ( 1.0 - 0.7 * ab );`;

// walls (in: q = [along, height over the floor]; sets c)
const PUTZ = (oben, sockel) => `if ( q.y > 1.09 ) { c = ${v3(oben)} * ( 0.9 + 0.16 * rrausch( q * 1.6 ) + 0.06 * rrausch( q * 14.0 ) ) * ( 1.0 - 0.18 * smoothstep( 0.55, 0.8, rrausch( q * 0.9 + 4.0 ) ) );
        float riss = 1.0 - smoothstep( 0.004, 0.012, abs( rrausch( q * 2.4 ) - 0.5 ) ); c *= 1.0 - 0.25 * riss * step( 0.72, rrausch( q * 0.6 + 9.0 ) ); }
      else if ( q.y > 1.0 ) { c = vec3( 0.55, 0.34, 0.1 ) * ( 0.85 + 0.3 * rrausch( q * vec2( 3.0, 40.0 ) ) ); glanz = 0.8; }
      else { float f = fract( q.x / 0.24 ); c = ${v3(sockel)} * ( 0.85 + 0.3 * rrausch( vec2( q.x * 26.0, q.y * 1.4 ) ) ) * mix( 0.6, 1.0, smoothstep( 0.0, 0.07, f ) );
        c = mix( c, vec3( 0.42, 0.3, 0.2 ), 0.7 * smoothstep( 0.66, 0.78, rrausch( q * vec2( 5.0, 9.0 ) ) ) * smoothstep( 0.5, 0.05, q.y ) ); if ( q.y < 0.12 ) c = vec3( 0.06, 0.04, 0.035 ); glanz = 0.25; }`;
// painted blocks in the cells, scratched at the height of a sitting man
const BLOCK = `vec2 t = vec2( q.x / 0.42, q.y / 0.21 ); t.x += 0.5 * mod( floor( t.y ), 2.0 ); vec2 f = fract( t ); float fuge = smoothstep( 0.0, 0.035, f.x ) * smoothstep( 0.0, 0.07, f.y );
      c = vec3( 0.3, 0.38, 0.36 ) * ( 0.86 + 0.2 * rzahl( floor( t ) ) + 0.1 * rrausch( q * 8.0 ) ) * mix( 0.6, 1.0, fuge ); if ( q.y < 1.1 ) c *= vec3( 0.62, 0.7, 0.72 );
      float kratz = step( 0.93, rrausch( vec2( q.x * 30.0 + q.y * 9.0, q.y * 6.0 ) ) ) * smoothstep( 0.8, 1.1, q.y ) * smoothstep( 1.8, 1.5, q.y ); c = mix( c, c * 1.7, kratz ); c *= 1.0 - 0.3 * smoothstep( 0.6, 0.82, rrausch( q * vec2( 2.0, 0.8 ) ) ) * smoothstep( 1.6, 0.0, q.y ); glanz = 0.2;`;
const TAPETE = `if ( q.y > 1.09 ) { float s = step( 0.5, fract( q.x / 0.2 ) ); c = vec3( 0.07, 0.15, 0.1 ) * ( 0.9 + 0.35 * s ) * ( 0.88 + 0.24 * rrausch( q * 2.0 ) ); c += vec3( 0.16, 0.11, 0.02 ) * step( abs( fract( q.x / 0.2 ) - 0.25 ), 0.02 ); }
      else { vec2 f = vec2( fract( q.x / 0.62 ), q.y ); float feld = step( 0.14, f.x ) * step( f.x, 0.86 ) * step( 0.2, f.y ) * step( f.y, 0.88 ); c = vec3( 0.17, 0.07, 0.035 ) * ( 0.8 + 0.4 * rrausch( q * vec2( 3.0, 22.0 ) ) ) * ( 1.0 + 0.35 * feld ); glanz = 0.45; }`;
// acoustic panels and painted steel for the rooms AEGIS likes best
const PANEEL = (ton) => `vec2 f = fract( vec2( q.x / 0.9, q.y / 1.1 ) ); float fuge = smoothstep( 0.0, 0.02, f.x ) * smoothstep( 0.0, 0.016, f.y );
      c = ${v3(ton)} * ( 0.85 + 0.2 * rrausch( q * 2.2 ) + 0.08 * rrausch( q * 24.0 ) ) * mix( 0.5, 1.0, fuge ); c *= 1.0 + 0.15 * smoothstep( 0.9, 0.98, f.y );`;

// name, x, z, upper floor; lamps [x, height over the floor, z, colour, strength, cone]; windows [x, height, z]
const R = [
  { x: [11.4, 32.6], z: [-60.1, -51.4], og: false, schatten: [[0.05, 0.07, 0.13], [0.2, 0.19, 0.22]], boden: FLIESEN, wand: PUTZ([0.66, 0.5, 0.3], [0.035, 0.08, 0.17]), decke: 'DIELENDECKE',
    lampen: [[15, 2.75, -55.5, WARM, 1.7], [22, 2.75, -55.5, WARM, 1.5], [29, 2.75, -55.5, WARM, 1.6], [19.2, 1.8, -56.0, WARM, 0.5], [32, 1.6, -53.2, [0.55, 0.8, 1.0], 0.6], [15.5, 2.3, -59.2, [0.4, 0.8, 0.85], 0.5]],
    fenster: [[14.3, 1.9, -51.4], [17.6, 1.9, -51.4], [26.9, 1.9, -51.4], [30.2, 1.9, -51.4], [11.4, 1.9, -56], [32.6, 1.9, -55]],
    moebel: [[13, 19.6, -56.8, -56], [25.4, 28.2, -52.1, -51.5], [28.8, 31.6, -52.1, -51.5], [32.0, 32.6, -53.8, -52.6], [31.7, 32.2, -58.4, -57.9]] },
  { x: [11.4, 17.17], z: [-66.6, -60.1], og: false, schatten: [[0.025, 0.05, 0.08], [0.06, 0.11, 0.14]], boden: BETONBODEN([0.2, 0.24, 0.24]), wand: BLOCK, gitter: true,
    lampen: [[12.8, 2.85, -64.8, KALT, 0.45], [15.7, 2.85, -64.8, [0.75, 0.95, 1.0], 0.7], [13, 3.2, -61.5, [0.7, 0.9, 1.0], 4.2]],
    moebel: [[11.6, 13.5, -66.5, -65.8], [14.5, 16.4, -66.5, -65.8]] },
  { x: [17.17, 21.78], z: [-62.68, -60.1], og: false, schatten: [[0.04, 0.06, 0.09], [0.1, 0.13, 0.16]], boden: BETONBODEN([0.22, 0.2, 0.19]), wand: PUTZ([0.34, 0.36, 0.28], [0.05, 0.09, 0.11]),
    lampen: [[19.5, 3.0, -61.4, KALT, 0.9]], moebel: [] },
  { x: [17.17, 21.78], z: [-66.6, -62.68], og: false, schatten: [[0.012, 0.016, 0.03], [0.022, 0.03, 0.045]], boden: BETONBODEN([0.17, 0.17, 0.18]), wand: PANEEL([0.16, 0.2, 0.2]),
    lampen: [[19.5, 2.25, -64.85, [1.0, 0.74, 0.42], 3.4, 0.55], [19.5, 2.3, -64.85, [1.0, 0.7, 0.4], 0.35], [21.5, 3.0, -66.3, [1.0, 0.1, 0.1], 0.15]],
    moebel: [[18.6, 20.4, -65.3, -64.4]] },
  { x: [21.78, 32.6], z: [-66.6, -60.1], og: false, schatten: [[0.05, 0.06, 0.1], [0.16, 0.16, 0.18]], boden: BETONBODEN([0.34, 0.26, 0.19]), wand: PUTZ([0.55, 0.48, 0.32], [0.05, 0.11, 0.16]),
    lampen: [[25, 3.2, -62, NEUTRAL, 1.6], [30, 3.2, -62.5, NEUTRAL, 1.5]], fenster: [[28, 1.9, -66.6], [24, 1.9, -66.6], [32.6, 1.9, -62.5]],
    moebel: [[32.1, 32.6, -66.5, -63.4], [26.6, 28.4, -64.95, -64.55]] },

  { x: [11.4, 18.1], z: [-57.1, -51.4], og: true, schatten: [[0.04, 0.035, 0.06], [0.15, 0.12, 0.12]], boden: DIELEN([0.22, 0.1, 0.045]), wand: TAPETE,
    lampen: [[14.5, 2.9, -54, WARM, 1.5], [13.7, 1.35, -53.7, [1.0, 0.6, 0.26], 1.1], [17.4, 2.4, -56.4, WARM, 0.45]],
    fenster: [[14.3, 1.9, -51.4], [17.6, 1.9, -51.4], [11.4, 1.9, -55]], jalousie: [14.3],
    moebel: [[12.4, 15, -54.6, -53.4], [12.1, 14.3, -57, -56.6], [15.5, 17.1, -57, -56.6]] },
  { x: [18.1, 26.6], z: [-57.0, -51.4], og: true, schatten: [[0.05, 0.06, 0.1], [0.17, 0.17, 0.19]], boden: DIELEN([0.36, 0.22, 0.11]), wand: PUTZ([0.6, 0.52, 0.36], [0.04, 0.13, 0.1]),
    lampen: [[22, 2.9, -54, NEUTRAL, 1.5], [19.6, 1.25, -55.2, WARM, 0.55], [23.4, 1.25, -55.2, WARM, 0.55], [19.6, 1.25, -52.6, WARM, 0.5], [23.4, 1.25, -52.6, WARM, 0.5], [25.6, 1.6, -56.4, [1.0, 0.55, 0.25], 0.5]],
    fenster: [[22, 1.9, -51.4], [26.4, 1.9, -51.4]],
    moebel: [[19.4, 21.5, -55.6, -54.7], [23.2, 25.3, -55.6, -54.7], [19.4, 21.5, -53, -52.1], [23.2, 25.3, -53, -52.1]] },
  { x: [26.6, 32.6], z: [-56.9, -51.4], og: true, schatten: [[0.02, 0.04, 0.07], [0.05, 0.09, 0.13]], boden: BETONBODEN([0.09, 0.13, 0.17]), wand: PANEEL([0.1, 0.15, 0.2]),
    lampen: [[29.5, 2.9, -54, KALT, 1.0], [29, 1.3, -53, CYAN, 0.8], [31.5, 1.4, -52.6, [1.0, 0.25, 0.12], 0.45], [32.4, 2.4, -55.4, [1.0, 0.6, 0.1], 0.35]],
    moebel: [[27, 30.1, -52.6, -51.4], [31, 31.9, -52.3, -51.5]] },
  { x: [11.4, 18.5], z: [-66.6, -57.1], og: true, schatten: [[0.015, 0.03, 0.055], [0.045, 0.075, 0.11]], boden: BETONBODEN([0.1, 0.14, 0.18]), wand: PANEEL([0.12, 0.19, 0.24]),
    lampen: [[15.4, 1.3, -63, CYAN, 1.4], [11.9, 1.9, -63, [0.3, 0.75, 0.9], 1.2], [15.4, 3.0, -61, KALT, 0.6], [17.6, 1.6, -66, [1.0, 0.6, 0.2], 0.55]],
    fenster: [[15, 1.9, -66.6], [11.4, 1.9, -63], [11.4, 1.9, -59]], tag: 0.4,
    moebel: [[13.4, 17.4, -64, -62], [16.2, 19, -66.6, -65.95]] },
  { x: [18.5, 32.6], z: [-66.6, -57.0], og: true, schatten: [[0.04, 0.05, 0.09], [0.14, 0.14, 0.17]], boden: DIELEN([0.3, 0.19, 0.11]), wand: PUTZ([0.52, 0.45, 0.33], [0.06, 0.09, 0.16]),
    lampen: [[22.5, 2.9, -61.5, NEUTRAL, 1.3], [29, 2.9, -61, NEUTRAL, 1.3], [24.5, 2.2, -66, WARM, 0.5]],
    fenster: [[29.5, 1.9, -66.6], [25, 1.9, -66.6], [20.5, 1.9, -66.6], [32.6, 1.9, -59.5], [32.6, 1.9, -63.5]],
    moebel: [] },
];

const DECKE = `c = vec3( 0.34, 0.27, 0.2 ) * ( 0.8 + 0.3 * rrausch( wp.xz * 1.6 ) ) * ( 0.92 + 0.08 * step( 0.02, fract( wp.x / 0.62 ) ) * step( 0.02, fract( wp.z / 0.62 ) ) );`;
const DIELENDECKE = `float br = floor( wp.x / 0.3 ); c = vec3( 0.34, 0.17, 0.08 ) * ( 0.75 + 0.5 * rzahl( vec2( br, 5.0 ) ) ) * ( 0.9 + 0.2 * rrausch( vec2( wp.x * 30.0, wp.z * 2.0 ) ) ) * mix( 0.5, 1.0, smoothstep( 0.0, 0.05, fract( wp.x / 0.3 ) ) );`;

function raum(r, i) {
  const boden = r.og ? OG : EG, hoch = r.og ? 3.25 : 3.51, aussen = `( wp.x < 11.45 || wp.x > 32.55 || wp.z > -51.45 || wp.z < -66.55 )`;
  return `
  bool revier${i}( inout vec3 farbe, vec3 albedo, int stoff, vec3 wp, vec3 n ) {
    vec3 p = wp - vec3( 0.0, ${z(boden)}, 0.0 );
    if ( wp.x < ${z(r.x[0] - 0.02)} || wp.x > ${z(r.x[1] + 0.02)} || wp.z < ${z(r.z[0] - 0.02)} || wp.z > ${z(r.z[1] + 0.02)} || p.y < -0.05 || p.y > ${z(hoch + 0.03)} ) return false;
    vec3 c = albedo, v = normalize( cameraPosition - wp ); float glanz = stoff == 3 || stoff == 5 ? 0.5 : stoff == 4 || stoff == 16 || stoff == 17 ? 0.8 : 0.0;
    bool unten = n.y > 0.9 && p.y < 0.01;
    if ( unten ) {
      ${r.boden}
    } else if ( n.y < -0.9 && p.y > ${z(hoch - 0.03)} ) {
      ${r.decke === 'DIELENDECKE' ? DIELENDECKE : DECKE}
    } else if ( abs( n.y ) < 0.3 && ( stoff == 9 || ( stoff == 1 && ${aussen} ) ) ) {
      vec2 q = vec2( abs( n.x ) > 0.5 ? wp.z : wp.x, p.y );
      ${r.wand}
    } else if ( stoff == 2 || stoff == 16 ) { float l = abs( n.y ) > 0.6 ? wp.z : p.y; c *= 0.82 + 0.2 * rrausch( vec2( ( wp.x + wp.z ) * 34.0, l * 2.5 ) ) + 0.2 * rrausch( vec2( wp.x + wp.z, l ) * 5.0 ); }
    else c *= 0.9 + 0.2 * rrausch( vec2( wp.x + wp.z, p.y ) * 4.0 );
    float tag = 1.0 - smoothstep( 0.02, 0.6, uFenster ), sonne = tag * ( 1.0 - 0.75 * uRegen );
    vec3 licht = mix( ${v3(r.schatten[0].map((q) => q * 1.4))}, ${v3(r.schatten[1].map((q) => q * 1.4))}, tag ) * ( 1.0 + 0.25 * n.y ), spitze = vec3( 0.0 );
    ${(r.fenster || []).map((w) => `{ vec3 w = ${v3([w[0], w[1], w[2]])} - vec3( wp.x, p.y, wp.z ); float e = dot( w, w ); w *= inversesqrt( e + 1e-4 ); licht += mix( vec3( 0.015, 0.025, 0.06 ), vec3( 0.3, 0.31, 0.33 )${r.tag ? ` * ${z(r.tag)}` : ''}, tag ) / ( 1.0 + e * 0.55 ) * ( 0.35 + 0.65 * max( dot( n, w ), 0.0 ) ); }`).join('\n    ')}
    ${r.z[1] === -51.4 && r.fenster ? `{ vec3 L = vec3( -0.362, 0.469, 0.767 ); if ( sonne > 0.0 && dot( n, L ) > 0.0 ) { float t = ( -51.4 - wp.z ) / L.z, x = wp.x + L.x * t, y = p.y + L.y * t, s = 0.0;
      ${r.fenster.filter((w) => w[2] === -51.4).map(([x]) => `s += smoothstep( 0.0, 0.05, 0.85 - abs( x - ${z(x)} ) ) * smoothstep( 0.0, 0.05, y - ${r.og ? '0.9' : '0.96'} ) * step( y, 2.75 ) * smoothstep( 0.035, 0.065, abs( x - ${z(x)} ) ) * smoothstep( 0.03, 0.06, abs( y - 1.95 ) )${(r.jalousie || []).includes(x) ? ' * smoothstep( 0.35, 0.55, fract( y / 0.13 ) )' : ''};`).join('\n      ')}
      licht += vec3( 1.9, 1.15, 0.52 ) * s * ( 0.35 + 0.65 * dot( n, L ) ) * sonne; } }` : ''}
    ${r.lampen.map(([x, y, zz, f, k, eng], j) => `{ vec3 w = ${v3([x, boden + y - 0.1, zz])} - wp; float e = dot( w, w ); w *= inversesqrt( e + 1e-4 ); vec3 li = ${v3(f)} * ( ${z(k * 1.7)} / ( 1.0 + e * 0.6 ) ) * ${eng ? `smoothstep( ${z(eng)}, ${z(eng + 0.16)}, w.y )` : '( 0.2 + 0.8 * smoothstep( -0.25, 0.55, w.y ) )'};
      ${r.gitter && j === 2 ? `if ( wp.z < -63.07 && w.z > 0.0 ) { float t = ( -63.03 - wp.z ) / w.z, x = wp.x + w.x * t, y = p.y + w.y * t; if ( y < 2.6 && !( x > 14.9 && x < 16.3 ) ) li *= 0.18 + 0.82 * smoothstep( 0.2, 0.34, fract( ( x - 11.55 ) / 0.22 ) ) * smoothstep( 0.0, 0.06, abs( y - 1.64 ) - 0.04 ); }` : ''}
      licht += li * ( 0.3 + 0.7 * max( dot( n, w ), 0.0 ) ) * ( 1.12 - 0.28 * tag ); spitze += li * pow( max( dot( n, normalize( w + v ) ), 0.0 ), 40.0 ); }`).join('\n    ')}
    float ao = 1.0, ex = min( wp.x - ${z(r.x[0])}, ${z(r.x[1])} - wp.x ), ez = min( wp.z - ${z(r.z[0])}, ${z(r.z[1])} - wp.z );
    if ( abs( n.x ) < 0.7 ) ao *= mix( 0.64, 1.0, smoothstep( 0.0, 0.7, ex ) );
    if ( abs( n.z ) < 0.7 ) ao *= mix( 0.64, 1.0, smoothstep( 0.0, 0.7, ez ) );
    if ( abs( n.y ) < 0.7 ) ao *= mix( 0.55, 1.0, smoothstep( 0.0, 0.45, p.y ) ) * mix( 0.68, 1.0, smoothstep( 0.0, 0.7, ${z(hoch)} - p.y ) );
    if ( unten ) { ${r.moebel.map(([x0, x1, z0, z1]) => `ao *= mix( 0.45, 1.0, smoothstep( 0.0, 0.34, length( max( max( vec2( ${z(x0)}, ${z(z0)} ) - wp.xz, wp.xz - vec2( ${z(x1)}, ${z(z1)} ) ), 0.0 ) ) ) );`).join(' ')} }
    farbe = c * licht * ao + spitze * glanz * 0.4;
    return true;
  }`;
}

export const REVIER_LICHT = `${R.map(raum).join('')}
  void raumRevier( inout vec3 farbe, vec3 albedo, int stoff, vec3 wp, vec3 wn ) {
    if ( wp.x < 11.37 || wp.x > 32.63 || wp.z < -66.63 || wp.z > -51.37 || wp.y < ${z(EG - 0.05)} || wp.y > ${z(OG + 3.29)} ) return;
    ${R.map((_, i) => `if ( revier${i}( farbe, albedo, stoff, wp, wn ) ) return;`).join(' ')}
  }`;
