// Picture of Funke's fire: burning patches on the ground (flickering glow) and the lobbed fire grenades.
import * as THREE from 'three';

const MAX = 32;

function glutTextur() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), v = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  v.addColorStop(0, 'rgba(255,200,110,1)'); v.addColorStop(0.35, 'rgba(255,110,25,0.8)'); v.addColorStop(0.75, 'rgba(200,60,10,0.3)'); v.addColorStop(1, 'rgba(120,20,0,0)');
  g.fillStyle = v; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export class Feuerbild {
  constructor(scene) {
    const tex = glutTextur(), kreis = new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2);
    this.flecken = [];
    for (let i = 0; i < MAX; i++) {
      const m = new THREE.Mesh(kreis, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.renderOrder = 2; m.visible = false; scene.add(m); this.flecken.push(m);
    }
    const kugel = new THREE.SphereGeometry(0.16, 10, 8);
    this.kugeln = [];
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(kugel, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.1, 0.3), toneMapped: false }));
      m.visible = false; scene.add(m); this.kugeln.push(m);
    }
    // flamethrower: a pool of flame puffs that fly out of the muzzle, grow and cool from white-yellow to dark red
    this.puffs = [];
    const ptex = glutTextur();
    for (let i = 0; i < 170; i++) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: ptex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      m.visible = false; scene.add(m);
      this.puffs.push({ m, alter: 9, leben: 0.5, v: new THREE.Vector3() });
    }
    this.naechster = 0; this.zeit = 0;
  }

  // o: muzzle, d: direction (unit), dt: frame time. Call every frame while the flamethrower burns.
  flamme(o, d, dt, reichweite = 12) {
    const n = Math.max(2, Math.round(dt * 160));
    const tempo = reichweite / 0.45;
    for (let i = 0; i < n; i++) {
      const P = this.puffs[this.naechster]; this.naechster = (this.naechster + 1) % this.puffs.length;
      P.alter = Math.random() * dt; P.leben = 0.38 + Math.random() * 0.14;
      P.m.position.copy(o).addScaledVector(d, Math.random() * 0.4);
      P.v.set(d.x + (Math.random() - 0.5) * 0.22, d.y + (Math.random() - 0.5) * 0.16, d.z + (Math.random() - 0.5) * 0.22).normalize().multiplyScalar(tempo * (0.85 + Math.random() * 0.3));
      P.m.visible = true;
    }
  }

  _zunge(f) {
    const P = this.puffs[this.naechster]; this.naechster = (this.naechster + 1) % this.puffs.length;
    const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * f.r * 0.85;
    P.alter = 0; P.leben = 0.55 + Math.random() * 0.35; P.m.visible = true;
    P.m.position.set(f.x + Math.cos(a) * r, 0.25, f.z + Math.sin(a) * r);
    P.v.set((Math.random() - 0.5) * 0.6, 2.2 + Math.random() * 1.6, (Math.random() - 0.5) * 0.6);
  }

  _puffs(dt) {
    for (const P of this.puffs) {
      if (!P.m.visible) continue;
      P.alter += dt;
      const t = P.alter / P.leben;
      if (t >= 1) { P.m.visible = false; continue; }
      P.v.multiplyScalar(Math.pow(0.18, dt)); P.v.y += 6 * dt;   // slows down and rises
      P.m.position.addScaledVector(P.v, dt);
      const g = 0.2 + t * 2.6; P.m.scale.set(g, g, 1);
      // white-yellow → orange → dark red
      P.m.material.color.setRGB(1, Math.max(0.15, 0.95 - t * 1.2), Math.max(0, 0.6 - t * 1.6));
      P.m.material.opacity = (t < 0.1 ? t / 0.1 : 1 - (t - 0.1) / 0.9) * (0.22 + 0.2 * t);
    }
  }

  // felder: [{ x, z, r, t }], granaten: [{ p: {x,y,z} }]
  schritt(dt, felder, granaten) {
    this.zeit += dt; this._puffs(dt);
    for (let i = 0; i < MAX; i++) {
      const m = this.flecken[i], f = felder && felder[i];
      m.visible = !!f;
      if (!f) continue;
      const fl = 0.85 + 0.15 * Math.sin(this.zeit * 17 + i * 2.1) * Math.sin(this.zeit * 7.3 + i);
      m.position.set(f.x, 0.07 + i * 0.002, f.z); m.scale.setScalar(f.r * 1.15 * fl);
      m.material.opacity = Math.min(1, f.t * 1.5) * 0.6;
      // flame tongues rising out of the patch
      if (Math.random() < dt * 14 * f.r / 3) this._zunge(f);
    }
    for (let i = 0; i < this.kugeln.length; i++) {
      const m = this.kugeln[i], g = granaten[i];
      m.visible = !!g; if (g) m.position.set(g.p.x, g.p.y, g.p.z);
    }
  }
}
