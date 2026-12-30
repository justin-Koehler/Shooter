// Ori sichtbar: Hände, Fächer aus schwebenden Klingen, Papierflug, Kraniche, Faltlinien, Drache und Anzeige. Liest nur Zustände aus ori.js/orispiel.js.
import * as THREE from 'three';
import { ORI, faltZiele } from './ori.js';
import { Orianzeige } from './orianzeige.js';
import { Orisen } from './orisen.js';
import { Orihand } from './orihand.js';
import { Oriulti } from './oriulti.js';
import { Orifalz } from './orifalz.js';
import { form, papierStoff, uhr, WEISS, CREME, ROT, GOLD } from './oripapier.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V(), _b = V(), _s = V(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _c = new THREE.Color(), VORN = V(0, 0, -1), NULL = new THREE.Matrix4().makeScale(0, 0, 0);
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
const FLUG_N = 40, BLATT_N = 260, KRANICH_N = 180, JUNG = 9;
const MISCH = [WEISS, WEISS, CREME, ROT, GOLD].map((f) => new THREE.Color(f));
const stoffe = {};
export function oriStoff(art) {
  if (stoffe[art]) return stoffe[art]; if (art === 'leucht') return (stoffe[art] = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  const W = { papier: [0.82, 0], haut: [0.58, 0], haar: [0.5, 0.05], leder: [0.82, 0], metall: [0.35, 0.7], gummi: [0.85, 0] }[art] || [0.8, 0], m = stoffe[art] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: W[0], metalness: W[1], side: art === 'papier' ? THREE.DoubleSide : THREE.FrontSide }); return m;
}

export class Oribild {
  constructor({ schuss, scene, modelle, handy, viele }) {
    Object.assign(this, { schuss, scene, handy, viele, zeit: 0, drachenEnde: 0, drachenStart: 9, faltF: 0, alt: {} });
    this.blaetter = []; this.schwarm = [];
    const P = this.papier = papierStoff({ schein: 0.16 }), K = this.kranichStoff = papierStoff({ schlag: 13, schein: 0.2 });
    // ---- vor der Kamera
    const N = this.nah = new THREE.Group(); N.visible = false; schuss.halter.add(N); this.H = new Orihand(N, ORI.klinge.groesse); this.haende(modelle.ori_hand); this.sen = new Orisen(N); this.anzeige = new Orianzeige(this.H.hand, ORI.klinge.groesse);
    N.traverse((o) => { o.frustumCulled = false; o.castShadow = false; });
    // ---- Welt
    const w = this.welt = new THREE.Group(); scene.add(w); const inst = (geo, stoff, n, farbig) => { const m = new THREE.InstancedMesh(geo, stoff, n); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < n; i++) { m.setMatrixAt(i, NULL); if (farbig) m.setColorAt(i, _c.set(0xffffff)); } w.add(m); return m; };
    this.klingen = inst(form('klinge'), P, FLUG_N); this.streifen = inst(new THREE.PlaneGeometry(0.022, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ color: 0xffe9bf, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }), FLUG_N);
    // roter Rand um steckende Klingen, solange der Rückruf bereit ist
    this.glut = inst(form('klinge'), new THREE.MeshBasicMaterial({ color: 0xff1e0a, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 }), FLUG_N); this.glut.renderOrder = 3; this.ziele = []; this.zielUhr = 0;
    this.blatt_ = inst(form('blatt'), papierStoff({ schein: 0.2 }), BLATT_N, true); this.blattNr = 0; for (let i = 0; i < BLATT_N; i++) this.blaetter.push({ t: 9, l: 1, p: V(), v: V(), d: V(), w: V(), g: 0 });
    this.kraniche = inst(form('kranich'), K, KRANICH_N, true);
    this.jKopf = inst(form('drachenkopf'), P, ORI.jung.hoechstens); this.jGlied = inst(form('glied'), P, ORI.jung.hoechstens * JUNG);
    this.flieger = new THREE.Mesh(form('flieger'), papierStoff({ schein: 0.22 })); this.flieger.visible = false; this.flieger.castShadow = true; this.flieger.frustumCulled = false; w.add(this.flieger);
    this.falz = new Orifalz((p, n, v) => this.fetzen(p, n, v), () => this.zeit);
    this.ulti = new Oriulti({ welt: w, nah: N, viele, blatt: (...a) => this.blatt(...a) }); this.hud = document.getElementById('hud'); this._baueHud();
  }
  // Handmodell, auch nachträglich aus helden.paket
  haende(teile) { this.H.lade(teile, oriStoff); }
  zeige(an) { this.an = an; this.nah.visible = an; this.welt.visible = an; if (!an) this.raeume(); }
  raeume() { this.falz.raeume(); for (const b of this.blaetter) b.t = 9; this.schwarm.length = 0; this.ulti.raeume(); this.flieger.visible = false; this.H.raeume(); this.drachenEnde = 0; this.faltF = 0; }

  // ---------- kleine Aufträge aus dem Spiel
  wirf(q) { q.neu = this.H.wirf(); }   // die Seite der werfenden Hand
  // beide Hände falten ein Blatt zu etwas: 'kranich' | 'flieger' | 'drache' (Justin, 18:32: bei jedem Falten, auch bei der Ultimate)
  falteHaende(art, sek) { this.H.falte(art, sek); }
  falte(an) { this.faltAn = an; }
  blitz(g) { this.falz.blitz(g); }
  trifft(g) { this.falz.zuletzt.set(g, this.zeit); }
  blatt(p, v, l = 1, rot = false, g = 0.13, farbe = null) { const b = this.blaetter[this.blattNr = (this.blattNr + 1) % BLATT_N]; b.t = 0; b.l = l * (0.8 + Math.random() * 0.4); b.p.copy(p); b.v.copy(v); b.d.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); b.w.set(Math.random() * 10 - 5, Math.random() * 8 - 4, Math.random() * 10 - 5); b.g = g * (0.6 + Math.random() * 0.8); this.blatt_.setColorAt(this.blattNr, farbe !== null ? _c.set(farbe) : rot ? _c.set(ROT) : _c.copy(MISCH[Math.floor(Math.random() * MISCH.length)])); this.blatt_.instanceColor.needsUpdate = true; return b; }
  fetzen(p, n, v = 4) { for (let i = 0; i < n; i++) this.blatt(p, _b.set(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).normalize().multiplyScalar(v * (0.4 + Math.random() * 0.8)), 0.9 + Math.random() * 0.8); }
  kranichwolke(p, n) { for (let i = 0; i < n && this.schwarm.length < 40; i++) this.schwarm.push({ p: p.clone(), v: V((Math.random() - 0.5) * 3, 2 + Math.random() * 2, (Math.random() - 0.5) * 3), t: 0, l: 3 + Math.random() * 1.5, g: 0.45, rot: Math.random() < 0.2 }); }
  beginneDrache(k, gier) { this.drachenStart = 0; this.drachenEnde = 0; this.ulti.beginne(k, gier); }
  endeDrache(D) { this.drachenEnde = 1.2; this.ulti.ende(D); }

  // ---------- Runde
  schritt(dt, z) {
    this.zeit += dt; uhr.value = this.zeit; const t = this.zeit, k = z.kamera, luft = z.flug.an || z.gleitet; this.schuss.lcdSichtbar(false);
    this.faltF += ((luft ? 1 : 0) - this.faltF) * (1 - Math.exp(-11 * dt)); this.drachenStart += dt; this.drachenEnde = Math.max(0, this.drachenEnde - dt);
    this._flieger(dt, z, luft); this._haende(dt, z, luft); this._klingen(z); this._junge(z.junge || []); this._sen(z.sen); this._blaetter(dt); this._schwarm(dt, z); this._ziele(dt, z); this.falz.schritt(dt, z, this.ziele); this._hud(z);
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
  _haende(dt, z) {
    const N = this.nah, s = z.spieler; N.visible = this.an && this.schuss.gelenk.visible && this.faltF < 0.5; if (!N.visible) return;
    this.H.schritt(dt, { feuer: z.feuer, laden: z.mag.laedt > 0 ? z.mag.fortschritt : -1, rueck: z.rueckruf > 0 ? z.rueckruf / 0.7 : 0, ulti: z.drache.an, lauf: Math.min(1, s.tempo / 8), schritt: s.schritt_ || 0, weg: this.faltF });
    this.anzeige.schritt(dt, { mag: z.mag.zahl, laden: z.mag.laedt > 0 ? z.mag.fortschritt : -1, shift: 1 - z.flug.kuehl / ORI.flug.abklingen, faltE: z.faltE });
    if (z.sen && !z.sen.da) this.sen.raus = 0;   // sie ist weg, nicht nur geduckt
    this.sen.schritt(dt, z, !!(z.sen && !z.sen.da) || z.drache.an || this.ulti.sen.visible || this.ulti.endeT < 90);
  }
  // wen E jetzt falten würde: dieselbe Regel wie die Fähigkeit (faltZiele), zehnmal je Sekunde
  _ziele(dt, z) {
    if (z.faltE < 1 || z.drache.an) { this.ziele = []; return; } if ((this.zielUhr -= dt) > 0) return; this.zielUhr = 0.1; const o = z.kamera.getWorldPosition(_a), d = z.kamera.getWorldDirection(_b);
    this.ziele = faltZiele(o, d, z.gegner.filter((g) => g.leben > 0 && !g.friedlich && !z.imFalten.has(g)), (g) => z.raum.sicht(o.x, o.y, o.z, g.k.x, g.k.y + g.a.h * 0.6, g.k.z, z.extra)).ziele;
  }
  // Klingen: fliegen aus der Hand auf die Schusslinie, stecken, kommen im Bogen zurück
  _klingen(z) {
    const L = z.klingen.liste, k = z.kamera, bereit = z.klingen.kuehl <= 0; this.glut.visible = bereit; this.glut.material.opacity = 0.8 + 0.2 * Math.sin(this.zeit * 5);
    for (let i = 0; i < FLUG_N; i++) {
      const q = L[i]; if (!q) { this.klingen.setMatrixAt(i, NULL); this.streifen.setMatrixAt(i, NULL); this.glut.setMatrixAt(i, NULL); continue; }
      if (q.neu) { _a.set(0.16 * q.neu, -0.15, -0.6); q.neu = 0; _a.applyQuaternion(k.quaternion); q.ox = _a.x; q.oy = _a.y; q.oz = _a.z; } const v = q.zustand === 'fliegt' ? Math.exp(-q.weg / 7) : 0; _a.set(q.x + (q.ox || 0) * v, q.y + (q.oy || 0) * v, q.z + (q.oz || 0) * v);
      if (q.zustand === 'zurueck' && q.uhr > 0) { const s = Math.sin(Math.min(1, q.uhr * 2.4) * Math.PI) * 0.5 * (q.id % 2 ? 1 : -1); _a.x += -q.dz * s; _a.z += q.dx * s; _a.y += Math.abs(s) * 0.5; }
      _q.setFromUnitVectors(VORN, _b.set(q.dx, q.dy, q.dz)); if (q.zustand !== 'steckt') _q.multiply(_dreh.setFromAxisAngle(VORN, this.zeit * 22 + q.id)); else _q.multiply(_dreh.setFromAxisAngle(VORN, q.id * 1.3));
      const g = q.zustand === 'steckt' ? klemm(q.rest * 2) * 1.15 : q.zustand === 'fliegt' ? 0.35 + 0.9 * klemm(q.weg / 5) : 1.25; this.klingen.setMatrixAt(i, _m.compose(_a, _q, _s.set(g, g, g))); if (bereit && q.zustand === 'steckt') { const r = g * (1.45 + 0.07 * _a.distanceTo(k.position)); this.glut.setMatrixAt(i, _m.compose(_a, _q, _s.set(r * 1.25, r, r))); } else this.glut.setMatrixAt(i, NULL); const lang = q.zustand === 'fliegt' ? Math.min(3.2, q.weg) : q.zustand === 'zurueck' && q.uhr > 0 ? 2 : 0; if (lang) this.streifen.setMatrixAt(i, _m.compose(_a, _q, _s.set(1, 1, lang))); else this.streifen.setMatrixAt(i, NULL);
    }
    this.klingen.instanceMatrix.needsUpdate = this.glut.instanceMatrix.needsUpdate = this.streifen.instanceMatrix.needsUpdate = true;
  }
  // alle Kraniche in einem Aufruf: die aus Gegnern gefalteten, der Schwarm des Drachen (oriulti.js), Verwandelte
  _schwarm(dt, z) {
    const M = this.kraniche, t = this.zeit; let n = 0; const setz = (p, v, g, rot) => { if (n >= KRANICH_N) return; const l = Math.hypot(v.x, v.z); _q.setFromEuler(_e.set(klemm(Math.atan2(v.y, l || 1), -0.8, 0.8), l > 0.05 ? Math.atan2(-v.x, -v.z) : n, 0, 'YXZ')); M.setMatrixAt(n, _m.compose(p, _q, _s.setScalar(g))); M.setColorAt(n++, _c.set(rot ? 0xff5a44 : 0xffffff)); };
    for (const q of z.kraniche) { _a.set(q.x, q.y, q.z); setz(_a, { x: q.vx, y: q.vy, z: q.vz }, (q.gross || 1) * weich(q.uhr * 4 + 0.2), q.nr % 3 === 1); if (Math.random() < dt * 5) this.blatt(_a, _b.set(0, 0.2, 0), 0.7, false, 0.06); }
    for (let i = this.schwarm.length - 1; i >= 0; i--) { const s = this.schwarm[i]; s.t += dt; if (s.t > s.l) { this.schwarm.splice(i, 1); continue; } { s.v.y += (1.8 - s.v.y) * dt; s.v.x += Math.sin(t * 2 + i) * dt * 4; s.v.z += Math.cos(t * 2 + i) * dt * 4; } s.p.addScaledVector(s.v, dt); setz(s.p, s.v, s.g * weich(s.t * 3) * weich((s.l - s.t) * 2), s.rot); }
    this.ulti.schritt(dt, z, setz);
    for (let i = n; i < (this.warN || 0); i++) M.setMatrixAt(i, NULL); this.warN = n; M.count = Math.max(1, n); if (!n) M.setMatrixAt(0, NULL); M.instanceMatrix.needsUpdate = true; if (M.instanceColor) M.instanceColor.needsUpdate = true;
  }
  // die kleinen Papierdrachen aus Infinity: Kopf und neun Glieder entlang der Spur
  // Sen im Angriff: der rote Kranich fliegt durch die Welt, wächst dabei und zieht Schnipsel nach
  _sen(S) {
    if (!S || S.da) { if (this.senFlug) this.senFlug.visible = false; this.senAlt = null; return; }
    if (!this.senFlug) { const m = papierStoff({ schlag: 16, schein: 0.45 }); m.color.set(0xff4a36); this.senFlug = new THREE.Mesh(form('kranich'), m); this.senFlug.frustumCulled = false; this.senFlug.castShadow = true; this.scene.add(this.senFlug); }
    const M = this.senFlug, a = this.senAlt || (this.senAlt = { ...S.von }), dx = S.p.x - a.x, dy = S.p.y - a.y, dz = S.p.z - a.z, l = Math.hypot(dx, dy, dz); M.visible = true; M.position.set(S.p.x, S.p.y, S.p.z);
    if (l > 0.01) { M.rotation.set(Math.asin(klemm(dy / l, -1, 1)), Math.atan2(-dx, -dz), 0, 'YXZ'); if (l > 0.05) this.blatt(_a.set(S.p.x, S.p.y, S.p.z), _s.set((Math.random() - 0.5) * 1.2, 0.3, (Math.random() - 0.5) * 1.2), 0.45, false, 0.025); } Object.assign(a, S.p);
    const u = S.getroffen ? 1 - weich(S.t / ORI.sen.her) : weich(S.t / ORI.sen.hin); M.scale.setScalar(0.3 + 0.6 * u);
  }
  _junge(L) {
    const n = L.length; this.jKopf.visible = this.jGlied.visible = n > 0; if (!n) return; this.jKopf.count = n; this.jGlied.count = n * JUNG;
    L.forEach((D, j) => {
      const an = weich(D.alter * 3) * weich(D.rest * 3), S = D.spur, dreh = (x, y, z) => { _b.set(-x, -y, -z); if (_b.lengthSq() < 1e-6) _b.set(0, 0, 1); return _q.setFromRotationMatrix(_m.lookAt(_b.normalize(), _null, _oben)); };
      dreh(D.d.x, D.d.y, D.d.z); this.jKopf.setMatrixAt(j, _m.compose(_a.set(D.p.x, D.p.y, D.p.z), _q, _s.setScalar(0.62 * an)));
      for (let i = 0; i < JUNG; i++) { const s = 1 + i * 1.6, a = S[Math.min(S.length - 1, Math.floor(s))], b = S[Math.min(S.length - 1, Math.floor(s) + 1)], v = S[Math.max(0, Math.min(S.length - 1, Math.floor(s)) - 1)], f = s % 1, dick = (0.62 - 0.05 * i) * an; dreh(v.x - b.x, v.y - b.y, v.z - b.z); this.jGlied.setMatrixAt(j * JUNG + i, _m.compose(_a.set(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, a.z + (b.z - a.z) * f), _q, _s.set(dick, dick, 0.62 * an))); }
    }); this.jKopf.instanceMatrix.needsUpdate = this.jGlied.instanceMatrix.needsUpdate = true;
  }
  _blaetter(dt) {
    let offen = false; for (let i = 0; i < BLATT_N; i++) { const b = this.blaetter[i]; if (b.t > b.l) { if (b.t < 90) { b.t = 99; this.blatt_.setMatrixAt(i, NULL); offen = true; } continue; } offen = true; b.t += dt; b.v.multiplyScalar(Math.exp(-2.1 * dt)); b.v.y -= 2.2 * dt; b.p.addScaledVector(b.v, dt); b.p.x += Math.sin(b.t * 5 + i) * 0.5 * dt; b.d.addScaledVector(b.w, dt); const g = b.g * klemm(b.t * 12) * weich((b.l - b.t) / b.l * 2.2); this.blatt_.setMatrixAt(i, _m.compose(b.p, _q.setFromEuler(_e.set(b.d.x, b.d.y, b.d.z)), _s.set(g, g, g * 0.7))); }
    if (offen) this.blatt_.instanceMatrix.needsUpdate = true;
  }

  // ---------- Anzeige: wie viel Leben der anvisierte Gegner verloren hat, als Falze am Fadenkreuz
  _baueHud() {
    const kr = document.getElementById('kreuz'); if (kr) { const c = this.falzEl = document.createElement('div'); c.className = 'o-falz'; c.innerHTML = '<u></u><u></u><u></u>'; kr.append(c); }
  }
  _hud(z) {
    const A = this.alt;
    const n = z.blickG ? Math.min(3, z.falten.stand(z.blickG)) : 0; if (this.falzEl && A.n !== n) { A.n = n; this.falzEl.className = 'o-falz n' + n; }
  }
}
const _dreh = new THREE.Quaternion(), _null = V(), _oben = V(0, 1, 0);
