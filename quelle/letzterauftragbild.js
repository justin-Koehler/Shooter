// Mission 04, what one sees below: the station is dark until the three emergency lamps are on, the vending machine, and
// Patch – first head down in it, then on both feet. Everything follows the step the mission is on, so a checkpoint or
// leaving the mission needs nothing of its own. Patch's model is the one from branch archiv/patch-button (modelle/patch.glb).
import * as THREE from 'three';
import { JOB, AUTOMAT } from './letzterauftrag.js';
import { TIEF } from './brooklynuntenplan.js';
import { unterHell } from './brooklynunten.js';
import { alsObjekt } from './modelle.js';

let holen = null, patch = null;
export function richtePatchEin({ hole, stoff }) { holen = () => hole().then((m) => m?.held_patch && alsObjekt(m.held_patch, (art) => (art === 'display' ? augen() : stoff(art === 'taxi' ? 'leucht' : art)))); }
// his face is a small screen: two mint eyes
function augen() {
  const c = document.createElement('canvas'); c.width = 160; c.height = 98; const x = c.getContext('2d');
  x.fillStyle = '#0a0d12'; x.fillRect(0, 0, 160, 98); x.fillStyle = '#42f5be';
  for (const u of [52, 108]) { x.beginPath(); x.ellipse(u, 46, 13, 19, 0, 0, Math.PI * 2); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: t, toneMapped: false });
}

const nr = (marke) => JOB.schritte.findIndex((s) => s.marke === marke), LAMPEN = nr('lampen'), ZIEHEN = nr('ziehen');
const matt = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }), hell = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
function kiste(g, b, h, t, x, y, z, m) { const k = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), m); k.position.set(x, y, z); g.add(k); return k; }
function schild(text, b, h) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#f6e7c4'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#b3362e'; x.font = '900 44px "Barlow Condensed", "Arial Narrow", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
}

function baue() {
  const g = new THREE.Group(); g.name = 'letzter_auftrag';
  // the machine stands against the east wall of the platform and faces the track (-x)
  const a = new THREE.Group(); a.position.set(AUTOMAT[0], TIEF, AUTOMAT[1]); a.rotation.y = -Math.PI / 2; g.add(a);   // local +z is its front
  const rot = matt('#b3362e'), dunkel = matt('#2a2233');
  kiste(a, 1.2, 0.55, 0.7, 0, 0.275, 0, rot); kiste(a, 1.2, 0.55, 0.7, 0, 1.775, 0, rot);
  for (const s of [-1, 1]) kiste(a, 0.16, 0.95, 0.7, s * 0.52, 1.025, 0, rot);
  kiste(a, 0.9, 0.95, 0.08, 0, 1.025, -0.3, dunkel);
  for (let i = 0; i < 4; i++) kiste(a, 0.14, 0.26, 0.14, -0.3 + i * 0.2, 1.3, -0.18, matt(['#f0b02e', '#2f9fa8', '#e2574a', '#f0b02e'][i]));
  const s = schild('LEMONADE', 1.04, 0.26); s.position.set(0, 1.78, 0.352); a.add(s);
  // three emergency lamps on short posts
  const lampen = JOB.schritte[LAMPEN].orte.map(([, x, z]) => {
    const l = new THREE.Group(); l.position.set(x, TIEF, z);
    kiste(l, 0.34, 0.08, 0.34, 0, 0.04, 0, dunkel); kiste(l, 0.06, 1.2, 0.06, 0, 0.68, 0, dunkel); kiste(l, 0.3, 0.2, 0.18, 0, 1.36, 0, matt('#d99a2b'));
    const birne = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), hell('#5a1c18')); birne.position.y = 1.52; l.add(birne);
    const schein = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), new THREE.MeshBasicMaterial({ color: '#ffb45c', transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
    schein.rotation.x = -Math.PI / 2; schein.position.y = 0.02; schein.visible = false; l.add(schein);
    g.add(l); return { birne, schein };
  });
  return { g, lampen };
}

let B = null;
export const AUFTRAGTEIL = {
  ereignisse: {},
  takt(o) {
    const L = o.d.lauf, K = L.kampagne, an = L.art === 'kampagne' && o.w.s.aktiv === JOB.id && !!K?.s;
    if (!an) { if (B?.an) { B.an = false; B.kasten.aus = true; o.d.scene.remove(B.g); unterHell(1); } return; }
    if (!B) { B = baue(); B.kasten = { x0: AUTOMAT[0] - 0.4, x1: 13, z0: AUTOMAT[1] - 0.65, z1: AUTOMAT[1] + 0.65, y0: TIEF, y1: TIEF + 2.05, gitter: true }; if (holen) holen().then((p) => { if (p) { patch = p; } }).catch((e) => console.warn('patch', e)); }
    if (!B.an) { B.an = true; B.kasten.aus = false; o.d.raum.dazu(B.kasten); o.d.scene.add(B.g); }
    const n = K.schrittNr, offen = n === LAMPEN ? o.griffeOffen() : [];
    let licht = 0;
    B.lampen.forEach((l, i) => {
      const [, x, z] = JOB.schritte[LAMPEN].orte[i], brennt = n > LAMPEN || (n === LAMPEN && !offen.some((h) => h.x === x && h.z === z));
      if (brennt) licht++;
      l.birne.material.color.set(brennt ? '#ffe2a8' : '#5a1c18'); l.schein.visible = brennt;
    });
    unterHell(0.28 + licht * 0.24);
    if (!patch) return;
    if (patch.parent !== B.g) B.g.add(patch);
    const draussen = n > ZIEHEN, k = o.d.spieler.k;
    if (draussen) {   // on its feet in front of the machine, looking at Jonas
      patch.position.set(11.4, TIEF + Math.abs(Math.sin(performance.now() / 700)) * 0.015, AUTOMAT[1]);
      patch.rotation.set(0, Math.atan2(k.x - 11.4, k.z - AUTOMAT[1]), 0);
    } else {   // head and shoulders in the machine, the legs stick out and kick now and then
      patch.position.set(11.75, TIEF + 0.78, AUTOMAT[1]);
      patch.rotation.set(-1.45 + Math.max(0, Math.sin(performance.now() / 420)) * 0.06, -Math.PI / 2, 0, 'YXZ');
    }
  },
};
