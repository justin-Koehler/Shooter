// Mission 01, first moment: smoke over the roofs, Captain Ruiz calls the crew, Jonas leaves his coffee and runs. The burning car and its
// fire are the mission's own (offenspiel.js, 'autobrand'); here only a hand beats against the window from inside.
import * as THREE from 'three';
import { blick, blinzeln, puls, weich, zwischen } from './szene.js';
import { Offenbild } from './offenbild.js';
import { boden, funke, mensch, ohneCrew, rauch, rennt, setze, tasse, titel } from './szenenteile.js';

const PI = Math.PI, RUIZ = [40.5, 40.4], ICH = [40.5, 35.6], AUTO = [2.4, 10];
export const EINSATZ = {
  id: 'einsatz', dauer: 14.9, comic: true, marken: { ruiz: 2.4, ich: 6.6, lauf: 8.8, auto: 10.5 },
  kamera: [
    { t: 0, d: 2.4, p: [42.3, 2.2, 43.4], q: [41.9, 2.3, 42.7], b: [24, 5.5, 24], c: [22, 6.6, 22], f: 48, hand: 0.5 },
    { t: 2.4, d: 4.2, p: [39.5, 1.62, 38.0], q: [39.75, 1.64, 38.5], b: [40.55, 1.6, 40.4], c: [40.55, 1.62, 40.4], f: 40, g: 35, art: 'linear', hand: 0.5 },
    { t: 6.6, d: 2.2, p: [41.35, 1.62, 37.2], q: [41.2, 1.66, 37.0], b: [40.5, 1.55, 35.6], c: [40.5, 1.6, 35.6], f: 34, hand: 0.4 },
    { t: 8.8, d: 1.7, p: [34.0, 0.4, 30.9], q: [33.4, 0.5, 30.9], b: [40.2, 1.3, 35.4], c: [35.5, 1.4, 33.0], f: 50, art: 'linear', hand: 1 },
    { t: 10.5, d: 4.4, p: [-2.4, 3.4, 18.8], q: [-1.4, 1.7, 15.6], b: [2.4, 1.6, 10], c: [2.2, 1.25, 10], f: 50, hand: 0.6 },
  ],
  worte: [{ t: 2.7, d: 4.4, wer: 'ruiz', text: 'Engine Nine, car fire on Fulton Avenue. Driver is still inside. Keller, with me.' }],
  taten: [{ t: 0.1, tu: (c) => c.klang.funk() }, { t: 0.5, tu: (c) => c.klang._folge([[880, 0, 0.12], [660, 180, 0.12], [880, 360, 0.12], [660, 540, 0.12], [880, 720, 0.12], [660, 900, 0.12]], 'square', 0.035) }, { t: 8.7, tu: (c) => c.klang.schwung(false) }, { t: 10.6, tu: (c) => c.klang.zuendflamme() }, { t: 11.7, tu: (c) => c.klang.blech(8, false) }, { t: 12.4, tu: (c) => c.klang.blech(8, false) }],
  async baue(c) {
    const J = funke(c), T = tasse(c), ruiz = mensch(c, 2, 0x2b3350), leute = [mensch(c, 1, 0x3a3f52), mensch(c, 4, 0x3a3f52)], hand = mensch(c, 3, 0x7a5a9a), RA = rauch(c, 26, ['#3a3048', '#574866', '#2b2438', '#6f5a6a'], false, true), _v = new THREE.Vector3();
    Offenbild.prototype.helm(ruiz, '#f5f1e6'); leute.forEach((o) => Offenbild.prototype.helm(o, '#e0a92e'));
    return {
      anfang() { c.regie.stadtton = true; },
      schritt(t) {
        ohneCrew(c);
        c.bild.wirkung.weich = 0; const an = (o, k) => { o.visible = k; }, lauf = t >= 8.8 && t < 10.5; an(J.o, t >= 6.6 && t < 10.5); an(T, t >= 6.6 && t < 8.8); an(ruiz, t < 8.8); leute.forEach((o) => an(o, t < 6.6)); an(hand, t >= 10.5);
        setze(ruiz, ...RUIZ, PI + (t < 2.4 ? -0.75 : 0.32 * (1 - weich(zwischen(2.4, 3.1, t))))); const q = ruiz.children[0].teil; if (q) { q.arm_r.rotation.x = -1.5 * puls(t, 4.6, 6.6, 0.3, 0.4) - 0.2; q.rumpf.rotation.x = Math.sin(t * 5) * 0.02; }
        leute.forEach((o, i) => { setze(o, [38.4, 42.8][i], [41.6, 41.9][i], [2.6, 3.6][i]); const w = o.children[0].teil; if (w) w.arm_l.rotation.x = -0.4 - 0.3 * Math.sin(t * 3 + i); });
        J.waffe(false); J.maske(false); J.neu();
        if (lauf) { const u = (t - 8.8) * 4.6 + Math.max(0, t - 9.4) * 1.2, a = Math.atan2(-9, -4.4); setze(J.o, ICH[0] - u * 0.9, ICH[1] - u * 0.44, a); rennt(J, (t - 8.8) * 9.4, weich(zwischen(8.8, 9.2, t))); J.gesicht.zeige({ zorn: 0.35, mund: 0.25 }); }
        else if (J.o.visible) {
          const tr = 1 - weich(zwischen(6.9, 7.6, t)), bl = blick(t, 3, 0.3); setze(J.o, ...ICH, 0.05); J.dreh('rumpf', Math.sin(t * 1.8) * 0.008, 0, 0).dreh('kopf', -0.1 * tr + 0.06, 0.1, 0); J.bein('l', [0.14, 0.1, 0.06], 1).bein('r', [-0.15, 0.1, -0.03], 1);
          J.arm('r', [-0.12 - 0.12 * (1 - tr), 0.5 - 0.42 * (1 - tr), 0.32], 1, [-0.9, -0.2, 0]).arm('l', [0.34, -0.2, 0.1], 1); J.gesicht.zeige({ zorn: 0.5 * (1 - tr), brauen: 0.3 * tr, lid: blinzeln(t - 6.6, 3), x: bl.x, y: bl.y, laecheln: 0.3 * tr }); J.o.updateMatrixWorld(true); J.hand('r', _v); T.position.copy(_v).add({ x: 0.02, y: 0, z: 0.07 }); T.rotation.set(-0.6 * tr, -PI / 2, 0);
        }
        setze(hand, AUTO[0] - 0.35, AUTO[1] + 0.2, 0.9, -0.25); { const w = hand.children[0].teil; if (w) { w.arm_l.rotation.x = -1.7 + Math.max(0, Math.sin(t * 8.6)) * 0.5; w.arm_r.rotation.x = -1.5 + Math.max(0, Math.sin(t * 8.6 + 1.4)) * 0.4; } }
        RA.stelle((i) => { const u = (t * 0.07 + i / 26) % 1; return [AUTO[0] - 0.4 + Math.sin(i * 2.1 + t * 0.3) * (0.5 + u * 1.6) + u * 5, 1.4 + u * 24, AUTO[1] - 0.8 + Math.cos(i * 4.7) * (0.4 + u * 1.4), 1.6 + u * 8, 0.8 * Math.min(1, u * 9) * (1 - u) ** 0.7]; });
        c.regie.boden = (B) => { for (const [o, R] of [[J.o, 0.5], [ruiz, 0.4], ...leute.map((w) => [w, 0.4])]) if (o.visible) B.setze(o.position.x, boden(o.position.x, o.position.z), o.position.z, R, 0); };
      },
      male(t, comic) { titel(comic.x, comic.c.width, comic.c.height, puls(t, 11.3, 14.8, 0.35, 0.4), '01 · FIRST RESPONSE', 'Brooklyn · 08:31 in the morning'); },
    };
  },
};
