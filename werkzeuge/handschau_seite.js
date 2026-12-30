// Oris Hände allein, wie vor der Kamera im Spiel (gebündelt von handschau.mjs)
import * as THREE from 'three';
import { ladeGlb } from '../quelle/modelle.js';
import { Orihand } from '../quelle/orihand.js';
const r = new THREE.WebGLRenderer({ canvas: document.querySelector('canvas'), antialias: true, preserveDrawingBuffer: true }), s = new THREE.Scene(), k = new THREE.PerspectiveCamera(52, 16 / 9, 0.03, 8);
s.background = new THREE.Color('#7f8fae'); s.add(new THREE.HemisphereLight('#dfe6ff', '#8a6f86', 2.2)); const l = new THREE.DirectionalLight('#ffe0b0', 2.6); l.position.set(-2, 3, 2); s.add(l); r.setSize(innerWidth, innerHeight, false); r.toneMapping = THREE.ACESFilmicToneMapping;
const N = new THREE.Group(); s.add(N); const teile = await ladeGlb('/modelle/ori_hand.glb'), H = window.H = new Orihand(N, 18); H.lade(teile.ori_hand || Object.values(teile)[0], (a) => new THREE.MeshStandardMaterial({ vertexColors: true, side: a === 'papier' ? 2 : 0 }));
// ein Bild je Eintrag: { t: Sekunden, tun: 'Text für eval' }; dazwischen läuft die Uhr mit 1/60
let zeit = 0; const z = window.z = { lauf: 0, schritt: 0, zahl: 18, laden: -1, rueck: 0, ulti: false, weg: 0, feuer: false };
window.zeige = (bis, je) => { while (zeit < bis - 1e-6) { zeit += 1 / 60; if (je) (0, eval)(`(t)=>{${je}}`)(zeit); H.schritt(1 / 60, z); } r.render(s, k); }; window.THREE = THREE; window.S = { s, k, r, N };
// Anzeige an der Figur: Werte über window.w setzen
const { Orianzeige } = await import('../quelle/orianzeige.js'), { Orisen } = await import('../quelle/orisen.js'), A = window.A = new Orianzeige(H.hand, 18), Sen = new Orisen(N), w = window.w = { mag: 18, laden: -1, shift: 1, faltE: 1, voll: 0 }, alt = H.schritt.bind(H); H.schritt = (dt, q) => { alt(dt, q); A.schritt(dt, w); Sen.schritt(dt, { kamera: k, gegner: [], spieler: { k: { x: 0, z: 0 }, gier: 0 }, drache: { voll: w.voll, bereit: w.voll >= 1 } }, false, H.hand, true, !!w.schau); };
window.__bereit = true;
