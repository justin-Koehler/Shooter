// Who stands in and before the 9th Precinct (stadt_revier.js): officers before the fracture, AEGIS robots after.
// They only stand; what they do when somebody is wanted comes with the wanted system.
import * as THREE from 'three';
import { polizistNetz } from './leute.js';
import { aegisFigur } from './aegisfigur.js';
import { beimBlick, blickNeu } from './sicht.js';
import { REVIER, WACHEN, setzeAegis } from './stadt_revier.js';

const WEIT = 60;

// welt: the city's group; park: the parked vehicles (fahrzeuge.js); leute: leute.glb or null.
// Returns the switch: an true = AEGIS holds the house.
export function richteRevierEin(welt, park, leute) {
  const alle = park.liste, G = [new THREE.Group(), new THREE.Group()];
  WACHEN.forEach(([x, z, a, y, s], i) => {
    const f = s ? aegisFigur(y > 7 || i % 2 ? 'trooper' : 'warden') : polizistNetz(leute);
    // a soldier looks along +x, the officer along −z, a bystander's angle along +z
    f.position.set(x, y, z); f.rotation.y = s ? a - Math.PI / 2 : a + Math.PI; G[+s].add(f);
  });
  for (const g of G) { g.name = 'revier_leute'; welt.add(g); }
  let jetzt = null;
  const setze = (an) => {
    if (an === jetzt) return; jetzt = an; setzeAegis(an);
    park.liste = alle.filter((w) => w.revier === undefined || w.revier === an);
    G[0].visible = !an; G[1].visible = an; blickNeu();
  };
  beimBlick((o) => { const nah = Math.hypot(o.x - 22, o.z + 62) < WEIT; G.forEach((g, i) => { g.visible = nah && REVIER.aegis === !!i; }); });
  setze(REVIER.aegis);
  return setze;
}
