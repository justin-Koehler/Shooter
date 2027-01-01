// What is not built into the 9th Precinct (stadt_revier.js): who is there (stadt_revier_leben.js), the map table
// (stadt_revier_tisch.js), and what AEGIS parks on the roof and in the yard.
import * as THREE from 'three';
import { leben } from './stadt_revier_leben.js';
import { einsatzTisch } from './stadt_revier_tisch.js';
import { ausModell, plattenStoff } from './flotte.js';
import { drohneDa, drohnenSchwarm, FUSS } from './drohne.js';
import { beimBlick, blickNeu } from './sicht.js';
import { DACH, REVIER, setzeAegis } from './stadt_revier.js';

const WEIT = 60, FLUG = 220;   // the carriers on the roof read from much further away than people

// parked HELIOS drones [x, y of what they stand on, z, turn]: two on each roof pad, two on the repair bench in the yard
const DROHNEN = [...REVIER.plattformen.flatMap((p) => [[p.x - 0.85, DACH + 0.22, p.z, 0.2], [p.x + 0.85, DACH + 0.22, p.z, -0.25]]), [40.2, 0.97, -80.2, 0.5], [42.2, 0.97, -80.2, -0.3]];

// the drones (drohne.js), parked: rotors stand still
function drohnen() {
  const S = drohnenSchwarm(DROHNEN.length), o = new THREE.Object3D();
  DROHNEN.forEach(([x, y, z, a], i) => { o.position.set(x, y + FUSS, z); o.rotation.y = a; o.updateMatrix(); S.setze(i, o.matrix); });
  S.fertig(DROHNEN.length, 0);
  return S.g;
}
function parke(geo, stoffe, orte) {   // one InstancedMesh per material for all of them
  const o = new THREE.Object3D(), aus = new THREE.Group();
  geo.forEach((g, i) => {
    if (!g) return;
    const m = new THREE.InstancedMesh(g, stoffe[i], orte.length);
    orte.forEach(([x, y, z, a], n) => { o.position.set(x, y, z); o.rotation.y = a; o.updateMatrix(); m.setMatrixAt(n, o.matrix); });
    m.computeBoundingSphere(); aus.add(m);
  });
  return aus;
}

// welt: the city's group; park: the parked vehicles (fahrzeuge.js); leute, legion: the models or null.
// Returns the switch: an true = AEGIS holds the house.
export function richteRevierEin(welt, park, { leute = null, legion = null } = {}) {
  const alle = park.liste, G = leben(welt, leute);
  einsatzTisch(welt);
  const flug = new THREE.Group(); flug.name = 'revier_flug'; welt.add(flug);
  const stoffe = [plattenStoff(), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })];
  if (legion?.skyhook) flug.add(parke(ausModell(legion.skyhook), stoffe, REVIER.carrier.map((c) => [c.x, DACH + 1.75, c.z, Math.PI])));
  if (drohneDa()) flug.add(drohnen());
  let jetzt = null;
  const setze = (an) => {
    if (an === jetzt) return; jetzt = an; setzeAegis(an);
    park.liste = alle.filter((w) => w.revier === undefined || w.revier === an);
    G[0].visible = !an; G[1].visible = flug.visible = an; blickNeu();
  };
  beimBlick((o) => { const weg = Math.hypot(o.x - 22, o.z + 62), nah = weg < WEIT; flug.visible = REVIER.aegis && weg < FLUG; G.forEach((g, i) => { g.visible = nah && REVIER.aegis === !!i; }); });
  setze(REVIER.aegis);
  return setze;
}
