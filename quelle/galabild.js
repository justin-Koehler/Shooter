// The gala (HEIST 06): the ballroom with columns, chandeliers, tables and the pledge safe behind the stage, and the portal in
// the street. Only built while it is needed; the room lies under the city like the museum, so nothing of it costs anything outside.
import * as THREE from 'three';

export const BREIT = 10, TIEF = 15, HOCH = 7;   // half width, half depth, height of the room

function bild(b, h, male) { const cv = document.createElement('canvas'); cv.width = b; cv.height = h; male(cv.getContext('2d'), b, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
// painted surfaces that carry some of their own light: the sun does not reach down here
const flaeche = (t, glut = 0.3) => new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: glut, roughness: 0.85 });
const farbe = (f, rauh = 0.6, metall = 0, glut = 0.16) => new THREE.MeshStandardMaterial({ color: f, roughness: rauh, metalness: metall, emissive: f, emissiveIntensity: glut });
const leucht = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });

// marble in big diamonds
const marmor = () => { const t = bild(256, 256, (x) => { x.fillStyle = '#d9ccb8'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#3a2d42'; x.beginPath(); x.moveTo(128, 0); x.lineTo(256, 128); x.lineTo(128, 256); x.lineTo(0, 128); x.fill(); x.strokeStyle = 'rgba(255,240,220,0.22)'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(i * 31, 0); x.bezierCurveTo(i * 31 + 50, 80, i * 31 - 40, 170, i * 31 + 20, 256); x.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 7); return t; };
// panelled wall: wine red with gold frames above dark wood
const tapete = () => { const t = bild(256, 512, (x, w, h) => { x.fillStyle = '#5e1f33'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c99a48'; x.lineWidth = 6; x.strokeRect(34, 60, w - 68, 270); x.lineWidth = 2; x.strokeRect(48, 74, w - 96, 242); x.fillStyle = '#2d1720'; x.fillRect(0, h - 150, w, 150); x.fillStyle = '#c99a48'; x.fillRect(0, h - 156, w, 8); x.fillRect(0, 18, w, 10); }); t.wrapS = THREE.RepeatWrapping; return t; };
const schrift = (b, h, text, groesse, farbeText, grund) => bild(b, h, (x) => { x.fillStyle = grund; x.fillRect(0, 0, b, h); x.strokeStyle = farbeText; x.lineWidth = 4; x.strokeRect(6, 6, b - 12, h - 12); x.fillStyle = farbeText; x.font = `800 ${groesse}px serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, b / 2, h / 2 + 3); });

// → { g, marken, tuerBlatt }; X, Z: middle of the room, Y: its floor; fein: the two better tiers
export function saal(X, Y, Z, fein) {
  const g = new THREE.Group();
  const netz = (geo, m, x, y, z, in_ = g) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.receiveShadow = true; in_.add(q); return q; };
  const kiste = (b, h, t, m, x, y, z, in_) => netz(new THREE.BoxGeometry(b, h, t), m, x, y, z, in_);
  const walze = (r, h, m, x, y, z, in_) => netz(new THREE.CylinderGeometry(r, r, h, fein ? 20 : 10), m, x, y, z, in_);
  const gold = farbe('#c99a48', 0.35, 0.6, 0.24), creme = farbe('#e6d7bd', 0.7), wein = farbe('#7a1f34', 0.9), dunkel = farbe('#2a1d28', 0.6, 0.2), tuch = farbe('#efe6da', 0.9, 0, 0.22), stahl = farbe('#6a7288', 0.4, 0.5);
  netz(new THREE.PlaneGeometry(BREIT * 2, TIEF * 2), flaeche(marmor(), 0.24), X, Y + 0.01, Z).rotation.x = -Math.PI / 2;
  netz(new THREE.PlaneGeometry(BREIT * 2, TIEF * 2), farbe('#241523', 1), X, Y + HOCH, Z).rotation.x = Math.PI / 2;
  for (const [len, px, pz, dreh] of [[TIEF * 2, -BREIT, 0, Math.PI / 2], [TIEF * 2, BREIT, 0, -Math.PI / 2], [BREIT * 2, 0, -TIEF, 0], [BREIT * 2, 0, TIEF, Math.PI]]) {
    const t = tapete(); t.repeat.set(Math.round(len / 3), 1);
    netz(new THREE.PlaneGeometry(len, HOCH), flaeche(t, 0.34), X + px, Y + HOCH / 2, Z + pz).rotation.y = dreh;
  }
  netz(new THREE.PlaneGeometry(8, 1), flaeche(schrift(768, 96, 'HELIOS RELIEF GALA', 52, '#f3d27a', '#24121c'), 0.7), X, Y + 5.6, Z - TIEF + 0.05);
  // columns along both long sides
  for (const s of [-1, 1]) for (const z of [-7, 1, 9]) {
    walze(0.34, HOCH, creme, X + s * 8, Y + HOCH / 2, Z + z);
    for (const y of [0.2, HOCH - 0.2]) kiste(0.9, 0.4, 0.9, gold, X + s * 8, Y + y, Z + z);
  }
  // the red carpet from the door to the stage, and the stage
  netz(new THREE.PlaneGeometry(2.6, TIEF * 2 - 4), wein, X, Y + 0.02, Z + 2).rotation.x = -Math.PI / 2;
  kiste(11, 0.06, 3.6, dunkel, X, Y + 0.03, Z - 12.4); kiste(11, 0.08, 0.14, gold, X, Y + 0.05, Z - 10.6);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) walze(0.24, HOCH - 0.6, wein, X + s * (3.2 + i * 0.44), Y + (HOCH - 0.6) / 2, Z - TIEF + 0.35);
  // the pledge safe: a round door in a dark block; the leaf swings out on its left hinge
  kiste(2.2, 2.2, 1.4, dunkel, X, Y + 1.1, Z - 14.2);
  const innen = netz(new THREE.CircleGeometry(0.72, 24), leucht(1.6, 1.1, 0.4), X, Y + 1.2, Z - 13.49);
  innen.receiveShadow = false;
  const tuerBlatt = new THREE.Group(); tuerBlatt.position.set(X - 0.82, Y + 1.2, Z - 13.4); g.add(tuerBlatt);
  walze(0.82, 0.16, stahl, 0.82, 0, 0, tuerBlatt).rotation.x = Math.PI / 2;
  netz(new THREE.TorusGeometry(0.42, 0.06, 8, fein ? 24 : 12), gold, 0.82, 0, 0.14, tuerBlatt);
  for (const a of [0, Math.PI / 3, -Math.PI / 3]) kiste(0.84, 0.06, 0.06, gold, 0.82, 0, 0.14, tuerBlatt).rotation.z = a;
  // round tables with cloth, candle and glasses
  for (const [x, z] of [[-6.2, -8], [6, -2], [-6, 9], [6.2, 7]]) {
    walze(0.75, 0.06, tuch, X + x, Y + 0.86, Z + z); walze(0.5, 0.84, tuch, X + x, Y + 0.42, Z + z);
    walze(0.04, 0.28, gold, X + x, Y + 1.03, Z + z); netz(new THREE.SphereGeometry(0.06, 8, 6), leucht(3, 2, 0.7), X + x, Y + 1.23, Z + z);
    for (const [a, b] of [[0.35, 0.1], [-0.2, 0.35], [-0.25, -0.32]]) walze(0.045, 0.16, leucht(1.3, 1.1, 0.6), X + x + a, Y + 0.97, Z + z + b);
  }
  // the front door
  kiste(2.8, 3.4, 0.16, dunkel, X, Y + 1.7, Z + TIEF - 0.08);
  for (const s of [-1, 1]) kiste(0.18, 3.6, 0.26, gold, X + s * 1.49, Y + 1.8, Z + TIEF - 0.12);
  // chandeliers: a ring of candles on a chain
  for (const z of fein ? [-8, 0, 8] : [-6, 6]) {
    walze(0.03, 1.4, gold, X, Y + HOCH - 0.7, Z + z);
    netz(new THREE.TorusGeometry(1, 0.06, 8, fein ? 32 : 16), gold, X, Y + HOCH - 1.4, Z + z).rotation.x = Math.PI / 2;
    for (let i = 0; i < 8; i++) netz(new THREE.SphereGeometry(0.09, 8, 6), leucht(3.2, 2.4, 1.1), X + Math.cos(i * Math.PI / 4), Y + HOCH - 1.28, Z + z + Math.sin(i * Math.PI / 4));
  }
  for (const [x, z] of fein ? [[-4, 6], [4, -2], [0, -11], [0, 11]] : [[0, 5], [0, -8]]) { const l = new THREE.PointLight('#ffd9a0', fein ? 38 : 72, fein ? 16 : 24, 1.6); l.position.set(X + x, Y + 4.4, Z + z); g.add(l); }
  // the spots to stand on, as signs on the floor
  const marken = [0, 1, 2].map(() => { const m = netz(new THREE.RingGeometry(0.75, 0.95, 6), leucht(2.8, 1.5, 0.3), X, Y + 0.05, Z); m.rotation.x = -Math.PI / 2; m.visible = false; return m; });
  return { g, marken, tuerBlatt };
}

// the portal in the street: a gold-framed double door under a canopy, red carpet and rope posts; its face looks along +z
export function portalNetz() {
  const g = new THREE.Group(), netz = (geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  const kiste = (b, h, t, m, x, y, z) => netz(new THREE.BoxGeometry(b, h, t), m, x, y, z);
  const gold = farbe('#c99a48', 0.35, 0.6, 0.24), holz = farbe('#3a1a26', 0.6), wein = farbe('#8a1f34', 0.9);
  for (const s of [-1, 1]) { kiste(0.98, 2.6, 0.08, holz, s * 0.52, 1.3, 0); kiste(0.06, 0.6, 0.07, gold, s * 0.12, 1.25, 0.07); kiste(0.22, 2.85, 0.24, gold, s * 1.18, 1.42, 0.02); }
  kiste(2.6, 0.24, 0.26, gold, 0, 2.94, 0.02);
  kiste(3.2, 0.14, 1.5, wein, 0, 3.24, 0.72); kiste(3.24, 0.06, 1.54, gold, 0, 3.15, 0.72);
  netz(new THREE.PlaneGeometry(3, 0.5), flaeche(schrift(768, 128, 'HELIOS RELIEF GALA', 56, '#f3d27a', '#24121c'), 0.6), 0, 3.6, 1.48);
  kiste(1.7, 0.03, 2.6, wein, 0, 0.02, 1.3);
  for (const s of [-1, 1]) { for (const z of [0.7, 2.4]) { netz(new THREE.CylinderGeometry(0.04, 0.09, 1, 10), gold, s * 1.05, 0.5, z); netz(new THREE.SphereGeometry(0.07, 10, 8), gold, s * 1.05, 1.04, z); } kiste(0.05, 0.05, 1.7, wein, s * 1.05, 0.9, 1.55); }
  for (const s of [-1, 1]) netz(new THREE.SphereGeometry(0.12, 10, 8), leucht(3, 2.2, 1), s * 1.45, 2.45, 0.16);
  return g;
}
