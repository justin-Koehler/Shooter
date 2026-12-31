// LIVING RESONANCE, Funke (Justin, 30. Dezember, 21:13, Abschnitt 3): Wärme, Wasser, Licht. Zehn Reaktionen ohne Menschen; was Bewohner braucht,
// wartet (INTERACTIONS.md). Regeln: resonanz.js. Ein Netz aus weichen Flecken für alles Leuchtende, eines für alles, was deckt.
import * as THREE from 'three';

const PI = Math.PI, klemm = (x) => Math.max(0, Math.min(1, x)), an = (t, d, s = 0.4) => klemm(t / s) * klemm((d - t) / s);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
const FORMEN = ['weich', 'rund', 'flamme', 'stiefel', 'kasten', 'ring'], N = 64;
function atlas() {
  const G = 64, c = document.createElement('canvas'); c.width = G * FORMEN.length; c.height = G; const x = c.getContext('2d'); x.fillStyle = x.strokeStyle = '#fff';
  const oval = (cx, cy, rx, ry) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 2 * PI); x.fill(); };
  const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, G, G); x.fillStyle = '#fff';
  oval(96, 32, 26, 26);
  x.beginPath(); x.moveTo(160, 3); x.quadraticCurveTo(186, 34, 176, 52); x.quadraticCurveTo(160, 68, 144, 52); x.quadraticCurveTo(134, 34, 160, 3); x.fill();
  oval(224, 21, 15, 19); oval(224, 51, 11, 10);
  x.beginPath(); x.roundRect(262, 8, 52, 48, 10); x.fill();
  x.lineWidth = 5; x.beginPath(); x.arc(352, 32, 27, 0, 2 * PI); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export class Funkenbild {
  constructor(scene) {
    const map = atlas();
    this.netze = [false, true].map((leucht) => {
      const g = new THREE.PlaneGeometry(1, 1), z = new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2); g.setAttribute('aZ', z);   // Form, Deckkraft
      const m = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: leucht ? THREE.AdditiveBlending : THREE.NormalBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
      m.onBeforeCompile = (s) => {
        s.vertexShader = s.vertexShader.replace('#include <common>', 'attribute vec2 aZ; varying float vD;\n#include <common>').replace('#include <uv_vertex>', `#include <uv_vertex>\n vD = aZ.y; vMapUv = vec2( ( aZ.x + uv.x ) / ${FORMEN.length}.0, uv.y );`);
        s.fragmentShader = s.fragmentShader.replace('#include <common>', 'varying float vD;\n#include <common>').replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a *= vD;');
      };
      m.customProgramCacheKey = () => 'funken'; const n = new THREE.InstancedMesh(g, m, N); n.setColorAt(0, _c.set(0xffffff)); n.frustumCulled = false; n.visible = false; n.count = 0; n.renderOrder = 3; n.name = 'resonanz_funke'; scene.add(n); return { n, z, i: 0 };
    });
  }
  anfang() { for (const q of this.netze) q.i = 0; }
  // a: Drehung zum Betrachter; flach: liegt am Boden; roll: Drehung im Bild
  setze(form, x, y, z, a, b, h, farbe, deck, { leucht = false, flach = false, roll = 0 } = {}) {
    const q = this.netze[leucht ? 1 : 0]; if (q.i >= N || deck < 0.01 || b < 0.005) return; const i = q.i++;
    _q.setFromEuler(_e.set(flach ? -PI / 2 : 0, a, roll, 'YXZ')); _m.compose(_p.set(x, y, z), _q, _s.set(b, h, 1)); q.n.setMatrixAt(i, _m); q.n.setColorAt(i, _c.set(farbe)); q.z.setXY(i, FORMEN.indexOf(form), Math.min(1, deck));
  }
  ende() { for (const q of this.netze) { q.n.count = q.i; q.n.visible = q.i > 0; if (q.i) { q.n.instanceMatrix.needsUpdate = q.z.needsUpdate = q.n.instanceColor.needsUpdate = true; } } }
}

const zu = (x, z, k) => Math.atan2(k.x - x, k.z - z), LICHT = { leucht: true };
// Dampfschwaden steigen auf: n Stück, versetzt, ab (x, y, z) über eine Breite
function dampf(B, x, y, z, k, t, d, { n = 6, breit = 0.4, hoch = 1, gross = 0.4, farbe = 0xf6ecf2, deck = 0.55 } = {}) {
  for (let i = 0; i < n; i++) { const u = (t * 0.7 + i / n) % 1, q = x + Math.sin(i * 2.4) * breit, r = z + Math.cos(i * 2.4) * breit; B.setze('weich', q, y + u * hoch, r, zu(q, r, k), gross * (0.5 + u), gross * (0.5 + u), farbe, deck * (1 - u) * an(t, d, 0.6)); }
}
// Wasser in Bögen: jeder Tropfen fliegt seine Parabel
function tropfen(B, x, y, z, k, t, d, n, hoch, weit) {
  for (let i = 0; i < n; i++) { const u = (t * 1.6 + i / n) % 1, a = i * 2.4, q = x + Math.sin(a) * weit * u, r = z + Math.cos(a) * weit * u; B.setze('rund', q, y + 4 * hoch * u * (1 - u) - u * 0.3, r, zu(q, r, k), 0.11, 0.17, i % 3 ? 0x8fdcff : 0xf4fcff, an(t, d, 0.3) * (1 - u * 0.5)); }
}
// zwei Lampen blinken abwechselnd, zweimal: ein Gruß, kein Einsatz
function gruss(B, o, k, t, d, links, rechts) {
  if (t > 2.4) return;
  [[o.x - o.qx, o.z - o.qz, links], [o.x + o.qx, o.z + o.qz, rechts]].forEach(([x, z, farbe], i) => { const h = Math.max(0, Math.sin(t * 2 * PI * 1.25 + i * PI)) * an(t, d, 0.1), a = zu(x, z, k); const vx = x + Math.sin(a) * 0.18, vz = z + Math.cos(a) * 0.18; B.setze('weich', vx, o.y, vz, a, 1.6 * h, 1.6 * h, farbe, h); B.setze('rund', vx, o.y, vz, a, 0.3, 0.3, farbe, h); B.setze('weich', vx, o.y, vz, a, 0.5, 0.5, 0xffffff, h, LICHT); });
}

export const FUNKE_BILD = {
  hydrant(B, o, t, d, k, L) { const stark = L.heiss ? 1.6 : 1; tropfen(B, o.x, o.y + 0.15, o.z, k, t, d, 40, 0.65 * stark, 1.0 * stark); dampf(B, o.x, o.y, o.z, k, t, d, { n: 6, breit: 0.25, deck: 0.45 }); },
  loeschzug(B, o, t, d, k) { gruss(B, o, k, t, d, 0xff5a3a, 0xff5a3a); },
  streife(B, o, t, d, k) { gruss(B, o, k, t, d, 0xff4a3a, 0x4a8aff); },
  pfuetze(B, o, t, d, k, L) { dampf(B, o.x, o.y, o.z, k, t, d, { n: L.heiss ? 18 : 13, breit: 0.6, hoch: 1.2, gross: 0.55, deck: 0.8 }); },
  // die Scheibe beschlägt von unten, dann klart sie wieder auf
  scheibe(B, o, t, d) {
    const auf = klemm(t / 1.5), deck = 0.6 * klemm((d - t) / 2), c = Math.cos(o.a), s = Math.sin(o.a);
    for (let i = 0; i < 9; i++) { const q = (i % 5 - 2) * 0.5 + (i > 4 ? 0.25 : 0), y = o.y + 1.15 + (i > 4 ? 0.55 : 0) + Math.sin(i * 3) * 0.12, w = klemm(auf * 2 - (i > 4 ? 0.9 : 0) - i * 0.03); B.setze('weich', o.x + c * q + s * 0.2, y, o.z - s * q + c * 0.2, o.a, 1.15 * w, 0.85 * w, 0xeaf6fb, deck * w); }
  },
  // die Flammen der Gedenkkerzen neigen sich zu ihm
  kerzen(B, o, t, d, k) {
    for (const [x, y, z] of o.kerzen) { const a = zu(x, z, k), seite = Math.sin(Math.atan2(x - k.x, z - k.z) - (k.gier + PI)) >= 0 ? 1 : -1, neig = seite * 0.6 * klemm(t / 1.6) * klemm((d - t) / 1.2) + Math.sin(t * 9 + x * 7 + z * 3) * 0.05, h = 0.19, px = x - Math.cos(a) * Math.sin(neig) * h / 2, pz = z + Math.sin(a) * Math.sin(neig) * h / 2, deck = an(t, d, 0.8);
      B.setze('flamme', px + Math.sin(a) * 0.06, y + Math.cos(neig) * h / 2, pz + Math.cos(a) * 0.06, a, 0.11, h, 0xffb040, deck, { leucht: true, roll: neig }); B.setze('weich', x + Math.sin(a) * 0.08, y + 0.09, z + Math.cos(a) * 0.08, a, 0.42, 0.42, 0xff9a30, 0.55 * deck, LICHT); }
  },
  // ein Rauchmelder neben der Ladentür wird nervös
  melder(B, o, t, d, k, L) {
    const c = Math.cos(o.a), s = Math.sin(o.a), x = o.x + s * 0.3, z = o.z + c * 0.3, y = o.y + 2.55, takt = L.heiss ? 4 : 2.2, piep = Math.sin(t * takt * 2 * PI) > 0.2 ? 1 : 0, deck = an(t, d, 0.25);
    B.setze('kasten', x, y, z, o.a, 0.34, 0.24, 0xf4efe2, deck); B.setze('rund', x + s * 0.02, y, z + c * 0.02, o.a, 0.08, 0.08, piep ? 0xff2a1a : 0x6a2a24, deck);
    if (piep) B.setze('weich', x + s * 0.04, y, z + c * 0.04, o.a, 0.6, 0.6, 0xff3a2a, deck, LICHT);
    const u = (t * takt) % 1; B.setze('ring', x + s * 0.05, y, z + c * 0.05, o.a, 0.3 + u * 0.8, 0.3 + u * 0.8, 0xfff0d8, 0.7 * (1 - u) * deck);
  },
  // aus dem Blumenkübel springt eine Berieselung an
  sprinkler(B, o, t, d, k) { tropfen(B, o.x, o.y + 0.1, o.z, k, t, d, 36, 0.55, 1.3); },
  // heiße Stiefel: hinter ihm bleiben Abdrücke, die verdampfen
  spuren(B, o, t, d, k, L) {
    const S = L.s || (L.s = []), letzter = S[S.length - 1];
    if (t < d - 2.5 && k.boden && (!letzter || Math.hypot(k.x - letzter.x, k.z - letzter.z) > 0.65)) { const f = S.length % 2 ? 0.17 : -0.17; S.push({ x: k.x, z: k.z, px: k.x + Math.cos(k.gier) * f, pz: k.z - Math.sin(k.gier) * f, y: k.y, a: k.gier, t }); }
    S.slice(-10).forEach((p) => { const alt = t - p.t, deck = klemm(1 - alt / 2.5) * klemm((d - t) / 0.5); B.setze('stiefel', p.px, p.y + 0.015, p.pz, p.a, 0.26, 0.44, 0x1c1420, 0.75 * deck, { flach: true }); B.setze('stiefel', p.px, p.y + 0.02, p.pz, p.a, 0.26, 0.44, 0xff8a30, klemm(1 - alt) * 0.8, { leucht: true, flach: true }); if (alt < 1.6) B.setze('weich', p.px, p.y + 0.1 + alt * 0.5, p.pz, zu(p.px, p.pz, k), 0.2 + alt * 0.25, 0.2 + alt * 0.25, 0xf6ecf2, 0.45 * (1 - alt / 1.6)); });
  },
  // sein Funkgerät meldet sich: nur Knacken (Ton), dazu drei kurze Bögen am unteren Bildrand
  funk(B, o, t, d, k) {
    const x = k.x - Math.sin(k.gier) * 1.1 - Math.cos(k.gier) * 0.5, z = k.z - Math.cos(k.gier) * 1.1 + Math.sin(k.gier) * 0.5;
    for (let i = 0; i < 3; i++) { const u = klemm((t - i * 0.25) / 0.9); if (u > 0 && u < 1) B.setze('ring', x, k.y + 1.15, z, k.gier, 0.1 + u * 0.35, 0.1 + u * 0.35, 0xffc860, 1 - u, LICHT); }
  },
};
