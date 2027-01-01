// Flak bursts drawn like the explosions (knallbild.js): a short white-orange flash, then a cluster of dark
// two-tone smoke puffs that hang in the sky, drift, and break into flakes. One instanced mesh for all of them.
import * as THREE from 'three';

const N = 180, DAUER = 2.6, BALLEN = 5;

const V = `
  attribute vec2 aLeben;
  varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec2 vL;
  void main() {
    vec4 wp = modelMatrix * instanceMatrix * vec4( position, 1.0 );
    vN = normalize( mat3( modelMatrix * instanceMatrix ) * normal ); vV = cameraPosition - wp.xyz; vP = position + aLeben.y * 17.0; vL = aLeben;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`;
const F = `
  uniform vec3 uRauch;
  varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec2 vL;
  float h( vec3 p ) { return fract( sin( dot( p, vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 ); }
  void main() {
    float t = vL.x;
    if ( t < 0.0 || h( floor( vP * 3.0 ) ) < ( t - 0.58 ) * 2.4 ) discard;
    vec3 n = normalize( vN );
    float f = dot( n, normalize( vV ) ), oben = n.y * 0.5 + 0.5, ohne = step( 1.5, vL.y );   // seed + 2: smoke only, no flash
    vec3 rauch = uRauch * ( oben > 0.52 ? 1.0 : 0.58 ) ; // two tones
    vec3 glut = f > 0.72 ? vec3( 1.0, 0.94, 0.72 ) : f > 0.42 ? vec3( 1.0, 0.62, 0.16 ) : vec3( 0.92, 0.3, 0.06 );
    vec3 c = mix( rauch, glut * 1.6, ( 1.0 - smoothstep( 0.025, 0.07, t ) ) * ( 1.0 - ohne ) );       // the flash: about a tenth of a second
    c += vec3( 1.0, 0.42, 0.1 ) * ( 1.0 - smoothstep( 0.05, 0.22, t ) ) * ( 1.0 - oben ) * 0.7 * ( 1.0 - ohne ); // lit from inside a moment longer
    if ( f < 0.34 && t < 0.58 ) c = uRauch * 0.12 + vec3( 0.012, 0.004, 0.03 );      // ink line around every puff
    gl_FragColor = vec4( c, 1.0 );
  }`;

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3();

export class Flakbild {
  // farbe: the smoke's colour (white for spray)
  constructor(scene, farbe = [0.34, 0.31, 0.3]) {
    this.leben = new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2);
    for (let i = 0; i < N; i++) this.leben.array[i * 2] = -1;
    const kugel = new THREE.IcosahedronGeometry(1, 1); kugel.setAttribute('aLeben', this.leben);
    this.stoff = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, uniforms: { uRauch: { value: new THREE.Color(...farbe) } } });
    this.netz = new THREE.InstancedMesh(kugel, this.stoff, N);
    this.netz.frustumCulled = false; this.netz.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    _m.makeScale(0, 0, 0); for (let i = 0; i < N; i++) this.netz.setMatrixAt(i, _m);
    scene.add(this.netz);
    this.ballen = []; this.frei = 0;
  }

  // a burst at p; gross scales it (a drone hit is bigger). blitz false: smoke only; n puffs; saeule: stacked upwards (a splash column)
  knall(p, gross = 1, { blitz = true, n = BALLEN, saeule = false, dauer = DAUER } = {}) {
    for (let k = 0; k < n; k++) {
      const i = this.frei; this.frei = (this.frei + 1) % N;
      const alt = this.ballen.findIndex((b) => b.i === i); if (alt >= 0) this.ballen.splice(alt, 1);
      const r = (k === 0 ? 2.6 : 1.5 + Math.random() * 0.8) * gross, a = Math.random() * 6.283, e = (Math.random() - 0.4) * 1.6;
      const o = k === 0 ? 0 : (saeule ? 0.5 : 1.9) * gross, hoch = saeule ? k * 1.5 * gross : e * gross;
      this.ballen.push({ i, x: p.x + Math.cos(a) * o, y: p.y + hoch, z: p.z + Math.sin(a) * o, r: saeule ? r * (1 - k * 0.08) : r, t: -k * (saeule ? 0.05 : 0.025), dauer: dauer * (0.8 + Math.random() * 0.4), steig: saeule ? 0 : 1 });
      this.leben.array[i * 2 + 1] = Math.random() + (blitz ? 0 : 2);
    }
  }

  schritt(dt) {
    this.netz.count = this.ballen.length ? N : 0; if (!this.ballen.length) return;
    const L = this.leben.array;
    for (let j = this.ballen.length - 1; j >= 0; j--) {
      const b = this.ballen[j]; b.t += dt;
      const t = b.t / b.dauer;
      if (t >= 1) { L[b.i * 2] = -1; this.netz.setMatrixAt(b.i, _m.makeScale(0, 0, 0)); this.ballen.splice(j, 1); continue; }
      L[b.i * 2] = Math.max(0, t);
      const r = b.r * (0.3 + 0.7 * Math.sqrt(Math.min(1, Math.max(0, t) * 5))) * (1 + 0.3 * t);
      _p.set(b.x + t * 2.5 * b.steig, b.y + t * 1.6 * b.steig - (1 - b.steig) * t * t * 3, b.z);   // smoke drifts and rises; spray falls back
      this.netz.setMatrixAt(b.i, _m.compose(_p, _q, _s.set(r, r * 0.9, r)));
    }
    this.netz.instanceMatrix.needsUpdate = true; this.leben.needsUpdate = true;
  }

  leeren() {
    for (const b of this.ballen) { this.leben.array[b.i * 2] = -1; this.netz.setMatrixAt(b.i, _m.makeScale(0, 0, 0)); }
    this.ballen.length = 0; this.netz.instanceMatrix.needsUpdate = true; this.leben.needsUpdate = true;
  }
}
