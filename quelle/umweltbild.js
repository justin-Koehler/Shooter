// Was die Helden aus der Stadt machen, sichtbar: gefaltete Autos, Papierschild, gemalte Türen, Sprungstreifen, lebende Zeichnungen.
// Liest nur Zustände, Regeln: umwelt.js, Verbindung zum Spiel: umweltspiel.js. Alle Zeichnungen teilen sich ein Bild (ATLAS).
import * as THREE from 'three';
import { Form, F, S } from './brooklynform.js';
import { bauStoff } from './brooklynstoff.js';
import { limousine } from './brooklynplatz.js';
import { zickzack, UMWELT } from './umwelt.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _v = V(), _w = V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _n = V(), HOCH = V(0, 1, 0);
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
const TUERKIS = '#2fd6c8', PINK = '#ff5fa8', GELB = '#ffc931', PAPIER = '#f6efdc', TUSCHE = '#24202e', ROT = '#c63832', GOLD = '#ffd36b';

// ---------- Zeichnungen
let saat = 11; const zf = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; };
function strich(x, P, farbe, dick = 8, zu = false) {   // Kreide: mehrere zittrige Züge und Krümel
  const W = zu ? [...P, P[0]] : P; x.save(); x.strokeStyle = x.fillStyle = farbe; x.lineCap = x.lineJoin = 'round';
  for (let z = 0; z < 4; z++) { x.globalAlpha = z ? 0.5 : 0.9; x.lineWidth = dick * (z ? 0.5 : 0.85); x.beginPath(); W.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a + (zf() - 0.5) * dick * 0.6, b + (zf() - 0.5) * dick * 0.6)); x.stroke(); }
  x.globalAlpha = 0.75; for (let i = 1; i < W.length; i++) { const l = Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]); for (let j = 0; j < l / 4; j++) { const t = zf(), g = 0.6 + zf() * dick * 0.16; x.fillRect(W[i - 1][0] + (W[i][0] - W[i - 1][0]) * t + (zf() - 0.5) * dick * 1.8, W[i - 1][1] + (W[i][1] - W[i - 1][1]) * t + (zf() - 0.5) * dick * 1.8, g, g); } }
  x.restore();
}
const bogen = (cx, cy, r, a = 0, b = 6.2832, n = 24, ry = r) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(a + (b - a) * i / n) * r, cy + Math.sin(a + (b - a) * i / n) * ry]);
const voll = (x, P, f) => { x.fillStyle = f; x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.closePath(); x.fill(); };
const wort = (x, t, px, py, gr, f, max = 166) => { x.fillStyle = f; x.textAlign = 'center'; x.textBaseline = 'middle'; do { x.font = `italic 900 ${gr}px "Barlow Condensed","Arial Narrow",sans-serif`; gr -= 2; } while (gr > 10 && x.measureText(t).width > max); x.fillText(t, px, py); };
const KRONE = (cx, cy, g) => [[-0.5, 0.35], [-0.58, -0.32], [-0.26, 0.02], [0, -0.45], [0.26, 0.02], [0.58, -0.32], [0.5, 0.35]].map(([a, b]) => [cx + a * g, cy + b * g]);
const ZEICHNE = {   // [Breite, Höhe, malen(x, w, h)], Maße im Bild
  tuer: [256, 512, (x, w, h) => {
    const R = [[28, h - 8], [28, 120], ...bogen(w / 2, 124, 100, Math.PI, 6.2832, 14), [w - 28, h - 8]]; const g = x.createLinearGradient(0, 30, 0, h); g.addColorStop(0, '#7a3fc4'); g.addColorStop(0.55, '#1fa9a0'); g.addColorStop(1, '#0b2f3a'); x.save(); voll(x, R, g); x.clip();
    for (let i = 0; i < 7; i++) { x.globalAlpha = 0.24; x.fillStyle = i % 2 ? '#fff6d8' : TUERKIS; x.beginPath(); x.ellipse(w / 2, h * 0.56, 92 - i * 13, 190 - i * 27, 0, 0, 7); x.fill(); } x.globalAlpha = 1; for (let i = 0; i < 30; i++) { x.fillStyle = i % 3 ? '#fff6d8' : GELB; x.fillRect(40 + zf() * (w - 80), 50 + zf() * (h - 90), 3, 3); } x.restore();
    strich(x, R, PAPIER, 15); strich(x, [[14, h - 8], [14, 112], ...bogen(w / 2, 118, 115, Math.PI, 6.2832, 14), [w - 14, h - 8]], PINK, 7); strich(x, KRONE(w / 2, 58, 60), GELB, 7, true); strich(x, bogen(w - 62, h * 0.58, 11), GELB, 8);
  }],
  gesicht: [256, 256, (x, w) => {   // oben Augen, unten der Mund
    for (const [cx, r] of [[70, 44], [186, 38]]) { voll(x, bogen(cx, 66, r), '#fffaf0'); strich(x, bogen(cx, 66, r), TUSCHE, 9); voll(x, bogen(cx + 13, 72, 17), TUSCHE); voll(x, bogen(cx + 19, 65, 6), '#fff'); } strich(x, [[24, 16], [108, 34]], PINK, 13); strich(x, [[234, 12], [152, 36]], PINK, 13);
    const o = bogen(w / 2, 150, 110, 0.05, Math.PI - 0.05, 12, 24), u = bogen(w / 2, 156, 110, 0.05, Math.PI - 0.05, 12, 88); voll(x, [...o, ...[...u].reverse()], TUSCHE); for (let i = 1; i < 12; i += 2) voll(x, [o[i - 1], o[i + 1], [o[i][0], o[i][1] + 30]], '#fffaf0'); strich(x, [...o, ...[...u].reverse()], TUERKIS, 10, true);
  }],
  krone: [384, 288, (x, w, h) => { strich(x, KRONE(w / 2, h * 0.55, 290), GELB, 20, true); strich(x, [[60, h - 22], [w - 60, h - 24]], PINK, 12); for (const cx of [86, 192, 298]) strich(x, bogen(cx, h * 0.68, 13), TUERKIS, 8); }],
  ratten: [384, 288, (x, w, h) => ratte(x, w * 0.47, h * 0.62, 1.05, true)],
  ratte: [256, 160, (x, w, h) => ratte(x, w * 0.46, h * 0.62, 0.72, false)],
  radio: [384, 288, (x, w, h) => { strich(x, [[36, 70], [w - 36, 66], [w - 32, h - 34], [40, h - 30]], TUERKIS, 14, true); for (const cx of [108, 276]) { strich(x, bogen(cx, 176, 50), PINK, 12); strich(x, bogen(cx, 176, 22), GELB, 9); } strich(x, [[80, 66], [88, 26], [296, 24], [304, 62]], TUERKIS, 11); strich(x, [[164, 100], [222, 98], [222, 134], [166, 136]], PAPIER, 7, true); strich(x, [[192, 160], [192, 214]], PAPIER, 6); }],
  fisch: [512, 288, (x, w, h) => {
    const K = [[34, 150], [60, 96], [150, 58], [270, 62], [370, 108], [418, 134], [470, 82], [500, 92], [474, 146], [502, 200], [468, 208], [416, 160], [340, 206], [210, 232], [90, 214]]; voll(x, K, 'rgba(47,214,200,0.82)'); voll(x, [[50, 176], [180, 190], [330, 180], [340, 206], [210, 232], [90, 214]], 'rgba(246,239,220,0.92)'); strich(x, K, PAPIER, 12, true); strich(x, bogen(108, 138, 11), TUSCHE, 10); strich(x, bogen(96, 160, 44, 0.1, 1.5, 8), TUSCHE, 8); for (let i = 0; i < 5; i++) strich(x, [[90 + i * 44, 200], [92 + i * 44, 224]], TUERKIS, 6); strich(x, KRONE(168, 40, 60), GELB, 8, true);
  }],
  tauben: [384, 288, (x) => { for (const [cx, cy, g, f] of [[110, 170, 1.05, PAPIER], [260, 120, 0.9, TUERKIS], [292, 220, 0.75, PINK]]) taube(x, cx, cy, g, f); }],
  taube: [160, 128, (x) => taube(x, 80, 74, 0.8, PAPIER)],
  unterschrift: [512, 288, (x, w, h) => { strich(x, KRONE(92, 70, 88), GELB, 11, true); x.save(); x.translate(w / 2 + 6, h * 0.6); x.rotate(-0.09); x.lineJoin = 'round'; x.strokeStyle = TUSCHE; x.lineWidth = 34; x.textAlign = 'center'; x.textBaseline = 'middle'; { let g = 180; do { g -= 4; x.font = `italic 900 ${g}px "Barlow Condensed","Arial Narrow",sans-serif`; } while (x.measureText('CHALK').width > w - 80); } x.strokeText('CHALK', 0, 0); x.strokeStyle = PAPIER; x.lineWidth = 16; x.strokeText('CHALK', 0, 0); const g = x.createLinearGradient(0, -80, 0, 80); g.addColorStop(0, GELB); g.addColorStop(0.5, PINK); g.addColorStop(1, TUERKIS); x.fillStyle = g; x.fillText('CHALK', 0, 0); x.restore(); strich(x, [[70, h - 26], [300, h - 44], [470, h - 58]], TUERKIS, 11); for (const [a, b] of [[150, h - 34], [300, h - 44], [396, h - 50]]) strich(x, [[a, b], [a + 3, b + 26]], TUERKIS, 7); }],
  stop: [160, 160, (x, w) => { const P = (r) => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return [w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r]; }); voll(x, P(80), '#f6efe2'); voll(x, P(72), '#c22a24'); wort(x, 'STOP', w / 2, w / 2 + 4, 62, '#fff6e6', 124); }],
  einbahn: [224, 96, (x, w, h) => { voll(x, [[2, 2], [w - 2, 2], [w - 2, h - 2], [2, h - 2]], '#17191f'); voll(x, [[16, 24], [160, 24], [160, 8], [212, 48], [160, 88], [160, 72], [16, 72]], '#fbf5e6'); wort(x, 'ONE WAY', 88, 50, 40, '#17191f', 132); }],
  achtung: [160, 160, (x, w) => { voll(x, [[80, 0], [160, 80], [80, 160], [0, 80]], '#17191f'); voll(x, [[80, 9], [151, 80], [80, 151], [9, 80]], '#f5b51c'); wort(x, 'SLOW', w / 2, 66, 40, '#17191f', 90); wort(x, 'HEROES', w / 2, 100, 30, '#17191f', 88); }],
  plakat0: [192, 288, (x, w, h) => { plakat(x, w, h, '#f0e3c4', '#c63832'); wort(x, 'AEGIS', w / 2, 40, 58, '#fff6e2'); voll(x, [[w / 2, 74], [w - 40, 104], [w - 52, 184], [w / 2, 220], [52, 184], [40, 104]], '#24202e'); voll(x, bogen(w / 2, 140, 26), '#ff4a32'); wort(x, 'ORDER IS SAFETY', w / 2, h - 34, 27, '#24202e'); }],
  plakat1: [192, 288, (x, w, h) => { plakat(x, w, h, '#2b2350', '#ffd23a'); wort(x, 'PAPER', w / 2, 34, 48, '#2b2350'); wort(x, 'LANTERNS', w / 2, 92, 40, '#ffd23a'); for (const [a, b, r] of [[60, 158, 24], [128, 148, 30], [94, 208, 22]]) { voll(x, bogen(a, b, r, 0, 6.2832, 16, r * 1.2), '#e8483a'); voll(x, bogen(a, b, r * 0.5, 0, 6.2832, 12, r), '#ffb14a'); } wort(x, 'PIER 9 · SATURDAY', w / 2, h - 24, 24, '#f6efdc'); }],
  plakat2: [192, 288, (x, w, h) => { plakat(x, w, h, '#17685f', '#f6efdc'); wort(x, 'MISSING', w / 2, 36, 52, '#c63832'); voll(x, [[44, 84], [w - 44, 84], [w - 44, 206], [44, 206]], '#f0b23c'); voll(x, [[66, 190], [70, 118], [86, 132], [106, 132], [122, 116], [128, 190]], '#24202e'); for (const a of [86, 108]) voll(x, bogen(a, 152, 6), '#9ff5b0'); wort(x, 'MR. PICKLES', w / 2, 234, 34, '#f6efdc'); wort(x, 'CAT. RUDE. LOVED.', w / 2, 264, 22, '#f6efdc'); }],
  plakat3: [192, 288, (x, w, h) => { plakat(x, w, h, '#16295f', '#ff7a1f'); wort(x, 'HELIOS', w / 2, 38, 54, '#16295f'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; voll(x, [[w / 2 + Math.cos(a - 0.12) * 34, 150 + Math.sin(a - 0.12) * 34], [w / 2 + Math.cos(a) * 72, 150 + Math.sin(a) * 72], [w / 2 + Math.cos(a + 0.12) * 34, 150 + Math.sin(a + 0.12) * 34]], '#ffd36b'); } voll(x, bogen(w / 2, 150, 32), '#ffd36b'); wort(x, 'NEVER GOES OUT', w / 2, h - 32, 28, '#f6efdc'); }],
  gemalt: [192, 288, (x, w, h) => {   // Chalks Verbesserung: Doodle übers ganze Plakat
    x.fillStyle = 'rgba(20,120,111,0.93)'; x.fillRect(4, 4, w - 8, h - 8); for (let i = 0; i < 9; i++) strich(x, [[8, 40 + i * 30], [w - 8, 18 + i * 30]], i % 2 ? '#1fa9a0' : '#0f5f58', 12); strich(x, KRONE(w / 2, 60, 104), GELB, 10, true); for (const [cx, r] of [[62, 23], [132, 18]]) { voll(x, bogen(cx, 128, r), '#fffaf0'); voll(x, bogen(cx + 6, 131, r * 0.4), TUSCHE); }
    const o = bogen(w / 2, 172, 72, 0.05, Math.PI - 0.05, 10, 16), u = bogen(w / 2, 176, 72, 0.05, Math.PI - 0.05, 10, 60); voll(x, [...o, ...[...u].reverse()], TUSCHE); for (let i = 1; i < 10; i += 2) voll(x, [o[i - 1], o[i + 1], [o[i][0], o[i][1] + 24]], '#fffaf0'); strich(x, [...o, ...[...u].reverse()], PINK, 8, true); wort(x, 'HEY TIN CANS!', w / 2, h - 26, 30, '#fff6d8');
  }],
  faltzeichen: [128, 128, (x) => { voll(x, bogen(64, 64, 58), 'rgba(36,32,46,0.82)'); strich(x, bogen(64, 64, 56), GOLD, 4); voll(x, [[64, 74], [16, 34], [44, 86]], '#f4ecd8'); voll(x, [[64, 74], [110, 28], [84, 88]], '#d9c8a8'); voll(x, [[44, 86], [64, 70], [86, 88], [60, 104]], '#f4ecd8'); voll(x, [[84, 88], [106, 58], [114, 60], [106, 66]], '#e8483a'); }],
  malzeichen: [128, 128, (x) => { voll(x, bogen(64, 64, 58), 'rgba(36,32,46,0.82)'); strich(x, bogen(64, 64, 56), TUERKIS, 4); strich(x, KRONE(64, 66, 74), GELB, 9, true); }],
};
function plakat(x, w, h, grund, kopf) { voll(x, [[3, 4], [w - 3, 2], [w - 4, h - 3], [4, h - 4]], '#f6efdc'); voll(x, [[8, 9], [w - 8, 8], [w - 9, h - 8], [9, h - 9]], grund); voll(x, [[8, 9], [w - 8, 8], [w - 8, 62], [8, 66]], kopf); }
function ratte(x, cx, cy, g, krone) {
  const P = (L) => L.map(([a, b]) => [cx + a * g, cy + b * g]), K = P([[-150, 12], [-120, -28], [-70, -46], [0, -52], [70, -38], [96, 0], [92, 40], [-110, 42]]); voll(x, K, 'rgba(122,63,196,0.9)'); strich(x, K, PAPIER, 9 * g, true); strich(x, P([[94, 14], [130, 6], [158, 28], [180, 10]]), PINK, 8 * g); strich(x, P([[-92, -40], [-104, -76], [-66, -78], [-58, -46]]), PINK, 8 * g); voll(x, bogen(cx - 108 * g, cy - 12 * g, 8 * g), '#fff36a'); strich(x, P([[-150, 12], [-176, 2]]), PAPIER, 4 * g); strich(x, P([[-150, 16], [-176, 24]]), PAPIER, 4 * g); for (const a of [-80, -30, 30, 74]) strich(x, P([[a, 42], [a - 14, 62]]), PAPIER, 8 * g); if (krone) strich(x, KRONE(cx - 84 * g, cy - 106 * g, 74 * g), GELB, 9 * g, true);
}
function taube(x, cx, cy, g, f) { const P = (L) => L.map(([a, b]) => [cx + a * g, cy + b * g]); strich(x, P([[-72, -10], [-46, -26], [-10, -10], [22, 8], [70, -4], [40, 26], [-4, 36], [-40, 14]]), f, 8 * g, true); strich(x, P([[-14, -6], [16, -60], [44, -48], [18, 8]]), f, 8 * g); strich(x, P([[-72, -10], [-88, -4]]), GELB, 6 * g); }

let atlas = null;
function baueAtlas() {   // Regale: der Höhe nach sortiert nebeneinander
  const B = 2048, L = Object.entries(ZEICHNE).sort((a, b) => b[1][1] - a[1][1]), lage = {}; let x0 = 0, y0 = 0, reihe = 0;
  for (const [n, [w, h]] of L) { if (x0 + w > B) { x0 = 0; y0 += reihe + 4; reihe = 0; } lage[n] = [x0, y0, w, h]; x0 += w + 4; reihe = Math.max(reihe, h); }
  const H = y0 + reihe <= 1024 ? 1024 : 2048, c = document.createElement('canvas'); c.width = B; c.height = H; const x = c.getContext('2d');
  for (const [n, [, , malen]] of L) { const [a, b, w, h] = lage[n]; x.save(); x.translate(a, b); x.beginPath(); x.rect(0, 0, w, h); x.clip(); malen(x, w, h); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; atlas = { t, lage, B, H }; return atlas;
}
// Viereck in der Ebene z = 0 mit einem Ausschnitt des Bildes; von, bis: Teil der Höhe (0 oben)
function blatt(name, b, h, von = 0, bis = 1, spiegel = false) {
  const { lage, B, H } = atlas, [x, y, w, k] = lage[name], g = new THREE.PlaneGeometry(b, h), U = g.attributes.uv, u0 = (x + 1) / B, u1 = (x + w - 1) / B, v0 = 1 - (y + k * von + 1) / H, v1 = 1 - (y + k * bis - 1) / H;
  for (let i = 0; i < 4; i++) U.setXY(i, (i % 2 ? 1 : 0) ^ (spiegel ? 1 : 0) ? u1 : u0, i < 2 ? v0 : v1); return g;
}
const zeichenStoff = (glanz = 0, mehr = {}) => new THREE.MeshStandardMaterial({ map: atlas.t, emissive: '#ffffff', emissiveMap: atlas.t, emissiveIntensity: glanz, roughness: 0.85, transparent: true, alphaTest: 0.04, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, ...mehr });

export const MARKEN = 7;
export class Umweltbild {
  // d: { scene, umwelt, schattenNeu(), ferne (Meter, bis wohin gezeichnet wird) }
  constructor({ scene, umwelt, schattenNeu }) {
    atlas || baueAtlas(); this.scene = scene; this.umwelt = umwelt; this.schattenNeu = schattenNeu; this.zeit = 0; this.bau = bauStoff(); this.bau.side = THREE.DoubleSide; this.bau.shadowSide = THREE.BackSide;
    this.gruppe = new THREE.Group(); this.gruppe.name = 'umwelt'; scene.add(this.gruppe); this.wand = zeichenStoff(0.12); this.schlaeft = zeichenStoff(0.5, { opacity: 0.3 }); this.wach = zeichenStoff(0.75);
    this.netz = new Map(); this.autos = new Map(); this.tueren = []; this.lebend = []; this.stufen = []; this.gemalt = new Map();
    const stange = new Form();
    for (const o of umwelt.liste) {
      if (o.art === 'strassenschild') { stange.in(o.x, o.y, o.z, o.a, (f) => { f.zyl(0, 0, 0, 2.6, 0.035, 0.035, 8, F('#8f979d'), S.metall, 'o'); f.zyl(0, 0, 0, 0.06, 0.12, 0.1, 10, F('#6c747a'), S.metall, 'o'); }); this._schild(o); }
      else if (o.art === 'plakat') this._wandbild(o, 'plakat' + o.bild, 0.98, 1.47, this.wand);
      else if (o.art === 'graffito') { const m = this._wandbild(o, GRAF[o.nr], GRAF[o.nr] === 'fisch' ? 2.9 : 2.1, 1.6, this.schlaeft); m.visible = false; }
    }
    const pm = new THREE.Mesh(stange.geometrie(), this.bau); pm.castShadow = true; pm.matrixAutoUpdate = false; pm.name = 'umwelt_stangen'; this.gruppe.add(pm);
    // Marken über dem, was der Held gerade benutzen kann
    this.marken = Array.from({ length: MARKEN }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: atlas.t, transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); s.visible = false; s.renderOrder = 60; this.gruppe.add(s); return s; }); this.markeHeld = null;
    this._suche();
  }
  _setz(m, o, y = o.y + (o.hm ?? 1)) { m.position.set(o.x, y, o.z); m.rotation.set(0, o.a, 0); m.matrixAutoUpdate = false; m.updateMatrix(); }
  _wandbild(o, name, b, h, stoff) { const m = new THREE.Mesh(blatt(name, b, h), stoff); m.name = 'umwelt_' + name; this._setz(m, o); m.renderOrder = 3; m.receiveShadow = true; this.gruppe.add(m); this.netz.set(o.id, m); return m; }
  _schild(o) {
    const g = new THREE.Group(), [b, h] = o.bild === 'einbahn' ? [0.92, 0.4] : [0.74, 0.74], v = new THREE.Mesh(blatt(o.bild, b, h), this.schildStoff || (this.schildStoff = new THREE.MeshStandardMaterial({ map: atlas.t, alphaTest: 0.5, roughness: 0.45, metalness: 0.15 }))), r = new THREE.Mesh(blatt(o.bild, b, h, 0, 1, true), this.rueck || (this.rueck = new THREE.MeshStandardMaterial({ map: atlas.t, alphaTest: 0.5, color: '#6b7178', roughness: 0.5, metalness: 0.5 })));
    v.position.z = 0.05; r.position.z = 0.046; r.rotation.y = Math.PI; v.castShadow = true; g.add(v, r); this._setz(g, o, o.y + 2.25); this.gruppe.add(g); this.netz.set(o.id, g);
  }

  // ---------- Autos: im festen Netz der Karte die Ecken suchen, die zu einem Wagen gehören. So lässt es sich ausblenden, ohne die Karte umzubauen
  _suche() {
    const welt = this.scene.getObjectByName('brooklyn'), A = this.umwelt.liste.filter((o) => o.art === 'auto'); this.fest = new Map(A.map((o) => [o.id, []])); if (!welt) return;
    const drin = (o, x, y, z) => { if (y < 0.02 || y > 1.85) return false; const c = Math.cos(o.a0), s = Math.sin(o.a0), dx = x - o.x0, dz = z - o.z0, u = dx * c - dz * s, v = Math.abs(dx * s + dz * c); return Math.abs(u) < 2.76 && v < 1.06 || o.typ === 'taxi' && o.z0 > 30 && u > -1.62 && u < 0 && v < 2.15; };   // offene Türen und der Koffer daneben gehören zum Taxi
    welt.traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh || !/^b_(bau|bild|schild|glas)/.test(m.name) && m.name !== 'schilder') return; const P = m.geometry.attributes.position; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const B = m.geometry.boundingBox;
      for (const o of A) { if (B.min.x > o.x0 + 3 || B.max.x < o.x0 - 3 || B.min.z > o.z0 + 3 || B.max.z < o.z0 - 3) continue; const I = []; for (let i = 0; i < P.count; i++) if (drin(o, P.getX(i), P.getY(i), P.getZ(i))) I.push(i); if (I.length) this.fest.get(o.id).push({ P, I, y: I.map((i) => P.getY(i)) }); }
    });
  }
  parkt(o, da) {   // das Auto der Karte zeigen oder verstecken (unter die Straße)
    for (const { P, I, y } of this.fest.get(o.id) || []) { I.forEach((i, n) => P.setY(i, da ? y[n] : -40)); P.addUpdateRange(Math.min(...I.slice(0, 1)) * 3, (I.at(-1) - I[0] + 1) * 3); P.needsUpdate = true; } this.schattenNeu();
  }
  // eigener Wagen, der sich falten lässt
  auto(o) {
    let A = this.autos.get(o.id); if (A) return A; const f = new Form(); limousine(f, o.farbe, o.typ === 'taxi'); const g = f.geometrie(), m = new THREE.Mesh(g, this.bau); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.name = 'umwelt_auto'; m.visible = false;
    A = { m, roh: g.attributes.position.array.slice(), rohN: Float32Array.from({ length: g.attributes.normal.count * 3 }, (_, i) => g.attributes.normal.getComponent(i / 3 | 0, i % 3)), f: -1, gesicht: null }; const N = new THREE.Group(); N.add(m); N.visible = false; A.g = N; this.gruppe.add(N); m.visible = true; this.autos.set(o.id, A); this.falte(A, 0); return A;
  }
  // f 0 = ganzer Wagen, 1 = handlicher Papierblock: erst platt wie ein Blatt, dann im Zickzack zusammengelegt
  falte(A, f) {
    f = klemm(f); if (A.f === f) return; A.f = f; const P = A.m.geometry.attributes.position, N = A.m.geometry.attributes.normal, R = A.roh, Q = A.rohN, platt = 1 - 0.955 * weich(f / 0.35), z = weich((f - 0.22) / 0.78), n = 6, L = UMWELT.auto.lang + 0.24, hoch = 1 - 0.42 * z;
    for (let i = 0; i < P.count; i++) { const [a, q, k] = zickzack(R[i * 3], L, n, z), w = z * 1.52 * (k % 2 ? -1 : 1), c = Math.cos(w), s = Math.sin(w), t = R[i * 3 + 2] * platt; P.setXYZ(i, a - s * t, R[i * 3 + 1] * hoch, q + c * t); N.setXYZ(i, Q[i * 3] * c - Q[i * 3 + 2] * s, Q[i * 3 + 1], Q[i * 3] * s + Q[i * 3 + 2] * c); }
    P.needsUpdate = N.needsUpdate = true;
  }
  gesicht(A) {   // Augen auf der Frontscheibe, Grinsen am Kühler
    if (A.gesicht) return A.gesicht; const G = A.gesicht = new THREE.Group(), s = this.wach, a = new THREE.Mesh(blatt('gesicht', 1.45, 0.66, 0, 0.46), s), b = new THREE.Mesh(blatt('gesicht', 1.7, 0.62, 0.5, 1), s); a.position.set(1.06, 1.2, 0); a.rotation.set(0, Math.PI / 2, 0); a.rotation.order = 'YXZ'; a.rotation.x = -0.72; b.position.set(2.72, 0.55, 0); b.rotation.y = Math.PI / 2; a.renderOrder = b.renderOrder = 5; G.add(a, b); A.g.add(G); return G;
  }

  // ---------- Zebrastreifen, die aufstehen
  zebra(o) {
    const n = o.streifen.length, g = new THREE.BoxGeometry(1, 0.12, 1), m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#f4efe2', roughness: 0.75, emissive: TUERKIS, emissiveIntensity: 0.16 }), n), r = new THREE.InstancedMesh(new THREE.BoxGeometry(1.0, 0.05, 1.0), new THREE.MeshBasicMaterial({ color: TUERKIS, toneMapped: false }), n);
    m.castShadow = true; m.frustumCulled = r.frustumCulled = false; const G = new THREE.Group(); G.add(m, r); this.gruppe.add(G); const Z = { o, m, r, G, h: new Float32Array(n), v: new Float32Array(n) }; this.stufen.push(Z); return Z;
  }
  zebraWeg(Z) { this.gruppe.remove(Z.G); Z.m.geometry.dispose(); Z.r.geometry.dispose(); Z.m.dispose(); Z.r.dispose(); this.stufen.splice(this.stufen.indexOf(Z), 1); }
  // ---------- gemalte Türen, Unterschriften, Plakate
  tuer(o) { const m = new THREE.Mesh(blatt('tuer', 1.35, 2.7), zeichenStoff(0.8)); m.geometry.translate(0, 1.35, 0); m.position.set(o.x + Math.sin(o.a) * 0.03, o.y, o.z + Math.cos(o.a) * 0.03); m.rotation.y = o.a; m.renderOrder = 4; m.scale.set(1, 0.001, 1); this.gruppe.add(m); const T = { o, m, f: 0, zu: false }; this.tueren.push(T); return T; }
  signiere(o) { if (this.netz.get(o.id)) return; const m = this._wandbild(o, 'unterschrift', 3, 1.7, this.wach); m.scale.setScalar(1); }
  uebermale(o, an) { const da = this.gemalt.get(o.id); if (an && !da) { const m = new THREE.Mesh(blatt('gemalt', 1.02, 1.53), this.wach); this._setz(m, o); m.renderOrder = 4; this.gruppe.add(m); this.gemalt.set(o.id, m); } else if (!an && da) { this.gruppe.remove(da); da.geometry.dispose(); this.gemalt.delete(o.id); } }
  // lebende Zeichnung: flach, dreht sich zur Kamera. k: { x, y, z, vx, vz }, das Spiel bewegt sie
  belebe(name, b, h, k) { const m = new THREE.Mesh(blatt(name, b, h), this.wach); m.renderOrder = 6; m.frustumCulled = false; this.gruppe.add(m); const L = { m, k, b, h }; this.lebend.push(L); return L; }
  entlasse(L) { const i = this.lebend.indexOf(L); if (i < 0) return; this.lebend.splice(i, 1); this.gruppe.remove(L.m); L.m.geometry.dispose(); }
  // ---------- der Papierschild vor der Hand
  schildHand(bild) {
    if (this.hand) { this.gruppe.remove(this.hand); this.hand = null; } if (!bild) return; const G = this.hand = new THREE.Group(), st = this.schildStoff, r = 0.5, [b, h] = bild === 'einbahn' ? [1.0, 0.44] : [0.8, 0.8];
    const mitte = new THREE.Mesh(blatt(bild, b, h), st), rand = new THREE.MeshStandardMaterial({ color: '#efe3cb', roughness: 0.8, side: THREE.DoubleSide, flatShading: true, emissive: '#d9a441', emissiveIntensity: 0.18 }); mitte.position.z = 0.03; mitte.material = new THREE.MeshStandardMaterial({ map: atlas.t, alphaTest: 0.5, roughness: 0.5, side: THREE.DoubleSide }); G.add(mitte);
    // pleated paper ring round the sign: eight points, every fold with a ridge and a valley
    const p = [], P = (w, l, z) => [Math.cos(w) * l, Math.sin(w) * l, z]; for (let i = 0; i < 16; i++) { const w = i / 16 * 6.2832, n = (i + 1) / 16 * 6.2832, A = i % 2 ? [0.72, 0.02] : [0.52, -0.07], B = i % 2 ? [0.52, -0.07] : [0.72, 0.02]; p.push(...P(w, r * 0.62, i % 2 ? 0.05 : -0.02), ...P(w, ...A), ...P(n, ...B), ...P(w, r * 0.62, i % 2 ? 0.05 : -0.02), ...P(n, ...B), ...P(n, r * 0.62, i % 2 ? -0.02 : 0.05)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); G.add(new THREE.Mesh(g, rand)); G.traverse((x) => { x.frustumCulled = false; }); this.gruppe.add(G); G.auf = 0; G.ruck = 0;
  }

  // Marken: liste [{ x, y, z, an }] für den Helden
  zeigeMarken(held, liste, kam) {
    if (held !== this.markeHeld) { this.markeHeld = held; const [x, y, w, h] = atlas.lage[held === 'ori' ? 'faltzeichen' : 'malzeichen']; const t = this.markeT || (this.markeT = atlas.t.clone()); t.offset.set(x / atlas.B, 1 - (y + h) / atlas.H); t.repeat.set(w / atlas.B, h / atlas.H); t.needsUpdate = true; for (const s of this.marken) { s.material.map = t; s.material.needsUpdate = true; } }
    this.marken.forEach((s, i) => { const o = liste[i]; s.visible = !!o; if (!o) return; const d = Math.hypot(o.x - kam.x, o.y - kam.y, o.z - kam.z); s.position.set(o.x, o.y + (o.an ? 0.06 * Math.sin(this.zeit * 5) : 0), o.z); const g = d * (o.an ? 0.062 : 0.034); s.scale.set(g, g, 1); s.material.opacity = o.an ? 1 : 0.62 * klemm((24 - d) / 6); });
  }
  schritt(dt, kamera, chalk) {
    this.zeit += dt; const K = kamera.position;
    for (const o of this.umwelt.liste) { const m = this.netz.get(o.id); if (!m) continue; const l = Math.hypot(o.x - K.x, o.z - K.z); m.visible = l < 75 && (o.art === 'graffito' ? chalk && (o.fertig || l < 22) : o.art === 'unterschrift' ? true : !o.weg); if (o.art === 'graffito') m.material = o.fertig ? this.wach : this.schlaeft; }
    this.schlaeft.opacity = 0.26 + 0.1 * Math.sin(this.zeit * 2.2);
    for (let i = this.tueren.length - 1; i >= 0; i--) { const T = this.tueren[i]; T.f = klemm(T.f + dt / (T.zu ? -0.35 : UMWELT.tuer.mal)); if (T.zu && T.f <= 0) { this.gruppe.remove(T.m); T.m.geometry.dispose(); T.m.material.dispose(); this.tueren.splice(i, 1); continue; } const f = weich(T.f); T.m.scale.set(0.25 + 0.75 * f, Math.max(0.001, f), 1); T.m.material.emissiveIntensity = 0.75 + 0.15 * Math.sin(this.zeit * 3.1); }
    for (const Z of this.stufen) { const O = Z.o.streifen, C = Z.C || (Z.C = 0); for (let i = 0; i < O.length; i++) { const b = O[i], y = Z.h[i], w = 1 - 0.12 * klemm(Z.v[i]); _q.setFromEuler(_e.set(0.05 * Math.sin(this.zeit * 2.3 + i), 0, 0.05 * Math.sin(this.zeit * 1.9 + i * 1.7))); _m.compose(_v.set(b.x, 0.03 + y, b.z), _q, _w.set(b.w * w, 1, b.d * w)); Z.m.setMatrixAt(i, _m); _m.compose(_v.set(b.x, 0.03 + y - 0.075, b.z), _q, _w.set(b.w * w + 0.09, 1, b.d * w + 0.09)); Z.r.setMatrixAt(i, _m); } void C; Z.m.instanceMatrix.needsUpdate = Z.r.instanceMatrix.needsUpdate = true; }
    for (const L of this.lebend) { const k = L.k; L.m.position.set(k.x, k.y + L.h / 2 + Math.abs(Math.sin(this.zeit * (k.hopp || 0))) * 0.12, k.z); const quer = Math.atan2(K.x - k.x, K.z - k.z); L.m.rotation.set(0, quer, Math.sin(this.zeit * 9 + k.x) * (k.wackel ?? 0.06)); const rechts = k.vx * Math.cos(quer) - k.vz * Math.sin(quer); L.m.scale.set(rechts > 0 ? -1 : 1, 1, 1).multiplyScalar(k.f ?? 1); }
    if (this.hand) { const H = this.hand; H.auf = Math.min(1, H.auf + dt * 4); H.ruck = Math.max(0, H.ruck - dt * 5); kamera.getWorldDirection(_n); _v.copy(K).addScaledVector(_n, 0.95 - H.ruck * 0.12); _w.set(1, 0, 0).applyQuaternion(kamera.quaternion); _v.addScaledVector(_w, -0.62); _w.set(0, 1, 0).applyQuaternion(kamera.quaternion); _v.addScaledVector(_w, -0.1); H.position.copy(_v); H.quaternion.copy(kamera.quaternion); H.rotateY(0.28); H.rotateZ((1 - weich(H.auf)) * 3.4); H.scale.setScalar(0.36 * weich(H.auf) + 0.01); }
  }
  raeume() { for (const T of [...this.tueren]) { this.gruppe.remove(T.m); } this.tueren.length = 0; for (const Z of [...this.stufen]) this.zebraWeg(Z); for (const L of [...this.lebend]) this.entlasse(L); for (const o of this.umwelt.liste) if (o.art === 'plakat') this.uebermale(o, false); this.schildHand(null); for (const A of this.autos.values()) A.g.visible = false; for (const s of this.marken) s.visible = false; }
}
const GRAF = ['krone', 'ratten', 'radio', 'fisch', 'tauben', 'tuer'];
