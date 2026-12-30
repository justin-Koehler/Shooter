// Mission 01, last moment: 08:42. Jonas brings the driver home, and the city stops round him: pigeons, leaves, the station clock. The sky
// breaks, seven seconds of nothing at all (schwarz), then light, and the blast wave takes both of them.
import * as THREE from 'three';
import { blick, blinzeln, klemm, puls, sprechen, weich, zwischen } from './szene.js';
import { zufall as rng } from './zufall.js';
import { blaetter, boden, druckwelle, fuelle, funke, mensch, rauch, setze, STAUBFARBEN, steine, voegel, zug } from './szenenteile.js';

const PI = Math.PI, HALT = [30.6, 34.4], M = { still: 3.2, uhr: 9.4, gesicht: 11.8, bruch: 14.6, nacht: 18.6 };
export const SEKUNDENFILM = {
  id: 'sekunden', dauer: 21.4, comic: true, marken: M, schwarz: [{ t: 18.6, d: 7 }],
  kamera: [
    { t: 0, d: 3.4, p: [34.6, 1.35, 37.5], q: [33.9, 1.45, 36.9], b: [29.4, 1.35, 33.5], c: [30.5, 1.45, 34.4], f: 44, hand: 0.8 },
    { t: 3.4, d: 3.4, p: [32.35, 1.6, 36.1], q: [32.2, 1.64, 35.9], b: [30.55, 1.62, 34.45], c: [30.6, 1.66, 34.4], f: 36, g: 31, art: 'linear' },
    { t: 6.8, d: 2.6, p: [33.6, 0.9, 38.6], q: [32.4, 1, 39.2], b: [30.4, 3, 34], c: [30.6, 3.2, 33.8], f: 56, art: 'linear' },
    { t: 9.4, d: 2.4, p: [21.1, 9.35, 35.0], q: [20.75, 9.6, 35.7], b: [19.3, 10.35, 39.2], c: [19.45, 10.5, 39.2], f: 40, g: 30, art: 'linear' },
    { t: 11.8, d: 2.8, p: [29.7, 1.5, 32.55], q: [29.95, 1.58, 32.95], b: [30.6, 1.62, 34.4], c: [30.6, 1.68, 34.4], f: 34, g: 26, art: 'linear' },
    { t: 14.6, d: 4, p: [31.6, 1.75, 37.1], q: [31.3, 1.6, 36.6], b: [30.4, 4.2, 28.6], c: [30.2, 5.2, 28.6], f: 58, g: 66, art: 'raus', hand: 0.6 },
    { t: 18.6, d: 2.8, p: [32.4, 1.1, 39], q: [32.6, 1.1, 39.6], b: [30.4, 1.3, 32.6], f: 56, hand: 2 },
  ],
  worte: [{ t: 3.7, d: 3.4, wer: 'funke', text: 'Captain? Do you hear that? I do not hear anything.' }, { t: 18.9, d: 1.6, wer: 'ruiz', text: 'Keller! Get down!' }],
  taten: [
    { t: 3.2, tu: (c) => { c.regie.stadtton = false; c.klang.blitzsprung(); } }, { t: 14.6, tu: (c) => { c.klang.donner(true); c.klang.klirr(1.4); c.himmel.setzePhase('invasion', 1.7); c.riss.pulse(); } }, { t: 16.4, tu: (c) => c.klang.donner(true) },
    { t: 18.65, tu: (c) => { c.klang.explosion(5, 2); c.klang.donner(true); c.klang.klirr(1.4); c.riss.pulse(); } }, { t: 19.6, tu: (c) => { c.klang.erdstoss(true); c.klang.taub(5); } },
  ],
  async baue(c) {
    const J = funke(c), D = mensch(c, 3, 0x7a5a9a), V = voegel(c, 9), LA = blaetter(c, 60), ST = steine(c, 60), DU = rauch(c, 34, STAUBFARBEN, false, true), Z = zug(c, 2), r = rng(4), z = Array.from({ length: 60 }, () => [r(), r(), r(), r()]);
    const redet = SEKUNDENFILM.worte[0], VO = [[29.2, 2.5, 35.2, 0.5], [31.6, 2.9, 35.5, 0.9], [30.2, 3.7, 34.2, 0.2], [32.4, 3.9, 34.5, 0.7], [28.6, 3.6, 33, 0.4], [31, 4.7, 32.8, 0.8], [33, 2.6, 33.4, 0.3], [27.6, 4.6, 34.4, 0.6], [32, 1.9, 36.5, 0.85]];
    return {
      anfang() { c.regie.stadtton = true; c.regie.riss = 0; c.regie.truemmer = false; c.regie.adern = 0; },
      beben: (t) => puls(t, M.bruch, 18, 0.1, 2.4) * 0.8 + puls(t, 18.6, 21.4, 0.05, 1) * 1.6,
      schritt(t, dt) {
        c.bild.wirkung.weich = 0; const an = t < M.still ? t : M.still + Math.max(0, t - M.bruch) * 0.4; c.regie.riss = weich(zwischen(M.bruch - 0.1, 17.2, t)); c.regie.adern = c.regie.riss * 0.8;
        const geht = weich(zwischen(-1.6, 3.3, t)), p = geht * 11, vor = 1 - geht, ab = weich(zwischen(18.75, 19.4, t)), x = HALT[0] - vor * 3.2, zz = HALT[1] - vor * 2.4, gier = 0.85 * (1 - weich(zwischen(11.6, 12.4, t))) + PI * 0.98 * weich(zwischen(11.6, 12.4, t)) * (t >= M.uhr ? 1 : 0), bl = blick(t, 5, t > M.gesicht ? 0.15 : 0.4), re = sprechen(redet.text, zwischen(redet.t + 0.1, redet.t + 3.1, t));
        J.waffe(false); J.maske(false); J.neu(); setze(J.o, x, zz, gier); J.o.position.y -= 0.42 * ab; const s = geht < 1 ? Math.sin(p) : 0, staunt = weich(zwischen(M.bruch, 15.2, t)), auf = weich(zwischen(12.3, 14.2, t));
        J.dreh('rumpf', 0.05 + Math.sin(t * 1.7) * 0.007 * (t > 3.2 ? 1 : 0) + 0.7 * ab, 0, 0.03 * s).dreh('kopf', -0.36 * auf * (1 - ab) + re.nick * 0.06, 0.3 * puls(t, 4, 11, 0.5, 0.5) + bl.x * 0.05, 0);
        J.bein('l', [0.14, 0.1 + Math.max(0, s) * 0.09, 0.05 + Math.cos(p) * 0.2 * (1 - geht) + 0.24 * ab], 1).bein('r', [-0.15, 0.1 + Math.max(0, -s) * 0.09, -0.04 - Math.cos(p) * 0.2 * (1 - geht) - 0.4 * ab], 1); J.arm('l', [0.42, 0.24 - 0.2 * ab, 0.12 + 0.3 * ab], 1, [0.9, -0.3, -0.1]).arm('r', [-0.35, -0.18 + 0.5 * ab, 0.1 + 0.35 * ab], 1);
        J.gesicht.zeige({ brauen: 0.35 * weich(zwischen(3.3, 4, t)) + 0.55 * staunt, lid: blinzeln(t, 3) * (t < 12 ? 1 : 0), x: bl.x, y: bl.y + 0.8 * auf, mund: Math.max(re.mund * 0.75, 0.3 * auf + 0.25 * staunt), breit: re.breit * 0.6, laecheln: -0.45 * weich(zwischen(3.3, 4, t)) });
        // the driver leans on his left shoulder; a frozen man does not breathe
        const c1 = Math.cos(gier), s1 = Math.sin(gier); setze(D, x + c1 * 0.56 - s1 * 0.05, zz - s1 * 0.56 - c1 * 0.05, gier - 0.1); D.rotation.z = 0.1 + 0.2 * ab; D.position.y -= 0.4 * ab; D.visible = t < 11.8 || t >= M.bruch; if (D.userData.gehe) D.userData.gehe(geht < 1 ? Math.sin(p) * 0.4 : 0.05); { const w = D.children[0].teil; if (w) { w.arm_r.rotation.x = -0.5; w.rumpf.rotation.x = 0.16; } }
        V.sichtbar(t < 18.6); V.stelle((i) => { const [a, b, e, f] = VO[i], w = t < M.still ? (t - M.still) * 2.4 : 0; return [a + w * 0.9, b + w * 0.55, e + w * 0.4, 1.2 + f, 0.75 * Math.sin((t < M.still ? t : M.still) * 26 + i * 2), 1.25]; });
        LA.im.visible = t < 18.6; LA.stelle((i) => { const [a, b, e, f] = z[i], u = (b + an * 0.05) % 1; return [30.5 + (a - 0.5) * 9, 0.3 + (1 - u) * 4.6 + Math.sin(an + i) * 0.05, 34.6 + (e - 0.5) * 8, an * 2 + i, i, f * 6, 0.09 + f * 0.05]; });
        Z.L.forEach((m) => { m.visible = t >= M.uhr && t < M.gesicht; }); if (t >= M.uhr) Z.stelle(196);
        const hebt = Math.max(0, t - 15.4); ST.im.visible = t > 15.4 && t < 18.6; if (ST.im.visible) ST.stelle((i) => { const [a, b, e, f] = z[i], u = Math.max(0, hebt - b * 1.4); return [31 + (a - 0.5) * 20, (u > 0 ? 0.1 : -2) + 0.2 * u * u * (0.5 + f), 24 + (e - 0.5) * 16, u * (f - 0.5), u * 0.4, u * (a - 0.5), 0.12 + f * f * 0.5]; });
        druckwelle(DU, t < 18.6 ? 0 : (t - 18.6) + 0.35, t < 18.6 ? 0 : 1, 2, 30);
        c.riss.netz.visible = c.regie.riss > 0; c.regie.boden = (B) => { B.setze(J.o.position.x, boden(x, zz), J.o.position.z, 0.5, 0); if (D.visible) B.setze(D.position.x, boden(x, zz), D.position.z, 0.42, 0); }; void dt;
      },
      male(t, comic) { const x = comic.x, W = comic.c.width, H = comic.c.height; if (t >= 18.6) fuelle(x, W, H, '#fff4d6', (1 - klemm((t - 18.6) / 0.9)) ** 2); c.regie.schwarz(t >= 18.6 ? weich(zwischen(20.3, 20.9, t)) : 0); },
    };
  },
};
