// Alles, was in der Luft liegt – jeweils ein eigener Shader: Regenfäden, Staub im Licht, Lichtspiegel auf nasser Straße.
import * as THREE from 'three';

const KASTEN = new THREE.Vector3(26, 16, 26);

const REGEN_V = `
uniform vec3 uKam, uKasten, uWind;
uniform float uZeit, uRegen;
attribute vec4 aSaat;
varying float vA;
varying vec2 vQ;
void main() {
  float tempo = 15.0 + aSaat.w * 7.0;
  vec3 p = aSaat.xyz * uKasten;
  p.y -= uZeit * tempo;
  p.xz += uWind.xz * uZeit;
  p = uKam + mod( p - uKam + uKasten * 0.5, uKasten ) - uKasten * 0.5;
  vec3 fall = normalize( vec3( uWind.x, - tempo, uWind.z ) );
  vec3 zurKam = uKam - p;
  float weit = length( zurKam );
  vec3 seite = normalize( cross( fall, zurKam ) );
  float lang = 0.5 + aSaat.w * 0.6;
  vec3 w = p - fall * ( position.y * lang ) + seite * position.x * max( 0.005, weit * 0.0017 );
  // Ein Teil der Fäden fällt nur bei starkem Regen; am Rand des Kastens und direkt vor dem Auge blenden sie aus.
  float da = step( fract( aSaat.w * 7.31 ), uRegen );
  vA = da * smoothstep( 13.0, 8.0, weit ) * smoothstep( 0.5, 1.6, weit ) * step( 0.02, w.y );
  vQ = position.xy;
  gl_Position = projectionMatrix * viewMatrix * vec4( w, 1.0 );
}`;
const REGEN_F = `
uniform vec3 uFarbe;
uniform float uDeck;
varying float vA;
varying vec2 vQ;
void main() {
  float quer = 1.0 - abs( vQ.x ) * 2.0;
  float laengs = smoothstep( 0.0, 0.25, vQ.y ) * smoothstep( 1.0, 0.6, vQ.y );
  float a = vA * quer * laengs * uDeck;
  if ( a < 0.004 ) discard;
  gl_FragColor = vec4( uFarbe, a );
}`;

// splashes where the drops hit the ground (player, 10 Dec: rain nicer): a little crown that grows and fades, at a new
// random spot around the eye each cycle; only as many as the rain is strong
const SPRITZ_V = `
uniform vec3 uKam;
uniform float uZeit, uRegen, uGroesse;
attribute vec4 aSaat;
varying float vA; varying float vPh;
void main() {
  float t = uZeit * ( 1.6 + aSaat.w * 1.4 ) + aSaat.w * 13.0, k = floor( t );
  vPh = fract( t );
  vec2 off = fract( sin( vec2( k * 12.9898 + aSaat.x * 78.23, k * 39.346 + aSaat.y * 17.13 ) ) * 43758.5453 );
  vec3 p = vec3( uKam.x + ( off.x - 0.5 ) * 24.0, 0.05, uKam.z + ( off.y - 0.5 ) * 24.0 );
  vec4 mv = viewMatrix * vec4( p, 1.0 );
  float weit = - mv.z;
  vA = step( fract( aSaat.z * 7.13 ), uRegen ) * smoothstep( 15.0, 7.0, weit ) * smoothstep( 0.8, 1.8, weit ) * step( vPh, 0.32 );
  gl_PointSize = clamp( uGroesse / max( weit, 0.3 ), 1.0, 36.0 );
  gl_Position = projectionMatrix * mv;
}`;
const SPRITZ_F = `
uniform vec3 uFarbe;
uniform float uDeck;
varying float vA; varying float vPh;
void main() {
  vec2 q = gl_PointCoord - vec2( 0.5, 0.72 ); q.y = - q.y;
  float p = vPh / 0.32, r = 0.1 + 0.3 * p;
  float krone = smoothstep( 0.06, 0.0, abs( length( q * vec2( 1.0, 1.5 ) ) - r ) ) * step( - 0.01, q.y ) * step( q.y, 0.2 + 0.1 * p );
  float ring = smoothstep( 0.035, 0.0, abs( length( q * vec2( 1.0, 4.0 ) ) - r * 1.25 ) );
  float a = max( krone, ring * 0.7 ) * ( 1.0 - p ) * vA * min( 1.0, uDeck * 4.0 );
  if ( a < 0.01 ) discard;
  gl_FragColor = vec4( uFarbe * 1.3, a );
}`;

const STAUB_V = `
uniform vec3 uKam, uKasten, uSonneDir;
uniform float uZeit, uGroesse;
attribute vec4 aSaat;
varying float vA;
void main() {
  vec3 p = aSaat.xyz * uKasten;
  float s = aSaat.w * 6.283;
  p += vec3( sin( uZeit * 0.21 + s ), sin( uZeit * 0.17 + s * 1.7 ) * 0.6, cos( uZeit * 0.19 + s * 2.3 ) ) * 0.7;
  p.x += uZeit * 0.12; p.y -= uZeit * 0.015;
  p = uKam + mod( p - uKam + uKasten * 0.5, uKasten ) - uKasten * 0.5;
  vec4 mv = viewMatrix * vec4( p, 1.0 );
  float weit = - mv.z;
  // Staub leuchtet auf, wenn man gegen das Licht schaut (Vorwärtsstreuung), und funkelt leicht.
  float gegen = pow( max( dot( normalize( p - uKam ), uSonneDir ), 0.0 ), 6.0 );
  float funkeln = 0.6 + 0.4 * sin( uZeit * ( 1.0 + aSaat.w * 2.0 ) + s * 5.0 );
  vA = ( 0.22 + 1.5 * gegen ) * funkeln * smoothstep( 0.4, 1.4, weit ) * smoothstep( uKasten.x * 0.5, uKasten.x * 0.3, weit ) * step( 0.05, p.y );
  gl_PointSize = clamp( uGroesse * ( 0.6 + aSaat.w ) / max( weit, 0.3 ), 1.0, 9.0 );
  gl_Position = projectionMatrix * mv;
}`;
const STAUB_F = `
uniform vec3 uFarbe;
uniform float uDeck;
varying float vA;
void main() {
  float d = length( gl_PointCoord - 0.5 );
  float a = smoothstep( 0.5, 0.05, d ) * vA * uDeck;
  if ( a < 0.003 ) discard;
  gl_FragColor = vec4( uFarbe * a, 1.0 );
}`;

// Lichtspiegel: jede Lampe und jedes Neonschild zieht auf nassem Boden einen Streifen zum Betrachter hin.
const SPIEGEL_V = `
uniform vec3 uKam;
uniform float uBoden;
attribute vec3 aOrt;
attribute vec3 aFarbe;
attribute vec3 aForm;   // Breite, Wandrichtung x, Wandrichtung z (0,0 = strahlt rundum)
varying vec2 vQ;
varying vec3 vFarbe;
void main() {
  vec2 zu = uKam.xz - aOrt.xz;
  float weit = length( zu );
  vec2 dir = zu / max( weit, 0.001 );
  float h = max( aOrt.y - uBoden, 0.1 ), e = max( uKam.y - uBoden, 0.3 );
  float mitte = weit * h / ( h + e );                      // dort liegt das Spiegelbild
  float a0 = mitte * 0.6, a1 = min( mitte * 1.45 + 0.4, weit - 0.6 );
  vec2 quer = vec2( - dir.y, dir.x );
  float breit = aForm.x * ( 0.4 + weit * 0.006 );
  vec2 q = aOrt.xz + dir * mix( a0, a1, position.y ) + quer * position.x * breit;
  float vorn = length( aForm.yz ) < 0.5 ? 1.0 : smoothstep( 0.0, 0.25, dot( dir, aForm.yz ) );
  float sicht = smoothstep( 70.0, 35.0, weit ) * smoothstep( 2.0, 5.0, weit ) * vorn * step( a0 + 0.2, a1 ) / ( 1.0 + weit * 0.05 );
  vQ = vec2( position.x * 2.0, ( mix( a0, a1, position.y ) - mitte ) / max( mitte, 0.5 ) );
  vFarbe = aFarbe * sicht;
  gl_Position = projectionMatrix * viewMatrix * vec4( q.x, uBoden, q.y, 1.0 );
}`;
const SPIEGEL_F = `
uniform float uStark, uZeit;
varying vec2 vQ;
varying vec3 vFarbe;
void main() {
  float quer = exp( - vQ.x * vQ.x * 5.0 );
  float laengs = exp( - vQ.y * vQ.y * ( vQ.y < 0.0 ? 9.0 : 3.2 ) );
  vec3 c = vFarbe * quer * laengs * uStark;
  if ( max( c.r, max( c.g, c.b ) ) < 0.003 ) discard;
  gl_FragColor = vec4( c, 1.0 );
}`;

function saat(n, seed) {
  const a = new Float32Array(n * 4);
  let s = seed >>> 0;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let k = 0; k < a.length; k++) a[k] = r();
  return a;
}

export class Luft {
  // lichter: [{ x, y, z, farbe: [r,g,b], breite, nx, nz }]
  constructor(scene, lichter, opt) {
    this.scene = scene;
    const viele = opt.viele;
    // Regen: ein Rechteck je Tropfen, als Instanzen
    const rg = new THREE.InstancedBufferGeometry();
    rg.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    rg.setIndex([0, 1, 2, 0, 2, 3]);
    const nR = Math.round(11000 * viele);
    rg.setAttribute('aSaat', new THREE.InstancedBufferAttribute(saat(nR, 7), 4));
    rg.instanceCount = nR;
    this.uR = {
      uKam: { value: new THREE.Vector3() }, uKasten: { value: KASTEN }, uWind: { value: new THREE.Vector3(2.2, 0, 1.1) }, uZeit: { value: 0 }, uRegen: { value: 0 },
      uFarbe: { value: new THREE.Color(0.7, 0.75, 0.8) }, uDeck: { value: 0.3 },
    };
    this.regen = new THREE.Mesh(rg, new THREE.ShaderMaterial({ uniforms: this.uR, vertexShader: REGEN_V, fragmentShader: REGEN_F, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    this.regen.frustumCulled = false; this.regen.renderOrder = 6; this.regen.visible = false;
    scene.add(this.regen);
    const spg = new THREE.BufferGeometry(), nSp = Math.round(1400 * viele);
    spg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nSp * 3), 3));
    spg.setAttribute('aSaat', new THREE.BufferAttribute(saat(nSp, 23), 4));
    this.spritz = new THREE.Points(spg, new THREE.ShaderMaterial({ uniforms: { uKam: this.uR.uKam, uZeit: this.uR.uZeit, uRegen: this.uR.uRegen, uFarbe: this.uR.uFarbe, uDeck: this.uR.uDeck, uGroesse: { value: 46 } },
      vertexShader: SPRITZ_V, fragmentShader: SPRITZ_F, transparent: true, depthWrite: false, fog: false }));
    this.spritz.frustumCulled = false; this.spritz.renderOrder = 6; this.spritz.visible = false;
    scene.add(this.spritz);

    // Staub
    const sg = new THREE.BufferGeometry();
    const nS = Math.round(Math.min(2600 * viele, opt.staub ?? 2600));
    sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nS * 3), 3));
    sg.setAttribute('aSaat', new THREE.BufferAttribute(saat(nS, 11), 4));
    this.uS = {
      uKam: this.uR.uKam, uKasten: { value: new THREE.Vector3(18, 9, 18) }, uSonneDir: { value: new THREE.Vector3(0, 1, 0) }, uZeit: this.uR.uZeit,
      uGroesse: { value: 19 }, uFarbe: { value: new THREE.Color(1, 0.9, 0.7) }, uDeck: { value: 1 },
    };
    this.staub = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: this.uS, vertexShader: STAUB_V, fragmentShader: STAUB_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    this.staub.frustumCulled = false; this.staub.renderOrder = 5;
    scene.add(this.staub);

    // Lichtspiegel
    const n = lichter.length;
    const pg = new THREE.InstancedBufferGeometry();
    pg.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    pg.setIndex([0, 1, 2, 0, 2, 3]);
    const ort = new Float32Array(n * 3), fa = new Float32Array(n * 3), fo = new Float32Array(n * 3);
    lichter.forEach((l, k) => {
      ort.set([l.x, l.y, l.z], k * 3); fa.set(l.farbe, k * 3); fo.set([l.breite || 1, l.nx || 0, l.nz || 0], k * 3);
    });
    pg.setAttribute('aOrt', new THREE.InstancedBufferAttribute(ort, 3));
    pg.setAttribute('aFarbe', new THREE.InstancedBufferAttribute(fa, 3));
    pg.setAttribute('aForm', new THREE.InstancedBufferAttribute(fo, 3));
    pg.instanceCount = n;
    this.uP = { uKam: this.uR.uKam, uBoden: { value: 0.175 }, uStark: { value: 0 }, uZeit: this.uR.uZeit };
    this.spiegel = new THREE.Mesh(pg, new THREE.ShaderMaterial({ uniforms: this.uP, vertexShader: SPIEGEL_V, fragmentShader: SPIEGEL_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    this.spiegel.frustumCulled = false; this.spiegel.renderOrder = 3; this.spiegel.visible = n > 0;
    scene.add(this.spiegel);
  }

  // z = Werte der Tageszeit (ZEITEN[...]), regen/nass aus dem Wetter, sonne = Richtung zum Licht.
  schritt(dt, kamera, z, regen, nass, sonne, boden = nass) {
    this.uR.uZeit.value += dt;
    this.uR.uKam.value.copy(kamera.position);
    this.uR.uRegen.value = regen;
    this.regen.visible = regen > 0.01; this.spritz.visible = regen > 0.05;
    this.uR.uFarbe.value.setRGB(z.regen[0], z.regen[1], z.regen[2]);
    this.uR.uDeck.value = z.regen[3];
    this.uS.uSonneDir.value.copy(sonne);
    this.uS.uFarbe.value.setRGB(z.staub[0], z.staub[1], z.staub[2]);
    this.uS.uDeck.value = z.staub[3] * (1 - 0.9 * Math.min(1, nass * 1.5));
    this.staub.visible = this.uS.uDeck.value > 0.02;
    this.uP.uStark.value = z.spiegel * (0.1 + 0.9 * Math.max(nass, boden)) * 0.3;   // boden: Grundnässe der Straße (abends, nachts)
    this.spiegel.visible = this.spiegel.geometry.instanceCount > 0 && this.uP.uStark.value > 0.01;
  }
}
