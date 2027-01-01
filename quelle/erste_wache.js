// First Response: what Station 9 and the street do around Jonas (Justin, 31.12., first 20 minutes, section 06).
// Optional things in the station, the crew calling, the neighbour on the way, people looking at the smoke, the calm after.
// Data and events only; erste_first.js hands them to offenspiel.js (TEILE). Lines are our wording after his, in English.
import * as THREE from 'three';
import { DEPOT } from './brooklynwacheplan.js';
import { figurNetz } from './leute.js';

export const SPRECHER = {
  diaz: { name: 'Diaz', farbe: '#ffb45a' }, alte: { name: 'Mrs. Alvarez', farbe: '#d8a0c0' }, medic: { name: 'Paramedic', farbe: '#8fe0b0' },
};

// [prompt, x, z, lines]: none of them holds the mission up
export const UMSEHEN = [
  ['Drink your coffee', 54.2, 48.2, [['funke', 'Cold. I forgot it again.']]],
  ['Look at the can', 54.3, 46.8, [['funke', 'Half a FIZZ! Mango. Do not let Diaz near it.']]],
  ['Look at the crew photo', 54.3, 52.9, [['funke', 'Engine Nine. Chen blinked. Chen always blinks.']]],
  ['Check the run map', 45.25, 61.3, [['funke', 'Fulton, Water Street, Orange. Same three corners every week.']]],
  ['Talk to Diaz', 44.5, 50.5, [['diaz', 'Did you tell the Captain about the garage door?'], ['funke', 'It was like that when I got there.'], ['diaz', 'You were there when we installed it.']]],
];
export const KAFFEE = ['Coffee was just getting cold enough to drink.', 'Oh well. The coffee was cold anyway.'];   // the second one if he has tried it
export const ZURUFE = [[12, 'Keller, you coming?'], [35, 'We are leaving you here if you still want breakfast.']];
export const NACHBARIN = [18, 32];
export const GRUSS_NACHBARIN = [['alte', 'Jonas! My lamp is still broken!'], ['funke', 'Friday! This time for real!']];
export const NACHSATZ = ['alte', 'You said that last Friday too!'];   // no voice yet (MISSION_1_BESTAND, package I)
const BRAND = [2.4, 10];   // where the car burns (autobrand in erste_first.js)

const weg = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const zu = (von, nach) => Math.atan2(nach[0] - von[0], nach[1] - von[1]);

// a figure that stands about and lifts a hand once when Jonas comes close
function kollege(B, wer, ort, gier, gruss) {
  const d = B.steht(B.wehrmann(wer, ...ort, { gruppe: 'dauer', gier }), gier), steht = d.lauf;
  let t = -1;
  d.lauf = (q, dt) => {
    steht(q, dt);
    const arm = q.fig.children[0]?.teil?.arm_r, p = B.spieler;
    if (!arm || t > 1.4) return;
    if (t < 0) { if (p && weg([p.x, p.z], ort) < 3.2) { t = 0; gruss?.(); } return; }
    t += dt; arm.rotation.x = 2.5 * Math.sin(Math.min(1, t / 1.4) * Math.PI);
    const kopf = q.fig.children[0].teil.kopf; if (kopf) kopf.rotation.x = 0.3 * Math.max(0, Math.sin((t - 0.25) / 0.7 * Math.PI)) * (t < 0.95);   // and nods
  };
  return d;
}

// Mrs. Alvarez: her own painted head and clothes (very old, white bun, shawl, long skirt), a little stooped, a stick in her right hand
export function alte(B, ort, gier, gruppe = 'dauer') {
  const f = figurNetz(0x8a5a86, B.leute, null, 3, 'alvarez', { fein: true }), T = f.children[0].teil || {};
  f.scale.setScalar(0.92);
  if (T.rumpf) T.rumpf.rotation.x = -0.2;
  if (T.kopf) T.kopf.rotation.x = 0.14;
  if (T.arm_r) T.arm_r.rotation.x = 0.35;
  const holz = new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: 0.6 });
  const stock = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.86, 8), holz), griff = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.017, 8, 12, Math.PI), holz);
  stock.position.set(-0.27, 0.43, 0.19); griff.position.set(-0.27, 0.86, 0.14); griff.rotation.y = Math.PI / 2;
  f.add(stock, griff); f.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  B.ort(f, ...ort, gier);
  return B.steht(Object.assign(B._dazu(f, null, gruppe), { fig: f }), gier);
}

// a small folded paper crane, red (nothing is said about it)
function kranich() {
  const P = [[0, 0, 0.09, 0, 0, -0.09, 0, 0.035, 0], [0, 0.02, 0.03, 0.13, 0.07, 0, 0, 0.02, -0.03], [0, 0.02, -0.03, -0.13, 0.07, 0, 0, 0.02, 0.03], [0, 0, 0.09, 0, 0.09, 0.14, 0, 0.02, 0.05], [0, 0, -0.09, 0, 0.08, -0.15, 0, 0.02, -0.05]];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#d6322c', roughness: 0.7, side: THREE.DoubleSide }));
}

// the painting on the west wall of the station that seems to breathe
function wandbild(x) {
  const w = 256; x.fillStyle = '#2b1f4a'; x.fillRect(0, 0, w, w);
  x.strokeStyle = '#ffd23e'; x.lineWidth = 9; x.lineCap = 'round';
  for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(128, 236); x.quadraticCurveTo(128 + (i - 4) * 12, 150, 128 + (i - 4) * 30, 40 + Math.abs(i - 4) * 14); x.stroke(); }
  for (let i = 0; i < 14; i++) { x.fillStyle = ['#42dccb', '#e048ac', '#ff9a1e'][i % 3]; x.beginPath(); x.arc(30 + (i * 71) % 200, 30 + (i * 43) % 130, 7 + (i % 3) * 3, 0, 7); x.fill(); }
}

export const WACHE_EREIGNISSE = {
  wache(S) {
    const B = S.bild; S.wache = { t: 0, gerufen: 0, nachbarin: false };
    S.wache.diaz = kollege(B, 'wehr2', [44.5, 50.5], -1.9, () => { S.gruss = S.uhr; });
    for (const [knopf, x, z, zeilen] of UMSEHEN) S.griffe.dazu('reden', x, z, { gruppe: 'wache', knopf }).zeilen = zeilen;
  },
  // the way to the car: the neighbour, and people who already look at the smoke
  strasse(S) {
    const B = S.bild;
    // she knows him when he comes close: straightens up and lifts her free hand
    const frau = alte(B, NACHBARIN, zu(NACHBARIN, [36, 40])), T = frau.fig.children[0].teil || {}, steht = frau.lauf;
    let t = 0;
    frau.lauf = (q, dt) => {
      steht(q, dt);
      if (!S.wache?.nachbarin || t > 4) return;
      t += dt; const u = Math.min(1, t / 0.6, Math.max(0, (4 - t) / 0.8));
      if (T.rumpf) T.rumpf.rotation.x = -0.2 * (1 - u);
      if (T.arm_l) T.arm_l.rotation.x = u * (2.5 + Math.sin(t * 7) * 0.25);
    };
    [[13.5, 17], [14.6, 15.6], [13.2, 19.5]].forEach((o, i) => B.mensch(...o, i + 2, { gruppe: 'dauer', gier: zu(o, BRAND), kind: i === 1 }));
  },
  // where the driver was taken: a colleague with the can Jonas left behind
  ruhe(S) {
    const B = S.bild, o = [28, 31]; if (S.wache?.diaz) B.weg(S.wache.diaz);   // he came along
    kollege(B, 'wehr2', o, zu(o, [23, 30]), () => { S.gruss = S.uhr; });
  },
  // the city wakes up: the boy with the red crane and the wall
  morgen(S) {
    const B = S.bild, o = [22, 36], junge = B.mensch(...o, 6, { gruppe: 'dauer', kind: true, gier: zu(o, [23, 30]) });
    const vogel = kranich(); vogel.position.set(0, 1.15, 0.36); vogel.scale.setScalar(2); junge.fig.add(vogel);
    const c = document.createElement('canvas'); c.width = c.height = 256; wandbild(c.getContext('2d'));
    const karte = new THREE.CanvasTexture(c); karte.colorSpace = THREE.SRGBColorSpace;
    const stoff = new THREE.MeshStandardMaterial({ map: karte, roughness: 0.9, emissive: 0xffffff, emissiveMap: karte, emissiveIntensity: 0.15 });
    const bild = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), stoff), g = new THREE.Group(); g.add(bild);
    B.ort(g, DEPOT.x0 - 0.45, 48, -Math.PI / 2, 1.8);
    B._dazu(g, () => { stoff.emissiveIntensity = 0.18 + 0.14 * Math.sin(B.t * 1.6); bild.scale.setScalar(1 + 0.012 * Math.sin(B.t * 1.6)); }, 'dauer').eigen = true;
  },
};

export function wacheTakt(S, dt) {
  const offen = S.griffe.liste.filter((h) => h.gruppe === 'wache');
  if (S.w.s.aktiv !== 'first') { if (offen.length) S.griffe.weg('wache'); return; }
  for (const h of offen) if (h.fertig && !h.gesagt) { h.gesagt = true; if (h.knopf === UMSEHEN[0][0] && S.wache) S.wache.kalt = true; for (const [wer, text] of h.zeilen) S._funk(wer, text); }
  const M = S.wache, k = S.d.spieler.k, d = S.d.lauf.kampagne?.s?.d;
  if (!M || !d) return;
  if (d.zuruf && M.gerufen < ZURUFE.length && k.x > DEPOT.x0 && k.x < DEPOT.x1 && k.z > DEPOT.z0 && k.z < DEPOT.z1) {
    M.t += dt; const [ab, text] = ZURUFE[M.gerufen];
    if (M.t >= ab) { M.gerufen++; S._funk('diaz', text); }
  }
  if (d.unterwegs && !M.nachbarin && weg([k.x, k.z], NACHBARIN) < 9) { M.nachbarin = true; for (const [wer, text] of [...GRUSS_NACHBARIN, NACHSATZ]) S._funk(wer, text); }
}

// every line said from here, not from a mission step (for the voices, werkzeuge/figuren_liste.mjs)
export const WACHE_ZEILEN = [...UMSEHEN.flatMap((u) => u[3]), ...KAFFEE.map((text) => ['funke', text]), ...ZURUFE.map(([, text]) => ['diaz', text]), ...GRUSS_NACHBARIN];
