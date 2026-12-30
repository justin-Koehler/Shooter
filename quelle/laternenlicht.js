// The street lamps of the big city at dusk and night: a painted pool of light on the ground and a halo round the head.
// One draw call for all lamps; faded in by himmel (FERN.nacht), nothing to draw by day.
import * as THREE from 'three';
import { FERN } from './material.js';

export class Laternenlicht {
  // lampen: [{ x, y, z, a }] of stadtplan.js, the head hangs a metre in front of the post
  constructor(scene, lampen) {
    const o = []; for (const l of lampen) { const x = l.x + Math.sin(l.a) * 1.2, z = l.z + Math.cos(l.a) * 1.2; o.push(x, l.y, z, 0, x, l.y, z, 1); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aOrt', new THREE.InstancedBufferAttribute(new Float32Array(o), 4)); g.instanceCount = o.length / 4;
    this.netz = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uNacht: FERN.nacht }, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
      vertexShader: `attribute vec4 aOrt; varying vec3 vE; varying float vD; void main() { vec4 v; if ( aOrt.w < 0.5 ) v = viewMatrix * vec4( aOrt.xyz + vec3( position.x * 5.6, 0.05, position.y * 5.6 ), 1.0 ); else { v = viewMatrix * vec4( aOrt.x, aOrt.y + 4.5, aOrt.z, 1.0 ); v.xy += position.xy * 0.95; }
        vE = vec3( position.xy, aOrt.w ); vD = smoothstep( 190.0, 90.0, -v.z ); gl_Position = vD > 0.0 ? projectionMatrix * v : vec4( 0.0, 0.0, -2.0, 1.0 ); }`,
      fragmentShader: `uniform float uNacht; varying vec3 vE; varying float vD; void main() { float d = length( vE.xy ), w = atan( vE.y, vE.x ), r = d + 0.03 * sin( w * 5.0 ) + 0.02 * sin( w * 11.0 + 1.0 );
        float a = vE.z < 0.5 ? 0.34 * smoothstep( 1.0, 0.78, r ) + 0.3 * smoothstep( 0.66, 0.5, r ) + 0.3 * smoothstep( 0.4, 0.0, r ) : 0.9 * pow( max( 0.0, 1.0 - d ), 2.4 ); if ( a * uNacht < 0.004 ) discard;
        gl_FragColor = vec4( mix( vec3( 1.0, 0.46, 0.14 ), vec3( 1.0, 0.7, 0.34 ), smoothstep( 0.9, 0.2, d ) ) * a * uNacht * vD * ( vE.z < 0.5 ? 0.2 : 0.9 ), 1.0 ); }` }));
    this.netz.name = 'laternenlicht'; this.netz.frustumCulled = false; this.netz.renderOrder = 3; scene.add(this.netz);
  }
  schritt() { this.netz.visible = FERN.nacht.value > 0.03; }
}
