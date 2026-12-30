// Life on the flat roofs of the brick houses and brownstones, by quarter, and a handful of roofs that tell something.
import * as THREE from 'three';
import { S, F, lcg } from './brooklynform.js';
import { GLATT, LEUCHT } from './stadtfern.js';
import { ARTEN } from './stadtplan.js';

const HOLZ = F('#a9764a'), STAHL = F('#3a4258'), HELLG = F('#c9d3dc'), KABEL = F('#2a2f45'), WEISS = F('#f4efe6'), GELB = F('#ffc63e'), ROT = F('#d9452f'), PETROL = F('#2f8f90'), BLATT = F('#5f9a3a'), ZIEGEL = F('#a54a36'), VIOLETT = F('#a344ff');
const BUNT = ['#e0563c', '#f4efe6', '#3f9dff', '#ffc63e', '#7fae3f', '#ff8fb0'].map((c) => F(c));
// story roofs: [id, what, where it should be]; the nearest free house takes it
const GESCHICHTEN = [['dach_kraniche', 'kraniche', -150, 60], ['dach_korb', 'korb', -40, 130], ['dach_party', 'party', -300, -60], ['dach_fernrohr', 'fernrohr', -340, 60], ['dach_tauben', 'tauben', -200, 90],
  ['dach_baumhaus', 'baumhaus', -330, -110], ['dach_gewaechs', 'gewaechs', 110, 70], ['dach_kreide', 'kreide', -260, -40], ['dach_absturz', 'absturz', -250, -230], ['dach_krone', 'krone', -220, -90]];
const NACH_VIERTEL = { heights: ['wohnen', 'wohnen', 'kunst', 'garten', 'wohnen'], station: ['wohnen', 'geschaeft', 'kunst', 'wohnen'], iron: ['industrie', 'leer', 'industrie', 'kunst'], depot: ['industrie', 'leer', 'industrie'], riverside: ['luxus', 'garten', 'wohnen'], downtown: ['geschaeft', 'helios', 'geschaeft'], zero: ['riss', 'leer'], hafen: ['industrie', 'leer'], kraft: ['industrie'] };

export function daecher(haeuser, viertelBei) {
  const L = [];
  for (const h of haeuser) {
    const A = ARTEN[h.art]; if ((A.art !== 'braun' && A.art !== 'ziegel') || A.terrasse) continue;   // terraces are furnished already
    const c = Math.cos(h.a), s = Math.sin(h.a), w = A.w * h.s, y = A.art === 'braun' ? A.h - 0.65 : A.h;
    const x = h.x + c * w / 2 - s * 3, z = h.z - s * w / 2 - c * 3, saat = Math.abs(Math.round(x * 11 + z * 17)), T = NACH_VIERTEL[viertelBei(x, z)] || NACH_VIERTEL.station;
    L.push({ m: new THREE.Matrix4().makeRotationY(h.a).setPosition(h.x, h.y, h.z), x, z, h: h.y + y, y, w, d: A.d, tank: !!A.tank, block: h.block, saat, typ: T[saat % T.length] });
  }
  for (const [id, was, gx, gz] of GESCHICHTEN) {
    let best = null, bd = Infinity; for (const q of L) { if (q.id || q.tank || q.w < 9) continue; const d = Math.hypot(q.x - gx, q.z - gz); if (d < bd) { best = q; bd = d; } }
    if (best) { best.id = id; best.typ = was; }
  }
  return L;
}

const kasten = (f, x, y, z, b, h, t, c, st = S.lack) => f.k(x - b / 2, x + b / 2, y, y + h, z - t / 2, z + t / 2, c, st, 'u');
const stange = (f, a, b, d = 0.06, c = STAHL) => f.stab(a, b, d, c, S.metall);
const pflanze = (f, x, y, z, r) => { kasten(f, x, y, z, 0.7, 0.4, 0.5, ZIEGEL, S.ziegel); f.kugel(x, y + 0.65, z, 0.3 + r() * 0.2, 7, r() < 0.7 ? BLATT : F('#d98a2f'), S.gras, 0.9); };
const stuhl = (f, x, y, z, c, a = 0) => f.in(x, y, z, a, () => { kasten(f, 0, 0.35, 0, 0.6, 0.08, 0.6, c, S.stoff); kasten(f, 0, 0.43, -0.27, 0.6, 0.55, 0.08, c, S.stoff); for (const u of [-0.25, 0.25]) for (const v of [-0.25, 0.25]) stange(f, [u, 0, v], [u, 0.37, v], 0.04); });
const lichter = (f, a, b, n) => { let p = a; for (let i = 1; i <= n; i++) { const t = i / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.35, a[2] + (b[2] - a[2]) * t]; stange(f, p, q, 0.025, KABEL); f.kugel(q[0], q[1] - 0.09, q[2], 0.08, 6, BUNT[i % BUNT.length], S.leucht); p = q; } };
const kranich = (f, x, y, z, a) => f.in(x, y, z, a, () => { f.dreieck([-0.14, 0.02, 0], [0.14, 0.02, 0], [0, 0.13, 0], ROT, S.lack, [0, 0, 1]); f.dreieck([-0.14, 0.02, 0], [0.14, 0.02, 0], [0, 0.13, 0], ROT, S.lack, [0, 0, -1]); for (const s of [-1, 1]) f.dreieck([-0.05, 0.07, 0], [0.06, 0.07, 0], [0.01, 0.17, s * 0.16], ROT, S.lack, [0, 1, 0]); stange(f, [0.12, 0.03, 0], [0.22, 0.16, 0], 0.025, ROT); });

// near: in the house's own frame, x 0..w, z 0 (front) .. -d; the front half is free of chimneys and stairheads
export function dachNah(f, q) {
  f.mit(q.m, () => {
    const { w, y, typ } = q, r = lcg(q.saat + 3), m = w / 2, frei = !q.tank, x0 = 1.1, x1 = w - 1.1, Y = y - 0.24;
    if (typ === 'wohnen') {
      for (const x of [x0, x1]) stange(f, [x, Y, -1.4], [x, Y + 2, -1.4], 0.08);
      stange(f, [x0, Y + 1.9, -1.4], [x1, Y + 1.9, -1.4], 0.03, KABEL);
      for (let x = x0 + 0.3; x < x1 - 0.5; x += 0.75) { const b = 0.35 + r() * 0.25, h = 0.45 + r() * 0.6; kasten(f, x + b / 2, Y + 1.88 - h, -1.4, b, h, 0.04, BUNT[r() * BUNT.length | 0], S.stoff); }
      for (let i = 0; i < 3; i++) pflanze(f, x0 + 0.2 + i * 0.85, Y, -0.8, r);
      if (frei) { stuhl(f, x1 - 0.7, Y, -3, BUNT[r() * 6 | 0], -0.5); f.zyl(x1 - 1.6, -3.2, Y, Y + 0.45, 0.3, 0.3, 10, HOLZ, S.holz); }
    } else if (typ === 'kunst') {
      for (let i = 0; i < 3; i++) f.in(x0 + 0.5 + i * (w - 3) / 2.4, Y, -1.6 - i % 2, -0.4 + i * 0.4, () => { kasten(f, 0, 0.5, 0, 0.95, 1.1, 0.06, WEISS); for (let k = 0; k < 5; k++) kasten(f, -0.25 + r() * 0.5, 0.6 + r() * 0.7, 0.04, 0.15 + r() * 0.3, 0.12 + r() * 0.25, 0.02 + k * 0.004, BUNT[r() * 6 | 0]); stange(f, [-0.4, 0, 0.1], [0, 1.7, -0.05]); stange(f, [0.4, 0, 0.1], [0, 1.7, -0.05]); stange(f, [0, 0, -0.6], [0, 1.6, -0.05]); });
      for (const x of [x0, x1]) stange(f, [x, Y, -0.7], [x, Y + 2.4, -0.7]);
      lichter(f, [x0, Y + 2.4, -0.7], [x1, Y + 2.4, -0.7], 12);
      for (let i = 0; i < 6; i++) f.zyl(x0 + r() * (w - 2.4), -3 - r() * 1.2, Y, Y + 0.25, 0.14, 0.14, 8, BUNT[r() * 6 | 0], S.lack, 'u');
    } else if (typ === 'garten') {
      for (let x = x0 + 0.4; x < x1; x += 1.5) { kasten(f, x, Y, -2.2, 1.1, 0.35, 2.4, HOLZ, S.holz); for (let i = 0; i < 4; i++) f.kugel(x + (r() - 0.5) * 0.6, Y + 0.5, -1.3 - i * 0.6, 0.2 + r() * 0.15, 6, r() < 0.8 ? BLATT : ROT, S.gras, 0.9); }
      stuhl(f, x1 - 0.5, Y, -4.2, PETROL, -0.8);
    } else if (typ === 'luxus') {
      const b = Math.min(5, w - 3);
      kasten(f, m, Y, -2.6, b + 0.5, 0.45, 3.2, WEISS, S.stein); kasten(f, m, Y + 0.45, -2.6, b, 0.03, 2.7, F('#3fd0e0'), S.lack);
      for (const u of [-1, 1]) f.in(m + u * (b / 2 + 0.7), Y, -2.6, 0, () => { kasten(f, 0, 0.2, 0, 0.6, 0.1, 1.5, BUNT[u < 0 ? 3 : 0], S.stoff); kasten(f, 0, 0.3, -0.62, 0.6, 0.35, 0.12, WEISS, S.stoff); });
      for (let i = 0; i < 4; i++) pflanze(f, x0 + i * (w - 2.2) / 3, Y, -0.8, r);
    } else if (typ === 'industrie') {
      for (let i = 0; i < (w > 10 ? 3 : 2); i++) { const x = x0 + 0.9 + i * 2.6, hh = 0.7 + r() * 0.5; if (x > x1 - 0.8) break; kasten(f, x, Y, -2, 1.7, hh, 1.3, i % 2 ? HELLG : F('#8d99a6'), S.metall); f.zyl(x, -2, Y + hh, Y + hh + 0.18, 0.5, 0.5, 12, STAHL, S.metall, 'u'); stange(f, [x, Y + 0.3, -2.7], [x, Y + 0.3, -4], 0.28, HELLG); }
      f.zyl(x1 - 0.4, -1, Y, Y + 2.2, 0.2, 0.2, 8, ROT, S.metall, 'u'); for (let i = 0; i < 3; i++) kasten(f, x0 + i * 0.8, Y, -4.4, 0.7, 0.55 + (i % 2) * 0.3, 0.7, HOLZ, S.holz);
    } else if (typ === 'geschaeft') {
      const b = Math.min(7, w - 1.6);
      for (const u of [-b / 2 + 0.3, b / 2 - 0.3]) { stange(f, [m + u, Y, -1], [m + u, Y + 3.2, -1], 0.12); stange(f, [m + u, Y, -2.2], [m + u, Y + 2, -1], 0.08); }
      const c = BUNT[[0, 2, 3][q.saat % 3]];
      kasten(f, m, Y + 1.3, -0.95, b, 2.1, 0.12, c); kasten(f, m - b * 0.22, Y + 1.7, -0.87, b * 0.3, 1.3, 0.04, WEISS); for (let i = 0; i < 3; i++) kasten(f, m + b * 0.18, Y + 1.7 + i * 0.5, -0.87, b * (0.42 - i * 0.08), 0.26, 0.04, i ? WEISS : KABEL);
      for (let i = 0; i < 4; i++) f.kugel(m - b / 2 + 0.5 + i * (b - 1) / 3, Y + 3.55, -0.8, 0.11, 6, GELB, S.leucht);
      for (let i = 0; i < 4; i++) kasten(f, x0 + i * 0.75, Y, -3.6, 0.65, 0.4 + r() * 0.5, 0.65, HOLZ, S.holz);
    } else if (typ === 'helios') {
      for (let x = x0 + 0.6; x < x1 - 0.4; x += 1.5) for (const z of [-1.4, -3.2]) { f.quad([x - 0.65, Y + 0.25, z + 0.55], [x + 0.65, Y + 0.25, z + 0.55], [x + 0.65, Y + 0.85, z - 0.55], [x - 0.65, Y + 0.85, z - 0.55], F('#274a86'), S.glas, [0, 1, 0.5]); stange(f, [x, Y, z - 0.4], [x, Y + 0.7, z - 0.4], 0.07); stange(f, [x - 0.65, Y + 0.25, z + 0.55], [x + 0.65, Y + 0.25, z + 0.55], 0.05, GELB); }
      f.zyl(m, -4.8, Y, Y + 0.2, 0.9, 0.9, 16, STAHL, S.metall, 'u'); f.zyl(m, -4.8, Y + 0.2, Y + 0.23, 0.6, 0.6, 16, F('#ffd060'), S.leucht, 'u');
    } else if (typ === 'leer') {
      for (let i = 0; i < 14; i++) kasten(f, x0 + r() * (w - 2.4), Y, -0.8 - r() * 3.8, 0.2 + r() * 0.5, 0.08 + r() * 0.25, 0.2 + r() * 0.5, [ZIEGEL, STAHL, HOLZ][i % 3], S.stein);
      stuhl(f, m, Y, -2.5, F('#6a5a50'), 2.2); stange(f, [x0, Y + 0.05, -1], [x0 + 2.6, Y + 0.3, -2.4], 0.14, HOLZ); f.zyl(x1 - 0.6, -2, Y, Y + 0.9, 0.4, 0.4, 10, F('#8a5a3c'), S.metall, 'u');
    } else if (typ === 'riss') {
      for (let i = 0; i < 3; i++) { const x = x0 + r() * (w - 2.4), z = -1 - r() * 3.5; stange(f, [x, Y + 0.02, z], [x + (r() - 0.5) * 3, Y + 0.02, z + (r() - 0.5) * 3], 0.12, VIOLETT); }
      for (let i = 0; i < 9; i++) { const x = x0 + r() * (w - 2.4), h = 1 + r() * 3, z = -0.8 - r() * 4, g = 0.1 + r() * 0.28; kasten(f, x, Y + h, z, g, g * 0.7, g, i % 3 ? ZIEGEL : VIOLETT, i % 3 ? S.ziegel : S.leucht); }
    } else if (typ === 'kraniche') {   // a hundred red paper cranes
      for (let i = 0; i < 100; i++) { const x = x0 + (i % 10) * (w - 2.2) / 9 + (r() - 0.5) * 0.3, z = -0.9 - (i / 10 | 0) * 0.42; kranich(f, x, i % 17 === 0 ? Y + 0.8 + r() * 1.4 : Y, z, r() * 6.3); }
      f.zyl(m, -1.1, Y, Y + 0.12, 0.1, 0.1, 8, WEISS, S.lack, 'u'); f.kugel(m, Y + 0.2, -1.1, 0.07, 6, GELB, S.leucht);
    } else if (typ === 'korb') {   // a hoop made of a milk crate, a chalk court
      stange(f, [m, Y, -0.8], [m, Y + 2.9, -0.8], 0.14, HOLZ); kasten(f, m, Y + 2.4, -0.92, 1.5, 1, 0.08, HOLZ, S.holz);
      for (const u of [-0.24, 0.24]) for (const v of [-1, -1.45]) stange(f, [m + u, Y + 2.6, v], [m + u * 0.7, Y + 2.2, v], 0.035, ROT); for (const v of [-1, -1.45]) stange(f, [m - 0.24, Y + 2.6, v], [m + 0.24, Y + 2.6, v], 0.05, ROT);
      for (const [a, b] of [[[x0, -1.2], [x1, -1.2]], [[x0, -4.6], [x1, -4.6]], [[x0, -1.2], [x0, -4.6]], [[x1, -1.2], [x1, -4.6]], [[m - 1, -3], [m + 1, -3]]]) stange(f, [a[0], Y + 0.02, a[1]], [b[0], Y + 0.02, b[1]], 0.06, WEISS);
      f.kugel(m + 1.4, Y + 0.24, -2.6, 0.24, 10, F('#e0742c'), S.stoff);
    } else if (typ === 'party') {   // left in the middle of it
      for (const x of [x0, x1]) stange(f, [x, Y, -0.8], [x, Y + 2.5, -0.8]); lichter(f, [x0, Y + 2.5, -0.8], [x1, Y + 2.5, -0.8], 14);
      kasten(f, m, Y + 0.7, -2.4, 2.4, 0.08, 0.9, WEISS, S.stoff); for (const u of [-1, 1]) stange(f, [m + u, Y, -2.4], [m + u, Y + 0.72, -2.4]);
      kasten(f, m - 0.5, Y + 0.78, -2.4, 0.6, 0.25, 0.6, F('#ff8fb0')); for (let i = 0; i < 3; i++) stange(f, [m - 0.65 + i * 0.15, Y + 1.03, -2.4], [m - 0.65 + i * 0.15, Y + 1.22, -2.4], 0.03, GELB);
      for (let i = 0; i < 6; i++) f.zyl(m + (r() - 0.3) * 1.6, -2.4 + (r() - 0.5) * 0.6, Y + 0.78, Y + 0.95, 0.06, 0.07, 8, BUNT[i], S.lack, 'u');
      stuhl(f, m - 1.8, Y, -2.2, PETROL, 1.4); f.in(m + 1.8, Y + 0.3, -3.4, 0.8, () => kasten(f, 0, -0.28, 0, 0.9, 0.55, 0.08, ROT, S.stoff)); kasten(f, x1 - 0.5, Y, -3.8, 0.8, 0.9, 0.5, KABEL);
      for (let i = 0; i < 4; i++) { const x = x0 + 0.3 + i * 0.35, h = 2.3 + i % 2 * 0.5; stange(f, [x0 + 0.6, Y, -1.4], [x, Y + h, -1.4], 0.012, KABEL); f.kugel(x, Y + h + 0.22, -1.4, 0.24, 9, BUNT[i], S.lack, 1.2); }
    } else if (typ === 'fernrohr') {
      for (const [u, v] of [[-0.4, 0.3], [0.4, 0.3], [0, -0.45]]) stange(f, [m + u, Y, -1.8 + v], [m, Y + 1.1, -1.8], 0.06, HOLZ);
      stange(f, [m - 0.5, Y + 0.95, -1.6], [m + 0.55, Y + 1.55, -2.1], 0.26, F('#c99a42')); f.kugel(m + 0.8, Y + 0.08, -1.1, 0.13, 8, HELLG, S.glas);
      stuhl(f, m - 1.3, Y, -2.2, ROT, 1.2); kasten(f, m + 1.5, Y, -2.4, 0.5, 0.06, 0.65, WEISS); for (let i = 0; i < 5; i++) kasten(f, m + 1.3 + r() * 0.4, Y + 0.07, -2.6 + r() * 0.4, 0.07, 0.01, 0.07, KABEL);
    } else if (typ === 'tauben') {
      kasten(f, m - 1, Y, -3.4, 2.6, 0.5, 1.6, HOLZ, S.holz); kasten(f, m - 1, Y + 0.5, -3.9, 2.6, 1.4, 0.6, HOLZ, S.holz); kasten(f, m - 1, Y + 1.9, -3.4, 2.9, 0.12, 1.9, PETROL, S.metall);
      for (let i = 0; i <= 8; i++) stange(f, [m - 2.3 + i * 0.325, Y + 0.5, -2.6], [m - 2.3 + i * 0.325, Y + 1.9, -2.6], 0.03, WEISS);
      for (let i = 0; i < 9; i++) f.in(i < 4 ? m - 1.8 + i * 0.6 : x0 + r() * (w - 2.4), i < 4 ? Y + 2.02 : Y, i < 4 ? -3 : -0.8 - r() * 1.6, r() * 6.3, () => { f.kugel(0, 0.16, 0, 0.14, 8, i % 3 ? F('#8d99a6') : WEISS, S.stoff, 0.85); f.kugel(0.12, 0.31, 0, 0.075, 7, F('#6a7686'), S.stoff); stange(f, [-0.1, 0.16, 0], [-0.28, 0.2, 0], 0.06, F('#6a7686')); });
    } else if (typ === 'baumhaus') {
      f.zyl(m, -2.8, Y, Y + 2.4, 0.3, 0.22, 9, F('#7a5236'), S.holz, 'u'); for (const [u, h, v, s] of [[-1, 3.6, 0.2, 0.9], [0.9, 3.9, -0.3, 1], [0, 4.6, 0, 0.9]]) { stange(f, [m, Y + 2.2, -2.8], [m + u, Y + h, -2.8 + v], 0.14, F('#7a5236')); f.kugel(m + u, Y + h + 0.2, -2.8 + v, s, 9, F('#f5ad38'), S.gras, 0.8); }
      kasten(f, m, Y + 1.7, -2, 2.2, 0.1, 1.6, HOLZ, S.holz); kasten(f, m - 0.2, Y + 1.8, -2.3, 1.4, 1, 0.9, F('#c98a5a'), S.holz); kasten(f, m - 0.2, Y + 2.8, -2.3, 1.7, 0.12, 1.2, ROT, S.holz); kasten(f, m + 0.1, Y + 2.05, -1.83, 0.4, 0.4, 0.04, GELB, S.leucht);
      for (const u of [0.7, 1.05]) stange(f, [m + u, Y, -0.9], [m + u, Y + 1.75, -1.3], 0.06, HOLZ); for (let i = 1; i < 6; i++) stange(f, [m + 0.7, Y + i * 0.29, -0.9 - i * 0.066], [m + 1.05, Y + i * 0.29, -0.9 - i * 0.066], 0.05, HOLZ);
    } else if (typ === 'gewaechs') {
      for (const x of [m - 2, m, m + 2]) { for (const z of [-1.2, -3.6]) stange(f, [x, Y, z], [x, Y + 1.8, z], 0.07, WEISS); stange(f, [x, Y + 1.8, -1.2], [x, Y + 2.5, -2.4], 0.07, WEISS); stange(f, [x, Y + 2.5, -2.4], [x, Y + 1.8, -3.6], 0.07, WEISS); }
      for (const [h, z] of [[1.8, -1.2], [2.5, -2.4], [1.8, -3.6], [0.7, -1.2], [0.7, -3.6]]) stange(f, [m - 2, Y + h, z], [m + 2, Y + h, z], 0.05, WEISS);
      for (let i = 0; i < 14; i++) f.kugel(m - 1.7 + r() * 3.4, Y + 0.4 + r() * 0.5, -1.6 - r() * 1.6, 0.22 + r() * 0.2, 7, r() < 0.8 ? BLATT : ROT, S.gras);
      kasten(f, m, Y, -2.4, 3.6, 0.3, 1.9, HOLZ, S.holz); lichter(f, [m - 2, Y + 2.4, -2.4], [m + 2, Y + 2.4, -2.4], 7);
    } else if (typ === 'kreide') {   // drawn on the roof with chalk
      const P = (u, v) => [m + u, Y + 0.02, -2.6 + v], linie = (pts, c) => { for (let i = 1; i < pts.length; i++) stange(f, P(...pts[i - 1]), P(...pts[i]), 0.09, c); };
      linie([[-2.4, 1.4], [-2.4, 0], [-1.7, -0.7], [-1, 0], [-1, 1.4], [-2.4, 1.4]], WEISS); linie([[0.3, -0.2], [0.8, -1.2], [1.3, -0.4], [2, -1.4], [2.3, 0], [0.3, -0.2]], GELB); linie([[0.4, 1.2], [0.9, 0.7], [1.4, 1.1], [1.9, 0.7], [2.4, 1.2], [1.4, 2], [0.4, 1.2]], F('#ff8fb0'));
      linie(Array.from({ length: 13 }, (_, i) => [-0.4 + Math.cos(i / 12 * 6.283) * 0.45, 0.6 + Math.sin(i / 12 * 6.283) * 0.45]), F('#3fd0e0'));
      for (let i = 0; i < 6; i++) stange(f, [m - 0.4 + r(), Y + 0.04, -1 - r() * 0.3], [m - 0.3 + r(), Y + 0.04, -1 - r() * 0.3], 0.07, BUNT[i]);
    } else if (typ === 'krone') {   // a big crown painted on the roof, spray cans left beside it
      const linie = (pts, c, d) => { for (let i = 1; i < pts.length; i++) stange(f, [m + pts[i - 1][0], Y + 0.03, -2.6 + pts[i - 1][1]], [m + pts[i][0], Y + 0.03, -2.6 + pts[i][1]], d, c); };
      linie([[-2, 1.2], [-2.2, -1.2], [-1, 0], [0, -1.6], [1, 0], [2.2, -1.2], [2, 1.2], [-2, 1.2]], GELB, 0.3); linie([[-2, 0.8], [2, 0.8]], ROT, 0.18);
      for (let i = 0; i < 5; i++) f.zyl(m + 2.3 + r() * 0.5, -1 - r(), Y, Y + 0.32, 0.09, 0.09, 8, BUNT[i], S.lack, 'u');
    } else if (typ === 'absturz') {   // a HELIOS craft that came down here
      f.in(m, Y + 0.45, -2.6, 0.7, () => { f.zyl(0, 0, -0.35, 0.25, 0.7, 1.7, 14, HELLG, S.metall); f.zyl(0, 0, 0.25, 0.75, 1.7, 0.6, 14, F('#e8edf2'), S.lack); f.kugel(0, 0.75, 0, 0.55, 10, F('#ffd060'), S.glas, 0.7); stange(f, [1.4, 0.2, 0], [2.6, -0.3, 0.6], 0.22, HELLG); stange(f, [-1.3, 0.2, 0.3], [-2, 0.9, 0.9], 0.16, HELLG); f.zyl(0, 0, 0.18, 0.28, 1.72, 1.72, 18, GELB, S.lack, ''); });
      for (let i = 0; i < 12; i++) kasten(f, x0 + r() * (w - 2.4), Y, -0.8 - r() * 3.6, 0.15 + r() * 0.45, 0.06 + r() * 0.15, 0.15 + r() * 0.45, i % 2 ? STAHL : HELLG, S.metall);
      for (let i = 0; i < 5; i++) f.kugel(m - 0.8 - i * 0.25, Y + 1.2 + i * 0.55, -2.8, 0.25 + i * 0.1, 7, F('#8d8890'), S.stoff, 0.8);
    }
  });
}

// far off: only what colours the roof when one looks down on the city
export function dachFernBild(f, q) {
  const F5 = { luxus: ['#3fd0e0', 0.5], garten: ['#5f9a3a', 0.5], helios: ['#274a86', 0.6], geschaeft: [['#e0563c', '#3f9dff', '#ffc63e'][q.saat % 3], 3], gewaechs: ['#cfe8e0', 2], kraniche: ['#d9452f', 0.1], baumhaus: ['#f5ad38', 4] }[q.typ];
  if (!F5) return;
  const [c, h] = F5, st = q.typ === 'kraniche' ? LEUCHT : GLATT;
  f.mit(q.m, () => f.k(1.2, q.w - 1.2, q.y - 0.24 + (h > 2 ? 1.3 : 0), q.y - 0.24 + h, h > 1 ? -1.3 : -4, -1, F(c), st, 'u'));
}
