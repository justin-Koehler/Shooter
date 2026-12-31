// Real grass near the camera: clusters of bent blades on every lawn that has a mask (rasen() of stadt_ufer.js). One draw call.
// Every cluster has a rank 0..1 and stands while the density for its distance is above its rank, so the lawn thins out without
// popping. Wind: the common clock WIND, long waves over the lawn and a quick flutter at the tips.
import * as THREE from 'three';
import { WIND } from './material.js';
import { beimBlick } from './sicht.js';

const ZELLE = 4, STUFEN = { hoch: [52, 1], mittel: [36, 0.6], niedrig: [22, 0.35], kartoffel: [0, 0] };
const hz = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const welle = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hz(i, j) * (1 - a) + hz(i + 1, j) * a) * (1 - b) + (hz(i, j + 1) * (1 - a) + hz(i + 1, j + 1) * a) * b; };
// share of the clusters that stand at distance d (r: end of the grass)
export const dichte = (d, r) => (d < r * 0.2 ? 1 : d > r ? 0 : Math.pow(1 - (d - r * 0.2) / (r * 0.8), 2.2));
// cells { x, z, n, d: [x, y, z, turn, size, tint, rank] }, sorted by rank; felder: [x0, x1, z0, z1, y, mask(x, z)]
export function pflanze(felder, jeQm = 8) {
  const Z = []; for (const [x0, x1, z0, z1, y, maske] of felder) for (let cx = x0; cx < x1; cx += ZELLE) for (let cz = z0; cz < z1; cz += ZELLE) {
    const L = [], n = ZELLE * ZELLE * jeQm; for (let i = 0; i < n; i++) { const x = cx + hz(cx * 3 + i, cz) * ZELLE, z = cz + hz(cz * 5 + i, cx) * ZELLE, m = maske(x, z); if (!m || hz(x, z + 7) > m) continue;
      // large patches: tall and short meadow, trodden spots that are nearly bare, short along every edge
      const w = welle(x * 0.23, z * 0.23), t = welle(x * 0.09 + 40, z * 0.09), tritt = welle(x * 0.17 + 9, z * 0.17 + 23), rand = m < 1 || !maske(x - 0.7, z) || !maske(x + 0.7, z) || !maske(x, z - 0.7) || !maske(x, z + 0.7);
      if (tritt > 0.72 && hz(z, i) < 0.85) continue;
      const h = (0.3 + w * w * 1.25) * (rand ? 0.5 : 1) * (tritt > 0.64 ? 0.55 : 1) * (0.75 + hz(i, x) * 0.5); L.push([x, y, z, hz(x, z) * 6.283, h, t, 0]); }
    if (!L.length) continue; L.forEach((q, i) => { q[6] = i / L.length; }); Z.push({ x: cx + ZELLE / 2, y, z: cz + ZELLE / 2, n: L.length, d: Float32Array.from(L.flat()) });
  }
  return Z;
}
function buschel() {   // six blades, each bent, light at the tip
  const p = [], h = [], ix = []; for (let i = 0; i < 6; i++) { const a = i * 1.047 + hz(i, 3) * 0.6, c = Math.cos(a), s = Math.sin(a), r = 0.03 + hz(i, 1) * 0.07, l = 0.14 + hz(i, 2) * 0.12, b = 0.02 + hz(i, 4) * 0.009, v = 0.05 + hz(i, 5) * 0.1, k = p.length / 3; for (const [u, y, q] of [[-1, -0.02, 0], [1, -0.02, 0], [-0.8, l * 0.55, 0.35], [0.8, l * 0.55, 0.35], [0, l, 1]]) { p.push(c * (r + v * q) - s * b * u, y, s * (r + v * q) + c * b * u); h.push(Math.max(0, y / 0.3)); } ix.push(k, k + 1, k + 3, k, k + 3, k + 2, k + 2, k + 3, k + 4); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('aHoch', new THREE.Float32BufferAttribute(h, 1)); g.setIndex(ix); return g;
}
export class Gras {
  constructor(welt, felder, stufe = () => 'hoch') {
    this.zellen = pflanze(felder); this.stufe = stufe; const N = this.max = 16000, g = buschel(); this.a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); this.a.setUsage(THREE.DynamicDrawUsage); this.b.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aOrt', this.a); g.setAttribute('aArt', this.b); g.instanceCount = 0; this.u = { value: 50 };
    const m = new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide }); m.defines = { ...m.defines, COMIC_GLATT: '' };
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND; sh.uniforms.uWeit = this.u;
      sh.vertexShader = 'attribute vec4 aOrt; attribute vec3 aArt; attribute float aHoch; uniform float uWind; uniform float uWeit; varying vec3 vGras;\n' + sh.vertexShader.replace('#include <begin_vertex>', `
        float weit = distance( aOrt.xz, cameraPosition.xz ), di = weit < uWeit * 0.2 ? 1.0 : pow( max( 0.0, 1.0 - ( weit - uWeit * 0.2 ) / ( uWeit * 0.8 ) ), 2.2 );
        float da = clamp( ( di - aArt.z ) * 7.0, 0.0, 1.0 ), gr = aArt.x * da; float cs = cos( aOrt.w ), sn = sin( aOrt.w );
        vec3 transformed = vec3( position.x * cs - position.z * sn, position.y, position.x * sn + position.z * cs ) * vec3( 1.0 + weit * 0.035, 1.0, 1.0 + weit * 0.035 ) * gr;
        float wl = sin( uWind * 1.1 + aOrt.x * 0.22 + aOrt.z * 0.31 ) * 0.6 + sin( uWind * 2.3 + aOrt.x * 0.7 - aOrt.z * 0.4 ) * 0.3, bg = aHoch * aHoch * gr;
        transformed.x += ( 0.05 + 0.075 * wl + 0.018 * sin( uWind * 7.0 + aOrt.x * 9.0 ) ) * bg; transformed.z += 0.04 * wl * bg; transformed += aOrt.xyz;
        vec3 satt = mix( vec3( 0.045, 0.095, 0.04 ), vec3( 0.15, 0.25, 0.07 ), clamp( aHoch * 1.6, 0.0, 1.0 ) ); satt = mix( satt, vec3( 0.27, 0.4, 0.1 ), smoothstep( 0.35, 1.0, aHoch ) );
        vGras = mix( satt, satt * vec3( 1.5, 1.05, 0.85 ) + vec3( 0.03, 0.012, 0.0 ), smoothstep( 0.62, 0.9, aArt.y ) ); vGras = mix( vGras, vGras * vec3( 0.66, 0.86, 0.95 ), smoothstep( 0.45, 0.2, aArt.y ) );`);
      sh.fragmentShader = 'varying vec3 vGras;\n' + sh.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = vGras;').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGras * 0.22;');
    };
    m.customProgramCacheKey = () => 'gras'; const me = this.me = new THREE.Mesh(g, m); me.name = 'gras'; me.frustumCulled = false; me.receiveShadow = true; me.matrixAutoUpdate = false; welt.add(me); beimBlick((o, s) => this.blick(o, s));
  }
  blick(o, sieht) {
    const [r, k] = STUFEN[this.stufe()] || STUFEN.hoch; this.u.value = r || 1; let n = 0; const A = this.a.array, C = this.b.array;
    if (r) for (const c of this.zellen) { const d = Math.max(0, Math.hypot(c.x - o.x, c.z - o.z) - ZELLE * 0.71); if (d > r || !sieht(c.x, c.y, c.z, 2.9)) continue; const z = Math.min(this.max - n, Math.ceil(c.n * Math.min(k, dichte(d, r)))); for (let i = 0; i < z; i++, n++) { const q = i * 7; A[n * 4] = c.d[q]; A[n * 4 + 1] = c.d[q + 1]; A[n * 4 + 2] = c.d[q + 2]; A[n * 4 + 3] = c.d[q + 3]; C[n * 3] = c.d[q + 4]; C[n * 3 + 1] = c.d[q + 5]; C[n * 3 + 2] = c.d[q + 6]; } if (n >= this.max) break; }
    this.me.geometry.instanceCount = n; this.me.visible = n > 0; this.a.needsUpdate = this.b.needsUpdate = true;
  }
}
