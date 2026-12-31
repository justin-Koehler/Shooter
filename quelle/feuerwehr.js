// Fire Station 9: Captain Ruiz and three firefighters (modelle/feuerwehr.glb, werkzeuge/blender/feuerwehr.py). The file comes with
// helden.paket after the start; until then the old bystander stands there and is exchanged without anyone having to do anything.
//   feuerwehr(wer)   wer: 'ruiz', 'wehr1' (she, hose), 'wehr2' (red beard, air bottle), 'wehr3' (the young one). Front +z, feet on y 0
//     o.children[0].teil   rumpf, kopf, arm_l, arm_r, bein_l, bein_r (+x lifts forward, as with figurNetz)
//     o.userData           gehe(sw), hocke(an), mund(0..1), beuge(0..1, 'l' | 'r'): forearm forward, axt(an): fire axe in the right hand
// Shapes in the file: kopf [mund], arms [beuge], legs [hocke, knie]. Each part has a light mesh '<part>_fern' for far away and weak PCs.
import * as THREE from 'three';
import { figurNetz } from './leute.js';
import { alsObjekt, istLeicht } from './modelle.js';
import { setzeKopf, statur } from './koepfe.js';

export const WEHR = ['ruiz', 'wehr1', 'wehr2', 'wehr3'];
const ALT = { ruiz: [0x2b3350, 2], wehr1: [0x3a3f52, 1], wehr2: [0x3a3f52, 4], wehr3: [0x3a3f52, 2] }, FERN = 7;   // the bystander until then; metres (at 90 degrees) to the light mesh
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), klemm = (x) => Math.max(0, Math.min(1, x));
let E = { leute: null, stoff: null, hole: null }, M = null, holt = null; const warten = new Set();

export function richteWehrEin(e) { E = { ...E, ...e }; }   // hole(): the models of feuerwehr.glb, stoff(art): material
export const ladeWehr = () => (holt ||= Promise.resolve(M || (E.hole && E.hole())).then((m) => {
  if (!m) { holt = null; return false; }
  for (const w of WEHR) for (const t of m[w].kinder.rumpf.kinder.kopf.teile) if (!/^(haut|haar)/.test(t.art)) t.geo.morphAttributes = {};   // only skin and beard move with the mouth
  M = m; for (const o of warten) setze(o); warten.clear(); return true;
}).catch((e) => { holt = null; console.warn('feuerwehr', e); return false; }));

export function feuerwehr(wer) {
  const o = new THREE.Group(), z = o.userData.zustand = { wer, sw: 0, knie: { l: 0, r: 0 }, beuge: { l: 0, r: 0 }, hocke: false, mund: 0, axt: false }; o.name = wer;
  Object.assign(o.userData, {
    gehe: (sw) => { const d = sw - z.sw; z.sw = sw; o.userData.lauf(sw, d); }, hocke: (an) => { z.hocke = !!an; o.userData.stelle(); }, mund: (v) => { z.mund = klemm(v); o.userData.stelle(); },
    beuge: (v, s = 'r') => { z.beuge[s] = klemm(v); o.userData.stelle(); }, axt: (an = true) => { z.axt = an; o.userData.stelle(); },
  });
  if (M) setze(o); else { alt(o); warten.add(o); ladeWehr(); }
  return o;
}

function alt(o) {
  const z = o.userData.zustand, [farbe, i] = ALT[z.wer], f = figurNetz(farbe, E.leute, null, i); o.add(f.children[0]); o.userData.alt = true;
  o.userData.lauf = (sw) => f.userData.gehe(sw); o.userData.stelle = () => f.userData.hocke(z.hocke);
}

function setze(o) {
  const z = o.userData.zustand, vor = o.children[0], innen = alsObjekt(M[z.wer], E.stoff || undefined, true), T = innen.teil, nah = [], fern = [], N = {}, tief = M[z.wer].extras?.tief ?? 0.37;
  innen.rotation.y = Math.PI;                          // built looking along -z like the bystanders
  for (const n in T) for (const m of T[n].children) if (m.isMesh) { (n.endsWith('_fern') ? fern : nah).push(m); m.castShadow = m.receiveShadow = true; }   // by the key: three.js numbers double names
  const formen = (n) => (N[n] ||= [n, n + '_fern'].flatMap((k) => T[k].children.filter((m) => m.isMesh && m.morphTargetInfluences && m.morphTargetInfluences.length)));
  const form = (n, i, w) => { for (const m of formen(n)) m.morphTargetInfluences[i] = w; };
  if (vor) { for (const n in vor.teil || {}) if (T[n]) T[n].rotation.copy(vor.teil[n].rotation); o.remove(vor); }
  o.add(innen); o.children.unshift(o.children.pop());  // always the first child, props of a scene stay behind it
  let weit = null; const stufe = (f) => { if (f === weit) return; weit = f; for (const m of nah) m.visible = !f; for (const m of fern) m.visible = f; };
  const pruefe = (r, s, kam) => { if (kam.isPerspectiveCamera) stufe(istLeicht() || _a.setFromMatrixPosition(innen.matrixWorld).distanceTo(_b.setFromMatrixPosition(kam.matrixWorld)) * Math.tan(kam.fov * Math.PI / 360) > FERN); };
  for (const m of [...nah, ...fern]) m.onBeforeRender = pruefe; stufe(istLeicht());
  const Y = {}; for (const n of ['rumpf', 'bein_l', 'bein_r']) Y[n] = T[n].position.y;
  let axt = null;
  o.userData.alt = false;
  setzeKopf(T.kopf, z.wer); statur(innen, T.kopf, z.wer);
  o.userData.lauf = (sw, d) => {                       // the leg that comes forward bends its knee
    T.bein_l.rotation.x = sw; T.bein_r.rotation.x = -sw; T.arm_l.rotation.x = -sw * 0.7; T.arm_r.rotation.x = sw * 0.7;
    for (const [s, k] of [['l', d], ['r', -d]]) { const soll = k > 1e-4 ? 1 - Math.min(1, Math.abs(sw) / 0.6) : 0; z.knie[s] += (soll - z.knie[s]) * 0.35; if (sw === 0) z.knie[s] = 0; form('bein_' + s, 1, z.hocke ? 0 : z.knie[s]); }
  };
  o.userData.stelle = () => {
    for (const s of ['l', 'r']) { form('bein_' + s, 0, z.hocke ? 1 : 0); form('arm_' + s, 0, z.beuge[s]); } if (z.hocke) for (const s of ['l', 'r']) form('bein_' + s, 1, 0);
    form('kopf', 0, z.mund); for (const n in Y) T[n].position.y = Y[n] - (z.hocke ? tief : 0);
    if (z.axt && !axt) { axt = alsObjekt(M.wehraxt, E.stoff || undefined, true); axt.name = 'axt'; axt.traverse((m) => { m.castShadow = true; }); T.arm_r.add(axt); }
    if (axt) { axt.visible = z.axt; axt.position.lerpVectors(T.griff_r.position, T.griffb_r.position, z.beuge.r); axt.quaternion.slerpQuaternions(T.griff_r.quaternion, T.griffb_r.quaternion, z.beuge.r); }
  };
  o.userData.stelle();
}
