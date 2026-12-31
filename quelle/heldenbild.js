// Was alle Helden in der Welt teilen: die Schockwellen-Ringe am Boden. Funke benutzt den Blaster aus schuss.js.
import * as THREE from 'three';

// Schockwelle am Boden
const RING_F = `
uniform float uFort, uBreit; uniform vec3 uFarbe; varying vec2 vUv;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  float ring = smoothstep(uBreit, 0.0, abs(d - uFort)) ;
  float innen = smoothstep(uFort, 0.0, d) * 0.25;
  float a = (ring + innen) * pow(1.0 - uFort, 1.4);
  if (a < 0.005) discard;
  gl_FragColor = vec4(uFarbe * a * 2.5, 1.0);
}`;
const EINFACH_V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

export class Heldenbild {
  constructor(schuss, scene) {
    this.schuss = schuss; this.ringe = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { uFort: { value: 1 }, uBreit: { value: 0.08 }, uFarbe: { value: new THREE.Color(1, 0.5, 0.1) } }, vertexShader: EINFACH_V, fragmentShader: RING_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.rotation.x = -Math.PI / 2; m.visible = false; m.frustumCulled = false; m.renderOrder = 6;
      scene.add(m); this.ringe.push({ m, t: 1, dauer: 1, r: 1 });
    }
  }
  setze(id) { this.schuss.blaster.visible = id === 'funke'; }
  ring(x, z, radius, farbe, dauer = 0.6, breit = 0.08, y = 0) {
    const r = this.ringe.find((q) => q.t >= q.dauer) || this.ringe[0];
    r.t = 0; r.dauer = dauer; r.r = radius; r.m.visible = true;
    r.m.position.set(x, y + 0.12, z); r.m.material.uniforms.uFarbe.value.setRGB(farbe[0], farbe[1], farbe[2]); r.m.material.uniforms.uBreit.value = breit;
  }
  schritt(dt) {
    for (const r of this.ringe) {
      if (r.t >= r.dauer) { r.m.visible = false; continue; }
      r.t += dt;
      const p = Math.min(1, r.t / r.dauer), e = 1 - (1 - p) * (1 - p);
      r.m.material.uniforms.uFort.value = e * 0.98;
      r.m.scale.setScalar(r.r * 1.05);
    }
  }
}
