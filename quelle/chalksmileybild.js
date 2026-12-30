// Die kleinen Smileys sichtbar: Farbkugeln mit gemaltem Gesicht und zwei Füßen, die beim Hüpfen quetschen und dehnen
import * as THREE from 'three';
import { SMILEY } from './chalksmiley.js';
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

function haut(farbe) {   // die Mitte des Gesichts liegt bei einem Viertel der Breite (Vorderseite der Kugel)
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'), M = 128, D = '#17132c'; x.fillStyle = farbe; x.fillRect(0, 0, 512, 256);
  x.globalAlpha = 0.22; for (let i = 0; i < 60; i++) { const h = (i * 83) % 256; x.strokeStyle = i % 2 ? '#fff' : D; x.lineWidth = 2 + (i % 4); x.beginPath(); x.moveTo((i * 137) % 512, h); x.lineTo((i * 137) % 512 + 34, h - 9); x.stroke(); } x.globalAlpha = 1;
  x.lineCap = x.lineJoin = 'round'; x.strokeStyle = D; for (const s of [-1, 1]) { x.fillStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.ellipse(M + s * 27, 104, 16, 22, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = D; x.beginPath(); x.arc(M + s * 23, 108, 8, 0, 7); x.fill(); x.lineWidth = 9; x.beginPath(); x.moveTo(M + s * 46, 70); x.lineTo(M + s * 12, 82); x.stroke(); }
  x.fillStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.moveTo(M - 46, 138); x.quadraticCurveTo(M, 158, M + 46, 138); x.quadraticCurveTo(M + 34, 190, M, 190); x.quadraticCurveTo(M - 34, 190, M - 46, 138); x.fill(); x.stroke();
  x.lineWidth = 4; for (const s of [-24, -8, 8, 24]) { x.beginPath(); x.moveTo(M + s, 148); x.lineTo(M + s * 0.8, 182); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export class SmileyBild {
  constructor(welt, farben) {
    const K = new THREE.SphereGeometry(0.27, 22, 16), F = new THREE.SphereGeometry(0.09, 10, 8).scale(1, 0.6, 1.4), rand = new THREE.MeshBasicMaterial({ color: 0x17132c, side: THREE.BackSide }), fuss = new THREE.MeshStandardMaterial({ color: 0x23202c, roughness: 0.8 });
    this.L = farben.slice(0, SMILEY.max).map((f) => {
      const o = new THREE.Group(), leib = new THREE.Group(), m = new THREE.Mesh(K, new THREE.MeshStandardMaterial({ map: haut(f), roughness: 0.4 })), r = new THREE.Mesh(K, rand); r.scale.setScalar(1.09); m.castShadow = true; leib.position.y = 0.3; leib.add(m, r);
      const fuesse = [-1, 1].map((s) => { const q = new THREE.Mesh(F, fuss); q.position.set(s * 0.12, 0.05, 0.04); o.add(q); return q; }); o.add(leib); o.visible = false; welt.add(o); return { o, leib, fuesse, nr: -1, tief: 0 };
    });
  }
  schritt(dt, L) {
    for (const B of this.L) if (!L.some((s) => s.nr === B.nr)) { B.nr = -1; B.o.visible = false; }
    for (const s of L) {
      let B = this.L.find((b) => b.nr === s.nr); if (!B) { B = this.L.find((b) => b.nr < 0); if (!B) continue; B.nr = s.nr; B.gier = s.gier; B.o.visible = true; }
      const k = s.k, auf = klemm(s.t / SMILEY.schluepft), g = auf * (1.6 - 0.6 * auf), d = s.gier - B.gier; B.gier += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, 12 * dt);
      const v = klemm((k.vy || 0) / 5, -1, 1), tief = k.boden || Math.abs(k.vy) < 0.4 ? 0.2 : 0; B.tief += (tief - B.tief) * Math.min(1, 18 * dt); const y = 1 + 0.2 * Math.abs(v) - B.tief;
      B.o.position.set(k.x, k.y, k.z); B.o.rotation.y = B.gier; B.o.scale.setScalar(Math.max(0.01, g)); B.leib.scale.set(1 / Math.sqrt(y), y, 1 / Math.sqrt(y)); B.leib.rotation.x = s.springt ? 0.35 : -v * 0.15;
      B.fuesse.forEach((q, i) => { q.rotation.x = v * 0.6; q.position.y = 0.05 - 0.04 * Math.max(0, v); q.position.z = 0.04 + (i ? 1 : -1) * 0.05 * Math.sin(s.t * 14); });
      if (s.rest < 1.5 && Math.sin(s.t * 26) > 0.4) B.o.scale.multiplyScalar(1.1);   // zittert, bevor er von selbst platzt
    }
  }
}
