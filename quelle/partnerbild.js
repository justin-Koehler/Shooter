// The other player, seen from outside: a simple body in the hero's colour, a light so you find each other in the dark,
// and a name over the head.
import * as THREE from 'three';

const FARBE = { funke: 0xff7a1f, volta: 0xb48cff, granit: 0x9aa4b2 };
const NAME = { funke: 'FUNKE', volta: 'VOLTA', granit: 'GRANIT' };

function schild(text, farbe) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const x = c.getContext('2d');
  x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 8; x.strokeStyle = 'rgba(0,0,0,0.75)'; x.strokeText(text, 128, 34);
  x.fillStyle = '#' + farbe.toString(16).padStart(6, '0'); x.fillText(text, 128, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false }));
  s.scale.set(1.6, 0.4, 1); s.renderOrder = 10;
  return s;
}

export class Partnerbild {
  constructor(scene) {
    this.scene = scene; this.gruppe = new THREE.Group(); this.gruppe.visible = false; scene.add(this.gruppe);
    this.held = null; this.schritt = 0;
  }
  _baue(held) {
    const g = this.gruppe; while (g.children.length) g.remove(g.children[0]);
    const f = FARBE[held] || 0xffffff;
    const anzug = new THREE.MeshStandardMaterial({ color: 0x2a2f3a, roughness: 0.7, metalness: 0.2 });
    const farbe = new THREE.MeshStandardMaterial({ color: f, emissive: f, emissiveIntensity: 0.6, roughness: 0.5 });
    const koerper = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.75, 4, 10), anzug); koerper.position.y = 1.05;
    const brust = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.3), farbe); brust.position.set(0, 1.3, 0.02);
    const kopf = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), anzug); kopf.position.y = 1.72;
    const visier = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.1), farbe); visier.position.set(0, 1.74, -0.16);
    this.beine = [-0.13, 0.13].map((x) => { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.5, 3, 8), anzug); b.position.set(x, 0.38, 0); g.add(b); return b; });
    this.arme = [-0.4, 0.4].map((x) => { const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.5, 3, 8), anzug); a.position.set(x, 1.15, 0); g.add(a); return a; });
    const licht = new THREE.PointLight(f, 6, 9, 2); licht.position.y = 2.2;
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 28), new THREE.MeshBasicMaterial({ color: f, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04;
    const name = schild(NAME[held] || held.toUpperCase(), f); name.position.y = 2.35;
    for (const m of [koerper, brust, kopf, visier]) m.castShadow = true;
    g.add(koerper, brust, kopf, visier, licht, ring, name);
    this.held = held;
  }
  // p: { x, y (feet), z, gier, held, tempo, tot }
  zeige(p, dt) {
    if (!p) { this.gruppe.visible = false; return; }
    if (p.held !== this.held) this._baue(p.held || 'volta');
    const g = this.gruppe; g.visible = true;
    g.position.set(p.x, p.y, p.z); g.rotation.y = p.gier || 0;
    this.schritt += dt * Math.min(12, (p.tempo || 0) * 1.6);
    const w = Math.sin(this.schritt) * Math.min(0.7, (p.tempo || 0) * 0.1);
    this.beine[0].rotation.x = w; this.beine[1].rotation.x = -w;
    this.arme[0].rotation.x = -w; this.arme[1].rotation.x = w;
    g.rotation.z = p.tot ? Math.PI / 2 : 0;
  }
}
