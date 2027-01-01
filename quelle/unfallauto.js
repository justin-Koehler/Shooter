// The crashed car of "First Response": one object through six states (werkzeuge/fahrzeuge/wrack.py → bemalt/unfallwagen.glb, loaded on demand).
//   const u = unfallauto(); scene.add(u.o); u.zustand(1..6); u.tuer(angle); u.schritt(dt);
//   u.ansatz.motorraum | haube | windschutzscheibe: empty objects on the car where fire, smoke and sparks start (car space: front +x, right +z)
import * as THREE from 'three';
import { fahrzeugStoff, ladeUnfall } from './fahrzeuge.js';
import { UNFALL } from './unfallplan.js';

//                   1 crash  2 catches  3 on fire  4 critical  5 put out  6 burnt out
const RUSS = [0, 0.22, 0.42, 0.72, 0.62, 1];
export function unfallauto() {
  const o = new THREE.Group(); o.name = 'unfallauto';
  const unfall = { value: new THREE.Vector4(0, 0, 0, 1) }, stoff = fahrzeugStoff({ unfall, schmutz: 0.7 }), Z = stoff.userData.zustand.value;
  stoff.userData.lack.value.set('#8a1c22');
  const fest = fahrzeugStoff(); fest.userData.zustand.value.set(0, 0, 0, 0);   // lamp post, debris, skid marks: they do not burn
  const ansatz = {}; for (const [n, p] of Object.entries(UNFALL.ansatz)) { const a = ansatz[n] = new THREE.Object3D(); a.name = 'ansatz_' + n; a.position.fromArray(p); o.add(a); }
  const tuer = new THREE.Group(); tuer.position.fromArray(UNFALL.tuer); const pendel = new THREE.Group(); pendel.position.fromArray(UNFALL.anhaenger); o.add(tuer, pendel);
  const hand = abdruck(); hand.position.set(0.35, 1.12, -0.955).sub(tuer.position); tuer.add(hand); let handAn = 0;
  const teile = {}; let nr = 1, t = 0, auf = 0, ziel = 0, wackel = 0, ruck = 0, knick = 0;
  const zeige = () => {
    const aus = nr === 6; for (const [n, m] of Object.entries(teile)) m.visible = n === 'sitze_kohle' ? aus : !(aus && ['sitze', 'airbag', 'kram', 'anhaenger', 'risse'].includes(n));
    unfall.value.set(RUSS[nr - 1], nr === 5 ? 1 : 0, aus ? 1 : 0, 1);
  };
  const geladen = typeof document === 'undefined' ? Promise.resolve(false) : ladeUnfall().then((netze) => {
    for (const [n, g] of Object.entries(netze)) {
      const m = teile[n] = new THREE.Mesh(g, ['laterne', 'truemmer', 'spuren'].includes(n) ? fest : stoff); m.name = n; m.receiveShadow = true; m.castShadow = n !== 'spuren' && n !== 'truemmer';
      if (n === 'tuer') { m.position.copy(tuer.position).negate(); tuer.add(m); } else (n === 'anhaenger' ? pendel : o).add(m);
    }
    zeige(); return true;
  }).catch((e) => { console.warn('unfallwagen.glb', e); return false; });
  return {
    o, ansatz, geladen,
    abdruck() { handAn = 0.01; },   // Daniel lays his hand on the dirty glass
    // being put out, f 0..1: the paint turns wet and the soot sets in, step by step from "on fire" to "put out"
    loesche(f) { if (nr === 3) unfall.value.set(RUSS[2] + (RUSS[4] - RUSS[2]) * f, f, 0, unfall.value.w); },
    zustand(n) { nr = Math.max(1, Math.min(6, n)); zeige(); },
    tuer(winkel = 1.15) { ziel = winkel; wackel = 1; },   // swings out, the charm on the mirror follows
    // blow n of von with the axe: the metal bends further, the car rocks, the last one tears the door open
    hieb(n, von) { ziel = n >= von ? 1.15 : 0.05 * n * n / (von - 1); knick = n >= von ? 1 : n / von; wackel = 1; ruck = 1; },
    schritt(dt) {
      t += dt; wackel = Math.max(0, wackel - dt * 0.35);
      if (handAn) { handAn = Math.min(1, handAn + dt * 1.6); hand.material.opacity = 0.75 * handAn; hand.visible = nr < 6 && auf < 0.3; }
      auf += (ziel - auf) * Math.min(1, dt * 7); tuer.rotation.y = -auf; tuer.rotation.x = -0.09 * knick; tuer.position.y = UNFALL.tuer[1] - 0.05 * knick;
      ruck = Math.max(0, ruck - dt * 2.5); o.rotation.z = Math.sin(t * 34) * 0.02 * ruck;
      pendel.rotation.x = Math.sin(t * 5.3) * (0.03 + 0.4 * wackel); pendel.rotation.z = Math.sin(t * 4.1) * (0.02 + 0.2 * wackel);
      const flack = Math.sin(t * 23) + Math.sin(t * 7.7) + Math.sin(t * 3.1) > 0.4 ? 1 : 0.08;
      Z.set(0, nr < 5 ? flack * 0.9 : 0, nr < 6 && t % 1 < 0.5 ? 1 : 0, 0);   // one head lamp left, hazard lights
      unfall.value.w = nr < 5 ? 0.3 + 0.7 * flack : 1;
    },
  };
}

// a palm and five fingers wiped into the grime of the window (seen from outside, -z)
function abdruck() {
  const c = typeof document === 'undefined' ? null : Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
  if (c) {
    const x = c.getContext('2d'); x.strokeStyle = x.fillStyle = '#e9e1d0'; x.lineCap = 'round'; x.lineWidth = 13;
    x.beginPath(); x.ellipse(64, 84, 25, 28, 0, 0, 7); x.fill();
    for (const [a, b, d, e] of [[46, 70, 30, 30], [58, 62, 52, 14], [72, 62, 76, 14], [84, 70, 100, 28], [42, 92, 16, 74]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.stroke(); }
  }
  const map = c ? new THREE.CanvasTexture(c) : null; if (map) map.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  m.visible = false; return m;
}
