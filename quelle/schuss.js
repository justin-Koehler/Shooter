// Die Waffe in der Hand (eigene kleine Szene vor der Welt) und alles, was beim Schießen zu sehen ist:
// Energiebolzen, Funken, Brandflecken, Mündungsblitz.
import * as THREE from 'three';
import { alsObjekt } from './modelle.js';
import { artMaterial } from './material.js';
import { normaleAn } from './kollision.js';
import { PRIO, erlaubt, partikelTopf } from './partikel.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const _a = V(0, 0, 0), _b = V(0, 0, 0), _c = V(0, 0, 0), _q = new THREE.Quaternion();

// Ersatz-Blaster aus Quadern, falls das Blender-Modell fehlt.
function ersatzBlaster(M) {
  const g = new THREE.Group();
  const teil = (w, h, t, x, y, z, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), mat); m.position.set(x, y, z); g.add(m); return m; };
  const dunkel = new THREE.MeshStandardMaterial({ color: 0x2b2e33, roughness: 0.45, metalness: 0.6 });
  const rot = new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.4, metalness: 0.5 });
  const leucht = new THREE.MeshBasicMaterial({ color: 0x3fd0ff });
  teil(0.42, 0.075, 0.06, 0.14, 0.085, 0, dunkel);
  teil(0.05, 0.14, 0.045, -0.01, 0, 0, dunkel).rotation.z = 0.25;
  teil(0.2, 0.03, 0.064, 0.2, 0.05, 0, rot);
  teil(0.16, 0.012, 0.02, 0.1, 0.125, 0, leucht);
  const schlitten = new THREE.Group(); schlitten.position.set(-0.02, 0.13, 0); g.add(schlitten);
  const s = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.03, 0.062), dunkel); schlitten.add(s);
  const muendung = new THREE.Group(); muendung.position.set(0.36, 0.085, 0); g.add(muendung);
  g.teil = { schlitten, muendung };
  return g;
}

// Halligan swing: a drawn swoosh arc in front of the camera, hard white head, warm tail (stylised melee streak)
const WISCH_V = `
varying float vA; varying float vR;
void main() { vA = atan( position.y, position.x ) / 2.8274; vR = ( length( position.xy ) - 0.3 ) / 0.2; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`;
const WISCH_F = `
uniform float uP; uniform float uA; varying float vA; varying float vR;
void main() {
  float hinter = uP - vA;
  if ( hinter < 0.0 || hinter > 0.55 ) discard;
  float k = 1.0 - hinter / 0.55, breit = 1.0 - abs( vR * 2.0 - 1.0 ) * ( 1.6 - 0.6 * k );
  if ( breit < 0.0 ) discard;
  vec3 c = mix( vec3( 1.0, 0.45, 0.12 ), vec3( 1.0, 0.97, 0.9 ), smoothstep( 0.55, 0.95, k ) );
  gl_FragColor = vec4( c * 1.6, smoothstep( 0.0, 0.25, breit ) * k * uA );
}`;
const BOLZEN_V = `
attribute vec3 aA; attribute vec3 aB; attribute float aStark;
varying vec2 vQ; varying float vS;
void main() {
  vec3 achse = aB - aA;
  vec3 mitte = mix( aA, aB, position.y );
  vec3 seite = normalize( cross( achse, cameraPosition - mitte ) );
  float weit = distance( cameraPosition, mitte );
  vec3 w = mitte + seite * position.x * max( 0.09, weit * 0.006 ) * ( 0.4 + 0.6 * min( aStark, 3.0 ) );
  vQ = position.xy; vS = aStark;
  gl_Position = projectionMatrix * viewMatrix * vec4( w, 1.0 );
}`;
const BOLZEN_F = `
uniform vec3 uFarbe;
varying vec2 vQ; varying float vS;
void main() {
  float quer = 1.0 - abs( vQ.x ) * 2.0;
  float kern = smoothstep( 0.55, 1.0, quer );
  float laengs = smoothstep( 0.0, 0.5, vQ.y ) * smoothstep( 1.0, 0.92, vQ.y );
  vec3 c = ( uFarbe * quer * quer * 2.2 + vec3( 1.0 ) * kern * 2.5 ) * laengs * vS;
  if ( max( c.r, max( c.g, c.b ) ) < 0.01 ) discard;
  gl_FragColor = vec4( c, 1.0 );
}`;
// Funke's shot as a flying ember (player, 10 Dec: "like embers, but don't overdo it"): a hot head, an orange body,
// and a tail that breaks into a few glowing flecks cooling to red.
const GLUT_F = `
varying vec2 vQ; varying float vS;
float h( float x ) { return fract( sin( x * 91.7 ) * 43758.5453 ); }
void main() {
  float y = vQ.y, quer = 1.0 - abs( vQ.x ) * 2.0;
  float kern = smoothstep( 0.6, 1.0, quer ) * smoothstep( 0.55, 0.95, y );
  float laengs = smoothstep( 0.0, 0.6, y ) * smoothstep( 1.0, 0.94, y );
  float z = floor( y * 14.0 ), fl = fract( y * 14.0 );
  float flocke = mix( smoothstep( 0.5, 0.15, abs( fl - 0.5 ) ) * step( 0.35, h( z + vS * 3.1 ) ), 1.0, smoothstep( 0.5, 0.75, y ) );
  vec3 farbe = mix( vec3( 0.85, 0.16, 0.03 ), vec3( 1.0, 0.52, 0.12 ), smoothstep( 0.15, 0.7, y ) );
  vec3 c = ( farbe * quer * quer * 2.0 * flocke + vec3( 1.0, 0.9, 0.62 ) * kern * 2.4 ) * laengs * min( vS, 1.5 );
  if ( max( c.r, max( c.g, c.b ) ) < 0.01 ) discard;
  gl_FragColor = vec4( c, 1.0 );
}`;
// Ein Vorrat leuchtender Bolzen: setze(k, ax,ay,az, bx,by,bz, stark), danach fertig().
export function bolzenNetz(n, farbe, breit = 1) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5 * breit, 0, 0, 0.5 * breit, 0, 0, 0.5 * breit, 1, 0, -0.5 * breit, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3), B = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3), S = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
  for (const a of [A, B, S]) a.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('aA', A); g.setAttribute('aB', B); g.setAttribute('aStark', S);
  g.instanceCount = n;
  const netz = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uFarbe: { value: new THREE.Color(farbe[0], farbe[1], farbe[2]) } }, vertexShader: BOLZEN_V, fragmentShader: BOLZEN_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
  netz.frustumCulled = false; netz.renderOrder = 7;
  return {
    netz, n,
    setze(k, ax, ay, az, bx, by, bz, stark) { A.setXYZ(k, ax, ay, az); B.setXYZ(k, bx, by, bz); S.array[k] = stark; },
    aus(k) { S.array[k] = 0; },
    // nothing alight: no draw call and no upload
    fertig() { let an = false; for (let i = 0; i < n && !an; i++) an = S.array[i] > 0; if (an) A.needsUpdate = B.needsUpdate = S.needsUpdate = true; netz.material.visible = an; },
  };
}

// Funken als gezeichnete Striche: spitz nach hinten, dick am Kopf, drei harte Farbflächen und ein Tuscherand (keine weichen Leuchtpunkte)
const FUNKEN_V = `
attribute float aLeben; attribute vec3 aFarbe; attribute vec3 aTempo;
varying float vL; varying vec3 vF; varying vec2 vR; varying float vStreck; varying float vPx;
uniform float uHoehe;
void main() {
  vec4 mv = viewMatrix * vec4( position, 1.0 );
  vec4 c = projectionMatrix * mv, h = projectionMatrix * viewMatrix * vec4( position - aTempo * 0.045, 1.0 );
  vec2 d = ( c.xy / c.w - h.xy / max( h.w, 0.1 ) ) * vec2( projectionMatrix[1][1] / projectionMatrix[0][0], 1.0 );
  vL = aLeben; vF = aFarbe;
  vPx = clamp( uHoehe * ( 0.05 + 0.12 * aLeben ) / max( - mv.z, 0.3 ), 2.0, 72.0 );
  vR = length( d ) > 1e-5 ? normalize( d ) : vec2( 0.0, 1.0 );
  vStreck = clamp( length( d ) * uHoehe * 0.5 / vPx, 0.0, 1.0 );
  gl_PointSize = vPx * step( 0.001, aLeben );
  gl_Position = c;
}`;
const FUNKEN_F = `
varying float vL; varying vec3 vF; varying vec2 vR; varying float vStreck; varying float vPx;
void main() {
  vec2 p = vec2( gl_PointCoord.x - 0.5, 0.5 - gl_PointCoord.y );
  float t = dot( p, vR ) + 0.5, q = dot( p, vec2( - vR.y, vR.x ) );
  float kopf = 1.0 - smoothstep( 0.74, 1.0, t );
  float halb = mix( 0.42 - abs( t - 0.5 ) * 0.84, 0.2 * min( t / 0.74, 1.0 ) * sqrt( max( kopf, 0.0 ) ), vStreck ) * ( 0.45 + 0.55 * vL );
  float r = abs( q ) / max( halb, 0.001 );
  if ( r > 1.0 || halb <= 0.0 ) discard;
  vec3 f = pow( vF, vec3( 2.2 ) );   // die Farbe ist wie gesehen gemeint, das Bild rechnet linear
  vec3 c = r < 0.24 && vL > 0.6 ? mix( f, vec3( 1.0 ), 0.5 ) * 1.4 : f * 1.15;
  if ( vPx > 7.0 && r > 0.72 ) c = vec3( 0.11, 0.05, 0.18 );
  gl_FragColor = vec4( c, min( 1.0, vL * 4.0 ) );
}`;
const FLECK_V = `
attribute float aStart;
uniform float uZeit;
varying vec2 vQ; varying float vAlter; varying float vSaat;
void main() {
  vQ = uv; vAlter = uZeit - aStart; vSaat = fract( aStart * 7.31 ) * 6.283;
  gl_Position = projectionMatrix * viewMatrix * vec4( position, 1.0 );
}`;
// Einschlag als Tuschespritzer: ungleiche Zacken, ein paar Tropfen daneben, kurz ein harter Glutstern in der Mitte
const FLECK_F = `
varying vec2 vQ; varying float vAlter; varying float vSaat;
void main() {
  vec2 p = ( vQ - 0.5 ) * 2.0;
  float d = length( p ), w = atan( p.y, p.x ) + vSaat;
  float zacke = pow( abs( sin( w * 4.0 ) ), 5.0 ) * ( 0.5 + 0.5 * sin( w * 3.0 + vSaat ) );
  float kleck = step( d, 0.44 + 0.46 * zacke );
  vec2 z = p * 4.5, i = floor( z );
  float h = fract( sin( dot( i, vec2( 127.1, 311.7 ) ) + vSaat ) * 43758.5453 );
  float tropfen = step( 0.82, h ) * step( length( fract( z ) - 0.5 ), 0.28 ) * step( d, 0.98 );
  float a = max( kleck, tropfen ) * 0.8 * smoothstep( 14.0, 9.0, vAlter );
  float glut = exp( - vAlter * 1.6 );
  vec3 c = vec3( 0.045, 0.02, 0.085 );
  if ( glut > 0.04 && d < ( 0.2 + 0.34 * zacke ) * glut + 0.08 ) { c = d < 0.2 * glut ? vec3( 3.2, 2.8, 1.8 ) : vec3( 2.6, 0.9, 0.12 ); a = max( a, glut ); }
  if ( a < 0.01 || vAlter < 0.0 ) discard;
  gl_FragColor = vec4( c, a );
}`;

const _glutA = new THREE.Color(0.32, 0.1, 0.02), _glutB = new THREE.Color(6.5, 2.4, 0.5), _glutW = new THREE.Color(3.2, 1.35, 0.25);
const _glutBlech = new THREE.Color(1.6, 0.42, 0.08), _glutBlechW = new THREE.Color(2.6, 0.52, 0.03);
const _r0 = V(0, 0, 0);
// Axtlagen vor der Kamera: [x, y, z, drehen x, y, z], je Schwung Ausholen, Treffer, Ausschwingen
const SCHULTER = [0.5, 0.18, -0.3, 1.1, 0, -0.7], _p = [0, 0, 0, 0, 0, 0];   // y dreht die Schneide um den Stiel in Schlagrichtung
const HIEBE = {
  seite: [[0.4, -0.3, -0.58, -0.15, 1.2, -0.6], [0.12, -0.3, -0.7, -0.85, 1.3, 0.3], [-0.2, -0.34, -0.6, -0.6, 1.3, 1.0]],
  rueck: [[-0.18, -0.32, -0.58, -0.25, -1.2, 0.85], [0.12, -0.3, -0.7, -0.85, -1.3, -0.1], [0.4, -0.34, -0.6, -0.6, -1.3, -0.9]],
  oben: [[0.24, -0.42, -0.66, 0.02, 0.35, -0.12], [0.12, -0.28, -0.7, -0.95, 0.15, 0.05], [0.07, -0.46, -0.66, -1.4, 0.1, 0.1]],
  sprung: [[0.2, -0.38, -0.66, 0.08, 0.35, -0.08], [0.1, -0.3, -0.72, -1.05, 0.15, 0.05], [0.05, -0.5, -0.68, -1.5, 0.1, 0.1]],
  rutsch: [[0.42, -0.4, -0.58, -0.5, 1.3, -0.95], [0.08, -0.4, -0.72, -1.1, 1.4, 0.2], [-0.32, -0.4, -0.62, -0.9, 1.4, 1.15]],
};
const AXTDREH = { seite: 0.8, rueck: -0.8, oben: 0.45, sprung: 0.45, rutsch: 0.8 };   // um den Stiel: die Schneide führt den Schwung an, das Blatt ist zu sehen
const _glutDunkel = new THREE.Color(0.75, 0.025, 0.0), _glutGelb = new THREE.Color(2.0, 0.50, 0.04), _glutMisch = new THREE.Color();

// Gedämpfte Feder: hart = Steifheit, daempf = Dämpfung. Feste kleine Schritte, damit sie bei jeder Bildrate gleich schwingt
export class Feder {
  constructor(hart, daempf) { this.x = 0; this.v = 0; this.hart = hart; this.daempf = daempf; }
  schritt(dt) { const n = Math.max(1, Math.ceil(dt / 0.006)), h = dt / n; for (let i = 0; i < n; i++) { this.v += (-this.hart * this.x - this.daempf * this.v) * h; this.x += this.v * h; } }
}
// uT: Glut 0 = kalt .. 1 = fast weiß, uB: kurzer Impuls. Die Zelle ist ein Zylinder aus gerippter Keramik um den eigenen Ursprung; nichts daran bewegt sich
const ZELLACHSE = V(0.1736, 0.9727, 0.1564).normalize(), ZELLE = [0.0148, 0.019];   // Achse, Halbmesser, halbe Länge wie in werkzeuge/blender/waffe.py
const _zM = (() => { const y = ZELLACHSE, x = V(1, 0, 0).addScaledVector(y, -y.x).normalize(), z = x.clone().cross(y); return new THREE.Matrix3().set(x.x, x.y, x.z, y.x, y.y, y.z, z.x, z.y, z.z); })();
const zellenStoff = () => new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uB: { value: 0 }, uM: { value: _zM } }, toneMapped: false,
  vertexShader: `uniform mat3 uM; varying vec3 vP, vN;
void main() { vP = uM * position; vN = normalize( normalMatrix * normal ); gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,
  fragmentShader: `uniform float uT, uB; varying vec3 vP, vN;
void main() {
  vec3 n = normalize( vN ); float y = vP.y / ${ZELLE[1]}, vorn = clamp( n.z, 0.0, 1.0 ), rippe = abs( fract( vP.y / 0.0063 + 0.5 ) - 0.5 ) * 2.0, fuge = smoothstep( 0.80, 0.94, rippe );
  float licht = 0.35 + 0.5 * clamp( dot( n, normalize( vec3( -0.5, 0.75, 0.45 ) ) ), 0.0, 1.0 );
  vec3 kalt = mix( vec3( 0.105, 0.080, 0.074 ), vec3( 0.018, 0.014, 0.02 ), fuge ) * ( 0.6 + licht );
  // Mitte heißer als Rand und Enden; Fugen glühen heller, weil man dort ins Innere sieht
  float t = uT * ( 0.80 + 0.20 * vorn ) * ( 1.0 - 0.16 * y * y ) + 0.10 * uT * fuge;
  vec3 glut = mix( vec3( 0.0 ), vec3( 0.42, 0.022, 0.006 ), smoothstep( 0.08, 0.36, t ) );
  glut = mix( glut, vec3( 1.10, 0.25, 0.015 ), smoothstep( 0.36, 0.66, t ) ); glut = mix( glut, vec3( 1.32, 0.98, 0.62 ), smoothstep( 0.70, 0.98, t ) );
  vec3 c = kalt * ( 1.0 - 0.8 * smoothstep( 0.05, 0.40, t ) ) + glut * ( 0.72 + 0.28 * vorn ) + vec3( 0.55, 0.42, 0.25 ) * uB;
  c += vec3( 0.07, 0.065, 0.06 ) * smoothstep( 0.80, 0.97, dot( n, normalize( vec3( -0.55, 0.45, 0.70 ) ) ) ) * ( 1.0 - fuge ) * ( 1.0 - t );
  gl_FragColor = vec4( c * ( 1.0 - 0.55 * smoothstep( 0.82, 1.0, abs( y ) ) ), 1.0 );
}` });
const axtStoff = (m, u) => {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vKl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKl = uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform float uGlut, uZeit; varying vec2 vKl;
vec2 klH( vec2 p ) { return fract( sin( vec2( dot( p, vec2( 127.1, 311.7 ) ), dot( p, vec2( 269.5, 183.3 ) ) ) ) * 43758.5453 ); }
float klRiss( vec2 p ) {   // Abstand zur Grenze der nächsten Zelle: 0 im Riss
  vec2 n = floor( p ), f = p - n; float a = 8.0, b = 8.0;
  for ( int j = - 1; j <= 1; j ++ ) for ( int i = - 1; i <= 1; i ++ ) { vec2 g = vec2( i, j ), r = g + klH( n + g ) - f; float d = dot( r, r ); if ( d < a ) { b = a; a = d; } else b = min( b, d ); }
  return sqrt( b ) - sqrt( a );
}`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  {
    float g = vKl.x, f = uGlut, w = 0.19 + 0.53 * f;
    float glut = smoothstep( 1.0 - w, 1.0, g + 0.04 * sin( vKl.y * 31.0 + g * 9.0 ) * f );
    vec3 heiss = mix( vec3( 0.75, 0.07, 0.005 ), vec3( 1.9, 0.52, 0.04 ), smoothstep( 0.15, 0.7, glut ) );
    heiss = mix( heiss, vec3( 2.1, 1.2, 0.26 ), smoothstep( 0.80, 1.0, glut ) * smoothstep( 0.35, 1.0, f ) );
    totalEmissiveRadiance += heiss * glut * ( 0.55 + 0.35 * f ) * ( 0.7 + 1.2 * min( vColor.g, 0.25 ) );
    if ( f > 0.4 && g > 0.2 ) {
      vec2 p = vec2( g * 5.0, vKl.y * 13.0 ); float r = klRiss( p + 0.35 * sin( p.yx * 2.3 ) );
      float lauf = 0.65 + 0.35 * sin( uZeit * 5.0 + g * 14.0 + vKl.y * 9.0 );
      totalEmissiveRadiance += vec3( 2.4, 1.45, 0.30 ) * ( smoothstep( 0.07, 0.015, r ) + 0.18 * smoothstep( 0.28, 0.0, r ) ) * smoothstep( 0.25, 0.60, g ) * smoothstep( 0.45, 0.95, f ) * lauf;
    }
  }`);
  };
  m.customProgramCacheKey = () => 'axt'; return m;
};
// Heißes Metall glüht dort am stärksten, wo die Bemalung hell ist: Kanten und Rippen bleiben lesbar
const glimmStoff = (m) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance *= 0.2 + 7.0 * min( vColor.g, 0.16 );'); }; m.customProgramCacheKey = () => 'glimm'; return m; };

export class Schuss {
  // modell: geladene waffe.glb (oder null), M: Materialien, scene: die Welt
  constructor(scene, modell, M) {
    this.scene = scene;
    // --- Waffe vor der Kamera
    this.szene = new THREE.Scene();
    this.kamera = new THREE.PerspectiveCamera(52, 1, 0.03, 8);
    this.sonne = new THREE.DirectionalLight(0xffffff, 1);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    this.blitzLicht = new THREE.PointLight(0xffa050, 0, 3, 1.5);
    // Stadtlicht: Neonschein von vorn-oben und eine kühle Kante von hinten, damit die Waffe nachts nicht absäuft
    this.fuell = new THREE.DirectionalLight(0xffdccb, 0);
    this.kante = new THREE.DirectionalLight(0x7fe0ff, 0);
    this.szene.add(this.sonne, this.sonne.target, this.hemi, this.blitzLicht, this.fuell, this.fuell.target, this.kante, this.kante.target);
    this.halter = new THREE.Group();     // sitzt an der Kamera
    this.gelenk = new THREE.Group();     // bewegt die Waffe (Wippen, Rückstoß, Nachladen)
    this.szene.add(this.halter); this.halter.add(this.gelenk);
    // Beschriftung (eigene Bildtafel) und Hitzeanzeigen am Armschutz
    this.aufkleber = new THREE.MeshStandardMaterial({ map: tafelBild(), transparent: true, depthWrite: false, roughness: 0.6, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.anzeigeStoff = new THREE.MeshBasicMaterial({ color: 0xff6a14, toneMapped: false });
    const mat = (art) => (art === 'aufkleber' ? this.aufkleber : artMaterial(M, art)), matHand = (art) => (art === 'lichtglut' ? this.anzeigeStoff : artMaterial(M, art));
    this.handStoff = matHand;
    let blaster;
    if (modell && modell.blaster) {
      blaster = alsObjekt(modell.blaster, mat);
      for (const n of ['hand_r', 'hand_l']) if (modell[n]) { const h = alsObjekt(modell[n], matHand); h.traverse((o) => { o.userData.hand = true; }); blaster.add(h); if (n === 'hand_l') this.handL = h; else this.handR = h; }
    } else blaster = ersatzBlaster(M);
    blaster.traverse((o) => { o.castShadow = false; o.frustumCulled = false; });
    blaster.rotation.y = Math.PI / 2;    // Modell: Lauf nach +x; Kamera blickt nach −z
    this.blaster = blaster;
    this.gelenk.add(blaster);
    this.schlitten = blaster.teil.schlitten || null;
    this.schlittenX = this.schlitten ? this.schlitten.position.x : 0;
    this.schlittenY = this.schlitten ? this.schlitten.position.y : 0; this.offen = 0; this.weiss = false; this.beiseite = 0; this.beiseiteZiel = 0; this.schau = null; this.dreh = 0; this.pruef = 0; this.wurf = 0; this.schwach = 0; this.siegUhr = 0;
    this.muendung = blaster.teil.muendung || blaster;
    // Glutzellen (Ulti-Anzeige), Magazin (springt beim Laden heraus), Visierpunkt (Zielen legt ihn in die Bildmitte)
    this.zellenStoffe = []; this.zelleVoll = [0, 0, 0, 0, 0, 0]; this.zelleBlitz = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 6; i++) { const z = blaster.teil['zelle_' + i]; if (!z) continue; const m = zellenStoff(); z.traverse((o) => { if (o.isMesh && o.material.isMeshBasicMaterial) o.material = m; }); this.zellenStoffe.push(m); }
    this.zellenTeil = Array.from({ length: 6 }, (_, i) => { const z = blaster.teil['zelle_' + i]; if (z) z.userData.ort = z.position.clone(); return z || null; });
    this.zellAus = 0;   // 0 = im Gehäuse, 1 = ausgefahren (alle voll: ein Stück, Weißglut: ganz)
    // Weißglut-Formwechsel: Kühlklappen (Scharnier vorn), Lauf, Dampf aus den Ventilen, Energiekern an der Mündung
    this.klappen = [['klappe_l1', -0.85], ['klappe_l2', -0.7], ['klappe_r1', 0.6]].filter(([n]) => blaster.teil[n]).map(([n, w]) => ({ t: blaster.teil[n], w }));
    this.lauf = blaster.teil.lauf || null; this.laufX = this.lauf ? this.lauf.position.x : 0; this.muendungX = this.muendung.position.x;
    this.ventile = [0, 1, 2].map((i) => blaster.teil['ventil_' + i]).filter(Boolean); this.dampfUhr = 0; this.dampfNr = 0;
    { const wolke = weichBild(true), glanz = weichBild(false);
      this.dampf = this.ventile.length ? Array.from({ length: 12 }, () => { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: wolke, color: 0xc4c0bc, transparent: true, depthWrite: false, opacity: 0 })); p.visible = false; p.frustumCulled = false; p.renderOrder = 4; p.userData = { t: 1, v: V(0, 0, 0), hand: true }; blaster.add(p); return p; }) : [];
      this.energie = new THREE.Group(); this.energie.visible = false; this.muendung.add(this.energie);
      const k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.0135, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 1.05), toneMapped: false }));
      this.energieSchein = new THREE.Sprite(new THREE.SpriteMaterial({ map: glanz, color: new THREE.Color(1.0, 0.5, 0.14), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
      for (const o of [k, this.energieSchein]) { o.frustumCulled = false; o.userData.hand = true; o.renderOrder = 4; this.energie.add(o); } }
    this.muenze = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.003, 18), new THREE.MeshStandardMaterial({ color: 0xffc24a, metalness: 0.6, roughness: 0.3 })); this.muenze.visible = false; this.muenze.frustumCulled = false; this.halter.add(this.muenze);
    this.magazin = blaster.teil.magazin || null; this.magazinRuhe = this.magazin ? this.magazin.position.clone() : null;
    const vis = blaster.teil.visier ? blaster.teil.visier.position : V(0.05, 0.183, 0);
    this.ZIEL = V(0, -vis.y, -0.42); this.zielt = false; this.zielF = 0;
    this.RUHE = V(0.285, -0.225, -0.55);   // wie auf dem Konzeptbild: groß rechts unten, nach links gedreht (DREH), damit die Zellen zu sehen sind
    this.DREH = 0.3;
    // heat (bible: the hotter the burner, the brighter hose, cell and muzzle glow): own material for the 'glut' parts
    this.glutStoff = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 0.12, 0.03), toneMapped: false });
    if (blaster.teil.glut) blaster.teil.glut.traverse((o) => { if (o.isMesh) o.material = this.glutStoff; });
    // hot metal (Justin, 9 December: not the whole rifle, only certain spots): the nozzle, the barrel stub and the
    // cooling slots (child "heiss") go dull red, orange, near white. Own copies of their materials; the hands never glow.
    this.hitzeStoffe = [];
    this.bremse = blaster.teil.bremse || null; this.bremseX = this.bremse ? this.bremse.position.x : 0;
    for (const heiss of [blaster.teil.heiss, this.bremse, this.lauf]) if (heiss) {
      const kopie = new Map();
      heiss.traverse((o) => {
        if (!o.isMesh || !o.material || Array.isArray(o.material) || !o.material.emissive) return;
        if (!kopie.has(o.material)) { const m = glimmStoff(o.material.clone()); m.emissive = new THREE.Color(0, 0, 0); kopie.set(o.material, m); this.hitzeStoffe.push(m); }
        o.material = kopie.get(o.material);
      });
    }
    // the rest of the rifle glows too (11 Dec: "visibly overheat, glow like it once was"), softer than the hot spots
    this.koerperStoffe = [];
    { const frei = new Set(); for (const t of [blaster.teil.glut, blaster.teil.heiss, this.bremse, this.lauf]) if (t) t.traverse((o) => frei.add(o));
      blaster.traverse((o) => { if (o.isMesh && o.material === (M.lichtglut || M.glimm) && !o.userData.hand && !frei.has(o)) o.material = this.glutStoff; });   // Glutstreifen in Klappen und Magazin
      const kopie = new Map();
      blaster.traverse((o) => {
        if (!o.isMesh || frei.has(o) || o.userData.hand || !o.material || Array.isArray(o.material) || !o.material.emissive || o.material.toneMapped === false) return;
        if (!kopie.has(o.material)) { const m = o.material.clone(); m.emissive = new THREE.Color(0, 0, 0); kopie.set(o.material, m); this.koerperStoffe.push(m); }
        o.material = kopie.get(o.material);
      }); }
    // hands and sleeves share their materials with cars and bins out in the city: own copies, or the gold veins of the ultimate crawl over the street
    { const kopie = new Map(); blaster.traverse((o) => { if (!o.isMesh || !o.userData.hand || !o.material || Array.isArray(o.material)) return; if (!kopie.has(o.material)) kopie.set(o.material, o.material.clone()); o.material = kopie.get(o.material); }); }
    // die Goldadern der Weißglut laufen nur über Handschuhe und Ärmel; das Gewehr zeigt die Hitze selbst und bleibt lesbar
    blaster.traverse((o) => { if (o.isMesh && o.material.userData && !(o.userData.hand && ['matt', 'leder'].includes(o.userData.art))) o.material.userData.ohneAdern = true; });
    // a small display on the rifle, painted by funkeanzeige.js: the rounds
    // flush in the rifle's side (Justin, 10 Dec: subtler, not sticking out): small, dim amber, brighter only for SEC/MAX
    this.lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.02), new THREE.MeshBasicMaterial({ toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    { const n = V(-0.62, 0.66, 0.42).normalize(), x = V(0, 1, 0).cross(n).normalize(); this.lcd.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n.clone().cross(x), n)); this.lcd.position.set(-0.0440, 0.1330, 0.158).addScaledVector(n, 0.0085); this.lcd.renderOrder = 6; }   // auf dem Anzeigegehäuse (waffe.py: anzeige)
    this.gelenk.add(this.lcd);
        // Funke's fire axe (axt.js): red head with a pick, yellow-black handle; shown instead of the rifle
    {
      const ax = new THREE.Group(), stiel = new THREE.MeshStandardMaterial({ color: 0xe0b020, roughness: 0.6 }), kopf = new THREE.MeshStandardMaterial({ color: 0xc8261a, roughness: 0.35, metalness: 0.4 }), stahl = new THREE.MeshStandardMaterial({ color: 0xc8ccd2, roughness: 0.25, metalness: 0.9 });
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.78, 10), stiel); h.position.y = 0.2; ax.add(h);
      for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.05, 10), new THREE.MeshStandardMaterial({ color: 0x111111 })); b.position.y = -0.12 + i * 0.07; ax.add(b); }
      const kb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.09), kopf); kb.position.y = 0.58; ax.add(kb);
      const klinge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 0.14), stahl); klinge.position.set(0, 0.58, 0.1); ax.add(klinge);
      const dorn = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.14, 8), kopf); dorn.rotation.x = -Math.PI / 2; dorn.position.set(0, 0.58, -0.11); ax.add(dorn);
      ax.traverse((o) => { o.frustumCulled = false; });
      ax.visible = false; this.axt = ax; this.halter.add(ax);
    }
    this.hitzeLicht = new THREE.PointLight(0xff5a14, 0, 1.6, 1.6);
    this.hitzeLicht.position.set(0.05, 0.08, 0); blaster.add(this.hitzeLicht);
    // Mündungsblitz
    const bg = new THREE.PlaneGeometry(0.36, 0.36);
    this.blitzBilder = [comicBlitz(7, 11), comicBlitz(9, 77), comicBlitz(6, 401)]; this.blitzNr = 0;
    this.blitz = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ map: this.blitzBilder[0], transparent: true, depthWrite: false, depthTest: false, opacity: 0, toneMapped: false }));
    this.blitz.renderOrder = 5;
    this.szene.add(this.blitz);
    this.wisch = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.5, 40, 1, 0, Math.PI * 0.9), new THREE.ShaderMaterial({ uniforms: { uP: { value: 0 }, uA: { value: 0 } },
      vertexShader: WISCH_V, fragmentShader: WISCH_F, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    this.wisch.position.set(0.03, -0.05, -0.62); this.wisch.rotation.set(-0.55, 0.2, 0.3); this.wisch.renderOrder = 6; this.wisch.visible = false; this.wisch.frustumCulled = false;
    this.halter.add(this.wisch);

    // --- Bolzen
    const N = 40;
    this.nB = N; this.bolzen = [];
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.bA = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); this.bB = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3);
    this.bS = new THREE.InstancedBufferAttribute(new Float32Array(N), 1);
    for (const a of [this.bA, this.bB, this.bS]) a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aA', this.bA); g.setAttribute('aB', this.bB); g.setAttribute('aStark', this.bS);
    g.instanceCount = N;
    this.bolzenNetz = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: BOLZEN_V, fragmentShader: GLUT_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    this.bolzenNetz.frustumCulled = false; this.bolzenNetz.renderOrder = 7;
    scene.add(this.bolzenNetz);

    // --- Funken
    const F = 420;
    this.nF = F; this.fNaechster = 0; this.fZahl = 0; partikelTopf(() => this.fZahl);
    this.fPos = new Float32Array(F * 3); this.fVel = new Float32Array(F * 3); this.fLeben = new Float32Array(F); this.fFarbe = new Float32Array(F * 3); this.fDauer = new Float32Array(F);
    const fg = new THREE.BufferGeometry();
    this.fAttrP = new THREE.BufferAttribute(this.fPos, 3).setUsage(THREE.DynamicDrawUsage);
    this.fAttrL = new THREE.BufferAttribute(this.fLeben, 1).setUsage(THREE.DynamicDrawUsage);
    this.fAttrF = new THREE.BufferAttribute(this.fFarbe, 3).setUsage(THREE.DynamicDrawUsage);
    this.fAttrV = new THREE.BufferAttribute(this.fVel, 3).setUsage(THREE.DynamicDrawUsage);
    fg.setAttribute('position', this.fAttrP); fg.setAttribute('aTempo', this.fAttrV); fg.setAttribute('aLeben', this.fAttrL); fg.setAttribute('aFarbe', this.fAttrF);
    this.uF = { uHoehe: { value: 800 } };
    this.funken = new THREE.Points(fg, new THREE.ShaderMaterial({ uniforms: this.uF, vertexShader: FUNKEN_V, fragmentShader: FUNKEN_F, transparent: true, depthWrite: false, fog: false }));
    this.funken.frustumCulled = false; this.funken.renderOrder = 7;
    scene.add(this.funken);

    // --- Brandflecken
    const K = 72;
    this.nK = K; this.kNaechster = 0;
    this.kPos = new Float32Array(K * 12); this.kStart = new Float32Array(K * 4).fill(-1e6);
    const kg = new THREE.BufferGeometry(), kuv = new Float32Array(K * 8), ki = [];
    for (let k = 0; k < K; k++) { kuv.set([0, 0, 1, 0, 1, 1, 0, 1], k * 8); ki.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3); }
    this.kAttrP = new THREE.BufferAttribute(this.kPos, 3).setUsage(THREE.DynamicDrawUsage);
    this.kAttrS = new THREE.BufferAttribute(this.kStart, 1).setUsage(THREE.DynamicDrawUsage);
    kg.setAttribute('position', this.kAttrP); kg.setAttribute('uv', new THREE.BufferAttribute(kuv, 2)); kg.setAttribute('aStart', this.kAttrS);
    kg.setIndex(ki);
    this.uK = { uZeit: { value: 0 } };
    this.flecken = new THREE.Mesh(kg, new THREE.ShaderMaterial({ uniforms: this.uK, vertexShader: FLECK_V, fragmentShader: FLECK_F, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
    this.flecken.frustumCulled = false; this.flecken.renderOrder = 2;
    scene.add(this.flecken);

    // Licht des Mündungsblitzes in der Welt
    this.weltBlitz = new THREE.PointLight(0xff9a40, 0, 16, 1.6);
    scene.add(this.weltBlitz);

    // thin trail from muzzle to the hit, lingers a moment
    this.spuren = []; this.spurNetz = bolzenNetz(24, [1.0, 0.62, 0.3], 0.22);
    scene.add(this.spurNetz.netz);
    // Abpraller: ein türkisfarbener Winkel an der Stelle; Schild: eine sechseckige Welle; Hülsen und Panzersplitter
    this.winkel = []; this.winkelNetz = bolzenNetz(16, [0.2, 0.95, 0.85], 1.5); this.winkelNetz.netz.visible = false; scene.add(this.winkelNetz.netz);
    const hexBild = hexTextur(), hg = new THREE.PlaneGeometry(1, 1);
    this.wellen = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ map: hexBild, color: 0x58d8ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false })); m.visible = false; m.renderOrder = 8; scene.add(m); return { m, t: 1 }; });
    this.wellenNr = 0;
    this.splitter = new Splitter(scene);
    // impact flash on robots (hit = small, kill = big)
    this.knalle = [];
    const knallBild = comicBlitz(8, 1234), km = () => new THREE.MeshBasicMaterial({ map: knallBild, transparent: true, depthWrite: false, opacity: 0, fog: false, toneMapped: false });
    for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), km()); m.visible = false; m.renderOrder = 8; scene.add(m); this.knalle.push({ m, t: 1, gross: 1 }); }
    this.knallNr = 0;

    this.feder = { z: new Feder(300, 17), nick: new Feder(240, 14), roll: new Feder(200, 11), gier: new Feder(210, 13), hoch: new Feder(190, 13) };   // Rückstoß und Schwung
    this.tritt = 0; this.lade = 0; this.zeit = 0; this.schatten = 1; this.schattenUhr = 0;
    this.schwung = V(0, 0, 0);
    this.treffer = null;      // Rückruf: (punkt, normale, kasten) wenn ein Bolzen einschlägt
  }

  // Ein Bolzen von der Mündung zum Ziel. Der Einschlag passiert, wenn er ankommt.
  // robot: 0 = no robot, 1 = hit, 2 = kill (makes the impact bang louder)
  // ohneBlitz: ein abgepralltes Stück, kein eigener Schuss
  feuer(von, ziel, normale, kasten, robot = 0, ohneBlitz = false) {
    const l = von.distanceTo(ziel);
    this.bolzen.push({ von: von.clone(), dir: ziel.clone().sub(von).divideScalar(Math.max(l, 1e-3)), l, weg: Math.min(1.2, l), normale: normale ? normale.clone() : null, kasten, robot });
    this.spuren.push({ a: von.clone(), b: ziel.clone(), t: 0 });
    if (this.spuren.length > this.spurNetz.n) this.spuren.shift();
    if (this.bolzen.length > this.nB) this.bolzen.shift();
    if (!ohneBlitz) { this.tritt = 1; this.blitzAn = 1; this.blitzNr = Math.floor(Math.random() * 3); this.stoss(1); }
    this.blitzDreh = Math.random() * 6.28;
  }

  // Rückstoß: f 1 = ein Gewehrschuss, 3 = Hitze ablassen. Die Federn schwingen über und kommen zurück
  stoss(f) {
    const F = this.feder, z = 1 - 0.55 * this.zielF, r = () => Math.random() - 0.5;
    F.z.v += 1.05 * f * z; F.nick.v += 1.5 * f * (1 - 0.85 * this.zielF); F.roll.v += r() * 2.6 * f * z; F.gier.v += r() * 0.9 * f * z;
  }

  knall(p, dir, gross) {
    const kn = this.knalle[this.knallNr = (this.knallNr + 1) % this.knalle.length];
    kn.m.position.copy(p).addScaledVector(dir, -0.25); kn.t = 0; kn.gross = gross; kn.dreh = Math.random() * 6.28; kn.m.visible = true;
  }

  // rein, raus: Richtungen vor und nach dem Abprallen
  winkelBlitz(p, rein, raus) {
    this.winkel.push({ p: p.clone(), a: rein.clone(), b: raus.clone(), t: 0 });
    if (this.winkel.length > this.winkelNetz.n / 2) this.winkel.shift();
  }
  hexWelle(p, gross = 1) { const w = this.wellen[this.wellenNr = (this.wellenNr + 1) % this.wellen.length]; w.m.position.copy(p); w.t = 0; w.gross = gross; }
  // Patronenhülse: fliegt rechts am Gewehr heraus
  huelse(kamera) {
    const q = kamera.quaternion; _a.set(0.3, -0.17, -0.62).applyQuaternion(q).add(kamera.position); _b.set(1.7 + Math.random(), 1.9 + Math.random() * 0.8, 0.3 - Math.random() * 0.6).applyQuaternion(q);
    this.splitter.wirf(_a, _b, 0.012, 0.012, 0.04, HUELSE, 0.9);
  }
  // Rüstung bricht: eckige Platten fliegen auseinander
  platten(p, dir, anzahl = 9) {
    anzahl = erlaubt(anzahl, PRIO.zerstoerung);
    for (let i = 0; i < anzahl; i++) {
      _b.set(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).multiplyScalar(7).addScaledVector(dir, -1.5);
      const s = 0.05 + Math.random() * 0.09; this.splitter.wirf(p, _b, s, s * (0.6 + Math.random()), 0.018, i % 3 ? PLATTE : PLATTE_BLAU, 1.1);
    }
  }

  funkenWurf(p, n, anzahl, farbe, tempo = 7) {
    anzahl = erlaubt(anzahl, anzahl > 1 ? PRIO.treffer : PRIO.deko);
    for (let k = 0; k < anzahl; k++) {
      const i = this.fNaechster; this.fNaechster = (i + 1) % this.nF;
      this.fPos[i * 3] = p.x; this.fPos[i * 3 + 1] = p.y; this.fPos[i * 3 + 2] = p.z;
      const rx = Math.random() * 2 - 1, ry = Math.random() * 2 - 1, rz = Math.random() * 2 - 1, v = tempo * (0.3 + Math.random());
      this.fVel[i * 3] = (n.x * 0.9 + rx * 0.8) * v; this.fVel[i * 3 + 1] = (n.y * 0.9 + ry * 0.8) * v + 1.5; this.fVel[i * 3 + 2] = (n.z * 0.9 + rz * 0.8) * v;
      this.fLeben[i] = 1; this.fDauer[i] = 0.25 + Math.random() * 0.45;
      this.fFarbe[i * 3] = farbe[0]; this.fFarbe[i * 3 + 1] = farbe[1]; this.fFarbe[i * 3 + 2] = farbe[2];
    }
  }

  fleck(p, n, gross = 1) {
    const k = this.kNaechster; this.kNaechster = (k + 1) % this.nK;
    const u = Math.abs(n.y) > 0.9 ? _a.set(1, 0, 0) : _a.set(0, 1, 0).cross(n).normalize();
    const v = _b.copy(n).cross(u);
    const s = (0.16 + Math.random() * 0.1) * gross, e = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let q = 0; q < 4; q++) {
      const o = (k * 4 + q) * 3;
      this.kPos[o] = p.x + (u.x * e[q][0] + v.x * e[q][1]) * s + n.x * 0.012;
      this.kPos[o + 1] = p.y + (u.y * e[q][0] + v.y * e[q][1]) * s + n.y * 0.012;
      this.kPos[o + 2] = p.z + (u.z * e[q][0] + v.z * e[q][1]) * s + n.z * 0.012;
      this.kStart[k * 4 + q] = this.zeit;
    }
    this.kAttrP.needsUpdate = true; this.kAttrS.needsUpdate = true;
  }

  // Bodenriss (Funkes Bodenschlag): sieben gezackte, spitz zulaufende Spalten mit Abzweigen; verblasst nach einigen Sekunden
  riss(p) {
    const P = [], band = (x, z, a, l, breit, n) => {
      for (let i = 0; i < n; i++) {
        const b0 = breit * (1 - i / n), b1 = breit * (1 - (i + 1) / n), w = a + (i % 2 ? -1 : 1) * (0.25 + Math.random() * 0.45), x1 = x + Math.cos(w) * l, z1 = z + Math.sin(w) * l, sx = -Math.sin(w), sz = Math.cos(w);
        P.push(x + sx * b0, 0, z + sz * b0, x1 + sx * b1, 0, z1 + sz * b1, x1 - sx * b1, 0, z1 - sz * b1, x + sx * b0, 0, z + sz * b0, x1 - sx * b1, 0, z1 - sz * b1, x - sx * b0, 0, z - sz * b0);
        x = x1; z = z1;
        if (i === 2 && breit > 0.05) band(x, z, a + (Math.random() < 0.5 ? -0.9 : 0.9), l * 0.8, b1 * 0.7, 3);
      }
    };
    for (let i = 0; i < 7; i++) band(0, 0, i * 0.9 + Math.random() * 0.35, 0.34 + Math.random() * 0.16, 0.085, 6);
    this.rissWeg();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    const m = this.rissNetz = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x07040c, transparent: true, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.position.set(p.x, p.y + 0.025, p.z); m.userData.ab = this.zeit; this.scene.add(m);
  }
  rissWeg() { const m = this.rissNetz; if (!m) return; this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); this.rissNetz = null; }

  // Ort der Mündung in der Welt (für den Start der Bolzen).
  // h: heat 0..1, weiss: white heat. Steady, no flicker (Justin, 30 Dec)
  hitze(h, weiss = false) {
    if (!this.glutStoff) return;
    const c = this.glutStoff.color;
    if (weiss) c.copy(_glutW).multiplyScalar(1.05);
    else c.copy(_glutA).lerp(_glutB, h * h);
    // the hot spots of the metal glow clearly (Justin, 10 Dec: the heat is shown by the rifle, not by a number):
    // dull red at the start, orange, then yellow, white at white heat; a soft light from the barrel lights the hand
    const g = weiss ? 1.1 : (0.15 + h) * h * 2.6;
    if (h < 0.75) _glutMisch.copy(_glutDunkel).lerp(_glutBlech, Math.max(0, (h - 0.5) / 0.25)); else _glutMisch.copy(_glutBlech).lerp(_glutGelb, (h - 0.75) / 0.25);   // kalter Stahl → dunkelrot → orange → hell
    for (const m of this.hitzeStoffe || []) { m.emissive.copy(weiss ? _glutBlechW : _glutMisch).multiplyScalar(g); }
    const k = weiss ? 0.012 : h * h * h * h * 0.02;   // the body stays calm: most of the rifle keeps its colour (Justin, 30 Dec)
    for (const m of this.koerperStoffe || []) { m.emissive.copy(weiss ? _glutBlechW : _glutBlech).multiplyScalar(k); }
    // Licht: aus dem Inneren, bei Weißglut vor die linke Seite, damit es auf beide Handschuhe fällt
    if (this.hitzeLicht) { this.hitzeLicht.intensity = weiss ? 0.15 : h * h * 0.5; this.hitzeLicht.color.copy(weiss ? _glutBlechW : _glutMisch); this.hitzeLicht.position.set(0.05 + 0.12 * this.offen, 0.08, -0.17 * this.offen); }
    if (this.anzeigeStoff) this.anzeigeStoff.color.setRGB(1, 0.36, 0.06).multiplyScalar(weiss ? 1.7 : 0.55 + 0.9 * h);
  }

  // Die sechs Zellen an der Seite (Kinder zelle_0 … zelle_5) = Hitze bis zum Flammenwerfer. stand 0..6 mit Nachkommastelle: eine nach der anderen wird von
  // dunkel über Rot und Orange fast weiß. Voll: ein Impuls; geht der Flammenwerfer an (aktiv), läuft er einmal durch, und alle bleiben weiß
  zellen(stand, zustand, dt) {
    if (zustand === 'aktiv' && this._zArt === 'laden') for (let i = 0; i < 6; i++) this.zelleBlitz[i] = 1 + i * 0.22;
    this._zArt = zustand;
    this.zellenStoffe.forEach((m, i) => {
      const f = Math.max(0, Math.min(1, stand - i)), u = m.uniforms;
      if (f >= 1 && !(this.zelleVoll[i] >= 1) && zustand === 'laden') this.zelleBlitz[i] = 1;
      this.zelleVoll[i] = f; this.zelleBlitz[i] = Math.max(0, this.zelleBlitz[i] - dt * 2.5);
      u.uT.value += ((f >= 1 ? 1 : 0.72 * f) - u.uT.value) * Math.min(1, 7 * dt); u.uB.value = this.zelleBlitz[i] > 1 ? 0 : this.zelleBlitz[i];
    });
    this.zellZiel = zustand === 'aktiv' ? 1 : 0;
  }

  lcdSichtbar(an) { if (this.lcd) this.lcd.visible = an; }
  // the Blender axe (modelle/axt.glb) replaces the stand-in: handle along the hand, blade forward
  // a copy of the left glove, centred, to hold before the eyes (risssequenz.js): hangs in the camera; null without the model
  handKopie() {
    if (!this.handL) return null; const h = this.handL.clone(true), dreh = new THREE.Group(), g = new THREE.Group(); h.position.set(0, 0, 0); h.visible = true;
    dreh.rotation.y = Math.PI / 2; dreh.add(h); g.add(dreh);
    const b = new THREE.Box3().setFromObject(g), m = b.getCenter(new THREE.Vector3()); dreh.position.set(-m.x, -m.y, -b.min.z - 0.1);   // the glove (front end) at the middle, the forearm trails behind
    this.halter.add(g); g.userData.weg = () => this.halter.remove(g); return g;
  }
  setzeAxtModell(o, faust) {
    if (!this.axt) return;
    this.axt.rotation.order = 'XZY';
    while (this.axt.children.length) this.axt.remove(this.axt.children[0]);
    const w = new THREE.Group(); o.rotation.x = Math.PI / 2; w.rotation.y = Math.PI; w.add(o); this.axt.add(w);
    if (faust) { const h = faust; h.rotation.y = Math.PI / 2; h.traverse((q) => { q.frustumCulled = q.castShadow = false; }); this.axtHand = new THREE.Group(); this.axtHand.add(h); this.axt.add(this.axtHand); }   // eigene Faust um den Stiel (axthand.py); die Hand vom Gewehrgriff streckte den Zeigefinger ab
      // glTF: handle along −z → up, blade forward
    // the glowing axe (29 Dec): own materials; the blade's uv (axt.py: x 1 = cutting edge … 0 = eye, y along the edge) says where it glows
    this.axtU = { uGlut: { value: 0 }, uZeit: { value: 0 } };
    o.traverse((q) => { if (q.isMesh && (q.userData.art === 'metall' || q.userData.art === 'lack') && q.material) { q.material = axtStoff(q.material.clone(), this.axtU); } });
  }
  // 0 cold … 1 white-hot: the edge glows orange, the glow climbs into the dark steel, golden cracks from about 0.6
  axtGlut(f) { if (this.axtU) { this.axtU.uGlut.value = f; this.axtU.uZeit.value = this.zeit; } }
  // die Hand dreht sich so um den Stiel, dass der Unterarm von rechts unten kommt, wie auch immer die Axt gerade steht
  axtGriff() { if (!this.axtHand) return; const t = _a.set(0.55, -1, 0.35).applyQuaternion(_q.copy(this.axt.quaternion).invert()); this.axtHand.rotation.y = Math.atan2(t.x, t.z) - 0.437; }
  // axe in the hand: an = shown (rifle hidden); schlag: { art, richtung, f 0..1 } or null; zieh 0..1 (drawing)
  axtStellung(an, richtung, schlag, zieh = 0) {
    if (!this.axt) return;
    this.axt.visible = an; this.gelenk.visible = !an;
    if (!an) return;
    const ruhe = { links: [0.02, -0.5, -0.6, -0.8, 0.95], oben: [0.22, -0.52, -0.58, -0.95, 0.3], rechts: [0.34, -0.5, -0.6, -0.8, -0.5] }[richtung] || [0.22, -0.52, -0.58, -0.95, 0.3];
    let [x, y, z, rx, rz] = ruhe; y -= Math.max(0, zieh) * 0.4;
    if (schlag?.pose) [x, y, z, rx, rz] = schlag.pose;   // the car door: its own five phases
    else if (schlag) {
      const f = schlag.f, s = schlag.art === 'schwer';
      const aus = f < (s ? 0.55 : 0.35) ? f / (s ? 0.55 : 0.35) : 1 - (f - (s ? 0.55 : 0.35)) / (s ? 0.45 : 0.65);   // wind up, then through
      if (schlag.richtung === 'oben') { rx += -1.6 * aus + (f > 0.35 ? 1.8 : 0); y += 0.15 * aus; }
      else { const sg = schlag.richtung === 'links' ? -1 : 1; rz += sg * 1.4 * aus - (f > 0.35 ? sg * 2.2 : 0); x += -sg * 0.2 * (f > 0.35 ? 1 : -aus); }
      if (s) { rx -= 0.4; y -= 0.05; }
    }
    this.axt.position.set(x, y, z); this.axt.rotation.set(rx, 0, rz); this.axt.children[0].rotation.y = Math.PI + 0.45;
    if (zieh < 0) { this.axt.position.y += 0.12 * -zieh; this.axt.rotation.x += 0.75 * -zieh; this.axt.position.x += Math.sin(performance.now() * 0.05) * 0.003 * -zieh; }
    this.axtGriff();   // drawn back for the melt strike
  }

  // Schneller Axtschlag aus dem Lauf (V): die rechte Hand greift über die Schulter, die Linke hält das Gewehr tief zur Seite.
  // art: Schwung, t: Sekunden seit dem Druck, s: Sekunden seit dem Losschlagen (0 = holt noch aus), f: Aufladung, erst: noch auf dem Rücken
  axtHieb(art, t, s, f, erst) {
    if (!this.axt) return;
    const P = HIEBE[art] || HIEBE.seite, weich = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, L = _p;
    const misch = (a, b, u) => { for (let i = 0; i < 6; i++) L[i] = a[i] + (b[i] - a[i]) * u; };
    if (!s) misch(erst ? SCHULTER : P[0], P[0], weich(t / 0.13));
    else if (s < 0.08) misch(P[0], P[1], Math.min(1, s / 0.08) ** 2);
    else if (s < 0.2) misch(P[1], P[2], 1 - (1 - (s - 0.08) / 0.12) ** 2);
    else misch(P[2], SCHULTER, weich((s - 0.2) / 0.14));
    if (!s && f > 0) { const z = Math.sin(this.zeit * 47) * 0.004 * f; L[0] += z; L[1] += 0.05 * f + z; L[3] += 0.12 * f; }
    this.axt.visible = this.gelenk.visible = true; this.beiseiteZiel = 1;
    this.axt.position.set(L[0], L[1], L[2]); this.axt.rotation.set(L[3], L[4], L[5]); this.axt.children[0].rotation.y = Math.PI + (AXTDREH[art] || 0); this.axtGriff();
  }

  // Nachladen, f 0..1: das Magazin fällt heraus, die linke Hand fängt es auf und wirft es an den Gürtel, dann schlägt sie das neue ein.
  // pruef 0..1: beim Warten zieht er das Magazin ein Stück heraus und sieht nach
  laden(f, pruef = 0) {
    const m = this.magazin; if (!m) return;
    const g = (a, b) => { const t = Math.max(0, Math.min(1, (f - a) / (b - a))); return t * t * (3 - 2 * t); };
    // T: wie weit Hand und Magazin auf dem Weg zum Gürtel sind (0 = im Schacht); die Hand wartet bei 0.5 auf das fallende Magazin
    let T = 0, H = 0, h = 0, dreh = 0;
    if (f > 0) {
      h = g(0, 0.09) * (1 - g(0.82, 0.98));
      const weg = f < 0.4 ? g(0.16, 0.36) : 1 - g(0.42, 0.74);
      H = f < 0.4 ? 0.5 * g(0, 0.09) + 1.9 * weg + 0.14 * Math.sin(Math.PI * g(0.11, 0.18)) : 2.4 * weg;
      T = f < 0.11 ? 0.5 * (f / 0.11) ** 2 : H;
      dreh = f < 0.4 ? 0.5 * Math.min(1, f / 0.11) * (1 - g(0.13, 0.2)) - 1.1 * weg : -0.5 * weg;
    } else if (pruef > 0) { h = Math.min(1, pruef * 1.6); T = H = Math.max(0, pruef - 0.4) * 0.6; }
    m.visible = T < 2.3; m.position.set(this.magazinRuhe.x - 0.1 * T, this.magazinRuhe.y - 0.3 * T - 0.006 * this.offen, this.magazinRuhe.z); m.rotation.z = dreh;
    const kn = this.klopfen || 0, ks = this.schlagK || 0;
    if (this.handL) this.handL.position.set(-0.215 * h - 0.1 * H - 0.075 * kn, -0.135 * h - 0.3 * H - 0.045 * kn + 0.014 * ks, -0.055 * kn + 0.022 * ks);
  }
  // White Heat: der Ladehebel fährt zurück, dann öffnet sich das Gehäuse und die Teile schweben. Liefert nichts, setzt nur Lagen
  oeffnen(dt, kick) {
    if (this.weiss && !this._warWeiss) { this.hebel = 1; this.stoss(1.6); } this._warWeiss = this.weiss;
    this.hebel = Math.max(0, (this.hebel || 0) - dt * 2.6);
    this.offen += ((this.weiss && this.hebel < 0.45 ? 1 : 0) - this.offen) * Math.min(1, 9 * dt); if (this.offen < 0.002) this.offen = 0;
    const o = this.offen, w = (n) => Math.sin(this.zeit * 3.1 + n * 1.3) * 0.004 * o, zug = Math.sin(Math.min(1, this.hebel) * Math.PI) * 0.085;
    if (this.schlitten) { this.schlitten.position.x = this.schlittenX - kick * 0.04 - zug - 0.012 * o; this.schlitten.position.y = this.schlittenY + 0.004 * o; }
    if (this.bremse) { this.bremse.position.x = this.bremseX - kick * 0.028 + 0.042 * o; this.bremse.rotation.x = o * this.zeit * 1.6; }
    if (this.lauf) this.lauf.position.x = this.laufX - kick * 0.012 + 0.026 * o;
    this.muendung.position.x = this.muendungX + 0.042 * o;
    // Klappen schwingen auf, federn kurz nach; sonst zeigt ihre Stellung die Hitze (luft, funkeanzeige.js)
    this.klappenF = this.klappenF || new Feder(170, 11); this.klappenF.x -= o - (this._oAlt || 0); this._oAlt = o; this.klappenF.schritt(dt);
    const auf = Math.max(0, Math.max(o, this.luft || 0) + this.klappenF.x);
    this.klappen.forEach((k) => { k.t.rotation.y = k.w * auf; });
    this.zellAus += (Math.max(this.zellZiel || 0, o) - this.zellAus) * Math.min(1, 8 * dt); const za = this.zellAus < 0.002 ? 0 : this.zellAus;
    for (let i = 0; i < 6; i++) { const z = this.zellenTeil[i]; if (z) z.position.set(z.userData.ort.x, z.userData.ort.y + (w(i) * 0.4 + 0.002 * za), z.userData.ort.z - 0.012 * za + w(i + 3) * 0.4); }
    // Energiekern vor der Mündung
    this.energie.visible = o > 0.05;
    if (this.energie.visible) { const p = 1 + 0.12 * Math.sin(this.zeit * 17) + 0.06 * Math.sin(this.zeit * 41); this.energie.position.x = 0.026 * o; this.energie.scale.setScalar(o * p); this.energieSchein.scale.setScalar(0.15); }
    // Dampf nur beim Ablassen (dampfZeit)
    this.dampfZeit = Math.max(0, (this.dampfZeit || 0) - dt);
    if (this.dampfZeit > 0 && this.dampf.length && (this.dampfUhr -= dt) <= 0) {
      this.dampfUhr = 0.035;
      const p = this.dampf[this.dampfNr = (this.dampfNr + 1) % this.dampf.length], n = this.ventile[this.dampfNr % this.ventile.length].position, u = p.userData;
      p.position.copy(n); u.t = 0; u.v.set(-0.10 - Math.random() * 0.08, 0.20 + Math.random() * 0.12, Math.sign(n.z) * (0.16 + Math.random() * 0.08)); p.material.rotation = Math.random() * 6; p.visible = true;
    }
    for (const p of this.dampf) if (p.visible) { const u = p.userData; u.t += dt / 0.6; p.position.addScaledVector(u.v, dt); u.v.multiplyScalar(1 - 2.2 * dt); p.scale.setScalar(0.018 + 0.095 * Math.sqrt(Math.min(1, u.t))); p.material.opacity = 0.5 * Math.max(0, 1 - u.t); p.visible = u.t < 1; }
  }
  sieg() { this.siegUhr = 1; }
  // F: er betrachtet das Gewehr von beiden Seiten; selten sieht er stattdessen ins Magazin, wirft die Münze oder lässt das Gewehr kreisen
  ruhe() { this.schau = null; }
  inspiziere(nr = this.nurSeiten ? 0 : Math.random()) { if (!this.schau) this.schau = { t: 0, art: nr < 0.7 ? 'seiten' : nr < 0.8 ? 'magazin' : nr < 0.9 ? 'muenze' : 'kreis' }; }
  // Warten: nach ein paar ruhigen Sekunden klopft er gegen den Druckmesser, prüft das Magazin oder wirft eine Münze. Jede Eingabe bricht ab
  warten(dt, ruhig) {
    this.ruheUhr = ruhig ? (this.ruheUhr || 0) + dt : 0;
    const Q = this.schau; let ziel = 0; if (Q) { if ((Q.t += dt) > 2.8 || this.gestoert) this.schau = null; else if (Q.art === 'seiten') ziel = Q.t < 1.3 ? 1 : Q.t < 2.4 ? -1 : 0; else if (Q.art === 'kreis') { this.siegUhr = 1; this.schau = null; } }
    this.dreh += (ziel - this.dreh) * Math.min(1, (this.gestoert ? 18 : 7) * dt); if (Math.abs(this.dreh) < 0.002) this.dreh = 0;
    if (Q && Q.art !== 'seiten') this.ruheUhr = 9 + Math.min(Q.t, 2.59) + (Q.art === 'muenze' ? 14 : 0);
    const D = 2.6, t = this.ruheUhr - 9, takt = 14, nr = Math.floor(t / takt), f = t < 0 ? 0 : (t - nr * takt) / D, an = f > 0 && f < 1;
    const p = an && nr % 3 === 1 ? Math.min(1, Math.min(f, 1 - f) * 5) : 0, z = an && nr % 3 === 2 ? Math.min(1, Math.min(f, 1 - f) * 6) : 0;
    const k = Math.min(1, 14 * dt); this.pruef += (p - this.pruef) * k; this.wurf += (z - this.wurf) * k; if (this.pruef < 0.002) this.pruef = 0; if (this.wurf < 0.002) this.wurf = 0;
    // klopft mit dem Knöchel zweimal gegen den Druckmesser, der Zeiger zittert kurz
    const kl = an && nr % 3 === 0 && !Q ? Math.min(1, Math.min(f, 1 - f) * 5) : 0; this.klopfen = (this.klopfen || 0) + (kl - (this.klopfen || 0)) * k; if (this.klopfen < 0.002) this.klopfen = 0;
    const s1 = Math.max(0, 1 - Math.abs(f - 0.42) / 0.05), s2 = Math.max(0, 1 - Math.abs(f - 0.58) / 0.05); this.schlagK = this.klopfen * Math.max(s1, s2); this.klopf = this.klopfen * Math.sin(this.zeit * 55) * (f > 0.42 && f < 0.72 ? 1 - (f - 0.42) / 0.3 : 0);
    const u = (f - 0.2) / 0.6; this.muenze.visible = z > 0 && u > 0 && u < 1;
    if (this.muenze.visible) { this.muenze.position.set(-0.1, -0.24 + 0.92 * u * (1 - u), -0.62); this.muenze.rotation.set(u * 38, 0.4, 0); }
  }

  muendungsOrt(kamera, ziel) {
    // Die Waffe hat ihr eigenes Blickfeld: die Mündung so in die Welt legen, dass sie auf dem Bild an derselben Stelle sitzt
    this.blaster.updateMatrix(); this.gelenk.updateMatrix();
    ziel.copy(this.muendung.position).applyMatrix4(this.blaster.matrix).applyMatrix4(this.gelenk.matrix);
    const f = Math.tan(kamera.fov * Math.PI / 360) / Math.tan(this.kamera.fov * Math.PI / 360);
    ziel.x *= f; ziel.y *= f;
    return ziel.applyQuaternion(kamera.quaternion).add(kamera.position);
  }

  // z: Tageszeit-Werte, himmel: für das Licht, spieler: für Wippen; laedt 0..1 = Fortschritt des Nachladens (0 = lädt nicht)
  schritt(dt, kamera, spieler, himmel, laedt, blick, raum) {
    this.zeit += dt; this.uK.uZeit.value = this.zeit;
    if (this.rissNetz) { const rest = 8 - (this.zeit - this.rissNetz.userData.ab); if (rest <= 0) this.rissWeg(); else this.rissNetz.material.opacity = Math.min(0.92, rest / 2); }
    // Licht wie in der Welt; steht der Spieler im Schatten, bekommt auch die Waffe keine Sonne.
    this.schattenUhr -= dt;
    if (this.schattenUhr <= 0 && raum) {
      this.schattenUhr = 0.15;
      const p = kamera.position, d = himmel.dir;
      this.imSchatten = raum.strahl(p.x, p.y, p.z, d.x, d.y, d.z, 400) !== null;
    }
    this.schatten += ((this.imSchatten ? 0.06 : 1) - this.schatten) * Math.min(1, 6 * dt);
    this.sonne.color.copy(himmel.sonne.color); this.sonne.intensity = himmel.sonne.intensity * this.schatten;
    this.sonne.position.copy(kamera.position).addScaledVector(himmel.dir, 10); this.sonne.target.position.copy(kamera.position);
    this.hemi.color.copy(himmel.hemi.color); this.hemi.groundColor.copy(himmel.hemi.groundColor); this.hemi.intensity = himmel.hemi.intensity * 1.15;
    const dunkel = 1 - Math.min(1, himmel.sonne.intensity / 3) * this.schatten;
    this.fuell.intensity = 0.15 + 1.5 * dunkel; this.kante.intensity = 0.2 + 0.9 * dunkel;
    const q = kamera.quaternion;
    this.fuell.position.set(-0.6, 0.9, 0.2).applyQuaternion(q).add(kamera.position); this.fuell.target.position.copy(kamera.position);
    this.kante.position.set(0.9, 0.3, -1.2).applyQuaternion(q).add(kamera.position); this.kante.target.position.copy(kamera.position);
    this.szene.environment = this.scene.environment; this.szene.environmentIntensity = this.scene.environmentIntensity;

    // Waffe folgt der Kamera, hängt beim Umsehen leicht nach, wippt beim Gehen
    this.kamera.position.copy(kamera.position); this.kamera.quaternion.copy(kamera.quaternion);
    this.halter.position.copy(kamera.position); this.halter.quaternion.copy(kamera.quaternion);
    const s = this.schwung;
    s.x += (-blick.bx * 0.9 - s.x) * Math.min(1, 10 * dt); s.y += (blick.by * 0.9 - s.y) * Math.min(1, 10 * dt);
    s.x = Math.max(-0.05, Math.min(0.05, s.x)); s.y = Math.max(-0.05, Math.min(0.05, s.y));
    const gang = Math.min(1, spieler.tempo / 5), ph = spieler.schritt_;
    const rennt = spieler.tempo > 6.5 ? 1 : 0;
    this.renn = (this.renn || 0) + (rennt - (this.renn || 0)) * Math.min(1, 7 * dt);
    this.tritt = Math.max(0, this.tritt - dt * 9);
    const kick = this.tritt * this.tritt;
    const F = this.feder;
    if (this.tritt > 1.25) { this.tritt = 1; this.stoss(2.6); }   // Hitze ablassen
    // Landen, Springen und Losrutschen drücken die Waffe mit, das neue Magazin schlägt spürbar ein
    if (spieler.k.boden !== this._boden) { F.hoch.v += spieler.k.boden ? -0.75 : 0.35; this._boden = spieler.k.boden; }
    if (!!spieler.slide !== this._slide) { this._slide = !!spieler.slide; F.roll.v += this._slide ? 2.2 : -1.4; F.hoch.v += this._slide ? -0.6 : 0.4; }
    if (laedt >= 0.72 && this._laedt < 0.72 && this._laedt > 0) { F.hoch.v += 0.95; F.roll.v += 1.6; F.nick.v += 0.9; }
    this._laedt = laedt;
    for (const k in F) F[k].schritt(dt);
    this.schlag = Math.max(0, (this.schlag || 0) - dt * 3.6);
    const hb = this.schlag > 0 ? Math.sin((1 - this.schlag) * Math.PI) : 0;   // Halligan blow: the rifle swings across
    const pw = this.schlag > 0 ? 1 - this.schlag : 1;
    this.wisch.visible = pw > 0.06 && pw < 0.85;
    if (this.wisch.visible) { this.wisch.material.uniforms.uP.value = Math.min(1.5, (pw - 0.06) / 0.4); this.wisch.material.uniforms.uA.value = 1 - Math.max(0, (pw - 0.5) / 0.35); }
    const lp = laedt > 0 ? Math.sin(Math.min(1, laedt) * Math.PI) : 0;
    this.zielF += ((this.zielt ? 1 : 0) - this.zielF) * Math.min(1, 16 * dt); if (this.zielF < 0.002) this.zielF = 0;
    const zf = this.zielF, ruhig = 1 - 0.85 * zf, G = this.gelenk, R = _r0.copy(this.RUHE).lerp(this.ZIEL, zf);
    s.x *= 1 - 0.5 * zf; s.y *= 1 - 0.5 * zf;
    this.gestoert = laedt > 0 || this.zielt || this.weiss || this.tritt > 0 || spieler.tempo > 7.5 || !spieler.k.boden || this.beiseite > 0.05;
    this.warten(dt, !laedt && !this.zielt && !this.weiss && this.tritt <= 0 && spieler.tempo < 0.3 && spieler.k.boden && Math.abs(blick.bx) + Math.abs(blick.by) < 0.004 && G.visible && !this.imKampf);
    this.laden(laedt, this.pruef);
    this.siegUhr = Math.max(0, this.siegUhr - dt / 0.85);
    const dreher = this.siegUhr > 0 && !laedt && !this.zielt ? (1 - this.siegUhr) ** 2 * (3 - 2 * (1 - this.siegUhr)) * Math.PI * 2 : 0, S = this.schwach * ruhig, atem = Math.sin(this.zeit * 3.4) * S;
    G.position.set(
      R.x + s.x + Math.sin(ph) * 0.012 * gang * ruhig - this.renn * 0.05 - hb * 0.16,
      R.y + s.y + (Math.abs(Math.cos(ph)) * 0.012 - 0.008) * gang * ruhig + lp * 0.05 - this.renn * (this.blaster.visible ? -0.022 : 0.07) + (spieler.k.boden ? 0 : 0.012) + F.hoch.x - S * 0.028 + atem * 0.007 - this.wurf * 0.03 + Math.sin(dreher / 2) * 0.05,
      R.z + F.z.x + lp * 0.04 - hb * 0.12);
    this.beiseite += (this.beiseiteZiel - this.beiseite) * Math.min(1, 18 * dt); this.beiseiteZiel = 0; if (this.beiseite < 0.002) this.beiseite = 0;
    // Funke senkt das Gewehr im Lauf kaum: die Streifen am Ärmel (Shift) bleiben im Bild
    const bs = this.beiseite, st = spieler.stuetz || 0, rl = Math.sin((spieler.rolle || 0) * Math.PI);
    const da = Math.abs(this.dreh); G.position.x -= da * 0.1; G.position.y += da * 0.07; G.position.z -= da * 0.1;
    G.position.x -= bs * 0.34; G.position.y -= bs * 0.16 + st * 0.05 + rl * 0.25; G.position.z += bs * 0.06;
    if (st > 0.01 && this.handL && !laedt) this.handL.position.set(-0.2 * st, -0.07 * st, 0.1 * st);   // eine Hand stützt sich ab
    G.rotation.set(dreher + atem * 0.012 + this.pruef * 0.22 + 0.05 * (1 - zf) + F.nick.x + lp * 0.3 + s.y * 0.6 - this.renn * (this.blaster.visible ? 0.12 : 0.25) - hb * 0.3 + bs * 0.35 + rl * 0.7, this.DREH * (1 - zf) + s.x * 0.8 + this.renn * 0.3 + hb * 0.6 - lp * 0.12 + F.gier.x - this.pruef * 0.2 + this.dreh * (this.dreh > 0 ? 0.6 : 0.4) + bs * 0.5, F.roll.x + this.dreh * (this.dreh > 0 ? -0.35 : 0.8) + bs * 0.55 + st * 0.3 + S * 0.09 - this.pruef * 0.35 - lp * 0.38 - (spieler.slide ? 0.16 : 0) + Math.sin(ph) * 0.02 * gang * ruhig + hb * 0.9);
    this.oeffnen(dt, kick);
    if (this.handR) this.handR.visible = !(this.axt.visible && G.visible);   // beim Hieb hält sie die Axt

    // Mündungsblitz
    // show first, then fade: even at a slow frame rate every shot gets one frame of flash
    this.blitzAn = this.blitzAn || 0;
    this.blitz.material.opacity = Math.min(1, this.blitzAn * 2.2);
    this.blitz.material.map = this.blitzBilder[this.blitzNr || 0];
    this.blitz.visible = this.blitzAn > 0.01;
    if (this.blitz.visible) {
      this.muendungsOrt(kamera, this.blitz.position);
      this.blitz.quaternion.copy(kamera.quaternion);
      this.blitz.rotateZ(this.blitzDreh || 0);
      this.blitz.scale.setScalar((0.26 + this.blitzAn * 0.42) * (1 - 0.35 * this.zielF));
      this.blitzLicht.position.copy(this.blitz.position);
    }
    this.blitzLicht.intensity = this.blitzAn * 2.2;
    this.weltBlitz.intensity = this.blitzAn * 3.5;
    this.weltBlitz.position.copy(kamera.position).addScaledVector(_c.set(0, 0, -1).applyQuaternion(kamera.quaternion), 1.0);
    this.blitzAn = Math.max(0, this.blitzAn - dt * 20);

    // Bolzen fliegen
    const TEMPO = 240, LANG = 7;
    for (let k = this.bolzen.length - 1; k >= 0; k--) {
      const b = this.bolzen[k];
      b.weg += TEMPO * dt;
      if (b.weg - (b.glut || 0) > 9 && b.weg < b.l) {
        b.glut = b.weg; _a.copy(b.von).addScaledVector(b.dir, b.weg - 3);
        this.funkenWurf(_a, _c.set(0, 0.3, 0), 1, [1.0, 0.38, 0.08], 1.2);
      }
      if (b.weg >= b.l) {
        this.bolzen.splice(k, 1);
        if (b.normale) {
          _a.copy(b.von).addScaledVector(b.dir, b.l);
          this.funkenWurf(_a, b.normale, 14, [1.0, 0.55, 0.2]);
          this.funkenWurf(_a, b.normale, 8, [1.0, 0.85, 0.6], 4);
          if (b.robot) {
            this.funkenWurf(_a, b.normale, b.robot > 1 ? 40 : 22, [1.0, 0.85, 0.5], b.robot > 1 ? 12 : 9);
            this.knall(_a, b.dir, b.robot > 1 ? 1.1 : 0.55);
          } else this.fleck(_a, b.normale);
          if (this.treffer) this.treffer(_a, b.normale, b.kasten, b.robot);
        }
      }
    }
    for (let k = 0; k < this.nB; k++) {
      const b = this.bolzen[k];
      if (!b) { this.bS.array[k] = 0; continue; }
      const kopf = Math.min(b.weg, b.l), ende = Math.max(0, kopf - LANG);
      this.bA.setXYZ(k, b.von.x + b.dir.x * ende, b.von.y + b.dir.y * ende, b.von.z + b.dir.z * ende);
      this.bB.setXYZ(k, b.von.x + b.dir.x * kopf, b.von.y + b.dir.y * kopf, b.von.z + b.dir.z * kopf);
      this.bS.array[k] = 1 + (b.saat || (b.saat = Math.random() * 0.4));
    }
    this.bA.needsUpdate = this.bB.needsUpdate = this.bS.needsUpdate = true;

    // trails fade, impact flashes grow and fade
    const SN = this.spurNetz;
    for (let k = this.spuren.length - 1; k >= 0; k--) if ((this.spuren[k].t += dt) > 0.16) this.spuren.splice(k, 1);
    for (let k = 0; k < SN.n; k++) {
      const p = this.spuren[k];
      if (!p) { SN.aus(k); continue; }
      SN.setze(k, p.a.x, p.a.y, p.a.z, p.b.x, p.b.y, p.b.z, 0.55 * (1 - p.t / 0.16));
    }
    SN.fertig();
    for (const kn of this.knalle) {
      if (kn.t >= 1) continue;
      kn.t = Math.min(1, kn.t + dt / 0.13);
      kn.m.visible = kn.t < 1;
      kn.m.material.opacity = kn.t < 0.7 ? 1 : (1 - kn.t) / 0.3;
      kn.m.scale.setScalar(kn.gross * (0.5 + kn.t * 0.8));
      kn.m.quaternion.copy(kamera.quaternion); kn.m.rotateZ(kn.dreh);
    }

    this.winkelNetz.netz.visible = this.winkel.length > 0;
    if (this.winkel.length) {
      const W = this.winkelNetz;
      for (let k = this.winkel.length - 1; k >= 0; k--) if ((this.winkel[k].t += dt) > 0.26) this.winkel.splice(k, 1);
      for (let k = 0; k < W.n / 2; k++) {
        const w = this.winkel[k]; if (!w) { W.aus(k * 2); W.aus(k * 2 + 1); continue; }
        const l = 0.5 + 0.5 * Math.min(1, w.t / 0.06), s = 1.6 * (1 - w.t / 0.26);
        W.setze(k * 2, w.p.x - w.a.x * l, w.p.y - w.a.y * l, w.p.z - w.a.z * l, w.p.x, w.p.y, w.p.z, s); W.setze(k * 2 + 1, w.p.x, w.p.y, w.p.z, w.p.x + w.b.x * l, w.p.y + w.b.y * l, w.p.z + w.b.z * l, s);
      }
      W.fertig();
    }
    for (const w of this.wellen) {
      if (w.t >= 1) continue;
      w.t = Math.min(1, w.t + dt / 0.3); w.m.visible = w.t < 1;
      w.m.material.opacity = (1 - w.t) ** 1.5; w.m.scale.setScalar(w.gross * (0.5 + 1.3 * (1 - (1 - w.t) ** 3))); w.m.quaternion.copy(kamera.quaternion);
    }
    this.splitter.schritt(dt);

    // Funken fallen
    let lebt = 0;
    for (let i = 0; i < this.nF; i++) {
      if (this.fLeben[i] <= 0) continue;
      lebt++;
      this.fLeben[i] -= dt / this.fDauer[i];
      if (this.fLeben[i] <= 0) { this.fLeben[i] = 0; continue; }
      this.fVel[i * 3 + 1] -= 16 * dt;
      this.fPos[i * 3] += this.fVel[i * 3] * dt; this.fPos[i * 3 + 1] += this.fVel[i * 3 + 1] * dt; this.fPos[i * 3 + 2] += this.fVel[i * 3 + 2] * dt;
      if (this.fPos[i * 3 + 1] < 0.03) { this.fPos[i * 3 + 1] = 0.03; this.fVel[i * 3 + 1] *= -0.35; }
    }
    if (lebt || this.funkenLief) { this.fAttrP.needsUpdate = true; this.fAttrV.needsUpdate = true; this.fAttrL.needsUpdate = true; this.fAttrF.needsUpdate = true; }
    this.funkenLief = lebt > 0; this.funken.material.visible = lebt > 0; this.fZahl = lebt;
  }

  groesse(w, h) {
    this.kamera.aspect = w / h; this.kamera.updateProjectionMatrix();
    this.uF.uHoehe.value = h;
  }
}

// Gezeichneter Comic-Knall: harte Zacken in drei Farbflächen statt weichem Leuchten
// Hülsen und Splitter: ein fester Vorrat in einem einzigen Zeichenaufruf, nichts davon stößt an etwas an außer am Boden
const HUELSE = new THREE.Color(0xe2a13c), PLATTE = new THREE.Color(0xe9e2d2), PLATTE_BLAU = new THREE.Color(0x4a7bb5);
class Splitter {
  constructor(scene, n = 72) {
    this.n = n; this.nr = 0; this.liste = Array.from({ length: n }, () => ({ t: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), g: new THREE.Vector3(), w: new THREE.Euler(), dw: 0, y0: 0 }));
    this.netz = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.35 }), n);
    this.netz.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.netz.frustumCulled = false; this.netz.visible = false;
    for (let i = 0; i < n; i++) this.netz.setColorAt(i, PLATTE);
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); scene.add(this.netz);
  }
  wirf(p, v, x, y, z, farbe, dauer) {
    const i = this.nr = (this.nr + 1) % this.n, s = this.liste[i];
    s.t = dauer; s.p.copy(p); s.v.copy(v); s.g.set(x, y, z); s.w.set(Math.random() * 6, Math.random() * 6, 0); s.dw = 8 + Math.random() * 14; s.y0 = p.y - 1.55 - 0.1;
    this.netz.setColorAt(i, farbe); this.netz.instanceColor.needsUpdate = true;
  }
  schritt(dt) {
    let lebt = false;
    for (let i = 0; i < this.n; i++) {
      const s = this.liste[i];
      if (s.t > 0) {
        s.t -= dt; s.v.y -= 15 * dt; s.p.addScaledVector(s.v, dt); s.w.x += s.dw * dt; s.w.y += s.dw * 0.6 * dt;
        if (s.p.y < s.y0 && s.v.y < 0) { s.p.y = s.y0; s.v.multiplyScalar(0.45); s.v.y *= -0.8; s.dw *= 0.5; }
      }
      const k = s.t > 0 ? Math.min(1, s.t / 0.2) : 0; if (k) lebt = true;
      this.m.compose(s.p, this.q.setFromEuler(s.w), _c.copy(s.g).multiplyScalar(k)); this.netz.setMatrixAt(i, this.m);
    }
    if (lebt || this.netz.visible) this.netz.instanceMatrix.needsUpdate = true;
    this.netz.visible = lebt;
  }
}
// Schildtreffer: Wabenmuster in einem Sechseck, zum Rand hin kräftiger
function hexTextur() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const hex = (mx, my, r) => { x.beginPath(); for (let i = 0; i <= 6; i++) x.lineTo(mx + Math.cos(i * Math.PI / 3) * r, my + Math.sin(i * Math.PI / 3) * r); };
  x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); x.save(); hex(64, 64, 58); x.clip();
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const mx = 64 + i * 21, my = 64 + (j + (i & 1) / 2) * 24.2; x.strokeStyle = `rgba(255,255,255,${Math.min(0.75, Math.hypot(mx - 64, my - 64) / 70)})`; x.lineWidth = 2.5; hex(mx, my, 13); x.stroke(); }
  x.restore(); x.strokeStyle = '#fff'; x.lineWidth = 6; hex(64, 64, 58); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function comicBlitz(zacken, saat) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'); let r = saat; const z = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const lang = Array.from({ length: zacken }, () => 0.62 + 0.38 * z()), schief = Array.from({ length: zacken }, () => (z() - 0.5) * 0.3);
  x.translate(64, 64);
  for (const [f, farbe] of [[62, '#ff5a12'], [49, '#ffb21f'], [33, '#fff3c4']]) {
    x.fillStyle = farbe; x.beginPath();
    for (let i = 0; i < zacken; i++) {
      const a = (i + schief[i]) / zacken * Math.PI * 2, b = (i + 0.5) / zacken * Math.PI * 2;
      x.lineTo(Math.cos(a) * f * lang[i], Math.sin(a) * f * lang[i]); x.lineTo(Math.cos(b) * f * 0.42, Math.sin(b) * f * 0.42);
    }
    x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Weicher Punkt für Dampf (gezeichnete Wolke) und Schein
function weichBild(wolke) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const punkt = (a, b, r, s) => { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(255,255,255,${s})`); g.addColorStop(wolke ? 0.7 : 0.3, `rgba(255,255,255,${s * (wolke ? 0.8 : 0.3)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); };
  if (wolke) for (const [a, b, r] of [[32, 36, 20], [20, 32, 13], [44, 30, 14], [32, 22, 13]]) punkt(a, b, r, 0.8); else punkt(32, 32, 32, 1);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// Beschriftung des Gewehrs auf einer Tafel 512 × 512; die Felder stehen in werkzeuge/blender/waffe.py (aufkleber)
function tafelBild() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.scale(2, 2);
  const tinte = '#2b2a33', orange = '#ff6a14', schrift = (t, a, b, g, f = tinte, w = 0) => { x.fillStyle = f; x.font = `800 ${g}px "Barlow Condensed","Arial Narrow",Arial,sans-serif`; x.textBaseline = 'middle'; x.fillText(t, a, b, w || undefined); };
  // Seriennummer mit Strichcode
  schrift('GG-09', 6, 23, 34, tinte, 84); x.fillStyle = orange; x.fillRect(96, 8, 5, 29); schrift('SN 2291-F', 108, 15, 17, tinte, 74); schrift('STATION 9', 108, 32, 14, tinte, 74);
  for (let i = 0, a = 190; a < 250; i++) { const b = 1.5 + (i * 7 % 5) * 0.9; x.fillStyle = tinte; x.fillRect(a, 9, b, 28); a += b + 1.4 + (i * 3 % 4) * 0.8; }
  // Sicherheitsstreifen
  x.save(); x.beginPath(); x.rect(2, 50, 188, 24); x.clip(); x.fillStyle = orange; x.fillRect(0, 48, 192, 28); x.fillStyle = tinte; for (let i = -1; i < 9; i++) { x.beginPath(); x.moveTo(i * 24, 76); x.lineTo(i * 24 + 12, 76); x.lineTo(i * 24 + 26, 48); x.lineTo(i * 24 + 14, 48); x.fill(); } x.restore();
  // Überhitzung: gelbes Dreieck mit Flamme
  x.lineJoin = 'round'; x.beginPath(); x.moveTo(64, 92); x.lineTo(118, 184); x.lineTo(10, 184); x.closePath(); x.fillStyle = tinte; x.strokeStyle = tinte; x.lineWidth = 14; x.stroke(); x.fill(); x.fillStyle = '#ffc21a'; x.strokeStyle = '#ffc21a'; x.lineWidth = 3; x.beginPath(); x.moveTo(64, 98); x.lineTo(112, 180); x.lineTo(16, 180); x.closePath(); x.stroke(); x.fill();
  x.fillStyle = tinte; x.beginPath(); x.moveTo(66, 114); x.bezierCurveTo(70, 132, 90, 140, 88, 158); x.bezierCurveTo(87, 172, 76, 177, 64, 177); x.bezierCurveTo(50, 177, 40, 170, 41, 156); x.bezierCurveTo(42, 146, 50, 144, 51, 134); x.bezierCurveTo(56, 138, 58, 142, 58, 146); x.bezierCurveTo(66, 138, 68, 126, 66, 114); x.fill();
  x.fillStyle = '#ffc21a'; x.beginPath(); x.moveTo(65, 148); x.bezierCurveTo(68, 156, 76, 159, 74, 167); x.bezierCurveTo(72, 175, 58, 175, 56, 167); x.bezierCurveTo(55, 160, 64, 157, 65, 148); x.fill();
  schrift('HOT VENT', 20, 200, 18, tinte, 88);
  // Auslass mit Pfeil
  schrift('VENT', 134, 104, 30, orange, 60); x.fillStyle = orange; x.beginPath(); x.moveTo(204, 104); x.lineTo(222, 90); x.lineTo(222, 99); x.lineTo(250, 99); x.lineTo(250, 109); x.lineTo(222, 109); x.lineTo(222, 118); x.fill();
  // die 09 der Wache im Ring
  x.strokeStyle = orange; x.lineWidth = 7; x.beginPath(); x.arc(176, 176, 40, 0, 6.3); x.stroke(); schrift('09', 145, 175, 52, tinte, 62);
  // Patchs Handschrift: mit dem Lackstift, dazu sein Kreuz-Gesicht. Zweimal, links und rechts
  for (const [ox, oy, f] of [[256, 0, '#e2571b'], [256, 112, '#1f9d8c']]) {
    x.save(); x.translate(ox, oy); x.strokeStyle = f; x.lineWidth = 6.5; x.lineCap = 'round'; x.beginPath();
    const zug = (...p) => { x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) x.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); };
    zug(22, 86, 24, 52, 30, 22); zug(16, 30, 58, 4, 58, 32, 54, 54, 27, 56); zug(86, 58, 66, 46, 62, 68, 64, 88, 84, 64, 86, 60, 86, 60, 84, 84, 96, 78); zug(112, 34, 106, 70, 112, 78, 116, 82, 124, 74); zug(98, 52, 110, 50, 124, 48); zug(150, 58, 134, 48, 130, 68, 132, 88, 154, 72); zug(168, 22, 162, 52, 162, 80); zug(163, 66, 178, 44, 182, 60, 180, 74, 186, 80); zug(18, 100, 100, 88, 192, 98);
    x.stroke(); x.lineWidth = 5; x.strokeRect(206, 30, 40, 34); x.beginPath(); zug(217, 42, 217, 46, 217, 50); zug(235, 42, 235, 46, 235, 50); zug(216, 56, 226, 62, 236, 56); zug(226, 30, 226, 24, 226, 18); x.stroke(); x.restore();
  }
  // Kratzer und abgeplatzter Lack
  let saat = 77; const z = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
  for (const [ox, oy, b, h, n] of [[0, 256, 256, 128, 26], [256, 256, 256, 128, 24]]) for (let i = 0; i < n; i++) {
    const a = ox + 8 + z() * (b - 20), e = oy + (z() < 0.6 ? (z() < 0.5 ? 5 + z() * 10 : h - 15 + z() * 9) : 10 + z() * (h - 20));
    if (z() < 0.45) { x.strokeStyle = `rgba(70,62,66,${0.35 + 0.4 * z()})`; x.lineWidth = 0.8 + z() * 1.4; x.beginPath(); x.moveTo(a, e); x.lineTo(Math.min(ox + b - 3, a + 10 + z() * 34), Math.max(oy + 3, Math.min(oy + h - 3, e - 9 + z() * 12))); x.stroke(); }
    else { const r = 2 + z() * 5; for (const [q, f] of [[1.35, 'rgba(255,250,238,0.9)'], [1, '#55505a']]) { x.fillStyle = f; x.beginPath(); for (let k = 0; k < 7; k++) x.lineTo(a + Math.cos(k * 0.9) * r * q * (0.7 + 0.6 * ((k * 37 + i * 13) % 10) / 10) * 1.3, e + Math.sin(k * 0.9) * r * q * (0.6 + 0.5 * ((k * 17 + i * 7) % 10) / 10)); x.fill(); } }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; return t;
}

// Wohin trifft ein Strahl? Liefert { t, punkt, normale, kasten } – Häuser, Autos, Boden.
export function ziele(raum, o, d, max, extra) {
  let t = max, kasten = null;
  const tr = raum.strahl(o.x, o.y, o.z, d.x, d.y, d.z, max, extra);
  if (tr) { t = tr.t; kasten = tr.kasten; }
  let boden = false;
  { const tb = raum.bodenStrahl(o.x, o.y, o.z, d.x, d.y, d.z); if (tb < t) { t = tb; kasten = null; boden = true; } }
  if (!kasten && !boden) return { t: max, punkt: o.clone().addScaledVector(d, max), normale: null, kasten: null };
  const punkt = o.clone().addScaledVector(d, t), normale = new THREE.Vector3(0, 1, 0);
  if (kasten) {
    const n = normaleAn(kasten, punkt);
    normale.set(n.x, n.y, n.z);
  }
  return { t, punkt, normale, kasten };
}
