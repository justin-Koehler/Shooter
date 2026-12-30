// Ballasts Anzug ORBIT HRS-09 „Rumble“, ganz im Code gebaut: die Figur (Heldenwahl, Mitspieler) und der Unterarm für die Ego-Sicht.
// Gleiche Form wie die Modelle aus helden.glb (modelle.js): { teile: [{ art, geo }], kinder, pos, quat }, Eckpunktfarben, Blick nach +z.
// Farben nach doku/stil.md: Marineblau und Sicherheitsgelb, dazu das Orange der Schwungräder.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const F = { blau: '#2b3f66', blauD: '#1b2742', gelb: '#f7b51d', gelbD: '#c98a12', stahl: '#8d97a3', dunkel: '#23272f', gummi: '#16181d', chrom: '#cfd6dd', orange: '#ff7a1f', glut: '#ffb050',
  haut: '#b97a55', bart: '#1c1715', grau: '#5a5552', papier: '#f6f0df', rosa: '#ff7fb4', rot: '#ff3b30', creme: '#e9dfc9', weiss: '#ffffff' };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();

export class Bau {
  constructor() { this.arten = {}; }
  // geo in die Sammlung der Art: an pos, gedreht um rot (XYZ), unten etwas dunkler
  dazu(art, farbe, geo, pos = [0, 0, 0], rot = [0, 0, 0], mass = [1, 1, 1]) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    _m.compose(_p.set(...pos), _q.setFromEuler(_e.set(...rot)), _s.set(...mass)); g.applyMatrix4(_m);
    for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
    g.computeBoundingBox();
    const P = g.attributes.position, y0 = g.boundingBox.min.y, h = Math.max(0.02, g.boundingBox.max.y - y0), c = new Float32Array(P.count * 3), leucht = /^leucht/.test(art);
    _c.set(farbe);
    for (let i = 0; i < P.count; i++) { const f = leucht ? 1 : 0.8 + 0.28 * (P.getY(i) - y0) / h; c[i * 3] = _c.r * f; c[i * 3 + 1] = _c.g * f; c[i * 3 + 2] = _c.b * f; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    (this.arten[art] || (this.arten[art] = [])).push(g);
    return this;
  }
  kasten(art, f, w, h, d, r, pos, rot) { return this.dazu(art, f, new RoundedBoxGeometry(w, h, d, Math.max(w, h, d) > 0.16 ? 2 : 1, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), pos, rot); }
  rohr(art, f, r0, r1, h, pos, rot, n = r1 > 0.06 ? 18 : 10) { return this.dazu(art, f, new THREE.CylinderGeometry(r0, r1, h, n), pos, rot); }
  ring(art, f, r, d, pos, rot, n = 22) { return this.dazu(art, f, new THREE.TorusGeometry(r, d, 6, n), pos, rot); }
  kugel(art, f, r, pos, mass, rot) { return this.dazu(art, f, new THREE.SphereGeometry(r, r > 0.06 ? 18 : 10, r > 0.06 ? 12 : 7), pos, rot, mass); }
  dreh(art, f, punkte, pos, rot, mass, n = 22) { return this.dazu(art, f, new THREE.LatheGeometry(punkte.map(([x, y]) => new THREE.Vector2(x, y)), n), pos, rot, mass); }
  schlauch(art, f, r, punkte) { return this.dazu(art, f, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte.map((p) => new THREE.Vector3(...p))), 12, r, 6)); }
  schrauben(punkte, r = 0.011, rot = [Math.PI / 2, 0, 0]) { for (const p of punkte) this.rohr('metall', F.chrom, r, r, 0.012, p, rot, 6); return this; }
  // Warnstreifen: schräge dunkle Balken auf einer Platte, Fläche nach +z
  streifen(w, h, pos, rot = [0, 0, 0], n = 4) {
    const s = new THREE.Shape(), b = w / (n * 2), k = h * 0.55; let geos = [];
    for (let i = 0; i < n; i++) { const x = -w / 2 + i * 2 * b + b * 0.5; const q = new THREE.Shape(); q.moveTo(x, -h / 2); q.lineTo(x + b, -h / 2); q.lineTo(Math.min(w / 2, x + b + k), h / 2); q.lineTo(Math.min(w / 2, x + k), h / 2); geos.push(new THREE.ShapeGeometry(q)); }
    return this.dazu('stoff', F.dunkel, mergeGeometries(geos.map((g) => g.toNonIndexed())), pos, rot);
  }
  fertig(name, pos = [0, 0, 0], kinder = {}, rot = [0, 0, 0]) {
    return { name, teile: Object.entries(this.arten).map(([art, L]) => ({ art, geo: mergeGeometries(L) })), kinder, pos: new THREE.Vector3(...pos), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)) };
  }
}

const stern = (r) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832 + Math.PI / 2, q = i % 2 ? r * 0.45 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return new THREE.ShapeGeometry(s); };

// Unterarm mit Faust: Ellbogen im Ursprung, Faust bei y = -0.68, Handrücken nach +z. s: +1 linker, -1 rechter Arm (Außenseite in x)
export function unterarm(s, ego = false) {
  const b = new Bau();
  if (!ego) { b.kugel('metall', F.stahl, 0.1, [0, 0, 0]); b.rohr('metall', F.dunkel, 0.045, 0.045, 0.25, [0, 0, 0], [0, 0, Math.PI / 2]); }
  // Kern und gelber Panzer, zur Faust hin breiter
  b.dreh('gummi', F.dunkel, [[0.001, -0.56], [0.12, -0.56], [0.13, -0.5], [0.105, -0.3], [0.09, -0.06], [0.001, -0.06]]);
  b.dreh('lack', F.gelb, [[0.13, -0.5], [0.168, -0.5], [0.186, -0.47], [0.19, -0.38], [0.165, -0.2], [0.14, -0.13], [0.118, -0.12]], [0, 0, 0.01], [0, 0, 0], [1.02, 1, 1.08]);
  b.kasten('lack', F.gelb, 0.24, 0.34, 0.1, 0.035, [0, -0.33, 0.15], [-0.1, 0, 0]);
  b.kasten('lack', F.gelbD, 0.17, 0.2, 0.03, 0.012, [0, -0.3, 0.2], [-0.1, 0, 0]);
  b.kasten('lack', F.blau, 0.06, 0.3, 0.2, 0.025, [s * 0.18, -0.33, 0.01]); b.kasten('lack', F.blauD, 0.05, 0.24, 0.16, 0.02, [-s * 0.18, -0.34, 0]);
  b.streifen(0.15, 0.075, [0, -0.445, 0.211], [-0.1, 0, 0], 3);
  // Manschette und Kolben
  b.ring('metall', F.stahl, 0.15, 0.022, [0, -0.535, 0], [Math.PI / 2, 0, 0]); b.ring('gummi', F.gummi, 0.135, 0.02, [0, -0.57, 0], [Math.PI / 2, 0, 0]);
  for (const x of [-0.105, 0.105]) { b.rohr('metall', F.dunkel, 0.026, 0.026, 0.22, [x, -0.2, -0.13]); b.rohr('metall', F.chrom, 0.015, 0.015, 0.26, [x, -0.42, -0.13]); b.kugel('metall', F.stahl, 0.027, [x, -0.545, -0.125]); }
  b.schrauben([[-0.095, -0.2, 0.196], [0.095, -0.2, 0.196], [-0.095, -0.47, 0.207], [0.095, -0.47, 0.207]]);
  // Fassungen der drei Anzeigen (die Lichter selbst setzt ballastbild.js)
  for (let i = 0; i < 3; i++) b.rohr('metall', F.dunkel, 0.027, 0.03, 0.018, [(i - 1) * 0.056, -0.29 + (i === 1 ? 0.035 : 0), 0.219], [Math.PI / 2 - 0.1, 0, 0]);
  // Faust: Handrücken, vier Finger mit Knöchelplatten, Daumen
  b.kasten('gummi', F.gummi, 0.235, 0.17, 0.2, 0.055, [0, -0.66, 0.005]); b.kasten('lack', F.blau, 0.2, 0.13, 0.05, 0.022, [0, -0.645, 0.105], [0.12, 0, 0]);
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.058, l = i === 0 || i === 3 ? 0.9 : 1;
    b.kasten('gummi', F.dunkel, 0.054, 0.07 * l, 0.09, 0.022, [x, -0.755, 0.06]); b.kasten('gummi', F.gummi, 0.052, 0.05, 0.1 * l, 0.02, [x, -0.775, -0.02]); b.kasten('gummi', F.dunkel, 0.05, 0.085, 0.045, 0.018, [x, -0.73, -0.085]);
    b.kasten('metall', F.stahl, 0.047, 0.032, 0.062, 0.012, [x, -0.788, 0.07], [0.3, 0, 0]);
  }
  b.kasten('gummi', F.dunkel, 0.055, 0.11, 0.06, 0.025, [-s * 0.125, -0.67, -0.05], [0.5, 0, s * 0.25]); b.kasten('gummi', F.gummi, 0.05, 0.05, 0.1, 0.022, [-s * 0.095, -0.735, -0.105], [0, -s * 0.5, 0]);
  if (s > 0) {   // links: Seilwinde mit Enterhaken, Brawlers-Aufkleber
    b.rohr('metall', F.dunkel, 0.062, 0.062, 0.075, [s * 0.235, -0.27, 0.02], [0, 0, Math.PI / 2]); b.ring('metall', F.stahl, 0.055, 0.012, [s * 0.275, -0.27, 0.02], [0, Math.PI / 2, 0]);
    b.rohr('metall', F.stahl, 0.028, 0.034, 0.2, [s * 0.232, -0.42, 0.02]); b.rohr('metall', F.chrom, 0.012, 0.012, 0.09, [s * 0.232, -0.55, 0.02]);
    for (let i = 0; i < 3; i++) { const a = i * 2.094; b.kasten('metall', F.gelb, 0.012, 0.06, 0.018, 0.005, [s * 0.232 + Math.cos(a) * 0.025, -0.565, 0.02 + Math.sin(a) * 0.025], [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6]); }
    b.rohr('stoff', F.creme, 0.028, 0.028, 0.004, [-0.03, -0.375, 0.215], [Math.PI / 2 - 0.1, 0, 0]); b.rohr('stoff', F.rot, 0.02, 0.02, 0.005, [-0.03, -0.375, 0.216], [Math.PI / 2 - 0.1, 0, 0], 5);
  } else {   // rechts: Mias rosa Stern auf dem Handschuh, Patchs Smiley
    b.dazu('stoff', F.rosa, stern(0.034), [0.03, -0.64, 0.133], [0.12, 0, 0.2]);
    b.rohr('stoff', F.papier, 0.021, 0.021, 0.004, [0.045, -0.375, 0.215], [Math.PI / 2 - 0.1, 0, 0]);
    for (const x of [-0.007, 0.007]) b.rohr('stoff', F.dunkel, 0.003, 0.003, 0.006, [0.045 + x, -0.369, 0.216], [Math.PI / 2 - 0.1, 0, 0], 8);
    b.dazu('stoff', F.dunkel, new THREE.TorusGeometry(0.01, 0.002, 5, 10, Math.PI), [0.045, -0.377, 0.218], [-0.1, 0, Math.PI]);
  }
  return b;
}

// ein Schwungrad: Gehäuse außen, Läufer als eigenes Teil (dreht um z)
function rad(b, x, y, z, r) {
  b.dreh('metall', F.stahl, [[r * 0.98, 0], [r * 1.16, 0.01], [r * 1.2, 0.05], [r * 1.14, 0.1], [r * 0.99, 0.1], [r * 0.97, 0.05]], [x, y, z], [-Math.PI / 2, 0, 0]);
  b.rohr('metall', F.dunkel, r, r, 0.03, [x, y, z - 0.005], [Math.PI / 2, 0, 0], 32);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; b.rohr('metall', F.chrom, 0.011, 0.011, 0.014, [x + Math.cos(a) * r * 1.13, y + Math.sin(a) * r * 1.13, z - 0.095], [Math.PI / 2, 0, 0], 6); }
}
function laeufer(r) {
  const b = new Bau();
  b.ring('leucht', F.orange, r * 0.82, 0.014, [0, 0, 0], [0, 0, 0], 36);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; b.kasten('kupfer', i % 3 ? F.orange : '#d95f12', r * 0.62, r * 0.3, 0.012, 0.005, [Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, 0], [0.5 * Math.sin(a), -0.5 * Math.cos(a), a]); }
  b.rohr('metall', F.stahl, r * 0.24, r * 0.28, 0.05, [0, 0, -0.012], [-Math.PI / 2, 0, 0]); b.rohr('leucht', F.glut, r * 0.09, r * 0.09, 0.012, [0, 0, -0.04], [Math.PI / 2, 0, 0], 12);
  return b;
}
export const RAD_ORTE = [[0, 0.62, -0.42, 0.16], [0.19, 0.31, -0.42, 0.16], [-0.19, 0.31, -0.42, 0.16]];   // im Rumpf: Antrieb oben, Einschlag, Trägheit

function kopf() {
  const b = new Bau();
  b.rohr('stoff', F.haut, 0.075, 0.09, 0.14, [0, -0.02, 0]);
  b.kasten('stoff', F.haut, 0.215, 0.25, 0.225, 0.085, [0, 0.14, 0.02]); b.kasten('stoff', F.haut, 0.19, 0.12, 0.2, 0.06, [0, 0.055, 0.035]);
  for (const s of [-1, 1]) {
    b.kugel('stoff', F.haut, 0.03, [s * 0.112, 0.135, 0.01], [0.5, 1, 0.8]);
    b.kugel('stoff', F.weiss, 0.021, [s * 0.048, 0.157, 0.118], [1.15, 0.75, 0.5]); b.kugel('stoff', '#4a2c18', 0.0115, [s * 0.046, 0.156, 0.127], [1, 1, 0.5]); b.kugel('stoff', '#100c0a', 0.006, [s * 0.046, 0.156, 0.1325], [1, 1, 0.5]);
    b.kasten('stoff', F.haut, 0.062, 0.016, 0.03, 0.007, [s * 0.048, 0.173, 0.122], [0.2, 0, -s * 0.06]);   // Lid
    b.kasten('stoff', F.bart, 0.075, 0.021, 0.03, 0.009, [s * 0.05, 0.194, 0.127], [0, s * -0.15, -s * 0.1]);
    b.kasten('stoff', F.grau, 0.02, 0.085, 0.085, 0.009, [s * 0.103, 0.195, 0.04]);   // graue Schläfen
    b.kasten('stoff', F.bart, 0.024, 0.13, 0.1, 0.012, [s * 0.103, 0.085, 0.045]);
  }
  b.kasten('stoff', F.haut, 0.042, 0.075, 0.05, 0.018, [0, 0.13, 0.138], [-0.15, 0, 0]); b.kasten('stoff', F.haut, 0.062, 0.03, 0.04, 0.014, [0, 0.104, 0.142]);
  // Vollbart: Kinnmasse, Schnurrbart, Mund
  b.kasten('stoff', F.bart, 0.205, 0.105, 0.12, 0.045, [0, 0.03, 0.085]); b.kasten('stoff', F.bart, 0.13, 0.07, 0.07, 0.03, [0, -0.012, 0.115]); b.kasten('stoff', F.bart, 0.115, 0.028, 0.035, 0.013, [0, 0.083, 0.143]);
  b.kasten('stoff', '#8f4f3d', 0.062, 0.014, 0.02, 0.006, [0, 0.062, 0.147]);
  // Haar
  b.kasten('stoff', F.bart, 0.222, 0.085, 0.235, 0.04, [0, 0.262, 0.004]); b.kasten('stoff', F.bart, 0.215, 0.17, 0.07, 0.03, [0, 0.185, -0.08]); b.kasten('stoff', F.bart, 0.17, 0.04, 0.05, 0.018, [0, 0.262, 0.108], [0.3, 0, 0]);
  return b;
}

function rumpf() {
  const b = new Bau();   // Ursprung: Hüfte (y = 1.12 über dem Boden)
  b.kasten('lack', F.blauD, 0.54, 0.2, 0.36, 0.08, [0, 0.0, 0]); b.kasten('lack', F.blau, 0.16, 0.24, 0.3, 0.06, [0, -0.1, 0]); b.kasten('gummi', F.dunkel, 0.4, 0.2, 0.3, 0.08, [0, 0.15, 0]);
  for (let i = 0; i < 3; i++) b.kasten('lack', i % 2 ? F.blauD : F.blau, 0.44 + i * 0.04, 0.075, 0.33 + i * 0.015, 0.03, [0, 0.11 + i * 0.068, 0.01]);
  // Brustkorb
  b.kasten('lack', F.blau, 0.74, 0.42, 0.46, 0.13, [0, 0.5, 0]); b.kasten('lack', F.blauD, 0.6, 0.18, 0.42, 0.07, [0, 0.34, 0.01]);
  for (const s of [-1, 1]) {
    b.kasten('lack', F.gelb, 0.24, 0.27, 0.1, 0.045, [s * 0.205, 0.545, 0.215], [-0.12, s * 0.22, 0]); b.kasten('lack', F.gelbD, 0.17, 0.05, 0.03, 0.012, [s * 0.212, 0.63, 0.262], [-0.12, s * 0.22, 0]);
    b.schrauben([[s * 0.13, 0.45, 0.272], [s * 0.29, 0.45, 0.24], [s * 0.3, 0.65, 0.215]]);
    b.rohr('metall', F.stahl, 0.03, 0.03, 0.2, [s * 0.2, 0.2, 0.15], [0.15, 0, s * -0.15]); b.rohr('metall', F.chrom, 0.017, 0.017, 0.3, [s * 0.215, 0.27, 0.165], [0.15, 0, s * -0.15]);
    b.kasten('lack', F.gelb, 0.05, 0.16, 0.24, 0.02, [s * 0.36, 0.38, 0]);
    // Kragen aus Stahl, Schläuche vom Rücken zur Schulter
    b.schlauch('gummi', F.gummi, 0.026, [[s * 0.12, 0.62, -0.3], [s * 0.26, 0.8, -0.26], [s * 0.33, 0.77, -0.06], [s * 0.34, 0.62, 0.12]]);
    b.schlauch('gummi', '#3a2a20', 0.019, [[s * 0.3, 0.3, -0.3], [s * 0.42, 0.42, -0.22], [s * 0.41, 0.6, -0.12]]);
  }
  b.dreh('metall', F.stahl, [[0.13, 0], [0.19, 0], [0.205, 0.03], [0.195, 0.1], [0.165, 0.115], [0.145, 0.1]], [0, 0.67, 0.02], [0.12, 0, 0], [1.05, 1, 0.95]);
  // Mias Zeichnung hinter der Schutzplatte: gelber Riese mit drei Rädern
  b.kasten('metall', F.stahl, 0.18, 0.2, 0.05, 0.02, [0, 0.53, 0.235], [-0.1, 0, 0]); b.kasten('stoff', F.papier, 0.145, 0.165, 0.01, 0.004, [0, 0.531, 0.262], [-0.1, 0, 0]);
  { const z = 0.2695, m = (f, w, h, x, y, r = 0) => b.dazu('stoff', f, new THREE.PlaneGeometry(w, h), [x, 0.531 + y, z - y * -0.1], [-0.1, 0, r]);
    m('#ffcf2e', 0.05, 0.055, 0.004, 0); m('#ffcf2e', 0.026, 0.024, 0.006, 0.042, 0.1); m('#ffcf2e', 0.05, 0.014, -0.038, 0.012, 0.7); m('#ffcf2e', 0.05, 0.014, 0.045, 0.014, -0.7); m('#3466c9', 0.016, 0.04, -0.008, -0.045, 0.1); m('#3466c9', 0.016, 0.04, 0.018, -0.045, -0.1);
    for (const [x, y] of [[0.004, 0.012], [-0.009, -0.012], [0.016, -0.012]]) b.dazu('stoff', F.orange, new THREE.CircleGeometry(0.008, 10), [x, 0.531 + y, z + 0.0015 + y * 0.1], [-0.1, 0, 0]);
    b.dazu('stoff', F.rosa, stern(0.012), [-0.048, 0.531 + 0.058, z + 0.006], [-0.1, 0, 0.3]); }
  // Gürtel mit Schlüsselbund, Warnstreifen
  b.kasten('gummi', F.dunkel, 0.5, 0.07, 0.37, 0.03, [0, 0.06, 0]); b.kasten('metall', F.stahl, 0.11, 0.08, 0.03, 0.012, [0, 0.06, 0.19]); b.kasten('lack', F.gelb, 0.09, 0.11, 0.06, 0.02, [0.18, 0.05, 0.18]); b.kasten('lack', F.gelb, 0.09, 0.11, 0.06, 0.02, [-0.18, 0.05, 0.18]);
  b.ring('metall', F.chrom, 0.024, 0.004, [-0.24, -0.02, 0.15], [0, 0.6, 0], 14); for (let i = 0; i < 3; i++) b.kasten('metall', i ? F.chrom : F.gelbD, 0.012, 0.055, 0.004, 0.002, [-0.24 + (i - 1) * 0.012, -0.068, 0.15], [0, 0.6, (i - 1) * 0.25]);
  // Rücken: Triebwerksblock mit drei Schwungrädern
  b.kasten('lack', F.blauD, 0.62, 0.5, 0.2, 0.08, [0, 0.46, -0.24]); b.kasten('lack', F.blau, 0.34, 0.3, 0.16, 0.07, [0, 0.66, -0.27]); b.kasten('metall', F.dunkel, 0.12, 0.2, 0.08, 0.02, [0, 0.38, -0.35]);
  b.kasten('metall', F.stahl, 0.3, 0.07, 0.08, 0.02, [0, 0.13, -0.24]); b.streifen(0.24, 0.045, [0, 0.13, -0.283], [0, Math.PI, 0], 5);
  for (const [x, y, z, r] of RAD_ORTE) rad(b, x, y, z + 0.06, r);
  // Warnlicht auf der linken Schulter
  b.rohr('metall', F.dunkel, 0.035, 0.04, 0.03, [0.2, 0.735, -0.14]); b.kugel('leucht', F.orange, 0.03, [0.2, 0.765, -0.14], [1, 1.2, 1]);
  return b;
}

function arm(s) {
  const b = new Bau();   // Schulter im Ursprung, hängt nach unten
  b.kugel('metall', F.stahl, 0.115, [0, 0, 0]);
  b.rohr('gummi', F.dunkel, 0.088, 0.08, 0.34, [0, -0.19, 0]); for (let i = 0; i < 4; i++) b.ring('gummi', i % 2 ? F.gummi : '#5b626d', 0.082, 0.021, [0, -0.13 - i * 0.055, 0], [Math.PI / 2, 0, 0], 22);
  b.kasten('lack', F.creme, 0.13, 0.15, 0.05, 0.02, [s * 0.02, -0.22, 0.09]); b.rohr('metall', F.chrom, 0.016, 0.016, 0.3, [s * 0.09, -0.22, -0.05], [0.1, 0, 0]);
  // Schulterpanzer: Schale, dunkle Kante, Zugnummer, Warnstreifen
  b.dazu('lack', F.gelb, new THREE.SphereGeometry(0.215, 24, 10, 0, 6.2832, 0, 1.75), [s * 0.045, 0.005, 0], [0, 0, -s * 0.38], [1.02, 0.95, 1.12]);
  b.dazu('lack', F.gelbD, new THREE.TorusGeometry(0.213, 0.017, 6, 28).rotateX(Math.PI / 2).translate(0, -0.036, 0), [s * 0.045, 0.005, 0], [0, 0, -s * 0.38], [1.02, 0.95, 1.12]);
  b.dazu('lack', F.blau, new THREE.TorusGeometry(0.207, 0.026, 6, 16, 2.1).rotateY(Math.PI / 2).rotateX(-0.52), [s * 0.045, 0.005, 0], [0, 0, -s * 0.38], [1.9, 0.98, 1.14]);
  b.kasten('stoff', F.papier, 0.12, 0.065, 0.02, 0.008, [s * 0.06, 0.03, 0.236], [-0.1, s * 0.12, 0]);
  // „9“ des letzten Zuges
  b.dazu('stoff', F.dunkel, new THREE.TorusGeometry(0.011, 0.004, 6, 14), [s * 0.06, 0.04, 0.248], [-0.1, s * 0.12, 0]); b.kasten('stoff', F.dunkel, 0.007, 0.03, 0.006, 0.002, [s * 0.06 + 0.011, 0.028, 0.248], [-0.1, s * 0.12, 0]);
  return b;
}

function bein(s) {
  const b = new Bau();   // Hüftgelenk im Ursprung, Sohle bei y = -1.02
  b.kugel('metall', F.stahl, 0.11, [0, 0, 0]); b.dreh('lack', F.blauD, [[0.001, -0.46], [0.11, -0.46], [0.15, -0.3], [0.175, -0.12], [0.15, 0.02], [0.001, 0.06]], [0, 0, 0], [0, 0, 0], [1, 1, 1.1]);
  b.kasten('lack', F.blau, 0.21, 0.31, 0.12, 0.05, [s * 0.02, -0.2, 0.1], [0.06, 0, 0]); b.kasten('lack', F.gelb, 0.05, 0.24, 0.2, 0.02, [s * 0.145, -0.2, 0]); b.streifen(0.17, 0.07, [s * 0.155 + s * 0.017, -0.2, 0], [0, s * Math.PI / 2, 0], 3);
  b.kasten('lack', F.gelb, 0.17, 0.15, 0.09, 0.04, [0, -0.47, 0.125]); b.kasten('metall', F.stahl, 0.1, 0.06, 0.03, 0.012, [0, -0.47, 0.172]); b.rohr('metall', F.dunkel, 0.075, 0.075, 0.24, [0, -0.47, 0], [0, 0, Math.PI / 2]);
  b.dreh('lack', F.blau, [[0.001, -0.9], [0.15, -0.9], [0.165, -0.8], [0.15, -0.62], [0.11, -0.5], [0.001, -0.5]], [0, 0, 0], [0, 0, 0], [1, 1, 1.1]);
  b.kasten('lack', F.gelb, 0.2, 0.25, 0.07, 0.035, [0, -0.7, 0.155], [0.08, 0, 0]); b.kasten('lack', F.gelbD, 0.12, 0.13, 0.03, 0.012, [0, -0.7, 0.187], [0.08, 0, 0]);
  for (const x of [-0.07, 0.07]) { b.rohr('metall', F.dunkel, 0.024, 0.024, 0.18, [x, -0.62, -0.165]); b.rohr('metall', F.chrom, 0.014, 0.014, 0.22, [x, -0.78, -0.165]); }
  // Magnetstiefel
  b.kasten('gummi', F.dunkel, 0.27, 0.12, 0.42, 0.045, [0, -0.9, 0.05]); b.kasten('lack', F.blauD, 0.25, 0.1, 0.2, 0.045, [0, -0.86, 0.16], [0.25, 0, 0]); b.kasten('lack', F.gelb, 0.275, 0.07, 0.11, 0.03, [0, -0.905, 0.235]);
  b.kasten('gummi', F.gummi, 0.3, 0.055, 0.47, 0.02, [0, -0.99, 0.05]); for (const z of [-0.08, 0.16]) b.rohr('metall', F.orange, 0.05, 0.05, 0.012, [0, -1.014, z]);
  b.schrauben([[s * 0.139, -0.89, 0.12], [s * 0.139, -0.89, -0.04]], 0.012, [0, 0, Math.PI / 2]);
  return b;
}

let _modell = null;
export function ballastModell() {
  if (_modell) return _modell;
  const kinder = {};
  RAD_ORTE.forEach(([x, y, z, r], i) => { kinder['rad_' + (i + 1)] = laeufer(r).fertig('rad_' + (i + 1), [x, y, z]); });
  kinder.kopf = kopf().fertig('kopf', [0, 0.765, 0.04]);
  for (const [n, s] of [['l', 1], ['r', -1]]) kinder['arm_' + n] = arm(s).fertig('arm_' + n, [s * 0.455, 0.6, 0], { ['unterarm_' + n]: unterarm(s).fertig('unterarm_' + n, [0, -0.42, 0], {}, [-0.55, 0, 0]) }, [0.12, 0, s * 0.2]);
  return (_modell = { name: 'held_ballast', teile: [], pos: new THREE.Vector3(), quat: new THREE.Quaternion(), kinder: {
    rumpf: rumpf().fertig('rumpf', [0, 1.12, 0], kinder), bein_l: bein(1).fertig('bein_l', [0.19, 1.02, 0], {}, [0, 0.12, 0]), bein_r: bein(-1).fertig('bein_r', [-0.19, 1.02, 0], {}, [0, -0.12, 0]) } });
}
