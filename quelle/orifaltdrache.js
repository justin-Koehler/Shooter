// Q in der Ich-Sicht: aus einem großen Blatt wird Schritt für Schritt ein Drache (Justin: „man soll mehr die schritte dazu sehen“).
// Jeder Schritt klappt kurz, rastet ein und hält einen Moment; seine Falzlinie leuchtet golden. Die Dauer der Geste bleibt, wie sie war.
import * as THREE from 'three';
import { Falzpapier, F, ab, klemm, bild, malstoff, fasern, zug, flaeche } from './orikunst.js';

// Anteile der Geste: jeder Schritt [Name, Beginn, Ende]; zwei Drittel Bewegung, ein Drittel Halt
export const SCHRITTE = [['blatt', 0, 0.09], ['falz', 0.09, 0.2], ['ecken', 0.2, 0.32], ['umschlag', 0.32, 0.43], ['hals', 0.43, 0.54], ['kopf', 0.54, 0.64], ['fluegel', 0.64, 0.75], ['schwanz', 0.75, 0.87], ['los', 0.87, 1]];
export const schrittNr = (q) => Math.max(0, SCHRITTE.findIndex((s) => q < s[2]));
const R2 = Math.SQRT1_2, T = Math.tan(Math.PI / 8), S0 = [0, -R2], S1 = [0, R2], HALS = -0.2, KOPF = -0.45, KETTE = [0.6, 0.5, 0.4, 0.3];
// rasten: schnell anlaufen, minimal überdrehen, sitzen
const rast = (u) => { u = klemm(u / 0.66); return u >= 1 ? 1 : 1 + 1.9 * (u - 1) ** 3 + 0.9 * (u - 1) ** 2; };

export class Faltdrache {
  constructor() {
    const f = [{ p: S0, r: [T, 1], w: 3.08, zu: 7 }, { p: S0, r: [T, -1], w: 3.08, zu: 7 }, { p: S1, r: [T, -1].map((v) => -v), w: 3.05 }, { p: S1, r: [-T, -1], w: 3.05 }, { p: [0, 0], r: [0, 1], w: -1 }, { p: [0, 0], r: [0, -1], w: -1 }, { p: [0, KOPF], r: [1, 0], w: -1.5 }, { p: [0, HALS], r: [1, 0], w: 1.3 }, ...KETTE.map((z, i) => ({ p: [0, z], r: [-1, 0], w: i % 2 ? 1.05 : -0.95 }))];
    const P = this.papier = new Falzpapier([[0, -R2], [R2, 0], [0, R2], [-R2, 0]], f, (x, z, seite) => [((x / R2 + 1) / 2) * 0.49 + 0.005 + (seite ? 0.5 : 0), (1 - z / R2) / 2]);
    const map = bild(1024, 512, (x) => {
      const m = (a, b, s) => [((a / R2 + 1) / 2) * 502 + 5 + s * 512, ((b / R2 + 1) / 2) * 512]; x.fillStyle = F.elfenbein; x.fillRect(0, 0, 512, 512); x.fillStyle = F.zinnober; x.fillRect(512, 0, 512, 512); fasern(x, 1024, 512, 560, 0.1);
      for (const s of [0, 1]) { zug(x, [m(0, -R2, s), m(R2, 0, s), m(0, R2, s), m(-R2, 0, s)], s ? F.gold : F.zinnober, 10, true); for (const v of [1, -1]) for (const [a, b] of [[[0, -R2], [v * T * R2, 0]], [[0, R2], [v * T * R2, 0]]]) zug(x, [m(...a, s), m(...b, s)], 'rgba(60,30,25,.3)', 3); zug(x, [m(0, -R2, s), m(0, R2, s)], 'rgba(60,30,25,.3)', 3); }
      // Schuppen auf der roten Seite, Tuscheaugen und goldene Nase an der Spitze
      for (let i = 0; i < 9; i++) for (let j = -i; j <= i; j++) { const [a, b] = m(j * 0.066, 0.02 + (i - 4) * 0.07 + 0.0, 1); x.strokeStyle = 'rgba(80,12,20,.55)'; x.lineWidth = 3; x.beginPath(); x.arc(a, b, 15, 0.15, Math.PI - 0.15); x.stroke(); }
      for (const s of [0, 1]) flaeche(x, [m(0, -R2, s), m(0.05, -R2 + 0.07, s), m(0, -R2 + 0.1, s), m(-0.05, -R2 + 0.07, s)], F.gold);
    });
    this.netz = new THREE.Group(); this.haut = new THREE.Mesh(P.geo, malstoff(map)); this.netz.add(this.haut);
    // goldene Falzlinien: schmale Streifen auf dem Papier, je Falz eine Helligkeit
    this.gold = P.naehte(0.011); this.gold.mesh = new THREE.Mesh(this.gold.geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); this.netz.add(this.gold.mesh);
    // Hörner, Augen, Bart und Rückenkamm: kleine Zugaben aus Papier, wachsen mit ihrem Schritt heraus. [Ecken x, y, z], Schritt, Farbe
    const Z = []; const paar = (L, k, c) => { Z.push([L, k, c]); Z.push([L.map(([x, y, z]) => [-x, y, z]), k, c]); };
    paar([[0.02, 0.012, -0.5], [0.055, 0.012, -0.47], [0.13, 0.2, -0.36]], 5, F.gold); paar([[0.045, 0.01, -0.5], [0.06, 0.01, -0.47], [0.2, 0.08, -0.4]], 5, F.hellgold); paar([[0.022, 0.016, -0.575], [0.05, 0.014, -0.545], [0.03, 0.03, -0.535]], 5, F.tusche); paar([[0.012, 0, -0.66], [0.02, 0, -0.63], [0.13, -0.1, -0.6]], 5, F.gold);
    // Flügel: drei spitze Fächer je Seite über den aufgeklappten Ecken
    for (const [a, b, t, c] of [[-0.17, 0.0, [0.64, 0.5, 0.02], F.zinnober], [-0.02, 0.12, [0.6, 0.34, 0.2], F.elfenbein], [0.1, 0.22, [0.48, 0.2, 0.34], F.dunkelrot]]) paar([[0.03, 0.012, a], [0.03, 0.012, b], t], 6, c);
    for (const z of [-0.36, -0.28]) Z.push([[[0, 0.01, z - 0.035], [0, 0.01, z + 0.035], [0, 0.09, z + 0.045]], 4, F.dunkelrot]); for (let i = 0; i < 9; i++) { const z = -0.12 + i * 0.085; Z.push([[[0, 0.01, z - 0.035], [0, 0.01, z + 0.035], [0, 0.085 - 0.004 * i, z + 0.05]], 7, i % 2 ? F.gold : F.dunkelrot]); }
    this.zugabe = Z; const g = this.zg = new THREE.BufferGeometry(), c = new THREE.Color(), C = []; for (const q of Z) { c.set(q[2]); for (let i = 0; i < 3; i++) C.push(c.r, c.g, c.b); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(Z.length * 9), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); this.netz.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, roughness: 0.8, emissive: 0x2a1408 })));
    this.netz.traverse((m) => { m.frustumCulled = false; m.castShadow = false; }); this.werte = f.map(() => 0); this.setze(0);
  }
  // q 0..1 der Geste
  setze(q) {
    const s = (n) => { const [, a, b] = SCHRITTE[n]; return rast((q - a) / (b - a)); }, blitz = (n) => { const [, a, b] = SCHRITTE[n], u = (q - a) / (b - a); return ab(u, 0.05, 0.3) * (1 - ab(u, 0.9, 1.5)); }, los = ab(q, 0.87, 0.95);
    const [, a1, b1] = SCHRITTE[1], u1 = (q - a1) / (b1 - a1), erste = 1.25 * ab(u1, 0, 0.45) * (1 - ab(u1, 0.55, 1)), e = s(2), u = s(3), h = s(4), k = s(5), fl = s(6), sw = s(7), schlag = 0.13 * Math.sin(ab(q, 0.87, 1) * 9) * los, auf = 1 - 0.6 * fl + schlag;
    const W = this.werte; W[0] = W[1] = e * auf; W.offen = auf; W[2] = W[3] = u; W[4] = W[5] = erste + 0.55 * h; W[6] = k; W[7] = h; for (let i = 0; i < 4; i++) W[8 + i] = klemm(sw * 1.6 - i * 0.2) * (1 - 0.25 * los); this.papier.falte(W);
    const l = [blitz(2), blitz(2), blitz(3), blitz(3), Math.max(blitz(1), blitz(4) * 0.7), Math.max(blitz(1), blitz(4) * 0.7), blitz(5), blitz(4), blitz(7), blitz(7), blitz(7), blitz(7)]; l[0] = l[1] = Math.max(l[0], blitz(6)); this.papier.naehteSetze(this.gold, l);
    const P = this.zg.attributes.position.array, wuchs = { 4: h, 5: k, 6: fl, 7: sw }, v = new THREE.Vector3(); let i = 0; for (const [L, n] of this.zugabe) for (const p of L) { const m = Math.max(0.001, wuchs[n]), A = L[0]; v.set(A[0] + (p[0] - A[0]) * m, A[1] + (p[1] - A[1]) * m, A[2] + (p[2] - A[2]) * m); this.papier.lege(v, W); if (n === 6) v.y += schlag * 1.6 * Math.abs(v.x); P.set([v.x, v.y + 0.012 * (n === 7), v.z], i); i += 3; } this.zg.attributes.position.needsUpdate = true; this.zg.computeVertexNormals();
  }
}
