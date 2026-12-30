// Was an Chalks Spraydose alles dran ist: Glas, fünf Skizzen als Spickzettel, Doodles Krone auf dem Deckel, der Radiergummi an der Schnur.
// Raum: die Dose steht im Ursprung, y nach oben, sprüht nach +z; der Spieler sieht sie von −z (Winkel π). Liest nur Werte 0..1, entscheidet nichts.
import * as THREE from 'three';
import { stoff, u, F, klemm } from './chalkkunst.js';

const R = 0.0299, BODEN = 0.0215, DECKEL = 0.140, VORN = Math.PI - 0.6, N = 192;
// Platz je Skizze: Winkel neben der Mitte (links ist −), Höhe an der Dose
const PLATZ = { linie: [-0.48, 0.0985], kreis: [0.48, 0.0985], dreieck: [-0.48, 0.0675], stern: [0.48, 0.0675], hand: [0, 0.0370] }, BREIT = 1.02, HOCH = 0.0315;
const _u = new THREE.Vector3(), _q = new THREE.Quaternion(), AB = new THREE.Vector3(0, -1, 0);

// Skizze mit dunklem Rand und Kreidestrich, darunter die Kosten: ein Tropfen je 10 Farbe, die 5 als halber
function skizze(pfad, kosten) {
  const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), p = new Path2D(pfad); x.lineCap = x.lineJoin = 'round';
  x.save(); x.translate(N * 0.19, 2); x.scale(N * 0.62 / 32, N * 0.62 / 32); for (const [f, w] of [[F.tinte, 7.4], ['#fffaf0', 3.5]]) { x.strokeStyle = f; x.lineWidth = w; x.stroke(p); } x.restore();
  const n = Math.ceil(kosten / 10), B = N / 5.6; for (let i = 0; i < n; i++) { const mx = N / 2 + (i - (n - 1) / 2) * B, my = N * 0.84, r = N * 0.066, halb = kosten < (i + 1) * 10;
    const t = new Path2D(); t.moveTo(mx, my - r * 2.1); t.bezierCurveTo(mx + r * 0.5, my - r, mx + r, my - r * 0.6, mx + r, my); t.arc(mx, my, r, 0, Math.PI); t.bezierCurveTo(mx - r, my - r * 0.6, mx - r * 0.5, my - r, mx, my - r * 2.1); x.strokeStyle = F.tinte; x.lineWidth = 11; x.stroke(t); x.fillStyle = F.tinte; x.fill(t); x.save(); if (halb) { x.beginPath(); x.rect(mx - r * 2, my - r * 0.35, r * 4, r * 2); x.clip(); } x.fillStyle = '#fffaf0'; x.fill(t); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function kroneNetz(r, hoch) {   // Ring mit fünf Zacken, leicht nach außen geneigt
  const g = new THREE.CylinderGeometry(r, r, 1, 40, 1, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const w = Math.atan2(p.getX(i), p.getZ(i)), o = p.getY(i) > 0, z = Math.abs(((w / 6.2832 * 5 + 5.5) % 1) - 0.5) * 2, y = o ? hoch * (0.4 + 0.6 * z) : 0, a = 1 + 0.22 * y / hoch; p.setXYZ(i, Math.sin(w) * r * a, y, Math.cos(w) * r * a); } g.computeVertexNormals(); return g;
}
const glas = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {}, vertexShader: 'varying vec3 vN,vP,vO; void main(){ vO=position; vN=normalMatrix*normal; vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p; }',
  fragmentShader: `varying vec3 vN,vP,vO; void main(){ vec3 n=normalize(vN); float k=abs(dot(n,normalize(vP))), a=atan(n.x,abs(n.z)); float rand=smoothstep(.42,.12,k), licht=smoothstep(.05,.02,abs(a+.62))*.55+smoothstep(.025,.01,abs(a+.50))*.35; vec3 c=mix(vec3(.72,.95,.98),vec3(.10,.09,.20),smoothstep(.20,.08,k)); gl_FragColor=vec4(mix(c,vec3(1.),licht),.07+rand*.6+licht*.8);
#include <colorspace_fragment>\n }` });
export const glasMantel = () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, DECKEL - BODEN, 40, 1, true).translate(0, (DECKEL + BODEN) / 2, 0), glas()); m.renderOrder = 3; return m; };
// Ein dicker rosa Radiergummi: abgerundet, unten vom Rubbeln schräg
export function radiergummi() {
  const g = new THREE.Group(), s = new THREE.Shape(), b = 0.0145, h = 0.040, r = 0.005; s.moveTo(-b + r, -h); s.lineTo(b - r, -h + 0.004); s.quadraticCurveTo(b, -h + 0.004, b, -h + 0.004 + r); s.lineTo(b, -r); s.quadraticCurveTo(b, 0, b - r, 0); s.lineTo(-b + r, 0); s.quadraticCurveTo(-b, 0, -b, -r); s.lineTo(-b, -h + r); s.quadraticCurveTo(-b, -h, -b + r, -h);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.011, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 4 }).translate(0, 0, -0.0055), m = new THREE.MeshStandardMaterial({ color: '#ff6fae', roughness: 0.75, emissive: '#ff4f9a', emissiveIntensity: 0.16 }), dunkel = new THREE.MeshBasicMaterial({ color: F.tinte, side: THREE.BackSide });
  const k = new THREE.Group(); k.add(new THREE.Mesh(geo, m)); const o = new THREE.Mesh(geo, dunkel); o.scale.set(1.13, 1.06, 1.22); o.position.y = 0.0012; k.add(o); g.add(k); g.koerper = k; return g;
}

export class DosenKram {
  constructor(arten, kosten) {   // arten: { name: Pfad der Skizze }
    this.o = new THREE.Group(); this.an = {}; this.t = 0; this.kosten = kosten; this.skizzen = {}; this.o.add(this.glas = glasMantel());
    for (const [n, [w, y]] of Object.entries(PLATZ)) {
      const m = this.skizzen[n] = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.0005, R + 0.0005, HOCH, 10, 1, true, VORN + w - BREIT / 2, BREIT), new THREE.MeshBasicMaterial({ map: skizze(arten[n], kosten[n]), transparent: true, depthWrite: false, toneMapped: false })); m.name = 'skizze_' + n; m.position.y = y; m.renderOrder = 4; this.o.add(m); this.an[n] = 1;
    }
    const U = this.U = { uVoll: u(0), uGlut: u(0), uZeit: u(0) }, K = this.krone = new THREE.Group(), kg = kroneNetz(0.0265, 0.0290); K.name = 'krone'; K.position.y = 0.1435;
    K.add(new THREE.Mesh(kg, stoff('krone', U, { v: 'varying vec3 vR;', vp: 'vR=position;', fk: 'uniform float uVoll,uGlut,uZeit; varying vec3 vR;', side: THREE.DoubleSide, roughness: 0.4, fc: 'float ho=vR.y/.0290+.05*sin(vR.x*400.+uZeit*4.); float vo=step(ho,uVoll*1.12-.06); diffuseColor.rgb=mix(vec3(.10,.08,.20),mix(vec3(.95,.12,.42),vec3(1.,.62,.05),smoothstep(.1,.8,ho)),vo);', fe: 'totalEmissiveRadiance+=diffuseColor.rgb*(vo*.35+uGlut);' })));
    const kr = new THREE.Mesh(kroneNetz(0.0278, 0.0312), new THREE.MeshBasicMaterial({ color: F.tinte, side: THREE.BackSide })); kr.position.y = -0.0008; K.add(kr); this.o.add(K);
    // Radiergummi an der Schnur, aufgehängt an einer Öse links am Deckelrand
    const H = this.haken = new THREE.Group(); H.position.set(0.0500, 0.136, -0.006); this.o.add(H); const S = new THREE.MeshStandardMaterial({ color: '#f4efe0', roughness: 0.9 }), oese = new THREE.Mesh(new THREE.CylinderGeometry(0.0013, 0.0013, 0.022, 6).rotateZ(Math.PI / 2), S); oese.position.set(-0.010, 0.004, 0.003); oese.rotation.set(0, 0.25, -0.35); H.add(oese);
    this.pendel = new THREE.Group(); H.add(this.pendel); this.schnur = new THREE.Mesh(new THREE.CylinderGeometry(0.0011, 0.0011, 0.030, 6).translate(0, -0.015, 0), S); this.pendel.add(this.schnur); this.gummi = radiergummi(); this.gummi.name = 'radiergummi'; this.gummi.position.y = -0.029; this.pendel.add(this.gummi); this.schwung = [0, 0]; this.tempo = [0, 0]; this.groesse = 1;
  }
  // farbe: Vorrat in Einheiten; ulti 0..1; gummi: nachgewachsen 0..1; rubbelt: er hält ihn gerade in der Hand; oben: Richtung „oben“ im Raum der Dose
  schritt(dt, { farbe, ulti, bereit, gummi, rubbelt, oben, stoss }) {
    const t = (this.t += dt), e = Math.min(1, dt * 12); for (const n in this.skizzen) { const a = this.an[n] += ((farbe >= this.kosten[n] ? 1 : 0) - this.an[n]) * e; this.skizzen[n].material.opacity = 0.17 + 0.83 * a; }
    const U = this.U; U.uZeit.value = t; U.uVoll.value += ((bereit ? 1 : ulti) - U.uVoll.value) * e; U.uGlut.value = bereit ? 0.28 + 0.26 * Math.sin(t * 6) : 0; const w = bereit ? 1 : 0; this.krone.rotation.set(0.13 * w * Math.sin(t * 13), t * 0.0, 0.16 * w * Math.sin(t * 11)); this.krone.scale.setScalar(1 + 0.07 * w * (1 + Math.sin(t * 6)));
    // Schnur: hängt nach unten und schwingt nach
    for (let i = 0; i < 2; i++) { this.tempo[i] += (-this.schwung[i] * 120 - this.tempo[i] * 3.2 + stoss[i] * 60) * Math.min(dt, 0.03); this.schwung[i] = klemm(this.schwung[i] + this.tempo[i] * Math.min(dt, 0.03), -0.9, 0.9); }
    this.pendel.quaternion.setFromUnitVectors(AB, _u.copy(oben).negate().normalize()).multiply(_q.setFromEuler(new THREE.Euler(this.schwung[0], 0.35, this.schwung[1]))); this.gummi.visible = !rubbelt;
    this.groesse += (gummi - this.groesse) * Math.min(1, dt * 9); const g = this.groesse, voll = g > 0.985, puls = voll && !this.ganz ? (this.pop = 0.35) : (this.pop = Math.max(0, (this.pop || 0) - dt)); this.ganz = voll; const s_ = 0.84; this.gummi.scale.set(s_ * (0.86 + 0.14 * g) * (1 + 0.5 * puls), s_ * (0.26 + 0.74 * g) * (1 + 0.5 * puls), s_ * (0.86 + 0.14 * g) * (1 + 0.5 * puls)); this.gummi.koerper.children[0].material.color.set(voll ? '#ff6fae' : '#d9839f');
  }
}
