// Gemaltes Feuer (Justins Stilvorgabe 31.12., Abschnitte 10 bis 12): Glut, Haupt- und Nebenflammen als 3D-Formen,
// Funken und Asche, Rauch, Flimmern und Licht. Eine Stärke 0..1 reicht stufenlos von der kleinen Flamme bis zum Fahrzeugbrand
// (auch rückwärts, fürs Löschen später).
//
//   const f = new Feuer(scene, { stufe, orte: [{ x, y, z, r, ab }], boden: 0 });
//   f.setStaerke(0.6);                 // gleitet dorthin
//   f.schritt(dt, kamera, wirkung);    // je Bild; wirkung = bild.wirkung (Flimmern), darf fehlen
//   f.weg();
//
// orte: Ansatzpunkte in Weltkoordinaten (Motorraum, Haube, Scheibe); r = Radius der Flammenbasis, ab = Stärke, ab der er brennt.
import * as THREE from 'three';
import { PRIO, erlaubt, partikelTopf } from './partikel.js';

// Ebenen je Grafikstufe: flammen/funken/rauch = Anteil, licht = Punktlicht, flimmern = Hitzeverzerrung
export const FEUERSTUFEN = {
  kartoffel: { flammen: 0.5, funken: 0.25, rauch: 0.4, licht: false, flimmern: false },
  niedrig: { flammen: 0.7, funken: 0.5, rauch: 0.6, licht: true, flimmern: false },
  mittel: { flammen: 1, funken: 0.8, rauch: 0.85, licht: true, flimmern: true },
  hoch: { flammen: 1, funken: 1, rauch: 1, licht: true, flimmern: true },
};
// Justins Farben: Kern, innen, Haupt, außen, Spitze, Glut, Rauch
export const FEUERFARBEN = { kern: 0xfff3ba, innen: 0xffd35a, haupt: 0xff8a32, aussen: 0xe84b24, spitze: 0xa83221, glut: 0x7e2418, rauch: 0x393638 };

const N_FLAMME = 46, N_FUNKE = 110, N_RAUCH = 90;
const zz = (a, b) => a + Math.random() * (b - a);
const weich = (t) => t * t * (3 - 2 * t);
const farbe = (hex) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const F = Object.fromEntries(Object.entries(FEUERFARBEN).map(([k, v]) => [k, farbe(v)]));
const RAUSCHEN = `
  float h( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
  float n( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h( i ), h( i + vec2( 1.0, 0.0 ) ), f.x ), mix( h( i + vec2( 0.0, 1.0 ) ), h( i + 1.0 ), f.x ), f.y ); }`;
const ENDE = `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`;
// Vormultipliziert: deckend (alpha 1) bis rein leuchtend (alpha 0) aus einem Shader
const vormalen = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  // das Alpha des Bildes sinkt: so zieht die Nachbearbeitung keine Tuschelinien durch Feuer und Rauch (bild.js)
  blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, fog: false };

// ---- Flammenzunge: ein Rohr, das der Shader zur Zunge formt (Bauch unten, eingerollte Spitze, Lücken oben)
const FLAMME_V = `
  attribute vec4 aOrt;   // x, y, z, Saat
  attribute vec4 aForm;  // Höhe, Breite, Alter 0..1, Deckkraft
  attribute vec2 aBieg;  // Spitze zur Seite (Welt x, z), in Höhen
  uniform float uZeit;
  varying vec2 vU; varying float vSaat, vAlter, vDeck, vBlick;
  ${RAUSCHEN}
  void main() {
    float y = uv.y, s = aOrt.w, a = uv.x * 6.2832;
    float bauch = pow( max( 1.0 - y, 0.0 ), 0.9 ) * ( 0.42 + 0.58 * smoothstep( 0.0, 0.3, y ) );
    float welle = 1.0 + ( n( vec2( y * 4.0 - uZeit * 3.1 + s * 9.0, uv.x * 3.0 + s ) ) - 0.5 ) * 0.85 * smoothstep( 0.05, 0.5, y );
    float r = aForm.y * bauch * welle;
    // breite Seite zum Auge: die Zunge liest sich wie ein Pinselstrich
    vec2 zu = normalize( cameraPosition.xz - aOrt.xz + 1e-4 ), quer = vec2( zu.y, - zu.x );
    vec2 q = quer * cos( a ) * r + zu * sin( a ) * r * 0.55;
    float roll = smoothstep( 0.55, 1.0, y ), seite = s > 0.5 ? 1.0 : -1.0;
    vec3 p = aOrt.xyz;
    p.xz += q + aBieg * aForm.x * y * y
      + quer * aForm.x * ( sin( y * 5.0 - uZeit * ( 4.0 + 3.0 * s ) + s * 40.0 ) * 0.09 * y + seite * roll * roll * 0.22 );
    p.y += aForm.x * ( y - roll * roll * roll * 0.1 );
    vec3 nw = vec3( quer.x * cos( a ) * 0.55 + zu.x * sin( a ), 0.0, quer.y * cos( a ) * 0.55 + zu.y * sin( a ) );
    vBlick = abs( dot( normalize( nw ), normalize( cameraPosition - p ) ) );
    vU = vec2( uv.x, y ); vSaat = s; vAlter = aForm.z; vDeck = aForm.w;
    gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 );
  }`;
const FLAMME_F = `
  uniform float uZeit;
  varying vec2 vU; varying float vSaat, vAlter, vDeck, vBlick;
  ${RAUSCHEN}
  void main() {
    float y = vU.y, u = vU.x < 0.5 ? vU.x : 1.0 - vU.x;
    // Pinselstriche laufen mit der Flamme nach oben
    float strich = n( vec2( u * 26.0 + vSaat * 71.0, y * 3.5 - uZeit * 2.6 ) ), fein = n( vec2( u * 55.0 - vSaat * 33.0, y * 8.0 - uZeit * 4.4 ) );
    float loch = n( vec2( u * 11.0 + vSaat * 13.0, y * 5.0 - uZeit * 3.3 ) );
    if ( loch < ( y - 0.45 ) * 0.85 + max( vAlter - 0.6, 0.0 ) * 1.6 ) discard;
    float hitze = vBlick * 0.48 + ( 1.0 - y ) * 0.66 + ( strich - 0.5 ) * 0.62 + ( fein - 0.5 ) * 0.24 - 0.46 - vAlter * 0.16;
    vec3 c = mix( ${F.spitze}, ${F.aussen}, smoothstep( 0.04, 0.12, hitze ) );
    c = mix( c, ${F.haupt}, smoothstep( 0.25, 0.35, hitze ) );
    c = mix( c, ${F.innen}, smoothstep( 0.55, 0.66, hitze ) );
    c = mix( c, ${F.kern}, smoothstep( 0.8, 0.92, hitze ) );
    float a = vDeck * smoothstep( 0.0, 0.07, y ) * smoothstep( 0.0, 0.34, vBlick + ( strich - 0.5 ) * 0.3 ) * ( 1.0 - smoothstep( 0.7, 1.0, vAlter ) );
    float glimm = 0.82 + 0.75 * smoothstep( 0.6, 1.0, hitze );
    gl_FragColor = vec4( c * glimm, 1.0 );
    ${ENDE}
    gl_FragColor = vec4( gl_FragColor.rgb * a, a * ( 0.98 - 0.18 * smoothstep( 0.7, 1.0, hitze ) ) );
  }`;

// ---- Funken (leuchtende Striche entlang der Flugbahn) und schwarze Asche
const FUNKE_V = `
  attribute vec4 aP;   // x, y, z, Größe (negativ = Asche)
  attribute vec4 aV;   // Geschwindigkeit, Leben 1..0
  varying vec2 vQ; varying float vLeben, vAsche;
  void main() {
    vec4 mv = viewMatrix * vec4( aP.xyz, 1.0 );
    vec3 v = mat3( viewMatrix ) * aV.xyz;
    vAsche = step( aP.w, 0.0 ); float g = abs( aP.w ), lang = g * ( 1.0 + ( 1.0 - vAsche ) * min( length( v ) * 0.45, 1.6 ) );
    vec2 d = normalize( v.xy + vec2( 1e-4, 1e-4 ) );
    mv.xy += d * position.y * lang + vec2( -d.y, d.x ) * position.x * g;
    vQ = position.xy; vLeben = aV.w;
    gl_Position = projectionMatrix * mv;
  }`;
const FUNKE_F = `
  varying vec2 vQ; varying float vLeben, vAsche;
  void main() {
    float d = length( vQ ); if ( d > 1.0 || vLeben <= 0.0 ) discard;
    vec3 c = mix( ${F.glut}, ${F.haupt}, smoothstep( 0.15, 0.5, vLeben ) );
    c = mix( c, ${F.innen}, smoothstep( 0.55, 0.85, vLeben ) );
    if ( vAsche > 0.5 ) c = vec3( 0.012, 0.01, 0.01 ); else c *= 1.8;
    float a = ( 1.0 - smoothstep( 0.55, 1.0, d ) ) * smoothstep( 0.0, 0.2, vLeben );
    gl_FragColor = vec4( c, 1.0 );
    ${ENDE}
    gl_FragColor = vec4( gl_FragColor.rgb * a, a * vAsche );
  }`;

// ---- Rauch: große gemalte Ballen, von unten orange beleuchtet, oben kühl
const RAUCH_V = `
  attribute vec4 aP;   // x, y, z, Radius
  attribute vec4 aD;   // Leben 1..0, Drehung, Saat, Höhe über dem Feuer
  varying vec2 vQ, vR; varying vec4 vD;
  void main() {
    vQ = position.xy; vD = aD;
    float c = cos( aD.y ), s = sin( aD.y ); vR = mat2( c, s, -s, c ) * position.xy;
    vec4 mv = viewMatrix * vec4( aP.xyz, 1.0 );
    mv.xy += position.xy * aP.w;
    gl_Position = projectionMatrix * mv;
  }`;
const RAUCH_F = `
  uniform float uZeit, uFeuer;
  varying vec2 vQ, vR; varying vec4 vD;
  ${RAUSCHEN}
  float fbm( vec2 p ) { return n( p ) * 0.55 + n( p * 2.1 + 3.1 ) * 0.3 + n( p * 4.7 ) * 0.15; }
  void main() {
    float d = length( vQ ); if ( d > 1.0 || vD.x <= 0.0 ) discard;
    float dampf = step( vD.z, 0.0 );
    vec2 p = vR * 2.1 + abs( vD.z ) * 23.0;
    float w = fbm( p + fbm( p * 0.8 + uZeit * 0.11 ) * 1.6 );
    float form = smoothstep( 1.0, 0.62, d + ( w - 0.5 ) * 0.95 );
    if ( form <= 0.01 ) discard;
    float hoch = vD.w, alter = 1.0 - vD.x;
    // zwei, drei Tonflächen statt Verlauf: oben das Himmelslicht, unten der Feuerschein
    float oben = smoothstep( -0.12, 0.3, vQ.y + ( w - 0.5 ) * 1.2 );
    vec3 c = ${F.rauch} * mix( 0.62, 1.35, oben );
    c = mix( c, c * vec3( 1.5, 1.6, 2.0 ) + vec3( 0.012, 0.015, 0.028 ), smoothstep( 2.0, 14.0, hoch ) );
    float nahFeuer = uFeuer * ( 1.0 - smoothstep( 0.3, 5.5, hoch ) ), unten = smoothstep( 0.55, -0.55, vQ.y + ( w - 0.5 ) * 1.3 );
    c = mix( c, vec3( 0.11, 0.05, 0.028 ), nahFeuer * 0.75 );
    c += ${F.aussen} * nahFeuer * unten * 0.9;
    c = mix( c, vec3( 0.66, 0.68, 0.74 ) * mix( 0.78, 1.18, oben ), dampf );
    float a = form * smoothstep( 0.0, 0.4, vD.x ) * smoothstep( 0.0, 0.07, alter ) * mix( 0.93, 0.5, smoothstep( 3.0, 22.0, hoch ) ) * mix( 1.0, 0.6, dampf );
    gl_FragColor = vec4( c, 1.0 );
    ${ENDE}
    gl_FragColor = vec4( gl_FragColor.rgb * a, a );
  }`;

// ---- Glut am Ansatz (rissige Kruste) und Feuerschein auf dem Boden mit wandernden Schatten
const BODEN_V = 'varying vec2 vQ; void main() { vQ = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }';
const GLUT_F = `
  uniform float uZeit, uStark; varying vec2 vQ;
  ${RAUSCHEN}
  void main() {
    float d = length( vQ ), k = n( vQ * 5.0 + 7.0 ) * 0.65 + n( vQ * 11.0 ) * 0.35, puls = n( vQ * 3.0 + vec2( uZeit * 0.9, - uZeit * 0.6 ) );
    float a = ( 1.0 - smoothstep( 0.6, 1.0, d + ( k - 0.5 ) * 0.5 ) ) * min( uStark * 8.0, 1.0 );
    if ( a <= 0.01 ) discard;
    float riss = 1.0 - smoothstep( 0.02, 0.13, abs( k - 0.5 ) );
    vec3 c = mix( ${F.glut} * 0.35, ${F.aussen}, puls * 0.8 ) + ${F.innen} * riss * ( 0.5 + puls ) * 1.4;
    gl_FragColor = vec4( c, 1.0 );
    ${ENDE}
    gl_FragColor = vec4( gl_FragColor.rgb * a, a );
  }`;
const SCHEIN_F = `
  uniform float uZeit, uStark; varying vec2 vQ;
  ${RAUSCHEN}
  void main() {
    float d = length( vQ ), w = atan( vQ.y, vQ.x );
    float zunge = n( vec2( w * 2.6 + uZeit * 0.7, uZeit * 2.3 ) ) * 0.6 + n( vec2( w * 6.0 - uZeit * 1.9, d * 3.0 ) ) * 0.4;
    float a = pow( max( 1.0 - d * ( 1.12 - 0.32 * zunge ), 0.0 ), 2.0 ) * uStark;
    gl_FragColor = vec4( ${F.haupt}, 1.0 );
    ${ENDE}
    gl_FragColor = vec4( gl_FragColor.rgb * a * 0.55, 0.0 );
  }`;

function instanzen(basis, n, felder, vs, fs, uniforms, ordnung) {
  const g = new THREE.InstancedBufferGeometry();
  g.index = basis.index; g.setAttribute('position', basis.attributes.position); g.setAttribute('uv', basis.attributes.uv);
  const A = {};
  for (const [name, k] of felder) { A[name] = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k).setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, A[name]); }
  g.instanceCount = 0;
  const netz = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: fs, ...vormalen }));
  netz.frustumCulled = false; netz.renderOrder = ordnung;
  return { g, A, netz };
}

export class Feuer {
  constructor(scene, { orte = [{ x: 0, y: 0, z: 0, r: 0.6 }], stufe = 'mittel', boden = null, staerke = 0.6 } = {}) {
    this.scene = scene; this.orte = orte.map((o) => ({ r: 0.5, ab: 0, ...o }));
    this.stufe = stufe; this.ziel = this.s = staerke; this.zeit = 0;
    this.wind = new THREE.Vector2(0.35, 0.1);
    const g = this.gruppe = new THREE.Group(); g.name = 'feuer'; scene.add(g);
    this.uZeit = { value: 0 }; this.uFeuer = { value: 1 };

    const rohr = new THREE.CylinderGeometry(1, 1, 1, 14, 16, true);   // nur uv und Index zählen, die Form macht der Shader
    this.flamme = instanzen(rohr, N_FLAMME, [['aOrt', 4], ['aForm', 4], ['aBieg', 2]], FLAMME_V, FLAMME_F, { uZeit: this.uZeit }, 8);
    this.flamme.netz.material.side = THREE.FrontSide;
    const karte = new THREE.PlaneGeometry(2, 2);
    this.funke = instanzen(karte, N_FUNKE, [['aP', 4], ['aV', 4]], FUNKE_V, FUNKE_F, {}, 9);
    this.funke.netz.material.side = THREE.DoubleSide;
    this.rauch = instanzen(karte, N_RAUCH, [['aP', 4], ['aD', 4]], RAUCH_V, RAUCH_F, { uZeit: this.uZeit, uFeuer: this.uFeuer }, 4);
    g.add(this.rauch.netz, this.flamme.netz, this.funke.netz);

    const scheibe = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
    const flach = (fs, ordnung) => { const m = new THREE.Mesh(scheibe, new THREE.ShaderMaterial({ uniforms: { uZeit: this.uZeit, uStark: { value: 0 } }, vertexShader: BODEN_V, fragmentShader: fs, ...vormalen })); m.renderOrder = ordnung; g.add(m); return m; };
    this.glut = this.orte.map((o) => { const m = flach(GLUT_F, 3); m.position.set(o.x, o.y + 0.02, o.z); m.scale.setScalar(o.r * 1.1); return m; });
    const c = this.mitte = new THREE.Vector3();
    for (const o of this.orte) c.add(o); c.divideScalar(this.orte.length);
    this.schein = flach(SCHEIN_F, 2); this.schein.position.set(c.x, (boden ?? c.y) + 0.05, c.z);
    this.licht = new THREE.PointLight(FEUERFARBEN.haupt, 0, 10, 1.6); g.add(this.licht);

    this.zungen = []; this.funken = []; this.ballen = [];
    this.schub = zz(2, 5); this.schubAn = 0; this.rest = { funke: 0, rauch: 0, asche: 0 };
    this.dampfJetzt = 0; this.nachT = this.nach = 0;   // steam per call of dampfen, and the afterglow of a fire put out
    this.zahl = 0; partikelTopf(() => this.zahl);
    this.flimmer = new THREE.Vector4();
    this._p = new THREE.Vector3();
  }

  setStaerke(s) { this.ziel = Math.max(0, Math.min(1, s)); }

  // water on the hot metal: menge 0..1, call every frame while it hisses
  dampfen(menge) { this.dampfJetzt = Math.max(this.dampfJetzt, Math.min(1, menge)); }
  // just put out: embers glow and the last steam rises for `sekunden`
  glimmen(sekunden = 12) { this.nachT = this.nach = sekunden; }

  weg() {
    this.scene.remove(this.gruppe); this.licht.visible = false; this.zahl = 0;
    this.gruppe.traverse((o) => { if (o.material) o.material.dispose(); if (o.geometry) o.geometry.dispose(); });
  }

  // Ein Ansatzpunkt, der bei der jetzigen Stärke brennt, mit seinem Anteil 0..1 (blendet ein)
  _brennt() {
    return this.orte.map((o) => ({ o, an: o.ab > 0 ? Math.max(0, Math.min(1, (this.s - o.ab) / 0.12)) : Math.min(1, this.s * 12) })).filter((e) => e.an > 0);
  }

  // Eine Zunge lebt eigene 0,4 bis 0,8 s (kleine 0,15 bis 0,3 s), danach entsteht an ihrem Platz eine neue: nie im Takt
  _zungen(dt, orte, Q) {
    const s = this.s, gross = 0.5 + 1.35 * s;
    const soll = [];
    for (const { o, an } of orte) {
      const haupt = Math.max(1, Math.round((2 + 3 * s) * Q.flammen)), neben = Math.round((2 + 6 * s) * Q.flammen);
      for (let i = 0; i < haupt; i++) soll.push({ o, an, art: 0, i, n: haupt });
      for (let i = 0; i < neben; i++) soll.push({ o, an, art: 1, i, n: neben });
      if (this.schubAn > 0) soll.push({ o, an, art: 2, i: 0, n: 1 });
    }
    const L = this.zungen; L.length = Math.min(L.length, N_FLAMME);
    let k = 0;
    const { aOrt, aForm, aBieg } = this.flamme.A;
    for (let j = 0; j < soll.length && k < N_FLAMME; j++) {
      const w = soll[j]; let z = L[j];
      if (!z || z.t >= z.dauer || z.o !== w.o || z.art !== w.art) {
        const neu = !z || z.o !== w.o;
        const a = (w.i / w.n) * 6.283 + zz(-0.6, 0.6), ab = w.art === 1 ? zz(0.65, 1.15) : zz(0, 0.5);
        z = L[j] = { o: w.o, art: w.art, t: 0, dauer: w.art === 1 ? zz(0.3, 0.65) : zz(0.6, 1.2), saat: Math.random(),
          dx: Math.cos(a) * ab * 0.9, dz: Math.sin(a) * ab, h: w.art === 2 ? zz(1.3, 1.6) : w.art === 1 ? zz(0.28, 0.6) : zz(0.7, 1.15),
          bx: 0, bz: 0, zx: zz(-0.25, 0.25), zy: zz(-0.25, 0.25), wechsel: zz(0.3, 0.6), ab: false };
        if (neu) z.t = Math.random() * z.dauer;
      }
      z.t += dt; z.wechsel -= dt;
      if (z.wechsel <= 0) { z.wechsel = zz(0.3, 0.6); z.zx = zz(-0.3, 0.3); z.zy = zz(-0.3, 0.3); }
      const zieh = Math.min(1, dt * 5); z.bx += (z.zx - z.bx) * zieh; z.bz += (z.zy - z.bz) * zieh;
      const t = Math.min(1, z.t / z.dauer);
      const h = z.h * gross * w.an * Math.min(1, 0.25 + s * 3) * weich(Math.min(1, t / 0.45)) * (1 + 0.18 * t);
      const breit = z.o.r * (z.art === 1 ? 0.42 : 0.95) * (0.45 + 0.55 * s + 0.2) * w.an * (1 - 0.55 * weich(Math.max(0, (t - 0.5) / 0.5)));
      const x = z.o.x + z.dx * z.o.r, y = z.o.y, zp = z.o.z + z.dz * z.o.r;
      const schlag = z.art === 1 ? 1.5 : 1;
      aOrt.setXYZW(k, x, y, zp, z.saat); aForm.setXYZW(k, h, breit, t, 1);
      aBieg.setXY(k, z.bx + this.wind.x * 0.45 * schlag - z.dx * 0.12, z.bz + this.wind.y * 0.45 * schlag - z.dz * 0.12);
      k++;
      // die Spitze löst sich und vergeht für sich (0,15 bis 0,35 s)
      if (!z.ab && z.art !== 1 && t > 0.6 && k < N_FLAMME) {
        z.ab = true;
        this.ballen.push({ x: x + this.wind.x * h * 0.4 + z.bx * h * 0.6, y: y + h * 0.82, z: zp + this.wind.y * h * 0.4 + z.bz * h * 0.6, h: h * 0.28, b: breit * 0.3, t: 0, dauer: zz(0.15, 0.35), saat: Math.random() });
      }
    }
    for (let i = this.ballen.length - 1; i >= 0; i--) {
      const b = this.ballen[i]; b.t += dt;
      if (b.t >= b.dauer) { this.ballen.splice(i, 1); continue; }
      if (k >= N_FLAMME) continue;
      const t = b.t / b.dauer; b.y += dt * 2.4; b.x += this.wind.x * dt * 2; b.z += this.wind.y * dt * 2;
      aOrt.setXYZW(k, b.x, b.y, b.z, b.saat); aForm.setXYZW(k, b.h * (1 - 0.3 * t), b.b * (1 - 0.6 * t), 0.45 + 0.55 * t, 1); aBieg.setXY(k, this.wind.x, this.wind.y); k++;
    }
    this.flamme.g.instanceCount = k;
    aOrt.needsUpdate = aForm.needsUpdate = aBieg.needsUpdate = true;
  }

  _neu(art, dt, proSekunde) {
    this.rest[art] += proSekunde * dt;
    const n = Math.floor(this.rest[art]); this.rest[art] -= n;
    return n > 0 ? erlaubt(n, PRIO.zerstoerung) : 0;
  }

  _funkenUndRauch(dt, orte, Q) {
    const s = this.s, wahl = () => orte[Math.floor(Math.random() * orte.length)].o;
    const F_ = this.funken;
    if (orte.length) {
      for (let k = this._neu('funke', dt, (3 + 34 * s) * Q.funken * (this.schubAn > 0 ? 2 : 1)); k > 0 && F_.length < N_FUNKE; k--) {
        const o = wahl(), brocken = Math.random() < 0.08, d = zz(0.5, 2);
        F_.push({ x: o.x + zz(-1, 1) * o.r * 0.6, y: o.y + zz(0.1, 0.6), z: o.z + zz(-1, 1) * o.r * 0.6, vx: zz(-0.5, 0.5), vy: zz(1.2, 2.6) * (0.6 + s), vz: zz(-0.5, 0.5),
          g: (brocken ? zz(0.04, 0.06) : zz(0.014, 0.028)) * (0.8 + 0.3 * s), t: d, d, dreh: zz(0, 6.28), asche: false });
      }
      for (let k = this._neu('asche', dt, 5 * s * Q.funken); k > 0 && F_.length < N_FUNKE; k--) {
        const o = wahl(), d = zz(2, 4);
        F_.push({ x: o.x + zz(-1, 1) * o.r, y: o.y + zz(0.5, 1.5), z: o.z + zz(-1, 1) * o.r, vx: zz(-0.3, 0.3), vy: zz(0.6, 1.3), vz: zz(-0.3, 0.3), g: -zz(0.015, 0.035), t: d, d, dreh: zz(0, 6.28), asche: true });
      }
    }
    const { aP, aV } = this.funke.A; let n = 0;
    for (let i = F_.length - 1; i >= 0; i--) {
      const p = F_[i]; p.t -= dt;
      if (p.t <= 0) { F_.splice(i, 1); continue; }
      p.dreh += dt * 7;
      p.vx += (Math.cos(p.dreh) * 2.2 + this.wind.x * 1.5 - p.vx * 0.8) * dt; p.vz += (Math.sin(p.dreh) * 2.2 + this.wind.y * 1.5 - p.vz * 0.8) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const l = p.t / p.d;
      aP.setXYZW(n, p.x, p.y, p.z, p.g); aV.setXYZW(n, p.vx, p.vy, p.vz, l); n++;
    }
    this.funke.g.instanceCount = n; aP.needsUpdate = aV.needsUpdate = true;

    // Rauch: wenige große Ballen, lange Lebensdauer, damit die Säule über die Dächer steht. Niedrige Stufen: weniger und größer.
    const R = this.rauchListe || (this.rauchListe = []);
    if (orte.length) {
      for (let k = this._neu('rauch', dt, (1.5 + 6 * s) * Q.rauch); k > 0 && R.length < N_RAUCH; k--) {
        const o = wahl(), d = zz(4, 6) + 4 * s;
        R.push({ x: o.x + zz(-1, 1) * o.r * 0.4, y: o.y + 0.5 + 1.1 * s + zz(-0.2, 0.3), z: o.z + zz(-1, 1) * o.r * 0.4, y0: o.y, vx: zz(-0.25, 0.25), vy: (1.1 + 2.1 * s) * zz(0.85, 1.15), vz: zz(-0.25, 0.25),
          g: (0.2 + 0.5 * s) / Math.sqrt(Q.rauch) * zz(0.8, 1.2), wachs: (0.14 + 0.28 * s) * zz(0.7, 1.3), t: d, d, dreh: zz(0, 6.28), rot: zz(-0.5, 0.5), saat: Math.random() });
      }
    }
    const rest = this.nachT > 0 ? this.nach / this.nachT : 0, dampf = Math.max(this.dampfJetzt, rest * 0.55);
    if (dampf > 0) for (let k = this._neu('dampf', dt, 16 * dampf * Q.rauch); k > 0 && R.length < N_RAUCH; k--) {
      const o = this.orte[Math.floor(Math.random() * Math.min(2, this.orte.length))], d = zz(0.9, 1.8);
      R.push({ x: o.x + zz(-1, 1) * o.r * 0.7, y: o.y + zz(0, 0.3), z: o.z + zz(-1, 1) * o.r * 0.7, y0: o.y, vx: zz(-0.3, 0.3), vy: zz(0.7, 1.5), vz: zz(-0.3, 0.3),
        g: zz(0.12, 0.24), wachs: zz(0.3, 0.55), t: d, d, dreh: zz(0, 6.28), rot: zz(-0.9, 0.9), saat: -0.01 - Math.random() * 0.99 });
    }
    this.dampfJetzt = 0;
    const rp = this.rauch.A.aP, rd = this.rauch.A.aD; n = 0;
    for (let i = R.length - 1; i >= 0; i--) { R[i].t -= dt; if (R[i].t <= 0) R.splice(i, 1); }
    R.sort((a, b) => b.y - a.y);   // oben zuerst, die dichten Ballen am Feuer liegen davor
    for (const p of R) {
      const hoch = p.y - p.y0;
      p.vx += (this.wind.x * (0.6 + hoch * 0.12) - p.vx) * dt * 0.35; p.vz += (this.wind.y * (0.6 + hoch * 0.12) - p.vz) * dt * 0.35;
      p.x += p.vx * dt; p.y += p.vy * dt * (1 - Math.min(0.5, hoch / 50)); p.z += p.vz * dt; p.g += p.wachs * dt; p.dreh += p.rot * dt;
      rp.setXYZW(n, p.x, p.y, p.z, p.g); rd.setXYZW(n, p.t / p.d, p.dreh, p.saat, hoch); n++;
    }
    this.rauch.g.instanceCount = n; rp.needsUpdate = rd.needsUpdate = true;
    this.zahl = F_.length + n;
  }

  schritt(dt, kamera, wirkung) {
    this.zeit += dt; this.uZeit.value = this.zeit;
    this.s += (this.ziel - this.s) * Math.min(1, dt * 2.5); if (this.s < 0.003) this.s = 0;
    const s = this.s, Q = FEUERSTUFEN[this.stufe] || FEUERSTUFEN.mittel, t = this.zeit;
    this.uFeuer.value = Math.min(1, s * 2.5);
    // Windböen und alle 2 bis 5 s ein größerer Flammenschub
    this.wind.set(0.28 + 0.3 * Math.sin(t * 0.37) * Math.sin(t * 0.91 + 2), 0.1 + 0.18 * Math.sin(t * 0.53 + 1));
    this.schubAn -= dt; this.schub -= dt;
    if (this.schub <= 0 && s > 0.3) { this.schub = zz(2, 5); this.schubAn = zz(0.4, 0.8); }
    const orte = s > 0 ? this._brennt() : [];
    this._zungen(dt, orte, Q);
    this._funkenUndRauch(dt, orte, Q);

    const flacker = 0.82 + 0.1 * Math.sin(t * 11.3) * Math.sin(t * 4.7 + 1) + 0.08 * Math.sin(t * 23.1 + 2) + (this.schubAn > 0 ? 0.15 : 0);
    this.nach = Math.max(0, this.nach - dt); const glimmt = this.nachT > 0 ? this.nach / this.nachT : 0;
    this.orte.forEach((o, i) => { const e = orte.find((x) => x.o === o), stark = Math.max(e ? e.an * s : 0, i === 0 ? glimmt * 0.06 : 0); this.glut[i].visible = stark > 0; if (stark > 0) this.glut[i].material.uniforms.uStark.value = stark; });
    this.schein.visible = s > 0; this.schein.scale.setScalar(1.5 + 5 * s); this.schein.material.uniforms.uStark.value = Math.min(1, 0.25 + s) * flacker * (s > 0 ? Math.min(1, s * 6) : 0);
    this.licht.visible = Q.licht && s > 0;
    this.licht.intensity = (4 + 38 * s) * flacker * Math.min(1, s * 6); this.licht.distance = 6 + 12 * s;
    // das Licht wandert mit den Flammen: so bewegen sich die Schattenseiten
    this.licht.position.set(this.mitte.x + 0.25 * Math.sin(t * 7.1) * Math.sin(t * 2.3), this.mitte.y + 0.6 + 1.2 * s + 0.15 * Math.sin(t * 9.7), this.mitte.z + 0.25 * Math.sin(t * 5.9 + 3));

    if (wirkung) {
      // bild.js nimmt den Wert je Bild und leert ihn: ein zweites, erloschenes Feuer überschreibt nichts
      if (Q.flimmern && kamera && s > 0.05) {
        const p = this._p.copy(this.mitte); p.y += 1 + 2 * s;
        const weit = p.distanceTo(kamera.position); p.project(kamera);
        if (p.z < 1 && weit < 45) wirkung.hitze = this.flimmer.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5, Math.min(0.5, (0.5 + 1.3 * s) / Math.max(1, weit) * 0.8), Math.min(1, s * 1.5) * (1 - weit / 45));
      }
    }
  }
}

// ?feuer=0.8: das Testobjekt (ein schlichter Wagenkasten) vor dem Spieler mit dem Feuer darauf. Tasten 1-3 gibt es im Spiel
// schon; die Stärke setzt man in der Konsole mit __spiel.feuerprobe.setStaerke(x) oder ?feuer=x.
export function feuerProbe(scene, spieler, { stufe, staerke }) {
  const k = spieler.k, g = spieler.gier, vx = -Math.sin(g), vz = -Math.cos(g), x = k.x + vx * 7, z = k.z + vz * 7;
  const kasten = new THREE.Group(); kasten.position.set(x, k.y, z); kasten.rotation.y = g - Math.PI / 2 - 0.95; scene.add(kasten);
  const teil = (b, h, t, px, py, pz, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, metalness: 0.3 })); m.position.set(px, py, pz); m.castShadow = true; kasten.add(m); };
  teil(3.6, 0.6, 1.7, 0, 0.6, 0, 0x7a1f1a); teil(1.7, 0.6, 1.6, -0.45, 1.2, 0, 0x5c1713);
  for (const px of [-1.15, 1.15]) for (const pz of [-0.82, 0.82]) teil(0.62, 0.62, 0.24, px, 0.31, pz, 0x17151a);
  kasten.updateMatrixWorld(true);
  const ort = (px, py, pz, r, ab) => ({ ...kasten.localToWorld(new THREE.Vector3(px, py, pz)), r, ab });
  return new Feuer(scene, { stufe, staerke, boden: k.y, orte: [ort(1.25, 0.9, 0, 0.6, 0), ort(1.55, 0.9, 0.5, 0.3, 0.4), ort(0.5, 0.95, -0.35, 0.4, 0.75)] });
}
