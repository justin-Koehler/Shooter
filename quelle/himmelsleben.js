// What moves in the painted sky besides clouds and rift: flocks of birds between the houses, two helicopters with search
// lights, two aircraft with vapour trails, newspapers sucked up towards the rift. All of it is worked out in the vertex
// shader from the time, so nothing is updated per piece; five draw calls together.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { zufall as rng } from './zufall.js';

const FARBE_F = 'uniform vec3 uFarbe, uLuft; varying float vD; varying float vH; void main() { gl_FragColor = vec4( mix( uFarbe * vH, uLuft, vD ), 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
const inst = (pos, idx, zahl, attr) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (idx) g.setIndex(idx); for (const n in attr) g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(attr[n]), 4)); g.instanceCount = zahl; return g; };

export class Himmelsleben {
  // mitte: what the flocks circle over; riss: direction of the rift
  constructor(scene, { mitte = [0, 0, 0], riss = new THREE.Vector3(0.12, 0.54, -0.83), luft } = {}) {
    const g = this.gruppe = new THREE.Group(), r = rng(77), uZeit = this.uZeit = { value: 0 }, uLuft = { value: luft }; g.name = 'himmelsleben'; scene.add(g);
    const setz = (geo, vs, fs, u, mehr = {}) => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { uZeit, uLuft, uMitte: { value: new THREE.Vector3(...mitte) }, uRiss: { value: riss }, ...u }, vertexShader: vs, fragmentShader: fs, side: THREE.DoubleSide, fog: false, ...mehr })); m.frustumCulled = false; g.add(m); return m; };
    // birds: aA flock circle (x, z, radius, height), aB place in the flock and phase
    const A = [], B = []; let n = 0;
    for (const [x, z, rad, h, zahl, v] of [[-4, -22, 34, 27, 11, 0.16], [30, 30, 48, 36, 9, -0.12], [70, -40, 70, 24, 12, 0.09], [-30, 40, 55, 44, 8, 0.1]]) for (let i = 0; i < zahl; i++, n++) { A.push(x, z, rad, h); B.push(((i + 1) >> 1) * (i % 2 ? 1 : -1) * (1.5 + r()) + r(), -((i + 1) >> 1) * (1.4 + 0.6 * r()), r() * 3 - 1.5, v + Math.sign(v) * 0.0001 * i); }
    setz(inst([-0.75, 0, 0.12, -0.36, 0, -0.16, -0.05, 0, 0.12, 0.75, 0, 0.12, 0.05, 0, 0.12, 0.36, 0, -0.16, -0.07, 0, 0.3, 0.07, 0, 0.3, 0, 0, -0.38, 0, 0, 0.12, -0.36, 0, -0.16, 0, 0, -0.14, 0, 0, 0.12, 0.36, 0, -0.16, 0, 0, -0.14], null, n, { aA: A, aB: B }), `
attribute vec4 aA, aB; uniform float uZeit; uniform vec3 uMitte; varying float vD, vH;
void main() {
  float s = sign( aB.w ), w = uZeit * aB.w * 1.0 + aA.x + aB.y * s * 0.9 / aA.z, rad = aA.z + aB.x + 6.0 * sin( w * 2.0 + aA.y );
  vec3 m = uMitte + vec3( aA.x + cos( w ) * rad, aA.w + aB.z + 4.0 * sin( w * 3.0 ), aA.y + sin( w ) * rad );
  float t = uZeit * ( 7.0 + fract( aB.x ) * 2.0 ) + aB.x * 5.0, gleiten = smoothstep( -0.2, 0.5, sin( uZeit * 0.5 + aB.x ) ), f = sin( t ) * mix( 0.12, 0.75, gleiten ) + 0.12;
  vec3 p = position * 0.75; p.y += abs( position.x ) * f * 0.8; vec2 v = vec2( -sin( w ), cos( w ) ) * s, q = vec2( -v.y, v.x );   // fly along the circle, lean into it
  p.y += p.x * 0.35 * s; vec3 o = m + vec3( q.x * p.x - v.x * p.z, p.y, q.y * p.x - v.y * p.z );
  vH = 0.8 + 0.6 * step( 0.3, abs( position.x ) ); vec4 e = viewMatrix * vec4( o, 1.0 ); vD = smoothstep( 40.0, 220.0, -e.z ) * 0.6; gl_Position = projectionMatrix * e;
}`, FARBE_F, { uFarbe: { value: new THREE.Color(0x2e2a55) } });
    // helicopters: body, tail, skids; the rotor blades turn in the shader (aRotor 1 main, 2 tail)
    const k = (w, h, d, x, y, z, rot = 0) => { const b = new THREE.BoxGeometry(w, h, d).toNonIndexed(); b.translate(x, y, z); b.deleteAttribute('uv'); b.setAttribute('aRotor', new THREE.Float32BufferAttribute(new Float32Array(36).fill(rot), 1)); return b; };
    const ei = new THREE.SphereGeometry(1, 10, 7).toNonIndexed(); ei.scale(1.1, 1.2, 2); ei.deleteAttribute('uv'); ei.setAttribute('aRotor', new THREE.Float32BufferAttribute(new Float32Array(ei.attributes.position.count), 1));
    const h = mergeGeometries([ei, k(0.35, 0.4, 4.4, 0, 0.35, 3.4), k(0.12, 1.5, 0.8, 0, 0.9, 5.5), k(0.1, 0.1, 3, -0.9, -1.5, 0), k(0.1, 0.1, 3, 0.9, -1.5, 0), k(0.25, 0.5, 0.25, 0, 1.4, 0), k(9, 0.06, 0.35, 0, 1.75, 0, 1), k(0.35, 0.06, 9, 0, 1.75, 0, 1), k(0.06, 1.5, 0.16, 0.25, 0.9, 5.6, 2)]);
    const hg = new THREE.InstancedBufferGeometry(); for (const a in h.attributes) hg.setAttribute(a, h.attributes[a]);
    const bahn = [150, -170, 60, 62, -40, -290, 95, 78], art = [0.045, 0, 0, 0, -0.03, 2, 0, 0];   // centre x, z, radius, height; pace, phase
    hg.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(bahn), 4)); hg.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(art), 4)); hg.instanceCount = 2;
    const FLUG = 'attribute vec4 aA, aB; uniform float uZeit; uniform vec3 uMitte; varying float vD, vH;\nvec3 ort( out vec2 v ) { float w = uZeit * aB.x + aB.y, s = sign( aB.x ); v = vec2( -sin( w ), cos( w ) ) * s; return uMitte + vec3( aA.x + cos( w ) * aA.z, aA.w + 5.0 * sin( w * 3.0 ), aA.y + sin( w ) * aA.z * 0.6 ); }\n';
    setz(hg, `${FLUG} attribute float aRotor;
void main() { vec2 v; vec3 m = ort( v ), p = position; float w = uZeit * 31.0, c = cos( w ), s = sin( w );
  if ( aRotor > 1.5 ) { p.yz -= vec2( 0.9, 5.6 ); p.yz = mat2( c, s, -s, c ) * p.yz + vec2( 0.9, 5.6 ); } else if ( aRotor > 0.5 ) p.xz = mat2( c, s, -s, c ) * p.xz;
  vec2 q = vec2( -v.y, v.x ); vH = 0.75 + 0.5 * step( 0.4, normal.y ); vec4 e = viewMatrix * vec4( m + vec3( q.x * p.x - v.x * p.z, p.y, q.y * p.x - v.y * p.z ), 1.0 ); vD = smoothstep( 80.0, 420.0, -e.z ) * 0.55; gl_Position = projectionMatrix * e; }`, FARBE_F, { uFarbe: { value: new THREE.Color(0x263a5e) } });
    // their search lights sweep the streets
    const kg = new THREE.CylinderGeometry(0.4, 7, 60, 14, 1, true); kg.translate(0, -30, 0); const lg = new THREE.InstancedBufferGeometry(); lg.setAttribute('position', kg.attributes.position); lg.setIndex(kg.index); lg.setAttribute('aA', hg.attributes.aA); lg.setAttribute('aB', hg.attributes.aB); lg.instanceCount = 2;
    setz(lg, `${FLUG} varying float vL; void main() { vec2 v; vec3 m = ort( v ), p = position; vL = -position.y / 60.0; p.x += p.y * 0.35 * sin( uZeit * 0.37 + aB.y ); p.z += p.y * 0.3 * cos( uZeit * 0.29 ); vD = vH = 0.0; gl_Position = projectionMatrix * viewMatrix * vec4( m + p, 1.0 ); }`,
      'varying float vL; void main() { gl_FragColor = vec4( 1.0, 0.93, 0.72, 0.2 * ( 1.0 - vL ) * ( 1.0 - vL ) );\n#include <colorspace_fragment>\n}', {}, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    // two aircraft: a thin trail across the sky dome that widens and dissolves behind a tiny body. aA: start azimuth, height, course, pace
    const tp = [], ti = []; for (let i = 0; i <= 24; i++) { tp.push(i / 24, -1, 0, i / 24, 1, 0); if (i) { const j = i * 2; ti.push(j - 2, j - 1, j, j, j - 1, j + 1); } }
    const spur = setz(inst(tp, ti, 2, { aA: [2.2, 0.72, 0.5, 0.0045, 4.4, 0.5, -0.35, 0.0036] }), `
attribute vec4 aA; uniform float uZeit; varying vec2 vS;
void main() { float l = fract( uZeit * aA.w + aA.x * 0.17 ) * 2.6 - 1.0, s = l - position.x * 0.55; vS = vec2( position.x, position.y );
  float az = aA.x + s, el = aA.y + s * aA.z * 0.4; vec3 d = vec3( cos( el ) * sin( az ), sin( el ), cos( el ) * cos( az ) );
  float b = position.x < 0.02 ? 0.0016 : 0.0009 + 0.006 * position.x; d.y += position.y * b; gl_Position = projectionMatrix * vec4( mat3( viewMatrix ) * d * 90.0, 1.0 ); gl_Position.z = gl_Position.w * 0.999999; }`,
      'uniform vec3 uFarbe; varying vec2 vS; void main() { float a = smoothstep( 1.0, 0.2, vS.x ) * smoothstep( 1.0, 0.3, abs( vS.y ) + 0.5 * vS.x * sin( vS.x * 70.0 ) * 0.4 ); gl_FragColor = vec4( uFarbe * ( vS.x < 0.025 ? 1.5 : 1.0 ), a * 0.6 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', { uFarbe: { value: new THREE.Color(1.5, 1.3, 1.1) } }, { transparent: true, depthWrite: false }); spur.renderOrder = -9.7;
    // newspapers and sheets: rise from the street in a slow spiral, faster the higher they are
    const P = [], Q = []; for (let i = 0; i < 18; i++) { P.push((r() - 0.5) * 16, 24 - r() * 78, r(), 0.016 + 0.012 * r()); Q.push(r() * 6.28, 0.8 + r() * 2.4, 0.22 + 0.16 * r(), r()); }
    setz(inst([-1, 0, -0.7, 0, 0.25, -0.7, 0, 0.25, 0.7, -1, 0, 0.7, 1, 0, -0.7, 1, 0, 0.7], [0, 1, 2, 0, 2, 3, 1, 4, 5, 1, 5, 2], 18, { aA: P, aB: Q }), `
attribute vec4 aA, aB; uniform float uZeit; uniform vec3 uMitte, uRiss; varying float vD, vH;
void main() { float t = fract( uZeit * aA.w + aA.z ), h = t * t * 58.0, w = uZeit * 0.7 + aB.x + t * 9.0; vec3 a = normalize( vec3( sin( aB.x ), 1.4, cos( aB.x ) ) ); float d = uZeit * ( 1.0 + aB.w ) + aB.x, c = cos( d ), s = sin( d );
  vec3 p = position * aB.z; p.y *= 1.0 + 0.8 * sin( uZeit * 6.0 + aB.x ); p = p * c + cross( a, p ) * s + a * dot( a, p ) * ( 1.0 - c );
  p *= smoothstep( 0.0, 0.04, t ) * smoothstep( 1.0, 0.85, t ); vec3 o = uMitte + vec3( aA.x + cos( w ) * aB.y * ( 0.5 + t ), 0.1 + h, aA.y + sin( w ) * aB.y ) + vec3( uRiss.x, 0.0, uRiss.z ) * h * 1.1;
  vH = 0.75 + 0.35 * sin( d + aB.x ); vec4 e = viewMatrix * vec4( o + p, 1.0 ); vD = smoothstep( 40.0, 160.0, -e.z ) * 0.4; gl_Position = projectionMatrix * e; }`, FARBE_F, { uFarbe: { value: new THREE.Color(0.95, 0.88, 0.74) } }).name = 'zeitungen';
  }
  // riss: how open the rift is; without it the papers stay down
  schritt(dt, an, riss) { this.gruppe.visible = an; this.uZeit.value += dt; this.gruppe.getObjectByName('zeitungen').visible = riss > 0.6; }
}
