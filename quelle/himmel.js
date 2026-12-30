// Himmel, Sonne/Mond, Dunst und alles, was sich mit der Tageszeit ändert.
import * as THREE from 'three';
import { Malerhimmel, PHASEN } from './malerhimmel.js';
import { FERN } from './material.js';

const GRAD = Math.PI / 180;
const richtung = (el, az) => new THREE.Vector3(Math.cos(el * GRAD) * Math.sin(az * GRAD), Math.sin(el * GRAD), Math.cos(el * GRAD) * Math.cos(az * GRAD));

export const ZEITEN = {
  tag: {
    name: 'Tag', el: 48, az: 325, sonne: '#ffe8c8', sonneStark: 3.9, hemi: ['#9cc2ff', '#9a8266', 1.05], umgebung: 0.85,
    dunst: ['#a9c8ec', 0.0010], belichtung: 0.8, zenit: '#1650c8', horizont: '#a4cff2', wolken: [0.42, '#ffffff', '#9aa6b8', '#8ea4d8'], maler: 1, bank: 1, sterne: 0, scheibe: 9,
    fenster: 0, anteil: 0.25, nass: 0.25, lampe: [0.13, 0.13, 0.13], fleck: 0, schild: 0.12, werbung: 0.25, schirm: 0.9, innen: 0.45, leucht: 0.35, glimm: 1.2, vorn: 0.9, hinten: 0.7, ampel: 1.6,
    regen: [0.78, 0.82, 0.88, 0.16], staub: [1.0, 0.95, 0.85, 0.1], spiegel: 0.12, neon: 1.3, strahlen: 0.55,
  },
  // late afternoon, the light of the Brooklyn picture (doku/stil.md): low warm sun across the street, long cool shadows
  gold: { riss: 1, maler2: 1,   // the painted sky of malerhimmel.js; zenit, horizont, wolken, bank and scheibe only serve the old one
    name: 'Goldene Stunde', el: 25, az: 122, sonne: '#ffb45c', sonneStark: 7.4, hemi: ['#8494ee', '#b8747c', 1.3], umgebung: 0.32, scharf: 1.6,
    dunst: ['#c3c6ee', 0.0010], belichtung: 0.82, zenit: '#0682ea', horizont: '#a4e6f4', wolken: [0.4, '#fff6e6', '#b9b4e6', '#c0b2ee'], maler: 1, bank: 0.7, sterne: 0, scheibe: 7,
    fenster: 0.35, anteil: 0.35, nass: 0.35, lampe: [1.2, 0.95, 0.6], fleck: 0, schild: 0.3, werbung: 0.4, schirm: 1.0, innen: 0.6, leucht: 0.8, glimm: 1.6, vorn: 0.6, hinten: 0.6, ampel: 2,
    regen: [0.85, 0.78, 0.7, 0.16], staub: [1.0, 0.86, 0.6, 0.35], spiegel: 0.2, neon: 1.6, strahlen: 0.5,
  },
  abend: {
    name: 'Abend', el: 7, az: 270.5, sonne: '#ff8a3c', sonneStark: 3.4, hemi: ['#7c8cd0', '#5c4838', 0.85], umgebung: 0.85,
    dunst: ['#c9906c', 0.0016], belichtung: 0.86, zenit: '#27407e', horizont: '#ff9c5c', wolken: [0.55, '#ffb890', '#6a5a7a', '#7a5f8c'], maler: 0.8, bank: 0.8, sterne: 0.15, scheibe: 6,
    fenster: 1.3, anteil: 0.42, nass: 0.65, lampe: [2.4, 1.8, 1.05], fleck: 0.3, schild: 0.72, werbung: 0.85, schirm: 1.25, innen: 0.7, leucht: 1, glimm: 2.2, vorn: 2.4, hinten: 1.8, ampel: 2.6,
    regen: [0.95, 0.75, 0.6, 0.18], staub: [1.0, 0.7, 0.42, 0.9], spiegel: 0.75, neon: 2.5, strahlen: 0.8,
  },
  nacht: {
    name: 'Nacht', el: 46, az: 140, sonne: '#8ea6ff', sonneStark: 0.55, hemi: ['#56659e', '#3a3038', 1.3], umgebung: 1.0,
    dunst: ['#171a2e', 0.0017], belichtung: 1.05, zenit: '#050916', horizont: '#1d2646', wolken: [0.44, '#5a6690', '#0b0d1a'], sterne: 1, scheibe: 3, mond: 1, glut: '#3a2416',
    fenster: 1.25, anteil: 0.5, nass: 0.85, lampe: [3.2, 2.5, 1.5], fleck: 0.55, schild: 1.1, werbung: 1.1, schirm: 1.1, innen: 0.7, leucht: 1.25, glimm: 2.8, vorn: 3.2, hinten: 2.4, ampel: 3,
    regen: [0.5, 0.58, 0.8, 0.17], staub: [0.6, 0.65, 0.9, 0.35], spiegel: 1.0, neon: 3.0, strahlen: 0,
  },
  // Festival night (mission 1, before the invasion): the Lights Festival – nearly every window lit, signs and screens bright.
  fest: {
    name: 'Festival Night', el: 46, az: 140, sonne: '#8ea6ff', sonneStark: 0.55, hemi: ['#5a68a4', '#3e3238', 1.35], umgebung: 1.0,
    dunst: ['#1c1a30', 0.0017], belichtung: 1.05, zenit: '#060a18', horizont: '#2a2848', wolken: [0.42, '#5e6690', '#0c0d1a'], sterne: 0.85, scheibe: 3, mond: 1, glut: '#55301c',
    fenster: 1.6, anteil: 0.85, nass: 0.85, lampe: [3.6, 2.8, 1.7], fleck: 0.65, schild: 1.5, werbung: 1.5, schirm: 1.3, innen: 0.9, leucht: 1.5, glimm: 3.2, vorn: 3.2, hinten: 2.4, ampel: 3,
    regen: [0.5, 0.58, 0.8, 0.17], staub: [0.6, 0.65, 0.9, 0.35], spiegel: 1.0, neon: 3.6, strahlen: 0,
  },
  // Power cut (mission 1, the night of the invasion): no lamp, window, sign or screen – only the moon over the city,
  // car lights, muzzle flashes and the orange cores of the robots.
  stromlos: {
    name: 'Stromausfall', el: 38, az: 150, sonne: '#8197e6', sonneStark: 0.75, hemi: ['#3a4880', '#1c1822', 0.95], umgebung: 0.75,
    dunst: ['#0b0e1c', 0.0021], belichtung: 1.1, zenit: '#03060f', horizont: '#141a34', wolken: [0.45, '#505c88', '#080a14'], sterne: 1.25, scheibe: 3, mond: 1,
    fenster: 0, anteil: 0, nass: 0.85, lampe: [0, 0, 0], fleck: 0, schild: 0, werbung: 0, schirm: 0, innen: 0, leucht: 0, glimm: 0.6, vorn: 3.2, hinten: 2.4, ampel: 0,
    regen: [0.4, 0.46, 0.66, 0.15], staub: [0.45, 0.5, 0.7, 0.3], spiegel: 0.9, neon: 0, strahlen: 0,
  },
  // Die dunkle Minute des Lichterfests (Bibel, Auftrag 1): alle Lichter der Stadt aus. Sichtbar bleiben nur
  // Mündungsblitze, Geschosse und die orangen Kerne der Roboter (die leuchten aus sich selbst).
  dunkel: {
    name: 'Dunkle Minute', el: 46, az: 140, sonne: '#2a3048', sonneStark: 0.04, hemi: ['#1a2036', '#0c0a10', 0.14], umgebung: 0.15,
    dunst: ['#030408', 0.006], belichtung: 1.0, zenit: '#010103', horizont: '#05050a', wolken: [0.5, '#08090f', '#030306'], sterne: 0.25, scheibe: 0, mond: 1,
    fenster: 0, anteil: 0, nass: 0.85, lampe: [0, 0, 0], fleck: 0, schild: 0, werbung: 0, schirm: 0, innen: 0, leucht: 0, glimm: 0, vorn: 0, hinten: 0, ampel: 0,
    regen: [0.2, 0.22, 0.3, 0.1], staub: [0.2, 0.2, 0.25, 0.1], spiegel: 0.4, neon: 0, strahlen: 0,
  },
};

const VERT = `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = modelViewMatrix * vec4( position, 1.0 );
  gl_Position = projectionMatrix * p;
  gl_Position.z = gl_Position.w;
}`;
const FRAG = `
uniform vec3 uZenit, uHorizont, uSonne, uSonneDir, uWolke, uWolkeDunkel, uGlut, uWolkeSchatten;
uniform float uSterne, uWolken, uZeit, uScheibe, uMond, uMaler, uBank;
varying vec3 vDir;
float h2( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * .1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }
float h3( vec3 p ) { p = fract( p * .1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); }
float rausch( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + vec2( 1, 1 ) ), f.x ), f.y ); }
float fbm( vec2 p ) { float a = 0.5, s = 0.0; for ( int i = 0; i < 5; i ++ ) { s += a * rausch( p ); p = p * 2.03 + 17.3; a *= 0.5; } return s; }
float rausch3( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( mix( h3( i ), h3( i + vec3( 1, 0, 0 ) ), f.x ), mix( h3( i + vec3( 0, 1, 0 ) ), h3( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
              mix( mix( h3( i + vec3( 0, 0, 1 ) ), h3( i + vec3( 1, 0, 1 ) ), f.x ), mix( h3( i + vec3( 0, 1, 1 ) ), h3( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
float fbm3( vec3 p ) { float a = 0.5, s = 0.0; for ( int i = 0; i < 4; i ++ ) { s += a * rausch3( p ); p = p * 2.07 + 11.7; a *= 0.5; } return s; }
// one layer of stars: a cell grid cut by the sky sphere; each star has its own place, size, colour and twinkle
vec3 sterne( vec3 d, float skala, float schwelle, float gross ) {
  vec3 q = d * skala, z = floor( q );
  float r = h3( z );
  if ( r < schwelle ) return vec3( 0.0 );
  vec3 ort = 0.5 + ( vec3( h3( z + 1.7 ), h3( z + 5.1 ), h3( z + 9.3 ) ) - 0.5 ) * 0.5;
  float e = length( fract( q ) - ort );
  float hell = pow( h3( z + 3.0 ), 4.0 );                      // most are faint, a few are bright
  float funkel = 0.72 + 0.28 * sin( uZeit * ( 1.5 + 5.0 * h3( z + 7.0 ) ) + r * 90.0 );
  float kern = smoothstep( gross * ( 0.6 + 0.8 * hell ), 0.0, e );
  float t = h3( z + 11.0 );
  vec3 farbe = t < 0.5 ? mix( vec3( 1.0, 0.72, 0.5 ), vec3( 1.0, 0.96, 0.9 ), t * 2.0 ) : mix( vec3( 1.0, 0.96, 0.9 ), vec3( 0.68, 0.8, 1.0 ), t * 2.0 - 1.0 );
  return farbe * kern * kern * ( 0.22 + hell * 2.6 ) * funkel;
}
void main() {
  vec3 d = normalize( vDir );
  float h = d.y;
  vec3 col = mix( uHorizont, uZenit, pow( clamp( h, 0.0, 1.0 ), 0.42 - 0.1 * uMaler ) );
  col = mix( col, uHorizont * 0.55, smoothstep( 0.0, -0.25, h ) );
  col += uGlut * exp( -max( h, 0.0 ) * 7.0 ) * 0.55;            // the city's glow low in the sky
  float sd = max( dot( d, uSonneDir ), 0.0 );

  // --- clouds: a low layer with body (lit from the light's side, dark in the thick middle) and thin high streaks
  float wolke = 0.0, schleier = 0.0; vec3 wc = vec3( 0.0 );
  if ( h > 0.0 ) {
    vec2 uv = d.xz / ( h + 0.14 ) * 0.7 + uZeit * 0.006;
    uv += ( vec2( fbm( uv * 0.55 + 4.0 ), fbm( uv * 0.55 + 9.0 ) ) - 0.5 ) * 0.7 * uMaler;   // domain warp: round, billowing heaps
    float n = fbm( uv ), fein = fbm( uv * 3.3 - uZeit * 0.004 );
    float dichte = n + ( fein - 0.5 ) * 0.24;
    wolke = smoothstep( 1.0 - uWolken, 1.0 - uWolken + mix( 0.32, 0.11, uMaler ), dichte ) * smoothstep( 0.0, 0.16, h );
    vec2 zl = uSonneDir.xz / ( max( uSonneDir.y, 0.0 ) + 0.14 ) * 0.7 - d.xz / ( h + 0.14 ) * 0.7;
    float n2 = fbm( uv + normalize( zl + 1e-4 ) * 0.11 );
    float hell = clamp( 0.5 + ( n - n2 ) * 4.5, 0.0, 1.0 );      // less cloud towards the light → this side is lit
    wc = mix( uWolke, uWolkeDunkel, smoothstep( 0.45, 0.95, dichte ) ) * ( 0.62 + 0.76 * hell );
    // painted like a stylised game sky (player, 10 Dec): two clear tones, bright tops and cool lavender-blue shade, a narrow soft edge
    vec3 maler = mix( uWolkeSchatten, uWolke * 1.04, smoothstep( 0.4, 0.56, hell - 0.18 * smoothstep( 0.6, 1.0, dichte ) ) );
    wc = mix( wc, maler, uMaler );
    float rand = wolke * ( 1.0 - wolke ) * 4.0;                  // thin edges let the light through: silver lining
    wc += uSonne * ( pow( sd, 7.0 ) * 0.45 + pow( sd, 40.0 ) * rand * 1.4 );
    wc += uGlut * exp( -h * 4.0 ) * 1.1;                         // lit from below by the city
    schleier = smoothstep( 0.5, 0.9, fbm( vec2( uv.x * 0.32, uv.y * 1.3 ) * 0.8 + 31.0 + uZeit * 0.002 ) ) * 0.3 * smoothstep( 0.05, 0.4, h );
  }

  // --- stars, the Milky Way, a shooting star now and then
  float frei = ( 1.0 - wolke ) * ( 1.0 - schleier * 1.6 );
  if ( uSterne > 0.0 && h > -0.02 ) {
    vec3 achse = normalize( vec3( 0.42, 0.5, -0.76 ) );
    float b = dot( d, achse ), band = exp( -b * b * 26.0 );
    vec3 st = sterne( d, 150.0, 0.985, 0.34 ) * 2.2 + sterne( d, 330.0, 0.975, 0.4 ) + sterne( d.zxy, 620.0, 0.972 - band * 0.05, 0.45 ) * 0.55;
    float mw = band * ( 0.25 + 1.1 * fbm3( d * 5.0 + 3.0 ) );
    float staub = smoothstep( 0.42, 0.7, fbm3( d * 9.0 + 40.0 ) ) * exp( -b * b * 90.0 );
    mw *= 1.0 - 0.75 * staub;
    vec3 milch = mix( vec3( 0.4, 0.5, 0.82 ), vec3( 0.8, 0.72, 0.7 ), smoothstep( 0.5, 0.95, dot( d, normalize( vec3( -0.6, 0.45, -0.3 ) ) ) ) ) * mw * 0.085;
    float dunst = smoothstep( -0.02, 0.22, h );                   // stars fade into the haze at the horizon
    float tt = uZeit / 11.0, k = floor( tt ), ph = fract( tt );
    if ( ph < 0.07 && h3( vec3( k, 1.0, 2.0 ) ) > 0.45 ) {
      vec3 a = normalize( vec3( h3( vec3( k, 3.0, 1.0 ) ) - 0.5, 0.35 + 0.5 * h3( vec3( k, 5.0, 2.0 ) ), h3( vec3( k, 7.0, 4.0 ) ) - 0.5 ) );
      vec3 v = normalize( cross( a, vec3( 0.3, 1.0, 0.2 ) ) );
      float lang = dot( d - a, v ), quer = length( d - a - v * lang ), kopf = ph / 0.07 * 0.3;
      st += vec3( 1.0, 0.95, 0.85 ) * smoothstep( 0.0022, 0.0, quer ) * smoothstep( kopf - 0.1, kopf, lang ) * step( lang, kopf ) * 2.5 * sin( ph / 0.07 * 3.14 );
    }
    col += ( st * 1.5 + milch ) * uSterne * frei * dunst;
  }

  // --- sun or moon
  if ( uMond > 0.5 ) {
    float R = 0.05;
    vec3 mx = normalize( cross( vec3( 0.0, 1.0, 0.0 ), uSonneDir ) ), my = cross( uSonneDir, mx );
    vec2 p = vec2( dot( d, mx ), dot( d, my ) ) / R;
    float r2 = dot( p, p );
    col += uSonne * ( pow( sd, 900.0 ) * 0.5 + pow( sd, 90.0 ) * 0.16 + pow( sd, 7.0 ) * 0.1 ) * uScheibe / 3.0;   // glow around it
    if ( r2 < 1.0 && sd > 0.0 ) {
      vec3 nrm = vec3( p, sqrt( 1.0 - r2 ) );
      vec3 L = normalize( vec3( -0.62, 0.3, 0.72 ) );             // waxing gibbous
      float nl = dot( nrm, L );
      float tag = smoothstep( -0.03, 0.14, nl ) * ( 0.8 + 0.2 * nl );
      float meer = smoothstep( 0.44, 0.6, fbm3( nrm * 2.3 + 7.0 ) );                 // the dark seas
      float alb = mix( 1.0, 0.5, meer ) * ( 0.86 + 0.28 * fbm3( nrm * 11.0 ) );
      vec2 g = p * 5.5 + 3.0, c = floor( g ), f = fract( g ) - 0.5 - ( vec2( h2( c ), h2( c + 7.0 ) ) - 0.5 ) * 0.5;
      float kr = length( f ) / ( 0.1 + 0.28 * h2( c + 3.0 ) );                       // craters: dark floor, rim lit on the sun side
      alb *= 1.0 - 0.22 * smoothstep( 1.0, 0.7, kr );
      alb += smoothstep( 0.72, 0.95, kr ) * smoothstep( 1.15, 0.95, kr ) * dot( normalize( f + 1e-4 ), L.xy ) * 0.3;
      alb += smoothstep( 0.9, 0.2, kr ) * step( 0.9, h2( c + 11.0 ) ) * 0.25;        // a few young bright ones
      vec3 mond = vec3( 1.0, 0.96, 0.88 ) * alb * tag * 0.92 + vec3( 0.035, 0.05, 0.08 ) * ( 1.0 - tag );   // earthshine on the dark side
      float kante = smoothstep( 1.0, 0.94, r2 );
      col = mix( col, mond * min( uScheibe / 3.0, 1.0 ), kante );
    }
    float duenn = wolke * ( 1.0 - wolke );
    float ring = exp( -pow( ( acos( min( sd, 1.0 ) ) - 0.085 ) / 0.02, 2.0 ) );      // corona through thin cloud
    wc += vec3( 0.9, 0.75, 0.55 ) * ring * 0.35 * uScheibe / 3.0 + uSonne * pow( sd, 300.0 ) * duenn * 3.0;
    col = mix( col, col * 0.8 + uSonne * 0.1 * ( 0.4 + pow( sd, 5.0 ) ), schleier );
  } else {
    col += uSonne * ( pow( sd, 1400.0 ) * uScheibe + pow( sd, 48.0 ) * 0.22 + pow( sd, 5.0 ) * 0.14 );
    col = mix( col, mix( uWolke, col, 0.5 ), schleier );
  }
  // a bank of heaped clouds along the horizon, softened by distance
  if ( uBank > 0.0 && h > -0.03 && h < 0.2 ) {
    vec2 dn = normalize( d.xz + 1e-5 );
    float top = 0.03 + 0.075 * fbm( dn * 2.4 + 1.7 + uZeit * 0.0015 ) + 0.045 * fbm( dn * 7.5 + 5.3 );
    float bank = smoothstep( top, top - 0.01, h ) * uBank;
    vec3 bc = mix( uWolkeSchatten, uWolke, smoothstep( top - 0.07, top - 0.006, h + 0.02 * fbm( dn * 30.0 ) ) );
    bc = mix( bc, uHorizont, 0.42 ) + uSonne * pow( sd, 6.0 ) * 0.25;
    col = mix( col, bc, bank );
  }
  col = mix( col, wc, wolke * mix( 0.92, 0.98, uMaler ) );
  gl_FragColor = vec4( col, 1.0 );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class Himmel {
  constructor(scene, renderer, M, G) {
    this.scene = scene; this.renderer = renderer; this.M = M; this.G = G;
    this.u = {
      uZenit: { value: new THREE.Color() }, uHorizont: { value: new THREE.Color() }, uSonne: { value: new THREE.Color() }, uSonneDir: { value: new THREE.Vector3(0, 1, 0) },
      uWolke: { value: new THREE.Color() }, uWolkeDunkel: { value: new THREE.Color() }, uGlut: { value: new THREE.Color() }, uMond: { value: 0 }, uSterne: { value: 0 }, uWolken: { value: 0.5 }, uZeit: { value: 0 }, uScheibe: { value: 8 },
      uWolkeSchatten: { value: new THREE.Color() }, uMaler: { value: 0 }, uBank: { value: 0 },
    };
    this.mat = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, depthWrite: false, fog: false });
    this.phase = this.vonPhase = 'fulton'; this.phaseK = 1; this.phaseZeit = 1; this.maler = null;   // story phase of the painted sky (malerhimmel.js: PHASEN)
    this.kuppel = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), this.mat);
    this.kuppel.frustumCulled = false;
    this.kuppel.renderOrder = -10;
    scene.add(this.kuppel);
    this.sonne = new THREE.DirectionalLight(0xffffff, 3);
    this.sonne.shadow.bias = -0.0004;
    this.sonne.shadow.normalBias = 0.04;
    scene.add(this.sonne, this.sonne.target);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    scene.add(this.hemi);
    scene.fog = new THREE.FogExp2(0xffffff, 0.001);
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.umgebung = new THREE.Scene();
    this.umgebung.add(this.spiegelKuppel = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), this.mat));
    this.dir = new THREE.Vector3(0, 1, 0);
    this.weite = 120;
    this.zeit = 'abend';
    this.sichtweite = 1; this.trueb = this.nebel = this.blitz = 0; this.nebelImStoff = false;
  }

  schatten(groesse) {
    const s = this.sonne;
    s.castShadow = groesse > 0;
    if (!groesse) return;
    if (s.shadow.map) { s.shadow.map.dispose(); s.shadow.map = null; }
    s.shadow.mapSize.set(groesse, groesse);
    // soft edges (player, 10 Dec: "very nice soft shadows"): a wide filter in texels, and shadows a touch lighter than black
    s.shadow.radius = groesse >= 4096 ? 5 : 3.5; s.shadow.intensity = 0.86;
    this.weite = groesse >= 4096 ? 125 : 85;
    const c = s.shadow.camera;
    c.left = -this.weite; c.right = this.weite; c.top = this.weite; c.bottom = -this.weite; c.near = 1; c.far = 1500;
    c.updateProjectionMatrix();
    this.texel = 2 * this.weite / groesse;
  }

  setze(name) {
    const z = ZEITEN[name], M = this.M, G = this.G, u = this.u;
    this.zeit = name;
    this.dir.copy(richtung(z.el, z.az));
    u.uZenit.value.set(z.zenit); u.uHorizont.value.set(z.horizont); u.uSonne.value.set(z.sonne); u.uSonneDir.value.copy(this.dir);
    u.uWolken.value = z.wolken[0]; u.uWolke.value.set(z.wolken[1]); u.uWolkeDunkel.value.set(z.wolken[2]); u.uSterne.value = z.sterne; u.uScheibe.value = z.scheibe;
    u.uMond.value = z.mond ? 1 : 0; u.uGlut.value.set(z.glut || '#000000');
    u.uWolkeSchatten.value.set(z.wolken[3] || z.wolken[2]); u.uMaler.value = z.maler || 0; u.uBank.value = z.bank || 0;
    this.sonne.color.set(z.sonne); this.sonne.intensity = z.sonneStark;
    if (this.sonne.castShadow) this.sonne.shadow.radius = z.scharf || (this.weite > 100 ? 5 : 3.5);   // golden hour: crisp long shadows
    this.hemi.color.set(z.hemi[0]); this.hemi.groundColor.set(z.hemi[1]); this.hemi.intensity = z.hemi[2];
    this.renderer.toneMappingExposure = z.belichtung;
    this.licht = [1, 1];
    if (z.maler2 && !this.maler) { this.maler = new Malerhimmel(this.renderer); this.scene.add(this.maler.wolken); }
    this.kuppel.material = this.spiegelKuppel.material = z.maler2 ? this.maler.kuppel : this.mat;
    if (this.maler) { this.maler.wolken.visible = !!z.maler2; if (z.maler2) { this._mal(); } }
    if (!z.maler2 || !this.maler) this._lampen(z);
    this.envRegen = -1;
    this.wetter(this.regen || 0, this.nass || 0);
    this.ampelStark = z.ampel;
  }

  // lamps, windows, signs and screens of the city
  _lampen(z) {
    const M = this.M, G = this.G; G.uFenster.value = z.fenster; G.uAnteil.value = z.anteil; G.uNeon.value = z.neon; this.strahlen = z.strahlen;
    M.lampe.color.setRGB(z.lampe[0], z.lampe[1], z.lampe[2]);
    M.lichtfleck.opacity = z.fleck; M.lichtfleck.visible = z.fleck > 0;
    M.schild.emissiveIntensity = z.schild; M.strasse.emissiveIntensity = z.schild * 0.5; M.werbung.emissiveIntensity = z.werbung;
    M.schirm.emissiveIntensity = z.schirm; M.innen.emissiveIntensity = z.innen;
    M.leucht.color.setScalar(z.leucht); M.schein.color.setScalar(z.neon * 0.15); M.glimm.color.setScalar(z.glimm);
    M.lichtvorn.color.setScalar(z.vorn); M.lichthinten.color.setScalar(z.hinten);
  }

  get zeitwerte() { return ZEITEN[this.zeit]; }
  // Regen trübt den Himmel ein: dichte Wolken, schwache Sonne, mehr Dunst, nasse Straße.
  // trueb: clouds without rain, nebel: fog, blitz: a flash over the city right now (all 0..1, set by main.js for the big map)
  wetter(regen, nass) {
    const z = ZEITEN[this.zeit], u = this.u, G = this.G, echt = regen;
    this.regen = regen; this.nass = nass; regen = Math.max(regen, 0.75 * this.trueb, 0.8 * this.nebel);
    u.uWolken.value = z.wolken[0] + (1.08 - z.wolken[0]) * regen;
    _g.set(z.wolken[2]);
    u.uWolke.value.set(z.wolken[1]).lerp(_g, regen * 0.75);
    u.uZenit.value.set(z.zenit).lerp(_g, regen * 0.6);
    u.uSonne.value.set(z.sonne).multiplyScalar(1 - 0.85 * regen);
    this.sonne.intensity = z.sonneStark * (1 - 0.8 * regen) * this.licht[0] * (1 + 0.5 * this.blitz);
    this.hemi.intensity = z.hemi[2] * (1 - 0.2 * regen) * this.licht[1] * (1 + 2.2 * this.blitz);
    if (this.maler) this.maler.u.uDunst.value = regen;
    const nebel = this.scene.fog.color.set(z.dunst[0]); if (z.maler2 && this.dunst) nebel.copy(this.dunst);
    const grau = (nebel.r + nebel.g + nebel.b) / 3 * 0.85;
    nebel.lerp(_f.setRGB(grau, grau, grau * 1.06), regen * 0.7);
    this.scene.fog.density = z.dunst[1] / this.sichtweite * (1 + 1.8 * regen) + (this.nebelImStoff ? 0.0105 * this.nebel : 0);
    if (this.fernlicht) { const d = 1 - 0.3 * regen + 0.8 * this.blitz; FERN.licht.value.setRGB(this.fernlicht[0] * d, this.fernlicht[1] * d, this.fernlicht[2] * (d + 0.08 * regen)); }
    { _g.copy(nebel).convertLinearToSRGB(); FERN.nebel.value.set(_g.r, _g.g, _g.b, this.nebelImStoff ? this.nebel : 0); }
    u.uHorizont.value.set(z.horizont).lerp(nebel, regen * 0.7);
    this.scene.environmentIntensity = z.umgebung * (1 - 0.25 * regen);
    G.uNass.value = z.nass * 0.7 + (1 - z.nass * 0.7) * nass;
    G.uRegen.value = echt;
    // Das Spiegelbild des Himmels nur neu berechnen, wenn sich das Wetter deutlich geändert hat.
    if (Math.abs(regen - this.envRegen) > 0.3 || (regen === 0 && this.envRegen !== 0)) {
      this.envRegen = regen;
      if (this.env) this.env.dispose();
      this.env = this.pmrem.fromScene(this.umgebung, 0, 1, 200);
      this.scene.environment = this.env.texture;
    }
  }

  // sky and city light somewhere between two phases
  _mal() {
    const z = ZEITEN[this.zeit], k = this.phaseK, a = PHASEN[this.vonPhase], b = PHASEN[this.phase], std = [z.sonne, ...z.hemi.slice(0, 2), z.dunst[0]], m = (x, y) => x + (y - x) * k;
    this.maler.setze(this.phase, this.dir, z.belichtung, this.vonPhase, k);
    this.licht = [m(a.licht[0], b.licht[0]), m(a.licht[1], b.licht[1])]; this.stufe = m(a.stufe, b.stufe);
    const [so, ob, un, du] = [0, 1, 2, 3].map((i) => new THREE.Color((a.stadt || std)[i]).lerp(_g.set((b.stadt || std)[i]), k)); this.sonne.color.copy(so); this.hemi.color.copy(ob); this.hemi.groundColor.copy(un); this.dunst = du;
    // lamps between the two phases
    const L = { ...z }, A = a.lampen || {}, B = b.lampen || {}; for (const q of new Set([...Object.keys(A), ...Object.keys(B)])) { const p = A[q] ?? z[q], n = B[q] ?? z[q]; L[q] = Array.isArray(p) ? p.map((v, i) => m(v, n[i])) : m(p, n); }
    this._lampen(L); FERN.nacht.value = m(a.nacht || 0, b.nacht || 0); this.fernlicht = [0, 1, 2].map((i) => m((a.fern || EINS)[i], (b.fern || EINS)[i]));
  }
  // the sky follows the story: name of a phase (malerhimmel.js); dauer: seconds the change takes. himmel.stufe tells how far
  // the city is torn (0 … 1): rubble, cracks and lights may follow it
  // the hour of the day (tageszeit.js): somewhere between two phases, in small steps
  setzeTag(von, nach, k) {
    if (!this.maler || !ZEITEN[this.zeit].maler2) return; const alt = this.tagK ?? -1, neu = this.vonPhase !== von || this.phase !== nach; if (!neu && Math.abs(k - alt) < 0.004 && !(k === 1 && alt !== 1)) return;
    this.vonPhase = von; this.phase = nach; this.phaseK = k; this.phaseZeit = 1; this.tagK = k; this.tagUhr = true; if (Math.abs(k - (this.envK ?? -1)) > 0.2 || neu) { this.envK = k; this.envRegen = -1; } this._mal(); this.wetter(this.regen, this.nass);
  }
  setzePhase(name, dauer = 0) {
    if (this.tagUhr) { this.tagUhr = false; this.tagK = -1; if (name === this.phase && this.phaseK < 1) { this.vonPhase = this.phaseK > 0.5 ? name : this.vonPhase; this.setze(this.zeit); } }
    if (!PHASEN[name] || name === this.phase) return; this.vonPhase = dauer ? this.phase : name; this.phase = name; this.phaseZeit = dauer; this.phaseK = dauer ? 0 : 1;
    this.stufe = PHASEN[name].stufe; if (ZEITEN[this.zeit].maler2 && !dauer) this.setze(this.zeit);
  }
  _uebergang(dt) {
    if (this.phaseK >= 1) return; this.phaseK = Math.min(1, this.phaseK + dt / this.phaseZeit); if (!ZEITEN[this.zeit].maler2 || !this.maler) return;
    if (this.phaseK >= 1) { this.vonPhase = this.phase; this.envRegen = -1; } this._mal(); this.wetter(this.regen, this.nass);
  }
  // how open the rift is right now, 0..1
  get riss() { const z = ZEITEN[this.zeit]; return z.maler2 ? PHASEN[this.vonPhase].riss + (PHASEN[this.phase].riss - PHASEN[this.vonPhase].riss) * this.phaseK : z.riss || 0; }
  // the rift's place in the sky (goldriss.js: Himmelsriss.feld) and how strong it is
  setzeRiss(feld, stark) {
    if (!this.maler) return; const u = this.maler.u; u.uRissK.value = stark; u.uRissWeit.value = feld.weit; u.uRissDir.value.copy(feld.dir); u.uRissQuer.value.copy(feld.quer); u.uRissHoch.value.copy(feld.hoch);
    u.uRissLinie.value.set(...feld.von, ...feld.bis);
  }

  // Ampelfarben setzen: phase = { ns, ow } mit 'gruen' | 'gelb' | 'rot'.
  ampel(phase) {
    const A = this.M.amp, s = this.ampelStark || 2, aus = 0.05;
    for (const g of ['ns', 'ow']) {
      const p = phase[g];
      A[g + '_r'].color.setRGB(p === 'rot' ? s : aus, p === 'rot' ? s * 0.06 : aus * 0.3, p === 'rot' ? s * 0.04 : aus * 0.3);
      A[g + '_g'].color.setRGB(p === 'gelb' ? s : aus, p === 'gelb' ? s * 0.62 : aus * 0.8, p === 'gelb' ? s * 0.05 : aus * 0.2);
      A[g + '_n'].color.setRGB(p === 'gruen' ? s * 0.08 : aus * 0.3, p === 'gruen' ? s : aus, p === 'gruen' ? s * 0.45 : aus * 0.5);
    }
  }

  // Jede Runde: Himmel folgt der Kamera, der Schatten dem Spieler (auf Texel gerastet, damit er nicht flimmert).
  schritt(dt, kamera, ziel) {
    this.u.uZeit.value += dt;
    this.G.uZeit.value += dt; if (!this.tagUhr) this._uebergang(dt);
    this.kuppel.position.copy(kamera.position);
    const s = this.sonne;
    if (s.castShadow) {
      const d = this.dir, re = _a.set(0, 1, 0).cross(d).normalize(), ob = _b.copy(d).cross(re);
      const t = this.texel, a = ziel.dot(re), b = ziel.dot(ob);
      _c.copy(ziel).addScaledVector(re, Math.round(a / t) * t - a).addScaledVector(ob, Math.round(b / t) * t - b);
      s.target.position.copy(_c);
      s.position.copy(_c).addScaledVector(d, 700);
    } else {
      s.target.position.copy(ziel); s.position.copy(ziel).addScaledVector(this.dir, 700);
    }
  }
}
const EINS = [1, 1, 1];
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
const _f = new THREE.Color(), _g = new THREE.Color();
