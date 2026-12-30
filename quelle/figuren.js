// The modelled enemy figures (werkzeuge/figuren/*.py → modelle/figuren.fig, inside modelle.paket): per kind and level one mesh for every
// joint, with painted vertex colours (occlusion, light edges) and the surface of each part (roughness, metal, edge) as attribute aStoff.
// Kinds that are not in the file yet are still built in code (aegisfigur.js).
import * as THREE from 'three';

const F = { kopf: null, bytes: null };
export function setzeFiguren(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength); if (v.getUint32(0, false) !== 0x46494731) throw new Error('figuren.fig is damaged');
  const l = v.getUint32(4, true); F.kopf = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + l))); F.bytes = b.slice(8 + l);   // slice: aligned
}
export const hatFigur = (art) => !!(F.kopf && F.kopf[art]);
function netz(q, sc) {
  if (!q) return null;
  const [nv, ni, p, n, c, s, i] = q, B = F.bytes.buffer, g = new THREE.BufferGeometry(), P = new Int16Array(B, p, nv * 3), N = new Int8Array(B, n, nv * 3), C = new Uint8Array(B, c, nv * 3);
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(P, (x) => x * sc), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(N, (x) => x / 127), 3));
  g.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(C, (x) => (x / 255) ** 2), 3));
  g.setAttribute('aStoff', new THREE.BufferAttribute(new Uint8Array(B, s, nv * 3).slice(), 3, true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(B, i, ni).slice(), 1)); return g;
}
// the same shape as Bau.fertig() in aegisfigur.js: { joint: { p, eltern, netz, licht } }
export function figurTeile(art, stufe) {
  const S = F.kopf[art].stufen[stufe], aus = {};
  for (const [n, q] of Object.entries(S.g)) aus[n] = { p: q.p, eltern: q.e, netz: netz(q.n, S.s), licht: netz(q.l, S.s) };
  return aus;
}

// Surface of the plates: roughness and metal per part, hand-painted unevenness, chipped edges. Works on the figure's own rest position,
// so the paint stays on the plate when it moves. Close by only: beyond 14 m the picture stays calm.
export function plattenShader(s) {
  s.vertexShader = 'attribute vec3 aStoff; varying vec3 vStoff; varying vec3 vRuhe;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vStoff = aStoff; vRuhe = position;');
  s.fragmentShader = `varying vec3 vStoff; varying vec3 vRuhe;
float fgHash( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float fgRausch( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( mix( fgHash( i ), fgHash( i + vec3( 1, 0, 0 ) ), f.x ), mix( fgHash( i + vec3( 0, 1, 0 ) ), fgHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( fgHash( i + vec3( 0, 0, 1 ) ), fgHash( i + vec3( 1, 0, 1 ) ), f.x ), mix( fgHash( i + vec3( 0, 1, 1 ) ), fgHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 float fgAlt = step( vStoff.x, 0.001 ), fgNah = ( 1.0 - smoothstep( 8.0, 14.0, length( vViewPosition ) ) ) * ( 1.0 - fgAlt );
 if ( fgNah > 0.0 ) {
  float pinsel = fgRausch( vRuhe * vec3( 34.0, 9.0, 34.0 ) ) * 0.6 + fgRausch( vRuhe * 11.0 + 7.0 ) * 0.4;
  diffuseColor.rgb *= 1.0 + ( pinsel - 0.5 ) * 0.15 * fgNah;
  float hell = dot( diffuseColor.rgb, vec3( 0.33 ) ), ab = smoothstep( 0.72, 0.98, vStoff.z ) * smoothstep( 0.7, 0.76, fgRausch( vRuhe * 95.0 ) * 0.55 + fgRausch( vRuhe * 21.0 + 3.0 ) * 0.5 );
  diffuseColor.rgb = mix( diffuseColor.rgb, hell > 0.25 ? vec3( 0.11, 0.12, 0.16 ) : vec3( 0.42, 0.45, 0.5 ), ab * 0.8 * fgNah );
 }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n if ( vStoff.x > 0.001 ) roughnessFactor = vStoff.x;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n if ( vStoff.x > 0.001 ) metalnessFactor = vStoff.y;');
}
