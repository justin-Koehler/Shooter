// A wall the rift pushes into a room: a second, shifted version of the masonry that breaks out of the floor in jagged pieces,
// gold light in its fractures, a teal echo of itself standing a little off, loose chips circling it and golden cracks under it.
// Three draw calls, everything moves in the vertex shader. The caller owns the collision box and only says whether the wall stands.
import * as THREE from 'three';
import { flaechenrisse } from './goldriss.js';
import { zufall } from './zufall.js';

const VERT = `
uniform float uZeit, uAuf; uniform vec3 uVersatz; attribute vec3 aMitte, aZahl; attribute float aArt;
varying vec3 vP; varying vec3 vN; varying float vArt, vZ, vK;
vec3 dreh( vec3 v, vec3 a, float w ) { return v * cos( w ) + cross( a, v ) * sin( w ) + a * dot( a, v ) * ( 1.0 - cos( w ) ); }
void main() {
  float lose = step( 1.5, aArt ), k = clamp( uAuf * 1.7 - aZahl.y * 0.7, 0.0, 1.0 ), e = 1.0 - pow( 1.0 - k, 3.0 );   // low pieces first
  vec3 achse = normalize( vec3( sin( aZahl.x * 37.0 ), cos( aZahl.x * 53.0 ), sin( aZahl.x * 19.0 ) ) );
  float w = lose * uZeit * ( 0.4 + aZahl.x ) + ( 1.0 - e ) * ( 2.0 + 4.0 * aZahl.x ) + 0.025 * sin( uZeit * 1.3 + aZahl.x * 40.0 );
  vec3 m = aMitte; m.y = mix( -0.1, m.y, e ) + lose * 0.14 * sin( uZeit * 0.9 + aZahl.x * 30.0 );
  m.z += aZahl.z + 0.035 * sin( uZeit * 1.1 + aZahl.x * 25.0 ) + ( 1.0 - e ) * ( aZahl.x - 0.5 ) * 1.2;
  vec3 p = m + dreh( position - aMitte, achse, w ) * ( 0.25 + 0.75 * e ) * step( 0.001, k ) + uVersatz;
  vP = position; vN = dreh( normal, achse, w ); vArt = aArt; vZ = aZahl.x; vK = k;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
}`;
// the face is the hall's own ashlar, painted from the wall's coordinates so the courses run through the pieces
const STEIN = `
uniform float uZeit; varying vec3 vP; varying vec3 vN; varying float vArt, vZ, vK;
float h2( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * .1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
void main() {
  vec3 n = normalize( vN ); float licht = 0.62 + 0.38 * max( dot( n, normalize( vec3( 0.35, 0.8, 0.5 ) ) ), 0.0 ) + 0.12 * abs( n.z );
  float puls = 0.85 + 0.15 * sin( uZeit * 2.2 - vP.y * 4.0 + vZ * 6.0 ); vec3 c;
  if ( vArt > 0.5 && vArt < 1.5 ) c = mix( vec3( 0.5, 0.13, 0.004 ), vec3( 1.5, 0.7, 0.05 ), puls * ( 0.45 + 0.55 * h2( floor( vP.xy * 3.0 ) ) ) );   // broken sides glow
  else {
    float zwei = step( 0.68, vZ );   // some pieces come from the other version: courses out of step, petrol stone, gold in its joints
    vec2 q = vec2( vP.x / 0.56 + 0.5 * mod( floor( vP.y / 0.3 ), 2.0 ), vP.y / 0.3 ) + zwei * vec2( 0.27, 0.45 ), f = fract( q ); float s = h2( floor( q ) );
    float fuge = step( 0.035, f.x ) * step( 0.07, f.y ), strich = h2( floor( vec2( vP.x * 9.0 + vP.y * 23.0, vP.y * 34.0 ) ) );
    c = mix( vec3( 0.48, 0.3, 0.17 ), vec3( 0.66, 0.44, 0.25 ), s ) * ( 0.93 + 0.14 * strich ) * ( 0.88 + 0.24 * smoothstep( 0.2, 0.9, f.y ) );
    c = mix( c, vec3( 0.018, 0.09, 0.095 ) * ( 0.8 + 0.6 * s ), zwei );
    c = mix( mix( vec3( 0.13, 0.1, 0.12 ), vec3( 0.75, 0.36, 0.03 ) * puls, zwei ), c, fuge ) * licht;
    c = mix( c, vec3( 0.05, 0.12, 0.16 ), smoothstep( 0.9, 0.0, vP.y ) * 0.45 );   // cool shadow at the foot
    c += vec3( 1.6, 0.9, 0.2 ) * ( 1.0 - vK );   // still hot while it assembles
  }
  gl_FragColor = vec4( c, 1.0 );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
// the other version of the same wall: only its drawing, in petrol light, showing and fading
const ECHO = `
uniform float uZeit, uAuf; varying vec3 vP; varying vec3 vN; varying float vArt, vZ, vK;
void main() {
  if ( vArt > 1.5 ) discard;
  float zeile = step( 0.82, fract( vP.y * 9.0 - uZeit * 0.6 ) ), kante = step( 0.5, vArt );
  float da = smoothstep( 0.1, 0.7, 0.5 + 0.5 * sin( uZeit * 0.9 + vP.x * 0.7 ) );
  gl_FragColor = vec4( vec3( 0.06, 0.45, 0.45 ) * ( 0.22 + 0.7 * zeile + 0.7 * kante ) * da * uAuf * vK, 1.0 );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// pieces on a jittered grid share their corners, so they fit like broken masonry; loose chips float around them
function form(w, h, d, seed) {
  const r = zufall(seed), sp = Math.max(2, Math.round(w / 0.55)), ze = 4;
  const P = Array.from({ length: ze + 1 }, (_, j) => Array.from({ length: sp + 1 }, (_, i) => [
    -w / 2 + w * (i + (i % sp ? (r() - 0.5) * 0.7 : 0)) / sp, h * (j + (j % ze ? (r() - 0.5) * 0.7 : 0)) / ze]));
  const pos = [], norm = [], mitte = [], zahl = [], art = [];
  const teil = (E, dicke, a, hoch, vor) => {
    const mx = E.reduce((s, p) => s + p[0], 0) / E.length, my = E.reduce((s, p) => s + p[1], 0) / E.length, z = r(), t = dicke / 2;
    const nah = a === 2 ? 0 : Math.max(0, 1 - Math.abs(mx - (my / h - 0.5) * w * 0.35) / (w * 0.28)), k = 0.95 - 0.13 * nah;   // open along one slanting break
    const luecke = E.map(([x, y]) => [mx + (x - mx) * k, my + (y - my) * k]);
    const ecke = (p, n, m, k) => { pos.push(...p); norm.push(...n); mitte.push(mx, my, m); zahl.push(z, hoch, vor); art.push(k); };
    const zz = a === 2 ? (z < 0.5 ? -1 : 1) * (d / 2 + 0.12 + r() * 0.35) : 0, face = a === 2 ? 2 : 0, seite = a === 2 ? 2 : 1;
    for (const s of [1, -1]) for (let i = 1; i + 1 < luecke.length; i++) for (const p of s > 0 ? [luecke[0], luecke[i], luecke[i + 1]] : [luecke[0], luecke[i + 1], luecke[i]]) ecke([p[0], p[1], zz + s * t], [0, 0, s], zz, face);
    luecke.forEach((p, i) => { const q = luecke[(i + 1) % luecke.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, n = [(q[1] - p[1]) / l, (p[0] - q[0]) / l, 0];
      for (const [e, s] of [[p, -1], [q, -1], [q, 1], [p, -1], [q, 1], [p, 1]]) ecke([e[0], e[1], zz + s * t], n, zz, seite); });
  };
  for (let j = 0; j < ze; j++) for (let i = 0; i < sp; i++) teil([P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]], d * (0.75 + 0.25 * r()), 0, j / ze, (r() - 0.5) * 0.16);
  for (let i = 0; i < Math.round(w * 4); i++) {
    const x = (r() - 0.5) * (w + 0.5), y = 0.3 + r() * (h + 0.4), g = 0.03 + 0.07 * r() * r(), a0 = r() * 6.3;
    teil([0, 1, 2].map((k) => [x + Math.cos(a0 + k * 2.1) * g * (0.7 + r()), y + Math.sin(a0 + k * 2.1) * g * (0.7 + r())]), g, 2, r(), 0);
  }
  const G = new THREE.BufferGeometry();
  for (const [n, a, k] of [['position', pos, 3], ['normal', norm, 3], ['aMitte', mitte, 3], ['aZahl', zahl, 3], ['aArt', art, 1]]) G.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
  return G;
}

// w × h × d metres, standing on y = 0 of the returned group, the face towards +z. schritt(dt, steht) every frame.
export function risswand(w, h, d, seed = 3) {
  const netz = new THREE.Group(), geo = form(w, h, d, seed), uZeit = { value: seed }, uAuf = { value: 0 };
  const stoff = (frag, versatz, extra) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms: { uZeit, uAuf, uVersatz: { value: new THREE.Vector3(...versatz) } }, ...extra });
  const stein = new THREE.Mesh(geo, stoff(STEIN, [0, 0, 0]));
  const echo = new THREE.Mesh(geo, stoff(ECHO, [0.3, 0.17, -0.14], { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  stein.frustumCulled = echo.frustumCulled = false; echo.renderOrder = 4;
  // the cracks in the floor stay while the wall is away: they say where it will come up
  const boden = flaechenrisse([-1, 1].map((s) => ({ x: s * w * 0.24, y: 0, z: 0, normal: [0, 1, 0], r: w * 0.36, seed: seed + s })));
  netz.add(stein, echo, boden);
  return { netz, steht: false, schritt(dt, steht) {   // .steht is what rissklang.js listens to
    this.steht = steht;
    uZeit.value += dt; uAuf.value = Math.max(0, Math.min(1, uAuf.value + (steht ? dt / 0.4 : -dt / 0.25)));
    stein.visible = echo.visible = uAuf.value > 0;
  } };
}
