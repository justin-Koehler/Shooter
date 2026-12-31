// Trefferfeedback für alle Helden an einer Stelle: liest die Treffer der Runde (schlacht.zahlen) und zeigt, WAS getroffen wurde.
// Regeln und Rangfolge: gefuehl.js (trefferArt, Kombo). Töne: gefuehlklang.js. Funkes Gewehr zeigt seine Treffer selbst (main.js), hier kommen nur Abschluss und Kombo dazu.
//   normal    kurzer weißer Marker          kritisch  goldene Linien, gläserner Klang
//   Panzerung Metallsplitter, Klirren       Schild    Wabenwelle, elektrisches Knacken
//   Bruch     Platten springen ab           Abschluss gezeichneter Stern in der Farbe des Helden
//   Kombo     Tempolinien am Bildrand und eine steigende Tonfolge
import * as THREE from 'three';
import { trefferArt, wichtigster, trefferWucht, Kombo } from './gefuehl.js';

const V = () => new THREE.Vector3(), _p = V(), _r = V(), STERNE = 6, MAX = 4, STAHL = [0.72, 0.84, 1.0], GOLD = '#ffd84a', OBEN = { x: 0, y: 1, z: 0 };
// ein Kranz aus gezeichneten Strichen, ungleich lang und dick wie mit dem Pinsel; voll: mit Tuscherand (Abschluss)
function kranz(n, voll, saat) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); let z = saat; const r = () => (z = (z * 16807) % 2147483647) / 2147483647; x.translate(128, 128);
  for (const [farbe, dick] of [['#1d1230', voll ? 7 : 5], ['#fff', 0]]) { z = saat; for (let i = 0; i < n; i++) { const w = (i + r() * 0.6) / n * 6.283, a = 40 + r() * 26, b = 82 + r() * 38, h = (voll ? 4 : 5) + r() * (voll ? 7 : 5); x.save(); x.rotate(w); x.beginPath(); x.moveTo(a, 0); x.lineTo((a + b) / 2, -h); x.lineTo(b, 0); x.lineTo((a + b) / 2, h * 0.8); x.closePath(); x.fillStyle = farbe; x.strokeStyle = farbe; x.lineWidth = dick; x.lineJoin = 'round'; if (dick) x.stroke(); x.fill(); x.restore(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Trefferbild {
  constructor({ scene, schuss, gefuehl, anzeige, spieler, hud }) {
    Object.assign(this, { schuss, gefuehl, anzeige, spieler }); this.kombo = new Kombo(); this.nr = 0; this.zeit = 0; this.zeigt = -1;
    this.bilder = [kranz(9, false, 71), kranz(9, false, 1207), kranz(12, true, 433)];
    this.sterne = Array.from({ length: STERNE }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.bilder[0], transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); s.visible = false; s.t = 1; s.renderOrder = 9; scene.add(s); return s; });
    // Tempolinien der Kombo: drei gezeichnete Bilder im Wechsel, nur am Rand
    if (hud && globalThis.document) { const c = this.linien = document.createElement('canvas'); c.id = 'kombo-linien'; c.width = 480; c.height = 270; Object.assign(c.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', opacity: '0', pointerEvents: 'none' }); hud.prepend(c); this.stift = c.getContext('2d'); }
    this.sanft = globalThis.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  }
  neu() { this.kombo.neu(); for (const s of this.sterne) { s.visible = false; s.t = 1; } if (this.linien) this.linien.style.opacity = '0'; this.zeigt = -1; }

  _stern(p, farbe, gross, voll) { const s = this.sterne[this.nr = (this.nr + 1) % STERNE]; s.material.map = this.bilder[voll ? 2 : this.nr % 2]; s.material.color.set(farbe); s.material.rotation = Math.random() * 6.28; s.position.copy(p); s.gross = gross; s.dauer = voll ? 0.28 : 0.2; s.t = 0; s.visible = true; }

  // L: Treffer der Runde. eigen: der Held hat in dieser Runde selbst getroffen (nicht Geschütz, Feuer oder Verbündete)
  runde(L, { kamera, held, farbe = '#fff', eigen }) {
    if (!L.length || !eigen) return; const t = wichtigster(L), art = trefferArt(t), A = this.anzeige, G = this.gefuehl, funke = held === 'funke';
    if (this.kombo.treffer(art)) { G.ton('kombo', this.kombo.stufe); G.kick(0.5); }
    { const s = trefferWucht(L), frei = this.zeit - (this.haltZeit ?? -1) > 0.15; if (frei && s >= 0.4) this.haltZeit = this.zeit; G.wumms(s, frei); }
    if (!funke) {
      if (art === 'panzer' || art === 'schild' || art === 'bruch') A.treffer(false, false, art); else if (art === 'kritisch') A.treffer(true, false);
      const ton = art === 'kritisch' ? 'schwach' : art === 'bruch' && t.g.a.schild && t.g.schild <= 0 && !t.g.ruestung ? 'schildbruch' : art; if (ton !== 'normal' && ton !== 'tot') G.ton(ton);
      if (art === 'bruch') G.halt(0.03);
    }
    let n = 0; for (const h of L) {
      const a = trefferArt(h), g = h.g; if (a === 'normal' || a === 'immun' || (funke && a !== 'tot')) continue; if (++n > MAX) break;
      _r.set(kamera.position.x - g.k.x, 0, kamera.position.z - g.k.z).normalize(); _p.set(g.k.x + _r.x * g.a.r, g.k.y + g.a.h * (h.art === 'kopf' ? 0.9 : 0.62), g.k.z + _r.z * g.a.r);
      if (a === 'panzer') this.schuss.funkenWurf(_p, { x: _r.x, y: 0.5, z: _r.z }, 16, STAHL, 8);
      else if (a === 'schild') this.schuss.hexWelle(_p, 1.3);
      else if (a === 'bruch') { this.schuss.platten(_p, { x: -_r.x, y: 0, z: -_r.z }, 10); this._stern(_p, '#bfe0ff', 1.9, false); }
      else if (a === 'kritisch') this._stern(_p, GOLD, 1.35, false);
      else { this._stern(_p, farbe, 1.5 + g.a.h * 0.5, true); this.schuss.funkenWurf(_p, OBEN, 8, [1, 0.95, 0.85], 8); }
    }
  }

  schritt(dt) {
    this.zeit += dt; this.kombo.schritt(dt);
    for (const s of this.sterne) { if (!s.visible) continue; s.t += dt / s.dauer; if (s.t >= 1) { s.visible = false; continue; } const e = 1 - (1 - s.t) ** 3; s.scale.setScalar(s.gross * (0.45 + 0.85 * e)); s.material.opacity = Math.min(1, (1 - s.t) * 2.2); }
    if (!this.linien) return; const ruhig = !this.spieler.wackeln || (this.sanft && this.sanft.matches), stufe = this.kombo.stufe; if (stufe > (this.stufeAlt || 0)) this.blitz = 0.55; this.stufeAlt = stufe; this.blitz = Math.max(0, (this.blitz || 0) - dt);   // nur ein kurzer Blitz, wenn die Kombo steigt: dauernd im Bild störten sie (QA)
    const n = ruhig || !(this.blitz > 0) ? 0 : stufe, bild = n ? Math.floor(this.zeit * 11) : -1; if (bild === this.zeigt) return; this.zeigt = bild;
    this.linien.style.opacity = n ? String(Math.min(1, this.blitz / 0.35) * (0.2 + 0.1 * n)) : '0'; if (!n) return;
    const x = this.stift; x.clearRect(0, 0, 480, 270); x.fillStyle = '#fff'; for (let i = 0; i < 10 + n * 9; i++) { const w = Math.random() * 6.283, c = Math.cos(w), s = Math.sin(w), a = 1 + Math.random() * 0.25 - n * 0.045, d = 0.006 + Math.random() * 0.012; x.beginPath(); x.moveTo(240 + c * 230 * a, 135 + s * 128 * a); x.lineTo(240 + Math.cos(w - d) * 420, 135 + Math.sin(w - d) * 300); x.lineTo(240 + Math.cos(w + d) * 420, 135 + Math.sin(w + d) * 300); x.fill(); }
  }
}
