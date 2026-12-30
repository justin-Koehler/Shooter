// Ori sichtbar: Hände, Fächer aus schwebenden Klingen, Papierflug, Tiere, Faltlinien, Drache und Anzeige. Liest nur Zustände aus ori.js/orispiel.js.
import * as THREE from 'three';
import { alsObjekt } from './modelle.js';
import { ORI, FORMEN } from './ori.js';
import { form, papierStoff, leuchtStoff, faltStoff, uhr, WEISS, CREME, ROT, GOLD } from './oripapier.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V(), _b = V(), _s = V(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _c = new THREE.Color(), VORN = V(0, 0, -1), NULL = new THREE.Matrix4().makeScale(0, 0, 0);
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
const FLUG_N = 40, BLATT_N = 260, KRANICH_N = 130, GLIEDER = 34, JUNG = 9, POSEN = ['wurf', 'griff', 'offen', 'faust'];
const MISCH = [WEISS, WEISS, CREME, ROT, GOLD].map((f) => new THREE.Color(f));
const SVG = (x) => `<svg viewBox="0 0 48 48" aria-hidden="true">${x}</svg>`;
export const ZEICHEN = {
  kranich: SVG('<path d="M24 27 3 9l14 24z" fill="#f4ecd8"/><path d="M24 27 45 7 34 32z" fill="#d9c8a8"/><path d="M17 33l7-6 10 5-11 9z" fill="#f4ecd8"/><path d="M34 32l9-13 4 1-3 2z" fill="#e8483a"/><path d="M17 33 5 41l8-10z" fill="#d9c8a8"/>'),
  fuchs: SVG('<path d="M8 4l12 11h8L40 4l-3 20-13 20L11 24z" fill="#e8483a"/><path d="M11 24l13 6-2 14zM37 24l-13 6 2 14z" fill="#f4ecd8"/><path d="M10 8l7 9-5 3zM38 8l-7 9 5 3z" fill="#e8b64c"/><path d="M16 23l5 3-4 1zM32 23l-5 3 4 1z" fill="#1b1420"/>'),
  kroete: SVG('<path d="M24 6 7 18l3 16h28l3-16z" fill="#d9c8a8"/><path d="M24 6 16 20l8 14 8-14z" fill="#e8483a"/><path d="M24 6 7 18l9 2zM10 34l6-14 8 14zM38 34l-6-14-8 14z" fill="#f4ecd8"/><path d="M41 24l6 1-3 6-5-1zM10 34l-4 8h7l3-8zM38 34l4 8h-7l-3-8z" fill="#f4ecd8"/>'),
};
const stoffe = {};
export function oriStoff(art) {
  if (stoffe[art]) return stoffe[art]; if (art === 'leucht') return (stoffe[art] = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  const W = { papier: [0.82, 0], haut: [0.58, 0], haar: [0.5, 0.05], leder: [0.82, 0], metall: [0.35, 0.7], gummi: [0.85, 0] }[art] || [0.8, 0], m = stoffe[art] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: W[0], metalness: W[1], side: art === 'papier' ? THREE.DoubleSide : THREE.FrontSide }); return m;
}

export class Oribild {
  constructor({ schuss, scene, modelle, handy, viele }) {
    Object.assign(this, { schuss, scene, handy, viele, zeit: 0, schlag: 0, wurfUhr: 0, wurfSeite: 0, fangUhr: 0, poseArt: null, poseUhr: 0, drachenEnde: 0, drachenStart: 9, faltF: 0, formUhr: 0, alt: {}, klick: null });
    this.falten = new Map(); this.geflacht = new Map(); this.blaetter = []; this.schwarm = [];
    const fein = papierStoff({ schein: 0.2 }), P = this.papier = papierStoff({ schein: 0.16 }), K = this.kranichStoff = papierStoff({ schlag: 13, schein: 0.2 });
    // ---- vor der Kamera
    const N = this.nah = new THREE.Group(); N.visible = false; schuss.halter.add(N); this.hand = {};
    for (const s of ['r', 'l']) {
      const g = this.hand[s] = new THREE.Group(), w = s === 'r' ? 1 : -1; g.userData.w = w; N.add(g); if (!modelle.ori_hand) continue;
      const o = alsObjekt(modelle.ori_hand, oriStoff); o.rotation.y = Math.PI; const fremd = o.teil && o.teil['nur_' + (s === 'r' ? 'l' : 'r')]; if (fremd) fremd.visible = false; const sp = new THREE.Group(); sp.scale.x = w; sp.add(o); g.add(sp); g.formen = []; g.werte = [0, 0, 0, 0];
      o.traverse((x) => { if (x.isMesh && x.geometry.morphAttributes.position) { x.updateMorphTargets(); g.formen.push(x); } });
    }
    this.faecher = new THREE.InstancedMesh(form('klinge'), fein, ORI.klinge.groesse); this.faecher.instanceMatrix.setUsage(THREE.DynamicDrawUsage); N.add(this.faecher);
    this.bogen = new THREE.Mesh(form('blatt'), new THREE.MeshStandardMaterial({ color: WEISS, side: THREE.DoubleSide, roughness: 0.85, emissive: WEISS, emissiveIntensity: 0.12 })); this.bogen.visible = false; N.add(this.bogen);
    this.stab = new THREE.Group(); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(form('klinge'), fein); m.scale.set(0.7, 1, 1.15); m.position.set(0, i * 0.012, -0.12); m.rotation.y = (i - 1.5) * 0.05; this.stab.add(m); } this.stab.visible = false; this.hand.r.add(this.stab);
    this.mini = {}; for (const f of FORMEN) { const o = this.mini[f] = f === 'kranich' ? new THREE.Mesh(form('kranich'), K) : f === 'fuchs' ? this._fuchs() : this._kroete(1); o.visible = false; N.add(o); }
    this.brief = new THREE.Mesh(form('blatt'), new THREE.MeshStandardMaterial({ color: 0xfff3d6, side: THREE.DoubleSide, emissive: GOLD, emissiveIntensity: 0.5 })); this.brief.visible = false; N.add(this.brief);
    N.traverse((o) => { o.frustumCulled = false; o.castShadow = false; });
    // ---- Welt
    const w = this.welt = new THREE.Group(); scene.add(w); const inst = (geo, stoff, n, farbig) => { const m = new THREE.InstancedMesh(geo, stoff, n); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < n; i++) { m.setMatrixAt(i, NULL); if (farbig) m.setColorAt(i, _c.set(0xffffff)); } w.add(m); return m; };
    this.klingen = inst(form('klinge'), P, FLUG_N); this.streifen = inst(new THREE.PlaneGeometry(0.022, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ color: 0xffe9bf, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }), FLUG_N);
    this.blatt_ = inst(form('blatt'), papierStoff({ schein: 0.2 }), BLATT_N, true); this.blattNr = 0; for (let i = 0; i < BLATT_N; i++) this.blaetter.push({ t: 9, l: 1, p: V(), v: V(), d: V(), w: V(), g: 0 });
    this.kraniche = inst(form('kranich'), K, KRANICH_N, true);
    this.jKopf = inst(form('drachenkopf'), P, ORI.jung.hoechstens); this.jGlied = inst(form('glied'), P, ORI.jung.hoechstens * JUNG);
    this.fuchs = this._fuchs(); this.kroete = this._kroete(0.5); this.flieger = new THREE.Mesh(form('flieger'), papierStoff({ schein: 0.22 })); for (const o of [this.fuchs, this.kroete, this.flieger]) { o.visible = false; w.add(o); o.traverse((x) => { x.castShadow = true; x.frustumCulled = false; }); }
    this._baueDrache(); this.hud = document.getElementById('hud'); this._baueHud();
  }
  _fuchs() {
    const g = new THREE.Group(), t = g.teil = {}, S = this.papier, neu = (n, f, x, y, z) => { const m = t[n] = new THREE.Mesh(form(f), S); m.position.set(x, y, z); g.add(m); }; neu('leib', 'fuchsleib', 0, 0, 0); neu('kopf', 'fuchskopf', 0, 0.62, -0.36); neu('schwanz', 'fuchsschwanz', 0, 0.48, 0.28); for (const [i, x, z] of [[0, 0.08, -0.2], [1, -0.08, -0.2], [2, 0.08, 0.24], [3, -0.08, 0.24]]) neu('bein' + i, 'fuchsbein', x, 0.4, z); g.scale.setScalar(1.15); return g;
  }
  _kroete(deck) {
    const g = new THREE.Group(), t = g.teil = {}, S = deck < 1 ? papierStoff({ schein: 0.25, deck }) : this.papier; t.panzer = new THREE.Mesh(form('panzer'), S); g.add(t.panzer); t.kanten = new THREE.LineSegments(form('panzerkanten'), new THREE.LineBasicMaterial({ color: 0xffc95e, toneMapped: false })); g.add(t.kanten);
    t.kopf = new THREE.Mesh(form('kroetenkopf'), this.papier); t.kopf.position.set(0, 0.55, -1.25); g.add(t.kopf); for (const x of [-1, 1]) { const b = t['bein' + x] = new THREE.Mesh(form('kroetenbein'), this.papier); b.position.set(x * 1.35, 0, -0.75); b.rotation.y = -x * 0.5; g.add(b); } return g;
  }
  _baueDrache() {
    const D = this.drache = new THREE.Group(); D.visible = false; this.welt.add(D); const S = this.drachenStoff = papierStoff({ schein: 0.15 }), M = (f, s = S) => { const m = new THREE.Mesh(form(f), s); m.castShadow = true; return m; };
    this.glieder = new THREE.InstancedMesh(form('glied'), S, GLIEDER); this.glieder.castShadow = true; this.glieder.instanceMatrix.setUsage(THREE.DynamicDrawUsage); D.add(this.glieder);
    const K = this.dKopf = new THREE.Group(); K.scale.setScalar(2.5); K.add(M('drachenkopf')); this.kiefer = M('drachenkiefer'); this.kiefer.position.set(0, 0, 0.05); K.add(this.kiefer, new THREE.Mesh(form('auge'), leuchtStoff(0xff2a16))); D.add(K);
    this.dBeine = [3.6, 3.6, 10, 10].map((s, i) => { const b = M('bein'); b.userData = { s, x: i % 2 ? 1 : -1 }; b.scale.setScalar(1.5); D.add(b); return b; });
    // Bänder: zwei Barthaare am Maul, zwei lange Bänder am Schwanz
    this.baender = [[-1, 0, 3.4, 0xf4ecd8, 0.09], [1, 0, 3.4, 0xf4ecd8, 0.09], [-1, 1, 6, ROT, 0.26], [1, 1, 6, ROT, 0.26]].map(([x, hinten, lang, farbe, breit]) => { const g = new THREE.PlaneGeometry(1, 1, 1, 18), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: farbe, side: THREE.DoubleSide, roughness: 0.8, emissive: farbe, emissiveIntensity: 0.25 })); D.add(m); return Object.assign(m, { x, hinten, lang, breit }); });
    D.traverse((o) => { o.frustumCulled = false; });
  }
  zeige(an) { this.an = an; this.nah.visible = an; this.welt.visible = an; this.P.hidden = !an; if (!an) { this.R.hidden = true; this.raeume(); } }
  raeume() { for (const g of [...this.falten.keys()]) this._ueberzugWeg(g); for (const g of [...this.geflacht.keys()]) this._entflache(g); for (const b of this.blaetter) b.t = 9; this.schwarm.length = 0; this.drache.visible = this.fuchs.visible = this.kroete.visible = this.flieger.visible = false; this.drachenEnde = 0; this.faltF = 0; this.wolkeDrache = null; }

  // ---------- kleine Aufträge aus dem Spiel
  wirf(q) { this.wurfUhr = 0.24; this.wurfSeite++; q.neu = true; }
  fang() { this.fangUhr = 0.12; }
  pose(art, t) { this.poseArt = art; this.poseUhr = t; }
  zeigeForm(f) { this.formArt = f; this.formUhr = 0.62; }
  falte(an) { this.faltAn = an; }
  blitz(g) { const f = this.falten.get(g); if (f) f.glanz = 1; }
  blatt(p, v, l = 1, rot = false, g = 0.13) { const b = this.blaetter[this.blattNr = (this.blattNr + 1) % BLATT_N]; b.t = 0; b.l = l * (0.8 + Math.random() * 0.4); b.p.copy(p); b.v.copy(v); b.d.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); b.w.set(Math.random() * 10 - 5, Math.random() * 8 - 4, Math.random() * 10 - 5); b.g = g * (0.6 + Math.random() * 0.8); this.blatt_.setColorAt(this.blattNr, rot ? _c.set(ROT) : _c.copy(MISCH[Math.floor(Math.random() * MISCH.length)])); this.blatt_.instanceColor.needsUpdate = true; return b; }
  fetzen(p, n, v = 4) { for (let i = 0; i < n; i++) this.blatt(p, _b.set(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).normalize().multiplyScalar(v * (0.4 + Math.random() * 0.8)), 0.9 + Math.random() * 0.8); }
  splitter(p, d) { for (let i = 0; i < 44; i++) { _b.copy(d).multiplyScalar(9 + Math.random() * 7); const s = (Math.random() - 0.5) * 11; _b.x += -d.z * s; _b.z += d.x * s; _b.y += Math.random() * 3; this.blatt(_a.copy(p).addScaledVector(d, 0.6), _b, 1, Math.random() < 0.4, 0.34); } }
  kranichwolke(p, n) { for (let i = 0; i < n && this.schwarm.length < 40; i++) this.schwarm.push({ p: p.clone(), v: V((Math.random() - 0.5) * 3, 2 + Math.random() * 2, (Math.random() - 0.5) * 3), t: 0, l: 3 + Math.random() * 1.5, g: 0.45, rot: Math.random() < 0.2 }); }
  beginneDrache(k, auge) { this.drachenStart = 0; this.drachenEnde = 0; for (let i = 0; i < 70; i++) { const w = i * 2.4, r = 1.5 + (i % 9) * 0.6; this.blatt(_a.set(k.x + Math.cos(w) * r, k.y + 0.1 + (i % 5) * 0.1, k.z + Math.sin(w) * r), _b.set(Math.cos(w + 1.6) * 2.4, 4 + (i % 7) * 0.7, Math.sin(w + 1.6) * 2.4), 1.5, i % 6 === 0, 0.26); } }
  endeDrache(D) { this.drachenEnde = 1.2; const q = {}; for (let i = 0; i < 110; i++) { D.punkt(i / 110 * ORI.drache.lang, q); this.blatt(_a.set(q.x, q.y, q.z), _b.set((Math.random() - 0.5) * 5, Math.random() * 3, (Math.random() - 0.5) * 5), 2.4, Math.random() < 0.16, 0.32); } this.schwarm.push({ p: V(D.p.x, D.p.y, D.p.z), v: V(0, 3, 0), t: 0, l: 5, g: 0.5, rot: true, heim: true }); }

  // ---------- Runde
  schritt(dt, z) {
    this.zeit += dt; uhr.value = this.zeit; const t = this.zeit, k = z.kamera, luft = z.flug.an || z.gleitet; this.schuss.lcdSichtbar(false);
    this.faltF += ((luft ? 1 : 0) - this.faltF) * (1 - Math.exp(-11 * dt)); this.drachenStart += dt; this.drachenEnde = Math.max(0, this.drachenEnde - dt); this.formUhr = Math.max(0, this.formUhr - dt); this.wurfUhr = Math.max(0, this.wurfUhr - dt); this.fangUhr = Math.max(0, this.fangUhr - dt); this.poseUhr -= dt; this.schlag = Math.max(0, this.schlag - dt / 0.42);
    this._flieger(dt, z, luft); this._haende(dt, z, luft); this._klingen(z); this._tiere(dt, z); this._drache(dt, z); this._junge(z.junge || []); this._blaetter(dt); this._schwarm(dt, z); this._gegner(dt, z); this._hud(z);
  }
  // Kamera rückt beim Flug hinter den Papierflieger (Einstellung „ego": bleibt vorn)
  _flieger(dt, z, luft) {
    const F = this.flieger, k = z.kamera, s = z.spieler, f = this.faltF; F.visible = f > 0.04; if (!F.visible) return;
    const w = s.gier, n = s.nick; k.getWorldDirection(_b); _a.set(s.k.x, s.k.y + 0.25, s.k.z);
    if (z.ego) F.position.copy(k.position).addScaledVector(_b, 0.75).add(_s.set(0, -0.42, 0)); else F.position.copy(_a);
    this.neig = (this.neig || 0) + (klemm(-(z.spieler.gier - (this.gierAlt === undefined ? w : this.gierAlt)) / Math.max(dt, 0.001) * 0.35, -0.9, 0.9) - (this.neig || 0)) * Math.min(1, 7 * dt); this.gierAlt = w;
    F.rotation.set(luft ? klemm(n, -1, 1) : 0, w, -this.neig + (luft ? 0 : (1 - f) * 4) + Math.sin(this.zeit * 5) * 0.04, 'YXZ'); const g = weich(f); F.scale.set(g, g, 0.35 + 0.65 * g);
    if (luft && Math.random() < dt * 20) this.blatt(_a.copy(F.position).addScaledVector(_b, -0.7), _s.set((Math.random() - 0.5) * 1.4, 0.4, (Math.random() - 0.5) * 1.4), 0.7, false, 0.09);
    if (z.ego) return; const weit = 3.1 * weich(f), hoch = 0.75 * weich(f); _b.negate(); _s.copy(_b).multiplyScalar(weit); _s.y += hoch; const l = _s.length(); if (l < 0.05) return; _s.divideScalar(l); const u = z.raum.strahl(k.position.x, k.position.y, k.position.z, _s.x, _s.y, _s.z, l + 0.3, z.extra); k.position.addScaledVector(_s, u ? Math.max(0, u.t - 0.3) : l);
  }
  _haende(dt, z, luft) {
    const N = this.nah, t = this.zeit, s = z.spieler; N.visible = this.an && this.schuss.gelenk.visible && this.faltF < 0.5; if (!N.visible) return;
    const lad = z.mag.laedt > 0 ? z.mag.fortschritt : -1, wurf = this.wurfUhr / 0.24, ulti = z.drache.an, lauf = Math.min(1, s.tempo / 8), wp = s.schritt_ || 0, B = this.hand, seite = this.wurfSeite % 2, S = Math.sin(klemm(1 - this.schlag) * Math.PI);
    // Grundhaltung: [x, y, z, drehX, drehY, drehZ] für die rechte Hand, links gespiegelt
    const R = { r: [0.23, -0.2, -0.46, 0.3, 0.16, -0.3], l: [0.23, -0.27, -0.42, 0.5, 0.35, -1.0] }, pose = { r: 'griff', l: 'offen' };
    if (wurf > 0) { const f = Math.sin(wurf * Math.PI); R.r = [0.25 - 0.13 * f, -0.25 + 0.07 * f, -0.44 - 0.16 * f, 0.25 - 0.3 * f, 0.12 + 0.5 * f, -0.25 + (seite ? 0.9 : -0.5) * f]; pose.r = 'wurf'; }
    if (lad >= 0) { const f = weich(lad * 3) * (1 - weich((lad - 0.85) * 7)), zug = weich((lad - 0.08) * 4); R.r = [0.09 + 0.12 * zug * f, -0.2, -0.46, 0.5, 0.45, -0.75]; R.l = [0.09 + 0.12 * zug * f, -0.2, -0.46, 0.5, 0.45, -0.75]; pose.r = pose.l = 'griff'; }
    if (z.rueckruf > 0) { const f = Math.sin(klemm(z.rueckruf / 0.7) * Math.PI); R.r = [0.25 - 0.02 * f, -0.25 + 0.11 * f, -0.44 - 0.12 * f, 0.25 + 0.75 * f, 0.1, -0.2]; pose.r = z.rueckruf > 0.35 ? 'offen' : 'griff'; }
    if (this.formUhr > 0) { const f = Math.sin(klemm(this.formUhr / 0.62) * Math.PI); R.l = [0.2 - 0.12 * f, -0.27 + 0.05 * f, -0.44 - 0.04 * f, 0.35, 0.3, -2.4]; R.r = [0.25 - 0.1 * f, -0.25 + 0.09 * f, -0.45, 0.3, 0.8, -0.9]; pose.l = 'offen'; pose.r = 'griff'; }
    if (z.faltet && z.offen) { R.l = [0.13, -0.24, -0.46, 0.35, 0.3, -2.4]; pose.l = 'offen'; }
    if (this.schlag > 0) { R.r = [0.36 - 0.5 * weich(1 - this.schlag), -0.16 - 0.08 * S, -0.42 - 0.16 * S, 0.1, 0.9 * (1 - 2 * weich(1 - this.schlag)), -0.9]; pose.r = 'faust'; }
    if (ulti) { const h = weich(this.drachenStart * 3), w = Math.sin(t * 2.2) * 0.03; R.r = [0.27, -0.25 + 0.12 * h + w, -0.5, 0.9 * h, 0.05, -0.3]; R.l = [0.27, -0.25 + 0.1 * h - w, -0.5, 0.9 * h, 0.05, -0.3]; pose.l = pose.r = 'offen'; }
    for (const n of ['r', 'l']) {
      const g = B[n], w = g.userData.w, q = R[n], f = 1 - Math.exp(-(wurf > 0 || this.schlag > 0 ? 34 : 15) * dt), p = g.position; const bx = Math.sin(wp) * 0.008 * lauf * w, by = Math.abs(Math.cos(wp)) * 0.012 * lauf + Math.sin(t * 1.6 + w) * 0.003;
      _a.set(q[0] * w + bx, q[1] + by - klemm(this.faltF * 2) * 0.4, q[2]); if (!g.da) { p.copy(_a); g.da = true; } p.lerp(_a, f); _q.setFromEuler(_e.set(q[3], q[4] * w, q[5] * w, 'YXZ')); g.quaternion.slerp(_q, f);
      if (g.formen) POSEN.forEach((x, i) => { g.werte[i] += ((x === pose[n] ? 1 : 0) - g.werte[i]) * (1 - Math.exp(-22 * dt)); for (const m of g.formen) if (m.morphTargetInfluences) m.morphTargetInfluences[i] = g.werte[i]; });
    }
    // schwebender Fächer über der linken Hand: so viele Klingen, wie im Magazin sind
    const max = ORI.klinge.groesse, zahl = ulti ? 0 : lad >= 0 ? Math.round(max * klemm((lad - 0.45) / 0.5)) : z.mag.zahl, hp = B.l.position; this.off = (this.off || 0) + ((z.faltet && z.offen || this.formUhr > 0 ? 1 : 0) - (this.off || 0)) * Math.min(1, 12 * dt);
    for (let i = 0; i < max; i++) {
      if (i >= zahl) { this.faecher.setMatrixAt(i, NULL); continue; } const reihe = i % 9, hinten = i >= 9 ? 1 : 0, w = (reihe - 4) * 0.2, r = 0.105 + hinten * 0.035, sch = Math.sin(t * 2.2 + i * 0.9) * 0.005;
      _a.set(hp.x + 0.035 + Math.sin(w) * r - this.off * 0.1, hp.y + 0.075 + Math.cos(w) * r * 0.86 + sch, hp.z - 0.06 - hinten * 0.045); _q.setFromEuler(_e.set(1.32, 0, -w, 'ZXY')); this.faecher.setMatrixAt(i, _m.compose(_a, _q, _s.setScalar(0.23)));
    } this.faecher.instanceMatrix.needsUpdate = true;
    // Bogen beim Nachladen: auseinanderziehen, dann in den Fächer falten
    const X = this.bogen; X.visible = lad >= 0 && lad < 0.62; if (X.visible) { const zug = weich(lad * 3.5), zu = weich((lad - 0.35) * 4); X.position.set(0, -0.17, -0.5); X.rotation.set(1.15, zu * 1.6, 0.1); X.scale.set(0.06 + 0.24 * zug * (1 - 0.7 * zu), 1, 0.2 * (1 - 0.75 * zu)); }
    this.stab.visible = this.schlag > 0; if (this.stab.visible) { this.stab.position.set(0, 0.0, -0.1); }
    for (const f of FORMEN) this.mini[f].visible = false; const art = this.formUhr > 0 ? this.formArt : z.faltet && z.offen ? z.form : null;
    if (art) { const o = this.mini[art], g = (this.formUhr > 0 ? Math.sin(klemm(this.formUhr / 0.62) * Math.PI) : 1) * { kranich: 0.17, fuchs: 0.17, kroete: 0.03 }[art]; o.visible = true; o.position.set(hp.x + 0.05, hp.y + 0.1, hp.z - 0.1); o.rotation.set(0.2, this.formUhr > 0 ? (1 - this.formUhr) * 9 : t * 1.5, 0); o.scale.setScalar(g); }
    this.brief.visible = ulti && this.drachenStart < 1.1; if (this.brief.visible) { const h = weich(this.drachenStart * 3); this.brief.position.set(0, -0.28 + 0.24 * h, -0.55); this.brief.rotation.set(1.3, this.drachenStart * 2.5, 0); this.brief.scale.setScalar(0.1 * (1 - weich((this.drachenStart - 0.75) * 3))); }
  }
  // Klingen: fliegen aus der Hand auf die Schusslinie, stecken, kommen im Bogen zurück
  _klingen(z) {
    const L = z.klingen.liste, k = z.kamera;
    for (let i = 0; i < FLUG_N; i++) {
      const q = L[i]; if (!q) { this.klingen.setMatrixAt(i, NULL); this.streifen.setMatrixAt(i, NULL); continue; }
      if (q.neu) { q.neu = false; _a.set(0.2, -0.16, -0.4).applyQuaternion(k.quaternion); q.ox = _a.x; q.oy = _a.y; q.oz = _a.z; } const v = q.zustand === 'fliegt' ? Math.exp(-q.weg / 7) : 0; _a.set(q.x + (q.ox || 0) * v, q.y + (q.oy || 0) * v, q.z + (q.oz || 0) * v);
      if (q.zustand === 'zurueck' && q.uhr > 0) { const s = Math.sin(Math.min(1, q.uhr * 2.4) * Math.PI) * 0.5 * (q.id % 2 ? 1 : -1); _a.x += -q.dz * s; _a.z += q.dx * s; _a.y += Math.abs(s) * 0.5; }
      _q.setFromUnitVectors(VORN, _b.set(q.dx, q.dy, q.dz)); if (q.zustand !== 'steckt') _q.multiply(_dreh.setFromAxisAngle(VORN, this.zeit * 22 + q.id)); else _q.multiply(_dreh.setFromAxisAngle(VORN, q.id * 1.3));
      const g = q.zustand === 'steckt' ? klemm(q.rest * 2) * 1.15 : 1.25; this.klingen.setMatrixAt(i, _m.compose(_a, _q, _s.set(g, g, g))); const lang = q.zustand === 'fliegt' ? Math.min(3.2, q.weg) : q.zustand === 'zurueck' && q.uhr > 0 ? 2 : 0; if (lang) this.streifen.setMatrixAt(i, _m.compose(_a, _q, _s.set(1, 1, lang))); else this.streifen.setMatrixAt(i, NULL);
    }
    this.klingen.instanceMatrix.needsUpdate = this.streifen.instanceMatrix.needsUpdate = true;
  }
  _tiere(dt, z) {
    const f = z.fuchs, F = this.fuchs, t = this.zeit; F.visible = !!f; if (f) { const s = t * 17, T = F.teil; F.position.set(f.x, f.y + Math.abs(Math.sin(s * 0.5)) * 0.12, f.z); F.rotation.set(Math.sin(s) * 0.1, f.gier, 0, 'YXZ'); for (let i = 0; i < 4; i++) T['bein' + i].rotation.x = Math.sin(s + (i > 1 ? 2.2 : 0) + (i % 2) * 0.5) * 0.95; T.kopf.rotation.x = -Math.sin(s) * 0.1; T.schwanz.rotation.set(0.1 + Math.sin(s) * 0.2, Math.sin(t * 5) * 0.35, 0); F.scale.setScalar(1.15 * weich((ORI.fuchs.dauer - f.rest) * 5 + 0.1) * (f.rest < 0.4 ? 1 + (0.4 - f.rest) * 0.8 : 1)); }
    const q = z.kroete, K = this.kroete; K.visible = !!q; if (q) { const a = weich((ORI.kroete.dauer - q.rest) * 5 + 0.05), T = K.teil, s = t * 4; K.position.set(q.x, q.y, q.z); K.rotation.y = q.gier; K.scale.set(a, a * (1 + q.treffer * 0.03), a); T.kopf.rotation.x = Math.sin(s * 0.5) * 0.12; T['bein-1'].rotation.x = Math.sin(s) * 0.35; T.bein1.rotation.x = -Math.sin(s) * 0.35; const l = q.leben / q.max; T.kanten.material.color.setRGB(1.2 + q.treffer * 1.4, 0.35 + 0.5 * l + q.treffer, 0.12 + 0.2 * l + q.treffer * 0.7); T.panzer.position.x = q.treffer * 0.03 * Math.sin(t * 90); }
  }
  // alle Kraniche in einem Aufruf: die drei jagenden, der Schwarm um den Drachen (24 bis 120 Zierkraniche), Verwandelte
  _schwarm(dt, z) {
    const M = this.kraniche, t = this.zeit; let n = 0; const setz = (p, v, g, rot) => { if (n >= KRANICH_N) return; const l = Math.hypot(v.x, v.z); _q.setFromEuler(_e.set(klemm(Math.atan2(v.y, l || 1), -0.8, 0.8), l > 0.05 ? Math.atan2(-v.x, -v.z) : n, 0, 'YXZ')); M.setMatrixAt(n, _m.compose(p, _q, _s.setScalar(g))); M.setColorAt(n++, _c.set(rot ? 0xff5a44 : 0xffffff)); };
    for (const q of z.kraniche) { _a.set(q.x, q.y, q.z); setz(_a, { x: q.vx, y: q.vy, z: q.vz }, 0.85 * weich(q.uhr * 4), q.nr === 1); if (!q.sitzt && Math.random() < dt * 5) this.blatt(_a, _b.set(0, 0.2, 0), 0.7, false, 0.06); }
    for (let i = this.schwarm.length - 1; i >= 0; i--) { const s = this.schwarm[i]; s.t += dt; if (s.t > s.l) { this.schwarm.splice(i, 1); continue; } const S = z.spieler.k; if (s.heim) { _b.set(S.x - s.p.x, S.y + 1.7 - s.p.y, S.z - s.p.z); const l = _b.length(); if (l < 0.6 && s.t > 1) s.t = s.l; s.v.lerp(_b.multiplyScalar(Math.min(14, 3 + s.t * 4) / Math.max(1, l)), Math.min(1, 3 * dt)); } else { s.v.y += (1.8 - s.v.y) * dt; s.v.x += Math.sin(t * 2 + i) * dt * 4; s.v.z += Math.cos(t * 2 + i) * dt * 4; } s.p.addScaledVector(s.v, dt); setz(s.p, s.v, s.g * weich(s.t * 3) * weich((s.l - s.t) * 2 + (s.heim ? 1 : 0)), s.rot); }
    const D = z.drache; if (D.an) { const Z = Math.round(24 + 96 * klemm((this.viele() - 0.2) / 0.8)), q = {}, h = {}, an = weich(this.drachenStart * 1.5), naehe = Math.round(Z * 0.4); for (let i = 0; i < Z; i++) { const w = i * 2.399 + t * (i % 2 ? 1.6 : -1.2), maehne = i < naehe, s = maehne ? 0.6 + (i / naehe) * 3.4 : (i * 0.618 % 1) * ORI.drache.lang; D.punkt(s, q); D.punkt(Math.max(0, s - 0.5), h); const r = maehne ? 1.3 + (i % 3) * 0.18 : 2 + (i % 5) * 0.6; const fx = h.x - q.x, fz = h.z - q.z, l = Math.hypot(fx, fz) || 1, ww = maehne ? i * 2.399 : w; _a.set(q.x - fz / l * Math.cos(ww) * r, q.y + Math.abs(Math.sin(ww)) * r * (maehne ? 1 : 0.8), q.z + fx / l * Math.cos(ww) * r); setz(_a, { x: fx * 8 + 0.01, y: (h.y - q.y) * 8, z: fz * 8 }, (maehne ? 1 : 0.6) * an, i % 11 === 0); } }
    for (let i = n; i < (this.warN || 0); i++) M.setMatrixAt(i, NULL); this.warN = n; M.count = Math.max(1, n); if (!n) M.setMatrixAt(0, NULL); M.instanceMatrix.needsUpdate = true; if (M.instanceColor) M.instanceColor.needsUpdate = true;
  }
  // die kleinen Papierdrachen aus Infinity: Kopf und neun Glieder entlang der Spur
  _junge(L) {
    const n = L.length; this.jKopf.visible = this.jGlied.visible = n > 0; if (!n) return; this.jKopf.count = n; this.jGlied.count = n * JUNG;
    L.forEach((D, j) => {
      const an = weich(D.alter * 3) * weich(D.rest * 3), S = D.spur, dreh = (x, y, z) => { _b.set(-x, -y, -z); if (_b.lengthSq() < 1e-6) _b.set(0, 0, 1); return _q.setFromRotationMatrix(_m.lookAt(_b.normalize(), _null, _oben)); };
      dreh(D.d.x, D.d.y, D.d.z); this.jKopf.setMatrixAt(j, _m.compose(_a.set(D.p.x, D.p.y, D.p.z), _q, _s.setScalar(0.62 * an)));
      for (let i = 0; i < JUNG; i++) { const s = 1 + i * 1.6, a = S[Math.min(S.length - 1, Math.floor(s))], b = S[Math.min(S.length - 1, Math.floor(s) + 1)], v = S[Math.max(0, Math.min(S.length - 1, Math.floor(s)) - 1)], f = s % 1, dick = (0.62 - 0.05 * i) * an; dreh(v.x - b.x, v.y - b.y, v.z - b.z); this.jGlied.setMatrixAt(j * JUNG + i, _m.compose(_a.set(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, a.z + (b.z - a.z) * f), _q, _s.set(dick, dick, 0.62 * an))); }
    }); this.jKopf.instanceMatrix.needsUpdate = this.jGlied.instanceMatrix.needsUpdate = true;
  }
  _drache(dt, z) {
    const D = z.drache, G = this.drache; G.visible = D.an; if (!D.an) return; const an = weich(this.drachenStart * 1.2), q = {}, h = {}, t = this.zeit, lang = ORI.drache.lang, richte = (v) => _q.setFromRotationMatrix(_m.lookAt(v, _null, _oben));
    for (let i = 0; i < GLIEDER; i++) { const s = 1.1 + i * (lang - 1.4) / GLIEDER; D.punkt(s, q); D.punkt(s - 0.5, h); const u = i / GLIEDER, dick = (u < 0.12 ? 1.5 + u * 7 : 2.35 - 2 * Math.pow((u - 0.12) / 0.88, 1.3)) * an; _b.set(q.x - h.x, q.y - h.y, q.z - h.z); if (_b.lengthSq() < 1e-6) _b.set(0, 0, 1); richte(_b.normalize()); _a.set(q.x, q.y + Math.sin(t * 6 - i * 0.5) * 0.1 * u, q.z); this.glieder.setMatrixAt(i, _m.compose(_a, _q, _s.set(dick, dick, an))); } this.glieder.instanceMatrix.needsUpdate = true;
    _b.set(-D.d.x, -D.d.y, -D.d.z); richte(_b); this.dKopf.quaternion.slerp(_q, this.drachenStart < 0.1 ? 1 : Math.min(1, 9 * dt)); this.dKopf.position.set(D.p.x, D.p.y, D.p.z); this.dKopf.scale.setScalar(2.5 * an); this.kiefer.rotation.x = -0.32 - 0.22 * Math.sin(t * 5);
    for (const b of this.dBeine) { const U = b.userData; D.punkt(U.s, q); D.punkt(U.s - 0.5, h); _b.set(q.x - h.x, 0, q.z - h.z); if (_b.lengthSq() < 1e-6) _b.set(0, 0, 1); _b.normalize(); b.rotation.set(0.7 + Math.sin(t * 4 + U.s + U.x) * 0.4, Math.atan2(_b.x, _b.z), U.x * 0.35, 'YXZ'); b.position.set(q.x + _b.z * U.x * 0.75, q.y - 0.4, q.z - _b.x * U.x * 0.75); b.scale.setScalar(2.1 * an); }
    for (const b of this.baender) {   // Streifen: jede Querzeile folgt der Spur mit eigener Welle
      const P = b.geometry.attributes.position, n = P.count / 2, start = b.hinten ? lang * 0.8 : 0; for (let i = 0; i < n; i++) { const u = i / (n - 1), s = b.hinten ? Math.min(lang - 0.3 + u * b.lang, 24) : u * b.lang; D.punkt(s, q); D.punkt(Math.max(0, s - 0.4), h); let rx = -(q.z - h.z), rz = q.x - h.x; const l = Math.hypot(rx, rz) || 1; rx /= l; rz /= l; if (l < 0.01) { rx = 1; rz = 0; } const aus = b.hinten ? 0.15 + u * 1.1 : 0.35 + Math.sin(u * 2.4) * 1.5, wx = b.x * aus + Math.sin(t * 5 - u * 7 + b.x) * 0.28 * u, wy = Math.sin(t * 4 - u * 6) * 0.4 * u + (b.hinten ? 0 : 0.2), br = b.breit * (1 - 0.75 * u) * an; P.setXYZ(i * 2, q.x + rx * wx, q.y + wy + br, q.z + rz * wx); P.setXYZ(i * 2 + 1, q.x + rx * wx, q.y + wy - br, q.z + rz * wx); } P.needsUpdate = true; b.geometry.computeVertexNormals();
    }
  }
  _blaetter(dt) {
    let offen = false; for (let i = 0; i < BLATT_N; i++) { const b = this.blaetter[i]; if (b.t > b.l) { if (b.t < 90) { b.t = 99; this.blatt_.setMatrixAt(i, NULL); offen = true; } continue; } offen = true; b.t += dt; b.v.multiplyScalar(Math.exp(-2.1 * dt)); b.v.y -= 2.2 * dt; b.p.addScaledVector(b.v, dt); b.p.x += Math.sin(b.t * 5 + i) * 0.5 * dt; b.d.addScaledVector(b.w, dt); const g = b.g * klemm(b.t * 12) * weich((b.l - b.t) / b.l * 2.2); this.blatt_.setMatrixAt(i, _m.compose(b.p, _q.setFromEuler(_e.set(b.d.x, b.d.y, b.d.z)), _s.set(g, g, g * 0.7))); }
    if (offen) this.blatt_.instanceMatrix.needsUpdate = true;
  }

  // ---------- Faltlinien und Flachfalten auf den Gegnern
  _ueberzug(g, o) {
    const f = { o, linien: faltStoff(false), umriss: faltStoff(true), netze: [], glanz: 0 }, L = []; o.traverse((x) => { if (x.isMesh && !x.isSkinnedMesh && !x.isInstancedMesh && x.visible && x.geometry.attributes.normal && !(x.material && x.material.transparent)) L.push(x); });
    for (const x of L) for (const [s, n] of [[f.linien, 4], [f.umriss, 3]]) { const m = new THREE.Mesh(x.geometry, s); m.renderOrder = n; m.userData.fest = true; m.raycast = () => {}; m.visible = s === f.linien; x.add(m); f.netze.push(m); } this.falten.set(g, f); return f;
  }
  _ueberzugWeg(g) { const f = this.falten.get(g); if (!f) return; for (const m of f.netze) m.removeFromParent(); f.linien.dispose(); f.umriss.dispose(); this.falten.delete(g); }
  _entflache(g) { const f = this.geflacht.get(g); if (!f) return; f.o.scale.copy(f.s); f.o.rotation.z = f.z; this.geflacht.delete(g); }
  _gegner(dt, z) {
    const da = new Set(); for (const g of [...z.falten.m.keys(), ...z.zeigt.keys(), ...z.flach.keys()]) if (g.leben > 0) da.add(g);
    for (const g of da) {
      const b = z.bilder.get(g.nr); if (!b) continue; let f = this.falten.get(g); if (f && f.o !== b.o) { this._ueberzugWeg(g); f = null; } f = f || this._ueberzug(g, b.o); f.glanz = Math.max(0, f.glanz - dt * 2);
      const U = f.linien.uniforms, zt = z.zeigt.get(g) || 0, fl = z.flach.get(g) || 0; U.uStand.value = Math.min(3, z.falten.stand(g)); U.uVoll.value = z.falten.gefaltet(g) ? 1 : 0; U.uWeiss.value = Math.max(fl > 0 ? 1 : 0, f.glanz * 0.8); for (const s of [U, f.umriss.uniforms]) { s.uOrt.value.set(g.k.x, g.k.y, g.k.z); s.uH.value = g.a.h; s.uDreh.value = g.gier; } f.umriss.uniforms.uAn.value = klemm(zt); for (const m of f.netze) if (m.material === f.umriss) m.visible = zt > 0;
      if (fl > 0) { let q = this.geflacht.get(g); if (!q) this.geflacht.set(g, q = { o: b.o, s: b.o.scale.clone(), z: b.o.rotation.z }); const u = klemm(Math.min((ORI.faecher.flach - fl) * 9, fl * 7)); b.o.scale.set(q.s.x * (1 - 0.95 * u), q.s.y, q.s.z * (1 + 0.06 * u)); b.o.rotation.z = q.z + 0.5 * u; } else if (this.geflacht.has(g)) this._entflache(g);
    }
    for (const g of [...this.falten.keys()]) if (!da.has(g)) this._ueberzugWeg(g); for (const g of [...this.geflacht.keys()]) if (!da.has(g)) this._entflache(g);
  }

  // ---------- Anzeige: Faltstand des anvisierten Gegners am Fadenkreuz, Form neben den Fähigkeiten, Auswahl
  _baueHud() {
    const P = this.P = document.createElement('div'); P.id = 'ori'; P.hidden = true; P.innerHTML = '<div class="o-form"></div>'; this.hud.append(P); this.formEl = P.firstChild;
    const R = this.R = document.createElement('div'); R.id = 'ori-wahl'; R.hidden = true; const T = { kranich: ['CRANE', 'Hunts and reveals'], fuchs: ['FOX', 'Distracts, then bursts'], kroete: ['TURTLE', 'Moving shield'] };
    R.innerHTML = FORMEN.map((f, i) => `<button data-f="${f}">${ZEICHEN[f]}<b>${T[f][0]}</b><small>${T[f][1]}</small><i>${i + 1}</i></button>`).join(''); this.hud.append(R);
    const druck = (e) => { const b = e.target.closest('button'); if (!b || !this.klick) return; e.preventDefault(); e.stopPropagation(); this.klick(b.dataset.f); }; R.addEventListener('touchstart', druck, { passive: false }); R.addEventListener('mousedown', druck);
    const kr = document.getElementById('kreuz'); if (kr) { const c = this.falzEl = document.createElement('div'); c.className = 'o-falz'; c.innerHTML = '<u></u><u></u><u></u>'; kr.append(c); }
  }
  _hud(z) {
    const A = this.alt; if (A.offen !== z.offen) { A.offen = z.offen; this.R.hidden = !z.offen; } if (A.wahl !== z.form) { A.wahl = z.form; for (const b of this.R.children) b.classList.toggle('an', b.dataset.f === z.form); this.formEl.innerHTML = ZEICHEN[z.form]; }
    const kz = Math.ceil(z.formKuehl); if (A.kz !== kz) { A.kz = kz; this.formEl.classList.toggle('zu', kz > 0); }
    const n = z.blickG ? Math.min(3, z.falten.stand(z.blickG)) : 0; if (this.falzEl && A.n !== n) { A.n = n; this.falzEl.className = 'o-falz n' + n; }
  }
}
const _dreh = new THREE.Quaternion(), _null = V(), _oben = V(0, 1, 0);
