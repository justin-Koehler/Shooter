// What the changed Fire Station 9 looks like (wache_danach.js): on top of the room as brooklynwacheinnen.js draws it, so
// that one recognises it. Somebody asleep on the couch, bandages on the table, new marks on the map, a window patched up, the
// radio, the coffee machine running with nobody there; his cup and the crew photo stay where they were. Three bare corners
// wait for the ones who come later.
import * as THREE from 'three';
import { Form, S as ST, F } from './brooklynform.js';
import { bauStoff } from './brooklynstoff.js';
import { BORD, DEPOT, WACHE_MOEBEL } from './brooklynplan.js';
import { danach, meldung, ENTDECKEN, MASCHINE, RADIO_ORT, HOERWEIT } from './wache_danach.js';

const G = 'danach', Y = BORD, a = WACHE_MOEBEL.kueche[0], tisch = WACHE_MOEBEL.tisch[0];
const PLANE = '#2f6f9a', HOLZ = '#a5673c', MULL = '#f4efe2', EISEN = '#2a2e36';

function feste() {
  const f = new Form(), t = Y + 0.8;
  // the window beside the kitchen: a tarp, two boards nailed across, tape
  { const z = 44.54; f.k(53.34, 54.86, 1.44, 4.76, z - 0.02, z, F(PLANE), ST.stoff, '', 0.005);
    for (const [y0, y1] of [[1.9, 2.5], [3.9, 3.35]]) f.stab([53.25, y0, z + 0.05], [54.95, y1, z + 0.05], 0.2, F(HOLZ), ST.holz);
    for (const [p, q] of [[[53.4, 4.65], [54.8, 2.7]], [[54.8, 4.65], [53.4, 2.7]]]) f.stab([p[0], p[1], z + 0.015], [q[0], q[1], z + 0.015], 0.05, F('#d8c98a'), ST.stoff); }
  // the long table: rolls of gauze, the open first aid bag, used pads
  for (const [x, z] of [[0.55, 47.25], [0.72, 47.4], [1.72, 47.95], [1.9, 47.75]]) f.zyl(tisch + x, z, t, t + 0.09, 0.055, 0.055, 12, F(MULL), ST.stoff);
  f.k(tisch + 0.85, tisch + 1.3, t, t + 0.16, 47.0, 47.35, F('#b8322a'), ST.stoff, '', 0.05); f.k(tisch + 1.0, tisch + 1.15, t + 0.16, t + 0.175, 47.14, 47.21, F(MULL), ST.lack); f.k(tisch + 1.04, tisch + 1.11, t + 0.16, t + 0.178, 47.1, 47.25, F(MULL), ST.lack);
  for (const [x, z, c] of [[0.35, 47.75, MULL], [1.45, 48.0, '#c9756a'], [2.25, 47.3, MULL]]) f.k(tisch + x, tisch + x + 0.2, t, t + 0.02, z, z + 0.15, F(c), ST.stoff, 'u', 0.008);
  f.stab([tisch + 0.95, t + 0.012, 47.7], [tisch + 1.25, t + 0.012, 47.55], 0.02, F('#c9d0d4'), ST.metall);
  // the radio at the window end of the table
  { const [x, z] = RADIO_ORT; f.k(x - 0.24, x + 0.16, t, t + 0.24, z - 0.09, z + 0.09, F('#3a4a3a'), ST.lack, '', 0.03); f.k(x - 0.2, x - 0.02, t + 0.05, t + 0.19, z + 0.09, z + 0.095, F(EISEN), ST.metall); f.kugel(x + 0.08, t + 0.15, z + 0.095, 0.025, 8, F('#ffb02e'), ST.leucht); f.stab([x + 0.12, t + 0.24, z], [x + 0.28, t + 0.62, z], 0.012, F(EISEN), ST.metall); }
  // coffee run over the drip tray
  f.zyl(a + 0.28, 47.6, Y + 1.04, Y + 1.048, 0.15, 0.15, 14, F('#3a2014'), ST.lack); f.k(a - 0.045, a + 0.06, Y + 0.6, Y + 0.962, 47.55, 47.64, F('#3a2014'), ST.lack);
  // under the sleeper: a pillow
  f.k(52.05, 52.75, Y + 0.52, Y + 0.66, 54.72, 55.25, F(MULL), ST.stoff, '', 0.07);
  // a camp bed built for somebody heavy, a stool with chalks, a low table with blank paper
  f.k(51.4, 52.6, Y + 0.24, Y + 0.34, 66.2, 68.6, F('#5a6e3c'), ST.stoff, '', 0.04); for (const x of [51.45, 52.55]) { f.stab([x, Y + 0.3, 66.2], [x, Y + 0.3, 68.6], 0.07, F(EISEN), ST.metall); for (const z of [66.3, 67.4, 68.5]) f.stab([x, Y, z], [x, Y + 0.3, z], 0.07, F(EISEN), ST.metall); } f.k(51.55, 52.45, Y + 0.34, Y + 0.44, 68.05, 68.5, F('#2f7f9a'), ST.stoff, '', 0.05);
  f.zyl(47.5, 70.2, Y + 0.42, Y + 0.48, 0.2, 0.2, 14, F(HOLZ), ST.holz); for (const [x, z] of [[-0.12, -0.1], [0.12, -0.1], [0, 0.13]]) f.stab([47.5 + x * 1.3, Y, 70.2 + z * 1.3], [47.5 + x, Y + 0.44, 70.2 + z], 0.035, F(HOLZ), ST.holz); f.zyl(47.46, 70.18, Y + 0.48, Y + 0.6, 0.06, 0.06, 10, F('#c9d0d4'), ST.metall, 'o'); ['#d6322c', '#ffd23e', '#42a8cb'].forEach((c, i) => f.stab([47.44 + i * 0.025, Y + 0.5, 70.18], [47.41 + i * 0.05, Y + 0.68, 70.16 + i * 0.02], 0.022, F(c), ST.stoff));
  f.k(43.9, 44.7, Y + 0.3, Y + 0.36, 69.4, 70.0, F(HOLZ), ST.holz, '', 0.02); for (const x of [43.96, 44.64]) for (const z of [69.46, 69.94]) f.stab([x, Y, z], [x, Y + 0.3, z], 0.05, F(HOLZ), ST.holz); f.k(44.1, 44.4, Y + 0.36, Y + 0.42, 69.55, 69.85, F('#fbf7ea'), ST.lack, '', 0.005);
  const m = new THREE.Mesh(f.geometrie(), bauStoff()); m.frustumCulled = false; m.receiveShadow = true; return m;
}

// new marks over the big run map on the south wall
function marken() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d');
  x.strokeStyle = x.fillStyle = '#d6221c'; x.lineWidth = 7; x.lineCap = 'round';
  for (const [u, v] of [[96, 119], [150, 132], [182, 108], [120, 160], [210, 196], [260, 150], [300, 214], [340, 96]]) { x.beginPath(); x.moveTo(u - 10, v - 10); x.lineTo(u + 10, v + 10); x.moveTo(u + 10, v - 10); x.lineTo(u - 10, v + 10); x.stroke(); }
  x.beginPath(); x.ellipse(140, 135, 84, 52, -0.2, 0, 7); x.stroke();
  x.strokeStyle = '#1c1418'; x.lineWidth = 3; for (let u = 300; u < 390; u += 13) { x.beginPath(); x.moveTo(u, 245); x.lineTo(u + 30, 295); x.stroke(); }
  x.font = '900 25px "Comic Sans MS", "Segoe Print", cursive'; x.fillStyle = '#d6221c'; x.fillText('14 MISSING', 40, 78); x.fillStyle = '#1c1418'; x.fillText('NO POWER', 262, 318); x.fillStyle = '#0a4a8a'; x.fillText('AEGIS', 330, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.75), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, color: 0xd8d0c0 }));
  m.position.set(33.4, 2.35, DEPOT.z1 - 0.58); m.rotation.y = Math.PI; return m;
}

function baue(S) {
  const B = S.bild; B.raeume(G); S.griffe.weg(G);
  const w = S.wachdanach = { griffe: S.griffe, radio: { t: 2, n: 0 }, gluck: 0, gesagt: S.wachdanach?.gesagt || new Set(), aus: S.wachdanach?.aus || false };
  const fest = feste(); B._dazu(fest, null, G).eigen = true; B._dazu(marken(), null, G).eigen = true;
  // asleep on the couch, head to the north, under a blanket that rises and falls
  const wer = B.mensch(52.4, 56.7, 4, { gruppe: G }); wer.fig.position.set(52.4, Y + 0.7, 56.75); wer.fig.rotation.set(-Math.PI / 2, 0, 0);
  const d = new Form(); d.k(-0.42, 0.42, -0.14, 0.13, -0.62, 0.1, F('#8a2430'), ST.stoff, '', 0.13); d.k(-0.38, 0.38, -0.14, 0.05, 0, 0.75, F('#8a2430', 0.9), ST.stoff, '', 0.09); d.k(-0.43, 0.43, -0.135, 0.14, -0.66, -0.5, F('#e8c07a'), ST.stoff, '', 0.07);
  const decke = new THREE.Mesh(d.geometrie(), bauStoff()); decke.position.set(52.42, Y + 0.76, 56.15);
  B._dazu(decke, () => { decke.scale.y = 1 + 0.05 * Math.sin(B.t * 1.4); }, G).eigen = true;
  // the machine: a drop every other second and steam, until he switches it off
  const lauf = new THREE.Group(), dunst = new THREE.MeshBasicMaterial({ color: '#f4efe2', transparent: true, opacity: 0.16, depthWrite: false });
  const tropf = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), new THREE.MeshStandardMaterial({ color: '#3a2014', roughness: 0.2 }));
  const dampf = Array.from({ length: 3 }, () => new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), dunst)); lauf.add(tropf, ...dampf); lauf.visible = !w.aus;
  B._dazu(lauf, () => {
    const u = (B.t % 2) / 0.35; tropf.visible = u < 1; tropf.position.set(a + 0.26, Y + 1.25 - 0.2 * u * u, 47.6);
    dampf.forEach((q, i) => { const v = (B.t * 0.45 + i / 3) % 1; q.position.set(a + 0.35 + Math.sin(v * 6 + i) * 0.03, Y + 1.58 + v * 0.55, 47.6); q.scale.setScalar(0.5 + v * 0.9 - v * v * v); });
  }, G).eigen = true;
  w.lauf = lauf;
  ENTDECKEN.forEach(([knopf, x, z, zeilen], i) => { if (!w.gesagt.has(i)) Object.assign(S.griffe.dazu('reden', x, z, { gruppe: G, knopf }), { zeilen, nr: i, dauer: 0.5 }); });
}

export const DANACHTEIL = {
  ereignisse: {},
  takt(S, dt) {
    const w = S.wachdanach;
    if (!danach(S.w.s)) { if (w?.griffe) { S.bild.raeume(G); S.griffe.weg(G); S.wachdanach = null; } return; }
    if (!w || w.griffe !== S.griffe || !S.bild.dinge.some((q) => q.gruppe === G)) return baue(S);   // a mission start clears the handles
    for (const h of S.griffe.liste) {
      if (h.gruppe !== G || !h.fertig || w.gesagt.has(h.nr)) continue;
      w.gesagt.add(h.nr); for (const [wer, text] of h.zeilen) S._funk(wer, text);
      if (h.nr === MASCHINE) { w.aus = true; w.lauf.visible = false; }
    }
    const k = S.d.spieler.k, klang = S.d.klang, nah = k.x > DEPOT.x0 && k.x < DEPOT.x1 && k.z > DEPOT.z0 && k.z < DEPOT.z1;
    const text = meldung(w.radio, dt, nah && Math.hypot(k.x - RADIO_ORT[0], k.z - RADIO_ORT[1]) < HOERWEIT);
    if (text) { S._funk('radio', text); if (klang.ctx) klang._stoss(0.8, 2400, 0.08, 'bandpass', 1.4); }
    if (!w.aus && klang.ctx && (w.gluck -= dt) <= 0 && Math.hypot(k.x - a, k.z - 47.6) < 5) { w.gluck = 2.6; klang._stoss(1.4, 3600, 0.025, 'highpass', 0, { an: 0.3, halt: 0.6 }); for (let i = 0; i < 4; i++) klang._ton('sine', 240 + i * 31, 500, 0.05, 0.03, { bei: i * 0.19 }); }
  },
};
