// Gabes Kopf: Gesicht aus dem gemeinsamen Baukasten (gesicht.js), dazu bewegliche Augen und Lider, Hals und Fahrermütze.
import * as THREE from 'three';
import { F, FEIN, rumpelStoff } from './ballastbau.js';
import { baueGesicht, GABE } from './gesicht.js';

const H = Math.PI / 2, formen = {};
const form = () => (formen[FEIN.f] ||= baueGesicht(GABE, FEIN.f < 1 ? 0.1 : 1));

export function ballastKopf(k) {
  const g = form(), [ax, ay, az, r] = g.augen;
  k.dreh('haut', '#6f3f28', [[0.155, -0.12], [0.128, -0.075], [0.108, -0.035], [0.098, 0.01], [0.092, 0.06]], [0, -0.012, -0.018], undefined, { n: 26 });
  for (const s of [-1, 1]) {
    k.schlauch('haut', '#7b472c', 0.02, [[s * 0.088, 0.07, -0.02], [s * 0.082, 0.02, 0.03], [s * 0.05, -0.04, 0.075], [s * 0.022, -0.085, 0.1]], { n: 12, k: 8 });   // Halsmuskel
    k.kind(s > 0 ? 'auge_l' : 'auge_r', [s * ax, ay, az]).dazu('auge', '#ffffff', g.auge.clone());
    k.kind(s > 0 ? 'lid_l' : 'lid_r', [s * ax, ay, az]).dazu('haut', '#74432b', g.lid());
    k.kugel('auge', '#fff8ea', 0.0024, [s * ax + 0.0052, ay + 0.0046, az + r - 0.0008], [1, 1, 0.5], undefined, { glut: 7 }); k.kugel('auge', '#d8c8b8', 0.0012, [s * ax - 0.005, ay - 0.0035, az + r - 0.0008], [1, 1, 0.5], undefined, { glut: 7 });
  }
  k.ring('stoff', '#1b2438', 0.128, 0.02, [0, -0.085, -0.012], [H - 0.12, 0, 0], { n: 28, k: 8 });   // Kragen vom Unterhemd
  muetze(k.kind('muetze', [0, 0.208, -0.004], [-0.1, 0.12, -0.1]));
}
// Gesichtshaut mit Mimik: eigenes Netz am Kopfknochen
export function setzeGesicht(o, tusche) {
  const m = rumpelStoff(true, { value: o.glut }, tusche); m.defines.COMIC_HAUT = 1; const me = new THREE.Mesh(form().haut, m); me.castShadow = true; me.frustumCulled = false; me.name = 'gesicht'; o.teil.kopf.add(me); o.gesicht = me;
}
// Fahrermütze der Hochbahn, schief getragen
function muetze(k) {
  const st = (y, r, n, pos = [0, 0, 0]) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; k.kasten('stoff', F.blauH, 0.011, 0.0028, 0.0028, 0.001, [Math.sin(a) * r * 1.0 + pos[0], y, Math.cos(a) * r * 1.12 + pos[2]], [0, a, 0]); } };
  k.dreh('stoff', '#1b2642', [[0.122, -0.004], [0.131, 0], [0.1325, 0.022], [0.131, 0.044], [0.124, 0.048]], [0, 0, 0], undefined, { mass: [1, 1, 1.12], n: 34 });
  k.dreh('stoff', '#26345a', [[0.126, 0.042], [0.143, 0.056], [0.161, 0.074], [0.166, 0.086], [0.157, 0.097], [0.12, 0.106], [0.06, 0.111], [0.001, 0.112]], [0, 0, 0], [-0.06, 0, 0.02], { mass: [1, 1, 1.08], n: 34 });
  k.ring('stoff', '#1b2642', 0.164, 0.0045, [0, 0.0835, 0], [H - 0.06, 0.02, 0], { mass: [1, 1.08, 1], n: 34, k: 5 }); st(0.008, 0.1335, 36); st(0.04, 0.1335, 36);
  k.kugel('stoff', '#1b2642', 0.009, [0, 0.113, 0], [1, 0.5, 1]);
  // Schirm: gewölbt, Kante abgewetzt
  k.platte('stoff', '#141b30', { p: [[0.004, 0.124, 0.136], [-0.006, 0.142, 0.176], [-0.024, 0.152, 0.212]], a: [-64, 64], d: 0.006, nu: 18, innen: true }); k.schlauch('stoff', '#5d6b86', 0.0034, Array.from({ length: 9 }, (_, i) => { const a = (-60 + i * 15) * Math.PI / 180; return [Math.sin(a) * 0.153, -0.0245, Math.cos(a) * 0.214]; }), { n: 24, k: 5 });
  k.schlauch('gold', '#d9a037', 0.0045, Array.from({ length: 9 }, (_, i) => { const a = (-62 + i * 15.5) * Math.PI / 180; return [Math.sin(a) * 0.134, 0.011, Math.cos(a) * 0.151]; }), { n: 24, k: 6 });
  for (const s of [-1, 1]) { k.rohr('gold', '#e7b548', 0.0085, 0.0085, 0.006, [s * 0.121, 0.011, 0.07], [H, s * 1.0, 0], { n: 12 }); }
  k.kasten('gold', '#d9a037', 0.05, 0.05, 0.006, 0.003, [0, 0.063, 0.166], [-0.62, 0, 0]); k.bild('stadt', 0.056, 0.056, [0, 0.0655, 0.171], [-0.62, 0, 0]); k.bild('linie', 0.034, 0.034, [0.078, 0.027, 0.126], [0, 0.55, 0]);
}
