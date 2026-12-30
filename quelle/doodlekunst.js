// Gemaltes rund um Doodle: Zeichnung auf dem Asphalt, Wandgraffiti, Flügel aus Farbspritzern, Schatten, Comic-Zeichen.
import * as THREE from 'three';
import { F, zug } from './chalkkunst.js';

const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
let saat = 5; const zf = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; }, zz = (a) => (zf() - 0.5) * 2 * a;
function leinwand(b, h = b) { const c = document.createElement('canvas'); c.width = b; c.height = h; const x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round'; return [c, x]; }
const textur = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, TX = {}, tex = (n, tu) => TX[n] || (TX[n] = tu());
const kreis = (cx, cy, rx, ry = rx, n = 18) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const rund = (x, P, farbe, w = 0) => { x.fillStyle = farbe; x.beginPath(); const n = P.length, m = (i) => [(P[i % n][0] + P[(i + 1) % n][0]) / 2 + zz(w), (P[i % n][1] + P[(i + 1) % n][1]) / 2 + zz(w)]; x.moveTo(...m(0)); for (let i = 1; i <= n; i++) x.quadraticCurveTo(...P[i % n], ...m(i)); x.closePath(); x.fill(); };
const eckig = (x, P, farbe) => { x.fillStyle = farbe; x.beginPath(); P.forEach((p) => x.lineTo(...p)); x.closePath(); x.fill(); };

// ---------- Doodle flach: 512 x 512. art: linie | auf | zu | wink1 | wink2
const KOPF = [[96, 206], [112, 122], [190, 92], [300, 84], [392, 108], [428, 196], [424, 290], [362, 392], [262, 424], [160, 394], [98, 300]];
function male(x, art) {
  const L = art === 'linie', T = F.tinte, linie = L ? F.creme : T, zu = art === 'zu', wink = art === 'wink1' ? 0 : art === 'wink2' ? 1 : -1, dick = L ? 9 : 11, f = (P, c, w = 3) => { if (!L) { x.save(); x.translate(zz(6), zz(6)); rund(x, P, c, w); x.restore(); } }, s = (P, d = dick, zu_ = false, c = linie) => zug(x, P, c, d, { zu: zu_, borsten: 0.5 });
  const arm = (A, H, w) => { if (!L) { zug(x, A, T, 58, { borsten: 0 }); zug(x, A, F.pink, 42); } else { s(A.map(([a, b]) => [a - 16, b])); s(A.map(([a, b]) => [a + 16, b + 4])); } const [hx, hy] = H; if (!L) rund(x, kreis(hx, hy, 40, 36), T); for (const a of [-0.55, 0, 0.55, 1.5]) { const e = [hx + Math.cos(w + a) * 62, hy + Math.sin(w + a) * 62], m = [hx + Math.cos(w + a) * 26, hy + Math.sin(w + a) * 26]; if (L) s([m, e, [e[0] + 5, e[1] - 8], [m[0] + 12, m[1] - 5]], 7); else { zug(x, [m, e], T, 40, { borsten: 0 }); zug(x, [m, e], F.tuerkis, 25); } } if (!L) rund(x, kreis(hx, hy, 31, 28), F.tuerkis, 2); else s(kreis(hx, hy, 32, 28), 7, true); };
  for (const [cx, g, c] of [[196, 1, F.gelb], [330, 1.06, F.tuerkis]]) { const P = [[cx - 46 * g, 490], [cx - 52 * g, 448], [cx - 10, 420], [cx + 30, 428], [cx + 52 * g, 466], [cx + 44 * g, 494]]; if (!L) { rund(x, P.map(([a, b]) => [cx + (a - cx) * 1.2, 462 + (b - 462) * 1.3]), T); rund(x, P, c, 2); zug(x, [[cx - 48, 488], [cx + 46, 490]], F.creme, 12); } else s(P, 8, true); }
  arm([[112, 262], [66, 318], [52, 372]], [50, 396], 1.7); if (wink < 0) arm([[416, 250], [462, 312], [470, 366]], [466, 392], 1.4); else arm([[414, 238], [462, 178], [464 + wink * 22, 112]], [462 + wink * 26, 92], -1.5 + wink * 0.4);
  if (!L) rund(x, KOPF.map(([a, b]) => [262 + (a - 262) * 1.05, 256 + (b - 256) * 1.06]), T); f(KOPF, F.pink); if (!L) { x.save(); x.globalAlpha = 0.5; for (let i = 0; i < 26; i++) { const a = 120 + zf() * 250, b = 120 + zf() * 240; zug(x, [[a, b], [a + 46, b - 34]], i % 2 ? '#ff8fc4' : '#d43b80', 9); } x.restore(); f([[196, 356], [262, 340], [330, 352], [322, 404], [262, 418], [204, 400]], '#ff9dcb'); } else { s(KOPF, 10, true); s(KOPF.map(([a, b]) => [a + zz(9), b + zz(9)]), 4, true); }
  const auge = (cx, cy, r, iris) => { if (zu) { s([[cx - r, cy], [cx, cy + r * 0.4], [cx + r, cy - 4]], 13); return; } if (L) { s(kreis(cx, cy, r, r * 0.9), 8, true); return; } rund(x, kreis(cx, cy, r + 10, r * 0.95 + 9), T, 2); rund(x, kreis(cx, cy, r, r * 0.92), F.creme, 2); rund(x, kreis(cx + 5, cy + 6, r * 0.55), iris); rund(x, kreis(cx + 5, cy + 6, r * 0.36), T); rund(x, kreis(cx - 3, cy - 3, r * 0.13), '#fff'); };
  auge(188, 192, 37, F.gelb); auge(330, 178, 54, F.tuerkis); s([[136, 146], [190, 140], [230, 164]], 17); s([[272, 134], [332, 98], [396, 104]], 19);
  const O = [[124, 254], [190, 276], [262, 282], [336, 270], [404, 236]], U = [[384, 318], [322, 360], [258, 368], [194, 352], [142, 312]]; if (!L) { x.lineWidth = 16; x.strokeStyle = T; x.beginPath(); [...O, ...U].forEach((p) => x.lineTo(...p)); x.closePath(); x.stroke(); rund(x, [...O, ...U], '#3a1230'); rund(x, [[196, 332], [262, 322], [322, 334], [262, 364]], '#ff3f6f'); } else s([...O, ...U], 9, true);
  for (let i = 0; i < 7; i++) { const t = i / 7, a = 132 + 264 * t, b = 258 + 24 * Math.sin((t + 0.07) * 3.1) - 12 * t, z = [[a, b], [a + 17, b + 34 + zz(5)], [a + 36, b + 2]]; if (L) s(z, 6); else eckig(x, z, F.creme); }
  const K = [[186, 74], [168, -2 + 14], [216, 44], [250, 6], [276, 44], [330, 10], [318, 74]]; if (!L) { x.lineWidth = 20; x.strokeStyle = T; x.beginPath(); K.forEach((p) => x.lineTo(...p)); x.closePath(); x.stroke(); eckig(x, K, F.gelb); } else s(K, 9, true);
  if (!L) { const S = []; for (let i = 0; i < 26; i++) S.push([262 + Math.cos(i * 0.62) * i * 1.15, 390 + Math.sin(i * 0.62) * i * 0.85]); zug(x, S, F.gold, 6); for (let i = 0; i < 5; i++) { const a = 130 + zf() * 260, b = 400 + zf() * 20; zug(x, [[a, b], [a + zz(4), b + 40 + zf() * 40]], [F.pink, F.tuerkis][i % 2], 5); } }
}
const ARTEN = ['linie', 'auf', 'zu', 'wink1', 'wink2'];
export const zeichnungen = () => tex('zeichnung', () => { const [c, x] = leinwand(512 * 5, 512); ARTEN.forEach((a, i) => { const [k, y] = leinwand(512); saat = 77 + i * 3; y.translate(14, 6); y.scale(0.95, 0.97); male(y, a); x.drawImage(k, i * 512, 0); }); return textur(c); });

const RAUSCH2 = 'float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }';
// Fläche mit einer der fünf Fassungen. mal: 0..1 so weit ist der Umriss gezogen, farbe: 0..1 ausgemalt, tor: goldenes Leuchten, weg: zerläuft
export class Zeichnung {
  constructor(gross) {
    this.U = { t: { value: zeichnungen() }, nr: { value: 1 }, mal: { value: 0 }, farbe: { value: 0 }, tor: { value: 0 }, weg: { value: 0 }, z: { value: 0 }, licht: { value: 1 }, vor: { value: 0 }, matt: { value: 0 } };
    this.m = new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, // vor: so viele Meter Relief (Türrahmen, Simse) übermalt die Farbe
      vertexShader: 'varying vec2 u; uniform float vor; void main(){ u=uv; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; p.z=min(p.z+vor,-.2); vec4 q=projectionMatrix*p; gl_Position.z=q.z/q.w*gl_Position.w; }', fragmentShader: `${RAUSCH2}
      uniform sampler2D t; uniform float nr,mal,farbe,tor,weg,z,licht,matt; varying vec2 u; vec4 hol(float n){ vec2 q=u+.004*(vec2(n2(u*9.+floor(z*6.)*5.),n2(u*9.+floor(z*6.)*8.+3.))-.5); return texture2D(t,vec2((clamp(q.x,.004,.996)+n)/5.,q.y)); }
      void main(){ vec2 m=u-.5; float w=fract(atan(m.x,m.y)/6.2832+1.), r=length(m); vec4 l=hol(0.); l.a*=step(w,mal*1.02)+step(1.,mal); vec4 v=hol(nr); float korn=n2(u*60.)*.6+n2(u*150.)*.4; v.a*=smoothstep(farbe*1.5-.35,farbe*1.5-.5,n2(u*6.)*.7+korn*.3)*step(.01,farbe); vec4 c=mix(l,vec4(v.rgb,1.),v.a); c.a=max(l.a*(1.-v.a),v.a); c.a*=.72+.28*smoothstep(.25,.5,korn); c.rgb=mix(c.rgb,mix(vec3(dot(c.rgb,vec3(.3,.5,.2))),vec3(.30,.24,.34),.35),.42*matt); c.a*=mix(1.,.30+.38*smoothstep(.28,.62,korn),matt);
        float g=tor*(1.-smoothstep(.18,.46,r+.09*n2(vec2(w*18.,z*5.)))); c.rgb=mix(c.rgb,mix(vec3(1.,.55,.08),vec3(1.,.95,.7),1.-r*3.),g); c.a=max(c.a,g); c.a*=step(weg*1.05,n2(u*7.)*.7+n2(u*22.)*.3+.02); if(c.a<.02) discard; gl_FragColor=vec4(c.rgb*licht,c.a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    this.o = new THREE.Mesh(new THREE.PlaneGeometry(gross, gross), this.m); this.o.visible = false; this.o.renderOrder = 2;
  }
}
// ---------- Wandbild: ein einziges, kleines, mattes Graffiti von ihm, wie auf den Putz gesprüht; blinzelt selten. Wird er gerufen, löst es sich in einer halben Sekunde auf (Justin, 30. Dezember)
export class Wandbild extends Zeichnung {
  constructor() { super(1.9); this.zeit = 0; this.dann = null; this.U.mal.value = 1; this.U.licht.value = 0.8; this.U.vor.value = 0.7; this.U.matt.value = 1; }
  haenge(p, n) { if (this.o.visible) { this.dann = [p.clone(), n.clone()]; this.loese(); return; } this.o.position.copy(p).addScaledVector(n, 0.02); this.o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); this.o.visible = true; this.geht = 0; this.U.weg.value = 0; this.zeit = 0; this.uhr = 6; }
  loese() { if (this.o.visible && !this.geht) this.geht = 2; }   // 2 = in einer halben Sekunde weg
  schritt(dt) {
    if (!this.o.visible) return; this.zeit += dt; const U = this.U; U.farbe.value = klemm(this.zeit * 0.9); if (this.zeit > 90 && !this.geht) this.geht = 1 / 3;
    if (this.geht) { U.weg.value += dt * this.geht; if (U.weg.value > 1) { this.o.visible = false; this.geht = U.weg.value = 0; const d = this.dann; this.dann = null; if (d) this.haenge(...d); } }
    if ((this.uhr -= dt) < -0.16) this.uhr = 7 + Math.random() * 8; U.nr.value = this.uhr < 0 ? 2 : 1;
  }
}

// ---------- Flügel: fünf Federn aus geschleuderter Farbe, Wurzel links unten
const fluegelBild = () => tex('fluegel', () => {
  const [c, x] = leinwand(640, 640); saat = 41; const FE = [[-1.32, 600, F.tuerkis], [-0.98, 640, F.pink], [-0.62, 600, F.gelb], [-0.24, 500, F.tuerkis], [0.16, 380, F.pink]], W = [44, 470];
  const feder = (a, l, b) => { const P = [], n = 9; for (const s of [1, -1]) for (let i = 0; i <= n; i++) { const t = s > 0 ? i / n : 1 - i / n, w = a + 0.32 * t * t, q = s * b * (Math.sin(Math.min(1, t * 1.25) * 2.4) * 0.9 + 0.12) * (0.8 + 0.4 * zf()); P.push([W[0] + Math.cos(w) * l * t * 0.92 - Math.sin(w) * q, W[1] + Math.sin(w) * l * t * 0.78 + Math.cos(w) * q]); } return P; };
  const alle = FE.map(([a, l, f]) => ({ P: feder(a, l, 46), f, a, l })), tropf = []; for (const { a, l } of alle) for (let i = 0; i < 6; i++) { const w = a + 0.3 + zz(0.16), r = l * (0.86 + zf() * 0.22); tropf.push([W[0] + Math.cos(w) * r * 0.92, W[1] + Math.sin(w) * r * 0.78, 5 + zf() * 14]); }
  x.strokeStyle = F.tinte; x.fillStyle = F.tinte; for (const { P } of alle) { x.lineWidth = 20; x.beginPath(); P.forEach((p) => x.lineTo(...p)); x.closePath(); x.stroke(); x.fill(); } for (const [a, b, r] of tropf) { x.beginPath(); x.arc(a, b, r + 6, 0, 7); x.fill(); }
  for (const { P, f } of [...alle].reverse()) { x.lineWidth = 9; x.strokeStyle = F.gold; x.beginPath(); P.forEach((p) => x.lineTo(...p)); x.closePath(); x.stroke(); rund(x, P, f, 3); x.save(); x.beginPath(); P.forEach((p) => x.lineTo(...p)); x.clip(); x.globalAlpha = 0.4; for (let i = 0; i < 16; i++) { const p = P[Math.floor(zf() * P.length)]; zug(x, [W, [(W[0] + p[0]) / 2 + zz(30), (W[1] + p[1]) / 2 + zz(30)], p], i % 3 ? '#fff' : F.tinte, 4 + zf() * 6); } x.restore(); }
  tropf.forEach(([a, b, r], i) => { x.fillStyle = [F.pink, F.tuerkis, F.gelb][i % 3]; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }); for (let i = 0; i < 7; i++) { const p = alle[i % 5].P[4 + i]; zug(x, [p, [p[0] + 3, p[1] + 50 + zf() * 60]], alle[i % 5].f, 8, { druck: (t) => 1.1 - 0.5 * t }); } return textur(c);
});
export function fluegel(s) {
  const o = new THREE.Group(), g = new THREE.PlaneGeometry(3.1, 3.1, 8, 8).translate(1.55 - 0.2, 0.72, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -0.13 * x * x + 0.12 * Math.sin(y * 3 + x)); } g.computeVertexNormals(); const T = fluegelBild();
  const vorn = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: T, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.55, emissive: '#fff', emissiveMap: T, emissiveIntensity: 0.28 })), hinten = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: T, alphaTest: 0.5, side: THREE.DoubleSide, color: '#3a2a66', roughness: 0.9 })); hinten.position.set(0.03, -0.05, -0.07); hinten.scale.setScalar(1.03); const ruck = new THREE.Mesh(g, vorn.material); ruck.position.z = -0.14; vorn.castShadow = true; o.add(vorn, hinten, ruck); for (const m of o.children) m.frustumCulled = false; o.scale.x = s; return o;
}
// ---------- gezeichneter Schlagschatten: gekreuzte Schraffur, zwei Fassungen
export const schattenBild = () => tex('schatten', () => { const [c, x] = leinwand(1024, 512); for (let k = 0; k < 2; k++) { saat = 19 + k * 40; x.save(); x.beginPath(); x.rect(k * 512, 0, 512, 512); x.clip(); x.translate(k * 512, 0); const r = (a) => 205 + 22 * Math.sin(a * 3 + 1) + 14 * Math.sin(a * 7); for (const [w, n, d] of [[0.7, 30, 9], [-0.6, 20, 6]]) for (let i = -n / 2; i < n / 2; i++) { const o = i * 440 / n + zz(5), h = Math.sqrt(Math.max(0, r(i) ** 2 - o * o)); if (h < 20) continue; const q = (t) => [256 + Math.cos(w) * t - Math.sin(w) * o + zz(4), 256 + Math.sin(w) * t + Math.cos(w) * o + zz(4)]; zug(x, [q(-h), q(-h * 0.3), q(h * 0.3), q(h * (0.9 + 0.2 * zf()))], F.tinte, d); } zug(x, kreis(256, 256, 212, 206, 22).map(([a, b]) => [a + zz(8), b + zz(8)]), F.tinte, 8, { zu: true }); x.restore(); } return textur(c); });
// ---------- schwebende Zeichen: Stern, Pfeil, Ausrufezeichen, Blitz
export const zeichenBild = (nr) => tex('zeichen' + nr, () => {
  const [c, x] = leinwand(128); saat = 9 + nr * 7; const S = Array.from({ length: 10 }, (_, i) => { const a = i * 0.6283 - 1.57, r = i % 2 ? 22 : 50; return [64 + Math.cos(a) * r, 64 + Math.sin(a) * r]; });
  const P = [S, [[14, 50], [66, 50], [62, 24], [116, 66], [62, 104], [66, 80], [14, 80]], [[46, 10], [84, 12], [72, 78], [54, 78]], [[70, 8], [28, 72], [58, 70], [42, 120], [102, 50], [70, 52], [92, 10]]][nr], f = [F.gelb, F.tuerkis, F.pink, F.gold][nr], M = (P) => { x.lineWidth = 15; x.strokeStyle = F.tinte; x.beginPath(); P.forEach(([a, b]) => x.lineTo(a + zz(3), b + zz(3))); x.closePath(); x.stroke(); x.fillStyle = f; x.fill(); }; M(P); if (nr === 2) M([[52, 92], [74, 92], [76, 114], [52, 114]]); return textur(c);
});
