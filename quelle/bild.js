// Renderer und Nachbearbeitung (Leuchten, Umgebungsverdeckung) je Qualitätsstufe.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { STUFEN } from './stufen.js';

// Letzter Schliff im Bildraum: Farbstimmung (kühle Schatten, warme Lichter), Vignette, feines Korn,
// Farbsäume am Rand bei Treffern und ein entsättigtes, rot pulsierendes Bild, wenn das Leben knapp ist.
const SCHLIFF = {
  uniforms: { tDiffuse: { value: null }, uZeit: { value: 0 }, uTreffer: { value: 0 }, uNot: { value: 0 }, uKorn: { value: 0.035 }, uStimmung: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uZeit, uTreffer, uNot, uKorn, uStimmung; varying vec2 vUv;
    float zufall(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec2 m = vUv - 0.5; float r2 = dot(m, m);
      // Farbsäume: wachsen zum Rand hin und bei Treffern
      float saum = (0.0018 + 0.012 * uTreffer) * r2 * 4.0;
      vec3 c = vec3(texture2D(tDiffuse, vUv + m * saum).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - m * saum).b);
      // Stimmung: Schatten leicht blaugrün, Lichter leicht warm, sanfte S-Kurve, etwas mehr Sättigung
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      vec3 ton = mix(vec3(0.94, 1.0, 1.06), vec3(1.05, 1.0, 0.93), smoothstep(0.15, 0.75, l));
      vec3 g = c * mix(vec3(1.0), ton, uStimmung);
      g = mix(g, g * g * (3.0 - 2.0 * g), 0.22 * uStimmung);
      g = mix(vec3(l), g, 1.0 + 0.1 * uStimmung);
      // knappes Leben: Farbe weicht, Rand pulsiert rot
      float puls = 0.65 + 0.35 * sin(uZeit * 6.0);
      g = mix(g, vec3(l) * vec3(1.05, 0.9, 0.88), 0.55 * uNot);
      float rand = smoothstep(0.08, 0.42, r2);
      g = mix(g, vec3(0.55, 0.02, 0.02), rand * uNot * 0.55 * puls);
      g = mix(g, vec3(0.7, 0.05, 0.03), rand * uTreffer * 0.35);
      // Vignette und Korn
      g *= 1.0 - (0.32 + 0.2 * uNot) * smoothstep(0.12, 0.62, r2);
      g += (zufall(vUv * 913.0 + fract(uZeit * 7.13)) - 0.5) * uKorn;
      gl_FragColor = vec4(clamp(g, 0.0, 1.0), 1.0);
    }`,
};

export class Bild {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.r.info.autoReset = true;
    this.composer = null;
    this.stufe = null;
    this.schliff = null;
    this.wirkung = { treffer: 0, not: 0, stimmung: 1 };   // von außen gesetzt; Treffer klingt von selbst ab
  }

  setze(name, scene, kamera) {
    const s = STUFEN[name];
    this.stufe = name; this.s = s; this.scene = scene; this.kamera = kamera;
    this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, s.pixel));
    if (this.composer) { this.composer.dispose(); this.composer = null; }
    const w = window.innerWidth, h = window.innerHeight;
    this.r.setSize(w, h, false);
    if (s.nachbearbeitung) {
      const pr = this.r.getPixelRatio();
      const ziel = new THREE.WebGLRenderTarget(w * pr, h * pr, { type: THREE.HalfFloatType, samples: 4 });
      const c = new EffectComposer(this.r, ziel);
      c.addPass(new RenderPass(scene, kamera));
      if (s.verdeckung) {
        const ao = new GTAOPass(scene, kamera, w, h);
        ao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.4, thickness: 1.2, scale: 1.15, samples: 12 });
        ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 8 });
        this.ao = ao;
        c.addPass(ao);
      }
      if (this.vorn) {
        // Die Waffe in der Hand: eigene Szene, nach der Welt gezeichnet, mit frischer Tiefe (ragt nie in Wände).
        const p = new RenderPass(this.vorn.scene, this.vorn.kamera);
        p.clear = false; p.clearDepth = true;
        c.addPass(p);
      }
      this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.42, 0.75, 0.9);
      c.addPass(this.bloom);
      c.addPass(new OutputPass());
      this.schliff = new ShaderPass(SCHLIFF);
      c.addPass(this.schliff);
      this.composer = c;
    }
    this.groesse();
  }

  groesse() {
    const w = window.innerWidth, h = window.innerHeight;
    this.r.setSize(w, h, false);
    if (this.composer) this.composer.setSize(w, h);
    if (this.kamera) { this.kamera.aspect = w / h; this.kamera.updateProjectionMatrix(); }
    if (this.vorn && this.vorn.groesse) this.vorn.groesse(w, h);
  }

  zeichne(dt = 0.016) {
    const w = this.wirkung;
    w.treffer = Math.max(0, w.treffer - dt * 2.2);
    if (this.schliff) {
      const u = this.schliff.uniforms;
      u.uZeit.value += dt; u.uTreffer.value = Math.min(1, w.treffer); u.uNot.value = w.not; u.uStimmung.value = w.stimmung;
    }
    if (this.composer) { this.composer.render(); return; }
    this.r.render(this.scene, this.kamera);
    if (this.vorn && this.vorn.sichtbar !== false) {
      this.r.autoClear = false; this.r.clearDepth();
      this.r.render(this.vorn.scene, this.vorn.kamera);
      this.r.autoClear = true;
    }
  }
}
