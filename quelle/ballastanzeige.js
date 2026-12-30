// Ballasts Anzeige an den Unterarmen statt im HUD (Ich-Sicht). Zeigt nur Werte, die Regeln stehen in ballast.js.
//   links: Tachometer = Geschwindigkeit · Stahlplatten = Rüstung      rechts: Bremsscheibe mit Zange = E · Bahnsignal = Ultimate
// „Die Bildschirmmitte gehört dem Gegner“ (Justin): alles steht still und ist so lesbar. Wird etwas bereit, bewegt es sich einmal.
import * as THREE from 'three';
import { BALLAST } from './ballast.js';

const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), zahl = (x, sonst) => (Number.isFinite(x) ? x : sonst), weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
export const SKALA = 100;   // Ende des Tachos in km/h
const VON = -2.36, BIS = 2.36, winkel = (kmh) => VON + (BIS - VON) * klemm(kmh / SKALA, 0, 1.02);   // 0 = oben, im Uhrzeigersinn

// EINZIGE Stelle, die Regeln liest. Fehlt ein Wert (Ballast wird umgebaut), gilt der Rückfall daneben. b: Ballast, held: held.js
export function werte(b, held = {}, B = BALLAST) {
  const max = zahl(B.lauf && B.lauf.max, 17), ab = zahl(B.ramme && B.ramme.ab, max * 0.6), dauer = zahl(B.ulti && B.ulti.dauer, 8);
  const aktiv = b.phase === 'aktiv', bereit = b.phase === 'bereit', rad = b.rad ? Object.values(b.rad) : null;
  const ulti = rad ? (rad.filter(Boolean).length + (b.rad.antrieb ? 0 : zahl(b.antrieb, 0) * 0.99)) / Math.max(1, rad.length) : zahl(b.ultiLadung, zahl(b.anteil, 0));
  return {
    kmh: zahl(b.tempo, 0) * 3.6, schnellAb: ab * 3.6, wuchtAb: max * 3.6 * 0.92,
    ruestung: klemm(held.panzerMax > 0 ? held.panzer / held.panzerMax : held.max > 0 ? held.leben / held.max : 1),
    bremse: klemm(1 - zahl(b.bremsUhr, 0) / Math.max(0.1, zahl(B.bremse && B.bremse.abklingen, 6))),   // 1 = bereit
    ulti: bereit || aktiv ? 1 : b.phase === 'abklingen' ? 0 : klemm(ulti), bereit, aktiv, ultiRest: aktiv ? klemm(zahl(b.ultiRest, dauer) / dauer) : 0,
  };
}
// Rüstung in vier Zuständen: 0 geschlossen, 1 verbeult, 2 offen, 3 nur noch das Gestell. Signal: 0 rot, 1 gelb, 2 grün
export const plattenStufe = (r) => (r > 0.75 ? 0 : r > 0.4 ? 1 : r > 0.02 ? 2 : 3);
export const signal = (w) => (w.bereit ? 2 : w.aktiv ? (w.ultiRest > 0.25 ? 2 : 1) : w.ulti >= 0.5 ? 1 : 0);
// kurzes Zughorn aus dem Pfiff der Ultimate
export function horn(klang, d = 0.9) { if (klang && klang.ctx) for (const f of [311, 370, 466]) { klang._ton('sawtooth', f, f * 1.01, d, 0.05); klang._ton('triangle', f * 2, f * 2.01, d, 0.05); } }

// Lage der vier Platten je Zustand: Öffnung am Scharnier, Kippen, Rutschen, Größe
const LAGE = [
  [[0, 0, 0, 1], [0, 0, 0, 1], [0, 0, 0, 1], [0, 0, 0, 1]],
  [[-0.05, -0.05, 0, 1], [-0.16, 0.09, -0.006, 1], [-0.05, -0.08, 0.006, 1], [-0.13, 0.06, 0, 1]],
  [[-0.12, 0.08, 0.008, 1], [-0.85, 0.12, 0.004, 1], [-0.2, -0.16, -0.016, 1], [-0.62, -0.1, -0.008, 1]],
  [[-0.5, 0.2, 0.01, 1], [-0.2, 0, 0.09, 0], [-1.35, -0.3, -0.02, 1], [-0.2, 0, 0.09, 0]],
];

const blatt = (b, h, tu) => { const c = document.createElement('canvas'); c.width = b; c.height = h; tu(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
function zufall(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function zifferblatt(w) {
  return blatt(512, 512, (x) => {
    const z = zufall(11), M = 256, bogen = (a, b, r, br, f) => { x.strokeStyle = f; x.lineWidth = br; x.beginPath(); x.arc(M, M, r, winkel(a) - Math.PI / 2, winkel(b) - Math.PI / 2); x.stroke(); };
    x.fillStyle = '#f2e6c8'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 46; i++) { x.fillStyle = `rgba(${i % 3 ? '176,140,92' : '255,250,232'},${0.05 + 0.06 * z()})`; x.beginPath(); x.ellipse(z() * 512, z() * 512, 30 + z() * 90, 8 + z() * 22, z() * 3, 0, 7); x.fill(); }   // Pinselzüge
    const g = x.createRadialGradient(M, M, 150, M, M, 256); g.addColorStop(0, 'rgba(84,52,86,0)'); g.addColorStop(1, 'rgba(84,52,86,0.42)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    bogen(w.schnellAb, w.wuchtAb, 222, 38, '#f2ab16'); bogen(w.wuchtAb, SKALA, 222, 38, '#c5301f');
    x.save(); x.lineWidth = 7; x.strokeStyle = '#f2e6c8'; for (let k = w.wuchtAb + 2.5; k < SKALA; k += 5) { const a = winkel(k) - Math.PI / 2; x.beginPath(); x.moveTo(M + Math.cos(a - 0.05) * 204, M + Math.sin(a - 0.05) * 204); x.lineTo(M + Math.cos(a + 0.05) * 241, M + Math.sin(a + 0.05) * 241); x.stroke(); } x.restore();   // Schraffur: volle Aufprallkraft
    x.strokeStyle = '#17121c'; x.lineCap = 'round';
    for (let k = 0; k <= SKALA; k += 5) { const a = winkel(k) - Math.PI / 2 + (z() - 0.5) * 0.012, gr = k % 20 === 0; x.lineWidth = gr ? 13 : 6; x.beginPath(); x.moveTo(M + Math.cos(a) * (gr ? 190 : 210), M + Math.sin(a) * (gr ? 190 : 210)); x.lineTo(M + Math.cos(a) * 238, M + Math.sin(a) * 238); x.stroke(); }
    x.fillStyle = '#17121c'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let k = 0; k <= SKALA; k += 20) { const a = winkel(k) - Math.PI / 2, r = k === 100 ? 138 : 146; x.save(); x.translate(M + Math.cos(a) * r, M + Math.sin(a) * r); x.rotate((z() - 0.5) * 0.16); x.font = `900 ${84 + z() * 8}px "Barlow Condensed", "Arial Narrow", sans-serif`; x.fillText(k, 0, 4); x.lineWidth = 2.5; x.strokeStyle = 'rgba(23,18,28,0.6)'; x.strokeText(k, 1.5, 5); x.restore(); }
    x.font = '800 40px "Barlow Condensed", "Arial Narrow", sans-serif'; x.fillText('KM/H', M, 388);
  });
}
// Schutzglas: Kratzer und ein gemalter Lichtstreif, sonst durchsichtig
const glas = () => blatt(256, 256, (x) => { const z = zufall(5); x.lineCap = 'round'; x.fillStyle = 'rgba(255,255,255,0.06)'; x.beginPath(); x.moveTo(40, 96); x.lineTo(150, 6); x.lineTo(186, 14); x.lineTo(26, 146); x.fill(); for (let i = 0; i < 15; i++) { const a = z() * 256, b = z() * 256, l = 14 + z() * 44; x.strokeStyle = `rgba(255,255,255,${0.2 + 0.3 * z()})`; x.lineWidth = 0.8 + z(); x.beginPath(); x.moveTo(a, b); x.lineTo(a + l, b - l * (0.3 + 0.5 * z())); x.stroke(); } });
// Bremsscheibe: geschliffener Stahl mit Löchern und Riefen
const scheibenbild = () => blatt(512, 512, (x) => {
  const z = zufall(3), M = 256; x.fillStyle = '#8d95a0'; x.fillRect(0, 0, 512, 512);
  for (let r = 110; r < 256; r += 3) { x.strokeStyle = `rgba(${z() > 0.5 ? '232,238,244' : '44,34,58'},${0.08 + 0.2 * z()})`; x.lineWidth = 1 + 2.5 * z(); const a = z() * 6.3; x.beginPath(); x.arc(M, M, r, a, a + 2 + z() * 4); x.stroke(); }
  x.fillStyle = 'rgba(52,38,78,0.42)'; x.beginPath(); x.moveTo(M, M); x.arc(M, M, 256, 0.15, 2.1); x.fill(); x.fillStyle = 'rgba(255,255,255,0.2)'; x.beginPath(); x.moveTo(M, M); x.arc(M, M, 256, 3.7, 4.5); x.fill();
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283 + (i % 2) * 0.07, r = i % 2 ? 168 : 214; x.fillStyle = '#17131f'; x.beginPath(); x.arc(M + Math.cos(a) * r, M + Math.sin(a) * r, 11, 0, 7); x.fill(); x.strokeStyle = 'rgba(235,240,246,0.65)'; x.lineWidth = 2.5; x.beginPath(); x.arc(M + Math.cos(a) * r, M + Math.sin(a) * r, 12, 0.4, 2.4); x.stroke(); }
});
// Altes Familienfoto, gemalt: Vater und kleine Tochter von hinten auf dem Bahnsteig, keine Gesichter
const familienfoto = () => blatt(320, 256, (x) => {
  x.fillStyle = '#efe3c6'; x.fillRect(0, 0, 320, 256); x.save(); x.beginPath(); x.rect(14, 12, 292, 212); x.clip();
  const g = x.createLinearGradient(0, 0, 0, 224); g.addColorStop(0, '#d89a52'); g.addColorStop(0.55, '#f0c98a'); g.addColorStop(1, '#8a5c4e'); x.fillStyle = g; x.fillRect(0, 0, 320, 256); x.fillStyle = 'rgba(255,240,200,0.7)'; x.beginPath(); x.arc(226, 74, 30, 0, 7); x.fill();
  x.fillStyle = '#7b4a45'; for (const [a, b, h] of [[14, 36, 74], [52, 30, 96], [84, 44, 60], [130, 26, 104], [260, 50, 86]]) x.fillRect(a, 160 - h, b, h); x.fillStyle = '#5a3a46'; x.beginPath(); x.moveTo(0, 224); x.lineTo(0, 172); x.lineTo(320, 158); x.lineTo(320, 224); x.fill(); x.strokeStyle = '#e2b34a'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 184); x.lineTo(320, 170); x.stroke();
  x.fillStyle = '#9aa0a6'; x.fillRect(196, 104, 124, 58); x.fillStyle = '#4a4250'; for (const q of [206, 240, 274]) x.fillRect(q, 114, 24, 22); x.fillStyle = '#a3402f'; x.fillRect(196, 146, 124, 7);
  x.fillStyle = '#2b2f4a'; x.beginPath(); x.roundRect(82, 92, 56, 78, 14); x.fill(); x.fillRect(86, 160, 20, 50); x.fillRect(114, 160, 20, 50); x.fillStyle = '#7a4b34'; x.beginPath(); x.arc(110, 76, 19, 0, 7); x.fill(); x.fillStyle = '#1d1822'; x.beginPath(); x.arc(110, 74, 19, 2.9, 6.5); x.fill(); x.fillStyle = '#2b2f4a'; x.beginPath(); x.roundRect(88, 50, 44, 17, 6); x.fill();
  x.strokeStyle = '#2b2f4a'; x.lineWidth = 13; x.lineCap = 'round'; x.beginPath(); x.moveTo(134, 104); x.lineTo(152, 146); x.stroke(); x.strokeStyle = '#7a4b34'; x.lineWidth = 7; x.beginPath(); x.moveTo(153, 148); x.lineTo(166, 160); x.stroke();
  x.fillStyle = '#c4473c'; x.beginPath(); x.moveTo(176, 144); x.lineTo(156, 194); x.lineTo(198, 194); x.fill(); x.fillStyle = '#3a2620'; x.beginPath(); x.arc(176, 134, 14, 0, 7); x.fill(); x.beginPath(); x.ellipse(162, 142, 5, 12, 0.3, 0, 7); x.ellipse(190, 142, 5, 12, -0.3, 0, 7); x.fill(); x.fillRect(166, 192, 7, 20); x.fillRect(181, 192, 7, 20);
  x.restore(); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#ecd2a0'; x.fillRect(0, 0, 320, 256); x.globalCompositeOperation = 'source-over'; x.strokeStyle = 'rgba(255,248,226,0.75)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, 96); x.lineTo(110, 120); x.lineTo(320, 104); x.moveTo(236, 0); x.lineTo(228, 256); x.stroke(); x.fillStyle = 'rgba(96,60,50,0.35)'; x.beginPath(); x.moveTo(320, 214); x.lineTo(280, 256); x.lineTo(320, 256); x.fill();
});

const _v = new THREE.Vector3(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4(), _k = new THREE.Color();
const LICHT = [[1.0, 0.035, 0.02], [1.15, 0.56, 0.03], [0.025, 0.55, 0.12]], MATT = [0x561310, 0x5c3f0c, 0x0e4224];

export class Ballastanzeige {
  // arme: [links, rechts] aus ballastbild.js in Ruhehaltung; puste(arm, n, gross): Dampf; horn(): kurzes Signal, wenn die Ultimate bereit wird
  constructor(arme, { puste = () => {}, horn: tuten = () => {} } = {}) {
    this.L = arme[0].T; this.R = arme[1].T; this.puste = puste; this.tuten = tuten; this.w = null; this.nadel = 0; this.nadelV = 0; this.alt = 0; this.stufe = 0; this.platten = LAGE[0].map((p) => [...p]); this.neuUhr = 9; this.hitze = 0; this.zange = 1; this.zangeV = 0; this.blende = 0; this.blendeV = 0; this.lampe = 0; this.ruheUhr = 0; this.luftUhr = 3; this.klappe = 0;
    this.L.tacho.userData.anzeige = this; for (const n of ['tacho']) this._zumAuge(this.L[n], 0.72); for (const n of ['scheibe', 'signal']) this._zumAuge(this.R[n], n === 'signal' ? 0.9 : 0.7);
    this.R.scheibe.scale.setScalar(0.9);
    const T = THREE, dazu = (wo, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); wo.add(o); return o; };
    // ---- Tacho
    const t = this.L.tacho; dazu(t, new T.CircleGeometry(0.083, 48), new T.MeshBasicMaterial({ map: zifferblatt(werte({})), color: 0xe4dfe6 }), 0, 0, 0.0145);
    const rot = new T.MeshStandardMaterial({ color: 0xc9221a, roughness: 0.34, metalness: 0.45, emissive: 0x4a0805 }), f = new T.Shape(); f.moveTo(-0.0052, -0.02); f.lineTo(0.0052, -0.02); f.lineTo(0.0034, 0.05); f.lineTo(0, 0.069); f.lineTo(-0.0034, 0.05);
    this.zeiger = new T.Group(); this.zeiger.position.z = 0.0195; t.add(this.zeiger); dazu(this.zeiger, new T.ExtrudeGeometry(f, { depth: 0.0022, bevelEnabled: true, bevelSize: 0.0008, bevelThickness: 0.0008, bevelSegments: 1 }), rot);
    const sch = dazu(this.zeiger, new T.ShapeGeometry(f), new T.MeshBasicMaterial({ color: 0x3a2440, transparent: true, opacity: 0.4, depthWrite: false }), 0, 0, -0.0042); this.schatten = sch;
    dazu(this.zeiger, new T.CylinderGeometry(0.0105, 0.0125, 0.007, 16).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: 0xb98a3a, roughness: 0.35, metalness: 0.65 }), 0, 0, 0.003);
    const gl = dazu(t, new T.CircleGeometry(0.083, 40), new T.MeshBasicMaterial({ map: glas(), transparent: true, depthWrite: false }), 0, 0, 0.0275); gl.renderOrder = 3;
    // ---- Bremsscheibe
    this.stahl = new T.MeshStandardMaterial({ map: (this.riefen = scheibenbild()), emissiveMap: this.riefen, roughness: 0.38, metalness: 0.5, emissive: 0xffffff, emissiveIntensity: 1 }); this.stahl.emissive.setRGB(0, 0, 0);
    dazu(this.R.scheibe, new T.RingGeometry(0.036, 0.085, 48), this.stahl, 0, 0, 0.0132);
    // ---- Signal: drei Gläser im Fächer, eines steht vor der Lampe
    this.glaeser = [0, 1, 2].map((i) => dazu(this.R['glas_' + i], new T.SphereGeometry(0.0205, 18, 8, 0, 6.2832, 0, 1.35).rotateX(Math.PI / 2).scale(1, 1, 0.4), new T.MeshBasicMaterial({ color: MATT[i] }), 0, 0, 0.002));
    // ---- Klappe mit dem Familienfoto (Innenseite)
    dazu(this.L.deckel, new T.PlaneGeometry(0.128, 0.102).rotateX(Math.PI).rotateZ(Math.PI), new T.MeshBasicMaterial({ map: familienfoto(), color: 0xd8d2da }), 0.09, 0, -0.0065);
  }

  // Bauteil so drehen, dass seine Vorderseite (z) zum Auge zeigt und oben auch im Bild oben ist
  _zumAuge(k, stark) {
    k.updateWorldMatrix(true, false); let wurzel = k; while (wurzel.parent && !wurzel.userData.auge) wurzel = wurzel.parent;
    const ort = wurzel.worldToLocal(k.getWorldPosition(_v)).clone(), P = _m.copy(wurzel.matrixWorld).invert().multiply(k.parent.matrixWorld).clone(), q = new THREE.Quaternion().setFromRotationMatrix(P.extractRotation(P)).invert();
    const n0 = _z.set(0, 0, 1).applyQuaternion(q.clone().invert()).clone(); _z.copy(ort).negate().normalize().multiplyScalar(stark).addScaledVector(n0, 1 - stark).normalize(); _x.set(0, 1, 0).cross(_z).normalize(); _y.crossVectors(_z, _x);
    k.quaternion.copy(q).multiply(new THREE.Quaternion().setFromRotationMatrix(_m.makeBasis(_x, _y, _z)));
  }

  // auf: 0..1, wie weit die Klappe über dem Foto offen steht (F). ruhe: kein Gegner nah und nichts zu tun
  schritt(dt, b, held, { ruhe = false, auf = 0 } = {}) {
    const w = this.w = werte(b, held), L = this.L, R = this.R; dt = Math.min(dt, 0.05);
    // Tacho: Zeiger mit Trägheit, zittert nur beim Beschleunigen
    const schub = klemm((w.kmh - this.alt) / Math.max(dt, 1e-3) / 18); this.alt = w.kmh; this.schub = (this.schub || 0) + (schub - (this.schub || 0)) * Math.min(1, 8 * dt); this.zeit = (this.zeit || 0) + dt;
    this.nadelV += ((w.kmh - this.nadel) * 150 - this.nadelV * 19) * dt; this.nadel += this.nadelV * dt; if (Math.abs(w.kmh - this.nadel) < 0.05 && Math.abs(this.nadelV) < 0.5) { this.nadel = w.kmh; this.nadelV = 0; }
    this.zeiger.rotation.z = -winkel(Math.max(0, this.nadel)) + (this.schub > 0.05 ? Math.sin(this.zeit * 63) * 0.012 * this.schub : 0); this.schatten.position.x = 0.0025 * Math.cos(this.zeiger.rotation.z); this.schatten.position.y = -0.0025 * Math.cos(this.zeiger.rotation.z);
    // Rüstung: bricht sofort auf, fährt Platte für Platte wieder zu
    const s = plattenStufe(w.ruestung); if (s !== this.stufe) { if (s < this.stufe) this.neuUhr = 0; else this.neuUhr = 9; this.stufe = s; } this.neuUhr += dt;
    this.platten.forEach((p, i) => {
      if (this.neuUhr >= 9 || this.neuUhr > i * 0.13) for (let j = 0; j < 4; j++) p[j] += (LAGE[s][i][j] - p[j]) * (1 - Math.exp(-(this.neuUhr < 9 ? 11 : 24) * dt));
      const k = L['panzer_' + i], o = k.userData.ort || (k.userData.ort = k.position.clone()); k.rotation.set(0, p[0], p[1]); k.position.set(o.x, o.y + p[2], o.z - 0.05 * (1 - p[3])); k.scale.setScalar(Math.max(0.0001, p[3])); L['delle_' + i].scale.setScalar(s && i !== 0 ? 1 : 0.0001);
    });
    // E: beim Bremsen glüht die Scheibe, die Zange klemmt; abgekühlt springt sie auf
    const kalt = w.bremse >= 0.999; this.hitze += ((kalt ? 0 : Math.pow(1 - w.bremse, 0.8)) - this.hitze) * Math.min(1, 14 * dt); if (this.hitze < 0.004) this.hitze = 0;
    const h = this.hitze; this.stahl.emissive.setRGB(1.3 * weich(h * 1.5), 0.34 * weich(h * 1.3 - 0.3), 0.02 * h); this.stahl.color.setRGB(1 - 0.7 * weich(h * 3), 1 - 0.88 * weich(h * 3), 1 - 0.86 * weich(h * 3));
    this.zangeV += (((kalt ? 1 : 0.42 * w.bremse) - this.zange) * 260 - this.zangeV * 22) * dt; this.zange += this.zangeV * dt; const zo = R.zange.userData.ort || (R.zange.userData.ort = R.zange.position.clone()); R.zange.position.set(zo.x - 0.026 * this.zange, zo.y + 0.018 * this.zange, zo.z);
    // Ultimate: der Fächer dreht das nächste Glas vor die Lampe und federt einmal nach
    const z = signal(w); if (w.bereit && !this.warBereit) { this.tuten(); this.puste(1, 1, 0.5); } this.warBereit = w.bereit; this.signal = z;
    this.blendeV += ((z - this.blende) * 190 - this.blendeV * 17) * dt; this.blende += this.blendeV * dt; if (Math.abs(z - this.blende) < 0.002 && Math.abs(this.blendeV) < 0.02) { this.blende = z; this.blendeV = 0; } R.faecher.rotation.z = (this.blende - 1) * FAECHER;
    this.glaeser.forEach((g, i) => { const an = klemm(1 - Math.abs(this.blende - i) * 2.4); g.material.color.setHex(MATT[i]).lerp(_k.setRGB(...LICHT[i]), an); });
    // außer Kampf: nach 5 s entweicht ab und zu etwas Druckluft
    this.ruheUhr = ruhe ? this.ruheUhr + dt : 0; if (this.ruheUhr > 5 && (this.luftUhr -= dt) <= 0) { this.luftUhr = 11; this.puste(0, 2, 0.6); }
    this.klappe += (auf - this.klappe) * Math.min(1, 9 * dt); L.deckel.rotation.y = 0.0001 - 2.55 * weich(this.klappe);
  }
}
export const FAECHER = 0.95;   // Winkel zwischen den Gläsern
