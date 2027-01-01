// Overwatch-artige Explosion: ein gestufter Feuerball aus Wolkenballen (hell im Kern, orange, rote Kante – wie gemalt),
// der aufbläht, nach oben zieht, zu Rauch dunkelt und in groben Flocken zerfällt, mit Tuscherand, einem gezeichneten
// Zackenstern im ersten Augenblick und einer zackigen Druckwelle am Boden.
import * as THREE from 'three';
import { comicBlitz } from './schuss.js';

const N = 6, BALLEN = 7, DAUER = 0.75;

const BALL_V = `
  varying vec3 vN; varying vec3 vV; varying vec3 vP;
  void main() {
    vec4 wp = modelMatrix * vec4( position, 1.0 );
    vN = normalize( mat3( modelMatrix ) * normal ); vV = cameraPosition - wp.xyz; vP = position;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`;
const BALL_F = `
  uniform float uT;
  varying vec3 vN; varying vec3 vV; varying vec3 vP;
  float h( vec3 p ) { return fract( sin( dot( p, vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 ); }
  void main() {
    if ( h( floor( vP * 5.0 ) ) < ( uT - 0.55 ) * 2.4 ) discard;   // zerfällt in Flocken
    float f = dot( normalize( vN ), normalize( vV ) );
    float heiss = f * ( 1.0 - uT * 0.95 ) + 0.3 * ( 1.0 - uT );
    vec3 c = heiss > 0.78 ? vec3( 1.0, 0.96, 0.75 ) : heiss > 0.52 ? vec3( 1.0, 0.7, 0.18 ) : heiss > 0.3 ? vec3( 0.96, 0.36, 0.08 ) : vec3( 0.42, 0.13, 0.07 );
    c = mix( c, vec3( 0.16, 0.14, 0.13 ), smoothstep( 0.45, 0.9, uT ) );
    c *= 1.7 - 1.2 * uT;
    if ( f < 0.34 ) c = vec3( 0.07, 0.025, 0.1 );   // Tuscherand um jeden Ballen
    gl_FragColor = vec4( c, 1.0 );
  }`;

export class Knallbild {
  constructor(scene) {
    const geo = new THREE.IcosahedronGeometry(1, 2);
    const ringGeo = new THREE.RingGeometry(0.8, 1, 40).rotateX(-Math.PI / 2), R = ringGeo.attributes.position;
    for (let i = 0; i < R.count; i++) { const j = i % 41 % 40, f = j % 2 ? 1 : 1.16 + 0.12 * (j % 3); R.setXYZ(i, R.getX(i) * f, 0, R.getZ(i) * f); }   // gezackter Rand
    const stern = comicBlitz(13, 233);
    this.knalle = [];
    for (let i = 0; i < N; i++) {
      const g = new THREE.Group(); g.visible = false; scene.add(g);
      const mat = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 } }, vertexShader: BALL_V, fragmentShader: BALL_F });
      const ballen = [];
      for (let k = 0; k < BALLEN; k++) { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; g.add(m); ballen.push({ m, o: new THREE.Vector3(), r: 1 }); }
      const welle = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      welle.frustumCulled = false; scene.add(welle); welle.visible = false;
      const zack = new THREE.Sprite(new THREE.SpriteMaterial({ map: stern, transparent: true, depthWrite: false, toneMapped: false })); zack.visible = false; zack.renderOrder = 6; scene.add(zack);
      this.knalle.push({ g, mat, ballen, welle, zack, t: 1, gross: 1, boden: 0 });
    }
    this.n = 0;
    // one flash of light for the newest blast (Justin, 10 Dec: cooler explosions) – it lights the street around it
    this.licht = new THREE.PointLight(0xffa04a, 0, 30, 1.6); this.licht.visible = false; scene.add(this.licht); this.lichtK = null;
  }

  // dauer: a big blast (the pressure tank) takes longer to burn out
  zeige(x, y, z, gross, dauer = DAUER) {
    const K = this.knalle[this.n]; this.n = (this.n + 1) % N;
    K.t = 0; K.gross = gross; K.dauer = dauer; K.g.position.set(x, y, z); K.g.visible = true;
    for (const [k, b] of K.ballen.entries()) {
      const a = Math.random() * Math.PI * 2, e = k === 0 ? 0 : 0.35 + Math.random() * 0.5;
      b.o.set(Math.cos(a) * e, (k === 0 ? 0.1 : Math.random() * 0.7 - 0.1), Math.sin(a) * e).multiplyScalar(gross);
      b.r = (k === 0 ? 0.85 : 0.45 + Math.random() * 0.35) * gross;
    }
    K.welle.position.set(x, Math.max(0.05, y - 0.7), z); K.welle.visible = y < 3;
    K.zack.position.set(x, y + 0.2 * gross, z); K.zack.material.rotation = Math.random() * 6.28; K.zack.visible = true;
    this.licht.position.set(x, y + 1.2, z); this.licht.distance = 18 + 14 * gross; this.lichtK = K;
  }

  schritt(dt) {
    for (const K of this.knalle) {
      if (K.t >= 1) continue;
      K.t = Math.min(1, K.t + dt / (K.dauer || DAUER));
      const t = K.t, auf = 1 - Math.pow(1 - Math.min(1, t / 0.18), 3), s = auf * (1 + t * 0.35);
      K.mat.uniforms.uT.value = t;
      // the balls rise into a mushroom: the core climbs fastest, the outer ones spread and lag
      for (const [k, b] of K.ballen.entries()) { b.m.position.copy(b.o).multiplyScalar(0.6 + 0.6 * auf); b.m.position.y += t * t * (k === 0 ? 2.6 : 1.5) * K.gross; b.m.scale.setScalar(b.r * s * (k === 0 ? 1 + t * 0.4 : 1)); }
      if (K === this.lichtK) { const f = Math.max(0, 1 - t / 0.45); this.licht.intensity = 90 * K.gross * f * f; this.licht.visible = f > 0; }
      const w = Math.min(1, t / 0.4);
      K.welle.scale.setScalar(0.5 + w * 3.2 * K.gross); K.welle.material.opacity = (1 - w) * 0.8;
      // der Stern steht zwei, drei Bilder lang hart da und ist dann weg (kein Ausblenden)
      K.zack.visible = t < 0.16; K.zack.scale.setScalar((5 + t * 14) * K.gross);
      if (t >= 1) { K.g.visible = false; K.welle.visible = false; }
    }
  }
}
