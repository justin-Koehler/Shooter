// Chalks HAND: eine gemalte Comic-Hand, die aus einer Farbpfütze wächst, mit den Knöcheln knackt, zupackt, wirft und schnippt.
// Vorläufig aus Formen gebaut, bis der Character Artist ein Modell liefert. Liest nur den Zustand b (chalkspiel.js: handSchritt), entscheidet nichts.
import * as THREE from 'three';
import { stoff, KONTUR, u, F, feder, klemm } from './chalkkunst.js';

const FINGER = [[-0.42, 0.98, 1.0], [-0.14, 1.06, 1.12], [0.15, 1.04, 1.06], [0.41, 0.94, 0.86]];   // x, Höhe am Handteller, Länge
let NETZ = null;
function netze() {
  if (NETZ) return NETZ; const glied = (l, r) => new THREE.CapsuleGeometry(r, l, 6, 14).translate(0, l / 2, 0);
  const teller = new THREE.SphereGeometry(1, 28, 20), p = teller.attributes.position; for (let i = 0; i < p.count; i++) { const f = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.62); p.setXYZ(i, f(p.getX(i)) * 0.6, f(p.getY(i)) * 0.58, f(p.getZ(i)) * 0.24); } teller.computeVertexNormals();
  const arm = new THREE.CylinderGeometry(0.3, 0.42, 0.75, 20, 3, true).translate(0, 0.2, 0), band = new THREE.TorusGeometry(0.36, 0.1, 10, 24).rotateX(Math.PI / 2);
  const Z = Array.from({ length: 40 }, (_, i) => { const w = i / 40 * 6.283, r = 1 + 0.22 * Math.sin(w * 5) + 0.13 * Math.sin(w * 9 + 1); return new THREE.Vector2(Math.cos(w) * r, Math.sin(w) * r); }), pfuetze = new THREE.ShapeGeometry(new THREE.Shape(Z)).rotateX(-Math.PI / 2);
  return (NETZ = { teller, arm, band, pfuetze, a: glied(0.36, 0.145), b: glied(0.3, 0.135), c: glied(0.2, 0.125), da: glied(0.36, 0.165), db: glied(0.3, 0.145) });
}
export class Hand {
  constructor(b) {
    this.b = b; const N = netze(), o = this.o = new THREE.Group(), g = this.g = new THREE.Group(); o.add(g); this.eigen = []; this.krumm = 0; this.uhr = 0;
    const U = this.U = { uZeit: u(0), uHell: u(0) }, fc = `float hn=cF(vR.xy*3.+vR.z*2.); vec3 hc=mix(vec3(.02,.42,.40),vec3(.05,.72,.64),smoothstep(.25,.75,hn)); float hs=step(.62,fract((vR.x*1.3+vR.y+vR.z)*9.+cN(vR.xy*6.)*.6))*smoothstep(.55,-.2,vNr.y+vNr.x*.5); hc=mix(hc,vec3(.02,.2,.27),hs*.7); hc=mix(hc,vec3(.95,.92,.83),smoothstep(.76,.84,cN(vR.xy*vec2(4.,19.)+floor(uZeit*5.)*3.))*.6); diffuseColor.rgb=hc;`;
    const h = this.m = stoff('hand', U, { v: 'varying vec3 vR,vNr;', vp: 'vR=position; vNr=normal;', fk: 'uniform float uZeit,uHell; varying vec3 vR,vNr;', fc, fe: 'totalEmissiveRadiance+=diffuseColor.rgb*(.42+uHell);', roughness: 0.6 }), k = this.k = KONTUR(0.034), pink = this.p = new THREE.MeshStandardMaterial({ color: F.pink, roughness: 0.5, emissive: F.pink, emissiveIntensity: 0.3 });
    const teil = (geo, m, wohin) => { const x = new THREE.Mesh(geo, m); x.castShadow = true; wohin.add(x); const y = new THREE.Mesh(geo, k); wohin.add(y); return x; };
    teil(N.arm, h, g); teil(N.band, pink, g).position.y = 0.46; g.children.at(-1).position.y = 0.46; this.teller = new THREE.Group(); this.teller.position.y = 0.55; g.add(this.teller); for (const m of [h, k]) { const x = new THREE.Mesh(N.teller, m); x.position.y = 0.5; x.castShadow = m === h; this.teller.add(x); }
    const kette = (x, y, z, geo, s = 1) => { const L = []; let w = this.teller; for (const q of geo) { const j = new THREE.Group(); if (!L.length) { j.position.set(x, y, z); j.scale.setScalar(s); } else j.position.y = L.at(-1).lang; j.lang = q === N.a || q === N.da ? 0.4 : 0.34; teil(q, h, j); w.add(j); w = j; L.push(j); } return L; };
    this.finger = FINGER.map(([x, y, l]) => kette(x, y, 0, [N.a, N.b, N.c], l)); this.daumen = kette(0.55, 0.32, 0.06, [N.da, N.db]);
    this.pf = new THREE.Mesh(N.pfuetze, new THREE.MeshStandardMaterial({ color: F.tuerkis, roughness: 0.35, emissive: F.tuerkis, emissiveIntensity: 0.25, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); this.pf.position.y = 0.03; this.pf.receiveShadow = true; o.add(this.pf); this.stoffe = [h, k, pink, this.pf.material];
  }
  treffer() {}
  schritt(dt, t, k) {
    const b = this.b, e = Math.min(1, dt * 14), P = b.phase || 'knack'; this.uhr += dt; this.U.uZeit.value += dt; const auf = k.auf, ende = k.ende, da = Math.max(0.01, feder(auf)) * (1 - ende); this.pf.scale.setScalar(Math.max(0.01, Math.min(1, auf * 2) * (1 - ende * 0.7)) * 0.95); this.g.position.y = -2.4 * (1 - Math.min(1, da)); this.g.scale.set(da, 0.4 + 0.6 * da, da);
    if (b.schau) { const w = Math.atan2(b.schau.x - b.x, b.schau.z - b.z), d = Math.atan2(Math.sin(w - this.o.rotation.y), Math.cos(w - this.o.rotation.y)); if (this.uhr < 0.05) this.o.rotation.y = w; else if (P !== 'griff') this.o.rotation.y += d * Math.min(1, dt * 7); }
    const q = klemm(b.alter / 0.55); b.druck = Math.max(0, (b.druck || 0) - dt); const zu = b.druck > 0, wurf = b.wurf ? klemm(b.wurf.t / 0.35) : 0, sn = b.schnipp && b.schnipp.t >= 0 ? klemm(b.schnipp.t / 0.3) : 0;
    // Ziele: Krümmung je Finger, Kippen und Drehen des Handtellers
    let kipp = 0.12 * Math.sin(t * 2.1 + b.id), dreh = 0.1 * Math.sin(t * 1.4), roll = 0; const K = [0, 1, 2, 3].map((i) => {
      if (zu) return 1.05; if (P === 'knack') return 0.35 + 0.75 * Math.max(0, Math.sin(q * 12.5 - i * 1.1)); if (P === 'griff') return 0.72 + 0.05 * Math.sin(t * 34 + i); if (P === 'wurf') return 0.55; if (P === 'geworfen') return 0.05; if (P === 'schnipp') return i === 0 ? (sn > 0.8 ? 0 : 0.95) : 0.25; return 0.12 + 0.1 * Math.sin(t * 3 + i * 0.9);
    }); let dau = P === 'griff' || zu ? 0.8 : P === 'schnipp' && sn < 0.8 ? 0.95 : P === 'wurf' ? 0.5 : 0.15;
    if (P === 'knack') { roll = 0.3 * Math.sin(q * 12.5); kipp = 0.35 * q; } if (P === 'griff') { kipp = 0.32; roll = 0.05 * Math.sin(t * 30); } if (P === 'wurf') { kipp = -0.75 * wurf; } if (P === 'geworfen') kipp = 0.95; if (P === 'schnipp') { kipp = sn > 0.8 ? 0.35 : -0.25; } if (zu) kipp = 0.45;
    const schnell = P === 'geworfen' || (P === 'schnipp' && sn > 0.8) || zu ? Math.min(1, dt * 34) : e; this.kipp = (this.kipp || 0) + (kipp - (this.kipp || 0)) * schnell; this.roll = (this.roll || 0) + (roll - (this.roll || 0)) * e; this.teller.rotation.set(this.kipp, dreh, this.roll);
    this.finger.forEach((L, i) => { L.w = (L.w || 0) + (K[i] - (L.w || 0)) * schnell; L[0].rotation.set(L.w * 1.25, 0, -FINGER[i][0] * 0.35 * (1 - L.w)); L[1].rotation.x = L.w * 1.5; L[2].rotation.x = L.w * 1.2; }); this.dw = (this.dw || 0) + (dau - (this.dw || 0)) * schnell; this.daumen[0].rotation.set(0.35 + this.dw * 0.75, 0, -1.05 + this.dw * 0.75); this.daumen[1].rotation.set(this.dw * 0.6, 0, this.dw * 0.7);
    this.U.uHell.value = zu ? 0.5 : P === 'griff' ? 0.12 + 0.1 * Math.sin(t * 16) : 0;
  }
}
