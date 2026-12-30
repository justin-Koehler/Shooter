// Weiche Kontaktschatten unter Figuren (doku/leistung.md): ein Zeichenaufruf für alle, damit Gegner auch ohne Schattenkarte fest
// auf der Straße stehen und gut zu erkennen sind.
import * as THREE from 'three';

const N = 64, _m = new THREE.Matrix4();
export class Kontaktschatten {
  constructor(scene) {
    const geo = new THREE.PlaneGeometry(2, 2); geo.rotateX(-Math.PI / 2);
    this.netz = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: 'varying vec2 vQ; void main() { vQ = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vQ; void main() { float a = smoothstep(1.0, 0.35, length(vQ)) * 0.7; if (a < 0.01) discard; gl_FragColor = vec4(0.045, 0.035, 0.12, a); }' }), N);
    this.netz.name = 'kontaktschatten'; this.netz.frustumCulled = false; this.netz.renderOrder = 1; this.netz.count = 0; this.netz.visible = false;
    this.netz.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(this.netz);
  }
  schritt(gegner, kamera) {
    let n = 0;
    if (gegner) for (const g of gegner) {
      const k = g.k; if (n >= N || g.leben <= 0 || k.boden === false) continue;   // wer fliegt oder springt, hat keinen
      const dx = k.x - kamera.position.x, dz = k.z - kamera.position.z; if (dx * dx + dz * dz > 3600) continue;
      const r = Math.max(0.35, (k.r || 0.4) * 2.1); _m.makeScale(r, 1, r); _m.setPosition(k.x, k.y + 0.03, k.z); this.netz.setMatrixAt(n++, _m);
    }
    this.netz.count = n; this.netz.visible = n > 0; if (n) this.netz.instanceMatrix.needsUpdate = true;
  }
}
