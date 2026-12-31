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
    zustand(n) { nr = Math.max(1, Math.min(6, n)); zeige(); },
    tuer(winkel = 1.15) { ziel = winkel; wackel = 1; },   // swings out, the charm on the mirror follows
    // blow n of von with the axe: the metal bends further, the car rocks, the last one tears the door open
    hieb(n, von) { ziel = n >= von ? 1.15 : 0.05 * n * n / (von - 1); knick = n >= von ? 1 : n / von; wackel = 1; ruck = 1; },
    schritt(dt) {
      t += dt; wackel = Math.max(0, wackel - dt * 0.35);
      auf += (ziel - auf) * Math.min(1, dt * 7); tuer.rotation.y = -auf; tuer.rotation.x = -0.09 * knick; tuer.position.y = UNFALL.tuer[1] - 0.05 * knick;
      ruck = Math.max(0, ruck - dt * 2.5); o.rotation.z = Math.sin(t * 34) * 0.02 * ruck;
      pendel.rotation.x = Math.sin(t * 5.3) * (0.03 + 0.4 * wackel); pendel.rotation.z = Math.sin(t * 4.1) * (0.02 + 0.2 * wackel);
      const flack = Math.sin(t * 23) + Math.sin(t * 7.7) + Math.sin(t * 3.1) > 0.4 ? 1 : 0.08;
      Z.set(0, nr < 5 ? flack * 0.9 : 0, nr < 6 && t % 1 < 0.5 ? 1 : 0, 0);   // one head lamp left, hazard lights
      unfall.value.w = nr < 5 ? 0.3 + 0.7 * flack : 1;
    },
  };
}
