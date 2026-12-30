// Chalks Zeichnungen als lebendige 3D-Objekte: Graffiti-Mauer, Seifenblase, Trampolin, Sternmonster, Pinselspur, fliegender Strich, Comic-Knall.
// Jede Klasse: { o, stoffe, schritt(dt, t, u), treffer(p) }. Farben ruhig, die knalligen nur in Farbe und Energie. Entscheidet nichts.
import * as THREE from 'three';
import { CHALK, aufbau } from './chalk.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _q = new THREE.Quaternion(), _a = V(), _b = V(), _m = new THREE.Matrix4(), _s = V(), OBEN = V(0, 1, 0);
export const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), feder = (f) => (f >= 1 ? 1 : 1 + 2.3 * (f - 1) ** 3 + 1.3 * (f - 1) ** 2);
export const F = { tuerkis: '#2fd6c8', pink: '#ff5fa8', gelb: '#ffc931', creme: '#f6efdd', tinte: '#17132c', navy: '#232048', gold: '#ffb52e' };
const B = CHALK.bau; let saat = 5; const zf = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; }, zz = (a) => (zf() - 0.5) * 2 * a;

// ---------- Malen auf Canvas
function leinwand(b, h) { const c = document.createElement('canvas'); c.width = b; c.height = h; return [c, c.getContext('2d')]; }
function textur(c, wieder = false) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (wieder) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
// Pinselzug mit wechselnder Breite durch die Punkte (Catmull-Rom), Kanten leicht ausgefranst
export function zug(x, P, farbe, dick, { druck = null, zu = false, zittern = 0.08, borsten = 0.35 } = {}) {
  const Q = [], n = P.length, g = (i) => (zu ? P[(i + n) % n] : P[klemm(i, 0, n - 1)]); if (n < 2) return;
  for (let i = 0; i < (zu ? n : n - 1); i++) { const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], k = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 4)); for (let j = 0; j < k; j++) { const t = j / k, u = t * t, w = u * t; Q.push([0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * w))); } }
  Q.push(zu ? Q[0] : P[n - 1]); x.save(); x.fillStyle = x.strokeStyle = farbe; x.lineCap = x.lineJoin = 'round';
  const br = (i) => { const t = i / (Q.length - 1); return dick * (druck ? druck(t) : 0.72 + 0.38 * Math.sin(t * 5.1 + P[0][0])) * (1 + zz(zittern)); };
  for (let i = 1; i < Q.length; i++) { x.lineWidth = Math.max(0.6, br(i)); x.beginPath(); x.moveTo(...Q[i - 1]); x.lineTo(...Q[i]); x.stroke(); }
  if (borsten) for (let i = 1; i < Q.length; i += 2) for (const s of [-1, 1]) if (zf() < borsten) { const dx = Q[i][0] - Q[i - 1][0], dy = Q[i][1] - Q[i - 1][1], l = Math.hypot(dx, dy) || 1, r = dick * (0.42 + zf() * 0.22) * s; x.globalAlpha = 0.5 + zf() * 0.5; x.fillRect(Q[i][0] - dy / l * r, Q[i][1] + dx / l * r, 1 + zf() * dick * 0.12, 1 + zf() * dick * 0.12); }
  x.restore();
}
const kreis = (cx, cy, rx, ry = rx, a = 0, b = 6.283, n = 14) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(a + (b - a) * i / n) * rx, cy + Math.sin(a + (b - a) * i / n) * ry]);
function flaeche(x, P, farbe, w = 0) { x.fillStyle = farbe; x.beginPath(); P.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a + zz(w), b + zz(w))); x.closePath(); x.fill(); }
function nebel(x, cx, cy, r, farbe, a = 0.5) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, farbe); g.addColorStop(1, 'transparent'); x.save(); x.globalAlpha = a; x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); x.globalAlpha = a * 0.8; x.fillStyle = farbe; for (let i = 0; i < r * 1.6; i++) { const w = zf() * 6.283, l = r * Math.sqrt(zf()) * 1.1; x.fillRect(cx + Math.cos(w) * l, cy + Math.sin(w) * l, 1.6, 1.6); } x.restore(); }
function krone(x, cx, cy, b, h, dick = 9) { const P = [[-0.5, 0.5], [-0.58, -0.42], [-0.24, 0.02], [0.02, -0.62], [0.26, 0.02], [0.6, -0.36], [0.5, 0.5]].map(([a, c]) => [cx + a * b, cy + c * h]); flaeche(x, P, F.gelb, 2); x.save(); x.lineJoin = 'round'; x.strokeStyle = F.tinte; x.lineWidth = dick; x.beginPath(); P.forEach((p) => x.lineTo(...p)); x.closePath(); x.stroke(); x.restore(); zug(x, [[P[0][0] + b * 0.08, cy + h * 0.28], [P[6][0] - b * 0.08, cy + h * 0.3]], F.tinte, dick * 0.6); }

// Doodles Gesicht. 0 selbstbewusst, 1 wütend, 2 nervös, 3 panisch, 4 Schrei
const ZW = 512, ZH = 448;
function gesicht(x, nr) {
  const c = ZW / 2, auge = (cx, cy, rx, ry, pup, dx = 0, dy = 0) => { flaeche(x, kreis(cx, cy, rx + 9, ry + 9), F.tinte, 1.5); flaeche(x, kreis(cx, cy, rx, ry), F.creme, 1.5); flaeche(x, kreis(cx + dx, cy + dy, pup), F.tinte, 1); flaeche(x, kreis(cx + dx - pup * 0.3, cy + dy - pup * 0.35, pup * 0.28), F.creme); };
  const braue = (P, d = 26) => { zug(x, P, F.tinte, d + 12, { borsten: 0 }); zug(x, P, F.creme, d); };
  const mund = (O, U, zaehne) => {   // Ober- und Unterkante (gleich viele Punkte), Zähne als Felder dazwischen
    const R = [...O, ...[...U].reverse()]; x.save(); x.lineJoin = 'round'; x.strokeStyle = F.tinte; x.lineWidth = 34; x.beginPath(); R.forEach((p) => x.lineTo(...p)); x.closePath(); x.stroke(); x.strokeStyle = F.creme; x.lineWidth = 17; x.stroke(); x.restore(); flaeche(x, R, '#3a1230');
    if (zaehne) for (let i = 0; i < O.length - 1; i++) { const l = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], g = 0.08; flaeche(x, [l(O[i], O[i + 1], g), l(O[i], O[i + 1], 1 - g), l(U[i], U[i + 1], 1 - g), l(U[i], U[i + 1], g)], F.creme, 2); }
  };
  krone(x, c + (nr > 2 ? 26 : 0), nr > 2 ? 44 : 58, 150, 84, 11);
  if (nr === 0) { auge(150, 190, 50, 40, 21, 12, 4); auge(362, 186, 42, 34, 18, 10, 4); braue([[84, 138], [150, 142], [212, 176]]); braue([[424, 118], [360, 132], [306, 172]]); mund([[70, 262], [140, 292], [210, 304], [290, 302], [368, 280], [452, 232]], [[92, 306], [150, 366], [216, 392], [298, 388], [376, 348], [440, 268]], true); }
  if (nr === 1) { auge(150, 202, 46, 32, 17, 10, 4); auge(362, 200, 42, 30, 16, -8, 4); braue([[74, 132], [140, 158], [216, 200]], 32); braue([[438, 128], [372, 156], [296, 200]], 32); mund([[96, 320], [160, 290], [222, 280], [290, 280], [352, 292], [418, 322]], [[104, 372], [160, 362], [222, 354], [290, 354], [352, 364], [412, 374]], true); for (const p of [[256, 214, 262, 240], [276, 210, 272, 238]]) zug(x, [[p[0], p[1]], [p[2], p[3]]], F.creme, 9); }
  if (nr === 2) { auge(150, 196, 52, 50, 14, 16, 2); auge(362, 194, 44, 46, 12, 14, 2); braue([[92, 150], [150, 118], [206, 128]], 18); braue([[424, 148], [362, 114], [312, 126]], 18); mund([[120, 322], [170, 302], [222, 324], [282, 304], [338, 326], [396, 304]], [[124, 352], [172, 342], [224, 362], [284, 342], [340, 364], [394, 342]], true); flaeche(x, [[448, 130], [470, 176], [448, 196], [426, 176]], F.tuerkis, 2); }
  if (nr === 3) { auge(142, 196, 66, 72, 10, zz(8), zz(6)); auge(370, 192, 58, 68, 9, zz(8), zz(6)); braue([[80, 110], [140, 84], [200, 96]], 16); braue([[438, 104], [374, 78], [318, 94]], 16); mund([[150, 330], [200, 308], [256, 326], [312, 306], [366, 330]], [[156, 392], [202, 380], [256, 398], [312, 380], [360, 390]], true); for (const [a, b] of [[60, 150], [462, 150], [40, 250]]) flaeche(x, [[a, b - 24], [a + 16, b + 8], [a, b + 24], [a - 16, b + 8]], F.tuerkis, 2); }
  if (nr === 4) { auge(140, 178, 60, 62, 8); auge(372, 174, 56, 60, 7); braue([[74, 92], [140, 70], [204, 100]], 18); braue([[440, 88], [374, 66], [312, 98]], 18); const O = kreis(256, 334, 108, 88, Math.PI, 0, 6), U = kreis(256, 334, 104, 104, Math.PI, 2 * Math.PI, 6).map(([a, b]) => [a, 668 - b]); mund(kreis(256, 334, 108, 80, Math.PI, 2 * Math.PI, 7), kreis(256, 334, 108, 96, Math.PI, 0, 7)); for (let i = 0; i < 5; i++) flaeche(x, [[180 + i * 32, 272 - Math.abs(i - 2) * -7], [206 + i * 32, 272 - Math.abs(i - 1.4) * -7], [193 + i * 32, 304]], F.creme, 2); flaeche(x, kreis(256, 396, 50, 24), F.pink, 2); void O; void U; }
}
const TX = {};
function tex(name, mach) { return TX[name] || (TX[name] = mach()); }
const gesichter = () => tex('gesichter', () => { const [c, x] = leinwand(ZW * 5, ZH * 2); for (let z = 0; z < 2; z++) for (let i = 0; i < 5; i++) { const [k, y] = leinwand(ZW, ZH); saat = 91 + i * 17 + z * 400; gesicht(y, i); x.drawImage(k, i * ZW, z * ZH); } return textur(c); });
// Graffiti in Schichten, durchsichtig über den Steinen: alte Schrift, Sprühnebel, neue Farbe, Sticker, Läufer
const graffiti = () => tex('graffiti', () => {
  const W = 1280, H = 800, [c, x] = leinwand(W, H); saat = 333; x.textBaseline = 'middle';
  x.save(); x.globalAlpha = 0.5; x.font = 'italic 900 330px "Barlow Condensed", Impact, sans-serif'; x.lineJoin = 'round'; x.translate(20, 250); x.rotate(-0.05); x.strokeStyle = F.navy; x.lineWidth = 46; x.strokeText('DOODLE', 10, 0, W - 60); x.fillStyle = '#4b7f8c'; x.fillText('DOODLE', 10, 0, W - 60); x.restore();
  nebel(x, 230, 520, 330, F.pink, 0.55); nebel(x, 1050, 260, 320, F.gelb, 0.5); nebel(x, 640, 420, 480, F.tuerkis, 0.75);
  const wolke = (cx, cy, r, farbe) => { const P = Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 6.283, q = r * (0.82 + 0.26 * zf()); return [cx + Math.cos(a) * q * 1.25, cy + Math.sin(a) * q]; }); x.save(); x.lineJoin = 'round'; x.strokeStyle = F.tinte; x.lineWidth = 20; x.beginPath(); P.forEach((p) => x.lineTo(...p)); x.closePath(); x.stroke(); x.restore(); flaeche(x, P, farbe); return P; };
  wolke(190, 560, 150, F.pink); wolke(1110, 250, 130, F.gelb); for (let i = 0; i < 9; i++) zug(x, [[100 + i * 24, 500 + i * 7], [70 + i * 24, 610 + i * 4]], '#c9327c', 8); for (let i = 0; i < 8; i++) zug(x, [[1040 + i * 22, 200], [1016 + i * 22, 300]], '#e8901e', 8);
  zug(x, [[40, 760], [300, 700], [700, 740], [1240, 660]], F.navy, 60, { borsten: 0.8 }); zug(x, [[60, 742], [320, 688], [720, 724], [1230, 640]], F.tuerkis, 34, { borsten: 0.8 });
  const pfeil = (a, b, g, w, f) => { x.save(); x.translate(a, b); x.rotate(w); const P = [[-60, 0], [30, 0]]; for (const [s, d] of [[F.tinte, 26], [f, 14]]) { zug(x, P.map(([p, q]) => [p * g, q * g]), s, d); zug(x, [[0, -38], [42, 0], [0, 38]].map(([p, q]) => [p * g, q * g]), s, d); } x.restore(); };
  pfeil(1130, 520, 1.3, -0.9, F.creme); pfeil(110, 330, 1.1, -2.2, F.gelb); for (const [a, b] of [[300, 120], [930, 700], [60, 180]]) { zug(x, [[a - 22, b - 22], [a + 22, b + 22]], F.creme, 10); zug(x, [[a + 22, b - 22], [a - 22, b + 22]], F.creme, 10); }
  x.save(); x.translate(1140, 690); x.rotate(-0.12); x.fillStyle = F.creme; x.fillRect(-70, -42, 140, 84); x.fillStyle = F.pink; x.fillRect(-70, -42, 140, 26); x.fillStyle = F.tinte; x.font = 'italic 900 40px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.fillText('MATEO', 0, 16); x.restore();
  krone(x, 330, 690, 84, 54, 8); for (const [a, b, l, f] of [[130, 660, 120, F.pink], [250, 650, 90, F.pink], [1060, 340, 150, F.gelb], [1160, 350, 90, F.gelb]]) { zug(x, [[a, b], [a + 1, b + l]], f, 12, { druck: (t) => 1 - 0.35 * t, borsten: 0 }); flaeche(x, kreis(a + 1, b + l, 8, 11), f); }
  x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2600; i++) { x.globalAlpha = 0.25 + zf() * 0.5; const g = 1 + zf() * 3.4; x.fillRect(zf() * W, zf() * H, g, g); } for (let i = 0; i < 26; i++) { x.globalAlpha = 0.5; flaeche(x, kreis(zf() * W, zf() * H, 4 + zf() * 14, 3 + zf() * 9, 0, 6.283, 7), '#000', 4); }
  return textur(c);
});

// ---------- Shader-Bausteine
export const RAUSCH = /* glsl */`
float cH(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float cN(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(cH(i),cH(i+vec2(1,0)),f.x),mix(cH(i+vec2(0,1)),cH(i+vec2(1,1)),f.x),f.y); }
float cF(vec2 p){ return cN(p)*.55+cN(p*2.1+7.)*.3+cN(p*4.3+3.)*.15; }
float cRiss(vec2 p){ vec2 i=floor(p),f=fract(p); float a=8.,b=8.; for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec2 g=vec2(x,y); vec2 r=g+vec2(cH(i+g),cH(i+g+31.7))-f; float d=dot(r,r); if(d<a){b=a;a=d;}else if(d<b)b=d; } return sqrt(b)-sqrt(a); }
mat3 cR(vec3 a,float w){ float c=cos(w),s=sin(w); vec3 t=(1.-c)*a; return mat3(t.x*a.x+c,t.x*a.y+s*a.z,t.x*a.z-s*a.y,t.x*a.y-s*a.z,t.y*a.y+c,t.y*a.z+s*a.x,t.x*a.z+s*a.y,t.y*a.z-s*a.x,t.z*a.z+c); }
`;
// Standardmaterial mit eigenen Zeilen: v = Kopf, vn = Normale, vp = Punkt, fk = Kopf, fc = Farbe, fe = Leuchten
export function stoff(name, U, { v = '', vn = '', vp = '', fk = '', fc = '', fe = '', ...o }) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0, ...o }); m.userData.U = U; m.defines = { ...m.defines, COMIC_FIGUR: 1 };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + RAUSCH + v).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + vn).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vp); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + RAUSCH + fk).replace('#include <color_fragment>', '#include <color_fragment>\n' + fc).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + fe); };
  m.customProgramCacheKey = () => 'chalk-' + name; return m;
}
export const u = (w) => ({ value: w }), KONTUR = (d = 0.02) => stoff('kontur', { uD: u(d) }, { v: 'uniform float uD;', vp: 'transformed+=objectNormal*uD;', fe: 'totalEmissiveRadiance+=vec3(0.);', color: F.tinte, side: THREE.BackSide, roughness: 1 });

// ---------- WALL: wächst Stein für Stein aus dem Boden, das Gesicht reagiert auf den Zustand
function mauerNetz() {
  const L = B.linie, P = [], N = [], M = [], Z = [], R = 8, h = L.hoch / R, fuge = 0.022, t = [V(), V(), V()]; saat = 4711;
  const ecke = (x, y, z, w, hh, d, f, jit) => { const s = [Math.sign(x), Math.sign(y), Math.sign(z)], c = V(x * w, y * hh, z * d).add(V(zz(jit), zz(jit), zz(jit))); return [0, 1, 2].map((a) => c.clone().add(V(a === 0 ? 0 : -s[0] * f, a === 1 ? 0 : -s[1] * f, a === 2 ? 0 : -s[2] * f))); };
  const drei = (a, b, c, m, z) => { t[0].subVectors(b, a); t[1].subVectors(c, a); t[2].crossVectors(t[0], t[1]).normalize(); const um = t[2].dot(_a.copy(a).add(b).add(c)) < 0; if (um) t[2].negate(); for (const p of um ? [a, c, b] : [a, b, c]) { P.push(p.x + m.x, p.y + m.y, p.z + m.z); N.push(t[2].x, t[2].y, t[2].z); M.push(m.x, m.y, m.z); Z.push(...z); } };
  for (let r = 0; r < R + 1; r++) for (let x = -L.breit / 2 - (r % 2 ? 0.26 : 0); x < L.breit / 2 - 0.02;) {
    let b = 0.52 * (0.86 + zf() * 0.28); const x0 = Math.max(x, -L.breit / 2 + zz(0.02)); let x1 = Math.min(x + b, L.breit / 2 + zz(0.02)); x += b; if (x1 - x0 < 0.12) continue; const cx = (x0 + x1) / 2, rand = Math.abs(cx) / (L.breit / 2);
    const krone_ = R - 0.25 + 0.5 * Math.sin(cx * 1.7 + 0.8) + 0.3 * Math.sin(cx * 4.1) - (rand > 0.8 ? 1.4 * (rand - 0.8) * 5 * zf() : 0); if (r > krone_) continue; const oben = r > krone_ - 1;   // unregelmäßige Oberkante
    const w = (x1 - x0) / 2 - fuge / 2, hh = h / 2 - fuge / 2, d = L.dick / 2 * (0.86 + zf() * 0.24), m = V(cx, (r + 0.5) * h, zz(0.018)), z = [0.5 + zf() * 1.0 - (oben ? 0.3 : 0) + (rand < 0.62 && r > 1 && r < 7 ? 0.45 : 0), r / R * 0.75 + zf() * 0.25, zf()], E = {};
    for (const a of [-1, 1]) for (const e of [-1, 1]) for (const c of [-1, 1]) { const ab = zf() < (oben ? 0.45 : 0.13); E[[a, e, c]] = ecke(a, e, c, w, hh, d, ab ? 0.05 + zf() * 0.06 : 0.016 + zf() * 0.01, 0.007); }
    const e = (a, b2, c, i) => E[[a, b2, c]][i], vier = (a, b2, c, g) => { drei(a, b2, c, m, z); drei(a, c, g, m, z); };
    for (const s of [-1, 1]) { vier(e(s, -1, -1, 0), e(s, 1, -1, 0), e(s, 1, 1, 0), e(s, -1, 1, 0)); vier(e(-1, s, -1, 1), e(1, s, -1, 1), e(1, s, 1, 1), e(-1, s, 1, 1)); vier(e(-1, -1, s, 2), e(1, -1, s, 2), e(1, 1, s, 2), e(-1, 1, s, 2)); }
    for (const a of [-1, 1]) for (const c of [-1, 1]) { vier(e(a, c, -1, 0), e(a, c, 1, 0), e(a, c, 1, 1), e(a, c, -1, 1)); vier(e(a, -1, c, 0), e(a, 1, c, 0), e(a, 1, c, 2), e(a, -1, c, 2)); vier(e(-1, a, c, 1), e(1, a, c, 1), e(1, a, c, 2), e(-1, a, c, 2)); for (const g of [-1, 1]) drei(e(a, c, g, 0), e(a, c, g, 1), e(a, c, g, 2), m, z); }
  }
  const g = new THREE.BufferGeometry(); for (const [n, a] of [['position', P], ['normal', N], ['aMitte', M], ['aZ', Z]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); g.boundingSphere = new THREE.Sphere(V(0, 1.2, 0), 5); return g;
}
let mauer = null;
export class Wand {
  constructor(b) {
    this.b = b; const o = this.o = new THREE.Group(), L = B.linie; this.eigen = []; this.stand = 0; this.t4 = [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 9, 0)); this.nr = 0; this.sch = 0;
    const U = this.U = { uAuf: u(0), uWeg: u(0), uT: u(this.t4), uZeit: u(0), uG: u(0), uB: u(0), uMal: u(graffiti()), uGes: u(gesichter()) };
    this.m = stoff('wand', U, {
      v: 'attribute vec3 aMitte,aZ; uniform float uAuf,uWeg,uZeit; uniform vec4 uT[4]; varying vec3 vR,vZ,vNr; varying float vL; mat3 dW; float lW;',
      vn: `lW=smoothstep(aZ.x,aZ.x+.16,uWeg); float gW=clamp(uAuf*1.75-aZ.y*.75,0.,1.); vec3 ax=normalize(vec3(aZ.z-.5,aZ.y*.3+.1,.3-aZ.x*.4)); dW=cR(ax,lW*(4.+aZ.z*6.)+(1.-gW)*1.4); vNr=objectNormal; objectNormal=dW*objectNormal;`,
      vp: `vR=position; vZ=aZ; vL=lW; float bW=gW<1.?1.+2.6*pow(gW-1.,3.)+1.6*pow(gW-1.,2.):1.; vec3 mW=aMitte; mW.y=mix(-.4,mW.y,bW); float sW=aZ.z>.5?1.:-1.; float kn=0.; for(int i=0;i<4;i++){ float d=distance(aMitte.xy,uT[i].xy); kn+=uT[i].w*exp(-d*d*5.)*exp(-uT[i].z*7.)*cos(uT[i].z*26.); } mW.z+=kn*.13;
        mW+=vec3((aZ.z-.5)*1.6,0.,sW*(.5+aZ.y*1.2))*lW; mW.y=mix(mW.y,.06,lW*lW)+.5*sin(lW*3.14)*aZ.z; transformed=mW+dW*(position-aMitte)*step(.001,gW)*(1.-smoothstep(.55,1.,lW));`,
      fk: 'uniform sampler2D uMal,uGes; uniform float uZeit,uG,uB,uWeg,uAuf; uniform vec4 uT[4]; varying vec3 vR,vZ,vNr; varying float vL; float vGl;',
      fc: `float nz=vNr.z; vec2 w2=vec2(.5+sign(nz)*vR.x/${L.breit.toFixed(2)},vR.y/${(L.hoch * 1.06).toFixed(2)}); vec3 st=mix(vec3(.17,.055,.065),vec3(.29,.095,.075),vZ.z); st=mix(st,vec3(.13,.09,.17),step(.8,fract(vZ.z*7.3))); st*=.78+.44*cF(vR.xy*9.+vZ.z*40.); float vor=step(.55,abs(nz)); float frisch=smoothstep(0.,.25,uAuf*1.5-.45-w2.y*.3-.3*cN(w2*8.));
        vec4 gr=texture2D(uMal,w2); float ab=smoothstep(.30,.52,cF(vR.xy*5.5+3.)+.22); vec3 c=mix(st,gr.rgb,gr.a*ab*vor*frisch*(1.-.65*vL));
        vec2 gu=vec2((w2.x-.5)*${(L.breit / 2.62).toFixed(3)}+.5,(vR.y-.18)/${(2.62 * ZH / ZW).toFixed(3)}); gu+=.006*vec2(cN(gu*7.+uB*9.),cN(gu*7.+uB*17.+4.)); if(gu.x>0.&&gu.x<1.&&gu.y>0.&&gu.y<1.){ vec4 ge=texture2D(uGes,vec2((gu.x+uG)/5.,(gu.y+uB)/2.)); c=mix(c,ge.rgb,ge.a*vor*frisch); }
        for(int i=0;i<7;i++){ float k=float(i); float x0=.1+.13*k+.05*cH(vec2(k,3.)); float y0=.30+.5*cH(vec2(k,8.)); float la=(.10+.24*cH(vec2(k,5.)))*min(1.,uZeit*.4); float br=.0055+.004*cH(vec2(k,1.)); float dy=y0-w2.y; float d=abs(w2.x-x0+.003*sin(w2.y*60.+k)); float r=br*(dy>la-.02?1.7:1.); if(dy>0.&&dy<la&&d<r) c=mix(c,(i==0||i==3||i==6)?vec3(1.,.115,.392):(i==2?vec3(1.,.584,.03):vec3(.03,.67,.58)),vor*frisch*.95); }
        for(int i=0;i<4;i++){ vec2 d=vR.xy-uT[i].xy; float wi=atan(d.y,d.x); float r=(.15+.07*cN(vec2(wi*3.+float(i)*9.,2.))+.05*sin(wi*7.+float(i)))*min(1.,uT[i].z*14.); if(uT[i].w>0.&&length(d)<r) c=mix(c,i==1?vec3(1.,.115,.392):i==2?vec3(1.,.584,.03):vec3(.92,.86,.72),vor*.9); }
        diffuseColor.rgb=c; vGl=gr.a*ab*vor*frisch;`,
      fe: `totalEmissiveRadiance+=diffuseColor.rgb*(.10+.34*max(vGl,step(.45,dot(diffuseColor.rgb,vec3(.4)))));float ri=cRiss(vR.xy*2.3+.4*cN(vR.xy*6.)); float br2=smoothstep(.0,.95,uWeg)*.05; float da=smoothstep(.62-uWeg*.55,.7-uWeg*.55,cF(vR.xy*1.4+5.)); float li=da*(1.-smoothstep(br2*.45,br2,ri)); diffuseColor.rgb*=1.-.8*da*(1.-smoothstep(br2,br2*2.2+.001,ri)); totalEmissiveRadiance+=vec3(1.,.46,.07)*li*(1.6+.8*sin(uZeit*3.+vR.x*4.));`,
    });
    if (!mauer || mauer.userData.breit !== L.breit) { mauer = mauerNetz(); mauer.userData.breit = L.breit; } const w = this.w = new THREE.Mesh(mauer, this.m); w.castShadow = w.receiveShadow = true; o.add(w);
    // dahinter der Riss: Gold zwischen den Steinen, nur stellenweise
    this.riss = new THREE.ShaderMaterial({ uniforms: { uAuf: this.U.uAuf, uWeg: this.U.uWeg, uZeit: this.U.uZeit }, vertexShader: 'varying vec3 p; uniform float uAuf; void main(){ p=position; vec3 q=position; q.y*=smoothstep(.2,1.,uAuf); gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }', fragmentShader: RAUSCH + 'varying vec3 p; uniform float uWeg,uZeit; void main(){ float n=cF(p.xy*1.7+vec2(uZeit*.12,-uZeit*.2)); float ad=cRiss(p.xy*2.6+.7*cN(p.xy*3.+uZeit*.3)); float a=smoothstep(.45-.2*uWeg,.75-.2*uWeg,n); float l=(1.-smoothstep(.0,.05+.16*a,ad)); vec3 c=mix(vec3(.03,.014,.075),vec3(.12,.035,.20),n); c=mix(c,vec3(.55,.16,.02),a*.55); c=mix(c,vec3(1.,.55,.12)*1.5,l*(.35+.65*a)); gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    const k = this.k = new THREE.Mesh(new THREE.BoxGeometry(L.breit - 0.16, L.hoch * 0.8, L.dick * 0.55).translate(0, L.hoch * 0.4, 0), this.riss); o.add(k); this.eigen.push(k.geometry); this.stoffe = [this.m, this.riss];
  }
  treffer(p) { const v = this.t4[this.nr = (this.nr + 1) % 4]; _a.set(p.x, p.y, p.z); this.o.updateWorldMatrix(true, false); this.o.worldToLocal(_a); v.set(klemm(_a.x, -B.linie.breit / 2, B.linie.breit / 2), klemm(_a.y, 0.1, B.linie.hoch), 0, _a.z > 0 ? -1 : 1); v.w = _a.z > 0 ? -1 : 1; this.schreck = 0.35; }
  schritt(dt, t, k) {
    const U = this.U, s = klemm(this.b.leben / this.b.max); U.uZeit.value += dt; U.uAuf.value = k.auf; for (const v of this.t4) { v.z += dt; if (v.w && v.z > 0) v.w = Math.abs(v.w) * Math.sign(v.w); }
    const ziel = k.ende ? 0.98 + k.ende * 0.75 : (1 - s) * 0.95; this.sch += (ziel - this.sch) * Math.min(1, dt * (k.ende ? 30 : 7)); U.uWeg.value = this.sch; U.uG.value = k.ende ? 4 : s > 0.6 ? 0 : s > 0.3 ? 1 : s > 0.1 ? 2 : 3; this.schreck = Math.max(0, (this.schreck || 0) - dt);
    U.uB.value = Math.floor(t * (s <= 0.1 || this.schreck > 0 ? 12 : 3.2)) % 2; this.k.visible = !k.ende;
  }
}

// ---------- BUBBLE: Seifenblase, am Rand schillernd, in der Blickmitte frei
export class Blase {
  constructor(b) {
    this.b = b; const R = B.kreis.radius, o = this.o = new THREE.Group(); this.t6 = Array.from({ length: 6 }, () => new THREE.Vector4(0, 1, 0, 99)); this.nr = 0; this.eigen = [];
    const U = this.U = { uZeit: u(0), uT: u(this.t6), uR: u(R), uA: u(1), uS: u(1) };
    const v = RAUSCH + `uniform float uZeit,uR; uniform vec4 uT[6]; varying vec3 vN,vP,vW; varying vec4 vC; void main(){ vec3 n=normalize(position); float w=.022*sin(uZeit*1.7+n.x*4.+n.y*3.)+.016*sin(uZeit*2.3+n.z*6.); for(int i=0;i<6;i++){ float d=acos(clamp(dot(n,uT[i].xyz),-1.,1.)); float t=uT[i].w; w-=.17*exp(-d*d*16.)*exp(-t*5.)*cos(t*16.); w+=.05*sin(d*20.-t*22.)*exp(-t*4.)*exp(-d*2.); } vN=n; vec3 p=position*(1.+w); vP=p; vec4 q=modelMatrix*vec4(p,1.); vW=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; vC=gl_Position; }`;
    const f = RAUSCH + `uniform float uZeit,uR,uA,uS; uniform vec4 uT[6]; varying vec3 vN,vP,vW; varying vec4 vC;
      vec3 schiller(float x){ return .5+.5*cos(6.283*(x+vec3(.0,.33,.62))); }
      void main(){ vec3 V=normalize(cameraPosition-vW); float fr=1.-abs(dot(V,normalize(vN))); float innen=step(length(cameraPosition-(vW-vP)),uR); vec2 s=vC.xy/vC.w; float rand=mix(pow(fr,2.2),smoothstep(.6,1.3,length(s*vec2(1.,.85)))*.42,innen);
        float wi=atan(vN.z,vN.x), ho=vN.y; float film=cF(vec2(wi*1.6+uZeit*.10,ho*3.-uZeit*.16)+cN(vec2(wi*3.,ho*4.+uZeit*.2))); vec3 c=mix(vec3(.10,.72,.92),schiller(film*1.9+ho*.6+fr*.5)*vec3(1.,.9,1.1),.72); c=mix(c,c*c*1.15,.6); float a=rand*(.50+.42*film);
        float z=(wi*1.7+ho*3.2)*7.+uZeit*.5; float st=smoothstep(.72,.9,sin(z*3.)*.5+.5)*smoothstep(.48,.6,cF(vec2(wi*2.6+floor(uZeit*5.)*.37,ho*5.)))*smoothstep(.35,.6,cN(vec2(z*4.,ho*40.))); c=mix(c,vec3(1.,.96,.86),st*.8); a=max(a,st*rand*.75);
        float fuss=1.-smoothstep(.0,.055+.02*sin(wi*9.+uZeit),ho); c=mix(c,vec3(.95,.97,.9),fuss*.7); a=max(a,fuss*.6);
        float gl=smoothstep(.055,.0,abs(length(vec2(mod(wi-.9,6.283)-.5,(ho-.62)*1.4))-.34))*step(.55,ho); a=max(a,gl*.55*(.35+.65*rand)); c=mix(c,vec3(1.),gl*.6);
        c=mix(c,vec3(1.,.35,.45),(1.-uS)*.45*rand);
        for(int i=0;i<6;i++){ float d=acos(clamp(dot(normalize(vN),uT[i].xyz),-1.,1.)),t=uT[i].w; float n=(.10-.035*innen)+.05*cN(vP.xz*6.+float(i)*8.)+.03*sin(atan(vP.y,vP.x)*9.+float(i)); float fl=step(d,n)*(1.-smoothstep(.5,1.6,t)); vec3 fc=i==0||i==3?vec3(1.,.115,.392):i==1||i==4?vec3(1.,.584,.03):vec3(.03,.67,.58); c=mix(c,fc,fl); a=max(a,fl*.8); float ri=smoothstep(.03,.0,abs(d-t*1.6))*exp(-t*3.5); a=max(a,ri*.7); c=mix(c,vec3(1.),ri*.7); }
        gl_FragColor=vec4(c*1.2,a*uA);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`;
    this.m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: v, fragmentShader: f, transparent: true, depthWrite: false, side: THREE.DoubleSide }); const g = new THREE.SphereGeometry(R, 48, 20, 0, 6.2832, 0, Math.PI / 2); this.k = new THREE.Mesh(g, this.m); this.k.renderOrder = 5; o.add(this.k); this.eigen.push(g);
    const sg = sternNetz(0.09, 0.04, 0.02, 3, 30); this.sm = new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true }); this.sterne = new THREE.InstancedMesh(sg, this.sm, 14); this.sterne.frustumCulled = false; o.add(this.sterne); this.eigen.push(sg); this.stoffe = [this.m, this.sm];
  }
  treffer(p) { const v = this.t6[this.nr = (this.nr + 1) % 6]; _a.set(p.x - this.b.x, Math.max(0.05, p.y - this.b.y), p.z - this.b.z).normalize(); v.set(_a.x, _a.y, _a.z, 0); }
  schritt(dt, t, k) {
    const U = this.U; U.uZeit.value += dt; for (const v of this.t6) v.w += dt; U.uS.value = klemm(this.b.leben / this.b.max); U.uA.value = k.knapp * (1 - k.ende); const s = Math.max(0.03, feder(k.auf)) * (1 + 0.18 * k.ende); this.k.scale.set(s, s * (1 + 0.15 * Math.sin(k.auf * Math.PI)), s);
    for (let i = 0; i < 14; i++) { const w = i * 2.4 + t * (0.12 + 0.02 * (i % 3)), h = 0.35 + (i * 0.37 % 1) * 2.4 + 0.12 * Math.sin(t * 1.3 + i), r = Math.sqrt(Math.max(0.2, B.kreis.radius ** 2 - h * h)) * 0.96 * s; this.sterne.setMatrixAt(i, _m.compose(_a.set(Math.cos(w) * r, h * s, Math.sin(w) * r), _q.setFromEuler(new THREE.Euler(0, -w + Math.PI / 2, t * 0.8 + i)), _s.setScalar((0.6 + (i % 4) * 0.25) * k.auf * (1 - k.ende)))); } this.sterne.instanceMatrix.needsUpdate = true; this.sm.opacity = 0.9;
  }
}

// ---------- BOUNCE: gezeichnetes Trampolin mit Tuch, Rahmen, Federn und drei hüpfenden Pfeilen
const dreiEck = (r, w0 = -Math.PI / 2) => [0, 1, 2].map((i) => [Math.cos(w0 + i * 2.0944) * r, Math.sin(w0 + i * 2.0944) * r]);
function rundEck(r, rund, n = 10) { const E = dreiEck(r - rund), P = []; for (let i = 0; i < 3; i++) for (let j = 0; j <= n; j++) { const a = -Math.PI / 2 + i * 2.0944 + (j / n - 0.5) * 2.0944; P.push([E[i][0] + Math.cos(a) * rund, E[i][1] + Math.sin(a) * rund]); } return P; }
const tuchBild = () => tex('tuch', () => { const [c, x] = leinwand(512, 512); saat = 71; x.fillStyle = '#f2b51d'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 60; i++) zug(x, [[zf() * 512, zf() * 512], [zf() * 512, zf() * 512]], i % 2 ? '#ffd45a' : '#e89c12', 5 + zf() * 12, { borsten: 0.7 }); for (let i = 0; i < 16; i++) zug(x, [[110 + i * 19, 400], [84 + i * 19, 452]], '#b8660c', 6); const E = rundEck(196, 60).map(([a, b]) => [256 + a, 256 + b]); zug(x, E, F.tinte, 15, { zu: true, borsten: 0.15 }); zug(x, E.map(([a, b]) => [256 + (a - 256) * 0.86, 256 + (b - 256) * 0.86]), F.creme, 7, { zu: true }); return textur(c); });
function pfeilNetz() { const s = new THREE.Shape(); [[0, 0.3], [0.27, 0.03], [0.17, -0.06], [0.085, 0.03], [0.09, -0.24], [-0.085, -0.22], [-0.075, 0.03], [-0.18, -0.07], [-0.27, 0.02]].forEach(([a, b], i) => s[i ? 'lineTo' : 'moveTo'](a, b)); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.022, bevelSegments: 2 }); g.translate(0, 0, -0.03); return g; }
export class Trampolin {
  constructor(b) {
    this.b = b; const o = this.o = new THREE.Group(), R = 1.24, H = this.H = 0.34; this.feder = 9; this.eigen = []; this.stoffe = [];
    const mesh = (g, m, wohin = o) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; wohin.add(x); if (!this.eigen.includes(g)) this.eigen.push(g); if (!this.stoffe.includes(m)) this.stoffe.push(m); return x; };
    const E = rundEck(R, 0.34), form = new THREE.Shape(E.map(([a, c]) => new THREE.Vector2(a * 0.96, c * 0.96))); const flach = [], uv = [], ix = [], n = E.length, ring = 7; for (let r = 0; r <= ring; r++) for (let i = 0; i < n; i++) { const q = r / ring * 0.95; flach.push(E[i][0] * q, 0, E[i][1] * q); uv.push(0.5 + E[i][0] * q / 3.0, 0.5 - E[i][1] * q / 3.0); if (r) { const a = (r - 1) * n + i, c = (r - 1) * n + (i + 1) % n; ix.push(a, a + n, c, c, a + n, c + n); } }
    for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]]; const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(flach, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); tg.setIndex(ix); tg.computeVertexNormals(); void form;
    this.U = { uD: u(0) }; this.tuch = mesh(tg, stoff('tuch', this.U, { map: tuchBild(), side: THREE.DoubleSide, roughness: 0.75, v: 'uniform float uD;', vn: `float lT=length(position.xz)/${(R * 0.62).toFixed(2)}; objectNormal=normalize(objectNormal+vec3(position.x,0.,position.z)*uD*1.6);`, vp: 'transformed.y+=uD*max(0.,1.-lT*lT);', fe: 'totalEmissiveRadiance+=diffuseColor.rgb*.42;' })); this.tuch.position.y = H;
    const rohr = (P, r, seg, rad = 8, zu = true) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, zu, 'catmullrom', 0.4), seg, r, rad, zu), kranz = E.map(([a, c], i) => V(a, 0.012 * Math.sin(i * 2.3), c));
    const rahmen = new THREE.MeshStandardMaterial({ color: '#2b2650', roughness: 0.6, metalness: 0.15 }), kreide_ = new THREE.MeshStandardMaterial({ color: F.creme, roughness: 0.95 }), feder_ = new THREE.MeshStandardMaterial({ color: F.pink, roughness: 0.45, metalness: 0.2 });
    mesh(rohr(kranz, 0.075, 66), rahmen).position.y = H; mesh(rohr(kranz.map((p) => p.clone().multiplyScalar(1.0)), 0.026, 66, 6), kreide_).position.y = H + 0.07;
    this.beine = dreiEck(R * 0.84).map(([a, c]) => { const P = Array.from({ length: 34 }, (_, i) => { const w = i / 33 * 6.283 * 4; return V(Math.cos(w) * 0.105, i / 33 * H, Math.sin(w) * 0.105); }), x = mesh(this.fg || (this.fg = rohr(P, 0.022, 70, 6, false)), feder_); x.position.set(a, 0, c); const f = mesh(this.zg || (this.zg = new THREE.CylinderGeometry(0.14, 0.17, 0.05, 12)), rahmen); f.position.set(a, 0.025, c); return x; });
    const pg = pfeilNetz(), pm = new THREE.MeshStandardMaterial({ color: '#ffb81c', roughness: 0.5, emissive: '#ffb21a', emissiveIntensity: 0.6 }), pk = KONTUR(0.042); this.pfeile = [0, 1, 2].map(() => { const g = new THREE.Group(); mesh(pg, pm, g).castShadow = false; mesh(pg, pk, g).castShadow = false; o.add(g); return g; });
    // Absprung: gelber Wirbel und Bewegungslinien
    const W = Array.from({ length: 60 }, (_, i) => { const q = i / 59, w = q * 11; return V(Math.cos(w) * (0.5 + 0.5 * q), q * 2.6, Math.sin(w) * (0.5 + 0.5 * q)); }); this.wm = new THREE.ShaderMaterial({ uniforms: { uT: u(1) }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: RAUSCH + 'uniform float uT; varying vec2 vU; void main(){ float k=uT*1.5; float a=smoothstep(k-.5,k-.05,vU.x)*(1.-smoothstep(k-.04,k,vU.x)); a*=step(.32,cN(vec2(vU.x*70.,vU.y*8.))); gl_FragColor=vec4(mix(vec3(1.,.55,.03),vec3(1.,.93,.55),vU.x),a);\n#include <colorspace_fragment>\n}' });
    this.wirbel = new THREE.Mesh(rohr(W, 0.07, 90, 5, false), this.wm); this.wirbel.visible = false; o.add(this.wirbel); this.eigen.push(this.wirbel.geometry); this.lm = new THREE.MeshBasicMaterial({ color: F.creme, transparent: true, depthWrite: false }); const lg = new THREE.ConeGeometry(0.022, 1, 4); this.linien = new THREE.InstancedMesh(lg, this.lm, 14); this.linien.frustumCulled = false; this.linien.visible = false; o.add(this.linien); this.eigen.push(lg); this.stoffe.push(this.wm, this.lm);
  }
  ab() { this.feder = 0; } treffer() {}
  schritt(dt, t, k) {
    const f = (this.feder += dt), s = Math.max(0.02, feder(k.auf)) * (1 - k.ende); this.o.scale.set(s, s * (1 + 0.5 * Math.sin(k.auf * Math.PI)), s); this.U.uD.value = f < 2 ? -0.30 * Math.exp(-f * 3.2) * Math.cos(f * 17) : -0.03 - 0.02 * Math.sin(t * 2.4); for (const x of this.beine) x.scale.y = 1 + (f < 2 ? 0.16 * Math.exp(-f * 4) * Math.cos(f * 17) : 0);
    this.pfeile.forEach((g, i) => { const da = i < this.b.uebrig || f < 0.5, q = (t * 1.15 + i / 3) % 1, h = q < 0.55 ? Math.sin(q / 0.55 * Math.PI) : 0, w = this.b.gier + (i - 1) * 0; g.visible = da; g.position.set(Math.cos(w) * (i - 1) * 0.56, this.H + 0.5 + h * 0.38 + (f < 0.6 ? f * 4 : 0), -Math.sin(w) * (i - 1) * 0.56); g.rotation.set(0, w, 0); g.scale.set(1 - h * 0.08, 1 + h * 0.2, 1).multiplyScalar(f < 0.6 ? 1 - f : 0.8); });
    const an = f < 0.6; this.wirbel.visible = this.linien.visible = an; if (an) { const q = f / 0.6; this.wm.uniforms.uT.value = q; this.wirbel.rotation.y = -q * 3; for (let i = 0; i < 14; i++) { const w = i * 0.4488 + (i % 2) * 0.2, r = 0.9 + (i % 3) * 0.2; this.linien.setMatrixAt(i, _m.compose(_a.set(Math.cos(w) * r, 0.4 + q * (2 + (i % 4) * 0.5), Math.sin(w) * r), _q.identity(), _s.set(1, (0.6 + (i % 3) * 0.4) * Math.sin(q * 3.14), 1))); } this.linien.instanceMatrix.needsUpdate = true; this.lm.opacity = 1 - q; }
  }
}

// ---------- POP: ein kleines Sternmonster
function sternNetz(R, r, dick, ringe = 9, seg = 80) {
  const P = [], N = ringe * seg, ix = [], rad = (w) => { const q = Math.abs(((w / 1.25664) % 1 + 1) % 1 - 0.5) * 2; return r + (R - r) * Math.pow(q, 1.35) * (1 - 0.1 * Math.pow(q, 8)); }; void N;
  for (const s of [1, -1]) for (let i = 0; i <= ringe; i++) for (let j = 0; j < seg; j++) { const w = Math.PI / 2 + 0.62832 + j / seg * 6.28319, q = i / ringe, l = rad(w - Math.PI / 2) * q; P.push(Math.cos(w) * l, Math.sin(w) * l, s * dick * Math.pow(Math.max(0, 1 - q ** 2.2), 0.55) * (0.55 + 0.45 * (1 - q))); }
  for (let s = 0; s < 2; s++) for (let i = 0; i < ringe; i++) for (let j = 0; j < seg; j++) { const o = s * (ringe + 1) * seg, a = o + i * seg + j, b = o + i * seg + (j + 1) % seg; if (s) ix.push(a, b, a + seg, b, b + seg, a + seg); else ix.push(a, a + seg, b, b, a + seg, b + seg); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); const A = g.attributes.normal; for (let i = 0; i < A.count; i++) { const k = Math.floor(i / seg), s = k > ringe ? -1 : 1, e = 1 - Math.min(1, (k % (ringe + 1)) / 3); _a.fromBufferAttribute(A, i).lerp(_b.set(0, 0, s), e).normalize(); A.setXYZ(i, _a.x, _a.y, _a.z); } return g;
}
const grins = () => tex('grins', () => { const [c, x] = leinwand(1024, 512); for (let z = 0; z < 2; z++) { x.save(); x.beginPath(); x.rect(z * 512, 0, 512, 512); x.clip(); x.translate(z * 512, 0); saat = 27 + z * 9; for (let i = 0; i < 26; i++) zug(x, [[60 + i * 16, 360 + zz(20)], [30 + i * 16, 440 + zz(20)]], '#c8307a', 7); for (const [a, b] of [[120, 150], [400, 170], [256, 90], [380, 400]]) flaeche(x, kreis(a, b, 10 + zf() * 12, 8 + zf() * 9), '#ff96c6', 2);
  const O = z ? [[176, 280], [214, 274], [256, 278], [298, 272], [340, 276]] : [[158, 262], [204, 282], [254, 290], [308, 280], [362, 244]], U = z ? [[176, 318], [214, 326], [256, 320], [298, 328], [340, 314]] : [[176, 300], [214, 336], [258, 348], [306, 330], [352, 282]], R = [...O, ...[...U].reverse()]; x.lineJoin = 'round'; x.strokeStyle = F.tinte; x.lineWidth = 20; x.beginPath(); R.forEach((p) => x.lineTo(...p)); x.closePath(); x.stroke(); flaeche(x, R, '#4a0f35'); for (let i = 0; i < 4; i++) { flaeche(x, [O[i], O[i + 1], [(O[i][0] + O[i + 1][0]) / 2, (O[i][1] * 0.35 + U[i][1] * 0.65)]], F.creme, 1); if (z) flaeche(x, [U[i], U[i + 1], [(O[i][0] + O[i + 1][0]) / 2, (U[i][1] * 0.35 + O[i][1] * 0.65)]], F.creme, 1); } x.restore(); } return textur(c); });
let sternG = null;
const fallenKreis = () => tex('fallenkreis', () => { const [c, x] = leinwand(512, 512); saat = 47; for (let i = 0; i < 14; i++) zug(x, kreis(256, 256, 240, 240, i * 0.4488, i * 0.4488 + 0.3, 6), '#fff', 13, { borsten: 0.6 }); return textur(c); });
export class Monster {
  constructor(b) {
    this.b = b; const o = this.o = new THREE.Group(), g = this.g = new THREE.Group(); o.add(g); sternG = sternG || sternNetz(0.62, 0.35, 0.27); this.eigen = []; this.angst = 0; this.dicke = 0;
    const U = this.U = { uZeit: u(b.id), uAn: u(0), uMund: u(0), uW: u(0) }, v = 'uniform float uZeit,uAn; varying vec3 vR,vNr;', vp = 'vR=position; vNr=normal; float lS=length(position.xy); float wS=atan(position.y,position.x); float hS=smoothstep(.3,.62,lS); transformed.xy+=vec2(-sin(wS),cos(wS))*sin(uZeit*5.+floor(wS*.8)*2.)*.07*hS; transformed.z+=sin(uZeit*4.+wS*2.)*.05*hS; transformed*=1.+uAn*.42; transformed.z*=1.+uAn*.7;';
    this.m = stoff('stern', U, { v, vp, color: F.pink, roughness: 0.55, fk: 'uniform sampler2D uGr; uniform float uMund,uW,uZeit; varying vec3 vR,vNr;', fc: 'vec2 gS=vR.xy/1.36+.5; vec4 mS=texture2D(uGr,vec2((clamp(gS.x,.01,.99)+uMund)*.5,gS.y)); float kS=length(vR.xy); vec3 cS=mix(vec3(1.,.07,.33),vec3(1.,.17,.43),smoothstep(.0,.5,cF(vR.xy*5.)+vR.y)); cS*=1.-.35*smoothstep(.25,.62,kS)*step(.5,fract((vR.x+vR.y)*13.)); if(vNr.z>0.) cS=mix(cS,mS.rgb,mS.a); diffuseColor.rgb=mix(cS,vec3(1.,.9,.75),uW);', fe: 'totalEmissiveRadiance+=diffuseColor.rgb*(.34+uW*1.2);' }); U.uGr = u(grins());
    const k = stoff('sternkontur', U, { v, vp: vp + ' transformed+=normal*.028;', color: F.tinte, side: THREE.BackSide, roughness: 1 }); for (const m of [this.m, k]) { const x = new THREE.Mesh(sternG, m); x.castShadow = m === this.m; g.add(x); }
    const weiss = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.25 }), schwarz = new THREE.MeshStandardMaterial({ color: F.tinte, roughness: 0.2 }), kg = new THREE.SphereGeometry(1, 16, 12); this.eigen.push(kg);
    this.augen = [[-0.13, 0.12, 0.125], [0.14, 0.15, 0.082]].map(([x, y, r]) => { const a = new THREE.Group(); a.position.set(x, y, 0.2); const mk = (m, s, z) => { const q = new THREE.Mesh(kg, m); q.scale.setScalar(s); q.position.z = z; a.add(q); return q; }; mk(schwarz, r * 1.18, -r * 0.42); mk(weiss, r, 0); const p = mk(schwarz, r * 0.48, r * 0.62); const l = mk(weiss, r * 0.14, r * 1.02); a.r = r; a.p = p; a.l = l; g.add(a); return a; });
    // Kreidekreis: so weit reicht die Explosion
    const sg = new THREE.PlaneGeometry(B.stern.radius * 2, B.stern.radius * 2).rotateX(-Math.PI / 2); this.eigen.push(sg); this.kreis = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: fallenKreis(), color: F.pink, transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); this.kreis.position.y = 0.03; o.add(this.kreis);
    this.stoffe = [this.m, k, weiss, schwarz, this.kreis.material];
  }
  treffer() {}
  // k: + naehe 0..1 (Gegner kommt), zuender 0..1 (bläht sich auf), schau {x,y,z}
  schritt(dt, t, k) {
    const b = this.b, U = this.U, scharf = b.alter > 0.25; this.angst += ((k.naehe || 0) - this.angst) * Math.min(1, dt * 8); this.dicke += ((k.zuender || 0) - this.dicke) * Math.min(1, dt * 24); U.uZeit.value += dt * (1 + this.angst * 5); U.uAn.value = this.dicke; U.uMund.value = this.angst > 0.35 || this.dicke > 0.1 ? 1 : 0; U.uW.value = this.dicke * (0.35 + 0.35 * Math.sin(t * 60));
    const q = (t * 1.5 + b.id * 0.37) % 1, hoch = scharf ? Math.max(0, Math.sin(q * 6.283)) : 0, platt = scharf ? Math.max(0, -Math.sin(q * 6.283)) * 0.12 : 0.18, z = this.angst * 0.035 + this.dicke * 0.03, s = Math.max(0.02, feder(k.auf)) * (1 - k.ende) * (scharf ? 1 : 0.82);
    this.g.position.set((Math.random() - 0.5) * z, 0.56 + hoch * 0.22 * (1 - this.angst) - platt * 0.5, (Math.random() - 0.5) * z); this.g.scale.set(s * (1 + platt), s * (1 - platt + hoch * 0.08), s * (1 + platt)); if (k.schau) { _a.set(k.schau.x, 0, k.schau.z); this.o.getWorldQuaternion(_q); _b.set(b.x, 0, b.z); const w = Math.atan2(_a.x - _b.x, _a.z - _b.z); this.o.rotation.y = k.fest ? this.o.rotation.y : w; } this.g.rotation.z = 0.08 * Math.sin(t * 3 + b.id);
    this.kreis.material.opacity = scharf && !k.ende ? 0.45 + 0.45 * this.angst * (0.5 + 0.5 * Math.sin(t * 18)) : 0; this.kreis.scale.setScalar(scharf ? 1 - 0.5 * Math.exp(-(b.alter - 0.25) * 9) : 0.5);
    const lid = (t * 0.31 + b.id * 0.2) % 1 > 0.96 ? 0.12 : 1; for (const a of this.augen) { const w = 1 + 0.35 * this.angst + 0.25 * this.dicke; a.scale.set(w, w * lid, w); const p = 1 - 0.45 * this.angst; a.p.scale.setScalar(a.r * 0.48 * p); a.p.position.z = a.r * (1.1 - 0.48 * p); a.p.position.x = a.l.position.x = Math.sin(t * (1.1 + this.angst * 14)) * a.r * 0.28; a.p.position.y = Math.cos(t * 0.8) * a.r * 0.15; a.l.position.y = a.p.position.y + a.r * 0.2; a.position.z = 0.2 + this.dicke * 0.2; }
  }
}

// ---------- SHIFT: ein einziger breiter Pinselstrich über die Straße
const PUNKTE = 72;
export class Pinselspur {
  constructor(dauer, breit = 0.82) {
    this.dauer = dauer; this.P = []; this.lang = 0; const g = this.g = new THREE.BufferGeometry(), n = PUNKTE * 5; this.pos = new Float32Array(n * 3); this.s = new Float32Array(n * 3); this.breit = breit; const ix = []; for (let i = 0; i < PUNKTE - 1; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; ix.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); const N = new Float32Array(n * 3); for (let i = 0; i < n; i++) N[i * 3 + 1] = 1; g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aS', new THREE.BufferAttribute(this.s, 3)); g.setIndex(ix); g.setDrawRange(0, 0);
    this.U = { uEnde: u(0), uKopf: u(0), uZeit: u(0) }; this.stoffe = [this.m = stoff('spur', this.U, { transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, roughness: 0.4, v: 'attribute vec3 aS; varying vec3 vS;', vp: 'vS=aS;', fk: 'uniform float uEnde,uKopf,uZeit; varying vec3 vS;',
      fc: `float l=vS.x, q=vS.y, al=vS.z; float ausS=smoothstep(0.,.55,l)*smoothstep(0.,.35,uEnde-l+.12); float bo=cN(vec2(l*1.3,q*26.))*.6+cN(vec2(l*3.6,q*58.))*.4; float kant=.74+.10*sin(l*1.9)+.16*cN(vec2(l*3.2,q>0.?4.:9.))+.10*cN(vec2(l*11.,q>0.?14.:19.)); kant*=mix(.35,1.,ausS); float a=1.-smoothstep(kant-.05,kant+.02,abs(q)); a*=smoothstep(.02,.16,bo-(abs(q)*.22+(1.-ausS)*.42));
        vec3 c=mix(vec3(.012,.40,.36),vec3(.04,.70,.61),bo); c=mix(c,vec3(.55,.95,.86),smoothstep(.72,.8,bo)*.55);
        float p1=abs(q-(.52+.12*sin(l*1.5)))-(.075+.05*cN(vec2(l*2.,3.))), p2=abs(q-(-.60+.10*sin(l*1.1+2.)))-(.045+.04*cN(vec2(l*2.4,8.))); float ro=smoothstep(.02,-.01,min(p1,p2))*smoothstep(.28,.42,bo+.1); c=mix(c,vec3(1.,.12,.40)*(.8+.35*bo),ro); a=max(a*step(abs(q),1.),ro*ausS);
        float zz=mod(l,2.1)-1.05; float mq=q-.1*sin(floor(l/2.1)*3.); float wo=.02*(cN(vec2(l*14.,q*14.))-.5); float sp=abs(zz+abs(mq)*.75-.18+wo)-.045; float sc=max(abs(mq+wo)-.045,abs(zz+.12)-.32); float pf=1.-smoothstep(-.004,.014,min(max(sp,abs(mq)-.27),sc)); c=mix(c,vec3(.95,.90,.76),pf*step(.3,bo+.15)*ausS);
        float tr=smoothstep(.3,1.,al); float lo=.25+cF(vec2(l*3.,q*5.))*.55+bo*.3; a*=1.-smoothstep(lo-.14,lo+.02,tr*1.12); c=mix(c,c*.72+.06,smoothstep(0.,.5,al)); diffuseColor=vec4(c,a*.96); if(a<.02) discard;`, fe: 'totalEmissiveRadiance+=diffuseColor.rgb*.10*(1.-smoothstep(0.,.4,vS.z));' })];
    this.o = new THREE.Mesh(g, this.m); this.o.frustumCulled = false; this.o.receiveShadow = true; this.o.renderOrder = 1;
  }
  get voll() { return this.P.length >= PUNKTE; }
  punkt(x, y, z) { const L = this.P[this.P.length - 1]; if (L) { const d = Math.hypot(x - L.x, z - L.z); if (d < 0.16 || this.P.length >= PUNKTE) return; this.lang += d; } this.P.push({ x, y: y + 0.025, z, l: this.lang, t: 0 }); this.neu = true; }
  schritt(dt) {
    const P = this.P, n = P.length; this.U.uEnde.value = this.lang; let lebt = false; for (const p of P) { p.t += dt; if (p.t < this.dauer) lebt = true; } if (n < 2) return lebt || !n;
    for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], p = P[i], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l, sw = 0.17 * Math.sin(p.l * 1.25) * Math.min(1, p.l); for (let j = 0; j < 5; j++) { const q = (j / 2 - 1), k = (i * 5 + j) * 3, w = q * this.breit + sw; this.pos[k] = p.x + nx * w; this.pos[k + 1] = p.y; this.pos[k + 2] = p.z + nz * w; this.s[k] = p.l; this.s[k + 1] = q; this.s[k + 2] = Math.min(1, p.t / this.dauer); } }
    this.g.attributes.aS.needsUpdate = true; if (this.neu) { this.neu = false; this.g.attributes.position.needsUpdate = true; this.g.setDrawRange(0, (n - 1) * 24); } return lebt;
  }
  frei() { this.g.dispose(); this.m.dispose(); }
}

// ---------- Der Strich fliegt aus der Luft in die Welt
export class Wurf {
  constructor() { this.L = []; }
  // bild: Canvas mit dem Strich; von/nach: Weltpunkte; breit: Größe in der Luft (m)
  start(welt, bild, kamera, von, nach, breit, gross, flach) { const [c, x] = leinwand(320, 320); x.drawImage(bild, 0, 0, 320, 320); const t = textur(c), m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); o.renderOrder = 7; o.quaternion.copy(kamera.quaternion); welt.add(o); const q1 = new THREE.Quaternion(); if (flach) { const e = new THREE.Euler().setFromQuaternion(kamera.quaternion, 'YXZ'); q1.setFromEuler(new THREE.Euler(-Math.PI / 2, e.y, 0, 'YXZ')); } else q1.copy(kamera.quaternion); this.L.push({ o, m, t: 0, a: von.clone(), z: nach.clone(), q0: kamera.quaternion.clone(), q1, breit, gross }); }
  schritt(dt, staub) { for (let i = this.L.length - 1; i >= 0; i--) { const w = this.L[i], f = klemm((w.t += dt) / 0.2), e = f * f; w.o.position.lerpVectors(w.a, w.z, e); w.o.position.y += Math.sin(e * Math.PI) * 0.35; w.o.quaternion.slerpQuaternions(w.q0, w.q1, e); w.o.rotateZ(f * f * 0.6); w.o.scale.setScalar(w.breit + (w.gross - w.breit) * e); w.m.opacity = f > 0.85 ? (1 - f) / 0.15 : 1; if (staub) staub(w.o.position); if (f >= 1) { this._weg(w); this.L.splice(i, 1); } } }
  _weg(w) { w.o.parent && w.o.parent.remove(w.o); w.o.geometry.dispose(); w.m.map.dispose(); w.m.dispose(); }
  leeren() { this.L.forEach((w) => this._weg(w)); this.L = []; }
}

// ---------- Comic-Knall mit Schriftzug
const KN = { POP: ['POP!', F.pink, F.gelb], BLOP: ['BLOP!', F.tuerkis, F.creme], CRACK: ['CRACK!', F.gelb, F.creme], POW: ['POW!', F.tuerkis, F.gelb], BAM: ['BAM!', F.gelb, F.pink], SLURP: ['SLURP!', F.tuerkis, F.gelb], SMASH: ['SMASH!', F.pink, F.creme], CRUNCH: ['CRUNCH!', F.tuerkis, F.pink], FLICK: ['FLICK!', F.gelb, F.creme] };
const knallBild = (art) => tex('knall' + art, () => {
  const [c, x] = leinwand(640, 512), [text, f1, f2] = KN[art]; saat = 61; const Z = (r, n, v) => Array.from({ length: n * 2 }, (_, i) => { const a = i / n * Math.PI + 0.2, q = (i % 2 ? r * 0.66 : r * (0.92 + v * zf())); return [320 + Math.cos(a) * q * 1.22, 256 + Math.sin(a) * q]; }), A = Z(232, 13, 0.14); x.lineJoin = 'round'; x.strokeStyle = F.tinte; x.lineWidth = 22; x.beginPath(); A.forEach((p) => x.lineTo(...p)); x.closePath(); x.stroke(); flaeche(x, A, f1);
  x.save(); x.beginPath(); A.forEach((p) => x.lineTo(...p)); x.clip(); x.fillStyle = F.tinte; x.globalAlpha = 0.28; for (let i = 0; i < 40; i++) for (let j = 0; j < 32; j++) { const a = i * 17 + (j % 2) * 8, b = j * 17, r = klemm((Math.hypot((a - 320) / 1.2, b - 256) - 110) / 26, 0, 6); if (r > 0.4) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } } x.restore(); flaeche(x, Z(168, 13, 0.1), f2);
  x.translate(320, 262); x.rotate(-0.1); x.font = `italic 900 ${text.length > 5 ? 132 : 168}px "Barlow Condensed", Impact, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = F.tinte; x.lineWidth = 34; x.strokeText(text, 0, 0); x.lineWidth = 6; x.fillStyle = f2 === F.gelb ? F.creme : F.gelb; x.fillText(text, 0, 0); return textur(c);
});
export class Knall {
  constructor(welt) { this.S = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: null, transparent: true, depthWrite: false, depthTest: true, toneMapped: false })); s.visible = false; s.t = 9; s.renderOrder = 9; welt.add(s); return s; }); }
  los(art, x, y, z, g) { const s = this.S.reduce((a, b) => (b.t > a.t ? b : a)); s.material.map = knallBild(art); s.material.needsUpdate = true; s.t = 0; s.g = g; s.position.set(x, y, z); s.visible = true; s.w = zz(0.2); }
  schritt(dt) { for (const s of this.S) { if (!s.visible) continue; const f = (s.t += dt) / 0.75; if (f >= 1) { s.visible = false; continue; } const p = f < 0.18 ? feder(f / 0.18) * 1.12 : 1.12 - Math.min(0.12, (f - 0.18)); s.scale.set(s.g * 1.25 * p, s.g * p, 1); s.material.rotation = s.w + Math.sin(f * 30) * 0.03 * (1 - f); s.material.opacity = f > 0.7 ? (1 - f) / 0.3 : 1; } }
  leeren() { for (const s of this.S) { s.visible = false; s.t = 9; } }
}
export const KUNST = { linie: Wand, kreis: Blase, dreieck: Trampolin, stern: Monster };
export function vorladen() { graffiti(); gesichter(); tuchBild(); grins(); for (const k in KN) knallBild(k); }
void OBEN; void aufbau;
