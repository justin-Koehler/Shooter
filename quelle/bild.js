// Renderer und Nachbearbeitung (Leuchten, Umgebungsverdeckung) je Qualitätsstufe.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { STUFEN } from './stufen.js';

export class Bild {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.r.info.autoReset = true;
    this.composer = null;
    this.stufe = null;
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
      this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.42, 0.75, 0.9);
      c.addPass(this.bloom);
      c.addPass(new OutputPass());
      this.composer = c;
    }
    this.groesse();
  }

  groesse() {
    const w = window.innerWidth, h = window.innerHeight;
    this.r.setSize(w, h, false);
    if (this.composer) this.composer.setSize(w, h);
    if (this.kamera) { this.kamera.aspect = w / h; this.kamera.updateProjectionMatrix(); }
  }

  zeichne() {
    if (this.composer) this.composer.render(); else this.r.render(this.scene, this.kamera);
  }
}
