// Leaves that the autumn wind drives through the streets (tageszeit.js: wind)
import * as THREE from 'three';
import { WIND } from './material.js';

const N = 700;
export class Windlaub {
  constructor(scene) {
    const g = new THREE.InstancedBufferGeometry(), z = new Float32Array(N * 4); let s = 11; for (let i = 0; i < N * 4; i++) z[i] = (s = (s * 16807) % 2147483647) / 2147483647;
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 0, 0, -0.55, 1, 0, 0, 0, 0, 0.55, 0, 0.22, 0], 3)); g.setIndex([0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4]); g.setAttribute('aZ', new THREE.InstancedBufferAttribute(z, 4)); g.instanceCount = N;
    this.u = { uWind: WIND, uWeg: { value: new THREE.Vector2() }, uStark: { value: 0 }, uLicht: { value: new THREE.Color(1, 1, 1) } };
    // the field of leaves repeats every 30 metres round the camera; the ground is taken to lie 1.7 m under the eye
    this.netz = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide, fog: false,
      vertexShader: `attribute vec4 aZ; uniform float uWind, uStark; uniform vec2 uWeg; varying vec3 vC; void main() { float t = uWind * ( 0.7 + aZ.w ), h = pow( aZ.y, 2.2 ) * 7.0 * ( 0.6 + 0.4 * sin( t * 0.9 + aZ.x * 20.0 ) ), W = 30.0;
        vec3 p = vec3( aZ.x * W + uWeg.x * ( 0.75 + 0.5 * aZ.w ), 0.0, aZ.z * W + uWeg.y * ( 0.75 + 0.5 * aZ.w ) ) + vec3( sin( t * 1.7 + aZ.z * 40.0 ), 0.0, cos( t * 1.3 + aZ.x * 40.0 ) ) * 0.8; vec2 k = cameraPosition.xz - W * 0.5; p.xz = k + mod( p.xz - k, W ); p.y = cameraPosition.y - 1.6 + h;
        vec3 q = position * ( 0.07 + 0.06 * aZ.w ) * step( aZ.x * 0.35 + aZ.w * 0.65, uStark ); float a = t * 5.0 + aZ.x * 30.0, b = t * 3.1 + aZ.z * 30.0; q.yz = mat2( cos( a ), sin( a ), -sin( a ), cos( a ) ) * q.yz; q.xz = mat2( cos( b ), sin( b ), -sin( b ), cos( b ) ) * q.xz;
        vC = ( aZ.w < 0.35 ? vec3( 0.62, 0.2, 0.04 ) : aZ.w < 0.7 ? vec3( 0.85, 0.42, 0.06 ) : vec3( 0.4, 0.1, 0.05 ) ) * ( 0.75 + 0.5 * abs( cos( a ) ) ); gl_Position = projectionMatrix * viewMatrix * vec4( p + q, 1.0 ); }`,
      fragmentShader: 'varying vec3 vC; uniform vec3 uLicht; void main() { gl_FragColor = vec4( vC * uLicht, 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    this.netz.name = 'windlaub'; this.netz.frustumCulled = false; this.netz.visible = false; scene.add(this.netz);
  }
  // boe: the wind as wolkendampf.js turns it; licht: how bright the day is
  schritt(dt, wind, boe, licht, stufe) { const st = Math.max(0, (wind - 0.3) / 0.7); this.netz.visible = st > 0.02 && stufe !== 'kartoffel'; this.netz.geometry.instanceCount = stufe === 'hoch' ? N : 320; this.u.uStark.value = st; this.u.uWeg.value.x = (this.u.uWeg.value.x + boe.x * dt * (2 + 7 * st)) % 8800; this.u.uWeg.value.y = (this.u.uWeg.value.y + boe.y * dt * (2 + 7 * st)) % 8800; this.u.uLicht.value.copy(licht); }
}
