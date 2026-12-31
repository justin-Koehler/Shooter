// Who stands in and before the 9th Precinct (stadt_revier.js): officers before the fracture, AEGIS robots after.
// They only stand; what they do when somebody is wanted comes with the wanted system.
import * as THREE from 'three';
import { polizistNetz } from './leute.js';
import { ausModell, plattenStoff } from './flotte.js';
import { flach } from './modelle.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { aegisFigur } from './aegisfigur.js';
import { beimBlick, blickNeu } from './sicht.js';
import { DACH, REVIER, WACHEN, setzeAegis } from './stadt_revier.js';

const WEIT = 60, FLUG = 220;   // the carriers on the roof read from much further away than people

// parked HELIOS drones [x, y of what they stand on, z, turn]: two on each roof pad, two on the repair bench in the yard
const DROHNEN = [...REVIER.plattformen.flatMap((p) => [[p.x - 0.85, DACH + 0.22, p.z, 0.2], [p.x + 0.85, DACH + 0.22, p.z, -0.25]]), [40.2, 0.97, -80.2, 0.5], [42.2, 0.97, -80.2, -0.3]];

// the drone model (modelle/fahndungsdrohne.glb, werkzeuge/blender/fahndungsdrohne.py): front +z, in metres (0.9 wide), its
// lowest point FUSS under the origin. Another model with that name replaces it; only FUSS may have to follow.
const FUSS = 0.155;
function drohnen(modell) {
  const teile = Object.values(modell || {}).flatMap((m) => flach(m));
  return [false, true].map((glut) => {
    const g = teile.filter((t) => (t.art === 'glut') === glut).map((t) => { const n = t.geo.index ? t.geo.toNonIndexed() : t.geo.clone(); n.deleteAttribute('uv'); return n; });
    return g.length ? mergeGeometries(g) : null;
  });
}
function parke(geo, stoffe, orte) {   // one InstancedMesh per material for all of them
  const o = new THREE.Object3D(), aus = new THREE.Group();
  geo.forEach((g, i) => {
    if (!g) return;
    const m = new THREE.InstancedMesh(g, stoffe[i], orte.length);
    orte.forEach(([x, y, z, a, s = 1], n) => { o.position.set(x, y, z); o.rotation.y = a; o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(n, o.matrix); });
    m.computeBoundingSphere(); aus.add(m);
  });
  return aus;
}

// welt: the city's group; park: the parked vehicles (fahrzeuge.js); leute, legion, drohne: the models or null.
// Returns the switch: an true = AEGIS holds the house.
export function richteRevierEin(welt, park, { leute = null, legion = null, drohne = null } = {}) {
  const alle = park.liste, G = [new THREE.Group(), new THREE.Group()];
  WACHEN.forEach(([x, z, a, y, s], i) => {
    const f = s ? aegisFigur(y > 7 || i % 2 ? 'trooper' : 'warden') : polizistNetz(leute);
    // a soldier looks along +x, the officer along −z, a bystander's angle along +z
    f.position.set(x, y, z); f.rotation.y = s ? a - Math.PI / 2 : a + Math.PI; G[+s].add(f);
  });
  for (const g of G) { g.name = 'revier_leute'; welt.add(g); }
  const flug = new THREE.Group(); flug.name = 'revier_flug'; welt.add(flug);
  const stoffe = [plattenStoff(), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })];
  if (legion?.skyhook) flug.add(parke(ausModell(legion.skyhook), stoffe, REVIER.carrier.map((c) => [c.x, DACH + 1.75, c.z, Math.PI])));
  if (drohne) flug.add(parke(drohnen(drohne), stoffe, DROHNEN.map(([x, y, z, a]) => [x, y + FUSS, z, a])));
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
