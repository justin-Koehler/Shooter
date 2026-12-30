// 03 · Goliath (doku/zwischensequenzen.md). Begins while you play: the ground shakes, you can still walk. A trooper looks back and is swept
// aside by a hand as big as he is; Goliath walks out of the smoke, unfolds its shield, locks, switches on. The picture freezes into a
// drawing with its name, and the fight begins from your own eyes. After a defeat only the last seconds are shown.
import * as THREE from 'three';
import { klemm, puls, weich, zwischen } from './szene.js';
import { F, S, Form } from './brooklynform.js';
import { BORD } from './brooklynplan.js';
import { aegisFigur } from './aegisfigur.js';
import { netz, rauch, steine } from './szenenteile.js';

const M = { halt: 4.6, hand: 6.9, tritt: 8.1, schild: 10.8, sensor: 13.0, bild: 14.4, spiel: 16.3 }, TOR = [47.4, 43.0], ZIEL = [42.6, 38.9], GIER = 2.249, TR = [44.5, 39.4];

export const GOLIATH = {
  id: 'goliath', dauer: 17, marken: M, frei: 'halt', kurz: 13.0, comic: true,
  kamera: [
    { t: 0, d: 6.9, p: [41.4, 0.95, 34.6], q: [41.7, 0.9, 35.1], b: [45.6, 2.3, 40.6], c: [45.8, 2.7, 41], f: 50, hand: 1 },
    { t: 6.9, d: 1.2, p: [41.6, 0.8, 35.2], q: [41.3, 0.8, 34.8], b: [45.4, 2.3, 40.4], c: [45.2, 2.6, 40.6], f: 58, art: 'raus', hand: 1 },
    { t: 8.1, d: 2.7, p: [39.9, 0.5, 34.2], q: [39.3, 0.45, 33.7], b: [46.2, 2.9, 41.8], c: [43.0, 2.7, 38.8], f: 52, hand: 0.6 },
    { t: 10.8, d: 2.2, p: [37.0, 1.5, 35.6], q: [37.5, 1.9, 34.9], b: [42.6, 2.4, 38.7], c: [42.5, 2.6, 38.5], f: 48, hand: 0.5 },
    { t: 13.0, d: 1.4, p: [39.1, 3.3, 34.0], q: [39.4, 3.5, 34.4], b: [42.4, 3.7, 38.4], c: [42.4, 3.75, 38.4], f: 36, g: 27, hand: 0.4 },
    { t: 14.4, d: 2.6, p: [38.4, 0.42, 33.6], q: [38.3, 0.4, 33.5], b: [43.2, 2.5, 38.0], f: 52, art: 'raus' },
  ],
  taten: [
    { t: 0.9, tu: (c) => c.klang.erdstoss(0.4) }, { t: 2.2, tu: (c) => c.klang.erdstoss(0.7) }, { t: 3.4, tu: (c) => c.klang.erdstoss(1) }, { t: 3.7, tu: (c) => { c.klang.explosion(1.2, 0.8); } }, { t: 4.7, tu: (c) => { c.klang.erdstoss(1); if (c.klang.ducke) c.klang.ducke('boss', 3); } },
    { t: 7.05, tu: (c) => { c.klang.faust(false); c.klang.blech(1, true); c.bild.schlag(0.06); } }, { t: 8.7, tu: (c) => c.klang.erdstoss(1) }, { t: 9.75, tu: (c) => c.klang.erdstoss(1) }, { t: 10.6, tu: (c) => c.klang.erdstoss(1) },
    { t: 11.2, tu: (c) => c.klang.luke(3) }, { t: 11.9, tu: (c) => c.klang.blech(1, true) }, { t: 12.4, tu: (c) => c.klang.zischen(3) }, { t: 13.35, tu: (c) => { c.klang.warnung(4); c.riss.pulse(); } },
    { t: 'bild', tu: (c) => { c.bild.schlag(0.08); c.klang.bruellen(6, true); c.klang.erdstoss(1); } },
    { t: 'spiel', immer: true, tu: (c) => { const b = c.gefecht.bosse.find((q) => q.halt); if (b) { b.halt = false; b.vorgestellt = true; b.g.k.x = ZIEL[0]; b.g.k.z = ZIEL[1]; if (c.anzeige.bossAuftritt) c.anzeige.bossAuftritt({ name: 'GOLIATH', titel: 'AEGIS SIEGE PLATFORM 01', kurz: true }); } } },
  ],

  async baue(c) {
    const cc = c, G = aegisFigur('goliath'), T = G.teil, U = aegisFigur('trooper'), V = U.teil; for (const o of [G, U]) { c.gruppe.add(o); o.traverse((x) => { x.frustumCulled = false; }); }
    // the hand behind the shield: three steel fingers and a thumb, as wide as a man
    const f = new Form(); f.k(-0.34, 0.34, -0.34, 0.12, -0.36, 0.36, F('#23272f'), S.lack, '', 0.08); f.k(-0.36, -0.28, -0.3, 0.06, -0.3, 0.3, F('#e8702a'), S.lack);
    const F3 = [-0.25, 0, 0.25].map((z) => { const h = new Form(); h.k(-0.09, 0.11, -0.44, 0, -0.1, 0.1, F('#dfe3e6'), S.lack, '', 0.04); h.zyl(0.01, 0, -0.5, -0.4, 0.08, 0.08, 10, F('#e8702a'), S.metall, 'ou'); h.mit(new THREE.Matrix4().makeRotationZ(0.55).setPosition(0, -0.47, 0), () => h.k(-0.08, 0.09, -0.4, 0, -0.085, 0.085, F('#3a4048'), S.lack, '', 0.04)); const m = netz(cc, h); m.position.set(0.12, -0.3, z); return m; });
    const hand = new THREE.Group(), ballen = netz(cc, f); hand.add(ballen, ...F3); hand.position.set(0, -1.25, 0); T.unterarm_l.add(hand);
    const DU = rauch(c, 64, ['#b59ab8', '#8d76a4', '#75619a', '#c9a9ae'], false, true), GL = rauch(c, 3, ['#ff3a1f', '#ff6a3a'], true), DA = rauch(c, 12, ['#ffffff', '#efe6f4'], false, true), ST = steine(c, 26), _v = new THREE.Vector3(), g = { a: {}, k: {}, gang: 0, tempo: 0, at: 0, az: '' }, tr = { a: {}, k: {}, gang: 0, tempo: 0, at: 0, az: '' };
    GL.L.forEach((m) => { m.renderOrder = 9; });   // the red eye shines through the smoke
    const start = { p: new THREE.Vector3(), q: new THREE.Quaternion(), f: 74, da: false }, zq = new THREE.Quaternion(); let boss = null, figur = null;
    const stoss = (t) => puls(t, 0.85, 1.7, 0.04, 0.7) * 0.4 + puls(t, 2.15, 3.1, 0.04, 0.8) * 0.65 + puls(t, 3.35, 4.6, 0.04, 1) + puls(t, 7.0, 7.7, 0.03, 0.6) + puls(t, 8.68, 9.3, 0.03, 0.5) + puls(t, 9.73, 10.3, 0.03, 0.5) + puls(t, 10.6, 11, 0.03, 0.4) * 0.7 + puls(t, 11.9, 12.3, 0.03, 0.4) * 0.5;
    const weg = [[4.6, 0], [8.1, 0.12], [8.7, 0.34], [9.75, 0.7], [10.6, 1]], ort = (t) => { for (let i = 1; i < weg.length; i++) if (t < weg[i][0]) return weg[i - 1][1] + (weg[i][1] - weg[i - 1][1]) * weich(zwischen(weg[i - 1][0], weg[i][0], t)); return 1; };
    return {
      anfang(t) {
        boss = c.gefecht.bosse.find((b) => b.zustand === 'wartet') || null; if (boss) { boss.halt = true; c.M.bei(() => { boss.halt = false; }); }
        c.gefecht.bild.saeulen.length = 0;   // no beam of light where it is placed: it comes on foot
        start.da = false; if (t > 0) { start.da = true; start.p.copy(c.kamera.position); start.q.copy(c.kamera.quaternion); start.f = c.kamera.fov; }
        g.gang = tr.gang = 0; G.userData.zurueck(); U.userData.zurueck(); T.unterarm_l.add(hand); c.spieler.beben = 0;
      },
      beben: stoss,
      kamera(t, K) {
        if (!start.da) { start.da = true; start.p.copy(K.position); }
        const a = weich(zwischen(M.halt, M.halt + 0.7, t)), e = weich(zwischen(M.spiel, 16.95, t)); if (a < 1 && t < 6) { zq.copy(K.quaternion); _v.copy(K.position); K.position.lerpVectors(start.p, _v, a); K.quaternion.slerpQuaternions(start.q, zq, a); }
        if (e > 0) { _v.copy(K.position); zq.copy(K.quaternion); K.position.lerpVectors(_v, start.p, e); K.quaternion.slerpQuaternions(zq, start.q, e); K.fov += (start.f - K.fov) * e; K.updateProjectionMatrix(); }
      },
      schritt(t, dt) {
        const w = c.bild.wirkung, eis = t >= M.bild && t < M.spiel, tt = eis ? M.bild : t; if (t < M.halt) { start.p.copy(c.kamera.position); start.q.copy(c.kamera.quaternion); start.f = c.kamera.fov; start.da = true; const S = c.spieler, zu = Math.atan2(-(TOR[0] - S.k.x), -(TOR[1] - S.k.z)), ab = Math.atan2(Math.sin(zu - S.gier), Math.cos(zu - S.gier)); if (t > 0.9) S.gier += klemm(ab, -0.4, 0.4) * dt * 0.9;   // a slight pull of the view towards the gate; the mouse always wins
          c.spieler.beben = Math.max(c.spieler.beben || 0, stoss(t) * 0.55); if (boss) figur = finde(boss.g); }
        w.zeichnung = eis ? 1 : t >= M.spiel ? 1 - weich(zwischen(M.spiel, 16.7, t)) : 0; w.tempo = puls(t, 6.95, 7.9, 0.1, 0.5) * 0.5; w.weich = 0; if (figur) figur.visible = false;
        // Goliath: hidden in the smoke, then three heavy steps
        const k = ort(tt), x = TOR[0] + (ZIEL[0] - TOR[0]) * k, z = TOR[1] + (ZIEL[1] - TOR[1]) * k; G.visible = t > 4.7; const geht = tt > 8.0 && tt < 10.6; g.gang = k * 2.5; g.tempo = geht ? 2 : 0; G.position.set(x, BORD, z); G.rotation.y = GIER; G.userData.pose(g, { feuer: 0 }, eis ? 0 : Math.max(dt, 0.001));
        const schwung = weich(zwischen(6.3, 6.95, tt)), durch = zwischen(6.95, 7.35, tt), zurueck = weich(zwischen(7.6, 8.4, tt)), auf = weich(zwischen(10.9, 11.7, tt)), zu = zwischen(11.8, 11.95, tt), faust = Math.max(zurueck, 0);
        // the sweep: the left arm comes out of the smoke, goes far out and back
        if (tt < 8.4) { const q = 1 - zurueck; T.arm_l.rotation.set(-0.95 * schwung * q + 1.5 * durch * q, 0.0, 1.05 * schwung * q); T.unterarm_l.rotation.set(0, 0.5 * schwung * q, 0.35 * q * schwung); T.rumpf.rotation.y = (0.5 * schwung - 0.95 * durch) * q; T.rumpf.rotation.z = -0.3 * schwung * q; }
        else if (tt < 10.9) { const s = geht ? Math.sin(g.gang * 6.28) * 0.12 : 0; T.arm_l.rotation.set(0.12, 0, 0.1 + s); T.unterarm_l.rotation.set(0, 0, 0.35); }
        hand.visible = tt < 11.3; F3.forEach((m, i) => { m.rotation.z = 0.25 + 1.3 * faust; m.rotation.x = (i - 1) * 0.22 * (1 - faust); });
        // shield: folded small on the forearm, slides open, snaps shut in front of it
        const sch = T.schild; sch.visible = tt > 10.4; if (sch.visible) { sch.scale.set(1, 0.25 + 0.75 * auf, 0.45 + 0.55 * weich(zwischen(11.4, 11.85, tt))); if (tt < 14.4 || eis || t > M.bild) { const h = weich(zwischen(10.8, 11.8, tt)); T.arm_l.rotation.set(0.35 * h, 0, 0.1 + 0.8 * h - 0.06 * puls(tt, 11.9, 12.3, 0.03, 0.3)); T.unterarm_l.rotation.set(0, 0.4 * h, -0.35 * h); } }
        const kl = puls(tt, 12.2, 14.2, 0.25, 0.5) * 0.8; T.klappe_l.rotation.x = kl; T.klappe_r.rotation.x = -kl; T.kopf.rotation.z = -0.35 * (1 - weich(zwischen(12.9, 13.4, tt))) + 0.05; T.kopf.rotation.y = Math.sin(zwischen(13.4, 14.2, tt) * 6.28) * 0.12;
        // sensor
        const an = tt < 5 ? 0 : tt < 13.3 ? 0.25 : 0.4 + 0.6 * (Math.sin(tt * 60) > -0.4 || tt > 13.6 ? 1 : 0); G.updateMatrixWorld(true); _v.set(0.52, 0.09, 0).applyMatrix4(T.kopf.matrixWorld); GL.stelle((i) => [_v.x - 0.1, _v.y, _v.z - 0.1, [0.55, 1.1, 0.24][i] * (0.5 + an * 0.7), t > 5 ? an * [0.4, 0.16, 0.7][i] : 0]);
        // the trooper
        const flug = Math.max(0, tt - 7.02); U.visible = flug < 1.6 && t < 12; const um = weich(zwischen(4.7, 5.4, tt)); tr.gang = Math.min(1, zwischen(0, 2.4, tt)) * 3; tr.tempo = tt < 2.4 ? 2.4 : 0; U.position.set(TR[0] - (1 - zwischen(0, 2.4, tt)) * 1.2 - flug * 6.5, BORD + flug * 3.4 - flug * flug * 4.2, TR[1] - (1 - zwischen(0, 2.4, tt)) * 2.2 + flug * 1.4); U.position.y = Math.max(BORD, U.position.y);
        U.rotation.set(flug * 5, 1.9 + um * 1.5, flug * 4); U.userData.pose(tr, { feuer: 0 }, Math.max(dt, 0.001)); if (V.kopf) V.kopf.rotation.y = 0.8 * puls(tt, 4.5, 5.6, 0.3, 0.5) ; if (V.rumpf) V.rumpf.rotation.z -= 0.25 * puls(tt, 5.8, 7, 0.4, 0.1);
        // smoke out of the gate, dust at every step, steam where it locks
        // (three layers: in the gate behind it, round it, and a curtain in front that it walks through)
        const q0 = weich(zwischen(2.6, 4.9, tt)), weicht = weich(zwischen(8.3, 11.4, tt)); DU.stelle((i) => { const u = (i * 0.7549) % 1, a = i * 2.4, L = i % 3, s = Math.sin(tt * 0.45 + i) * 0.3, vor = [0.5, -0.9, -1.9][L], seit = ((i * 0.5698) % 1 - 0.5) * (L === 2 ? 5.4 : 6), hoch = u * 5.4 * q0, riss = L > 0 && seit < 0.6 && u < 0.85 ? schwung : 0; return [TOR[0] + 0.7 + seit * (0.45 + 0.55 * q0) + vor * 0.7 + s + weicht * Math.sign(seit) * 1.6 - riss * (1.2 + durch * 1.6), 0.6 + hoch + weicht * 0.8, TOR[1] + 0.7 + vor + Math.cos(a) * 0.3, (2.7 + u * 1.5) * (0.35 + 0.65 * q0) + weicht * 1.4, q0 * (L === 2 ? 0.86 : 0.97) * (1 - weicht * (L === 2 ? 0.93 : 0.6)) * (1 - riss * 0.85)]; });
        const st = [8.7, 9.75, 10.6].filter((s) => tt >= s).pop() || -9, su = tt - st; DA.stelle((i) => { if (tt > 12.1) { const u = klemm((tt - 12.2 - (i % 3) * 0.1) / 1.3), s = i % 2 ? 1 : -1; if (u <= 0 || u >= 1) return [0, 0, 0, 1, 0]; const n = _v.set(-0.1 + (i % 4) * 0.12, 1.5 + (i % 3) * 0.2, s * (1.0 + u * 1.9)).applyMatrix4(T.rumpf.matrixWorld); return [n.x, n.y + u * 0.6, n.z, 0.4 + u * 1.5, (1 - u) * 0.7]; } const a = i / 12 * 6.28, u = klemm(su / 0.9); return [x + Math.cos(a) * (0.6 + u * 2.2), 0.25 + u * 0.4, z + Math.sin(a) * (0.6 + u * 2.2), 0.7 + u * 1.4, su < 0.9 ? (1 - u) * 0.6 : 0]; });
        ST.stelle((i) => { const b = i % 2 ? 3.4 : 2.2, u = tt - b - (i % 5) * 0.05, wi = i * 2.1; if (u < 0 || u > 2.4 || tt > 9) return [0, -5, 0, 0, 0, 0, 0.01]; const y = 4.6 - 4.9 * u * u; return [TOR[0] - 2.8 + (i * 0.37 % 1) * 6 + Math.cos(wi) * u, Math.max(0.22, y), 43.5 - u * (0.6 + i % 3 * 0.5), u * 5 + i, i, u * 3, 0.12 + (i % 4) * 0.06]; });
        c.regie.boden = (B) => { if (G.visible) B.setze(G.position.x, BORD, G.position.z, 2.1); if (U.visible) B.setze(U.position.x, BORD, U.position.z, 0.6, U.position.y - BORD); };
      },
      ende() { if (figur) figur.visible = true; figur = null; },
      male(t, comic) {
        if (t < M.bild || t > 16.75) return; const x = comic.x, W = comic.c.width, H = comic.c.height, a = weich(zwischen(M.bild, M.bild + 0.14, t)), e = weich(zwischen(M.spiel, 16.7, t)), h = H * 0.055 * a, r = (o) => { const m = h * (1 + o) - e * H * 0.12, s = H * 0.02; return [[m + s, m], [W - m, m + s * 0.6], [W - m - s * 0.7, H - m], [m, H - m - s]]; };
        // the comic frame closes round the frozen picture; at the end the eye goes through it
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.save(); x.beginPath(); x.rect(0, 0, W, H); const P = r(0); x.moveTo(...P[3]); for (const p of [P[2], P[1], P[0]]) x.lineTo(...p); x.closePath(); x.fillStyle = '#f3e8d0'; x.fill('evenodd'); x.lineWidth = H * 0.012; x.strokeStyle = '#171130'; x.lineJoin = 'round'; x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.closePath(); x.stroke(); x.restore();
        const k = weich(zwischen(M.bild + 0.12, M.bild + 0.34, t)), aus = 1 - e; if (k <= 0 || aus <= 0) return; const g1 = H * 0.2, X = W * 0.085 - (1 - k) * W * 0.5, Y = H * 0.75; x.save(); x.globalAlpha = aus; x.transform(1, -0.045, -0.16, 1, X + Y * 0.16, 0);
        x.font = `italic 900 ${g1}px "Barlow Condensed", sans-serif`; const b = x.measureText('GOLIATH').width; x.fillStyle = 'rgba(91,42,140,0.85)'; x.fillRect(H * 0.012 - H * 0.03, Y - g1 * 0.68, b + H * 0.07, g1 * 0.98); x.fillStyle = '#ff5a4a'; x.fillRect(-H * 0.03, Y - g1 * 0.72, b + H * 0.07, g1 * 0.98); x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = H * 0.018; x.strokeStyle = '#171130'; x.strokeText('GOLIATH', 0, Y - g1 * 0.2); x.fillStyle = '#fffaf0'; x.fillText('GOLIATH', 0, Y - g1 * 0.2);
        const k2 = weich(zwischen(M.bild + 0.3, M.bild + 0.5, t)); x.globalAlpha = aus * k2; x.font = `italic 700 ${H * 0.04}px "Barlow Condensed", sans-serif`; const b2 = x.measureText('AEGIS SIEGE PLATFORM 01').width; x.fillStyle = '#171130'; x.fillRect(H * 0.02, Y + g1 * 0.3, b2 + H * 0.05, H * 0.058); x.fillStyle = '#ffc857'; x.fillText('AEGIS SIEGE PLATFORM 01', H * 0.045, Y + g1 * 0.3 + H * 0.031); x.restore();
      },
    };
    function finde(q) { const b = c.gefecht.bild.bilder.get(q.nr); return b ? b.o : null; }
  },
};
