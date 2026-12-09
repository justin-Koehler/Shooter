// Draws lightning: every piece of a channel is a ribbon facing the camera, with a white-hot core
// and a violet glow around it (additive), joined without gaps. One mesh, many pieces, filled anew each frame.
import * as THREE from 'three';

const V = `
attribute vec3 aA; attribute vec3 aB; attribute float aBreit; attribute float aHell;
varying vec2 vQ; varying float vH;
void main() {
  vec3 a = ( modelMatrix * vec4( aA, 1.0 ) ).xyz, b = ( modelMatrix * vec4( aB, 1.0 ) ).xyz;
  vec3 achse = b - a;
  // a little past both ends, so the pieces join without gaps
  vec3 dir = achse / max( length( achse ), 1e-5 );
  vec3 mitte = mix( a, b, position.y );
  vec3 seite = normalize( cross( dir, cameraPosition - mitte ) );
  float weit = distance( cameraPosition, mitte );
  float br = max( aBreit, weit * 0.0016 ) * 4.0;   // the ribbon carries the glow: four times the core
  vec3 w = mitte + seite * position.x * br + dir * ( position.y * 2.0 - 1.0 ) * br * 0.35;
  vQ = vec2( position.x * 2.0, position.y ); vH = aHell;
  gl_Position = projectionMatrix * viewMatrix * vec4( w, 1.0 );
}`;
const F = `
uniform vec3 uFarbe;
varying vec2 vQ; varying float vH;
void main() {
  float q = abs( vQ.x );
  float kern = smoothstep( 0.26, 0.0, q );
  float glut = exp( -q * q * 5.0 ) * 0.55 + exp( -q * q * 28.0 ) * 0.8;
  vec3 c = ( vec3( 1.0, 0.97, 1.0 ) * kern * 3.2 + uFarbe * glut * 1.6 ) * vH;
  if ( max( c.r, max( c.g, c.b ) ) < 0.004 ) discard;
  gl_FragColor = vec4( c, 1.0 );
}`;

export class Blitzbild {
  constructor(n = 900, farbe = [0.55, 0.4, 1.0]) {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.A = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    this.B = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    this.Br = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
    this.H = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
    for (const a of [this.A, this.B, this.Br, this.H]) a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aA', this.A); g.setAttribute('aB', this.B); g.setAttribute('aBreit', this.Br); g.setAttribute('aHell', this.H);
    g.instanceCount = 0;
    this.netz = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { uFarbe: { value: new THREE.Color(farbe[0], farbe[1], farbe[2]) } }, vertexShader: V, fragmentShader: F,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, toneMapped: false,
    }));
    this.netz.frustumCulled = false; this.netz.renderOrder = 7;
    this.n = n; this.k = 0;
  }
  // a frame starts empty
  leeren() { this.k = 0; }
  // one polyline [{x,y,z}...]; breit in metres; hell 0..~2
  linie(pkte, breit, hell) {
    for (let i = 1; i < pkte.length && this.k < this.n; i++) {
      const a = pkte[i - 1], b = pkte[i], k = this.k++;
      this.A.setXYZ(k, a.x, a.y, a.z); this.B.setXYZ(k, b.x, b.y, b.z); this.Br.array[k] = breit; this.H.array[k] = hell;
    }
  }
  // the result of blitzPfad, all of it
  pfad(aeste, hell = 1, breitF = 1) { for (const a of aeste) this.linie(a.pkte, a.breit * breitF, a.hell * hell); }
  fertig() {
    this.netz.geometry.instanceCount = this.k;
    this.A.needsUpdate = this.B.needsUpdate = this.Br.needsUpdate = this.H.needsUpdate = true;
  }
}
