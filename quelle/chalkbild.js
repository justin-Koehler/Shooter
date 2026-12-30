// Chalk sichtbar: SCRIBBLER und Hände, Zeichenfläche auf dem Bild, die vier Zeichnungen, Farbkleckse, Markierungen, Anzeige.
// Alles Gezeichnete kommt aus vorbereiteten Kreidebildern (Canvas, je drei Fassungen, die reihum wechseln: die Linien „kochen“).
// Liest nur Zustände aus chalk.js und chalkspiel.js, entscheidet nichts.
import * as THREE from 'three';
import { CHALK, ARTEN_C, aufbau } from './chalk.js';
import { ChalkEgo, Maennchen } from './chalkego.js';
import { DoodleBild } from './doodlebild.js';
import { Wandbild } from './doodlekunst.js';
import { KUNST, Pinselspur, Wurf, Knall, vorladen } from './chalkkunst.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), _a = V(), _b = V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = V(), _f = new THREE.Color(), OBEN = V(0, 1, 0), VORN = V(0, 0, 1);
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), HEX = ['#2fd6c8', '#ff5fa8', '#ffc931'], PAPIER = '#f4efe0', B = CHALK.bau;
export const ZEICHEN_C = {
  linie: '<svg viewBox="0 0 32 32"><path d="M4 22c6-1 9-5 13-6s7-3 11-7"/></svg>', kreis: '<svg viewBox="0 0 32 32"><path d="M20 5C11 2 4 9 5 17s9 12 16 9 9-12 4-17c-2-3-5-4-9-4"/></svg>',
  dreieck: '<svg viewBox="0 0 32 32"><path d="M17 4C13 12 8 19 4 27c8-2 16-1 25-1C24 19 20 12 15 5"/></svg>', stern: '<svg viewBox="0 0 32 32"><path d="M8 28C10 20 13 12 16 4c3 8 5 15 9 24C18 22 11 18 4 12c8 1 16 1 25 0-7 5-14 10-20 15"/></svg>',
};
// Doodles gekröntes Gesicht: füllt sich mit der Ladung von MASTERPIECE
const DOODLE_S = '<svg viewBox="0 0 64 64"><g class="kr"><path d="M18 21L12 5l11 8 8-11 7 11 12-7-5 15z"/></g><g class="ge"><path d="M10 27l17 9M55 25L38 36"/><circle cx="22" cy="39" r="2.6"/><circle cx="44" cy="38" r="1.8"/><path d="M7 43c8 5 38 5 50-2-2 24-46 27-50 2zM18 46l1 10M28 47v13M38 47v12M48 45l-2 10"/></g></svg>';
// Lebendige Kunst (Infinity): die Mauer bekommt auf beiden Seiten zwei Augen
let AUGEN = null;
function augen() {
  if (!AUGEN) { AUGEN = new THREE.Group(); const w = new THREE.MeshStandardMaterial({ color: '#fff6e0', roughness: 0.5, emissive: '#fff6e0', emissiveIntensity: 0.35 }), s = new THREE.MeshBasicMaterial({ color: '#1a0f2a' }), r = new THREE.MeshBasicMaterial({ color: HEX[1] }), K = new THREE.SphereGeometry(1, 18, 12);
    for (const z of [-1, 1]) for (const x of [-1, 1]) for (const [m, g, t] of [[s, 0.425, 0], [w, 0.385, 0.035], [r, 0.2, 0.235], [s, 0.115, 0.325]]) { const o = new THREE.Mesh(K, m); o.position.set(x * 0.6, 1.5 - t * 0.1, z * (0.12 + t)); o.scale.set(g * (x > 0 ? 1.12 : 0.9), g * (x > 0 ? 1.12 : 0.9), g * 0.62); AUGEN.add(o); } }
  return AUGEN.clone();
}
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
// Farbvorrat als Pinselstrich: Borstenbahnen, dicker Farbauftrag mit Lichtkante, Farbwechsel und trockenes Ende
function pinselBild() {
  return [false, true].map((leer) => { const c = document.createElement('canvas'); c.width = 900; c.height = 78; const x = c.getContext('2d'); saat = 23; x.lineCap = 'round'; const F = [[43, 190, 178], [47, 214, 200], [255, 95, 168], [224, 72, 140], [255, 201, 49]], farbe = (t, h) => { const p = Math.max(0, Math.min(3.999, t * 4)), i = Math.floor(p), f = Math.min(1, Math.max(0, (p - i - 0.35) * 3.3)); return `rgb(${[0, 1, 2].map((q) => Math.round(Math.max(0, Math.min(255, (F[i][q] + (F[i + 1][q] - F[i][q]) * f) * h)))).join()})`; };
    for (let b = 0; b < 46; b++) { const y = 9 + b * 1.32, rand = Math.abs(b - 23) / 23, a = 6 + zf() * 20 * rand + 14 * rand * rand, e = 894 - zf() * 40 - 70 * rand * rand * zf(), w = 1.6 + zf() * 2.6, ph = zf() * 9, hell = 0.72 + zf() * 0.5 + (b < 12 ? 0.16 : b > 34 ? -0.2 : 0), luecke = zf() < 0.35 ? 0.55 + zf() * 0.35 : 2; let px = a, py = y; for (let q = a; q < e; q += 9) { const t = q / 900, yy = y + 4 * Math.sin(t * 5 + 0.4) + 1.2 * Math.sin(t * 23 + ph), aus = t > luecke && zf() < 0.6; x.strokeStyle = leer ? 'rgba(16,14,34,0.75)' : farbe(t + 0.02 * Math.sin(ph), hell); x.lineWidth = w; if (!aus) { x.beginPath(); x.moveTo(px, py); x.lineTo(q, yy); x.stroke(); } px = q; py = yy; } }
    if (!leer) { x.globalAlpha = 0.5; x.strokeStyle = '#fff'; for (const [y, a, e] of [[20, 40, 300], [17, 380, 610], [24, 660, 800]]) { x.lineWidth = 2.6; x.beginPath(); for (let q = a; q < e; q += 10) x.lineTo(q, y + 4 * Math.sin(q / 180 + 0.4) + zf()); x.stroke(); } x.globalAlpha = 1; for (const [a, l, f] of [[150, 12, 0.1], [430, 9, 0.5], [700, 13, 0.75]]) { x.strokeStyle = farbe(f, 0.95); x.lineWidth = 6; x.beginPath(); x.moveTo(a, 60); x.lineTo(a + 1, 60 + l); x.stroke(); } } return c.toDataURL(); });
}
const BILDER = {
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
    Object.assign(this, { schuss, scene, handy }); this.zeit = 0; this.kick = 0; this.hieb = 0; this.wisch = 0; this.malF = 0; this.kochen = 0; this.an = false; this.figuren = new Map(); this.reste = []; this.kleben = new Map();
    // ---- in der Hand
    const G = this.nah = new THREE.Group(); G.visible = false; schuss.gelenk.add(G); this.ego = new ChalkEgo(); this.ego.g.scale.setScalar(0.92); G.add(this.ego.g);
    this.linksG = new THREE.Group(); this.linksG.add(this.ego.links); this.ego.links.scale.setScalar(0.86); this.linksG.visible = false; schuss.halter.add(this.linksG);
    this.maennchen = new Maennchen(kreide, HEX); schuss.halter.add(this.maennchen._bild());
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
    this.doodleBild = new DoodleBild(); W.add(this.doodleBild.o); this.dosen = []; this.flieger = []; this.waende = []; this.lachen = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: kreideBild('gesicht', 160, 160, 1), color: HEX[1], transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 })); this.lachen.visible = false; W.add(this.lachen);
    this.wurf = new Wurf(); this.comic = new Knall(W); this.spuren = []; vorladen(); this.hud = document.getElementById('hud'); this._baueHud();
  }
  zeige(an) { this.an = an; this.nah.visible = an; this.welt.visible = an; this.P.hidden = !an; if (!an) { this.linksG.visible = this.gummi.visible = this.maennchen.o.visible = false; this.maennchen.phase = null; this.maennchen.ruhe = 0; this.feld.hidden = true; } }
  leeren() { if (this.kleinBild) this.kleinBild.o.visible = false; this.doodleBild.o.visible = this.lachen.visible = false; for (const w of this.waende) w.o.visible = false; for (const o of this.dosen) o.visible = false; for (const f of this.flieger) f.o.visible = false; for (const id of [...this.figuren.keys()]) this._entferne(id); for (const r of this.reste) this.welt.remove(r.o); this.reste = []; for (const k of this.kleckse) k.rest = 0; this.kleben.clear(); for (const g of this.knaelle) { g.t = 9; g.visible = false; } this.wurf.leeren(); this.comic.leeren(); for (const p of this.spuren) this._spurWeg(p); this.spuren = []; }
  muendung(kamera, ziel) {
    const S = this.schuss, E = this.ego; E.g.updateMatrix(); this.nah.updateMatrix(); S.gelenk.updateMatrix(); ziel.copy(E.muendung).applyMatrix4(E.g.matrix).applyMatrix4(this.nah.matrix).applyMatrix4(S.gelenk.matrix);
    const f = Math.tan(kamera.fov * Math.PI / 360) / Math.tan(S.kamera.fov * Math.PI / 360); ziel.x *= f; ziel.y *= f; return ziel.applyQuaternion(kamera.quaternion).add(kamera.position);
  }

  // ---------- Farbe in der Welt
  klecks(p, n, farbe, gross = 0.4, dauer = 14) { const i = this.klecksNr = (this.klecksNr + 1) % KLECKS_N, k = this.kleckse[i]; k.rest = dauer; k.gross = gross; k.p = _a.copy(p).addScaledVector(n, 0.012 + (i % 9) * 0.0016).clone(); k.q = new THREE.Quaternion().setFromUnitVectors(VORN, _b.copy(n).normalize()).multiply(_q.setFromAxisAngle(VORN, Math.random() * 6.283)); k.t = 0; this.klecksM.setColorAt(i, _f.set(HEX[farbe])); this.klecksM.instanceColor.needsUpdate = true; }
  klecksAn(g, farbe) { this.kleben.set(g, { farbe, t: 0 }); }
  knall(x, y, z, r, pop) { if (pop) this.comic.los('POP', x, y + 0.9, z, 2.3); const g = this.knaelle.reduce((a, b) => (b.t > a.t ? b : a)); g.t = 0; g.r = r; g.visible = true; g.position.set(x, y, z); g.children.forEach((s, i) => { s.material.rotation = Math.random() * 6; s.w = [Math.cos(i * 2.1 + x), 0.35 + 0.3 * i, Math.sin(i * 2.1 + x)]; }); }

  // ---------- Die Zeichnungen
  neu(b) { const F = new KUNST[b.art](b), o = F.o; F.warte = 0; if (b.art === 'dreieck' || b.art === 'stern') { const d = new THREE.Group(); d.quaternion.setFromUnitVectors(OBEN, _a.set(b.n.x, b.n.y, b.n.z)); d.add(o); F.wurzel = d; } else F.wurzel = o; F.wurzel.position.set(b.x, b.y, b.z); if (b.art === 'linie') o.rotation.y = -b.dreh; if (b.art === 'dreieck') { o.rotation.y = b.gier; o.scale.setScalar(B.dreieck.radius / 0.95); } if (b.art === 'linie' && CHALK.karte.lebendig) o.add(augen()); F.lauf = 0; this.welt.add(F.wurzel); this.figuren.set(b.id, F); }
  weg(b, grund) {
    const F = this.figuren.get(b.id); if (!F) return; const y = b.y + (b.art === 'linie' ? 1.4 : b.art === 'kreis' ? 2 : 0.8);
    if (grund === 'raeumen' || grund === 'knall') { this._entferne(b.id); return; } this.figuren.delete(b.id); F.t = 0; F.grund = grund; this.reste.push(F); if (grund === 'kaputt') this.comic.los(b.art === 'kreis' ? 'BLOP' : 'CRACK', b.x, y, b.z, b.art === 'kreis' ? 2.6 : 2);
    if (grund === 'zeit' || grund === 'kaputt') this.klecks(_b.set(b.x, b.y + 0.02, b.z), b.art === 'stern' ? _s.set(b.n.x, b.n.y, b.n.z).clone() : OBEN, ARTEN_C.indexOf(b.art) % 3, 0.7, 5);
  }
  _frei(F) { this.welt.remove(F.wurzel); for (const g of F.eigen) g.dispose(); for (const m of F.stoffe) m.dispose(); }
  _entferne(id) { const F = this.figuren.get(id); if (F) { this._frei(F); this.figuren.delete(id); } }
  getroffen(b, s) { const F = this.figuren.get(b.id); if (F && s && s.x !== undefined) F.treffer(s); }
  feder(b) { const F = this.figuren.get(b.id); if (F && F.ab) F.ab(); }
  _figuren(dt, z) {
    const t = this.zeit, p = z.spieler.k;
    for (const F of [...this.figuren.values(), ...this.reste]) { const b = F.b, lang = b.art === 'linie' ? 0.75 : 0.3, ende = F.t !== undefined ? klemm((F.t += dt) / lang) : 0; F.lauf += dt; const auf = klemm((F.lauf - F.warte) / (b.art === 'linie' ? 0.42 : 0.3)); F.schritt(dt, t, { auf, ende, knapp: b.rest < 1.4 && !ende ? 0.7 + 0.3 * Math.sin(t * 20) : 1, naehe: b.naehe || 0, zuender: b.lunte !== undefined ? klemm(b.lunte / B.stern.zuender) : 0, schau: b.schau || p, fest: b.lunte !== undefined }); }
    for (let i = this.reste.length - 1; i >= 0; i--) if (this.reste[i].t > (this.reste[i].b.art === 'linie' ? 0.75 : 0.3)) { this._frei(this.reste[i]); this.reste.splice(i, 1); }
    this.wurf.schritt(dt, (o) => { if (Math.random() < 0.8) this.schuss.funkenWurf(o, OBEN, 2, [0.95, 0.93, 0.86], 1.2); }); this.comic.schritt(dt); for (let i = this.spuren.length - 1; i >= 0; i--) if (!this.spuren[i].schritt(dt)) { this._spurWeg(this.spuren[i]); this.spuren.splice(i, 1); }
  }
  // ---------- Doodle: Bild, Spraydosen beim Auftritt, geschlagene Sterne, das Lächeln, das bleibt
  laecheln(x, y, z, gier) { const l = this.lachen; l.position.set(x, y, z); l.rotation.y = gier + Math.PI; l.t = 0; l.visible = true; }
  wandbild(p, n) { let w = this.waende.find((x) => !x.o.visible); if (!w) { if (this.waende.length < 3) { w = new Wandbild(); this.waende.push(w); this.welt.add(w.o); } else w = this.waende.reduce((a, b) => (b.zeit > a.zeit ? b : a)); } w.haenge(p, n); }
  _doodle(dt, z) {
    for (const w of this.waende) w.schritt(dt);
    const d = z.doodle, D = this.doodleBild; D.schritt(dt, d); if (z.klein && !this.kleinBild && this.kleinTeile) { this.kleinBild = new DoodleBild(); this.welt.add(this.kleinBild.o); this.kleinBild.setze(this.kleinTeile()); } if (this.kleinBild) this.kleinBild.schritt(dt, z.klein); const malt = d && d.phase === 'auf' && d.t < 0.98;
    if (malt && !this.dosen.length && this.ego.vorlage) { const o = new THREE.Group(), m = this.ego.vorlage.clone(); m.scale.setScalar(4.5); m.position.set(0, -0.35, 0); o.add(m); this.dosen.push(o); this.welt.add(o); }
    // eine Spraydose: von Chalk geworfen, tanzt sie rasend schnell den Umriss entlang und springt dann weg
    const o = this.dosen[0]; if (o) { o.visible = !!malt; if (malt) {
      const f = klemm(d.t / 0.3), q = klemm((d.t - 0.3) / 0.38), w = q * 6.283, a = d.gier, r = 1.75 + 0.55 * Math.sin(w * 5), lx = Math.sin(w) * r, lz = -Math.cos(w) * r * 0.9, zx = d.x - Math.cos(a) * lx + Math.sin(a) * -lz * -1, zz = d.z + Math.sin(a) * lx - Math.cos(a) * lz * 1, v = d.von || d, weg = klemm((d.t - 0.7) / 0.28);
      if (f < 1) o.position.set(v.x + (zx - v.x) * f, v.y + (d.y + 0.5 - v.y) * f + 1.6 * Math.sin(f * Math.PI), v.z + (zz - v.z) * f); else o.position.set(zx, d.y + 0.55 + 0.18 * Math.abs(Math.sin(d.t * 40)) + 2.6 * Math.sin(weg * Math.PI) * (weg > 0 ? 1 : 0), zz);
      o.rotation.set(f < 1 ? d.t * 26 : 2.7 + 0.3 * Math.sin(d.t * 30), d.t * 34, 0); if (q > 0 && q < 1) for (let i = 0; i < 2; i++) this.schuss.funkenWurf(_a.set(zx, d.y + 0.25, zz), OBEN, 3, [[0.18, 0.84, 0.78], [1, 0.37, 0.66], [1, 0.79, 0.19]][Math.floor(Math.random() * 3)], 3.5); } }
    const inHand = d && d.phase === 'schwung' && d.t > 0.14 && !d.getan && D.fertig ? D.hand(_b) : null, sterne = [...(z.sterne || []), ...(inHand ? [{ x: inHand.x, y: inHand.y + 0.4, z: inHand.z, t: 0 }] : [])]; sterne.forEach((q, i) => { const f = this.flieger[i] || (this.flieger[i] = (() => { const m = new KUNST.stern({ id: 900 + i, x: 0, y: 0, z: 0, n: OBEN, gier: 0, max: 1, leben: 1, alter: 3, uebrig: 0 }); this.welt.add(m.o); return m; })()); f.o.visible = true; f.kreis.visible = false; f.schritt(dt, this.zeit, { auf: 1, ende: 0, knapp: 1, naehe: 1, zuender: 0.5 }); f.o.position.set(q.x, q.y - 0.6, q.z); f.o.rotation.set(q.t * 13, q.t * 5, 0); });
    for (let i = sterne.length; i < this.flieger.length; i++) this.flieger[i].o.visible = false;
    const l = this.lachen; if (l.visible) { l.t += dt; l.scale.setScalar(2.4 * Math.min(1, l.t * 4)); l.material.opacity = klemm((9 - l.t) / 2); if (l.t > 9) l.visible = false; }
  }
  spurNeu() { this.pinsel = null; }
  // Paint Surf: ein gemaltes Brett unter den Füßen. o: { x, y, z, gier, lehnt, n } (n: Wand, an der er fährt) oder null
  brett(o) {
    if (!o) { if (this.brettO) this.brettO.visible = false; return; }
    if (!this.brettO) {
      const c = document.createElement('canvas'); c.width = 128; c.height = 384; const x = c.getContext('2d'); x.lineCap = 'round'; const form = (r) => { x.beginPath(); x.moveTo(64, 10 + r); x.bezierCurveTo(128 - r, 10 + r, 118 - r, 90, 116 - r, 192); x.bezierCurveTo(118 - r, 300, 128 - r, 374 - r, 64, 374 - r); x.bezierCurveTo(r, 374 - r, 10 + r, 300, 12 + r, 192); x.bezierCurveTo(10 + r, 90, r, 10 + r, 64, 10 + r); };
      form(2); x.fillStyle = '#15102a'; x.fill(); form(9); x.fillStyle = HEX[0]; x.fill(); x.save(); x.clip(); for (let i = 0; i < 26; i++) { x.strokeStyle = i % 3 ? 'rgba(255,255,255,.16)' : 'rgba(12,60,70,.35)'; x.lineWidth = 2 + i % 4; x.beginPath(); x.moveTo(8 + i * 5, 0); x.quadraticCurveTo(i * 5 - 6, 190, 14 + i * 4.6, 384); x.stroke(); } x.strokeStyle = HEX[1]; x.lineWidth = 20; x.beginPath(); x.moveTo(-10, 250); x.quadraticCurveTo(70, 190, 140, 230); x.stroke(); x.strokeStyle = HEX[2]; x.lineWidth = 10; x.beginPath(); x.moveTo(-10, 285); x.quadraticCurveTo(70, 225, 140, 262); x.stroke(); x.restore();
      x.strokeStyle = PAPIER; x.lineWidth = 8; x.beginPath(); x.moveTo(38, 128); x.lineTo(34, 88); x.lineTo(52, 108); x.lineTo(64, 80); x.lineTo(77, 108); x.lineTo(95, 88); x.lineTo(90, 128); x.closePath(); x.stroke();
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.PlaneGeometry(0.52, 1.7, 1, 12); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = Math.abs(p.getZ(i)) / 0.85; p.setY(i, 0.16 * Math.max(0, q - 0.62) ** 1.2 * 2.2); } g.computeVertexNormals();
      this.brettO = new THREE.Group(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.4, roughness: 0.55, side: THREE.DoubleSide })); m.castShadow = true; this.brettO.add(m); this.welt.add(this.brettO);
    }
    const b = this.brettO; b.visible = true; b.position.set(o.x - Math.sin(o.gier) * 0.45, o.y + 0.07, o.z - Math.cos(o.gier) * 0.45); if (o.n) { b.position.set(o.x - o.n.x * 0.28, o.y + 0.25, o.z - o.n.z * 0.28); b.quaternion.setFromUnitVectors(OBEN, _a.set(o.n.x, 0, o.n.z)).multiply(_q.setFromAxisAngle(OBEN, 0)); _b.set(-Math.sin(o.gier), 0, -Math.cos(o.gier)); _s.crossVectors(_b, _a).normalize(); _m.makeBasis(_s, _a, _b.negate()); b.quaternion.setFromRotationMatrix(_m); } else b.rotation.set(0, o.gier, o.lehnt * 0.35 + 0.03 * Math.sin(this.zeit * 21));
  }
  spur(x, y, z, dauer) { if (this.pinsel && this.pinsel.voll) { const L = this.pinsel.P[this.pinsel.P.length - 1]; this.pinsel = null; if (Math.hypot(L.x - x, L.z - z) < 2) this.spur(L.x, L.y - 0.025, L.z, dauer); } if (!this.pinsel) { if (this.spuren.length > 7) this._spurWeg(this.spuren.shift()); this.pinsel = new Pinselspur(dauer); this.spuren.push(this.pinsel); this.welt.add(this.pinsel.o); } this.pinsel.punkt(x, y, z); }
  _spurWeg(p) { if (this.pinsel === p) this.pinsel = null; this.welt.remove(p.o); p.frei(); }

  // ---------- Hände
  radiere() { this.wisch = 1; } schlag() { this.hieb = 1; } gleite() { this.schub = 1; }

  // z: { kamera, spieler, waffe, blatt, nass, schuesse, malt, strich, gegner, probe, boden }
  schritt(dt, z) {
    this.zeit += dt; const t = this.zeit, S = this.schuss, kam = z.kamera; S.lcdSichtbar(false); this.nah.visible = this.an;
    this.kick = Math.max(0, this.kick - dt * 13); this.hieb = Math.max(0, this.hieb - dt * 3.4); this.wisch = Math.max(0, this.wisch - dt * 3.2); this.malF += ((z.malt ? 1 : 0) - this.malF) * Math.min(1, dt * (z.malt ? 16 : 7));
    this.nah.position.set(-0.05 + 0.03 * this.malF - this.hieb * 0.1, 0.075 - 0.14 * this.malF + 0.05 * Math.sin(this.hieb * 3.1), -0.05 + 0.035 * this.kick + 0.05 * this.malF - 0.22 * Math.sin(this.hieb * 3.14)); this.nah.rotation.set(0.06 * this.kick - 0.12 * this.malF, 0.12 * this.malF, 0.5 * Math.sin(this.hieb * 3.14));
    this.ego.schritt(dt, z.blatt.farbe / CHALK.farbe.max, kam, this.nah, this.kick);
    // linke Hand mit der Kreide folgt dem Strich
    const p = z.spieler.k, ort = p.x + p.z * 1.7 + p.y * 0.3 + z.spieler.gier * 9 + z.spieler.nick * 7, still = this.an && !z.malt && !this.kick && !this.hieb && !this.wisch && S.gelenk.visible && !z.schuesse.length && !z.doodle && !z.gegner.some((g) => g.leben > 0 && !g.friedlich) && Math.abs(ort - this.ort) < 1e-3; this.ort = ort;
    const M = this.maennchen, luft = M.schritt(dt, still); this.luftF = (this.luftF || 0) + ((luft ? 1 : 0) - (this.luftF || 0)) * Math.min(1, dt * 7); M.lege(-0.2, 0.03, -0.62, 0.26);
    const hoch = Math.max(this.malF, this.luftF); this.linksG.visible = this.an && S.gelenk.visible && hoch > 0.03;
    if (this.linksG.visible) { const w = 0.6, q = 2 * w * Math.tan(S.kamera.fov * Math.PI / 360) / innerHeight, e = Math.min(1, dt * 40), P = z.malt && this.spitze; let x = this.lx || 0, y = this.ly || 0; if (P) { x = P.x * q; y = -P.y * q; } else if (luft) { x = -0.2 + (luft[0] - 0.5) * 0.26; y = 0.03 + (0.5 - luft[1]) * 0.26; } this.lx = (this.lx || 0) + (x - (this.lx || 0)) * e; this.ly = (this.ly || 0) + (y - (this.ly || 0)) * e; this.linksG.position.set(this.lx, this.ly - 0.5 * (1 - hoch), -w); this.linksG.rotation.set(0, 0, -this.lx * 0.4); }
    this.gummi.visible = this.an && this.wisch > 0; if (this.gummi.visible) { const w = 1 - this.wisch; this.gummi.position.set(-0.62 + 1.24 * w, -0.12 + 0.18 * Math.sin(w * Math.PI), -0.72); this.gummi.rotation.set(0.25, 0.3, 0.9 - 1.8 * w); }
    // Farbkugeln: starten an der Mündung und schwenken auf die Schusslinie
    for (let i = 0; i < KUGEL_N; i++) { const s = z.schuesse[i]; if (!s) { this.kugelM.setMatrixAt(i, _m.makeScale(0, 0, 0)); continue; } const w = Math.max(0, 1 - s.t * CHALK.scribbler.tempo / 14); this.kugelM.setMatrixAt(i, _m.compose(_a.copy(s.p).addScaledVector(s.ab, w), _q.setFromUnitVectors(VORN, s.d), _s.setScalar(1 + 0.25 * Math.sin(t * 40 + i)))); this.kugelM.setColorAt(i, _f.set(HEX[s.farbe])); }
    this.kugelM.instanceMatrix.needsUpdate = this.kugelM.instanceColor.needsUpdate = true;
    for (let i = 0; i < KLECKS_N; i++) { const k = this.kleckse[i]; if (k.rest <= 0) { if (k.da) { k.da = false; this.klecksM.setMatrixAt(i, _m.makeScale(0, 0, 0)); this.neuK = true; } continue; } k.rest -= dt; k.t += dt; const g = k.gross * 2 * Math.min(1, 0.3 + k.t * 9) * Math.min(1, k.rest); if (k.g !== g) { k.g = g; k.da = true; this.klecksM.setMatrixAt(i, _m.compose(k.p, k.q, _s.setScalar(g))); this.neuK = true; } }
    if (this.neuK) { this.neuK = false; this.klecksM.instanceMatrix.needsUpdate = true; }
    for (const g of this.knaelle) { if (!g.visible) continue; g.t += dt; const q = g.t / 0.5; if (q > 1) { g.visible = false; continue; } const a = 1 - (1 - q) ** 3; g.children.forEach((s) => { s.position.set(s.w[0] * g.r * 0.45 * a, s.w[1] * g.r * 0.6 * a, s.w[2] * g.r * 0.45 * a); s.scale.setScalar(g.r * (0.35 + 1.15 * a)); s.material.opacity = 1 - q * q; }); }
    this._doodle(dt, z); this._marken(dt, z); this._figuren(dt, z); this._hud(dt, z);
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
    P.innerHTML = `<div class="c-karten">${ARTEN_C.map((a, i) => `<div class="k" data-c="${a}" style="--c:${FARBE_C[a]}">${ZEICHEN_C[a]}<b>${B[a].name}</b><small>${B[a].kosten}</small><span>${B[a].kurz}</span><em></em></div>`).join('')}</div><div class="c-farbe"><u></u></div><div class="c-doodle"><div>${DOODLE_S}</div><div class="c-voll">${DOODLE_S}</div><small>Q</small></div><div class="c-lebt" hidden><svg viewBox="0 0 100 100"><circle class="r0" cx="50" cy="54" r="43"/><circle class="r" cx="50" cy="54" r="43" pathLength="100"/><g class="kopf"><path class="ko" d="M18 50c0-20 14-28 33-28s32 9 31 29-12 34-32 34-32-15-32-35z"/><path class="kr" d="M34 25l-5-19 13 9 9-14 8 14 14-8-6 20z"/><g class="a1"><circle cx="37" cy="44" r="8"/><circle class="p" cx="38" cy="45" r="4"/></g><g class="a2"><circle cx="62" cy="42" r="12"/><circle class="p" cx="62" cy="43" r="6"/></g><path class="b1" d="M26 33l18 5"/><path class="b2" d="M77 26l-23 8"/><g class="mu"><path class="m" d="M25 57c14 6 36 6 51-3-3 19-13 27-26 27S28 73 25 57z"/><path class="z" d="M29 59l5 8 5-6 6 9 6-9 6 8 6-9 5 6 4-9"/></g></g></svg><b></b></div><p></p>`; if (!new URLSearchParams(location.search).has('probe')) P.classList.add('ohne-probe');
    { const [a, b] = pinselBild(); P.style.setProperty('--pinsel', `url(${a})`); P.style.setProperty('--pinsel-leer', `url(${b})`); }
    this.hud.append(P); this.karten = [...P.querySelectorAll('.k')]; this.balken = P.querySelector('.c-farbe u'); this.steht = [...P.querySelectorAll('em')]; this.zeile = P.querySelector('p'); this.ulti = P.querySelector('.c-doodle'); this.lebt = P.querySelector('.c-lebt'); this.lebtRing = this.lebt.querySelector('.r'); this.lebtZahl = this.lebt.querySelector('b');
    const F = this.feld = document.createElement('div'); F.id = 'chalk-malen'; F.hidden = true; F.innerHTML = '<canvas width="640" height="640"></canvas><b></b>'; this.hud.append(F); this.mal = F.querySelector('canvas').getContext('2d'); this.malText = F.querySelector('b'); this.alt = {}; this.nachUhr = 0;
  }
  // art: diese Zeichnung ist zu teuer; null: die Waffe hat keine Farbe mehr
  zuWenig(art) { const k = art ? this.karten[ARTEN_C.indexOf(art)] : this.balken.parentNode; if (k) { k.classList.remove('leer'); void k.offsetWidth; k.classList.add('leer'); } }
  // b: die fertige Zeichnung. Dann fliegt der Strich aus der Luft an ihren Platz, sonst zerbröselt er
  strichWeg(name, p = null, b = null) {
    this.nachUhr = p && !b ? 0.28 : 0; this.feld.className = p ? 'daneben' : ''; if (p) this._male(p, name); if (!this.nachUhr) this.feld.hidden = true; this.funken = []; this.war = null; if (!b || !this.kamera) return;
    const k = this.kamera, F = this.figuren.get(b.id), h = 2 * Math.tan(k.fov * Math.PI / 360) * 1.1 * 440 / innerHeight; k.getWorldPosition(_a); k.getWorldDirection(_b); if (F) { F.warte = 0.15; F.schritt(0, this.zeit, { auf: 0, ende: 0, knapp: 1 }); }
    this.wurf.start(this.welt, this.mal.canvas, k, _a.clone().addScaledVector(_b, 1.1), _s.set(b.x, b.y + (b.art === 'linie' ? 1.2 : b.art === 'kreis' ? 1.6 : 0.4), b.z), h, b.art === 'linie' ? 3.6 : b.art === 'kreis' ? 4 : 1.8, b.art === 'dreieck');
  }
  _male(p, name) {
    const x = this.mal, farbe = name ? FARBE_C[name] : PAPIER; let x0 = 0, x1 = 0, y0 = 0, y1 = 0; for (const q of p) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    const g = Math.max(x1 - x0, y1 - y0), m = Math.min(1, 480 / Math.max(1, g)) * 1.35, cx = klemm((x0 + x1) / 2 * m, Math.min(0, x1 * m - 290), Math.max(0, x0 * m + 290)), cy = klemm((y0 + y1) / 2 * m, Math.min(0, y1 * m - 290), Math.max(0, y0 * m + 290));
    x.clearRect(0, 0, 640, 640); const alle = p.map((q) => [320 + q.x * m - cx, 320 + q.y * m - cy]), P = [alle[0]]; for (const q of alle) { const l = P[P.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 7) P.push(q); } const e = alle[alle.length - 1]; this.spitze = { x: (e[0] - 320) * 440 / 640, y: (e[1] - 320) * 440 / 640 };
    if (P.length > 1) {   // langsam gezogen = dick, schnell = dünn; außen Kreide, innen Energie, die durch die Linie läuft
      saat = 11 + (Math.floor(this.zeit * 7) % 3) * 50; const n = P.length, W = P.map((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], v = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2; return klemm(24 - v * 0.42, 9, 21) * (0.86 + 0.28 * zf()) * Math.min(1, 0.45 + i / 5, 0.45 + (n - 1 - i) / 4); });
      const zieh = (f, k, o = 0, farb = farbe) => { x.strokeStyle = farb; x.globalAlpha = f; for (let i = 1; i < n; i++) { x.lineWidth = Math.max(1, (W[i] + W[i - 1]) / 2 * k + o); x.beginPath(); x.moveTo(P[i - 1][0] + (zf() - 0.5) * 2, P[i - 1][1] + (zf() - 0.5) * 2); x.lineTo(...P[i]); x.stroke(); } }; x.lineCap = x.lineJoin = 'round';
      zieh(0.5, 1.25, 7, '#141022'); x.globalCompositeOperation = 'lighter'; zieh(0.1, 2.2, 14); zieh(0.12, 1.5, 6); x.globalCompositeOperation = 'source-over'; zieh(0.95, 1); x.globalAlpha = 0.85; x.fillStyle = farbe; for (let i = 1; i < n; i++) for (let j = 0; j < 5; j++) { const t = zf(), r = W[i] * (0.4 + zf() * 0.45) * (zf() < 0.5 ? 1 : -1), dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], l = Math.hypot(dx, dy) || 1, k = 1 + zf() * 2.4; x.fillRect(P[i - 1][0] + dx * t - dy / l * r, P[i - 1][1] + dy * t + dx / l * r, k, k); }
      x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 0.75; for (let i = 1; i < n; i++) for (let j = 0; j < 3; j++) { const t = zf(); x.fillRect(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t + (zf() - 0.5) * W[i], P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t + (zf() - 0.5) * W[i], 1.8, 1.8); } x.globalCompositeOperation = 'lighter'; x.strokeStyle = '#fff'; for (let i = 1; i < n; i++) { const q = (i / 9 - this.zeit * 5) % 3; const a = 0.2 + 0.75 * Math.max(0, 1 - Math.abs(((q + 3) % 3) - 1.5) * 1.4); x.globalAlpha = a; x.lineWidth = W[i] * (0.16 + 0.16 * a); x.beginPath(); x.moveTo(...P[i - 1]); x.lineTo(...P[i]); x.stroke(); } x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    }
    const T = name ? `${B[name].name}<small>${B[name].tut}</small>` : ''; if (this.malT !== T) { this.malT = T; this.malText.innerHTML = T; } this.malText.style.color = farbe; return { P, e };
  }
  // Kreidestaub rieselt von der Spitze, beim Schließen einer Form sprühen Funken
  _staub(dt, r, name) {
    const x = this.mal, L = this.funken || (this.funken = []), { P, e } = r, f = name ? FARBE_C[name] : PAPIER, zu = P.length > 10 && Math.hypot(P[0][0] - e[0], P[0][1] - e[1]) < 46; const weg = this.alteSpitze ? Math.hypot(e[0] - this.alteSpitze[0], e[1] - this.alteSpitze[1]) : 0; this.alteSpitze = e;
    for (let i = 0; i < Math.min(5, weg / 5); i++) L.push({ x: e[0] + (Math.random() - 0.5) * 14, y: e[1] + 4, vx: (Math.random() - 0.5) * 50, vy: 20 + Math.random() * 60, t: 0, d: 0.5 + Math.random() * 0.5, g: 1.5 + Math.random() * 3, f }); const key = name && (zu || name === 'linie') ? name : null;
    if (key && this.war !== key) { for (let i = 0; i < 26; i++) { const w = Math.random() * 6.283, v = 120 + Math.random() * 300; L.push({ x: e[0], y: e[1], vx: Math.cos(w) * v, vy: Math.sin(w) * v, t: 0, d: 0.25 + Math.random() * 0.25, g: 3, f: i % 3 ? f : '#fff', s: true }); } } this.war = key; if (L.length > 160) L.splice(0, L.length - 160);
    for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if ((q.t += dt) > q.d) { L.splice(i, 1); continue; } if (!q.s) q.vy += 420 * dt; q.x += q.vx * dt; q.y += q.vy * dt; x.globalAlpha = 1 - q.t / q.d; x.fillStyle = x.strokeStyle = q.f; if (q.s) { x.lineWidth = q.g; x.beginPath(); x.moveTo(q.x, q.y); x.lineTo(q.x - q.vx * 0.06, q.y - q.vy * 0.06); x.stroke(); } else x.fillRect(q.x, q.y, q.g, q.g); } x.globalAlpha = 1;
  }
  _hud(dt, z) {
    const M = z.malt, F = this.feld, A = this.alt, B_ = z.blatt; this.kamera = z.kamera; if (A.m !== !!M) { A.m = !!M; this.P.classList.toggle('malt', !!M); this.alteSpitze = null; } if (M && z.strich) { F.className = 'malt'; F.hidden = false; this.nachUhr = 0; this._staub(dt, this._male(z.strich, M.name), M.name); this.malText.classList.toggle('arm', !!M.name && !B_.reicht(M.name)); } else if (this.nachUhr > 0) { F.hidden = false; if ((this.nachUhr -= dt) <= 0) F.hidden = true; }
    const w = Math.round(B_.farbe); if (A.w !== w) { A.w = w; this.balken.style.setProperty('--w', w + '%'); this.balken.parentNode.classList.toggle('knapp', w < 15); }
    const u = z.ulti, q = Math.round((u.aktiv > 0 ? u.aktiv : u.voll) * 50) * 2, qk = q + (u.bereit ? 'b' : '') + (u.aktiv > 0 ? 'a' : ''); if (A.q !== qk) { A.q = qk; this.ulti.style.setProperty('--q', q + '%'); this.ulti.classList.toggle('bereit', u.bereit); this.ulti.classList.toggle('da', u.aktiv > 0); }
    const sek = u.aktiv > 0 ? Math.ceil(u.sek) : 0, lk = sek + u.laune; if (A.lk !== lk) { A.lk = lk; this.lebt.hidden = !sek; this.ulti.hidden = !!sek; this.lebtZahl.textContent = sek || ''; this.lebt.className = 'c-lebt ' + u.laune + (sek < 4 ? ' knapp' : ''); } if (sek) { const f = Math.round(u.aktiv * 100); if (A.lf !== f) { A.lf = f; this.lebtRing.setAttribute('stroke-dasharray', f + ' 100'); } }
    const an = M ? M.name : null, key = ARTEN_C.map((a) => (B_.reicht(a) ? 1 : 0)).join('') + an; if (A.k !== key) { A.k = key; this.karten.forEach((k, i) => { k.classList.toggle('arm', !B_.reicht(ARTEN_C[i])); k.classList.toggle('an', ARTEN_C[i] === an); }); }
    if ((this.hudUhr = (this.hudUhr || 0) - dt) <= 0) { this.hudUhr = 0.1; ARTEN_C.forEach((a, i) => { let r = 0; for (const b of B_.liste) if (b.art === a) r = Math.max(r, Math.ceil(klemm(b.rest / B[a].dauer) * 50) * 2); if (A['r' + i] !== r) { A['r' + i] = r; this.steht[i].style.setProperty('--r', r + '%'); this.karten[i].classList.toggle('steht', r > 0); } }); const p = z.probe.text; if (A.p !== p) { A.p = p; this.zeile.textContent = p; } }
  }
}
