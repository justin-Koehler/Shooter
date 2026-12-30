// Three quiet wonders of Ground Zero (Justin, 30 Dec): rain that stands still in the air, a waterfall that climbs, a lamp with three shadows
import * as THREE from 'three';
import { Form, S, F } from './brooklynform.js';
import { bauStoff } from './brooklynstoff.js';
import { WIND } from './material.js';
import { NULLPUNKT } from './viertelton.js';
import { laterne } from './stadt_zero.js';

export const LAMPE = [230, 0.14, -307.5], FALL = [322, -1.2, -262], N = { kartoffel: 260, niedrig: 500, mittel: 1000, hoch: 1500 };
const AUS = `
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
`, RAUSCH = `float hz( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
  float rz( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hz( i ), hz( i + vec2( 1, 0 ) ), f.x ), mix( hz( i + vec2( 0, 1 ) ), hz( i + 1.0 ), f.x ), f.y ); }`;
export class Nullszenen {
  constructor(scene) {
    const g = this.gruppe = new THREE.Group(); g.name = 'nullszenen'; scene.add(g); this.u = { uWind: WIND, uTief: { value: 0 } };
    const stoff = (vertexShader, fragmentShader) => new THREE.ShaderMaterial({ uniforms: this.u, vertexShader, fragmentShader, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    // rain: drops keep their place in the world and only tremble; every few seconds they all sink a hand's breadth and stop again
    let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, z = new Float32Array(N.hoch * 4).map(r), t = this.tropfen = new THREE.InstancedBufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); t.setIndex([0, 1, 2, 0, 2, 3]); t.setAttribute('aZ', new THREE.InstancedBufferAttribute(z, 4));
    const regen = new THREE.Mesh(t, stoff(`attribute vec4 aZ; uniform float uWind, uTief; varying vec2 vE; varying vec2 vF; void main() { vec3 W = vec3( 30.0, 11.0, 30.0 ); float u = uWind / 7.0 + aZ.w * 0.04, h = ( floor( u ) + smoothstep( 0.94, 1.0, fract( u ) ) ) * 0.35;
        vec3 p = aZ.xyz * W - vec3( 0.0, h, 0.0 ), k = cameraPosition - W * vec3( 0.5, 0.2, 0.5 ); p = k + mod( p - k, W ); p.y += 0.006 * sin( uWind * 9.0 + aZ.w * 60.0 );
        float g = 0.022 + 0.026 * aZ.w, d = distance( p, cameraPosition ); vec3 s = normalize( cross( vec3( 0.0, 1.0, 0.0 ), cameraPosition - p ) ); vE = position.xy; vF = vec2( smoothstep( 0.35, 0.55, uTief ) * smoothstep( 0.5, 1.2, d ) * smoothstep( 15.0, 9.0, d ), aZ.w );
        gl_Position = projectionMatrix * viewMatrix * vec4( p + s * position.x * g + vec3( 0.0, position.y * g * 2.3, 0.0 ), 1.0 ); }`,
      `varying vec2 vE; varying vec2 vF; void main() { float w = 0.78 * sqrt( max( 0.0, 1.0 - vE.y * vE.y ) ) * mix( 1.0, 0.12, smoothstep( -0.35, 1.0, vE.y ) ), d = abs( vE.x ) / max( w, 0.001 ); if ( d > 1.0 || vF.x < 0.01 ) discard;
        vec3 f = mix( vec3( 0.16, 0.5, 0.95 ), vec3( 0.62, 0.92, 1.1 ), smoothstep( 0.1, -0.7, vE.y ) ); f = mix( f, vec3( 0.1, 0.1, 0.42 ), step( 0.72, d ) ); f = mix( f, vec3( 1.6, 1.5, 1.3 ), step( length( ( vE - vec2( -0.2, -0.3 ) ) * vec2( 1.0, 0.6 ) ), 0.17 ) ); f = mix( f, vec3( 1.5, 0.9, 0.25 ), 0.8 * step( 0.9, vF.y ) );
        gl_FragColor = vec4( f, 0.88 * vF.x ); ${AUS} }`)); regen.frustumCulled = false; regen.renderOrder = 6; g.add(regen); this.regen = regen;
    // the climbing waterfall: a bent sheet from the river up into the sky, where it comes apart
    const b = new THREE.PlaneGeometry(1, 1, 14, 40), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) + 0.5, breit = 3.4 - 1.1 * v + 1.6 * Math.max(0, v - 0.75) * 4 + 1.8 * Math.pow(1 - v, 8); p.setXYZ(i, -7 * v * v + Math.sin(v * 5) * 0.8, v * 44, 0); const a = -0.5 + v * 0.7; p.setX(i, p.getX(i) + Math.sin(a) * u * breit + (1 - u * u) * 0.9 * -Math.cos(a)); p.setZ(i, Math.cos(a) * u * breit + (1 - u * u) * 0.9 * Math.sin(a)); }
    const fall = new THREE.Mesh(b, stoff('varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', `uniform float uWind; varying vec2 vU; ${RAUSCH}
      void main() { float t = uWind * 0.55, x = ( vU.x - 0.5 ) * 7.0, y = vU.y * 44.0, w = rz( vec2( x * 1.6 + 0.4 * sin( y * 0.2 ), y * 0.16 - t * 2.2 ) ), k = rz( vec2( x * 4.2, y * 0.2 - t * 3.6 ) ), fr = rz( vec2( x * 1.3, y * 0.9 - t * 7.0 ) ), rand = abs( vU.x - 0.5 ) * 2.0 + 0.3 * ( w - 0.5 );
        vec3 f = mix( vec3( 0.12, 0.2, 0.62 ), vec3( 0.16, 0.52, 0.86 ), step( 0.42, w ) ); f = mix( f, vec3( 0.42, 0.82, 0.98 ), step( 0.6, w ) ); f = mix( f, vec3( 1.0, 0.98, 0.95 ), max( smoothstep( 0.68, 0.71, k ), smoothstep( 0.76, 0.8, rand + 0.2 * ( k - 0.5 ) ) ) ); f = mix( f, vec3( 1.05, 0.96, 0.98 ), smoothstep( 0.55, 0.6, fr + smoothstep( 0.09, 0.0, vU.y ) * 0.7 ) * smoothstep( 0.13, 0.05, vU.y ) );
        float a = smoothstep( 1.0, 0.95, rand ) * smoothstep( 0.46, 0.5, fr * 0.65 + 0.35 * k + 1.05 * ( 1.0 - vU.y ) ); f = mix( f, vec3( 0.78, 0.5, 1.15 ), 0.35 * smoothstep( 0.45, 1.0, vU.y ) ); if ( a < 0.02 ) discard; gl_FragColor = vec4( f, a * 0.95 ); ${AUS} }`)); fall.position.set(...FALL); fall.renderOrder = 3; g.add(fall);
    // the lamp: one shadow belongs to it, one walks round like the hand of a clock, one is a person who is not there
    const F2 = new Form(); F2.in(LAMPE[0], LAMPE[1], LAMPE[2], Math.PI, () => laterne(F2, false)); const la = new THREE.Mesh(F2.geometrie(), bauStoff()); la.castShadow = false; g.add(la);
    const sch = new THREE.Mesh(new THREE.PlaneGeometry(16, 16).rotateX(-Math.PI / 2), stoff('varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', `uniform float uWind; varying vec2 vP;
      vec2 dreh( vec2 p, float a ) { float c = cos( a ), s = sin( a ); return vec2( c * p.x + s * p.y, c * p.y - s * p.x ); } float stab( vec2 p, vec2 a, vec2 b, float r ) { vec2 q = p - a, d = b - a; return length( q - d * clamp( dot( q, d ) / dot( d, d ), 0.0, 1.0 ) ) - r; }
      float lampe( vec2 p ) { return min( min( stab( p, vec2( 0.0 ), vec2( 6.0, 0.0 ), 0.09 ), stab( p, vec2( 6.0, 0.0 ), vec2( 6.2, 1.1 ), 0.07 ) ), stab( p, vec2( 6.2, 0.95 ), vec2( 6.2, 1.35 ), 0.24 ) ); }
      float mensch( vec2 p ) { float g = 0.22 * sin( uWind * 2.4 ); return min( min( min( stab( p, vec2( 0.2, 0.1 + g ), vec2( 1.9, 0.0 ), 0.13 ), stab( p, vec2( 0.2, -0.1 - g ), vec2( 1.9, 0.0 ), 0.13 ) ), stab( p, vec2( 1.9, 0.0 ), vec2( 3.3, 0.0 ), 0.3 ) ), min( stab( p, vec2( 4.05, 0.0 ), vec2( 4.2, 0.0 ), 0.27 ), min( stab( p, vec2( 3.3, 0.3 ), vec2( 2.1, 0.5 - g ), 0.09 ), stab( p, vec2( 3.3, -0.3 ), vec2( 2.1, -0.5 - g ), 0.09 ) ) ) ); }
      void main() { float w = floor( uWind ) + smoothstep( 0.0, 0.2, fract( uWind ) ), e = 0.05, a = smoothstep( e, -e, lampe( dreh( vP, 2.5 ) ) ) * 0.62, b = smoothstep( e, -e, lampe( dreh( vP, w * 0.10472 ) ) ) * 0.55, c = smoothstep( e, -e, mensch( dreh( vP - vec2( -4.4, 1.2 ), 0.5 + 0.35 * sin( uWind * 0.13 ) ) ) ) * 0.66; float s = 1.0 - ( 1.0 - a ) * ( 1.0 - b ) * ( 1.0 - c ); if ( s < 0.01 ) discard;
        vec3 f = mix( vec3( 0.07, 0.03, 0.24 ), vec3( 0.03, 0.1, 0.24 ), step( 0.3, c ) ); gl_FragColor = vec4( f, s ); ${AUS} }`)); sch.position.set(LAMPE[0], LAMPE[1] + 0.02, LAMPE[2]); sch.material.polygonOffset = true; sch.material.polygonOffsetFactor = -3; sch.material.polygonOffsetUnits = -4; sch.renderOrder = 2; g.add(sch);
  }
  schritt(tief, k, stufe) { this.gruppe.visible = Math.hypot(k.x - NULLPUNKT[0], k.z - NULLPUNKT[1]) < 420; this.u.uTief.value = tief; this.regen.visible = tief > 0.3; this.tropfen.instanceCount = N[stufe] || N.hoch; }
}
