// What the ground and the feet of the walls know about their neighbours (Justin, 30 Dec, 14:29: sections 2.2 and 2.3).
// Two pictures of the whole city, computed once from the plan:
//   feld:  R distance to the next building (0..WEIT metres), G how much steel hangs above (elevated railway, bridges),
//          B how near a trunk is (moss, moist earth, leaves), A how near something people stand at is (bench, lamp, stall: worn grass)
//   hoehe: height of the ground, so the painted light on a wall starts at ITS pavement, also on the hills
// bodenlicht() darkens the ground along buildings, warms it in front of sunlit walls and lets turquoise fall from the steel.
// kontakt(): one soft violet spot around everything small that stands on the ground, the whole city in one draw call.
import * as THREE from 'three';
import { KARTE, hoeheBei } from './stadtplan.js';
import { SONNENRICHTUNG } from './comic.js';
import { v3, wahl } from './farben.js';

export const WEIT = 6;
const f = (v) => v.toFixed(2);
const flaeche = () => (KARTE.gross ? { x0: -430, z0: -420, w: 760, t: 800 } : { x0: -110, z0: -130, w: 280, t: 290 });
const masse = (b) => (b.dreh !== undefined ? { x: b.cx, z: b.cz, hw: b.hw, hd: b.hd, c: b.c, s: b.s } : { x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, hw: (b.x1 - b.x0) / 2, hd: (b.z1 - b.z0) / 2, c: 1, s: 0 });

export function baueBodenfeld(kaesten) {
  const F = flaeche(), g = 0.8, b = Math.round(F.w / g), t = Math.round(F.t / g), d = new Uint8Array(b * t * 4), hb = F.w / 2, ht = F.t / 2, h = new Uint16Array(hb * ht);
  for (let i = 0; i < d.length; i += 4) d[i] = 255;
  for (let j = 0; j < ht; j++) for (let i = 0; i < hb; i++) h[j * hb + i] = THREE.DataUtils.toHalfFloat(hoeheBei(F.x0 + i * 2 + 1, F.z0 + j * 2 + 1));
  const male = (k, rand, tu, innen = false) => {
    const m = masse(k), rx = m.hw * Math.abs(m.c) + m.hd * Math.abs(m.s) + rand, rz = m.hw * Math.abs(m.s) + m.hd * Math.abs(m.c) + rand;
    const i0 = Math.max(0, Math.floor((m.x - rx - F.x0) / g)), i1 = Math.min(b - 1, Math.ceil((m.x + rx - F.x0) / g)), j0 = Math.max(0, Math.floor((m.z - rz - F.z0) / g)), j1 = Math.min(t - 1, Math.ceil((m.z + rz - F.z0) / g));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = F.x0 + (i + 0.5) * g - m.x, z = F.z0 + (j + 0.5) * g - m.z, u = Math.abs(x * m.c + z * m.s) - m.hw, v = Math.abs(-x * m.s + z * m.c) - m.hd; tu((j * b + i) * 4, Math.max(u, v) > 0 ? Math.hypot(Math.max(u, 0), Math.max(v, 0)) : innen ? -Math.max(u, v) : 0);
    }
  };
  for (const k of kaesten) {
    if (k.tritt && !k.viadukt || k.gitter || k.rand || k.unter) continue; const m = masse(k), y = hoeheBei(m.x, m.z);
    if (k.baum) male(k, 3.4, (o, w) => { d[o + 2] = Math.max(d[o + 2], 255 * Math.max(0, 1 - w / 3.4)); });
    else if (!k.haus && !k.viadukt && k.y0 < y + 0.5 && Math.max(m.hw, m.hd) < 6) male(k, 1.7, (o, w) => { d[o + 3] = Math.max(d[o + 3], 255 * Math.max(0, 1 - w / 1.7)); });
    if (k.viadukt && k.y0 > y + 3) male(k, 4, (o, w) => { d[o + 1] = Math.max(d[o + 1], 255 * Math.max(0, 1 - w / 4)); });
    else if (k.haus && k.y0 < y + 0.5 && k.y1 > y + 1.6) male(k, WEIT, (o, w) => { d[o] = Math.min(d[o], w / WEIT * 255); }, true);   // rooms have shade along their walls too
  }
  const tex = (daten, w, hh, format, art) => { const q = new THREE.DataTexture(daten, w, hh, format, art); q.magFilter = q.minFilter = THREE.LinearFilter; q.unpackAlignment = 1; q.needsUpdate = true; return q; };
  U.uFeld.value = tex(d, b, t, THREE.RGBAFormat, THREE.UnsignedByteType); U.uFeldH.value = tex(h, hb, ht, THREE.RedFormat, THREE.HalfFloatType); U.uFeldOrt.value.set(F.x0, F.z0, 1 / F.w, 1 / F.t);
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
    c *= mix( ${v3([0.46, 0.5, 0.6], [0.5, 0.44, 0.72])}, vec3( 1.0 ), smoothstep( -0.1, 1.5, d ) ); c *= mix( ${v3([0.86, 0.87, 0.91], [0.86, 0.84, 0.95])}, vec3( 1.0 ), smoothstep( 0.8, 5.0, d ) );
    // light that comes back from its neighbours: warm in front of a wall in the sun, turquoise below the painted steel
    vec2 s = normalize( uFeldSonne.xz + 1e-4 ); float w = feldBei( p - s * 2.4 ).x * ${f(WEIT)};
    cRueck += c * vec3( 1.1, 0.42, 0.16 ) * smoothstep( 1.8, 0.0, w ) * smoothstep( -0.2, 0.9, d - w ) * 0.55; c *= mix( vec3( 1.0 ), vec3( 0.74, 0.8, 0.86 ), a.y * ${wahl('1.0', '0.0')} ); cSchein += vec3( 0.002, 0.021, 0.023 ) * a.y;   // shade and turquoise under the steel
    return c;
  }`;

export function kontakt(kaesten) {
  const A = [], B = [], C = [];
  for (const b of kaesten) {
    if (b.engine9 || b.tritt || b.rand || b.gitter || b.viadukt || b.unter) continue; const m = masse(b), h = hoeheBei(m.x, m.z); if (b.y0 > h + 0.45 || b.y1 < h + 0.25 || Math.max(m.hw, m.hd) > 14 || (b.haus && b.y1 > h + 1.6)) continue;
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
        gl_FragColor = vec4( ${v3([0.014, 0.022, 0.042], [0.022, 0.012, 0.085])}, vA.y * ( 0.45 * k * k + 0.55 * smoothstep( 0.72, 1.0, k ) ) ); }` }));
  m.name = 'b_kontakt'; m.renderOrder = 1; m.frustumCulled = false; return m;
}

// net of light under and beside water: two layers of cells that move against each other. Needs rz()
export const LICHTNETZ = `
  float lichtnetz( vec2 p, float t ) { vec2 a = p + 0.7 * vec2( rz( p * 1.1 + t * 0.3 ), rz( p * 1.1 + 9.0 - t * 0.25 ) ); float e = abs( rz( a * 1.7 + t * 0.12 ) - 0.5 ), f = abs( rz( a * 2.3 - t * 0.16 + 5.0 ) - 0.5 ); return smoothstep( 0.09, 0.0, e ) * 0.7 + smoothstep( 0.07, 0.0, f ) * 0.6; }`;

// painted meadow (Justin, 30 Dec, 14:55, 3.1). His palette: dark #425A36, middle #718A45, sun #A4B85A, dry #B7A065, earth #826347, moss #536F45.
// Base: big tones and brush strokes; detail: tufts, clover, moss, stones, leaves; macro: dry places, moist ones, worn trails. Needs rz() and hz()
export const WIESE = `
  // one tuft per cell: a fan of painted blades that grows from a dark root. x: how much blade, y: 0 root .. 1 tip
  vec2 halme( vec2 q, float g, float n ) { vec2 z = q / g, i = floor( z ), f = fract( z ) - 0.5; float h = hz( i + n ), w = ( h - 0.5 ) * 2.4; f = mat2( cos( w ), - sin( w ), sin( w ), cos( w ) ) * ( f - 0.22 * vec2( hz( i + n + 3.0 ) - 0.5, hz( i + n + 5.0 ) - 0.5 ) ); f.y += 0.3;
    float r = length( f ), a = atan( f.x, f.y ) + 0.5 * r, k = a * 5.2 + h * 3.0, id = floor( k ), l = 0.42 + 0.26 * hz( vec2( id, h * 90.0 ) ); float da = step( abs( a ), 0.85 ) * step( r, l ) * step( abs( fract( k ) - 0.5 ), 0.46 * ( 1.0 - r / l ) + 0.06 ); return vec2( da * step( 0.25, h ), r / l ); }
  vec3 wiese( vec2 q, vec3 c0, out float feucht ) {
    vec4 a = texture2D( uFeld, ( q - uFeldOrt.xy ) * uFeldOrt.zw ); float aa = length( fwidth( q ) ), nah = clamp( 1.35 - aa * 26.0, 0.0, 1.0 ), mitte = clamp( 1.3 - aa * 5.0, 0.0, 1.0 );
    float gr = rz( q * 0.085 + 3.0 ), m = rz( q * 0.42 + 17.0 ), f = rz( q * 2.6 + 5.0 ), st = rz( vec2( q.x * 1.4 + q.y * 0.5, q.y * 5.2 ) + 1.4 * f );
    float ton = gr + 0.3 * ( m - 0.5 ); vec3 c = mix( vec3( 0.054, 0.102, 0.037 ), vec3( 0.165, 0.254, 0.06 ), smoothstep( 0.22, 0.5, ton ) ); c = mix( c, vec3( 0.371, 0.479, 0.102 ), 0.62 * smoothstep( 0.5, 0.78, ton ) );
    c *= mix( 1.0, 0.84 + 0.3 * smoothstep( 0.38, 0.62, st ), mitte );   // the flat brush
    // dry places, sun-bleached; never below trees
    float tr = smoothstep( 0.6, 0.76, rz( q * 0.13 + 41.0 ) + 0.22 * ( f - 0.5 ) ) * ( 1.0 - a.b ); c = mix( c, vec3( 0.474, 0.352, 0.13 ) * ( 0.8 + 0.4 * st ), 0.55 * tr );
    feucht = smoothstep( 0.62, 0.8, rz( q * 0.11 + 77.0 ) ) * ( 1.0 - tr ); c *= mix( vec3( 1.0 ), vec3( 0.72, 0.84, 0.88 ), feucht * 0.7 );
    // two sizes of tufts, dark root and light tip; the small one goes first with the distance
    vec2 h1 = halme( q, 0.27, 0.0 ), h2 = halme( q + 0.13, 0.27, 40.0 ), h3 = halme( q * vec2( 1.0, 0.94 ) + 0.4, 0.62, 80.0 );
    c *= 1.0 - 0.2 * nah; c = mix( c, c * mix( 0.72, 1.75, h1.y ), h1.x * nah ); c = mix( c, c * mix( vec3( 0.7, 0.75, 0.8 ), vec3( 1.7, 1.55, 1.1 ), h2.y ), h2.x * nah ); c = mix( c, c * mix( 0.62, 1.5, h3.y ), h3.x * clamp( 1.3 - aa * 11.0, 0.0, 1.0 ) * 0.6 );
    c *= vec3( 1.22, 1.72, 1.6 );   // the golden sun eats green: laid on brighter, so his colours arrive on the screen
    // clover in groups: three round leaves with a light mark
    float kl = smoothstep( 0.6, 0.64, rz( q * 0.55 + 23.0 ) ) * ( 1.0 - tr ); if ( kl * nah > 0.01 ) { vec2 z = q / 0.135, i = floor( z ), k = ( fract( z ) - 0.5 - 0.3 * vec2( hz( i + 11.0 ) - 0.5, hz( i + 12.0 ) - 0.5 ) ) * 0.135; float r = length( k ), w = atan( k.y, k.x ) + 6.28 * hz( i + 13.0 ), rk = 0.05 * ( 0.35 + 0.65 * abs( cos( 1.5 * w ) ) );
      c = mix( c, r < rk * 0.62 && r > rk * 0.48 ? vec3( 0.36, 0.66, 0.28 ) : vec3( 0.1, 0.34, 0.09 ) * ( 0.9 + 0.5 * hz( i + 14.0 ) ), step( r, rk ) * step( 0.22, hz( i + 15.0 ) ) * kl * nah ); if ( hz( i + 16.0 ) > 0.965 && r < 0.022 ) c = vec3( 0.85, 0.72, 0.78 ); }
    // moss and moist earth round the trunks
    float mo = smoothstep( 0.28, 0.5, a.b + 0.5 * ( f - 0.5 ) + 0.3 * ( m - 0.5 ) ); c = mix( c, vec3( 0.11, 0.27, 0.1 ) * ( 0.75 + 0.6 * step( 0.5, rz( q * 11.0 ) ) ), mo * 0.75 );
    // earth: where people stand, along trails, below trunks. Torn edge with a dark lip, stones, the brush again
    float pfad = smoothstep( 0.05, 0.0, abs( rz( q * 0.045 + 60.0 ) - 0.5 ) ) * smoothstep( 0.45, 0.6, rz( q * 0.1 + 8.0 ) ), e = max( max( a.a * 1.05, pfad * 0.85 ), smoothstep( 0.55, 1.0, a.b ) ) + 0.55 * ( f - 0.5 ) + 0.3 * ( m - 0.5 ) + 0.16 * ( rz( q * 9.0 ) - 0.5 );
    float er = smoothstep( 0.6, 0.62 + aa, e ); c *= 1.0 - 0.4 * smoothstep( 0.5, 0.6, e ) * ( 1.0 - er ) * mitte;
    vec3 erde = vec3( 0.27, 0.17, 0.1 ) * ( 0.78 + 0.4 * smoothstep( 0.35, 0.65, st ) ) * mix( vec3( 1.0 ), vec3( 1.25, 1.2, 1.1 ), smoothstep( 0.7, 0.95, e ) );
    { vec2 z = q / 0.23, i = floor( z ), k = fract( z ) - 0.5 - 0.5 * ( vec2( hz( i + 21.0 ), hz( i + 22.0 ) ) - 0.5 ); float sg = 0.08 + 0.13 * hz( i + 23.0 ), d = length( k * vec2( 1.0, 1.3 ) ) ; if ( hz( i + 24.0 ) > 0.62 ) erde = mix( erde, d < sg ? mix( vec3( 0.2, 0.17, 0.19 ), vec3( 0.52, 0.44, 0.38 ), step( 0.0, k.x - k.y ) ) : erde * 0.6, step( d, sg * 1.3 ) * nah ); }
    c = mix( c, erde, er * 0.92 );
    // fallen leaves, most below the crowns
    { vec2 z = q / 0.3, i = floor( z ); float hh = hz( i + 31.0 ), w = 6.28 * hz( i + 32.0 ); vec2 k = fract( z ) - 0.5 - 0.4 * ( vec2( hz( i + 33.0 ), hz( i + 34.0 ) ) - 0.5 ); k = mat2( cos( w ), - sin( w ), sin( w ), cos( w ) ) * k; float l = abs( k.x ) / 0.21, o = l * l + abs( k.y ) / 0.1; if ( hh < 0.02 + 0.34 * a.b && o < 1.0 ) c = mix( c, ( hz( i + 35.0 ) < 0.5 ? vec3( 0.7, 0.27, 0.045 ) : vec3( 0.46, 0.13, 0.045 ) ) * ( abs( k.y ) < 0.012 ? 0.6 : 1.0 ), clamp( 1.6 - aa * 16.0, 0.0, 1.0 ) ); }
    return c * mix( vec3( 1.0 ), clamp( c0 / vec3( 0.18, 0.26, 0.06 ), 0.75, 1.3 ), 0.3 );   // a little of the colour the plan gave it
  }`;
