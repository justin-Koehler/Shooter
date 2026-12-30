// The East River as a moving illustration (doku/artbible.md; Justin, 30 Dec, 13:46, section 8): three painted tones from the shore outwards,
// brush strokes that drift with the current, white graphic foam along every edge, a broken mirror of the skyline, gold under the sun, violet under
// the rift. Each part of the shore has its own water. One plane, one draw call; the shape of the shore is a small map made once from the plan.
import { LICHTNETZ } from './bodenfeld.js';
import * as THREE from 'three';
import { G as GM, WIND } from './material.js';
import { RAUSCH, RISS_DIR, STUFE } from './brooklynstoff.js';
import { KARTE, land } from './stadtplan.js';
import { uferX, UZ0, UZ1 } from './stadt_ufer.js';

export const FELD = { x0: 48, z0: -424, b: 256, t: 808, weit: 24 };   // metres = texels
// distance to the nearest edge (land, ship, pillars), 0..weit metres as bytes
export function uferfeld(kaesten) {
  const { x0, z0, b, t, weit } = FELD, d = new Float32Array(b * t).fill(99), an = KARTE.gross ? land : (x) => x < 57.4;
  for (let j = 0; j < t; j++) for (let i = 0; i < b; i++) {
    const x = x0 + i + 0.5, z = z0 + j + 0.5; if (an(x, z)) d[j * b + i] = 0; else if (KARTE.gross && z > UZ0 && z < UZ1) { const q = x - uferX(z); if (q < 1.6) d[j * b + i] = q; }
  }
  for (const k of kaesten) if (k.y0 <= -2.9 && k.x1 > x0) for (let j = Math.max(0, Math.floor(k.z0 - z0)); j < Math.min(t, k.z1 - z0); j++) for (let i = Math.max(0, Math.floor(k.x0 - x0)); i < Math.min(b, k.x1 - x0); i++) d[j * b + i] = 0;
  const W = Math.SQRT2, m = (i, j, a, c, w) => { const x = i + a, y = j + c; if (x >= 0 && x < b && y >= 0 && y < t && d[y * b + x] + w < d[j * b + i]) d[j * b + i] = d[y * b + x] + w; };
  for (let j = 0; j < t; j++) for (let i = 0; i < b; i++) { m(i, j, -1, 0, 1); m(i, j, 0, -1, 1); m(i, j, -1, -1, W); m(i, j, 1, -1, W); }
  for (let j = t - 1; j >= 0; j--) for (let i = b - 1; i >= 0; i--) { m(i, j, 1, 0, 1); m(i, j, 0, 1, 1); m(i, j, 1, 1, W); m(i, j, -1, 1, W); }
  return Uint8Array.from(d, (v) => Math.min(255, v / weit * 255));
}

export function flussStoff(kaesten) {
  const { x0, z0, b, t, weit } = FELD, bild = new THREE.DataTexture(uferfeld(kaesten), b, t, THREE.RedFormat); bild.magFilter = bild.minFilter = THREE.LinearFilter; bild.unpackAlignment = 1; bild.needsUpdate = true;
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0, envMapIntensity: 0.4 }); m.defines.COMIC_GLATT = 1;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uUfer: { value: bild }, uWind: WIND, uRissDir: RISS_DIR, uStufe: STUFE, uFenster: GM.uFenster });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = ( modelMatrix * vec4( position, 1.0 ) ).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWP; uniform sampler2D uUfer; uniform float uWind, uStufe, uFenster; uniform vec3 uRissDir;` + RAUSCH + `
` + LICHTNETZ + `
      // long strokes of a brush along the crest, moving; s: metres of a stroke
      float strich( vec2 p, float s, float t ) { vec2 q = p / s + s * 3.7; q += 0.55 * vec2( rz( q * 0.6 + t * 0.12 ), rz( q * 0.6 + 7.0 - t * 0.1 ) ); return rz( vec2( q.x * 2.1 + t * 0.35, q.y * 0.42 + t * 0.1 ) ) * 0.68 + rz( vec2( q.x * 4.7 - t * 0.5, q.y * 0.9 + 3.0 ) ) * 0.32; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 spiegel = vec3( 0.0 );
      { vec2 q = vWP.xz; vec3 v = vWP - cameraPosition; float l = length( v ), t = uWind; v /= l;
        vec2 uv = ( q - vec2( ${x0.toFixed(1)}, ${z0.toFixed(1)} ) ) / vec2( ${b.toFixed(1)}, ${t.toFixed(1)} ); float d = uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0 ? texture2D( uUfer, uv ).r * ${weit.toFixed(1)} : 24.0;
        // whose water: the river park is calm and turquoise, Station 9 gold and warm, the harbour dark and restless, the zone violet
        float hafen = smoothstep( 118.0, 160.0, q.y ), fluss = smoothstep( -50.0, -90.0, q.y ), zone = smoothstep( -190.0, -260.0, q.y ) * smoothstep( 150.0, 240.0, q.x );
        float eile = mix( mix( 1.0, 0.7, fluss ), 1.5, hafen ), tt = t * eile;
        // strokes keep their size on the canvas: two neighbouring scales, faded
        float st = log2( max( l * 0.05, 0.8 ) ), s0 = exp2( floor( st ) ), a = strich( q, s0 * 1.6, tt ), w = mix( a, strich( q, s0 * 3.2, tt ), smoothstep( 0.3, 0.9, fract( st ) ) );
        float tief = d + 5.0 * ( w - 0.5 ) + 3.0 * ( rz( q * 0.09 ) - 0.5 );
        // Justin's palette (30 Dec, 14:29, 5.1): deep #174C64, middle #247F91, shallow #46A9AD, sun #FFE5B0, foam #D6F4ED; the harbour darker, the river park a little fresher
        vec3 flach = mix( mix( vec3( 0.061, 0.397, 0.418 ), vec3( 0.066, 0.45, 0.44 ), fluss ), vec3( 0.045, 0.24, 0.27 ), hafen ), mitte = mix( mix( vec3( 0.018, 0.212, 0.283 ), vec3( 0.02, 0.25, 0.3 ), fluss ), vec3( 0.014, 0.12, 0.18 ), hafen ), grund = mix( mix( vec3( 0.0086, 0.0723, 0.127 ), vec3( 0.009, 0.09, 0.15 ), fluss ), vec3( 0.007, 0.045, 0.09 ), hafen );
        vec3 c = mix( flach, mitte, smoothstep( 2.6, 3.0, tief ) ); c = mix( c, grund, smoothstep( 9.0, 11.0, tief ) );
        // caustics: a net of light on the bottom, only where one can see down to it
        if ( d < 5.0 && l < 50.0 ) c += vec3( 1.0, 0.8, 0.45 ) * lichtnetz( q * 0.9, t ) * smoothstep( 4.5, 1.0, d ) * smoothstep( 50.0, 25.0, l ) * 0.2;
        c *= mix( 0.8, 1.0, smoothstep( 0.36, 0.39, w ) ); c = mix( c, c * 1.35 + vec3( 0.0, 0.03, 0.035 ), smoothstep( 0.6, 0.625, w ) );
        // the mirror, broken by the strokes: sky in clear tones, the towers across the river, gold below the sun, the rift
        vec3 r = normalize( vec3( v.x + 0.1 * ( w - 0.5 ), max( - v.y, 0.0 ) + 0.42 * ( w - 0.5 ) * smoothstep( 0.0, 0.1, - v.y ) + 0.035 * ( rz( q * 0.7 / s0 + tt * 0.2 ) - 0.5 ) * smoothstep( 0.0, 0.15, fract( st ) ) * smoothstep( 1.0, 0.85, fract( st ) ), v.z ) ); float fr = pow( 1.0 - saturate( - v.y ), 3.0 ), h = abs( r.y );
        vec3 him = h < 0.09 ? vec3( 1.0, 0.62, 0.46 ) : h < 0.17 ? vec3( 0.72, 0.5, 0.8 ) : vec3( 0.12, 0.42, 0.88 );
        float az = atan( r.z, r.x ), turm = floor( az * 38.0 ), hoch = ( 0.03 + 0.13 * hz( vec2( turm, 3.0 ) ) * step( 0.35, hz( vec2( turm, 8.0 ) ) ) ) * smoothstep( 0.1, 0.35, r.x ); him = mix( him, vec3( 0.2, 0.2, 0.42 ), 0.75 * step( h, hoch ) );
        vec3 so = normalize( vec3( 0.77, 0.42, -0.48 ) ); float gold = smoothstep( 0.93, 0.998, dot( normalize( r.xz ), normalize( so.xz ) ) ) * ( 1.0 - 0.45 * fluss ) * ( 1.0 - 0.5 * hafen );
        him = mix( him, vec3( 1.6, 0.78, 0.22 ), gold * smoothstep( 0.47, 0.5, w ) * 0.9 );
        float k = ( 0.05 + 0.62 * fr ) * mix( 0.3, 1.0, smoothstep( 0.45, 0.48, w ) ); spiegel = him * k; c *= 1.0 - min( 0.9, k * 1.1 );   // the mirror covers the paint, so both stay clear
        spiegel += vec3( 1.7, 1.2, 0.62 ) * gold * smoothstep( 0.66, 0.68, w ) * 0.9;   // glints
        float ri = smoothstep( 0.86, 0.99, dot( normalize( r.xz ), normalize( uRissDir.xz ) ) ); spiegel = mix( spiegel, vec3( 0.46, 0.16, 1.05 ) * ( 0.25 + 0.6 * fr ), min( 0.85, ri * uStufe * 0.6 * smoothstep( 0.46, 0.49, w ) + zone * 0.55 * smoothstep( 0.5, 0.53, w ) ) );
        if ( zone > 0.0 ) c = mix( c, vec3( 0.1, 0.04, 0.24 ), zone * 0.6 );
        // foam: a torn white rim, two thin lines that run out from it, their shade; small caps in the harbour
        float n = rz( q * 0.9 + t * 0.15 ), f = rz( q * 3.1 - t * 0.25 ), aa = fwidth( d ) + 0.02, e = d + 0.55 * ( n - 0.5 ) + 0.25 * ( f - 0.5 ), hub = 0.16 * sin( t * 0.9 + 5.0 * rz( q * 0.12 ) );
        float schaum = smoothstep( 0.42 + aa, 0.36, e - hub ) * step( 0.0, 40.0 - l * 0.12 ); 
        for ( int i = 0; i < 2; i ++ ) { float ph = fract( t * 0.09 + float( i ) * 0.5 + 0.4 * rz( q * 0.05 ) ), ort = 0.6 + ph * 3.6; schaum = max( schaum, smoothstep( 0.1 + aa, 0.06, abs( e - ort ) ) * ( 1.0 - ph ) * smoothstep( 0.42, 0.5, rz( q * 0.55 + float( i ) * 9.0 ) ) ); c *= 1.0 - 0.22 * smoothstep( 0.3 + aa, 0.1, abs( e - ort - 0.28 ) ) * ( 1.0 - ph ); }
        schaum *= smoothstep( 0.02, 0.12, d );   // under a ship's bow the water is dark, not white
        schaum = max( schaum, smoothstep( 0.74, 0.76, w ) * ( 0.25 + 0.6 * hafen ) * smoothstep( 160.0, 60.0, l ) );
        c *= mix( 0.62, 1.0, smoothstep( 0.2, 2.2, d ) );   // the wall's own shade
        c = mix( c, vec3( 0.7, 0.91, 0.86 ), schaum * 0.92 ); spiegel *= 1.0 - schaum;
        // leaves from the park, a few, turning
        if ( hafen < 1.0 && d > 0.7 && l < 45.0 ) { vec2 z = ( q + vec2( - t * 0.05, t * 0.12 ) ) / 1.3, i = floor( z ), k = fract( z ) - 0.5; float hh = hz( i + 5.0 ), wi = hh * 40.0 + t * 0.2; k = vec2( k.x * cos( wi ) + k.y * sin( wi ), k.y * cos( wi ) - k.x * sin( wi ) ) * 1.3;
          if ( hh > 0.9 + 0.09 * smoothstep( 2.0, 14.0, d ) && k.x * k.x / 0.012 + abs( k.y ) / 0.055 < 1.0 ) { c = hz( i ) < 0.5 ? vec3( 0.8, 0.36, 0.06 ) : vec3( 0.62, 0.2, 0.06 ); spiegel = vec3( 0.0 ); } }
        diffuseColor.rgb = c * 0.95; spiegel += c * 0.24; spiegel *= 1.0 - 0.45 * min( uFenster, 1.0 ); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += spiegel;');
  };
  m.customProgramCacheKey = () => 'brooklyn_fluss'; return m;
}
