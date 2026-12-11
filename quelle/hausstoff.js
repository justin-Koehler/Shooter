// Materials for the modelled story buildings (Blender, werkzeuge/blender/wache9.py …): the painted look.
// Every surface gets a soft gradient (darker and cooler at the foot, lighter and warmer at the top) and big soft
// colour patches; brick walls show their bond only in clusters, with large bricks – the rest of the wall stays calm.
// At night the house's own lamps warm the wall around them, windows of the art "licht" glow (not in a power cut).
import * as THREE from 'three';
import { G as GM } from './material.js';

const KOPF = `
  varying vec3 vOP; varying vec3 vON; varying vec3 vIP;
  uniform float uFenster; uniform float uHoehe; uniform float uAnteil;
  float hz( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * .1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }
  float rz( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hz( i ), hz( i + vec2( 1, 0 ) ), f.x ), mix( hz( i + vec2( 0, 1 ) ), hz( i + vec2( 1, 1 ) ), f.x ), f.y ); }`;

const ZIEGEL = `
  float reihe = floor( v / 0.15 ); vec2 st = vec2( u / 0.45 + mod( reihe, 2.0 ) * 0.5, v / 0.15 ); vec2 id = floor( st ), f = fract( st );
  float haufen = smoothstep( 0.52, 0.72, rz( vec2( u, v ) * 0.28 + 11.0 ) );
  float einzel = step( 0.9, hz( id + 3.1 ) );
  float zeig = clamp( haufen + einzel * 0.8, 0.0, 1.0 ) * clamp( 1.0 - fwidth( st.y ) * 1.2, 0.0, 1.0 );
  float kante = smoothstep( 0.0, 0.05, f.x ) * smoothstep( 1.0, 0.95, f.x ) * smoothstep( 0.0, 0.14, f.y ) * smoothstep( 1.0, 0.86, f.y );
  vec3 stein = c * ( 0.86 + 0.3 * hz( id ) ) * mix( 1.0, 1.12, f.y );
  c = mix( c, mix( c * 0.72, stein, kante ), zeig );`;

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

// art: 'ziegel' | 'glatt' | 'licht'; lampen: lamp positions in the model's own space (at most 8)
export function gemalt(m, art, { hoehe = 13, lampen = [] } = {}) {
  const n = Math.min(lampen.length, 8);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uFenster = GM.uFenster; sh.uniforms.uHoehe = { value: hoehe }; sh.uniforms.uAnteil = GM.uAnteil;
    if (n) sh.uniforms.uLampen = { value: lampen.slice(0, n).map((p) => new THREE.Vector3(...p)) };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vOP; varying vec3 vON; varying vec3 vIP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position; vON = normal; vIP = modelMatrix[ 3 ].xyz;\n#ifdef USE_INSTANCING\nvIP += instanceMatrix[ 3 ].xyz;\n#endif');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + KOPF + (n ? `\nuniform vec3 uLampen[ ${n} ];` : ''))
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 eigen = diffuseColor.rgb;
        { float u = abs( vON.x ) > abs( vON.z ) ? vOP.z : vOP.x; if ( abs( vON.y ) > 0.5 ) u = vOP.x;
          float v = abs( vON.y ) > 0.5 ? vOP.z : vOP.y;
          vec3 c = ${art === 'licht' ? 'vec3( 0.2, 0.36, 0.48 )' : 'diffuseColor.rgb'};
          c *= mix( vec3( 0.72, 0.74, 0.86 ), vec3( 1.08, 1.04, 0.98 ), smoothstep( 0.0, uHoehe, vOP.y ) );
          c *= 0.93 + 0.14 * rz( vec2( u, v ) * 0.35 + 3.0 );
          ${art === 'licht' ? '' : `// painted contact shade at the foot of the wall, light on the bevels that face the sky (top edges of
          // cornices, sills, ledges) and a softer one on vertical corners: the chamfers read as hand-painted highlights
          c *= mix( vec3( 0.6, 0.6, 0.7 ), vec3( 1.0 ), smoothstep( 0.0, 1.8, vOP.y ) );
          { vec3 nn = normalize( vON ); float oben = smoothstep( 0.3, 0.5, nn.y ) * smoothstep( 0.95, 0.8, nn.y );
            float ecke = smoothstep( 0.15, 0.35, 1.0 - max( abs( nn.x ), abs( nn.z ) ) ) * step( abs( nn.y ), 0.2 );
            c = mix( c, c * 1.3 + vec3( 0.07, 0.06, 0.04 ), clamp( oben + ecke * 0.45, 0.0, 1.0 ) ); }`}
          ${art === 'ziegel' ? ZIEGEL : ''}
          diffuseColor.rgb = c; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${art === 'licht' ? LICHT : ''}
        ${n ? `if ( uFenster > 0.0 ) { float schein = 0.0; vec3 nn = normalize( vON );
          for ( int i = 0; i < ${n}; i ++ ) { vec3 dl = uLampen[ i ] - vOP; float d2 = dot( dl, dl ); schein += max( dot( nn, dl ) * inversesqrt( d2 + 1e-4 ), 0.0 ) / ( 1.0 + d2 * 0.16 ); }
          totalEmissiveRadiance += diffuseColor.rgb * vec3( 1.0, 0.76, 0.48 ) * min( schein, 1.8 ) * min( uFenster, 1.3 ) * 0.95; }` : ''}`);
  };
  m.customProgramCacheKey = () => `gemalt_${art}_${n}`;
  return m;
}

// art of a model part ("<art>_<hex>" in Blender) → material; M.leucht glows by the time of day
export function hausStoffe(M, opt = {}) {
  const S = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  const stoffe = {
    ziegel: gemalt(S({ roughness: 0.93 }), 'ziegel', opt),
    stein: gemalt(S({ roughness: 0.8 }), 'glatt', opt),
    putz: gemalt(S({ roughness: 0.88 }), 'glatt', opt),
    lack: gemalt(S({ roughness: 0.4, metalness: 0.05 }), 'glatt', opt),
    matt: gemalt(S({ roughness: 0.8 }), 'glatt', opt),
    dach: gemalt(S({ roughness: 1 }), 'glatt', opt),
    metall: gemalt(S({ roughness: 0.5, metalness: 0.45 }), 'glatt', opt),
    gold: gemalt(S({ roughness: 0.45, metalness: 0.35 }), 'glatt', opt),
    glas: gemalt(S({ roughness: 0.12, metalness: 0.55 }), 'glatt', opt),
    licht: gemalt(S({ roughness: 0.12, metalness: 0.55 }), 'licht', opt),
    leucht: M.leucht,
  };
  return (art) => stoffe[art] || stoffe.matt;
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
  const stoff = hausStoffe(M, BAUTEN[key]);
  const g = new THREE.Group(); g.name = 'bau_' + key;
  for (const { art, geo } of teile) {
    const me = new THREE.Mesh(geo, stoff(art)); me.name = key + '_' + art;
    me.castShadow = schatten && art !== 'leucht'; me.receiveShadow = art !== 'leucht';
    g.add(me);
  }
  g.position.set(t.cx, 0, t.cz); g.rotation.y = -(t.dreh || 0);
  return g;
}
