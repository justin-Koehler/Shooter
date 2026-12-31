// Farbe, die an Wänden herunterläuft (Justin, 31.12., 14:49). Ein Vorrat fester Größe: der älteste Läufer weicht dem neuen.
import * as THREE from 'three';

const N = 48, DAUER = 12, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _f = new THREE.Color(), OBEN = new THREE.Vector3(0, 1, 0);

function form() {   // schmaler Lauf, unten ein dicker Tropfen
  const c = document.createElement('canvas'); c.width = 32; c.height = 128; const x = c.getContext('2d'); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = 'round';
  x.lineWidth = 7; x.beginPath(); x.moveTo(16, 6); x.lineTo(16, 112); x.stroke(); x.beginPath(); x.arc(16, 114, 11, 0, 7); x.fill(); x.beginPath(); x.ellipse(16, 6, 14, 6, 0, 0, 7); x.fill(); return new THREE.CanvasTexture(c);
}

export class Laeufer {
  constructor(welt) {
    const m = this.m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ map: form(), alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }), N);
    m.frustumCulled = false; this.liste = Array.from({ length: N }, () => ({ rest: 0, p: new THREE.Vector3(), q: new THREE.Quaternion() })); this.nr = 0;
    for (let i = 0; i < N; i++) { m.setMatrixAt(i, _m.makeScale(0, 0, 0)); m.setColorAt(i, _f.set('#fff')); } welt.add(m);
  }
  // p: Punkt an der Wand, n: ihre Normale
  dazu(p, n, farbe) {
    const i = this.nr = (this.nr + 1) % N, l = this.liste[i]; l.rest = DAUER; l.t = 0; l.lang = 0.18 + Math.random() * 0.4; l.breit = 0.03 + Math.random() * 0.03;
    l.p.copy(p).addScaledVector(_p.set(n.x, n.y, n.z), 0.035); l.q.setFromAxisAngle(OBEN, Math.atan2(n.x, n.z)); this.m.setColorAt(i, _f.set(farbe)); this.m.instanceColor.needsUpdate = true;
  }
  schritt(dt) {
    let neu = false;
    for (let i = 0; i < N; i++) { const l = this.liste[i]; if (l.rest <= 0) continue; l.rest -= dt; l.t += dt; neu = true;
      const lauf = 1 - Math.exp(-l.t * 1.6), weg = Math.min(1, Math.max(0, l.rest) / 1.5);
      this.m.setMatrixAt(i, _m.compose(l.p, _q.copy(l.q), _s.set(l.breit * weg, l.rest > 0 ? l.lang * lauf : 0, 1))); }
    if (neu) this.m.instanceMatrix.needsUpdate = true;
  }
  leeren() { for (const l of this.liste) if (l.rest > 0) l.rest = 1e-6; }
}
