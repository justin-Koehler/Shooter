// The painted heads of the story people (modelle/koepfe.glb, werkzeuge/blender/person_spielkopf.py) in place of the old ones.
// They come with helden.paket: until then a figure keeps its old head.
import * as THREE from 'three';
import { alsObjekt } from './modelle.js';
import { lider, blinzelSelbst } from './lider.js';

// evening dress of the HELIOS gala (modelle/gala.glb); their painted heads only on the better tiers, like the townsfolk's
export const GALA = ['gala_holm', 'gala_teo', 'gala_vale', 'gala_herr', 'gala_dame', 'gala_lady'];
export const GEMALT = ['levin', 'nora', 'aydin', 'mara', 'ben', 'oskar', 'ruiz', 'alvarez'];
// Justin's table (31.12.): [height against the borrowed body, width]
const STATUR = { levin: [0.967, 0.92], ruiz: [1.056, 1.05], nora: [0.97, 1.1], aydin: [0.963, 1.17], mara: [1.049, 0.92], ben: [1.022, 1.05], oskar: [0.937, 1.15], alvarez: [1.0, 1.0], gala_holm: [1.03, 0.95], gala_vale: [1.04, 1.05] };

// body: the group that holds the whole model, kopf: its head node (keeps its own proportions)
export function statur(body, kopf, name) {
  const [h, b] = STATUR[name] || [1, 1];
  body.scale.set(b * h, h, b * h); if (kopf) kopf.scale.set(1 / b, 1, 1 / b);
}

let E = null, M = null, holt = false;
const warten = [];

export function richteKoepfeEin(einstellung) { E = einstellung; if (warten.length) lade(); }   // { stoff(art), hole() -> model data }
function lade() {
  if (!E || holt) return;
  holt = true; E.hole().then((d) => { if (!d) { holt = false; return; } M = d; for (const f of warten.splice(0)) f(); });
}

// kopf: the node "kopf" of a figure, its own meshes and the far version give way to the painted head
// Townsfolk (buerger_a … f) keep their old head for the distance: kopf.userData = { nah, fern }, volk.js shows one of them.
export function setzeKopf(kopf, name) {
  if (!kopf) return;   // the crowd is built before the game hands over E: then the head waits
  const volk = /^(buerger|gala)_/.test(name);
  if (!volk && !GEMALT.includes(name)) return;
  const tu = () => {
    if (!M[name]) return;
    const alt = [...kopf.children].filter((c) => c.isMesh || /fern/.test(c.name));
    const neu = alsObjekt({ ...M[name], gemalt: true }, E.stoff, true);
    neu.traverse((m) => { if (m.isMesh) m.castShadow = !volk; });
    const auf = lider(neu, name); if (auf) neu.add(auf);
    kopf.add(neu);
    if (!volk) { for (const c of alt) kopf.remove(c); if (auf) blinzelSelbst(auf); return; }
    const fern = new THREE.Group(); fern.name = 'weit'; fern.visible = false; kopf.add(fern);
    for (const c of alt) fern.add(c);
    kopf.userData.nah = neu; kopf.userData.fern = fern; kopf.userData.lider = auf;
  };
  if (M) return tu();
  warten.push(tu); lade();
}
