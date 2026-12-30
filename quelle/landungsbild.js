// Bild der Landeschiffe: kantiger Rumpf mit Cockpit-Leiste, vier schwenkbare Triebwerke mit Glut und Schubkegel,
// rote Positionslichter, ein offener Frachtraum, der beim Absetzen orange leuchtet, und ein Lichtkegel auf die Straße.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ausModell, plattenStoff } from './flotte.js';

const _v = new THREE.Vector3();

function farbig(geo, hex, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)));
  g.translate(x, y, z);
  const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
const K = (x, y, z) => new THREE.BoxGeometry(x, y, z);

// Vorne ist -z.
function rumpf() {
  const keil = new THREE.CylinderGeometry(0.9, 2.2, 7.5, 6, 1);   // sechskantiger Keil, vorne schmal
  return mergeGeometries([
    farbig(keil, '#2e3239', 0, 0, -0.3, Math.PI / 2, 0, 0),
    farbig(K(5.4, 1.1, 5.2), '#24272d', 0, 0.35, 1.6),
    farbig(K(3.2, 0.7, 6.2), '#3a3f47', 0, 1.1, 0.4),             // Rücken
    farbig(K(0.5, 1.6, 2.4), '#1c1f24', 0, 1.8, 2.6),             // Finne
    farbig(K(7.6, 0.28, 2.0), '#2a2e34', 0, 0.2, 1.8),            // Tragflächen
    farbig(K(2.2, 0.25, 0.9), '#b8331f', 0, 1.47, -0.6),          // Abzeichen der Legion
    farbig(K(3.6, 0.5, 3.4), '#15171b', 0, -0.7, 1.4),            // Frachtraum unten
  ]);
}
function triebwerk() {
  return mergeGeometries([
    farbig(new THREE.CylinderGeometry(0.62, 0.72, 1.5, 10), '#33373e'),
    farbig(new THREE.CylinderGeometry(0.74, 0.74, 0.18, 10), '#16181c', 0, -0.72, 0),
  ]);
}

export class Landungsbild {
  // modelle: legion.glb – skyhook (flying crane, ducts, riveter pods and docked drones baked in) and skyhook_last
  // (a Walker hanging by its lifting eye); without them the old wedge ship
  constructor(scene, rauch, schuss, modelle = null) {
    const modell = modelle && modelle.skyhook;
    this.scene = scene; this.rauch = rauch; this.schuss = schuss;
    this.stoff = modell ? plattenStoff() : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.65 });
    this.sky = !!modell;
    if (modell && typeof document !== 'undefined') {   // the mark of the relief teams (offenbild.js, zelt) on both flanks
      const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#d8313b'; x.fillRect(6, 24, 46, 16); x.fillRect(21, 9, 16, 46); x.fillStyle = '#1d3a66'; x.font = 'italic 900 56px sans-serif'; x.textBaseline = 'middle'; x.fillText('HELIOS RELIEF', 66, 34, 440);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.schrift = new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }); this.schriftGeo = new THREE.PlaneGeometry(2.4, 0.3);
    }
    if (modell && modelle.skyhook_last) this.last = ausModell(modelle.skyhook_last);
    if (modell) { [this.rumpfGeo, this.glutGeo] = ausModell(modell); this.glutStoff = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); } else this.rumpfGeo = rumpf();
    this.twGeo = triebwerk();
    this.glut = new THREE.MeshBasicMaterial({ color: 0xff8a3a });
    this.schub = new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this.rotLicht = new THREE.MeshBasicMaterial({ color: 0xff2010 });
    this.schubLeicht = new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this.cockpit = new THREE.MeshBasicMaterial({ color: 0xffb040 });
    this.kegelStoff = new THREE.MeshBasicMaterial({ color: 0xffa050, transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this.bilder = new Map();
    // roof grab: four claw arms that reach down to the roof and hold on while the Walkers drop (player, 10 Dec)
    this.armGeo = new THREE.BoxGeometry(0.26, 0.26, 1).translate(0, 0, 0.5);
    this.klaueGeo = mergeGeometries([new THREE.BoxGeometry(0.7, 0.22, 0.7), new THREE.BoxGeometry(0.16, 0.6, 0.16).translate(0.3, -0.3, 0.3), new THREE.BoxGeometry(0.16, 0.6, 0.16).translate(-0.3, -0.3, -0.3), new THREE.BoxGeometry(0.16, 0.6, 0.16).translate(0.3, -0.3, -0.3), new THREE.BoxGeometry(0.16, 0.6, 0.16).translate(-0.3, -0.3, 0.3)]);
    this.armStoff = new THREE.MeshStandardMaterial({ color: 0x2c3038, roughness: 0.45, metalness: 0.6 });
    this.klaueStoff = new THREE.MeshStandardMaterial({ color: 0xff7a1f, roughness: 0.5, metalness: 0.3, emissive: 0x401008 });
  }

  _baue() {
    const o = new THREE.Group();
    const r = new THREE.Mesh(this.rumpfGeo, this.stoff); r.castShadow = true; o.add(r);
    const S = this.sky;
    if (S) o.add(new THREE.Mesh(this.glutGeo, this.glutStoff));
    else { const ck = new THREE.Mesh(K(1.4, 0.22, 1.6), this.cockpit); ck.position.set(0, 0.85, -2.6); o.add(ck); }
    const tw = [];
    // Skyhook: the ducts are part of the hull, here only their glow and thrust (they tilt as a whole)
    for (const [x, z] of S ? [[-2.78, -2.4], [2.78, -2.4], [-2.78, 2.6], [2.78, 2.6]] : [[-3.2, -0.6], [3.2, -0.6], [-2.6, 3.4], [2.6, 3.4]]) {
      const g = new THREE.Group(); g.position.set(x, S ? 0.38 : 0.1, z); o.add(g);
      if (!S) { const m = new THREE.Mesh(this.twGeo, this.stoff); m.castShadow = true; g.add(m); }
      if (!S) { const gl = new THREE.Mesh(new THREE.CircleGeometry(0.6, 12), this.glut); gl.rotation.x = Math.PI / 2; gl.position.y = -0.82; g.add(gl); }   // Skyhook: the ember ring is in the model
      const s = new THREE.Mesh(new THREE.ConeGeometry(S ? 0.85 : 0.62, S ? 2.4 : 3.2, 12, 1, true), S ? this.schubLeicht : this.schub); s.rotation.x = Math.PI; s.position.y = S ? -1.4 : -2.4; s.visible = !S; g.add(s);   // Skyhook: keine Lichtkegel (Nutzer 10 Dec)
      tw.push({ g, s });
    }
    const lichter = [];
    for (const [x, y, z] of S ? [[-4.05, 0.38, -2.4], [4.05, 0.38, 2.6], [0, 1.0, 3.6]] : [[-3.8, 0.3, 1.8], [3.8, 0.3, 1.8], [0, 2.7, 3.6]]) {
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 4), this.rotLicht); l.position.set(x, y, z); o.add(l); lichter.push(l);
    }
    const bucht = new THREE.Mesh(S ? new THREE.PlaneGeometry(0.6, 6.4) : new THREE.PlaneGeometry(3.2, 3.0), new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide }));
    bucht.rotation.x = Math.PI / 2; if (S) bucht.position.set(0, -0.64, 0.1); else bucht.position.set(0, -0.96, 1.4); o.add(bucht);
    const kegel = new THREE.Mesh(new THREE.ConeGeometry(4, 12, 16, 1, true), this.kegelStoff);
    kegel.position.y = -7; o.add(kegel);
    // Walkers on the five hooks (front first); one drops off per robot unloaded
    const haken = [];
    if (S && this.last) for (const x of [2.3, 1.1, -0.1, -1.3, -2.5]) {
      const h = new THREE.Group(); h.position.set(0, -0.96, -x); o.add(h); haken.push(h);
      const k = new THREE.Mesh(this.last[0], this.stoff); k.castShadow = true; h.add(k); h.add(new THREE.Mesh(this.last[1], this.glutStoff));
    }
    if (S && this.schrift) for (const x of [-1, 1]) { const t = new THREE.Mesh(this.schriftGeo, this.schrift); t.position.set(x * 0.775, 0.235, 0.2); t.rotation.y = x * Math.PI / 2; o.add(t); }
    this.scene.add(o);
    return { o, tw, lichter, bucht, kegel, haken, staub: 0 };
  }

  dazu(s) { this.bilder.set(s.nr, { ...this._baue(), s }); }

  weg(s, zerstoert = false) {
    const b = this.bilder.get(s.nr);
    if (!b) return;
    this.scene.remove(b.o); if (b.arme) for (const m of b.arme) this.scene.remove(m.a, m.k); this.bilder.delete(s.nr);
    if (zerstoert) for (let k = 0; k < 6; k++) this.schuss.funkenWurf(_v.set(s.x + (Math.random() - 0.5) * 6, s.y, s.z + (Math.random() - 0.5) * 6), { x: 0, y: 0.5, z: 0 }, 14, [1.0, 0.6, 0.2], 10);
  }

  leeren() { for (const b of this.bilder.values()) { this.scene.remove(b.o); if (b.arme) for (const m of b.arme) this.scene.remove(m.a, m.k); } this.bilder.clear(); }

  schritt(dt, schiffe, zeit) {
    for (const s of schiffe) {
      let b = this.bilder.get(s.nr);
      if (!b) { this.dazu(s); b = this.bilder.get(s.nr); }
      const o = b.o;
      o.position.set(s.x, s.y, s.z);
      o.rotation.set(0, 0, 0);
      o.rotateY(s.gier + Math.PI); o.rotateX(s.neig);
      const schwebt = s.zustand === 'absetzen';
      // Triebwerke kippen beim Anflug nach vorn, beim Schweben senkrecht
      const kipp = s.zustand === 'anflug' ? 0.7 * (1 - Math.min(1, s.t / 3.5)) : s.zustand === 'abflug' ? 0.8 * Math.min(1, s.t / 1.5) : 0;
      for (const t of b.tw) {
        t.g.rotation.x = kipp;
        const f = 0.85 + 0.3 * Math.sin(zeit * 40 + t.g.position.x);
        t.s.scale.set(1, (schwebt ? 1.25 : 0.9) * f, 1);
      }
      const an = Math.sin(zeit * 6 + s.nr) > 0.4;
      for (const l of b.lichter) l.visible = an;
      b.bucht.material.color.setHex(schwebt ? 0xff7a2a : 0x000000);
      b.kegel.visible = schwebt;
      if (b.haken.length) { const n = Math.min(5, s.fracht.filter((a) => a !== 'krabbler').length); b.haken.forEach((h, i) => { h.visible = i < n; }); }
      if (s.getroffen > 0) b.o.children[0].material = this.cockpit; else b.o.children[0].material = this.stoff;
      // Staub auf der Straße, solange es tief schwebt
      if (schwebt && this.rauch && !s.dach) { b.staub -= dt; if (b.staub <= 0) { b.staub = 0.35; this.rauch.staub(s.x, s.z, 4); } }
      if (s.dach) this._greifer(b, s, dt);
    }
    for (const [nr, b] of this.bilder) if (!schiffe.includes(b.s)) { this.scene.remove(b.o); if (b.arme) for (const m of b.arme) this.scene.remove(m.a, m.k); this.bilder.delete(nr); }
  }

  // claw arms from the hull's corners down to the roof: they shoot out when it hovers, and pull in before it leaves
  _greifer(b, s, dt) {
    const d = s.dach, haelt = s.zustand === 'absetzen';
    b.griff = Math.max(0, Math.min(1, (b.griff || 0) + (haelt && s.t > 0.25 ? dt * 2.2 : -dt * 3)));
    if (!b.arme) {
      if (!b.griff) return;
      b.arme = [0, 1, 2, 3].map(() => ({ a: new THREE.Mesh(this.armGeo, this.armStoff), k: new THREE.Mesh(this.klaueGeo, this.klaueStoff) }));
      for (const m of b.arme) this.scene.add(m.a, m.k);
    }
    const g = b.griff * b.griff * (3 - 2 * b.griff), c = Math.cos(s.gier), sn = Math.sin(s.gier);
    b.arme.forEach((m, i) => {
      const sx = i & 1 ? 1 : -1, sz = i & 2 ? 1 : -1;
      const ax = s.x + (sx * 1.7 * c + sz * 1.5 * sn), az = s.z + (-sx * 1.7 * sn + sz * 1.5 * c), ay = s.y - 0.9;
      // the roof spot under this corner, pulled in to stay on the roof (roof frame: c, s like the collision boxes)
      let rx = ax + (ax - s.x) * 1.6 - d.cx, rz = az + (az - s.z) * 1.6 - d.cz;
      let lx = rx * d.c + rz * d.s, lz = -rx * d.s + rz * d.c;
      lx = Math.max(-d.hw + 0.5, Math.min(d.hw - 0.5, lx)); lz = Math.max(-d.hd + 0.5, Math.min(d.hd - 0.5, lz));
      const zx = d.cx + lx * d.c - lz * d.s, zz = d.cz + lx * d.s + lz * d.c, zy = d.y + 0.35;
      _v.set(ax + (zx - ax) * g, ay + (zy - ay) * g, az + (zz - az) * g);
      m.a.position.set(ax, ay, az); m.a.lookAt(_v); m.a.scale.set(1, 1, Math.max(0.01, _v.distanceTo(m.a.position)));
      m.k.position.copy(_v); m.k.rotation.y = s.gier; m.a.visible = m.k.visible = g > 0.01;
    });
  }
}
