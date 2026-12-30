// Chalk sichtbar: SCRIBBLER und Hände, Zeichenfläche auf dem Bild, die vier Zeichnungen, Farbkleckse, Markierungen, Anzeige.
// Alles Gezeichnete kommt aus vorbereiteten Kreidebildern (Canvas, je drei Fassungen, die reihum wechseln: die Linien „kochen“).
// Liest nur Zustände aus chalk.js und chalkspiel.js, entscheidet nichts.
import * as THREE from 'three';
import { alsObjekt } from './modelle.js';
import { CHALK, ARTEN_C, aufbau } from './chalk.js';
import { chalkWaffe, chalkArm, chalkHandLinks } from './chalkfigur.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), _a = V(), _b = V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = V(), _f = new THREE.Color(), OBEN = V(0, 1, 0), VORN = V(0, 0, 1);
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), HEX = ['#2fd6c8', '#ff5fa8', '#ffc931'], PAPIER = '#f4efe0', B = CHALK.bau;
export const ZEICHEN_C = {
  linie: '<svg viewBox="0 0 32 32"><path d="M4 21 28 11"/></svg>', kreis: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="11"/></svg>',
  dreieck: '<svg viewBox="0 0 32 32"><path d="M16 5 28 26H4z"/></svg>', stern: '<svg viewBox="0 0 32 32"><path d="M8 28 16 4l8 24L4 13h24z"/></svg>',
};
export const FARBE_C = { linie: HEX[0], kreis: '#7fe9ff', dreieck: HEX[2], stern: HEX[1] };

// ---------- Kreide
let saat = 7; const zf = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; };
// ein Kreidestrich durch die Punkte: mehrere zittrige Züge, dazu Krümel
export function kreide(x, P, farbe, dick = 8, zu = false) {
  const W = zu ? [...P, P[0]] : P; x.save(); x.strokeStyle = x.fillStyle = farbe; x.lineCap = x.lineJoin = 'round';
  for (let z = 0; z < 4; z++) { x.globalAlpha = z ? 0.5 : 0.85; x.lineWidth = dick * (z ? 0.55 : 0.8); x.beginPath(); W.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a + (zf() - 0.5) * dick * 0.7, b + (zf() - 0.5) * dick * 0.7)); x.stroke(); }
  x.globalAlpha = 0.7; for (let i = 1; i < W.length; i++) { const l = Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]); for (let j = 0; j < l / 3; j++) { const t = zf(), g = 0.5 + zf() * dick * 0.16; x.fillRect(W[i - 1][0] + (W[i][0] - W[i - 1][0]) * t + (zf() - 0.5) * dick * 1.9, W[i - 1][1] + (W[i][1] - W[i - 1][1]) * t + (zf() - 0.5) * dick * 1.9, g, g); } }
  x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 0.5; for (let i = 1; i < W.length; i++) { const l = Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]); for (let j = 0; j < l / 5; j++) { const t = zf(); x.fillRect(W[i - 1][0] + (W[i][0] - W[i - 1][0]) * t + (zf() - 0.5) * dick, W[i - 1][1] + (W[i][1] - W[i - 1][1]) * t + (zf() - 0.5) * dick, 1.6, 1.6); } }
  x.restore();
}
const bogen = (cx, cy, r, a = 0, b = 6.283, n = 26, ry = r) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(a + (b - a) * i / n) * r, cy + Math.sin(a + (b - a) * i / n) * ry]);
const KRONE = [[0, 1], [-0.08, 0.05], [0.24, 0.5], [0.5, -0.1], [0.74, 0.5], [1.08, 0.05], [1, 1]];
// Doodles Gesicht: Krone, schiefe Augen, breites Zackengrinsen
function doodle(x, cx, cy, g, farbe = PAPIER, krone = HEX[2], dick = 9) {
  kreide(x, KRONE.map(([a, b]) => [cx + (a - 0.5) * g * 0.72, cy - g * 0.98 + b * g * 0.36]), krone, dick, true);
  kreide(x, [[cx - g * 0.62, cy - g * 0.42], [cx - g * 0.2, cy - g * 0.18]], farbe, dick * 1.2); kreide(x, [[cx + g * 0.62, cy - g * 0.5], [cx + g * 0.18, cy - g * 0.18]], farbe, dick * 1.2);
  x.save(); x.fillStyle = farbe; for (const [a, r] of [[-0.36, 0.085], [0.37, 0.06]]) { x.beginPath(); x.arc(cx + a * g, cy - g * 0.1, g * r, 0, 7); x.fill(); } x.restore();
  const o = bogen(cx, cy + g * 0.04, g * 0.78, 0.12, Math.PI - 0.12, 14, g * 0.24), u = bogen(cx, cy + g * 0.08, g * 0.78, 0.08, Math.PI - 0.08, 14, g * 0.68); kreide(x, [...o, ...u.reverse()], farbe, dick, true);
  for (const i of [3, 5, 7, 9, 11]) kreide(x, [o[i], u[14 - i]], farbe, dick * 0.7);
}
const schraff = (x, x0, y0, x1, y1, farbe, n, dick) => { for (let i = 0; i < n; i++) { const t = (i + zf() * 0.5) / n; kreide(x, [[x0 + (x1 - x0) * t, y0], [x0 + (x1 - x0) * (t - 0.12), y1]], farbe, dick); } };
const BILDER = {
  linie(x, w, h, nr) {   // die Wand: bemalter Backstein mit Doodle
    x.fillStyle = '#14786f'; x.fillRect(0, 0, w, h); x.globalAlpha = 0.5; for (let r = 0; r < 6; r++) for (let i = -1; i < 7; i++) { x.fillStyle = (r * 7 + i * 3) % 5 ? '#1b9187' : '#2ab0a4'; x.fillRect(i * 78 + (r % 2 ? 39 : 0) + 3, r * h / 6 + 3, 72, h / 6 - 6); } x.globalAlpha = 1;
    x.fillStyle = HEX[1]; x.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.283, r = 58 + (i % 3) * 14; x.lineTo(96 + Math.cos(a) * r, h * 0.62 + Math.sin(a) * r * 0.8); } x.fill();
    x.fillStyle = HEX[2]; x.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.283, r = 46 + (i % 4) * 11; x.lineTo(w - 86 + Math.cos(a) * r, h * 0.36 + Math.sin(a) * r); } x.fill();
    schraff(x, 40, h * 0.8, 200, h * 0.96, PAPIER, 9, 3); schraff(x, w - 170, h * 0.08, w - 20, h * 0.24, '#0c4b47', 9, 4); doodle(x, w / 2, h * 0.56, 98, PAPIER, HEX[2], 9);
    kreide(x, [[10, h - 9], [12, 11], [w - 12, 9], [w - 9, h - 10]], PAPIER, 11, true); kreide(x, [[w * 0.8, h * 0.72], [w * 0.88, h * 0.62], [w * 0.88, h * 0.86]], PAPIER, 6); kreide(x, [[w * 0.84, h * 0.7], [w * 0.88, h * 0.62], [w * 0.93, h * 0.71]], PAPIER, 6); void nr;
  },
  dreieck(x, w) { const c = w / 2; x.fillStyle = 'rgba(255,201,49,0.55)'; x.beginPath(); x.moveTo(c, w * 0.06); x.lineTo(w * 0.94, w * 0.84); x.lineTo(w * 0.06, w * 0.84); x.fill(); schraff(x, w * 0.3, w * 0.55, w * 0.8, w * 0.78, '#ff9f1c', 8, 6); kreide(x, [[c, w * 0.07], [w * 0.93, w * 0.84], [w * 0.07, w * 0.84]], PAPIER, 13, true); for (const y of [0.42, 0.56, 0.7]) kreide(x, [[c - w * 0.13, w * (y + 0.08)], [c, w * y], [c + w * 0.13, w * (y + 0.08)]], '#2a2433', 11); },
  stern(x, w) { const c = w / 2, P = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? w * 0.24 : w * 0.46; return [c + Math.cos(a) * r, c + 6 + Math.sin(a) * r]; }); x.fillStyle = HEX[1]; x.beginPath(); P.forEach((p) => x.lineTo(...p)); x.fill(); schraff(x, w * 0.36, w * 0.62, w * 0.72, w * 0.8, '#c42f78', 6, 5); kreide(x, P, PAPIER, 11, true); kreide(x, [[c - 38, c - 20], [c - 12, c - 6]], '#2a2433', 9); kreide(x, [[c + 38, c - 20], [c + 12, c - 6]], '#2a2433', 9); kreide(x, [[c - 26, c + 26], [c - 12, c + 14], [c, c + 26], [c + 12, c + 14], [c + 26, c + 26]], '#2a2433', 7); },
  kreis(x, w, h) { for (let i = 0; i < 44; i++) { const a = zf() * w, b = h * (0.08 + zf() * 0.86), l = 30 + zf() * 60; x.globalAlpha = 0.5; kreide(x, [[a, b], [a + l, b - l * 0.5]], i % 6 === 0 ? HEX[1] : i % 5 === 0 ? HEX[2] : i % 2 ? '#7fe9ff' : HEX[0], 5); } x.globalAlpha = 1; for (const y of [0.985, 0.94]) kreide(x, Array.from({ length: 33 }, (_, i) => [i * w / 32, h * y + Math.sin(i * 1.7) * 3]), PAPIER, 7); },
  wolke(x, w) { x.fillStyle = '#fff'; for (let i = 0; i < 15; i++) { const a = i * 0.42 * 2, r = w * (0.12 + 0.17 * zf()); x.beginPath(); x.ellipse(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r, w * (0.07 + 0.1 * zf()), w * (0.05 + 0.09 * zf()), a, 0, 7); x.fill(); } x.beginPath(); x.arc(w / 2, w / 2, w * 0.24, 0, 7); x.fill(); for (let i = 0; i < 16; i++) { const a = zf() * 6.283, r = w * (0.34 + 0.13 * zf()); x.beginPath(); x.arc(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r, w * (0.01 + 0.02 * zf()), 0, 7); x.fill(); } },
  gesicht(x, w) { x.fillStyle = '#fff'; x.beginPath(); x.arc(w / 2, w / 2 + 14, w * 0.3, 0, 7); x.fill(); x.globalCompositeOperation = 'destination-out'; doodle(x, w / 2, w * 0.56, w * 0.24, '#000', '#000', 6); x.globalCompositeOperation = 'source-over'; kreide(x, KRONE.map(([a, b]) => [w / 2 + (a - 0.5) * 62, 14 + b * 34]), '#fff', 6, true); for (let i = 0; i < 9; i++) { const a = i * 0.7; kreide(x, [[w / 2 + Math.cos(a) * w * 0.36, w / 2 + 14 + Math.sin(a) * w * 0.36], [w / 2 + Math.cos(a) * w * 0.46, w / 2 + 14 + Math.sin(a) * w * 0.44]], '#fff', 6); } x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#17132c'; x.beginPath(); x.arc(w / 2, w / 2 + 8, w * 0.44, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; },
};
const TEX = {};
// drei Fassungen nebeneinander; jede Zeichnung bekommt eine eigene Kopie, damit ihre Linien für sich kochen
function kreideBild(art, w, h = w, n = 3) {
  if (!TEX[art]) { const c = document.createElement('canvas'); c.width = w * n; c.height = h; const x = c.getContext('2d'); for (let i = 0; i < n; i++) { const e = document.createElement('canvas'); e.width = w; e.height = h; saat = 7 + i * 131; BILDER[art](e.getContext('2d'), w, h, i); x.drawImage(e, i * w, 0); } const t = TEX[art] = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.repeat.set(1 / n, 1); t.userData.n = n; }
  return TEX[art];
}
const KLECKS_N = 110, KUGEL_N = 24, MARKE_N = 10, KNALL_N = 5;

export class Chalkbild {
  constructor({ schuss, scene, handy }) {
    Object.assign(this, { schuss, scene, handy }); this.zeit = 0; this.kick = 0; this.hieb = 0; this.wisch = 0; this.malF = 0; this.kochen = 0; this.an = false; this.figuren = new Map(); this.reste = []; this.kleben = new Map(); this.stoffe = {};
    // ---- in der Hand
    const G = this.nah = new THREE.Group(); G.visible = false; schuss.gelenk.add(G); const stoff = (a) => this._stoff(a);
    this.waffe = alsObjekt(chalkWaffe(), stoff); this.arm = alsObjekt(chalkArm(-1), stoff); const w = new THREE.Group(); w.add(this.waffe, this.arm); w.rotation.y = Math.PI; G.add(w); this.dreh = w;
    this.links = alsObjekt(chalkHandLinks(), stoff); this.linksG = new THREE.Group(); this.linksG.add(this.links); this.linksG.visible = false; schuss.halter.add(this.linksG);
    const R = this.gummi = new THREE.Group(); R.visible = false; schuss.halter.add(R); { const k = (f, y, h) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, 0.13), new THREE.MeshStandardMaterial({ color: f, roughness: 0.8 })); m.position.y = y; R.add(m); }; k(0xff7fb4, 0.17, 0.2); k(0xf4efe0, -0.03, 0.2); k(0x2f7fd6, -0.17, 0.08); }
    for (const g of [G, this.linksG, R]) g.traverse((o) => { o.frustumCulled = false; o.castShadow = false; });
    // ---- Welt
    const W = this.welt = new THREE.Group(); W.visible = false; scene.add(W);
    this.klecksM = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: kreideBild('wolke', 128, 128, 1), transparent: true, alphaTest: 0.35, roughness: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), KLECKS_N);
    this.kugelM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.055, 1).scale(1, 1, 3.4), new THREE.MeshBasicMaterial({ toneMapped: false }), KUGEL_N);
    for (const m of [this.klecksM, this.kugelM]) { m.frustumCulled = false; for (let i = 0; i < m.count; i++) { m.setMatrixAt(i, _m.makeScale(0, 0, 0)); m.setColorAt(i, _f.set('#fff')); } W.add(m); }
    this.kleckse = Array.from({ length: KLECKS_N }, () => ({ rest: 0 })); this.klecksNr = 0;
    // Markierung: ein Farbgesicht am Gegner, auch hinter Deckung zu sehen
    const T = kreideBild('gesicht', 160, 160, 1); this.marken = Array.from({ length: MARKE_N }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: T, color: HEX[i % 3], transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); s.renderOrder = 8; s.visible = false; W.add(s); return s; });
    this.knaelle = Array.from({ length: KNALL_N }, () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) g.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: kreideBild('wolke', 128, 128, 1), color: HEX[i], transparent: true, depthWrite: false, toneMapped: false }))); g.visible = false; g.t = 9; W.add(g); return g; });
    this.hud = document.getElementById('hud'); this._baueHud();
  }
  _stoff(art) {
    if (this.stoffe[art]) return this.stoffe[art];
    if (art === 'leucht') return (this.stoffe[art] = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
    const W = { lack: [0.35, 0.05], metall: [0.35, 0.6], glas: [0.12, 0.1], gummi: [0.85, 0] }[art] || [0.85, 0], m = this.stoffe[art] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: W[0], metalness: W[1], side: art === 'stoff' ? THREE.DoubleSide : THREE.FrontSide });
    if (art === 'glas') { m.transparent = true; m.opacity = 0.45; m.depthWrite = false; } m.defines = { ...m.defines, COMIC_FIGUR: 1 }; return m;
  }
  zeige(an) { this.an = an; this.nah.visible = an; this.welt.visible = an; this.P.hidden = !an; if (!an) { this.linksG.visible = this.gummi.visible = false; this.feld.hidden = true; } }
  leeren() { for (const id of [...this.figuren.keys()]) this._entferne(id); for (const r of this.reste) this.welt.remove(r.o); this.reste = []; for (const k of this.kleckse) k.rest = 0; this.kleben.clear(); for (const g of this.knaelle) { g.t = 9; g.visible = false; } }
  muendung(kamera, ziel) {
    const S = this.schuss, m = this.waffe.teil.muendung; this.dreh.updateMatrix(); this.nah.updateMatrix(); S.gelenk.updateMatrix(); ziel.copy(m.position).applyMatrix4(this.waffe.matrix).applyMatrix4(this.dreh.matrix).applyMatrix4(this.nah.matrix).applyMatrix4(S.gelenk.matrix);
    const f = Math.tan(kamera.fov * Math.PI / 360) / Math.tan(S.kamera.fov * Math.PI / 360); ziel.x *= f; ziel.y *= f; return ziel.applyQuaternion(kamera.quaternion).add(kamera.position);
  }

  // ---------- Farbe in der Welt
  klecks(p, n, farbe, gross = 0.4, dauer = 14) { const i = this.klecksNr = (this.klecksNr + 1) % KLECKS_N, k = this.kleckse[i]; k.rest = dauer; k.gross = gross; k.p = _a.copy(p).addScaledVector(n, 0.012 + (i % 9) * 0.0016).clone(); k.q = new THREE.Quaternion().setFromUnitVectors(VORN, _b.copy(n).normalize()).multiply(_q.setFromAxisAngle(VORN, Math.random() * 6.283)); k.t = 0; this.klecksM.setColorAt(i, _f.set(HEX[farbe])); this.klecksM.instanceColor.needsUpdate = true; }
  klecksAn(g, farbe) { this.kleben.set(g, { farbe, t: 0 }); }
  knall(x, y, z, r) { const g = this.knaelle.reduce((a, b) => (b.t > a.t ? b : a)); g.t = 0; g.r = r; g.visible = true; g.position.set(x, y, z); g.children.forEach((s, i) => { s.material.rotation = Math.random() * 6; s.w = [Math.cos(i * 2.1 + x), 0.35 + 0.3 * i, Math.sin(i * 2.1 + x)]; }); }

  // ---------- Die Zeichnungen
  _bildStoff(art, w, h, o = {}) { const t = kreideBild(art, w, h).clone(); t.needsUpdate = true; return new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, ...o }); }
  neu(b) {
    const o = new THREE.Group(), F = { o, b, stoffe: [], zitter: 0, feder: 0 }, n = b.n; const stoff = (...a) => { const m = this._bildStoff(...a); F.stoffe.push(m); return m; };
    o.position.set(b.x, b.y, b.z);
    if (b.art === 'linie') {
      const L = B.linie; o.rotation.y = -b.dreh; F.dreh = new THREE.Group(); o.add(F.dreh); const m = stoff('linie', 512, 320), rand = new THREE.MeshStandardMaterial({ color: 0xf4efe0, roughness: 0.9 }); F.stoffe.push(rand);
      const w = new THREE.Mesh(new THREE.BoxGeometry(L.breit, L.hoch, L.dick), [rand, rand, rand, rand, m, m]); w.position.y = L.hoch / 2; w.castShadow = true; F.dreh.add(w);
    } else if (b.art === 'kreis') {
      const R = B.kreis.radius, m = stoff('kreis', 512, 256, { depthWrite: false, opacity: 0.62 }); F.k = new THREE.Mesh(new THREE.SphereGeometry(R, 30, 12, 0, 6.2832, 0, Math.PI / 2), m); F.k.renderOrder = 5; o.add(F.k);
      F.haut = new THREE.Mesh(F.k.geometry, new THREE.MeshBasicMaterial({ color: 0x7fe9ff, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide })); F.haut.renderOrder = 4; F.stoffe.push(F.haut.material); o.add(F.haut);
    } else {
      F.dreh = new THREE.Group(); F.dreh.quaternion.setFromUnitVectors(OBEN, _a.set(n.x, n.y, n.z)); o.add(F.dreh); const g = b.art === 'stern' ? 1.05 : 2.3;
      const m = stoff(b.art, 256, 256, { alphaTest: 0.08 }); F.boden = new THREE.Mesh(new THREE.PlaneGeometry(g, g).rotateX(-Math.PI / 2).rotateY(b.gier), m); F.boden.position.y = 0.035; F.dreh.add(F.boden);
      if (b.art === 'dreieck') { F.lagen = [0.14, 0.26].map((y, i) => { const q = new THREE.Mesh(F.boden.geometry, m); q.scale.setScalar(0.8 - i * 0.2); q.position.y = y; F.dreh.add(q); return q; }); }
      else { F.kopf = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), m); F.kopf.position.y = 0.62; F.dreh.add(F.kopf); F.boden.scale.setScalar(1.15); }
    }
    this.welt.add(o); this.figuren.set(b.id, F);
  }
  weg(b, grund) { const F = this.figuren.get(b.id); if (!F) return; if (grund === 'raeumen' || grund === 'knall') { this._entferne(b.id); return; } this.figuren.delete(b.id); F.t = 0; F.grund = grund; this.reste.push(F); if (grund === 'zeit' || grund === 'kaputt') this.klecks(_b.set(b.x, b.y + 0.02, b.z), b.art === 'stern' ? _s.set(b.n.x, b.n.y, b.n.z).clone() : OBEN, ARTEN_C.indexOf(b.art) % 3, b.art === 'linie' ? 1.4 : 0.9, 6); }
  _frei(F) { this.welt.remove(F.o); F.o.traverse((x) => { if (x.geometry) x.geometry.dispose(); }); for (const m of F.stoffe) { if (m.map) m.map.dispose(); m.dispose(); } }
  _entferne(id) { const F = this.figuren.get(id); if (F) { this._frei(F); this.figuren.delete(id); } }
  getroffen(b) { const F = this.figuren.get(b.id); if (F) F.zitter = 1; }
  feder(b) { const F = this.figuren.get(b.id); if (F) F.feder = 1; }
  _figuren(dt, kamera) {
    const t = this.zeit, bild = Math.floor(t * 6);
    for (const F of [...this.figuren.values(), ...this.reste]) {
      const b = F.b, ende = F.t !== undefined ? klemm((F.t += dt) / 0.35) : 0, f = aufbau(b), auf = f < 1 ? f * (1.75 - 0.75 * f) : 1 + 0.06 * Math.max(0, 1 - (b.alter - CHALK.aufbau) * 5) * Math.sin(b.alter * 40), knapp = b.rest < 1.4 && !ende ? 0.72 + 0.28 * Math.sin(t * 20) : 1, schwach = b.leben / b.max;
      F.zitter = Math.max(0, F.zitter - dt * 6); F.feder = Math.max(0, F.feder - dt * 2.4);
      for (const m of F.stoffe) if (m.map) m.map.offset.x = ((bild + b.id) % 3) / 3;
      if (b.art === 'linie') {   // klappt hoch wie eine Comicseite, am Ende rieselt sie weg
        F.dreh.rotation.x = (1 - auf) * 1.5; F.dreh.scale.set(1, Math.max(0.02, auf * (1 - ende)), 1); F.dreh.position.set((Math.random() - 0.5) * 0.05 * F.zitter, 0, (Math.random() - 0.5) * 0.05 * F.zitter);
        F.stoffe[0].color.setRGB(1, 0.55 + 0.45 * schwach, 0.55 + 0.45 * schwach).multiplyScalar(0.92 * (F.zitter > 0.6 ? 1.25 : 1)); F.stoffe[0].opacity = knapp * (1 - ende);
      } else if (b.art === 'kreis') { const s = Math.max(0.05, auf) * (1 + ende * 0.25); F.k.scale.setScalar(s); F.haut.scale.setScalar(s * 0.99); F.k.rotation.y = bild * 0.13; F.stoffe[0].opacity = (0.5 + 0.35 * F.zitter) * knapp * (1 - ende); F.stoffe[0].color.setRGB(1, 0.45 + 0.55 * schwach, 0.5 + 0.5 * schwach); F.haut.material.opacity = 0.1 * (1 - ende) + 0.12 * F.zitter; }
      else {
        const s = Math.max(0.05, auf) * (1 - ende); F.dreh.scale.setScalar(s); F.stoffe[0].opacity = knapp; if (F.lagen) F.lagen.forEach((q, i) => { q.visible = i < b.uebrig - 1 || F.feder > 0; q.position.y = [0.14, 0.26][i] * (1 + Math.sin(t * 5) * 0.12) + Math.sin(F.feder * 14) * F.feder * 0.5 * (i + 1); });
        if (F.kopf) { const scharf = b.alter > B.stern.scharf; F.kopf.position.y = 0.6 + Math.sin(t * 4 + b.id) * 0.05; F.dreh.getWorldQuaternion(_q).invert(); F.kopf.quaternion.copy(_q.multiply(kamera.quaternion)); const puls = scharf ? 1 + 0.12 * Math.max(0, Math.sin(t * 9)) : 0.7; F.kopf.scale.setScalar(puls); F.stoffe[0].color.setScalar(scharf ? 1.05 : 0.6); }
      }
    }
    for (let i = this.reste.length - 1; i >= 0; i--) if (this.reste[i].t > 0.35) { this._frei(this.reste[i]); this.reste.splice(i, 1); }
  }

  // ---------- Hände
  radiere() { this.wisch = 1; } schlag() { this.hieb = 1; } gleite() { this.schub = 1; }
  tippe() { this.malF = Math.max(this.malF, 0.7); }

  // z: { kamera, spieler, waffe, blatt, nass, schuesse, malt, strich, gegner, probe, boden }
  schritt(dt, z) {
    this.zeit += dt; const t = this.zeit, S = this.schuss, kam = z.kamera; S.lcdSichtbar(false); this.nah.visible = this.an;
    this.kick = Math.max(0, this.kick - dt * 13); this.hieb = Math.max(0, this.hieb - dt * 3.4); this.wisch = Math.max(0, this.wisch - dt * 3.2); this.malF += ((z.malt ? 1 : 0) - this.malF) * Math.min(1, dt * (z.malt ? 16 : 7));
    const f = z.waffe.fortschritt, L = f > 0 ? Math.sin(Math.min(1, f * 1.15) * Math.PI) : 0, T = this.waffe.teil, voll = f > 0 ? klemm((f - 0.35) / 0.55) : z.waffe.zahl / CHALK.scribbler.groesse;
    this.nah.position.set(-0.012 + 0.03 * this.malF - this.hieb * 0.1, 0.03 - 0.1 * this.malF - 0.05 * L + 0.05 * Math.sin(this.hieb * 3.1), 0.035 * this.kick + 0.05 * this.malF - 0.22 * Math.sin(this.hieb * 3.14)); this.nah.rotation.set(0.06 * this.kick - 0.12 * this.malF + 0.35 * L, 0.12 * this.malF, (f > 0 ? Math.sin(f * 50) * 0.16 * L : 0) - 0.5 * L + 0.5 * Math.sin(this.hieb * 3.14));   // Nachladen: schütteln wie eine Spraydose
    if (T.farbe) { T.farbe.scale.y = Math.max(0.04, voll); } if (T.duese) T.duese.position.z = T.duese.userData.z0 ?? (T.duese.userData.z0 = T.duese.position.z); if (T.duese) T.duese.position.z -= 0.02 * this.kick;
    // linke Hand mit der Kreide folgt dem Strich
    this.linksG.visible = this.an && S.gelenk.visible && this.malF > 0.03; if (this.linksG.visible) { const p = z.malt && this.spitze, w = 0.6, f = 2 * w * Math.tan(S.kamera.fov * Math.PI / 360) / innerHeight, x = p ? p.x * f : this.lx || 0, y = p ? -p.y * f : this.ly || 0, e = Math.min(1, dt * 40); this.lx = (this.lx || 0) + (x - (this.lx || 0)) * e; this.ly = (this.ly || 0) + (y - (this.ly || 0)) * e; this.linksG.position.set(this.lx, this.ly - 0.5 * (1 - this.malF), -w); this.linksG.rotation.set(0, 0, -this.lx * 0.4); }
    this.gummi.visible = this.an && this.wisch > 0; if (this.gummi.visible) { const w = 1 - this.wisch; this.gummi.position.set(-0.62 + 1.24 * w, -0.12 + 0.18 * Math.sin(w * Math.PI), -0.72); this.gummi.rotation.set(0.25, 0.3, 0.9 - 1.8 * w); }
    // Farbkugeln: starten an der Mündung und schwenken auf die Schusslinie
    for (let i = 0; i < KUGEL_N; i++) { const s = z.schuesse[i]; if (!s) { this.kugelM.setMatrixAt(i, _m.makeScale(0, 0, 0)); continue; } const w = Math.max(0, 1 - s.t * CHALK.scribbler.tempo / 14); this.kugelM.setMatrixAt(i, _m.compose(_a.copy(s.p).addScaledVector(s.ab, w), _q.setFromUnitVectors(VORN, s.d), _s.setScalar(1 + 0.25 * Math.sin(t * 40 + i)))); this.kugelM.setColorAt(i, _f.set(HEX[s.farbe])); }
    this.kugelM.instanceMatrix.needsUpdate = this.kugelM.instanceColor.needsUpdate = true;
    for (let i = 0; i < KLECKS_N; i++) { const k = this.kleckse[i]; if (k.rest <= 0) { if (k.da) { k.da = false; this.klecksM.setMatrixAt(i, _m.makeScale(0, 0, 0)); this.neuK = true; } continue; } k.rest -= dt; k.t += dt; const g = k.gross * 2 * Math.min(1, 0.3 + k.t * 9) * Math.min(1, k.rest); if (k.g !== g) { k.g = g; k.da = true; this.klecksM.setMatrixAt(i, _m.compose(k.p, k.q, _s.setScalar(g))); this.neuK = true; } }
    if (this.neuK) { this.neuK = false; this.klecksM.instanceMatrix.needsUpdate = true; }
    for (const g of this.knaelle) { if (!g.visible) continue; g.t += dt; const q = g.t / 0.5; if (q > 1) { g.visible = false; continue; } const a = 1 - (1 - q) ** 3; g.children.forEach((s) => { s.position.set(s.w[0] * g.r * 0.45 * a, s.w[1] * g.r * 0.6 * a, s.w[2] * g.r * 0.45 * a); s.scale.setScalar(g.r * (0.35 + 1.15 * a)); s.material.opacity = 1 - q * q; }); }
    this._marken(dt, z); this._figuren(dt, kam); this._hud(dt, z);
  }
  _marken(dt, z) {
    let i = 0; for (const [g, k] of this.kleben) { k.t += dt; if (g.leben <= 0 || (k.t > 0.9 && !z.nass.an(g))) { this.kleben.delete(g); continue; } }
    for (const g of z.gegner) {
      if (g.leben <= 0 || i >= MARKE_N) continue; const an = z.nass.an(g), k = this.kleben.get(g); if (!an && !k) continue; const s = this.marken[i++], x = z.nass.m.get(g), h = g.a.h;
      s.visible = true; const p = an ? 1 : 0.35 + 0.12 * ((x && x.n) || 0), pop = k && k.t < 0.16 ? 1.35 - k.t * 2.2 : 1; s.position.set(g.k.x, g.k.y + h * 0.62, g.k.z); s.scale.setScalar(Math.max(klemm(h * 0.55, 0.7, 2.6), an ? s.position.distanceTo(z.kamera.position) * 0.08 : 0) * p * pop); s.material.color.set(HEX[k ? k.farbe : g.nr % 3 || 0]); s.material.opacity = an ? 0.5 + 0.45 * klemm(x.rest) : 0.8 * klemm((0.9 - k.t) * 3);
      if (an && !g.a.flug) { const u = this.tritte || (this.tritte = new WeakMap()), o = u.get(g); if (!o || Math.hypot(o.x - g.k.x, o.z - g.k.z) > 0.8) { u.set(g, { x: g.k.x, z: g.k.z, s: o ? -o.s : 1 }); const q = Math.cos(g.gier) * 0.16 * (o ? o.s : 1), r = -Math.sin(g.gier) * 0.16 * (o ? o.s : 1); if (o) this.klecks(_b.set(g.k.x + q, z.boden(g.k.x, g.k.y + 0.4, g.k.z) + 0.02, g.k.z + r), OBEN, k ? k.farbe : 1, 0.17, 5); } }
    }
    for (; i < MARKE_N; i++) this.marken[i].visible = false;
  }

  // ---------- Zeichenfläche und Anzeige
  _baueHud() {
    const P = this.P = document.createElement('div'); P.id = 'chalk'; P.hidden = true;
    P.innerHTML = `<div class="c-karten">${ARTEN_C.map((a, i) => `<button data-c="${a}" style="--c:${FARBE_C[a]}">${ZEICHEN_C[a]}<b>${B[a].name}</b><small>${B[a].kosten}</small><i>${i + 1}</i></button>`).join('')}</div><div class="c-farbe"><u></u><b></b><span></span></div><p></p>`;
    this.hud.append(P); this.karten = [...P.querySelectorAll('button')]; this.balken = P.querySelector('.c-farbe u'); this.zahl = P.querySelector('.c-farbe b'); this.punkte = P.querySelector('.c-farbe span'); this.zeile = P.querySelector('p');
    const druck = (e) => { const b = e.target.closest('button'); if (!b || !this.klick) return; e.preventDefault(); e.stopPropagation(); this.klick(b.dataset.c); }; P.addEventListener('touchstart', druck, { passive: false }); P.addEventListener('mousedown', druck);
    const F = this.feld = document.createElement('div'); F.id = 'chalk-malen'; F.hidden = true; F.innerHTML = '<canvas width="640" height="640"></canvas><b></b>'; this.hud.append(F); this.mal = F.querySelector('canvas').getContext('2d'); this.malText = F.querySelector('b'); this.alt = {}; this.nachUhr = 0;
  }
  zuWenig(art) { const k = this.karten[ARTEN_C.indexOf(art)]; if (k) { k.classList.remove('leer'); void k.offsetWidth; k.classList.add('leer'); } }
  strichWeg(name, p = null) { this.nachUhr = p ? 0.28 : 0; this.feld.className = name ? 'fertig' : p ? 'daneben' : ''; if (p) this._male(p, name); if (!p) this.feld.hidden = true; }
  _male(p, name) {
    const x = this.mal, farbe = name ? FARBE_C[name] : PAPIER; let x0 = 0, x1 = 0, y0 = 0, y1 = 0; for (const q of p) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    const g = Math.max(x1 - x0, y1 - y0), m = Math.min(1, 480 / Math.max(1, g)) * 1.35, cx = klemm((x0 + x1) / 2 * m, Math.min(0, x1 * m - 290), Math.max(0, x0 * m + 290)); const cy = klemm((y0 + y1) / 2 * m, Math.min(0, y1 * m - 290), Math.max(0, y0 * m + 290));
    x.clearRect(0, 0, 640, 640); saat = 11 + (Math.floor(this.zeit * 8) % 3) * 50; const P = p.map((q) => [320 + q.x * m - cx, 320 + q.y * m - cy]); { const e = P[P.length - 1]; this.spitze = { x: (e[0] - 320) * 440 / 640, y: (e[1] - 320) * 440 / 640 }; } if (P.length > 1) { x.globalAlpha = 0.45; kreide(x, P, '#141022', 26); x.globalAlpha = 1; kreide(x, P, farbe, 15); }
    this.malText.textContent = name ? B[name].name : ''; this.malText.style.color = farbe;
  }
  _hud(dt, z) {
    const M = z.malt, F = this.feld, A = this.alt, B_ = z.blatt; if (M && z.strich) { F.className = 'malt'; F.hidden = false; this.nachUhr = 0; this._male(z.strich, M.name); this.malText.classList.toggle('arm', !!M.name && !B_.reicht(M.name)); } else if (this.nachUhr > 0) { F.hidden = false; if ((this.nachUhr -= dt) <= 0) F.hidden = true; }
    const w = Math.round(B_.farbe); if (A.w !== w) { A.w = w; this.balken.style.width = w + '%'; this.zahl.textContent = w; }
    const an = M ? M.name : null, key = ARTEN_C.map((a) => (B_.reicht(a) ? 1 : 0)).join('') + an; if (A.k !== key) { A.k = key; this.karten.forEach((k, i) => { k.classList.toggle('arm', !B_.reicht(ARTEN_C[i])); k.classList.toggle('an', ARTEN_C[i] === an); }); }
    if ((this.hudUhr = (this.hudUhr || 0) - dt) <= 0) { this.hudUhr = 0.1; const q = Array.from({ length: CHALK.farbe.plaetze }, (_, i) => { const b = B_.liste[i]; return b ? `<i style="--c:${FARBE_C[b.art]};--r:${Math.round(klemm(b.rest / B[b.art].dauer) * 100)}%">${ZEICHEN_C[b.art]}</i>` : '<i></i>'; }).join(''); if (A.q !== q) { A.q = q; this.punkte.innerHTML = q; } const p = z.probe.text; if (A.p !== p) { A.p = p; this.zeile.textContent = p; } }
  }
}
