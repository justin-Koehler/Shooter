// What one sees and hears of the seven seconds (risssequenz.js): a few local things placed in front of where one looks when
// it begins. Simple means on purpose: no second city, only echo walls, ghosts, lines and one tear. What it leaves behind
// (car, can, glass) is in the group 'riss', takt() in risssequenz.js clears it when the story has moved on.
import * as THREE from 'three';

const ROT = new THREE.Color(2.6, 0.25, 0.2), GOLD = new THREE.Color(2.4, 1.7, 0.5);
const licht = (farbe, deck = 1) => new THREE.MeshBasicMaterial({ color: farbe, transparent: deck < 1, opacity: deck, depthWrite: deck >= 1, side: THREE.DoubleSide });
const netz = (geo, mat) => new THREE.Mesh(geo, mat);
const zackig = (punkte, mat, dick) => netz(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0), punkte.length * 3, dick, 4), mat);

export class Rissbild {
  constructor(S) {
    const d = S.d, k = d.spieler.k, g = d.spieler.gier;
    Object.assign(this, { S, d, B: S.bild, ruhig: !d.spieler.wackeln, da: [], t: 0 });
    this.vor = [-Math.sin(g), -Math.cos(g)]; this.quer = [Math.cos(g), -Math.sin(g)]; this.gier = g; this.fuss = [k.x, k.y, k.z];
    this.bus = d.klang.aus?.gain;
  }
  // a place `weit` metres ahead and `seit` metres to the right of where it began
  ort(weit, seit = 0) { const [x, , z] = this.fuss; return [x + this.vor[0] * weit + this.quer[0] * seit, z + this.vor[1] * weit + this.quer[1] * seit]; }
  // a thing of the sequence; o faces the player, hoch above his feet; lauf(t since it appeared, dt)
  dazu(o, weit, seit, hoch, lauf = null) {
    const [x, z] = this.ort(weit, seit); o.position.set(x, this.fuss[1] + hoch, z); o.rotation.y = this.gier;
    const q = this.B._dazu(o, null, 'riss'), ab = this.t; if (!o.userData.fremd) q.eigen = true; q.lauf = (_, dt) => lauf?.(this.t - ab, dt); this.da.push(q); return q;
  }
  stille(an) { const c = this.d.klang.ctx; if (!c || !this.bus) return; this.bus.cancelScheduledValues(c.currentTime); this.bus.setTargetAtTime(an ? 0.04 : 1, c.currentTime, an ? 0.12 : 0.02); }

  sekunde(n) { this['s' + n](); }
  // 1: everything electric falls silent, a pigeon stops in the middle of a wing beat
  s1() {
    this.stille(true);
    const taube = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x9aa3b8, roughness: 0.8, side: THREE.DoubleSide });
    taube.add(netz(new THREE.SphereGeometry(0.11, 10, 8).scale(1, 0.8, 1.7), m));
    for (const s of [-1, 1]) { const f = netz(new THREE.PlaneGeometry(0.34, 0.16).rotateX(-Math.PI / 2).translate(s * 0.2, 0, 0), m); f.rotation.z = s * 0.7; taube.add(f); }
    this.dazu(taube, 3.6, -1.3, 2.1);
  }
  // 2: a coffee cup falls and stops a few centimetres above the ground
  s2() {
    const becher = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.6 });
    becher.add(netz(new THREE.CylinderGeometry(0.09, 0.065, 0.2, 14), m));
    for (let i = 0; i < 6; i++) { const t = netz(new THREE.SphereGeometry(0.022, 6, 5), new THREE.MeshStandardMaterial({ color: 0x5a3018 })); t.position.set(0.05 + i * 0.035, 0.14 + Math.sin(i * 1.7) * 0.05, 0); becher.add(t); }
    this.dazu(becher, 2.4, 0.7, 1.1, (t) => { becher.position.y = this.fuss[1] + Math.max(0.16, 1.1 - t * t * 4); becher.rotation.z = Math.min(1.9, t * 3); });
  }
  // 3: the shadows walk although the sun does not (himmel.js schattenDreh, see schritt)
  s3() {}
  // 4: the same street a second time, broken; people stand elsewhere; a girl beats against a pane
  s4() {
    const wand = licht(0x5a34d8, 0.34), kante = new THREE.LineBasicMaterial({ color: new THREE.Color(0.9, 0.7, 2.2) });
    for (const [weit, seit, b, h, schief] of [[13, -7, 4, 7, 0.09], [15, -2, 5, 4.5, -0.05], [14, 4.5, 4.5, 8, -0.12], [17, 9, 5, 5.5, 0.2]]) {
      const haus = new THREE.Group(), form = new THREE.Shape([[-b / 2, 0], [-b / 2, h], [-b / 6, h * 0.72], [b / 8, h * 0.9], [b / 2, h * 0.55], [b / 2, 0]].map((p) => new THREE.Vector2(...p)));
      for (let y = 0.8; y < h * 0.5; y += 1.5) for (let x = -b / 2 + 0.5; x < b / 2 - 0.9; x += 1.3) form.holes.push(new THREE.Path([[x, y], [x + 0.6, y], [x + 0.6, y + 0.8], [x, y + 0.8]].map((p) => new THREE.Vector2(...p))));
      const geo = new THREE.ShapeGeometry(form), rand = new THREE.LineSegments(new THREE.EdgesGeometry(geo), kante); haus.add(netz(geo, wand), rand); this.dazu(haus, weit, seit, 0); haus.rotation.z = schief;
    }
    const geist = licht(0xb9a4ff, 0.3);
    for (const [weit, seit, i] of [[8, -3.5, 2], [10, 1.8, 5], [9, 4.4, 1]]) this.figur(weit, seit, i, {}).traverse((m) => { if (m.isMesh) { m.material = geist; m.castShadow = false; } });
    this.mia = this.figur(4.6, -0.4, 3, { kind: true, farbe: '#d8486a' });
    const scheibe = netz(new THREE.PlaneGeometry(1.8, 2.2), licht(0xbfe8ff, 0.14)); this.dazu(scheibe, 4.1, -0.4, 1.1, (t) => { scheibe.material.opacity = 0.12 + Math.max(0, Math.sin(t * 9)) ** 8 * 0.3; });
  }
  figur(weit, seit, i, mehr) { const [x, z] = this.ort(weit, seit), q = this.B.mensch(x, z, i, { gruppe: 'riss', gier: this.gier, ...mehr }); this.da.push(q); return q.fig; }
  // 5: red and gold lines run through the architecture, a shadow moves although time stands still
  s5() {
    for (let i = 0; i < 10; i++) {
      const x = -9 + i * 2 + Math.sin(i * 7.3), L = [[0, 0, 0]]; for (let j = 1; j < 7; j++) L.push([Math.sin(i * 3 + j * 2.1) * 0.7, j * 0.85, 0]);
      const linie = zackig(L, licht(i % 2 ? ROT : GOLD), 0.025); this.dazu(linie, 11 + (i % 3), x, 0, (t) => { linie.scale.y = Math.min(1, t * 1.4); });
    }
    const schatten = new THREE.Group(), m = licht(0x07040f, 0.85);
    const leib = netz(new THREE.CapsuleGeometry(0.28, 1.1, 4, 8), m), kopf = netz(new THREE.SphereGeometry(0.19, 10, 8), m); leib.position.y = 0.85; kopf.position.y = 1.8; schatten.add(leib, kopf);
    this.dazu(schatten, 10, 6, 0, (t) => { const [x, z] = this.ort(10, 6 - t * 6); schatten.position.x = x; schatten.position.z = z; });
  }
  // 6: voices, and a red paper crane flies backwards through the picture
  s6() {
    this.d.anzeige.rede('A voice', 'Can you hear me?', 2);
    const kranich = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xe2303a, side: THREE.DoubleSide });
    const blatt = (...p) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const n = netz(g, m); kranich.add(n); return n; };
    const fluegel = [-1, 1].map((s) => blatt(0, 0, -0.07, 0, 0, 0.07, s * 0.32, 0.12, 0));
    blatt(0, 0.01, 0, -0.26, 0.14, 0, -0.07, -0.02, 0); blatt(0, 0.01, 0, 0.24, 0.13, 0, 0.07, -0.02, 0);
    this.dazu(kranich, 2.6, -2.6, 1.7, (t) => { const [x, z] = this.ort(2.6, -2.6 + t * 3.4); kranich.position.set(x, this.fuss[1] + 1.7 + Math.sin(t * 3) * 0.2, z); fluegel.forEach((f, i) => { f.rotation.z = (i ? 1 : -1) * Math.sin(t * 14) * 0.6; }); });
  }
  // 7: absolute silence, a deep tear in the air, and Jonas looking at himself
  s7() {
    this.d.klang.taub(1.2);
    const L = [[0, 0, 0], [0.18, 0.5, 0], [-0.14, 0.95, 0], [0.22, 1.5, 0], [-0.1, 2, 0], [0.12, 2.6, 0], [0, 3.1, 0]], riss = new THREE.Group();
    riss.add(zackig(L, licht(GOLD), 0.035));
    for (const s of [-1, 1]) riss.add(zackig(L.map(([x, y], i) => [x + s * (i && i < 6 ? 0.13 + 0.05 * Math.sin(i * 5) : 0), y, 0]), licht(ROT), 0.012));
    this.dazu(riss, 3.4, 0, 0.1, (t) => { riss.scale.set(1 + t * 1.6, 1, 1); });
    const [x, z] = this.ort(4, 0), held = this.B.held('funke');
    if (held) { held.userData.fremd = true; this.dazu(held, 4, 0, 0); held.rotation.y = this.gier; held.position.set(x, this.fuss[1], z); } else this.figur(4, 0, 0, { farbe: '#3a3340' });
  }

  schritt(dt, t) {
    this.t += dt;
    const h = this.d.himmel; if (h) h.schattenDreh = t < 2 ? 0 : Math.min(1.2, (t - 2) * 0.5);
    if (this.mia) { const arm = this.mia.children[0]?.teil?.arm_r; if (arm) arm.rotation.x = 1.6 + Math.max(0, Math.sin((t - 3) * 9)) * 0.9; }
  }

  // bruch: time comes back all at once. false: only clear up (left or fell in the middle of it)
  ende(bruch) {
    for (const q of this.da) this.B.weg(q);
    this.stille(false); if (this.d.himmel) this.d.himmel.schattenDreh = 0;
    if (!bruch) return;
    const d = this.d, k = d.spieler.k;
    if (!this.ruhig) { this.S.karte.weiss(); d.bild.schlag(); } else { d.blende(0.6, 0.15); this.S._spaeter(0.25, () => d.blende(0, 0.8)); }   // no flash for those who switched flashes off
    d.spieler.beben = 2; d.klang.explosion(6, 1.6); d.klang.taub(5); d.klang.donner(true); d.klang.blech(8, true);
    d.spiel.unterwegs?.melde('explosion', { x: k.x, z: k.z, stark: 2 });   // people run, cars react
    // glass rains down from the fronts
    const glas = licht(0xcfeaff, 0.5);
    for (let i = 0; i < 24; i++) {
      const [gx, gz] = this.ort(3 + (i % 7), Math.sin(i * 12.9) * 5), s = netz(new THREE.CircleGeometry(0.06 + (i % 4) * 0.025, 3), glas); s.position.set(gx, k.y + 2.5 + (i % 5) * 0.6, gz);
      const G = this.B._dazu(s, null, 'riss'); G.eigen = true; let v = 0; G.lauf = (_, dt) => { const boden = k.y + 0.02; if (s.position.y <= boden) { s.rotation.x = -Math.PI / 2; return; } v += 9.8 * dt; s.position.y = Math.max(boden, s.position.y - v * dt); s.rotation.x += dt * 6; s.rotation.y += dt * 4; };
    }
    // the can falls out of his hand
    const dose = netz(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0xff9a1f, metalness: 0.5, roughness: 0.4 }));
    const [x, z] = this.ort(1.1, 0.3); dose.position.set(x, k.y + 1.2, z); const D = this.B._dazu(dose, null, 'riss'); D.eigen = true;
    let v = 0; D.lauf = (_, dt) => { const boden = this.B.boden(x, z) + 0.05; v += 9.8 * dt; dose.position.y = Math.max(boden, dose.position.y - v * dt); if (dose.position.y > boden) dose.rotation.x += dt * 7; else dose.rotation.z = Math.PI / 2; };
    // a car goes into the bus shelter
    const wagen = this.B.auto(13, 29, 1.9, 'riss', '#c9a13a', true); let s = 0;
    wagen.lauf = (_, dt) => { s = Math.min(1, s + dt / 0.6); wagen.o.position.x = 13 - 4.2 * s; wagen.o.position.z = 29 - 1.2 * s; wagen.o.rotation.z = s < 1 ? 0 : 0.07; };
    for (const [px, pz] of [[8.4, 27.6], [k.x + this.vor[0] * 5, k.z + this.vor[1] * 5]]) d.funken(px, this.B.boden(px, pz) + 1.4, pz);
  }
}
