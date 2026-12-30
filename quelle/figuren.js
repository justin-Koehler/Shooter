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

// The other dimension: one shared, tileable texture for all Hollow. R nebula, G stars, B floating rubble (1 = its lit edge), A a second nebula.
let ANDERE = null;
function andere() {
  if (ANDERE) return ANDERE;
  const N = 256, D = new Uint8Array(N * N * 4); let s = 7; const z = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const gitter = {}, wert = (k, p, x, y) => { const G = gitter[k] || (gitter[k] = Array.from({ length: p * p }, z)); return G[((y % p) + p) % p * p + ((x % p) + p) % p]; };
  const wolke = (k, u, v) => { let a = 0, g = 0.5; for (let o = 0, p = 4; o < 5; o++, p *= 2, g *= 0.5) { const x = u * p, y = v * p, i = Math.floor(x), j = Math.floor(y); let f = x - i, h = y - j; f *= f * (3 - 2 * f); h *= h * (3 - 2 * h); const K = k + o; a += g * ((wert(K, p, i, j) * (1 - f) + wert(K, p, i + 1, j) * f) * (1 - h) + (wert(K, p, i, j + 1) * (1 - f) + wert(K, p, i + 1, j + 1) * f) * h); } return a; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; D[i] = Math.max(0, Math.min(1, (wolke('a', x / N, y / N) - 0.3) * 2.3)) * 255; D[i + 3] = Math.max(0, Math.min(1, (wolke('b', x / N, y / N) - 0.3) * 2.3)) * 255; }
  const punkt = (x, y, k, w) => { const i = ((((y % N) + N) % N) * N + ((x % N) + N) % N) * 4 + k; D[i] = Math.max(D[i], w); };
  for (let n = 0; n < 260; n++) { const x = Math.floor(z() * N), y = Math.floor(z() * N), h = 90 + z() * 165; punkt(x, y, 1, h); if (n % 3 === 0) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) punkt(x + a, y + b, 1, h * 0.55); }
  for (let n = 0; n < 15; n++) {   // broken pieces, lit from one side
    const cx = z() * N, cy = z() * N, r = 7 + z() * 13, w = z() * 6.28, m = 4 + Math.floor(z() * 3), P = Array.from({ length: m }, (_, i) => { const a = w + i / m * 6.283, q = r * (0.45 + 0.55 * z()); return [Math.cos(a) * q, Math.sin(a) * q]; });
    for (let y = -20; y <= 20; y++) for (let x = -20; x <= 20; x++) { let d = 99, kante = 0; for (let i = 0; i < m; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % m], l = Math.hypot(bx - ax, by - ay) || 1, e = ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / l; if (e < d) { d = e; kante = (by - ay) / l; } } if (d > 0) punkt(Math.floor(cx) + x, Math.floor(cy) + y, 2, d < 1.6 && kante > 0 ? 255 : 120); }
  }
  ANDERE = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); ANDERE.wrapS = ANDERE.wrapT = THREE.RepeatWrapping; ANDERE.minFilter = THREE.LinearMipmapLinearFilter; ANDERE.magFilter = THREE.LinearFilter; ANDERE.generateMipmaps = true; ANDERE.needsUpdate = true; return ANDERE;
}
export const FIGUR_ZEIT = { value: 0 };
// Schaden am Körper statt Balken (Justin): 0 heil, 1 Risse, 2 Löcher und Ruß, 3 fast besiegt; Hollow zählen ab 5. Der Wert je Gegner steckt in
// einem zusätzlichen Knochen ohne Gewicht (aegisfigur.js, haut und sk.update), so bleibt es ein Stoff für alle. RISSE: Stärke der Risse; Ori zeigt eigene Knicke
export const RISSE = { value: 1 };

// Surface of the plates: roughness and metal per part, hand-painted unevenness, chipped edges. Works on the figure's own rest position,
// so the paint stays on the plate when it moves. Close by only: beyond 14 m the picture stays calm.
// The Hollow's violet plates carry a magenta light that creeps round every shard, so the figure reads against dark ground.
// Roughness 4/255 (material 'riss') marks a window: behind it lie three layers at different depths that slide against each other.
export function plattenShader(s) {
  s.uniforms.tAndere = { value: andere() }; s.uniforms.uFigurZeit = FIGUR_ZEIT; s.uniforms.uRisse = RISSE;
  s.vertexShader = 'attribute vec3 aStoff; varying vec3 vStoff; varying vec3 vRuhe; varying vec3 vMitte, vBruch; varying float vSchaden;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vSchaden = 0.0; vBruch = position;\n#ifdef USE_SKINNING\n vSchaden = boneMatY[0][0]; vBruch += skinIndex.x * vec3( 0.73, 1.31, 0.47 );\n#endif\n vStoff = aStoff; vRuhe = position; vMitte = modelViewMatrix[3].xyz;');
  s.fragmentShader = `varying vec3 vStoff; varying vec3 vRuhe; varying vec3 vMitte; varying float vSchaden; varying vec3 vBruch; uniform sampler2D tAndere; uniform float uFigurZeit, uRisse;
vec3 fgAndere( vec3 farbe, vec3 n, vec3 ort ) {
 vec3 p = - ort, r = normalize( p ), z = vec3( viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2] );
 vec2 q = p.xy - vMitte.xy, s = r.xy / max( 0.35, - r.z ), b = vec2( atan( z.x, z.z ) / 6.2832, - z.y * 0.5 );
 vec2 u0 = ( q + s * 2.6 ) * 0.5 + b * 2.0 + vec2( uFigurZeit * 0.006, 0.0 ), u1 = ( q + s * 1.3 ) * 0.75 + b * 3.0, u2 = ( q + s * 0.5 ) * 1.15 + b * 3.0 + vec2( 0.0, - uFigurZeit * 0.018 );
 vec4 a = texture2D( tAndere, u0 ); float stern = texture2D( tAndere, u1 ).g + texture2D( tAndere, u0 * 2.0 ).g * 0.6, brocken = texture2D( tAndere, u2 ).b;
 vec3 c = farbe * ( 0.02 + a.r * a.r * a.r * 0.8 ) + vec3( 0.06, 0.12, 0.36 ) * a.a * a.a * a.a * 0.7 + ( farbe * 0.4 + 0.8 ) * stern * stern * 2.6;
 float da = smoothstep( 0.25, 0.42, brocken ), rand = smoothstep( 0.6, 0.95, brocken );
 c = mix( c, farbe * 0.05 + vec3( 0.008, 0.005, 0.02 ), da ) + ( farbe + vec3( 0.5, 0.36, 0.12 ) ) * rand * 0.7;
 float k = 1.0 - abs( dot( n, normalize( ort ) ) ); return c + farbe * k * k * k * 0.7;
}
float fgHash( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float fgRausch( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( mix( fgHash( i ), fgHash( i + vec3( 1, 0, 0 ) ), f.x ), mix( fgHash( i + vec3( 0, 1, 0 ) ), fgHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( fgHash( i + vec3( 0, 0, 1 ) ), fgHash( i + vec3( 1, 0, 1 ) ), f.x ), mix( fgHash( i + vec3( 0, 1, 1 ) ), fgHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
// Rauschen ohne Glättung: seine Höhenlinien sind fast gerade, wie Sprünge in einer Platte
float fgEckig( vec3 x ) { vec3 i = floor( x ), f = fract( x ); return mix( mix( mix( fgHash( i ), fgHash( i + vec3( 1, 0, 0 ) ), f.x ), mix( fgHash( i + vec3( 0, 1, 0 ) ), fgHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( fgHash( i + vec3( 0, 0, 1 ) ), fgHash( i + vec3( 1, 0, 1 ) ), f.x ), mix( fgHash( i + vec3( 0, 1, 1 ) ), fgHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 float fgGlut = 0.0, fgLoch = 0.0, fgSprung = 0.0, fgHollow = step( 4.0, vSchaden );
 float fgAlt = step( vStoff.x, 0.03 ), fgNah = ( 1.0 - smoothstep( 8.0, 14.0, length( vViewPosition ) ) ) * ( 1.0 - fgAlt ); bool fgRiss = vStoff.x > 0.004 && vStoff.x < 0.03; vec3 fgFarbe = diffuseColor.rgb; if ( fgRiss ) diffuseColor.rgb = vec3( 0.0 );
 if ( fgNah > 0.0 ) {
  float pinsel = fgRausch( vRuhe * vec3( 34.0, 9.0, 34.0 ) ) * 0.6 + fgRausch( vRuhe * 11.0 + 7.0 ) * 0.4;
  diffuseColor.rgb *= 1.0 + ( pinsel - 0.5 ) * 0.15 * fgNah;
  // painted plates (doku/artbible.md): two tones laid with a broad brush, cooler towards the feet, a light edge drawn by hand and not everywhere
  float breit = smoothstep( 0.46, 0.54, fgRausch( vRuhe * vec3( 5.0, 2.2, 5.0 ) + 0.5 * fgRausch( vRuhe * 13.0 ) ) ); diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( 0.83, 0.82, 0.93 ), vec3( 1.05, 1.03, 0.99 ), breit ), fgNah );
  diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( 0.72, 0.68, 0.84 ), vec3( 1.0 ), smoothstep( 0.0, 0.75, vRuhe.y ) ), 0.7 * fgNah );
  float schmutz = smoothstep( 0.6, 0.66, fgRausch( vec3( vRuhe.x * 17.0, vRuhe.y * 3.0, vRuhe.z * 17.0 ) + 9.0 ) ); diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.7, 0.62, 0.6 ), schmutz * 0.45 * fgNah );
  diffuseColor.rgb *= 1.0 + 0.3 * fgNah * smoothstep( 0.55, 0.7, vStoff.z ) * step( 0.42, fgRausch( vRuhe * 9.0 + 30.0 ) );
  float hell = dot( diffuseColor.rgb, vec3( 0.33 ) ), ab = smoothstep( 0.72, 0.98, vStoff.z ) * smoothstep( 0.7, 0.76, fgRausch( vRuhe * 95.0 ) * 0.55 + fgRausch( vRuhe * 21.0 + 3.0 ) * 0.5 );
  diffuseColor.rgb = mix( diffuseColor.rgb, hell > 0.25 ? vec3( 0.11, 0.12, 0.16 ) : vec3( 0.42, 0.45, 0.5 ), ab * 0.8 * fgNah );
 }
 float fgS = vSchaden - 5.0 * fgHollow;
 if ( fgS > 0.02 && ! fgRiss ) {
  float weit = length( vViewPosition ), wo = fgRausch( vBruch * 3.1 + 4.0 ), a = abs( fgEckig( vBruch * 6.5 + 2.0 ) - 0.5 ), b = abs( fgEckig( vBruch * 10.0 + 11.0 ) - 0.52 );
  float da = min( fgS, 1.0 ), breit = 0.017 + 0.009 * fgS + 0.0014 * weit, ort = smoothstep( 0.62 - 0.15 * fgS, 0.5 - 0.15 * fgS, wo );   // fern breiter, damit man sie auf 15 m liest
  fgSprung = da * uRisse * max( ( 1.0 - smoothstep( breit, breit * 1.5, a ) ) * ort, ( 1.0 - smoothstep( breit, breit * 1.5, b ) ) * ort * clamp( fgS - 0.6, 0.0, 1.0 ) );
  float kratz = smoothstep( 0.74, 0.8, fgRausch( vec3( vBruch.x * 9.0 + vBruch.y * 26.0, vBruch.y * 9.0 - vBruch.x * 30.0, vBruch.z * 40.0 ) ) ) * da;
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.13, 0.12, 0.17 ), kratz * 0.75 * ( 1.0 - fgHollow ) );
  float mehr = clamp( fgS - 1.0, 0.0, 1.0 ) + 0.75 * clamp( fgS - 2.0, 0.0, 1.0 ), russ = smoothstep( 0.72, 0.42, fgRausch( vBruch * 4.3 + 21.0 ) ) * mehr; diffuseColor.rgb *= 1.0 - 0.62 * min( 1.0, russ );
  float l = fgEckig( vBruch * 4.4 + 31.0 ) + 0.12 * ( fgEckig( vBruch * 13.0 ) - 0.5 ), g = 0.335 + 0.065 * ( mehr - 1.0 ); fgLoch = step( l, g ) * step( 0.5, mehr );   // hier fehlt die Platte: Rippen und Dunkel
  diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * 1.3 + 0.12, step( l, g + 0.022 ) * step( 0.5, mehr ) * ( 1.0 - fgHollow ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.035, 0.03, 0.06 ) + vec3( 0.10, 0.10, 0.14 ) * step( 0.55, fract( vBruch.y * 42.0 + vBruch.x * 9.0 ) ), fgLoch );
  fgGlut = smoothstep( g - 0.1, g - 0.17, l ) * clamp( fgS - 2.0, 0.0, 1.0 );   // unter 20 %: tief innen glüht es
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.03, 0.02, 0.055 ), fgSprung * ( 1.0 - fgLoch ) );
 }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n if ( vStoff.x > 0.001 ) roughnessFactor = fgRiss ? 1.0 : vStoff.x;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n { float fgK = 1.0 - abs( dot( normal, normalize( vViewPosition ) ) ); if ( ! fgRiss && fgFarbe.b > fgFarbe.g * 2.2 && fgFarbe.r > fgFarbe.g * 1.4 ) totalEmissiveRadiance += vec3( 1.0, 0.1, 0.6 ) * smoothstep( 0.56, 0.62, fgK ) * 0.75 + vec3( 0.3, 0.05, 0.6 ) * smoothstep( 0.36, 0.42, fgK ) * 0.16; }\n if ( fgHollow > 0.5 ) totalEmissiveRadiance += vec3( 0.75, 0.16, 1.5 ) * max( fgSprung, fgLoch * 0.8 ); else totalEmissiveRadiance += vec3( 0.75, 0.13, 0.02 ) * fgGlut;\n if ( fgRiss ) totalEmissiveRadiance += fgAndere( fgFarbe, normal, vViewPosition );').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n if ( vStoff.x > 0.001 ) metalnessFactor = vStoff.y;');
}
