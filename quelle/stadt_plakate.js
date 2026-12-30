// The posters of PANTHEON's brands on the big city's side walls: which quarter shows what (Justin's storytelling text),
// all painted on one sheet and drawn as one mesh.
import * as THREE from 'three';
import { lcg } from './zufallsfolge.js';
import { strassenHoehe } from './gelaende.js';
import { waende, VIERTEL as MOTIVE_IN } from './stadtwaende.js';

const SORTEN = {
  station: ['station9', 'helden', 'mia', 'brick'], heights: ['mia', 'crown', 'akiyama', 'coin'], riverside: ['everglow', 'giant', 'cloud', 'brick'],
  downtown: ['helios', 'metro', 'helios_alt', 'voltage'], zero: ['helios_alt', 'mia', 'helios_alt', 'patch'], iron: ['voltage', 'atlas', 'patch', 'helios_alt'],
  depot: ['transit', 'mia', 'atlas', 'brick'], kraft: ['helios', 'helios_alt', 'atlas', 'voltage'], hafen: ['atlas', 'voltage', 'brick', 'patch'],
};
// head lines, small line, ground, ink, accent, picture
const BLATT = {
  station9: [['STATION 9', 'NEEDS YOU'], 'Be someone’s hero.', '#c5352b', '#fff0d8', '#ffc63e', 'helm'],
  helden: [['REAL HEROES', 'LIVE NEXT DOOR'], 'Brooklyn Fire Department', '#20344f', '#fff0d8', '#e8483a', 'helm'],
  mia: [['HAVE YOU', 'SEEN MIA?'], 'Last seen near Station 9', '#f2ead8', '#2b2430', '#c5352b', 'baer'],
  brick: [['BRICK', '& BEAN'], 'Built on coffee', '#5a3420', '#f8dca0', '#2f8f6a', 'tasse'],
  crown: [['CROWN', ''], 'The city is your canvas', '#2b2350', '#f4ead2', '#ffc63e', 'krone'],
  akiyama: [['AKIYAMA', 'PAPERWORKS'], 'Every sheet holds a story', '#efe6d2', '#33246a', '#d8372c', 'kranich'],
  coin: [['INSERT', 'COIN'], 'One more game?', '#141433', '#7fe8d8', '#ff3d8f', 'pixel'],
  everglow: [['EVERGLOW', 'CANDLES'], 'Keep the light alive', '#3a2448', '#ffe9b0', '#ff8a3a', 'kerze'],
  giant: [['LITTLE GIANT', 'TOYS'], 'Everyone needs a best friend', '#2f8f9a', '#fff0d8', '#d8963f', 'baer'],
  cloud: [['CLOUD', 'NINE'], 'A little taste of heaven', '#9fd8ee', '#2b3f6a', '#ff8ab0', 'eis'],
  helios: [['HUMANITY.', 'ELEVATED.'], 'HELIOS · Tomorrow starts today', '#16295f', '#fff6dc', '#ffc63e', 'sonne'],
  helios_alt: [['HUMANITY.', 'ELEVATED.'], 'HELIOS · Tomorrow starts today', '#16295f', '#fff6dc', '#ffc63e', 'sonne', 'EXPERIMENTED ON.'],
  metro: [['METRO 9', 'NEWS'], 'Brooklyn never sleeps', '#b0282d', '#fff6dc', '#20344f', 'neun'],
  voltage: [['HIGH', 'VOLTAGE'], 'Wake the storm', '#1c1c24', '#f5e663', '#7a48c8', 'blitz'],
  atlas: [['ATLAS', 'FREIGHT'], 'We move the world', '#e09a2c', '#23262b', '#20344f', 'kiste'],
  patch: [['P.A.T.C.H.', ''], 'Small robot. Big help.', '#e8e2c8', '#23402f', '#3fb37a', 'robo'],
  transit: [['BROOKLYN', 'TRANSIT'], 'Every journey a safe one', '#14606a', '#ffe3ae', '#e0563c', 'zug'],
};
const NAMEN = Object.keys(BLATT), SPALTEN = 8, PB = 256, PH = 384;

// { name, m (the wall), x, y, b, h, neig } for every poster
export function plakate(haeuser, eigen, viertelBei) {
  const L = [];
  for (const q of waende(haeuser, eigen, viertelBei, null)) {
    const v = viertelBei(q.x + q.nx, q.z), sorten = SORTEN[v]; if (!sorten || (MOTIVE_IN.has(v) && q.art !== 'technik')) continue;   // other walls have their own things down there
    const r = lcg(q.saat + 91); if (!MOTIVE_IN.has(v) && r() < 0.25) continue;
    const e = q.m.elements, wurzel = q.m, n = 2 + (r() * 3 | 0), start = 3.4 + r() * 1.2, erste = r() * sorten.length | 0;
    // the pavement in front of the wall, which may lie above or below the house's own ground
    const boden = strassenHoehe(q.x + e[8] * 1.2, q.z + e[10] * 1.2) + 0.14 - e[13];
    for (let i = 0; i < n; i++) { const x = start + i * 1.12; if (x > q.b - 1) break; L.push({ name: sorten[(erste + i) % sorten.length], m: wurzel, x, y: boden + 1.85 + (r() - 0.5) * 0.16, z: 0.05 + i % 2 * 0.012, b: 1.0, h: 1.5, neig: (r() - 0.5) * 0.06 }); }
  }
  return L;
}

function bild(x, art, f, i) {
  x.fillStyle = x.strokeStyle = f; x.lineWidth = 12; x.lineCap = x.lineJoin = 'round';
  const k = (a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }, v = (p) => { x.beginPath(); p.forEach(([a, b], n) => (n ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); };
  if (art === 'helm') { x.beginPath(); x.arc(0, 10, 58, Math.PI, 0); x.fill(); v([[-84, 10], [84, 10], [64, 34], [-64, 34]]); x.fillStyle = i; k(0, -16, 18); }
  else if (art === 'baer') { k(-38, -40, 20); k(38, -40, 20); k(0, -8, 48); k(0, 52, 34); x.fillStyle = i; v([[-34, 30], [34, 30], [22, 48], [-22, 48]]); v([[14, 40], [34, 84], [12, 80]]); x.fillStyle = '#2b2430'; k(-17, -16, 6); k(17, -16, 6); k(0, 4, 8); }
  else if (art === 'tasse') { v([[-52, -18], [40, -18], [28, 56], [-40, 56]]); x.beginPath(); x.arc(46, 12, 24, -1.4, 1.4); x.stroke(); x.strokeStyle = i; for (const a of [-28, 0, 28]) { x.beginPath(); x.moveTo(a, -32); x.bezierCurveTo(a + 14, -48, a - 14, -56, a + 2, -74); x.stroke(); } }
  else if (art === 'krone') { x.fillStyle = i; v([[-78, 40], [-88, -46], [-40, -6], [0, -66], [40, -6], [88, -46], [78, 40]]); x.fillRect(-78, 48, 156, 18); }
  else if (art === 'kranich') { x.fillStyle = i; v([[-86, -30], [-8, 10], [-30, 40]]); v([[-30, 40], [6, -64], [28, 26]]); v([[6, 6], [86, -40], [34, 40]]); v([[-30, 40], [34, 40], [2, 66]]); }
  else if (art === 'pixel') { x.fillStyle = i; ['00100100', '00011000', '01111110', '11011011', '11111111', '10100101', '00100100'].forEach((z, a) => [...z].forEach((p, b) => { if (p === '1') x.fillRect(-72 + b * 18, -62 + a * 18, 18, 18); })); }
  else if (art === 'kerze') { x.fillRect(-28, -8, 56, 84); x.fillStyle = i; x.beginPath(); x.moveTo(0, -80); x.bezierCurveTo(40, -40, 26, -18, 0, -18); x.bezierCurveTo(-26, -18, -34, -42, 0, -80); x.fill(); }
  else if (art === 'eis') { x.fillStyle = '#c2914a'; v([[-34, 6], [34, 6], [0, 84]]); x.fillStyle = i; k(-20, -6, 26); k(20, -6, 26); x.fillStyle = '#fff6dc'; k(0, -38, 28); }
  else if (art === 'sonne') { x.fillStyle = x.strokeStyle = i; k(0, 0, 36); for (let n = 0; n < 12; n++) { const a = n / 12 * 6.283; x.beginPath(); x.moveTo(Math.cos(a) * 50, Math.sin(a) * 50); x.lineTo(Math.cos(a) * 80, Math.sin(a) * 80); x.stroke(); } }
  else if (art === 'neun') { k(0, 0, 70); x.fillStyle = i; x.font = '900 110px "Arial Black", Arial, sans-serif'; x.fillText('9', 0, 6); }
  else if (art === 'blitz') v([[18, -78], [-42, 10], [-4, 10], [-22, 80], [46, -16], [6, -16]]);
  else if (art === 'kiste') { x.fillRect(-60, -48, 120, 104); x.strokeStyle = i; x.strokeRect(-60, -48, 120, 104); x.beginPath(); x.moveTo(-60, -48); x.lineTo(60, 56); x.moveTo(60, -48); x.lineTo(-60, 56); x.stroke(); }
  else if (art === 'robo') { x.fillRect(-48, -34, 96, 76); x.fillStyle = i; k(-20, -6, 14); k(20, -6, 14); x.strokeStyle = i; x.beginPath(); x.moveTo(0, -34); x.lineTo(0, -64); x.stroke(); k(0, -68, 10); x.fillStyle = f; x.fillRect(-36, 46, 20, 30); x.fillRect(16, 46, 20, 30); }
  else if (art === 'zug') { x.beginPath(); x.roundRect(-58, -66, 116, 118, 24); x.fill(); x.fillStyle = '#bfeaf4'; x.fillRect(-42, -46, 36, 36); x.fillRect(6, -46, 36, 36); x.fillStyle = i; k(-28, 22, 11); k(28, 22, 11); x.beginPath(); x.moveTo(-32, 58); x.lineTo(-56, 84); x.moveTo(32, 58); x.lineTo(56, 84); x.stroke(); }
}

export function plakatNetz(liste) {
  const c = document.createElement('canvas'), H = Math.ceil(NAMEN.length / SPALTEN) * PH; c.width = SPALTEN * PB; c.height = H; const x = c.getContext('2d'), r = lcg(9);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  NAMEN.forEach((name, n) => {
    const [kopf, zeile, grund, tinte, akzent, art, ueber] = BLATT[name];
    x.save(); x.translate(n % SPALTEN * PB, (n / SPALTEN | 0) * PH); x.beginPath(); x.rect(0, 0, PB, PH); x.clip();
    x.fillStyle = grund; x.fillRect(0, 0, PB, PH); x.strokeStyle = akzent; x.lineWidth = 8; x.strokeRect(12, 12, PB - 24, PH - 24);
    x.save(); x.translate(PB / 2, 122); bild(x, art, tinte, akzent); x.restore();
    x.fillStyle = tinte; kopf.forEach((t, i) => { x.font = `900 44px "Arial Black", Arial, sans-serif`; x.fillText(t, PB / 2, 246 + i * 48, PB - 36); });
    x.font = '700 22px Arial, sans-serif'; x.fillText(zeile, PB / 2, 344, PB - 32);
    if (ueber) { x.strokeStyle = '#e8285a'; x.lineWidth = 13; x.beginPath(); x.moveTo(24, 286); x.lineTo(PB - 20, 300); x.stroke(); x.translate(PB / 2, 190); x.rotate(-0.16); x.font = '900 30px "Arial Black", Arial, sans-serif'; x.lineWidth = 9; x.strokeStyle = '#23102a'; x.strokeText(ueber, 0, 0, PB - 16); x.fillStyle = '#ff4a7a'; x.fillText(ueber, 0, 0, PB - 16); x.setTransform(1, 0, 0, 1, n % SPALTEN * PB, (n / SPALTEN | 0) * PH); }
    // weather: folds, rain streaks and a torn corner
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(${i % 2 ? '255,245,225' : '60,30,50'},${0.05 + r() * 0.08})`; x.fillRect(r() * PB, r() * PH, 2 + r() * 5, 10 + r() * 60); }
    x.globalCompositeOperation = 'destination-out'; const ecke = n % 3 ? PB : 0, weit = 26 + r() * 46; x.beginPath(); x.moveTo(ecke, 0); x.lineTo(ecke + (ecke ? -weit : weit), 0); x.lineTo(ecke + (ecke ? -weit * 0.4 : weit * 0.4), weit * 0.45); x.lineTo(ecke, weit * 0.8); x.fill();
    x.restore();
  });
  const p = [], uv = [], nrm = [], ix = [], v = new THREE.Vector3(), q = new THREE.Vector3(), dreh = new THREE.Matrix4();
  for (const s of liste) {
    const m = s.m.clone().multiply(dreh.makeRotationZ(s.neig).setPosition(s.x, s.y, s.z)), n = NAMEN.indexOf(s.name), i = p.length / 3;
    q.set(0, 0, 1).transformDirection(m);
    for (const [u, w] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { v.set((u - 0.5) * s.b, (w - 0.5) * s.h, 0).applyMatrix4(m); p.push(v.x, v.y, v.z); nrm.push(q.x, q.y, q.z); uv.push((n % SPALTEN + 0.008 + u * 0.984) / SPALTEN, 1 - ((n / SPALTEN | 0) * PH + 2 + (1 - w) * (PH - 4)) / H); }
    ix.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const me = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.75, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2 })); me.name = 'st_plakate'; me.receiveShadow = true; return me;
}
