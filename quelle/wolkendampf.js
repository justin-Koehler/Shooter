// Steam and smoke of the power station as painted clouds that move (Justin, 30 Dec: like the clouds of our sky, not stacked balls).
// One quad per plume; its pixels look along the view ray at a handful of soft bodies that rise, turn with the wind and dissolve,
// melt them into one shape and paint it in the steps and colours of malerhimmel.js (uWolke, shared with the sky).
import * as THREE from 'three';
import { WIND } from './material.js';

const N = { kartoffel: 7, niedrig: 9, mittel: 12, hoch: 14 };
// [x, y, z, radius at the mouth, height, drift with the wind, speed, density]
export const DAMPF = [
  [-392, 56, 343, 13, 74, 46, 0.032, 1], [-326, 56, 343, 13, 66, 40, 0.036, 1],
  [-411.5, 58, 223.5, 1.7, 24, 17, 0.062, 0.8], [-401.5, 58, 223.5, 1.6, 20, 15, 0.07, 0.7], [-391.5, 58, 223.5, 1.6, 23, 17, 0.064, 0.75], [-381.5, 58, 223.5, 1.7, 27, 19, 0.058, 0.8],
  [-318.5, 55.5, 328.4, 2.5, 26, 17, 0.05, 1.85],   // the crack in tower C-02: a density above 1 means violet, minus 1 its density
];

const V = `attribute vec4 aOrt, aArt; uniform float uWind; uniform vec2 uBoe; varying vec3 vP; flat varying vec4 vO, vA; flat varying vec3 vSeite;
  void main() { vO = aOrt; vA = aArt; vec3 A = vec3( uBoe.x * aArt.y, aArt.x, uBoe.y * aArt.y ), m = aOrt.xyz + A * 0.5; float l = length( A ), R = aOrt.w * 3.0; A /= l;
    vSeite = normalize( cross( A, cameraPosition - m ) ); vP = m + A * position.y * ( l * 0.5 + R ) + vSeite * position.x * R * 1.45; gl_Position = projectionMatrix * viewMatrix * vec4( vP, 1.0 ); }`;
const F = `uniform vec3 uWolke[ 5 ], uLuft[ 7 ], uSonneDir; uniform float uWind, uDunst; uniform vec2 uBoe; varying vec3 vP; flat varying vec4 vO, vA; flat varying vec3 vSeite;
  float hz( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
  float rz( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hz( i ), hz( i + vec2( 1, 0 ) ), f.x ), mix( hz( i + vec2( 0, 1 ) ), hz( i + 1.0 ), f.x ), f.y ); }
  // round billows like a cauliflower: xy = slope, z = height 0..1
  vec3 beule( vec2 p, float t ) { vec2 g = floor( p ), f = fract( p ), b = vec2( 0.0 ); float w = 0.0, h = 0.0; for ( int i = -1; i <= 1; i ++ ) for ( int j = -1; j <= 1; j ++ ) { vec2 q = vec2( i, j ); float z = hz( g + q ), y = hz( g + q + 7.0 ); vec2 o = q + 0.5 + 0.38 * vec2( sin( 6.3 * z + t ), cos( 6.3 * y - t * 0.8 ) ) - f; float k = 1.0 - dot( o, o ) * ( 0.8 + 0.9 * y ), e = exp( 9.0 * k ); w += e; h += e * k; b -= e * o; } return vec3( b / w, h / w ); }
  void main() {
    vec3 ro = cameraPosition, rd = normalize( vP - ro ), hoch = normalize( cross( rd, vSeite ) ); if ( hoch.y < 0.0 ) hoch = -hoch;
    float R0 = vO.w, t = uWind * vA.z, saat = fract( vO.x * 0.137 + vO.z * 0.071 ) * 17.0;
    vec2 e = vec2( dot( vP - vO.xyz, vSeite ), dot( vP - vO.xyz, hoch ) ) / R0;
    // billows: big ones climb with the plume, small ones roll over them the other way
    float lauf = t * vA.x / R0 * 0.8, n1 = rz( e * 0.8 + vec2( saat, -lauf * 0.8 ) ), n2 = rz( e * 2.2 + vec2( t * 4.0, saat - lauf * 2.2 ) );
    vec3 b1 = beule( e * 0.62 + vec2( saat + n1 * 0.8, -lauf * 0.62 ), t * 9.0 ), b2 = beule( e * 1.5 + vec2( t * 5.0 + n2 * 0.5, saat - lauf * 1.5 ), t * 14.0 );
    float rau = 0.5 - 0.5 * b1.z - 0.22 * b2.z - 0.3 * ( n1 - 0.5 ), voll = 0.0, gew = 0.0, alt = 0.0, dicht = 0.0; vec3 nor = vec3( 0.0 );
    for ( int i = 0; i < KOERPER; i ++ ) {
      float k = float( i ), u = fract( ( k + 0.5 * hz( vec2( k, saat ) ) ) / float( KOERPER ) + t ), w = k * 2.4 + saat, r = R0 * ( 0.62 + 1.25 * u + 0.35 * hz( vec2( k, saat + 3.0 ) ) ); { float q = k * 0.37 + floor( ( k + 0.5 * hz( vec2( k, saat ) ) ) / float( KOERPER ) + t ); r *= 1.0 + 0.42 * step( 0.78, hz( vec2( q, saat + 5.0 ) ) ) * ( 1.0 - u ); }   // now and then the tower lets out a bigger puff
      vec3 c = vO.xyz + vec3( uBoe.x, 0.0, uBoe.y ) * vA.y * pow( u, 1.7 ) + vec3( 0.0, vA.x * u, 0.0 ) + vec3( cos( w + t * 9.0 ), 0.35 * sin( w * 1.7 ), sin( w + t * 7.0 ) ) * R0 * ( 0.28 + 0.75 * u );
      float tm = dot( c - ro, rd ); vec3 q = ro + rd * tm - c; float d = length( q ) / r + rau * ( 0.7 + 0.6 * u );
      float h = 1.0 - d; if ( h < -0.4 ) continue;
      float g = exp( h * 9.0 ) * smoothstep( 0.0, 0.05, u ); gew += g; alt += g * u; voll += smoothstep( 0.0, 0.045 + 0.6 * u * u, h ) * ( 1.0 - smoothstep( 0.5, 1.0, u ) ) * 1.35; dicht = max( dicht, h );
      nor += g * ( q / r - rd * sqrt( max( 0.0, 1.0 - d * d ) ) );
    }
    alt /= max( gew, 1e-4 );
    // four layers: firm at the mouth, big painted billows, torn scraps outside, blown veils at the end
    float riss = 0.6 * n2 + 0.4 * rz( e * vec2( 3.4, 4.6 ) + vec2( t * 11.0, -lauf * 4.0 ) ), zer = smoothstep( 0.3, 0.75, alt );
    voll *= mix( 1.0, smoothstep( 0.34, 0.5 + 0.25 * alt, riss + 0.42 * smoothstep( 0.0, 0.55, dicht ) ), zer );
    float a = clamp( voll, 0.0, 1.0 ) * ( vA.w > 1.0 ? vA.w - 1.0 : vA.w ); a *= smoothstep( 0.5, 3.0, distance( vP, ro ) ); if ( a < 0.012 ) discard;
    nor = normalize( nor / gew + vSeite * ( b1.x * 0.9 + b2.x * 0.5 ) + hoch * ( b1.y * 0.9 + b2.y * 0.5 ) );
    float licht = dot( nor, normalize( uSonneDir + vec3( 0.0, 0.35, 0.0 ) ) ), ton = 0.43 + 0.3 * licht + 0.2 * ( b1.z - 0.72 ) + 0.1 * ( b2.z - 0.72 ) + 0.08 * ( n2 - 0.5 ) + 0.06 * alt;
    // strokes of the brush: the steps follow the billows, never a smooth ball
    ton += 0.025 * sin( ( e.x * 0.8 + e.y ) * 14.0 + n2 * 6.0 ) * ( 0.4 + n1 );
    vec3 f = mix( uWolke[ 4 ] * 0.94, uWolke[ 3 ], smoothstep( 0.32, 0.35, ton ) ); f = mix( f, uWolke[ 2 ], smoothstep( 0.48, 0.515, ton ) ); f = mix( f, uWolke[ 0 ], smoothstep( 0.61, 0.645, ton ) );
    f = mix( f, uWolke[ 0 ] * 1.1, 0.55 * smoothstep( 0.2, 0.03, alt ) * smoothstep( 0.4, 0.52, ton ) );   // almost white where it leaves the tower
    f = mix( f, uWolke[ 4 ] * 0.8, 0.5 * smoothstep( 0.1, 0.03, dicht ) * smoothstep( 0.55, 0.2, alt ) * step( 0.35, n1 ) );   // a drawn edge, not everywhere
    if ( R0 < 1.2 && vA.w < 1.0 ) { f = mix( f, mix( uWolke[ 2 ], uWolke[ 0 ], smoothstep( 0.35, 0.6, ton ) ) * 0.8 + vec3( 0.2, 0.2, 0.22 ), 0.8 ); a *= 0.35 + 0.5 * smoothstep( 0.0, 0.3, dicht ); }   // thin steam of a street, hardly any shade of its own
    float sd = max( dot( rd, uSonneDir ), 0.0 ), rand = smoothstep( 0.75, 0.25, voll );
    f = mix( f, uWolke[ 1 ] * 1.12, ( smoothstep( 0.76, 0.82, ton ) * 0.4 + rand * smoothstep( 0.6, 0.7, ton ) * 0.35 ) ); f += uLuft[ 4 ] * pow( sd, 6.0 ) * ( 0.25 + 0.7 * rand );
    f = mix( f, vec3( dot( f, vec3( 0.33 ) ) ) * vec3( 0.6, 0.64, 0.75 ), uDunst * 0.8 );
    f = mix( f, uLuft[ 3 ], 0.45 * smoothstep( 200.0, 800.0, distance( vP, ro ) ) );
    if ( vA.w > 1.0 ) f = mix( f, mix( vec3( 0.2, 0.05, 0.5 ), vec3( 0.85, 0.42, 1.25 ), smoothstep( 0.3, 0.65, ton ) ), 0.97 );   // what HELIOS tries out in there
    gl_FragColor = vec4( f, a );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const _s = new THREE.Color(), _w = new THREE.Color(1, 1, 1);
export class Wolkendampf {
  // u: the uniforms of the painted sky (malerhimmel.js)
  constructor(scene, u, liste = DAMPF) {
    if (!u) { const L = ['#ffffff', '#fff6e6', '#dfe6f2', '#a9b6d3', '#7484ad'].map((h) => new THREE.Color(h)); u = this.eigen = { uWolke: { value: L }, uLuft: { value: ['#2f6fd0', '#5b98e6', '#9cc4f0', '#cfdcee', '#40362a', '#fff0d0', '#a070ff'].map((h) => new THREE.Color(h)) }, uSonneDir: { value: new THREE.Vector3(0, 1, 0) }, uDunst: { value: 0 } }; }   // hours without the painted sky (himmel.js, zeit=tag, abend …)
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('aOrt', new THREE.InstancedBufferAttribute(new Float32Array(liste.flatMap((l) => l.slice(0, 4))), 4)); g.setAttribute('aArt', new THREE.InstancedBufferAttribute(new Float32Array(liste.flatMap((l) => l.slice(4))), 4)); g.instanceCount = liste.length;
    this.boe = { value: new THREE.Vector2(0.95, -0.3) };
    this.stoff = new THREE.ShaderMaterial({ defines: { KOERPER: N.hoch }, uniforms: { uWolke: u.uWolke, uLuft: u.uLuft, uSonneDir: u.uSonneDir, uDunst: u.uDunst, uWind: WIND, uBoe: this.boe }, vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
      blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });   // no ink through steam (bild.js)
    this.netz = new THREE.Mesh(g, this.stoff); this.netz.name = 'wolkendampf'; this.netz.frustumCulled = false; this.netz.renderOrder = 4; scene.add(this.netz);
  }
  himmel(u) { if (!this.eigen) return; for (const n of ['uWolke', 'uLuft', 'uSonneDir', 'uDunst']) this.stoff.uniforms[n] = u[n]; this.eigen = null; }
  ohneMaler(h) { const e = this.eigen; if (!e) return; e.uSonneDir.value.copy(h.dir); e.uDunst.value = h.regen || 0; const l = Math.min(1, 0.12 + 0.3 * h.sonne.intensity), c = h.scene.fog.color; ['#ffffff', '#ffffff', '#eef1f8', '#c4cce4', '#9aa6cc'].forEach((q, i) => e.uWolke.value[i].set(q).multiply(_s.copy(h.sonne.color).lerp(_w, i < 3 ? 0.2 : 0.7)).multiplyScalar(l * 1.4).lerp(c, 0.1)); e.uLuft.value[3].copy(c); }
  // the wind turns and gusts slowly; sturm 0..1 lays the plumes down
  schritt(stufe, sturm = 0, mindest = 0) {
    const t = WIND.value, a = -0.3 + 0.35 * Math.sin(t * 0.021) + 0.12 * Math.sin(t * 0.07), k = (0.85 + 0.25 * Math.sin(t * 0.05)) * (1 + sturm * 0.9); this.boe.value.set(Math.cos(a) * k, Math.sin(a) * k);
    this.stoff.blendDstAlpha = stufe === 'kartoffel' || stufe === 'niedrig' ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor;   // drawn straight to the page there: its alpha must stay whole
    const n = Math.max(mindest, N[stufe] || N.hoch); if (this.stoff.defines.KOERPER !== n) { this.stoff.defines.KOERPER = n; this.stoff.needsUpdate = true; }
  }
}
