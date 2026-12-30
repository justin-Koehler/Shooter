// The other player, seen from outside: the hero's own model from helden.glb (werkzeuge/blender/helden.py) – or, without it,
// a simple body in the hero's colour – a light so you find each other in the dark, and a name over the head.
import * as THREE from 'three';
import { gefahr } from './orisen.js';
import { alsObjekt } from './modelle.js';
import { bolzenNetz } from './schuss.js';

const FARBE = { funke: 0xff7a1f, volta: 0xb48cff, granit: 0x9aa4b2, ballast: 0xffb21f, patch: 0x4fe0b0, chalk: 0x2fd6c8, ori: 0xe8483a, button: 0xf2a53c };
const NAME = { funke: 'FUNKE', volta: 'VOLTA', granit: 'GRANIT', ballast: 'BALLAST', patch: 'PATCH', chalk: 'CHALK', ori: 'ORI', button: 'BUTTON' };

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
    this.zeichen = new THREE.Group(); scene.add(this.zeichen);   // ring, name and health: they stay upright when the hero lies down
    this.held = null; this.schritt = 0; this.t = 0; this.modelle = null; this.stoff = null; this.figur = null;
  }
  // the hero models (ladeGlb result) and the material per kind; rebuilds the current partner
  nutzeModelle(modelle, stoff) { this.modelle = modelle || null; this.stoff = stoff; if (this.held) this._baue(this.held); }
  _baue(held) {
    const g = this.gruppe; while (g.children.length) g.remove(g.children[0]);
    const z = this.zeichen; while (z.children.length) z.remove(z.children[0]);
    const f = FARBE[held] || 0xffffff;
    const m = this.modelle && this.modelle['held_' + held];
    this.figur = null; if ((!m || (held === 'chalk' && !m.haut)) && this.hole) this.hole(held).then((da) => { if (da && this.held === held) this._baue(held); });   // comes later: a simple body until then
    if (m) {
      const fig = this.figur = alsObjekt(m, this.stoff);
      fig.rotation.y = Math.PI;   // the models face +z, the player's yaw 0 looks down −z
      const T = fig.teil;
      for (const n of ['bein_l', 'bein_r', 'arm_l', 'arm_r', 'kopf', 'rumpf']) if (T[n]) T[n].userData.ruhe = T[n].rotation.clone();
      if (held === 'volta' && T.waffe && T.bein_r) { fig.updateMatrixWorld(true); T.bein_r.attach(T.waffe); }   // her rod sits in the thigh holster
      if (T.rumpf) T.rumpf.userData.y0 = T.rumpf.position.y;
      const licht = new THREE.PointLight(f, 6, 9, 2); licht.position.y = 2.3;
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 28), new THREE.MeshBasicMaterial({ color: f, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04;
      const name = schild(NAME[held] || held.toUpperCase(), f); name.position.y = held === 'button' ? 2.75 : 2.45;
      g.add(fig, licht); z.add(ring, name);
      this.ring = ring; this.name = name; this.held = held;
      return;
    }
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
    g.add(koerper, brust, kopf, visier, licht); z.add(ring, name);
    this.ring = ring; this.name = name; this.held = held;
  }
  // online: the partner's shots as short streaks (feuer: the trigger is held; the heroes with fists have none) and the health over the head
  _schuesse(p, dt) {
    const N = this.netz || (this.netz = bolzenNetz(12, [1, 0.8, 0.5], 0.5)); if (!N.netz.parent) this.scene.add(N.netz);
    this.spuren = (this.spuren || []).filter((s) => (s.t += dt) < 0.16); this.takt = Math.max(0, (this.takt || 0) - dt);
    if (p && p.feuer && !p.tot && p.held !== 'ballast' && !this.takt) {
      this.takt = 0.12; const c = Math.cos(p.nick || 0), d = [-Math.sin(p.gier) * c, Math.sin(p.nick || 0), -Math.cos(p.gier) * c], h = p.held === 'patch' ? 0.75 : 1.4, o = [p.x + d[0] * 0.8 + d[2] * -0.25, p.y + h, p.z + d[2] * 0.8 + d[0] * 0.25];
      const w = this.raum ? Math.min(45, (this.raum.strahl(...o, ...d, 45) || { t: 45 }).t) : 30; if (this.spuren.length < 12) this.spuren.push({ o, d, w, t: 0 });
    }
    let n = 0; for (const s of this.spuren) { const a = Math.min(s.w, s.t / 0.16 * s.w), b = Math.min(s.w, a + 5); N.setze(n++, s.o[0] + s.d[0] * a, s.o[1] + s.d[1] * a, s.o[2] + s.d[2] * a, s.o[0] + s.d[0] * b, s.o[1] + s.d[1] * b, s.o[2] + s.d[2] * b, 0.9); }
    N.netz.visible = n > 0; for (; n < 12; n++) N.aus(n); N.fertig();
  }
  _balken(p) {
    if (p.leben === undefined) { if (this.balken) this.balken.visible = false; return; }
    if (!this.balken) { const q = (f) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ color: f, depthTest: false, transparent: true, fog: false })); s.renderOrder = 11; return s; }; this.balken = new THREE.Group(); this.balken.add(q(0x0b1020), q(0x3ddc84)); }
    if (this.balken.parent !== this.zeichen) this.zeichen.add(this.balken);
    const [g, v] = this.balken.children, w = p.liegt ? 1 : Math.max(0.001, Math.min(1, p.leben)); this.balken.visible = true; this.balken.position.y = this.name.position.y - 0.25; g.scale.set(1.06, 0.13, 1); v.scale.set(w, 0.08, 1); v.material.color.setHex(p.liegt ? 0xff3b30 : w < 0.35 ? 0xffb020 : 0x3ddc84);
  }
  // p: { x, y (feet), z, gier, held, tempo, tot } – online also { nick, feuer, leben, liegt }
  zeige(p, dt) {
    this._schuesse(p, dt);
    this.zeichen.visible = !!p; if (!p) { this.gruppe.visible = false; return; }
    if (p.held !== this.held) this._baue(p.held || 'volta');
    const g = this.gruppe; g.visible = true; this.name.position.y = p.tot ? 1.35 : p.held === 'patch' ? 1.75 : p.held === 'ballast' ? 2.95 : 2.45; this._balken(p);
    g.position.set(p.x, p.y, p.z); this.zeichen.position.copy(g.position); g.rotation.y = p.gier || 0;
    this.schritt += dt * Math.min(12, (p.tempo || 0) * 1.6);
    this.t += dt;
    const w = Math.sin(this.schritt) * Math.min(0.7, (p.tempo || 0) * 0.1);
    g.rotation.z = p.tot ? Math.PI / 2 : 0; if (p.tot) g.position.y += p.held === 'ballast' ? 0.55 : 0.25;
    if (!this.figur) {
      this.beine[0].rotation.x = w; this.beine[1].rotation.x = -w;
      this.arme[0].rotation.x = -w; this.arme[1].rotation.x = w;
      return;
    }
    // model: legs walk; in the air (p.luft: Volta flying or gliding) the legs trail and the body bobs. The arms keep the
    // hero's pose (they hold the weapon, a fist on the hip) and only breathe.
    if (this.figur.leben) { const L = this.figur.leben; if (L.schreck && p.leben < this.lebenWar - 0.01) L.schreck(); this.lebenWar = p.leben; L.schritt(dt, { tempo: p.tot ? 0 : p.tempo || 0, y: p.y, feuer: p.feuer && !p.tot, leben: p.leben, los: p.drache, gefahr: p.held === 'ori' && this.gegner ? gefahr(this.gegner(), p, p.gier || 0) : null }); return; }
    const T = this.figur.teil, ruhe = (n) => T[n] && T[n].userData.ruhe;
    this.schwebe = (this.schwebe || 0) + ((p.luft || 0) - (this.schwebe || 0)) * Math.min(1, dt * 4);
    const sw = this.schwebe, schritt = w * (1 - sw), lage = 0.25 * sw;
    for (const [n, s] of [['bein_l', 1], ['bein_r', -1]]) if (ruhe(n)) T[n].rotation.x = ruhe(n).x + s * schritt + lage * (s > 0 ? 1 : 0.6);
    for (const [n, s] of [['arm_l', -1], ['arm_r', 1]]) if (ruhe(n)) T[n].rotation.x = ruhe(n).x + 0.02 * Math.sin(this.t * 1.7 + s);
    if (T.rumpf) T.rumpf.position.y = T.rumpf.userData.y0 + 0.008 * Math.sin(this.t * 1.7) + 0.025 * Math.sin(this.t * 2.3) * sw;
    this.ring.visible = sw < 0.5;
  }
}
