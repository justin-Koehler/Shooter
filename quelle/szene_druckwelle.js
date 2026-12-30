// Mission 02, first moment: after the blast. Eyes that open and close, the first car of the train hangs over the avenue and gives way with a
// scream of steel. Jonas gets up. At the station Captain Ruiz shouts for everybody who can walk.
import { blick, blinzeln, klemm, puls, weich, zwischen } from './szene.js';
import { zufall as rng } from './zufall.js';
import { Offenbild } from './offenbild.js';
import { HB } from './brooklynplan.js';
import { auto, aufLinie, boden, funke, mensch, ohneCrew, rauch, setze, STAUBFARBEN, steine, titel, zug } from './szenenteile.js';

const PI = Math.PI, ICH = [0.9, 29.6], RUIZ = [36, 35.8];
export const DRUCKWELLE = {
  id: 'druckwelle', dauer: 14.2, comic: true, marken: { zug: 3.6, auf: 6.8, ruiz: 9.8 },
  kamera: [
    { t: 0, d: 3.6, p: [-0.6, 0.4, 32], q: [-0.4, 0.5, 31.6], b: [7, 5.4, 12], c: [8, 7, 10], f: 60, hand: 1.6 },
    { t: 3.6, d: 3.2, p: [2.6, 1.0, 26], q: [2.2, 1.3, 24.6], b: [9.6, 8.4, 12], c: [8.6, 6.8, 9], f: 62, g: 56, hand: 1 },
    { t: 6.8, d: 3, p: [0.5, 0.6, 32.1], q: [0.7, 0.95, 31.8], b: [1.6, 1.1, 29.0], c: [1.6, 1.75, 29.0], f: 52, g: 46, hand: 0.6 },
    { t: 9.8, d: 4.4, p: [34.1, 1.5, 33.6], q: [34.3, 1.55, 33.9], b: [36, 1.55, 35.8], c: [36.1, 1.6, 35.8], f: 46, g: 40, art: 'linear', hand: 1 },
  ],
  worte: [{ t: 10, d: 4.1, wer: 'ruiz', text: 'Keller! Talk to me! Everybody who can walk, to the station. Everybody else, we carry.' }],
  taten: [{ t: 0.1, tu: (c) => c.klang.taub(4) }, { t: 1.2, tu: (c) => c.klang.donner(true) }, { t: 3.9, tu: (c) => c.klang.bruellen(16, true) }, { t: 5.0, tu: (c) => { c.klang.blech(8, true); c.klang.klirr(1); c.klang.erdstoss(true); } }, { t: 7.2, tu: (c) => c.klang.schwung(false) }],
  async baue(c) {
    const J = funke(c), Z = zug(c, 3), A = [auto(c, '#c9462f'), auto(c, '#4f9a78')], ruiz = mensch(c, 2, 0x2b3350), L = [mensch(c, 1, 0x3f8fd0), mensch(c, 4, 0xc97a4a), mensch(c, 5, 0x4fae6a, 0.66)], DU = rauch(c, 30, STAUBFARBEN, false, true), FU = rauch(c, 14, ['#ffd27a', '#fff2c0'], true), ST = steine(c, 70), r = rng(8), z = Array.from({ length: 70 }, () => [r(), r(), r(), r()]);
    const s0 = (() => { const q = {}; let s = 40; while (s < 400 && aufLinie(s, q).z > 66) s += 1; return s; })();
    Offenbild.prototype.helm(ruiz, '#f5f1e6');
    return {
      anfang() { if (c.himmel.phase === 'prolog') c.himmel.setzePhase('invasion', 0); c.regie.riss = 1; c.regie.stadtton = false; },
      beben: (t) => puls(t, 0, 2, 0.1, 1.6) * 0.5 + puls(t, 4.9, 6.6, 0.06, 1.4) * 1.2,
      kamera(t, K) { if (t < 3.6) K.rotateZ(0.42 * (1 - weich(zwischen(1, 3.4, t))) + 0.06); },
      schritt(t) {
        ohneCrew(c);
        const w = c.bild.wirkung; w.weich = t < 3.6 ? 1 - weich(zwischen(1.2, 3, t)) : 0; c.regie.riss = 1; c.regie.adern = 0.8; const weit = t < 9.8;
        // the train: it hangs, then the coupling goes and it drops another storey
        Z.L.forEach((m) => { m.visible = weit; }); if (weit) { const bruch = zwischen(4.8, 5.25, t) ** 2, nach = puls(t, 5.2, 6.6, 0.05, 1.2) * Math.sin(t * 17) * 0.02; Z.stelle(s0 + 61); Z.L.forEach((m, i) => { const k = [1, 0.32, 0.05][i], n = i ? 0 : bruch; m.rotation.order = 'YXZ'; m.position.x -= 6.4 * k; m.position.y -= 0.6 * k + 1.7 * n; m.position.z += 3 * k; m.rotation.y += 0.95 * k; m.rotation.x += 0.3 * k + 0.2 * n + nach + 0.01 * Math.sin(t * 2) * k; m.rotation.z += 0.42 * k + 0.12 * n; }); }
        FU.stelle((i) => { const u = (t * 2.2 + i * 0.37) % 1, k = weit ? puls(t, 4.2, 6.7, 0.2, 0.9) : 0; return [11 + Math.sin(i * 7) * u * 2.4, HB.deck + 0.5 + u * 1.2 - u * u * 5, 16 + (i % 7) * 1.4 + Math.cos(i * 5) * u, 0.5 * (1 - u), (1 - u) * k]; });
        A.forEach((m, i) => { m.visible = weit; setze(m, [13.4, 5.6][i], [22.6, 13][i], [2.2, -1.1][i]); m.position.y += [0.5, 2.0][i] + Math.sin(t * 1.2 + i * 2) * 0.08; m.rotation.x = [0.1, -0.5][i]; m.rotation.z = [1.35, 0.4][i]; });
        ST.im.visible = t < 9.8; ST.stelle((i) => { const [a, b, e, f] = z[i]; return [14 + (a - 0.5) * 26, 0.4 + b * 11 + Math.sin(t * 0.7 + i) * 0.12, 18 + (e - 0.5) * 24, t * (f - 0.5) + i, i + t * 0.2, i * 2, 0.1 + f * f * 0.55]; });
        DU.stelle((i) => { const n = (i * 0.618) % 1, s = (i * 0.381) % 1, k = weit ? 1 - 0.5 * zwischen(0, 6, t) : 0.5; return [14 + (n - 0.5) * 34 + t * 0.35, 0.6 + (i % 3) * 0.9, 12 + s * 14 - 6, 6 + (i % 4) * 1.5, 0.5 * k, 0.55]; });
        // he comes up from one knee
        J.o.visible = t >= 6.8 && t < 9.8; if (J.o.visible) { const k = weich(zwischen(7.1, 8.6, t)), n = 1 - k, bl = blick(t, 7, 0.5); J.waffe(false); J.maske(false); J.neu(); setze(J.o, ...ICH, -0.35); J.o.position.y -= 0.44 * n; J.dreh('rumpf', 0.6 * n + 0.04, 0, 0.05 * n).dreh('kopf', 0.35 * n - 0.12 * k, 0.45 * puls(t, 8.5, 9.8, 0.4, 0.3), 0); J.bein('l', [0.16, 0.1, 0.34 * n + 0.05], 1).bein('r', [-0.16, 0.1, -0.42 * n - 0.03], 1); J.arm('l', [0.3 - 0.1 * n, -0.16 - 0.12 * n, 0.1 + 0.3 * n], 1).arm('r', [-0.36, -0.2 - 0.18 * n, 0.1 + 0.18 * n], 1); J.gesicht.zeige({ brauen: 0.6 * k, zorn: 0.4 * n, lid: Math.max(0.5 * n, blinzeln(t, 6)), x: bl.x, y: bl.y, mund: 0.25 }); }
        const da = t >= 9.8; ruiz.visible = da; setze(ruiz, ...RUIZ, PI + 0.72); { const q = ruiz.children[0].teil; if (q) { q.arm_l.rotation.x = -2.5 + Math.sin(t * 7) * 0.35; q.arm_r.rotation.x = -1.1 - 0.4 * puls(t, 12.4, 14, 0.3, 0.3); q.rumpf.rotation.x = 0.08 + Math.sin(t * 9) * 0.02; } }
        L.forEach((o, i) => { o.visible = da; const u = (t - 9.8) * [1.5, 1.2, 1.9][i]; setze(o, [33.6, 36.6, 38.2][i] + u * 0.62, [38.2, 39.6, 37.2][i] + u * 0.55, 0.85); o.rotation.x = 0.1; if (o.userData.gehe) o.userData.gehe(Math.sin(t * 9 + i) * 0.6); });
        c.regie.boden = (B) => { for (const [o, R] of [[J.o, 0.5], [ruiz, 0.42], ...L.map((q) => [q, 0.36])]) if (o.visible) B.setze(o.position.x, boden(o.position.x, o.position.z), o.position.z, R, 0); };
      },
      male(t, comic) {
        const x = comic.x, W = comic.c.width, H = comic.c.height;
        if (t < 3.4) { const auf = klemm(Math.max(puls(t, 0.5, 1.15, 0.3, 0.25) * 0.45, puls(t, 1.5, 9, 0.7, 1))); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#05060c'; x.beginPath(); x.rect(0, 0, W, H); x.moveTo(W * (1.05 + 0.6 * auf), H / 2); if (auf > 0.01) x.ellipse(W / 2, H / 2, W * (0.55 + 0.6 * auf), H * 0.95 * auf * auf + H * 0.05 * auf, 0, 0, 7, true); x.fill('evenodd'); x.restore(); }
        titel(x, W, H, puls(t, 6.9, 9.7, 0.3, 0.35), '02 · SEVEN SECONDS', 'That is how long it took.');
      },
    };
  },
};
