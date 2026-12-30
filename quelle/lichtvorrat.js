// Feste Zahl echter Punktlichter (doku/leistung.md, Abschnitt 12: 0 / 1 / 4). Im Spiel gibt es über ein Dutzend PointLights,
// fast immer dunkel; jedes kostet trotzdem in jedem Bildpunkt, und geht eins an oder aus, übersetzt three.js alle Shader neu (Ruckler
// bei der ersten Explosion). Deshalb sind die Lichter der Welt nur noch Wünsche: ein fester Vorrat echter Lichter übernimmt in
// jedem Bild die stärksten. Kein anderes Modul muss davon wissen.
import * as THREE from 'three';

const WUENSCHE = [], _p = new THREE.Vector3();
let welt = null;
const wurzel = (o) => { while (o.parent) o = o.parent; return o; };
// Object3D setzt im Konstruktor this.visible = true und landet damit hier: so meldet sich jedes Licht von selbst.
Object.defineProperty(THREE.PointLight.prototype, 'visible', {
  configurable: true,
  get() { return this._echt ? true : this._an && !(welt && wurzel(this) === welt); },   // Lichter anderer Szenen (Waffe, Lobby) bleiben, wie sie sind
  set(an) { if (this._an === undefined) WUENSCHE.push(this); this._an = an; },
});
const sichtbar = (o) => { for (o = o.parent; o; o = o.parent) if (!o.visible) return false; return true; };

export class Lichtvorrat {
  constructor(scene, n) { this.scene = scene; welt = scene; this.echte = []; this.wahl = []; this.setze(n); }
  setze(n) {
    while (this.echte.length > n) this.scene.remove(this.echte.pop());
    while (this.echte.length < n) { const l = new THREE.PointLight(0xffffff, 0, 10, 1.6); l._echt = true; l.name = 'vorrat'; WUENSCHE.splice(WUENSCHE.indexOf(l), 1); this.scene.add(l); this.echte.push(l); }
    this.wahl.length = n;
  }
  schritt(kamera) {
    const E = this.echte, W = this.wahl; if (!E.length) return;
    W.fill(null);
    for (const l of WUENSCHE) {
      if (!l._an || l.intensity <= 0 || wurzel(l) !== welt || !sichtbar(l)) continue;
      _p.setFromMatrixPosition(l.matrixWorld);
      l._wert = l.intensity * l.distance / (8 + _p.distanceTo(kamera.position));
      for (let i = 0; i < W.length; i++) if (!W[i] || l._wert > W[i]._wert) { for (let j = W.length - 1; j > i; j--) W[j] = W[j - 1]; W[i] = l; break; }
    }
    for (let i = 0; i < E.length; i++) {
      const e = E[i], l = W[i];
      if (!l) { e.intensity = 0; continue; }
      l.updateWorldMatrix(true, false); e.position.setFromMatrixPosition(l.matrixWorld);
      e.color.copy(l.color); e.intensity = l.intensity; e.distance = l.distance; e.decay = l.decay;
    }
  }
}
