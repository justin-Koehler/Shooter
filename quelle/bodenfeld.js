// What the ground and the feet of the walls know about their neighbours (Justin, 30 Dec, 14:29: sections 2.2 and 2.3).
// Two pictures of the whole city, computed once from the plan:
//   feld:  R distance to the next building (0..WEIT metres), G how much steel hangs above (elevated railway, bridges)
//   hoehe: height of the ground, so the painted light on a wall starts at ITS pavement, also on the hills
// bodenlicht() darkens the ground along buildings, warms it in front of sunlit walls and lets turquoise fall from the steel.
// kontakt(): one soft violet spot around everything small that stands on the ground, the whole city in one draw call.
import * as THREE from 'three';
import { KARTE, hoeheBei } from './stadtplan.js';
import { SONNENRICHTUNG } from './comic.js';

export const WEIT = 6;
const f = (v) => v.toFixed(2);
const flaeche = () => (KARTE.gross ? { x0: -430, z0: -420, w: 760, t: 800 } : { x0: -110, z0: -130, w: 280, t: 290 });
const masse = (b) => (b.dreh !== undefined ? { x: b.cx, z: b.cz, hw: b.hw, hd: b.hd, c: b.c, s: b.s } : { x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, hw: (b.x1 - b.x0) / 2, hd: (b.z1 - b.z0) / 2, c: 1, s: 0 });

export function baueBodenfeld(kaesten) {
  const F = flaeche(), g = 0.8, b = Math.round(F.w / g), t = Math.round(F.t / g), d = new Uint8Array(b * t * 2), hb = F.w / 2, ht = F.t / 2, h = new Uint16Array(hb * ht);
  for (let i = 0; i < d.length; i += 2) d[i] = 255;
  for (let j = 0; j < ht; j++) for (let i = 0; i < hb; i++) h[j * hb + i] = THREE.DataUtils.toHalfFloat(hoeheBei(F.x0 + i * 2 + 1, F.z0 + j * 2 + 1));
  const male = (k, rand, tu, innen = false) => {
    const m = masse(k), rx = m.hw * Math.abs(m.c) + m.hd * Math.abs(m.s) + rand, rz = m.hw * Math.abs(m.s) + m.hd * Math.abs(m.c) + rand;
    const i0 = Math.max(0, Math.floor((m.x - rx - F.x0) / g)), i1 = Math.min(b - 1, Math.ceil((m.x + rx - F.x0) / g)), j0 = Math.max(0, Math.floor((m.z - rz - F.z0) / g)), j1 = Math.min(t - 1, Math.ceil((m.z + rz - F.z0) / g));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = F.x0 + (i + 0.5) * g - m.x, z = F.z0 + (j + 0.5) * g - m.z, u = Math.abs(x * m.c + z * m.s) - m.hw, v = Math.abs(-x * m.s + z * m.c) - m.hd; tu((j * b + i) * 2, Math.max(u, v) > 0 ? Math.hypot(Math.max(u, 0), Math.max(v, 0)) : innen ? -Math.max(u, v) : 0);
    }
  };
  for (const k of kaesten) {
    if (k.tritt && !k.viadukt || k.gitter || k.rand || k.unter) continue; const m = masse(k), y = hoeheBei(m.x, m.z);
    if (k.viadukt && k.y0 > y + 3) male(k, 4, (o, w) => { d[o + 1] = Math.max(d[o + 1], 255 * Math.max(0, 1 - w / 4)); });
    else if (k.haus && k.y0 < y + 0.5 && k.y1 > y + 1.6) male(k, WEIT, (o, w) => { d[o] = Math.min(d[o], w / WEIT * 255); }, true);   // rooms have shade along their walls too
  }
  const tex = (daten, w, hh, format, art) => { const q = new THREE.DataTexture(daten, w, hh, format, art); q.magFilter = q.minFilter = THREE.LinearFilter; q.unpackAlignment = 1; q.needsUpdate = true; return q; };
  U.uFeld.value = tex(d, b, t, THREE.RGFormat, THREE.UnsignedByteType); U.uFeldH.value = tex(h, hb, ht, THREE.RedFormat, THREE.HalfFloatType); U.uFeldOrt.value.set(F.x0, F.z0, 1 / F.w, 1 / F.t);
}
const U = { uFeld: { value: null }, uFeldH: { value: null }, uFeldOrt: { value: new THREE.Vector4(0, 0, 1, 1) }, uFeldSonne: { value: SONNENRICHTUNG } };
export const bodenfeldAn = (sh) => Object.assign(sh.uniforms, U);
export const BODENFELD = `
  #define COMIC_RUECK
  vec3 cRueck = vec3( 0.0 ), cSchein = vec3( 0.0 );
  uniform sampler2D uFeld, uFeldH; uniform vec4 uFeldOrt; uniform vec3 uFeldSonne;
  vec2 feldBei( vec2 p ) { return texture2D( uFeld, ( p - uFeldOrt.xy ) * uFeldOrt.zw ).rg; }
  float bodenBei( vec2 p ) { return texture2D( uFeldH, ( p - uFeldOrt.xy ) * uFeldOrt.zw ).r; }
  vec3 bodenlicht( vec3 c, vec2 p ) {
    vec2 a = feldBei( p ); float d = a.x * ${f(WEIT)};
    c *= mix( vec3( 0.5, 0.44, 0.72 ), vec3( 1.0 ), smoothstep( -0.1, 1.5, d ) ); c *= mix( vec3( 0.86, 0.84, 0.95 ), vec3( 1.0 ), smoothstep( 0.8, 5.0, d ) );
    // light that comes back from its neighbours: warm in front of a wall in the sun, turquoise below the painted steel
    vec2 s = normalize( uFeldSonne.xz + 1e-4 ); float w = feldBei( p - s * 2.4 ).x * ${f(WEIT)};
    cRueck += c * vec3( 1.1, 0.42, 0.16 ) * smoothstep( 1.8, 0.0, w ) * smoothstep( -0.2, 0.9, d - w ) * 0.55; cSchein += vec3( 0.002, 0.021, 0.023 ) * a.y;
    return c;
  }`;

export function kontakt(kaesten) {
  const A = [], B = [], C = [];
  for (const b of kaesten) {
    if (b.tritt || b.rand || b.gitter || b.viadukt || b.unter) continue; const m = masse(b), h = hoeheBei(m.x, m.z); if (b.y0 > h + 0.45 || b.y1 < h + 0.25 || Math.max(m.hw, m.hd) > 14 || (b.haus && b.y1 > h + 1.6)) continue;
    const w = Math.min(1.1, 0.34 + (b.y1 - Math.max(b.y0, h)) * 0.24), a = b.baum || b.laterne ? 0.62 : 0.7, q = (u, v) => hoeheBei(m.x + u * (m.hw + w) * m.c - v * (m.hd + w) * m.s, m.z + u * (m.hw + w) * m.s + v * (m.hd + w) * m.c);
    // on the pavement the plan has its own height above the ground: a box that stands on it says so
    const auf = Math.max(0, Math.min(0.16, b.y0 - h)); A.push(m.x, m.z, m.hw, m.hd); B.push(m.c, m.s, w, a); C.push(q(-1, -1) + auf, q(1, -1) + auf, q(-1, 1) + auf, q(1, 1) + auf);
  }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, -1, 0, 1, 1, 0, 1], 3)); g.setIndex([0, 2, 1, 1, 2, 3]); g.instanceCount = A.length / 4;
  for (const [n, v] of [['iA', A], ['iB', B], ['iC', C]]) g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(v), 4));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6,
    vertexShader: `attribute vec4 iA, iB, iC; varying vec4 vK; varying vec2 vA;
      void main() { vec2 h = iA.zw + iB.z, q = position.xz * h; vK = vec4( q, iA.zw ); vA = iB.zw; int e = ( position.x > 0.0 ? 1 : 0 ) + ( position.z > 0.0 ? 2 : 0 );
        vec4 p = vec4( iA.x + q.x * iB.x - q.y * iB.y, iC[ e ] + 0.022, iA.y + q.x * iB.y + q.y * iB.x, 1.0 ); vec4 v = viewMatrix * p; vA.y *= smoothstep( 90.0, 50.0, - v.z ); gl_Position = projectionMatrix * v; }`,
    fragmentShader: `varying vec4 vK; varying vec2 vA; void main() { float r = min( min( vK.z, vK.w ), 0.25 ), d = length( max( abs( vK.xy ) - vK.zw + r, 0.0 ) ) - r, k = 1.0 - clamp( d / vA.x, 0.0, 1.0 );
        gl_FragColor = vec4( 0.022, 0.012, 0.085, vA.y * ( 0.45 * k * k + 0.55 * smoothstep( 0.72, 1.0, k ) ) ); }` }));
  m.name = 'b_kontakt'; m.renderOrder = 1; m.frustumCulled = false; return m;
}

// net of light under and beside water: two layers of cells that move against each other. Needs rz()
export const LICHTNETZ = `
  float lichtnetz( vec2 p, float t ) { vec2 a = p + 0.7 * vec2( rz( p * 1.1 + t * 0.3 ), rz( p * 1.1 + 9.0 - t * 0.25 ) ); float e = abs( rz( a * 1.7 + t * 0.12 ) - 0.5 ), f = abs( rz( a * 2.3 - t * 0.16 + 5.0 ) - 0.5 ); return smoothstep( 0.09, 0.0, e ) * 0.7 + smoothstep( 0.07, 0.0, f ) * 0.6; }`;
