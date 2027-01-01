// First Response: the life Jonas runs through on his way to the crash (vorgaben/erste-20-minuten.md, section 06,
// 01:45–03:00). A tall column of smoke, a police car with its light, a cyclist who swerves round a delivery van, a dog
// that drags its owner to a food cart, school kids at the kerb, the musician playing, a shutter going up, two workers at
// a broken fuse box, and a train overhead. Data and events only; erste_first.js hands them to offenspiel.js (TEILE).
// Everything lives in the group 'vorher' of nach_dem_riss.js and is gone with it when the sky tears.
import * as THREE from 'three';
import { kiste, stoff, weich, klemm } from './offenbild.js';
import { ladeFahrzeuge, fahrzeugStoff, Wagenpark, neige } from './fahrzeuge.js';
import { VORHER, TUER } from './nach_dem_riss.js';
import { drall } from './brooklynplan.js';
import { DEPOT } from './brooklynwacheplan.js';
import { tierLaut } from './tierklang.js';

export const ORTE = {
  rauch: [2.4, 10], polizei: [5.2, 2.6], lieferwagen: [[6.4, 26], [4.4, 23]], radweg: [[3.8, 40], [4, 30], [1.8, 26], [0.6, 23], [0.6, 21.4], [1.8, 20], [6.8, 18]],
  imbiss: [14.2, 36.6], kinder: [12.6, 22.4], arbeiter: [[27.2, 28.5], [28.7, 28.3]], kasten: [27.8, 27.2], bahnsteig: [17, 26],
};
const NAH = { rad: 24, laden: 30, musik: 26, arbeiter: 24, streit: 15 };
const TUERE = { seite: 1.02, vorn: 1.6 };   // the driver's door: from the middle of the van to its street side and its hinge
export const STRASSE_ZEILEN = [
  ['radlerin', 'Mirrors! That is what they are for!'],
  ['arbeiter1', 'Same line again.'],
  ['arbeiter2', 'The folks up there have had power since yesterday.'],
];
const GRUPPE = 'vorher';

const abstand = (p, o) => Math.hypot(p.x - o[0], p.z - o[1]);
const zu = (von, nach) => Math.atan2(nach[0] - von[0], nach[1] - von[1]);
function ding(S, o, ort, gier = 0, hoch = 0) { S.bild.ort(o, ...ort, gier, hoch); const d = S.bild._dazu(o, null, GRUPPE); d.eigen = true; return d; }
function mensch(S, ort, i, o = {}) { return S.bild.mensch(...ort, i, { gruppe: GRUPPE, ...o }); }
const teile = (d) => d.fig.children[0]?.teil || {};

// a soft round puff, painted once
let _wolke = null;
function wolke() {
  if (_wolke) return _wolke;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 31);
  g.addColorStop(0, '#fff'); g.addColorStop(0.7, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return (_wolke = new THREE.CanvasTexture(c));
}

// the column that is seen over the roofs and the elevated line; it thins out once the fire is out
function rauch(S) {
  const B = S.bild, o = new THREE.Group();
  const R = Array.from({ length: 14 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: wolke(), color: 0x3a2f48, transparent: true, depthWrite: false })); s.userData.p = i / 14; o.add(s); return s; });
  const d = ding(S, o, ORTE.rauch); d.stark = 1;
  d.lauf = (q, dt) => {
    const brennt = B.wagen?.feuer?.s ?? 1; q.stark += ((brennt > 0.05 ? 1 : 0.12) - q.stark) * Math.min(1, dt * 0.5);
    for (const s of R) {
      const p = (s.userData.p + B.t * 0.045) % 1;
      s.position.set(p * p * 7 + Math.sin(p * 9 + s.userData.p * 11) * 0.8, 3.5 + p * 30, Math.sin(p * 6 + s.userData.p * 7) * 0.9);
      s.scale.setScalar(2.4 + p * 8.5); s.material.opacity = 0.9 * q.stark * Math.min(1, p * 8) * (1 - p);
    }
  };
  d.lauf(d, 0);
}

// vehicles of the street picture (same models as the traffic). liste: { typ, x, z, a, farbe, blaulicht, blinker }
let _stoff = null;
function wagen(S, liste, lauf) {
  const halter = new THREE.Group(), d = S.bild._dazu(halter, null, GRUPPE); let park = null;
  for (const w of liste) Object.assign(w, { farbe: new THREE.Color(w.farbe || '#fbf6e8'), m: new THREE.Matrix4(), weg: 0, lenk: 0, bremse: 0, licht: 0, blinker: 0, blaulicht: w.blaulicht || 0 });
  if (typeof document !== 'undefined') ladeFahrzeuge().then((n) => { park = new Wagenpark(halter, n, { plaetze: 1, stoff: _stoff ||= fahrzeugStoff({ schmutz: 0.3 }) }); });
  d.lauf = (q, dt) => {
    lauf?.(dt);
    for (const w of liste) neige(w.x, w.z, w.a, 1.4, w.m);
    const c = S.d.kamera || S.d.spiel.kamera; if (park && c) park.zeichne(liste, c.position);
  };
  return d;
}

// the delivery van pulls out of the kerb just as the cyclist comes; she swerves round it and stops to look at the smoke
export function entlang(weg, s) {
  for (let i = 1; i < weg.length; i++) {
    const a = weg[i - 1], b = weg[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (s <= l || i === weg.length - 1) { const u = klemm(s / l); return { x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, w: Math.atan2(b[0] - a[0], b[1] - a[1]), ende: i === weg.length - 1 && s >= l }; }
    s -= l;
  }
}
const winkel = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
function rad(S) {
  const V = S.davor, M = S.strasse1;
  const [a, b] = ORTE.lieferwagen, auto = { typ: 'lieferwagen', x: a[0], z: a[1], a: Math.PI / 2, farbe: '#e0a030' };
  wagen(S, [auto], (dt) => {
    if (M.rad === null) return;
    const u = weich(klemm((M.rad - 0.6) / 2.2));
    tuer.rotation.y = -1.25 * (weich(klemm((M.rad - 2.7) / 0.4)) - weich(klemm((M.rad - 6) / 1)));
    fahrer.visible = M.rad > 2.6;
    auto.x = a[0] + (b[0] - a[0]) * u; auto.z = a[1] + (b[1] - a[1]) * u; auto.a = Math.PI / 2 + Math.sin(u * Math.PI) * 0.45; auto.weg = u * 6; auto.blinker = u < 1 ? (M.rad * 2) % 1 : 0; auto.bremse = u >= 1 ? 1 : 0;
  });
  // the driver's door, hinged at the front, and the driver who opens it without looking
  const tuer = new THREE.Group(), blatt = kiste(0.07, 1.75, 0.95, stoff('#e0a030', 0.5, 0.3)), fenster = kiste(0.08, 0.42, 0.7, stoff('#2c3a48', 0.2, 0.4));
  blatt.position.set(0, 0.875, 0.48); fenster.position.set(0, 1.38, 0.48); tuer.add(blatt, fenster);
  ding(S, tuer, [b[0] - TUERE.seite, b[1] - TUERE.vorn], 0, 0.35);
  const fahrer = mensch(S, [b[0] - TUERE.seite - 0.25, b[1] - TUERE.vorn + 0.75], 5, { gier: -Math.PI / 2, farbe: '#6a7a8a' }).fig; fahrer.visible = false;
  // spokes turn with the road, the pedals go round under her feet
  const rahmen = V.rad.o.children[0], metall = stoff('#c9ced4', 0.35, 0.8);
  const speichen = rahmen.children.filter((m) => m.geometry.type === 'TorusGeometry');
  for (const m of speichen) for (let i = 0; i < 4; i++) { const s = kiste(0.62, 0.008, 0.008, metall); s.rotation.z = i * Math.PI / 4; m.add(s); }
  const pedale = [1, -1].map((z) => { const p = kiste(0.11, 0.025, 0.07, stoff('#22252c', 0.7)); p.position.z = z * 0.11; rahmen.add(p); return p; });
  const drehe = (s) => { for (const m of speichen) m.rotation.z = -s / 0.32; pedale.forEach((p, i) => { const w = -s * 2 + i * Math.PI; p.position.x = Math.cos(w) * 0.15; p.position.y = 0.36 + Math.sin(w) * 0.15; }); };
  drehe(0);
  // rider and bike as one: the bike's front is its +x, people look along +z
  const F = V.radlerin.fig, R = V.rad.o, T = teile(V.radlerin);
  const sitz = (x, z, w, tritt) => {
    F.position.set(x, S.bild.boden(x, z) + 0.06, z); F.rotation.y = w;
    R.position.set(x, S.bild.boden(x, z), z); R.rotation.y = w - Math.PI / 2;
    for (const [n, v] of [['l', 0], ['r', Math.PI]]) { if (T['bein_' + n]) T['bein_' + n].rotation.x = 0.75 + Math.sin(tritt + v) * 0.35; if (T['arm_' + n]) T['arm_' + n].rotation.x = 0.85; }
    if (T.rumpf) T.rumpf.rotation.x = -0.25;
  };
  V.rad.o.rotation.order = 'YXZ';
  const p0 = entlang(ORTE.radweg, 0); let w = p0.w, s = 0;
  sitz(p0.x, p0.z, w, 0);
  let klingel = false, ruf = false;
  // in the calm she gets back on and rides away up the avenue (erste_ruhe.js)
  M.fort = () => {
    let u = 0; const ab = [F.position.x - 0.55, F.position.z], weg = [ab, [4, 30], [3.8, 55], [3.8, 95]];
    V.radlerin.lauf = (q, dt) => { u += 4.2 * dt; const p = entlang(weg, u); sitz(p.x, p.z, p.w, u * 4); drehe(u); if (p.ende) F.visible = R.visible = false; };
  };
  V.radlerin.lauf = (q, dt) => {
    if (M.rad === null) return;
    M.rad += dt; s += 5.2 * dt;
    const p = entlang(ORTE.radweg, s), alt = w; w = winkel(w, p.w, Math.min(1, dt * 8));
    if (!klingel && M.rad > 2.85) { klingel = true; const K = S.d.klang; if (K.ctx && abstand(S.d.spieler.k, [p.x, p.z]) < 30) for (const bei of [0, 0.16]) K._ton('triangle', 2350, 2300, 0.4, 0.07, { bei, an: 0.003 }); }
    if (!ruf && M.rad > 3.5) { ruf = true; if (abstand(S.d.spieler.k, [p.x, p.z]) < 30) S._funk(...STRASSE_ZEILEN[0]); }
    if (T.kopf) T.kopf.rotation.y = 2.1 * weich(klemm((M.rad - 3.6) / 0.35)) * (1 - weich(klemm((M.rad - 4.8) / 0.4)));   // the look back comes late
    if (!p.ende) {
      sitz(p.x, p.z, w, s * 4); drehe(s);
      const schraeg = Math.max(-0.3, Math.min(0.3, (winkel(alt, w, 1) - alt) / Math.max(dt, 1e-3) * 0.25));
      F.rotation.z = -schraeg; R.rotation.x = -schraeg;
      return;
    }
    // off the saddle, the bike beside her, eyes on the smoke
    F.rotation.z = R.rotation.x = 0;
    if (T.rumpf) T.rumpf.rotation.x = 0;
    for (const n of ['l', 'r']) { T['bein_' + n]?.rotation.set(0, 0, 0); T['arm_' + n]?.rotation.set(0, 0, 0); }
    F.position.set(p.x + 0.55, S.bild.boden(p.x + 0.55, p.z), p.z);
    S.bild.steht(V.radlerin, zu([p.x, p.z], ORTE.rauch));
  };
}

// a food cart, and the dog that wants to be there
function imbiss(S) {
  const o = new THREE.Group(), blech = stoff('#d9d4c8', 0.4, 0.5), rot = stoff('#c8452c', 0.6), gelb = stoff('#ffd23e', 0.6), dunkel = stoff('#22252c', 0.7);
  const kasten = kiste(1.5, 0.65, 0.75, blech); kasten.position.y = 0.72; const band = kiste(1.52, 0.14, 0.77, rot); band.position.y = 0.9; o.add(kasten, band);
  for (const x of [-0.55, 0.55]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 18), dunkel); r.position.set(x, 0.27, 0.41); o.add(r); }
  const mast = kiste(0.05, 1.3, 0.05, dunkel); mast.position.set(0.4, 1.7, -0.1); o.add(mast);
  for (let i = 0; i < 8; i++) { const k = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.34, 1, 1, true, i * Math.PI / 4, Math.PI / 4), i % 2 ? rot : gelb); k.material.side = THREE.DoubleSide; k.position.set(0.4, 2.45, -0.1); o.add(k); }
  for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.22, 3, 8), stoff('#a8582c', 0.5)); w.rotation.z = Math.PI / 2; w.position.set(-0.5 + i * 0.12, 1.09, 0.1 + (i % 2) * 0.12); w.rotation.y = 1.2; o.add(w); }
  ding(S, o, ORTE.imbiss, -0.5);
  mensch(S, [ORTE.imbiss[0] - 0.1, ORTE.imbiss[1] - 0.85], 2, { gier: -0.3, farbe: '#d8d0c0' });

  const V = S.davor, H = V.halter, D = V.hund, T = teile(H), start = VORHER.halter;
  const leine = kiste(0.015, 0.015, 1, stoff('#7a2a22', 0.8)); ding(S, leine, start);
  let t = 0, laut = 2;
  H.lauf = (q, dt) => {
    t += dt; laut -= dt;
    // every few seconds a lunge: the dog first, the man a moment later, then both settle back
    const zyk = t % 3.4, hund = weich(klemm(zyk / 0.35)) * (1 - weich(klemm((zyk - 2.2) / 1.1))), mann = weich(klemm((zyk - 0.25) / 0.5)) * (1 - weich(klemm((zyk - 2.4) / 1)));
    const w = zu(start, ORTE.imbiss), sx = Math.sin(w), sz = Math.cos(w);
    const hx = start[0] + sx * (0.95 + 1.1 * hund), hz = start[1] + sz * (0.95 + 1.1 * hund);
    D.o.position.set(hx, S.bild.boden(hx, hz) + Math.abs(Math.sin(t * 11)) * 0.06 * hund, hz); D.o.rotation.y = w;
    const mx = start[0] + sx * 0.65 * mann, mz = start[1] + sz * 0.65 * mann;
    H.fig.position.set(mx, S.bild.boden(mx, mz), mz); H.fig.rotation.y = w;
    if (T.rumpf) T.rumpf.rotation.x = -0.28 * mann;   // pulled forward
    if (T.arm_r) T.arm_r.rotation.x = 0.7 + 0.7 * hund;
    if (T.bein_l) { const schritt = Math.sin(zyk * 12) * 0.5 * (zyk > 0.25 && zyk < 0.75 ? 1 : 0); T.bein_l.rotation.x = schritt; T.bein_r.rotation.x = -schritt; }
    const y = S.bild.boden(mx, mz), von = new THREE.Vector3(mx - sz * 0.22, y + 0.95, mz + sx * 0.22), nach = new THREE.Vector3(hx, S.bild.boden(hx, hz) + 0.42, hz);
    leine.position.copy(von).add(nach).multiplyScalar(0.5); leine.scale.z = von.distanceTo(nach); leine.lookAt(nach);
    if (laut <= 0 && S.d.klang.ctx && abstand(S.d.spieler.k, start) < 16) { laut = 3.4; tierLaut(S.d.klang, { art: 'bellen', x: hx, z: hz, hoch: 1.4 }, S.d.spieler.k); }
  };
}

// three school kids with bags and a grown-up at the kerb, waiting to cross
function schule(S) {
  const [x, z] = ORTE.kinder, west = [x - 10, z];
  ['#e8416a', '#42dccb', '#ffbc48'].forEach((farbe, i) => {
    const d = mensch(S, [x + (i % 2) * 0.35, z + (i - 1) * 0.8], i + 1, { kind: true, gier: zu([x, z], west), farbe }), T = teile(d), g0 = d.fig.rotation.y;
    const ranzen = kiste(0.34, 0.4, 0.2, stoff(['#3a6ac8', '#c8382c', '#3f8f5a'][i], 0.7)); ranzen.position.set(0, 1.12, -0.24); d.fig.add(ranzen);
    let t = i * 1.9;
    d.lauf = (q, dt) => {
      t += dt;
      const dreh = i === 1 ? zu([x, z], ORTE.rauch) - g0 : Math.sin(t * 0.9 + i * 2) * 0.7;   // one has seen the smoke, the others chatter
      d.fig.rotation.y = winkel(d.fig.rotation.y, g0 + dreh, Math.min(1, dt * 3));
      d.fig.position.y = S.bild.boden(d.fig.position.x, d.fig.position.z) + (i === 2 ? Math.max(0, Math.sin(t * 5)) * 0.09 : 0);
      if (T.arm_r && i === 1) T.arm_r.rotation.x = 1.5;   // and points at it
    };
  });
  mensch(S, [x + 0.9, z - 0.2], 3, { gier: zu([x, z], ORTE.rauch) });
}

// the musician by his open case: strumming, and a few notes where Jonas can hear them
const AKKORDE = [[196, 247, 294], [220, 262, 330], [175, 220, 262], [196, 247, 392]];
function musik(S) {
  const m = S.davor.musiker, T = teile(m), ort = VORHER.musiker;
  const koffer = new THREE.Group(), deckel = kiste(0.95, 0.04, 0.4, stoff('#3a2418', 0.8)), boden = kiste(0.95, 0.1, 0.4, stoff('#22252c', 0.8)), samt = kiste(0.87, 0.02, 0.32, stoff('#7a2a5a', 0.9));
  boden.position.y = 0.05; samt.position.y = 0.11; deckel.position.set(0, 0.24, -0.27); deckel.rotation.x = 1.2; koffer.add(boden, samt, deckel);
  for (let i = 0; i < 7; i++) { const c = kiste(0.05, 0.012, 0.05, stoff('#d6a23c', 0.3, 0.8)); c.position.set(-0.3 + i * 0.1, 0.125, Math.sin(i * 7) * 0.1); koffer.add(c); }
  ding(S, koffer, [ort[0] + 0.75, ort[1] - 0.15], zu(ort, [30, 30]));
  let t = 0, schlag = 0;
  const steht = m.lauf;
  m.lauf = (q, dt) => {
    steht?.(q, dt); t += dt; schlag -= dt;
    if (T.arm_r) T.arm_r.rotation.x = 0.75 + Math.sin(t * 9) * 0.22;
    if (T.arm_l) T.arm_l.rotation.x = 0.95;
    if (T.kopf) T.kopf.rotation.x = Math.sin(t * 4.5) * 0.07;
    if (schlag > 0 || S.strasse1.still) return;
    schlag = 0.65;
    const K = S.d.klang, weit = abstand(S.d.spieler.k, ort);
    if (!K.ctx || weit > NAH.musik) return;
    const laut = 0.045 * (1 - weit / NAH.musik), akkord = AKKORDE[Math.floor(t / 2.6) % AKKORDE.length];
    akkord.forEach((f, i) => K._ton('triangle', f, f, 0.55, laut, { bei: i * 0.04, an: 0.004, tp: 1800 }));
  };
}

// the shopkeeper winds the shutter up (the same door is jammed after the rift)
function laden(S) {
  const o = new THREE.Group(), blech = stoff('#8b93a6', 0.45, 0.6), rahmen = stoff('#4a3a34', 0.7);
  for (const x of [-0.72, 0.72]) { const s = kiste(0.1, 2.35, 0.12, rahmen); s.position.set(x, 1.175, 0); o.add(s); }
  const kasten = kiste(1.6, 0.3, 0.24, rahmen); kasten.position.y = 2.45; o.add(kasten);
  const latten = Array.from({ length: 13 }, (_, i) => { const l = kiste(1.34, 0.165, 0.06, blech); o.add(l); return l; });
  ding(S, o, [TUER[0] + 0.42, TUER[1] + 0.45], Math.PI / 2 + drall(TUER[1]));   // just in front of the wall
  const m = S.davor.laden, T = teile(m), M = S.strasse1;
  const stelle = (auf) => latten.forEach((l, i) => { const y = 2.22 - i * 0.17 * (1 - auf) - auf * 0.02 * i; l.position.y = y; l.visible = auf < 0.93 || i < 2; });
  stelle(0);
  m.fig.position.set(TUER[0] + 1.05, m.fig.position.y, TUER[1] + 1.35); m.fig.rotation.y = -Math.PI / 2;
  let t = 0;
  m.lauf = (q, dt) => {
    if (M.laden === null || M.laden >= 5) return;
    M.laden += dt; t += dt;
    const auf = klemm((M.laden - 0.3) / 4);
    stelle(auf * 0.95);
    for (const [n, v] of [['l', 0], ['r', Math.PI]]) if (T['arm_' + n]) T['arm_' + n].rotation.x = auf < 1 ? 1.9 + Math.sin(t * 7 + v) * 0.6 : 0;
    if (auf >= 1) S.bild.steht(m);
  };
}

// two workers at the fuse box by the market, each sure it is the other's fault; now and then it spits sparks
function arbeiter(S) {
  const L = ORTE.arbeiter.map((o, i) => {
    const d = mensch(S, o, 4 + i, { gier: zu(o, ORTE.arbeiter[1 - i]), farbe: '#e8761e' });
    S.bild.helm(d.fig, '#ffd23e'); return d;
  });
  helios(S);
  let t = 0, funke = 1;
  L.forEach((d, i) => {
    const T = teile(d), zumAndern = d.fig.rotation.y, zumKasten = zu(ORTE.arbeiter[i], ORTE.kasten);
    d.lauf = (q, dt) => {
      if (i === 0) { t += dt; funke -= dt; if (funke <= 0) { funke = 0.8 + (t % 1.7); const [x, z] = ORTE.kasten; if (abstand(S.d.spieler.k, ORTE.kasten) < NAH.arbeiter) S.d.funken(x, S.bild.boden(x, z) + 1.25, z + 0.4); } }
      // they take turns: one argues with both hands, the other points at the box
      const redet = Math.floor(t / 2.4) % 2 === i, seit = S.strasse1.streit === null ? 99 : S.strasse1.streit += i ? 0 : dt;
      d.fig.rotation.y = winkel(d.fig.rotation.y, redet ? zumAndern : zumKasten, Math.min(1, dt * 5));
      if (T.arm_r) { T.arm_r.rotation.x = redet ? 1.1 + Math.sin(t * 8) * 0.4 : 1.35; T.arm_r.rotation.z = redet ? 0.35 : 0; }
      if (T.arm_l) { T.arm_l.rotation.x = redet ? 0.9 + Math.sin(t * 8 + 2) * 0.4 : 0; T.arm_l.rotation.z = redet ? -0.35 : 0; }
      if (T.kopf) T.kopf.rotation.x = i === 0 && seit > 2.6 && seit < 5.5 ? -0.55 : redet ? Math.sin(t * 6) * 0.08 : 0.18;   // the first one looks up at the screen
    };
  });
}

// clean, bright and far too pleased with itself, right above the broken box
function helios(S) {
  const o = new THREE.Group(), [x, z] = ORTE.kasten;
  const c = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  let karte = null;
  if (c) {
    c.width = 512; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#e5f0ed'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#5ccfd0'; g.fillRect(0, 200, 512, 56);
    g.textAlign = 'center'; g.fillStyle = '#233346'; g.font = '700 96px sans-serif'; g.fillText('HELIOS', 256, 104); g.font = '600 40px sans-serif'; g.fillText('UNLIMITED ENERGY', 256, 166);
    karte = new THREE.CanvasTexture(c); karte.colorSpace = THREE.SRGBColorSpace;
  }
  const bild = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: karte, color: 0xd8d8d8 })); bild.position.y = 3.35;
  const rand = kiste(2.52, 1.32, 0.08, stoff('#22252c', 0.6)); rand.position.set(0, 3.35, -0.05); o.add(bild, rand);
  for (const s of [-1.1, 1.1]) { const m = kiste(0.07, 2.75, 0.07, stoff('#4a515c', 0.5, 0.6)); m.position.set(s, 1.37, -0.06); o.add(m); }
  ding(S, o, [x, z - 0.35]);
}

// the first step out of the hall: the eye takes a moment to get used to the sun, and dust hangs in the gate
function tor(S) {
  const n = 70, pos = new Float32Array(n * 3), [x0, x1] = DEPOT.tore[0];
  for (let i = 0; i < n; i++) { const r = (k) => (Math.sin(i * k) * 43758.5) % 1; pos.set([x0 + Math.abs(r(12.9)) * (x1 - x0), 0.4 + Math.abs(r(78.2)) * 3, DEPOT.z0 - 1.6 + Math.abs(r(37.7)) * 2.4], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const staub = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffe2b0', size: 0.025, transparent: true, opacity: 0.7, depthWrite: false }));
  const d = S.bild._dazu(staub, () => { staub.position.y = Math.sin(S.bild.t * 0.35) * 0.12; staub.position.x = Math.sin(S.bild.t * 0.21) * 0.15; }, GRUPPE); d.eigen = true;
  const blatt = kiste(0.42, 0.012, 0.3, stoff('#d9d2c0', 0.9)), zeile = kiste(0.34, 0.004, 0.05, stoff('#3a3a40', 0.9)); zeile.position.set(0, 0.009, -0.09); blatt.add(zeile);
  ding(S, blatt, [37.6, 42.4], 0.5, 0.02);
}

// crates the van is there for
function kisten(S) {
  const o = new THREE.Group(), holz = stoff('#a8783a', 0.8);
  for (const [x, y, z, w] of [[0, 0.22, 0, 0.1], [0.55, 0.22, 0.1, -0.2], [0.2, 0.66, 0.03, 0.35]]) { const k = kiste(0.48, 0.44, 0.4, holz); k.position.set(x, y, z); k.rotation.y = w; o.add(k); }
  ding(S, o, [ORTE.lieferwagen[1][0] + 0.6, ORTE.lieferwagen[1][1] - 2.2]);
}

// 1 = as the sky sets it. inHalle: still inside Station 9; aus: seconds since he stepped out; zug: a car of Line A right overhead
export function belichtung(aus, zug, t) {
  const tritt = aus < 0.7 ? 0.38 * Math.sin(Math.min(1, aus / 0.7) * Math.PI) : 0;
  const schatten = zug ? 0.13 * Math.max(0, Math.sin(t * 13)) : 0;
  return (1 + tritt) * (1 - schatten);
}

// exposure while he runs, and the striped shadow that races over the street while a train crosses above
function licht(S, dt) {
  const M = S.strasse1, r = S.d.spiel.himmel?.renderer, k = S.d.spieler.k;
  const drin = k.x > DEPOT.x0 && k.x < DEPOT.x1 && k.z > DEPOT.z0 && k.z < DEPOT.z1;
  if (drin) M.warDrin = true; else if (M.warDrin) { M.warDrin = false; M.aus = 0; }
  M.aus += dt; M.t += dt;
  let zug = null;
  for (const z of S.d.spiel.unterwegs?.bahn.zuege || []) for (const w of z.wagen) if (z.v > 1 && Math.hypot(w.x - k.x, w.z - k.z) < 11) zug = w;
  if (r) {
    const f = belichtung(M.aus, zug && !drin, M.t);
    if (f !== 1) { M.basis ??= r.toneMappingExposure; r.toneMappingExposure = M.basis * f; }
    else if (M.basis !== null) { r.toneMappingExposure = M.basis; M.basis = null; }
  }
  M.streifen.visible = !!zug;
  if (zug) { M.streifen.position.set(zug.x, S.bild.boden(zug.x, zug.z) + 0.03, zug.z); M.streifen.rotation.y = -zug.a; }
}
function streifen(S) {
  const o = new THREE.Group(), dunkel = new THREE.MeshBasicMaterial({ color: '#141a2c', transparent: true, opacity: 0.28, depthWrite: false });
  for (let i = -5; i <= 5; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 5.4), dunkel); m.rotation.x = -Math.PI / 2; m.position.x = i * 1.15; o.add(m); }
  o.visible = false; const d = S.bild._dazu(o, null, GRUPPE); d.eigen = true; return o;
}

// a train overhead in the first seconds of the run
export function zugVorbei(bahn, ort = ORTE.bahnsteig, frist = [40, 90]) {
  if (!bahn?.dienst) return false;
  for (let a = 0; a < 1; a += 0.01) {
    bahn.stelleAuf(a);
    for (const z of bahn.zuege) { const q = z.g.nah(...ort, {}), d = z.g._mod(q.s - z.s); if (d > frist[0] && d < frist[1]) return true; }
  }
  return false;
}

export const STRASSE_EREIGNISSE = {
  // after 'strasse' (erste_wache.js) and 'vorher' (nach_dem_riss.js), which put the people here
  leben(S, e, still) {
    if (!S.davor) return;
    S.strasse1 = { rad: null, laden: null, zug: false, streit: null, t: 0, aus: 9, warDrin: false, basis: null, streifen: null };
    const B = S.bild;
    rauch(S);
    const polizei = { typ: 'polizei', x: ORTE.polizei[0], z: ORTE.polizei[1], a: 0.35, blaulicht: 0.01 };
    wagen(S, [polizei], (dt) => { polizei.blaulicht += dt * 2.3; });
    rad(S); imbiss(S); schule(S); musik(S); laden(S); arbeiter(S); tor(S); kisten(S);
    S.strasse1.streifen = streifen(S);
    if (still) S.strasse1.zug = true;
  },
};

// the things that wait for Jonas to come close, so that he sees them happen
export function strasseTakt(S, dt) {
  const M = S.strasse1;
  if (!M) return;
  if (S.w.s.aktiv !== 'first') { if (M.basis !== null) { S.d.spiel.himmel.renderer.toneMappingExposure = M.basis; M.basis = null; } return; }
  licht(S, dt);
  const k = S.d.spieler.k, d = S.d.lauf.kampagne?.s?.d;
  if (!d?.unterwegs) return;
  if (!M.zug) { M.zug = true; zugVorbei(S.d.spiel.unterwegs?.bahn); }
  if (M.rad === null && abstand(k, ORTE.lieferwagen[1]) < NAH.rad) M.rad = 0;
  if (M.laden === null && abstand(k, TUER) < NAH.laden) M.laden = 0;
  if (M.streit === null && abstand(k, ORTE.kasten) < NAH.streit) { M.streit = 0; S._funk(...STRASSE_ZEILEN[1]); S._spaeter(2.4, () => { if (S.w.s.aktiv === 'first') S._funk(...STRASSE_ZEILEN[2]); }); }
}
