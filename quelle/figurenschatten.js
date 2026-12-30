// Shadow of one figure on flat ground, for places where the city's own shadow is drawn only once (brooklynlicht.js): the figure is
// drawn once per frame in black from the sun into a small picture, a patch of ground looks its place up in it. Soft further from
// the feet, darkest where they touch. One small picture of 512 x 512 per frame, only while the menu shows him.
import * as THREE from 'three';
export class Figurenschatten {
  constructor(gruppe, sonne, gross = 512) {
    this.sonne = sonne; this.ziel = new THREE.WebGLRenderTarget(gross, gross, { depthBuffer: false }); this.cam = new THREE.OrthographicCamera(-1.6, 1.6, 1.6, -1.6, 0.1, 20);
    this.schwarz = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false }); this.szene = new THREE.Scene(); this.szene.background = new THREE.Color(0); this.szene.overrideMaterial = this.schwarz; this.szene.matrixWorldAutoUpdate = false;
    const u = this.u = { uBild: { value: this.ziel.texture }, uM: { value: new THREE.Matrix4() }, uFuss: { value: new THREE.Vector3() }, uKraft: { value: 0.62 } };
    const m = this.netz = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: u,
      vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D uBild; uniform mat4 uM; uniform vec3 uFuss; uniform float uKraft; varying vec3 vW;
void main() { vec4 q = uM * vec4( vW, 1.0 ); vec2 p = q.xy * 0.5 + 0.5; float weg = length( vW.xz - uFuss.xz ), r = 0.0022 + 0.0042 * weg, s = 0.0;
  for ( int i = 0; i < 12; i ++ ) { float a = float( i ) * 2.4, l = sqrt( ( float( i ) + 0.5 ) / 12.0 ); s += texture2D( uBild, p + vec2( cos( a ), sin( a ) ) * l * r ).r; }
  s /= 12.0; if ( p.x < 0.01 || p.x > 0.99 || p.y < 0.01 || p.y > 0.99 ) s = 0.0;
  float nah = 0.55 * smoothstep( 0.62, 0.05, weg );   // where the boots touch
  gl_FragColor = vec4( 0.075, 0.05, 0.19, clamp( max( s * uKraft * smoothstep( 4.4, 2.0, weg ), nah ), 0.0, 0.85 ) ); }` }));
    m.renderOrder = 2; m.frustumCulled = false; gruppe.add(m);
  }
  // figur: the object, y: height of the ground under him; dir: towards the sun
  schritt(renderer, figur, y, dir) {
    const f = figur.position, c = this.cam; c.position.set(f.x, y + 1, f.z).addScaledVector(dir, 8); c.up.set(0, 1, 0); c.lookAt(f.x, y + 1, f.z); c.updateMatrixWorld(); figur.updateWorldMatrix(true, true);
    const z = renderer.getRenderTarget(), auto = renderer.shadowMap.autoUpdate, eltern = figur.parent; renderer.shadowMap.autoUpdate = false;
    this.szene.children[0] = figur; renderer.setRenderTarget(this.ziel); renderer.render(this.szene, c); renderer.setRenderTarget(z); this.szene.children.length = 0; figur.parent = eltern; renderer.shadowMap.autoUpdate = auto;
    this.u.uM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); this.u.uFuss.value.set(f.x, y, f.z); this.netz.position.set(f.x, y + 0.012, f.z);
  }
}
