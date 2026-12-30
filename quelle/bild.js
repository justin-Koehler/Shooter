// Renderer und Nachbearbeitung (Leuchten, Umgebungsverdeckung) je Qualitätsstufe.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { blickSchritt } from './sicht.js';
import { STUFEN, pixelVerhaeltnis } from './stufen.js';

// Letzter Schliff im Bildraum: Farbstimmung (kühle Schatten, warme Lichter), Vignette, feines Korn,
// Farbsäume am Rand bei Treffern und ein entsättigtes, rot pulsierendes Bild, wenn das Leben knapp ist.
const SCHLIFF = {
  uniforms: { tDiffuse: { value: null }, uZeit: { value: 0 }, uTreffer: { value: 0 }, uNot: { value: 0 }, uKorn: { value: 0.012 }, uStimmung: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uZeit, uTreffer, uNot, uKorn, uStimmung; varying vec2 vUv;
    float zufall(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec2 m = vUv - 0.5; float r2 = dot(m, m);
      // Farbsäume: wachsen zum Rand hin und bei Treffern
      float saum = 0.012 * uTreffer * r2 * 4.0;   // only on hits: at rest the colour split turned every star green (red and blue slid off it)
      vec3 c = vec3(texture2D(tDiffuse, vUv + m * saum).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - m * saum).b);
      // Stimmung (doku/stil.md): Schatten blauviolett und offen, Lichter golden, sanfte S-Kurve
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      vec3 ton = mix(vec3(1.05, 0.98, 1.02), vec3(1.06, 1.005, 0.92), smoothstep(0.12, 0.7, l));
      vec3 g = c * mix(vec3(1.0), ton, uStimmung);
      g = mix(g, g * g * (3.0 - 2.0 * g), 0.2 * uStimmung);
      g += vec3(0.016, 0.012, 0.02) * uStimmung * (1.0 - smoothstep(0.0, 0.22, l));   // open shadows
      // hero-shooter look (29 Dec): rich, clean colour – more saturation in the mids, a little less in deep shadow
      // blue in the dark mids is held back: asphalt stays a warm grey instead of navy, the sky keeps its colour
      float blau = clamp((g.b - max(g.r, g.g)) * 5.0, 0.0, 1.0) * (1.0 - smoothstep(0.16, 0.42, l));
      float sat = 1.0 + uStimmung * (0.2 * smoothstep(0.05, 0.35, l) - 0.5 * blau);
      g = mix(vec3(dot(g, vec3(0.2126, 0.7152, 0.0722))), g, sat);
      // knappes Leben: Farbe weicht, Rand pulsiert rot
      float puls = 0.65 + 0.35 * sin(uZeit * 6.0);
      g = mix(g, vec3(l) * vec3(1.05, 0.9, 0.88), 0.55 * uNot);
      float rand = smoothstep(0.08, 0.42, r2);
      g = mix(g, vec3(0.55, 0.02, 0.02), rand * uNot * 0.55 * puls);
      g = mix(g, vec3(0.7, 0.05, 0.03), rand * uTreffer * 0.35);
      // Vignette und Korn
      g *= 1.0 - (0.2 + 0.3 * uNot) * smoothstep(0.16, 0.7, r2);
      g += (zufall(vUv * 913.0 + fract(uZeit * 7.13)) - 0.5) * uKorn;
      gl_FragColor = vec4(clamp(g, 0.0, 1.0), 1.0);
    }`,
};

// Lichtstrahlen: helle Bildpunkte rund um die Sonne werden zur Sonne hin verwischt (radiale Unschärfe).
// So fällt Licht in Bahnen zwischen den Hochhäusern hindurch. Wirkt im HDR-Bild, vor dem Leuchten.
const STRAHLEN = {
  uniforms: { tDiffuse: { value: null }, tTiefe: { value: null }, uSonne: { value: new THREE.Vector2(0.5, 0.5) }, uStark: { value: 0 }, uFarbe: { value: new THREE.Color(1, 0.8, 0.6) }, uSeite: { value: 1.7 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse, tTiefe; uniform vec2 uSonne; uniform float uStark, uSeite; uniform vec3 uFarbe; varying vec2 vUv;
    float hell(vec2 p) {
      vec3 t = texture2D(tDiffuse, p).rgb;
      float l = dot(t, vec3(0.2126, 0.7152, 0.0722));
      float himmel = step(0.99999, texture2D(tTiefe, p).r);   // nichts gezeichnet = Himmel
      vec2 d = (p - uSonne) * vec2(uSeite, 1.0);
      // nur freier Himmel, hell und in der Nähe der Sonne
      return himmel * (0.3 + smoothstep(0.04, 0.9, l)) * exp(-dot(d, d) * 2.5);
    }
    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      if (uStark < 0.01) { gl_FragColor = vec4(c, 1.0); return; }
      vec2 schritt = (uSonne - vUv) / 30.0 * 0.92;
      vec2 p = vUv; float summe = 0.0, gew = 1.0;
      float z = fract(sin(dot(vUv, vec2(12.9898, 78.233))) * 43758.5453);
      p += schritt * z;
      for (int i = 0; i < 30; i++) { summe += hell(p) * gew; gew *= 0.955; p += schritt; }
      vec2 d = (vUv - uSonne) * vec2(uSeite, 1.0);
      float nah = exp(-dot(d, d) * 1.6);
      gl_FragColor = vec4(c + uFarbe * summe / 30.0 * uStark * 1.6 * (0.35 + 0.65 * nah), 1.0);
    }`,
};

// ShaderPass, der zusätzlich die Tiefe des gerade gezeichneten Bildes bekommt
class TiefenPass extends ShaderPass {
  render(r, schreib, lies, dt, maske) {
    this.uniforms.tTiefe.value = lies.depthTexture;
    super.render(r, schreib, lies, dt, maske);
  }
}

// The main picture remembers the depth it was drawn with; the ambient occlusion reads its normals from that depth
// (instead of drawing the whole city a second time just for normals).
class HauptPass extends RenderPass {
  render(r, schreib, lies, dt, maske) { super.render(r, schreib, lies, dt, maske); this.tiefe = lies.depthTexture; }
}
class TiefenAO extends GTAOPass {
  render(r, schreib, lies, dt, maske) {
    const t = this.haupt.tiefe;
    this.gtaoMaterial.uniforms.tDepth.value = t; this.pdMaterial.uniforms.tDepth.value = t;
    super.render(r, schreib, lies, dt, maske);
  }
}

export class Bild {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFShadowMap;   // r187: PCF with shadow.radius (Vogel disk) is the soft one; PCFSoft was removed
    this.r.info.autoReset = true;
    this.composer = null;
    this.stufe = null;
    this.schliff = null;
    this.wirkung = { treffer: 0, not: 0, stimmung: 1, sonne: { x: 0.5, y: 0.5, stark: 0 } };   // von außen gesetzt; Treffer klingt von selbst ab
    this.skala = 1;          // share of the level's resolution (the frame-rate regulator in stufen.js sets it)
    this.schattenTakt = 1;   // 2: the shadow map is drawn every second frame only
    this.bildNr = 0;
  }

  // fewer pixels when the frame rate drops (the composer's targets follow); no rebuild of the passes
  setzeSkala(k) {
    k = Math.max(0.5, Math.min(1, k));
    if (Math.abs(k - this.skala) < 1e-3 || !this.s) return;
    this.skala = k;
    this.groesse();
  }

  setze(name, scene, kamera) {
    const s = STUFEN[name];
    this.stufe = name; this.s = s; this.scene = scene; this.kamera = kamera;
    this.r.setPixelRatio(this._pr());
    if (this.composer) { this.composer.dispose(); this.composer = null; }
    const w = window.innerWidth, h = window.innerHeight;
    this.r.setSize(w, h, false);
    if (s.nachbearbeitung) {
      const pr = this.r.getPixelRatio();
      const ziel = new THREE.WebGLRenderTarget(w * pr, h * pr, { type: THREE.HalfFloatType, samples: 4 });
      if (s.strahlen !== false || s.verdeckung) ziel.depthTexture = new THREE.DepthTexture(w * pr, h * pr);
      const c = new EffectComposer(this.r, ziel);
      const haupt = new HauptPass(scene, kamera);
      c.addPass(haupt);
      if (s.strahlen !== false) { this.strahlen = new TiefenPass(STRAHLEN); c.addPass(this.strahlen); } else this.strahlen = null;
      if (s.verdeckung) {
        const ao = new TiefenAO(scene, kamera, w, h, { depthTexture: ziel.depthTexture });
        ao.haupt = haupt;
        ao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.4, thickness: 1.2, scale: 1.15, samples: 8 });   // 12 -> 8: same look after the denoiser, far less work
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
      this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.34, 0.7, 0.95);
      // Deckel: sehr helle Stellen (Explosion, Blitz, Sonne) leuchten nur begrenzt über – sonst wird das ganze Bild weiß.
      this.bloom.materialHighPassFilter.fragmentShader = `
        uniform sampler2D tDiffuse; uniform vec3 defaultColor; uniform float defaultOpacity, luminosityThreshold, smoothWidth; varying vec2 vUv;
        void main() {
          vec4 t = texture2D(tDiffuse, vUv);
          float m = max(t.r, max(t.g, t.b));
          if (m > 2.6) t.rgb *= 2.6 / m;
          float v = dot(t.rgb, vec3(0.2126, 0.7152, 0.0722));
          gl_FragColor = mix(vec4(defaultColor, defaultOpacity), t, smoothstep(luminosityThreshold, luminosityThreshold + smoothWidth, v));
        }`;
      this.bloom.materialHighPassFilter.needsUpdate = true;
      c.addPass(this.bloom);
      c.addPass(new OutputPass());
      this.schliff = new ShaderPass(SCHLIFF);
      c.addPass(this.schliff);
      this.composer = c;
    }
    this.groesse();
  }

  _pr() { return pixelVerhaeltnis(window.devicePixelRatio, this.s ? this.s.pixel : 1, this.skala, window.innerWidth, window.innerHeight); }

  groesse() {
    const w = window.innerWidth, h = window.innerHeight;
    if (this.verloren) return;   // context lost: wait for it to come back (main.js rebuilds then)
    const pr = this._pr();
    if (pr !== this.r.getPixelRatio()) { this.r.setPixelRatio(pr); if (this.composer) this.composer.setPixelRatio(pr); }
    this.r.setSize(w, h, false);
    if (this.composer) this.composer.setSize(w, h);
    if (this.kamera) { this.kamera.aspect = w / h; this.kamera.updateProjectionMatrix(); }
    if (this.vorn && this.vorn.groesse) this.vorn.groesse(w, h);
  }

  zeichne(dt = 0.016) {
    const w = this.wirkung;
    if (this.kamera) blickSchritt(this.kamera);   // sicht.js: draw only what the camera sees
    // shadows every second frame under load (they lag one frame behind; the shadow matrix stays with its map)
    this.bildNr++;
    if (this.r.shadowMap.enabled) {
      this.r.shadowMap.autoUpdate = this.schattenTakt <= 1;
      if (this.schattenTakt > 1 && this.bildNr % this.schattenTakt === 0) this.r.shadowMap.needsUpdate = true;
    }
    w.treffer = Math.max(0, w.treffer - dt * 2.2);
    if (this.schliff) {
      const u = this.schliff.uniforms;
      u.uZeit.value += dt; u.uTreffer.value = Math.min(1, w.treffer); u.uNot.value = w.not; u.uStimmung.value = w.stimmung;
    }
    if (this.strahlen) {
      const u = this.strahlen.uniforms, so = w.sonne;
      u.uSonne.value.set(so.x, so.y); u.uStark.value = so.stark; if (so.farbe) u.uFarbe.value.copy(so.farbe);
      u.uSeite.value = (this.kamera ? this.kamera.aspect : 1.7);
      this.strahlen.enabled = so.stark > 0.01;
    }
    if (this.composer) { this.r.info.autoReset = false; this.r.info.reset(); this.composer.render(); return; }   // info zählt alle Pässe eines Bildes
    this.r.render(this.scene, this.kamera);
    if (this.vorn && this.vorn.sichtbar !== false) {
      this.r.autoClear = false; this.r.clearDepth();
      this.r.render(this.vorn.scene, this.vorn.kamera);
      this.r.autoClear = true;
    }
  }
}
