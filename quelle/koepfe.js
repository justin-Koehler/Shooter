// The painted heads of the story people (modelle/koepfe.glb, werkzeuge/blender/person_spielkopf.py) in place of the old ones.
// They come with helden.paket: until then a figure keeps its old head.
import { alsObjekt } from './modelle.js';

export const GEMALT = ['levin', 'nora', 'aydin', 'mara', 'ben', 'oskar', 'ruiz'];
let E = null, M = null, holt = false;
const warten = [];

export function richteKoepfeEin(einstellung) { E = einstellung; }   // { stoff(art), hole() -> model data }

// kopf: the node "kopf" of a figure, its own meshes and the far version give way to the painted head
export function setzeKopf(kopf, name) {
  if (!E || !kopf || !GEMALT.includes(name)) return;
  const tu = () => {
    if (!M[name]) return;
    for (const c of [...kopf.children]) if (c.isMesh || /fern/.test(c.name)) kopf.remove(c);
    const neu = alsObjekt({ ...M[name], gemalt: true }, E.stoff, true);
    neu.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    kopf.add(neu);
  };
  if (M) return tu();
  warten.push(tu);
  if (!holt) { holt = true; E.hole().then((d) => { if (!d) { holt = false; return; } M = d; for (const f of warten.splice(0)) f(); }); }
}
