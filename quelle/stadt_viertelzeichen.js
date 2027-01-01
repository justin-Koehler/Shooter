// Street signs and street furniture that tell the nine quarters apart (Justin 31.12., visual overhaul, section 11).
// Street names are the real ones; colour, motif and the things on the pavement change with the quarter (Vorschlag).
// Only on the middle and high level: the weak ones are over their triangle budget and stay as they were. Nothing here is
// solid (an unseen thing must not block the way there), so it stands at the kerb or back by the houses.
import * as THREE from 'three';
import { F, S } from './brooklynform.js';
import { TAFELN, tafelNetz, grund, satz, kreis, eck } from './stadt_ga_tafeln.js';
import { STRASSEN, DIAGONALEN, hoeheBei, teilHoehe, stadtplan } from './stadtplan.js';
import { viertelVon } from './stadt_viertel.js';
// as in brooklynplan.js (the test compares them): importing it here would close a circle of modules
export const mitte = (z) => (z >= 44 || z <= -29 ? 0 : 3.75 * (1 - Math.cos((44 - z) / 73 * Math.PI * 2)));

const EISEN = '#26333a', HOLZ = '#8a5a36';
const box = (f, x0, x1, y0, y1, z0, z1, c, st = S.lack) => f.k(x0, x1, y0, y1, z0, z1, F(c), st, y0 ? '' : 'u');
const rohr = (f, x, z, y0, y1, r, c, n = 8, st = S.metall, r1 = r) => f.zyl(x, z, y0, y1, r, r1, n, F(c), st);
const pflanze = (f, x, y, z, r, c = '#5f9a3a') => f.kugel(x, y, z, r, 7, F(c), S.gras, 0.85);

// the things of each quarter: origin on the ground, front to +z
export const MOEBEL = {
  gaslaterne(f) { rohr(f, 0, 0, 0, 0.35, 0.16, '#1f4232'); rohr(f, 0, 0, 0.35, 2.6, 0.055, '#1f4232'); box(f, -0.17, 0.17, 2.6, 2.98, -0.17, 0.17, '#ffd890', S.leucht); rohr(f, 0, 0, 2.98, 3.2, 0.27, '#1f4232', 4, S.metall, 0.03); box(f, -0.3, 0.3, 2.3, 2.36, -0.03, 0.03, '#1f4232', S.metall); },
  gitter(f) { for (let x = -1; x <= 1.01; x += 0.25) { rohr(f, x, 0, 0, 0.9, 0.018, '#1f4232', 5); f.kugel(x, 0.93, 0, 0.04, 5, F('#d8b46a'), S.metall); } box(f, -1.04, 1.04, 0.72, 0.77, -0.03, 0.03, '#1f4232', S.metall); },
  aufsteller(f) { for (const s of [-1, 1]) f.quad([-0.36, 0, s * 0.24], [0.36, 0, s * 0.24], [0.36, 1, 0], [-0.36, 1, 0], F('#2f4038'), S.stoff, [0, 0.25, s]); box(f, -0.4, 0.4, 0.98, 1.04, -0.04, 0.04, '#e0652f'); for (const [y, b] of [[0.72, 0.24], [0.55, 0.19], [0.38, 0.22]]) f.quad([-b, y, 0.25 - y * 0.23], [b, y, 0.25 - y * 0.23], [b, y + 0.06, 0.24 - y * 0.23], [-b, y + 0.06, 0.24 - y * 0.23], F('#f4ead2'), S.stoff, [0, 0.25, 1]); },
  zeitungen(f) { for (const [x, c] of [[-0.3, '#d8542c'], [0.3, '#e8a030']]) { rohr(f, x, 0, 0, 0.35, 0.05, EISEN); box(f, x - 0.24, x + 0.24, 0.35, 1.1, -0.2, 0.2, c); box(f, x - 0.18, x + 0.18, 0.62, 0.98, 0.2, 0.22, '#f4ead2', S.stoff); } },
  buecher(f) { rohr(f, 0, 0, 0, 0.9, 0.06, HOLZ, 6, S.holz); box(f, -0.36, 0.36, 0.9, 1.5, -0.2, 0.2, '#e6c24a', S.holz); for (let i = 0; i < 6; i++) box(f, -0.28 + i * 0.095, -0.2 + i * 0.095, 0.96, 1.24 + (i % 3) * 0.06, 0.2, 0.215, ['#d8372c', '#2f6f9a', '#2f8f6a', '#f4ead2'][i % 4], S.stoff); for (const s of [-1, 1]) f.quad([0, 1.78, -0.24], [0, 1.78, 0.24], [s * 0.46, 1.46, 0.24], [s * 0.46, 1.46, -0.24], F('#b8402a'), S.dach, [s, 1, 0]); },
  buntpoller(f) { ['#d8372c', '#e8a820', '#2f8f6a', '#2f6f9a'].forEach((c, i) => { const x = -0.9 + i * 0.6; rohr(f, x, 0, 0, 0.66, 0.09, c, 7, S.lack); rohr(f, x, 0, 0.66, 0.86, 0.09, '#e8c89a', 7, S.holz, 0.01); }); },
  paletten(f) { for (const [y, b] of [[0, 0.75], [0.46, 0.6]]) { box(f, -b, b, y, y + 0.06, -0.3, 0.3, '#a8762f', S.holz); box(f, -b, b, y + 0.06, y + 0.4, -0.26, 0.26, '#6a8a5a', S.holz); for (let x = -b + 0.18; x < b; x += 0.34) pflanze(f, x, y + 0.48, 0.02, 0.17, y ? '#7fae3f' : '#5f9a3a'); } },
  regentonne(f) { rohr(f, 0, 0, 0, 1, 0.34, '#46688a', 10, S.lack); for (const y of [0.2, 0.75]) rohr(f, 0, 0, y, y + 0.06, 0.36, EISEN, 10); box(f, -0.04, 0.04, 1, 2.4, -0.24, -0.16, '#5a6a72', S.metall); box(f, 0.5, 0.86, 0, 0.3, -0.16, 0.16, '#b8553a', S.stein); pflanze(f, 0.68, 0.42, 0, 0.2); },
  feuermelder(f) { rohr(f, 0, 0, 0, 1.15, 0.07, '#c8302c'); box(f, -0.2, 0.2, 1.15, 1.65, -0.13, 0.13, '#c8302c'); box(f, -0.12, 0.12, 1.3, 1.5, 0.13, 0.145, '#f4ead2'); rohr(f, 0, 0, 1.65, 1.82, 0.08, '#ffb040', 7, S.leucht, 0.03); },
  kappenpoller(f) { for (const x of [-0.7, 0, 0.7]) { rohr(f, x, 0, 0, 0.75, 0.11, '#c8302c', 8, S.lack); rohr(f, x, 0, 0.5, 0.62, 0.118, '#f4ead2', 8, S.lack); f.kugel(x, 0.76, 0, 0.11, 7, F('#c8302c'), S.lack, 0.6); } },
  kabeltrommel(f) { for (const z of [-0.36, 0.3]) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = a + Math.PI / 6, P = (w, dz) => [Math.cos(w) * 0.62, 0.62 + Math.sin(w) * 0.62, z + dz]; for (const [dz, n] of [[0, -1], [0.06, 1]]) f.quad([0, 0.62, z + dz], P(a, dz), P(b, dz), [0, 0.62, z + dz], F('#a8762f'), S.holz, [0, 0, n]); f.quad(P(a, 0), P(b, 0), P(b, 0.06), P(a, 0.06), F('#7a5228'), S.holz, [Math.cos(a), Math.sin(a), 0]); } box(f, -0.34, 0.34, 0.28, 0.96, -0.3, 0.3, '#2b2f38'); },
  gasflaschen(f) { for (const [x, c] of [[-0.28, '#c8a020'], [0, '#6f7b86'], [0.28, '#c8582f']]) { rohr(f, x, 0, 0, 1.15, 0.12, c, 8, S.lack); rohr(f, x, 0, 1.15, 1.28, 0.05, EISEN); } box(f, -0.46, 0.46, 0.62, 0.68, 0.12, 0.15, EISEN, S.metall); for (let i = 0; i < 7; i++) box(f, 0.6 + i * 0.09, 0.69 + i * 0.09, 0, 0.5, -0.04, 0.04, i % 2 ? '#1d1f24' : '#e8b020'); },
  trinkbrunnen(f) { rohr(f, 0, 0, 0, 0.85, 0.16, '#2f7078', 8, S.lack, 0.1); rohr(f, 0, 0, 0.85, 0.95, 0.16, '#2f7078', 10, S.lack, 0.3); rohr(f, 0, 0, 0.95, 0.965, 0.25, '#9fd0dc', 10, S.glas); rohr(f, 0.18, 0, 0.95, 1.08, 0.02, '#c4ccd4', 5); },
  pflanzbank(f) { for (const x of [-1, 0.62]) { box(f, x, x + 0.38, 0, 0.55, -0.24, 0.24, '#a8622a', S.holz); pflanze(f, x + 0.19, 0.72, 0, 0.24, '#7fae3f'); } for (const z of [-0.12, 0.08]) box(f, -0.62, 0.62, 0.4, 0.46, z - 0.08, z + 0.08, '#c08a4a', S.holz); },
  stele(f) { box(f, -0.35, 0.35, 0, 0.16, -0.12, 0.12, EISEN, S.metall); box(f, -0.3, 0.3, 0.16, 2.1, -0.07, 0.07, '#287d80'); box(f, -0.23, 0.23, 1.05, 1.85, 0.07, 0.08, '#f4ead2'); for (const [x0, x1, y0, y1] of [[-0.18, 0.18, 1.6, 1.63], [-0.02, 0.01, 1.15, 1.6], [-0.18, -0.02, 1.32, 1.35]]) box(f, x0, x1, y0, y1, 0.08, 0.085, '#e0563c'); rohr(f, 0, 0, 2.1, 2.24, 0.1, '#ffd890', 8, S.leucht, 0.04); },
  automat(f) { box(f, -0.3, 0.3, 0, 1.5, -0.22, 0.22, '#287d80'); box(f, -0.2, 0.2, 0.95, 1.3, 0.22, 0.235, '#9fd0dc', S.glas); box(f, -0.2, -0.02, 0.62, 0.8, 0.22, 0.235, EISEN, S.metall); box(f, 0.05, 0.2, 0.62, 0.8, 0.22, 0.235, '#ffb040', S.leucht); box(f, -0.36, 0.36, 1.5, 1.6, -0.28, 0.3, '#1f5a5c'); },
  sackkarre(f) { for (const x of [-0.22, 0.22]) { box(f, x - 0.025, x + 0.025, 0.08, 1.35, -0.12, -0.07, '#c8582f', S.metall); rohr(f, x * 1.4, -0.1, 0, 0.18, 0.09, '#1d1f24', 8, S.stoff); } box(f, -0.28, 0.28, 0.05, 0.09, -0.1, 0.25, '#c8582f', S.metall); for (const [y, c] of [[0.09, '#a8834f'], [0.46, '#b8945f']]) { box(f, -0.25, 0.25, y, y + 0.36, -0.07, 0.25, c, S.stoff); box(f, -0.04, 0.04, y, y + 0.365, -0.075, 0.255, '#d8c8a0', S.stoff); } },
  postsaecke(f) { box(f, -0.7, 0.7, 0, 0.12, -0.4, 0.4, '#8a6a42', S.holz); for (const [x, y, z, r] of [[-0.34, 0.38, 0, 0.3], [0.28, 0.36, 0.05, 0.28], [0, 0.7, -0.02, 0.26]]) { f.kugel(x, y, z, r, 7, F('#5a6a86'), S.stoff, 0.9); rohr(f, x, z, y + r * 0.75, y + r, 0.06, '#c8a860', 6, S.stoff); } },
};
// per quarter: sign colour, writing, motif on the plate, and its things
export const VIERTEL = {
  A1: { c: '#1f4232', t: '#eee0bd', motiv: 'bogen', dinge: ['gaslaterne', 'gitter'] },
  A2: { c: '#c8542a', t: '#fff4dc', motiv: 'halb', dinge: ['aufsteller', 'zeitungen'] },
  A3: { c: '#e6b82c', t: '#6a1f18', motiv: 'stern', dinge: ['buecher', 'buntpoller'] },
  B1: { c: '#46688a', t: '#f4ead2', motiv: 'blatt', dinge: ['paletten', 'regentonne'] },
  B2: { c: '#b02a26', t: '#fff4dc', motiv: 'flamme', dinge: ['feuermelder', 'kappenpoller'] },
  B3: { c: '#2a2e36', t: '#f0b428', motiv: 'rad', dinge: ['kabeltrommel', 'gasflaschen'] },
  C1: { c: '#2f7078', t: '#efe9d8', motiv: 'welle', dinge: ['trinkbrunnen', 'pflanzbank'] },
  C2: { c: '#f0ead8', t: '#1f5a5c', motiv: 'pfeil', dinge: ['stele', 'automat'] },
  C3: { c: '#5a6478', t: '#ffd890', motiv: 'streifen', dinge: ['sackkarre', 'postsaecke'] },
};
const MOTIV = {
  bogen: (x, c) => { x.strokeStyle = c; x.lineWidth = 8; x.beginPath(); x.moveTo(-24, 28); x.lineTo(-24, 0); x.arc(0, 0, 24, Math.PI, 0); x.lineTo(24, 28); x.stroke(); },
  halb: (x, c) => { x.fillStyle = c; x.beginPath(); x.arc(0, 10, 32, Math.PI, 0); x.fill(); },
  stern: (x, c) => eck(x, c, ...Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 14 : 34; return [Math.cos(a) * r, Math.sin(a) * r]; })),
  blatt: (x, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(0, 0, 16, 34, 0.7, 0, 7); x.fill(); },
  flamme: (x, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, -36); x.bezierCurveTo(30, -6, 30, 32, 0, 32); x.bezierCurveTo(-30, 32, -28, 0, -8, -10); x.bezierCurveTo(-6, 4, 12, 0, 0, -36); x.fill(); },
  rad: (x, c) => { kreis(x, 0, 0, 24, c); x.fillStyle = c; for (let i = 0; i < 8; i++) { x.fillRect(-6, -35, 12, 16); x.rotate(Math.PI / 4); } x.globalCompositeOperation = 'destination-out'; kreis(x, 0, 0, 9, '#000'); x.globalCompositeOperation = 'source-over'; },
  welle: (x, c) => { x.strokeStyle = c; x.lineWidth = 8; for (const y of [-12, 12]) { x.beginPath(); x.moveTo(-34, y); x.quadraticCurveTo(-17, y - 18, 0, y); x.quadraticCurveTo(17, y + 18, 34, y); x.stroke(); } },
  pfeil: (x, c) => eck(x, c, [-34, -10], [4, -10], [4, -28], [36, 0], [4, 28], [4, 10], [-34, 10]),
  streifen: (x, c) => { for (const u of [-28, -4, 20]) eck(x, c, [u, 28], [u + 16, -28], [u + 28, -28], [u + 12, 28]); },
};
const tafel = (v, name) => {
  const k = `vz_${v}_${name}`, V = VIERTEL[v];
  TAFELN[k] ||= [512, 96, (x, w, h) => { grund(x, w, h, V.c, V.t); x.save(); x.translate(52, h / 2); x.scale(0.8, 0.8); MOTIV[V.motiv](x, V.t); x.restore(); x.save(); x.translate(96, 0); satz(x, name.toUpperCase(), w - 108, h, { c: V.t, gr: h * 0.62 }); x.restore(); }];
  return k;
};

// taken by the columns of the railway and things of the hand-made block, whose boxes are not in this plan (brooklynplan.js)
const BESETZT = [[-6.7, -16], [10.9, -16], [15.3, 16], [-5.5, -12.0], [-1.5, 4.0], [-3.3, 20.0]];
// free places: along every street, on the pavement; `ab` metres from the middle of the road
const strassen = () => [...STRASSEN.map(([ax, p, halb, v, b, name]) => ({ name, halb, a: ax === 'x' ? [p, v] : [v, p], b: ax === 'x' ? [p, b] : [b, p] })), ...DIAGONALEN.map(([name, halb, [a, b]]) => ({ name, halb, a, b }))];
const strecke = (x, z, { a, b }) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
export function plaetze(plan = stadtplan()) {
  const L = strassen(), belegt = [...plan.dinge, ...plan.leben.dinge], out = {}; for (const v in VIERTEL) out[v] = { schilder: [], dinge: [] };
  const frei = (x, z, r, liste) => !BESETZT.some(([a, b]) => Math.hypot(a - x, b - z) < 1.5)
    && !L.some((s) => strecke(x - (s.name === 'Fulton Avenue' && Math.abs(z) < 75 ? mitte(z) : 0), z, s) < s.halb + 0.5)
    && !plan.kaesten.some((q) => !q.rand && !q.tritt && x + r > q.x0 && x - r < q.x1 && z + r > q.z0 && z - r < q.z1 && q.y1 > hoeheBei(x, z) + 0.4)
    && !belegt.some((d) => Math.hypot(d.x - x, d.z - z) < r + 0.9) && !liste.some((d) => Math.hypot(d.x - x, d.z - z) < (r > 0.5 ? 15 : 7));
  // signs first, just behind the kerb; then the things, back towards the houses
  for (const [art, ab, schritt, hoechstens, r] of [['schilder', 0.9, 5, 3, 0.25], ['dinge', 3.1, 4, 6, 0.75]]) for (const s of L) {
    const l = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), ux = (s.b[0] - s.a[0]) / l, uz = (s.b[1] - s.a[1]) / l;
    for (let t = 9; t < l - 9; t += schritt) for (const seite of [1, -1]) {
      // Fulton Avenue bends round the hand-made block, and its houses stand closer: things keep to the kerb there
      const kern = s.name === 'Fulton Avenue' && Math.abs(s.a[1] + uz * t) < 75, e = (s.halb + (kern ? Math.min(ab, 2.8) : ab)) * seite, z = s.a[1] + uz * t + ux * e, x = s.a[0] + ux * t - uz * e + (kern ? mitte(z) : 0), v = viertelVon(x, z), Q = out[v][art];
      if (x < -188 || x > 56 || Math.abs(z) > 127 || Q.length >= hoechstens || (art === 'schilder' && Q.some((q) => q.name === s.name)) || !frei(x, z, r, Q)) continue;
      Q.push({ x, z, y: Math.max(hoeheBei(x, z), 0) + 0.14, a: Math.atan2(uz * seite, -ux * seite), entlang: Math.atan2(-uz, ux), name: s.name });   // a: front towards the road
    }
  }
  return out;
}

let orte = null;
function teil(v) {
  const col = 'ABC'.indexOf(v[0]), row = +v[1] - 1, X = [[-189, -90], [-90, 0], [0, 57]][col], Z = [[-134, -40], [-40, 36], [36, 128]][row];
  return {
    id: 'viertel' + v, x0: X[0], x1: X[1], z0: Z[0], z1: Z[1], h: 3.3, fern() {},
    aus: (stufe) => stufe === 'niedrig' || stufe === 'kartoffel',
    nah(f) {
      const P = (orte ||= plaetze())[v], ty = teilHoehe(this), V = VIERTEL[v], tafeln = [], m = new THREE.Matrix4();
      P.dinge.forEach((d, i) => f.in(d.x, d.y - ty, d.z, d.a, () => MOEBEL[V.dinge[i % V.dinge.length]](f)));
      for (const s of P.schilder) {
        f.in(s.x, s.y - ty, s.z, 0, () => { rohr(f, 0, 0, 0, 2.75, 0.045, v === 'C2' ? '#287d80' : V.c); f.kugel(0, 2.82, 0, 0.08, 7, F(V.t), S.metall); });
        // one blade along the street it names, read from both sides
        for (const dreh of [0, Math.PI]) tafeln.push({ name: tafel(v, s.name), m: m.makeRotationY(s.entlang + dreh).setPosition(s.x, 0, s.z).clone(), x: 0, y: s.y + 2.55, z: 0.012, b: 1.5, h: 0.28 });
      }
      return typeof document === 'undefined' || !tafeln.length ? [] : [tafelNetz(tafeln)];
    },
  };
}
export const VIERTELZEICHEN = Object.keys(VIERTEL).map(teil);
