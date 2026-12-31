// Was an Chalks Spraydose alles dran ist: Glas, fünf Skizzen aus dem Skizzenbuch, Füllstriche, Doodles Krone auf dem Deckel, der Radiergummi an der Kugelkette
// und Doodle selbst, wenn er von innen ans Glas kommt (Ultimate, Ansehen).
// Raum: die Dose steht im Ursprung, y nach oben, sprüht nach +z; der Spieler sieht sie von −z (Winkel π). Liest nur Werte 0..1, entscheidet nichts.
// Ruhe im Bild (Justin, 30. Dezember: „Die Bildschirmmitte gehört dem Gegner“): Skizzen und Striche stehen still, nichts pulsiert von allein.
import * as THREE from 'three';
import { u, F, klemm } from './chalkkunst.js';

const R = 0.0299, BODEN = 0.0215, DECKEL = 0.140, VORN = Math.PI - 0.6, N = 256, SAEULE = 0.114;
// Platz je Skizze: Winkel neben der Mitte (links ist −), Höhe an der Dose
const PLATZ = { linie: [-0.26, 0.0945], kreis: [0.60, 0.0980], dreieck: [-0.50, 0.0665], stern: [0.50, 0.0665], hand: [-0.04, 0.0375] }, BREIT = 1.06, HOCH = 0.0325;
const _u = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), AB = new THREE.Vector3(0, -1, 0), ein = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
const leinwand = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; const x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round'; return x; };
const bild = (x) => { const t = new THREE.CanvasTexture(x.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const wackel = (i, s = 1) => Math.sin(i * 12.9898 + s * 78.233) * 43758.5453 % 1;
// Handgezogener Strich entlang eines Pfads: ungleich dick, weil er aus versetzten Zügen besteht
const strich = (x, p, farbe, w, un = 0) => { x.strokeStyle = farbe; for (const [dx, dy, k] of un ? [[0, 0, 0.86], [un, un * 0.5, 0.74], [-un * 0.6, un, 0.7]] : [[0, 0, 1]]) { x.save(); x.translate(dx, dy); x.lineWidth = w * k; x.stroke(p); x.restore(); } };

// Eine Seite Skizzenbuch: links Tusche mit satter Farbe, rechts die blasse Bleistiftzeichnung. Darunter die Kosten: ein Tropfen je 10 Farbe, die 5 als halber
function skizze(pfad, farbe, kosten) {
  const x = leinwand(N * 2, N), p = new Path2D(pfad), n = Math.ceil(kosten / 10), W = N / 5.4;
  for (const blei of [0, 1]) {
    x.save(); x.translate(N * blei, 0); x.beginPath(); x.rect(0, 0, N, N); x.clip(); x.save(); x.translate(N * 0.19, 4); x.scale(N * 0.62 / 32, N * 0.62 / 32);
    if (blei) { for (let i = 0; i < 3; i++) { x.save(); x.translate(wackel(i, 1) * 0.7, wackel(i, 2) * 0.7); x.strokeStyle = '#e9e6f2'; x.globalAlpha = 0.55; x.lineWidth = 0.6; x.stroke(p); x.restore(); } }
    else { strich(x, p, '#fbf5e6', 9.2); strich(x, p, F.tinte, 7.6, 0.7); strich(x, p, farbe, 3.7); x.globalAlpha = 0.55; x.translate(-0.5, -0.6); strich(x, p, '#ffffff', 0.7); }
    x.restore();
    for (let i = 0; i < n; i++) { const mx = N / 2 + (i - (n - 1) / 2) * W, my = N * 0.85, r = N * 0.068, halb = kosten < (i + 1) * 10, t = new Path2D(); t.moveTo(mx, my - r * 2.1); t.bezierCurveTo(mx + r * 0.5, my - r, mx + r, my - r * 0.6, mx + r, my); t.arc(mx, my, r, 0, Math.PI); t.bezierCurveTo(mx - r, my - r * 0.6, mx - r * 0.5, my - r, mx, my - r * 2.1);
      if (blei) { x.strokeStyle = '#e9e6f2'; x.globalAlpha = 0.8; x.lineWidth = 3; x.stroke(t); } else { x.strokeStyle = F.tinte; x.lineWidth = 13; x.stroke(t); x.fillStyle = F.tinte; x.fill(t); x.save(); if (halb) { x.beginPath(); x.rect(mx - r * 2, my - r * 0.35, r * 4, r * 2); x.clip(); } x.fillStyle = '#fffaf0'; x.fill(t); x.restore(); } }
    x.restore();
  }
  return bild(x);
}
// uDa: 1 = satte Tusche; darunter trocknet sie fleckig ein, bei 0 bleibt nur Bleistift
const skizzenStoff = (map) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { map: u(map), uDa: u(1), uAlle: u(1) }, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D map; uniform float uDa,uAlle; varying vec2 vU; float z(vec2 p){ return fract(sin(dot(floor(p),vec2(12.99,78.23)))*43758.5); }
void main(){ vec4 a=texture2D(map,vec2(vU.x*.5,vU.y)), b=texture2D(map,vec2(vU.x*.5+.5,vU.y)); float r=.5*z(vU*26.)+.5*z(vU*9.+3.), k=step(r,uDa*1.02); a.rgb=mix(vec3(dot(a.rgb,vec3(.33))),a.rgb,.35+.65*uDa); a.a*=k*(.55+.45*uDa); gl_FragColor=mix(b,a,a.a); gl_FragColor.a=max(a.a,b.a*(1.-uDa))*uAlle;
#include <colorspace_fragment>\n }` });
const bogen = (r, h, mitte, breit, teile = 12) => new THREE.CylinderGeometry(r, r, h, teile, 1, true, VORN + mitte - breit / 2, breit);
const flach = (map, mehr = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, ...mehr });

// Füllstriche mit der Hand aufs Glas gezogen: drei kurze und ein langer bei 25 Prozent
function striche() { const x = leinwand(128, 512); for (const [f, w] of [[F.tinte, 17], ['#fbf5e6', 8]]) { x.strokeStyle = f; x.lineWidth = w; [0.02, 0.35, 0.68, 0.98].forEach((y, i) => { const h = 14 + y * 484, l = i % 2 ? 26 : 38; x.beginPath(); x.moveTo(64 - l, h + 3); x.quadraticCurveTo(64, h - 7, 64 + l, h + 2); x.stroke(); }); } return bild(x); }
function warnung() { const x = leinwand(128, 128), p = new Path2D('M64 18L112 104L14 100Z'), q = new Path2D('M64 48L63 74M63 90L64 90'); strich(x, p, F.tinte, 26); x.fillStyle = F.gelb; strich(x, p, F.gelb, 9); x.fill(p); strich(x, q, F.tinte, 11); return bild(x); }
// Krone: drei große Zacken, schief von Hand. R = Innenfläche, G = Tusche, B = Glanzstrich
const KRONE = { breit: 2.55, hoch: 0.047, r: 0.0275 };
function kroneBild() {
  const x = leinwand(768, 384), P = 'M40 346L22 92L196 232L250 226L372 26L486 228L548 236L730 70L716 350Q380 372 40 346Z', p = new Path2D(P); x.globalCompositeOperation = 'lighter'; x.fillStyle = '#f00'; x.fill(p); x.translate(0, 0); strich(x, p, '#0f0', 26, 5); strich(x, new Path2D('M60 306Q380 330 700 306'), '#0f0', 11, 3);
  strich(x, new Path2D('M66 176L74 262M354 104L330 196M676 152L664 246'), '#00f', 12); const t = new THREE.CanvasTexture(x.canvas); t.anisotropy = 8; return t;
}
function kroneNetz() { const { r, hoch, breit } = KRONE, g = new THREE.CylinderGeometry(r * 1.22, r, hoch, 30, 4, true, VORN - 0.16 - breit / 2, breit).translate(0, hoch / 2, 0); return g; }
const kroneStoff = (map) => new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, toneMapped: false, uniforms: { map: u(map), uVoll: u(0), uGlut: u(0) }, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D map; uniform float uVoll,uGlut; varying vec2 vU; void main(){ vec4 m=texture2D(map,vU); float i=vU.x<.30?0.:(vU.x<.67?1.:2.), h=(vU.y-.08)/(i<.5?.70:(i<1.5?.86:.74)), s=clamp(uVoll*3.-i,0.,1.), voll=step(h+.02*sin(vU.x*50.),s*1.04-.02);
vec3 gold=mix(vec3(.98,.55,.05),vec3(1.,.79,.12),step(.38,h)); gold=mix(gold,vec3(1.,.93,.55),max(m.b,uGlut)); vec3 c=mix(vec3(.80,.86,.98),gold,voll); float a=m.r*mix(.24,1.,voll); c=mix(c,vec3(.035,.025,.09),m.g); a=max(a,m.g); if(a<.02) discard; gl_FragColor=vec4(c,a);
#include <colorspace_fragment>\n }` });
const glas = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {}, vertexShader: 'varying vec3 vN,vP,vO; void main(){ vO=position; vN=normalMatrix*normal; vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p; }',
  fragmentShader: `varying vec3 vN,vP,vO; void main(){ vec3 n=normalize(vN); float k=abs(dot(n,normalize(vP))), a=atan(n.x,abs(n.z)); float rand=smoothstep(.42,.12,k), licht=smoothstep(.05,.02,abs(a+.62))*.4+smoothstep(.025,.01,abs(a+.50))*.25; vec3 c=mix(vec3(.62,.80,1.),vec3(.10,.09,.20),smoothstep(.20,.08,k)); gl_FragColor=vec4(mix(c,vec3(1.),licht),.12+rand*.55+licht*.7);
#include <colorspace_fragment>\n }` });
export const glasMantel = () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, DECKEL - BODEN, 40, 1, true).translate(0, (DECKEL + BODEN) / 2, 0), glas()); m.renderOrder = 3; return m; };

// Radiergummi: oben rosa, unten weiß, Ecken rund gerubbelt, mit Farbe verschmiert
const GB = 0.036, GH = 0.045; let gummiMap = null;
function gummiBild() {
  if (gummiMap) return gummiMap; const x = leinwand(256, 320); x.fillStyle = '#ff6fae'; x.fillRect(0, 0, 256, 320); x.fillStyle = '#f7f0e2'; x.beginPath(); x.moveTo(0, 196); x.bezierCurveTo(80, 184, 170, 206, 256, 190); x.lineTo(256, 320); x.lineTo(0, 320); x.fill(); strich(x, new Path2D('M0 196C80 184 170 206 256 190'), F.tinte, 9, 2);
  x.globalAlpha = 0.9; for (const [f, w, d] of [['#d94b88', 16, 'M22 40Q60 24 90 34M200 150L236 130'], [F.tuerkis, 20, 'M150 292L226 270M170 308L214 298'], [F.gelb, 15, 'M24 262L74 248'], ['#8a83a8', 10, 'M84 300L132 288M96 312L140 304'], ['#ffb3d4', 9, 'M30 70L34 150']]) strich(x, new Path2D(d), f, w, 3);
  x.globalAlpha = 1; strich(x, new Path2D('M96 112L84 62L112 84L130 50L148 84L178 64L166 114Z'), F.tinte, 8, 1.5); return (gummiMap = bild(x));
}
function augenBild() { const x = leinwand(128, 64); for (const [cx, r] of [[36, 20], [90, 25]]) { x.beginPath(); x.arc(cx, 32, r, 0, 7); x.fillStyle = '#fffaf0'; x.fill(); x.lineWidth = 6; x.strokeStyle = F.tinte; x.stroke(); x.beginPath(); x.arc(cx + 5, 36, r * 0.4, 0, 7); x.fillStyle = F.tinte; x.fill(); } return bild(x); }
export function radiergummi() {
  const g = new THREE.Group(), s = new THREE.Shape(), b = 0.0145, h = 0.040, r = 0.006; s.moveTo(-b + r, -h); s.lineTo(b - r * 1.6, -h + 0.003); s.quadraticCurveTo(b, -h + 0.004, b, -h + 0.004 + r * 1.5); s.lineTo(b, -r); s.quadraticCurveTo(b, 0, b - r, 0); s.lineTo(-b + r, -0.001); s.quadraticCurveTo(-b, 0, -b, -r); s.lineTo(-b, -h + r); s.quadraticCurveTo(-b, -h, -b + r, -h);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.011, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 4 }).translate(0, 0, -0.0055), P = geo.attributes.position, U = geo.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, 0.5 - P.getX(i) / GB, klemm(1 + (P.getY(i) - 0.003) / GH, 0.01, 0.99));
  const k = new THREE.Group(), o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: F.tinte, side: THREE.BackSide })); k.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: gummiBild(), roughness: 0.8, emissive: '#ffffff', emissiveMap: gummiBild(), emissiveIntensity: 0.14 }))); o.scale.set(1.12, 1.06, 1.22); o.position.y = 0.0012; k.add(o);
  const a = g.augen = new THREE.Mesh(new THREE.PlaneGeometry(0.022, 0.011).rotateY(Math.PI), flach(augenBild())); a.position.set(0, -0.013, -0.0092); a.visible = false; k.add(a); g.add(k); g.koerper = k; return g;
}

// Das kleine Gesicht auf der Dose (Justin, 31.12.): es grinst, schaut genervt, trägt eine Krone oder ist erschöpft
const LAUNEN = {
  froh: ['M38 56Q50 42 62 56M98 56Q110 42 122 56', 'M34 88Q80 148 126 88Q80 104 34 88Z'],
  genervt: ['M34 56L68 62M92 62L126 56M44 70L58 70M102 70L116 70', 'M50 116Q80 100 112 110'],
  krone: ['M46 66L48 70M112 66L114 70M52 34L50 6L66 20L80 2L94 20L110 6L108 34Z', 'M42 96Q80 138 118 96'],
  muede: ['M36 62Q50 74 64 66M96 66Q110 74 124 62', 'M60 118Q80 100 100 118M128 36Q140 52 130 58Q120 52 128 36'],
};
function launeBild(n) { const x = leinwand(160, 160); x.fillStyle = F.gelb; x.beginPath(); x.ellipse(80, 82, 72, 68, -0.1, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = F.tinte; x.stroke(); for (const d of LAUNEN[n]) strich(x, new Path2D(d), F.tinte, 9, 1.5); return bild(x); }

// Doodle im Glas: Augen, Brauen, breites Grinsen
function gesichtBild() { const x = leinwand(384, 320); for (const [f, w] of [[F.tinte, 34], ['#fffaf0', 15]]) for (const d of ['M50 70L150 112', 'M330 58L240 108', 'M118 138L122 142', 'M264 134L268 138', 'M36 178Q190 232 350 166Q330 300 196 304Q62 300 36 178Z', 'M104 204L110 278M166 214V300M228 214L226 300M288 200L276 280']) strich(x, new Path2D(d), f, /138|134/.test(d) ? w * 1.9 : w); return bild(x); }
function handBild() { const x = leinwand(256, 384), d = new Path2D('M96 384C92 300 84 250 70 214C30 196 22 150 34 140C52 132 66 158 82 168C74 120 64 60 88 52C112 46 112 110 120 142C122 90 124 26 150 26C176 28 164 96 162 142C174 100 190 58 212 68C232 82 208 142 198 178C190 230 176 300 176 384'); x.fillStyle = F.tuerkis; x.fill(d); strich(x, d, F.tinte, 17, 3); strich(x, new Path2D('M104 190Q134 206 166 188'), F.tinte, 8, 2); strich(x, new Path2D('M90 72L98 116M148 48L144 96'), '#c9fff8', 7); return bild(x); }

export class DosenKram {
  constructor(arten, kosten, farben) {   // arten: { name: Pfad der Skizze }
    this.o = new THREE.Group(); this.an = {}; this.kosten = kosten; this.skizzen = {}; this.o.add(this.glas = glasMantel()); const auf = (n, m, ord, wo = this.o) => { m.name = n; m.renderOrder = ord; wo.add(m); return m; };
    for (const [n, [w, y]] of Object.entries(PLATZ)) { const m = this.skizzen[n] = auf('skizze_' + n, new THREE.Mesh(bogen(R + 0.0004, HOCH, w, BREIT), skizzenStoff(skizze(arten[n], farben[n], kosten[n]))), 4); m.position.y = y; this.an[n] = 1; }
    const s = auf('fuellstriche', new THREE.Mesh(bogen(R + 0.0003, SAEULE * 0.75, 0.94, 0.34), flach(striche(), { opacity: 0.85 })), 4); s.position.y = BODEN + SAEULE * 0.625; this.warn = auf('warnung', new THREE.Mesh(bogen(R + 0.0005, 0.0165, 0.76, 0.56), flach(warnung())), 5); this.warn.position.y = 0.0400; this.warn.visible = false;
    const K = this.krone = new THREE.Group(); K.name = 'krone'; this.kronenort = new THREE.Vector3(0.0035, 0.1445, -0.0015); K.position.copy(this.kronenort); this.kronenlage = new THREE.Vector3(-0.05, 0, 0.13); this.KU = kroneStoff(kroneBild()); K.add(new THREE.Mesh(kroneNetz(), this.KU)); K.children[0].renderOrder = 5; this.o.add(K); this.seit = 9;
    this.launen = Object.fromEntries(Object.keys(LAUNEN).map((n) => [n, launeBild(n)])); const lm = this.laune = auf('laune', new THREE.Mesh(bogen(R + 0.0012, 0.022, -0.62, 0.74), flach(this.launen.froh)), 7); lm.position.y = 0.033; lm.visible = false; this.launeUhr = 0; this.launeArt = 'froh';
    // Doodle innen am Glas und seine Hände, die oben herausgreifen
    this.gesicht = auf('gesicht', new THREE.Mesh(bogen(R - 0.0008, 0.062, 0, 2.05, 20), flach(gesichtBild(), { opacity: 0 })), 2); this.gesicht.position.y = 0.074; const hm = flach(handBild(), { side: THREE.DoubleSide }), hg = new THREE.PlaneGeometry(0.050, 0.075).translate(0, 0.0375, 0).rotateY(VORN); this.haende = [-1, 1].map((q) => { const m = auf('doodlehand', new THREE.Mesh(hg, hm), 6); m.scale.x = q; m.userData.q = q; m.visible = false; return m; });
    // Radiergummi an der gelben Kugelkette, aufgehängt an einer Öse links am Deckelrand
    const H = this.haken = new THREE.Group(); H.position.set(0.0565, 0.133, -0.012); this.o.add(H); const S = new THREE.MeshStandardMaterial({ color: F.gelb, roughness: 0.45, emissive: F.gelb, emissiveIntensity: 0.12 }), oese = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0016, 0.026, 6).rotateZ(Math.PI / 2), S); oese.position.set(-0.012, 0.002, 0.004); oese.rotation.set(0, 0.3, -0.15); H.add(oese);
    this.pendel = new THREE.Group(); H.add(this.pendel); const kette = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0027, 8, 6), S, 12), M = new THREE.Matrix4(); for (let i = 0; i < 12; i++) kette.setMatrixAt(i, M.makeTranslation(0, -0.002 - i * 0.0052, 0)); this.pendel.add(kette); this.gummi = radiergummi(); this.gummi.name = 'radiergummi'; this.gummi.position.y = -0.062; this.pendel.add(this.gummi); this.schwung = [0, 0]; this.tempo = [0, 0]; this.groesse = 1;
  }
  // farbe: Vorrat in Einheiten, stand 0..1; ulti 0..1; gummi: nachgewachsen 0..1; rubbelt: er hält ihn gerade in der Hand; oben: Richtung „oben“ im Raum der Dose
  // ruhig: kein Kampf (Augen am Radiergummi); auftritt: Sekunden seit dem Ruf nach Doodle oder −1; klopft 0..1: Doodle ist beim Ansehen im Glas, poch: sein Klopfen
  // kurz zeigen, wie die Zeichnung ausging
  zeige(art) { this.launeArt = art; this.launeUhr = 1.4; }
  schritt(dt, { leer, farbe, stand, ulti, bereit, gummi, rubbelt, oben, stoss, ruhig, auftritt = -1, klopft = 0, poch = 0 }) {
    const e = Math.min(1, dt * 9), A = auftritt, ruf = A >= 0 && A < 2, innen = Math.max(klopft, ruf ? ein((A - 0.2) / 0.14) * ein((1.12 - A) / 0.16) : 0);
    for (const n in this.skizzen) { const q = klemm(farbe / this.kosten[n]), U = this.skizzen[n].material.uniforms; this.an[n] += ((q >= 1 ? 1 : 0.5 * q) - this.an[n]) * e; U.uDa.value = q >= 1 && this.an[n] > 0.98 ? 1 : this.an[n]; U.uAlle.value = 1 - 0.85 * innen; } this.warn.visible = stand <= 0.25 && innen < 0.5;
    // Krone: füllt sich Zacke für Zacke; ist sie voll, wackelt sie ein Mal und leuchtet dann ruhig. Beim Ruf springt sie ab
    const U = this.KU.uniforms, K = this.krone; U.uVoll.value += ((bereit ? 1 : ulti) - U.uVoll.value) * e; this.seit = bereit ? this.seit + dt : -0.25; const w = bereit && this.seit > 0 ? klemm(1 - this.seit / 0.75) : 0, z = Math.sin(this.seit * 26) * w; U.uGlut.value = bereit ? 0.22 + 0.5 * w : 0;
    const ab = ruf ? klemm((A - 0.46) / 0.5) : 0; K.visible = !(ruf && ab >= 1 && A < 1.75); K.position.copy(this.kronenort); K.position.y += 0.004 * Math.abs(z) + 0.34 * ab; K.position.x += 0.05 * ab; K.rotation.set(this.kronenlage.x, this.kronenlage.y + ab * 9, this.kronenlage.z + 0.2 * z + ab * 2.4); K.scale.setScalar(1 + 0.08 * w);
    this.gesicht.visible = innen > 0.01; this.gesicht.material.opacity = innen; const druck = ruf ? 0.5 + 0.5 * Math.sin(A * 34) : poch; this.gesicht.scale.setScalar(1 + 0.022 * druck); this.gesicht.scale.y = 0.72 + 0.28 * innen + 0.07 * druck; const gr = ruf ? ein((A - 0.55) / 0.2) * ein((1.4 - A) / 0.22) : 0;
    for (const h of this.haende) { const q = h.userData.q, r = q * (0.020 + 0.012 * gr); h.visible = gr > 0.02; h.position.set(Math.cos(VORN) * r, 0.128 + 0.012 * gr, -Math.sin(VORN) * r - 0.004); h.scale.set(q * (0.6 + 0.6 * gr), 0.05 + 1.15 * gr, 1); h.rotation.set(0, 0, -q * (0.22 + 0.16 * Math.sin(A * 15 + q))); }
    this.launeUhr -= dt; const art = this.launeUhr > 0 ? this.launeArt : leer ? 'muede' : bereit ? 'krone' : null, L = this.laune; L.visible = !!art && innen < 0.5; if (art) { L.material.map = this.launen[art]; const p = this.launeUhr > 1.2 ? (this.launeUhr - 1.2) * 1.2 : 0; L.scale.set(1 + p * 0.3, 1 + p, 1 + p * 0.3); }
    // Kette: hängt nach unten und schwingt nach
    for (let i = 0; i < 2; i++) { this.tempo[i] += (-this.schwung[i] * 120 - this.tempo[i] * 5 + stoss[i] * 60) * Math.min(dt, 0.03); this.schwung[i] = klemm(this.schwung[i] + this.tempo[i] * Math.min(dt, 0.03), -0.7, 0.7); }
    this.pendel.quaternion.setFromUnitVectors(AB, _u.copy(oben).negate().normalize()).multiply(_q.setFromEuler(_e.set(this.schwung[0], 0.35, this.schwung[1]))); this.gummi.visible = !rubbelt; this.gummi.augen.visible = ruhig && gummi > 0.6;
    this.groesse += (gummi - this.groesse) * Math.min(1, dt * 9); const g = this.groesse, s_ = 0.92; this.gummi.scale.set(s_ * (0.84 + 0.16 * g), s_ * (0.28 + 0.72 * g), s_ * (0.84 + 0.16 * g));
  }
}

// Rubbeln: Krümel fallen, weiße Striche zeigen die Bewegung. Hängt an der linken Hand; hin = −1..1, wohin sie gerade fährt
export class Rubbel {
  constructor() {
    this.o = new THREE.Group(); const x = leinwand(256, 128); for (const [y, l] of [[26, 170], [62, 236], [100, 140]]) { const p = new Path2D(`M14 ${y}Q${l / 2} ${y - 12} ${l} ${y + 4}`); strich(x, p, F.tinte, 15); strich(x, p, '#ffffff', 8); }
    this.striche = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.042), flach(bild(x), { side: THREE.DoubleSide })); this.o.add(this.striche); this.k = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.0042), new THREE.MeshBasicMaterial({ color: '#ffb0d2', toneMapped: false }), 12); this.k.frustumCulled = false; this.o.add(this.k); this.m = new THREE.Matrix4(); this.o.visible = false; this.t = 0;
  }
  schritt(dt, an, hin) { this.o.visible = an; if (!an) { this.t = 0; return; } this.t += dt; const s = this.striche, a = Math.abs(hin); s.visible = a > 0.35; s.position.set(-Math.sign(hin) * 0.068, 0.002, 0.012); s.scale.x = Math.sign(hin) || 1; s.material.opacity = a; for (let i = 0; i < 12; i++) { const q = (this.t * 2.4 + i / 12) % 1, w = wackel(i, 3); this.m.makeRotationZ(i + q * 9).setPosition(w * 0.05, -0.034 - 0.10 * q * q + 0.02 * q, 0.01 + wackel(i, 5) * 0.02); this.k.setMatrixAt(i, this.m); } this.k.instanceMatrix.needsUpdate = true; }
}
// Zwei gezeichnete Beine: die leere Dose läuft davon
export function beine() { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: F.tinte }), s = new THREE.MeshBasicMaterial({ color: F.pink }); g.b = [-1, 1].map((q) => { const b = new THREE.Group(); b.position.x = q * 0.05; b.add(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.13, 6).translate(0, -0.065, 0), m), new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6).scale(0.8, 0.6, 1.3).translate(0, -0.13, 0.015), s)); g.add(b); return b; }); return g; }
