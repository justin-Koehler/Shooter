// Portraits of all AEGIS and Hollow figures in the game's own comic look (bundled by gegnerbilder.mjs).
import * as THREE from 'three';
import { Bild } from '../quelle/bild.js';
import { Raum } from '../quelle/kollision.js';
import { Schlacht } from '../quelle/gegner.js';
import { aegisFigur } from '../quelle/aegisfigur.js';
import { setzeFiguren } from '../quelle/figuren.js';
import { GEGNER_LISTE } from '../quelle/gegnerliste.js';

const HINTEN = { AEGIS: '#6fc3ea', 'AEGIS elite': '#f0a35a', Hollow: '#9a72dc', Boss: '#e2685c' };
// the state that shows best what the kind does: [az, camera angle in degrees from the front, extra]
const HALTUNG = { trooper: ['zielen', 38], bulwark: ['', 40], hound: ['', 48, { tempo: 3, gang: 0.4 }], engineer: ['reparieren', 38], marksman: ['zielen', 42], breacher: ['anlegen', 38], commander: ['befehl', 36], warden: ['', 38],
  drifter: ['', 34], crawler: ['', 40], splinter: ['', 30], screamer: ['laden', 40], goliath: ['', 36] };
const canvas = document.querySelector('canvas'), bild = new Bild(canvas);
const s = new THREE.Scene(), kam = new THREE.PerspectiveCamera(24, 1, 0.1, 200);
s.add(new THREE.HemisphereLight('#a9a6ff', '#d88a86', 2.1));
const sonne = new THREE.DirectionalLight('#ffcf80', 5.2); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); sonne.shadow.bias = -0.0006; sonne.shadow.normalBias = 0.03; s.add(sonne, sonne.target);
const bodenM = new THREE.MeshStandardMaterial({ roughness: 0.95 }), boden = new THREE.Mesh(new THREE.CircleGeometry(60, 64), bodenM); boden.rotation.x = -Math.PI / 2; boden.receiveShadow = true; s.add(boden);
bild.r.toneMappingExposure = 0.82; bild.setze('hoch', s, kam); let alt = null;

if (!location.search.includes('alt')) { const a = await fetch('/figuren.fig'); if (a.ok) setzeFiguren(new Uint8Array(await a.arrayBuffer())); }   // ?alt: the figures as they were built in code
// opt: { winkel, az, hoch (camera height angle), grund (background), hoehe (metres the picture shows), mehr, schwarz (silhouette) }
window.zeige = (art, opt = {}) => {
  let [az, winkel, mehr] = HALTUNG[art]; const e = GEGNER_LISTE.find((q) => q.art === art); az = opt.az ?? az; winkel = opt.winkel ?? winkel; mehr = { ...mehr, ...opt.mehr };
  if (alt) s.remove(alt);
  const S = new Schlacht(new Raum([]), () => 0.5), g = S.setze(art, 0, 0), o = alt = aegisFigur(art);
  g.k.y = 0; g.zustand = 'jagt'; g.gier = -Math.PI / 2; g.az = az; g.atVoll = 1; g.at = 0.35; g.fix = g.linie = null; Object.assign(g, mehr); if (opt.leben) { g.leben = g.max * opt.leben; if (opt.leben < 0.75 && g.a.ruestung) { g.ruestung = 0; g.nackt = true; } }
  if (art === 'goliath') { g.boss = g.boss || { teile: { schild: 600, antrieb: 1, kuehlung: 1 }, haltung: 60, zustand: 'kampf', angriff: opt.angriff || null, phase: opt.phase || 1 }; if (opt.phase === 3) g.boss.teile.schild = 0; g.boss.schildOben = opt.schild ?? g.boss.teile.schild > 0; g.boss.offen = !!opt.offen; }
  s.add(o); for (let i = 0; i < 90; i++) { o.position.set(0, art === 'screamer' ? 0.6 : 0, 0); o.userData.pose(g, { feuer: 0 }, 1 / 30); }
  o.updateMatrixWorld(true);
  const f = new THREE.Color(opt.grund || HINTEN[e.familie]); s.background = f; bodenM.color.copy(f).multiplyScalar(0.62); s.fog = null;
  const kiste = new THREE.Box3().setFromObject(o, true), m = kiste.getCenter(new THREE.Vector3()), gr = kiste.getSize(new THREE.Vector3());
  const w = winkel * Math.PI / 180, h = opt.hoch ?? 0.16, breit = gr.x * Math.sin(w) + gr.z * Math.cos(w), ab = (opt.nah || 1) * Math.max(opt.hoehe || gr.y * 1.12, opt.hoehe ? 0 : breit * 1.18 / kam.aspect) / 2 / Math.tan(12 * Math.PI / 180) + Math.max(gr.x, gr.z) / 2;
  kam.position.set(m.x + Math.cos(w) * Math.cos(h) * ab, m.y + Math.sin(h) * ab, m.z + Math.sin(w) * Math.cos(h) * ab); if (opt.mitte) m.y = opt.mitte; kam.lookAt(m); kam.updateMatrixWorld();
  const l = Math.max(gr.x, gr.y, gr.z); sonne.position.set(m.x + l * 2.6 * Math.cos(w - 0.75), m.y + l * 2.0, m.z + l * 2.6 * Math.sin(w - 0.75)); sonne.target.position.copy(m);
  Object.assign(sonne.shadow.camera, { left: -l * 1.4, right: l * 1.4, top: l * 1.4, bottom: -l * 1.4, near: 0.1, far: l * 7 }); sonne.shadow.camera.updateProjectionMatrix();
  for (let i = 0; i < 3; i++) bild.zeichne(0.016);
  return { ...e, hoehe: +gr.y.toFixed(2), leben: g.max };
};
window.groesse = () => bild.groesse();
window.__bereit = true;
