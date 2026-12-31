// What one sees and hears of the seven seconds (risssequenz.js): a few local things placed in front of where one looks when
// it begins. Simple means on purpose: no second city, only echo walls, ghosts, lines and one tear. What it leaves behind
// (car, can, glass) is in the group 'riss', takt() in risssequenz.js clears it when the story has moved on.
import * as THREE from 'three';
import { ladeBahn as ladeZug } from './fahrzeuge.js';
import { STIMMEN } from './risssequenz.js';

export { ladeZug };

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
    this.dazu(taube, 3.6, -1.3, 2.1); this.zugKommt();
  }
  // 1 also: a train of Line A comes overhead on the real line (hochbahn.js) and stops dead at second 2
  zugKommt() {
    const B = this.d.spiel.unterwegs?.bahn; if (!B || !B.dienst) return;
    const [px, pz] = this.ort(8), q = { s: 0, d: 0 }, nah = B.gleise.map((g) => ({ g, ...g.nah(px, pz, q) })).sort((a, b) => a.d - b.d)[0];
    if (nah.d > 60 || !nah.g.zuege.length) return;
    const g = nah.g, abstand = (z) => Math.abs(((z.s - nah.s) % g.l + g.l * 1.5) % g.l - g.l / 2), zug = [...g.zuege].sort((a, b) => abstand(a) - abstand(b))[0];
    for (const z of g.zuege) if (z !== zug && abstand(z) < 90) { z.s = g._mod(z.s + 150); B._setze(z, 0, true); }   // room for it
    B.steht = true; zug.v = 0; zug.zustand = 'fahrt'; zug.tuer = 0;
    this.zug = { B, zug, ziel: g._mod(nah.s + 1.5 * 15 + 0.1) };   // the middle car over that place (s is measured at the front)
  }
  zugFahrt(t) {
    const Z = this.zug; if (!Z || t > 1.2) return;
    Z.zug.s = Z.zug.g._mod(Z.ziel - Math.max(0, 1.05 - t) * 11); Z.B._setze(Z.zug, 0, true);
  }
  // at the break: the car nearest to him jumps the rail and hangs over the girder until the story has moved on
  entgleist() {
    const Z = this.zug; if (!Z) return;
    const { B, zug } = Z, k = this.d.spieler.k, w = [...zug.wagen].sort((a, b) => Math.hypot(a.x - k.x, a.z - k.z) - Math.hypot(b.x - k.x, b.z - k.z))[0];
    const vorher = w.m.clone(), e = vorher.elements, sinn = Math.sign((k.x - w.x) * e[8] + (k.z - w.z) * e[10]) || 1, kante = sinn * 1.45;
    const q = this.B._dazu(new THREE.Group(), null, 'riss'), m = new THREE.Matrix4(); let t = 0;
    const frei = () => { if (!B.steht) return; B.steht = false; B.stelleAuf(0.4); };
    q.ende = frei; this.S.rissZug = () => { this.B.weg(q); };
    q.lauf = (_, dt) => {
      if (t > 1.6) return; t += dt; const u = Math.min(1, t / 0.8), s = u * u - (t > 0.8 ? Math.sin((t - 0.8) / 0.8 * Math.PI * 2) * 0.06 * (1.6 - t) : 0);
      w.m.copy(vorher).multiply(m.makeTranslation(0, 0, kante)).multiply(m.makeRotationX(sinn * 0.6 * s)).multiply(m.makeRotationY(sinn * 0.14 * s)).multiply(m.makeRotationZ(0.11 * s)).multiply(m.makeTranslation(0, 0, -kante)); w.m.elements[13] -= 0.7 * s;
      if (t < 0.9 && Math.random() < dt * 30) this.d.funken(w.x + (Math.random() - 0.5) * 3, e[13] + 0.2, w.z + (Math.random() - 0.5) * 9);
    };
    this.d.klang._ton?.('sawtooth', 2300, 600, 1.5, 0.05); this.d.klang._ton?.('sawtooth', 1700, 450, 1.2, 0.04);
  }
  // 3 also: the man before a shop window stands still, what the glass shows of him moves on
  schaufenster() {
    const d = this.d, [x, y, z] = this.fuss, auge = y + 1.4, strahl = (a, max) => d.raum.strahl(x, auge, z, -Math.sin(a), 0, -Math.cos(a), max);
    let wand = null;
    for (const ab of [0.45, -0.45, 0.65, -0.65, 0.25, -0.25, 0.85, -0.85, 0, 1.05, -1.05]) {
      const a = this.gier + ab, h = strahl(a, 11); if (!h || h.t < 3.2) continue;
      const w = Math.atan(1.3 / h.t), l = strahl(a + w, 14), r = strahl(a - w, 14); if (!l || !r) continue;
      const P = (q, t) => [-Math.sin(q) * t, -Math.cos(q) * t], [hx, hz] = P(a, h.t), [lx, lz] = P(a + w, l.t), [rx, rz] = P(a - w, r.t), lang = Math.hypot(rx - lx, rz - lz);
      let nx = -(rz - lz) / lang, nz = (rx - lx) / lang; if (nx * hx + nz * hz > 0) { nx = -nx; nz = -nz; }   // out of the wall, towards him
      if (Math.abs((lx - hx) * nx + (lz - hz) * nz) > 0.25 || Math.abs((rx - hx) * nx + (rz - hz) * nz) > 0.25) continue;   // a post or a corner, no front
      wand = { x: x + hx, z: z + hz, nx, nz }; break;
    }
    if (!wand) { const [wx, wz] = this.ort(6, 2.5); wand = { x: wx, z: wz, nx: -this.vor[0], nz: -this.vor[1] }; }
    const { nx, nz } = wand, tx = nz, tz = -nx, raus = Math.atan2(nx, nz);
    const ort = (seit, vor) => [wand.x + tx * seit + nx * vor, wand.z + tz * seit + nz * vor];
    const fenster = new THREE.Group(), rahmen = new THREE.MeshStandardMaterial({ color: 0x1d2730, roughness: 0.5 });
    for (const [b, h, px, py] of [[2.5, 0.1, 0, 2.35], [2.5, 0.14, 0, 0.25], [0.1, 2.1, -1.2, 1.3], [0.1, 2.1, 1.2, 1.3]]) { const r = netz(new THREE.BoxGeometry(b, h, 0.1), rahmen); r.position.set(px, py, 0); fenster.add(r); }
    const scheibe = netz(new THREE.PlaneGeometry(2.3, 2), licht(0x14304a, 0.75)); scheibe.position.set(0, 1.3, -0.02); fenster.add(scheibe);
    const G = this.B._dazu(fenster, null, 'riss'); G.eigen = true; this.da.push(G);
    const [sx, sz] = ort(0, 0.08); fenster.position.set(sx, y, sz); fenster.rotation.y = raus;
    const [mx, mz] = ort(-0.35, 0.95), mann = this.B.mensch(mx, mz, 4, { gruppe: 'riss', gier: raus + Math.PI, farbe: '#3d5a78' }); this.da.push(mann); mann.fig.position.y = y;
    const bild = this.B.mensch(sx, sz, 4, { gruppe: 'riss', gier: raus, farbe: '#3d5a78' }), glas = licht(0x9fd8ff, 0.55); this.da.push(bild);
    bild.fig.traverse((o) => { if (o.isMesh) { o.material = glas; o.castShadow = false; } }); bild.fig.scale.z = 0.12;
    const ab = this.t; bild.lauf = () => { const t = this.t - ab, [bx, bz] = ort(0.1 + Math.sin(t * 1.5) * 0.55, 0.14); bild.fig.position.set(bx, y, bz); bild.fig.rotation.y = raus + Math.sin(t * 2.3) * 0.5; bild.fig.userData.gehe?.(Math.sin(t * 5) * 0.45); };
    bild.lauf();
  }
  // 3 also: his own hand comes up before his eyes and turns, while everything else stands
  handBlick() {
    const h = this.d.hand?.(); if (!h) return; let t = 0;
    const q = this.B._dazu(new THREE.Group(), null, 'riss'); this.da.push(q); q.ende = () => h.userData.weg();
    q.lauf = () => {
      if (!this.handAb) this.handAb = this.t; t = this.t - this.handAb; const weich = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, auf = weich(t / 0.5) * (1 - weich((t - 1.7) / 0.45));
      const um = weich((t - 0.8) / 0.6); h.position.set(-0.15, -0.58 + 0.34 * auf, -0.74); h.rotation.set(1 + 0.15 * um, -0.4 - 0.2 * um, Math.sin(t * 31) * 0.012); h.visible = auf > 0.01;   // open palm, then it turns; a slight tremor
    };
    q.lauf();
  }

  // 2: a coffee cup falls and stops a few centimetres above the ground
  s2() {
    const becher = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.6 });
    becher.add(netz(new THREE.CylinderGeometry(0.09, 0.065, 0.2, 14), m));
    for (let i = 0; i < 6; i++) { const t = netz(new THREE.SphereGeometry(0.022, 6, 5), new THREE.MeshStandardMaterial({ color: 0x5a3018 })); t.position.set(0.05 + i * 0.035, 0.14 + Math.sin(i * 1.7) * 0.05, 0); becher.add(t); }
    this.dazu(becher, 2.4, 0.7, 1.1, (t) => { becher.position.y = this.fuss[1] + Math.max(0.16, 1.1 - t * t * 4); becher.rotation.z = Math.min(1.9, t * 3); });
  }
  // 3: the shadows walk although the sun does not (himmel.js schattenDreh, see schritt)
  s3() { this.schaufenster(); this.handBlick(); }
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
  figur(weit, seit, i, mehr) { const [x, z] = this.ort(weit, seit), q = this.B.mensch(x, z, i, { gruppe: 'riss', gier: this.gier, ...mehr }); this.da.push(q); q.fig.position.y = this.fuss[1]; return q.fig; }   // on his floor, not on the deck above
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
    this.d.anzeige.rede('A voice', 'Can you hear me?', 2); this.d.chor?.(STIMMEN);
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
    this.t += dt; this.zugFahrt(t);
    const h = this.d.himmel; if (h) h.schattenDreh = t < 2 ? 0 : Math.min(1.2, (t - 2) * 0.5);
    if (this.mia) { const arm = this.mia.children[0]?.teil?.arm_r; if (arm) arm.rotation.x = 1.6 + Math.max(0, Math.sin((t - 3) * 9)) * 0.9; }
  }

  // bruch: time comes back all at once. false: only clear up (left or fell in the middle of it)
  ende(bruch) {
    for (const q of this.da) this.B.weg(q);
    this.stille(false); if (this.d.himmel) this.d.himmel.schattenDreh = 0;
    if (!bruch) { if (this.zug) { this.zug.B.steht = false; this.zug.B.stelleAuf(0.4); } return; }
    const d = this.d, k = d.spieler.k; this.entgleist();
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
