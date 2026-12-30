// Materials of the Brooklyn block: one painted material for everything built (number per corner, brooklynform.js S),
// one for the ground, leaves with their own light, and the sign atlas.
import * as THREE from 'three';
import { G as GM, WIND } from './material.js';
import { HAEUSER } from './brooklynplan.js';

const RAUSCH = `
  float hz( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * .1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }
  float rz( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hz( i ), hz( i + vec2( 1, 0 ) ), f.x ), mix( hz( i + vec2( 0, 1 ) ), hz( i + vec2( 1, 1 ) ), f.x ), f.y ); }`;
// rooms have their own soft light (bodega, depot): no real lamps needed
const RAUMLICHT = 'vec3 raumlicht( vec3 p ) { if ( p.x > -23.7 && p.x < -11.25 && p.z > 48.3 && p.z < 61.7 && p.y < 3.96 ) return vec3( 0.85, 0.66, 0.42 ) * ( 0.5 + 0.12 * p.y ); if ( p.x > 30.4 && p.x < 55.6 && p.z > 44.4 && p.z < 71.6 && p.y < 9.2 ) return vec3( 0.5, 0.43, 0.34 ) * ( 0.45 + 0.05 * p.y ); CAFE return vec3( 0.0 ); }\n'.replace('CAFE', () => { const h = HAEUSER.find((q) => q.durch), z = (v) => v.toFixed(4); return `{ vec2 k = p.xz - vec2( ${z(h.x)}, ${z(h.z)} ); vec2 q = vec2( k.x * ${z(Math.cos(h.a))} - k.y * ${z(Math.sin(h.a))}, k.x * ${z(Math.sin(h.a))} + k.y * ${z(Math.cos(h.a))} ); if ( q.x > 0.3 && q.x < ${z(h.w - 0.3)} && q.y < -0.25 && q.y > ${z(-h.d + 0.3)} && p.y < 3.96 ) return vec3( 0.8, 0.58, 0.34 ) * ( 0.5 + 0.12 * p.y ); }`; });
const WELT_V = (s) => s.replace('#include <common>', '#include <common>\nattribute float aStoff; flat varying float vStoff; varying vec3 vWP; varying vec3 vWN;')
  .replace('#include <begin_vertex>', '#include <begin_vertex>\nvStoff = aStoff; vWP = ( modelMatrix * vec4( position, 1.0 ) ).xyz; vWN = normalize( mat3( modelMatrix ) * objectNormal );');

export function bauStoff() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uFenster = GM.uFenster; sh.uniforms.uAnteil = GM.uAnteil;
    sh.vertexShader = WELT_V(sh.vertexShader);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      flat varying float vStoff; varying vec3 vWP; varying vec3 vWN; uniform float uFenster, uAnteil;
      const float RAUH[ 11 ] = float[ 11 ]( 0.92, 0.78, 0.8, 0.5, 0.52, 0.1, 1.0, 0.95, 0.85, 0.9, 1.0 ); const float METALL[ 11 ] = float[ 11 ]( 0.0, 0.0, 0.0, 0.12, 0.35, 0.3, 0.0, 0.0, 0.0, 0.0, 0.0 );
      float rauhPlus = 0.0; ` + RAUMLICHT + ` vec3 innenLicht = vec3( 0.0 );` + RAUSCH + `
      vec3 ziegelwand( vec3 c, vec2 q ) {
        vec2 st = vec2( q.x / 0.33, q.y / 0.115 ); float reihe = floor( st.y ); st.x += mod( reihe, 2.0 ) * 0.5; vec2 id = floor( st ), f = fract( st );
        float fein = clamp( 1.25 - fwidth( st.y ) * 1.5, 0.0, 1.0 ), h = hz( id );
        float kante = smoothstep( 0.0, 0.07, f.x ) * smoothstep( 1.0, 0.95, f.x ) * smoothstep( 0.0, 0.16, f.y ) * smoothstep( 1.0, 0.88, f.y );
        vec3 stein = c * ( 0.76 + 0.44 * h ) * mix( vec3( 1.0 ), vec3( 1.14, 0.98, 0.84 ), step( 0.78, hz( id + 7.0 ) ) ) * mix( vec3( 1.0 ), vec3( 0.68, 0.6, 0.66 ), step( 0.93, hz( id + 3.0 ) ) ) * mix( 0.9, 1.16, f.y );
        return mix( c * 0.97, mix( c * 0.52 + vec3( 0.045, 0.034, 0.028 ), stein, kante ), fein );
      }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      int stoff = int( vStoff + 0.5 ); vec3 eigen = diffuseColor.rgb;
      { vec3 nn = normalize( vWN ), an = abs( nn ); float u = an.y > 0.6 ? vWP.x : an.x > an.z ? vWP.z : vWP.x, v = an.y > 0.6 ? vWP.z : vWP.y; vec2 q = vec2( u, v );
        vec3 c = eigen; float wolke = rz( q * 0.24 + 3.0 ), strich = rz( vec2( u + v * 0.35, v - u * 0.2 ) * vec2( 0.8, 2.4 ) );
        if ( stoff == 5 ) {
          vec3 w = floor( vWP / vec3( 1.55, 3.35, 1.55 ) ); float hh = hz( w.xz + w.y * 5.1 ), y = fract( ( vWP.y - 5.25 ) / 3.35 ), s = u * 0.8 + v * 0.62 + hh * 3.0;
          c = mix( vec3( 0.035, 0.07, 0.1 ), vec3( 0.13, 0.25, 0.33 ), smoothstep( 0.0, 0.7, y ) );
          float a1 = fract( s * 0.55 ); c = mix( c, vec3( 0.42, 0.6, 0.68 ), 0.5 * smoothstep( 0.6, 0.62, a1 ) * smoothstep( 0.76, 0.74, a1 ) + 0.3 * smoothstep( 0.82, 0.83, a1 ) * smoothstep( 0.88, 0.87, a1 ) );
          if ( hh > 0.45 ) c = mix( c, ( hz( w.zx + w.y * 2.3 ) > 0.6 ? vec3( 0.55, 0.2, 0.13 ) : hz( w.xz * 2.1 + w.y ) > 0.55 ? vec3( 0.25, 0.4, 0.42 ) : vec3( 0.62, 0.55, 0.42 ) ) * ( 0.8 + 0.2 * sin( u * 26.0 ) ), step( 0.32 + 0.3 * hz( w.xz + 2.0 ), y ) * 0.85 );   // blinds
          if ( hz( w.xz * 1.7 + w.y ) > 0.8 ) innenLicht = vec3( 1.0, 0.6, 0.27 ) * ( 0.16 + 0.3 * uFenster ) * ( 0.5 + 0.6 * y );
          if ( uFenster > 0.0 ) innenLicht += vec3( 1.0, 0.68, 0.36 ) * step( 1.0 - uAnteil, hz( w.xz + w.y * 7.1 ) ) * uFenster * 0.5;
        } else if ( stoff != 6 ) {
          if ( stoff == 0 ) {
            c = mix( vec3( dot( c, vec3( 0.4, 0.45, 0.15 ) ) ), c, 0.6 ) * vec3( 0.95, 0.97, 0.96 );
            c = ziegelwand( c * ( 0.9 + 0.2 * wolke ), q );
            c = mix( c, c * vec3( 0.66, 0.6, 0.64 ), smoothstep( 0.58, 0.82, rz( q * vec2( 0.45, 0.12 ) + 31.0 ) ) * 0.55 );       // soot runs
            c = mix( c, c * 1.12 + vec3( 0.075, 0.06, 0.045 ), smoothstep( 0.72, 0.86, rz( q * 0.33 + 57.0 ) + 0.12 * rz( q * 3.0 ) ) * 0.6 );   // washed-out patches
          }
          if ( stoff == 3 || stoff == 4 ) {   // paint on steel: rust eats in from noise, more near the ground
            float rost = rz( q * 1.1 + 5.0 ) * 0.55 + rz( q * 4.3 ) * 0.32 + rz( q * 13.0 ) * 0.13, gr = stoff == 3 && eigen.g > eigen.r * 1.5 && eigen.g > eigen.b * 1.2 ? 0.655 - 0.07 * smoothstep( 1.5, 0.0, vWP.y ) : 0.8;
            float r1 = smoothstep( gr, gr + 0.02, rost ); c = mix( c * mix( 1.0, 1.25, smoothstep( gr - 0.05, gr, rost ) * ( 1.0 - r1 ) ), mix( vec3( 0.32, 0.12, 0.05 ), vec3( 0.55, 0.25, 0.1 ), rz( q * 9.0 ) ), r1 ); rauhPlus = r1 * 0.4;
            c *= 0.88 + 0.24 * strich;
          }
          if ( stoff == 2 ) c *= 0.82 + 0.36 * ( an.y > 0.6 ? 0.25 + 0.6 * hz( vec2( floor( u / 0.19 ), floor( v / 1.9 + hz( vec2( floor( u / 0.19 ), 1.0 ) ) ) ) ) - 0.35 * step( fract( u / 0.19 ), 0.07 ) : rz( vec2( u * 22.0, v * 1.6 ) ) );
          if ( stoff == 9 || stoff == 1 ) { c *= 0.9 + 0.2 * strich; c = mix( c, c * vec3( 0.72, 0.68, 0.66 ), smoothstep( 0.6, 0.85, rz( q * vec2( 1.6, 0.5 ) + 9.0 ) ) * 0.4 ); }
          if ( stoff == 7 ) c *= 0.85 + 0.3 * rz( q * 1.7 );
          c *= mix( vec3( 0.93, 0.92, 0.99 ), vec3( 1.06, 1.03, 0.97 ), wolke );
          c *= mix( vec3( 0.86, 0.84, 0.9 ), vec3( 1.05, 1.02, 0.97 ), smoothstep( 0.0, 14.0, vWP.y ) );
          if ( stoff != 8 ) c *= mix( vec3( 0.66, 0.63, 0.66 ), vec3( 1.0 ), smoothstep( 0.0, 1.1, vWP.y + 0.4 * ( strich - 0.5 ) ) );
        }
        diffuseColor.rgb = stoff == 6 ? vec3( 0.0 ) : c; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = min( 1.0, RAUH[ stoff ] + rauhPlus );').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = METALL[ stoff ];')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif ( stoff == 6 ) totalEmissiveRadiance += eigen * ( 1.05 + uFenster ); totalEmissiveRadiance += innenLicht + diffuseColor.rgb * raumlicht( vWP );');
  };
  m.customProgramCacheKey = () => 'brooklyn_bau';
  return m;
}

// ground: 0 asphalt, 1 pavement slabs, 2 cobbles, 3 white paint, 4 yellow paint, 5 kerb, 6 hall floor, 7 earth and grass
export function grundStoff() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, polygonOffset: false });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNass = GM.uNass; sh.vertexShader = WELT_V(sh.vertexShader);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nflat varying float vStoff; varying vec3 vWP; varying vec3 vWN; uniform float uNass;' + RAUMLICHT + RAUSCH + `
      float riss( vec2 p ) { p += ( vec2( rz( p * 0.9 ), rz( p * 0.9 + 9.0 ) ) - 0.5 ) * 1.6; float a = abs( rz( p * 0.23 + 4.0 ) - 0.5 ); return smoothstep( 0.0045, 0.0, a ) * step( 0.52, rz( p * 0.11 + 20.0 ) ); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      int stoff = int( vStoff + 0.5 ); float nassen = 0.0;
      { vec2 q = vWP.xz; vec3 c = diffuseColor.rgb; float gross = rz( q * 0.13 ), mittel = rz( q * 0.7 + 7.0 ), fein = rz( q * 9.0 ), korn = rz( q * 38.0 ), nah = clamp( 1.0 - fwidth( q.x ) * 14.0, 0.0, 1.0 );
        if ( stoff == 0 || stoff == 3 || stoff == 4 ) {
          vec3 a = vec3( 0.235, 0.205, 0.175 ) * ( 0.82 + 0.42 * gross ) * ( 0.9 + 0.2 * mittel );
          vec2 fl = floor( q / vec2( 5.3, 7.1 ) + 0.3 ), fi = fract( q / vec2( 5.3, 7.1 ) + 0.3 ); if ( hz( fl ) > 0.78 ) a *= mix( 1.0, 0.7, step( 0.12, fi.x ) * step( fi.x, 0.62 ) * step( 0.2, fi.y ) * step( fi.y, 0.7 ) );   // repaired patches
          float mitte = q.y > 44.0 || q.y < -29.0 ? 0.0 : 3.75 * ( 1.0 - cos( ( 44.0 - q.y ) / 73.0 * 6.2831853 ) );
          float spur = smoothstep( 0.9, 0.0, abs( abs( abs( q.x - mitte ) - 3.0 ) - 0.8 ) ) * step( abs( q.x - mitte ), 6.0 ); a *= 1.0 + 0.1 * spur;
          a *= mix( 1.0, 0.8 + 0.45 * korn, nah ); a = mix( a, vec3( 0.035 ), riss( q ) * 0.75 );
          float ab = smoothstep( 0.44, 0.6, rz( q * 3.1 + 2.0 ) * 0.55 + fein * 0.3 + korn * 0.15 );
          c = stoff == 0 ? a : mix( c * ( 0.86 + 0.2 * mittel ), a * 1.5, ab * 0.8 );
          nassen = smoothstep( 0.62, 0.72, gross * 0.7 + mittel * 0.3 ) * uNass;
        } else if ( stoff == 1 || stoff == 5 || stoff == 6 ) {
          vec2 g = stoff == 5 ? vec2( 2.0 ) : vec2( stoff == 6 ? 3.5 : 1.62 ), id = floor( q / g ), f = fract( q / g ); vec2 k = min( f, 1.0 - f ) * g; float fuge = smoothstep( 0.0, 0.035, min( k.x, k.y ) );
          c *= ( 0.84 + 0.26 * hz( id ) ) * ( 0.88 + 0.24 * mittel ) * mix( 1.0, 0.92 + 0.16 * korn, nah ); c = mix( c * 0.42, c * ( 1.0 + 0.16 * smoothstep( 0.12, 0.03, min( k.x, k.y ) ) ), stoff == 5 ? max( fuge, 0.6 ) : fuge );
          c = mix( c, c * 0.62, smoothstep( 0.7, 0.8, rz( q * 1.3 + 40.0 ) ) * 0.5 ); c = mix( c, c * 0.5, step( 0.9955, hz( floor( q * 9.0 ) ) ) * nah );   // stains, old gum
        } else if ( stoff == 2 ) {
          vec2 st = q / vec2( 0.34, 0.2 ); st.x += mod( floor( st.y ), 2.0 ) * 0.5; vec2 id = floor( st ), f = fract( st ) - 0.5; float r2 = pow( abs( f.x * 2.0 ), 4.0 ) + pow( abs( f.y * 2.0 ), 4.0 );
          float fern = clamp( fwidth( st.y ) * 1.4, 0.0, 1.0 ); c *= mix( mix( 0.55, ( 0.8 + 0.34 * hz( id ) ) * ( 1.08 - 0.25 * r2 ), smoothstep( 1.0, 0.7, r2 ) ), 0.86, fern ); c = mix( c, vec3( 0.13, 0.19, 0.06 ), smoothstep( 0.62, 0.8, mittel ) * smoothstep( 0.6, 1.0, r2 ) * 0.7 * ( 1.0 - fern ) );
          nassen = smoothstep( 0.68, 0.76, gross ) * uNass;
        } else { c *= ( 0.7 + 0.6 * mittel ) * ( 0.8 + 0.4 * fein ); }
        diffuseColor.rgb = c * mix( vec3( 1.0 ), vec3( 0.62 ), nassen ); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * raumlicht( vWP );').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix( stoff == 0 ? 0.88 : 0.8, 0.12, nassen );');
  };
  m.customProgramCacheKey = () => 'brooklyn_grund';
  return m;
}

// leaves: soft cluster cards, lit as one round crown, light shining through from behind
export function laubBild() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 42, h = 200 + r() * 55 | 0; x.save(); x.translate(64 + Math.cos(a) * d, 64 + Math.sin(a) * d); x.rotate(r() * 6.28); x.fillStyle = `rgb(${h},${h},${h})`; x.beginPath(); x.moveTo(-17, 0); x.quadraticCurveTo(-2, -13, 17, 0); x.quadraticCurveTo(-2, 13, -17, 0); x.fill(); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function laubStoff(bild) {
  const m = new THREE.MeshStandardMaterial({ map: bild, vertexColors: true, roughness: 0.75, alphaTest: 0.45, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = WIND; sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 wo = vec3( 0.0 );
        #ifdef USE_INSTANCING
          wo = instanceMatrix[ 3 ].xyz;
        #endif
        float ph = wo.x * 0.21 + wo.z * 0.17, h = max( position.y - 2.5, 0.0 ); transformed.x += ( sin( uWind * 0.9 + ph ) * 0.035 + sin( uWind * 2.7 + position.x * 2.0 + position.y * 3.0 + ph ) * 0.018 ) * h; transformed.z += cos( uWind * 0.8 + ph * 1.3 + position.y ) * 0.03 * h; }`);
    // the card's own back side must not turn the crown's normal round
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3( 0.2, 0.16, 0.08 );');
  };
  m.customProgramCacheKey = () => 'brooklyn_laub';
  return m;
}

// sign atlas: one canvas, one material, every sign a quad on it
const SCHILDER = {
  bodega_gross: ['BODEGA', '#c9282d', '#efe2c4', 900], bodega: ['FRUIT · COFFEE · DELI', '#4a2a20', '#f6d58a', 700], buch: ['LINDEN BOOKS', '#1f3f38', '#f0dca8', 700], cafe: ['CORNER COFFEE', '#5a3420', '#f8dca0', 700], musik: ['BLUE NOTE RECORDS', '#22314f', '#f2e2b8', 700],
  friseur: ['TONY’S BARBER SHOP', '#7a2520', '#f4e3c0', 700], pizza: ['PIZZA BY THE SLICE', '#7a2a20', '#ffe08a', 800], wascherei: ['WASH & FOLD', '#1f4a55', '#eaf4e8', 700], lager: ['STORAGE & SUPPLY', '#3f4a44', '#d8d2b8', 700], station: ['STATION 9  ·  SUBWAY', '#14201c', '#ffffff', 700], depot: ['TRANSIT DEPOT', '#1f3a33', '#f4dca4', 800], hof: ['COURTYARD', '#23262b', '#f4dca4', 700],
  taco: ['TACOS · BURGERS', '#b5402a', '#ffe6a8', 900], halle: ['EL MARKET', '#1f4a45', '#ffd98a', 800], blumen: ['FLOWERS', '#6a3558', '#ffe4c8', 800], fisch: ['PIER FISH CO.', '#1f4560', '#f0ead2', 800], rad: ['BIKE REPAIR', '#8a4a1c', '#fff0cc', 800],
};
export function schilderNetz(liste) {
  const c = document.createElement('canvas'), n = Object.keys(SCHILDER), zeile = 128; c.width = 1024; c.height = 2048; const x = c.getContext('2d'), lage = {};
  let y = 0; for (const k of n) { const [t, g, v, dick] = SCHILDER[k], h = k === 'bodega_gross' ? 228 : zeile; x.fillStyle = g; x.fillRect(0, y, 1024, h); x.fillStyle = v; x.textAlign = 'center'; x.textBaseline = 'middle'; let gr = h * 0.72; do { x.font = `${dick} ${gr}px "Arial Narrow", "Liberation Sans Narrow", Arial, sans-serif`; gr -= 2; } while (x.measureText(t).width > 940); x.fillText(t, 512, y + h * 0.53); if (k !== 'bodega_gross') { x.strokeStyle = v; x.globalAlpha = 0.55; x.lineWidth = 4; x.strokeRect(9, y + 9, 1006, h - 18); x.globalAlpha = 1; } lage[k] = [y / 2048, (y + h) / 2048]; y += h + 8; }
  const p = [], uv = [], nrm = [], ix = [], v = new THREE.Vector3(), q = new THREE.Vector3();
  for (const s of liste) {
    const m = s.m.clone().multiply(new THREE.Matrix4().makeRotationX(-(s.neig ? s.neig : 0)).setPosition(s.x, s.y, s.z)), [a, b] = lage[s.name], i = p.length / 3;
    for (const [u, w] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { v.set((u - 0.5) * s.b, (w - 0.5) * s.h, 0).applyMatrix4(m); p.push(v.x, v.y, v.z); q.set(0, 0, 1).transformDirection(m); nrm.push(q.x, q.y, q.z); uv.push(u, 1 - (w ? a : b)); }
    ix.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const me = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.03, polygonOffset: true, polygonOffsetFactor: -2 })); me.name = 'schilder'; me.receiveShadow = true; return me;
}
