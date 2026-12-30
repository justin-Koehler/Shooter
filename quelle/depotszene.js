// Das Bahndepot hinter Ballast im Hauptmenü: Werkhalle mit Gleisen, vorbeifahrendem Zug, Wartungssteg, Schweißfunken und Dampf.
// Zur Kamera (+z) offen, sonst geschlossen. Figur steht im Ursprung auf y = 0. Alles in gruppe, keine Lichter mit Schatten.
import * as THREE from 'three';
import { Knoten, alsFigur, F, GLUT } from './ballastbau.js';

const H = Math.PI / 2, LINKS = -13, RECHTS = 9, HINTEN = -10.5, DACH = 6.6, GLEIS = -5.6;
const PETROL = '#2b5a62', PETROLH = '#3d7a80', BETON = '#4c4a5a', ZIEGEL = '#a4513b', WARM = '#ffc56b';
const leinwand = (b, h, tu, farbe = true) => { if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = b; c.height = h; tu(c.getContext('2d'), b, h); const t = new THREE.CanvasTexture(c); if (farbe) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const glatt = (o) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, ...o }); m.defines = { ...m.defines, COMIC_GLATT: 1 }; return m; };

function ziegel() {   // gemalte Ziegel mit Fugen, einzelne Steine heller oder verrußt
  const t = leinwand(512, 512, (x) => {
    x.fillStyle = '#5b3340'; x.fillRect(0, 0, 512, 512); let s = 11; const z = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let r = 0; r < 16; r++) for (let i = -1; i < 9; i++) { const f = z(), a = i * 64 + (r % 2) * 32, b = r * 32; x.fillStyle = f > 0.93 ? '#d07a52' : f > 0.8 ? '#8a3f36' : f > 0.4 ? ZIEGEL : '#b35c42'; x.fillRect(a + 2, b + 2, 60, 28); x.fillStyle = 'rgba(255,200,150,.22)'; x.fillRect(a + 3, b + 3, 58, 4); x.fillStyle = 'rgba(40,16,50,.22)'; x.fillRect(a + 3, b + 24, 58, 5); }
  }); if (t) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function halle() {
  const k = new Knoten('halle');
  // ---- Boden: Werkstattplatte, Kante mit Warnlinie, Grube, Schienen
  k.kasten('stoff', BETON, 22.4, 0.3, 8.6, 0.01, [-2, -0.15, 0.7]); for (let i = 0; i < 7; i++) k.kasten('stoff', '#3b3947', 0.03, 0.012, 8.4, 0.003, [LINKS + 1.6 + i * 3.2, 0.001, 0.7]); k.kasten('stoff', '#3b3947', 22, 0.012, 0.03, 0.003, [-2, 0.001, -0.9]);
  k.kasten('lack', F.gelb, 22.4, 0.014, 0.26, 0.004, [-2, 0.004, -3.25]); k.kasten('blech', '#7d8791', 22.4, 0.1, 0.1, 0.02, [-2, -0.04, -3.56]); k.kasten('stoff', '#3a3745', 22.4, 0.2, 7.2, 0.01, [-2, -0.95, -7.1]); k.kasten('stoff', '#4a4654', 22.4, 0.9, 0.12, 0.01, [-2, -0.5, -3.6]);
  for (const z of [GLEIS, GLEIS - 3.4]) { for (let i = 0; i < 26; i++) k.kasten('stoff', '#4b342c', 0.28, 0.12, 2.5, 0.02, [LINKS + 0.4 + i * 0.85, -0.82, z]); for (const q of [-0.72, 0.72]) { k.kasten('blech', '#9aa6b0', 22.2, 0.07, 0.08, 0.015, [-2, -0.66, z + q]); k.kasten('metall', '#5a5560', 22.2, 0.08, 0.04, 0.01, [-2, -0.73, z + q]); } }
  // ---- Stahlbau: Stützen mit Nieten, Unterzüge, Dachbinder
  for (const x of [-9.4, -5.2, 2.6, 6.8]) { const z = -3.95; for (const q of [-0.13, 0.13]) k.kasten('lack', PETROL, 0.05, DACH + 0.9, 0.3, 0.01, [x + q, DACH / 2 - 0.45, z]); k.kasten('lack', PETROLH, 0.24, DACH + 0.9, 0.05, 0.01, [x, DACH / 2 - 0.45, z]); for (let i = 0; i < 12; i++) for (const q of [-0.07, 0.07]) k.kugel('lack', PETROLH, 0.022, [x + q, 0.25 + i * 0.5, z + 0.03]); k.kasten('lack', F.gelb, 0.34, 0.5, 0.34, 0.01, [x, 0.3, z]); for (let i = 0; i < 3; i++) k.kasten('metall', F.dunkel, 0.36, 0.07, 0.35, 0.004, [x, 0.14 + i * 0.16, z], [0, 0, 0]); for (const s of [-1, 1]) k.kasten('lack', PETROL, 0.09, 1.3, 0.1, 0.01, [x + s * 0.45, DACH - 0.72, z], [0, 0, s * -0.8]); }
  k.kasten('lack', PETROL, 22.2, 0.4, 0.26, 0.02, [-2, DACH - 0.15, -3.95]);
  for (let i = 0; i < 6; i++) { const x = LINKS + 1.5 + i * 3.9; k.kasten('lack', PETROL, 0.14, 0.24, 14, 0.02, [x, DACH + 0.35, -3.5]); k.kasten('lack', PETROL, 0.1, 0.12, 14, 0.02, [x, DACH - 0.75, -3.5]); for (let j = 0; j < 9; j++) k.kasten('lack', PETROLH, 0.07, 1.5, 0.07, 0.01, [x, DACH - 0.2, -10 + j * 1.55], [j % 2 ? 0.8 : -0.8, 0, 0]); }
  k.kasten('stoff', '#38344a', 22.4, 0.12, 15.4, 0.01, [-2, DACH + 0.6, -2.9]);
  // ---- Rohre, Kabel, Hängelampen
  for (const [y, r, f] of [[5.35, 0.13, '#8f3429'], [5.02, 0.09, '#8b97a2'], [4.8, 0.06, '#b8662a']]) { k.rohr('blech', f, r, r, 22, [-2, y, HINTEN + 0.4], [0, 0, H], { n: 10 }); for (let i = 0; i < 7; i++) k.ring('metall', F.dunkel, r, 0.03, [LINKS + 1.5 + i * 3.2, y, HINTEN + 0.4], [0, H, 0], { n: 10 }); }
  for (const [x, z, y] of [[-6.6, -2.4, 4], [-2.4, -2.8, 4.3], [4.4, -2.4, 4.1], [-9.6, -7.2, 4.4], [0, -7.4, 4.5], [5.4, -7.4, 4.5]]) { k.rohr('metall', F.dunkel, 0.012, 0.012, DACH - y, [x, (DACH + y) / 2, z], undefined, { n: 5 }); k.dreh('lack', '#35606a', [[0.05, 0.22], [0.09, 0.2], [0.3, 0.04], [0.42, 0], [0.4, -0.02]], [x, y, z], undefined, { n: 20 }); k.kugel('lack', '#fff0c8', 0.13, [x, y + 0.02, z], [1, 0.8, 1], undefined, { glut: GLUT.immer }); }
  // ---- Wartungssteg links, darunter der abgestellte Wagen
  k.kasten('metall', '#5d6470', 6.4, 0.08, 1.3, 0.01, [-9.3, 3.35, -8]); for (const z of [-7.35, -8.65]) { for (const y of [3.8, 4.25]) k.rohr('lack', F.gelb, 0.028, 0.028, 6.4, [-9.3, y, z], [0, 0, H], { n: 8 }); for (let i = 0; i < 6; i++) k.rohr('lack', F.gelb, 0.028, 0.028, 0.95, [-12.4 + i * 1.24, 3.85, z], undefined, { n: 8 }); }
  for (const x of [-12, -6.4]) k.kasten('lack', PETROL, 0.12, 4.3, 0.12, 0.01, [x, 1.2, -7.4]);
  // Schweißer-Bot auf dem Steg
  k.kasten('lack', F.gelb, 0.5, 0.55, 0.4, 0.09, [-7.3, 3.72, -7.7]); k.kugel('metall', F.dunkel, 0.2, [-7.3, 4.12, -7.65]); k.kasten('lack', '#8ff0ff', 0.22, 0.07, 0.05, 0.02, [-7.3, 4.13, -7.47], undefined, { glut: GLUT.immer }); k.kolben([-7.1, 3.8, -7.5], [-6.65, 3.5, -7.25], 0.05);
  // ---- Werkbank, Spinde, Ersatzteile rechts hinter der Figur
  k.kasten('stoff', '#7a4e33', 2.6, 0.1, 0.85, 0.02, [5.0, 0.92, -2.2]); for (const x of [3.85, 6.15]) k.kasten('lack', PETROL, 0.1, 0.9, 0.75, 0.01, [x, 0.45, -2.2]); k.kasten('lack', '#8f3429', 0.9, 0.62, 0.7, 0.03, [5.6, 0.5, -2.2]); for (let i = 0; i < 3; i++) k.kasten('blech', F.stahl, 0.5, 0.03, 0.04, 0.01, [5.6, 0.33 + i * 0.18, -1.83]);
  k.kasten('metall', F.dunkel, 0.34, 0.2, 0.2, 0.03, [4.3, 1.08, -2.1]); k.rohr('blech', F.stahl, 0.04, 0.04, 0.4, [4.3, 1.16, -2.0], [H, 0, 0]); k.kasten('stoff', '#c9543f', 0.36, 0.22, 0.24, 0.04, [5.2, 1.08, -2.1]); k.kasten('blech', F.stahl, 0.2, 0.02, 0.03, 0.005, [5.2, 1.22, -2.1]);
  for (let i = 0; i < 3; i++) { const y = 0.42 + 0 * i; k.rohr('blech', i % 2 ? '#8b97a2' : '#77828d', 0.42, 0.42, 0.12, [2.6 + i * 0.16, y, -2.5 - i * 0.05], [0, 0.35, H], { n: 26 }); k.ring('metall', '#5c4a44', 0.42, 0.035, [2.6 + i * 0.16, y, -2.5 - i * 0.05], [0, H + 0.35, 0], { n: 26 }); k.rohr('metall', F.dunkel, 0.13, 0.13, 0.16, [2.6 + i * 0.16, y, -2.5 - i * 0.05], [0, 0.35, H]); }   // Radsätze
  for (const [x, y, z, f, r] of [[-4.5, 0.32, -2.5, '#6d4a35', 0.1], [-3.75, 0.32, -2.7, '#5f4030', -0.2], [-4.2, 0.95, -2.6, '#785239', 0.3]]) { k.kasten('stoff', f, 0.64, 0.62, 0.6, 0.02, [x, y, z], [0, r, 0]); for (const q of [-0.22, 0.22]) k.kasten('stoff', '#5f3d28', 0.68, 0.08, 0.64, 0.01, [x, y + q, z], [0, r, 0]); }
  for (const [x, f] of [[-6.4, '#c22f2a'], [-6.05, '#3a6f9a']]) { k.rohr('lack', f, 0.15, 0.15, 1.15, [x, 0.58, -2.8]); k.kugel('lack', f, 0.15, [x, 1.15, -2.8]); k.rohr('gold', '#c9912f', 0.04, 0.05, 0.14, [x, 1.35, -2.8]); } k.schlauch('gummi', F.gummi, 0.03, [[-6.4, 1.35, -2.75], [-6.8, 0.9, -2.4], [-7.4, 0.05, -2.2], [-8.2, 0.04, -2.6], [-8.6, 0.05, -3.1]], { n: 20 });
  return k;
}
function wagen(k, x, kopf) {   // ein Hochbahnwagen, 8,4 m, mit Riffelblech und warmem Licht
  const L = 8.4, z = 0, y = 0;
  k.kasten('blech', '#6e7a89', L, 2.35, 2.5, 0.12, [x, y + 0.95, z]); k.kasten('blech', '#596574', L - 0.1, 0.35, 2.2, 0.16, [x, y + 2.2, z]); k.kasten('lack', F.blau, L + 0.02, 0.34, 2.54, 0.02, [x, y + 0.26, z]); k.kasten('lack', F.gelb, L + 0.02, 0.09, 2.55, 0.01, [x, y + 0.5, z]); k.kasten('metall', F.dunkel, L - 0.3, 0.3, 2, 0.04, [x, y - 0.32, z]);
  for (let i = 0; i < 6; i++) k.kasten('blech', i % 2 ? '#7b8793' : '#94a0ac', L + 0.01, 0.022, 2.56, 0.004, [x, y + 0.6 + i * 0.05, z]);
  for (let i = 0; i < 7; i++) { const a = x - 3.6 + i * 1.2, tuer = i === 1 || i === 5; k.kasten('metall', '#3b414d', tuer ? 0.98 : 0.92, tuer ? 1.78 : 0.86, 0.05, 0.03, [a, tuer ? 1.06 : 1.38, 1.245]); if (tuer) for (const q of [-0.23, 0.23]) { k.kasten('blech', '#8c98a4', 0.44, 1.7, 0.05, 0.02, [a + q, 1.05, 1.262]); k.kasten('lack', WARM, 0.28, 0.72, 0.03, 0.03, [a + q, 1.42, 1.282], undefined, { glut: GLUT.antrieb }); } else k.kasten('lack', WARM, 0.8, 0.74, 0.03, 0.04, [a, 1.38, 1.262], undefined, { glut: GLUT.antrieb }); }
  for (const d of [-2.9, 2.9]) { k.kasten('metall', F.dunkel, 1.8, 0.22, 2.1, 0.05, [x + d, -0.46, z]); for (const q of [-0.6, 0.6]) k.rohr('blech', '#6d7781', 0.33, 0.33, 0.12, [x + d + q, -0.33, 0.78], [H, 0, 0], { n: 18 }); }
  if (kopf) { const s = kopf; k.kasten('lack', F.blau, 0.1, 2.0, 2.4, 0.05, [x + s * L / 2, 1.05, z]); k.kasten('lack', '#ffe9b0', 0.06, 0.2, 0.3, 0.04, [x + s * (L / 2 + 0.06), 0.5, 0.75], undefined, { glut: GLUT.immer }); k.kasten('lack', '#ffe9b0', 0.06, 0.2, 0.3, 0.04, [x + s * (L / 2 + 0.06), 0.5, -0.75], undefined, { glut: GLUT.immer }); }
}

export function baueDepot() {
  const gruppe = new THREE.Group(); gruppe.name = 'depot'; const netze = [];
  const fig = alsFigur(halle(), 'depot-halle', null, false, 0.09); fig.glut[GLUT.immer] = 1.5; gruppe.add(fig);
  const zug = new Knoten('zug'); for (let i = 0; i < 3; i++) wagen(zug, i * 8.75, i === 0 ? -1 : 0); const bahn = alsFigur(zug, 'depot-zug', null, false, 0.09); bahn.position.set(20, 0, GLEIS); gruppe.add(bahn);
  const alt = new Knoten('alt'); wagen(alt, 0, 1); const steht = alsFigur(alt, 'depot-wagen', null, false, 0.09); steht.position.set(-9, 0, GLEIS - 3.4); steht.glut[GLUT.antrieb] = 0.25; steht.glut[GLUT.immer] = 0.1; gruppe.add(steht);
  // ---- Wände, Fenster mit Abendlicht, Schild
  const wand = (b, h, pos, ry, rep) => { const map = ziegel(); if (map) map.repeat.set(b / 2.4, h / 2.4); const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), glatt(map ? { map, color: 0x8d7a94 } : { color: ZIEGEL })); m.position.set(...pos); m.rotation.y = ry; gruppe.add(m); return m; };
  const mitteX = (LINKS + RECHTS) / 2, hoch = DACH + 1.7, ym = hoch / 2 - 1.05; wand(RECHTS - LINKS, hoch, [mitteX, ym, HINTEN], 0); wand(15.5, hoch, [LINKS, ym, -2.9], H); wand(15.5, hoch, [RECHTS, ym, -2.9], -H);
  const fenster = leinwand(256, 320, (x, b, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ff9d52'); g.addColorStop(0.45, '#ffd27a'); g.addColorStop(1, '#fff0bd'); x.beginPath(); x.moveTo(8, h - 6); x.lineTo(8, 128); x.arc(b / 2, 128, b / 2 - 8, Math.PI, 0); x.lineTo(b - 8, h - 6); x.closePath(); x.fillStyle = g; x.fill(); x.save(); x.clip();
    x.fillStyle = 'rgba(140,64,96,.75)'; for (const [a, w, q] of [[0, 52, 96], [44, 40, 140], [96, 60, 80], [150, 34, 170], [186, 70, 112]]) x.fillRect(a, h - q, w, q); x.fillStyle = 'rgba(255,220,130,.9)'; for (let i = 0; i < 24; i++) x.fillRect(8 + (i * 47) % 240, h - 16 - (i * 29) % 100, 5, 7); x.restore();
    x.strokeStyle = '#23424c'; x.lineWidth = 13; x.stroke(); x.lineWidth = 6; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(b * i / 4, 18); x.lineTo(b * i / 4, h); x.stroke(); } for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(8, 128 + i * 58); x.lineTo(b - 8, 128 + i * 58); x.stroke(); } });
  const fm = new THREE.MeshBasicMaterial({ map: fenster, color: fenster ? 0xffffff : 0xffd27a, transparent: true, toneMapped: false, fog: false }); for (const x of [-11, -6.9, -2.8, 1.3, 5.4]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 3.6), fm); m.position.set(x, 2.95, HINTEN + 0.03); gruppe.add(m); }
  const schild = leinwand(1024, 160, (x, b, h) => { x.fillStyle = '#1b2642'; x.fillRect(0, 0, b, h); x.strokeStyle = '#f3ead2'; x.lineWidth = 7; x.strokeRect(12, 12, b - 24, h - 24); x.fillStyle = '#f5ad21'; x.beginPath(); x.arc(92, h / 2, 50, 0, 7); x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1b2642'; x.font = '900 82px "Barlow Condensed", "Arial Narrow", sans-serif'; x.fillText('9', 92, h / 2 + 5); x.fillStyle = '#f3ead2'; x.font = '800 76px "Barlow Condensed", "Arial Narrow", sans-serif'; x.fillText('FULTON DEPOT · CAR SHOP', b / 2 + 60, h / 2 + 5); });
  if (schild) { const m = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 0.8), glatt({ map: schild })); m.position.set(-2.2, DACH - 1.0, -3.7); gruppe.add(m); }
  // ---- Lichtbahnen aus den Fenstern
  const strahl = leinwand(64, 256, (x, b, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,214,140,.55)'); g.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = g; x.fillRect(0, 0, b, h); const q = x.createLinearGradient(0, 0, b, 0); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(0.3, 'rgba(0,0,0,0)'); q.addColorStop(0.7, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = q; x.fillRect(0, 0, b, h); });
  const sm = new THREE.MeshBasicMaterial({ map: strahl, transparent: true, opacity: strahl ? 0.32 : 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false });
  for (const x of [-6.9, -2.8, 1.3, 5.4]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 8.2), sm); m.position.set(x + 0.9, 1.9, -7.3); m.rotation.set(-1.05, 0, 0.18); gruppe.add(m); }
  // ---- Funken vom Steg, Dampf, Staub im Licht
  const N = 90, fp = new Float32Array(N * 3), fv = Array.from({ length: N }, () => ({ t: 9, v: [0, 0, 0] })), fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp.fill(-50), 3));
  const punkt = leinwand(32, 32, (x) => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(0.35, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); });
  const funken = new THREE.Points(fg, new THREE.PointsMaterial({ map: punkt, color: 0xffc04a, size: 0.085, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); funken.frustumCulled = false; gruppe.add(funken);
  const glanz = new THREE.Sprite(new THREE.SpriteMaterial({ map: punkt, color: 0xbfe6ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); glanz.position.set(-6.6, 3.5, -7.1); gruppe.add(glanz);
  const sg = new THREE.BufferGeometry(), sp = new Float32Array(180); for (let i = 0; i < 60; i++) { sp[i * 3] = -9 + 15 * ((i * 0.618) % 1); sp[i * 3 + 1] = 0.3 + 4.5 * ((i * 0.377) % 1); sp[i * 3 + 2] = -6 + 6 * ((i * 0.271) % 1); } sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); const staub = new THREE.Points(sg, new THREE.PointsMaterial({ map: punkt, color: 0xffdf9e, size: 0.045, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); gruppe.add(staub);
  const wolke = leinwand(128, 128, (x) => { for (const [a, b, r] of [[64, 70, 44], [40, 78, 28], [90, 76, 28], [54, 46, 28], [80, 44, 24]]) { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, 'rgba(255,240,225,.6)'); g.addColorStop(1, 'rgba(235,215,225,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } });
  const dampf = [[-8.4, -0.4, -4.1], [-3.1, -0.4, -4.2], [3.6, -0.4, -4.1]].flatMap((p, i) => [0, 1, 2, 3].map((j) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: wolke, transparent: true, depthWrite: false, opacity: 0, fog: false })); s.userData = { p, t: j / 4 + i * 0.13 }; gruppe.add(s); return s; }));
  const fleck = leinwand(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 8, 64, 64, 64); g.addColorStop(0, 'rgba(18,10,34,.85)'); g.addColorStop(0.55, 'rgba(18,10,34,.5)'); g.addColorStop(1, 'rgba(18,10,34,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  if (fleck) for (const [x, z, w, d] of [[0, 0.05, 2.3, 1.7], [-4.15, -2.55, 2.4, 1.5], [2.8, -2.55, 1.6, 1.4], [5, -2.2, 3.4, 1.7], [-6.2, -2.8, 1.3, 0.9]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: fleck, transparent: true, depthWrite: false })); m.rotation.x = -H; m.position.set(x, 0.012, z); gruppe.add(m); }   // Kontaktschatten
  // ---- Licht ohne Schatten: warm von vorn links, Abendgold als Kante, kühle Aufhellung
  const licht = [[0xffdcae, 26, 12, [-2.6, 3.4, 3.2]], [0xffa04a, 40, 14, [1.6, 3.6, -2.6]], [0x8fb4ff, 9, 10, [3.2, 1.6, 2.8]], [0xffc98a, 45, 18, [-6, 3.6, -3.4]]].map(([f, st, w, p]) => { const l = new THREE.PointLight(f, st, w, 1.6); l.position.set(...p); l.castShadow = false; gruppe.add(l); return l; });
  gruppe.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });

  let t = 0, fahrt = 2, schweiss = 0; const kern = licht[3].intensity;
  function schritt(dt) {
    dt = Math.min(dt, 0.1); t += dt;
    // Zug: rollt langsam von rechts nach links durch die Halle, danach Pause
    fahrt += dt; const D = 26, T = 34, q = fahrt % T; bahn.visible = q < D; bahn.position.x = RECHTS + 4.3 - q / D * (RECHTS - LINKS + 27); bahn.position.y = 0.012 * Math.sin(t * 9) * (bahn.visible ? 1 : 0); bahn.glut[GLUT.antrieb] = 1.05 + (Math.sin(t * 13) > 0.97 ? -0.6 : 0);
    // Schweißen in Schüben
    schweiss = Math.sin(t * 0.9) + 0.5 * Math.sin(t * 2.3) > -0.1 ? 1 : 0; const fl = schweiss * (0.6 + 0.4 * Math.sin(t * 61) * Math.sin(t * 37)); glanz.scale.setScalar(0.01 + 1.5 * fl); licht[3].intensity = kern * (1 + 0.35 * fl);
    let neu = schweiss ? Math.ceil(dt * 70) : 0;
    fv.forEach((f, i) => { f.t += dt; if (f.t > 1.5) { if (neu-- > 0) { f.t = 0; fp.set([-6.62, 3.48, -7.1], i * 3); f.v = [(Math.random() - 0.4) * 2.6, 0.5 + Math.random() * 1.6, Math.random() * 1.6]; } else fp[i * 3 + 1] = -50; return; } f.v[1] -= 7 * dt; for (let j = 0; j < 3; j++) fp[i * 3 + j] += f.v[j] * dt; if (fp[i * 3 + 1] < -0.75) { fp[i * 3 + 1] = -0.75; f.v[1] *= -0.35; } }); fg.attributes.position.needsUpdate = true;
    for (const s of dampf) { const u = (s.userData.t + t * 0.16) % 1, p = s.userData.p; s.position.set(p[0] + 0.35 * Math.sin(t * 0.4 + s.userData.t * 9), p[1] + u * 2.1, p[2]); s.scale.setScalar(0.7 + 1.9 * u); s.material.opacity = 0.34 * Math.sin(Math.PI * u); }
    staub.position.set(0.3 * Math.sin(t * 0.13), 0.2 * Math.sin(t * 0.21), 0);
  }
  schritt(0);
  return { gruppe, licht, schritt };
}
