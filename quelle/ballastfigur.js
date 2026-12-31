// Ballast im Anzug ORBIT HRS-09 „Rumble“ nach Justins Entwurf vom 30. Dezember: eine menschliche Lokomotive.
// Links Seilwinde und drei Turbinenanzeigen, rechts Rammbock. Alles im Code, Blick nach +z, Füße bei y = 0.
import * as THREE from 'three';
import { Knoten, alsFigur, F, FEIN, GLUT } from './ballastbau.js';
import { ballastKleber } from './ballastkleber.js';
import { ballastKopf, setzeGesicht } from './ballastkopf.js';
import { Leben } from './ballastleben.js';

const H = Math.PI / 2;

// Hand: Ursprung Handgelenk, Finger nach −y, Handrücken +z. s: +1 linke, −1 rechte Hand (Daumen bei −s·x)
function hand(k, s) {
  const n = s > 0 ? 'l' : 'r', rechts = s < 0, g = rechts ? 1.06 : 1;
  k.platte('gummi', F.gummi, { p: [[0, 0.085, 0.07], [-0.07, 0.13, 0.082], [-0.17, 0.142, 0.078], [-0.2, 0.13, 0.06]], a: [0, 360], e: 0.6, d: 0.004, nu: 24, nv: 5 });
  k.kasten('gummi', F.gummi, 0.26, 0.05, 0.12, 0.02, [0, -0.19, 0]);
  for (let i = 0; i < 5; i++) k.kasten('gummi', F.dunkel, 0.2, 0.012, 0.02, 0.005, [0, -0.05 - i * 0.027, -0.083]);   // geriffelte Innenfläche
  // Handrücken: blaue Grundplatte, gelbe Deckplatte, Schrauben
  k.platte('lack', F.blau, { p: [[-0.03, 0.115, 0.082], [-0.1, 0.142, 0.094], [-0.185, 0.15, 0.09]], a: [-78, 78], e: 0.62, d: 0.02, nu: 12 });
  k.kasten('lack', F.gelb, 0.17, 0.095, 0.035, 0.012, [0, -0.105, 0.118], [0.03, 0, 0]); k.kasten('metall', F.dunkel, 0.1, 0.045, 0.02, 0.006, [0, -0.1, 0.134]);
  k.schrauben([[-0.068, -0.075, 0.137], [0.068, -0.075, 0.137], [-0.068, -0.137, 0.136], [0.068, -0.137, 0.136]]);
  k.rohr('stahl', F.stahl, 0.017, 0.017, 0.31, [0, -0.195, 0.02], [0, 0, H]);   // Gelenkachse der Knöchel
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.073, l = [0.93, 1.04, 1, 0.86][s > 0 ? 3 - i : i], b = 0.066 * g;
    // Knöchelpanzer sitzt auf der Hand, rechts als Rammkeil
    k.kasten('lack', rechts ? F.blau : F.blauH, 0.069, 0.06, rechts ? 0.085 : 0.07, 0.018, [x, -0.193, 0.075], [0.35, 0, 0]);
    if (rechts) k.kasten('stahl', F.stahl, 0.052, 0.03, 0.055, 0.009, [x, -0.222, 0.086], [0.5, 0, 0]); else k.kasten('lack', F.gelb, 0.045, 0.022, 0.05, 0.007, [x, -0.2, 0.108], [0.35, 0, 0]);
    let f = k;
    for (let j = 0; j < 3; j++) {
      const L = [0.098, 0.078, 0.06][j] * l, B = b * [1, 0.94, 0.88][j];
      f = f.kind(`f${i}${j}_${n}`, j ? [0, -[0.098, 0.078][j - 1] * l, 0] : [x, -0.197, 0.02]);
      f.kasten('gummi', F.dunkel, B * 0.86, L, B * 0.92, 0.016, [0, -L / 2, 0]); f.rohr('stahl', F.stahl, B * 0.36, B * 0.36, B * 1.04, [0, 0, 0], [0, 0, H]);
      f.kasten(j === 2 ? 'metall' : 'lack', j === 0 ? F.gelb : j === 1 ? F.blauH : F.stahl, B * 0.9, L * 0.72, B * 0.42, 0.011, [0, -L * 0.52, B * 0.42]);
      if (j === 2) f.kasten('gummi', F.gummi, B * 0.84, 0.03, B * 0.95, 0.012, [0, -L * 0.95, 0]);
    }
  }
  let d = k.kind(`d0_${n}`, [-s * 0.125, -0.06, -0.01], [0.2, -s * 0.5, -s * 0.75]);
  for (let j = 0; j < 3; j++) {
    const L = [0.085, 0.08, 0.062][j]; if (j) d = d.kind(`d${j}_${n}`, [0, -[0.085, 0.08][j - 1], 0]);
    d.kasten('gummi', F.dunkel, 0.066, L, 0.07, 0.018, [0, -L / 2, 0]); d.rohr('stahl', F.stahl, 0.026, 0.026, 0.076, [0, 0, 0], [0, 0, H]); if (j) d.kasten('lack', j === 1 ? F.gelb : F.blauH, 0.062, L * 0.72, 0.03, 0.01, [0, -L * 0.5, 0.032]);
  }
  if (rechts) k.bild('stern', 0.078, 0.078, [0.03, -0.105, 0.1465]); else k.bild('smiley', 0.045, 0.045, [-0.02, -0.1, 0.1465]);
}

function rammbock(k) {
  k.rohr('lack', F.blau, 0.068, 0.068, 0.2, [0, -0.17, 0.215]); k.ring('stahl', F.stahl, 0.066, 0.013, [0, -0.27, 0.215], [H, 0, 0]); k.ring('lack', F.gelb, 0.068, 0.009, [0, -0.09, 0.215], [H, 0, 0]); k.kugel('metall', F.dunkel, 0.062, [0, -0.07, 0.215], [1, 0.5, 1]);
    const st = k.kind('ramme', [0, -0.27, 0.215]);   // fährt beim Schlag nach −y
    st.rohr('stahl', '#d5dde4', 0.04, 0.04, 0.26, [0, -0.07, 0]); st.rohr('metall', F.dunkel, 0.074, 0.066, 0.05, [0, -0.215, 0]); st.rohr('stahl', F.stahl, 0.066, 0.074, 0.03, [0, -0.255, 0]); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; st.kugel('stahl', F.stahl, 0.012, [Math.cos(a) * 0.05, -0.27, Math.sin(a) * 0.05]); }
    for (const q of [-1, 1]) { k.rohr('metall', F.dunkel, 0.03, 0.03, 0.18, [q * 0.093, -0.17, 0.2]); k.ring('stahl', F.stahl, 0.028, 0.008, [q * 0.093, -0.26, 0.2], [H, 0, 0], { n: 14 }); st.rohr('stahl', '#d5dde4', 0.016, 0.016, 0.24, [q * 0.093, -0.07, -0.015]); st.kasten('metall', F.dunkel, 0.04, 0.03, 0.04, 0.008, [q * 0.075, -0.19, -0.01]);
      const kl = k.kind(q > 0 ? 'klappe_a' : 'klappe_b', [q * 0.135, -0.37, 0.165]); kl.kasten('lack', F.gelb, 0.075, 0.2, 0.026, 0.009, [-q * 0.02, 0, 0.03], [0, q * 0.45, 0]); kl.kasten('gummi', F.gummi, 0.03, 0.12, 0.012, 0.003, [-q * 0.024, 0, 0.046], [0, q * 0.45, 0]); }
    for (let i = 0; i < 3; i++) k.kasten('lack', F.orange, 0.05, 0.022, 0.016, 0.005, [0, -0.125 - i * 0.04, 0.279], undefined, { glut: i + 1 });
}
// ---- Nur in der Ich-Sicht: Bauteile der Anzeige (ballastanzeige.js bewegt sie)
const PROFIL = [[-0.04, 0.128, 0.132], [-0.15, 0.165, 0.172], [-0.27, 0.186, 0.19], [-0.38, 0.196, 0.198], [-0.5, 0.178, 0.182]];
const halb = (y) => { let i = 0; while (i < PROFIL.length - 2 && y < PROFIL[i + 1][0]) i++; const a = PROFIL[i], b = PROFIL[i + 1], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
// Vier übereinanderliegende Stahlplatten innen am linken Arm, jede an einem Scharnier; darunter Gestell, Zahnräder, Rohre
function ruestung(k, w) {
  const E = 0.8, punkt = (a, y, m = 0) => { const [x, z] = halb(y), W = a * Math.PI / 180, S = Math.sin(W), C = Math.cos(W); return [Math.sign(S) * Math.abs(S) ** E * (x * w + m), y, Math.abs(C) ** E * (z + m)]; };
  k.platte('metall', '#1d1b2c', { p: [[-0.05, 0.118, 0.12], [-0.27, 0.158, 0.155], [-0.5, 0.15, 0.15]], a: [-92, -14], e: 0.85, d: 0.006, innen: true });
  for (const a of [-86, -20]) k.schlauch('stahl', '#5b6472', 0.011, [-0.06, -0.2, -0.35, -0.49].map((y) => punkt(a, y, -0.014)), { n: 10 });   // Längsholme
  for (const y of [-0.115, -0.225, -0.335, -0.445]) k.schlauch('stahl', '#454d5c', 0.009, [-84, -64, -42, -22].map((a) => punkt(a, y, -0.02)), { n: 8 });
  k.schlauch('gold', '#b5652c', 0.0105, [[-76, -0.07], [-70, -0.18], [-74, -0.3], [-66, -0.42], [-72, -0.5]].map(([a, y]) => punkt(a, y, -0.012))); k.schlauch('gold', '#8a4a26', 0.008, [[-60, -0.07], [-56, -0.2], [-58, -0.36], [-52, -0.49]].map(([a, y]) => punkt(a, y, -0.012))); k.schlauch('lack', '#8f3429', 0.007, [[-34, -0.08], [-40, -0.2], [-30, -0.32], [-38, -0.48]].map(([a, y]) => punkt(a, y, -0.012)));
  for (const [a, y, r, f] of [[-44, -0.17, 0.031, '#a8792c'], [-47, -0.285, 0.037, F.stahl], [-42, -0.395, 0.03, '#a8792c']]) { const W = a * Math.PI / 180, rot = [H, 0, 0], g = k.kind('rad_' + Math.round(-y * 1000), punkt(a, y, -0.02), [0, W, 0]); g.rohr('stahl', f, r, r, 0.012, [0, 0, 0], rot, { n: 18 }); for (let i = 0; i < 10; i++) { const q = i / 10 * 6.283; g.kasten('stahl', f, r * 0.34, r * 0.3, 0.012, 0.002, [Math.cos(q) * r * 1.1, Math.sin(q) * r * 1.1, 0], [0, 0, q]); } g.rohr('metall', F.dunkel, r * 0.42, r * 0.5, 0.02, [0, 0, 0.004], rot, { n: 6 }); }
  for (let i = 0; i < 4; i++) {
    const y0 = -0.052 - i * 0.11, y1 = y0 - 0.136, a0 = i % 2 ? -88 : -90, a1 = -17, o = punkt(a0, (y0 + y1) / 2, 0.002), q = k.kind('panzer_' + i, o), weg = [-o[0], -o[1], -o[2]], m = (y0 + y1) / 2, P = (y, d) => { const [x, z] = halb(y); return [y, x * w + d, z + d]; };
    const f = [F.gelb, F.gelb, '#c98a1c', F.gelb][i];
    q.platte('lack', f, { p: [P(y0, 0), P(m, 0.007), P(y1, 0.013)], a: [a0, a1], e: E, d: 0.017, nu: 12, nv: 3, innen: true }, weg);
    q.platte('stahl', '#7f8a95', { p: [P(y1 + 0.012, 0.0165), P(y1 - 0.003, 0.0175)], a: [a0 + 2, a1 - 2], e: E, d: 0.013, nu: 12 }, weg);   // blanke Kante
    for (const a of [-82, -64, -46, -28]) { const v = punkt(a, y1 + 0.03, 0.032); q.kugel('stahl', a === -46 && i === 1 ? F.rost : '#b9c4ce', 0.0078, [v[0] - o[0], v[1] - o[1], v[2] - o[2]]); }
    for (const y of [y0 - 0.035, y1 + 0.035]) { const v = punkt(a0 - 1, y, 0.012); q.rohr('stahl', F.stahl, 0.0115, 0.0115, 0.036, [v[0] - o[0], v[1] - o[1], v[2] - o[2]]); }   // Scharnier
    const d = q.kind('delle_' + i); for (const [a, y, gr] of [[[-60, m + 0.012, 0.03], [-38, m - 0.02, 0.019]], [[-52, m, 0.034], [-74, m + 0.02, 0.018]], [[-66, m - 0.01, 0.026], [-40, m + 0.018, 0.028]], [[-50, m + 0.01, 0.03], [-72, m - 0.014, 0.022]]][i]) { const v = punkt(a, y, 0.0225), W = a * Math.PI / 180; const e = d.kind(`beule_${i}_${a}`, [v[0] - o[0], v[1] - o[1], v[2] - o[2]], [0, W * 0.92, 0.3]), sch = (f, r, x, y, z) => e.dreh('blech', f, [[r, 0], [r * 0.7, 0.0012], [0.0005, 0.0014]], [x, y, z], [H, 0, 0], { mass: [1, 1, 0.68], n: 30, dunkler: 1 }); sch('#c2841d', gr, 0, 0, 0); sch('#7a4a1c', gr * 0.8, 0, 0.0025, 0.0008); sch('#5a3324', gr * 0.55, 0.001, 0.005, 0.0016); e.ring('blech', '#ffdf86', gr * 0.86, 0.0011, [0, 0, 0.0012], [0, 0, 3.5], { mass: [1, 0.68, 1], bogen: 2.2, k: 4, n: 18, dunkler: 1 }); }
  }
}
function tacho(k) {   // Gehäuse; Blatt, Zeiger und Glas kommen aus ballastanzeige.js
  k.rohr('metall', F.dunkel, 0.045, 0.075, 0.06, [0.012, -0.385, 0.215], [H, 0, 0], { n: 18 }); k.ring('stahl', '#7f8a95', 0.066, 0.009, [0.012, -0.385, 0.216], undefined, { n: 22 });
  const t = k.kind('tacho', [0.012, -0.365, 0.305]);
  t.dreh('lack', F.blau, [[0.001, -0.03], [0.06, -0.03], [0.09, -0.012], [0.1, 0.004], [0.1, 0.016]], undefined, [H, 0, 0], { n: 40 }); t.dreh('stahl', '#c3ccd4', [[0.1, 0.012], [0.103, 0.018], [0.1005, 0.027], [0.094, 0.0295], [0.0845, 0.025], [0.082, 0.014]], undefined, [H, 0, 0], { n: 40 }); t.rohr('metall', '#120f1a', 0.086, 0.086, 0.004, [0, 0, 0.011], [H, 0, 0], { n: 32 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.5; t.rohr('stahl', i === 2 ? F.rost : F.stahl, 0.0078, 0.0085, 0.007, [Math.cos(a) * 0.0935, Math.sin(a) * 0.0935, 0.0295], [H, 0, 0], { n: 6 }); }
  t.platte('lack', F.gelb, { p: [[0.012, 0.103, 0.103], [0.043, 0.107, 0.107]], a: [-62, 62], d: 0.008, nu: 16, innen: true }, undefined, [H, Math.PI, 0]);   // Blendschutz über dem Glas
  k.schlauch('gold', '#a8792c', 0.0085, [[0.09, -0.36, 0.25], [0.15, -0.31, 0.25], [0.13, -0.22, 0.25], [0.07, -0.17, 0.235]]);
}
function bremse(k) {
  k.rohr('metall', F.dunkel, 0.03, 0.055, 0.05, [0.125, -0.33, 0.19], [H, 0, 0], { n: 16 });
  const t = k.kind('scheibe', [0.132, -0.305, 0.25]);
  t.rohr('stahl', '#5c6572', 0.085, 0.085, 0.009, [0, 0, -0.006], [H, 0, 0], { n: 40 }); t.rohr('metall', '#2a2636', 0.078, 0.078, 0.007, [0, 0, 0.002], [H, 0, 0], { n: 32 }); t.rohr('stahl', '#7f8a95', 0.085, 0.085, 0.006, [0, 0, 0.0095], [H, 0, 0], { n: 40 });
  t.rohr('lack', F.blau, 0.033, 0.039, 0.016, [0, 0, 0.017], [H, 0, 0], { n: 24 }); t.rohr('stahl', F.stahl, 0.012, 0.014, 0.012, [0, 0, 0.028], [H, 0, 0], { n: 6 }); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; t.rohr('stahl', F.stahl, 0.0055, 0.006, 0.007, [Math.cos(a) * 0.024, Math.sin(a) * 0.024, 0.027], [H, 0, 0], { n: 6 }); }
  t.kasten('metall', F.dunkel, 0.06, 0.03, 0.02, 0.006, [-0.078, 0.056, -0.012], [0, 0, -0.62]);
  const z = t.kind('zange', [-0.062, 0.044, 0], [0, 0, 2.52]);   // Zange: fährt schräg nach außen auf
  z.kasten('lack', F.gelb, 0.052, 0.094, 0.026, 0.01, [0.008, 0, 0.026]); z.kasten('lack', F.gelb, 0.024, 0.094, 0.05, 0.009, [0.036, 0, 0.008]); z.kasten('metall', F.dunkel, 0.012, 0.07, 0.012, 0.003, [-0.02, 0, 0.0205]); z.schrauben([[0.008, -0.03, 0.041], [0.008, 0.03, 0.041]], undefined, 0.008); z.bild('vorsicht', 0.05, 0.0225, [0.008, 0, 0.0395], [0, 0, -H]);
  k.schlauch('gummi', F.gummi, 0.009, [[0.17, -0.38, 0.2], [0.215, -0.3, 0.16], [0.18, -0.16, 0.12]]);
}
function signalmast(k) {   // Bahnsignal: Laterne, davor ein Fächer mit drei Gläsern und kurzem Flügel
  k.kasten('metall', F.dunkel, 0.06, 0.05, 0.03, 0.008, [0.055, -0.475, 0.2]); k.rohr('stahl', '#7f8a95', 0.012, 0.015, 0.13, [0.055, -0.475, 0.255], [H, 0, 0]);
  const t = k.kind('signal', [0.055, -0.475, 0.335]);
  t.rohr('metall', '#1b1826', 0.031, 0.034, 0.05, [0, 0.0, -0.02], [H, 0, 0], { n: 20 }); t.rohr('metall', '#1b1826', 0.012, 0.018, 0.02, [0, 0.036, -0.02], undefined, { n: 10 }); t.ring('stahl', F.stahl, 0.031, 0.004, [0, 0, 0.004], undefined, { n: 22 }); t.kasten('metall', '#1b1826', 0.03, 0.085, 0.014, 0.004, [0, -0.05, -0.014]);
  t.platte('metall', '#1b1826', { p: [[0.002, 0.03, 0.03], [0.034, 0.033, 0.033]], a: [-80, 80], d: 0.004, nu: 12, innen: true }, undefined, [H, Math.PI, 0]);   // Schute
  const f = t.kind('faecher', [0, -0.062, 0.008]); f.rohr('stahl', F.stahl, 0.011, 0.011, 0.014, [0, 0, 0.002], [H, 0, 0], { n: 6 });
  for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.95, x = Math.sin(a) * 0.062, y = Math.cos(a) * 0.062; f.kasten('metall', '#2b2838', 0.016, 0.05, 0.005, 0.002, [x * 0.45, y * 0.45, 0], [0, 0, -a]); f.ring('metall', '#2b2838', 0.0225, 0.0045, [x, y, 0], undefined, { n: 20 }); f.kind('glas_' + i, [x, y, 0]); }
  f.kasten('lack', '#b3301f', 0.074, 0.021, 0.006, 0.002, [-0.05, -0.012, 0.003], [0, 0, 0.22]); f.kasten('lack', '#efe6cf', 0.013, 0.022, 0.0075, 0.001, [-0.068, -0.016, 0.003], [0, 0, 0.22]);   // Flügel
}
// Unterarm mit Handgelenk und Hand: Ellbogen im Ursprung, Handgelenk bei y = −0.58
function unterarm(k, s, ganz = false) {
  const n = s > 0 ? 'l' : 'r', rechts = s < 0, w = rechts ? 1.15 : 1.07;
  k.platte('gummi', F.gummi, { p: [[-0.03, 0.08, 0.08], [-0.2, 0.125, 0.13], [-0.42, 0.13, 0.135], [-0.55, 0.1, 0.1]], a: [0, 360], d: 0.004, nu: 18, nv: 5 });
  // Schalen: vorn zwei gelbe Segmente mit Fuge, außen und innen blau
  k.platte('lack', F.gelb, { p: [[-0.07, 0.135 * w, 0.14], [-0.15, 0.165 * w, 0.172], [-0.24, 0.182 * w, 0.186]], a: [18, 74], e: 0.8, d: 0.026, innen: true });
  if (rechts || ganz) k.platte('lack', F.gelb, { p: [[-0.07, 0.135 * w, 0.14], [-0.15, 0.165 * w, 0.172], [-0.24, 0.182 * w, 0.186]], a: [-74, -18], e: 0.8, d: 0.026, innen: true });
  k.platte('lack', F.gelb, { p: [[-0.27, 0.186 * w, 0.19], [-0.38, 0.196 * w, 0.198], [-0.49, 0.178 * w, 0.182]], a: rechts ? [40, 80] : [22, 80], e: 0.78, d: 0.028, innen: true });
  if (rechts || ganz) k.platte('lack', F.gelb, { p: [[-0.27, 0.186 * w, 0.19], [-0.38, 0.196 * w, 0.198], [-0.49, 0.178 * w, 0.182]], a: rechts ? [-80, -40] : [-80, -22], e: 0.78, d: 0.028, innen: true });
  if (!ganz && !rechts) ruestung(k, w);
  for (const q of [-1, 1]) k.platte('lack', F.blau, { p: [[-0.1, 0.15 * w, 0.15], [-0.3, 0.182 * w, 0.18], [-0.5, 0.165 * w, 0.165]], a: q > 0 ? [86, 150] : [-150, -86], e: 0.85, d: 0.022, innen: true });
  // Führungsschiene in der Mitte, Kühlschlitze, Ventile, Warnaufkleber
  if (rechts || ganz) k.kasten('metall', F.dunkel, 0.1, 0.44, 0.05, 0.01, [0, -0.29, 0.155]); else k.kasten('metall', F.dunkel, 0.1, 0.2, 0.05, 0.01, [0, -0.16, 0.145]); if (rechts || ganz) for (const q of [-1, 1]) k.kasten('stahl', F.stahl, 0.012, 0.42, 0.018, 0.004, [q * 0.045, -0.29, 0.184]);
  for (const q of [-1, 1]) for (let i = 0; i < 4; i++) k.kasten('gummi', F.gummi, 0.012, 0.075, 0.014, 0.004, [q * 0.207 * w, -0.24 - i * 0.021, 0.02], [0, q * H, H * 0.98]);
  k.schrauben([[s * 0.13 * w, -0.3, 0.176], [-s * 0.13 * w, -0.3, 0.176], [s * 0.128 * w, -0.46, 0.17], [-s * 0.128 * w, -0.46, 0.17]], [H, 0, 0], 0.013);
  k.rohr('metall', F.dunkel, 0.022, 0.026, 0.05, [-s * 0.15, -0.1, 0.115], [H * 0.7, 0, 0]); k.rohr('gold', '#c9912f', 0.012, 0.012, 0.05, [-s * 0.15, -0.08, 0.15], [0, 0, H]);
  // freie Druckschläuche an der Unterseite und zur Hand
  k.schlauch('gummi', F.gummi, 0.019, [[s * 0.1, -0.05, -0.1], [s * 0.2, -0.2, -0.13], [s * 0.19, -0.42, -0.12], [s * 0.1, -0.57, -0.06]]); k.schlauch('gummi', '#3a2418', 0.013, [[-s * 0.1, -0.06, -0.1], [-s * 0.18, -0.24, -0.14], [-s * 0.16, -0.45, -0.11], [-s * 0.09, -0.58, -0.05]]);
  // Handgelenk: Stahlring, Glutrillen, Anschlag, Dämpfer
  k.ring('stahl', F.stahl, 0.142, 0.026, [0, -0.525, 0], [H, 0, 0], { n: 28, k: 8 }); k.ring('metall', F.dunkel, 0.128, 0.024, [0, -0.56, 0], [H, 0, 0], { n: 26 }); k.ring('lack', F.orange, 0.139, 0.011, [0, -0.553, 0], [H, 0, 0], { n: 26, glut: rechts ? GLUT.ladung : GLUT.immer });
  k.kasten('stahl', F.stahl, 0.07, 0.05, 0.03, 0.008, [0, -0.555, 0.145]);
  for (const q of [-1, 1]) k.kolben([q * 0.15, -0.47, -0.06], [q * 0.105, -0.63, -0.03], 0.02);
  if (!rechts) {   // Mias Zeichnung: klein, auf der Innenseite, in einer Halterung mit zerkratztem Schutzglas (Bild oben = Daumenseite)
    const o = k.kind('zeichnung', [0, -0.315, -0.158], [Math.PI, 0, H]); o.kasten('metall', F.dunkel, 0.172, 0.142, 0.03, 0.01, [0, 0, -0.012]); for (const q of [-1, 1]) { o.kasten('lack', F.blauH, 0.18, 0.018, 0.03, 0.006, [0, q * 0.066, 0.0]); o.kasten('lack', F.blauH, 0.018, 0.13, 0.03, 0.006, [q * 0.081, 0, 0.0]); } o.schrauben([[-0.081, 0.066, 0.015], [0.081, 0.066, 0.015], [-0.081, -0.066, 0.015], [0.081, -0.066, 0.015]], undefined, 0.007);
    o.bild('zeichnung', 0.142, 0.1136, [0, 0, 0.0045]); for (let i = 1; i < 4; i++) o.kind('riss_' + i, [0, 0, 0.0075]).bild('riss_' + i, 0.142, 0.1136, [0, 0, 0]);
    if (!ganz) { const d = o.kind('deckel', [-0.09, 0, 0.022]); d.kasten('lack', F.blauH, 0.178, 0.146, 0.009, 0.004, [0.09, 0, 0]); d.kasten('lack', F.gelb, 0.1, 0.03, 0.004, 0.001, [0.09, 0, 0.006]); d.schrauben([[0.165, 0.06, 0.006], [0.165, -0.06, 0.006]], undefined, 0.006); for (const q of [-1, 1]) d.rohr('stahl', F.stahl, 0.008, 0.008, 0.04, [0, q * 0.045, 0]); }
  } else k.naht([[0.2, -0.29, 0.07], [0.215, -0.34, 0.02], [0.2, -0.41, 0.06]]);
  k.bild('vorsicht', 0.1, 0.045, [s * 0.215 * w, -0.36, 0.03], [0, s * H, 0]);

  if (rechts && !ganz) { rammbock(k.kind('bock', [-0.085, 0, -0.012])); bremse(k); signalmast(k); } else if (rechts) {   // Rammbock: Hauptkolben, zwei Druckzylinder, drei Ladelichter, aufklappbare Verkleidung
    rammbock(k);
    k.bild('patch', 0.09, 0.041, [0.145, -0.16, 0.147], [0, 0.82, 0.08]);
  } else {   // Seilwinde: Trommel, Umlenkrollen, Auswurfkanal; davor drei Turbinenanzeigen
    const zt = ganz ? 0 : -0.04; for (const q of [-1, 1]) k.kasten('lack', F.blau, 0.026, ganz ? 0.15 : 0.1, ganz ? 0.13 : 0.1, 0.012, [q * 0.1, -0.15 - zt / 2, 0.215 + zt]);
    const tr = k.kind('trommel', [0, -0.15 - zt / 2, 0.225 + zt]); tr.rohr('metall', F.dunkel, 0.045, 0.045, 0.18, [0, 0, 0], [0, 0, H]); for (let i = 0; i < 8; i++) tr.ring('stahl', i % 2 ? '#8b97a2' : F.stahl, 0.054, 0.012, [(i - 3.5) * 0.021, 0, 0], [0, H, 0], { n: 16 }); for (const q of [-1, 1]) { tr.rohr('metall', ganz ? '#7f8a95' : '#5b6472', ganz ? 0.072 : 0.06, ganz ? 0.072 : 0.06, 0.012, [q * 0.12, 0, 0], [0, 0, H]); if (!ganz) { tr.rohr('lack', F.gelb, 0.046, 0.046, 0.016, [q * 0.12, 0, 0], [0, 0, H]); tr.rohr('metall', F.dunkel, 0.034, 0.034, 0.02, [q * 0.12, 0, 0], [0, 0, H]); tr.rohr('stahl', F.stahl, 0.016, 0.016, 0.03, [q * 0.12, 0, 0], [0, 0, H], { n: 6 }); } for (let i = 0; i < 3; i++) { const a = i * 2.094; tr.kugel('metall', F.dunkel, 0.013, [q * 0.127, Math.cos(a) * 0.045, Math.sin(a) * 0.045]); } }
    k.kasten('metall', F.dunkel, 0.075, 0.3, 0.07, 0.015, [s * 0.165, -0.37, 0.16], [0, s * 0.6, 0]); k.rohr('stahl', F.stahl, 0.03, 0.036, 0.09, [s * 0.18, -0.55, 0.175]); for (const y of [-0.25, -0.46]) k.rohr('stahl', F.stahl, 0.03, 0.03, 0.03, [s * 0.185, y, 0.195], [H, 0, -s * 0.6]);
    k.schlauch('stahl', F.stahl, 0.013, [[s * 0.08, -0.15, 0.28], [s * 0.15, -0.22, 0.24], [s * 0.19, -0.32, 0.215], [s * 0.18, -0.5, 0.18]]);
    const hk = k.kind('klaue', [s * 0.18, -0.6, 0.175]); klaue(hk, 0.62);
    k.platte('lack', F.blau, { p: [[ganz ? -0.27 : -0.36, 0.21, 0.205], [-0.45, 0.205, 0.2]], a: ganz ? [-33, 24] : [-15, 24], e: 0.8, d: 0.03 });
    if (!ganz) tacho(k); else for (let i = 0; i < 3; i++) { const x = (i - 1.15) * 0.078, y = -0.35 + (i === 1 ? -0.05 : 0.02), z = 0.238 - Math.abs(i - 1.1) * 0.012; k.ring('stahl', F.stahl, 0.036, 0.009, [x, y, z], undefined, { n: 18 }); k.rohr('gummi', F.gummi, 0.034, 0.034, 0.01, [x, y, z - 0.004], [H, 0, 0]); const t = k.kind('anz_' + (i + 1), [x, y, z + 0.004]); blaetter(t, 0.031, 5, i + 1, 0.006); }
    k.bild('brawlers', 0.075, 0.075, [-0.158, -0.4, 0.152], [0, -0.85, 0.2]);
  }
  const ha = k.kind('hand_' + n, [0, -0.585, 0]); hand(ha, s); if (ganz) requisit(ha, s);
}
// Taschenuhr (links) und Butterbrot (rechts): nur bei der passenden Geste sichtbar
function requisit(k, s) {
  if (s > 0) { const u = k.kind('taschenuhr', [0.02, -0.4, -0.07], [H, 0, 0]); u.rohr('gold', '#d9a037', 0.05, 0.05, 0.022, [0, 0, 0], [0, 0, 0], { n: 22 }); u.ring('gold', '#f0c25a', 0.05, 0.007, [0, -0.012, 0], [H, 0, 0]); u.rohr('stoff', F.papier, 0.043, 0.043, 0.004, [0, -0.0125, 0]); u.kasten('metall', F.dunkel, 0.004, 0.004, 0.032, 0.001, [0, -0.016, 0.013]); u.kasten('metall', F.dunkel, 0.024, 0.004, 0.004, 0.001, [0.01, -0.016, 0]); u.ring('gold', '#d9a037', 0.013, 0.004, [0, 0, -0.064], [H, 0, 0], { n: 12 }); return; }
  const b = k.kind('brot', [0.06, -0.31, -0.11], [0.3, 0, 0]); b.kasten('stoff', '#d9a566', 0.15, 0.13, 0.026, 0.012, [0, 0, 0.026]); b.kasten('stoff', '#d9a566', 0.15, 0.13, 0.026, 0.012, [0, 0, -0.026]); b.kasten('stoff', '#5f9a3c', 0.165, 0.142, 0.01, 0.004, [0, 0, 0.007]); b.kasten('stoff', '#c8463a', 0.15, 0.132, 0.01, 0.004, [0, 0, -0.002]); b.kasten('stoff', '#f2c84b', 0.158, 0.136, 0.007, 0.003, [0, 0, -0.01], [0, 0, 0.1]); b.kasten('stoff', F.papier, 0.158, 0.06, 0.085, 0.006, [0, 0.055, 0]);
}
// Greifklaue mit drei beweglichen Fingern, zeigt nach −y
export function klaue(k, g = 1) {
  k.rohr('stahl', F.stahl, 0.03 * g, 0.045 * g, 0.09 * g, [0, 0, 0]); k.ring('metall', F.dunkel, 0.04 * g, 0.012 * g, [0, 0.05 * g, 0], [H, 0, 0], { n: 14 });
  for (let i = 0; i < 3; i++) { const a = i * 2.094, f = k.kind('kralle_' + i, [Math.sin(a) * 0.04 * g, -0.03 * g, Math.cos(a) * 0.04 * g], [0, a, 0]); f.kasten('lack', F.gelb, 0.04 * g, 0.11 * g, 0.03 * g, 0.008 * g, [0, -0.045 * g, 0.03 * g], [-0.6, 0, 0]); f.kasten('lack', F.gelb, 0.034 * g, 0.09 * g, 0.026 * g, 0.007 * g, [0, -0.115 * g, 0.045 * g], [0.45, 0, 0]); f.dreh('stahl', F.stahl, [[0.001, -0.06 * g], [0.014 * g, 0], [0.001, 0.005 * g]], [0, -0.155 * g, 0.022 * g], [0.6, 0, 0], { n: 8 }); }
}
function blaetter(k, r, n, glut, d) {   // Rotor in der xy-Ebene, Blätter verschieden breit
  k.ring('lack', F.orange, r * 0.9, r * 0.07, [0, 0, 0], undefined, { glut, n: 24 });
  for (let i = 0; i < n; i++) { const a = i / n * 6.283; k.kasten('metall', i % 3 ? '#c4581a' : '#e8862f', r * 0.66, r * (i % 2 ? 0.34 : 0.24), d, d * 0.4, [Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, 0], [0.5 * Math.sin(a), -0.5 * Math.cos(a), a]); }
  k.rohr('stahl', F.stahl, r * 0.2, r * 0.26, d * 3, [0, 0, 0], [H, 0, 0]); k.rohr('lack', F.glut, r * 0.1, r * 0.1, d * 3.6, [0, 0, 0], [H, 0, 0], { glut, n: 8 });
}

// Ego-Arm: eigene Figur, Unterarm zeigt nach −z, Handrücken nach oben
export function ballastArm(s) {
  FEIN.f = 0.62; try { return egoArm(s); } finally { FEIN.f = 1; }
}
function egoArm(s) {
  const k = new Knoten('arm', [0, 0, 0], [0, 0, 0]); unterarm(k, s);
  // Ellbogen und Ärmel nach hinten, damit der Arm bei weiten Schlägen nicht im Leeren endet
  k.rohr('metall', F.dunkel, 0.075, 0.075, 0.27, [0, 0, 0], [0, 0, H]); for (const q of [-1, 1]) { k.rohr('metall', '#7f8a95', 0.05, 0.056, 0.03, [q * 0.142, 0, 0], [0, 0, -q * H]); k.rohr('lack', F.orange, 0.02, 0.02, 0.034, [q * 0.146, 0, 0], [0, 0, H], { glut: GLUT.immer }); }
  k.platte('gummi', '#2a303d', { p: [[-0.06, 0.085, 0.085], [0.12, 0.115, 0.115], [0.5, 0.14, 0.14], [0.95, 0.15, 0.15]], a: [0, 360], d: 0.004, nu: 18, nv: 5 }); for (let i = 0; i < 4; i++) k.ring('gummi', F.gummi, 0.105 + i * 0.005, 0.013, [0, 0.1 + i * 0.045, 0], [H, 0, 0], { n: 20 });
  k.platte('lack', F.blau, { p: [[0.3, 0.145, 0.15], [0.5, 0.17, 0.175], [0.7, 0.16, 0.165]], a: [-80, 80], e: 0.85, d: 0.024 }); for (const q of [-1, 1]) k.kolben([q * 0.1, 0.02, -0.07], [q * 0.12, 0.42, -0.08], 0.026, 0.45);
  return alsFigur(k, 'arm' + s, ballastKleber(), true, 0.02, true);
}
export function ballastKlaue() { const k = new Knoten('klaue'); klaue(k, 1.5); return alsFigur(k, 'klaue', null, true); }

// Risse im Schutzglas über Mias Zeichnung: l = Lebensanteil 0…1
export function risse(teil, l) { [0.7, 0.45, 0.22].forEach((g, i) => { const b = teil['riss_' + (i + 1)]; if (b) b.scale.setScalar(l < g ? 1 : 0.0001); }); }
export { finger } from './ballastleben.js';

// fein: Menü; sonst die gröbere Spielfassung mit Umriss
const wurzeln = {};
export function ballastModell(fein = false) {
  return { name: 'held_ballast', teile: [], kinder: {}, baue() {
    const n = fein ? 'fein' : 'spiel'; FEIN.f = fein ? 1 : 0.55; let o;
    try { o = alsFigur(wurzeln[n] ||= baue(), n, ballastKleber(), !fein); setzeGesicht(o, !fein); } finally { FEIN.f = 1; }
    for (const s of ['l', 'r']) { o.teil['hand_' + s].scale.setScalar(1.1); const f = o.teil['fuss_' + s]; f.scale.set(1.12, 1.1, 1.1); f.position.y += 0.016; }   // schwerere Hände und Stiefel
    risse(o.teil, 1); o.leben = new Leben(o); o.hoch = 2.36; return o;
  } };
}

const grad = (a) => a * Math.PI / 180;
// ein Schulterstück: Bogen in der x-y-Ebene um die Schulter, a: 0 oben, + nach außen
function bogen(k, s, f, r, a, o = {}) { const L = o.l || 0.2; k.platte('lack', f, { p: [[-L, r * 0.9, r * 0.88], [-L * 0.5, r, r], [L * 0.5, r, r], [L, r * 0.9, r * 0.88]], a: s > 0 ? a : [-a[1], -a[0]], e: o.e || 0.7, d: o.d || 0.03, eck: o.eck || 3, innen: true }, o.pos || [0, 0, 0], [-H, 0, 0]); }
function auf(s, a, r, z = 0) { return [s * Math.sin(grad(a)) * r, Math.cos(grad(a)) * r, z]; }

// Lage auf der gewölbten Schulterplatte: Ort und Drehung für Aufkleber und Schrauben
function lage(s, a, r, e, z = 0, dreh = 0) {
  const P = (w) => { const S = Math.sin(grad(w)), C = Math.cos(grad(w)); return [Math.sign(S) * Math.abs(S) ** e * r, Math.sign(C) * Math.abs(C) ** e * r]; }, [x, y] = P(a), [x1, y1] = P(a + 2), [x0, y0] = P(a - 2), l = Math.hypot(x1 - x0, y1 - y0), nx = (y0 - y1) / l, ny = (x1 - x0) / l;
  const Z = new THREE.Vector3(s * nx, ny, 0), X = new THREE.Vector3(0, 0, -s), Y = Z.clone().cross(X), q = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z).multiply(new THREE.Matrix4().makeRotationZ(dreh)));
  return [[s * x, y, z], [q.x, q.y, q.z]];
}
function schulterLinks(k) {   // drei überlappende Segmente, Warnstreifen, 09
  k.platte('metall', F.blau, { p: [[-0.2, 0.2, 0.185], [0.2, 0.2, 0.185]], a: [-46, 84], e: 0.85, d: 0.012, nu: 12, innen: true }, undefined, [-H, 0, 0]);
  bogen(k, 1, F.gelb, 0.232, [70, 116], { l: 0.17, e: 0.8, eck: 2 }); bogen(k, 1, F.gelb, 0.246, [30, 76], { l: 0.19, e: 0.74, eck: 2 }); bogen(k, 1, F.gelb, 0.26, [-42, 36], { l: 0.215, d: 0.038 });
  for (const z of [-0.215, 0.215]) k.platte('lack', F.blau, { p: [[-0.022, 0.245, 0.245], [0.022, 0.245, 0.245]], a: [-48, 92], e: 0.72, d: 0.034, eck: 6, innen: true }, [0, 0, z], [-H, 0, 0]);
  for (const [a, z] of [[-32, 0.15], [-32, -0.15], [24, 0.15], [24, -0.15]]) { const [q] = lage(1, a, 0.3, 0.7, z); k.rohr('metall', F.dunkel, 0.026, 0.026, 0.006, q, [0, 0, -grad(a) * 0.9], { n: 16 }); k.rohr('stahl', F.stahl, 0.016, 0.018, 0.014, q, [0, 0, -grad(a) * 0.9], { n: 6 }); }
  { const [q, w] = lage(1, 4, 0.292, 0.7, -0.02); k.kugel('metall', '#a87314', 0.055, q, [1, 0.8, 0.12], w); }   // Delle, dunkel ausgerieben
  k.bild('nr09', 0.16, 0.115, ...lage(1, 56, 0.281, 0.74)); k.bild('streifen', 0.3, 0.062, ...lage(1, 90, 0.267, 0.8)); k.bild('naht', 0.3, 0.02, ...lage(1, 31, 0.302, 0.7));
}
function schulterRechts(k) {   // kleiner: Lüftung, Warnleuchte, Seilhalter, Flicken
  bogen(k, -1, F.wagengruen, 0.222, [66, 118], { l: 0.16, eck: 2 }); bogen(k, -1, F.blau, 0.238, [40, 84], { l: 0.175, eck: 2 }); bogen(k, -1, F.gelb, 0.254, [-40, 50], { l: 0.19, d: 0.036 }); k.riffel(0.27, 0.12, [-0.272, 0.02, 0], [0, -H, 0], 7);
  for (let i = 0; i < 5; i++) k.kasten('gummi', F.gummi, 0.014, 0.012, 0.17, 0.004, auf(-1, 6 + i * 8, 0.283, 0.03), [0, 0, grad(6 + i * 8)]);
  k.kasten('stahl', F.stahl, 0.13, 0.014, 0.12, 0.005, auf(-1, -18, 0.29, -0.09), [0, 0.12, grad(-18)]); k.schrauben([[-0.05, 0, -0.045], [0.045, 0, -0.05], [0.05, 0, 0.04], [-0.045, 0, 0.045]].map(([x, , z]) => { const q = auf(-1, -18, 0.3, -0.09 + z); return [q[0] + x, q[1] + x * 0.32, q[2]]; }), [0, 0, 0], 0.011);
  k.rohr('metall', F.dunkel, 0.04, 0.046, 0.03, auf(-1, -14, 0.3, 0.12)); k.kugel('lack', F.orange, 0.034, auf(-1, -14, 0.325, 0.12), [1, 1.2, 1], undefined, { glut: GLUT.warn }); k.ring('stahl', F.stahl, 0.04, 0.006, auf(-1, -14, 0.33, 0.12), [H, 0, 0], { n: 14 });
  for (const z of [-0.12, 0.12]) k.kolben([0.1, 0.1, z], auf(-1, 58, 0.225, z), 0.024);   // freie Aufhängung
  k.ring('stahl', F.stahl, 0.05, 0.012, [-0.262, -0.075, 0.05], [0, H, 0], { n: 16 }); k.ring('stahl', '#8b97a2', 0.062, 0.014, [-0.285, -0.12, 0.05], [0, H, 0.2], { n: 18 }); k.ring('stahl', F.stahl, 0.055, 0.012, [-0.298, -0.125, 0.05], [0, H, 0.5], { n: 18 });
  k.bild('service', 0.095, 0.04, [-0.291, 0.02, -0.07], [0, -H, 0]);
}

function arm(k, s) {
  const n = s > 0 ? 'l' : 'r';
  (s > 0 ? schulterLinks : schulterRechts)(k.kind('schulter_' + n, [s * 0.03, -0.01, 0], [0.05, 0, s * -0.12]));
  k.kugel('metall', F.dunkel, 0.15, [0, 0, 0]); for (const q of [-0.5, 0, 0.5]) k.ring('lack', q ? F.blau : F.stahl, 0.15 * Math.cos(q), q ? 0.014 : 0.008, [0, 0.0, Math.sin(q) * 0.15], undefined, { n: 24 }); k.rohr('stahl', F.stahl, 0.055, 0.065, 0.04, [0, 0, 0.145], [H, 0, 0]); k.rohr('metall', F.dunkel, 0.03, 0.03, 0.03, [0, 0, 0.16], [H, 0, 0], { n: 6 }); k.platte('gummi', '#2a303d', { p: [[0, 0.12, 0.12], [-0.12, 0.142, 0.15], [-0.26, 0.13, 0.135], [-0.38, 0.1, 0.1]], a: [0, 360], d: 0.004, nu: 18, nv: 5 });
  for (let i = 0; i < 3; i++) k.ring('gummi', F.gummi, 0.128 - i * 0.008, 0.012, [0, -0.25 - i * 0.04, 0], [H, 0, 0], { n: 20 });
  k.platte('lack', F.blau, { p: [[-0.06, 0.14, 0.15], [-0.17, 0.16, 0.17], [-0.29, 0.142, 0.148]], a: s > 0 ? [-20, 120] : [-120, 20], e: 0.7, d: 0.028, eck: 5, innen: true }); k.kasten('lack', F.gelb, 0.03, 0.09, 0.12, 0.01, [s * 0.178, -0.18, 0.02]); k.schrauben([[s * 0.03, -0.12, 0.185], [s * 0.03, -0.24, 0.178]]); if (s < 0) k.bild('bta', 0.12, 0.038, [-0.115, -0.2, 0.158], [0, -0.62, 0.05]);
  for (const z of [-0.1, 0.1]) k.kolben([-s * 0.1, -0.06, z * 1.2], [-s * 0.095, -0.37, z], 0.042, 0.5);   // kräftige Hydraulik innen
  const u = k.kind('unterarm_' + n, [0, -0.42, 0], [-0.62, 0, 0]); u.rohr('metall', F.dunkel, 0.075, 0.075, 0.27, [0, 0, 0], [0, 0, H]); for (const q of [-1, 1]) { u.rohr('stahl', F.stahl, 0.05, 0.056, 0.03, [q * 0.142, 0, 0], [0, 0, -q * H]); u.rohr('lack', F.orange, 0.02, 0.02, 0.034, [q * 0.146, 0, 0], [0, 0, H], { glut: GLUT.immer }); }
  unterarm(u, s, true);
}

function rotor(b, name, x, y, r, glut) {
  const z = -0.42;
  b.dreh('lack', F.blau, [[r * 0.96, 0.02], [r * 0.99, 0.13], [r * 1.08, 0.155], [r * 1.22, 0.14], [r * 1.3, 0.08], [r * 1.3, -0.06], [r * 1.15, -0.12]], [x, y, z], [-H, 0, 0], { n: 30 }); b.rohr('gummi', F.gummi, r, r, 0.03, [x, y, z - 0.02], [H, 0, 0], { n: 28 });
  b.ring('lack', F.orange, r * 0.965, 0.013, [x, y, z - 0.105], undefined, { glut, n: 32 }); b.ring('stahl', F.stahl, r * 1.12, 0.009, [x, y, z - 0.152], undefined, { n: 30 });
  for (let i = 0; i < 3; i++) { const a = i * 1.047 + 0.3; b.kasten('metall', F.dunkel, r * 2.1, 0.016, 0.016, 0.004, [x, y, z - 0.152], [0, 0, a]); } b.kugel('stahl', F.stahl, r * 0.2, [x, y, z - 0.152], [1, 1, 0.5]);
  for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2; b.kasten('gummi', F.gummi, 0.012, 0.045, 0.07, 0.003, [x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3, z - 0.03], [0, 0, a]); }
  blaetter(b.kind(name, [x, y, z - 0.075]), r * 0.97, 11, glut, 0.014);
}

function rumpf(b) {   // Ursprung Hüfte
  // ---- Becken, Bauch, Wirbelsäule
  b.kasten('lack', F.blau, 0.5, 0.2, 0.38, 0.09, [0, -0.02, 0]); b.platte('lack', F.blau, { p: [[0.04, 0.17, 0.2], [-0.08, 0.15, 0.21], [-0.2, 0.09, 0.17]], a: [-62, 62], e: 0.8, d: 0.028 }); b.kasten('lack', F.gelb, 0.07, 0.05, 0.02, 0.008, [0, -0.09, 0.238], [-0.1, 0, 0]);
  b.platte('gummi', F.gummi, { p: [[0.04, 0.23, 0.19], [0.18, 0.2, 0.175], [0.36, 0.26, 0.21]], a: [0, 360], d: 0.004, nu: 24, nv: 6 }); for (let i = 0; i < 5; i++) b.platte('gummi', '#262c39', { p: [[0.07 + i * 0.055, 0.225, 0.19], [0.1 + i * 0.055, 0.225, 0.19]], a: [0, 360], d: 0.008, nu: 22, nv: 1 });
  for (let i = 0; i < 3; i++) { const y = 0.105 + i * 0.085; b.platte('lack', F.blau, { p: [[y - 0.045, 0.22 + i * 0.014, 0.205 + i * 0.012], [y + 0.05, 0.235 + i * 0.018, 0.225 + i * 0.016]], a: [-54 - i * 5, 54 + i * 5], e: 0.68, d: 0.03, eck: 5, innen: true }); }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) { b.kasten('stahl', i % 2 ? '#7f8a95' : F.stahl, 0.05, 0.042, 0.08, 0.012, [s * (0.228 + i * 0.006), 0.08 + i * 0.056, -0.01]); b.kasten('metall', F.dunkel, 0.03, 0.03, 0.11, 0.008, [s * (0.226 + i * 0.006), 0.108 + i * 0.056, -0.01]); }
    b.kolben([s * 0.215, 0.05, 0.11], [s * 0.27, 0.35, 0.15], 0.021); b.kolben([s * 0.19, 0.05, -0.14], [s * 0.27, 0.36, -0.17], 0.024);
  }
  // ---- Gürtel
  b.platte('gummi', '#3a2a20', { p: [[-0.0, 0.272, 0.222], [0.065, 0.268, 0.222]], a: [0, 360], e: 0.8, d: 0.012, nu: 28, nv: 1 }); b.kasten('stahl', F.stahl, 0.14, 0.095, 0.03, 0.012, [0, 0.032, 0.245]); b.kasten('metall', F.dunkel, 0.09, 0.05, 0.016, 0.006, [0, 0.032, 0.258]); b.kasten('stahl', F.stahl, 0.014, 0.07, 0.014, 0.004, [0.0, 0.032, 0.267]);
  b.kasten('stoff', '#5a3b25', 0.11, 0.12, 0.07, 0.02, [-0.2, 0.0, 0.215], [0, -0.45, 0]); b.kasten('stoff', '#6d4a2e', 0.115, 0.05, 0.078, 0.014, [-0.2, 0.045, 0.217], [0, -0.45, 0]); b.rohr('metall', F.stahl, 0.009, 0.009, 0.1, [-0.225, 0.08, 0.2]); b.rohr('lack', '#b3263a', 0.013, 0.013, 0.06, [-0.18, 0.095, 0.225]);
  for (const [x, z] of [[0.165, 0.238], [0.215, 0.218]]) { b.ring('stahl', F.stahl, 0.024, 0.006, [x, -0.015, z], [0, 0.5, 0], { mass: [0.7, 1.2, 1], n: 16 }); }
  b.rohr('gold', '#c9912f', 0.006, 0.006, 0.1, [0.165, -0.095, 0.24], [0, 0, 0.12]); b.ring('gold', '#c9912f', 0.015, 0.005, [0.159, -0.043, 0.24], undefined, { n: 12 }); b.kasten('gold', '#c9912f', 0.026, 0.02, 0.006, 0.002, [0.178, -0.135, 0.24]);   // U-Bahn-Schlüssel
  b.kasten('stahl', F.stahl, 0.03, 0.08, 0.014, 0.005, [0.216, -0.08, 0.222], [0, 0.5, -0.1]); b.kasten('stoff', F.papier, 0.045, 0.06, 0.004, 0.001, [0.226, -0.115, 0.23], [0, 0.5, 0.2]);   // Fahrkartenclip
  b.kasten('metall', F.dunkel, 0.04, 0.05, 0.05, 0.01, [-0.285, 0.03, 0.06]); b.rohr('lack', '#c22f2a', 0.013, 0.013, 0.1, [-0.312, -0.015, 0.06], [0.2, 0, -0.15]);   // Notentriegelung

  if (0) b.kasten('stoff', '#2b2f3a', 0.02, 0.1, 0.008, 0.003, [0.262, -0.02, 0.15], [0, 1.1, 0]); b.ring('stoff', '#e9ecef', 0.045, 0.011, [0.272, -0.11, 0.15], [0, 1.1, 0], { n: 3, k: 7 });   // Haltegriff aus dem alten Wagen
  // ---- Brustkorb: tief nach vorn und hinten
  b.platte('gummi', F.dunkel, { p: [[0.32, 0.27, 0.22], [0.46, 0.38, 0.3], [0.66, 0.42, 0.31], [0.8, 0.27, 0.22]], a: [0, 360], e: 0.8, d: 0.004, nu: 30, nv: 7 });
  for (const s of [-1, 1]) {
    const a = (x, y) => (s > 0 ? [x, y] : [-y, -x]);
    b.platte('lack', F.blau, { p: [[0.45, 0.385, 0.325], [0.56, 0.425, 0.375], [0.69, 0.43, 0.352], [0.76, 0.38, 0.29]], a: a(9, 66), e: 0.7, d: 0.04, eck: 4, innen: true });
    b.platte('lack', F.blauH, { p: [[0.335, 0.31, 0.262], [0.44, 0.385, 0.33]], a: a(8, 60), e: 0.7, d: 0.032, eck: 3, innen: true });
    b.platte('lack', F.gelb, { p: [[0.5, 0.445, 0.33], [0.7, 0.45, 0.33]], a: a(72, 100), e: 0.8, d: 0.026, nu: 5, innen: true });
    b.platte('lack', F.blau, { p: [[0.36, 0.33, 0.27], [0.56, 0.43, 0.33], [0.76, 0.38, 0.27]], a: a(106, 150), e: 0.75, d: 0.034, eck: 3, innen: true });
    b.kasten('metall', F.dunkel, 0.16, 0.13, 0.22, 0.03, [s * 0.42, 0.68, 0]); b.rohr('stahl', F.stahl, 0.075, 0.075, 0.12, [s * 0.47, 0.64, 0], [0, 0, H]); b.kasten('stahl', F.stahl, 0.05, 0.2, 0.06, 0.014, [s * 0.35, 0.76, 0.12], [0.35, 0, s * 0.6]);   // Aufhängung der Schultern
    b.schlauch('gummi', F.gummi, 0.032, [[s * 0.1, 0.42, 0.33], [s * 0.21, 0.4, 0.36], [s * 0.36, 0.42, 0.3], [s * 0.44, 0.52, 0.16], [s * 0.4, 0.6, -0.12]], { n: 18, k: 8 }); b.ring('stahl', F.stahl, 0.033, 0.009, [s * 0.21, 0.4, 0.36], [0, H * 0.9, 0], { n: 14 }); b.ring('stahl', F.stahl, 0.033, 0.009, [s * 0.36, 0.42, 0.3], [0, s * 0.9 + H * 0, 0], { n: 14 });
    b.schrauben([[-0.09, 0.735, 0.36], [-0.3, 0.735, 0.31]], [H, 0, 0], 0.015); b.kasten('stahl', F.stahl, 0.045, 0.03, 0.03, 0.008, [s * 0.1, 0.375, 0.325]);
  }
  // Brustbein mit Verschlüssen, orange Zellen
  b.kasten('metall', F.dunkel, 0.09, 0.36, 0.08, 0.02, [0, 0.55, 0.345], [0.02, 0, 0]); b.kasten('stahl', F.stahl, 0.05, 0.3, 0.03, 0.01, [0, 0.56, 0.392]); for (let i = 0; i < 3; i++) b.kasten('lack', F.orange, 0.026, 0.05, 0.016, 0.006, [0, 0.47 + i * 0.085, 0.408], undefined, { glut: GLUT.immer }); b.schrauben([[0, 0.43, 0.41], [0, 0.512, 0.41], [0, 0.597, 0.41], [0, 0.69, 0.41]], undefined, 0.009);
  // rechts: Druckanzeige, Lüftung, Bahnschild
  b.kasten('lack', F.gelb, 0.2, 0.05, 0.03, 0.012, [-0.215, 0.7, 0.378], [-0.2, -0.24, 0]); b.dreh('stahl', F.stahl, [[0.052, 0], [0.06, 0.012], [0.054, 0.026], [0.046, 0.022]], [-0.155, 0.6, 0.395], [H - 0.04, 0, 0.14], { n: 24 }); b.bild('uhr', 0.096, 0.096, [-0.157, 0.6, 0.414], [-0.04, -0.16, 0]);
  for (let i = 0; i < 4; i++) b.kasten('gummi', F.gummi, 0.085, 0.012, 0.02, 0.003, [-0.285, 0.63 - i * 0.026, 0.383], [0, -0.42, 0]); b.bild('bahn', 0.15, 0.054, [-0.2, 0.497, 0.422], [0.12, -0.3, 0]);
  // links: eingelassene Panzerplatte mit Transit-Zeichen, Wagennummer und Mias Herz
  { const o = b.kind('brustplatte', [0.234, 0.6, 0.389], [-0.05, 0.3, 0]); o.kasten('lack', F.dunkel, 0.33, 0.26, 0.03, 0.008, [0, 0, -0.008]); o.kasten('lack', F.blau, 0.3, 0.23, 0.02, 0.008, [0, 0, 0.0]);
    for (const q of [-1, 1]) { o.kasten('lack', F.blauH, 0.36, 0.034, 0.04, 0.012, [0, q * 0.131, 0.003]); o.kasten('lack', F.blauH, 0.034, 0.24, 0.04, 0.012, [q * 0.163, 0, 0.003]); } o.schrauben([[-0.163, 0.131, 0.026], [0.163, 0.131, 0.026], [-0.163, -0.131, 0.026], [0.163, -0.131, 0.026]], undefined, 0.012);
    o.naht([[0.146, -0.03, 0.012], [0.1, -0.055, 0.012], [0.085, -0.114, 0.012]], 0.006);
    o.bild('transit', 0.125, 0.125, [-0.075, 0.03, 0.0112]); o.bild('nrHell', 0.13, 0.093, [0.068, 0.035, 0.0112]); o.bild('herz', 0.052, 0.052, [-0.112, -0.078, 0.0114], [0, 0, 0.22]); }
  // hoher Kragen
  b.platte('lack', F.blau, { p: [[0.73, 0.25, 0.23], [0.84, 0.23, 0.225], [0.92, 0.245, 0.245]], a: [62, 298], e: 0.95, d: 0.03, nu: 22, innen: true }); b.platte('stahl', F.stahl, { p: [[0.75, 0.215, 0.22], [0.8, 0.195, 0.205]], a: [0, 360], d: 0.014, nu: 26, nv: 1 }); for (const s of [-1, 1]) { b.kasten('lack', F.gelb, 0.05, 0.13, 0.05, 0.014, [s * 0.232, 0.845, 0.115], [0.1, s * 0.5, 0]); b.schrauben([[s * 0.244, 0.885, 0.139], [s * 0.244, 0.815, 0.132]], [H, 0, s * -0.5], 0.009); }

  // ---- Rücken: ein zusammenhängender Antrieb
  b.kasten('lack', F.blau, 0.62, 0.5, 0.26, 0.05, [0, 0.5, -0.3]); b.kasten('lack', F.blau, 0.42, 0.34, 0.24, 0.09, [0, 0.72, -0.31]); b.kasten('metall', F.dunkel, 0.2, 0.2, 0.12, 0.03, [0, 0.52, -0.43]);
  rotor(b, 'rad_1', 0, 0.79, 0.175, GLUT.antrieb); rotor(b, 'rad_2', 0.205, 0.43, 0.14, GLUT.einschlag); rotor(b, 'rad_3', -0.205, 0.43, 0.14, GLUT.traegheit);
  for (const s of [-1, 1]) {
    b.schlauch('gummi', F.gummi, 0.026, [[s * 0.17, 0.66, -0.46], [s * 0.27, 0.68, -0.47], [s * 0.31, 0.6, -0.45], [s * 0.3, 0.52, -0.42]], { k: 8 }); b.schlauch('gummi', '#3a2418', 0.018, [[s * 0.06, 0.55, -0.5], [s * 0.08, 0.44, -0.52], [s * 0.03, 0.34, -0.48], [s * 0.05, 0.26, -0.42]]);
    b.schlauch('gummi', F.gummi, 0.034, [[s * 0.2, 0.86, -0.36], [s * 0.3, 0.93, -0.28], [s * 0.36, 0.88, -0.12], [s * 0.34, 0.74, 0.02]], { k: 8 }); b.kasten('stahl', F.stahl, 0.05, 0.2, 0.07, 0.014, [s * 0.3, 0.72, -0.33], [0, 0, s * 0.3]);
    const kl = b.kind(s > 0 ? 'kuehl_l' : 'kuehl_r', [s * 0.33, 0.48, -0.2]); for (let i = 0; i < 4; i++) kl.kasten('lack', i % 2 ? F.gelb : F.blauH, 0.02, 0.065, 0.2, 0.007, [s * 0.012, 0.13 - i * 0.075, -0.07], [0, 0, s * 0.35]); b.kasten('lack', F.orange, 0.02, 0.3, 0.12, 0.01, [s * 0.312, 0.5, -0.27], undefined, { glut: GLUT.bremse });
    b.kugel('lack', F.orange, 0.018, [s * 0.09, 0.27, -0.44], undefined, undefined, { glut: GLUT.warn });
  }
  b.kasten('lack', F.gelb, 0.34, 0.07, 0.06, 0.016, [0, 0.235, -0.41]); b.bild('streifen', 0.3, 0.05, [0, 0.235, -0.4415], [0, Math.PI, 0]); b.bild('bta', 0.16, 0.051, [-0.2, 0.67, -0.4315], [0, Math.PI, -0.06]); b.bild('patch', 0.12, 0.054, [0.1, 0.62, -0.492], [0, Math.PI, 0.08]);
}

function bein(k, s) {   // Oberschenkel 0.46, Unterschenkel 0.44, Knöchel über dem Boden 0.16
  const n = s > 0 ? 'l' : 'r', aus = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
  k.kugel('metall', F.dunkel, 0.14, [0, 0, 0]); k.platte('gummi', '#232a38', { p: [[0.03, 0.15, 0.16], [-0.12, 0.178, 0.19], [-0.32, 0.145, 0.155], [-0.46, 0.11, 0.12]], a: [0, 360], d: 0.004, nu: 20, nv: 5 });
  k.platte('lack', F.blau, { p: [[-0.03, 0.17, 0.185], [-0.16, 0.196, 0.212], [-0.35, 0.165, 0.18]], a: [-52, 52], e: 0.66, d: 0.034, eck: 4, innen: true }); k.schrauben([[-0.085, -0.09, 0.222], [0.085, -0.09, 0.222]], undefined, 0.016); k.platte('lack', s > 0 ? F.gelb : '#e0981a', { p: [[-0.0, 0.185, 0.19], [-0.14, 0.205, 0.21], [-0.27, 0.185, 0.19]], a: aus(62, 122), e: 0.7, d: 0.034, eck: 3, innen: true }); k.platte('lack', s > 0 ? F.blauH : F.wagengruen, { p: [[-0.05, 0.17, 0.185], [-0.18, 0.19, 0.205], [-0.36, 0.155, 0.17]], a: aus(134, 226), eck: 4, e: 0.7, d: 0.026, innen: true });
  k.kasten('stahl', F.stahl, 0.03, 0.36, 0.05, 0.01, [s * 0.2, -0.27, 0.0], [0, 0, s * -0.12]); k.schlauch('gummi', F.gummi, 0.018, [[s * 0.05, 0.06, -0.15], [s * 0.18, -0.05, -0.19], [s * 0.19, -0.24, -0.16], [s * 0.11, -0.4, -0.12]]);
  k.kolben([-s * 0.09, -0.1, -0.18], [-s * 0.07, -0.44, -0.13], 0.026);
  const u = k.kind('unterschenkel_' + n, [0, -0.46, 0], [0.5, 0, 0]);
  u.rohr('metall', F.dunkel, 0.085, 0.085, 0.27, [0, 0, 0], [0, 0, H]); for (const q of [-1, 1]) { u.rohr('stahl', F.stahl, 0.062, 0.068, 0.03, [q * 0.146, 0, 0], [0, 0, -q * H]); u.rohr('metall', F.dunkel, 0.026, 0.026, 0.036, [q * 0.15, 0, 0], [0, 0, H], { n: 6 }); }
  u.platte('gummi', F.gummi, { p: [[0.14, 0.125, 0.135], [-0.02, 0.15, 0.16], [-0.14, 0.12, 0.13]], a: [-62, 62], e: 0.85, d: 0.02 }); u.platte('lack', F.gelb, { p: [[0.12, 0.11, 0.155], [0.03, 0.142, 0.192], [-0.08, 0.13, 0.172]], a: [-52, 52], e: 0.7, d: 0.036, eck: 4, innen: true }); u.schrauben([[-0.06, 0.055, 0.218], [0.06, 0.055, 0.218]], undefined, 0.012);
  u.platte('gummi', '#232a38', { p: [[-0.03, 0.11, 0.115], [-0.18, 0.15, 0.165], [-0.42, 0.12, 0.13]], a: [0, 360], d: 0.004, nu: 18, nv: 5 });
  u.platte('lack', F.blau, { p: [[-0.13, 0.155, 0.17], [-0.24, 0.182, 0.2], [-0.4, 0.17, 0.182]], a: [-58, 58], e: 0.66, d: 0.034, eck: 4, innen: true }); if (s > 0) u.naht([[0.09, -0.16, 0.2], [0.07, -0.24, 0.225], [0.1, -0.33, 0.2]]); u.platte('lack', s > 0 ? F.wagenrot : F.blauH, { p: [[-0.12, 0.155, 0.175], [-0.25, 0.18, 0.21], [-0.4, 0.16, 0.18]], a: aus(68, 116), eck: 3, e: 0.7, d: 0.026, innen: true });
  for (const q of [-1, 1]) u.kolben([q * 0.085, -0.06, -0.15], [q * 0.085, -0.42, -0.165], 0.044, 0.3); { const h = u.kind('hub_' + n, [0, -0.21, -0.156]); for (const q of [-1, 1]) { h.rohr('metall', F.dunkel, 0.038, 0.038, 0.14, [q * 0.085, 0, 0]); h.rohr('stahl', F.stahl, 0.047, 0.047, 0.026, [q * 0.085, -0.07, 0]); } } for (let i = 0; i < 5; i++) u.kasten('metall', F.dunkel, 0.1, 0.014, 0.06, 0.004, [0, -0.15 - i * 0.032, -0.165]); u.schlauch('gummi', F.gummi, 0.016, [[-s * 0.13, -0.05, -0.08], [-s * 0.2, -0.2, -0.03], [-s * 0.18, -0.36, 0.02], [-s * 0.12, -0.44, 0.06]]);
  // Magnetstiefel
  const f = u.kind('fuss_' + n, [0, -0.44, 0], [-0.27, 0, 0]);
  f.kugel('metall', F.dunkel, 0.115, [0, 0.01, 0]); f.platte('lack', F.blau, { p: [[0.05, 0.15, 0.15, 0.0], [-0.03, 0.165, 0.2, 0.04], [-0.1, 0.17, 0.24, 0.065]], a: [-112, 112], e: 0.72, d: 0.028, nu: 14, innen: true }); f.kasten('gummi', F.gummi, 0.32, 0.05, 0.5, 0.02, [0, -0.098, 0.045]);
  for (let i = 0; i < 3; i++) { const b = i === 1 ? 0.12 : 0.105, z = i === 1 ? 0.3 : 0.275; f.kasten('lack', i === 1 ? F.gelb : F.blauH, b, 0.095, 0.15, 0.03, [(i - 1) * 0.116, -0.068, z]); f.kasten('gummi', F.gummi, b, 0.05, 0.15, 0.014, [(i - 1) * 0.116, -0.125, z]); f.kasten('stahl', F.stahl, b * 0.7, 0.02, 0.03, 0.006, [(i - 1) * 0.116, -0.032, z - 0.01]); }
  for (const z of [-0.12, -0.02, 0.08, 0.18]) f.kasten('gummi', F.gummi, 0.335, 0.035, 0.07, 0.01, [0, -0.133, z]); for (const z of [-0.07, 0.03, 0.13]) f.kasten('lack', F.orange, 0.328, 0.02, 0.022, 0.004, [0, -0.128, z], undefined, { glut: GLUT.bremse });
  for (const q of [-1, 1]) { f.rohr('metall', F.dunkel, 0.062, 0.062, 0.03, [q * 0.17, -0.06, 0.06], [0, 0, H]); for (let i = 0; i < 3; i++) f.ring('gold', '#b8662a', 0.026 + i * 0.014, 0.0065, [q * 0.187, -0.06, 0.06], [0, H, 0], { n: 18 }); f.rohr('lack', F.orange, 0.014, 0.014, 0.02, [q * 0.187, -0.06, 0.06], [0, 0, H], { glut: GLUT.bremse });
    const kr = f.kind(`sporn_${q > 0 ? 'a' : 'b'}_${n}`, [q * 0.165, -0.075, -0.07]); kr.kasten('stahl', F.stahl, 0.03, 0.05, 0.09, 0.008, [q * 0.012, 0, 0]); kr.kasten('stahl', '#7f8a95', 0.026, 0.09, 0.035, 0.006, [q * 0.016, -0.02, -0.035], [0.4, 0, 0]);
    f.kolben([q * 0.1, 0.03, -0.17], [q * 0.12, -0.1, -0.21], 0.03, 0.5); }
  const fe = f.kind('ferse_' + n, [0, -0.09, -0.19]); fe.kasten('lack', F.gelb, 0.22, 0.1, 0.05, 0.016, [0, 0.03, -0.02]); fe.kasten('gummi', F.gummi, 0.24, 0.045, 0.06, 0.012, [0, -0.035, -0.02]);
}

function baue() {
  const w = new Knoten('ballast'), r = w.kind('rumpf', [0, 1.16, 0], [0.07, 0, 0]);
  rumpf(r); ballastKopf(r.kind('kopf', [0, 0.822, 0.075], [-0.06, 0, 0]));
  arm(r.kind('arm_l', [0.612, 0.625, 0.02], [0.14, 0, 0.2]), 1); arm(r.kind('arm_r', [-0.607, 0.635, 0.02], [0.02, 0, -0.2]), -1);
  bein(w.kind('bein_l', [0.235, 1.05, 0], [-0.26, 0.16, 0.13]), 1); bein(w.kind('bein_r', [-0.235, 1.05, -0.02], [-0.22, -0.2, -0.13]), -1);
  return w;
}
