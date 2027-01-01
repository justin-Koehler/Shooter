// First Response, the calm before the rift and the last normal moment (vorgaben/mission-1-first-response.md, sections 14
// and 15): the crews pack up, a car gets through, the dog finds a puddle, water drips off the bonnet, a pigeon lands, the
// boy flies his red crane, the chalk drawing looks about, the city screen goes live to HELIOS, Ruiz stands beside Jonas.
// A part of offenspiel.js TEILE (after the rescue and the locker, so the can in his hand wins).
import * as THREE from 'three';
import { FIRST } from './erste_first.js';
import { kiste, stoff, weich, klemm } from './offenbild.js';
import { hundGeo } from './stadt_vierbeiner.js';
import { ladeFahrzeuge, fahrzeugStoff, Wagenpark, neige } from './fahrzeuge.js';
import { DEPOT } from './brooklynwacheplan.js';
import { NACHBARIN } from './erste_wache.js';
import { ORTE as UNFALL } from './unfallszene.js';

const mit = (was) => FIRST.schritte.findIndex((s) => s.ereignis?.some((e) => e.was === was));
const FIZZ = mit('ruhe'), MORGEN = mit('morgen'), STUMM = mit('sekunden'), LIVE = STUMM - 1;   // LIVE: "It is 8:41"
const CP02 = FIRST.schritte.findIndex((s) => s.cp === 'CP02');
export const RUHE_ORTE = {
  schirm: [20.9, 30.2], ruiz: [28.2, 32.6], junge: [25.6, 30.5], mutter: [25.1, 29.5], kiste: [29.4, 36.4], graffiti: [DEPOT.x0 - 0.45, 45.8],
  pfuetze: [6.9, 14], schild: [7.4, 12], alvarez: [18, 18], auto: -3.6,
};
const SCHIRM_Y = 4.1, SCHIRM_B = 4.2, SCHIRM_H = 2.36;
const NAH = 45;

const zu = (von, nach) => Math.atan2(nach[0] - von[0], nach[1] - von[1]);
const abstand = (k, o) => Math.hypot(k.x - o[0], k.z - o[1]);
const teile = (d) => d.fig.children[0]?.teil || {};
const flaeche = typeof document !== 'undefined';
function leinwand(w, h) {
  if (!flaeche) return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return { x: c.getContext('2d'), t };
}
function ding(S, o, ort, { gier = 0, hoch = 0, lauf = null, gruppe = 'dauer' } = {}) {
  S.bild.ort(o, ...ort, gier, hoch); const d = S.bild._dazu(o, lauf, gruppe); d.eigen = true; return d;
}

// walking on the street: bild.geht would put them on whatever walkway or stair is above them
function geh(S, d, nach, tempo, dann = null) {
  S.bild.geht(d, nach, tempo, dann);
  const lauf = d.lauf, f = d.fig;
  d.lauf = (q, dt) => { lauf(q, dt); f.position.y = Math.min(f.position.y, 0.2); };
}

// ---------- 14: the calm ----------

// two of the crew pack up: one carries a hose coil from the wreck to Engine 9 and back, one rolls up what is left
function aufraeumen(S) {
  const B = S.bild, rolle = () => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.075, 8, 20), stoff('#c9b58a', 0.9)); m.castShadow = true; return m; };
  const a = B.wehrmann('wehr2', 5.2, 9, { gruppe: 'dauer' }), last = rolle(); last.position.set(0, 0.92, 0.36); a.fig.add(last);
  const wege = [[12.4, 5.4], [5.2, 9]];
  const hin = (i) => geh(S, a, wege[i % 2], 1.1, () => { last.visible = i % 2 === 1; hin(i + 1); a.t = 0; });
  hin(0);
  const b = B.wehrmann('wehr2', 5.6, 13, { gruppe: 'dauer', gier: 2.4 }), r = rolle(); let t = 0;
  r.rotation.x = Math.PI / 2; ding(S, r, [6.1, 12.5], { hoch: 0.09 });
  b.lauf = (q, dt) => { t += dt; const u = 0.5 - 0.5 * Math.cos(t * 2.1); b.fig.userData.beuge?.(0.75 * u); r.rotation.z = t * 1.4; };
}

// one car is let through on the far lane, past the police officer
function spur(S) {
  const halter = new THREE.Group(), d = S.bild._dazu(halter, null, 'dauer'); let park = null, t = 0;
  const w = { typ: 'limousine', x: RUHE_ORTE.auto, z: -22, a: 0, farbe: new THREE.Color('#3f6f86'), m: new THREE.Matrix4(), weg: 0, lenk: 0, bremse: 0, licht: 0, blinker: 0, blaulicht: 0 };
  if (flaeche) ladeFahrzeuge().then((n) => { park = new Wagenpark(halter, n, { plaetze: 1, stoff: fahrzeugStoff({ schmutz: 0.3 }) }); });
  d.lauf = (q, dt) => {
    t += dt; const s = (Math.max(0, t - 3) * 3.4) % 150, k = S.d.spieler.k;
    // it waits for someone in the road
    if (Math.abs(k.x - w.x) < 1.6 && k.z - w.z > 1 && k.z - w.z < 6) t -= dt;
    w.z = -22 + s; w.weg = s; neige(w.x, w.z, w.a, 1.4, w.m);
    const c = S.d.kamera || S.d.spiel.kamera; if (park && c) park.zeichne([w], c.position);
  };
}

// a dog with its nose over a puddle
let _hund = null;
function hund(S) {
  const nass = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20), new THREE.MeshStandardMaterial({ color: '#31414f', roughness: 0.06, metalness: 0.6, transparent: true, opacity: 0.75, depthWrite: false }));
  nass.rotation.x = -Math.PI / 2; nass.scale.set(1.3, 0.8, 1); const g = new THREE.Group(); g.add(nass); ding(S, g, RUHE_ORTE.pfuetze, { hoch: 0.012 });
  const o = new THREE.Group(), tier = new THREE.Mesh(_hund ||= hundGeo({ ohr: 'haengt' }), new THREE.MeshStandardMaterial({ color: '#d8b27a', roughness: 0.9 }));
  tier.castShadow = true; tier.scale.setScalar(0.85); tier.rotation.x = 0.28; tier.position.y = -0.05; o.add(tier);   // head down, hind legs a little up
  const [x, z] = RUHE_ORTE.pfuetze;
  const d = ding(S, o, [x - 0.62, z], { gier: Math.PI / 2, lauf: () => { tier.rotation.x = 0.28 + Math.max(0, Math.sin(S.uhr * 1.7)) * Math.sin(S.uhr * 11) * 0.035; } });
  d.eigen = false;   // the dog's shape is shared
}

// water off the bonnet of the wreck, drop after drop
function tropfen(S) {
  const o = new THREE.Group(), blau = new THREE.MeshStandardMaterial({ color: '#bfe2f2', roughness: 0.1, metalness: 0.3 }), geo = new THREE.SphereGeometry(0.018, 6, 6);
  const L = [[-0.5, -1.55, 0], [0.15, -1.75, 0.37], [0.55, -1.4, 0.71]].map(([x, z, p]) => { const m = new THREE.Mesh(geo, blau); m.scale.y = 1.8; o.add(m); return { m, x, z, p }; });
  let t = 0, naechst = 1;
  ding(S, o, UNFALL.wagen, { gier: 0.4 - Math.PI / 2, lauf: (q, dt) => {
    t += dt;
    for (const d of L) { const u = (t / 1.3 + d.p) % 1, fall = klemm((u - 0.55) / 0.45); d.m.position.set(d.x, 0.92 - fall * fall * 0.9, d.z); }
    const K = S.d.klang, weit = abstand(S.d.spieler.k, UNFALL.wagen);
    if ((naechst -= dt) <= 0) { naechst = 0.35 + Math.random() * 0.5; if (K.ctx && weit < 9) K._ton('sine', 1500 + Math.random() * 500, 700, 0.06, 0.03 * (1 - weit / 9), { an: 0.002 }); }
  } });
}

// a pigeon comes down on the traffic sign
function taube(S) {
  const pfahl = new THREE.Group(), mast = kiste(0.07, 2.3, 0.07, stoff('#8b93a6', 0.4, 0.7)), schild = kiste(0.05, 0.55, 0.55, stoff('#f1c232', 0.5));
  mast.position.y = 1.15; schild.position.y = 2.2; pfahl.add(mast, schild); ding(S, pfahl, RUHE_ORTE.schild);
  const o = new THREE.Group(), grau = stoff('#8b93ad', 0.8), dunkel = stoff('#4a516e', 0.8);
  const rumpf = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), grau), kopf = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), dunkel), schwanz = kiste(0.07, 0.02, 0.13, dunkel);
  rumpf.scale.set(0.8, 0.8, 1.35); kopf.position.set(0, 0.09, 0.11); schwanz.position.set(0, 0.01, -0.17);
  const fluegel = [-1, 1].map((s) => { const g = new THREE.Group(), f = kiste(0.24, 0.015, 0.11, grau); f.position.x = s * 0.12; g.add(f); g.position.x = s * 0.05; g.userData.s = s; return g; });
  o.add(rumpf, kopf, schwanz, ...fluegel);
  const [x, z] = RUHE_ORTE.schild; let t = 0;
  ding(S, o, RUHE_ORTE.schild, { lauf: (q, dt) => {
    t += dt; const u = weich(klemm((t - 2) / 2.6)), y = S.bild.boden(x, z);
    o.position.set(x + (1 - u) * 4, y + 2.57 + (1 - u) ** 2 * 3, z + (1 - u) * 3); o.rotation.y = u < 1 ? zu([x + 4, z + 3], [x, z]) : 1.9; o.visible = t > 2;
    const schlag = u < 1 ? Math.sin(t * 22) * 0.8 : 0; for (const g of fluegel) g.rotation.z = g.userData.s * (u < 1 ? schlag : -1.2);
    kopf.position.z = 0.11 + (u >= 1 && t % 3 < 0.25 ? 0.025 : 0);
  } });
}

// the people who stood at the crash get on with their day
function weiter(S) {
  const L = S.unfallLeute; if (!L) return;
  for (const [d, nach] of [[L.filmt, [17, -2]], [L.haelt, [16, 48]], [L.schaut, [19, 44]]]) geh(S, d, nach, 1.2);
}

// ---------- 14.2 and 15: the city wakes up ----------

// the red paper crane: creased faces in two reds, thin light edges, a small mark drawn on one wing
function kranich() {
  const P = [[0, 0, 0.09, 0, 0, -0.09, 0, 0.035, 0], [0, 0.02, 0.03, 0.13, 0.07, 0, 0, 0.02, -0.03], [0, 0.02, -0.03, -0.13, 0.07, 0, 0, 0.02, 0.03], [0, 0, 0.09, 0, 0.09, 0.14, 0, 0.02, 0.05], [0, 0, -0.09, 0, 0.08, -0.15, 0, 0.02, -0.05]];
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(P.flatMap((_, i) => { const c = new THREE.Color(['#b8231f', '#e03a30', '#c92a25', '#e84a3a', '#a91e1c'][i]); return [c, c, c].flatMap((q) => [q.r, q.g, q.b]); }), 3));
  geo.computeVertexNormals();
  const o = new THREE.Group(), papier = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }));
  const kanten = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: '#f7c9b4' }));
  const zeichen = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([[0.05, 0.05, -0.012], [0.075, 0.062, 0.006], [0.075, 0.052, -0.012], [0.05, 0.062, 0.006]].map((v) => new THREE.Vector3(...v))), new THREE.LineBasicMaterial({ color: '#2a1620' }));
  o.add(papier, kanten, zeichen); o.scale.setScalar(1.2); return o;
}
function junge(S) {
  const B = S.bild, O = RUHE_ORTE, blick = zu(O.junge, O.ruiz);
  const j = B.mensch(...O.junge, 6, { gruppe: 'dauer', kind: true, gier: blick }), T = teile(j), vogel = kranich();
  const m = B.mensch(...O.mutter, 3, { gruppe: 'dauer', gier: blick }); B.steht(m, blick);
  const o = new THREE.Group(); o.add(vogel); ding(S, o, O.junge);
  let t = 0;
  j.lauf = (q, dt) => {
    t += dt; const y = B.boden(...O.junge), hoch = S.d.lauf.kampagne?.schrittNr >= LIVE;
    // he lets it fly a round and catches it again; at 8:41 he holds it up
    const u = hoch ? 0 : klemm(((t % 4.6) - 1.4) / 2.2), w = u * Math.PI * 2, vx = Math.sin(blick), vz = Math.cos(blick);
    const vor = 0.3 + Math.sin(u * Math.PI) * 0.4, seit = Math.sin(w) * 0.35;
    o.position.set(O.junge[0] + vx * vor + vz * seit, y + (hoch ? 1.45 : 0.9 + Math.sin(u * Math.PI) * 0.75), O.junge[1] + vz * vor - vx * seit);
    o.rotation.set(0, blick + Math.sin(w) * 0.9, Math.sin(w * 2) * 0.35);
    vogel.position.y = u > 0 && u < 1 ? Math.sin(t * 13) * 0.025 : 0;
    if (T.arm_r) T.arm_r.rotation.x = hoch ? 2.7 : 1.35 + Math.sin(u * Math.PI) * 0.8;
    if (T.kopf) T.kopf.rotation.x = -Math.sin(u * Math.PI) * 0.35 - (hoch ? 0.3 : 0);
  };
}

// a drawing in chalk on the brick wall of the station, in Marisol's hand: shapes that are too much, eyes, a star with one
// point missing, a small crown, smears of fingers. Now and then a light passes and the eyes seem to follow it.
const AUGEN = [[92, 118], [148, 112]];
function malen(x) {
  x.lineCap = x.lineJoin = 'round';
  const strich = (farbe, breit, punkte) => { for (const [v, a] of [[0, 0.9], [2.5, 0.35]]) { x.strokeStyle = farbe; x.globalAlpha = a; x.lineWidth = breit; x.beginPath(); punkte.forEach(([px, py], i) => x[i ? 'lineTo' : 'moveTo'](px + v, py - v)); x.stroke(); } x.globalAlpha = 1; };
  const rund = (farbe, breit, cx, cy, rx, ry, von = 0, bis = 6.3) => strich(farbe, breit, Array.from({ length: 26 }, (_, i) => { const w = von + (bis - von) * i / 25; return [cx + Math.cos(w) * rx * (1 + 0.04 * Math.sin(w * 5)), cy + Math.sin(w) * ry]; }));
  x.fillStyle = 'rgba(120,90,220,0.55)'; x.beginPath(); x.ellipse(122, 145, 82, 70, -0.15, 0, 7); x.fill();
  rund('#a8f0e4', 7, 122, 145, 84, 72);
  for (const [px, py] of AUGEN) { x.fillStyle = '#fbf6e8'; x.beginPath(); x.ellipse(px, py, 22, 27, 0, 0, 7); x.fill(); rund('#2b1f4a', 3, px, py, 22, 27); }
  rund('#ff7ac0', 8, 120, 165, 42, 24, 0.25, 2.9);
  strich('#ffd23e', 8, [[96, 60], [92, 24], [109, 44], [122, 16], [136, 43], [153, 22], [150, 60], [96, 60]]);   // the crown
  strich('#ff9a1e', 7, [[204, 40], [214, 66], [242, 68], [220, 85], [228, 112], [204, 97], [181, 113]]);   // the star is not finished
  strich('#a8f0e4', 7, [[45, 170], [14, 196], [30, 204]]); strich('#a8f0e4', 7, [[195, 175], [232, 158], [236, 178]]);
  x.globalCompositeOperation = 'destination-out'; x.strokeStyle = 'rgba(0,0,0,0.4)';   // smeared with the side of a hand
  for (const [px, py] of [[52, 128], [186, 196]]) for (let i = 0; i < 4; i++) { x.lineWidth = 6; x.beginPath(); x.moveTo(px + i * 10, py); x.quadraticCurveTo(px + 20 + i * 10, py + 12, px + 30 + i * 11, py + 34); x.stroke(); }
  x.globalCompositeOperation = 'source-over';
}
function graffiti(S) {
  const L = leinwand(256, 256); if (!L) return;
  malen(L.x);
  const matt = (karte) => new THREE.MeshStandardMaterial({ map: karte, transparent: true, depthWrite: false, roughness: 1, emissive: 0xffffff, emissiveMap: karte, emissiveIntensity: 0.12 });
  const g = new THREE.Group(), stoffBild = matt(L.t), M = 2 / 256; g.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), stoffBild));
  const dunkel = new THREE.MeshStandardMaterial({ color: '#1c1438', roughness: 1 });
  const pupillen = AUGEN.map(([px, py]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.065, 16), dunkel), x = (px - 128) * M, y = (128 - py) * M; m.position.set(x, y, 0.004); g.add(m); return { m, x, y }; });
  ding(S, g, RUHE_ORTE.graffiti, { gier: -Math.PI / 2, hoch: 1.75, lauf: () => {
    // the light of a passing train goes over it every few seconds; the eyes "go" with it
    const u = (S.uhr % 7) / 2.4, licht = u < 1 ? Math.sin(u * Math.PI) : 0, seite = u < 1 ? weich(u) * 2 - 1 : -0.3;
    stoffBild.emissiveIntensity = 0.12 + licht * 0.22;
    for (const p of pupillen) p.m.position.set(p.x + seite * 0.055 * (u < 1 ? 1 : 0.6), p.y - 0.02, 0.004);
  } });
}

// the big screen under the elevated line: Metro 9, then HELIOS live, the clock, Reyes
export const uhrzeit = (nr) => (nr >= STUMM ? '08:42' : nr >= LIVE - 1 ? '08:41' : '08:40');
function zeichne(x, nr, t) {
  const W = 512, H = 288, live = nr >= MORGEN;
  const h = x.createLinearGradient(0, 0, 0, H); h.addColorStop(0, '#dff4fb'); h.addColorStop(1, '#ffffff'); x.fillStyle = h; x.fillRect(0, 0, W, H);
  if (!live) { x.fillStyle = '#233346'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffc477'; x.font = '900 72px sans-serif'; x.fillText('METRO 9', 110, 150); x.font = '700 28px sans-serif'; x.fillStyle = '#f3dfbb'; x.fillText('Good morning, Brooklyn', 110, 195); }
  else {
    const fahrt = Math.sin(t * 0.18) * 26;   // the camera moves slowly
    x.fillStyle = '#c9e3ec'; for (let i = 0; i < 7; i++) x.fillRect(i * 88 - 40 + fahrt * 0.4, 190 - (i % 3) * 34, 60, 100 + (i % 3) * 34);
    const m = 330 + fahrt;
    x.fillStyle = '#ffffff'; x.strokeStyle = '#5ccfd0'; x.lineWidth = 4;
    x.beginPath(); x.moveTo(m - 46, H); x.lineTo(m - 16, 44); x.lineTo(m, 22); x.lineTo(m + 16, 44); x.lineTo(m + 46, H); x.closePath(); x.fill(); x.stroke();
    for (let y = 70; y < 250; y += 30) { x.beginPath(); x.ellipse(m, y, 14 + (y - 40) * 0.17, 6, 0, 0, Math.PI); x.stroke(); }
    // Reyes, head and shoulders
    x.fillStyle = '#233346'; x.beginPath(); x.ellipse(112, 262, 74, 80, 0, Math.PI, 0); x.fill();
    x.fillStyle = '#3a2418'; x.beginPath(); x.arc(112, 128, 46, 0, 7); x.fill();
    x.fillStyle = '#c98a62'; x.beginPath(); x.ellipse(112, 142, 32, 40, 0, 0, 7); x.fill();
    x.fillStyle = '#3a2418'; x.beginPath(); x.ellipse(112, 108, 36, 16, 0, 0, 7); x.fill();
    x.fillStyle = '#191724'; x.fillRect(96, 136, 9, 5); x.fillRect(120, 136, 9, 5); x.fillRect(101, 161, 22, 3 + 5 * Math.abs(Math.sin(t * 8)) * (nr < STUMM));
    x.fillStyle = '#233346'; x.fillRect(0, 232, W, 56); x.fillStyle = '#5ccfd0'; x.fillRect(0, 228, W, 5);
    x.fillStyle = '#e5f0ed'; x.font = '900 24px sans-serif'; x.fillText('REYES · LIVE FROM THE HELIOS TOWER', 18, 268);
    x.fillStyle = '#d8342c'; x.fillRect(14, 14, 74, 30); x.fillStyle = '#fff'; x.font = '900 20px sans-serif'; x.fillText('LIVE', 27, 37);
    x.fillStyle = '#233346'; x.font = '900 28px sans-serif'; x.fillText('HELIOS', 104, 39);
  }
  x.fillStyle = '#191724'; x.fillRect(400, 12, 100, 38); x.fillStyle = '#fff6d8'; x.font = '900 28px monospace'; x.fillText(uhrzeit(nr), 409, 41);
  // the static that creeps in at 8:41
  if (nr >= LIVE) for (let i = 0; i < (nr >= STUMM ? 220 : 40); i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,0.7)' : 'rgba(40,40,60,0.5)'; x.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 28, 2); }
}
function schirm(S) {
  const L = leinwand(512, 288), g = new THREE.Group(), rahmen = kiste(SCHIRM_B + 0.2, SCHIRM_H + 0.2, 0.12, stoff('#233346', 0.4, 0.5));
  g.add(rahmen);
  for (const x of [-1.6, 1.6]) { const s = kiste(0.08, 0.4, 0.08, stoff('#286466', 0.5, 0.5)); s.position.set(x, SCHIRM_H / 2 + 0.25, 0); g.add(s); }
  if (L) { const bild = new THREE.Mesh(new THREE.PlaneGeometry(SCHIRM_B, SCHIRM_H), new THREE.MeshBasicMaterial({ map: L.t, toneMapped: false, color: 0xd8d8d8 })); bild.position.z = 0.065; g.add(bild); }
  let rest = 0;
  ding(S, g, RUHE_ORTE.schirm, { gier: Math.PI / 2, hoch: SCHIRM_Y, lauf: (q, dt) => {
    if (!L || (rest -= dt) > 0 || abstand(S.d.spieler.k, RUHE_ORTE.schirm) > NAH) return;
    rest = 0.15; zeichne(L.x, S.d.lauf.kampagne?.schrittNr ?? 0, S.uhr); L.t.needsUpdate = true;
  } });
}

// Ruiz comes over and stands beside Jonas, a mug in his hand
function ruiz(S, still) {
  const d = S.unfallLeute?.ruiz; if (!d) return;
  const B = S.bild, O = RUHE_ORTE, blick = zu(O.ruiz, O.schirm);
  const becher = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.11, 12), stoff('#f3dfbb', 0.25)); becher.position.set(-0.23, 0.98, 0.17); d.fig.add(becher);
  const dort = () => {
    d.fig.position.set(O.ruiz[0], B.boden(...O.ruiz), O.ruiz[1]); d.fig.userData.gehe?.(0);
    let t = 0;
    d.lauf = (q, dt) => {
      const nr = S.d.lauf.kampagne?.schrittNr ?? 0, k = S.d.spieler.k;
      // a mouthful between his two sentences; when Jonas asks, he looks at him
      if (nr === LIVE - 1) t += dt; const trink = weich(klemm((t - 0.2) / 0.5)) * (1 - weich(klemm((t - 2) / 0.5)));
      const w = nr >= STUMM ? zu(O.ruiz, [k.x, k.z]) : blick;
      d.fig.rotation.y += Math.atan2(Math.sin(w - d.fig.rotation.y), Math.cos(w - d.fig.rotation.y)) * Math.min(1, dt * 4);
      const arm = teile(d).arm_r; if (arm) arm.rotation.x = 0.35 + 1.7 * trink;
      becher.position.set(-0.23 + 0.16 * trink, 0.98 + 0.5 * trink, 0.17 + 0.1 * trink);
    };
  };
  if (still) dort(); else { d.t = 0; geh(S, d, O.ruiz, 3.2, dort); }
}

// ---------- events and step ----------

export const RUHE_EREIGNISSE = {
  // where the driver was taken: a colleague with the can Jonas left behind, and the street goes back to work
  ruhe(S, e, still) {
    const B = S.bild, o = [28, 31]; if (S.wache?.diaz) B.weg(S.wache.diaz);   // he came along
    const d = S.ruheDiaz = B.wehrmann('wehr2', ...o, { gruppe: 'dauer', gier: zu(o, [23, 30]) }); B.steht(d, d.fig.rotation.y);
    weiter(S); aufraeumen(S); spur(S); hund(S); tropfen(S); taube(S); schirm(S);
    S.strasse1?.fort?.();   // the cyclist rides on (erste_strasse.js)
  },
  // the city wakes up
  morgen(S, e, still) {
    const B = S.bild, O = RUHE_ORTE;
    junge(S); graffiti(S); ruiz(S, still);
    // Diaz stows the gear
    const diaz = S.ruheDiaz, kasten = kiste(0.8, 0.45, 0.55, stoff('#b83b32', 0.5)), g = new THREE.Group(); kasten.position.y = 0.23; g.add(kasten); ding(S, g, [O.kiste[0] - 0.1, O.kiste[1] + 0.65]);
    if (diaz) {
      let t = 0;
      const packt = () => { diaz.fig.userData.gehe?.(0); diaz.fig.rotation.y = zu(O.kiste, [O.kiste[0], O.kiste[1] + 1]); diaz.lauf = (q, dt) => { t += dt; diaz.fig.userData.beuge?.(0.4 - 0.4 * Math.cos(t * 1.9)); }; };
      diaz.t = 0; geh(S, diaz, O.kiste, 1.4, packt);
    }
    // Mrs. Alvarez walks on, in the background
    const frau = S.alvarez; if (frau) { frau.t = 0; geh(S, frau, O.alvarez, 0.5, () => B.steht(frau)); }
  },
};

// the FIZZ! in his hand after he has taken it; lowered as the noises stop making sense
function dose() {
  const o = new THREE.Group(), teil = (r, h, y, farbe, rau, metall) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16), stoff(farbe, rau, metall)); m.position.y = y; o.add(m); };
  teil(0.042, 0.15, 0.075, '#ff9a1e', 0.28, 0.15); teil(0.0428, 0.045, 0.075, '#ff5a7a', 0.28, 0.15); teil(0.036, 0.012, 0.156, '#c9d0d4', 0.3, 0.9); return o;
}
function hand(S, dt, nr, mission) {
  const haelt = mission && nr > FIZZ && nr <= LIVE && !S.film;
  if (!haelt) { if (S.ruheDose) S.ruheDose.visible = false; if (S.ruheHand) { S.ruheHand = false; S.handPose = null; } S.ruheSenkt = 0; return; }
  const o = S.ruheDose || (S.ruheDose = dose()); if (!o.parent) S.d.scene.add(o);
  if (nr === LIVE) S.ruheSenkt = (S.ruheSenkt || 0) + dt;
  const u = weich(klemm(((S.ruheSenkt || 0) - 2.2) / 2.4)), y = -0.19 - 0.25 * u;
  o.visible = true; S.d.kamera.updateMatrixWorld();
  o.position.copy(S.d.kamera.localToWorld(new THREE.Vector3(0.22, y - 0.06, -0.58))); o.scale.setScalar(0.72); o.quaternion.copy(S.d.kamera.quaternion);
  S.handPose = { l: null, r: [0.29, y - 0.05, -0.57, 0.2, -0.2, -0.5] }; S.ruheHand = true;
}

// static on the radio and a low tone under the city at 8:41; Engine 9 idling. All of it stops when Jonas hears nothing
function ton(S, nr, mission) {
  const K = S.d.klang; if (!K._dauer || !K.ctx) return;
  const ruhig = mission && nr >= FIZZ && nr < STUMM, k = S.d.spieler.k, E = S.d.spiel.W?.engine9?.o.position;
  const nah = ruhig && E ? klemm(1 - Math.hypot(k.x - E.x, k.z - E.z) / 30) : 0, live = mission && nr === LIVE;
  K._dauer('leerlauf', 75, 0.8, 0.22 * nah, nah > 0.01, 'lowpass', 0.3);
  K._dauer('radioRauschen', 2600, 0.6, live ? 0.06 : 0, live, 'bandpass', live ? 1.5 : 0.02);
  K._dauer('tiefton', 48, 9, live ? 0.5 : 0, live, 'bandpass', live ? 2 : 0.02);
}

export const RUHETEIL = {
  ereignisse: RUHE_EREIGNISSE,
  takt(S, dt) {
    const L = S.d.lauf, mission = L.art === 'kampagne' && S.w.s.aktiv === 'first' && !L.tot, nr = L.kampagne?.schrittNr ?? 0;
    if (S.strasse1) S.strasse1.still = mission && nr >= CP02 && nr < FIZZ;   // the musician stops while the car burns
    hand(S, dt, nr, mission); ton(S, nr, mission);
  },
};
