// Story events of a mission: little things that happen without a fight.
// A mission step may carry  ereignis: [{ was, ... }]  – they start when the step starts.
//   leute      { ort:[x,z], n, r }            civilians crouching around a monument
//   leuteFort  { i, ziel:[x,z], tempo }       a Walker pair leads person i away (they stand up and walk)
//   leuteFrei  { i }                          freed: they run back to their place and crouch again
//   leuteWeg   { i }                          led away for good: gone
//   evakuieren { nach:[x,z] }                 the civilians walk away from the monument
//   kasten     { id, zustand, art, x, z }     the switch boxes of an escort step (kampagne.js, step 'begleite')
import * as THREE from 'three';
import { figurNetz, technikerNetz } from './leute.js';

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
  constructor(w) { this.w = w; this.netze = []; this.kaesten = []; this.leute = []; this.zeit = 0; }

  // weich (a mission was completed): people being led away stay and walk on – nobody vanishes in view
  leeren(weich = false) {
    const bleibt = weich ? new Set(this.netze.filter((n) => n.userData && n.userData.bleibt && !n.userData.weg)) : new Set();
    const leuteBleibt = this.leute.filter((f) => bleibt.has(f));
    for (const n of this.netze) { if (!bleibt.has(n)) this.w.scene.remove(n); }
    for (const b of this.kaesten) b.aus = true;
    this.netze.length = 0; this.kaesten.length = 0; this.leute.length = 0; this.kastenListe = null; this.tech = null;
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
  _kasten(x, z, r, h) { const b = { x0: x - r, x1: x + r, z0: z - r, z1: z + r, y0: 0, y1: h }; this.w.raum.dazu(b); this.kaesten.push(b); return b; }

  starte(e) {
    const W = this.w;
    if (e.was === 'film') {
      if (W.film) W.film(e);   // a short camera moment (main.js)
    } else if (e.was === 'leute') {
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
