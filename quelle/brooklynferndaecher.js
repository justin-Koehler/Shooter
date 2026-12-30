// The rest of Brooklyn as seen from the roofs and the railway: rows of brick houses west, south and north of the block, with
// everything that stands on roofs (tanks, stair huts, terraces, dishes, billboards, building sites with cranes) and haze in
// the streets between them. Never reached, never in the city's shadow map; three meshes, so that at most two are in view.
import * as THREE from 'three';
import { FERN } from './material.js';
import { Form, F, lcg } from './brooklynform.js';
import { WAND, GLATT, LEUCHT } from './stadtfern.js';

const STREIFEN = [[24, 52], [-40, -12], [-104, -76], [-146, -118], [-188, -160], [-230, -202], [-272, -244], [-316, -288]], BLOECKE = [[-250, -192], [-180, -122], [-110, -52], [-28, 30], [42, 100], [112, 170], [182, 240], [252, 310]];
const ZIEGEL = ['#c4543c', '#b5472f', '#cf6a48', '#d98b5c', '#e2b078', '#a8412f', '#c98a72', '#b8604e', '#8f4a52'], DACH = F('#8d7484'), STEIN = F('#ead2b4'), DUNKEL = F('#4a3f58'), HOLZ = F('#9c6238'), TUERKIS = F('#2f8f90');
// letters as strokes on a field of 4 x 6
const O = [[1, 0, 3, 0], [3, 0, 4, 1], [4, 1, 4, 5], [4, 5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 5], [0, 5, 0, 1], [0, 1, 1, 0]], B = [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 4, 4.6], [4, 4.6, 3, 3.2], [0, 3.2, 3, 3.2], [3, 3.2, 4, 1.6], [4, 1.6, 3, 0], [0, 0, 3, 0]];
const SCHRIFT = { F: [[0, 0, 0, 6], [0, 6, 4, 6], [0, 3.2, 3, 3.2]], I: [[2, 0, 2, 6]], Z: [[0, 6, 4, 6], [4, 6, 0, 0], [0, 0, 4, 0]], Y: [[0, 6, 2, 3], [4, 6, 2, 3], [2, 3, 2, 0]], '!': [[1.6, 2, 1.6, 6], [1.6, 0, 1.6, 0.7]], O, B, R: [...B.slice(0, 5), [1.8, 3.2, 4, 0]], T: [[0, 6, 4, 6], [2, 6, 2, 0]], L: [[0, 0, 0, 6], [0, 0, 4, 0]] };

const tank = (f, x, y, z, s = 1) => { for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) f.stab([x + i * 1.3 * s, y, z + j * 1.3 * s], [x + i * 1.1 * s, y + 3 * s, z + j * 1.1 * s], 0.2, DUNKEL, GLATT); f.zyl(x, z, y + 3 * s, y + 6 * s, 1.8 * s, 1.75 * s, 9, HOLZ, GLATT, ''); f.zyl(x, z, y + 6 * s, y + 7.4 * s, 2 * s, 0.1, 9, F('#6f5138'), GLATT, 'u'); };
const schuessel = (f, x, y, z, a) => f.in(x, y, z, a, () => { f.k(-0.08, 0.08, 0, 1.1, -0.08, 0.08, DUNKEL, GLATT, 'u'); const C = [0, 1.25, 0.05]; for (let i = 0; i < 7; i++) { const p = (q) => [Math.cos(q * 0.8976) * 0.95, 1.5 + Math.sin(q * 0.8976) * 0.85, 0.5 + Math.sin(q * 0.8976) * -0.3]; f.dreieck(p(i), p(i + 1), C, STEIN, GLATT, [0, 0.4, 1]); f.dreieck(p(i), p(i + 1), C, DUNKEL, GLATT, [0, -0.4, -1]); } });
const terrasse = (f, w, y, d, r) => { f.k(1, w - 1, y, y + 0.16, -d + 1.5, -2, F('#b98a5c'), GLATT, 'u'); for (const x of [1.4, w - 1.6]) for (const z of [-2.4, -d + 1.9]) f.k(x, x + 0.18, y, y + 2.6, z, z + 0.18, HOLZ, GLATT, 'u'); for (let i = 0; i < 5; i++) { const z = -2.4 - i * (d - 4.3) / 4; f.k(1.2, w - 1.2, y + 2.6, y + 2.76, z, z + 0.16, HOLZ, GLATT, 'u'); } for (let i = 0; i < 3; i++) f.kugel(1.8 + r() * (w - 3.6), y + 0.8, -1.7, 0.8, 6, F(['#6f9a4a', '#d99a3a', '#8aa84a'][i]), GLATT); if (r() < 0.6) { const x = w * 0.5, z = -d * 0.5, c = F(['#e8503a', '#f2c14a', '#2f8f90'][r() * 3 | 0]); f.k(x - 0.05, x + 0.05, y, y + 2.4, z - 0.05, z + 0.05, DUNKEL, GLATT, 'u'); f.zyl(x, z, y + 2.1, y + 2.8, 1.7, 0.05, 8, c, GLATT, 'u'); } };
// name in lights on a steel frame; front towards +z, middle at x
const schrift = (f, wort, x, y, z, s, farbe) => { const b = wort.length * 5.4 * s, c = F(farbe, 1); for (let i = 0; i <= 4; i++) { const p = x - b / 2 + i * b / 4; f.k(p - 0.1, p + 0.1, y, y + 3 + 7 * s, z - 0.35, z - 0.2, DUNKEL, GLATT, 'u'); f.stab([p, y + 3 + 5 * s, z - 0.3], [p, y, z - 3], 0.14, DUNKEL, GLATT); } for (const q of [2.4, 3 + 6.6 * s]) f.k(x - b / 2, x + b / 2, y + q, y + q + 0.16, z - 0.35, z - 0.2, DUNKEL, GLATT); [...wort].forEach((l, i) => { for (const [x0, y0, x1, y1] of SCHRIFT[l] || []) f.stab([x - b / 2 + (i * 5.4 + 0.7 + x0) * s, y + 3 + y0 * s, z], [x - b / 2 + (i * 5.4 + 0.7 + x1) * s, y + 3 + y1 * s, z], 0.3, c, LEUCHT, 0.95 * s); }); };
const kran = (f, x, z, h, a, c = F('#f0a92a')) => f.in(x, 0, z, a, () => { const s = 0.9; for (const [i, j] of [[-s, -s], [s, -s], [s, s], [-s, s]]) f.k(i - 0.14, i + 0.14, 0, h, j - 0.14, j + 0.14, c, GLATT, 'uo'); for (let y = 0, k = 0; y < h - 3; y += 3.2, k++) { const v = k % 2 ? 1 : -1; f.stab([-s * v, y, s], [s * v, y + 3.2, s], 0.16, c, GLATT); f.stab([s, y, s * v], [s, y + 3.2, -s * v], 0.16, c, GLATT); }
  f.k(-1.3, 1.3, h, h + 2.4, -1.2, 1.2, STEIN, GLATT); for (const q of [-0.7, 0.7]) f.k(-15, 40, h + 2.4, h + 2.7, q - 0.12, q + 0.12, c, GLATT); f.k(-15, 40, h + 4.1, h + 4.36, -0.13, 0.13, c, GLATT); for (let u = -15, k = 0; u < 40; u += 2.5, k++) f.stab([u, h + (k % 2 ? 4.2 : 2.6), 0], [u + 2.5, h + (k % 2 ? 2.6 : 4.2), 0], 0.14, c, GLATT); f.k(-15, -11, h - 0.6, h + 2.4, -1.1, 1.1, F('#8f8a92'), GLATT); f.stab([0, h + 9, 0], [36, h + 4.3, 0], 0.1, DUNKEL, GLATT); f.stab([0, h + 9, 0], [-13, h + 4.3, 0], 0.1, DUNKEL, GLATT); f.k(-0.2, 0.2, h + 2.4, h + 9, -0.2, 0.2, c, GLATT); f.k(26, 26.1, h - 13, h + 2.5, 0, 0.1, DUNKEL, GLATT); f.k(24, 28.2, h - 14.4, h - 13, -0.8, 0.8, F('#b06a42'), GLATT); });
const rohbau = (f, w, d, n, r) => { const c = F('#c9bdb4'); for (let i = 0; i < n; i++) { const y = i * 3.6; f.k(0, w, y + 3.25, y + 3.6, -d, 0, c, GLATT); for (const x of [0.3, w / 2, w - 0.8]) for (const z of [-0.8, -d + 0.4]) f.k(x, x + 0.5, y, y + 3.25, z - 0.1, z + 0.4, c, GLATT, 'uo'); } for (let i = 0; i < 6; i++) f.k(0.5 + i * (w - 1) / 5, 0.6 + i * (w - 1) / 5, n * 3.6, n * 3.6 + 1.6, -0.6, -0.5, F('#a5573a'), GLATT); f.k(0, w * 0.55, (n - 2) * 3.6, (n - 1) * 3.6 + 3, 0, 0.1, F('#3f8fb8'), GLATT); };

// uniforms.uNah: blocks drawn in detail right now (stadtbild.js) take no part here
export function fernStoff(stadt = false) {
  const stoff = new THREE.ShaderMaterial({ vertexColors: true, uniforms: { uLicht: FERN.licht, uNacht: FERN.nacht, uNebelF: FERN.nebel },
    vertexShader: 'attribute float aStoff; flat varying float vS; varying vec3 vP, vN, vC; void main() { vS = aStoff; vec4 w = modelMatrix * vec4( position, 1.0 ); vP = w.xyz; vN = normal; vC = color; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 uLicht; uniform float uNacht; uniform vec4 uNebelF; flat varying float vS; varying vec3 vP, vN, vC; float hz( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * .1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }
      void main() { vec3 n = normalize( vN ); int s = int( vS + 0.5 ); float l = smoothstep( 0.18, 0.42, dot( n, normalize( vec3( 0.86, 0.42, 0.28 ) ) ) ), weit = distance( vP.xz, cameraPosition.xz );
        float glut = s == 2 ? 1.0 : 0.0; vec3 c = vC * mix( vec3( 0.5, 0.42, 0.78 ), vec3( 1.22, 1.0, 0.82 ), l );
        if ( s == 0 ) {   // windows with a light sill, some lit, some full of sky; the joints of the brick only as calm patches
          float u = abs( n.x ) > abs( n.z ) ? vP.z : vP.x; vec2 q = vec2( u / 2.6, ( vP.y - 0.6 ) / 3.4 ), g = floor( q ), f = fract( q ); float h = hz( g + floor( vC.rg * 90.0 ) ), an = step( 0.0, q.y );
          float fe = step( 0.27, f.x ) * step( f.x, 0.73 ) * step( 0.26, f.y ) * step( f.y, 0.8 ) * an, rahm = step( 0.21, f.x ) * step( f.x, 0.79 ) * step( 0.18, f.y ) * step( f.y, 0.87 ) * an;
          c *= 0.95 + 0.1 * hz( floor( vec2( u * 0.7, vP.y * 1.6 ) ) ); c = mix( c, vec3( 0.86, 0.7, 0.6 ) * mix( vec3( 0.62, 0.55, 0.85 ), vec3( 1.1, 1.0, 0.85 ), l ), ( rahm - fe ) * 0.85 );
          float licht = 0.84 - 0.34 * uNacht; if ( h > licht ) glut = fe * 0.8 * uNacht; c = mix( c, h > licht ? vec3( 1.15, 0.72, 0.3 ) : mix( vec3( 0.14, 0.15, 0.32 ), vec3( 0.5, 0.56, 0.78 ), smoothstep( 0.2, 1.0, f.y ) * ( 0.35 + 0.65 * h ) ), fe );
          c *= 0.72 + 0.28 * smoothstep( 0.0, 9.0, vP.y ); }
        if ( s == 2 ) c = vC * 1.5;
        // haze lies in the streets and thickens with the distance: every row stands a little lighter behind the one before
        float hoehe = 1.0 - 0.85 * smoothstep( 60.0, 260.0, cameraPosition.y ), d = smoothstep( 60.0, 430.0, weit ) * hoehe; c = mix( c, mix( vec3( 0.86, 0.62, 0.74 ), vec3( 0.66, 0.6, 0.86 ), smoothstep( 0.0, 40.0, vP.y ) ), s == 2 ? d * 0.15 : clamp( d * 0.8 + ( 0.12 + d * 0.5 ) * hoehe * exp( -max( vP.y - 3.0, 0.0 ) / 7.0 ), 0.0, 0.9 ) );
        c = c * mix( uLicht, vec3( 1.0 ), glut );
        gl_FragColor = vec4( c, 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        { float nd = distance( vP, cameraPosition ) * 0.013; gl_FragColor.rgb = mix( gl_FragColor.rgb, uNebelF.rgb, uNebelF.a * ( 1.0 - exp( - nd * nd ) ) ); }   // the same curve as scene.fog, already in screen colours
      }` });
  stoff.customProgramCacheKey = () => 'brooklyn_ferndaecher';
  // the big map: rows close by keep their colour, the middle turns rose, far ones cool and blue – darker than the sky, so that they stay silhouettes
  if (stadt) { const i = stoff.fragmentShader.indexOf('float hoehe'), j = stoff.fragmentShader.indexOf('c = c * mix( uLicht'); stoff.fragmentShader = stoff.fragmentShader.slice(0, i) + `float hoehe = 1.0 - 0.6 * smoothstep( 60.0, 260.0, cameraPosition.y ), d = smoothstep( 70.0, 260.0, weit ), e = smoothstep( 200.0, 640.0, weit );
        float dichte = ( 0.14 * d + 0.4 * e ) * mix( 1.0, 0.8, smoothstep( 10.0, 90.0, vP.y ) ) + ( 0.05 + 0.16 * d ) * hoehe * exp( -max( vP.y - 2.0, 0.0 ) / 6.0 );
        float grau = dot( c, vec3( 0.3, 0.55, 0.15 ) ); c = mix( c, grau * vec3( 0.9, 0.84, 1.16 ), 0.62 * smoothstep( 135.0, 50.0, distance( vP.xz, vec2( 280.0, -296.0 ) ) ) ); c = mix( c, grau * vec3( 1.02, 0.96, 1.0 ), 0.4 * smoothstep( -84.0, -104.0, vP.x ) * smoothstep( -124.0, -144.0, vP.z ) );   // as viertelton.js near by
        c = mix( c, mix( vec3( 0.78, 0.5, 0.6 ), vec3( 0.34, 0.4, 0.78 ), e ), s == 2 ? dichte * 0.3 : dichte );
        ` + stoff.fragmentShader.slice(j); }
  if (stadt) { stoff.uniforms.uNah = { value: Array.from({ length: 48 }, () => new THREE.Vector4()) }; stoff.vertexShader = stoff.vertexShader.replace('attribute float aStoff;', 'attribute float aStoff, aBlock; uniform vec4 uNah[ 48 ];').replace(/ }$/, ' int b = int( aBlock + 0.5 ); if ( b < 192 && uNah[ b / 4 ][ b % 4 ] > 0.5 ) gl_Position = vec4( 0.0, 0.0, -2.0, 1.0 ); }'); stoff.customProgramCacheKey = () => 'stadt_fern'; }
  return stoff;
}
export { tank, schuessel, kran, schrift, rohbau, WAND, GLATT, LEUCHT };

export function ferndaecher() {
  const feld = { west: new Form(), sued: new Form(), nord: new Form() }, r = lcg(77), tafeln = [];
  for (const [sx0, sx1] of STREIFEN) for (const [z0, z1] of BLOECKE) {
    if (sx0 > -60 && z0 > -115 && z1 < 180) continue; const mx = (sx0 + sx1) / 2, mz = (z0 + z1) / 2, weit = Math.hypot(mx, mz - 10); if (weit > 330 || (z0 < -185 && sx1 > 0)) continue;
    const f = feld[sx1 < -70 ? (mz < -115 ? 'nord' : mz > 175 ? 'sued' : 'west') : mz < 0 ? 'nord' : 'sued'], nah = weit < 190;
    for (const ost of [true, false]) for (let z = z0; z < z1 - 4;) {
      let w = Math.min(z1 - z, (nah ? 8 : 13) + r() * (nah ? 7 : 9)); if (z1 - z - w < 5) w = z1 - z; const d = 11 + r() * 2.5, hochhaus = r() < 0.05, n = hochhaus ? 9 + r() * 5 | 0 : 2 + r() * 4.4 | 0, H = 1 + n * 3.4 + r() * 1.2, c = F(ZIEGEL[r() * ZIEGEL.length | 0], 0.92 + r() * 0.16), art = r(), bau = nah && art > 0.965;
      f.in(ost ? sx1 : sx0, 0, ost ? z + w : z, ost ? Math.PI / 2 : -Math.PI / 2, () => {
        if (bau) { rohbau(f, w, d, 5, r); return; }
        f.k(0, w, 0, H, -d, 0, c, WAND, 'uo'); f.k(0.3, w - 0.3, H - 0.6, H - 0.5, -d + 0.3, -0.3, DACH, GLATT, 'uvhlr'); for (const [a, b, p, q] of [[0, w, -0.3, 0], [0, w, -d, -d + 0.3], [0, 0.3, -d, 0], [w - 0.3, w, -d, 0]]) f.k(a, b, H - 0.6, H, p, q, F('#d9b49c'), GLATT, 'u');
        f.k(-0.1, w + 0.1, H - 0.55, H + 0.15, 0, 0.55, nah && r() < 0.3 ? TUERKIS : STEIN, GLATT);
        const y = H - 0.5; if (art < 0.24) tank(f, w * (0.35 + r() * 0.3), y, -d * 0.55, hochhaus ? 1.3 : 0.85 + r() * 0.3);
        else if (art < 0.42 && nah) terrasse(f, w, y, d, r);
        else if (art < 0.5) { f.k(w * 0.2, w * 0.8, y, y + 2.9, -d * 0.8, -d * 0.35, c, WAND, 'u'); f.k(w * 0.2 - 0.2, w * 0.8 + 0.2, y + 2.9, y + 3.2, -d * 0.8 - 0.2, -d * 0.35 + 0.2, STEIN, GLATT); }   // set-back top floor
        else if (art < 0.56 && nah) { const q = w * 0.5, e = -d * 0.55; f.k(q - 2.4, q + 2.4, y, y + 1.9, e - 1.6, e + 1.6, F('#a9d4d0'), GLATT, 'uo'); f.quad([q - 2.5, y + 1.9, e + 1.7], [q + 2.5, y + 1.9, e + 1.7], [q + 2.5, y + 3, e], [q - 2.5, y + 3, e], F('#c9e8e0'), GLATT, [0, 1, 1]); f.quad([q - 2.5, y + 1.9, e - 1.7], [q + 2.5, y + 1.9, e - 1.7], [q + 2.5, y + 3, e], [q - 2.5, y + 3, e], F('#9cc8c8'), GLATT, [0, 1, -1]); }   // greenhouse
        if (r() < 0.6) { const x = 0.6 + r() * (w - 3.6), z = -d + 1 + r() * 2; f.k(x, x + 2.4, y, y + 2.5, z, z + 2.6, c, GLATT, 'u'); if (nah) f.k(x - 0.15, x + 2.55, y + 2.5, y + 2.7, z - 0.15, z + 2.75, DUNKEL, GLATT, 'u'); }
        if (nah) { for (let i = 0; i < 2; i++) { const x = 0.8 + r() * (w - 3), z = -1.6 - r() * (d - 4); if (r() < 0.7) f.k(x, x + 1.3, y, y + 1, z - 1, z, F('#c4c0c8'), GLATT, 'u'); } if (r() < 0.45) schuessel(f, 0.9 + r() * (w - 2), y, -1.2 - r() * 2, r() * 1.6 - 0.8); if (r() < 0.35) { const x = w * r() * 0.8 + 0.5; f.k(x - 0.05, x + 0.05, y, y + 4.6, -d * 0.7, -d * 0.7 + 0.1, DUNKEL, GLATT, 'u'); for (const q of [3, 3.7, 4.4]) f.k(x - 0.9, x + 0.9, y + q, y + q + 0.08, -d * 0.7, -d * 0.7 + 0.08, DUNKEL, GLATT); } }
        f.k(w - 1.5, w - 0.7, y, y + 1.7, -d + 0.4, -d + 1.3, F('#a54a36'), GLATT, 'u');
      });
      if (nah && !hochhaus) tafeln.push({ f, x: ost ? sx1 : sx0, z: z + w / 2, H, w }); z += w;
    }
  }
  for (const [wort, x, z, a, s, farbe] of [['FIZZY!', -80, 34, Math.PI / 2, 1, '#ff4fa0'], ['ORBIT', -80, 92, Math.PI / 2, 0.8, '#5ff0e4'], ['BOLT', -26, 186, Math.PI, 1, '#ffd23a']]) { const f = feld[z > 175 ? 'sued' : 'west'], b = wort.length * 5.4 * s + 3; f.in(x, 0, z, a, () => { f.k(-b / 2, b / 2, 0, 22, -13, 0, F('#b5472f'), WAND, 'u'); f.k(-b / 2 - 0.2, b / 2 + 0.2, 21.6, 22.4, -13.2, 0.5, STEIN, GLATT); schrift(f, wort, 0, 22.4, -0.6, s, farbe); }); }
  kran(feld.west, -132, -14, 46, 0.5); kran(feld.west, -112, 108, 38, 2.4, F('#d9482f')); kran(feld.sued, 34, 236, 44, 1.2); kran(feld.nord, -70, -150, 42, -0.6);
  const stoff = fernStoff();
  return Object.entries(feld).map(([k, f]) => { const m = new THREE.Mesh(f.geometrie(), stoff); m.name = 'b_ferndach_' + k; m.matrixAutoUpdate = false; return m; });
}
