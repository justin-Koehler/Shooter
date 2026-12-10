// Draws the ground of Lighthaven (bodenplan.js; the look the player chose on 9 December): painted blue-grey asphalt
// with patches and tar seams, big paving slabs that run along the kerb, fat kerb stones, drains and manhole covers
// from the Blender kit (modelle/boden.glb), the concrete forecourt of Station 9 with its yellow "KEEP CLEAR" box.
// All patterns are computed in the shader (no textures): nothing repeats, nothing has to load.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { gehwege, bordsteine, vorplaetze } from './bodenplan.js';
import { G as GM } from './material.js';

// the light of the lamps on the ground: one small map of the whole city, seen from above (lichtkarte() fills it)
const LICHT = { uLichtkarte: { value: null }, uKarte: { value: new THREE.Vector4(0, 0, 0, 0) } };

const RAUSCH = `
  varying vec3 vWP; varying vec2 vSD;
  float hz( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * .1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }
  float rz( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hz( i ), hz( i + vec2( 1, 0 ) ), f.x ), mix( hz( i + vec2( 0, 1 ) ), hz( i + vec2( 1, 1 ) ), f.x ), f.y ); }`;

// hangs a piece of GLSL into a standard material: p = world position on the ground, sd = street coordinates
// (attribute aSD: along the street, away from the kerb; for a forecourt: its own x, z), c = the colour to change
function gemalt(m, name, code, uniforms = {}, kopf = '') {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms, LICHT, { uFenster: GM.uFenster });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aSD; varying vec3 vWP; varying vec2 vSD;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 wp = vec4( transformed, 1.0 );\n#ifdef USE_INSTANCING\nwp = instanceMatrix * wp;\n#endif\nvWP = ( modelMatrix * wp ).xyz; vSD = aSD;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uLichtkarte; uniform vec4 uKarte; uniform float uFenster;\n' + RAUSCH + kopf)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ vec2 p = vWP.xz, sd = vSD; vec3 c = diffuseColor.rgb;\n${code}\ndiffuseColor.rgb = c; }`)
      // at night the lamps warm the ground under them (not in a power cut: uFenster is 0 then)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif ( uFenster > 0.0 ) totalEmissiveRadiance += diffuseColor.rgb * vec3( 1.0, 0.74, 0.46 ) * texture2D( uLichtkarte, ( vWP.xz - uKarte.xy ) * uKarte.zw ).r * min( uFenster, 1.3 ) * 1.5;');
  };
  m.customProgramCacheKey = () => 'boden_' + name;
  return m;
}

const ASPHALT = `
  c *= 0.9 + 0.2 * rz( p * 0.12 + 5.0 );
  vec2 g = p / 6.0, gi = floor( g ), gf = fract( g ) - 0.5; float hp = hz( gi + 9.0 );
  if ( hp > 0.7 ) {   // repair patches: a little lighter or darker, soft corners
    vec2 gr = vec2( 0.18 + 0.2 * hz( gi + 1.0 ), 0.12 + 0.15 * hz( gi + 2.0 ) ); vec2 d = abs( gf - ( vec2( hz( gi + 3.0 ), hz( gi + 4.0 ) ) - 0.5 ) * 0.3 ) - gr;
    float fl = 1.0 - smoothstep( -0.012, 0.012, length( max( d, 0.0 ) ) + min( max( d.x, d.y ), 0.0 ) - 0.03 ); c = mix( c, c * ( hp > 0.86 ? 1.2 : 0.8 ), fl ); }
  float nah = clamp( 1.0 - fwidth( p.x ) * 9.0, 0.0, 1.0 );   // fine things fade with distance (no shimmer)
  float riss = smoothstep( 0.009, 0.002, abs( rz( p * 0.5 + 20.0 ) + 0.05 * rz( p * 6.0 ) - 0.525 ) ) * smoothstep( 0.45, 0.7, rz( p * 0.09 + 40.0 ) );
  c *= 1.0 - 0.5 * riss * nah;
  c *= 0.965 + 0.07 * hz( floor( p * 28.0 ) ) * clamp( 1.0 - fwidth( p.x ) * 20.0, 0.0, 1.0 );`;
const GRUND = `
  c *= ( 0.9 + 0.2 * rz( p * 0.17 + 3.0 ) ) * ( 0.97 + 0.06 * rz( p * 1.3 ) );
  { vec2 d = p - uPlatz.xy; float rr = length( d );   // Platz der Lichter: Ringpflaster, Zierbänder, Stern in der Mitte
    if ( rr < uPlatz.z ) {
      float ring = rr / 1.5, ri = floor( ring ), rf = fract( ring );
      float n = max( 8.0, floor( 6.2831853 * ( ri + 0.5 ) ) ), a = atan( d.y, d.x ) / 6.2831853 + 0.5;
      float sa = a * n + hz( vec2( ri, 1.0 ) ), si = floor( sa ), sf = fract( sa ), lang = 6.2831853 * rr / n;
      vec3 s = c * ( 0.9 + 0.16 * hz( vec2( ri, si ) ) );
      s = mix( s, c * vec3( 0.74, 0.52, 0.44 ), step( 3.5, mod( ri, 5.0 ) ) );
      float a8 = abs( fract( a * 8.0 ) - 0.5 ) * 2.0;
      if ( rr < mix( 7.0, 2.6, a8 ) ) s = c * mix( vec3( 1.12, 0.96, 0.66 ), vec3( 0.95, 0.86, 0.7 ), step( 0.5, fract( a * 8.0 ) ) );
      if ( abs( rr - 7.6 ) < 0.35 ) s = c * vec3( 0.55, 0.5, 0.48 );
      if ( rr > uPlatz.z - 1.4 ) s = c * vec3( 0.68, 0.66, 0.64 );
      float nahP = clamp( 1.0 - fwidth( rr ) * 5.0, 0.0, 1.0 );
      float fuge = smoothstep( 0.0, 0.05, rf ) * smoothstep( 1.0, 0.95, rf ) * smoothstep( 0.0, 0.05, sf * lang ) * smoothstep( lang, lang - 0.05, sf * lang );
      if ( rr < 7.0 ) fuge = 1.0;
      c = s * mix( 1.0, mix( 0.7, 1.0, fuge ), nahP );
    } }`;
// centre and radius of the Plaza of Lights (lichtbild.js sets it)
export const PLATZ = { uPlatz: { value: new THREE.Vector3(0, 0, -1) } };
const PFLASTER = `
  vec3 c0 = c;
  vec2 q = vec2( sd.x, sd.y - 0.34 ) / 1.2; q.x += 0.5 * mod( floor( q.y ), 2.0 );
  vec2 gi = floor( q ), gf = fract( q );
  float nah = clamp( 1.0 - fwidth( q.x ) * 3.0, 0.0, 1.0 );
  c *= 0.91 + 0.16 * hz( gi );
  c = mix( c, c * vec3( 0.84, 0.87, 0.95 ), step( 0.93, hz( gi + 5.0 ) ) );
  float fuge = smoothstep( 0.0, 0.04, gf.x ) * smoothstep( 1.0, 0.96, gf.x ) * smoothstep( 0.0, 0.04, gf.y ) * smoothstep( 1.0, 0.96, gf.y );
  c *= mix( 1.0, mix( 0.66, 1.0, fuge ) * mix( 1.0, 1.06, gf.y * fuge ), nah );
  c *= 0.93 + 0.12 * rz( p * 0.3 );
  c *= 0.84 + 0.16 * smoothstep( 0.3, 1.1, sd.y );
  // along the houses (player, 10 Dec: "cobbles at the houses like the plaza floor"): a dark granite gutter line, then
  // setts laid in fish-scale arcs, ring by ring like the plaza, a warm stone here and there; the slabs stay at the kerb
  float bv = sd.y - 2.45;
  if ( bv > -0.24 ) {
    float nahB = clamp( 1.0 - fwidth( sd.x ) * 6.0, 0.0, 1.0 );
    if ( bv < 0.0 ) {
      float f = fract( sd.x / 0.6 );
      c = c0 * vec3( 0.5, 0.51, 0.56 ) * ( 0.92 + 0.12 * hz( vec2( floor( sd.x / 0.6 ), 7.0 ) ) );
      c *= mix( 1.0, mix( 0.72, 1.0, smoothstep( 0.0, 0.05, f ) * smoothstep( 1.0, 0.95, f ) ), nahB );
    } else {
      vec2 qb = vec2( sd.x, bv ); float bj = -1000.0; vec2 bc = vec2( 0.0 ); float j0 = floor( qb.y / 0.57 );
      for ( int k = 0; k < 4; k ++ ) {
        float j = j0 - float( k ), off = 0.5 * mod( j, 2.0 ), i = floor( qb.x / 1.6 - off + 0.5 );
        for ( int t = - 1; t <= 1; t ++ ) {
          vec2 cc = vec2( 1.6 * ( i + float( t ) + off ), 0.57 * j ), dd = qb - cc;
          if ( dot( dd, dd ) < 1.2769 && dd.y >= 0.0 && j > bj ) { bj = j; bc = cc; }
        }
      }
      vec2 dd = qb - bc; float rr = length( dd ), ri = floor( rr / 0.21 ), rf = fract( rr / 0.21 );
      float n = max( 3.0, floor( 3.14159265 * ( ri + 0.5 ) * 0.21 / 0.23 ) ), sa = atan( dd.y, dd.x ) / 3.14159265 * n + hz( vec2( ri, bj ) );
      float sf = fract( sa ), lang = 3.14159265 * max( rr, 0.05 ) / n;
      vec2 id = vec2( ri + bc.x * 7.0, floor( sa ) + bj * 13.0 );
      vec3 st = c0 * vec3( 0.8, 0.79, 0.8 ) * ( 0.86 + 0.22 * hz( id ) );
      st = mix( st, c0 * vec3( 0.8, 0.6, 0.52 ), step( 0.9, hz( id + 3.0 ) ) );
      float fuge = smoothstep( 0.0, 0.1, rf ) * smoothstep( 1.0, 0.9, rf ) * smoothstep( 0.0, 0.025, sf * lang ) * smoothstep( lang, lang - 0.025, sf * lang );
      c = st * mix( 1.0, mix( 0.62, 1.0, fuge ) * mix( 0.96, 1.06, rf * fuge ), nahB ) * ( 0.93 + 0.12 * rz( p * 0.3 ) );
    }
  }`;
const BETON = `
  vec2 g = sd / 3.0, gf = fract( g );
  float fuge = smoothstep( 0.0, 0.014, gf.x ) * smoothstep( 1.0, 0.986, gf.x ) * smoothstep( 0.0, 0.014, gf.y ) * smoothstep( 1.0, 0.986, gf.y );
  c *= mix( 0.66, 1.0, fuge ); c *= 0.94 + 0.1 * rz( p * 0.25 + 8.0 ); c *= 0.985 + 0.03 * sin( sd.x * 40.0 );
  float spur = 0.0; for ( int i = 0; i < 3; i ++ ) { float gx = uTore[ i ]; spur += exp( -pow( ( sd.x - gx - 0.95 ) / 0.2, 2.0 ) ) + exp( -pow( ( sd.x - gx + 0.95 ) / 0.2, 2.0 ) ); }
  c *= 1.0 - 0.13 * spur * ( 0.6 + 0.4 * rz( sd * vec2( 3.0, 0.4 ) ) );
  c = mix( c, c * 0.6, smoothstep( 0.62, 0.8, rz( p * 0.9 + 51.0 ) ) * 0.6 );   // oil stains
  vec2 bq = abs( sd - uFeld.xy ) - uFeld.zw; float rb = max( bq.x, bq.y );
  float kante = step( rb, 0.0 ) * step( -0.22, rb ), schraeg = step( rb, -0.22 ) * step( fract( ( sd.x + sd.y ) / 1.7 ), 0.14 ) * step( 0.85, abs( sd.y - uFeld.y ) );
  float abn = smoothstep( 0.3, 0.55, rz( p * 1.9 + 33.0 ) + 0.27 );
  c = mix( c, vec3( 1.0, 0.76, 0.1 ), max( kante, schraeg ) * abn * 0.95 );
  c *= 0.72 + 0.28 * smoothstep( 0.0, 1.4, sd.y - uVorn );`;
// street paint: worn where the noise says so (the asphalt shows through)
const FARBE = `
  float abn = smoothstep( 0.3, 0.55, rz( p * 1.7 + 70.0 ) + 0.27 );
  c = mix( vec3( 0.07, 0.075, 0.09 ), c, 0.25 + 0.75 * abn );`;

export function bodenStoffe() {
  return {
    asphalt: gemalt(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 }), 'asphalt', ASPHALT),
    grund: gemalt(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 }), 'grund', GRUND, PLATZ, 'uniform vec3 uPlatz;'),
    gehweg: gemalt(new THREE.MeshStandardMaterial({ color: '#cdc1aa', roughness: 0.9, metalness: 0 }), 'gehweg', PFLASTER),
    farbe: gemalt(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 'farbe', FARBE),
  };
}

const flaeche = (ecken, y, sd) => {   // convex polygon [[x, z], ...] facing up, fan
  const p = [], a = [];
  for (let i = 1; i + 1 < ecken.length; i++) for (const k of [0, i + 1, i]) { p.push(ecken[k][0], y, ecken[k][1]); const s = sd ? sd(ecken[k]) : [0, 0]; a.push(s[0], s[1]); }
  return { p, a };
};
function netz(stuecke, mat, name) {
  const p = [], a = [];
  for (const s of stuecke) { p.push(...s.p); a.push(...s.a); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(p.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setAttribute('aSD', new THREE.Float32BufferAttribute(a, 2));
  const m = new THREE.Mesh(g, mat); m.name = name; m.receiveShadow = true;
  return m;
}

// lampen: [{ x, z, r, kraft }] in world space. Draws a soft pool for each into one map; all ground materials read it.
export function lichtkarte(lampen) {
  if (typeof document === 'undefined' || !lampen.length) return;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const l of lampen) { x0 = Math.min(x0, l.x); x1 = Math.max(x1, l.x); z0 = Math.min(z0, l.z); z1 = Math.max(z1, l.z); }
  x0 -= 30; x1 += 30; z0 -= 30; z1 += 30;
  const N = 2048, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'lighter';
  const fx = N / (x1 - x0), fz = N / (z1 - z0);
  for (const l of lampen) {
    const cx = (l.x - x0) * fx, cz = (l.z - z0) * fz, rx = l.r * fx, rz = l.r * fz;
    g.save(); g.translate(cx, cz); g.scale(1, rz / rx);
    const v = g.createRadialGradient(0, 0, 0, 0, 0, rx), k = Math.round(255 * Math.min(1, l.kraft));
    v.addColorStop(0, `rgb(${k},${k},${k})`); v.addColorStop(0.35, `rgb(${k >> 1},${k >> 1},${k >> 1})`); v.addColorStop(0.7, `rgb(${k >> 3},${k >> 3},${k >> 3})`); v.addColorStop(1, '#000');
    g.fillStyle = v; g.beginPath(); g.arc(0, 0, rx, 0, 6.3); g.fill(); g.restore();
  }
  const t = new THREE.CanvasTexture(cv); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  LICHT.uLichtkarte.value = t; LICHT.uKarte.value.set(x0, z0, 1 / (x1 - x0), 1 / (z1 - z0));
}

// "KEEP  CLEAR" in worn yellow paint
function schrift(text) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 160;
  const g = cv.getContext('2d');
  g.fillStyle = '#ffc21a'; g.font = '900 150px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 512, 86);
  g.strokeStyle = '#ffc21a'; g.lineWidth = 9; g.lineJoin = 'round'; g.strokeText(text, 512, 86);
  let s = 77; const zuf = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 900; i++) { g.globalAlpha = zuf() * 0.16; g.beginPath(); g.arc(zuf() * 1024, zuf() * 160, 2 + zuf() * 9, 0, 6.3); g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// kit: { bordstein_a: [{ art, geo }], … } from modelle/boden.glb (flach()), or null (then only the plain far kerb is drawn)
// returns the static meshes and what the street life draws near the camera (formen + stuecke, strassenbild.js)
export function baueBoden(G, stoffe, kit) {
  const gruppe = new THREE.Group(); gruppe.name = 'boden_fein';
  const W = gehwege(G.teile), B = bordsteine(G.teile), V = vorplaetze(G.teile);

  gruppe.add(netz(W.map((w) => flaeche(w.ecken, 0.018, (e) => [e[2], e[3]])), stoffe.gehweg, 'gehwege'));

  // the kerb far away: long plain runs, a little smaller than the stones so they vanish inside them nearby
  {
    const p = [], n = [], c = [], oben = new THREE.Color('#c9c3b6'), seite = new THREE.Color('#a39e93');
    const quad = (q, nx, ny, nz, col) => { for (const k of [0, 1, 2, 0, 2, 3]) { p.push(...q[k]); n.push(nx, ny, nz); c.push(col.r, col.g, col.b); } };
    const I = kit ? 0.04 : 0, T = kit ? 0.28 : 0.34, H = kit ? 0.165 : 0.19;
    for (const l of B.laeufe) {
      const a0 = [l.a[0] + l.nx * I, l.a[1] + l.nz * I], b0 = [l.b[0] + l.nx * I, l.b[1] + l.nz * I], a1 = [l.a[0] + l.nx * T, l.a[1] + l.nz * T], b1 = [l.b[0] + l.nx * T, l.b[1] + l.nz * T];
      quad([[a0[0], H, a0[1]], [a1[0], H, a1[1]], [b1[0], H, b1[1]], [b0[0], H, b0[1]]], 0, 1, 0, oben);
      quad([[a0[0], 0, a0[1]], [a0[0], H, a0[1]], [b0[0], H, b0[1]], [b0[0], 0, b0[1]]], -l.nx, 0, -l.nz, seite);
      quad([[a1[0], 0, a1[1]], [b1[0], 0, b1[1]], [b1[0], H, b1[1]], [a1[0], H, a1[1]]], l.nx, 0, l.nz, seite);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }));
    m.name = 'bordstein_fern'; m.receiveShadow = true; gruppe.add(m);
  }

  // forecourts: concrete with joints, tyre tracks, oil, the yellow box; the words; a yellow line on the asphalt before the dropped kerb
  for (const v of V) {
    const lot = new THREE.Group(); lot.name = 'vorplatz_' + v.ort; lot.position.set(v.h.cx, 0, v.h.cz); lot.rotation.y = -(v.h.dreh || 0);
    const kMin = Math.min(v.k0, v.k1) - 0.34, zA = v.z0 + 1.0, zB = kMin - 1.2, mx = (v.x0 + v.x1) / 2;
    const beton = gemalt(new THREE.MeshStandardMaterial({ color: '#b3b6b8', roughness: 0.88, metalness: 0 }), 'beton_' + v.ort, BETON,
      { uTore: { value: v.tore.slice(0, 3) }, uFeld: { value: new THREE.Vector4(mx, (zA + zB) / 2, (v.x1 - v.x0) / 2 - 0.6, (zB - zA) / 2) }, uVorn: { value: v.z0 } },
      '\nuniform float uTore[ 3 ]; uniform vec4 uFeld; uniform float uVorn;');
    const ecken = [[v.x0, v.z0], [v.x1, v.z0], [v.x1, v.k1 - 0.34], [v.x0, v.k0 - 0.34]];   // local; ordered like the pieces of the plan (inhalt > 0)
    lot.add(netz([flaeche(ecken, 0.018, (e) => e)], beton, 'vorplatz_beton'));
    if (typeof document !== 'undefined') {
      const wort = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(9.6, v.x1 - v.x0 - 3), 1.5), new THREE.MeshStandardMaterial({ map: schrift('KEEP  CLEAR'), transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false }));
      wort.rotation.x = -Math.PI / 2; wort.position.set(mx, 0.022, (zA + zB) / 2); wort.receiveShadow = true; wort.name = 'vorplatz_schrift'; lot.add(wort);
    }
    const gelb = new THREE.Color('#ffc21a'), z0 = v.k0 + 0.5, z1 = v.k1 + 0.5, xa = v.x0 - 0.4, xb = v.x1 + 0.4;
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute([xa, 0.034, z0, xa, 0.034, z0 + 0.14, xb, 0.034, z1 + 0.14, xa, 0.034, z0, xb, 0.034, z1 + 0.14, xb, 0.034, z1], 3));
    lg.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    lg.setAttribute('color', new THREE.Float32BufferAttribute(new Array(6).fill([gelb.r, gelb.g, gelb.b]).flat(), 3));
    lg.setAttribute('aSD', new THREE.Float32BufferAttribute(new Float32Array(12), 2));
    const linie = new THREE.Mesh(lg, stoffe.farbe); linie.name = 'vorplatz_linie'; lot.add(linie);
    gruppe.add(lot);
  }

  // near the camera: single stones, drains, manhole covers from the kit
  const formen = {}, stuecke = [];
  if (kit) {
    const eins = (name) => (kit[name] ? mergeGeometries(kit[name].map((t) => t.geo)) : null);
    for (const [art, name] of [['bord_a', 'bordstein_a'], ['bord_b', 'bordstein_b'], ['bord_c', 'bordstein_c'], ['bord_tief', 'bordstein_tief'], ['gully', 'gully'], ['deckel', 'deckel']]) {
      const g = eins(name); if (g) formen[art] = { fest: g };
    }
    for (const s of B.steine) if (formen[s.art]) stuecke.push({ art: s.art, x: s.x, y: 0.03, z: s.z, gier: s.gier, sx: s.sx });
    if (formen.gully) for (const s of B.gullys) stuecke.push({ art: 'gully', x: s.x, y: 0.03, z: s.z, gier: s.gier, sx: 1 });
  }
  return { gruppe, formen, stuecke };
}
