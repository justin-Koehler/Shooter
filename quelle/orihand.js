// Oris Hände vor der Kamera (Justin, 30.12.: „wenn er jeden schuss faltet und dann wirft und das zuvor das blat aus seinem Ärmel holt“).
// Zwei-Hand-Rhythmus: eine Hand zieht ein Blatt aus dem Ärmel und faltet es, während die andere wirft. Dazu das große Falten beim
// Nachladen und die Gesten für E, Shift und Q. Reine Optik: liest nur Zustände, Takt, Schaden und Ladezeit stehen in ori.js.
import * as THREE from 'three';
import { alsObjekt } from './modelle.js';
import { Faltding } from './orifaltung.js';
import { Faltdrache, SCHRITTE, schrittNr } from './orifaltdrache.js';
import { form, papierStoff, WEISS, CREME, ROT, DUNKELROT } from './oripapier.js';
import { klemm, weich } from './mathe.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ab = (x, a, b) => weich((x - a) / (b - a));
const _a = V(), _f = V(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _s = V(), NULL = new THREE.Matrix4().makeScale(0, 0, 0);
export const POSEN = ['wurf', 'griff', 'offen', 'faust'];
const FEUER = 0.47, RUHIG = 0.72;   // so lange braucht eine Hand für Ziehen und Falten: bei Dauerfeuer (jede Hand alle 0,5 s dran), sonst

// ---------- ein Blatt mit echten Falzen: außen elfenbein, die Ecken innen rot. Zwei Ecken, zwei Flanken, die Mitte: am Ende eine Klinge.
// Spitze nach −z, Falten klappen nach +y. Breite 9 cm, Länge 13 cm
const MATT = 0xcdbb98, TUSCHE = new THREE.LineBasicMaterial({ color: 0x7a5a48, transparent: true, opacity: 0.75 });
const B = 0.045, L = 0.065, KN = -0.004, E = 0.02;
const ECKEN = [[0, -L], [B, -L], [B, KN], [B, L], [E, L], [0, L]];   // Spitze, Ecke, Knick am Rand, hinten außen, Flanke, Mitte hinten
const FLAECHEN = [[0, 4, 5], [0, 2, 3], [0, 3, 4], [0, 1, 2]];        // innen (1), Flanke (2), Ecke (1)
export class Faltblatt {
  constructor() {
    const n = FLAECHEN.length * 4, g = this.geo = new THREE.BufferGeometry(), c = new Float32Array(n * 9), w = new THREE.Color(); this.p = new Float32Array(n * 9); this.e = [V(), V(), V(), V(), V(), V()]; let i = 0;
    for (let s = 0; s < 2; s++) for (const [f] of FLAECHEN.entries()) for (const seite of [0, 1]) { w.set(seite ? (f === 0 || f === 3 ? WEISS : CREME) : f === 3 ? ROT : f === 0 ? DUNKELROT : f === 1 ? CREME : MATT); for (let k = 0; k < 3; k++, i += 3) { c[i] = w.r; c[i + 1] = w.g; c[i + 2] = w.b; } }
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 9), 3)); this.falte(0, 0, 0, 0, 0);
  }
  // Netz samt Tuschekanten, damit die Falze auch auf hellem Papier zu lesen sind
  netz(stoff, kanten = true) { const m = new THREE.Mesh(this.geo, stoff); m.falt = this; m.visible = false; if (kanten) m.add(new THREE.LineSegments(this.linien || (this.linien = this._linien()), TUSCHE)); return m; }
  _linien() { const g = new THREE.BufferGeometry(), idx = []; g.setAttribute('position', this.geo.attributes.position); for (let i = 0; i < this.p.length / 3; i += 3) if ((i / 3) % 2) idx.push(i, i + 1, i + 1, i + 2, i + 2, i); g.setIndex(idx); return g; }
  // ecke: rechte und linke Ecke (0..1), flanke: rechts und links, mitte: 0 flach .. 1 Klinge; welle: das lose Blatt biegt sich
  falte(eckeR, eckeL, flankeR, flankeL, mitte, welle = 0) {
    const p = this.p, e = this.e; let i = 0;
    for (const s of [1, -1]) {
      ECKEN.forEach(([x, z], k) => e[k].set(x, welle * (0.009 * Math.sin(z * 45) - 5 * x * x), z)); const k1 = s > 0 ? eckeR : eckeL, k2 = s > 0 ? flankeR : flankeL;
      if (k1 > 0) this._um(e[1], e[0], e[2], k1 * 3.02, 0.0009); if (k2 > 0) for (const k of [1, 2, 3]) this._um(e[k], e[0], e[4], k2 * 2.96, 0.0018);
      const c = Math.cos(mitte * 0.62), n = Math.sin(mitte * 0.62); for (const q of e) { const x = q.x; q.x = x * c - q.y * n; q.y = x * n + q.y * c; }
      for (const [a, b, d] of FLAECHEN) for (const seite of [0, 1]) for (const k of (seite === 0) === (s > 0) ? [a, b, d] : [a, d, b]) { p[i++] = e[k].x * s; p[i++] = e[k].y; p[i++] = e[k].z; }
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals();
  }
  _um(q, a, b, w, hoch) { _f.subVectors(b, a).normalize(); q.sub(a).applyAxisAngle(_f, w).add(a); q.y += hoch * Math.min(1, w); }
}

// ---------- Bewegung einer Hand: [Zeit, x, y, z, kippen, drehen, rollen, Haltung]; für rechts, links gespiegelt
const WURF = [
  [0, 0.13, -0.165, -0.55, 0.16, 0.42, -0.75, 'wurf'],       // losgelassen: Finger zeigen zum Ziel
  [0.14, 0.125, -0.175, -0.54, 0.1, 0.4, -0.65, 'wurf'],
  [0.32, 0.19, -0.195, -0.47, 0.5, 0.42, -1.85, 'offen'],    // Handfläche nach oben, das Blatt gleitet aus dem Ärmel
  [0.5, 0.185, -0.185, -0.47, 0.6, 0.45, -1.95, 'griff'],
  [0.82, 0.18, -0.18, -0.47, 0.55, 0.42, -1.75, 'griff'],
  [1, 0.215, -0.2, -0.45, 0.42, 0.3, -1.15, 'wurf']];        // bereit: Klinge zwischen Zeige- und Mittelfinger
const DREHER = WURF.map((k, i) => (i === 3 ? [0.5, 0.19, -0.19, -0.47, 0.62, 0.5, -2.35, 'griff'] : i === 4 ? [0.74, 0.2, -0.185, -0.47, 0.35, 0.25, -0.75, 'griff'] : k));
const spur = (K, t, aus) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], f = weich((t - a[0]) / (b[0] - a[0])); for (let k = 0; k < 6; k++) aus.z[k] = a[k + 1] + (b[k + 1] - a[k + 1]) * f; aus.pose = f > 0.45 ? b[7] : a[7]; return aus; };
// Nachladen: die rechte Hand greift in den linken Ärmel, zieht den Stapel heraus, beide falten ihn, er springt zum Fächer auf und
// verschwindet Klinge für Klinge in beiden Ärmeln. Holen: dasselbe Greifen für ein einzelnes großes Blatt
const LADEN = {
  l: [[0, 0.15, -0.19, -0.54, 0.42, 0.7, -1.9, 'offen'], [0.34, 0.14, -0.18, -0.54, 0.42, 0.7, -1.9, 'offen'], [0.44, 0.15, -0.19, -0.46, 0.55, 0.45, -1.7, 'griff'], [0.5, 0.135, -0.19, -0.46, 0.5, 0.55, -1.2, 'griff'], [0.56, 0.15, -0.19, -0.46, 0.55, 0.45, -1.7, 'griff'], [0.64, 0.132, -0.19, -0.45, 0.5, 0.5, -1.3, 'griff'], [0.72, 0.17, -0.19, -0.47, 0.5, 0.4, -1.9, 'offen'], [1, 0.215, -0.2, -0.45, 0.42, 0.3, -1.15, 'wurf']],
  r: [[0, 0.02, -0.17, -0.42, 0.12, 0.95, -1.1, 'offen'], [0.14, -0.05, -0.185, -0.41, 0.05, 1.05, -1.1, 'griff'], [0.34, 0.11, -0.16, -0.43, 0.3, 0.6, -1.15, 'griff'], [0.44, 0.15, -0.19, -0.46, 0.55, 0.45, -1.7, 'griff'], [0.5, 0.135, -0.19, -0.46, 0.5, 0.55, -1.2, 'griff'], [0.56, 0.15, -0.19, -0.46, 0.55, 0.45, -1.7, 'griff'], [0.64, 0.132, -0.19, -0.45, 0.5, 0.5, -1.3, 'griff'], [0.72, 0.17, -0.19, -0.47, 0.5, 0.4, -1.9, 'offen'], [1, 0.215, -0.2, -0.45, 0.42, 0.3, -1.15, 'wurf']],
};
// Gesten: rechte Ecke über das Blatt, linke Ecke, zusammendrücken, auseinanderziehen
const HALT = [0.17, -0.195, -0.46, 0.5, 0.45, -1.3, 'griff'], UEBER = [0.115, -0.165, -0.46, 0.35, 0.75, -0.9, 'griff'], DRUCK = [0.13, -0.195, -0.45, 0.5, 0.55, -1.2, 'griff'], ZUG = [0.17, -0.19, -0.47, 0.55, 0.4, -1.75, 'griff'], AUF = [0.19, -0.165, -0.5, 0.75, 0.25, -1.6, 'offen'], WEIT = [0.25, -0.13, -0.52, 1, 0.05, -0.8, 'offen'], GREIF = LADEN.r[1].slice(1), ARM = LADEN.l[1].slice(1);
const GESTEN = {
  kranich: { r: [[0, ...GREIF], [0.17, ...HALT], [0.27, ...UEBER], [0.36, ...HALT], [0.5, ...DRUCK], [0.68, ...ZUG], [0.84, ...AUF], [1, ...AUF]], l: [[0, ...ARM], [0.17, ...HALT], [0.29, ...HALT], [0.38, ...UEBER], [0.5, ...DRUCK], [0.68, ...ZUG], [0.84, ...AUF], [1, ...AUF]], blatt: [0.02, 0.17], ecken: [0.19, 0.29, 0.31, 0.4], flanken: [0.42, 0.52], ding: 0.53, los: 0.84, mass: 1.75 },
  drache: { r: [[0, ...GREIF], [0.16, ...HALT], [0.25, ...UEBER], [0.33, ...HALT], [0.45, ...DRUCK], [0.62, ...ZUG], [0.78, ...AUF], [1, ...WEIT]], l: [[0, ...ARM], [0.16, ...HALT], [0.26, ...HALT], [0.35, ...UEBER], [0.45, ...DRUCK], [0.62, ...ZUG], [0.78, ...AUF], [1, ...WEIT]], blatt: [0.02, 0.15], ecken: [0.17, 0.26, 0.27, 0.36], flanken: [0.38, 0.48], ding: 0.49, los: 0.76, mass: 2.1 },
  flieger: { r: [[0, ...HALT], [0.3, ...UEBER], [0.6, ...DRUCK], [1, ...AUF]], l: [[0, ...HALT], [0.3, ...UEBER], [0.6, ...DRUCK], [1, ...AUF]], blatt: [0, 0.12], ecken: [0.1, 0.38, 0.1, 0.38], flanken: [0.36, 0.64], ding: 9, los: 0.78, mass: 1.9 },
};
// Drache: Blatt halten, über die Mitte klappen, Ecken einschlagen, umschlagen, Hals und Kopf hochziehen, Flügel auf, Schwanz ziehen, loslassen
const WEITG = [0.245, -0.19, -0.5, 0.55, 0.4, -1.5, 'griff'], MITTE = [0.13, -0.165, -0.5, 0.4, 0.7, -1.0, 'griff'], ZIEH = [0.16, -0.12, -0.53, 0.7, 0.55, -1.2, 'griff'], ENG = [0.14, -0.2, -0.5, 0.5, 0.55, -1.2, 'griff'];
const DRACHE = {
  r: [[0, ...GREIF], [0.09, ...WEITG], [0.14, ...MITTE], [0.2, ...WEITG], [0.27, ...MITTE], [0.32, ...WEITG], [0.39, ...ENG], [0.44, ...WEITG], [0.5, ...ZIEH], [0.55, ...ENG], [0.61, ...ZIEH], [0.66, ...ENG], [0.72, ...WEITG], [0.78, ...ENG], [0.86, ...WEITG], [1, ...WEIT]],
  l: [[0, ...ARM], [0.09, ...WEITG], [0.2, ...WEITG], [0.29, ...MITTE], [0.33, ...WEITG], [0.4, ...ENG], [0.55, ...ENG], [0.66, ...ENG], [0.72, ...WEITG], [0.86, ...WEITG], [1, ...WEIT]],
};
const FOLGE = ['daumen', 'dreher', 'daumen', 'zwei'];

export class Orihand {
  constructor(vorn, zahl) {
    const nah = this.nah = new THREE.Group(); nah.position.set(0, -0.034, -0.06); vorn.add(nah); this.tief = 0.025; this.weit = 0.015; this.ruht = false;   // Hände bleiben im unteren Bilddrittel
    this.zahl = zahl; this.t = 0; this.naechste = 'r'; this.nr = 0; this.geste = null; this.hand = {};
    const S = this.stoff = papierStoff({ schein: 0.2 }); S.side = THREE.FrontSide;
    for (const s of ['r', 'l']) {
      const g = this.hand[s] = new THREE.Group(); nah.add(g); Object.assign(g, { w: s === 'r' ? 1 : -1, p: 1, u: 9, art: 'daumen', vorrat: false, z: [...WURF[5].slice(1, 7)], pose: 'wurf', werte: [0, 0, 0, 0], formen: null, da: false });
      g.blatt = [0, 1].map(() => { const m = new Faltblatt().netz(S); g.add(m); return m; });
      g.blatt[0].add(g.naht = new THREE.Mesh(new THREE.PlaneGeometry(0.0035, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5), new THREE.MeshBasicMaterial({ color: 0xffd98a, side: THREE.DoubleSide, toneMapped: false })));
    }
    // Fächer aus Klingen, Stapel beim Nachladen, das große Blatt und das Ding, das aus ihm wird
    this.faecher = new THREE.InstancedMesh(form('klinge'), papierStoff({ schein: 0.2 }), zahl); this.faecher.instanceMatrix.setUsage(THREE.DynamicDrawUsage); nah.add(this.faecher);
    this.gross = new Faltblatt(); const SG = this.stoffG = papierStoff({ schein: 0.2 }); SG.side = THREE.FrontSide; this.stapel = [0, 1, 2, 3, 4].map((i) => { const m = this.gross.netz(SG, i === 0); nah.add(m); return m; });
    this.ding = new Faltding(true); this.ding.netz.visible = false; nah.add(this.ding.netz); this.drache = new Faltdrache(); this.drache.netz.visible = false; nah.add(this.drache.netz);
  }
  lade(teile, stoff) {
    if (!teile || this.hand.r.formen) return;
    for (const s of ['r', 'l']) {
      const g = this.hand[s], o = alsObjekt(teile, stoff); o.rotation.y = Math.PI; const fremd = o.teil && o.teil['nur_' + (s === 'r' ? 'l' : 'r')]; if (fremd) fremd.visible = false; const sp = new THREE.Group(); sp.scale.x = g.w; sp.add(o); g.add(sp); g.formen = [];
      o.traverse((x) => { x.frustumCulled = false; x.castShadow = false; if (x.isMesh && x.geometry.morphAttributes.position) { x.updateMorphTargets(); g.formen.push(x); } });
    }
  }
  // ein Wurf: Hände im Wechsel; war sie noch nicht fertig, ist sie es jetzt. Liefert die Seite (1 rechts, −1 links)
  wirf() { const g = this.hand[this.naechste]; this.naechste = this.naechste === 'r' ? 'l' : 'r'; g.p = g.u = 0; if (g.vorrat) { g.vorrat = false; g.art = 'vorrat'; } else { g.art = FOLGE[(this.nr++ >> 1) % FOLGE.length]; g.vorrat = g.art === 'zwei'; } return g.w; }
  falte(art, sek) { this.stoffG.color.set(art === 'kranich' ? 0xc23a30 : 0xffffff); this.geste = { art, sek, t: 0 }; }
  raeume() { this.geste = null; for (const s of ['r', 'l']) Object.assign(this.hand[s], { p: 1, u: 9, vorrat: false }); }

  // z: { feuer, laden: −1 | 0..1, rueck: 0..1, ulti, lauf: 0..1, schritt, weg: 0..1 (Papierflieger), zahl, lage (spiel.lage) }
  schritt(dt, z) {
    if (!this.geste || this.geste.art !== 'drache') this.drache.netz.visible = false; const t = (this.t += dt), H = this.hand, G = this.geste; if (G && (G.t += dt) >= G.sek) this.geste = null; const q = this.geste ? G.t / G.sek : -1, lad = z.laden, wirft = !this.geste && lad < 0 && !z.ulti;
    for (const s of ['r', 'l']) { const g = H[s]; g.u += dt; g.p = Math.min(1, g.p + dt / (z.feuer ? FEUER : RUHIG)); if (!wirft && g.p < 1) g.p = Math.min(1, g.p + dt * 3); spur(g.art === 'dreher' ? DREHER : WURF, g.p, g); }
    if (z.rueck > 0 && wirft) { const f = Math.sin(klemm(z.rueck) * Math.PI), g = H.r; g.z = [0.21, -0.185 + 0.07 * f, -0.47 - 0.08 * f, 0.42 + 0.6 * f, 0.15, -1.1 + 0.8 * f]; g.pose = z.rueck > 0.5 ? 'offen' : 'griff'; }
    if (z.ulti && !this.geste) { const w = Math.sin(t * 2.2) * 0.02; for (const s of ['r', 'l']) { H[s].z = [0.27, -0.2 + w * H[s].w, -0.5, 0.85, 0.05, -0.35]; H[s].pose = 'offen'; } }
    // links ein Stück weiter ins Bild: Manschette und Stapel bleiben lesbar; „Inspect“: der rechte Zeigefinger wird zum Landeplatz
    if (lad < 0 && !this.geste && !z.ulti) { H.l.z[1] += 0.03; H.l.z[2] -= 0.05; if (z.schau) { H.r.z = [0.13, -0.17, -0.5, 0.5, 0.5, -0.35]; H.r.pose = 'wurf'; } }
    // Höhe und Abstand je nach Lage (Justin, 31.12.), weich übergeblendet: erkunden tief und entspannt, Gefahr etwas höher, Kampf weiter auseinander
    const L = z.lage, friedlich = L === 'erkunden' || L === 'innen' || L === 'gespraech' || L === 'interaktion', tut = z.feuer || lad >= 0 || this.geste || z.ulti || z.schau || z.rueck > 0; this.ruht = friedlich && !tut;
    const tief = lad >= 0 || this.geste ? 0.04 : tut ? 0.025 : friedlich ? 0.07 : L === 'gefahr' ? 0.045 : 0.025, weit = !tut && friedlich ? 0 : 0.015, k = 1 - Math.exp(-6 * dt); this.tief += (tief - this.tief) * k; this.weit += (weit - this.weit) * k; this.nah.position.y = -0.034 - this.tief;
    if (lad >= 0) this._laden(lad); else if (this.geste) this._gesten(q); else { this.falzNr = 0; this.ding.netz.visible = false; for (const m of this.stapel) m.visible = false; }
    this._stelle(dt, z, this.geste || lad >= 0 ? 26 : 32); this._blaetter(wirft && !(z.rueck > 0)); if (z.schau) for (const m of H.r.blatt) m.visible = false; this._faecher(z, lad);
  }
  _stelle(dt, z, schnell) {
    const t = this.t;
    for (const s of ['r', 'l']) {
      const g = this.hand[s], q = g.z, f = 1 - Math.exp(-schnell * dt); _a.set((q[0] + this.weit + Math.sin(z.schritt) * 0.006 * z.lauf) * g.w, q[1] + Math.abs(Math.cos(z.schritt)) * 0.009 * z.lauf + Math.sin(t * 1.6 + g.w) * 0.003 - klemm(z.weg * 2) * 0.4, q[2]);
      _q.setFromEuler(_e.set(q[3], q[4] * g.w, q[5] * g.w, 'YXZ')); if (!g.da) { g.da = true; g.position.copy(_a); g.quaternion.copy(_q); } g.position.lerp(_a, f); g.quaternion.slerp(_q, f);
      if (g.formen) POSEN.forEach((x, i) => { g.werte[i] += ((x === g.pose && !(this.ruht && g.p >= 1) ? 1 : 0) - g.werte[i]) * (1 - Math.exp(-24 * dt)); for (const m of g.formen) m.morphTargetInfluences[i] = g.werte[i]; });
    }
  }
  // Blätter in den Händen: aus dem Ärmel über die Handfläche in die Finger, Falz für Falz zur Klinge
  _blaetter(an) {
    for (const s of ['r', 'l']) {
      const g = this.hand[s], p = g.p, [m, n] = g.blatt, reserve = g.art === 'vorrat', zu = reserve ? 1 : 0, zieh = reserve ? 1 : ab(p, 0.16, 0.46), w = g.w; m.visible = an && p > 0.12; n.visible = m.visible && g.vorrat; if (!m.visible) continue;
      const e1 = Math.max(zu, ab(p, 0.44, 0.58)), e2 = Math.max(zu, ab(p, 0.5, 0.64)), f = Math.max(zu, ab(p, 0.62, 0.78)), mi = Math.max(zu, ab(p, 0.76, 0.9)), sitz = ab(p, 0.84, 1); m.falt.falte(e1, e2, f, f, mi, (1 - e1) * (0.5 + 0.5 * zieh)); if (n.visible) n.falt.falte(e1, e2, f, f, mi, 1 - e1);
      // Ärmel → Finger → zwischen Zeige- und Mittelfinger, Spitze voraus
      m.position.set((-0.01 - 0.012 * zieh + 0.004 * sitz) * w, -0.045 - 0.06 * Math.sin(zieh * 1.57) + 0.052 * sitz, 0.23 - 0.36 * zieh - 0.07 * sitz); m.rotation.set(0.12 * zieh * (1 - sitz) - 0.02, 0, Math.PI + 0.1 * w * (1 - sitz), 'YXZ'); m.scale.setScalar(1); m.scale.x = w; const nt = ab(p, 0.78, 0.9) * (1 - ab(p, 0.94, 1)); g.naht.visible = nt > 0.02; g.naht.position.set(0, 0.0035, 0.065); g.naht.scale.set(1, 1, 0.13 * nt);   // Gold zieht die letzte Falz nach
      if (n.visible) { n.position.copy(m.position); n.position.y += 0.006; n.position.z += 0.012; n.rotation.copy(m.rotation); n.rotation.y += -0.32 * w * zieh; n.scale.copy(m.scale); }
    }
  }
_gross(n, p, m, dreh, neig = 0.55) { this.stapel.forEach((b, i) => { b.visible = i < n; b.position.set(p.x + i * 0.0015, p.y - i * 0.0035, p.z + i * 0.002); b.rotation.set(neig, dreh + (i - n / 2) * 0.035 * (n > 1), 0, 'YXZ'); b.scale.setScalar(m); }); }
  _laden(u) { this.stoffG.color.set(0xffffff);
    for (const s of ['r', 'l']) spur(LADEN[s], u, this.hand[s]); this.ding.netz.visible = false; const R = this.hand.r, zieh = ab(u, 0.12, 0.36), mitte = ab(u, 0.34, 0.46);
    // erst in der rechten Hand, dann zwischen beiden
    _a.set(-0.025, -0.1, -0.13).applyQuaternion(R.quaternion).add(R.position); _s.set(0, -0.1, -0.5); _a.lerp(_s, mitte); this.gross.falte(ab(u, 0.42, 0.5), ab(u, 0.44, 0.52), ab(u, 0.52, 0.6), ab(u, 0.52, 0.6), ab(u, 0.59, 0.66), 0.6 * (1 - mitte)); this._gross(u > 0.1 && u < 0.67 ? 5 : 0, _a, 1.15 + 0.35 * zieh, 1.1 * (1 - mitte));
  }
  // Q: der Drache entsteht in einzelnen Falzen; die Hände greifen zu jeder um. falzNr: laufender Schritt (für das Geräusch)
  _drache(q) {
    for (const s of ['r', 'l']) spur(DRACHE[s], q, this.hand[s]); this.ding.netz.visible = false; for (const m of this.stapel) m.visible = false; this.falzNr = schrittNr(q); this.drache.setze(q);
    const da = ab(q, 0, 0.08), los = ab(q, 0.87, 1), n = this.drache.netz, tief = ab(q, 0.42, 0.62), ruck = Math.sin(Math.PI * ab((q - SCHRITTE[this.falzNr][1]) / (SCHRITTE[this.falzNr][2] - SCHRITTE[this.falzNr][1]), 0.3, 0.9)); n.visible = true;
    n.position.set(-0.2 * (1 - da), -0.135 - 0.06 * (1 - da) - 0.012 * tief - 0.004 * ruck + 0.2 * los, -0.58 + 0.06 * (1 - da) - 0.6 * los); n.rotation.set(0.75 - 0.5 * tief - 0.1 * los, 0.8 * (1 - da) + 1.7 * tief * (1 - 0.8 * los), 0, 'YXZ'); n.scale.setScalar(0.27 * (0.35 + 0.65 * da) * (1 + 0.9 * los) * (1 - ab(q, 0.965, 1)) + 0.0001);
  }
  _gesten(q) {
    if (this.geste.art === 'drache') return this._drache(q);
    const K = GESTEN[this.geste.art] || GESTEN.kranich, art = this.geste.art, [e1, e2, e3, e4] = K.ecken, da = ab(q, ...K.blatt), los = ab(q, K.los, 1), D = this.ding.netz, wird = q >= K.ding; for (const s of ['r', 'l']) spur(K[s], q, this.hand[s]);
    const aus = art === 'flieger' ? 0 : 1 - da; _a.set(-0.24 * aus, -0.125 - 0.06 * aus + 0.02 * los, -0.53 + 0.09 * aus - 0.5 * los * (art === 'flieger')); const weg = ab(q, K.ding - 0.03, K.ding + 0.03);   // Blatt dreht sich klein, der Kranich dreht sich groß
    this.gross.falte(ab(q, e1, e2), ab(q, e3, e4), ab(q, ...K.flanken), ab(q, ...K.flanken), ab(q, K.flanken[1] - 0.06, K.flanken[1] + 0.02), 1 - ab(q, e1, e2)); this._gross(weg >= 1 ? 0 : 1, _a, K.mass * (0.5 + 0.5 * da) * (1 - 0.25 * ab(q, K.flanken[1], K.flanken[1] + 0.05)) * (1 - 0.9 * weg), 1.1 * aus + 3 * weg, 0.6 - 0.45 * los);
    D.visible = wird; if (!wird) return; const u = klemm((q - K.ding) / (K.los - K.ding)), hoch = art === 'drache' ? 0.2 : 0.1; const kommt = ab(u, 0, 0.45); this.ding.zeige('bogen', art, 0.82 + 0.18 * u, Math.sin(this.t * 17) * 0.28 * ab(q, K.los - 0.12, K.los)); this.ding.linie.material.opacity = 0.8 * Math.sin(Math.PI * u);
    D.position.set(0, -0.115 + 0.02 * u + hoch * los, -0.52 - 0.55 * los); D.rotation.set(0.6 - 0.45 * u, (art === 'kranich' ? Math.PI : 0) - 3 * (1 - kommt), 0); D.scale.setScalar((0.05 + 0.5 * kommt + 0.3 * u + (art === 'drache' ? 0.7 * los : 0)) * (1 - ab(q, K.los + (1 - K.los) * 0.55, 1)) + 0.001);
  }
  // der Fächer springt beim Nachladen auf und gleitet in die Ärmel zurück
  _faecher(z, lad) {
    const F = this.faecher, n = this.zahl; F.visible = lad > 0.62; if (!F.visible) return; const auf = ab(lad, 0.62, 0.76);
    for (let i = 0; i < n; i++) {
      const w = (i - (n - 1) / 2) / ((n - 1) / 2), s = w < 0 ? -1 : 1, ein = ab(lad, 0.78 + 0.1 * (1 - Math.abs(w)), 0.9 + 0.1 * (1 - Math.abs(w))), bogen = w * 1.05 * auf; if (ein >= 0.99) { F.setMatrixAt(i, NULL); continue; }
      _a.set(Math.sin(bogen) * 0.15, -0.2 + Math.cos(bogen) * 0.1, -0.52 + (i % 2) * 0.004); _s.set(s * 0.27, -0.27, -0.42); _a.lerp(_s, ein); _q.setFromEuler(_e.set(1.15, 0, -bogen, 'ZXY')); F.setMatrixAt(i, _m.compose(_a, _q, _s.setScalar(0.27 * (1 - 0.6 * ein))));
    }
    F.instanceMatrix.needsUpdate = true;
  }
}
