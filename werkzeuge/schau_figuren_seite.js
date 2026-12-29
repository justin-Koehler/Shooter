// The cast of chapters 2–6 in a row (figuren2.js), for a look at them: bundled by schau_figuren.mjs
import * as THREE from 'three';
import { ladeGlb, alsObjekt } from '../quelle/modelle.js';
import { figur, FEINDE } from '../quelle/figuren2.js';
const p = new URLSearchParams(location.search), r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.setPixelRatio(devicePixelRatio); r.setSize(innerWidth, innerHeight); document.body.appendChild(r.domElement); r.toneMapping = THREE.ACESFilmicToneMapping;
const s = new THREE.Scene(); s.background = new THREE.Color(0x9fb4c8); s.add(new THREE.HemisphereLight(0xeaf2ff, 0x8a7a6a, 2.2));
const d = new THREE.DirectionalLight(0xfff0dd, 3); d.position.set(3, 6, 6); s.add(d);
const stoff = (a) => (/^(licht|leucht|glimm)/.test(a) ? new THREE.MeshBasicMaterial({ vertexColors: true }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.1 }));
const lade = (n) => ladeGlb(`/modelle/${n}.glb`);
Promise.all(['legion', 'leute', 'helden', 'baustelle', 'axt'].map(lade)).then(([modelle, leute, helden, bauModelle, axt]) => {
  const W = { modelle, leute, helden, bauModelle, figurStoff: stoff, axt: () => alsObjekt(axt[Object.keys(axt)[0]], stoff) };
  const L = (p.get('namen') || '').split(',').filter(Boolean); let x = 0;
  for (const e of L) {
    const [n, pose] = e.split(':'), o = n.startsWith('+') ? FEINDE[n.slice(1)](W) : figur(W, n);
    if (n.startsWith('+')) { o.rotation.y = -Math.PI / 2; if (o.userData.pose) for (let i = 0; i < 30; i++) o.userData.pose({ deckung: 'rechts', ausholen: pose ? { richtung: pose } : null }, null, 0.1); }
    else if (pose) o.userData.pose(pose);
    o.position.x = x; x += 1.5; s.add(o);
  }
  const c = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.1, 100), w = +(p.get('winkel') || 0) * Math.PI / 180, ab = Math.max(4.6, x * 1.02);
  c.position.set((x - 1.5) / 2 + Math.sin(w) * ab, 1.6, Math.cos(w) * ab); c.lookAt((x - 1.5) / 2, 1, 0); r.render(s, c); window.__bereit = true;
}).catch((e) => { window.__fehler = String(e.stack); window.__bereit = true; });
