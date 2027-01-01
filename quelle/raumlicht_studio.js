// The old studio behind Blue Note Records, one more room of raumlicht.js (Justin, 31 Dec: every room as good as Nora's Kiosk):
// no window, a few warm lamps, the red "on air" sign, the violet of the crack on the wall of notes. Frame of the house front
// (x along Record Row, z < 0 towards the yard, y 0 = floor 0.155); numbers as LADEN_P in brooklynhof.js.
// where the house 'musik' stands and how Record Row has turned it (lage(h) of brooklynplan.js, which cannot be imported here:
// load order; tests/raumlicht_studio.test.mjs compares)
const z = (v) => v.toFixed(4), HX = -4.93, HZ = 18, A = 1.50728, c = Math.cos(A), s = Math.sin(A);
export const LAMPEN_STUDIO = [   // [x, y, z, colour, strength]; brooklynplatten.js has something glowing at every one
  [10.2, 2.42, -11.2, [1.0, 0.7, 0.38], 2.4], [9.0, 1.35, -9.1, [1.0, 0.66, 0.32], 1.3], [8.75, 2.95, -12.2, [1.0, 0.16, 0.12], 0.8],
  [11.5, 2.15, -11.1, [0.6, 0.25, 1.0], 1.1], [9.45, 1.5, -13.2, [0.3, 0.95, 0.6], 0.5], [10.7, 1.75, -13.1, [1.0, 0.72, 0.3], 0.45],
];
// a place in the room's frame as world [x, y, z, rotation.y]
export const studioWelt = (x, y, zz, a = 0) => [HX + c * x + s * zz, y, HZ - s * x + c * zz, a + A];
const rechts = '( 15.45 - max( 0.0, -1.1 - p.z ) * 0.336 )';
export const STUDIO_RAUM = {
  h: { y: 0.155, S: [{ a: [HX, HZ], dx: c, dz: -s, nx: s, nz: c }] }, decke: 3.795, x: [8.3, 13.05], z: [-13.62, -8.65], staub: 0,
  schatten: [[0.1, 0.08, 0.2], [0.2, 0.17, 0.32]], himmel: [[0, 0, 0], [0, 0, 0]], sonne: [0, 0, 0], fenster: [],
  lampen: LAMPEN_STUDIO, moebel: [[8.75, 10.6, -9.75, -8.95, 0.9], [10.1, 11.35, -13.45, -12.75, 1.9], [8.95, 10.0, -13.6, -13.18, 1.6]],
  anstrich: () => ({
    boden: `c = vec3( 0.16, 0.07, 0.11 ) * ( 0.8 + 0.4 * rrausch( p.xz * 40.0 ) );   // worn carpet, a rug where the chair stands
      vec2 t = p.xz - vec2( 9.9, -11.0 ); float rund = length( t * vec2( 1.0, 0.85 ) ); if ( rund < 1.25 ) { c = mod( floor( rund / 0.17 ), 2.0 ) > 0.5 ? vec3( 0.62, 0.34, 0.08 ) : vec3( 0.38, 0.07, 0.07 ); c *= 0.8 + 0.4 * rrausch( p.xz * 22.0 ); }
      c *= 1.0 - 0.3 * smoothstep( 0.62, 0.8, rrausch( p.xz * 3.0 + 7.0 ) ); glanz = 0.0;`,
    decke: `c = vec3( 0.2, 0.15, 0.24 ) * ( 0.85 + 0.3 * rrausch( p.xz * 2.0 ) ); vec2 f = fract( p.xz / 0.3 ) - 0.5; c *= 0.75 + 0.5 * smoothstep( 0.5, 0.1, length( f ) );`,   // egg cartons
    wand: `( p.x < 8.405 || p.z < -13.595 || p.z > -8.705 || p.x > ${rechts} - 0.006 )`,
    waende: `
      if ( p.y > ${z(1.15)} ) { float naht = fract( q.x / 0.42 ); c = ( p.x > ${rechts} - 0.2 ? vec3( 0.5, 0.29, 0.13 ) : vec3( 0.13, 0.09, 0.25 ) ) * ( 0.85 + 0.3 * rrausch( q * 26.0 ) );
        c *= mix( 0.6, 1.0, smoothstep( 0.0, 0.06, naht ) * smoothstep( 1.0, 0.94, naht ) ); c *= 1.0 - 0.25 * smoothstep( 0.55, 0.8, rrausch( q * 1.4 ) ); }
      else { float f = fract( q.x / 0.14 ); c = vec3( 0.24, 0.11, 0.06 ) * ( 0.7 + 0.6 * rzahl( vec2( floor( q.x / 0.14 ), 5.0 ) ) ) * ( 0.85 + 0.3 * rrausch( vec2( q.x * 34.0, q.y * 2.0 ) ) ); c *= mix( 0.5, 1.0, smoothstep( 0.0, 0.1, f ) ); glanz = 0.25; }`,
  }),
};
