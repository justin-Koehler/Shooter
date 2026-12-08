// Vorschau eines Modells für die Sichtprüfung (wird von schau.mjs gebündelt).
import * as THREE from 'three';
import { ladeGlb, alsObjekt } from '../quelle/modelle.js';

const p = new URLSearchParams(location.search);
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.setSize(innerWidth, innerHeight); document.body.appendChild(r.domElement);
r.toneMapping = THREE.ACESFilmicToneMapping;
const s = new THREE.Scene(); s.background = new THREE.Color(0x8a97a8);
s.add(new THREE.HemisphereLight(0xdfe8ff, 0x55504a, 1.6));
const d = new THREE.DirectionalLight(0xfff0dd, 2.6); d.position.set(4, 8, 5); s.add(d);
const boden = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x6a6e72, roughness: 0.9 }));
boden.rotation.x = -Math.PI / 2; s.add(boden);
const g = new THREE.GridHelper(40, 40, 0x333333, 0x555555); g.position.y = 0.002; s.add(g);
const ARTEN = {
  lack: { roughness: 0.35, metalness: 0.4 }, panzer: { roughness: 0.45, metalness: 0.5 }, metall: { roughness: 0.5, metalness: 0.6 },
  chrom: { roughness: 0.15, metalness: 1 }, matt: { roughness: 0.9, metalness: 0 }, gummi: { roughness: 0.95, metalness: 0 },
  glas: { roughness: 0.05, metalness: 0.9 }, laub: { roughness: 0.85, metalness: 0 },
};
const cache = {};
const mat = (art) => cache[art] || (cache[art] = art.startsWith('licht') ? new THREE.MeshBasicMaterial({ vertexColors: true }) : new THREE.MeshStandardMaterial({ vertexColors: true, ...(ARTEN[art] || ARTEN.matt) }));
ladeGlb(p.get('glb')).then((M) => {
  const namen = (p.get('namen') || Object.keys(M).join(',')).split(',');
  let x = 0; const box = new THREE.Box3();
  for (const n of namen) {
    if (!M[n]) { document.title = 'FEHLT ' + n; continue; }
    const o = alsObjekt(M[n], mat); const b = new THREE.Box3().setFromObject(o);
    o.position.x = x - b.min.x; x += (b.max.x - b.min.x) + 0.6; s.add(o); box.expandByObject(o);
  }
  const c = box.getCenter(new THREE.Vector3()), gr = box.getSize(new THREE.Vector3()).length();
  const cam = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.05, 500);
  const w = (parseFloat(p.get('winkel') || '35')) * Math.PI / 180, h = (parseFloat(p.get('hoehe') || '20')) * Math.PI / 180;
  const ab = gr * 0.75 / Math.tan(35 * Math.PI / 360) * (innerHeight > innerWidth ? 1.4 : 0.8);
  cam.position.set(c.x + Math.sin(w) * Math.cos(h) * ab, c.y + Math.sin(h) * ab, c.z + Math.cos(w) * Math.cos(h) * ab);
  cam.lookAt(c); r.render(s, cam);
  window.__info = Object.fromEntries(Object.entries(M).map(([k, v]) => [k, { kinder: Object.keys(v.kinder), arten: v.teile.map((t) => t.art) }]));
  window.__bereit = true;
}).catch((e) => { document.title = 'FEHLER ' + e.message; window.__fehler = String(e); window.__bereit = true; });
