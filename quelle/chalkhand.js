// Chalks HAND: eine gemalte Comic-Hand, die aus einer Farbpfütze wächst, mit den Knöcheln knackt, zupackt, wirft und schnippt.
// Modell mit Knochen: werkzeuge/blender/chalk_hand.py → bemalt/chalk_hand.glb (lädt mit Chalk). Hier wird sie bemalt und bewegt.
// Liest nur den Zustand b (chalkspiel.js: handSchritt), entscheidet nichts.
import * as THREE from 'three';
import { clone as klone } from 'three/addons/utils/SkeletonUtils.js';
import { stoff, KONTUR, u, F, feder, klemm, zug, Monster } from './chalkkunst.js';
import { CHALK } from './chalk.js';

let VORLAGE = null, NETZ = null; export const setzeHand = (teile) => { VORLAGE = Object.values(teile)[0]; };
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
const FACH = 256, SPREIZ = [-0.1, -0.03, 0.05, 0.13];   // Bildgröße je Fassung; wie weit die Finger auseinandergehen
// Handteller: Grinsen mit schiefen Augen, Handrücken: Krone. Je drei Fassungen, damit die Linien kochen
function bemalung() {
  const c = document.createElement('canvas'); c.width = FACH * 3; c.height = FACH * 2; const x = c.getContext('2d');
  for (let i = 0; i < 3; i++) {
    x.save(); x.beginPath(); x.rect(i * FACH, 0, FACH, FACH); x.clip(); x.translate(i * FACH, 0); const z = { zittern: 0.12 };
    zug(x, [[42, 70], [104, 104]], '#fff', 17, z); zug(x, [[216, 60], [152, 102]], '#fff', 17, z); x.fillStyle = '#fff'; for (const [a, b, r] of [[78, 122, 12], [178, 118, 9]]) { x.beginPath(); x.arc(a + i, b, r, 0, 7); x.fill(); }
    zug(x, [[28, 150], [80, 166], [130, 170], [184, 162], [230, 140], [210, 196], [172, 224], [126, 232], [78, 218], [44, 190]], '#fff', 12, { zu: true, zittern: 0.12 }); for (const a of [78, 112, 148, 184]) zug(x, [[a, 166], [a + 3, 222]], '#fff', 8, z);
    x.restore(); x.save(); x.translate(i * FACH, FACH); zug(x, [[60, 196], [36, 84], [88, 138], [128, 46], [168, 138], [222, 88], [198, 196]], '#fff', 18, { zu: true, zittern: 0.12 }); x.restore();
  }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
function netze() {
  if (NETZ) return NETZ; const Z = Array.from({ length: 48 }, (_, i) => { const w = i / 48 * 6.283, r = 1 + 0.22 * Math.sin(w * 5) + 0.13 * Math.sin(w * 9 + 1); return new THREE.Vector2(Math.cos(w) * r, Math.sin(w) * r); });
  return (NETZ = { band: new THREE.TorusGeometry(0.5, 0.11, 8, 20).rotateX(Math.PI / 2).scale(1.05, 1, 0.78), pfuetze: new THREE.ShapeGeometry(new THREE.Shape(Z)).rotateX(-Math.PI / 2), bild: bemalung() });
}
export class Hand {
  constructor(b) {
    this.b = b; const N = netze(), o = this.o = new THREE.Group(); this.g = new THREE.Group(); o.add(this.g); this.eigen = []; this.uhr = 0; this.T = null;
    const U = this.U = { uZeit: u(0), uHell: u(0), uBild: u(N.bild) }, fc = `float hn=cF(vR.xy*2.6+vR.z*2.),st=cN(vec2(vR.x*17.+vR.z*9.,vR.y*2.4)); vec3 hc=mix(vec3(.01,.33,.33),vec3(.03,.62,.56),smoothstep(.2,.8,hn)); hc=mix(hc,vec3(.09,.80,.70),smoothstep(.62,.80,st)*.55);
      hc=mix(hc,vec3(.80,.05,.30),smoothstep(.35,.65,vC.b+(st-.5)*.5)*.92); hc=mix(hc,vec3(.95,.90,.78),smoothstep(.4,.6,vC.g)); hc=mix(hc,vec3(.95,.45,.02),smoothstep(-.16,-.34,vR.y+.12*sin(vR.x*7.+vR.z*5.)+.1*st));
      float fa=mod(floor(uZeit*5.),3.); vec2 q=vec2(vR.x*sign(vNr.z)+.08,vR.y-.62)/1.12+.5; q.y=vNr.z>0.?q.y*.5+.5:q.y*.5; vec2 rn=vec2(vR.x*sign(vNr.z)+.08,vR.y-.62)/1.12; float im=step(max(abs(rn.x),abs(rn.y)),.49)*smoothstep(.25,.5,abs(vNr.z)); float ma=texture2D(uBild,vec2((q.x+fa)/3.,q.y)).a*im; hc=mix(hc,vNr.z>0.?vec3(.95,.91,.80):vec3(.98,.55,.03),ma*.96); hc*=mix(.42,1.,smoothstep(.15,.9,vC.r)); diffuseColor.rgb=hc;`;
    const h = this.m = stoff('hand2', U, { v: 'attribute vec4 color; varying vec3 vR,vNr; varying vec4 vC;', vp: 'vR=position; vNr=normal; vC=color;', fk: 'uniform float uZeit,uHell; uniform sampler2D uBild; varying vec3 vR,vNr; varying vec4 vC;', fc, fe: 'totalEmissiveRadiance+=diffuseColor.rgb*(.2+uHell);', roughness: 0.6 }), k = this.k = KONTUR(0.034), pink = this.p = new THREE.MeshStandardMaterial({ color: F.pink, roughness: 0.5, emissive: F.pink, emissiveIntensity: 0.3 });
    this.pf = new THREE.Mesh(N.pfuetze, new THREE.MeshStandardMaterial({ color: F.tuerkis, roughness: 0.35, emissive: F.tuerkis, emissiveIntensity: 0.25, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); this.pf.position.y = 0.03; this.pf.receiveShadow = true; o.add(this.pf); this.stoffe = [h, k, pink, this.pf.material]; this._koerper();
  }
  // Das Modell kann einen Augenblick nach der ersten Zeichnung ankommen: bis dahin steht nur die Pfütze da
  _koerper() {
    if (!VORLAGE) return; const W = klone(VORLAGE), T = this.T = {}, L = []; W.position.set(0, 0.62, 0); W.traverse((q) => { if (q.isBone) T[q.name] = q; if (q.isSkinnedMesh) L.push(q); });
    for (const q of L) { q.material = this.m; q.castShadow = true; q.frustumCulled = false; const r = new THREE.SkinnedMesh(q.geometry, this.k); r.bind(q.skeleton, q.bindMatrix); r.frustumCulled = false; q.parent.add(r); }
    const N = netze(); for (const m of [this.p, this.k]) { const r = new THREE.Mesh(N.band, m); r.position.y = -0.42; r.castShadow = m === this.p; T.teller.add(r); }
    this.finger = SPREIZ.map((_, i) => [0, 1, 2].map((j) => T[`f${i}${j}`])); this.g.add(W);
  }
  treffer() {}
  // HAND + POP: der Stern sitzt zwischen Daumen und Fingern, bis sie ihn wirft
  _stern(dt, t) {
    const W = this.b.wurf; if (!W) { if (this.s) this.s.o.visible = false; return; }
    if (!this.s) { const s = this.s = new Monster({ id: this.b.id, x: 0, y: 0, z: 0, n: { x: 0, y: 1, z: 0 }, gier: 0, alter: 3 }); s.kreis.visible = false; this.g.add(s.o); this.stoffe.push(...s.stoffe); this.eigen.push(...s.eigen); }
    const s = this.s, r = klemm(W.t / CHALK.bau.hand.wurf.greifen); s.o.visible = true; s.schritt(dt, t, { auf: 1, ende: 0, knapp: 1, naehe: 0.6, zuender: 0.15 }); s.g.position.set(0, 0, 0); s.g.rotation.z = 0.06 * Math.sin(t * 3);
    this.o.updateWorldMatrix(true, true); this.T.d1.getWorldPosition(_a); this.finger[0][2].getWorldPosition(_b); this.g.worldToLocal(_a.add(_b).multiplyScalar(0.5));
    s.o.position.copy(_a); s.o.position.z += 0.16; s.o.scale.setScalar(0.3 + 0.55 * feder(r));
  }
  schritt(dt, t, k) {
    const b = this.b, e = Math.min(1, dt * 14), P = b.phase || 'knack'; this.uhr += dt; this.U.uZeit.value += dt; const auf = k.auf, ende = k.ende, da = Math.max(0.01, feder(auf)) * (1 - ende); this.pf.scale.setScalar(Math.max(0.01, Math.min(1, auf * 2) * (1 - ende * 0.7)) * 0.95); this.g.position.y = -2.4 * (1 - Math.min(1, da)); this.g.scale.set(da, 0.4 + 0.6 * da, da);
    if (b.schau) { const w = Math.atan2(b.schau.x - b.x, b.schau.z - b.z), d = Math.atan2(Math.sin(w - this.o.rotation.y), Math.cos(w - this.o.rotation.y)); if (this.uhr < 0.05) this.o.rotation.y = w; else if (P !== 'griff') this.o.rotation.y += d * Math.min(1, dt * 7); }
    const q = klemm(b.alter / 0.55); b.druck = Math.max(0, (b.druck || 0) - dt); const zu = b.druck > 0, N = CHALK.bau.hand.wurf, wurf = b.wurf ? klemm((b.wurf.t - N.ausholen + N.schwung) / N.schwung) : 0, sn = b.schnipp && b.schnipp.t >= 0 ? klemm(b.schnipp.t / 0.3) : 0;
    // Ziele: Krümmung je Finger, Kippen und Drehen des Handtellers
    let kipp = 0.12 * Math.sin(t * 2.1 + b.id), dreh = 0.1 * Math.sin(t * 1.4), roll = 0; const K = [0, 1, 2, 3].map((i) => {
      if (zu) return 1.05; if (P === 'knack') return 0.35 + 0.75 * Math.max(0, Math.sin(q * 12.5 - i * 1.1)); if (P === 'greifen') return 0.1; if (P === 'halten') return 0.5 + 0.03 * Math.sin(t * 20); if (P === 'griff') return 0.72 + 0.05 * Math.sin(t * 34 + i); if (P === 'wurf') return 0.55; if (P === 'geworfen') return 0.05; if (P === 'schnipp') return i === 0 ? (sn > 0.8 ? 0 : 0.95) : 0.25; return 0.12 + 0.1 * Math.sin(t * 3 + i * 0.9);
    }); let dau = P === 'griff' || zu ? 0.8 : P === 'schnipp' && sn < 0.8 ? 0.95 : P === 'wurf' || P === 'halten' ? 0.55 : 0.15;
    if (P === 'knack') { roll = 0.3 * Math.sin(q * 12.5); kipp = 0.35 * q; } if (P === 'griff') { kipp = 0.32; roll = 0.05 * Math.sin(t * 30); } if (P === 'halten') { kipp = 0.2; } if (P === 'wurf') { kipp = -0.75 * wurf; } if (P === 'geworfen') kipp = 0.95; if (P === 'schnipp') { kipp = sn > 0.8 ? 0.35 : -0.25; } if (zu) kipp = 0.45;
    const schnell = P === 'geworfen' || (P === 'schnipp' && sn > 0.8) || zu ? Math.min(1, dt * 34) : e; this.kipp = (this.kipp || 0) + (kipp - (this.kipp || 0)) * schnell; this.roll = (this.roll || 0) + (roll - (this.roll || 0)) * e; if (!this.T) { this._koerper(); if (!this.T) return; } this.T.teller.rotation.set(this.kipp, dreh, this.roll);
    this.finger.forEach((L, i) => { L.w = (L.w || 0) + (K[i] - (L.w || 0)) * schnell; const w = L.w; L[0].rotation.set(w * 1.3, 0, SPREIZ[i] * 1.6 * (1 - w)); L[1].rotation.x = w * 1.5; L[2].rotation.x = w * 1.1; });
    this.dw = (this.dw || 0) + (dau - (this.dw || 0)) * schnell; this.T.d0.rotation.set(this.dw * 0.7, -this.dw * 0.7, this.dw * 0.35); this.T.d1.rotation.set(this.dw * 0.35, -this.dw * 0.5, this.dw * 0.75);
    this._stern(dt, t); this.U.uHell.value = zu ? 0.5 : P === 'griff' ? 0.12 + 0.1 * Math.sin(t * 16) : 0; if (b.weh > 0) { this.U.uHell.value += 1.1 * b.weh / 0.16; this.T.teller.rotation.z += 0.12 * Math.sin(t * 70); }
  }
}
