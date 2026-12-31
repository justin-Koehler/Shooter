// Rückmeldung auf jede Aktion an einer Stelle: Bildwackeln (Trauma), FOV-Kick, Haltebild, Aufheben (Teilchen, Lichtring,
// Ton, kurzer Puls in der Anzeige), Mehrfachabschuss, Sprung-/Sprintton, Menüklicks. Teilchen und Ringe aus festem Vorrat.
// Kleine Schnittstelle für alle Module (main.js legt eine Instanz an: spiel.gefuehl):
//   beben(s)             Trauma dazu (Einheiten wie spieler.beben: 0.1 klein, 0.5 Treffer, 1.2+ Explosion)
//   kick(grad)           kurzer FOV-Stoß (+ weiter, − enger), klingt in ~0,2 s ab
//   halt(s)              Haltebild (Hit-Stop), s ≤ 0.1
//   wumms(s, halt)       alles zusammen für einen Schlag der Stärke 0..1: Ruck, Sichtfeld, Haltebild, tiefer Ton (gefuehl.js wuchtWerte)
//   ton(name, ...)       ein Ton aus gefuehlklang.js (sprung, sprint, heil, fund, waffe, gerettet, panzer, serie, heiss, ziel, klick, ueber)
//   aufsammeln(art, pos, partner)   Teilchen + Ring + Ton + Puls; art: herz, kaffee, axt, akte, kern, bewohner, kater, sonst allgemein
//   abschuss(g)          zählt Serien (Doppel-, Dreifachabschuss …): Ton und Schriftzug
//   puls(text, farbe)    kurzer Schriftzug unter dem Fadenkreuz
import * as THREE from 'three';
import { Vorrat, Serie, serieName, wuchtWerte, WUCHT } from './gefuehl.js';
import { TOENE, TON_KLASSE } from './gefuehlklang.js';

const N = 224, RINGE = 4, PRO = 30;
export const AUFHEBEN = {
  herz: { farbe: [0.3, 1.0, 0.5], ton: 'heil', text: '+35', leben: true },
  kaffee: { farbe: [1.0, 0.62, 0.28], ton: 'fund', text: 'COFFEE' },
  axt: { farbe: [1.0, 0.38, 0.15], ton: 'waffe', text: 'FIRE AXE' },
  akte: { farbe: [0.85, 0.92, 1.0], ton: 'fund', text: 'FILE' },
  kern: { farbe: [0.3, 0.95, 1.0], ton: 'fund', text: 'CORE' },
  bewohner: { farbe: [1.0, 0.85, 0.4], ton: 'gerettet', text: 'SAVED' },
  kater: { farbe: [1.0, 0.85, 0.4], ton: 'gerettet', text: 'SAVED' },
  _: { farbe: [0.35, 0.8, 1.0], ton: 'fund', text: '' },
};
const V = `attribute float aLeben; attribute vec3 aFarbe; varying float vL; varying vec3 vF; uniform float uHoehe;
void main() { vec4 mv = viewMatrix * vec4(position, 1.0); vL = aLeben; vF = aFarbe;
  gl_PointSize = clamp(uHoehe * (0.025 + 0.045 * aLeben) / max(-mv.z, 0.3), 1.0, 44.0) * step(0.001, aLeben); gl_Position = projectionMatrix * mv; }`;
const F = `varying float vL; varying vec3 vF;
void main() { vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; gl_FragColor = vec4(vF * (1.0 - r) * min(1.0, vL * 2.0) * 1.5, 1.0); }`;
const PULS = [{ opacity: 0, transform: 'translate(-50%, 6px) scale(0.8)' }, { opacity: 1, transform: 'translate(-50%, 0) scale(1.12)', offset: 0.15 }, { opacity: 1, transform: 'translate(-50%, 0) scale(1)', offset: 0.6 }, { opacity: 0, transform: 'translate(-50%, -8px) scale(1)' }];
const PULS_O = { duration: 950, easing: 'ease-out' };
const LEBEN = [{ filter: 'brightness(1)', transform: 'scale(1)' }, { filter: 'brightness(2.2)', transform: 'scale(1.06)', offset: 0.25 }, { filter: 'brightness(1)', transform: 'scale(1)' }];
const LEBEN_O = { duration: 500, easing: 'ease-out' };

export class Gefuehlbild {
  constructor({ scene, spieler, klang, anzeige = null, halt = null, dokument = globalThis.document }) {
    Object.assign(this, { spieler, klang, anzeige, _halt: halt });
    this.zeit = 0; this.serie = new Serie(); this.rennt = false; this.sprintUhr = 0;
    // Teilchen
    this.vorrat = new Vorrat(N);
    this.pos = new Float32Array(N * 3); this.vel = new Float32Array(N * 3); this.leben = new Float32Array(N); this.dauer = new Float32Array(N).fill(1); this.farbe = new Float32Array(N * 3);
    const g = new THREE.BufferGeometry();
    this.aP = new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage);
    this.aL = new THREE.BufferAttribute(this.leben, 1).setUsage(THREE.DynamicDrawUsage);
    this.aF = new THREE.BufferAttribute(this.farbe, 3).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.aP); g.setAttribute('aLeben', this.aL); g.setAttribute('aFarbe', this.aF);
    this.uH = { uHoehe: { value: 800 } };
    this.punkte = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.uH, vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    this.punkte.frustumCulled = false; this.punkte.renderOrder = 7; this.punkte.visible = false;
    scene.add(this.punkte);
    // Lichtringe am Boden
    const rg = new THREE.RingGeometry(0.82, 1, 48).rotateX(-Math.PI / 2);
    this.ringe = [];
    for (let i = 0; i < RINGE; i++) {
      const m = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
      m.visible = false; m.renderOrder = 7; m.userData.t = 1; scene.add(m); this.ringe.push(m);
    }
    this.ringNr = 0;
    // Schriftzug unter dem Fadenkreuz, Menüklicks
    if (dokument && dokument.createElement) {
      const el = this.el = dokument.createElement('div');
      el.id = 'gefuehl-puls';
      Object.assign(el.style, { position: 'absolute', left: '50%', top: '57%', transform: 'translate(-50%, 0)', opacity: '0', pointerEvents: 'none', font: '800 17px/1 system-ui, sans-serif', letterSpacing: '0.12em', textShadow: '0 1px 3px rgba(0,0,0,0.85)', whiteSpace: 'nowrap', zIndex: 5 });
      (dokument.getElementById('hud') || dokument.body).appendChild(el);
      this.lebenEl = dokument.getElementById('leben');
      const knopf = (e) => (e.target && e.target.closest ? e.target.closest('#menue button, #menue [data-a], .menue button') : null);
      dokument.addEventListener('pointerdown', (e) => { if (knopf(e)) this.ton('klick'); }, true);
      dokument.addEventListener('pointerover', (e) => { const b = knopf(e); if (b && b !== this._ueber) { this._ueber = b; this.ton('ueber'); } else if (!b) this._ueber = null; }, true);
    }
  }

  beben(s) { this.spieler.beben += s; }
  kick(grad) { if (this.spieler.wackeln) this.spieler.fovKick = Math.max(-WUCHT.kickMax, Math.min(WUCHT.kickMax, (this.spieler.fovKick || 0) + grad)); }
  halt(s) { if (this._halt) this._halt(Math.min(0.1, s)); }
  // nimmt jeweils den stärkeren Stoß, statt zu addieren: Dauerfeuer schaukelt sich nicht auf
  wumms(s, halt = true) {
    if (!(s > 0)) return; const w = wuchtWerte(Math.min(1, s)), p = this.spieler;
    p.beben = Math.max(p.beben, w.beben); if (p.wackeln) p.fovKick = Math.min(p.fovKick || 0, -w.kick);
    if (halt && w.halt) this.halt(w.halt); this.ton('wucht', Math.min(1, s));
  }
  ton(name, ...a) { const k = this.klang; if (!k || !k.ctx || !TOENE[name]) return; const [g, pr] = TON_KLASSE[name] || ['interface', 95]; if (k.als) k.als(g, pr, () => TOENE[name](k, ...a)); else TOENE[name](k, ...a); }

  puls(text, farbe = '#fff') {
    if (!this.el || !text) return;
    this.el.textContent = text; this.el.style.color = farbe;
    if (this.el.animate) this.el.animate(PULS, PULS_O);
  }

  // pos: { x, y?, z } – Fußpunkt des Dings; partner: der Mitspieler hat es genommen (kein Puls bei mir)
  aufsammeln(art, pos, partner = false) {
    const a = AUFHEBEN[art] || AUFHEBEN._, [r, gg, b] = a.farbe, y0 = (pos.y || 0) + 0.15;
    for (let k = 0; k < PRO; k++) {
      const i = this.vorrat.nimm(), w = (k / PRO) * 6.283 + Math.random() * 0.3, rr = 0.25 + Math.random() * 0.35, hell = k % 4 === 0;
      this.pos[i * 3] = pos.x + Math.cos(w) * rr; this.pos[i * 3 + 1] = y0 + Math.random() * 0.6; this.pos[i * 3 + 2] = pos.z + Math.sin(w) * rr;
      const aus = 0.8 + Math.random() * 1.2;
      this.vel[i * 3] = Math.cos(w) * aus; this.vel[i * 3 + 1] = 1.8 + Math.random() * 2.6; this.vel[i * 3 + 2] = Math.sin(w) * aus;
      this.leben[i] = 1; this.dauer[i] = 0.6 + Math.random() * 0.6;
      this.farbe[i * 3] = hell ? 1 : r; this.farbe[i * 3 + 1] = hell ? 1 : gg; this.farbe[i * 3 + 2] = hell ? 1 : b;
    }
    this.punkte.visible = true;
    const m = this.ringe[this.ringNr]; this.ringNr = (this.ringNr + 1) % RINGE;
    m.position.set(pos.x, y0 - 0.1, pos.z); m.material.color.setRGB(r, gg, b); m.userData.t = 0; m.visible = true;
    this.ton(a.ton);
    if (partner) return;
    this.puls(a.text, `rgb(${(r * 255) | 0}, ${(gg * 255) | 0}, ${(b * 255) | 0})`);
    if (a.leben && this.lebenEl && this.lebenEl.animate) this.lebenEl.animate(LEBEN, LEBEN_O);
    this.beben(0.12);
  }

  abschuss() {
    const n = this.serie.abschuss(this.zeit);
    if (n < 2) return n;
    this.ton('serie', n); this.puls(serieName(n), '#ff5a3c'); this.kick(0.8 + 0.3 * Math.min(n, 4));
    return n;
  }

  // jedes Bild: Teilchen, Ringe, Sprung- und Sprintton
  schritt(dt, hoehe = 800) {
    this.zeit += dt;
    const s = this.spieler;
    if (s.gesprungen) { s.gesprungen = false; this.ton('sprung'); }
    const rennt = s.tempo > 7 && s.k && s.k.boden;
    if (rennt && !this.rennt && this.zeit - this.sprintUhr > 1.2) { this.sprintUhr = this.zeit; this.ton('sprint'); }
    this.rennt = rennt;
    for (const m of this.ringe) {
      if (!m.visible) continue;
      const t = (m.userData.t += dt / 0.65);
      if (t >= 1) { m.visible = false; continue; }
      m.scale.setScalar(0.35 + 1.9 * (1 - (1 - t) * (1 - t)));
      m.material.opacity = 0.9 * (1 - t);
    }
    if (!this.punkte.visible) return;
    this.uH.uHoehe.value = hoehe;
    let lebt = false;
    const P = this.pos, Vv = this.vel;
    for (let i = 0; i < N; i++) {
      if (this.leben[i] <= 0) continue;
      this.leben[i] -= dt / this.dauer[i];
      if (this.leben[i] <= 0) { this.leben[i] = 0; this.vorrat.gib(i); continue; }
      lebt = true;
      Vv[i * 3 + 1] -= 2.2 * dt; Vv[i * 3] *= 1 - 2 * dt; Vv[i * 3 + 2] *= 1 - 2 * dt;
      P[i * 3] += Vv[i * 3] * dt; P[i * 3 + 1] += Vv[i * 3 + 1] * dt; P[i * 3 + 2] += Vv[i * 3 + 2] * dt;
    }
    this.aP.needsUpdate = true; this.aL.needsUpdate = true; this.aF.needsUpdate = true;
    if (!lebt) this.punkte.visible = false;
  }
}
