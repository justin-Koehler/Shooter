// Oris Anzeige an der Figur statt im HUD (Ich-Sicht, alles Papier): Blattstapel unter der Manschette links = Magazin, Flieger am rechten
// Handrücken = Shift, Wunschpapier in der linken Hand = E. Ruhig, solange nichts geschieht; bereit = ein kurzer Impuls, einmal.
import * as THREE from 'three';
import { Flieger, Wunschpapier, stapelbild, malstoff, F, klemm, ab } from './orikunst.js';

const _a = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _c = new THREE.Color();
const LAGE = 0.0022, SEITE = 0.06;

export class Orianzeige {
  constructor(hand, zahl) {
    this.zahl = zahl; this.stand = {}; this.impulsF = this.impulsE = 0; this.shift = this.e = 1; this.ziel = 0; this.los = 0;
    // Stapel: jede Lage ein dünner Kasten, unten dunkler gemalt; das oberste Blatt steht vor
    const S = this.stapel = new THREE.Group(); S.scale.setScalar(0.6); hand.l.add(S); const g = new THREE.BoxGeometry(SEITE, LAGE, SEITE), p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.fill(p.getY(i) > 0 ? 1 : 0.42, i * 3, i * 3 + 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    this.lagen = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true, emissive: 0x2a1c14 }), zahl); this.lagen.instanceMatrix.setUsage(THREE.DynamicDrawUsage); S.add(this.lagen); for (let i = 0; i < zahl; i++) this.lagen.setColorAt(i, _c.set(F.elfenbein));
    this.bilder = [0, 1, 2].map(stapelbild); this.oben = new THREE.Mesh(new THREE.PlaneGeometry(SEITE, SEITE).rotateX(-Math.PI / 2), malstoff(this.bilder[0], { side: THREE.DoubleSide })); S.add(this.oben); this.n = -1;
    // Manschette: dunkelbraunes Leder, goldene Einfassung
    const M = this.manschette = new THREE.Group(), leder = new THREE.MeshStandardMaterial({ color: 0x4a2a1a, roughness: 0.62, side: THREE.DoubleSide }), gold = new THREE.MeshStandardMaterial({ color: F.gold, roughness: 0.4, emissive: 0x4a3208 }); M.add(new THREE.Mesh(new THREE.CylinderGeometry(1, 0.95, 0.036, 20, 1, true).rotateX(Math.PI / 2), leder)); for (const z of [-0.018, 0.018]) { const r = new THREE.Mesh(new THREE.TorusGeometry(z < 0 ? 0.955 : 1.005, 0.035, 5, 28), gold); r.position.z = z; r.scale.z = 0.055; M.add(r); } hand.l.add(M);
    this.riemen = new THREE.Group(); this.riemen.add(new THREE.Mesh(new THREE.BoxGeometry(0.066, 1, 0.017).translate(0, 0.5, 0), leder)); for (const z of [-0.0085, 0.0085]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.0675, 0.0018, 0.0018), gold); r.position.z = z; this.riemen.add(r); } this.riemen.position.z = 0.0245; S.add(this.riemen);
    this.flieger = new Flieger(); hand.r.add(this.flieger.netz); this.wunsch = new Wunschpapier(); hand.l.add(this.wunsch.netz);
    for (const w of ['l', 'r']) hand[w].traverse((m) => { m.frustumCulled = false; m.castShadow = false; });
  }
  _stapel(n) {
    if (n === this.n) return; this.n = n; const L = this.lagen; L.count = Math.max(1, n); this.stapel.visible = n > 0; const letzte = n <= 3; this.riemen.children.forEach((r, i) => { if (i) r.position.y = n * LAGE + 0.003; else r.scale.y = n * LAGE + 0.003; });
    for (let i = 0; i < n; i++) { const o = i === n - 1; L.setMatrixAt(i, _m.compose(_a.set(((i * 7) % 5 - 2) * 0.0006, i * LAGE, -i * 0.0007 - (o ? 0.009 : 0)), _q.setFromEuler(_e.set(0, (i - 6) * 0.013 + ((i * 5) % 3 - 1) * 0.012, 0)), _s)); L.setColorAt(i, _c.set(letzte ? F.zinnober : i % 2 ? F.dunkelrot : F.elfenbein)); if (o) { this.oben.position.copy(_a); this.oben.position.y += LAGE * 0.5 + 0.0004; this.oben.quaternion.copy(_q); } }
    L.instanceMatrix.needsUpdate = L.instanceColor.needsUpdate = true; const b = this.bilder[n === 1 ? 2 : letzte ? 1 : 0], s = this.oben.material; if (s.map !== b) s.map = s.emissiveMap = b;
  }
  // z: { mag, laden: −1 | 0..1, shift: 0..1, faltE: 0..1, geste, weg: 0..1 (Geste), ziel: E würde jetzt jemanden falten }
  schritt(dt, z) {
    const n = z.laden < 0 ? z.mag : Math.max(z.mag, Math.round(ab(z.laden, 0.78, 1) * this.zahl)), s = klemm(z.shift), e = klemm(z.faltE); if (s >= 1 && this.shift < 1) this.impulsF = 1; if (e >= 1 && this.e < 1) this.impulsE = 1; this.shift = s; this.e = e;
    this.impulsF = Math.max(0, this.impulsF - dt * 2.2); this.impulsE = Math.max(0, this.impulsE - dt * 2.6); this.ziel += ((z.ziel && e >= 1 ? 1 : 0) - this.ziel) * (1 - Math.exp(-9 * dt)); this.stand = { blaetter: n, flieger: s, impuls: this.impulsF, rot: e };
    this._stapel(n); this.stapel.position.set(0.0345, 0.0245, 0.076); this.stapel.rotation.set(0.06, 0, -0.95, 'ZXY'); this.manschette.position.set(0.004, -0.013, 0.108); this.manschette.scale.set(0.05, 0.05, 1);
    // Flieger; beim Start löst er sich vom Handschuh
    const hoch = Math.sin(Math.PI * (1 - this.impulsF)) * (this.impulsF > 0), G = z.geste === 'flieger' ? ab(z.weg, 0, 0.3) : 0, m = this.flieger.netz; m.visible = G < 1; this.flieger.setze(G ? 1 : s, hoch); m.position.set(-0.012, 0.05 + 0.004 * ab(s, 0.6, 0.8) + 0.07 * G, -0.035 - 0.1 * G); m.rotation.set(0.5 + 0.2 * G, 0, 1.05, 'ZXY'); m.scale.setScalar(0.098 * (1 - 0.75 * G));
    // Wunschpapier zwischen Ringfinger und kleinem Finger; während E gefaltet wird, ist es der Kranich in den Händen
    const W = this.wunsch, b = W.netz, faltet = z.geste === 'kranich' && z.weg < 0.84; b.visible = !faltet; W.w.uFuell.value = e; W.w.uGold.value = e >= 1 ? 1 - this.impulsE : 0; W.setze(this.ziel); b.position.set(0.012, 0.026, -0.155); b.rotation.set(-0.3, 0.12, -0.5, 'ZXY'); b.scale.setScalar(0.094 * (1 + 0.1 * Math.sin(Math.PI * this.impulsE)));
  }
}
