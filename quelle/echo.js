// The other Brooklyn, seen through the tear on Fulton Avenue (dimensionsriss.js; Justin, 30 Dec, 21:37): the same street and the same houses,
// but night, rain, broken roofs, moss, a shattered moon, people with golden lanterns, and a girl who writes on the road with chalk.
// A scene of its own with one drawn material. The houses are the meshes of our street (same buffers, no second copy), only drawn in another way.
import * as THREE from 'three';
import { S, F, Form, lcg } from './brooklynform.js';

export const E = { gold: 30, kalt: 31, stoff: 32, leute: 33, laterne: 34, haut: 35 };   // material numbers only this scene knows
const LICHT_N = 6, LAERM = `
  float hz( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
  float rz( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hz( i ), hz( i + vec2( 1.0, 0.0 ) ), f.x ), mix( hz( i + vec2( 0.0, 1.0 ) ), hz( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }`;
const KOPF = `uniform mat4 uZurueck; uniform float uZeit, uBlitz; uniform vec4 uEbene, uL[ ${LICHT_N} ]; uniform vec3 uMond; varying vec3 vP; ${LAERM}
  const vec3 DUNST = vec3( 0.045, 0.125, 0.15 );
  void schnitt() { if ( dot( vP, uEbene.xyz ) + uEbene.w < 0.0 ) discard; }   // nothing stands between the eye and the tear
  float stufen( float x ) { return 0.22 * smoothstep( 0.05, 0.1, x ) + 0.33 * smoothstep( 0.28, 0.34, x ) + 0.45 * smoothstep( 0.6, 0.68, x ); }
  vec3 laternen( vec3 n ) { vec3 s = vec3( 0.0 ); for ( int i = 0; i < ${LICHT_N}; i ++ ) { vec3 d = uL[ i ].xyz - vP; float l = length( d ), a = uL[ i ].w / ( 1.0 + 0.5 * l * l ) * ( 0.94 + 0.06 * sin( uZeit * 9.0 + float( i ) * 2.4 ) ); s += a * stufen( 0.25 + 0.75 * dot( n, d / l ) ); } return s * vec3( 1.0, 0.6, 0.2 ); }
  vec3 ferne( vec3 c ) { float d = distance( vP, cameraPosition ); return mix( c, DUNST * ( 1.0 + 1.4 * uBlitz ), 1.0 - exp( - d * 0.008 - 0.00014 * d * d ) ); }`;

function stoff(u) {
  return new THREE.ShaderMaterial({ uniforms: u, vertexColors: true, side: THREE.DoubleSide,
    vertexShader: `attribute float aStoff; uniform float uZeit; varying vec3 vP, vN, vC; flat varying float vS; void main() { vS = aStoff; vC = color; vec4 w = modelMatrix * vec4( position, 1.0 );
      if ( aStoff > 32.5 && aStoff < 34.5 ) { float p = floor( w.x * 0.7 ) + floor( w.z * 0.5 ); w.x += 0.05 * w.y * sin( uZeit * 0.9 + p ); }
      vP = w.xyz; vN = mat3( modelMatrix ) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vN, vC; flat varying float vS; ${KOPF}
    void main() { schnitt(); int st = int( vS + 0.5 ); vec3 n = normalize( vN ), v = normalize( vP - cameraPosition ), an = abs( n ), c = vC; if ( st > 29 && dot( n, v ) > 0.0 ) n = -n;
      vec2 q = an.y > 0.6 ? vP.xz : an.x > an.z ? vP.zy : vP.xy; float efeu = 0.0;
      if ( st < 30 ) {
        { vec3 l = ( uZurueck * vec4( vP, 1.0 ) ).xyz; if ( l.y < 4.6 && l.z > -13.0 && l.z < 9.0 && l.x > -3.5 && l.x < 5.2 ) discard; }   // the road in front of her is empty
        // roofs and upper floors are gone, torn off along the courses of brick
        float ab = 6.5 + 17.0 * rz( floor( vP.xz * 0.5 ) * 0.13 + 3.0 ) + 2.6 * hz( floor( q.xx * 0.9 ) ) + 0.7 * hz( floor( q * vec2( 2.0, 4.0 ) ) ); if ( vP.y > ab ) discard;
        float rand = smoothstep( 0.7, 0.0, ab - vP.y );
        float h = hz( floor( q * vec2( 1.9, 5.2 ) + vec2( 0.5 * mod( floor( q.y * 5.2 ), 2.0 ), 0.0 ) ) ); vec2 f = fract( q * vec2( 1.9, 5.2 ) + vec2( 0.5 * mod( floor( q.y * 5.2 ), 2.0 ), 0.0 ) );
        c = mix( vec3( dot( c, vec3( 0.3, 0.5, 0.2 ) ) ), c, 0.45 );
        if ( st == 0 ) c *= ( 0.75 + 0.5 * h ) * ( f.y < 0.12 || f.x < 0.05 ? 0.55 : 1.0 ); else c *= 0.8 + 0.4 * smoothstep( 0.4, 0.6, rz( q * vec2( 1.1, 4.0 ) ) );
        efeu = smoothstep( 0.6, 0.64, rz( q * vec2( 0.55, 0.16 ) + 9.0 ) + 0.14 * rz( q * 5.0 ) + 0.1 * step( 0.6, an.y ) ); c = mix( c, vec3( 0.05, 0.16, 0.09 ) * ( 0.6 + 0.9 * step( 0.5, rz( q * 7.0 ) ) ), efeu );
        c = mix( c, vec3( 0.02 ), rand * 0.7 );
      }
      vec3 eigen = vec3( 0.0 );
      if ( st == 5 || st == 14 || st == 15 ) {   // panes: black holes, splinters that hold the sky, very few cold lights
        vec3 w = floor( vP / vec3( 1.55, 3.35, 1.55 ) ); float hh = hz( w.xz + w.y * 5.1 ), s = fract( q.x * 0.5 + q.y * 0.4 + hh ); c = vec3( 0.008, 0.02, 0.03 ); eigen = DUNST * 1.8 * step( 0.55, s ) * step( s, 0.55 + 0.25 * hh ) * step( hh, 0.6 );
        if ( hh > 0.93 ) eigen = vec3( 0.12, 0.7, 0.75 ) * ( 0.45 + 0.2 * sin( uZeit * 3.0 + hh * 90.0 ) ) * ( 0.4 + fract( q.y * 0.3 ) ); }
      else if ( st == 6 ) c *= 0.06;
      if ( st == ${E.gold} || st == ${E.laterne} ) { gl_FragColor = vec4( vC * 2.3 * ( 0.92 + 0.08 * sin( uZeit * 9.0 + vP.x ) ), 1.0 ); return; }
      if ( st == ${E.kalt} ) { gl_FragColor = vec4( ferne( vC ), 1.0 ); return; }
      float mond = stufen( dot( n, uMond ) ), rim = pow( 1.0 - abs( dot( n, v ) ), 3.0 ), schraffur = smoothstep( 0.32, 0.22, abs( fract( ( q.x + q.y ) * 5.0 + 0.3 * rz( q * 3.0 ) ) - 0.5 ) );
      vec3 licht = vec3( 0.1, 0.2, 0.25 ) * ( 0.75 + 0.35 * n.y ) + vec3( 0.26, 0.55, 0.6 ) * mond + laternen( n ) * 1.7 + ( st == ${E.haut} ? vec3( 0.34, 0.27, 0.24 ) : vec3( 0.0 ) ) + vec3( 0.6, 0.9, 1.0 ) * uBlitz * ( 0.35 + 0.65 * mond );
      if ( st < 30 ) licht *= 1.0 - 0.3 * schraffur * ( 1.0 - mond ) * step( rz( q * 0.5 ), 0.55 );
      if ( st == ${E.leute} ) c *= 0.4;
      eigen += rim * vec3( 0.1, 0.34, 0.38 ) * ( st > 29 ? 0.9 : 0.35 ) * step( 0.0, n.y + 0.4 );
      gl_FragColor = vec4( ferne( c * licht + eigen ), 1.0 ); }` });
}
const boden = (u) => new THREE.ShaderMaterial({ uniforms: u,
  vertexShader: 'varying vec3 vP; void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `${KOPF}
  void main() { schnitt(); vec2 q = vP.xz, l = ( uZurueck * vec4( vP, 1.0 ) ).xz; vec3 v = normalize( vP - cameraPosition ); float g = rz( q * 0.5 ), f = rz( q * 9.0 );
    vec3 c = vec3( 0.05, 0.075, 0.095 ) * ( 0.75 + 0.5 * smoothstep( 0.4, 0.6, g ) ) * ( 0.85 + 0.3 * f );
    float gelb = smoothstep( 0.2, 0.17, abs( abs( l.x + 3.1 + 0.02 * l.y ) - 0.22 ) + 0.14 ) * step( 0.45, rz( q * 3.0 ) ); c = mix( c, vec3( 0.42, 0.3, 0.09 ), gelb * 0.8 );
    float r = abs( rz( q * 0.4 + 0.5 * vec2( rz( q * 2.0 ), rz( q * 2.0 + 7.0 ) ) ) - 0.5 ); c *= 1.0 - 0.8 * smoothstep( 0.014, 0.006, r ); c = mix( c, vec3( 0.03, 0.1, 0.05 ), 0.8 * smoothstep( 0.03, 0.012, r ) * step( 0.5, f ) );
    float nass = smoothstep( 0.42, 0.5, rz( q * vec2( 0.55, 0.4 ) + 11.0 ) + 0.06 * f );
    // rings of the drops
    vec2 z = q * 2.6, i = floor( z ), k = fract( z ) - 0.5; float t = fract( uZeit * 1.3 + hz( i ) ), a = floor( uZeit * 1.3 + hz( i ) ); k -= 0.5 * ( vec2( hz( i + a ), hz( i - a ) ) - 0.5 ); float ring = smoothstep( 0.05, 0.0, abs( length( k ) - 0.36 * t ) ) * ( 1.0 - t ) * step( length( k ), 0.42 );
    vec3 n = normalize( vec3( 0.05 * ( rz( q * 5.0 + uZeit ) - 0.5 ) + 0.1 * ring, 1.0, 0.05 * ( rz( q * 5.0 - uZeit + 9.0 ) - 0.5 ) ) ), s = reflect( v, n ); float fr = 0.12 + 0.88 * pow( 1.0 - max( - v.y, 0.0 ), 4.0 );
    vec3 sp = mix( vec3( 0.09, 0.27, 0.3 ), vec3( 0.015, 0.05, 0.1 ), smoothstep( 0.0, 0.6, s.y ) ) + vec3( 0.55, 0.85, 0.8 ) * 0.42 * smoothstep( 0.05, 0.015, abs( dot( s, normalize( cross( uMond, vec3( 0.0, 1.0, 0.0 ) ) ) ) ) - 0.09 ) * step( 0.0, dot( s, uMond ) );
    for ( int j = 0; j < ${LICHT_N}; j ++ ) { vec3 d = normalize( uL[ j ].xyz - vP ); vec2 h = normalize( s.xz + 1e-4 ), e = normalize( d.xz + 1e-4 ); float seit = dot( h, e ) > 0.0 ? abs( h.x * e.y - h.y * e.x ) : 9.0, hoch = abs( s.y - d.y ); sp += vec3( 1.7, 0.85, 0.22 ) * min( uL[ j ].w, 1.4 ) * smoothstep( 0.09, 0.02, seit * length( s.xz ) + 0.1 * hoch ) * smoothstep( 0.55, 0.1, hoch ); }
    c = c * ( vec3( 0.5, 0.85, 1.0 ) + laternen( vec3( 0.0, 1.0, 0.0 ) ) * 2.0 + 2.0 * uBlitz ) + sp * fr * mix( 0.25, 0.95, nass ) + vec3( 0.25, 0.5, 0.52 ) * ring * 0.4;
    gl_FragColor = vec4( ferne( c ), 1.0 ); }` });
const himmel = (u) => new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * viewMatrix * vec4( position + cameraPosition, 1.0 ); }',
  fragmentShader: `uniform float uZeit, uBlitz; uniform vec3 uMond; varying vec3 vD; ${LAERM}
  void main() { vec3 d = normalize( vD ); vec3 r = normalize( cross( vec3( 0.0, 1.0, 0.0 ), uMond ) ), o = cross( uMond, r ); vec2 m = vec2( dot( d, r ), dot( d, o ) ) / max( dot( d, uMond ), 0.05 ); float h = d.y;
    vec3 c = mix( vec3( 0.07, 0.235, 0.25 ), vec3( 0.008, 0.026, 0.07 ), smoothstep( -0.05, 0.75, h ) );
    c += vec3( 0.75, 0.95, 0.85 ) * step( 0.985, hz( floor( m * 90.0 ) ) ) * smoothstep( 0.3, 0.1, length( fract( m * 90.0 ) - 0.5 ) ) * 0.8;
    c += vec3( 0.1, 0.4, 0.36 ) * smoothstep( 0.75, 0.15, length( m ) ) * 0.95;
    // the moon has burst: every piece slid a little away from the middle
    float w = atan( m.y, m.x ), k = floor( w / 6.2832 * 7.0 + 0.8 * hz( vec2( floor( length( m ) * 7.0 ), 2.0 ) ) ); vec2 ab = vec2( hz( vec2( k, 1.0 ) ) - 0.5, hz( vec2( k, 4.0 ) ) - 0.5 ) * 0.075 + normalize( m + 1e-4 ) * 0.03 * hz( vec2( k, 9.0 ) ); vec2 p = m - ab;
    float mo = step( length( p ), 0.17 ), fu = fract( w / 6.2832 * 7.0 + 0.8 * hz( vec2( floor( length( m ) * 7.0 ), 2.0 ) ) ); mo *= smoothstep( 0.03, 0.06, min( fu, 1.0 - fu ) ); float kr = rz( p * 13.0 );
    c = mix( c, vec3( 0.95, 1.12, 0.92 ) * ( 0.62 + 0.3 * step( 0.42, kr ) + 0.2 * step( p.x + p.y, 0.1 ) ), mo );
    // clouds in three painted tones, driven fast
    vec2 q = d.xz / ( abs( h ) + 0.22 ) * 1.3 + vec2( uZeit * 0.02, 0.0 ); float wo = rz( q ) * 0.55 + rz( q * 2.3 + 4.0 ) * 0.3 + rz( q * 5.0 ) * 0.15, da = smoothstep( 0.5, 0.53, wo ) * smoothstep( 0.12, 0.3, length( m ) - 0.12 * wo );
    c = mix( c, mix( vec3( 0.02, 0.06, 0.09 ), mix( vec3( 0.05, 0.15, 0.17 ), vec3( 0.2, 0.44, 0.42 ), smoothstep( 0.6, 0.1, length( m ) ) ), smoothstep( 0.62, 0.55, wo ) ), da * 0.9 );
    c += vec3( 0.5, 0.85, 0.95 ) * uBlitz * ( 0.25 + 0.6 * da );
    // a skyline that never stood here: leaning, broken off, a handful of golden windows
    for ( int e = 0; e < 2; e ++ ) { float x = atan( d.x, -d.z ) * ( e == 0 ? 16.0 : 11.0 ) + float( e ) * 3.7 + h * 2.0 * ( float( e ) - 0.4 ), i = floor( x ), f = fract( x ), s = hz( vec2( i, 3.0 + float( e ) ) ), y = ( 0.07 + 0.27 * s * s ) * ( e == 0 ? 1.0 : 0.62 ) + 0.03 * ( f - 0.5 ) * ( hz( vec2( i, 8.0 ) ) - 0.5 ) * 6.0 - 0.02 * hz( vec2( floor( x * 6.0 ), 5.0 ) );
      if ( h < y && f > 0.06 && f < 0.94 ) { c = e == 0 ? vec3( 0.035, 0.115, 0.135 ) : vec3( 0.018, 0.06, 0.08 ); vec2 z = vec2( x * 7.0, h * 130.0 ); if ( hz( floor( z ) + 7.0 ) > 0.975 && fract( z.x ) > 0.3 && fract( z.y ) > 0.35 ) c = vec3( 1.1, 0.62, 0.2 ); } }
    gl_FragColor = vec4( c, 1.0 ); }` });

// ---------- shapes ----------
const kugel = (f, x, y, z, a, b, c, col, st, n = 12) => f.haut(Array.from({ length: n / 2 + 1 }, (_, i) => { const w = Math.PI * i / (n / 2); return Array.from({ length: n + 1 }, (_, j) => { const u = 2 * Math.PI * j / n; return [x + a * Math.sin(w) * Math.cos(u), y + b * Math.cos(w), z + c * Math.sin(w) * Math.sin(u)]; }); }), () => col, st, 1, true);
const rohr = (f, P, col, st, n = 10) => f.haut(P.map(([x, y, z, a, b = a]) => Array.from({ length: n + 1 }, (_, j) => { const u = 2 * Math.PI * j / n; return [x + a * Math.cos(u), y, z + b * Math.sin(u)]; })), () => col, st, 1, true);
const kasten = (f, x, y, z, w, h, d, col, st) => { const [a, b, c, e, g, i] = [x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2];
  f.quad([a, c, i], [b, c, i], [b, e, i], [a, e, i], col, st, [0, 0, 1]); f.quad([a, c, g], [b, c, g], [b, e, g], [a, e, g], col, st, [0, 0, -1]); f.quad([a, c, g], [a, c, i], [a, e, i], [a, e, g], col, st, [-1, 0, 0]); f.quad([b, c, g], [b, c, i], [b, e, i], [b, e, g], col, st, [1, 0, 0]); f.quad([a, e, g], [b, e, g], [b, e, i], [a, e, i], col, st, [0, 1, 0]); };
const GELB = F('#f2b321'), GELB2 = F('#c98412'), HAUT = F('#e9ac84'), HAAR = F('#3a1d16'), ROT = F('#c5392e'), GLUT = [1, 0.55, 0.17];
function mensch(f, x, z, h, c) { rohr(f, [[x, h * 0.86, z, 0.06], [x, h * 0.83, z, 0.21, 0.14], [x, h * 0.6, z, 0.2, 0.15], [x, h * 0.3, z, 0.25, 0.2], [x, h * 0.22, z, 0.24, 0.19]], c, E.leute); for (const s of [-1, 1]) rohr(f, [[x + 0.09 * s, h * 0.3, z, 0.07], [x + 0.1 * s, 0, z, 0.06]], F('#20262c'), E.leute, 6); kugel(f, x, h * 0.94, z, 0.1, 0.13, 0.11, F('#8a6a58'), E.leute, 10); kugel(f, x, h * 0.97, z - 0.02, 0.12, 0.13, 0.12, c, E.leute, 10); }
export const figur = (f) => mensch(f, 0, 0, 1.75, F('#4a6a72'));   // a grown-up, for weltpuls.js
const laterne = (f, x, y, z, s = 1, st = E.gold) => { kasten(f, x, y, z, 0.2 * s, 0.04 * s, 0.2 * s, F('#1c2024'), E.stoff); kasten(f, x, y + 0.05 * s, z, 0.13 * s, 0.2 * s, 0.13 * s, GLUT, st); kasten(f, x, y + 0.26 * s, z, 0.2 * s, 0.05 * s, 0.2 * s, F('#1c2024'), E.stoff); };

// a girl of about seven in a yellow raincoat; she looks along +z, towards us
class Maedchen {
  constructor(mat) {
    const g = this.netz = new THREE.Group(), teil = (bau, x, y, z, p = g) => { const f = new Form(); bau(f); const m = new THREE.Mesh(f.geometrie(), mat); m.position.set(x, y, z); p.add(m); m.frustumCulled = false; return m; };
    this.beine = teil((f) => { for (const s of [-1, 1]) { rohr(f, [[0.075 * s, 0.5, 0, 0.05], [0.075 * s, 0.2, 0, 0.045]], F('#30405c'), E.stoff); rohr(f, [[0.075 * s, 0.24, 0, 0.068], [0.075 * s, 0.1, 0, 0.062], [0.078 * s, 0.05, 0.03, 0.07, 0.105], [0.078 * s, 0, 0.03, 0.07, 0.11]], ROT, E.stoff); } }, 0, 0, 0);
    this.leib = new THREE.Group(); g.add(this.leib);
    this.mantel = teil((f) => { rohr(f, [[0, 0.93, 0, 0.055], [0, 0.9, 0, 0.12, 0.1], [0, 0.82, 0, 0.165, 0.125], [0, 0.66, 0, 0.175, 0.14], [0, 0.5, 0, 0.215, 0.18], [0, 0.36, 0, 0.27, 0.235], [0, 0.33, 0, 0.262, 0.228]], GELB, E.stoff, 30); rohr(f, [[0, 0.4, 0, 0.262, 0.226], [0, 0.365, 0, 0.274, 0.24]], GELB2, E.stoff, 30);
      for (const y of [0.78, 0.66, 0.54]) kugel(f, 0, y, 0.14 + (0.78 - y) * 0.2, 0.018, 0.018, 0.014, F('#2a2a33'), E.stoff, 6); }, 0, 0, 0, this.leib);
    const K = this.kopf = new THREE.Group(); K.position.set(0, 0.92, 0.01); this.leib.add(K);
    teil((f) => { kugel(f, 0, 0.13, 0.02, 0.105, 0.125, 0.105, HAUT, E.haut, 16); kugel(f, 0, 0.115, 0.122, 0.014, 0.012, 0.014, F('#e59a78'), E.haut, 8);
      for (const s of [-1, 1]) { kugel(f, 0.043 * s, 0.14, 0.108, 0.021, 0.027, 0.014, F('#f4efe6'), E.haut, 10); kugel(f, 0.041 * s, 0.138, 0.118, 0.014, 0.019, 0.008, F('#1d120f'), E.haut, 10); kugel(f, 0.036 * s, 0.147, 0.126, 0.005, 0.006, 0.003, [1, 1, 0.95], E.kalt, 6); kugel(f, 0.066 * s, 0.1, 0.095, 0.018, 0.012, 0.01, F('#ea9478'), E.haut, 8); f.quad([0.02 * s, 0.176, 0.12], [0.064 * s, 0.182, 0.106], [0.064 * s, 0.189, 0.105], [0.02 * s, 0.185, 0.119], HAAR, E.stoff, [0, 0, 1]); }
      kugel(f, 0, 0.074, 0.115, 0.018, 0.006, 0.008, F('#a8483f'), E.haut, 8);
      for (const [x, y, w] of [[-0.075, 0.17, 0.03], [-0.045, 0.212, 0.036], [0, 0.222, 0.036], [0.045, 0.21, 0.036], [0.077, 0.165, 0.03]]) kugel(f, x, y, 0.088 - Math.abs(x) * 0.35, w, 0.034, 0.026, HAAR, E.stoff, 8);
      for (const s of [-1, 1]) rohr(f, [[0.092 * s, 0.17, 0.05, 0.024], [0.102 * s, 0.06, 0.07, 0.022], [0.1 * s, -0.06, 0.1, 0.018], [0.096 * s, -0.12, 0.11, 0.005]], HAAR, E.stoff, 8);
      // hood: a shell open to the front
      const R = [], B = []; for (let i = 0; i <= 9; i++) { const w = 0.02 + i / 9 * 2.02, z = []; for (let j = 0; j <= 16; j++) { const u = 2 * Math.PI * j / 16; z.push([0.145 * Math.sin(w) * Math.cos(u), 0.135 + 0.165 * Math.sin(w) * Math.sin(u) + (Math.sin(u) > 0 ? 0.03 * Math.sin(w) : 0), -0.02 - 0.15 * Math.cos(w)]); } R.push(z); } f.haut(R, () => GELB, E.stoff, 1, true); for (const k of [1, 1.09]) B.push(R[9].map(([x, y, z]) => [x * k, 0.135 + (y - 0.135) * k, z + 0.012])); f.haut(B, () => GELB2, E.stoff, 1, true); }, 0, 0, 0, K);
    const arm = (s, kreide) => { const a = new THREE.Group(); a.position.set(0.14 * s, 0.84, 0.02); this.leib.add(a); teil((f) => { rohr(f, [[0, 0.02, 0, 0.045], [0, -0.05, 0, 0.056], [0, -0.2, 0, 0.056], [0, -0.33, 0, 0.066], [0, -0.335, 0, 0.055]], GELB, E.stoff); kugel(f, 0, -0.37, 0.005, 0.032, 0.045, 0.03, HAUT, E.haut, 10); if (kreide) kasten(f, 0, -0.47, 0.02, 0.022, 0.09, 0.022, [0.95, 0.95, 0.98], E.kalt); }, 0, 0, 0, a); return a; };
    this.rechts = arm(-1, true); this.links = arm(1, false);
  }
  // hocke 0 standing … 1 crouching; hand: where the chalk touches (local x, z) or null; blick: point to look at (local) or null; winkt 0…1: palm towards us
  schritt(uhr, hocke, hand, blick, winkt) {
    const L = this.leib, at = 0.008 * Math.sin(uhr * 2.1); L.position.set(0, -0.31 * hocke + at, 0.02 * hocke); L.rotation.x = 0.7 * hocke; this.mantel.scale.set(1 + 0.12 * hocke, 1, 1 + 0.12 * hocke); this.beine.scale.y = 1 - 0.45 * hocke; this.beine.position.z = 0.05 * hocke;
    this.rechts.rotation.set(-0.08, 0, -0.14); this.links.rotation.set(-0.5 * hocke, 0, 0.16 + 0.2 * hocke);
    if (hand) { const sh = _a.set(-0.14, 0.84, 0.02).applyEuler(L.rotation).add(L.position), d = _b.set(hand[0], 0.04, hand[1]).sub(sh); d.applyQuaternion(_q.setFromEuler(L.rotation).invert()).normalize(); this.rechts.quaternion.setFromUnitVectors(UNTEN, d); this.rechts.scale.y = 1.12; } else this.rechts.scale.y = 1;
    if (winkt > 0) { this.links.rotation.set(-1.75 * winkt - 0.1, 0, 0.12); }
    const K = this.kopf; if (blick) { const x = blick[0], y = blick[1] - 1.05, z = blick[2]; K.rotation.set(THREE.MathUtils.clamp(-Math.atan2(y, Math.hypot(x, z)), -0.5, 0.5) - L.rotation.x, THREE.MathUtils.clamp(Math.atan2(x, z), -0.8, 0.8), 0.05 * Math.sin(uhr * 0.7)); } else K.rotation.set(0.12 + 0.04 * Math.sin(uhr * 1.7), hand ? THREE.MathUtils.clamp(-hand[0] * 0.5, -0.4, 0.4) * -1 : 0, 0);
  }
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), UNTEN = new THREE.Vector3(0, -1, 0);

// ---------- the writing: strokes in the order a child makes them ----------
const ABC = { C: [[[0.9, 0.2], [0.6, 0], [0.2, 0.12], [0.02, 0.5], [0.2, 0.9], [0.6, 1], [0.92, 0.82]]], A: [[[0, 1], [0.48, 0], [1, 1]], [[0.2, 0.64], [0.82, 0.62]]], N: [[[0.05, 1], [0.05, 0], [0.92, 1], [0.95, 0]]], Y: [[[0, 0], [0.5, 0.5]], [[1, 0], [0.5, 0.5], [0.46, 1]]],
  O: [[[0.55, 0], [0.12, 0.2], [0.02, 0.6], [0.35, 1], [0.8, 0.88], [0.98, 0.45], [0.75, 0.06], [0.5, 0.02]]], U: [[[0.04, 0], [0.08, 0.7], [0.42, 1], [0.82, 0.8], [0.92, 0]]], S: [[[0.9, 0.12], [0.5, 0], [0.1, 0.18], [0.25, 0.45], [0.75, 0.56], [0.9, 0.82], [0.5, 1], [0.04, 0.88]]], E: [[[0.9, 0.02], [0.08, 0], [0.05, 1], [0.92, 0.98]], [[0.08, 0.5], [0.75, 0.48]]],
  M: [[[0.02, 1], [0.12, 0], [0.5, 0.62], [0.88, 0], [1, 1]]], '?': [[[0.1, 0.22], [0.4, 0], [0.85, 0.14], [0.8, 0.42], [0.48, 0.58], [0.46, 0.74]], [[0.45, 0.95], [0.5, 1]]] };
export const TEXT = { x: 1.75, vorn: -0.75, hinten: -3.6 };   // field of the writing on the road, local metres
export function schrift() {
  const r = lcg(41), B = 1024, H = 1024, s = [], zeilen = [['C', 'A', 'N', ' ', 'Y', 'O', 'U'], ['S', 'E', 'E', ' ', 'M', 'E', '?']]; let l = 0;
  zeilen.forEach((z, k) => { let x = 40; const w = 118; for (const b of z) { if (b === ' ') { x += 74; continue; } const dy = (r() - 0.5) * 36, g = 0.94 + r() * 0.14; for (const t of ABC[b]) { const P = t.map(([a, c]) => [x + a * w * g + (r() - 0.5) * 7, 60 + k * 490 + dy + c * 390 * g + (r() - 0.5) * 14]); s.push(P); } x += w + 27; } });
  const wege = s.map((P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], (P[i][1] - P[i - 1][1]) * 0.6)); const v = l; l += L[L.length - 1] + 60; return { P, L, v }; });
  const c = document.createElement('canvas'); c.width = B; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, B, H); x.lineCap = x.lineJoin = 'round';
  for (const { P, L, v } of wege) for (let i = 1; i < P.length; i++) for (let j = 0, n = Math.ceil((L[i] - L[i - 1]) / 5); j < n; j++) { const u = (q) => [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * q, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * q], ord = (v + L[i - 1] + (L[i] - L[i - 1]) * j / n) / l; x.strokeStyle = `rgb(255,${Math.round(ord * 255)},0)`; x.lineWidth = 17 + 5 * r(); x.beginPath(); x.moveTo(...u(j / n)); x.lineTo(...u((j + 1) / n)); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.flipY = false;
  // where the chalk is after the share a of the whole way, in local metres; ab: lifted
  const ort = (a) => { const q = a * l; let w = wege[0]; for (const z of wege) if (z.v <= q) w = z; const d = q - w.v; let i = 1; while (i < w.P.length - 1 && w.L[i] < d) i++; const k = Math.min(1, Math.max(0, (d - w.L[i - 1]) / (w.L[i] - w.L[i - 1] || 1))), px = w.P[i - 1][0] + (w.P[i][0] - w.P[i - 1][0]) * k, py = w.P[i - 1][1] + (w.P[i][1] - w.P[i - 1][1]) * k;
    return [(px / B * 2 - 1) * TEXT.x, TEXT.hinten + (TEXT.vorn - TEXT.hinten) * py / H, d > w.L[w.L.length - 1]]; };
  return { bild: t, ort };
}

export class Echo {
  constructor(ort, dreh) {
    const s = this.scene = new THREE.Scene(); s.matrixWorldAutoUpdate = true;
    const mond = new THREE.Vector3(0.16, 0.4, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), dreh).normalize();
    this.u = { uZeit: { value: 0 }, uBlitz: { value: 0 }, uEbene: { value: new THREE.Vector4() }, uMond: { value: mond }, uL: { value: Array.from({ length: LICHT_N }, () => new THREE.Vector4()) }, uZurueck: { value: new THREE.Matrix4() } };
    this.mat = stoff(this.u); this.haeuser = new THREE.Group(); s.add(this.haeuser);
    const h = new THREE.Mesh(new THREE.SphereGeometry(200, 24, 16), himmel(this.u)); h.frustumCulled = false; h.renderOrder = -10; s.add(h);
    const g = this.g = new THREE.Group(); g.position.set(...ort); g.rotation.y = dreh; s.add(g); g.updateMatrixWorld(); this.u.uZurueck.value.copy(g.matrixWorld).invert();
    const b = new THREE.Mesh(new THREE.PlaneGeometry(170, 170).rotateX(-Math.PI / 2), boden(this.u)); b.position.y = 0.012; g.add(b);
    this._dinge(); this._regen();
    this.schrift = schrift(); this.uText = { value: 0 };
    const t = new THREE.Mesh(new THREE.PlaneGeometry(TEXT.x * 2, TEXT.vorn - TEXT.hinten).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { ...this.u, uBild: { value: this.schrift.bild }, uText: this.uText }, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vU; varying vec3 vP; void main() { vU = vec2( uv.x, 1.0 - uv.y ); vec4 w = modelMatrix * vec4( position, 1.0 ); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D uBild; uniform float uText; varying vec2 vU; ${KOPF} void main() { schnitt(); vec2 t = texture2D( uBild, vU + 0.0025 * ( vec2( rz( vP.xz * 30.0 ), rz( vP.zx * 30.0 ) ) - 0.5 ) ).rg; if ( t.r < 0.3 || t.g / max( t.r, 0.01 ) > uText ) discard;
        float korn = 0.55 + 0.45 * step( 0.36, rz( vP.xz * 55.0 ) ); gl_FragColor = vec4( vec3( 0.95, 0.97, 0.92 ) * ( 0.62 + 0.5 * laternen( vec3( 0.0, 1.0, 0.0 ) ) ), smoothstep( 0.3, 0.7, t.r ) * korn ); }` })); t.position.set(0, 0.022, (TEXT.vorn + TEXT.hinten) / 2); g.add(t);
    this.kind = new Maedchen(this.mat); g.add(this.kind.netz); this.kx = -1; this.kz = -4.2; this.fort = 0; this.fertig = 0; this.uhr = 0; this.blitzIn = 5;
  }
  _dinge() {
    const f = new Form(), r = lcg(77), L = this.u.uL.value, w = (x, y, z, k, i) => { const p = new THREE.Vector3(x, y, z).applyMatrix4(this.g.matrixWorld); L[i].set(p.x, p.y, p.z, k); };
    laterne(f, 1.45, 0, -3.95, 1.35); w(1.45, 0.45, -3.7, 1.5, 0);   // hers
    // survivors stand in the street and look this way
    const P = [[-3.4, -11, 1], [-2.3, -12.4, 0], [3.6, -13, 1], [4.6, -12.2, 0], [0.6, -19, 1], [-6.4, -21, 1], [-5.4, -22, 0], [7.4, -24, 1], [1.8, -20, 0]]; let i = 1;
    for (const [x, z, l] of P) { const h = 1.55 + r() * 0.3, c = F(['#33424a', '#4a3a3c', '#3c4638', '#2f3a52'][Math.floor(r() * 4)]); mensch(f, x, z, h, c);
      if (l) { rohr(f, [[x + 0.24, h * 0.8, z + 0.02, 0.05], [x + 0.32, h * 0.62, z + 0.18, 0.045]], c, E.leute, 6); laterne(f, x + 0.34, h * 0.42, z + 0.24, 1.1, E.laterne); if (i < LICHT_N) w(x + 0.34, h * 0.5, z + 0.5, 1.0, i++); } }
    // a car of the elevated line lies across the road, one window still lit
    f.mit(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.16, 0.5, 0.2, 'YXZ')).setPosition(5.6, 0.5, -29), () => { kasten(f, 0, 0, 0, 3, 2.9, 13, F('#5d7a7c'), S.lack); kasten(f, 0, 0.75, 0, 3.04, 0.22, 13.04, F('#8a4038'), S.lack); for (let k = -5; k <= 5; k += 2) for (const s of [-1, 1]) kasten(f, 1.5 * s, 1.35, k, 0.05, 0.95, 1.35, k === 1 ? GLUT : F('#0a1216'), k === 1 ? E.gold : S.lack); kasten(f, 0, 1.2, 6.5, 0.8, 1.3, 0.05, F('#0a1216'), S.lack); });
    for (let k = 0; k < 46; k++) { const s = 0.15 + r() * r() * 1.1, x = (r() - 0.5) * 22, z = -6 - r() * 26; if (Math.abs(x) < 3 && z > -13) continue; f.mit(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r() * 0.9, r() * 6, r() * 0.9)).setPosition(x, s * 0.1, z), () => kasten(f, 0, -s / 3, 0, s * 1.5, s * 0.8, s, F(['#7c4438', '#6d6a68', '#58656a'][k % 3]), S.beton)); }
    const m = new THREE.Mesh(f.geometrie(), this.mat); m.frustumCulled = false; this.g.add(m);
    // glow round the lanterns
    const o = []; for (const q of L) if (q.w) o.push(new THREE.Vector3(q.x, q.y, q.z)); const hg = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)); hg.setAttribute('aO', new THREE.InstancedBufferAttribute(new Float32Array(o.flatMap((q) => q.toArray())), 3)); hg.instanceCount = o.length;
    const hm = new THREE.Mesh(hg, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec3 aO; varying vec2 vU; varying vec3 vP; void main() { vU = uv * 2.0 - 1.0; vP = aO; vec4 e = viewMatrix * vec4( aO, 1.0 ); e.xy += position.xy * 2.6; gl_Position = projectionMatrix * e; }', fragmentShader: `varying vec2 vU; ${KOPF} void main() { schnitt(); float d = length( vU ); gl_FragColor = vec4( vec3( 1.0, 0.55, 0.16 ) * ( 0.16 * smoothstep( 1.0, 0.95, d ) * ( 1.0 - d ) + 0.42 * pow( max( 1.0 - d, 0.0 ), 3.0 ) ), 1.0 ); }` })); hm.frustumCulled = false; this.g.parent.add(hm);
  }
  _regen() {
    const n = 900, r = lcg(5), a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = r(); const g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)); g.setAttribute('aZ', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; this.regen = g;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `attribute vec4 aZ; uniform float uZeit; varying vec3 vP; varying float vA; void main() { vec3 o = vec3( ( aZ.x - 0.5 ) * 16.0, 10.0 * fract( aZ.y - uZeit * ( 1.3 + 0.5 * aZ.w ) ), - 0.2 - 20.0 * aZ.z * aZ.z ); o.x += 0.12 * o.y; vec4 w = modelMatrix * vec4( o, 1.0 ); vP = w.xyz; vec4 e = viewMatrix * w; float l = 0.35 + 0.35 * aZ.w; e.xy += vec2( position.x * 0.012 * ( 1.0 + 0.12 * -e.z ) + 0.12 * position.y * l, position.y * l ); vA = ( 0.25 + 0.4 * aZ.w ) * ( 0.5 + 0.5 * sin( uv.y * 3.14 ) ); gl_Position = projectionMatrix * e; }`,
      fragmentShader: `varying float vA; ${KOPF} void main() { schnitt(); gl_FragColor = vec4( vec3( 0.42, 0.75, 0.78 ) + laternen( vec3( 0.0, 1.0, 0.0 ) ) * 0.8, vA ); }` })); m.frustumCulled = false; this.g.add(m);
  }
  // the houses of our street, by their buffers
  nimm(scene, muster) { this.haeuser.clear(); scene.traverse((o) => { if (o.isMesh && muster.test(o.name) && o.geometry.attributes.aStoff) { const m = new THREE.Mesh(o.geometry, this.mat); m.matrixAutoUpdate = false; o.updateWorldMatrix(true, false); m.matrix.copy(o.matrixWorld); this.haeuser.add(m); } }); return this.haeuser.children.length; }
  // schaut: the player is near enough, so she writes; k: camera (world)
  schritt(dt, k, schaut, blitze = true) {
    this.uhr += dt; this.u.uZeit.value = this.uhr; const u = this.u; u.uBlitz.value = Math.max(0, u.uBlitz.value - dt * 2.6); if ((this.blitzIn -= dt) < 0) { this.blitzIn = 7 + 9 * Math.random(); u.uBlitz.value = blitze ? 0.8 : 0.15; }
    if (schaut && this.fort < 1) this.fort = Math.min(1, this.fort + dt / 17); this.uText.value = this.fort >= 1 ? 2 : this.fort; if (this.fort >= 1) this.fertig = Math.min(1, this.fertig + dt / 1.6);
    const [hx, hz, ab] = this.schrift.ort(Math.min(this.fort, 0.9999)), z = this.fertig, zx = z > 0 ? 0.15 : hx + 0.3, zz = z > 0 ? -4.15 : hz - 0.8, f = dt > 0.3 ? 1 : 1 - Math.exp(-dt * 3.2), vx = this.kx; this.kx += (zx - this.kx) * f; this.kz += (zz - this.kz) * f;
    const n = this.kind.netz; n.position.set(this.kx, 0, this.kz); n.rotation.y = THREE.MathUtils.clamp((this.kx - vx) / Math.max(dt, 0.001) * 0.2, -0.4, 0.4); const b = _a.copy(k); this.g.worldToLocal(b); b.sub(n.position); const e = z * z * (3 - 2 * z), auf = Math.sin(this.uhr * 0.45) > 0.9 && schaut;   // now and then she looks up while she writes
    this.kind.schritt(this.uhr, 1 - e, z > 0 ? null : [hx - this.kx, hz - this.kz + (ab ? 0.02 : 0)], z > 0.2 || auf ? b.toArray() : null, Math.max(0, (z - 0.5) * 2));
  }
}

// the other Brooklyn as a whole city, for the big tear in Ground Zero: ruins to the horizon, lights of the survivors, and the elevated line that
// runs out of our world into this one. Its train comes on, wrecked and overgrown; one window is lit, and a child stands in it.
export class EchoStadt {
  constructor(ort, dreh) {
    const s = this.scene = new THREE.Scene(), mond = new THREE.Vector3(-0.13, 0.2, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), dreh).normalize(), L = Array.from({ length: LICHT_N }, () => new THREE.Vector4());
    this.u = { uZeit: { value: 0 }, uBlitz: { value: 0 }, uEbene: { value: new THREE.Vector4() }, uMond: { value: mond }, uL: { value: L }, uZurueck: { value: new THREE.Matrix4() } };
    this.mat = stoff(this.u); this.haeuser = new THREE.Group(); s.add(this.haeuser); const h = new THREE.Mesh(new THREE.SphereGeometry(200, 24, 16), himmel(this.u)); h.frustumCulled = false; h.renderOrder = -10; s.add(h);
    const g = this.g = new THREE.Group(); g.position.set(...ort); g.rotation.y = dreh; s.add(g); g.updateMatrixWorld(); this.u.uZurueck.value.copy(g.matrixWorld).invert();
    const b = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), boden(this.u)); b.position.y = 1.4; g.add(b); for (const m of [this.mat, b.material]) m.fragmentShader = m.fragmentShader.replace('d * 0.008', 'd * 0.0022').replace('0.00014 *', '0.000022 *');   // a whole city: clearer near, veiled far
    const f = new Form(), r = lcg(204), teal = ['#3c5356', '#4a4648', '#5a4a44', '#39474f'];
    // streets of broken houses on both sides, towers behind them; bricks in the usual size are too small to read here, so floors carry the drawing
    for (let i = 0; i < 74; i++) { const z = -26 - Math.pow(r(), 1.3) * 420, sei = r() < 0.5 ? -1 : 1, x = sei * (15 + r() * (26 - z * 0.42)), w = 11 + r() * 13, d = 11 + r() * 12, hh = (12 + r() * 26) * (r() < 0.16 ? 2.7 : 1), c = F(teal[i % 4]); if (Math.abs(x) < 11 + w / 2) continue;
      f.mit(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((r() - 0.5) * 0.1, (r() - 0.5) * 0.5, (r() - 0.5) * (r() < 0.2 ? 0.55 : 0.07))).setPosition(x, 1, z), () => { let y = 0; const n = 2 + Math.floor(r() * 3); for (let k = 0; k < n; k++) { const q = hh / n * (0.75 + r() * 0.5), e = 1 - k * 0.14 * r(); kasten(f, (r() - 0.5) * k * 1.6, y, 0, w * e, q, d * e, c, E.stoff); y += q; }
        for (let a = 0; a < 5; a++) kasten(f, (r() - 0.5) * w, y - 1.5, (r() - 0.5) * d, w * (0.1 + 0.2 * r()), 1.5 + r() * 6, d * 0.12, c, E.stoff);
        for (let y2 = 2.6; y2 < hh * 0.9; y2 += 3.4) for (let a = -w / 2 + 1.6; a < w / 2 - 1; a += 2.6) { const l = r(); if (l < 0.2) continue; kasten(f, a, y2, d / 2 + 0.03, 1.25, 1.8, 0.12, l > 0.955 ? GLUT : F('#0b1a20'), l > 0.955 ? E.gold : E.stoff); if (z > -160 && r() < 0.5) kasten(f, sei * -(w / 2 + 0.03), y2, a * d / w, 0.12, 1.8, 1.25, l > 0.94 ? GLUT : F('#0b1a20'), l > 0.94 ? E.gold : E.stoff); } }); }
    // the line through the middle: from the mouth of the tear into the depth
    const eisen = F('#2f6d70'), rost = F('#6b3b2c'); for (let z = 0; z > -420; z -= 14) { const fehlt = z < -118 && z > -150; for (const x of [-4.4, 4.4]) { kasten(f, x, 0, z - 7, 1.1, 21, 1.1, eisen, E.stoff); f.quad([x, 14, z - 6.4], [x, 21, z - 6.4], [x * 0.35, 21, z - 6.4], [x * 0.35, 20, z - 6.4], eisen, E.stoff, [0, 0, 1]); } if (!fehlt) { kasten(f, 0, 21, z - 7, 10.4, 1.2, 14.02, eisen, E.stoff); for (const x of [-5, 5]) kasten(f, x, 22.2, z - 7, 0.25, 1.3, 14.02, rost, E.stoff); for (const x of [-1.4, 1.4]) kasten(f, x, 22.2, z - 7, 0.2, 0.2, 14.02, F('#9ab0ac'), E.stoff); } else kasten(f, 1.5, 17, z - 5, 9, 1.1, 9, rost, E.stoff); }
    // people with lanterns under it
    for (let i = 0; i < 16; i++) { const x = (r() < 0.5 ? -1 : 1) * (5.6 + r() * 5), z = -9 - r() * 40; mensch(f, x, z, 1.7, F('#33424a')); if (i % 2) laterne(f, x + 0.4, 1.0, z + 0.2, 1.5, E.gold); }
    const m = new THREE.Mesh(f.geometrie(), this.mat); m.frustumCulled = false; g.add(m); m.position.y = 1.4;
    [[-7, -14], [7, -22], [-8, -34], [6, -44]].forEach(([x, z], i) => { const p = new THREE.Vector3(x, 3, z).applyMatrix4(g.matrixWorld); L[i].set(p.x, p.y, p.z, 2.6); });
    // the train
    const t = new Form(), lack = F('#7d8f8c'), moos = F('#2f5a34'); for (let k = 0; k < 4; k++) { const z = -k * 16.6; t.mit(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, k === 2 ? 0.05 : -0.02, k === 1 ? 0.07 : -0.03)).setPosition(0, 0.5, z), () => { kasten(t, 0, 0, -8, 3.1, 1.3, 16, lack, E.stoff); kasten(t, 0, 2.35, -8, 3.1, 0.75, 16, lack, E.stoff); kasten(t, 0, 0.55, -8, 3.14, 0.2, 16.02, rost, E.stoff); kasten(t, 0.35, 3.1, -9, 2.2, 0.28, 10, moos, E.stoff);
      for (let a = 0; a < 8; a++) { kasten(t, -1.5, 1.3, -0.5 - a * 2.14, 0.12, 1.05, 0.5, lack, E.stoff); kasten(t, 1.5, 1.3, -0.5 - a * 2.14, 0.12, 1.05, 0.5, lack, E.stoff); if (r() < 0.6) kasten(t, r() < 0.5 ? -1.58 : 1.58, 0.4 + r(), -1.5 - a * 2, 0.1, 1.2 + r() * 1.4, 0.5, moos, E.stoff); }
      if (!k) { kasten(t, 0, 1.3, -0.1, 3.1, 1.05, 0.12, F('#0b1a20'), E.stoff); kasten(t, 0.75, 1.32, 0.0, 1.15, 0.98, 0.08, GLUT, E.gold); kugel(t, 0.75, 1.92, 0.08, 0.17, 0.2, 0.1, F('#120d10'), E.stoff, 12); rohr(t, [[0.75, 1.76, 0.08, 0.06, 0.05], [0.75, 1.66, 0.08, 0.2, 0.06], [0.75, 1.32, 0.08, 0.24, 0.07]], F('#120d10'), E.stoff, 10); kasten(t, 0, -0.5, -0.1, 2.9, 0.5, 0.3, rost, E.stoff); } }); }
    this.zug = new THREE.Mesh(t.geometrie(), this.mat); this.zug.frustumCulled = false; this.zug.position.set(0, 23.9, -100); g.add(this.zug); this.uhr = 0; this.blitzIn = 4; this.regen = { instanceCount: 0 };
  }
  nimm() { return 0; }
  schritt(dt, k, schaut, blitze = true) { this.uhr += dt; this.u.uZeit.value = this.uhr; const u = this.u; u.uBlitz.value = Math.max(0, u.uBlitz.value - dt * 2.4); if ((this.blitzIn -= dt) < 0) { this.blitzIn = 5 + 8 * Math.random(); u.uBlitz.value = blitze ? 0.9 : 0.15; }
    const t = this.uhr % 64, a = Math.min(1, t / 24), e = 1 - (1 - a) * (1 - a); this.zug.position.z = t < 44 ? -118 + 106 * e : -12 - (t - 44) * (t - 44) * 0.9; }   // it comes to the edge of our world, waits, and rolls back into the dark
}
