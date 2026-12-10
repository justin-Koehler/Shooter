// Bild der Schadenszahlen: kleine Zahlen über den Gegnern, die steigen, beim Treffer anschwellen und verblassen.
import * as THREE from 'three';

const _v = new THREE.Vector3();
const FARBE = { normal: '#ffffff', kopf: '#ff3b30', kern: '#ff9a1f', panzer: '#ffd24a', frost: '#9feaff', warm: '#ffb27a', heiss: '#ff8a3a', glut: '#ffd040' };
const GROESSE = { normal: 1, panzer: 0.92, frost: 1, kopf: 1.3, kern: 1.3, warm: 1.05, heiss: 1.12, glut: 1.22 };

export class Zahlenbild {
  constructor(eltern, n = 36) {
    this.box = document.createElement('div');
    this.box.id = 'zahlen';
    eltern.appendChild(this.box);
    this.el = [];
    for (let i = 0; i < n; i++) {
      const e = document.createElement('div');
      e.className = 'zahl';
      e.style.display = 'none';
      this.box.appendChild(e);
      this.el.push({ e, text: '', farbe: '', an: false });
    }
  }

  zeige(liste, kamera) {
    const w = window.innerWidth, h = window.innerHeight;
    let i = 0;
    for (const s of liste) {
      if (i >= this.el.length) break;
      _v.set(s.x, s.y + s.alter * 1.1, s.z).project(kamera);
      if (_v.z > 1 || _v.z < -1 || Math.abs(_v.x) > 1.1 || Math.abs(_v.y) > 1.1) continue;
      const d = this.el[i++];
      const text = String(Math.max(1, Math.round(s.wert))) + (s.tot ? ' ✖' : '');
      if (d.text !== text) { d.e.textContent = text; d.text = text; }
      const farbe = FARBE[s.art] || FARBE.normal;
      if (d.farbe !== farbe) { d.e.style.color = farbe; d.farbe = farbe; }
      // weiter weg = etwas kleiner, aber nie unlesbar
      const nah = Math.max(0.65, Math.min(1.15, 1.25 - _v.z * 0.5));
      const g = (GROESSE[s.art] || 1) * nah * (1 + 0.35 * s.puls) * (s.tot ? 1.15 : 1);
      const x = (_v.x * 0.5 + 0.5) * w + s.seit * 40, y = (-_v.y * 0.5 + 0.5) * h;
      d.e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${g.toFixed(3)})`;
      d.e.style.opacity = s.sicht.toFixed(2);
      if (!d.an) { d.e.style.display = ''; d.an = true; }
    }
    for (; i < this.el.length; i++) { const d = this.el[i]; if (d.an) { d.e.style.display = 'none'; d.an = false; } }
  }

  leeren() { for (const d of this.el) { d.e.style.display = 'none'; d.an = false; } }
}
