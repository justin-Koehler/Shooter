// A small tear in reality, close enough to touch (doku/artbible.md, section 11): the drawn world is ripped open like paper. From outside
// in: a sketched line that missed, the white core of the torn paper, a burning gold edge, then a second sheet of reality set back a little,
// and behind it deep violet with stars that slide against each other. Splinters of the wall float before it. One quad and one instanced mesh.
import * as THREE from 'three';
import { zufall as rng } from './zufall.js';

const LAERM = `float h2( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * .1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float n2( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + vec2( 1, 1 ) ), f.x ), f.y ); }
float w2( vec2 p ) { return n2( p ) * 0.55 + n2( p * 2.3 + 7.0 ) * 0.3 + n2( p * 5.1 + 3.0 ) * 0.15; }
// jagged outline in straight pieces: half width of the tear at height y on side s
float ecke( float y, float n, float s ) { float i = floor( y * n ), f = fract( y * n ); return mix( h2( vec2( i, s ) ), h2( vec2( i + 1.0, s ) ), f ); }
float zack( vec2 p, float s ) { float y = p.y, b = pow( max( 1.0 - y * y, 0.0 ), 0.8 ); float z = fract( y * 2.7 + s * 0.37 );
  return b * ( 0.13 + 0.2 * ecke( y + 3.0, 2.3, s ) + 0.42 * min( z / 0.82, ( 1.0 - z ) / 0.18 ) * h2( vec2( floor( y * 2.7 + s * 0.37 ), s + 3.0 ) ) + 0.07 * ecke( y + 3.0, 11.0, s + 5.0 ) ) - 0.015; }
float mitte( float y ) { return 0.34 * ( ecke( y + 5.0, 2.2, 21.0 ) - 0.5 ) + 0.16 * y; }
float tief( vec2 p, float s ) { float x = p.x - mitte( p.y ); return min( zack( p, s ) - x, zack( p, s + 11.0 ) + x ); }   // > 0 inside
`;
export class Papierriss {
  constructor(breit = 3.4, hoch = 4.4) {
    const g = this.netz = new THREE.Group(), u = this.u = { uZeit: { value: 0 }, uKraft: { value: 1 } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(breit, hoch), new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: u,
      vertexShader: 'varying vec2 vP; varying vec3 vB; void main() { vP = uv * 2.0 - 1.0; vec4 w = modelMatrix * vec4( position, 1.0 ); mat3 r = mat3( modelMatrix ); vB = transpose( r ) * ( w.xyz - cameraPosition ); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform float uZeit, uKraft; varying vec2 vP; varying vec3 vB; ${LAERM}
void main() {
  float takt = floor( uZeit * 5.0 ); vec2 p = vP * 1.06, e = vec2( ${(breit / 2).toFixed(2)}, ${(hoch / 2).toFixed(2)} ); vec3 b = normalize( vB ); vec2 s = b.xy / max( abs( b.z ), 0.3 ) / e;
  float faser = ( n2( vP * vec2( 40.0, 55.0 ) ) - 0.5 ) * 0.022, d = tief( p, 1.0 ) + faser * 0.5, a = 1.0; vec3 c;
  float papier = 0.012 + 0.11 * smoothstep( 0.3, 0.75, n2( vP * vec2( 5.0, 7.0 ) + 3.0 ) ) + 0.02 * n2( vP * 22.0 );
  if ( d < - papier + faser * 1.5 ) {   // outside: strokes that overshot, colour plates out of register
    float o1 = abs( tief( p + 0.012 * vec2( h2( vec2( takt, 1.0 ) ) - 0.5, h2( vec2( takt, 2.0 ) ) - 0.5 ), 1.0 ) + 0.16 ), o2 = tief( p + vec2( 0.045, 0.02 ), 1.0 ), o3 = tief( p - vec2( 0.045, 0.02 ), 1.0 ), stueck = n2( vP * 2.6 + 11.0 );
    float strich = smoothstep( 0.009, 0.003, o1 ) * step( 0.42, n2( vP * 5.0 + takt * 0.37 ) );
    if ( strich > 0.3 ) { c = vec3( 0.06, 0.035, 0.12 ); a = 0.85; }
    else if ( o2 > - papier && stueck > 0.5 ) { c = vec3( 0.88, 0.07, 0.42 ); a = 0.8; } else if ( o3 > - papier && stueck < 0.42 ) { c = vec3( 0.05, 0.72, 0.6 ); a = 0.8; } else discard;
  } else if ( d < 0.0 ) c = vec3( 0.95, 0.86, 0.7 ) * ( 0.62 + 0.45 * n2( vP * vec2( 60.0, 24.0 ) ) ) * mix( 1.15, 0.8, smoothstep( -0.06, 0.0, d ) );   // torn paper
  else if ( d < 0.034 ) c = mix( vec3( 1.7, 0.62, 0.06 ), vec3( 2.6, 1.5, 0.35 ), smoothstep( 0.0, 0.03, d ) );
  else {
    vec2 q = p + s * 0.16; float d2 = tief( q * 1.12, 3.0 );   // the second sheet, a hand's breadth behind
    if ( d2 < 0.0 && d < 0.2 ) { float h = smoothstep( 0.36, 0.5, abs( fract( ( q.x * 13.0 + q.y * 17.0 ) ) - 0.5 ) ) * 0.55; c = mix( vec3( 0.34, 0.1, 0.62 ), vec3( 0.09, 0.03, 0.2 ), h + 0.4 * smoothstep( 0.05, 0.0, d - 0.022 ) ); }
    else if ( d2 < 0.018 ) c = vec3( 1.9, 0.42, 1.25 );
    else {
      vec2 q1 = p + s * 0.55, q2 = p + s * 1.3; float n = w2( q1 * 2.2 + vec2( 0.03, -0.05 ) * uZeit ), m = w2( q2 * 1.7 + 9.0 - vec2( 0.02, 0.03 ) * uZeit );
      c = mix( vec3( 0.012, 0.006, 0.05 ), vec3( 0.2, 0.03, 0.52 ), smoothstep( 0.4, 0.62, n ) ); c = mix( c, vec3( 0.95, 0.12, 0.62 ), smoothstep( 0.58, 0.66, n ) * 0.7 * smoothstep( 0.35, 0.6, m ) );
      vec2 z = q2 * vec2( 11.0, 14.0 ), i = floor( z ), f = fract( z ) - 0.5; float st = step( 0.8, h2( i ) ) * smoothstep( 0.16, 0.04, min( abs( f.x ) + abs( f.y ) * 0.35, abs( f.y ) + abs( f.x ) * 0.35 ) ); c += vec3( 1.8, 1.55, 2.2 ) * st;   // drawn stars
      vec2 t = q1 * 3.2; float g1 = min( abs( fract( t.x + t.y * 0.5 ) - 0.5 ), abs( fract( t.y - t.x * 0.5 ) - 0.5 ) ); c = mix( c, vec3( 0.42, 0.62, 1.1 ), smoothstep( 0.022, 0.008, g1 ) * 0.4 );   // construction lines of another space
    }
  }
  gl_FragColor = vec4( c * ( d > 0.0 ? 1.0 + 0.25 * sin( uZeit * 2.1 ) * uKraft : 1.0 ), a );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` })); m.renderOrder = 3; g.add(m); this.blatt = m;
    // splinters: flat pieces of painted wall, their backs are bare paper
    const n = 34, r = rng(77), form = new THREE.CylinderGeometry(1, 0.92, 0.22, 5, 1).rotateX(Math.PI / 2).toNonIndexed(); form.computeVertexNormals(); { const N = form.attributes.normal, C = []; for (let i = 0; i < N.count; i++) C.push(...(N.getZ(i) < -0.5 ? [1.35, 1.2, 0.95] : N.getZ(i) > 0.5 ? [1, 1, 1] : [1.9, 1.3, 0.55])); form.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); }
    const st = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true }), f = this.splitter = new THREE.InstancedMesh(form, st, n), F = [0xb4472f, 0x9c3a30, 0xd9c3a0, 0x1f6a6c, 0xc25a3a]; f.frustumCulled = false; f.castShadow = false; this.lage = [];
    for (let i = 0; i < n; i++) { const w = r() * 6.283, q = 0.55 + 0.75 * r(), k = i < 8 ? 0.13 + 0.12 * r() : 0.03 + 0.06 * r(); this.lage.push({ p: [Math.cos(w) * q * breit * 0.42, Math.sin(w) * q * hoch * 0.44 + 0.3, 0.15 + 1.5 * r() * r()], k: [k * (0.7 + 0.6 * r()), k, k * 0.6], ph: r() * 6.28, d: [r() - 0.5, r() - 0.5, r() - 0.5] }); f.setColorAt(i, _c.set(F[i % 5])); }
    g.add(f);
  }
  schritt(t) {
    this.u.uZeit.value = t; const f = this.splitter;
    this.lage.forEach((l, i) => { _e.set(l.ph + t * 0.35 * l.d[0], l.ph * 2 + t * 0.4 * l.d[1], t * 0.3 * l.d[2]); f.setMatrixAt(i, _m.compose(_p.set(l.p[0] + 0.05 * Math.sin(t * 0.5 + l.ph), l.p[1] + 0.09 * Math.sin(t * 0.7 + l.ph), l.p[2]), _q.setFromEuler(_e), _s.set(...l.k))); }); f.instanceMatrix.needsUpdate = true;
  }
}
const _c = new THREE.Color(), _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3();
