// Air of the golden hour: sun shafts that fall between the sleepers of the elevated railway, with dust drifting in them.
// One mesh, one draw call; every shaft is a ribbon that turns its flat side to the camera.
import * as THREE from 'three';
import { anLinie } from './brooklynplan.js';
import { lcg } from './brooklynform.js';

export function sonnenbaender() {
  const r = lcg(77), p = [], a = [], ix = [];
  for (let z = 50; z > -16; z -= 1.5 + r() * 2.6) {
    const o = anLinie(z), q = (r() - 0.5) * 6.4, x = o.x + o.nx * q, zz = o.z + o.nz * q, w = 0.22 + r() * r() * 0.85, i = p.length / 3, k = r();
    for (const [e, s] of [[0, -1], [0, 1], [1, -1], [1, 1]]) { p.push(x, 6.6, zz); a.push(e, s, w, k); }
    ix.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aBand', new THREE.Float32BufferAttribute(a, 4)); g.setIndex(ix);
  const u = { uSonne: { value: new THREE.Vector3(0, 1, 0) }, uFarbe: { value: new THREE.Color() }, uZeit: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: `attribute vec4 aBand; uniform vec3 uSonne; varying vec3 vB; varying vec3 vW; varying float vNah;
      void main() { float l = 6.5 / max( uSonne.y, 0.2 ); vec3 p = position - uSonne * l * aBand.x, blick = normalize( cameraPosition - p ), q = cross( uSonne, blick ); float quer = length( q );
        p += q / max( quer, 0.05 ) * aBand.y * aBand.z * ( 1.0 + 0.5 * aBand.x ); vB = vec3( aBand.x, aBand.y, aBand.w ); vW = p; vNah = smoothstep( 0.12, 0.5, quer ) * smoothstep( 1.5, 5.0, distance( cameraPosition, p ) );
        gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 ); }`,
    fragmentShader: `uniform vec3 uFarbe; uniform float uZeit; varying vec3 vB; varying vec3 vW; varying float vNah;
      float hz( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * .1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }
      void main() { float rand = 1.0 - vB.y * vB.y, lang = smoothstep( 0.0, 0.1, vB.x ) * smoothstep( 1.0, 0.35, vB.x );
        vec2 q = vec2( vB.y * 7.0 + vB.z * 30.0 + sin( uZeit * 0.2 + vB.x * 9.0 ), vB.x * 60.0 + uZeit * 0.35 ), i = floor( q ), f = fract( q ) - 0.5 - 0.5 * ( vec2( hz( i ), hz( i + 9.0 ) ) - 0.5 );
        float korn = smoothstep( 0.16, 0.05, length( f * vec2( 1.0, 0.8 ) ) ) * step( 0.86, hz( i + 4.0 ) );
        gl_FragColor = vec4( uFarbe * ( rand * rand * ( 0.75 + 0.25 * sin( uZeit * 0.5 + vB.z * 20.0 ) ) + korn * rand * 2.2 ) * lang * vNah * ( 0.5 + 0.5 * vB.z ), 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const me = new THREE.Mesh(g, m); me.name = 'b_sonnenbaender'; me.frustumCulled = false; me.renderOrder = 4;
  // the sun of the scene sets direction and strength; no shafts by night
  me.onBeforeRender = (re, sc) => { const s = sc.getObjectByProperty('isDirectionalLight', true); if (!s) return; u.uSonne.value.copy(s.position).sub(s.target.position).normalize(); u.uFarbe.value.copy(s.color).multiplyScalar(Math.max(0, s.intensity - 1.5) * 0.045); };
  me.userData.schritt = (t) => { u.uZeit.value = t; };
  return me;
}
