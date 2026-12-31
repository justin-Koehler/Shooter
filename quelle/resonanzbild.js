// LIVING RESONANCE im Bild (Regeln: resonanz.js). Chalk: Tuschezeichnungen, die auf den Dingen erwachen; ein Netz für alle, Motive aus einem Atlas mit
// zwei leicht verschiedenen Fassungen, die sich abwechseln, damit der Strich lebt. Ori: Blätter, die sich zu Tieren falten; ein Netz je Form.
// Ist nichts los, ist nichts sichtbar und kostet nichts.
import * as THREE from 'three';
import { zug, F } from './chalkkunst.js';
import { form, papierStoff, WEISS, CREME, GOLD } from './oripapier.js';
import { TIER } from './resonanzpapier.js';

const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); }, feder = (f) => (f >= 1 ? 1 : 1 + 2.3 * (f - 1) ** 3 + 1.3 * (f - 1) ** 2);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), PI = Math.PI;

// ---------- Chalks Motive, je 160 x 160
const Z = 160, SPALTEN = 8, MOTIVE = ['augen', 'grinsen', 'zunge', 'gaehnen', 'bart', 'krone', 'winker', 'laeufer', 'katze', 'note', 'strahlen', 'maul', 'traurig', 'dino', 'arm', 'streifen'];
export const MOTIV = Object.fromEntries(MOTIVE.map((n, i) => [n, i]));
const rund = (cx, cy, rx, ry = rx, a = 0, b = 2 * PI, n = 12) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(a + (b - a) * i / n) * rx, cy + Math.sin(a + (b - a) * i / n) * ry]);
const voll = (x, P, f) => { x.fillStyle = f; x.beginPath(); P.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.closePath(); x.fill(); };
// Tusche mit cremefarbenem Rand, damit sie auf jedem Grund zu lesen ist
const strich = (x, P, f = F.tinte, d = 8, o = {}) => { zug(x, P, F.creme, d + 8, { borsten: 0, ...o }); zug(x, P, f, d, o); };
const flaeche = (x, P, f, d = 7) => { zug(x, P, F.creme, d + 8, { zu: true, borsten: 0 }); voll(x, P, f); zug(x, P, F.tinte, d, { zu: true, borsten: 0.2 }); };
const auge = (x, cx, cy, r, dx = 0, dy = 0) => { flaeche(x, rund(cx, cy, r, r * 1.15), F.creme, 6); voll(x, rund(cx + dx, cy + dy, r * 0.45), F.tinte); };
const MALE = {
  augen(x, v) { auge(x, 48, 80, 27, 4 + v * 3, 3); auge(x, 112, 78, 27, 4 + v * 3, 3); },
  grinsen(x, v) { if (v) { strich(x, rund(50, 62, 15, 11, PI, 2 * PI, 5)); strich(x, rund(110, 62, 15, 11, PI, 2 * PI, 5)); } else { auge(x, 50, 56, 16, 2, 2); auge(x, 110, 54, 16, 2, 2); } const M = [[26, 92], [60, 104], [100, 104], [136, 88], [118, 124], [80, 138], [44, 126]]; flaeche(x, M, F.pink); strich(x, [[34, 101], [80, 113], [128, 98]], F.creme, 7, { borsten: 0 }); },
  zunge(x, v) { auge(x, 48, 52, 20, -3, 4); strich(x, [[94, 42], [112, 54], [94, 64]], F.tinte, 8); strich(x, [[36, 92], [80, 102], [126, 88]], F.tinte, 9); flaeche(x, [[72, 101], [104, 98], [108 + v * 6, 134], [92 + v * 6, 150], [74 + v * 4, 136]], F.pink); strich(x, [[90, 106], [93 + v * 4, 132]], '#c22f74', 4, { borsten: 0 }); },
  gaehnen(x, v) { strich(x, rund(46, 52, 17, 9, 0, PI, 5)); strich(x, rund(114, 52, 17, 9, 0, PI, 5)); const h = v ? 36 : 26; flaeche(x, rund(80, 104, 26, h), '#3a1230'); voll(x, rund(80, 104 + h * 0.55, 15, h * 0.34), F.pink); },
  bart(x, v) { const y = 74 + v * 3; flaeche(x, [[80, y], [58, y - 14], [30, y - 4], [8, y - 24 - v * 5], [18, y + 16], [50, y + 24], [80, y + 12], [110, y + 24], [142, y + 16], [152, y - 24 - v * 5], [130, y - 4], [102, y - 14]], F.tinte, 5); },
  krone(x, v) { flaeche(x, [[22, 128], [12, 52 + v * 4], [50, 88], [78, 30 - v * 4], [106, 88], [148, 46 + v * 3], [138, 128]], F.gelb, 9); for (const [a, b] of [[46, 112], [80, 108], [114, 112]]) voll(x, rund(a, b, 7), F.pink); },
  winker(x, v) { strich(x, [[80, 62], [80, 108]], F.tinte, 9); strich(x, [[80, 108], [62, 148]], F.tinte, 9); strich(x, [[80, 108], [100, 148]], F.tinte, 9); strich(x, [[80, 74], [54, 98]], F.tinte, 9); strich(x, v ? [[80, 74], [108, 58], [112, 26]] : [[80, 74], [110, 60], [134, 34]], F.tinte, 9); flaeche(x, rund(80, 40, 23), F.gelb); voll(x, rund(73, 37, 3.5), F.tinte); voll(x, rund(88, 37, 3.5), F.tinte); zug(x, rund(80, 43, 10, 8, 0.2, PI - 0.2, 5), F.tinte, 4, { borsten: 0 }); },
  laeufer(x, v) { strich(x, [[72, 60], [84, 104]], F.tinte, 9); if (v) { strich(x, [[84, 104], [116, 114], [108, 146]], F.tinte, 9); strich(x, [[84, 104], [62, 128], [32, 126]], F.tinte, 9); strich(x, [[74, 72], [108, 82], [124, 64]], F.tinte, 9); strich(x, [[74, 72], [46, 90], [30, 74]], F.tinte, 9); } else { strich(x, [[84, 104], [96, 128], [90, 150]], F.tinte, 9); strich(x, [[84, 104], [78, 132], [54, 144]], F.tinte, 9); strich(x, [[74, 72], [92, 92], [106, 84]], F.tinte, 9); strich(x, [[74, 72], [62, 94], [48, 92]], F.tinte, 9); } flaeche(x, rund(68, 38, 22), F.tuerkis); voll(x, rund(76, 35, 3.5), F.tinte); zug(x, rund(76, 42, 8, 6, 0, PI - 0.4, 4), F.tinte, 4, { borsten: 0 }); },
  katze(x, v) { const b = v ? [[44, 98, 26, 132], [58, 100, 60, 136], [98, 98, 92, 134], [112, 94, 138, 126]] : [[44, 98, 50, 136], [58, 100, 36, 130], [98, 98, 116, 134], [112, 94, 104, 136]]; for (const [a, c, d, e] of b) strich(x, [[a, c], [d, e]], F.tinte, 10); strich(x, [[36, 82], [14, 62], [20 - v * 8, 30], [6 - v * 0, 16]], F.tinte, 10); flaeche(x, [[32, 78], [60, 68], [108, 70], [124, 88], [104, 108], [48, 108]], F.pink); flaeche(x, [[104, 78], [100, 34], [114, 46], [132, 44], [148, 30], [150, 72], [130, 88]], F.pink); voll(x, rund(118, 62, 4.5), F.tinte); voll(x, rund(138, 60, 4.5), F.tinte); strich(x, [[66, 76], [70, 92]], F.gelb, 5, { borsten: 0 }); strich(x, [[84, 74], [88, 92]], F.gelb, 5, { borsten: 0 }); },
  note(x, v) { const f = v ? F.pink : F.tuerkis; strich(x, [[56, 118], [56, 36], [118, 24], [118, 104]], F.tinte, 9); flaeche(x, rund(42, 120, 20, 15), f); flaeche(x, rund(104, 106, 20, 15), f); },
  strahlen(x, v) { for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + v * 0.18, r = i % 2 ? 72 : 60; strich(x, [[80 + Math.cos(a) * 38, 80 + Math.sin(a) * 38], [80 + Math.cos(a) * r, 80 + Math.sin(a) * r]], [F.gelb, F.pink, F.tuerkis][i % 3], 9); } },
  maul(x, v) { const k = v * 8, O = [[10, 86], [34, 52 - k], [78, 40 - k], [122, 50 - k], [152, 84]], U = [[122, 120 + k], [80, 130 + k], [36, 118 + k]]; flaeche(x, [...O, ...U], '#3a1230', 8); for (const a of [38, 66, 94, 120]) voll(x, [[a - 12, 52 - k], [a + 12, 50 - k], [a, 76 - k]], F.creme); for (const a of [52, 80, 108]) voll(x, [[a - 12, 122 + k], [a + 12, 122 + k], [a, 98 + k]], F.creme); auge(x, 52, 22, 14, 2, 3); auge(x, 108, 20, 14, -2, 3); },
  traurig(x, v) { strich(x, rund(48, 66, 17, 9, 0, PI, 5), '#6a6780', 7); strich(x, rund(112, 66, 17, 9, 0, PI, 5), '#6a6780', 7); strich(x, rund(80, 124, 24, 14, PI + 0.3, 2 * PI - 0.3, 6), '#6a6780', 7); voll(x, rund(114, 92 + v * 5, 5, 8), '#a7b4c4'); },
  dino(x, v) { strich(x, v ? [[70, 112], [58, 146]] : [[70, 112], [78, 148]], F.tinte, 11); strich(x, v ? [[92, 110], [104, 146]] : [[92, 110], [86, 148]], F.tinte, 11); flaeche(x, [[4, 96 - v * 8], [44, 82], [72, 58], [88, 22], [128, 14], [154, 32], [150, 48], [122, 54], [112, 84], [96, 116], [62, 118], [36, 104]], '#6fd07a'); for (const [a, b] of [[48, 78], [62, 64], [74, 46]]) voll(x, [[a - 10, b + 4], [a + 8, b - 4], [a - 8, b - 16]], F.gelb); voll(x, rund(118, 28, 5), F.tinte); zug(x, [[122, 44], [136, 38], [150, 42]], F.tinte, 4, { borsten: 0 }); strich(x, [[106, 78], [122, 82 + v * 5]], F.tinte, 6); },
  arm(x, v) { strich(x, [[80, 156], [76, 110], [92 + v * 6, 74]], F.tinte, 13); flaeche(x, [[72 + v * 6, 74], [66 + v * 6, 40], [78 + v * 6, 44], [82 + v * 6, 14], [94 + v * 6, 40], [106 + v * 6, 12], [108 + v * 6, 44], [128 + v * 6, 34], [116 + v * 6, 72], [98 + v * 6, 86]], F.creme); },
  streifen(x, v) { voll(x, [[4 + v * 2, 5], [156, 3 + v * 2], [157 - v * 2, 156], [3, 157 - v * 2]], '#f3ecdc'); zug(x, [[6, 6], [154, 6], [154, 154], [6, 154]], F.tinte, 7, { zu: true, borsten: 0.2 }); },
};
let atlas = null;
function atlasBild() {
  if (atlas) return atlas; const c = document.createElement('canvas'); c.width = Z * SPALTEN; c.height = Z * 4; const x = c.getContext('2d');
  MOTIVE.forEach((n, i) => { for (let v = 0; v < 2; v++) { x.save(); x.translate((i % SPALTEN) * Z, (Math.floor(i / SPALTEN) * 2 + v) * Z); x.beginPath(); x.rect(1, 1, Z - 2, Z - 2); x.clip(); x.translate(Z * 0.04, Z * 0.04); x.scale(0.92, 0.92); MALE[n](x, v); x.restore(); } });
  atlas = new THREE.CanvasTexture(c); atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = 4; atlas.flipY = false; return atlas;
}

const KRITZEL_N = 22, DEZENT = { deck: 0.6, gross: 0.8 };   // Chalks lebende Graffitis: blasser und kleiner (Justin, 31. Dezember)
export class Kritzelbild {
  constructor(scene) {
    const g = new THREE.PlaneGeometry(1, 1), m = new THREE.MeshBasicMaterial({ map: atlasBild(), transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    this.z = new THREE.InstancedBufferAttribute(new Float32Array(KRITZEL_N * 4), 4); g.setAttribute('aZ', this.z);   // Spalte, Zeile, gezeichnet bis (0 bis 1), Deckkraft
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', 'attribute vec4 aZ; varying vec4 vZ; varying vec2 vE;\n#include <common>').replace('#include <uv_vertex>', `#include <uv_vertex>\n vE = uv; vZ = aZ; vMapUv = ( aZ.xy + vec2( uv.x, 1.0 - uv.y ) ) / vec2( ${SPALTEN}.0, 4.0 );`);
      // sie zeichnen sich schräg von links oben nach rechts unten
      s.fragmentShader = s.fragmentShader.replace('#include <common>', 'varying vec4 vZ; varying vec2 vE;\n#include <common>').replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a *= vZ.w * smoothstep( 0.0, 0.12, vZ.z * 1.3 - ( vE.x * 0.7 + ( 1.0 - vE.y ) * 0.3 ) );');
    };
    m.customProgramCacheKey = () => 'kritzel'; const n = this.netz = new THREE.InstancedMesh(g, m, KRITZEL_N); n.frustumCulled = false; n.visible = false; n.count = 0; n.renderOrder = 3; n.name = 'resonanz_kritzel'; scene.add(n); this.i = 0; this.t = 0;
  }
  anfang(dt) { this.i = 0; this.t += dt; }
  // flach: liegt am Boden; roll: Drehung im Bild; spiegel: blickt nach links
  setze(motiv, x, y, z, a, b, h, { da = 1, deck = 1, flach = false, roll = 0, spiegel = false, tempo = 5, versatz = 0, kipp = 0 } = {}) {
    if (this.i >= KRITZEL_N || deck < 0.01) return; const i = this.i++, nr = MOTIV[motiv], v = Math.floor(this.t * tempo + versatz) % 2;
    if (motiv !== 'streifen') { deck *= DEZENT.deck; b *= DEZENT.gross; h *= DEZENT.gross; }   // die hüpfenden Zebrastreifen bleiben, wie die Straße sie hat
    _q.setFromEuler(_e.set(flach ? -PI / 2 + kipp : kipp, a, roll, 'YXZ')); _m.compose(_p.set(x, y, z), _q, _s.set(spiegel ? -b : b, h, 1)); this.netz.setMatrixAt(i, _m); this.z.setXYZW(i, nr % SPALTEN, Math.floor(nr / SPALTEN) * 2 + v, da, deck);
  }
  ende() { const n = this.netz; n.count = this.i; n.visible = this.i > 0; if (this.i) { n.instanceMatrix.needsUpdate = true; this.z.needsUpdate = true; } }
}

const TIERE = { kranich: 6, blatt: 14, frosch: 4, schwan: 3, kroete: 1, falter: 6, blume: 4, boot: 1, kueken: 5, fuchs: 1, wurm: 6 };
export class Papierbild {
  constructor(scene) { this.scene = scene; this.netze = {}; this.n = {}; }
  _netz(art) {
    if (this.netze[art]) return this.netze[art]; const g = TIER[art] ? TIER[art]() : form(art), n = new THREE.InstancedMesh(g, papierStoff({ schlag: art === 'falter' ? 17 : art === 'kranich' ? 11 : 0, schein: 0.5 }), TIERE[art]);
    n.frustumCulled = false; n.castShadow = false; n.name = 'resonanz_' + art; for (let i = 0; i < TIERE[art]; i++) n.setColorAt(i, _c.set(0xffffff)); this.scene.add(n); return this.netze[art] = n;
  }
  anfang() { this.n = {}; }
  setze(art, x, y, z, a, s, { nick = 0, roll = 0, farbe = 0xffffff, sy = 1 } = {}) {
    const i = this.n[art] || 0; if (i >= TIERE[art] || s < 0.01) return; const n = this._netz(art); this.n[art] = i + 1;
    _q.setFromEuler(_e.set(nick, a, roll, 'YXZ')); _m.compose(_p.set(x, y, z), _q, _s.set(s, s * sy, s)); n.setMatrixAt(i, _m); n.setColorAt(i, _c.set(farbe));
  }
  // erst ein Blatt, das sich dreht, dann springt die Form auf; am Ende wieder ein Blatt, das zu Boden sinkt. t: Alter, d: Dauer
  falte(art, x, y, z, a, s, t, d, o = {}) {
    if (t < 0 || t > d) return; const auf = klemm(t / 0.4), zu = klemm((t - d + 0.7) / 0.7);
    if (auf < 1) this.setze('blatt', x, y + 0.05 + 0.25 * auf, z, a + auf * 7, s * 0.34 * (1 - 0.6 * auf), { nick: auf * 2.6, farbe: o.blatt || WEISS });
    else if (zu > 0) this.setze('blatt', x, Math.max(o.boden ?? -99, y - zu * 0.25) + 0.02, z, a + zu * 3, s * 0.3 * (1 - weich(zu * 2 - 1)), { nick: 0.5 * (1 - zu), farbe: o.blatt || WEISS });
    else { const f = feder(klemm((t - 0.4) / 0.35)); this.setze(art, x, y, z, a, s * (0.5 + 0.5 * f), { ...o, sy: (0.2 + 0.8 * f) * (o.sy || 1) }); }
  }
  ende() { for (const [art, n] of Object.entries(this.netze)) { const i = this.n[art] || 0; n.count = i; n.visible = i > 0; if (i) { n.instanceMatrix.needsUpdate = true; if (n.instanceColor) n.instanceColor.needsUpdate = true; } } }
}
export { CREME, GOLD, klemm, weich, feder };
