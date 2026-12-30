// Dust that glows and hangs in the air of Ground Zero: it climbs instead of falling, stops, and climbs on (viertelton.js has the walls)
import * as THREE from 'three';
import { WIND } from './material.js';
import { NULLPUNKT } from './viertelton.js';

const N = 700, WEIT = 26;
export class Nullstaub {
  constructor(scene) {
    const z = new Float32Array(N * 4); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < N * 4; i++) z[i] = r();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('aZ', new THREE.BufferAttribute(z, 4));
    this.u = { uWind: WIND, uTief: { value: 0 }, uHoch: { value: 720 } };
    // the cloud of dust repeats every 2 x WEIT metres, so it is always around the camera and never moves with it
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      vertexShader: `attribute vec4 aZ; uniform float uWind, uTief, uHoch; varying vec4 vF; void main() { float W = ${(WEIT * 2).toFixed(1)}, t = uWind * 0.06 + aZ.w, h = ( floor( t * 3.0 ) + smoothstep( 0.45, 1.0, fract( t * 3.0 ) ) ) * 1.4;
        vec3 p = vec3( aZ.x * W, aZ.y * 22.0 + h, aZ.z * W ) + vec3( sin( t * 9.0 + aZ.x * 30.0 ), 0.0, cos( t * 7.0 + aZ.z * 30.0 ) ) * 0.5; vec3 k = cameraPosition - vec3( W * 0.5, 7.0, W * 0.5 ); p = k + mod( p - k, vec3( W, 22.0, W ) );
        vec4 v = viewMatrix * vec4( p, 1.0 ); float d = -v.z; gl_Position = projectionMatrix * v; gl_PointSize = clamp( uHoch * ( 0.05 + 0.09 * aZ.w ) / max( d, 0.5 ), 2.0, 22.0 );
        float nah = smoothstep( 135.0, 60.0, distance( p.xz, vec2( ${NULLPUNKT.join('.0, ')}.0 ) ) ); vF = vec4( aZ.y < 0.6 ? vec3( 2.2, 1.15, 0.3 ) : aZ.y < 0.85 ? vec3( 0.25, 1.5, 1.5 ) : vec3( 1.2, 0.4, 2.2 ), uTief * nah * smoothstep( 0.8, 2.5, d ) * smoothstep( ${WEIT.toFixed(1)}, 14.0, d ) * ( 0.45 + 0.55 * sin( uWind * 1.3 + aZ.w * 50.0 ) ) ); }`,
      fragmentShader: `varying vec4 vF; void main() { vec2 q = abs( gl_PointCoord - 0.5 ) * 2.0; float a = max( smoothstep( 1.0, 0.0, length( q ) ) * 0.45, smoothstep( 0.62, 0.5, q.x + q.y ) ); gl_FragColor = vec4( vF.rgb, a * vF.a ); if ( gl_FragColor.a < 0.01 ) discard;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    this.netz = new THREE.Points(g, m); this.netz.name = 'nullstaub'; this.netz.frustumCulled = false; this.netz.renderOrder = 6; this.netz.visible = false; scene.add(this.netz);
  }
  schritt(tief, stufe, hoch) { this.netz.visible = tief > 0.02 && stufe !== 'kartoffel'; this.u.uTief.value = tief; this.u.uHoch.value = hoch; this.netz.geometry.setDrawRange(0, stufe === 'hoch' ? N : stufe === 'mittel' ? 450 : 250); }
}
