// 03 · Goliath (doku/zwischensequenzen.md, second version after Justin's plan). It begins while you play: the music falls silent, pebbles
// tremble. The eye sinks to the asphalt; a foot comes down beside a trooper; the camera climbs up the machine; the visor lights and
// finds you. The picture freezes into red and black with its name, then the fist hits the ground and you are back in your own eyes.
// After a defeat only the visor, the picture and the fist are shown.
import * as THREE from 'three';
import { klemm, puls, weich, zwischen } from './szene.js';
import { BORD } from './brooklynplan.js';
import { aegisFigur } from './aegisfigur.js';
import { beton, einschlag, rauch, steine, strahlen, voegel } from './szenenteile.js';
import { zufall as rng } from './zufall.js';

const M = { halt: 1.4, fuss: 4.0, hoch: 5.6, sensor: 8.2, bild: 10.2, los: 12.2, faust: 12.72, spiel: 12.95 }, TOR = [47.4, 43.0], ZIEL = [42.6, 38.9], GIER = 1.8, VOR = [Math.cos(GIER), -Math.sin(GIER)], TR = [44.95, 37.5], FUSS = [43.4, 38.55];
const THUMP = [[0.45, 0.35], [1.5, 0.55], [2.6, 0.8], [M.fuss, 1.5], [5.15, 0.7], [M.faust, 1.9]];

// the red and black drawing behind the frozen machine: rays, printed dots, ink
function plakat() {
  const c = document.createElement('canvas'), W = c.width = 1536, H = c.height = 864, x = c.getContext('2d'), r = rng(4), mx = W * 0.56, my = H * 0.4;
  const v = x.createRadialGradient(mx, my, 40, mx, my, W * 0.62); v.addColorStop(0, '#ff3a22'); v.addColorStop(0.45, '#c8121a'); v.addColorStop(1, '#4a0512'); x.fillStyle = v; x.fillRect(0, 0, W, H);
  x.fillStyle = '#0c0410'; for (let i = 0; i < 46; i++) { const a = (i + r() * 0.7) / 46 * 6.283, b = 0.02 + r() * 0.055, d = 170 + r() * 210, R = 1400; x.beginPath(); x.moveTo(mx + Math.cos(a) * d, my + Math.sin(a) * d * 0.9); x.lineTo(mx + Math.cos(a - b) * R, my + Math.sin(a - b) * R); x.lineTo(mx + Math.cos(a + b) * R, my + Math.sin(a + b) * R); x.fill(); }
  for (let j = 0; j < H; j += 15) for (let i = 0; i < W; i += 15) { const X = i + (j / 15 % 2) * 7.5, d = Math.hypot(X - mx, j - my) / 620, R = klemm(d - 0.25) * 8.2; if (R > 0.6) { x.beginPath(); x.arc(X, j, R, 0, 6.3); x.fill(); } }
  for (let i = 0; i < 70; i++) { const a = r() * 6.283, d = 330 + r() * 480, s = 3 + r() * r() * 26; x.fillStyle = r() < 0.7 ? '#0c0410' : '#ff5a3a'; x.beginPath(); x.ellipse(mx + Math.cos(a) * d, my + Math.sin(a) * d * 0.7, s * 1.9, s * 0.6, a, 0, 6.3); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export const GOLIATH = {
  id: 'goliath', dauer: 13.9, marken: M, frei: 'halt', kurz: 'sensor', comic: true,
  kamera: [
    { t: 0, d: 3.55, p: [43.5, BORD + 0.2, 34.2], q: [43.3, BORD + 0.17, 34.7], b: [44.9, 1.15, 38.6], c: [44.6, 1.05, 38.6], f: 56, g: 52, hand: 0.4 },
    { t: 3.55, d: 2.05, p: [42.75, BORD + 0.16, 34.95], q: [42.55, BORD + 0.2, 34.6], b: [43.9, 0.95, 38.4], c: [43.6, 1.25, 38.6], f: 58, art: 'raus', hand: 0.5 },
    { t: 5.6, d: 2.6, p: [42.3, 0.4, 35.3], q: [41.75, 2.9, 33.7], b: [43.3, 0.7, 38.6], c: [43.0, 3.75, 38.7], f: 48, g: 42, hand: 0.4 },
    { t: 8.2, d: 2.0, p: [43.3, 3.35, 34.9], q: [42.3, 3.55, 35.2], b: [42.45, 4.5, 38.3], c: [42.4, 4.5, 38.2], f: 32, g: 25, art: 'raus', hand: 0.4 },
    { t: 10.2, d: 3.7, p: [41.7, 0.42, 31.0], q: [41.75, 0.38, 31.2], b: [43.9, 3.1, 38.2], f: 61, art: 'raus' },
  ],
  taten: [
    { t: 0, tu: (c) => { if (c.musik.schnitt) c.musik.schnitt(M.spiel); if (c.klang.ducke) c.klang.ducke('boss', 3); } },
    { t: 0.45, tu: (c) => c.klang.erdstoss(0.4) }, { t: 1.5, tu: (c) => c.klang.erdstoss(0.6) }, { t: 1.55, tu: (c) => { c.klang.explosion(8, 0.6); c.klang.klirr(0.5); } }, { t: 2.6, tu: (c) => c.klang.erdstoss(0.9) }, { t: 2.65, tu: (c) => c.klang.klirr(0.25) },
    { t: 'fuss', tu: (c) => { c.klang.erdstoss(1); c.klang.explosion(3, 0.9); c.klang.blech(2, true); c.bild.schlag(0.05); } }, { t: 5.15, tu: (c) => c.klang.erdstoss(1) },
    { t: 5.9, tu: (c) => c.klang.luke(3) }, { t: 6.5, tu: (c) => c.klang.zischen(4) }, { t: 7.15, tu: (c) => { c.klang.luke(2); c.klang.zischen(2); } },
    { t: 8.75, tu: (c) => c.klang.warnung(3) }, { t: 9.3, tu: (c) => { c.klang.luke(1); } }, { t: 9.62, tu: (c) => { c.klang.warnung(1); c.riss.pulse(); } },
    { t: 'bild', tu: (c) => { c.bild.schlag(0.07); c.klang.bruellen(6, true); c.klang.faust(true); } },
    { t: 'los', tu: (c) => c.klang.schwung(true) }, { t: 'faust', tu: (c) => { c.klang.erdstoss(1); c.klang.explosion(2, 1.2); c.klang.faust(true); c.bild.schlag(0.05); } },
    { t: 'spiel', immer: true, tu: (c) => { const b = c.gefecht.bosse.find((q) => q.halt); if (b) { b.halt = false; b.vorgestellt = true; b.g.k.x = ZIEL[0]; b.g.k.z = ZIEL[1]; } } },
  ],

  async baue(c) {
    const G = aegisFigur('goliath'), T = G.teil, U = aegisFigur('trooper'), V = U.teil; for (const o of [G, U]) { c.gruppe.add(o); o.traverse((x) => { x.frustumCulled = false; }); }
    T.kopf_licht.updateMatrixWorld(true); const LICHT = (() => { const b = new THREE.Box3(); T.kopf_licht.traverse((m) => { if (m.isMesh) { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox); } }); return b.getCenter(new THREE.Vector3()); })();   // middle of the visor
    const TEILE = [T.schild_a, T.schild_b].map((o) => [o, o.position.clone()]);   // the two halves of the shield
    // smoke in layers: 0 creeps over the ground, 1 stands in the gate, 2 thin veils that drift up and away, 3 dark torn pieces
    const DU = rauch(c, 84, ['#f4dcc8', '#b09ac2', '#9079ac', '#e2cedb', '#d3b6c0', '#54437a'], false, true), GL = rauch(c, 3, ['#ff3a1f', '#ff6a3a'], true), DA = rauch(c, 30, ['#fff4ea', '#e6d6de', '#f6e2d2', '#cbbcd2'], false, true), DF = rauch(c, 12, ['#ffffff', '#efe6f4'], false, true);
    const ST = steine(c, 60), BE = beton(c, 34), VO = voegel(c, 16), KF = einschlag(c, 1.0, 3), KH = einschlag(c, 1.7, 8), _v = new THREE.Vector3(), _w = new THREE.Vector3(), r = rng(12), z = (n) => Array.from({ length: n }, () => [r(), r(), r(), r(), r()]), zd = z(84), zs = z(60), zb = z(34), zv = z(16);
    const sonne = c.himmel.sonne ? c.himmel.sonne.position.clone().sub(c.himmel.sonne.target ? c.himmel.sonne.target.position : _v.set(0, 0, 0)).normalize().toArray() : [0.77, 0.42, -0.48], SR = strahlen(c, 7, '#ffcf8a', sonne);
    KF.position.set(FUSS[0], BORD, FUSS[1]); const HIEB = [ZIEL[0] + VOR[0] * 2.5 + 0.9, ZIEL[1] + VOR[1] * 2.5]; KH.position.set(HIEB[0], BORD, HIEB[1]);
    // glints on the panes over the gate: they jump when the ground does
    const SCH = [[45.3, 6.75], [47.7, 6.75], [38.3, 6.75], [40.7, 6.75]].flatMap(([x, y]) => [0, 1].map((i) => { const g = new THREE.PlaneGeometry(0.16 + i * 0.1, 1.5); g.applyMatrix4(new THREE.Matrix4().makeRotationZ(0.35)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#fff2d8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.userData.o = [x - 0.2 + i * 0.35, y]; m.position.set(x, y, 43.86); m.visible = false; c.gruppe.add(m); return m; }));
    const grund = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: plakat(), toneMapped: false, fog: false })), diele = new THREE.Mesh(new THREE.PlaneGeometry(40, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#150410', toneMapped: false, fog: false })); diele.position.set(42, BORD - 0.02, 36.5); c.gruppe.add(grund, diele); grund.frustumCulled = false;
    const figg = () => ({ nr: 1, a: { h: 1.85, r: 0.5 }, k: { x: 0, y: 0, z: 0, boden: true }, vx: 0, vz: 0, gang: 0, tempo: 0, at: 0, az: '' }), g = figg(), tr = figg();
    GL.L.forEach((m) => { m.renderOrder = 9; });   // the red eye shines through the smoke
    const start = { p: new THREE.Vector3(), q: new THREE.Quaternion(), f: 74, da: false }, zq = new THREE.Quaternion(); let boss = null, figur = null, welt = [], weg = false;
    const stoss = (t) => THUMP.reduce((s, [a, k]) => s + puls(t, a, a + 0.75 + k * 0.25, 0.03, 0.6 + k * 0.2) * k, 0) * 0.75;
    // the world steps back while the picture is a poster
    const leer = (an) => { if (an === weg) return; weg = an; if (an) { welt = c.scene.children.filter((o) => { let l = false; o.traverse((q) => { l = l || q.isLight || q.isCamera; }); return o !== c.gruppe && !l && o.visible; }); } for (const o of welt) o.visible = !an; if (!an) welt = []; };
    return {
      anfang(t) {
        boss = c.gefecht.bosse.find((b) => b.zustand === 'wartet') || null; if (boss) { boss.halt = true; c.M.bei(() => { boss.halt = false; }); }
        c.gefecht.bild.saeulen.length = 0;   // no beam of light where it is placed: it comes on foot
        start.da = false; if (t > 0) { start.da = true; start.p.copy(c.kamera.position); start.q.copy(c.kamera.quaternion); start.f = c.kamera.fov; }
        g.gang = tr.gang = 0; G.userData.zurueck(); U.userData.zurueck(); for (const [o, q] of TEILE) o.position.copy(q); T.schild.visible = true; c.spieler.beben = 0;
      },
      beben: stoss,
      kamera(t, K) {
        if (!start.da) { start.da = true; start.p.copy(K.position); }
        // down from your eyes to the asphalt, and at the end the way back
        const a = weich(zwischen(M.halt, M.halt + 0.75, t)), e = weich(zwischen(M.spiel, 13.8, t)); if (a < 1 && t < 4) { zq.copy(K.quaternion); _v.copy(K.position); K.position.lerpVectors(start.p, _v, a); K.quaternion.slerpQuaternions(start.q, zq, a); }
        if (e > 0) { _v.copy(K.position); zq.copy(K.quaternion); K.position.lerpVectors(_v, start.p, e); K.quaternion.slerpQuaternions(zq, start.q, e); K.fov += (start.f - K.fov) * e; K.updateProjectionMatrix(); }
        if (weg) { K.getWorldDirection(_w); const D = 11.5, h = 2 * D * Math.tan(K.fov * Math.PI / 360) * 1.12; grund.position.copy(K.position).addScaledVector(_w, D); grund.quaternion.copy(K.quaternion); grund.scale.set(h * Math.max(1.78, K.aspect), h, 1); }
      },
      schritt(t, dt) {
        const w = c.bild.wirkung, eis = t >= M.bild && t < M.los, tt = eis ? M.bild : t, bu = stoss(tt); leer(eis); grund.visible = diele.visible = eis;
        if (t < M.halt) { start.p.copy(c.kamera.position); start.q.copy(c.kamera.quaternion); start.f = c.kamera.fov; start.da = true; const S = c.spieler, zu = Math.atan2(-(TOR[0] - S.k.x), -(TOR[1] - S.k.z)), ab = Math.atan2(Math.sin(zu - S.gier), Math.cos(zu - S.gier)); if (t > 0.4) S.gier += klemm(ab, -0.4, 0.4) * dt * 1.4;   // a slight pull of the view towards the gate; the mouse always wins
          c.spieler.beben = Math.max(c.spieler.beben || 0, stoss(t) * 0.5); if (boss) figur = finde(boss.g); }
        w.zeichnung = eis ? 1 : t >= M.los ? 1 - weich(zwischen(M.los, M.los + 0.35, t)) : 0; w.tempo = puls(t, M.fuss, 4.7, 0.05, 0.5) * 0.4 + puls(t, M.los, 13.1, 0.1, 0.3) * 0.7; w.weich = 0; if (figur) figur.visible = false;
        // Goliath: a shape in the smoke, one great step out of it, the other foot follows
        const kommt = weich(zwischen(3.35, M.fuss, tt)), nach = weich(zwischen(4.65, 5.15, tt)), x = ZIEL[0] - VOR[0] * (1.9 * (1 - kommt) + 1.0 * (1 - nach) * kommt * 0.35) + 1.1 * (1 - kommt), zz = ZIEL[1] - VOR[1] * (1.9 * (1 - kommt) + 0.35 * (1 - nach) * kommt); G.visible = t > 3.2; g.tempo = 0; G.position.set(x, BORD, zz); G.rotation.y = GIER; G.userData.pose(g, { feuer: 0 }, eis ? 0 : Math.max(dt, 0.001));
        const auf = weich(zwischen(3.0, 3.75, tt)), ab = zwischen(3.84, M.fuss, tt), heb = auf * (1 - ab * ab), links = puls(tt, 4.55, 5.16, 0.3, 0.12), schlag = weich(zwischen(M.los, 12.52, tt)), runter = klemm(zwischen(12.52, M.faust, tt)) ** 2, hock = 0.16 * puls(tt, M.fuss, 5.0, 0.1, 0.7) + 0.13 * puls(tt, 5.9, 7.2, 0.5, 0.5) + 0.62 * runter;
        T.becken.position.y = 2.19 - hock * 0.62; T.bein_r.rotation.z = heb * 1.15 + hock * 1.05; T.schenkel_r.rotation.z = -heb * 0.75 - hock * 1.75; T.bein_l.rotation.z = -0.22 * (1 - nach) * kommt + links * 0.5 + hock * 1.05; T.schenkel_l.rotation.z = -links * 0.9 - hock * 1.75; for (const n of ['l', 'r']) T['fuss_' + n].rotation.z = -(T['bein_' + n].rotation.z + T['schenkel_' + n].rotation.z);
        T.rumpf.rotation.set(0, 0, -0.42 * runter - 0.1 * links + 0.03 * Math.sin(tt * 1.6) + 0.1 * schlag * (1 - runter));
        // hydraulics: the ram slides out and back, the forearm turns; before the picture the fist goes up, afterwards into the ground
        const kolben = puls(tt, 6.0, 7.5, 0.45, 0.55), droht = weich(zwischen(9.75, 10.15, tt)); T.ramme.position.x = 1.32 + 0.7 * kolben + 0.25 * droht + 0.45 * runter; const hinten = weich(zwischen(3.0, 3.6, tt)) * (1 - weich(zwischen(5.2, 6.0, tt))); T.arm_r.rotation.set(-0.12 * droht - 0.18 * hinten, 0, 0.15 - 0.85 * hinten + 0.12 * kolben + 0.6 * droht + 0.35 * schlag * (1 - runter) - 0.45 * runter); T.unterarm_r.rotation.set(0, 0, -1.05 + 0.25 * kolben + 1.0 * droht + 0.45 * schlag * (1 - runter) - 1.0 * runter);
        const sch = T.schild, sa = weich(zwischen(6.3, 7.4, tt)); sch.visible = tt > 6.2; sch.scale.set(1, 0.35 + 0.65 * sa, 1); { const k = weich(zwischen(6.9, 7.5, tt)); for (const [o, q] of TEILE) o.position.z = q.z * (0.12 + 0.88 * k); } T.arm_l.rotation.set(0.2 * sa, 0, 0.1 + 0.42 * sa); T.unterarm_l.rotation.set(0, 0.25 * sa, -0.42 * sa);
        const kl = weich(zwischen(7.05, 7.5, tt)) * (1 - 0.55 * weich(zwischen(9.8, 10.1, tt))); T.klappe_l.rotation.x = kl * 1.5; T.klappe_r.rotation.x = -kl * 1.5; if (G.userData.kernMat) G.userData.kernMat.color.setRGB(0.5 + 2.4 * kl, 0.18 + 0.5 * kl, 0.03 + 0.07 * kl);
        // the visor: dark, a flicker, on; then the head finds the player in two hard moves
        const an = tt < 8.7 ? 0 : tt < 9.15 ? (Math.sin(tt * 71) > 0.1 ? 0.8 : 0.05) : 1, d1 = weich(zwischen(9.25, 9.42, tt)), d2 = weich(zwischen(9.55, 9.7, tt)); T.kopf_licht.visible = an > 0.1; T.kopf.rotation.set(0, 0.62 - 0.4 * d1 - 0.37 * d2, -0.3 + 0.12 * d1 + 0.1 * d2 - 0.25 * runter);
        G.updateMatrixWorld(true); _v.copy(LICHT).applyMatrix4(T.kopf_licht.matrixWorld); GL.stelle((i) => [_v.x + VOR[0] * 0.12, _v.y, _v.z + VOR[1] * 0.12, [0.95, 1.9, 0.6][i], an * [0.5, 0.22, 0.5][i], [0.3, 0.32, 0.22][i], -0.05]);
        // the trooper: walks past, stops, looks back; the foot lands beside him and the blast takes him away
        const flug = Math.max(0, tt - M.fuss - 0.03), geht = zwischen(0, 2.2, tt); U.visible = tt < 7 && !eis; tr.gang = geht * 3; tr.tempo = tt < 2.2 ? 2.2 : 0; const fy = Math.max(0, flug * 4.4 - flug * flug * 5.4), liegt = klemm(flug / 0.8); U.position.set(TR[0] - (1 - geht) * 1.0 + Math.min(flug, 0.95) * 3.6, BORD + fy, TR[1] + (1 - geht) * 2.4 - Math.min(flug, 0.95) * 0.5);
        U.rotation.set(0, 1.75 + weich(zwischen(2.6, 3.1, tt)) * 1.3 + liegt * 1.2, 0, 'YXZ'); U.userData.pose(tr, { feuer: 0 }, Math.max(dt, 0.001)); if (flug > 0) { U.rotation.z = liegt * 1.45; U.rotation.x = Math.sin(liegt * 3) * 0.5; if (liegt >= 1) U.position.y = BORD + 0.28; } if (V.kopf) V.kopf.rotation.set(0, 0.9 * puls(tt, 2.3, 3.4, 0.2, 0.3), 0.55 * weich(zwischen(3.1, 3.5, tt)) * (1 - liegt)); if (V.rumpf) V.rumpf.rotation.z += 0.3 * weich(zwischen(3.2, 3.6, tt)) * (1 - liegt);
        // the gate breaks at 1.55: layers of smoke
        const q0 = weich(zwischen(1.55, 3.4, tt)), alt = Math.max(0, tt - 1.55), duenn = 1 - 0.72 * weich(zwischen(4.6, 8.4, tt)), wind = alt * 0.22; DU.stelle((i) => {
          if (eis || q0 <= 0) return [0, 0, 0, 1, 0]; const [a, b, d, f, h] = zd[i], L = [0, 1, 1, 2, 1, 3][i % 6], u = (a + alt * [0.05, 0.07, 0.07, 0.12][L]) % 1, rand = Math.min(1, u * 5) * Math.min(1, (1 - u) * 3), S = b - 0.5;
          if (L === 0) return [TOR[0] - 0.6 + S * 10 * q0 - u * 1.5, BORD + 0.22 + f * 0.35, TOR[1] + 0.2 - u * 5.5 * q0, (2.0 + d * 3.4) * (0.5 + u), 0.62 * q0 * rand * duenn, 0.3 + h * 0.14, S * 0.15];
          if (L === 1) { const teilt = weich(zwischen(3.3, 4.2, tt)) * d; return [TOR[0] - 1.4 * d * q0 + S * (4.2 + 2.6 * d) * (0.5 + 0.5 * q0) + wind * 0.5 + teilt * Math.sign(S) * 1.8, 0.8 + u * 5.2 * q0 * (1 - 0.35 * d), TOR[1] + 0.7 - d * 2.9 * q0, (1.8 + f * f * 4.0) * (0.45 + 0.55 * q0), 0.97 * Math.min(1, q0 * 1.6) * rand * duenn * (1 - 0.8 * teilt), 0.78 + h * 0.35]; }
          if (L === 2) return [TOR[0] + S * 6 + u * 2.4 + wind, 3.0 + u * 5.5, TOR[1] - 0.2 - d * 2.4, 3.2 + f * 4.2, 0.42 * q0 * rand * duenn, 0.55 + h * 0.3];
          return [TOR[0] + 0.2 + S * 5 + wind * 0.8, 0.9 + u * 6.4, TOR[1] + 0.4 - d * 1.8, 0.5 + f * 1.3, 0.8 * q0 * rand * duenn, 0.7 + h * 0.5]; });
        SR.stelle(c.kamera, (i) => { const [a, b, d, f, h] = zd[i * 3 + 1]; return [TOR[0] - 3.2 + i * 0.95 + a * 0.5, 2.6 + b * 1.6, TOR[1] - 1.2 - d * 1.6, 7 + f * 3, 0.35 + h * 0.8, eis ? 0 : q0 * (0.35 + 0.65 * duenn) * (0.13 + 0.09 * Math.sin(tt * 0.7 + i * 2))]; });
        // blast: a flat wave of dust runs out from the foot and from the fist; steam from the cooling
        const wf = tt >= M.faust - 0.01 ? [tt - M.faust, HIEB[0], HIEB[1], 1.5] : [tt - M.fuss, FUSS[0], FUSS[1], 1]; DA.stelle((i) => { const [a, b, d, f] = zd[i], s = wf[0]; if (s < 0 || s > 2.4 || eis) return [0, 0, 0, 1, 0]; const o = i / 30 * 6.283 + a * 0.3, v = 1 - Math.exp(-s * (3 + b * 2)), R = (0.5 + v * (3.2 + d * 2.6)) * wf[3], ho = i % 3 === 0 ? 1.1 : 0.42; const nah = klemm((Math.hypot(wf[1] + Math.cos(o) * R - c.kamera.position.x, wf[2] + Math.sin(o) * R - c.kamera.position.z) - 1.6) / 2.2); return [wf[1] + Math.cos(o) * R, BORD + 0.2 + (i % 3 === 0 ? v * 1.0 : 0.15) + s * 0.12, wf[2] + Math.sin(o) * R, (0.7 + v * (1.6 + f * 1.6)) * wf[3], klemm(1.1 - s / 1.7) * nah * (i % 3 === 0 ? 0.32 : 0.58), ho, Math.sin(o) * 0.1]; });
        DF.stelle((i) => { const u = klemm((tt - 7.15 - (i % 4) * 0.12) / 1.5), s = i % 2 ? 1 : -1; if (u <= 0 || u >= 1 || eis) return [0, 0, 0, 1, 0]; const n = _w.set(-0.7 + (i % 3) * 0.25, 2.1 + u * 1.2, s * (0.7 + u * 1.5)).applyMatrix4(T.rumpf.matrixWorld); return [n.x, n.y, n.z, 0.45 + u * 1.7, (1 - u) * 0.75]; });
        // pebbles: each beat of the ground makes them jump, in between they tremble
        ST.im.visible = !eis; const puck = THUMP.filter((q) => tt >= q[0]).pop(), ps = puck ? tt - puck[0] : 9, pk = puck ? puck[1] : 0; ST.stelle((i) => { const [a, b, d, f, h] = zs[i], v0 = pk * (0.5 + f * 1.3), y = Math.max(0, v0 * ps - 4.9 * ps * ps), zit = klemm(bu * 0.4 + 0.25 * zwischen(0.3, 3, tt)) * 0.008, s = 0.02 + h * h * 0.075; return [41.2 + a * 5 + Math.sin(tt * 57 + i) * zit, BORD + s * 0.4 + y + Math.abs(Math.sin(tt * 43 + i * 2)) * zit, 35.1 + b * b * 4.4 + Math.cos(tt * 61 + i) * zit, y * 9 + i, i * 2, y * 7, s]; });
        // concrete: thrown out of the gate, falling slowly from the arch, lying about; under the fist it flies again
        BE.im.visible = !eis; BE.stelle((i) => { const [a, b, d, f, h] = zb[i], s = 0.12 + h * h * 0.42; if (tt >= M.faust && i < 14) { const u = tt - M.faust, o = i * 0.449 * 1.0 + a, v = 2 + b * 3; return [HIEB[0] + Math.cos(o) * (0.6 + u * v), Math.max(BORD + s * 0.3, BORD + (3 + d * 3.4) * u - 5.5 * u * u), HIEB[1] + Math.sin(o) * (0.6 + u * v), u * 6 * f + i, i, u * 5, s * 0.8]; }
          if (i < 16) { const u = Math.max(0, tt - 1.6 - b * 0.2), v = 1.4 + d * 3, T1 = 0.75 + f * 0.4, q = Math.min(u, T1); return u <= 0 ? [0, -5, 0, 0, 0, 0, 0.01] : [TOR[0] + (a - 0.5) * 3.2 + (a - 0.55) * q * 5, Math.max(BORD + s * 0.28, 1 + f * 1.4 + (5.5 * T1 * 0.5) * q - 5.5 * q * q), TOR[1] - 0.2 - q * v, q * 4 * f + i, i * 2, q * 3, s]; }
          const u = tt - 1.7 - a * 5.6, y = 5.2 + b * 1.2 - 1.55 * Math.max(0, u) ** 2; return u < 0 ? [0, -5, 0, 0, 0, 0, 0.01] : [TOR[0] - 2.4 + f * 5 + u * 0.15, Math.max(BORD + s * 0.2, y), TOR[1] - 0.5 - d * 1.5 - u * 0.2, y > 0.3 ? u * 1.4 + i : i, i, y > 0.3 ? u * 0.9 : i, s * 0.62]; });
        KF.userData.auf(eis ? 0 : zwischen(M.fuss - 0.02, M.fuss + 0.12, tt)); KH.userData.auf(eis ? 0 : zwischen(M.faust - 0.02, M.faust + 0.12, tt));
        for (const [i, m] of SCH.entries()) { const [ox, oy] = m.userData.o; m.visible = !eis; m.material.opacity = klemm(bu * 0.55) * (0.35 + 0.65 * Math.abs(Math.sin(tt * 47 + i * 1.7))); m.position.x = ox + Math.sin(tt * 83 + i) * 0.09 * bu; m.position.y = oy; m.rotation.z = Math.sin(tt * 67 + i * 2) * 0.05 * bu; }
        VO.sichtbar(tt < 6.5 && !eis); VO.stelle((i) => { const [a, b, d, f, h] = zv[i], u = Math.max(0, tt - 1.52 - a * 0.35), x0 = 42.4 + b * 5.4, z0 = 37 + d * 4, hin = (f - 0.35) * 1.5; if (u <= 0) return [x0 + Math.sin(tt + i) * 0.05, BORD + 0.13, z0, i * 2.1, 0.0 + (Math.sin(tt * 3 + i) > 0.9 ? 0.3 : 0), 0.95]; return [x0 + Math.sin(hin) * u * 4.4, BORD + 0.13 + u * (1.9 + h * 1.6) + Math.sin(u * 3) * 0.1, z0 - Math.cos(hin) * u * (2.8 + h * 1.4), Math.PI - hin, Math.sin(tt * (27 + h * 6) + i) * 1.05, 1.05]; });
        c.regie.boden = (B) => { if (eis) return; if (G.visible) B.setze(G.position.x, BORD, G.position.z, 2.1); if (U.visible) B.setze(U.position.x, BORD, U.position.z, 0.6, U.position.y - BORD); };
      },
      ende() { leer(false); if (figur) figur.visible = true; figur = null; },
      male(t, comic) {
        if (t < M.bild || t > M.los + 0.45) return; const x = comic.x, W = comic.c.width, H = comic.c.height, a = weich(zwischen(M.bild, M.bild + 0.14, t)), e = weich(zwischen(M.los, M.los + 0.35, t)), h = H * 0.05 * a - e * H * 0.12, s = H * 0.02, P = [[h + s, h], [W - h, h + s * 0.6], [W - h - s * 0.7, H - h], [h, H - h - s]], aus = 1 - e;
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.save(); x.beginPath(); x.rect(0, 0, W, H); x.moveTo(...P[3]); for (const p of [P[2], P[1], P[0]]) x.lineTo(...p); x.closePath(); x.fillStyle = '#fbf3e0'; x.fill('evenodd'); x.lineWidth = H * 0.014; x.strokeStyle = '#0c0410'; x.lineJoin = 'miter'; x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.closePath(); x.stroke(); x.restore();
        const k = weich(zwischen(M.bild + 0.1, M.bild + 0.28, t)); if (k <= 0 || aus <= 0) return; const g1 = H * 0.2, X = W * 0.05 - (1 - k) * W * 0.5, Y = H * 0.71; x.save(); x.globalAlpha = aus; x.transform(1, -0.045, -0.16, 1, X + Y * 0.16, 0); x.textBaseline = 'middle'; x.lineJoin = 'round';
        x.font = `italic 900 ${g1}px "Barlow Condensed", sans-serif`; const b = x.measureText('GOLIATH').width; x.fillStyle = '#0c0410'; x.fillRect(-H * 0.045, Y - g1 * 0.74, b + H * 0.1, g1 * 1.04); x.fillStyle = '#fbf3e0'; x.fillRect(-H * 0.03, Y - g1 * 0.69, b + H * 0.07, g1 * 0.94); x.fillStyle = '#0c0410'; x.fillText('GOLIATH', H * 0.008, Y - g1 * 0.17); x.fillStyle = '#e8261c'; x.fillText('GOLIATH', 0, Y - g1 * 0.2);
        const k2 = weich(zwischen(M.bild + 0.3, M.bild + 0.46, t)); x.globalAlpha = aus * k2; x.font = `italic 800 ${H * 0.048}px "Barlow Condensed", sans-serif`; const b2 = x.measureText('AEGIS SIEGE PLATFORM 01').width; x.fillStyle = '#0c0410'; x.fillRect(H * 0.02, Y + g1 * 0.33, b2 + H * 0.05, H * 0.066); x.fillStyle = '#fbf3e0'; x.fillText('AEGIS SIEGE PLATFORM 01', H * 0.045, Y + g1 * 0.33 + H * 0.036);
        const k3 = weich(zwischen(M.bild + 0.62, M.bild + 0.8, t)); x.globalAlpha = aus * k3; x.font = `italic 700 ${H * 0.036}px "Barlow Condensed", sans-serif`; const satz = '\u201CCivilian protection protocol revoked.\u201D', b3 = x.measureText(satz).width; x.fillStyle = '#e8261c'; x.fillRect(H * 0.06, Y + g1 * 0.33 + H * 0.076, b3 + H * 0.05, H * 0.054); x.fillStyle = '#fbf3e0'; x.fillText(satz, H * 0.085, Y + g1 * 0.33 + H * 0.104); x.restore();
      },
    };
    function finde(q) { const b = c.gefecht.bild.bilder.get(q.nr); return b ? b.o : null; }
  },
};
