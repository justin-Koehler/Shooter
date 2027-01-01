// Rauch, Staub und Feuer als gezeichnete Wolken (Wulstrand, Tuschelinie, harte Farbflächen): Explosionen, brennende Roboter, Staub beim Stampfen.
import * as THREE from 'three';
import { PRIO, erlaubt, partikelTopf } from './partikel.js';

const V = `
attribute vec4 aP; attribute vec4 aD; attribute vec3 aF;
varying vec2 vQ; varying vec4 vD; varying vec3 vF; varying float vNah;
void main() {
  vQ = position.xy; vD = aD; vF = aF;
  vec4 mv = viewMatrix * vec4( aP.xyz, 1.0 );
  float c = cos( aD.z ), s = sin( aD.z );
  vec2 q = vec2( c * position.x - s * position.y, s * position.x + c * position.y ) * aP.w;
  mv.xy += q;
  vNah = smoothstep( 0.4, 2.5, - mv.z );
  gl_Position = projectionMatrix * mv;
}`;
const F = `
uniform float uZeit; uniform vec3 uLicht; uniform float uFeuer;
varying vec2 vQ; varying vec4 vD; varying vec3 vF; varying float vNah;
float h( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float n( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h( i ), h( i + vec2( 1, 0 ) ), f.x ), mix( h( i + vec2( 0, 1 ) ), h( i + vec2( 1, 1 ) ), f.x ), f.y ); }
float fbm( vec2 p ) { float a = 0.0, w = 0.5; for ( int i = 0; i < 4; i++ ) { a += w * n( p ); p *= 2.03; w *= 0.5; } return a; }
void main() {
  float d = length( vQ );
  if ( d > 1.0 || vD.x <= 0.0 ) discard;
  float alter = 1.0 - vD.x;
  vec2 p = vQ * 1.6 + vD.w * 17.0 + vec2( 0.0, - uZeit * 0.25 );
  float w = fbm( p + fbm( p * 0.7 + alter ) );
  // Rand aus Wülsten: die Wolke ist eine Form mit Umriss, kein weicher Fleck
  float wulst = sqrt( abs( sin( atan( vQ.y, vQ.x ) * 3.0 + vD.w * 20.0 ) ) );
  float rand = d / ( 0.68 + 0.24 * wulst + ( w - 0.5 ) * 0.5 );
  if ( rand > 1.0 ) discard;
  if ( n( p * 2.2 ) < ( alter - 0.55 ) * 2.0 ) discard;   // alt: zerfällt in Fetzen
  if ( uFeuer > 0.5 ) {
    // Feuer: drei harte Flächen, kühlt mit dem Alter von gelb über orange zu dunkelrot
    float heiss = clamp( vD.x * 1.4 - rand * 0.7 + ( w - 0.5 ) * 0.8, 0.0, 1.0 );
    vec3 c = heiss > 0.55 ? vec3( 1.0, 0.75, 0.22 ) : heiss > 0.24 ? vec3( 1.0, 0.2, 0.01 ) : vec3( 0.28, 0.015, 0.005 );
    gl_FragColor = vec4( c * vF * 1.5 * smoothstep( 0.0, 0.25, vD.x ) * vNah, 1.0 );
  } else {
    float a = min( 1.0, vD.y * 0.9 ) * smoothstep( 0.0, 0.25, vD.x ) * vNah;
    float l = vQ.y * 0.7 - vQ.x * 0.35 + ( w - 0.5 ) * 1.4;
    vec3 grund = pow( vF, vec3( 1.35 ) ) * uLicht + vec3( 0.025, 0.012, 0.055 );   // violette Schatten, auch im dunklen Rauch
    vec3 c = grund * ( l > 0.2 ? 1.55 : l > -0.25 ? 1.0 : 0.62 );
    vec2 r = mat2( 0.7071, -0.7071, 0.7071, 0.7071 ) * gl_FragCoord.xy / 5.0;
    if ( l < -0.05 && length( fract( r ) - 0.5 ) < 0.28 ) c *= 0.6;   // Raster im Schatten
    if ( rand > 0.92 ) c = vec3( 0.03, 0.012, 0.06 );
    if ( vD.x > 0.72 && l < 0.0 ) c += vec3( 0.9, 0.26, 0.04 ) * smoothstep( 0.72, 1.0, vD.x );   // Glut von unten, solange er jung ist
    gl_FragColor = vec4( c, a );
  }
}`;

class Topf {
  constructor(scene, n, feuer) {
    this.n = n; this.naechster = 0;
    this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.g = new Float32Array(n); this.wachs = new Float32Array(n);
    this.leben = new Float32Array(n); this.dauer = new Float32Array(n); this.dreh = new Float32Array(n); this.auf = new Float32Array(n); this.dicht = new Float32Array(n);
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    this.aP = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aD = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aF = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aP', this.aP); geo.setAttribute('aD', this.aD); geo.setAttribute('aF', this.aF);
    geo.instanceCount = n;
    this.u = { uZeit: { value: 0 }, uLicht: { value: new THREE.Color(1, 1, 1) }, uFeuer: { value: feuer ? 1 : 0 } };
    this.netz = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false,
      blending: feuer ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false }));
    this.netz.frustumCulled = false; this.netz.renderOrder = feuer ? 8 : 4;
    scene.add(this.netz);
    this.aktiv = 0; this.zahl = 0;
    partikelTopf(() => this.zahl);
  }
  neu(x, y, z, vx, vy, vz, groesse, wachs, dauer, auf, farbe, dicht) {
    const i = this.naechster; this.naechster = (i + 1) % this.n;
    this.p[i * 3] = x; this.p[i * 3 + 1] = y; this.p[i * 3 + 2] = z;
    this.v[i * 3] = vx; this.v[i * 3 + 1] = vy; this.v[i * 3 + 2] = vz;
    this.g[i] = groesse; this.wachs[i] = wachs; this.leben[i] = 1; this.dauer[i] = dauer; this.auf[i] = auf; this.dicht[i] = dicht;
    this.dreh[i] = Math.random() * 6.28;
    this.aD.setW(i, Math.random());
    this.aF.setXYZ(i, farbe[0], farbe[1], farbe[2]);
    this.aktiv = 2;
  }
  schritt(dt, zeit) {
    this.u.uZeit.value = zeit; this.netz.material.visible = this.aktiv > 0;
    if (!this.aktiv) return;
    let lebt = 0;
    const zug = Math.exp(-1.6 * dt);
    for (let i = 0; i < this.n; i++) {
      if (this.leben[i] <= 0) { if (this.aD.array[i * 4] !== 0) this.aD.array[i * 4] = 0; continue; }
      lebt++;
      this.leben[i] -= dt / this.dauer[i];
      const o = i * 3;
      this.v[o] *= zug; this.v[o + 2] *= zug; this.v[o + 1] = this.v[o + 1] * zug + this.auf[i] * dt;
      this.p[o] += this.v[o] * dt; this.p[o + 1] += this.v[o + 1] * dt; this.p[o + 2] += this.v[o + 2] * dt;
      if (this.p[o + 1] < 0.2) this.p[o + 1] = 0.2;
      this.g[i] += this.wachs[i] * dt;
      this.dreh[i] += dt * 0.3;
      this.aP.setXYZW(i, this.p[o], this.p[o + 1], this.p[o + 2], this.g[i]);
      this.aD.setXYZ(i, Math.max(0, this.leben[i]), this.dicht[i], this.dreh[i]);
    }
    this.aP.needsUpdate = this.aD.needsUpdate = this.aF.needsUpdate = true;
    this.zahl = lebt;
    if (!lebt) this.aktiv--;
  }
}

export class Rauch {
  constructor(scene, viele = 1) {
    this.rauch = new Topf(scene, Math.round(220 * viele) + 40, false);
    this.feuer = new Topf(scene, Math.round(120 * viele) + 30, true);
    this.zeit = 0;
  }
  // ein einzelner Puff: art 'rauch' | 'staub' | 'feuer'
  puff(x, y, z, groesse = 1, auf = 0.6, art = 'rauch') {
    if (!erlaubt(1, art === 'feuer' ? PRIO.zerstoerung : PRIO.staub)) return;
    const r = () => Math.random() - 0.5;
    if (art === 'feuer') this.feuer.neu(x, y, z, r() * 2, 1 + Math.random(), r() * 2, groesse * 0.6, groesse * 0.6, 0.45 + Math.random() * 0.3, 2, [1, 1, 1], 1);
    else if (art === 'staub') this.rauch.neu(x, y, z, r() * 3, 0.4, r() * 3, groesse, groesse * 1.2, 1.6 + Math.random(), 0.1, [0.55, 0.5, 0.45], 0.55);
    else this.rauch.neu(x, y, z, r() * 1.2, 0.8, r() * 1.2, groesse * 0.7, groesse * 0.9, 2.4 + Math.random() * 1.6, auf, [0.16, 0.15, 0.15], 0.8);
  }
  // Feuerball mit Rauchpilz
  explosion(x, y, z, gross = 1, hell = 1) {
    const s = Math.sqrt(gross), r = () => Math.random() - 0.5;
    for (let k = erlaubt(Math.round(7 * s + 3), PRIO.explosion); k > 0; k--) this.feuer.neu(x + r() * s, y + r() * s, z + r() * s, r() * 9 * s, (1 + Math.random() * 4) * s, r() * 9 * s, (0.9 + Math.random() * 0.8) * s, 2.2 * s, 0.35 + Math.random() * 0.4, 3, [hell, hell, hell], 1);
    for (let k = erlaubt(Math.round(9 * s + 3), PRIO.zerstoerung); k > 0; k--) this.rauch.neu(x + r() * s, y + r() * s * 0.5, z + r() * s, r() * 6 * s, (1 + Math.random() * 3) * s, r() * 6 * s, (1.0 + Math.random()) * s, 1.4 * s, 2.8 + Math.random() * 2.5, 0.9, [0.11, 0.1, 0.1], 0.9);
  }
  // Staubring am Boden (Stampfen, Landung)
  staub(x, z, radius = 6, innen = 1.5) {
    const n = erlaubt(14, PRIO.staub);
    for (let k = 0; k < n; k++) {
      const w = k / n * 6.283 + Math.random() * 0.3, v = radius * (1.4 + Math.random() * 0.6);
      this.rauch.neu(x + Math.sin(w) * innen, 0.4, z + Math.cos(w) * innen, Math.sin(w) * v, 0.6, Math.cos(w) * v, 1.1, 1.8, 1.4 + Math.random() * 0.8, 0.15, [0.5, 0.47, 0.43], 0.6);
    }
  }
  // Licht des Himmels: Rauch ist bei Nacht dunkler
  schritt(dt, licht) {
    this.zeit += dt;
    if (licht !== undefined) this.rauch.u.uLicht.value.setScalar(licht);
    this.rauch.schritt(dt, this.zeit); this.feuer.schritt(dt, this.zeit);
  }
}
