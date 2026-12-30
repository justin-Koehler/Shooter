// Buttons Stoffe: Fell in großen gemalten Büscheln, die wie Schindeln übereinander liegen (Schalen über der Haut), heller Bauch mit scharfer Naht, goldene Energie in offenen
// Nähten, Flicken und Strick aus einem gezeichneten Bogen, Füllwatte. Kein Bild von der Platte, alles entsteht beim Laden.
import * as THREE from 'three';
import { comicAus } from './comic.js';

const RAUSCH = `
float fH( vec3 p ) { p = fract( p * vec3( .1031, .1030, .0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.x + p.y ) * p.z ); }
float fN( vec3 p ) { vec3 i = floor( p ), f = p - i; f = f * f * ( 3.0 - 2.0 * f ); i += 311.0;
  return mix( mix( mix( fH( i ), fH( i + vec3( 1, 0, 0 ) ), f.x ), mix( fH( i + vec3( 0, 1, 0 ) ), fH( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( fH( i + vec3( 0, 0, 1 ) ), fH( i + vec3( 1, 0, 1 ) ), f.x ), mix( fH( i + vec3( 0, 1, 1 ) ), fH( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }`;
// Fellbüschel in der Fläche: jede Zelle trägt eins, spitz in Strichrichtung; wo zwei sich decken, liegt das mit der Spitze oben.
// Ergebnis: x = Weg Wurzel..Spitze, y = Abstand zum Rand (0 = Rand), z = Zufall je Büschel
const BUESCHEL = `
vec3 fBueschel( vec3 p, vec3 kd, vec3 n, float g ) {
  vec3 q = p / g, i = floor( q ), aus = vec3( 0.0, 0.0, 0.5 ); float oben = -1.0;
  for ( int x = -1; x <= 1; x ++ ) for ( int y = -1; y <= 1; y ++ ) for ( int z = -1; z <= 1; z ++ ) {
    vec3 c = i + vec3( x, y, z ), h = fract( ( c + 41.0 ) * vec3( .1031, .1030, .0973 ) ); h += dot( h, h.yxz + 33.33 ); h = fract( ( h.xxy + h.yxx ) * h.zyx );
    vec3 r = q - c - h; float w = dot( r, n ); if ( abs( w ) > 0.62 ) continue; r -= n * w; float a = dot( r, kd ), t = ( a + 0.55 ) / 1.5; if ( t < 0.0 || t > 1.0 ) continue;
    float b = length( r - kd * a ), hw = 0.47 * sqrt( 1.0 - t ) * smoothstep( -0.25, 0.3, t ), e = hw - b; if ( e > 0.0 && t + 0.12 * h.x > oben ) { oben = t + 0.12 * h.x; aus = vec3( t, e, h.y ); }
  }
  return aus;
}`;
// Zusammensacken (uSchlaff 0..1): nur vom Ort in der Bindehaltung abhängig, damit Fell, Garn und Flicken gleich mitgehen
const SACK = `
uniform float uSchlaff, uAtem;
vec3 sacke( vec3 p ) {
  float r = smoothstep( 0.25, 0.55, p.y ) * smoothstep( 1.56, 1.36, p.y ) * smoothstep( 0.8, 0.55, abs( p.x ) ), k = smoothstep( 1.5, 1.62, p.y );
  float falte = fN( p * vec3( 3.0, 13.0, 3.0 ) + 4.0 ) - 0.45, s = uSchlaff;
  vec3 q = p; q.xz *= 1.0 + r * ( 0.012 * uAtem - s * ( 0.24 + 0.3 * falte ) ); q.y -= r * s * 0.13 * smoothstep( 0.5, 1.3, p.y );
  q.z += r * s * 0.05 * smoothstep( 0.95, 0.65, p.y ) * step( 0.0, p.z );                     // der Bauch hängt nach vorn unten
  q.y -= k * s * ( 0.13 + 0.09 * ( p.y - 1.6 ) ); q.xz *= 1.0 - k * s * ( 0.04 + 0.12 * falte );
  float a = smoothstep( 0.5, 0.62, abs( p.x ) ) * smoothstep( 1.4, 1.2, p.y ) * step( 0.5, p.y ); q += a * s * 0.12 * ( falte - 0.1 ) * vec3( sign( p.x ), 0.4, 1.0 );
  return q;
}`;

// ego: die Tatzen dicht vor der Kamera: kleinere Büschel, im Schatten aufgehellt
// art: 'fell' (Haut und Schalen), 'garn', 'stoff', 'watte'. u: { uSchlaff, uAtem, uRiss, uGold, uFell }
export function buttonStoff(art, u, { schalen = false, buehne = false, ego = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: art === 'garn' ? 0.6 : 0.8, metalness: 0 });
  m.defines = { ...m.defines, COMIC_FIGUR: 1, COMIC_GLATT: 1, ...(comicAus() ? {} : { COMIC_MEISTER: 1, COMIC_RAND: art === 'garn' ? '0.16' : '0.20' }), ...(buehne ? { COMIC_BUEHNE: 1 } : {}), ...(schalen ? { SCHALEN: 1 } : {}), ...(ego ? { EGO: 1, COMIC_HAUT: 1 } : {}) };
  if (art === 'stoff') { const b = bogen(); m.map = b.bild; m.bumpMap = b.hoehe; m.bumpScale = 2.2; }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    const fell = art === 'fell', eck = fell ? 'attribute vec3 kamm, ton; attribute vec4 feld; varying vec3 vKamm, vTon, vNR; varying vec4 vFeld; varying float vH; uniform float uFell;\n#ifdef SCHALEN\nattribute float schale;\n#endif' : art === 'garn' ? 'attribute vec4 farbe; varying vec4 vFarbe;' : art === 'watte' ? 'attribute vec3 ton; varying vec3 vTon;' : '';
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${eck}\nvarying vec3 vRuhe;${RAUSCH}${SACK}`)
      .replace('#include <begin_vertex>', `vRuhe = position;
      #ifdef COMIC_MEISTER
        vCOrt = position; vCNorm = normal;
      #endif
      vec3 transformed = ${art === 'watte' ? 'position + normal * 0.09 * ( fN( position * 17.0 ) + 0.6 * fN( position * 41.0 ) - 0.8 )' : 'sacke( position )'};
      ${fell ? `vTon = ton * 1.4; vFeld = vec4( feld.xy * 0.125, feld.z, feld.w * 0.06 ); vKamm = kamm; vNR = normal; vH = 0.0;
      #ifdef SCHALEN
        vH = schale; float lang = vFeld.w * uFell; transformed += normal * lang * vH * ( 1.0 - 0.35 * vH ) + ( kamm + vec3( 0.0, -0.25, 0.0 ) ) * lang * vH * vH * 0.85;
      #endif` : art === 'garn' ? 'vFarbe = farbe;' : art === 'watte' ? 'vTon = ton;' : ''}`);
    const kopf = `#include <common>\nvarying vec3 vRuhe; uniform float uRiss, uGold; ${fell ? 'varying vec3 vKamm, vTon, vNR; varying vec4 vFeld; varying float vH; float fGlut = 0.0;' : art === 'garn' ? 'varying vec4 vFarbe;' : art === 'watte' ? 'varying vec3 vTon;' : ''}${RAUSCH}${fell ? BUESCHEL : ''}`;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', kopf);
    if (art === 'garn') s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = pow( vFarbe.rgb, vec3( 2.2 ) ) * ( 0.8 + 0.4 * fN( vRuhe * 260.0 ) );').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vFarbe.a;')
      // Knopf, Nase und Perlen: gemalter Glanzpunkt von links oben
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3( 1.0, 0.88, 0.7 ) * 0.6 * smoothstep( 0.35, 0.2, vFarbe.a ) * smoothstep( 0.082, 0.088, distance( vRuhe.xy, vec2( -0.222, 1.925 ) ) ) * smoothstep( 0.9, 0.94, dot( reflect( - normalize( vViewPosition ), normal ), vec3( -0.42, 0.62, 0.66 ) ) );');
    if (art === 'watte') s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'float fa = fN( vRuhe * vec3( 70.0, 22.0, 40.0 ) ) * 0.6 + fN( vRuhe.zxy * vec3( 60.0, 20.0, 44.0 ) ) * 0.4; float rd = 1.0 - abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) ); if ( rd > 0.8 + 0.4 * fa ) discard; diffuseColor.rgb = vec3( 0.8, 0.7, 0.57 ) * mix( vec3( 0.6, 0.42, 0.36 ), vec3( 1.0 ), vTon ) * ( 0.74 + 0.5 * fa );')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3( 1.0, 0.55, 0.12 ) * uGold * 0.5 * ( 1.0 - vTon.r );');
    if (fell) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `
      vec3 p = vRuhe; float cr = vFeld.x, na = abs( vFeld.y ), mn = vFeld.z, weit = length( vViewPosition ), fern = smoothstep( 5.0, 16.0, weit );
      float feld = smoothstep( -0.0025, 0.0025, cr + 0.006 * ( fN( p * 60.0 ) - 0.5 ) ), kurz = smoothstep( 0.02, 0.01, vFeld.w );
      vec3 kd = normalize( vKamm + 1e-4 ), nr = normalize( vNR ); kd = normalize( kd - nr * dot( kd, nr ) + 1e-4 ); 
      #ifdef EGO
        float bg = 0.105;
      #else
        float bg = 0.17;
      #endif
      vec3 bu = fBueschel( p, kd, nr, bg ); float kern = smoothstep( 0.0, 0.16, bu.y );
      #ifdef SCHALEN
        if ( vFeld.w < 0.004 ) discard;
        if ( vH > mix( kern * ( 0.45 + 0.65 * bu.x ), 0.75, max( kurz, feld ) ) - 0.3 * fN( p * 150.0 ) ) discard;   // jedes Büschel wölbt sich und endet spitz
      #endif
      // gemalt: dunkel unter der Spitze des oberen Büschels, hell zur eigenen Spitze, wenige breite Striche darin
      float a = 0.0; for ( int i = -1; i <= 1; i ++ ) a += fN( ( p + kd * float( i ) * 0.02 ) * 46.0 ); a /= 3.0;
      float nah = 1.0 - smoothstep( 9.0, 26.0, weit ), strich = smoothstep( 0.5, 0.6, a ) * nah, fleck = fN( p * 5.0 + 2.0 );
      float stufe = smoothstep( 0.1, 0.26, bu.x + 0.3 * ( a - 0.5 ) ) * 0.45 + smoothstep( 0.52, 0.6, bu.x + 0.25 * ( a - 0.5 ) ) * 0.55; stufe = mix( 0.62, stufe, nah * smoothstep( -0.01, 0.02, bu.y ) );
      vec3 honig = mix( vec3( 0.5, 0.19, 0.04 ), vec3( 0.7, 0.3, 0.06 ), min( stufe * 2.2, 1.0 ) ); honig = mix( honig, vec3( 0.88, 0.45, 0.11 ), smoothstep( 0.45, 1.0, stufe ) * ( 0.75 + 0.25 * strich ) );
      honig = mix( honig, honig * vec3( 0.8, 0.7, 0.66 ), 0.5 * strich * ( 1.0 - stufe ) ); honig *= ( 0.84 + 0.2 * fleck ) * ( 1.0 + 0.2 * ( bu.z - 0.5 ) * nah );
      #ifdef EGO
        honig *= vec3( 1.0, 0.97, 0.45 );   // gegen das Rosa im violetten Schatten
      #endif
      vec3 creme = mix( vec3( 0.62, 0.43, 0.26 ), vec3( 0.78, 0.58, 0.37 ), smoothstep( 0.35, 0.6, fN( p * vec3( 9.0, 5.0, 9.0 ) + 9.0 ) ) ) * ( 0.95 + 0.07 * strich );
      vec3 fb = mix( honig, creme, feld );
      #ifdef SCHALEN
        fb *= 0.84 + 0.24 * vH;
      #endif
      float rille = exp( - pow( na / 0.0065, 2.0 ) ) * mn + exp( - pow( cr / 0.0055, 2.0 ) ); fb *= 1.0 - 0.62 * min( rille, 1.0 );
      // offene Nähte: der Spalt wächst mit dem Schaden, innen glüht die Energie des Risses
      float zack = fN( p * 9.0 + 20.0 ), auf = uRiss * smoothstep( 0.62 - 0.5 * uRiss, 0.85 - 0.35 * uRiss, zack ), d = min( na + ( 1.0 - mn ), abs( cr ) + ( 1.0 - smoothstep( 0.2, 0.1, p.z ) ) * 0.0 + step( 0.05, abs( p.x ) - 0.5 ) );
      float breite = 0.026 * auf, spalt = smoothstep( breite, breite * 0.6, d + 0.004 * ( fN( p * 130.0 ) - 0.5 ) ) * step( 0.001, breite );
      fGlut = max( spalt * ( 0.55 + 0.45 * fN( p * 40.0 + uGold * 3.0 ) ), 0.0 ); fb = mix( fb, vec3( 0.07, 0.02, 0.01 ), smoothstep( breite * 2.1, breite * 1.1, d ) * step( 0.001, breite ) );
      diffuseColor.rgb = fb * vTon * ( 1.0 - 0.9 * fGlut );`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += mix( vec3( 1.0, 0.2, 0.004 ), vec3( 1.0, 0.42, 0.03 ), fGlut * fGlut ) * fGlut * ( 0.85 + 1.6 * uGold ) + vec3( 1.0, 0.5, 0.08 ) * uGold * 0.16 * exp( - pow( min( na + ( 1.0 - mn ), abs( cr ) ) / 0.012, 2.0 ) );');
  };
  m.customProgramCacheKey = () => `button-${art}-${schalen}-${buehne}-${ego}`;
  return m;
}

// ---------- gezeichneter Bogen 4 x 4: Karo, Jeans, Cord, Punkte, Strick, M, I, A
let B = null;
function bogen() {
  if (B) return B; const G = 256, zwei = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = c.height = 1024; return c; }), [x, h] = zwei.map((c) => c.getContext('2d')); h.fillStyle = '#808080'; h.fillRect(0, 0, 1024, 1024);
  let z = 7; const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
  const feld = (i, tu) => { for (const c of [x, h]) { c.save(); c.beginPath(); c.rect((i % 4) * G, (i >> 2) * G, G, G); c.clip(); c.translate((i % 4) * G, (i >> 2) * G); } tu(); x.restore(); h.restore(); };
  const gewebe = (n, s) => { for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const q = G / n; if ((a + b) % 2) { h.fillStyle = `rgba(255,255,255,${s})`; h.fillRect(a * q, b * q, q, q); } if (r() < 0.5) { x.fillStyle = r() < 0.5 ? 'rgba(255,240,210,.08)' : 'rgba(20,6,30,.10)'; x.fillRect(a * q, b * q, q, q); } } };
  const pinsel = (f, n) => { x.strokeStyle = f; for (let i = 0; i < n; i++) { x.lineWidth = 1 + 3 * r(); x.beginPath(); const a = r() * G, b = r() * G; x.moveTo(a, b); x.lineTo(a + 30 * (r() - 0.3), b + 14 * (r() - 0.5)); x.stroke(); } };
  feld(0, () => { x.fillStyle = '#8f2430'; x.fillRect(0, 0, G, G); x.globalAlpha = 0.62; x.fillStyle = '#232a58'; for (const o of [10, 138]) { x.fillRect(o, 0, 56, G); x.fillRect(0, o, G, 56); } x.globalAlpha = 0.85; x.fillStyle = '#e39a3a'; for (const o of [92, 220]) { x.fillRect(o, 0, 5, G); x.fillRect(0, o, G, 5); } x.fillStyle = '#d9c7a4'; x.globalAlpha = 0.5; for (const o of [36, 164]) { x.fillRect(o, 0, 3, G); x.fillRect(0, o, G, 3); } x.globalAlpha = 1; gewebe(64, 0.4); pinsel('rgba(20,8,30,.16)', 60); });
  feld(1, () => { x.fillStyle = '#4f6d94'; x.fillRect(0, 0, G, G); for (let i = -G; i < G; i += 5) { x.strokeStyle = i % 2 ? '#7d9bbd' : '#3a5478'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(i, 0); x.lineTo(i + G, G); x.stroke(); h.strokeStyle = 'rgba(255,255,255,.5)'; h.lineWidth = 2.4; h.beginPath(); h.moveTo(i, 0); h.lineTo(i + G, G); h.stroke(); } pinsel('rgba(214,228,240,.3)', 70); pinsel('rgba(20,30,60,.22)', 50); x.strokeStyle = '#d2dce6'; x.lineWidth = 5; x.strokeRect(8, 8, G - 16, G - 16); });
  feld(2, () => { x.fillStyle = '#b58a5c'; x.fillRect(0, 0, G, G); for (let i = 0; i < G; i += 14) { x.fillStyle = 'rgba(70,34,20,.45)'; x.fillRect(i, 0, 4, G); x.fillStyle = 'rgba(255,230,180,.28)'; x.fillRect(i + 6, 0, 4, G); h.fillStyle = '#202020'; h.fillRect(i, 0, 4, G); h.fillStyle = '#f0f0f0'; h.fillRect(i + 6, 0, 5, G); } pinsel('rgba(60,24,14,.2)', 60); });
  feld(3, () => { x.fillStyle = '#3f7a72'; x.fillRect(0, 0, G, G); x.fillStyle = '#f0dfb4'; for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) { x.beginPath(); x.arc(a * 46 + (b % 2) * 23 + 4 * r(), b * 46 + 14, 9, 0, 7); x.fill(); } gewebe(64, 0.35); pinsel('rgba(10,30,40,.2)', 50); });
  feld(4, () => { x.fillStyle = '#a51f28'; x.fillRect(0, 0, G, G); h.fillStyle = '#303030'; h.fillRect(0, 0, G, G); const w = 18, k = 15; for (let a = -1; a < G / w + 1; a++) for (let b = -1; b < G / k + 1; b++) for (const s of [1, -1]) { const cx = a * w + w / 2 + s * w * 0.24, cy = b * k + k / 2; for (const [c, f, g] of [[x, '#5e0c18', 1.15], [x, r() < 0.5 ? '#c8303a' : '#b9262f', 0.92], [h, '#ffffff', 0.9]]) { c.save(); c.translate(cx, cy); c.rotate(s * -0.5); c.fillStyle = f; c.beginPath(); c.ellipse(0, 0, w * 0.27 * g, k * 0.68 * g, 0, 0, 7); c.fill(); c.restore(); } x.strokeStyle = 'rgba(255,170,150,.4)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(cx - 1, cy - 4); x.lineTo(cx - 1 + s * 3, cy + 4); x.stroke(); } });
  ['M', 'I', 'A'].forEach((t, i) => feld(5 + i, () => { x.fillStyle = '#f3ecda'; x.fillRect(0, 0, G, G); x.fillStyle = '#2b1d4a'; x.font = '900 215px "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, G / 2, G / 2 + 12); }));
  const t = (c, f) => { const q = new THREE.CanvasTexture(c); if (f) q.colorSpace = THREE.SRGBColorSpace; q.anisotropy = 8; return q; };
  return (B = { bild: t(zwei[0], true), hoehe: t(zwei[1], false) });
}
