// The water of the harbour, the river and the lake (player, 10 Dec: "das Wasser im Hafen und die Spiegelung"): a glossy
// surface that mirrors the sky (scene.environment) with a Fresnel edge, three moving wave trains plus small ripples
// that break the sun into glitter, and bright drawn streaks drifting on the surface. Ripples fade with distance.
import * as THREE from 'three';

const KOPF = `
uniform float uZeit;
varying vec3 vWP;
float wh( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * .1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }
float wr( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( wh( i ), wh( i + vec2( 1, 0 ) ), f.x ), mix( wh( i + vec2( 0, 1 ) ), wh( i + vec2( 1, 1 ) ), f.x ), f.y ); }
vec2 welle( vec2 p, vec2 d, float k, float a, float w ) { return d * k * a * cos( dot( p, d ) * k + uZeit * w ); }
`;

export function wasserStoff(G) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.07, metalness: 0, envMapIntensity: 1.5 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uZeit = G.uZeit;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + KOPF)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 wp = vWP.xz; float wd = distance( cameraPosition, vWP ), nahW = clamp( 1.0 - wd / 420.0, 0.2, 1.0 );
        vec2 st = wp * 0.11 + vec2( wr( wp * 0.03 + uZeit * 0.02 ), wr( wp * 0.03 - 7.0 ) ) * 1.6 + uZeit * vec2( 0.035, 0.02 );
        float linie = smoothstep( 0.05, 0.0, abs( wr( st ) + 0.45 * wr( st * 2.3 + 3.0 ) - 0.86 ) ) * clamp( 1.0 - wd / 260.0, 0.0, 1.0 );
        diffuseColor.rgb = mix( diffuseColor.rgb * vec3( 0.74, 1.0, 1.04 ), vec3( 0.7, 0.94, 0.98 ), linie * 0.6 );`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec2 g = welle( wp, vec2( 0.8, 0.6 ), 0.32, 0.16, 1.0 ) + welle( wp, vec2( -0.5, 0.866 ), 0.55, 0.09, 1.5 ) + welle( wp, vec2( 0.17, -0.985 ), 0.95, 0.045, 2.2 );
          vec2 q = wp * 0.8 + uZeit * vec2( 0.25, 0.18 ); float n0 = wr( q );
          g += vec2( wr( q + vec2( 0.35, 0.0 ) ) - n0, wr( q + vec2( 0.0, 0.35 ) ) - n0 ) * ( 0.5 + 0.4 * nahW );
          vec3 nW = normalize( vec3( - g.x * nahW, 1.0, - g.y * nahW ) );
          normal = normalize( ( viewMatrix * vec4( nW, 0.0 ) ).xyz );
        }`);
  };
  m.customProgramCacheKey = () => 'wasser';
  return m;
}
