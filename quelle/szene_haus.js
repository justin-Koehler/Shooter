// The house falls (mission 01, last moment; doku/story/missionen-01-03.md no. 10). Funke looks back at the burning house above the bodega.
// It groans, sinks into itself (STURZ in brooklynstoff.js), the dust rolls over the street. Out of the dust come three troopers; Captain
// Ruiz stands between them and him. Then Funke is gone, and the radio says what he is from now on.
import * as THREE from 'three';
import { klemm, puls, weich, zwischen } from './szene.js';
import { F, S, Form } from './brooklynform.js';
import { BORD } from './brooklynplan.js';
import { STURZ } from './brooklynstoff.js';
import { aegisFigur } from './aegisfigur.js';
import { boden, funke, mensch, netz, rauch, schwarm, setze, steine } from './szenenteile.js';
import { zufall as rng } from './zufall.js';

const PI = Math.PI, M = { knarzt: 3.2, faellt: 5.4, liegt: 8.6, staub: 10, trupp: 13.4, ruiz: 17.4, weg: 26.2, wache: 28.6 };
const ICH = [1.6, 41.4], RUIZ = [0.2, 43.8], TR = [[-1.6, 47.4], [0.6, 48.2], [-3.4, 46.0]], ZUM_HAUS = Math.atan2(-14 - ICH[0], 55 - ICH[1]);

export const HAUS = {
  id: 'haus', dauer: 34, marken: M,
  kamera: [
    { t: 0, d: 3.2, p: [3.9, 2.0, 38.4], q: [3.4, 1.95, 39.0], b: [-10, 6.6, 54.6], c: [-10, 7.0, 54.6], f: 58, hand: 0.6 },
    { t: 3.2, d: 2.2, p: [-3.4, 1.0, 48.6], q: [-3.2, 0.9, 48.3], b: [-11.4, 9.0, 55], c: [-11.4, 8.4, 55], f: 58, hand: 1.2 },
    { t: 5.4, d: 4.6, p: [3.6, 3.0, 39.2], q: [4.6, 3.8, 37.2], b: [-12, 7.6, 55], c: [-12, 3.6, 55], f: 60, art: 'raus', hand: 0.8 },
    { t: 10, d: 3.4, p: [0.3, 1.45, 43.3], q: [0.5, 1.6, 43.1], b: [1.6, 1.5, 41.4], c: [1.6, 1.74, 41.4], f: 40, hand: 0.5 },
    { t: 13.4, d: 4, p: [3.4, 2.0, 39.4], q: [3.2, 1.95, 39.7], b: [-1.2, 1.3, 47.2], c: [-1.0, 1.4, 47.0], f: 46, hand: 0.6 },
    { t: 17.4, d: 4.6, p: [-1.7, 1.6, 45.9], q: [-1.5, 1.62, 45.7], b: [0.3, 1.5, 43.7], c: [0.3, 1.55, 43.7], f: 42, g: 37, art: 'linear', hand: 0.4 },
    { t: 22, d: 4.2, p: [3.6, 1.7, 45.0], q: [3.4, 1.7, 44.8], b: [-1.0, 1.4, 45.6], c: [-1.0, 1.4, 45.6], f: 46, art: 'linear', hand: 0.4 },
    { t: 26.2, d: 2.4, p: [-0.9, 1.7, 44.9], q: [-0.7, 1.7, 44.7], b: [1.8, 1.3, 41.0], c: [2.2, 1.3, 40.6], f: 44, hand: 0.6 },
    { t: 28.6, d: 5.4, p: [24.5, 3.2, 27], q: [22.5, 6.4, 24.5], b: [42, 5.4, 44], c: [42, 6.6, 44], f: 52, hand: 0.3 },
  ],
  worte: [
    { t: 0.6, d: 2.3, wer: 'funke', text: 'Everyone out. Every single one.' },
    { t: 10.8, d: 2.2, wer: 'funke', text: 'You said they were already lost.' },
    { t: 13.9, d: 2.6, wer: 'trooper', text: 'Jonas Keller! Drop the axe!' },
    { t: 17.8, d: 2.3, wer: 'ruiz', text: 'He is off duty, soldier.' },
    { t: 20.4, d: 1.5, wer: 'ruiz', text: 'I did not see him.' },
    { t: 22.4, d: 1.8, wer: 'ruiz', text: 'Nobody saw him.' },
    { t: 24.5, d: 1.6, wer: 'ruiz', text: 'Run, Jonas.' },
    { t: 28.9, d: 2.0, wer: 'voss', funk: true, text: 'Jonas Keller is contaminated.' },
    { t: 31.2, d: 2.5, wer: 'voss', funk: true, text: 'All units: he is no longer one of ours.' },
  ],
  taten: [
    { t: 3.3, tu: (c) => { c.klang.erdstoss(0.6); c.klang.blech(2, false); } }, { t: 4.5, tu: (c) => c.klang.klirr(0.5) },
    { t: 'faellt', tu: (c) => { c.klang.explosion(1.2, 1.2); c.klang.erdstoss(1); } }, { t: 6.3, tu: (c) => { c.klang.klirr(0.8); c.klang.erdstoss(1); } }, { t: 7.5, tu: (c) => { c.klang.explosion(0.9, 0.8); c.klang.erdstoss(1); } },
    // the house lies there, watched or skipped
    { t: 'liegt', immer: true, tu: (c) => { STURZ.value = 1; c.regie.requisite('truemmerhaus', () => c.haufen); const R = c.regie.dinge && c.regie.dinge.get('ruine'); if (R && R.parent) R.parent.remove(R); } },
    { t: 28.7, tu: (c) => c.klang.funk() },
  ],

  async baue(c) {
    const J = funke(c), R = mensch(c, 1, 0x26365e), T = TR.map(() => aegisFigur('trooper')), r = rng(12); for (const o of T) { c.gruppe.add(o); o.traverse((x) => { x.frustumCulled = false; }); }
    // the captain: white helmet, light bands on the coat
    const h = new Form(); h.zyl(0, 0, 0, 0.03, 0.235, 0.225, 20, F('#e9e4d8'), S.lack, 'u'); h.kugel(0, 0.02, 0, 0.168, 14, F('#f6f2e8'), S.lack); h.k(-0.045, 0.045, 0.04, 0.17, 0.13, 0.175, F('#c9382a'), S.lack, '', 0.01);
    const helm = netz(c, h); c.gruppe.remove(helm); R.add(helm); const kopf = new THREE.Box3().setFromObject(R); helm.position.set(0, kopf.max.y - 0.13, 0.0);
    // rubble that stays: bricks, beams and slabs in front of the bodega
    const f = new Form(), Z = ['#b8472f', '#9c3b2a', '#c95742', '#a89a94'], Q = new THREE.Matrix4(), E = new THREE.Euler(), haufen = new THREE.Group();
    for (let i = 0; i < 190; i++) { const u = r(), x = -8.4 - r() * 14 + (1 - u) * 1.6, z = 48.6 + r() * 12.8, s = 0.25 + u * u * 1.1, y = 0.2 + 1.7 * r() * weich(klemm((-6.8 - x) / 5)); Q.makeRotationFromEuler(E.set(r() * 2, r() * 6, r() * 2)).setPosition(x, y, z); f.mit(Q, () => f.k(-s * 0.5, s * 0.5, -s * 0.25, s * 0.25, -s * 0.35, s * 0.35, F(Z[i % 4], 0.75 + r() * 0.4), i % 4 === 3 ? S.stein : S.ziegel ?? S.putz, '', 0.03)); }
    for (let i = 0; i < 16; i++) { Q.makeRotationFromEuler(E.set((r() - 0.5) * 1.1, r() * 6, (r() - 0.5) * 0.9)).setPosition(-9.5 - r() * 10, 1 + r() * 1.3, 49 + r() * 12); f.mit(Q, () => f.k(-0.09, 0.09, -0.09, 0.09, -1.7, 1.7, F('#6b4530'), S.holz)); }
    // the fire wall of the neighbour, never seen before: old brick, and the wallpaper of six rooms still on it
    const w0 = new Form(); { const f = w0, zz = 61.9, z2 = 62.12; f.k(-24.1, -11.05, 0.14, 14.9, zz, z2, F('#a8583f'), S.ziegel ?? S.putz); for (let y = 4.3; y < 11.2; y += 3.35) f.k(-24.0, -11.2, y - 0.16, y, zz - 0.12, z2, F('#6b4530'), S.holz);
      ['#e6b26a', '#6fa79a', '#d98a8a', '#8f86b8', '#e8d9b0', '#7fa0c0', '#c97a5a', '#9fb48a', '#e0a0a8'].forEach((t, i) => { const x = -23.7 + (i % 3) * 4.2, y = (i < 3 ? 0.7 : 1.0) + Math.floor(i / 3) * 3.35; f.k(x, x + 3.7 - r() * 0.7, y, y + 2.75 + r() * 0.3, zz - 0.03, z2, F(t), S.putz); if (i % 2) f.k(x + 1.1, x + 2, y + 1.2, y + 2.3, zz - 0.07, z2, F('#f4ead6'), S.putz); }); }
    const berg = netz(c, f), mauer = netz(c, w0); haufen.add(berg, mauer); c.haufen = haufen; haufen.name = 'truemmerhaus';
    const STAUB = rauch(c, 90, ['#b99a92', '#9d8292', '#cbb0a4', '#83708c']), GLUT = rauch(c, 10, ['#ff8a2a', '#ffc85a', '#ff5a1f'], true), ST = steine(c, 60), BL = schwarm(c, new THREE.BoxGeometry(0.34, 0.14, 0.2), new THREE.MeshStandardMaterial({ roughness: 0.9 }), 130, ['#c95742', '#b8472f', '#9c3b2a', '#d9704f']);
    const W = Array.from({ length: 130 }, () => [r(), r(), r(), r(), r()]);
    const staub = (t, i) => {   // a wave that comes out of the street side, over the road, and thins out
      const [a, b, q, d, e] = W[i], los = M.faellt + 0.5 + a * 2.6, u = (t - los) / (5 + d * 5), x0 = -11 - q * 9;
      if (u <= 0 || u >= 1) return [0, -9, 0, 1, 0]; const w = 1 - Math.pow(1 - u, 2.4);
      return [x0 + w * (9 + b * 17), 0.8 + e * 3.4 + w * (1 + q * 5), 48 + b * 14 + (e - 0.55) * 22 * w, 3 + w * 6.5, 0.62 * Math.min(1, u * 9) * (1 - u) * (1 - 0.5 * puls(t, 10, 27, 0.8, 0.8))];
    };
    return {
      anfang() { STURZ.value = 0; const D = c.regie.dinge; if (D && D.has('truemmerhaus')) D.get('truemmerhaus').removeFromParent(); c.klang.leise && c.klang.leise(); },
      beben: (t) => puls(t, 3.3, 5.2, 0.1, 0.8) * 0.35 + puls(t, 5.4, 8.8, 0.15, 1.6) * 1.1,
      schritt(t, dt) {
        const w = c.bild.wirkung; w.weich = 0; c.regie.fuell = t > 10 && t < 28.6 ? 1.35 : 1;
        STURZ.value = t < M.knarzt ? 0 : 0.02 * weich(zwischen(M.knarzt, 4.4, t)) + 0.98 * Math.pow(zwischen(M.faellt, M.liegt, t), 1.35);
        if (t > 5.5 && !haufen.parent) c.regie.requisite('truemmerhaus', () => haufen);
        if (t < 5.5 && haufen.parent) haufen.removeFromParent();
        berg.visible = t > 7;
        const ruineDa = c.regie.dinge && c.regie.dinge.get('ruine'); if (ruineDa) ruineDa.visible = t < M.faellt + 0.4;
        STAUB.stelle((i) => staub(t, i)); GLUT.stelle((i) => { const u = (t * 0.7 + i * 0.13) % 1; return [-9.6 - (i % 3), (t < 6 ? 6 : 1.4) + u * 1.6, 50 + i * 1.1, (1.3 + (i % 4) * 0.3) * (1 - u * 0.5), 0.6 * (1 - u) * (t < 6 || t > 8.4 ? 1 : 0.2)]; });
        const fall = (i, x0) => { const [a, b, q, d, e] = W[i % 130], u = t - M.faellt - a * 2.4; if (u < 0) return [0, -9, 0, 0, 0, 0, 0.001]; const h0 = 3 + b * 12, v = 1 + q * 5.5, y = h0 - 4.9 * u * u, am = y < 0.3, tt = am ? Math.sqrt((h0 - 0.3) / 4.9) : u; return [x0 + v * tt, Math.max(0.28, y), 48.6 + d * 13 + (e - 0.5) * 5 * tt, tt * 5 * a, tt * 4 * b, tt * 3 * d, 0.5 + e * 0.9]; };
        ST.stelle((i) => { const q = fall(i, -10.4); q[6] *= 0.38; return q; }); BL.stelle((i) => fall(129 - i, -10.2));
        // Jonas: looks up, shields his face from the dust, stands up straight, walks away
        const geht = zwischen(M.weg, 28.7, t), schirm = puls(t, 6.4, 11.4, 0.5, 0.9), atem = Math.sin(t * 2.2) * 0.012; J.neu(); J.o.visible = t < 28.6;
        const gier = ZUM_HAUS + weich(zwischen(26, 26.7, t)) * 2.5, s = Math.sin(geht * PI * 4) * (geht > 0 && geht < 1 ? 1 : 0); setze(J.o, ICH[0] + geht * 2.6, ICH[1] - geht * 2.6, gier);
        J.dreh('rumpf', 0.04 + atem + schirm * 0.22 + geht * 0.12, 0, 0).dreh('kopf', -0.22 * (1 - weich(zwischen(5.4, 8.6, t))) + schirm * 0.3, 0, 0);
        J.arm('r', [-0.36 + schirm * 0.26, -0.2 + schirm * 0.72, 0.12 + schirm * 0.24 + s * 0.14], 1, [-0.9, -0.3, -0.2]).arm('l', [0.36, -0.2, 0.12 - s * 0.14], 1, [0.9, -0.3, -0.2]);
        J.bein('l', [0.13, 0.1, 0.02 + s * 0.28], 1).bein('r', [-0.13, 0.1, 0.02 - s * 0.28], 1);
        J.gesicht.zeige({ brauen: t < 10 ? 0.5 : -0.3, zorn: t > 10.6 ? 0.6 : 0.2, lid: Math.max(schirm * 0.8, puls(t, 24.9, 25.1, 0.06, 0.08)), mund: t > 0.6 && t < 2.9 || t > 10.8 && t < 13 ? 0.25 + 0.25 * Math.sin(t * 17) : 0 });
        // the troopers come out of the dust and stop when the captain steps in
        const da = t > 12.6 && t < 28.6, k = weich(zwischen(13.0, 17.2, t)); T.forEach((o, i) => { o.visible = da; if (!da) return; const [x, z] = TR[i], a = Math.atan2(ICH[0] - x, ICH[1] - z), d = (1 - k) * 5.5; o.userData.zurueck && o.userData.zurueck(); o.position.set(x - Math.sin(a) * d, boden(x, z), z - Math.cos(a) * d); o.rotation.y = a; const L = o.teil, g = Math.sin(t * 7 + i) * 0.5 * (k > 0 && k < 1 ? 1 : 0); if (L.bein_l) L.bein_l.rotation.x = g; if (L.bein_r) L.bein_r.rotation.x = -g; });
        // Ruiz: walks in from the side, turns to them, spreads her arms
        const rk = weich(zwischen(15.6, 17.6, t)); R.visible = t > 15.4 && t < 28.6; const zu = Math.atan2(TR[0][0] - RUIZ[0], TR[0][1] - RUIZ[1]); setze(R, RUIZ[0] + (1 - rk) * 5, RUIZ[1] - (1 - rk) * 1.5, zu - (1 - rk) * 0.6, boden(RUIZ[0], RUIZ[1])); if (R.userData.gehe) R.userData.gehe(rk > 0 && rk < 1 ? Math.sin(t * 8) * 0.5 : 0);
        { const L = R.children[0].teil, a = weich(zwischen(17.2, 18, t)); if (L && L.arm_l) { L.arm_l.rotation.z = a * 1.15; L.arm_r.rotation.z = -a * 1.15; } }
        w.tempo = puls(t, 5.6, 9.6, 0.4, 1.4) * 0.3;
        c.regie.boden = (B) => { for (const o of [J.o, R, ...T]) if (o.visible) B.setze(o.position.x, o.position.y, o.position.z, 0.5); };
      },
    };
  },
};
