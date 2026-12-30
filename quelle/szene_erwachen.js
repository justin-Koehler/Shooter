// Mission 02, the middle: no water, no hose. Jonas puts his hand into the fire, and it goes into him: up the arm, into his eyes, out through
// the axe. The camera ends low in front of him; then the player stands there with a glowing axe.
import * as THREE from 'three';
import { klemm, puls, weich, zwischen } from './szene.js';
import { zufall as rng } from './zufall.js';
import { BORD } from './brooklynplan.js';
import { alsObjekt } from './modelle.js';
import { Offenbild } from './offenbild.js';
import { boden, fuelle, funke, heldStoff, rauch, schwarm, setze } from './szenenteile.js';

const FEUER = [5.2, 25.0], ICH = [6.15, 26.05], GIER = Math.atan2(FEUER[0] - ICH[0], FEUER[1] - ICH[1]), PI = Math.PI, HIN = [Math.sin(GIER), Math.cos(GIER)];
const vor = (a, s, y) => [ICH[0] + HIN[0] * a + HIN[1] * s, y, ICH[1] + HIN[1] * a - HIN[0] * s];   // a in front of him, s to his left
export const ERWACHEN = {
  id: 'erwachen', dauer: 11.6, comic: true, marken: { hand: 1.1, sog: 2.8, augen: 5.4, axt: 7.4 },
  kamera: [
    { t: 0, d: 2.8, p: vor(0.5, -2.7, 1.15), q: vor(0.62, -2.2, 1.2), b: vor(0.55, 0, 1.25), c: vor(0.75, 0, 1.2), f: 48, g: 40, hand: 0.6 },
    { t: 2.8, d: 2.6, p: vor(1.5, -2.6, 0.7), q: vor(1.9, -2.2, 0.8), b: vor(0.5, 0, 1.35), c: vor(0.3, 0, 1.5), f: 50, art: 'linear', hand: 1 },
    { t: 5.4, d: 2.0, p: vor(1.05, -0.35, 1.62), q: vor(0.78, -0.2, 1.68), b: vor(0, 0, 1.6), c: vor(0, 0, 1.63), f: 36, g: 30, art: 'linear' },
    { t: 7.4, d: 4.2, p: vor(1.9, 0.9, 0.55), q: vor(2.3, 0.5, 0.45), b: vor(0, 0, 1.25), c: vor(0, 0, 1.6), f: 50, g: 56, art: 'raus', hand: 0.8 },
  ],
  worte: [],
  taten: [{ t: 0, tu: (c) => c.klang.zuendflamme() }, { t: 1.2, tu: (c) => c.klang.zischen(2) }, { t: 2.8, tu: (c) => { c.klang.zuendflamme(); c.klang.schwung(true); } }, { t: 5.3, tu: (c) => { c.klang.erdstoss(false); c.riss.pulse(); } }, { t: 7.5, tu: (c) => c.klang.schwung(true) }, { t: 8.5, tu: (c) => { c.klang.zuendflamme(); c.klang.erdstoss(true); c.riss.pulse(); } }, { t: 11.5, immer: true, tu: (c) => { if (c.nimmAxt) c.nimmAxt(); } }],
  async baue(c) {
    const J = funke(c), r = rng(6), A = alsObjekt(c.modelle.axt.axt, heldStoff); c.gruppe.add(A); A.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; } });
    const glut = new THREE.MeshBasicMaterial({ color: '#ff7a1f', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), klinge = []; A.children.filter((o) => o.isMesh).forEach((m) => { m.geometry.computeBoundingBox(); if (m.geometry.boundingBox.max.z < -0.4) { const h = new THREE.Mesh(m.geometry, glut); h.scale.setScalar(1.03); h.position.z = 0.018; klinge.push(h); } }); A.add(...klinge);
    const OB = new Offenbild(c.gruppe, { boden }), FE = OB.feuer(...FEUER, 1.1), SOG = rauch(c, 40, ['#ffb84a', '#ff7a1f', '#ffe08a'], true), SCHEIN = rauch(c, 7, ['#ff8a2a', '#ffb84a', '#ff6a1a'], true), GF = schwarm(c, new THREE.TetrahedronGeometry(0.5, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.5, 0.5) }), 110, ['#ffd27a', '#ff8a2a']), st = Array.from({ length: 110 }, () => [r(), r(), r(), r()]);
    const R = new THREE.Vector3(), L = new THREE.Vector3(), K = new THREE.Vector3(), B = new THREE.Vector3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), e = new THREE.Euler(), D = new THREE.Vector3(), Y0 = boden(...FEUER);
    FE.o.children.filter((o) => o.isLight).forEach((o) => FE.o.remove(o));   // one light more would make every material of the city compile again
    return {
      anfang() { c.regie.stadtton = true; },
      beben: (t) => puls(t, 2.8, 5.4, 0.6, 0.4) * 0.25 + puls(t, 8.5, 9.6, 0.05, 0.9) * 0.9,
      schritt(t) {
        c.bild.wirkung.weich = 0; const hin = weich(zwischen(0.3, 1.5, t)), sog = weich(zwischen(2.8, 5.2, t)), zurueck = weich(zwischen(4.7, 5.5, t)), axt = weich(zwischen(7.5, 8.4, t)), an = weich(zwischen(8.3, 9, t)), rest = 1 - weich(zwischen(3, 5.3, t)), fl = 1 + Math.sin(t * 19) * 0.08 + Math.sin(t * 31) * 0.05, mix = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k);
        J.waffe(false); J.maske(false); J.rueckenaxt(axt < 0.05); J.neu(); setze(J.o, ...ICH, GIER); const wucht = puls(t, 2.9, 5, 0.2, 0.8);
        J.dreh('rumpf', 0.08 * hin - 0.16 * wucht + Math.sin(t * 1.9) * 0.008, -0.12 * hin * (1 - axt), 0).dreh('kopf', 0.12 * hin - 0.3 * wucht + 0.12 * puls(t, 5.2, 6.1, 0.3, 0.5) - 0.06 * an, 0, 0); J.bein('l', [0.17, 0.1, 0.24], 1).bein('r', [-0.19, 0.1, -0.2], 1);
        let H = mix([-0.36, -0.2, 0.12], [-0.12, 0.2, 0.56], hin); H = mix(H, [-0.26, 0.05, 0.36], zurueck); H = mix(H, [-0.12, 0.32, 0.4], axt); let G = mix([0.36, -0.2, 0.1], [0.32, -0.02, 0.3], hin); G = mix(G, [0.22, 0.02, 0.38], axt); J.arm('r', H, 1, [-0.9, -0.3, -0.2]).arm('l', G, 1, [0.9, -0.3, -0.2]);
        const auge = weich(zwischen(5.9, 6.5, t)); J.gesicht.zeige({ brauen: 0.5 * hin * (1 - auge) - 0.2 * auge, zorn: 0.25 * hin + 0.6 * auge, lid: Math.max(puls(t, 1.2, 2.2, 0.2, 0.3) * 0.7, puls(t, 4.6, 6.2, 0.4, 0.35)), mund: 0.35 * wucht, y: 0.1 });
        J.o.updateMatrixWorld(true); J.hand('r', R); J.hand('l', L); B.setFromMatrixPosition(J.teil.rumpf.matrixWorld); B.y += 0.35;
        // the fire: it leans towards his hand and gets smaller as he takes it
        OB.t = t; FE.stand = 1.17 * (1 - rest); FE.lauf(FE, 0); FE.o.visible = rest > 0.01;
        // … and winds up his arm into the chest
        const zieht = puls(t, 2.7, 5.5, 0.5, 0.5); SOG.stelle((i) => { const u = (t * 0.9 + i / 40) % 1, w = u * 9 + i, d = 0.34 * Math.sin(Math.min(1, u * 1.4) * PI) + 0.05; let x, y, z; if (u < 0.5) { const k = u * 2; x = FEUER[0] + (R.x - FEUER[0]) * k; y = Y0 + 0.7 + (R.y - Y0 - 0.7) * k; z = FEUER[1] + (R.z - FEUER[1]) * k; } else { const k = u * 2 - 1; x = R.x + (B.x - R.x) * k; y = R.y + (B.y - R.y) * k; z = R.z + (B.z - R.z) * k; } return [x + Math.cos(w) * d * HIN[1], y + Math.sin(w) * d, z - Math.cos(w) * d * HIN[0], 0.34 * (1 - u * 0.45), zieht * 0.75 * Math.min(1, u * 6) * Math.min(1, (1 - u) * 5)]; });
        A.visible = t > 7.55; if (A.visible) { D.copy(R).sub(L); if (axt < 1) D.lerp(K.copy(R).sub(L).add({ x: 0, y: 0.35, z: 0 }), 1 - axt); D.normalize(); q0.setFromUnitVectors(K.set(0, 0, -1), D); e.set(0, 0, PI + 0.25); q1.setFromEuler(e); A.quaternion.copy(q0).multiply(q1); A.position.copy(R).addScaledVector(D, 0.12); A.scale.setScalar(0.6 + 0.4 * weich(zwischen(7.55, 7.9, t))); A.updateMatrixWorld(true); }
        glut.opacity = an; const heiss = 0.6 + an * 2.4; glut.color.setRGB(heiss, (0.16 + 0.34 * an) * heiss, 0.05 * heiss + an * 0.12); const kl = K.set(0, 0.06, -0.62).applyMatrix4(A.matrixWorld), glueht = Math.max(sog, 0.25 * hin);
        SCHEIN.stelle((i) => (i === 0 ? [R.x, R.y, R.z, 0.55 * fl, 0.55 * glueht * (t < 7.4 ? 1 : 0.5)] : i === 1 ? [L.x, L.y, L.z, 0.34 * fl, 0.5 * zwischen(4.4, 5.4, t)] : i === 2 ? [B.x + HIN[0] * 0.2, B.y, B.z + HIN[1] * 0.2, 1.3 * fl, 0.4 * puls(t, 4.2, 7, 0.6, 1)] : i === 3 ? [kl.x, kl.y, kl.z, 1.2 * fl, 0.55 * an] : [kl.x + Math.sin(t * 5 + i) * 0.03, kl.y + 0.13 * (i - 3), kl.z, (0.7 - i * 0.05) * fl, 0.4 * an]));
        GF.stelle((i) => { const [p, q, o, n] = st[i], u = (t * (0.5 + p * 0.6) + q) % 1, bei = i % 3 === 0 ? kl : R, k = i % 3 === 0 ? an : Math.max(zieht, 0.4 * an); return [bei.x + (o - 0.5) * (0.2 + u * 1.1), bei.y + u * (0.8 + n) - 0.05, bei.z + (p - 0.5) * (0.24 + u * 1.1), t * 5 * n + i, i, t * 3, 0.028 * k * (1 - u) * (0.4 + n)]; });
        c.regie.boden = (Bo) => Bo.setze(ICH[0], BORD, ICH[1], 0.5, 0);
      },
      male(t, comic) { fuelle(comic.x, comic.c.width, comic.c.height, '#ffb347', 0.55 * puls(t, 5.25, 5.75, 0.08, 0.4) + 0.5 * puls(t, 8.45, 9, 0.05, 0.45)); },
    };
  },
};
