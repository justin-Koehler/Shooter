// Story events of a mission: little things that happen without a fight.
// A mission step may carry  ereignis: [{ was, ... }]  – they start when the step starts.
//   leute      { ort:[x,z], n, r }            civilians crouching around a monument
//   leuteFort  { i, ziel:[x,z], tempo }       a Walker pair leads person i away (they stand up and walk)
//   leuteFrei  { i }                          freed: they run back to their place and crouch again
//   leuteWeg   { i }                          led away for good: gone
//   evakuieren { nach:[x,z] }                 the civilians walk away from the monument
//   kasten     { id, zustand, art, x, z }     the switch boxes of an escort step (kampagne.js, step 'begleite')
//   elias                                     Elias behind the gate on the station stairs (Lockdown)
//   gitter     { dauer }                      he hauls the gate down in dauer seconds (0: shut)
//   klopfen    { zahl, rohr }                 one or two knocks, on a door or on a pipe below
//   stille     { dauer }                      the world steps back
import * as THREE from 'three';
import { figurNetz, technikerNetz } from './leute.js';
import { klopfen } from './klopfklang.js';
import { STATION } from './brooklynuntenplan.js';

const MAENTEL = [0xb8402e, 0x2f6fb0, 0x3a8a4a, 0xc89020, 0x7a4aa0];   // coats of the crouching civilians
const KASTEN_GRAU = new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.6, metalness: 0.4 });
const LATERNE_AN = new THREE.MeshBasicMaterial({ color: 0xffd890, toneMapped: false });
function kastenNetz(art) {
  const g = new THREE.Group();
  const k = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.2, 0.4), KASTEN_GRAU); k.position.y = 0.6; g.add(k);
  const farbe = art === 'licht' ? 0xffc040 : 0xff3020;
  const lampe = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: farbe, toneMapped: false })); lampe.position.y = 1.32; g.add(lampe);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.3, 32), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; g.add(ring);
  g.userData = { lampe, ring, art };
  return g;
}
// the effect of a box: a row of street lamps (blinds Scouts) or a traffic light pole (red, halts Walkers)
function wirkungNetz(art, gier) {
  const g = new THREE.Group();
  if (art === 'licht') {
    const dx = Math.sin(gier || 0), dz = Math.cos(gier || 0);
    for (let i = -2; i <= 2; i++) {
      const p = new THREE.Group();
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 5, 6), KASTEN_GRAU); mast.position.y = 2.5; p.add(mast);
      const kopf = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), LATERNE_AN); kopf.position.y = 5.1; p.add(kopf);
      const kegel = new THREE.Mesh(new THREE.ConeGeometry(3.2, 5, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd890, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
      kegel.position.y = 2.6; p.add(kegel);
      p.position.set(dx * i * 7 + dz * 3.5, 0, dz * i * 7 - dx * 3.5); g.add(p);
    }
  } else {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.4, 6), KASTEN_GRAU); mast.position.y = 1.7; g.add(mast);
    const kasten = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.0, 0.3), new THREE.MeshStandardMaterial({ color: 0x1a1c20 })); kasten.position.y = 3.6; g.add(kasten);
    const rot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2a10, toneMapped: false })); rot.position.set(0, 3.9, 0.16); rot.scale.setScalar(1.6); g.add(rot);
    g.userData.rot = rot;
    g.position.x = 1.2;
  }
  return g;
}

// The gate across the head of the station stairs: bars one can look through, hanging from a frame
const GITTER_H = 2.3;
function gitterNetz() {
  const g = new THREE.Group(), blatt = new THREE.Group(), b = STATION.x1 - STATION.x0;
  const eisen = new THREE.MeshStandardMaterial({ color: 0x3b4350, roughness: 0.55, metalness: 0.5 }), gelb = new THREE.MeshStandardMaterial({ color: 0xd99a2b, roughness: 0.7 });
  const kasten = (w, h, d, x, y, m, wo) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y, 0); k.castShadow = true; wo.add(k); return k; };
  for (let x = -b / 2 + 0.2; x < b / 2; x += 0.24) kasten(0.035, GITTER_H, 0.035, x, GITTER_H / 2, eisen, blatt);
  for (const y of [1.25, GITTER_H]) kasten(b - 0.1, 0.07, 0.06, 0, y, eisen, blatt);
  kasten(b - 0.1, 0.14, 0.08, 0, 0.07, gelb, blatt);
  for (const s of [-1, 1]) kasten(0.14, GITTER_H + 0.35, 0.16, s * (b / 2 - 0.05), (GITTER_H + 0.35) / 2, eisen, g);
  kasten(b + 0.1, 0.32, 0.22, 0, GITTER_H + 0.5, eisen, g);
  g.add(blatt); g.userData = { blatt };
  g.position.set((STATION.x0 + STATION.x1) / 2, 0.14, STATION.z1 - 0.15);
  return g;
}

// health bar of the escorted figure: two sprites that keep their size on screen; the front one grows from the left edge
function lebensBalken() {
  const g = new THREE.Group(), breite = 0.075, hoch = 0.011;
  const stoff = (c, o) => new THREE.SpriteMaterial({ color: c, opacity: o, transparent: true, depthTest: false, fog: false, sizeAttenuation: false, toneMapped: false });
  const bg = new THREE.Sprite(stoff(0x0a0c10, 0.75)); bg.scale.set(breite + 0.004, hoch + 0.004, 1);
  const fg = new THREE.Sprite(stoff(0x40ff60, 1)); fg.scale.set(breite, hoch, 1);
  bg.renderOrder = 998; fg.renderOrder = 999;
  g.add(bg, fg); g.position.y = 2.35;
  g.userData = { fg, breite };
  return g;
}

export class Ereignisse {
  constructor(w) { this.w = w; this.netze = []; this.kaesten = []; this.leute = []; this.klopfer = []; this.zeit = 0; }

  // weich (a mission was completed): people being led away stay and walk on – nobody vanishes in view
  leeren(weich = false) {
    const bleibt = weich ? new Set(this.netze.filter((n) => n.userData && n.userData.bleibt && !n.userData.weg)) : new Set();
    const leuteBleibt = this.leute.filter((f) => bleibt.has(f));
    for (const n of this.netze) { if (!bleibt.has(n)) this.w.scene.remove(n); }
    for (const b of this.kaesten) b.aus = true;
    this.netze.length = 0; this.kaesten.length = 0; this.leute.length = 0; this.kastenListe = null; this.tech = null; this.elias = null; this.gitter = null; this.klopfer = [];
    if (weich) { this.netze.push(...bleibt); this.leute.push(...leuteBleibt); }
  }

  get leuteZahl() { return this.leute.filter((f) => !f.userData.weg && !f.userData.aus).length; }

  _netz(o) { this.w.scene.add(o); this.netze.push(o); return o; }
  // far enough from the player that nobody sees someone vanish
  _weit(p) { const k = this.w.spieler && this.w.spieler.k; return !k || Math.hypot(p.x - k.x, p.z - k.z) > 55; }

  // The escorted figure (kampagne.js, step 'begleite'): o = { wer, x, z, gier, laeuft, duckt, arbeitet, leben } or null.
  begleiter(o) {
    if (!o) { if (this.tech) { this.w.scene.remove(this.tech.netz); const k = this.netze.indexOf(this.tech.netz); if (k >= 0) this.netze.splice(k, 1); } this.tech = null; return; }
    if (!this.tech || !this.netze.includes(this.tech.netz)) this.tech = { netz: this._netz(technikerNetz(this.w.leute)), ph: 0, balken: lebensBalken() };
    const T = this.tech, n = T.netz, u = n.userData;
    if (T.balken.parent !== n) n.add(T.balken);
    // bible: no life bar. Only while a Walker pair leads him away: the time left to get him back, orange → red, blinking at the end
    const F = o.frist, B = T.balken.userData;
    T.balken.visible = F !== null && F !== undefined;
    if (T.balken.visible) {
      const L = Math.max(0, Math.min(1, F));
      B.fg.scale.x = Math.max(0.0005, B.breite * L); B.fg.center.x = B.breite * 0.5 / B.fg.scale.x;
      const blink = L < 0.3 && Math.sin(this.zeit * 14) > 0;
      B.fg.material.color.setRGB(1, 0.25 + 0.4 * L, 0.05).multiplyScalar(blink ? 2 : 1);
    }
    n.position.set(o.x, 0, o.z); n.rotation.y = (o.gier || 0) + Math.PI;
    if (o.laeuft) T.ph += 0.22;
    const sw = o.laeuft ? Math.sin(T.ph) * 0.6 : 0;
    u.stelle(o, sw, this.zeit);   // walks; ducks with an arm over the helmet when robots are close; kneels and works at the gate
  }
  _box(x0, x1, z0, z1, h) { const b = { x0, x1, z0, z1, y0: 0, y1: h, gitter: true }; this.w.raum.dazu(b); return b; }

  starte(e) {
    const W = this.w;
    if (e.was === 'leute') {
      const [x, z] = e.ort, n = e.n || 8, r = e.r || 5.5;
      const bleiben = this.leute.filter((f) => f.userData.aus);   // passengers leaving the bus are not the crowd
      for (const f of this.leute) { if (f.userData.aus) continue; W.scene.remove(f); const k = this.netze.indexOf(f); if (k >= 0) this.netze.splice(k, 1); }
      this.leute.length = 0;   // a restart of the step brings them back whole
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + 0.3, f = this._netz(figurNetz(MAENTEL[(i * 3 + (i >> 2)) % MAENTEL.length], W.leute, null, i));
        f.position.set(x + Math.cos(a) * r, 0, z + Math.sin(a) * r); f.userData.hocke(true);   // crouching
        f.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)); this.leute.push(f);
      }
      this.leute.push(...bleiben);
    } else if (e.was === 'elias') {
      if (this.elias) return;
      // Elias Bennett as a person (no armour: Ballast is hidden): a big man in a dark transit coat, on the stairs behind the gate
      const mann = (farbe, i, x, y, z) => { const f = this._netz(figurNetz(farbe, W.leute, null, i, null, { fein: true })); f.position.set(x, y, z); return f; };
      const g = this.gitter = { netz: this._netz(gitterNetz()), auf: 1, dauer: 0, zu: false };
      this.elias = mann(0x24365c, 1, 29.2, -0.32, 24.15); this.elias.scale.set(1.14, 1.08, 1.14);
      mann(0xb8402e, 2, 27.9, -1.5, 22.3); mann(0x3a8a4a, 5, 30.4, -1.75, 21.8);   // two of those he let in
      g.netz.userData.blatt.position.y = GITTER_H;
    } else if (e.was === 'gitter') {
      const g = this.gitter;
      if (!g) return;
      g.dauer = e.dauer || 0;
      if (!g.dauer) g.auf = 0;
    } else if (e.was === 'klopfen') {
      for (let i = 0; i < (e.zahl || 2); i++) this.klopfer.push({ t: 0.2 + i * 0.55, nr: i + 1, rohr: !!e.rohr });
      if (W.sag) W.sag('', e.zahl === 1 ? '*knock*' : '*knock, knock*');
    } else if (e.was === 'stille') {
      if (W.klang && W.klang.absenken) W.klang.absenken(e.dauer || 3);
    } else if (e.was === 'kasten') {
      // Oskar's switch boxes: aus (new), an (switched: the effect appears), weg (the other of the pair goes dark)
      const K = this.kastenListe || (this.kastenListe = new Map());
      let k = K.get(e.id);
      if (!k && e.zustand === 'aus') { const n = this._netz(kastenNetz(e.art)); n.position.set(e.x, 0, e.z); k = { netz: n, zustand: 'aus' }; K.set(e.id, k); }
      if (!k) return;
      k.zustand = e.zustand; const u = k.netz.userData;
      if (e.zustand !== 'aus') { u.ring.visible = false; u.lampe.material.color.multiplyScalar(e.zustand === 'an' ? 1 : 0.15); }
      if (e.zustand === 'an') {
        const n = this._netz(wirkungNetz(e.art, e.gier)); n.position.set(e.x, 0, e.z);
        k.wirkung = n;
        if (W.klang && W.klang.marker) W.klang.marker(true);
      }
    } else if (e.was === 'leuteFort') {
      const f = this.leute[e.i];
      if (f) { const u = f.userData; u.platz = u.platz || { x: f.position.x, z: f.position.z, gier: f.rotation.y }; u.fort = { ziel: { x: e.ziel[0], z: e.ziel[1] }, tempo: e.tempo || 1.4 }; u.hocke(false); f.position.y = 0; }
    } else if (e.was === 'leuteFrei') {
      const f = this.leute[e.i];
      if (f && f.userData.platz) { const u = f.userData; u.fort = { ziel: u.platz, tempo: 4.2, heim: true }; }
    } else if (e.was === 'leuteWeg') {
      const f = e.i !== undefined ? this.leute[e.i] : this.leute.find((q) => !q.userData.weg);
      if (f) { f.userData.weg = true; f.userData.fort = null; f.visible = false; if (W.klang && W.klang.marker) W.klang.marker(false); }
    } else if (e.was === 'evakuieren') {
      // Justin, 10 Dec: the people are led away – they stand up and walk off in a loose line
      const [nx, nz] = e.nach;
      this.leute.filter((f) => !f.userData.weg).forEach((f, k) => {
        const u = f.userData; u.hocke(false); f.position.y = 0; u.bleibt = true;
        u.fort = { ziel: { x: nx + ((k % 3) - 1) * 1.4, z: nz + Math.floor(k / 3) * 1.6 }, tempo: 1.7 + (k % 4) * 0.12, sicher: true };
      });
    }
  }

  schritt(dt) {
    this.zeit += dt;
    for (const k of this.klopfer) if ((k.t -= dt) <= 0 && this.w.klang) klopfen(this.w.klang, k.nr, k.rohr);
    this.klopfer = this.klopfer.filter((k) => k.t > 0);
    const g = this.gitter;
    if (g) {
      if (g.dauer) g.auf = Math.max(0, g.auf - dt / g.dauer);
      g.netz.userData.blatt.position.y = g.auf * GITTER_H;
      // he hauls with both arms above his head while it is still coming down
      const zieht = g.dauer && g.auf > 0, ruck = zieht ? Math.sin(this.zeit * 5) * 0.25 : 0;
      for (const n of ['arm_l', 'arm_r']) { const a = this.elias.getObjectByName(n); if (a) a.rotation.x = zieht ? 2.5 + ruck : 0.1; }
      // shut: solid, unless the player is still down the stairs
      const k = this.w.spieler && this.w.spieler.k;
      if (!g.zu && g.auf === 0 && k && (k.z > STATION.z1 + 0.4 || k.x > STATION.x1 + 0.4 || k.x < STATION.x0 - 0.4)) { g.zu = true; this.kaesten.push(this._box(STATION.x0, STATION.x1, STATION.z1 - 0.25, STATION.z1 - 0.05, GITTER_H)); }
    }
    // people being led away walk with their escort; freed ones run back and crouch again
    for (const f of this.leute) {
      const u = f.userData, z = u.fort;
      if (!z) continue;
      const dx = z.ziel.x - f.position.x, dz = z.ziel.z - f.position.z, l = Math.hypot(dx, dz), v = z.tempo * dt;
      if (l <= v) { f.position.x = z.ziel.x; f.position.z = z.ziel.z; f.position.y = 0; u.gehe(0); if (z.heim) { u.fort = null; u.hocke(true); f.rotation.y = u.platz.gier; } else if (z.sicher && this._weit(f.position)) { u.fort = null; u.weg = true; f.visible = false; } continue; }
      f.position.x += dx / l * v; f.position.z += dz / l * v; f.rotation.y = Math.atan2(dx, dz);
      f.position.y = Math.abs(Math.sin(this.zeit * z.tempo * 4)) * 0.05; u.gehe(Math.sin(this.zeit * z.tempo * 4) * 0.6);
    }
    if (this.kastenListe) for (const k of this.kastenListe.values()) {
      const u = k.netz.userData;
      if (k.zustand === 'aus') { const p = 0.5 + 0.5 * Math.sin(this.zeit * 4); u.ring.material.opacity = 0.25 + 0.45 * p; u.ring.scale.setScalar(1 + p * 0.25); }
      if (k.wirkung && k.wirkung.userData.rot) k.wirkung.userData.rot.visible = Math.sin(this.zeit * 6) > -0.6;
    }
  }
}
