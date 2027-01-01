// Seite zu mimikschau.mjs: derselbe Kopf, dieselben Shader wie im Spiel, je Ausdruck ein Bild.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ladeGlb, alsObjekt, gesicht } from '../quelle/modelle.js';
const p = new URLSearchParams(location.search), z = (n) => +p.get(n), B = z('B'), H = z('H'), sp = z('sp');
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(B, H); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true;
const S = new THREE.Scene(); S.background = new THREE.Color(0x5a2530); S.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; S.environmentIntensity = 0.45; S.add(new THREE.HemisphereLight(0xe4eeff, 0x3a3040, 1.5));
const licht = (f, s, ...o) => { const l = new THREE.DirectionalLight(f, s); l.position.set(...o); S.add(l); return l; }; licht(0xfff0dc, 3.4, -2.2, 2.6, 3.2); licht(0x9fc4ff, 1.2, 3, 1, 2.5); licht(0xffa060, 2.5, 2.6, 2.4, -3);
const stoffe = {}, stoff = (a) => stoffe[a] || (stoffe[a] = /^(leucht|licht|glimm)/.test(a) ? new THREE.MeshBasicMaterial({ vertexColors: true }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, defines: { STANDARD: '', COMIC_FIGUR: 1, COMIC_BUEHNE: 1, COMIC_GLATT: 1 } }));
try {
  const f = gesicht(alsObjekt((await ladeGlb('/m.glb'))['held_' + p.get('held')], stoff), true); S.add(f); f.updateMatrixWorld(true);
  const o = f.teil.offen || f, L = o.kopfleben, K = L.K, a = new THREE.Vector3(0, K.auge[1], K.auge[2]); if (K.lage) a.add(new THREE.Vector3(...K.lage)); o.localToWorld(a); a.y -= 0.045 + z('tief');
  const k = new THREE.PerspectiveCamera(14, B / H, 0.05, 20), w = z('winkel') * Math.PI / 180, d = z('nah') / 2 / Math.tan(7 * Math.PI / 180); k.position.set(a.x + Math.sin(w) * d, a.y + 0.02, a.z - 0.06 + Math.cos(w) * d); k.lookAt(a.x, a.y, a.z - 0.06); k.updateMatrixWorld();
  L.bild = () => {}; L.naechster = L.wende = 1e9; L.mimik.regung = 1e9; const auf = o.worldToLocal(k.position.clone()); if (K.lage) auf.sub(new THREE.Vector3(...K.lage));
  for (const n of p.get('namen').split(',')) {
    L.mimik.ruhe(); L.mimik.ist = {}; for (const i in K.formen) L.haut.morphTargetInfluences[i] = 0; L.halt = 0;
    if (L.mimik.gefuehle[n]) L.mimik.zeige(n); else if (n.includes(':')) { const E = Object.fromEntries(n.split('+').map((x) => x.split(':')).map(([a, b]) => [a, +b])); L.halt = E.zu || 0; L.mimik.gefuehle = { ...L.mimik.gefuehle, _: E }; L.mimik.zeige('_'); }
    { const B = [L.haut, L.auge, L.fernhaut, ...(f.nah || []), ...(f.fern || [])].filter(Boolean), leib = n === 'leicht' || n === 'fern'; for (const x of B) x.onBeforeRender = () => {};   // fern: far stage; leicht: near head on the light body (weak PCs, close up)
      for (const x of f.nah || []) x.visible = x.userData.art === 'bild' ? !leib : n !== 'fern'; for (const x of f.fern || []) x.visible = x.userData.art === 'bild' ? leib : n === 'fern';
      if (L.fernhaut) { const w = n === 'fern', S = f.teil.schopf; L.haut.visible = !w; L.fernhaut.visible = w; for (const x of S.children) if (x.isMesh) x.visible = !w; for (const x of f.teil.schopffern.children) x.visible = w; } }
    for (let i = 0; i < 40; i++) L.schritt(0.05, auf);
    r.render(S, k); const c = document.createElement('canvas'); c.width = B; c.height = H; const x = c.getContext('2d'); x.drawImage(r.domElement, 0, 0); x.font = '600 20px sans-serif'; x.fillStyle = '#f3e6d2'; x.fillText(n, 14, 28); c.style.cssText = 'display:inline-block;vertical-align:top'; document.body.append(c);
  }
} catch (e) { console.error(e.stack); }
window.__bereit = true;
