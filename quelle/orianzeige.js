// Oris Anzeige an der Figur statt im HUD (Ich-Sicht, Justin 31.12.): Blätter in der linken Manschette = Magazin, Goldstickerei auf dem
// rechten Handschuh = Shift, Falzlinie auf der linken Manschette und Sen = E. Keine schwebenden Zeichen; bereit = ein kurzer Glanz.
import * as THREE from 'three';
import { F, klemm, ab } from './orikunst.js';

const _c = new THREE.Color(), Z = new THREE.Vector3(0, 0, 1);
// ein Blatt so breit wie das, was er zur Klinge faltet (orihand.js, Faltblatt), um den Unterarm gelegt; der Rest der Länge steckt unsichtbar
// im Ärmel. Jede Lage beginnt ein Stück weiter hinten, so bleibt jede Kante einzeln zu sehen. Die untersten drei haben rote Spitzen
const BREIT = 0.09, LAGE = 0.0006, STUFE = 0.0015, ARM = 0.0405, VORN = 0.044, RAND = 0.076, TIEF = 0.15;
const ACHSE = new THREE.Vector3(0.078, -0.083, 1).normalize();   // Unterarm im Rahmen der linken Hand
function blaetter(zahl) {
  const P = [], C = [], I = [], N = 14;
  for (let i = 0; i < zahl; i++) {
    const r = ARM + i * LAGE, z0 = VORN + i * STUFE, rot = i < 3, reihen = [[r - LAGE * 0.8, z0], [r, z0], [r, z0 + 0.0045], [r, z0 + 0.006]], erst = P.length / 3;
    reihen.forEach(([q, z], k) => { for (let j = 0; j <= N; j++) { const a = (j / N - 0.5) * BREIT / r; P.push(Math.sin(a) * q, Math.cos(a) * q, z); _c.set(rot && k < 3 ? F.zinnober : k < 1 ? '#6f5539' : i % 2 ? '#d3bf98' : F.elfenbein); C.push(_c.r, _c.g, _c.b); } });
    for (let k = 0; k < 3; k++) for (let j = 0; j < N; j++) { const a = erst + k * (N + 1) + j, b = a + N + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); g.je = I.length / zahl; return g;
}

// Stickerei im Handschuhnetz (modelle/ori_hand.glb, Stoffe „stick“ und „falz“): dunkel und matt, Gold läuft die Falzlinien entlang
const stick = () => ({ uFuell: { value: 1 }, uBlitz: { value: 0 } });
export const STICK = { stick: stick(), falz: stick() };
const stoffe = {};
export function stickStoff(art) {
  if (stoffe[art]) return stoffe[art]; const m = stoffe[art] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, STICK[art]); s.fragmentShader = s.fragmentShader.replace('#include <common>', 'uniform float uFuell, uBlitz; float gold_, buerste_;\n#include <common>')
    .replace('#include <color_fragment>', `gold_ = step( vColor.r, uFuell * 1.02 - 0.005 ); buerste_ = fract( sin( floor( vColor.r * 260.0 ) * 91.7 ) * 4375.5 );
      diffuseColor.rgb = mix( vec3( 0.075, 0.058, 0.036 ), vec3( 0.55, 0.36, 0.10 ) * ( 0.8 + 0.4 * buerste_ ), gold_ );`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix( 0.9, 0.42, gold_ );')
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += gold_ * ( diffuseColor.rgb * 0.22 + vec3( 0.55, 0.4, 0.15 ) * uBlitz );'); };
  return m;
}

export class Orianzeige {
  constructor(hand, zahl) {
    this.zahl = zahl; this.stand = {}; this.impulsF = this.impulsE = 0; this.shift = this.e = 1; this.n = -1;
    const S = this.stapel = new THREE.Group(); S.quaternion.setFromUnitVectors(Z, ACHSE); S.rotateZ(-1.2); hand.l.add(S);
    this.lagen = new THREE.Mesh(blaetter(zahl), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, emissive: 0x2a1c14 })); S.add(this.lagen);
    // das oberste Blatt reicht als einziges bis in die Manschette (lägen alle so, flimmerten sie)
    this.deck = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 14, 1), new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide, emissive: 0x2a1c14 })); S.add(this.deck);
    // die Manschette, in der sie stecken: dunkler Stoff mit feiner goldener Kante
    const r = ARM + zahl * LAGE + 0.0012, stoff = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.96, TIEF - RAND, 28, 1, true).rotateX(-Math.PI / 2).translate(0, 0, (TIEF + RAND) / 2), new THREE.MeshStandardMaterial({ color: 0x1a2140, roughness: 0.85, side: THREE.DoubleSide }));
    const kante = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0011, 5, 40).translate(0, 0, RAND), new THREE.MeshStandardMaterial({ color: F.gold, roughness: 0.4, emissive: 0x3a2806 })); this.manschette = new THREE.Group(); this.manschette.add(stoff, kante); this.manschette.quaternion.copy(S.quaternion); hand.l.add(this.manschette);
    for (const w of ['l', 'r']) hand[w].traverse((m) => { m.frustumCulled = false; m.castShadow = false; });
  }
  _stapel(n) { if (n === this.n) return; this.n = this.lagen.count = n; this.stapel.visible = n > 0; this.lagen.geometry.setDrawRange(0, n * this.lagen.geometry.je); if (!n) return;
    const r = ARM + (n - 1) * LAGE, P = this.deck.geometry.attributes.position; for (let k = 0; k < 2; k++) for (let j = 0; j < 15; j++) { const a = (j / 14 - 0.5) * BREIT / r; P.setXYZ(k * 15 + j, Math.sin(a) * r, Math.cos(a) * r, k ? TIEF - 0.02 : VORN + (n - 1) * STUFE + 0.0045); }
    P.needsUpdate = true; this.deck.geometry.computeVertexNormals(); this.deck.material.color.set((n - 1) % 2 ? '#d3bf98' : F.elfenbein);
  }
  // z: { mag, laden: −1 | 0..1, shift: 0..1, faltE: 0..1 }
  schritt(dt, z) {
    const n = z.laden < 0 ? z.mag : Math.max(z.mag, Math.round(ab(z.laden, 0.78, 1) * this.zahl)), s = klemm(z.shift), e = klemm(z.faltE); if (s >= 1 && this.shift < 1) this.impulsF = 1; if (e >= 1 && this.e < 1) this.impulsE = 1; this.shift = s; this.e = e;
    this.impulsF = Math.max(0, this.impulsF - dt * 3.8); this.impulsE = Math.max(0, this.impulsE - dt * 3.8); this.stand = { blaetter: n, flieger: s, impuls: this.impulsF, rot: e };
    this._stapel(n);
    STICK.stick.uFuell.value = s; STICK.stick.uBlitz.value = this.impulsF; STICK.falz.uFuell.value = e >= 1 ? 1 : 0; STICK.falz.uBlitz.value = this.impulsE;
  }
}
