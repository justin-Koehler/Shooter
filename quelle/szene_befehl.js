// 02 · The refused order (doku/zwischensequenzen.md). In 3D with the game's own figures, in the middle of the mission: AEGIS seals
// the sector, somebody calls from the broken house, Jonas lets the radio fall, his gloves and his axe catch fire, and the
// camera goes over his shoulder into his eyes. There the player takes over, axe in hand, in front of the steel door.
import * as THREE from 'three';
import { blick, blinzeln, klemm, puls, sprechen, weich, zwischen } from './szene.js';
import { zufall as rng } from './zufall.js';
import { F, S, Form } from './brooklynform.js';
import { BORD } from './brooklynplan.js';
import { alsObjekt } from './modelle.js';
import { funke, funkgeraet, heldStoff, mensch, netz, rauch, schwarm, setze } from './szenenteile.js';

const PI = Math.PI, ORT = [-6.7, 54.9], W = -PI / 2, WAND = -11, LOCH = [57.0, 61.3, 5.1, 11.4];
const M = { ruf: 5.2, gesicht: 8.4, befehl: 12.4, griff: 18, nein: 22.6, fall: 24.4, glut: 26.6, geht: 31, augen: 35 };

// what is left of the first floor: a torn hole with a floor that sticks out, rubble on the pavement and on the awning
export function ruine(c) {
  const g = new THREE.Group(); g.name = 'szene_ruine'; const f = new Form(), r = rng(31), Z = [], [z0, z1, y0, y1] = LOCH, mz = (z0 + z1) / 2, my = (y0 + y1) / 2;
  for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI, k = 0.8 + r() * 0.3; Z.push([mz + Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.8) * (z1 - z0) / 2 * k, my + Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.8) * (y1 - y0) / 2 * k]); }
  const p = [], col = [], ton = (y) => { const u = klemm((y - y0) / (y1 - y0)); return [0.42 * (1 - u) ** 2 + 0.03, 0.13 * (1 - u) ** 2 + 0.018, 0.035 + 0.02 * u]; };
  Z.forEach((q, i) => { const n = Z[(i + 1) % Z.length]; for (const e of [[mz, my], n, q]) { p.push(WAND + 0.24, e[1], e[0]); col.push(...ton(e[1])); } });
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); dg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.add(new THREE.Mesh(dg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  const Q = (x, y, z, a, b, e) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(b, a, e, 'YXZ')).setPosition(x, y, z), ZIE = ['#b8472f', '#9c3b2a', '#c95742'], block = (x, y, z, s, art = 0) => f.mit(Q(x, y, z, r() * 3, (r() - 0.5) * 1.1, (r() - 0.5) * 1.1), () => (art ? f.k(-s * 0.9, s * 0.9, -0.09, 0.09, -s * 0.6, s * 0.6, F('#a89a94'), S.stein, '', 0.03) : f.k(-s * 0.55, s * 0.55, -s * 0.32, s * 0.32, -s * 0.38, s * 0.38, F(ZIE[r() * 3 | 0]), S.ziegel, '', 0.04)));
  Z.forEach((q, i) => { const n = Z[(i + 1) % Z.length]; for (let k = 0; k < 3; k++) { const u = (k + r() * 0.6) / 3, s = 0.22 + r() * 0.3; f.mit(Q(WAND + 0.18 + r() * 0.12, q[1] + (n[1] - q[1]) * u, q[0] + (n[0] - q[0]) * u, (r() - 0.5) * 0.4, (r() - 0.5) * 0.5, 0), () => f.k(-0.2, 0.2 + r() * 0.12, -s / 2, s / 2, -s * 0.8, s * 0.8, F(ZIE[r() * 3 | 0]), S.ziegel, '', 0.03)); } });
  // the floor of the first storey, bent beams, a pipe
  f.k(WAND + 0.2, WAND + 1.35, 7.42, 7.62, z0 + 0.35, z1 - 0.7, F('#8a5a3c'), S.holz, '', 0.03); for (let i = 0; i < 9; i++) f.k(WAND + 1.3, WAND + 1.45 + r() * 0.5, 7.5, 7.58, z0 + 0.4 + i * 0.37, z0 + 0.66 + i * 0.37, F('#a5673c', 0.8 + r() * 0.4), S.holz); f.stab([WAND + 0.2, 10.6, 57.6], [WAND + 1.7, 8.9, 58.3], 0.09, F('#5c5f68'), S.metall); f.stab([WAND + 0.2, 9.9, 60.6], [WAND + 1.4, 10.7, 60.1], 0.13, F('#7a4a30'), S.holz); f.stab([WAND + 0.2, 6.4, 57.4], [WAND + 1.2, 5.2, 57.0], 0.13, F('#7a4a30'), S.holz);
  for (let i = 0; i < 74; i++) { const u = r(), x = WAND + 0.5 + r() * r() * 3.6, z = 57.4 + r() * 4.6, hoch = Math.max(0, 1.25 - (x - WAND) * 0.42) * (0.4 + u * 0.6); block(x, BORD + 0.08 + hoch, z, 0.22 + r() * 0.5, r() < 0.2); }
  for (const [x, z, s] of [[-8.2, 57.2, 0.5], [-7.6, 58.6, 0.3], [-6.9, 60.4, 0.4], [-8.6, 52.3, 0.3], [-9.2, 51.6, 0.4], [-7.9, 61.6, 0.6]]) block(x, BORD + s * 0.25, z, s);
  for (let i = 0; i < 12; i++) block(WAND + 0.5 + r() * 1.0, 4.35 - r() * 0.3, 57.4 + r() * 3.6, 0.3 + r() * 0.35, i < 3);
  for (const [x, y, z, a, e2, w2] of [[-9.6, 1.0, 58.6, 0.5, -0.9, 1.0], [-9.0, 0.6, 60.2, -0.4, -0.5, 0.8]]) f.mit(Q(x, y, z, a, 0.1, e2), () => { f.k(-w2, w2, -0.16, 0, -0.7, 0.7, F('#a89a94'), S.stein, '', 0.05); f.k(-w2 * 0.9, w2 * 1.05, 0, 0.12, -0.66, 0.6, F('#b8472f'), S.ziegel, '', 0.03); }); f.stab([-9.8, 3.4, 61.6], [-7.4, 0.2, 60.2], 0.16, F('#7a4a30'), S.holz);
  const cc = { gruppe: g }; netz(cc, f); const FE = rauch(cc, 24, ['#ff8a2a', '#ffc85a', '#ff5a1f'], true), RA = rauch(cc, 30, ['#3a3048', '#4c3d58', '#2b2438', '#6a4a52']);
  const FQ = [[WAND + 0.7, 7.7, 60.6], [WAND + 0.6, 5.9, 58.0], [WAND + 0.8, 4.6, 59.6], [WAND + 1.2, 1.2, 60.9]];
  g.userData.schritt = (t) => {
    FE.stelle((i) => { const q = FQ[i % 4], u = (t * (0.9 + (i % 3) * 0.17) + i * 0.29) % 1; return [q[0] + Math.sin(i * 5 + t * 2) * 0.12, q[1] + u * 1.25, q[2] + Math.cos(i * 3 + t * 1.7) * 0.2, (1.0 + (i % 5) * 0.16) * (1 - u * 0.6), (1 - u) * 0.8 * Math.min(1, u * 8)]; });
    RA.stelle((i) => { const u = (t * 0.065 + i / 30) % 1, tief = i % 3 === 0; return [WAND + (tief ? 1.6 : 0.8) + u * (3 + (i % 3)) + Math.sin(i * 2.1 + t * 0.3) * 0.4, (tief ? 3.6 : 7.8) + u * 17, (tief ? 60.4 : 59.2) + Math.sin(i * 4.7) * 1.0 - u * 6, 1.5 + u * 7, 0.7 * Math.min(1, u * 7) * (1 - u) ** 0.8]; });
  };
  return g;
}

export const BEFEHL = {
  id: 'befehl', dauer: 38, marken: M,
  kamera: [
    { t: 0, d: 2.1, p: [0, 0, 0], b: [0, 0, 1], f: 30, hand: 0.3 },   // the radio on his belt, see kamera()
    { t: 2.1, d: 3.1, p: [3.4, 0.5, 52.4], q: [0.4, 0.75, 53.2], b: [-9, 5.6, 56.2], c: [-9.4, 6.0, 57.0], f: 60, hand: 0.6 },
    { t: 5.2, d: 3.2, p: [-5.4, 3.3, 56.2], q: [-6.0, 3.8, 56.6], b: [-10.6, 8.3, 58.8], f: 40, g: 34, hand: 1.2 },
    { t: 8.4, d: 4, p: [-8.1, 1.72, 56.0], q: [-7.95, 1.74, 55.85], b: [-6.65, 1.66, 54.98], c: [-6.65, 1.7, 54.98], f: 38, g: 33, hand: 0.6 },
    { t: 12.4, d: 2.2, p: [0, 0, 0], b: [0, 0, 1], f: 30, hand: 0.3 },   // the radio again
    { t: 14.6, d: 3.4, p: [-8.0, 1.42, 56.3], q: [-7.75, 1.6, 55.85], b: [-6.5, 1.72, 54.8], c: [-6.62, 1.76, 54.88], f: 34, g: 27, art: 'linear', hand: 0.5 },
    { t: 18, d: 3, p: [-7.85, 1.1, 55.85], q: [-7.8, 1.35, 55.7], b: [-6.75, 1.06, 54.9], c: [-6.8, 1.58, 54.85], f: 38, hand: 0.4 },
    { t: 21, d: 3.4, p: [-8.0, 1.78, 55.4], q: [-7.75, 1.8, 55.3], b: [-6.66, 1.78, 54.9], c: [-6.66, 1.8, 54.93], f: 34, g: 28, art: 'linear', hand: 0.4 },
    { t: 24.4, d: 2.2, p: [-8.1, 0.36, 54.0], q: [-7.95, 0.32, 54.1], b: [-6.8, 0.8, 54.75], c: [-7.0, 0.3, 54.65], f: 42, art: 'schnapp', hand: 0.3 },
    { t: 26.6, d: 2.0, p: [0, 0, 0], b: [0, 0, 1], f: 34, hand: 0.3 },   // his hand closes round the handle
    { t: 28.6, d: 2.4, p: [-8.7, 0.7, 54.0], q: [-8.3, 1.0, 54.1], b: [-6.75, 1.35, 54.9], c: [-6.75, 1.85, 54.9], f: 44, art: 'linear', hand: 0.5 },
    { t: 31, d: 2.8, p: [-10.2, 0.42, 55.8], q: [-9.7, 0.5, 55.6], b: [-6.6, 1.5, 54.8], c: [-6.8, 1.5, 54.8], f: 48, g: 44, hand: 1 },
    { t: 33.8, d: 4.2, p: [-4.4, 2.15, 56.3], q: [-5.6, 1.9, 55.5], b: [-11, 1.7, 54.9], f: 58, hand: 0.6 },
  ],
  worte: [
    { t: 1.0, d: 3.8, wer: 'voss', funk: true, text: 'Unit Nine. Fall back. The sector is being sealed.' },
    { t: 5.4, d: 2.7, wer: 'frau', name: 'Voice from the window', text: 'Help! Please! There are children up here!' },
    { t: 9.4, d: 2.5, wer: 'funke', text: 'There are still people in there.' },
    { t: 12.7, d: 2.7, wer: 'voss', funk: true, text: 'Those losses have been calculated.' },
    { t: 15.6, d: 2.3, wer: 'voss', funk: true, text: 'Confirm your retreat, Nine.' },
    { t: 22.6, d: 1.5, wer: 'funke', text: 'No.' },
  ],
  taten: [
    { t: 0.6, tu: (c) => c.klang.funk() }, { t: 12.4, tu: (c) => c.klang.funk() }, { t: 18.6, tu: (c) => c.klang.schwung(false) },
    { t: 24.85, tu: (c) => { c.klang.blech(2, false); } }, { t: 25.35, tu: (c) => c.klang.klirr(0.25) }, { t: 26.8, tu: (c) => c.klang.zuendflamme() }, { t: 28.4, tu: (c) => { c.klang.zuendflamme(); c.riss.pulse(); } }, { t: 31, tu: (c) => c.klang.schwung(true) }, { t: 33.8, tu: (c) => c.klang.schwung(true) },
    // Jonas stands in front of the door, whether the scene was watched or skipped
    { t: 'augen', immer: true, tu: (c) => { c.spieler.setzeOrt(-7.2, 54.9, PI / 2, BORD); c.spieler.nick = -0.02; c.regie.uebergabe = true; if (c.nimmAxt) c.nimmAxt(); } },
  ],
  ruine,

  async baue(c) {
    const J = funke(c), R = funkgeraet(c), frau = mensch(c, 1, 0x3f8fa0), kind = mensch(c, 3, 0xf0b23a, 0.62), r = rng(5);
    J.rueckenaxt(false); const A = alsObjekt(c.modelle.axt.axt, heldStoff); c.gruppe.add(A); A.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; } });
    // glow: a second skin of the blade and the gloves that burns, and light round it
    const glut = new THREE.MeshBasicMaterial({ color: '#ff7a1f', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), klinge = [];
    A.children.filter((o) => o.isMesh).forEach((m) => { m.geometry.computeBoundingBox(); if (m.geometry.boundingBox.max.z < -0.4) { const h = new THREE.Mesh(m.geometry, glut); h.scale.setScalar(1.03); h.position.z = 0.018; klinge.push(h); } }); A.add(...klinge);
    const SCHEIN = rauch(c, 5, ['#ff8a2a', '#ffb84a', '#ff6a1a'], true), GF = schwarm(c, new THREE.TetrahedronGeometry(0.5, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.5, 0.5) }), 70, ['#ffd27a', '#ff8a2a']), st = Array.from({ length: 70 }, () => [r(), r(), r(), r()]);
    const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _k = new THREE.Vector3(), Y = new THREE.Vector3(0, 0, 1), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), e = new THREE.Euler(), q1V = new THREE.Vector3();
    J.gesicht.russ(1);
    return {
      saetze: BEFEHL.worte.filter((q) => q.wer === 'funke'),
      anfang() { c.regie.requisite('ruine', () => ruine(c)); if (c.himmel.setzePhase && c.himmel.phase === 'prolog') c.himmel.setzePhase('invasion', 0); },
      beben: (t) => puls(t, 5.2, 6.2, 0.1, 0.8) * 0.4 + puls(t, 28.4, 29.4, 0.05, 0.8) * 0.5,
      kamera(t, K) {
        // close shots that stay with a thing: the radio, his hand
        if (t < 2.1 || (t >= 12.4 && t < 14.6)) { const u = t < 2.1 ? zwischen(0, 2.1, t) : zwischen(12.4, 14.6, t), p = R.position; K.position.set(p.x - 0.36 - u * 0.04, p.y - 0.05 + u * 0.03, p.z + 0.17 - u * 0.05); K.lookAt(p.x + 0.02, p.y + 0.035 + u * 0.02, p.z - 0.035); return; }
        if (t >= 26.6 && t < 28.6) { const u = weich(zwischen(26.6, 28.6, t)); J.hand('r', _v); J.hand('l', _w); _k.copy(_v).lerp(_w, 0.35); K.position.set(_k.x - 0.5 + u * 0.06, _k.y - 0.1 - u * 0.06, _k.z + 0.55 - u * 0.1); K.lookAt(_k.x, _k.y + 0.06 + 0.05 * u, _k.z); return; }
        if (t < 33.8) return; const k = weich(zwischen(33.8, 36.9, t)), s = c.spieler, auge = s.augeGrund || 1.62;
        // over the shoulder, round his head, into his eyes
        _v.set(-4.3, 2.3, 56.4).lerp(_w.set(-5.6, 2.12, 55.6), klemm(k * 1.7)); _w.set(-7.2, BORD + auge, 54.9); const u = weich(klemm((k - 0.45) / 0.55)); _v.lerp(_w, u); K.position.copy(_v);
        _k.set(-11, 1.85, 54.9).lerp(_w.set(-11, BORD + auge - 0.09, 54.9), u); K.lookAt(_k); K.fov = 58 + (((s.sicht || 74)) - 58) * u; K.updateProjectionMatrix();
      },
      schritt(t, dt) {
        const w = c.bild.wirkung; w.weich = 0; c.regie.fuell = t < 2.1 || (t > 8.4 && t < 33.8) ? 1.5 : 1; const g = weich(zwischen(M.glut, M.glut + 1.6, t)), a = weich(zwischen(28.2, 29.6, t)), geht = zwischen(M.geht, 33.6, t), da = t < 36.1; J.o.visible = da;
        J.neu(); const x = ORT[0] - geht * 0.5 - zwischen(33.6, 35.5, t) * 0.1, schritt = Math.sin(geht * PI * 2.0) * (geht > 0 && geht < 1 ? 1 : 0), atem = Math.sin(t * 1.9) * 0.008; setze(J.o, x, ORT[1], W);
        const satz = this.saetze.find((q) => t >= q.t && t < q.t + q.d), re = satz ? sprechen(satz.text, zwischen(satz.t + 0.08, satz.t + Math.min(satz.d - 0.25, satz.text.length / 13), t)) : { mund: 0, breit: 0, nick: 0 }, bl = blick(t, 2, 0.4);
        const auf = puls(t, 5.6, 12, 0.6, 1), blickF = weich(zwischen(18.3, 19.2, t)) * (1 - weich(zwischen(20.4, 21, t)));
        J.dreh('rumpf', 0.03 + atem + geht * 0.08, 0.1 * Math.sin(t * 0.4), 0).dreh('kopf', -0.36 * auf + 0.34 * blickF - 0.05 + puls(t, 24.4, 26.4, 0.3, 0.4) * 0.1 + re.nick * 0.09, 0.32 * auf + bl.x * 0.05 + re.nick * 0.03, re.nick * 0.03 - 0.06 * puls(t, 13.2, 18, 1, 1));
        const fuss = (s, k) => [s * 0.13, 0.1 + Math.max(0, -Math.cos(geht * PI * 2) * s) * 0.05 * (geht > 0 && geht < 1 ? 1 : 0), k * 0.26 + 0.02]; J.bein('l', fuss(1, schritt), 1).bein('r', fuss(-1, -schritt), 1);
        // right hand: hangs, takes the radio from the belt, lifts it to the mouth, opens. Then both hands on the axe
        const guertel = weich(zwischen(18.1, 18.8, t)), hoch = weich(zwischen(19.4, 21, t)), auf2 = weich(zwischen(24.2, 24.5, t)), axt = weich(zwischen(26.7, 28, t)), L = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k);
        let H = L([-0.36, -0.22, 0.1], [-0.15, 0.27, 0.31], guertel); H = L(H, [-0.13, 0.42, 0.33], hoch); H = L(H, [-0.38, 0.12, 0.36], auf2); H = L(H, [-0.1, 0.36, 0.42], axt); const w1 = weich(zwischen(30.6, 31.05, t)); H = L(H, [-0.44, 0.08, 0.24], w1);
        let G = L([0.36, -0.22, 0.1], [0.24, 0.04, 0.38], axt); G = L(G, [0.4, -0.12, 0.2 - schritt * 0.16], w1);
        J.arm('r', H, 1, [-0.9, -0.3, -0.2]).arm('l', G, 1, [0.9, -0.3, -0.2]);
        const wut = weich(zwischen(13, 17.5, t)); J.gesicht.zeige({ brauen: 0.5 * auf - 0.4 * wut, zorn: Math.max(0.25, wut), lid: Math.max(puls(t, 21.7, 22.3, 0.2, 0.2), blinzeln(t, 2) * (t > 22.3 ? 0 : 1)), x: bl.x, y: 0.75 * auf - blickF + bl.y * 0.6, mund: re.mund * 0.75, breit: re.breit * 0.7, laecheln: -0.5 * wut });
        J.o.updateMatrixWorld(true); J.hand('r', _v); J.hand('l', _w);
        // the radio: on the belt, in the hand, on the ground
        const f = zwischen(24.42, 24.86, t), h = zwischen(24.86, 25.3, t), huepf = 4 * h * (1 - h) * 0.16; R.visible = da;
        if (t < 18.75) { R.position.set(-0.12, 0.3, 0.235).applyMatrix4(J.teil.rumpf.matrixWorld); R.rotation.set(0.06, W, 0.05); }
        else if (t < 24.42) { R.position.copy(_v).add(_k.set(-0.05, 0.045, 0.0)); R.rotation.set(0.15, W + 1.1 - hoch * 0.4, 0.2 * hoch); this.rx = R.position.clone(); }
        else { const s = this.rx || R.position; R.position.set(s.x + (t - 24.42 > 0 ? -0.12 * Math.min(1, (t - 24.42) * 1.6) : 0), s.y + (BORD + 0.03 - s.y) * f * f + huepf, s.z + 0.05 * Math.min(1, (t - 24.42) * 1.6)); R.rotation.set(-1.45 * Math.min(1, f + h * 0.4), W + 1 + h * 1.4, f * 1.4 * (1 - h)); }
        // the axe: from the back into both hands, blade up; local −z is the head, +y the edge
        A.visible = t > 26.75 && da; if (A.visible) { const D = _k.copy(_v).sub(_w); if (axt < 1) D.lerp(_v.clone().sub(_w).add({ x: 0, y: 0.35, z: 0 }), 1 - axt); D.normalize(); if (w1 > 0) D.lerp(q1V.set(-0.42, 0.8, -0.42), w1).normalize(); q0.setFromUnitVectors(_w.set(0, 0, -1), D); e.set(0, 0, PI + 0.25); q1.setFromEuler(e); A.quaternion.copy(q0).multiply(q1); A.position.copy(_v).addScaledVector(D, 0.12 + 0.0 * axt); A.scale.setScalar(0.6 + 0.4 * weich(zwischen(26.75, 27.1, t))); }
        glut.opacity = 0; glut.opacity = a * (0.95 + Math.sin(t * 23) * 0.05); const heiss = 0.6 + a * 2.4; glut.color.setRGB(1.0 * heiss, (0.16 + 0.34 * a) * heiss, 0.05 * heiss + a * 0.12);
        J.hand('l', _w); A.updateMatrixWorld(true); const kl = _k.set(0, 0.06, -0.62).applyMatrix4(A.matrixWorld), fl = 1 + Math.sin(t * 19) * 0.08 + Math.sin(t * 31) * 0.05, z = da ? 1 : 0;
        SCHEIN.stelle((i) => (i === 0 ? [_v.x, _v.y, _v.z, 0.3 * fl, (t < 28.6 ? 0.22 : 0.75) * g * z] : i === 1 ? [_w.x, _w.y, _w.z, 0.3 * fl, (t < 28.6 ? 0.22 : 0.75) * g * z] : i === 2 ? [kl.x, kl.y, kl.z, 1.1 * fl, 0.5 * a * z] : [kl.x + Math.sin(t * 5 + i) * 0.03, kl.y + 0.12 * (i - 2), kl.z, (0.62 - i * 0.05) * fl, 0.4 * a * z]));
        GF.im.visible = g > 0 && da; if (GF.im.visible) GF.stelle((i) => { const [p, q, o, n] = st[i], u = (t * (0.5 + p * 0.6) + q) % 1, an = (i % 3 ? a : g) * (1 - u), B = i % 3 ? kl : i % 2 ? _v : _w; return [B.x + (o - 0.5) * (0.2 + u * 0.7), B.y + u * (0.7 + n * 0.8) - 0.05, B.z + (p - 0.5) * (0.24 + u * 0.8), t * 5 * n + i, i, t * 3, 0.026 * an * (0.4 + n)]; });
        w.tempo = puls(t, 33.9, 36.2, 0.8, 0.6) * 0.45;
        // the ones who call
        const da2 = t < 20; frau.visible = kind.visible = da2; setze(frau, WAND + 0.85, 58.9, PI / 2 + 0.35, 7.62); setze(kind, WAND + 0.95, 58.1, PI / 2 + 0.5, 7.62); for (const [o, k] of [[frau, 0], [kind, 2]]) { const T = o.children[0].teil; if (T) { T.arm_r.rotation.x = 2.7 + Math.sin(t * 8 + k) * 0.35; T.arm_l.rotation.x = k ? 2.6 + Math.sin(t * 7 + 1) * 0.35 : 0.5; T.rumpf.rotation.z = Math.sin(t * 4 + k) * 0.05; } }
        c.regie.boden = (B) => { if (J.o.visible) B.setze(J.o.position.x, BORD, J.o.position.z, 0.5); if (R.visible && R.position.y < 0.4) B.setze(R.position.x, BORD, R.position.z, 0.12); for (const q of c.gefecht.schlacht.gegner) if (q.k) B.setze(q.k.x, BORD, q.k.z, 0.65); };
      },
    };
  },
};
