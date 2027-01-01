// Brooklyn: the way below as a picture. Subway hall with the survivors' camp, platform, maintenance tunnel, Lost & Found, cellar flight.
// All rooms are one mesh with its own small painted material: violet dark, warm pools of light that are worked out once (per corner)
// from LAMPEN_U. No real lamps, no shadows; the mesh is drawn only near an entrance or below ground.
import * as THREE from 'three';
import { Form, S, F, lcg } from './brooklynform.js';
import { beimBlick } from './sicht.js';
import { ohne, Raum } from './kollision.js';
import { BORD, planeBrooklyn } from './brooklynplan.js';
import { RAEUME, STUFEN, STATION, KELLER, TIEF, WANDHOCH, DINGE_U, LAMPEN_U, loch } from './brooklynuntenplan.js';
import { MOEBEL, wandschmuck } from './brooklynuntending.js';
import { ubahnDinge } from './stadt_ubahn.js';
import { BILDER, text, kreis, spruehen, mensch, HAND } from './brooklynbilder.js';

// The picture sheet of the way below (512 px): mosaic, boards, notes. The shared sheet of the street is full of other things;
// this one is only used while the rooms are drawn.
// [x, y, w, h] on the sheet
const TAFEL = {
  mosaik: [0, 0, 512, 104], sicher: [0, 106, 256, 84], fund: [258, 106, 252, 60], karten: [258, 168, 124, 24], pfeil: [384, 168, 126, 24], linien: [0, 194, 190, 126],
  ausgang: [192, 194, 200, 34], dunkel: [192, 230, 200, 40], regeln: [394, 194, 116, 126], kinder: [192, 272, 200, 48],
  v0: [0, 322, 62, 93], v1: [64, 322, 62, 93], v2: [128, 322, 62, 93], v3: [192, 322, 62, 93], z0: [256, 322, 62, 62], z1: [320, 322, 62, 62], z2: [384, 322, 62, 62], z3: [448, 322, 62, 62],
  neun: [256, 386, 124, 124], foto0: [0, 418, 60, 72], foto1: [62, 418, 60, 72], foto2: [124, 418, 60, 72], foto3: [186, 418, 60, 72], zahlen: [384, 386, 126, 60], anker: [384, 450, 126, 60],
};
const zettel = (x, w, h, f, L, tinte = '#3a2a4e') => { x.fillStyle = f; x.fillRect(0, 0, w, h); x.fillStyle = '#c4322c'; x.fillRect(w / 2 - 3, 2, 6, 6); L.forEach((t, i) => text(x, t, w / 2, h * (i + 1) / (L.length + 0.7), 17, tinte, { art: HAND, max: w - 8 })); };
const gesicht = (x, w, h, haut, haar, hemd) => { x.fillStyle = '#fbf4e4'; x.fillRect(0, 0, w, h); x.save(); x.beginPath(); x.rect(5, 5, w - 10, h - 20); x.clip(); x.fillStyle = '#7fb6c4'; x.fillRect(0, 0, w, h); x.translate(w / 2, h / 2 - 4); x.scale(0.36, 0.36); mensch(x, 0, 0, haut, haar, hemd); x.restore(); };
const schild = (x, w, h, g, v, t) => { x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = v; x.lineWidth = 2; x.strokeRect(3, 3, w - 6, h - 6); text(x, t, w / 2, h * 0.54, h * 0.78, v, { max: w - 16 }); };
const vomBogen = (n) => (x, w, h) => { const [, , W, H, malen] = BILDER[n]; x.scale(w / W, h / H); malen(x, W, H); };
const MALEN = {
  mosaik(x, w, h) {   // drawn small, then every dot becomes a stone with a joint
    const n = 4, c = document.createElement('canvas'); c.width = w / n; c.height = h / n; const y = c.getContext('2d'), W = c.width, H = c.height; y.fillStyle = '#efdfbe'; y.fillRect(0, 0, W, H); y.fillStyle = '#176a70'; y.fillRect(0, 0, W, 3); y.fillRect(0, H - 3, W, 3); y.fillStyle = '#d98a2c'; for (let i = 0; i < W; i += 4) { y.fillRect(i, 1, 2, 1); y.fillRect(i, H - 2, 2, 1); }
    text(y, 'STATION', 45, H / 2 + 0.5, 21, '#1b3f5c', { dick: 900, max: 82 }); kreis(y, 108, H / 2, 9.6, '#d98a2c'); kreis(y, 108, H / 2, 8, '#176a70'); text(y, '9', 108, H / 2 + 0.6, 16, '#fff4dc', { dick: 900 });
    const d = y.getImageData(0, 0, W, H).data; x.fillStyle = '#7a6a72'; x.fillRect(0, 0, w, h); let s = 7; const z = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = (j * W + i) * 4, k = 0.86 + z() * 0.24, weg = z() > 0.985 || Math.hypot(i - 76, (j - 22) * 1.6) < 6 + z() * 3 || Math.hypot(i - 4, j - 3) < 5 + z() * 3; x.fillStyle = weg ? '#8a7480' : `rgb(${d[o] * k},${d[o + 1] * k},${d[o + 2] * k})`; x.fillRect(i * n, j * n, n - 0.7, n - 0.7); }
  },
  sicher(x, w, h) { x.fillStyle = '#c79a62'; x.fillRect(0, 0, w, h); x.fillStyle = '#b5854f'; for (let i = 0; i < w; i += 9) x.fillRect(i, 0, 2, h); spruehen(x, () => text(x, 'SAFE BELOW', w / 2, h * 0.5, 62, '#fff6dc', { art: HAND, max: w - 22 }), 'rgba(255,246,220,.8)'); },
  fund(x, w, h) { schild(x, w, h, '#16505c', '#ffd98a', 'LOST & FOUND'); }, karten(x, w, h) { schild(x, w, h, '#16505c', '#fff0d0', 'TICKETS'); }, pfeil(x, w, h) { schild(x, w, h, '#283d54', '#ffd98a', 'TRAINS  →'); },
  ausgang(x, w, h) { schild(x, w, h, '#283d54', '#ffcd48', 'EXIT · COURTYARD →'); }, linien: vomBogen('linien'),
  dunkel(x, w, h) { x.clearRect(0, 0, w, h); spruehen(x, () => text(x, 'WE WAIT FOR YOU', w / 2, h / 2, 30, '#e0522f', { art: HAND, max: w - 12 }), 'rgba(224,82,47,.5)'); },
  regeln(x, w, h) { x.fillStyle = '#f3ecd9'; x.fillRect(0, 0, w, h); text(x, 'CAMP RULES', w / 2, 15, 22, '#a82a22', { max: w - 10 }); ['1 SHARE WATER', '2 LIGHTS OUT AT 10', '3 NOBODY GOES ALONE', '4 NO TRAIN JOKES', '5 KNOCK 3 TIMES'].forEach((t, i) => text(x, t, 8, 38 + i * 19, 15, '#2c2350', { an: 'left', art: HAND, max: w - 14 })); },
  kinder(x, w, h) { x.fillStyle = '#e8f0ee'; x.fillRect(0, 0, w, h); ['#d9583f', '#1f8f92', '#f0a21c', '#7a4fc0'].forEach((c, i) => { kreis(x, 26 + i * 40, 16, 8, c); x.strokeStyle = c; x.lineWidth = 4; x.beginPath(); x.moveTo(26 + i * 40, 24); x.lineTo(26 + i * 40, 38); x.moveTo(14 + i * 40, 30); x.lineTo(38 + i * 40, 30); x.stroke(); }); kreis(x, 184, 12, 9, '#ffcd48'); },
  v0: vomBogen('mann'), v1: vomBogen('frau'), v2: vomBogen('pickles'), v3: vomBogen('festival'),
  z0(x, w, h) { zettel(x, w, h, '#ffe27a', ['MAYA,', 'WE ARE', 'BELOW']); }, z1(x, w, h) { zettel(x, w, h, '#ffb0c8', ['MOM?', 'TRACK 9', '♥']); }, z2(x, w, h) { zettel(x, w, h, '#a8e4dc', ['LEO IS', 'SAFE!', 'OCT 21']); }, z3(x, w, h) { zettel(x, w, h, '#f4ecd8', ['SEEN HIM?', 'RED CAP']); },
  neun: vomBogen('neun'), zahlen(x, w, h) { x.fillStyle = '#d8b070'; x.fillRect(0, 0, w, h); text(x, 'FOUND: 412', w / 2, 20, 24, '#2c2350', { max: w - 8 }); text(x, 'CLAIMED: 38', w / 2, 44, 24, '#a82a22', { max: w - 8 }); }, anker(x, w, h) { schild(x, w, h, '#e0a93a', '#2a2140', 'PUMP ROOM'); },
  foto0(x, w, h) { gesicht(x, w, h, '#8a5638', '#241a1c', '#d9583f'); }, foto1(x, w, h) { gesicht(x, w, h, '#d99a6c', '#5a2a22', '#3f7f92'); }, foto2(x, w, h) { gesicht(x, w, h, '#f0c8a0', '#d9a03a', '#7a4fc0'); }, foto3(x, w, h) { gesicht(x, w, h, '#b97a50', '#8d8d98', '#2f8f6a'); },
};
function tafelBild() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  for (const [n, [a, b, w, h]] of Object.entries(TAFEL)) { x.save(); x.translate(a, b); x.beginPath(); x.rect(0, 0, w, h); x.clip(); MALEN[n](x, w, h); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

const CREME = '#efdfbe', PETROL = '#1f7f86', TIEFP = '#16505c';
const ART = {   // wall: [upper edge above the floor, colour, material] from the foot up; floor and ceiling
  fliese: { wand: [[0.25, TIEFP, S.lack], [2.05, CREME, S.glas], [2.4, PETROL, S.glas], [9, CREME, S.glas]], boden: ['#a08f86', S.stein], decke: ['#8d84a0', S.putz] },
  ziegel: { wand: [[0.3, '#6a5a66', S.beton], [9, '#b4644c', S.ziegel]], boden: ['#8a7a7c', S.stein], decke: ['#7a6f8a', S.beton] },
  beton: { wand: [[0.9, '#7d7690', S.beton], [1.02, '#e0a93a', S.lack], [9, '#8f87a0', S.beton]], boden: ['#77708a', S.beton], decke: ['#6f6886', S.beton] },
};

export class Unterform extends Form {
  // surface cut into pieces of about 2 m, so that the painted light has corners to sit on
  flaeche(a, b, c, d, col, st, aus, g = 2) {
    const l = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), n = Math.max(1, Math.round(l(a, b) / g)), m = Math.max(1, Math.round(l(a, d) / g));
    const e = (u, v) => [0, 1, 2].map((i) => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) this.quad(e(i / n, j / m), e((i + 1) / n, j / m), e((i + 1) / n, (j + 1) / m), e(i / n, (j + 1) / m), col, st, aus);
  }
  // picture from the sheet above (tafelBild), facing local +z; its place on the sheet travels in the colour
  bild(name, x, y, z, b, h, schief = 0) {
    const [px, py, w, t] = TAFEL[name], G = 512, c = Math.cos(schief), s = Math.sin(schief), i = this.s.length;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const X = (u - 0.5) * b, Y = (v - 0.5) * h; this._ecke([x + X * c - Y * s, y + X * s + Y * c, z], [0, 0, 1], [(px + u * w) / G, 1 - (py + (1 - v) * t) / G, 0], 20); }
    this.i.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
}

function schale(f) {   // floors, ceilings, walls with their openings
  const L = Object.values(RAEUME);
  for (const r of L) {
    if (!r.art) continue; const A = ART[r.art], { x0, x1, z0, z1, y, oben } = r;
    f.flaeche([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], F(A.boden[0]), A.boden[1], [0, 1, 0], Math.min(x1 - x0, z1 - z0) < 3 ? 1.2 : 2); f.flaeche([x0, oben, z0], [x1, oben, z0], [x1, oben, z1], [x0, oben, z1], F(A.decke[0]), A.decke[1], [0, -1, 0], 2.6);
    for (const [ax, c, a, b, n] of [['x', x0, z0, z1, 1], ['x', x1, z0, z1, -1], ['z', z0, x0, x1, 1], ['z', z1, x0, x1, -1]]) {
      const loecher = L.filter((q) => q !== r && (ax === 'x' ? q.x0 < c + 0.01 && q.x1 > c - 0.01 && q.x0 !== r.x0 && q.z0 < b && q.z1 > a : q.z0 < c + 0.01 && q.z1 > c - 0.01 && q.z0 !== r.z0 && q.x0 < b && q.x1 > a)).map((q) => (ax === 'x' ? [q.z0, q.z1] : [q.x0, q.x1]).concat([q.y, q.oben === null ? oben : q.oben]));
      let u = y; for (const [h, farbe, st] of A.wand) {
        const o = Math.min(oben, y + h);
        if (o > u + 0.001) for (const [p, q, v, w] of ohne([a, b, u, o], loecher)) f.flaeche(...[[p, v], [q, v], [q, w], [p, w]].map(([s, t]) => (ax === 'x' ? [c, t, s] : [s, t, c])), F(farbe), st, ax === 'x' ? [n, 0, 0] : [0, 0, n]);
        u = o;
      }
    }
  }
  // a dark hull round it all: hair-thin seams between the pieces show it instead of the sky
  { const [a, b, c, d, u, o] = [-45.4, 46.2, -9.2, 21.2, -7, -0.25], D = F('#1b1330'), q = (p, n) => f.quad(...p, D, S.leucht, n); q([[a, u, c], [b, u, c], [b, u, d], [a, u, d]], [0, 1, 0]); q([[a, u, c], [b, u, c], [b, o, c], [a, o, c]], [0, 0, 1]); q([[a, u, d], [b, u, d], [b, o, d], [a, o, d]], [0, 0, -1]); q([[a, u, c], [a, u, d], [a, o, d], [a, o, c]], [1, 0, 0]); q([[b, u, c], [b, u, d], [b, o, d], [b, o, c]], [-1, 0, 0]);
    for (const [x0, x1, z0, z1] of ohne([a, b, c, d], loch)) q([[x0, o, z0], [x1, o, z0], [x1, o, z1], [x0, o, z1]], [0, -1, 0]); }
  for (const n of ['mund', 'steigA', 'steigB']) for (const q of STUFEN[n]) { f.k(q.x0, q.x1, RAEUME.gleis.y, q.y, q.z0, q.z1, F('#9b90a0'), S.beton, 'u'); f.k(n === 'mund' ? q.x1 - 0.07 : q.x0, n === 'mund' ? q.x1 : q.x0 + 0.07, q.y, q.y + 0.006, q.z0, q.z1, F('#e8b03c'), S.lack, 'u'); }
}

// Light per corner: every lamp that reaches it and that no wall hides
function licht(f) {
  const n = f.s.length, aus = new Float32Array(n * 3), raum = new Raum(planeBrooklyn().kaesten.filter((b) => b.wand)), L = LAMPEN_U.map(([x, y, z, r, c, s]) => ({ x, y, z, r, c: F(c), s }));
  for (let i = 0; i < n; i++) {
    const nx = f.n[i * 3], ny = f.n[i * 3 + 1], nz = f.n[i * 3 + 2], x = f.p[i * 3] + nx * 0.06, y = f.p[i * 3 + 1] + ny * 0.06, z = f.p[i * 3 + 2] + nz * 0.06;
    for (const q of L) {
      const dx = q.x - x, dy = q.y - y, dz = q.z - z, d = Math.hypot(dx, dy, dz); if (d > q.r || (d > 0.4 && !raum.sicht(x, y, z, q.x, q.y, q.z))) continue;
      const a = (1 - d / q.r) ** 1.5 * (0.35 + 0.65 * Math.max(0, (dx * nx + dy * ny + dz * nz) / (d || 1))) * q.s; for (let j = 0; j < 3; j++) aus[i * 3 + j] += q.c[j] * a;
    }
  }
  return new THREE.BufferAttribute(aus, 3);
}

// soft dark under everything that stands on the floor (footprints from DINGE_U) and along walls without a way through
const FUESSE = DINGE_U.filter((d) => d[7] === TIEF).map(([, x, z, a, b, d]) => { const quer = Math.abs(Math.sin(a)) > 0.7; return [x - (quer ? d : b) / 2, x + (quer ? d : b) / 2, z - (quer ? b : d) / 2, z + (quer ? b : d) / 2]; });
const g4 = (q) => q.map((v) => v.toFixed(3)).join(', ');
const HELL = { value: 1 };
export const unterHell = (v) => { HELL.value = v; };   // how much light there is below (mission 4: the power is out)
function stoffUnten() {
  return new THREE.ShaderMaterial({ uniforms: { uBild: { value: tafelBild() }, uHell: HELL }, vertexColors: true,
    vertexShader: `attribute float aStoff; attribute vec3 aLicht; flat varying int vS; varying vec3 vC, vL, vW, vN;
      void main() { vS = int( aStoff + 0.5 ); vC = color; vL = aLicht; vW = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4( position, 1.0 ); }`,
    fragmentShader: `uniform sampler2D uBild; uniform float uHell; flat varying int vS; varying vec3 vC, vL, vW, vN;
      float hz( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * .1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }
      float rz( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hz( i ), hz( i + vec2( 1, 0 ) ), f.x ), mix( hz( i + vec2( 0, 1 ) ), hz( i + vec2( 1, 1 ) ), f.x ), f.y ); }
      float fuge( vec2 f, vec2 g, float b ) { vec2 d = min( f, 1.0 - f ) * g; return smoothstep( b * 0.4, b, min( d.x, d.y ) ); }
      float fussab( vec2 p, vec4 k ) { return mix( 0.5, 1.0, smoothstep( 0.0, 0.34, length( max( max( k.xz - p, p - k.yw ), 0.0 ) ) ) ); }
      float strich( vec2 p, vec2 a, vec2 b ) { vec2 q = p - a, e = b - a; return length( q - e * clamp( dot( q, e ) / dot( e, e ), 0.0, 1.0 ) ); }
      void main() {
        vec3 c = vC, an = abs( vN ); vec2 q = an.y > 0.6 ? vW.xz : an.x > an.z ? vW.zy : vW.xy; float ton = smoothstep( 0.42, 0.58, rz( q * vec2( 0.55, 0.4 ) + 3.0 ) ), fern = clamp( fwidth( q.x ) * 22.0, 0.0, 1.0 ), eigen = 0.0;
        if ( vS == 20 ) { vec4 t = texture2D( uBild, vC.rg ); if ( t.a < 0.4 ) discard; c = t.rgb; }
        else if ( vS == 6 ) eigen = 1.0;
        else if ( vS == 5 || vS == 0 ) {   // tiles and bricks: running bond, single ones stand out, some have come off
          vec2 g = vS == 5 ? vec2( 0.36, 0.18 ) : vec2( 0.46, 0.16 ), s = q / g; s.x += 0.5 * mod( floor( s.y ), 2.0 ); vec2 id = floor( s ), f = fract( s ); float h = hz( id );
          float ab = vS == 5 ? step( 0.985, h ) + step( 0.7, rz( q * 0.9 + 40.0 ) ) * step( 0.62, h ) : 0.0; vec3 st = c * ( h > 0.86 ? 1.12 : h < 0.14 ? 0.82 : 1.0 ) * ( vS == 5 ? 1.0 + 0.16 * smoothstep( 0.75, 0.9, f.y ) : 1.0 );
          if ( ab > 0.5 ) st = c * vec3( 0.52, 0.45, 0.5 ); c = mix( mix( c * vec3( 0.55, 0.5, 0.62 ), st, fuge( f, g, 0.016 ) ), mix( c, st, 0.5 ), fern );
        } else if ( vS == 1 ) { vec2 g = vec2( 1.2 ), s = q / g; float h = hz( floor( s ) ); c *= ( h > 0.8 ? 1.12 : h < 0.2 ? 0.84 : 1.0 ) * mix( mix( 0.55, 1.0, fuge( fract( s ), g, 0.03 ) ), 0.95, fern * 0.6 ); }
        else if ( vS == 13 ) { float s = q.y / 0.95; c *= mix( mix( 0.72, 1.0, smoothstep( 0.0, 0.03, abs( fract( s ) - 0.5 ) ) ), 1.0, fern ); c *= 1.0 - 0.28 * smoothstep( 0.58, 0.62, rz( vec2( q.x * 2.2, q.y * 0.35 ) ) ) * step( an.y, 0.6 ); }   // form joints, water stains
        else if ( vS == 2 ) { vec2 s = an.y > 0.6 ? q.yx : q; float b = floor( s.y / 0.17 ); c *= 0.86 + 0.26 * hz( vec2( b, floor( s.x * 0.8 + b * 0.37 ) ) ); c *= mix( 0.62, 1.0, smoothstep( 0.0, 0.08, fract( s.y / 0.17 ) ) ); }
        if ( vS != 20 && vS != 6 ) c *= mix( 0.9, 1.07, ton );
        float glanz = 0.0, boden = step( 0.9, vN.y ) * step( abs( vW.y - ${TIEF.toFixed(3)} ), 0.012 );
        if ( boden > 0.5 ) {   // three months of feet: a pale way from the stairs to the trains, dirt beside it, damp patches
          vec2 p = vW.xz; float weg = min( min( strich( p, vec2( 29.2, 14.0 ), vec2( 28.6, 8.0 ) ), strich( p, vec2( 28.6, 8.0 ), vec2( 20.0, 6.6 ) ) ), min( strich( p, vec2( 20.0, 6.6 ), vec2( 11.0, 7.4 ) ), strich( p, vec2( 11.0, 7.4 ), vec2( 8.0, 8.4 ) ) ) );
          float ab = 1.0 - smoothstep( 0.4, 1.6, weg + 0.8 * ( rz( p * 1.7 ) - 0.5 ) ); c *= mix( 0.86 - 0.22 * smoothstep( 0.55, 0.8, rz( p * 2.6 + 11.0 ) ), 1.16, ab ); c *= 0.9 + 0.2 * rz( p * 13.0 );
          glanz = smoothstep( 0.66, 0.74, rz( p * 0.55 + 21.0 ) ) * 0.8; c *= 1.0 - 0.3 * glanz;
          ${FUESSE.map((q) => `c *= fussab( p, vec4( ${g4(q)} ) );`).join('\n          ')}
          c *= mix( 0.6, 1.0, smoothstep( 0.0, 0.5, p.y - 2.0 ) + step( p.x, 22.0 ) ); if ( p.x > 22.0 && p.x < 37.0 ) c *= mix( 0.62, 1.0, smoothstep( 0.0, 0.5, 37.0 - p.x ) );
          if ( p.x > 12.0 && p.x < 13.0 && ( p.y < 5.0 || p.y > 9.0 ) ) c *= mix( 0.62, 1.0, smoothstep( 0.0, 0.5, 13.0 - p.x ) );
          if ( p.x > 6.5 && p.x < 7.1 ) { vec2 f = fract( p / 0.15 ) - 0.5; c = mix( vec3( 0.75, 0.42, 0.05 ), vec3( 0.95, 0.66, 0.16 ), smoothstep( 0.32, 0.24, length( f ) ) ) * ( 0.8 + 0.3 * rz( p * 9.0 ) ); }   // the warning strip with its studs
        } else if ( an.y < 0.4 && vS != 20 && vS != 6 ) {   // walls: water running down from the ceiling, dirt at the foot
          float lauf = smoothstep( 0.55, 0.8, rz( vec2( q.x * 3.2, q.y * 0.45 ) ) ) * smoothstep( -3.6, -1.2, vW.y ); c = mix( c, c * vec3( 0.62, 0.56, 0.5 ), lauf * 0.8 );
          c *= mix( 0.62, 1.0, smoothstep( ${TIEF.toFixed(3)}, ${(TIEF + 0.7).toFixed(3)}, vW.y + 0.35 * ( rz( q * 2.3 ) - 0.5 ) ) );
        }
        // painted light: violet from below, the pools in three soft-edged steps
        float l = max( vL.r, max( vL.g, vL.b ) ), k = 0.2 * smoothstep( 0.05, 0.1, l ) + 0.28 * smoothstep( 0.22, 0.3, l ) + 0.34 * smoothstep( 0.5, 0.62, l ) + 0.3 * smoothstep( 0.85, 1.0, l );
        vec3 warm = l > 0.001 ? vL / l * mix( l, k, 0.62 ) : vec3( 0.0 ), grund = mix( vec3( 0.2, 0.15, 0.36 ), vec3( 0.3, 0.26, 0.47 ), 0.5 + 0.5 * vN.y );
        gl_FragColor = vec4( eigen > 0.5 ? c * 1.05 : c * ( grund + warm * 1.35 ) + warm * glanz * 0.22 * ( 0.6 + 0.4 * rz( vW.xz * 5.0 ) ), 1.0 );
        gl_FragColor.rgb *= uHell;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
}

// What stays outside: the flight in the courtyard, a dark back for whoever looks down from far away, and lids that keep the sun off the figures below
function draussen(zelle, bilder) {
  const X = KELLER, f = zelle(X.x0, X.z0), st = F('#a59c92'), ZIEGEL = '#b5573c', y = BORD, un = RAEUME.kehle.oben;
  STUFEN.keller.forEach((q, i) => { if (q.z1 > X.z0) { f.k(q.x0, q.x1, q.y - 0.4, q.y, q.z0, q.z1, F('#a59c92', 1 - i * 0.035), S.stein, 'ulrv'); f.k(q.x0 + 0.2, q.x1 - 0.2, q.y - 0.035, q.y + 0.008, q.z0 - 0.012, q.z0 + 0.03, F('#e0a93a'), S.lack, 'lruv'); } });
  for (const [x, n] of [[X.x0, 1], [X.x1, -1]]) f.quad([x, TIEF, X.z0], [x, TIEF, X.z1], [x, y, X.z1], [x, y, X.z0], F(ZIEGEL, 0.8), S.ziegel, [n, 0, 0]);
  f.quad([X.x0, un, X.z0], [X.x1, un, X.z0], [X.x1, y, X.z0], [X.x0, y, X.z0], F(ZIEGEL, 0.8), S.ziegel, [0, 0, 1]);
  const h = y + WANDHOCH; for (const [x0, x1, z0, z1] of [[X.x0 - 0.3, X.x0, X.z0 - 0.3, X.z1], [X.x1, X.x1 + 0.3, X.z0 - 0.3, X.z1], [X.x0, X.x1, X.z0 - 0.3, X.z0]]) { f.k(x0, x1, 0, h - 0.1, z0, z1, F(ZIEGEL), S.ziegel, 'u'); f.k(x0 - 0.04, x1 + 0.04, h - 0.1, h, z0 - 0.04, z1 + 0.04, F('#d8cbb4'), S.stein, 'u', 0.03); }
  // steel doors thrown open against the wall, a lantern and the survivors' board
  for (const [x, s] of [[X.x0 - 0.3, -1], [X.x1 + 0.3, 1]]) f.mit(new THREE.Matrix4().makeRotationZ(s * 0.16).setPosition(x + s * 0.18, y, 0), () => { f.k(-0.03, 0.03, 0, 1.15, X.z0 + 0.5, X.z1 - 0.7, F('#1b7f80'), S.lack, 'u', 0.02); for (const z of [X.z0 + 1.1, X.z1 - 1.3]) f.k(s * 0.05 - 0.03, s * 0.05 + 0.03, 0.1, 1.05, z - 0.06, z + 0.06, F('#125a62'), S.metall, 'u'); });
  { const x = X.x1 + 0.15, z = X.z1 - 0.2; f.stab([x, h, z], [x, h + 1.35, z], 0.07, F('#283d54'), S.metall); f.stab([x, h + 1.3, z], [x - 0.5, h + 1.3, z], 0.05, F('#283d54'), S.metall); f.k(x - 0.62, x - 0.38, h + 0.88, h + 0.94, z - 0.12, z + 0.12, F('#283d54'), S.metall); f.kugel(x - 0.5, h + 1.08, z, 0.13, 10, F('#ffd890'), S.leucht); f.k(x - 0.64, x - 0.36, h + 1.22, h + 1.3, z - 0.14, z + 0.14, F('#e2ac3c'), S.metall, '', 0.03); }
  bilder.push({ name: 'pfeil', m: new THREE.Matrix4(), x: X.x0 + 0.62, y: -0.28 + BORD, z: X.z0 + 0.05, b: 0.62, h: 0.62, schief: -0.05 });
  const t = zelle(STATION.x0, STATION.z0), DUNKEL = F('#3a2a4e'), H = RAEUME.halle, e = 0.05, K = RAEUME.kehle;
  t.quad([H.x0, H.y - e, H.z0], [H.x1, H.y - e, H.z0], [H.x1, H.y - e, H.z1], [H.x0, H.y - e, H.z1], F('#6a4a4c'), S.leucht, [0, 1, 0]); t.quad([H.x0, H.y, H.z0 - e], [H.x1, H.y, H.z0 - e], [H.x1, H.oben, H.z0 - e], [H.x0, H.oben, H.z0 - e], F('#8a6250'), S.leucht, [0, 0, 1]);
  f.quad([K.x0, TIEF, 0.55], [K.x1, TIEF, 0.55], [K.x1, un, 0.55], [K.x0, un, 0.55], DUNKEL, S.leucht, [0, 0, 1]); f.quad([K.x0, TIEF - e, 0.6], [K.x1, TIEF - e, 0.6], [K.x1, TIEF - e, X.z0], [K.x0, TIEF - e, X.z0], DUNKEL, S.leucht, [0, 1, 0]);
  for (const r of Object.values(RAEUME)) if (r.oben !== null) zelle((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2).k(r.x0 - 0.5, r.x1 + 0.5, r.oben + 0.1, r.oben + 0.2, r.z0 - 0.5, r.z1 + (r === RAEUME.kehle || r === RAEUME.halle ? 0 : 0.5), DUNKEL, S.stoff);
}

export function baueUnten({ zelle, bilder, dunst, welt }) {
  const f = new Unterform(), r = lcg(909); schale(f);
  for (const [art, x, z, a, b, d, h, y] of DINGE_U) f.in(x, y, z, a, () => MOEBEL[art](f, b, d, h, r));
  STUFEN.keller.forEach((q) => { if (q.z1 <= KELLER.z0) f.k(q.x0, q.x1, q.y - 0.4, q.y, q.z0, q.z1, F('#9b90a0'), S.beton, 'ulrv'); });
  wandschmuck(f, dunst, r);
  dunst.brodem(31.92, TIEF + 0.92, 2.32, 0.08, 0.75, 7); dunst.brodem(33.3, TIEF + 0.84, 9.8, 0.028, 0.3, 4);   // the pot on the camp stove, a cup on the table
  dunst.brodem(-16.4, TIEF + 1.22, 1.2, 0.14, 1.1, 5, '#d8d0e8');   // the pump leaks steam
  const stoff = stoffUnten(), netz = (form, name) => { const g = form.geometrie(); g.setAttribute('aLicht', licht(form)); const me = new THREE.Mesh(g, stoff); me.name = name; me.matrixAutoUpdate = false; welt.add(me); return me; };
  const me = netz(f, 'b_unten'), dinge = new Unterform(); ubahnDinge(dinge); const klein = netz(dinge, 'b_unten_dinge');
  draussen(zelle, bilder);
  const nah = (o, q, m) => Math.hypot(o.x - (q.x0 + q.x1) / 2, o.z - (q.z0 + q.z1) / 2) < m;
  beimBlick((o) => { me.visible = o.y < 0 || nah(o, STATION, 26) || nah(o, KELLER, 16); klein.visible = o.y < 1.2; });   // the small things only once one is on the way down
}
