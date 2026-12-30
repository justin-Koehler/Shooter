// Draws the background army: two draw calls per kind, however many march. The walk cycle lies in a small texture (12 poses of
// all joints, baked once from the real figures); the graphics card bends the figure, JavaScript only writes place and pose number.
import * as THREE from 'three';
import { hautVon, gangBilder, PLATTE, LEUCHT } from './aegisfigur.js';

const BILDER = 12, PLATZ = 96, _m = new THREE.Matrix4();
const KOPF = `
attribute vec4 skinIndex; attribute float aBild; uniform sampler2D uGang;
mat4 gangKnochen() { int s = int( skinIndex.x ) * 4, z = int( aBild ); return mat4( texelFetch( uGang, ivec2( s, z ), 0 ), texelFetch( uGang, ivec2( s + 1, z ), 0 ), texelFetch( uGang, ivec2( s + 2, z ), 0 ), texelFetch( uGang, ivec2( s + 3, z ), 0 ) ); }
`;
function biege(mat, tex) {
  const m = mat.clone(); m.defines = { ...(mat.defines || {}) };
  m.onBeforeCompile = (s) => {
    if (mat.onBeforeCompile) mat.onBeforeCompile(s);
    s.uniforms.uGang = { value: tex };
    s.vertexShader = KOPF + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = ( gangKnochen() * vec4( position, 1.0 ) ).xyz;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = mat3( gangKnochen() ) * normal;');
  };
  m.customProgramCacheKey = () => 'armee' + (mat === PLATTE);
  return m;
}
export class Armeebild {
  constructor(scene) { this.gruppe = new THREE.Group(); scene.add(this.gruppe); this.A = new Map(); }
  _art(art) {
    let q = this.A.get(art); if (q) return q;
    const G = gangBilder(art, BILDER), H = hautVon(art, 2), tex = new THREE.DataTexture(G.daten, G.knochen * 4, BILDER, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
    const bild = new THREE.InstancedBufferAttribute(new Float32Array(PLATZ), 1).setUsage(THREE.DynamicDrawUsage), netze = [];
    for (const [g, mat] of [[H.netz, PLATTE], [H.licht, LEUCHT]]) if (g) {
      const geo = g.clone(); geo.setAttribute('aBild', bild); const im = new THREE.InstancedMesh(geo, biege(mat, tex), PLATZ);
      if (netze[0]) im.instanceMatrix = netze[0].instanceMatrix; else im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      im.frustumCulled = false; im.count = 0; this.gruppe.add(im); netze.push(im);
    }
    this.A.set(art, q = { netze, bild, weg: G.weg, n: 0 }); return q;
  }
  schritt(armee) {
    if (!armee.zahl && !this.war) return; this.war = armee.zahl > 0;
    for (const q of this.A.values()) q.n = 0;
    for (const K of armee.kolonnen) for (const m of K.L) {
      const q = this._art(m.art); if (q.n >= PLATZ) continue;
      const w = m.w + Math.PI / 2, c = Math.cos(w), s = Math.sin(w);
      _m.set(c, 0, s, m.x, 0, 1, 0, 0, -s, 0, c, m.z, 0, 0, 0, 1).toArray(q.netze[0].instanceMatrix.array, q.n * 16);
      q.bild.array[q.n++] = K.geht ? Math.floor((K.gang / q.weg + m.versatz * 0.25) * BILDER) % BILDER : 0;
    }
    for (const q of this.A.values()) { for (const im of q.netze) im.count = q.n; if (q.n) { q.netze[0].instanceMatrix.needsUpdate = true; q.bild.needsUpdate = true; } }
  }
}
