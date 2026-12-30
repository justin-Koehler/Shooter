// Materials for the modelled story buildings (Blender, werkzeuge/blender/wache9.py …): the painted look.
// Every surface gets a soft gradient (darker and cooler at the foot, lighter and warmer at the top) and big soft
// colour patches; brick walls show their bond only in clusters, with large bricks – the rest of the wall stays calm.
// At night the house's own lamps warm the wall around them, windows of the art "licht" glow (not in a power cut).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { G as GM } from './material.js';

const KOPF = `
  varying vec3 vOP; varying vec3 vON; varying vec3 vIP;
  uniform float uFenster; uniform float uHoehe; uniform float uAnteil;
  float hz( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * .1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }
  float rz( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hz( i ), hz( i + vec2( 1, 0 ) ), f.x ), mix( hz( i + vec2( 0, 1 ) ), hz( i + vec2( 1, 1 ) ), f.x ), f.y ); }`;

// windows at night (player, 10 Dec: "die Lichter in den Häusern sollen echt schön sein"): each window on or off for
// itself (share from the time of day), mostly warm lamp light in a few tones, now and then the cool blue of a TV,
// brighter towards the ceiling of the room. The window is found from its place in the model (a cell per bay and storey).
const LICHT = `
  { vec3 wid = floor( vOP / vec3( 1.9, 3.1, 1.9 ) ) + floor( vIP * 0.37 );
    float an = step( 1.0 - min( 1.0, uAnteil * 1.2 + 0.1 ), hz( wid.xz + wid.y * 7.13 ) );
    vec3 ton = hz( wid.xz + 3.7 + wid.y ) < 0.1 ? vec3( 0.5, 0.68, 1.0 ) : mix( vec3( 1.0, 0.6, 0.28 ), vec3( 1.0, 0.85, 0.58 ), hz( wid.xz + 9.1 + wid.y ) );
    ton = mix( ton, eigen / max( max( eigen.r, eigen.g ), max( eigen.b, 0.05 ) ), 0.25 );
    float hell = ( 0.55 + 0.6 * hz( wid.xz + 5.3 + wid.y ) ) * ( 0.7 + 0.55 * smoothstep( 0.15, 0.9, fract( vOP.y / 3.1 ) ) );
    totalEmissiveRadiance += ton * hell * an * uFenster * 0.85; }`;

// ---- one material for whole buildings (29 Dec): every part of a model carries its material as a number per vertex
// (aStoff), so a house is one draw call instead of ten. The look is painted, hero-shooter style: calm big forms, soft
// gradients, light on the edges, broad brush patches; plaster falls off here and there and shows the brick behind.
export const STOFFE = ['ziegel', 'stein', 'putz', 'lack', 'matt', 'dach', 'metall', 'gold', 'glas', 'licht', 'leucht'];
const RAUH = [0.93, 0.8, 0.9, 0.42, 0.82, 0.95, 0.5, 0.38, 0.16, 0.16, 1.0], METALL = [0, 0, 0, 0.05, 0, 0, 0.45, 0.5, 0.35, 0.35, 0];

// plain float attribute with three numbers (models come packed in different ways)
function alsFloat(a) {
  if (a.array instanceof Float32Array && a.itemSize === 3 && !a.isInterleavedBufferAttribute) return new THREE.BufferAttribute(a.array, 3);
  const f = new Float32Array(a.count * 3);
  for (let i = 0; i < a.count; i++) { f[i * 3] = a.getX(i); f[i * 3 + 1] = a.getY(i); f[i * 3 + 2] = a.getZ(i); }
  return new THREE.BufferAttribute(f, 3);
}

// flach(): [{ art, geo }] -> one geometry with the attributes position, normal, color, aStoff
export function verbacke(teile) {
  const gs = teile.map(({ art, geo }) => {
    const g = new THREE.BufferGeometry(), n = geo.attributes.position.count, k = Math.max(0, STOFFE.indexOf(art) < 0 ? 4 : STOFFE.indexOf(art));
    for (const a of ['position', 'normal', 'color']) g.setAttribute(a, alsFloat(geo.attributes[a]));
    g.setAttribute('aStoff', new THREE.BufferAttribute(new Float32Array(n).fill(k), 1));
    g.setIndex(geo.index || new THREE.BufferAttribute(new Uint32Array(n).map((_, i) => i), 1));
    return g;
  });
  const g = gs.length > 1 ? mergeGeometries(gs) : gs[0];
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}

// opt.haus: town houses (aTon per instance: plaster colour, brick tone; crumbling plaster, banded ground floor)
export function hausStoffEins(M, { hoehe = 13, lampen = [], haus = false, ton = haus } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 }), n = Math.min(lampen.length, 8);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uFenster = GM.uFenster; sh.uniforms.uHoehe = { value: hoehe }; sh.uniforms.uAnteil = GM.uAnteil;
    sh.uniforms.uLeucht = { value: M.leucht && M.leucht.color ? M.leucht.color : new THREE.Color(1, 1, 1) };
    if (n) sh.uniforms.uLampen = { value: lampen.slice(0, n).map((p) => new THREE.Vector3(...p)) };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nattribute float aStoff; ${ton ? 'attribute vec4 aTon;' : ''} flat varying float vStoff; varying vec3 vOP; varying vec3 vON; varying vec3 vIP;`)
      .replace('#include <color_vertex>', `#include <color_vertex>\nvStoff = aStoff;
        ${ton ? 'if ( aStoff > 1.5 && aStoff < 2.5 ) vColor.rgb *= aTon.rgb; else if ( aStoff < 0.5 ) vColor.rgb *= aTon.a;' : ''}`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position; vON = normal; vIP = modelMatrix[ 3 ].xyz;\n#ifdef USE_INSTANCING\nvIP += instanceMatrix[ 3 ].xyz;\n#endif');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nflat varying float vStoff; uniform vec3 uLeucht;\n' + KOPF + `
        const float RAUH[ 11 ] = float[ 11 ]( ${RAUH.map((x) => x.toFixed(2)).join(', ')} ); const float METALL[ 11 ] = float[ 11 ]( ${METALL.map((x) => x.toFixed(2)).join(', ')} );
        vec3 verband( vec3 c, vec2 q, float zeig ) {   // brick bond: big bricks, each its own tone, light top edge
          float reihe = floor( q.y / 0.17 ); vec2 st = vec2( q.x / 0.5 + mod( reihe, 2.0 ) * 0.5, q.y / 0.17 ), id = floor( st ), f = fract( st );
          float fein = clamp( 1.0 - fwidth( st.y ) * 1.1, 0.0, 1.0 );
          float kante = smoothstep( 0.0, 0.05, f.x ) * smoothstep( 1.0, 0.95, f.x ) * smoothstep( 0.0, 0.15, f.y ) * smoothstep( 1.0, 0.85, f.y );
          float h = hz( id );
          vec3 stein = c * ( 0.84 + 0.32 * h ) * mix( vec3( 1.0 ), vec3( 1.12, 1.02, 0.9 ), step( 0.8, hz( id + 7.0 ) ) ) * mix( 0.94, 1.12, f.y );
          return mix( c, mix( c * 0.7 + 0.02, stein, kante ), zeig * fein );
        }` + (n ? `\nuniform vec3 uLampen[ ${n} ];` : ''))
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 eigen = diffuseColor.rgb; int stoff = int( vStoff + 0.5 );
        { vec3 nn = normalize( vON ), an = abs( nn );
          float u = an.y > 0.5 ? vOP.x : an.x > an.z ? vOP.z : vOP.x, v = an.y > 0.5 ? vOP.z : vOP.y;
          vec2 q = vec2( u, v ), saat = vIP.xz * 0.13 + step( an.z, an.x ) * 17.0;
          vec3 c = diffuseColor.rgb;
          bool scheibe = stoff == 8 || stoff == 9, wand = stoff <= 2;
          if ( scheibe ) {   // glass, painted: deep below, sky above, two slanted streaks of light; a pale curtain here and there
            vec3 w = floor( vOP / vec3( 1.9, 3.1, 1.9 ) ) + floor( vIP * 0.37 );
            float hh = hz( w.xz + w.y * 5.1 ), y = fract( vOP.y / 3.1 ), s = u * 0.8 + v * 0.62 + hh * 3.0;
            c = mix( vec3( 0.05, 0.14, 0.22 ), vec3( 0.23, 0.45, 0.58 ), smoothstep( 0.05, 0.95, y ) );
            c = mix( c, vec3( 0.5, 0.71, 0.8 ), ( smoothstep( 0.0, 0.03, fract( s * 0.42 ) - 0.62 ) * smoothstep( 0.03, 0.0, fract( s * 0.42 ) - 0.76 ) + 0.6 * smoothstep( 0.0, 0.02, fract( s * 0.42 ) - 0.83 ) * smoothstep( 0.02, 0.0, fract( s * 0.42 ) - 0.88 ) ) * 0.55 );
            if ( hh > 0.62 ) c = mix( c, vec3( 0.66, 0.6, 0.5 ) * ( 0.75 + 0.25 * sin( u * 24.0 ) ), 0.55 );
          } else {
            ${haus ? `if ( stoff == 2 ) {   // plaster: banded ground floor, brick where it has fallen off
              float sockel = 1.0 - smoothstep( 4.15, 4.25, vOP.y ), fw = clamp( 1.0 - fwidth( v ) * 5.0, 0.0, 1.0 );
              float reihe = v / 0.68, fuge = smoothstep( 0.0, 0.05, fract( reihe ) ) * smoothstep( 1.0, 0.95, fract( reihe ) );
              float stoss = fract( u / 1.7 + 0.5 * mod( floor( reihe ), 2.0 ) ); fuge *= smoothstep( 0.0, 0.02, stoss ) * smoothstep( 1.0, 0.98, stoss );
              c *= mix( 1.0, mix( 0.7, 1.0, fuge ) * ( 0.88 + 0.08 * hz( vec2( floor( reihe ), floor( u / 1.7 + 0.5 * mod( floor( reihe ), 2.0 ) ) ) ) ), sockel * fw );
              float putzab = rz( q * vec2( 0.34, 0.42 ) + saat ) + 0.16 * rz( q * 2.1 + saat ) + 0.05 * rz( q * 7.0 );
              float ab = smoothstep( 0.905, 0.925, putzab ) , randhell = smoothstep( 0.875, 0.9, putzab ) - ab;
              c = mix( c, c * 1.16 + 0.03, randhell * 0.8 );
              c = mix( c, verband( vec3( 0.50, 0.2, 0.125 ), q, 1.0 ) * mix( 0.72, 1.0, smoothstep( 0.925, 0.96, putzab ) ), ab );
            }` : ''}
            if ( stoff == 0 ) { float haufen = smoothstep( 0.36, 0.6, rz( q * 0.26 + 11.0 + saat ) );
              c = verband( c * ( 0.93 + 0.1 * haufen ), q, 0.35 + 0.65 * haufen );
              c = mix( c, c * vec3( 0.8, 0.74, 0.82 ), smoothstep( 0.6, 0.85, rz( q * 0.17 + 31.0 + saat ) ) * 0.6 ); }
            if ( stoff == 1 ) c *= 0.93 + 0.12 * hz( floor( vOP.xy * 0.9 + vOP.zz * 0.7 ) + saat );
            // broad brush strokes, slanted, warm against cool
            float strich = rz( vec2( u + v * 0.35, v - u * 0.2 ) * vec2( 0.55, 1.5 ) + saat ), wolke = rz( q * 0.22 + saat + 3.0 );
            c *= mix( vec3( 0.92, 0.92, 0.98 ), vec3( 1.06, 1.03, 0.98 ), wolke ) * ( 0.955 + 0.09 * strich );
            c *= mix( vec3( 0.8, 0.8, 0.88 ), vec3( 1.06, 1.03, 0.98 ), smoothstep( 0.0, uHoehe, vOP.y ) );
            c *= mix( vec3( 0.66, 0.64, 0.7 ), vec3( 1.0 ), smoothstep( 0.0, 1.5, vOP.y + 0.35 * ( wolke - 0.5 ) ) );   // dirt and shade at the foot
            // bevels that face the sky and corners catch the light like a painted highlight
            float oben = smoothstep( 0.3, 0.5, nn.y ) * smoothstep( 0.95, 0.8, nn.y ), ecke = smoothstep( 0.15, 0.35, 1.0 - max( an.x, an.z ) ) * step( an.y, 0.2 );
            c = mix( c, c * 1.3 + vec3( 0.07, 0.06, 0.04 ), clamp( oben + ecke * 0.45, 0.0, 1.0 ) );
          }
          diffuseColor.rgb = stoff == 10 ? vec3( 0.0 ) : c; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = RAUH[ stoff ];')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = METALL[ stoff ];')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if ( stoff == 10 ) totalEmissiveRadiance += eigen * uLeucht;
        if ( stoff == 9 ) ${LICHT.trim()}
        ${n ? `if ( uFenster > 0.0 && stoff != 10 ) { float schein = 0.0; vec3 nl = normalize( vON );
          for ( int i = 0; i < ${n}; i ++ ) { vec3 dl = uLampen[ i ] - vOP; float d2 = dot( dl, dl ); schein += max( dot( nl, dl ) * inversesqrt( d2 + 1e-4 ), 0.0 ) / ( 1.0 + d2 * 0.16 ); }
          totalEmissiveRadiance += diffuseColor.rgb * vec3( 1.0, 0.76, 0.48 ) * min( schein, 1.8 ) * min( uFenster, 1.3 ) * 0.95; }` : ''}`);
  };
  m.customProgramCacheKey = () => `haus1_${haus}_${ton}_${n}`;
  return m;
}

// Story buildings that exist as models. vorn: depth of the forecourt in front of the street side (+z of the lot),
// kept free of street furniture; lampen: the house's lamps in model space (x, y up, z towards the street).
export const BAUTEN = {
  wache9: { hoehe: 13, lampen: [[-1.35, 3.85, 6.2], [3.35, 3.85, 6.2], [8.25, 3.85, 6.2], [-8.69, 2.3, 5.9], [9.56, 3.2, -3.3], [1.4, 3.3, -6.06], [5.6, 4.6, -6.2]] },
  sternentheater: { hoehe: 15, lampen: [[-3.0, 4.0, 6.84], [3.0, 4.0, 6.84], [0.0, 3.9, 5.43], [0.0, 9.0, 6.93], [0.0, 13.5, 6.93], [-4.1, 3.12, 5.74], [4.1, 3.12, 5.74], [0.0, 17.5, 6.43]] },
  rathaus: { hoehe: 17, lampen: [[-5.75, 3.55, 7.48], [5.75, 3.55, 7.48], [-2.2, 8.25, 5.88], [2.2, 8.25, 5.88], [-4.95, 4.2, 7.15], [4.95, 4.2, 7.15], [0.0, 17.55, 4.1], [0.0, 23.45, 0.4]] },
  glockenhof: { hoehe: 24, lampen: [[-2.85, 3.3, 7.65], [2.85, 3.3, 7.65], [0.0, 3.3, -7.61], [0.0, 34.0, 4.01]] },
  praesidium: { hoehe: 14, lampen: [[-3.1, 3.55, 7.75], [3.1, 3.55, 7.75], [-5.8, 4.1, 7.64], [5.8, 4.1, 7.64], [9.77, 3.7, 2.2], [-9.77, 3.7, 2.2], [4.0, 4.9, -7.59]] },
  klinikum: { hoehe: 14, lampen: [[3.3, 4.1, 6.03], [6.6, 4.1, 6.03], [-3.35, 2.5, 5.68], [0.95, 2.5, 5.68], [-5.2, 17.6, 5.68], [6.0, 3.3, -5.67]] },
  umspannwerk: { hoehe: 13.4, lampen: [[-3.45, 3.85, 5.8], [3.45, 3.85, 5.8], [4.92, 3.3, 1.95], [-4.92, 3.2, 0], [2.0, 4.5, -5.36]] },
  zollhof: { hoehe: 12.5, lampen: [[-2.95, 3.55, 6.12], [2.95, 3.55, 6.12], [0.4, 3.2, 4.25], [5.8, 3.2, -1.05], [-5.8, 3.2, 0], [0.55, 3.3, -5.7]] },
  werft: { hoehe: 10.5, lampen: [[-1.6, 6.0, 3.09], [-5.1, 7.95, 5.39], [5.1, 7.95, 5.39], [7.2, 3.45, 0], [-1.25, 3.3, -4.89]] },
  fischhalle: { hoehe: 10, lampen: [[-2.85, 4.25, 8.93], [2.85, 4.25, 8.93], [4.68, 3.2, 5.55], [-1.75, 3.2, -8.57]] },
  zentralstation: { hoehe: 19.5, lampen: [[-4.85, 3.61, 7.8], [-1.6, 3.61, 7.8], [1.6, 3.61, 7.8], [4.85, 3.61, 7.8], [9.18, 3.3, -2.6], [-1.6, 3.6, -7.15]] },
  markthalle: { hoehe: 14, lampen: [[-5.78, 3.9, 9.45], [5.78, 3.9, 9.45], [7.07, 4.3, 2.64], [-7.07, 4.3, 2.63], [-2.8, 3.6, -8.9]] },
  funkhaus: { hoehe: 16, lampen: [[-4.15, 2.9, 5.02], [5.6, 3.95, 5.72], [3.9, 2.95, -4.97]] },
  boerse: { hoehe: 24, lampen: [[-5.6, 3.55, 6.64], [5.6, 3.55, 6.64], [-1.4, 3.1, -6.44]] },
  leuchtfeuer: { hoehe: 40, lampen: [[-1.95, 3.35, 3.4], [1.95, 3.35, 3.4], [-8.4, 2.5, 3.0], [0, 43.1, 0], [6.2, 3.2, 2.9]] },
  technikmuseum: { hoehe: 21, lampen: [[-2.3, 4.2, 8.5], [2.3, 4.2, 8.5], [-4.4, 3.5, 9.0], [4.4, 3.5, 9.0], [0, 18.4, 9.0], [0, 4.4, -8.2]] },
  kai3: { hoehe: 14, lampen: [[-1.92, 2.65, 6.8], [1.92, 2.65, 6.8], [0, 3.5, 7.5], [0, 16.0, -2.0], [0, 23.0, -4.7]] },
  brask: { hoehe: 24, lampen: [[-5, 10.66, 9.53], [0, 10.66, 9.53], [5, 10.66, 9.53], [-3.4, 4.6, -9.33]] },
};

// places a loaded model (flach(): [{ art, geo }]) on its lot t (lichtgrau.js: cx, cz, dreh; the street side is +z of the lot)
export function stelleBau(key, teile, t, M, { schatten = false } = {}) {
  const g = new THREE.Group(); g.name = 'bau_' + key;
  const me = new THREE.Mesh(verbacke(teile), hausStoffEins(M, BAUTEN[key])); me.name = key;
  me.castShadow = schatten; me.receiveShadow = true;
  g.add(me);
  g.position.set(t.cx, 0, t.cz); g.rotation.y = -(t.dreh || 0);
  return g;
}
