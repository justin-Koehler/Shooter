// God Complex (HEIST 07): the research hall under the city with specimen tubes, the feed tank, the data core behind glass and
// the rings that tell the experiments apart; and the door in the street. Only built while it is needed.
import * as THREE from 'three';

export const BREIT = 12, TIEF = 16, HOCH = 7;   // half width, half depth, height of the hall
export const ROEHREN = [[-10.6, -11], [-10.6, -6], [-10.6, 5], [-10.6, 10], [10.6, -11], [10.6, -6], [10.6, -1], [10.6, 5], [10.6, 10]];
export const FARBEN = { teilt: [2.4, 0.5, 2.6], springt: [0.3, 2, 2.8], heilt: [0.6, 2.6, 0.6], subjekt: [3.2, 1.2, 0.2] };

function bild(b, h, male) { const cv = document.createElement('canvas'); cv.width = b; cv.height = h; male(cv.getContext('2d'), b, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
// painted surfaces that carry some of their own light: the sun does not reach down here
const flaeche = (t, glut = 0.3) => new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: glut, roughness: 0.8 });
const farbe = (f, rauh = 0.6, metall = 0, glut = 0.16) => new THREE.MeshStandardMaterial({ color: f, roughness: rauh, metalness: metall, emissive: f, emissiveIntensity: glut });
const leucht = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
const glas = (f, dicht) => new THREE.MeshBasicMaterial({ color: f, transparent: true, opacity: dicht, depthWrite: false, side: THREE.DoubleSide });

// big pale tiles with dark joints
const fliesen = () => { const t = bild(256, 256, (x) => { x.fillStyle = '#c3cbd6'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#b2bccb'; x.fillRect(0, 0, 128, 128); x.fillRect(128, 128, 128, 128); x.strokeStyle = '#3d3a58'; x.lineWidth = 4; x.strokeRect(0, 0, 128, 128); x.strokeRect(128, 0, 128, 128); x.strokeRect(0, 128, 128, 128); x.strokeRect(128, 128, 128, 128); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 8); return t; };
// clean panels, an orange band at shoulder height, dark skirting
const paneel = () => { const t = bild(256, 512, (x, w, h) => { x.fillStyle = '#dfe3ea'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8c93ab'; x.lineWidth = 4; x.strokeRect(8, 24, w - 16, 250); x.strokeRect(8, 290, w - 16, 150); x.fillStyle = '#e8862a'; x.fillRect(0, 352, w, 18); x.fillStyle = '#2f2c46'; x.fillRect(0, h - 56, w, 56); for (let i = 0; i < 6; i++) { x.fillStyle = '#6e7690'; x.fillRect(30 + i * 34, 40, 20, 5); } }); t.wrapS = THREE.RepeatWrapping; return t; };
const schrift = (b, h, text, groesse, farbeText, grund) => bild(b, h, (x) => { x.fillStyle = grund; x.fillRect(0, 0, b, h); x.strokeStyle = farbeText; x.lineWidth = 4; x.strokeRect(6, 6, b - 12, h - 12); x.fillStyle = farbeText; x.font = `800 ${groesse}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, b / 2, h / 2 + 3); });

// → { g, marke, ringe, tank, kern }; X, Z: middle of the hall, Y: its floor; fein: the two better tiers
export function labor(X, Y, Z, fein) {
  const g = new THREE.Group();
  const netz = (geo, m, x, y, z, in_ = g) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.receiveShadow = true; in_.add(q); return q; };
  const kiste = (b, h, t, m, x, y, z) => netz(new THREE.BoxGeometry(b, h, t), m, x, y, z);
  const walze = (r, h, m, x, y, z) => netz(new THREE.CylinderGeometry(r, r, h, fein ? 20 : 10), m, x, y, z);
  const stahl = farbe('#5a6280', 0.4, 0.5), dunkel = farbe('#2f2c46', 0.6, 0.2), orange = farbe('#e8862a', 0.5, 0.1, 0.4);
  netz(new THREE.PlaneGeometry(BREIT * 2, TIEF * 2), flaeche(fliesen(), 0.2), X, Y + 0.01, Z).rotation.x = -Math.PI / 2;
  netz(new THREE.PlaneGeometry(BREIT * 2, TIEF * 2), farbe('#2b2942', 1), X, Y + HOCH, Z).rotation.x = Math.PI / 2;
  for (const [len, px, pz, dreh] of [[TIEF * 2, -BREIT, 0, Math.PI / 2], [TIEF * 2, BREIT, 0, -Math.PI / 2], [BREIT * 2, 0, -TIEF, 0], [BREIT * 2, 0, TIEF, Math.PI]]) {
    const t = paneel(); t.repeat.set(Math.round(len / 3), 1);
    netz(new THREE.PlaneGeometry(len, HOCH), flaeche(t, 0.26), X + px, Y + HOCH / 2, Z + pz).rotation.y = dreh;
  }
  netz(new THREE.PlaneGeometry(10, 1), flaeche(schrift(1024, 104, 'HELIOS · PROGRAM GOD COMPLEX', 52, '#ffb45e', '#211d36'), 0.8), X, Y + 5.6, Z - TIEF + 0.05);
  // light rails on the ceiling
  for (const x of [-5, 5]) kiste(0.5, 0.08, TIEF * 2 - 3, leucht(1.5, 1.7, 2), X + x, Y + HOCH - 0.06, Z);
  // specimen tubes: a shape floats in each
  for (const [x, z] of ROEHREN) {
    walze(0.62, 0.5, dunkel, X + x, Y + 0.25, Z + z); walze(0.62, 0.4, dunkel, X + x, Y + 3.2, Z + z);
    walze(0.5, 2.5, glas('#58e0ff', 0.2), X + x, Y + 1.75, Z + z);
    netz(new THREE.CapsuleGeometry(0.2, 0.9, 4, 10), farbe('#3b2a55', 0.8), X + x, Y + 1.6, Z + z).rotation.z = 0.15;
    netz(new THREE.SphereGeometry(0.07, 8, 6), leucht(3.2, 1.2, 0.2), X + x - Math.sign(x) * 0.22, Y + 2.05, Z + z);
  }
  // the feed tank with pipes up into the ceiling
  walze(0.9, 3, stahl, X - 10, Y + 1.5, Z - 1); for (const y of [0.4, 2.6]) walze(0.98, 0.2, orange, X - 10, Y + y, Z - 1);
  const tank = netz(new THREE.SphereGeometry(0.5, 16, 12), leucht(...FARBEN.heilt), X - 10, Y + 3.3, Z - 1);
  walze(0.14, HOCH - 3, stahl, X - 10, Y + 3 + (HOCH - 3) / 2, Z - 1);
  // the data core behind glass on a dais
  kiste(7, 0.12, 3.6, dunkel, X, Y + 0.06, Z - 13.8); kiste(7, 0.14, 0.14, orange, X, Y + 0.08, Z - 12);
  kiste(1.6, 1, 1.2, stahl, X, Y + 0.5, Z - 14);
  const kern = netz(new THREE.OctahedronGeometry(0.55), leucht(3.2, 2, 0.5), X, Y + 2, Z - 14);
  kiste(3.4, 3.4, 0.06, glas('#9fd8ff', 0.16), X, Y + 1.8, Z - 13.1);
  for (const s of [-1, 1]) kiste(0.16, 3.6, 0.2, stahl, X + s * 1.75, Y + 1.8, Z - 13.1);
  // the front door
  kiste(2.8, 3.4, 0.16, dunkel, X, Y + 1.7, Z + TIEF - 0.08);
  for (const s of [-1, 1]) kiste(0.18, 3.6, 0.26, orange, X + s * 1.49, Y + 1.8, Z + TIEF - 0.12);
  for (const [x, z] of fein ? [[-5, -9], [5, -9], [-5, 5], [5, 5]] : [[0, -7], [0, 7]]) { const l = new THREE.PointLight('#cfe4ff', fein ? 42 : 80, fein ? 18 : 28, 1.6); l.position.set(X + x, Y + 5, Z + z); g.add(l); }
  // the spot to stand on, and one ring per experiment that walks with it
  const marke = netz(new THREE.RingGeometry(0.75, 0.95, 6), leucht(2.8, 1.5, 0.3), X, Y + 0.05, Z); marke.rotation.x = -Math.PI / 2; marke.visible = false;
  const ring = new THREE.RingGeometry(0.8, 1.05, fein ? 28 : 14), farben = Object.fromEntries(Object.entries(FARBEN).map(([k, f]) => [k, leucht(...f)]));
  const ringe = Array.from({ length: 5 }, () => { const m = netz(ring, farben.teilt, X, Y + 0.04, Z); m.rotation.x = -Math.PI / 2; m.visible = false; return m; });
  return { g, marke, ringe, farben, tank, kern };
}

// the door in the street: white steel, an orange sensor, the HELIOS sign above; its face looks along +z
export function laborNetz() {
  const g = new THREE.Group(), netz = (geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  const kiste = (b, h, t, m, x, y, z) => netz(new THREE.BoxGeometry(b, h, t), m, x, y, z);
  const weiss = farbe('#d9dee8', 0.5, 0.2), dunkel = farbe('#2f2c46', 0.6, 0.2), orange = farbe('#e8862a', 0.5, 0.1, 0.5);
  for (const s of [-1, 1]) { kiste(0.86, 2.6, 0.08, weiss, s * 0.45, 1.3, 0); kiste(0.06, 2.6, 0.1, orange, s * 0.06, 1.3, 0.02); kiste(0.3, 2.9, 0.3, dunkel, s * 1.08, 1.45, 0.05); kiste(0.06, 2.9, 0.34, orange, s * 1.26, 1.45, 0.05); }
  kiste(2.5, 0.3, 0.32, dunkel, 0, 2.98, 0.05);
  netz(new THREE.PlaneGeometry(2.9, 0.5), flaeche(schrift(768, 132, 'HELIOS RESEARCH', 66, '#ffb45e', '#211d36'), 0.8), 0, 3.42, 0.2);
  netz(new THREE.SphereGeometry(0.09, 10, 8), leucht(3.4, 1.3, 0.2), 0, 2.98, 0.24);
  kiste(0.18, 0.3, 0.06, dunkel, 1.5, 1.3, 0.04); netz(new THREE.SphereGeometry(0.035, 8, 6), leucht(0.4, 3, 0.6), 1.5, 1.36, 0.08);
  kiste(2.4, 0.06, 0.9, dunkel, 0, 0.03, 0.45);
  return g;
}
