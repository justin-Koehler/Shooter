// The tear on Fulton Avenue (Justin, 30 Dec, 21:37: "one perfect tear in the dimension"): in the sunny street the world opens like a
// ripped comic page, and behind it stands the other Brooklyn (echo.js). That world is drawn with the player's own camera into a picture of its
// own, and the opening shows the part of it that lies behind it, so the view shifts with every step as through a real window.
// From inside out: white-gold core, dark gap, white fibres of the paper, curled scraps of the page, violet stain with dots, thin branching cracks.
import * as THREE from 'three';
import { S, F, Form, lcg } from './brooklynform.js';
import { grundStoff } from './brooklynstoff.js';
import { Echo, EchoStadt } from './echo.js';

export const ORT = [0.2, 0, 24.4], DREH = 0.3, HOCH = 7.8, NAH = 27, FERN = 75;
// the big one in Ground Zero (his section 3): behind the crystal, about 70 metres high, seen from Station 9 and Downtown
export const GROSS = { ort: [346, -3, -287], dreh: -1.25, sx: 7.5, sy: 10, nah: 1e9, fern: 1e9, strasse: false, stadt: true };
const KLEIN = { ort: ORT, dreh: DREH, sx: 1, sy: 1, nah: NAH, fern: FERN, strasse: true, stadt: false };
const REIHEN = 72, STUFE = { hoch: { r: 0.8, m: 4, h: /^b_bau_(-1|0),(0|-1|-2|-3|1)$/ }, mittel: { r: 0.6, m: 2, h: /^b_bau_(-1|0),(0|-1|-2|1)$/ }, niedrig: { r: 0.5, m: 0, h: /^b_bau_(-1|0),(0|-1|1)$/ }, kartoffel: { r: 0.5, m: 0, h: /^b_bau_(-1|0),(0|1)$/ } };
const AUF = `uniform float uAuf, uZeit; float auf( float t ) { float k = clamp( uAuf * 1.9 - abs( t - 0.3 ) * 1.25, 0.0, 1.0 ); return k * k * ( 3.0 - 2.0 * k ) * ( 1.0 + 0.012 * sin( uZeit * 1.7 + t * 9.0 ) ); }\n`;
const LAERM = `float hz( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
  float rz( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hz( i ), hz( i + vec2( 1.0, 0.0 ) ), f.x ), mix( hz( i + vec2( 0.0, 1.0 ) ), hz( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }\n`;
const ENDE = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

// outline: x of both edges at even heights; teeth of uneven length, as paper tears
export function umriss() {
  const r = lcg(1907), seite = () => { const P = [[0, 0]]; let t = 0, w = 1; while (t < 1) { t += 0.02 + r() * r() * 0.17; P.push([Math.min(t, 1), w * (0.04 + r() * r() * 0.52)]); w = -w; } return (t) => { let i = 1; while (i < P.length - 1 && P[i][0] < t) i++; const [a, b] = [P[i - 1], P[i]]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0] || 1); }; };
  const l = seite(), q = seite(), aus = [];
  for (let i = 0; i <= REIHEN; i++) { const t = i / REIHEN, m = 0.35 * Math.sin(t * 5.2) + 0.75 * t * t, b = 1.72 * Math.pow(1 - t, 0.62) * (1 + 1.55 * t); const z = Math.min(1, (1 - t) * 6); aus.push({ t, y: t * HOCH - 0.03, m, l: m - b - l(t) * z, r: m + b + q(t) * z }); }
  return aus;
}

export class Dimensionsriss {
  constructor(scene, art = KLEIN) {
    this.art = art; const g = this.netz = new THREE.Group(); g.position.set(...art.ort); g.rotation.y = art.dreh; g.scale.set(art.sx, art.sy, art.sx); g.visible = false; g.name = 'dimensionsriss'; scene.add(g); g.updateMatrixWorld(true); this.welt = scene;
    this.auf = 0; this.gesehen = false; this.stufe = ''; this.u = { uAuf: { value: 0 }, uZeit: { value: 0 }, uBild: { value: null }, uFlaeche: { value: new THREE.Vector2(1, 1) }, uLicht: { value: new THREE.Color(1, 1, 1) }, uPuls: { value: 0 } };
    this.U = umriss(); this._oeffnung(); this._saum(); this._fetzen(); if (art.strasse) this._strasse(); this._splitter(); this.echo = null; this.ziel = null;
  }
  _netz(p, a, ix, vs, fs, opt = {}) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); for (const [k, [v, n]] of Object.entries(a)) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); g.setIndex(ix);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide, vertexShader: AUF + vs, fragmentShader: 'uniform float uZeit, uPuls; uniform vec3 uLicht;\n' + LAERM + fs, ...opt })); m.frustumCulled = false; this.netz.add(m); return m; }
  _oeffnung() {
    const p = [], u = [], ix = [], N = 8; this.U.forEach((q, i) => { for (let j = 0; j <= N; j++) { const s = j / N, x = q.l + (q.r - q.l) * s; p.push(x, q.y, 0); u.push(q.m, q.t, Math.min(s, 1 - s) * (q.r - q.l)); if (i < REIHEN && j < N) { const a = i * (N + 1) + j, b = a + N + 1; ix.push(a, a + 1, b + 1, a, b + 1, b); } } });
    this.fenster = this._netz(p, { aM: [u, 3] }, ix, `attribute vec3 aM; varying vec3 vL; varying float vD; void main() { float k = auf( aM.y ); vec3 q = position; q.x = mix( aM.x, q.x, k ); vD = aM.z * k; vL = q; gl_Position = projectionMatrix * modelViewMatrix * vec4( q, 1.0 ); }`,
      `uniform sampler2D uBild; uniform vec2 uFlaeche; varying vec3 vL; varying float vD;
      void main() { vec2 q = vL.xy; float n = rz( q * 7.0 ), f = rz( q * 26.0 ), d = vD - 0.03 * n; vec2 s = gl_FragCoord.xy / uFlaeche;
        s += 0.012 * ( vec2( rz( q * 3.0 + uZeit * 0.6 ), rz( q * 3.0 - uZeit * 0.5 + 9.0 ) ) - 0.5 ) * smoothstep( 0.5, 0.0, d ); vec3 c = texture2D( uBild, s ).rgb;   // the air trembles along the edge
        float br = 0.028 + 0.03 * rz( q * 3.0 + 4.0 ) + 0.02 * uPuls; c = mix( c * vec3( 0.55, 0.4, 0.9 ), c, smoothstep( 0.05, 0.42 + 0.2 * n, d ) );
        c = mix( vec3( 0.03, 0.008, 0.06 ), c, smoothstep( br * 1.6, br * 2.4 + 0.02 * f, d ) );   // dark gap behind the light
        float strom = 0.75 + 0.5 * smoothstep( 0.6, 0.8, rz( vec2( q.y * 1.4 - uZeit * 1.6, sign( q.x ) * 4.0 ) ) ); vec3 gold = mix( vec3( 1.7, 0.72, 0.1 ), vec3( 2.6, 2.1, 1.35 ), smoothstep( br * 1.1, br * 0.35, d ) ) * strom;
        c = mix( c, gold, smoothstep( br * 1.6, br * 1.3, d ) ); gl_FragColor = vec4( c, 1.0 ); ${ENDE} }`);
  }
  // what the tear does to the page round it: a flat fringe, 0 at the outline … 1 far out
  _saum() {
    const p = [], u = [], ix = [], B = [0, 0.05, 0.16, 0.5, 1.5]; let n = 0;
    for (const s of ['l', 'r']) { const v = s === 'l' ? -1 : 1; this.U.forEach((q, i) => { B.forEach((b, j) => { p.push(q[s] + v * b * (1 - 0.35 * q.t), q.y + (q.t > 0.93 ? b * (q.t - 0.93) * 12 : 0), 0.012 + 0.004 * j); u.push(q.m, q.t, b); if (i < REIHEN && j < B.length - 1) { const a = n + j, c = a + B.length; ix.push(a, a + 1, c + 1, a, c + 1, c); } }); n += B.length; }); }
    this._netz(p, { aM: [u, 3] }, ix, `attribute vec3 aM; varying vec3 vL; varying float vD, vK; void main() { float k = auf( aM.y ); vec3 q = position; q.x = mix( aM.x, q.x, k ); vK = k; vD = aM.z; vL = q; gl_Position = projectionMatrix * modelViewMatrix * vec4( q, 1.0 ); }`,
      `varying vec3 vL; varying float vD, vK; void main() { vec2 q = vL.xy; float f = rz( q * 34.0 ), g = rz( q * 5.0 ), pa = 0.035 + 0.11 * smoothstep( 0.35, 0.75, g ) + 0.03 * f; vec3 c; float a;
        if ( vD < pa ) { c = vec3( 0.95, 0.9, 0.8 ) * ( 0.7 + 0.3 * f ) * uLicht; c = mix( c, vec3( 0.55, 0.42, 0.62 ) * uLicht, smoothstep( 0.6, 1.0, vD / pa ) * 0.7 ); a = 1.0; }   // fibres of the page
        else { float x = vD - pa, ast = abs( rz( q * vec2( 1.7, 1.3 ) + 0.35 * vec2( rz( q * 6.0 ), rz( q * 6.0 + 5.0 ) ) ) - 0.5 ), reich = smoothstep( 0.95, 0.1, x + 0.5 * ( rz( q * 1.5 + 8.0 ) - 0.5 ) );
          vec2 z = mat2( 0.8, 0.6, -0.6, 0.8 ) * q * 13.0; float punkt = step( length( fract( z ) - 0.5 ), 0.46 * reich * reich );
          float naht = smoothstep( 0.02, 0.008, ast ) * reich, kern = smoothstep( 0.007, 0.003, ast ) * smoothstep( 0.75, 0.1, x ); c = mix( vec3( 0.32, 0.08, 0.62 ), vec3( 0.05, 0.015, 0.1 ), naht ); c = mix( c, vec3( 2.2, 1.25, 0.35 ) * ( 0.8 + 0.4 * uPuls ), kern );
          a = max( max( punkt * 0.5, 0.42 * smoothstep( 0.22, 0.0, x ) ), max( naht * 0.9, kern ) ); a *= smoothstep( 1.3, 0.8, x ); }
        a *= smoothstep( 0.05, 0.4, vK ); if ( a < 0.02 ) discard; gl_FragColor = vec4( c, a ); ${ENDE} }`, { transparent: true, depthWrite: false });
  }
  // scraps of the page, bent back towards us: a printed face and a pale back
  _fetzen() {
    const r = lcg(612), p = [], u = [], v = [], ix = [], M = 7; let n = 0;
    for (const s of ['l', 'r']) { const w = s === 'l' ? -1 : 1; let i = 2; while (i < REIHEN - 5) { const h = 3 + Math.floor(r() * r() * 13), a = this.U[i], b = this.U[Math.min(REIHEN - 1, i + h)], L = (0.25 + r() * 0.9) * (h / 7 + 0.4), schief = (r() - 0.65) * 0.9 * L, dreh = 1.5 + r() * 1.7, id = r();
      const mx = (a[s] + b[s]) / 2, my = (a.y + b.y) / 2;
      for (let j = 0; j <= M; j++) { const k = j / M, wi = dreh * k, R = L / dreh, raus = R * Math.sin(wi), vor = R * (1 - Math.cos(wi)), e = 1 - Math.pow(k, 1.4) * 0.97; for (let q = 0; q <= 2; q++) { const c = q / 2, bx = mx + (a[s] + (b[s] - a[s]) * c - mx) * e, by = my + (a.y + (b.y - a.y) * c - my) * e; p.push(bx + w * raus, by + schief * k, 0.02 + vor + 0.05 * Math.sin(k * 3.1) * (c - 0.5)); u.push(a.m, a.t, k); v.push(c, id, Math.cos(wi) * w, Math.sin(wi)); if (j < M && q < 2) { const o = n + j * 3 + q; ix.push(o, o + 1, o + 4, o, o + 4, o + 3); } } }
      n += (M + 1) * 3; i += h + Math.floor(r() * r() * 6); } }
    this._netz(p, { aM: [u, 3], aV: [v, 4] }, ix, `attribute vec3 aM; attribute vec4 aV; varying vec3 vL, vN; varying vec4 vV; varying float vK; void main() { float k = auf( aM.y ); vec3 q = position; q.x = mix( aM.x, q.x, k ); q.z *= k; q.z += 0.05 * aM.z * aM.z * sin( uZeit * ( 1.6 + aV.y ) + aV.y * 40.0 ); vK = aM.z; vV = aV; vL = q; vN = vec3( - aV.w * sign( aV.z + 0.0001 ), 0.0, abs( aV.z ) ); gl_Position = projectionMatrix * modelViewMatrix * vec4( q, k > 0.02 ? 1.0 : 0.0 ); }`,
      `varying vec3 vL, vN; varying vec4 vV; varying float vK; void main() { vec2 q = vL.xy; float f = rz( vec2( vV.x * 9.0 + vV.y * 50.0, vK * 14.0 ) ), rand = min( min( vV.x, 1.0 - vV.x ) * 2.0, 1.0 - vK ); vec3 c;
        // the printed face shows sky and brick of our street, the back is bare paper with the ink shining through
        vec3 druck = vV.y < 0.4 ? vec3( 0.16, 0.42, 0.85 ) : vV.y < 0.75 ? vec3( 0.75, 0.24, 0.13 ) : vec3( 0.95, 0.62, 0.2 ); vec2 z = mat2( 0.8, 0.6, -0.6, 0.8 ) * vec2( vV.x * 0.5 + q.y, vK ) * 16.0; float pu = length( fract( z ) - 0.5 );
        vec3 back = vec3( 0.93, 0.86, 0.74 ) * ( 0.86 + 0.2 * step( 0.45, f ) ); back = mix( back, mix( back, druck, 0.45 ), step( pu, 0.2 + 0.16 * vK ) ); vec3 vorn = mix( druck, druck * 1.5 + 0.08, step( pu, 0.3 ) );
        float s = 0.5 + 0.5 * dot( normalize( vN ), normalize( vec3( 0.55, 0.0, 0.8 ) ) ); c = mix( back, vorn, gl_FrontFacing ? 0.0 : 0.0 ); c *= mix( vec3( 0.42, 0.32, 0.62 ), vec3( 1.0 ), smoothstep( 0.42, 0.5, s ) );
        c = mix( c, vec3( 0.07, 0.03, 0.1 ), smoothstep( 0.1, 0.05, rand + 0.05 * ( f - 0.5 ) ) * 0.85 ); c += vec3( 1.1, 0.55, 0.12 ) * smoothstep( 0.22, 0.0, vK ) * ( 0.5 + 0.4 * uPuls );
        gl_FragColor = vec4( c * uLicht, 1.0 ); ${ENDE} }`);
  }
  // the road: it breaks from the foot of the tear towards us; plates of asphalt stand up along the gap and carry their piece of the yellow line with them
  _strasse() {
    const r = lcg(88), p = [], u = [], ix = []; let n = 0; this.platten = [];
    const riss = (x, z, a, L, b, tief) => { const P = [[x, z, b]]; let w = a, l = 0; while (l < L) { const d = 0.25 + r() * 0.45; l += d; w = a + (r() - 0.5) * 1.5; x += Math.sin(w) * d; z += Math.cos(w) * d; P.push([x, z, b * Math.pow(Math.max(0, 1 - l / L), 0.7)]); if (tief && r() < 0.42 && l < L * 0.8) riss(x, z, a + (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.6), L * (0.2 + r() * 0.25), b * 0.45, tief - 1); }
      let s = 0; P.forEach(([px, pz, pb], i) => { const v = P[Math.min(i + 1, P.length - 1)], q = P[Math.max(i - 1, 0)], dx = v[0] - q[0], dz = v[1] - q[1], h = Math.hypot(dx, dz) || 1; if (i) s += Math.hypot(px - P[i - 1][0], pz - P[i - 1][1]); for (let j = -2; j <= 2; j++) { const k = pb * (Math.abs(j) === 2 ? 1 : 0.5) * Math.sign(j) + (Math.abs(j) === 2 ? 0.16 * Math.sign(j) : 0); p.push(px + dz / h * k, 0.026 + 0.0005 * n / 40, pz - dx / h * k); u.push(j / 2, s, pb); } if (i) { for (let j = 0; j < 4; j++) { const o = n + (i - 1) * 5 + j; ix.push(o, o + 5, o + 6, o, o + 6, o + 1); } } }); n += P.length * 5; return P; };
    const H = riss(0.1, 0.05, 0.1, 7.5, 0.3, 2); riss(-1.6, 0.05, -0.8, 3.2, 0.14, 1); riss(1.7, 0.05, 0.9, 3.6, 0.15, 1); riss(0.4, -0.05, 3.0, 2.5, 0.2, 1);
    this._netz(p, { aM: [u, 3] }, ix, `attribute vec3 aM; varying vec3 vL; varying vec3 vM; void main() { vM = aM; vL = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); vM.z = aM.z * smoothstep( 0.0, 1.0, uAuf * 9.0 - length( position.xz ) ); }`,
      `varying vec3 vL, vM; void main() { vec2 q = vL.xz; float a = abs( vM.x ), e = a + 0.22 * ( rz( q * 7.0 ) - 0.5 ), f = rz( vec2( vM.y * 1.2 - uZeit * 0.9, 3.0 ) ); if ( vM.z < 0.004 ) discard; float b = max( vM.z, 0.02 ), k = 0.035 / ( b + 0.05 );
        vec3 c = mix( vec3( 0.13, 0.02, 0.3 ), vec3( 0.015, 0.006, 0.035 ), smoothstep( 0.12, 0.4, e ) ); c = mix( c, vec3( 1.9, 0.8, 0.12 ), smoothstep( k + 0.07, k + 0.02, a ) ); c = mix( c, vec3( 2.8, 2.2, 1.3 ), smoothstep( k * 0.6 + 0.02, k * 0.3, a ) * ( 0.6 + 0.6 * step( 0.5, f ) + 0.3 * uPuls ) );
        float al = smoothstep( 0.74, 0.62, e ); vec2 z = mat2( 0.8, 0.6, -0.6, 0.8 ) * q * 13.0; float pu = step( length( fract( z ) - 0.5 ), 0.42 * smoothstep( 1.0, 0.7, a ) ); if ( al < 0.5 ) c = vec3( 0.2, 0.05, 0.42 ); al = max( al, pu * 0.55 ); if ( al < 0.02 ) discard; gl_FragColor = vec4( c, al ); ${ENDE} }`, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    // plates
    const f = new Form(), grau = F('#4a4f58'), kante = F('#3a3140'), gelb = F('#e0a030');
    H.forEach(([x, z, b], i) => { if (i < 1 || b < 0.05) return; for (const s of [-1, 1]) { if (r() < 0.3) continue; const w = 0.5 + r() * 0.75, l = 0.45 + r() * 0.5, h = 0.05 + b * (0.25 + r() * 0.8), a = r() * 0.7 - 0.35, e = [[0, -l / 2], [w * 0.9, -l * 0.6], [w * 1.1, l * 0.3], [w * 0.4, l * 0.65], [-0.02, l * 0.4]].map(([q, k]) => [s * (b + 0.02 + q), k]);
      f.in(x, 0.02, z, a, () => { const y = ([q]) => h * Math.max(0, 1 - (Math.abs(q) - b) / w) + 0.012, o = e.map((q) => [q[0], y(q), q[1]]), m = [e.reduce((t, q) => t + q[0], 0) / 5, 0, e.reduce((t, q) => t + q[1], 0) / 5]; m[1] = y(m) + 0.01; for (let j = 0; j < 5; j++) { const q = o[j], t = o[(j + 1) % 5]; f.quad(m, q, t, m, grau, 0, [0, 1, 0]); f.quad(q, t, [t[0], -0.05, t[2]], [q[0], -0.05, q[2]], kante, 7, [q[0] + t[0] - 2 * m[0], 0, q[2] + t[2] - 2 * m[2]]); }
        if (r() < 0.4) { const g = s * (b + w * 0.45); f.quad([g - 0.06, y([g - 0.06]) + 0.022, -l * 0.42], [g + 0.06, y([g + 0.06]) + 0.022, -l * 0.42], [g + 0.06, y([g + 0.06]) + 0.022, l * 0.38], [g - 0.06, y([g - 0.06]) + 0.022, l * 0.38], gelb, 4, [0, 1, 0]); } }); } });
    const m = this.stuecke = new THREE.Mesh(f.geometrie(), grundStoff()); m.receiveShadow = m.castShadow = true; this.netz.add(m);
  }
  // scraps of paper and stone that hang in the air and slowly drift into the opening
  _splitter() {
    const r = lcg(9), n = 90, a = [], g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1, 2, 1)); for (let i = 0; i < n; i++) { const q = this.U[2 + Math.floor(r() * (REIHEN - 6))], s = r() < 0.5 ? 'l' : 'r'; a.push(q[s] + (s === 'l' ? -1 : 1) * r() * r() * 2.2, q.y + (r() - 0.5), 0.2 + r() * r() * 2.6, r()); } g.setAttribute('aO', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.instanceCount = n;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide, vertexShader: AUF + `attribute vec4 aO; varying float vI; varying vec2 vU; varying float vS; mat3 dr( vec3 a, float w ) { float s = sin( w ), c = cos( w ), o = 1.0 - c; return mat3( o * a.x * a.x + c, o * a.x * a.y + a.z * s, o * a.z * a.x - a.y * s, o * a.x * a.y - a.z * s, o * a.y * a.y + c, o * a.y * a.z + a.x * s, o * a.z * a.x + a.y * s, o * a.y * a.z - a.x * s, o * a.z * a.z + c ); }
      void main() { vI = aO.w; vU = uv; float t = fract( uZeit * ( 0.03 + 0.03 * aO.w ) + aO.w * 7.0 ), g = 0.05 + 0.17 * fract( aO.w * 13.0 ); vec3 q = position * vec3( g, g * ( 0.5 + fract( aO.w * 5.0 ) ), 1.0 ); q.x += 0.4 * q.y; q.z += 0.25 * position.x * position.x * g; vec3 a = normalize( vec3( fract( aO.w * 31.0 ) - 0.5, 0.7, fract( aO.w * 17.0 ) - 0.5 ) ); mat3 R = dr( a, uZeit * ( 0.3 + aO.w ) + aO.w * 40.0 ); vS = abs( ( R * vec3( 0.0, 0.0, 1.0 ) ).y ); vec3 o = aO.xyz; o.z *= 1.0 - 0.75 * t; o.y += 0.7 * t + 0.1 * sin( uZeit + aO.w * 20.0 ); q *= smoothstep( 0.0, 0.1, t ) * smoothstep( 1.0, 0.85, t ) * auf( 0.4 ); gl_Position = projectionMatrix * modelViewMatrix * vec4( R * q + o, 1.0 ); }`,
      fragmentShader: `uniform vec3 uLicht; varying float vI, vS; varying vec2 vU; void main() { vec3 c = vI < 0.55 ? vec3( 0.93, 0.86, 0.74 ) : vI < 0.75 ? vec3( 0.7, 0.26, 0.16 ) : vI < 0.9 ? vec3( 0.2, 0.42, 0.8 ) : vec3( 1.9, 0.9, 0.2 ); c *= vI < 0.9 ? mix( vec3( 0.45, 0.35, 0.66 ), vec3( 1.0 ), step( 0.45, vS ) ) * uLicht : vec3( 1.0 ); gl_FragColor = vec4( c, 1.0 ); ${ENDE} }` })); m.frustumCulled = false; this.netz.add(m);
  }

  // local position of a point: x across, y up, z before the opening
  lokal(k) { return this.netz.worldToLocal(_v.copy(k)); }
  _echo() { const a = this.art; return this.echo || (this.echo = a.stadt ? new EchoStadt(a.ort, a.dreh) : new Echo(a.ort, a.dreh)); }
  // da: this is a time when it may exist (free city after mission 2); renderer and camera of the frame; W.licht colour of the day
  schritt(dt, renderer, k, stufe, da, { licht = null, blitze = true } = {}) {
    const l = this.lokal(k.position), A = this.art, d = Math.hypot(k.position.x - A.ort[0], k.position.z - A.ort[2]); if (da && this.auf === 0 && d < A.nah) this.offen = true; if (!da || d > A.fern) this.offen = false;
    this.auf = Math.min(1, Math.max(0, this.auf + (this.offen ? dt / 2.6 : -dt / 1.2))); const an = this.netz.visible = this.auf > 0.001; if (!an) return;
    const u = this.u; u.uAuf.value = this.auf; u.uZeit.value += dt; u.uPuls.value = Math.pow(Math.max(0, Math.sin(u.uZeit.value * 1.15)), 6); if (licht) u.uLicht.value.copy(licht);
    const E = this._echo(), T = STUFE[stufe] || STUFE.mittel; if (this.stufe !== stufe) { this.stufe = stufe; E.nimm(this.welt, A.stadt ? /^st_fern/ : T.h); E.regen.instanceCount = stufe === 'hoch' ? 900 : stufe === 'mittel' ? 600 : 300; if (this.ziel) { this.ziel.dispose(); this.ziel = null; } }
    E.schritt(dt, k.position, this.auf >= 1 && d < 15 && l.z > 0, blitze);
    // the part of the screen that shows the opening; outside of it nothing of the other world is drawn
    renderer.getDrawingBufferSize(u.uFlaeche.value); const W = u.uFlaeche.value.x, H = u.uFlaeche.value.y; let x0 = 1, x1 = -1, y0 = 1, y1 = -1, nah = false; k.updateMatrixWorld();
    for (const q of this.U) for (const x of [q.l, q.r]) { _p.set(x, q.y, 0, 1).applyMatrix4(this.netz.matrixWorld).applyMatrix4(k.matrixWorldInverse).applyMatrix4(k.projectionMatrix); if (_p.w < 0.1) { nah = true; continue; } const a = _p.x / _p.w, b = _p.y / _p.w; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
    if (nah) { x0 = y0 = -1; x1 = y1 = 1; } x0 = Math.max(-1, x0 - 0.02); x1 = Math.min(1, x1 + 0.02); y0 = Math.max(-1, y0 - 0.02); y1 = Math.min(1, y1 + 0.02); if (x0 >= x1 || y0 >= y1) return;
    const b = Math.max(64, Math.round(W * T.r)), h = Math.max(64, Math.round(H * T.r)); if (!this.ziel) { this.ziel = new THREE.WebGLRenderTarget(b, h, { type: THREE.HalfFloatType, samples: T.m }); this.ziel.texture.generateMipmaps = false; } else if (this.ziel.width !== b || this.ziel.height !== h) this.ziel.setSize(b, h);
    const s = l.z >= 0 ? -1 : 1, n = _n.set(0, 0, s).applyQuaternion(this.netz.quaternion); E.u.uEbene.value.set(n.x, n.y, n.z, -(n.x * A.ort[0] + n.z * A.ort[2]) + 0.01);
    const alt = renderer.getRenderTarget(), auto = renderer.autoClear, sch = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.autoClear = true;
    const z = this.ziel; z.scissorTest = true; z.scissor.set(Math.floor((x0 + 1) / 2 * b), Math.floor((y0 + 1) / 2 * h), Math.ceil((x1 - x0) / 2 * b) + 1, Math.ceil((y1 - y0) / 2 * h) + 1);
    renderer.setRenderTarget(z); renderer.render(E.scene, k); renderer.setRenderTarget(alt); renderer.autoClear = auto; renderer.shadowMap.enabled = sch; u.uBild.value = z.texture;
  }
  // jump ahead, for pictures
  vor(sek, k) { this.offen = true; this.auf = 1; this._echo(); this.u.uZeit.value = sek; for (let t = 0; t < sek; t += 0.1) this.echo.schritt(0.1, k.position, true, false); }
  // nobody walks through: keeps the player's feet out of the opening
  halte(k) { if (this.auf < 0.3 || this.art.stadt) return; const l = this.lokal(k); if (l.y > HOCH || Math.abs(l.x) > 2.6 || Math.abs(l.z) > 0.7) return; l.z = l.z >= 0 ? 0.7 : -0.7; this.netz.localToWorld(l); k.x = l.x; k.z = l.z; }
}
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _p = new THREE.Vector4();
