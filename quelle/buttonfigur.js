// Button als Figur: eine durchgehende Haut mit Knochen, Fell in Schalen, Garn, Flicken, Schal und Füllwatte, die mit dem Schaden austritt.
// o.teil: Knochen. o.fuellung(f): 1 = prall, 0 = leer. o.leben: Haltung und Gewohnheiten (buttonleben.js).
import * as THREE from 'three';
import { buttonForm } from './buttonform.js';
import { buttonStoff } from './buttonstoff.js';
import { Buttonleben } from './buttonleben.js';

const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (t) => { t = klemm(t); return t * t * (3 - 2 * t); };
// Wo Watte austritt: [Riss, Form, Größe, sichtbar schon ganz gefüllt (Anteil), ab welcher Füllung sie quillt]
const WATTE = [['ohr', 0, 0.2, 0.8, 0.9], ['bauch', 1, 0.17, 0.62, 0.98], ['kopf', 2, 0.13, 0, 0.72], ['schulter', 1, 0.17, 0, 0.8], ['ruecken', 0, 0.2, 0, 0.62], ['bein', 2, 0.15, 0, 0.5], ['arm', 0, 0.14, 0, 0.42], ['seite', 1, 0.19, 0, 0.3]];
export const SCHALEN = { hoch: 14, mittel: 8, niedrig: 0, kartoffel: 0 };

export function knochenbaum(F, nur = null) {
  const L = F.knochen, bones = L.map((k) => { const b = new THREE.Bone(); b.name = k.name; return b; }), frei = [];
  L.forEach((k, i) => { const e = k.eltern, da = e >= 0 && !(nur && nur.includes(k.name)); if (da) { bones[e].add(bones[i]); bones[i].position.copy(k.ort).sub(L[e].ort); } else { bones[i].position.copy(k.ort); if (!nur || nur.includes(k.name)) frei.push(bones[i]); } });
  const inv = L.map((k) => new THREE.Matrix4().makeTranslation(-k.ort.x, -k.ort.y, -k.ort.z)), teil = {}; bones.forEach((b) => (teil[b.name] = b));
  return { bones, frei, teil, skelett: new THREE.Skeleton(bones, inv) };
}
// Watte sitzt im Riss, nicht darauf: ein Stück eingesenkt und mit der Haut zusammengesunken (gleiche Formel wie sacke() in buttonstoff.js)
function gesackt(w, leer, q) {
  const p = w.ruhe, s = weich(leer * 1.05), st = (a, b, x) => weich((x - a) / (b - a)), r = st(0.25, 0.55, p.y) * (1 - st(1.36, 1.56, p.y)) * (1 - st(0.55, 0.8, Math.abs(p.x))), k = st(1.5, 1.62, p.y);
  w.position.copy(w.ort0).addScaledVector(w.n, w.gross * (0.3 * q - 0.42)); const e = 1 - r * s * 0.26 - k * s * 0.05; w.position.x += p.x * (e - 1); w.position.z += p.z * (e - 1);
  w.position.y -= r * s * 0.13 * st(0.5, 1.3, p.y) + k * s * (0.13 + 0.09 * (p.y - 1.6));
}
const schalenform = new Map();
export function mitSchalen(g, n) {
  const k = g.uuid + n; if (schalenform.has(k)) return schalenform.get(k);
  const i = new THREE.InstancedBufferGeometry(); for (const a in g.attributes) i.setAttribute(a, g.attributes[a]); i.setIndex(g.index);
  i.setAttribute('schale', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, j) => (j + 1) / n), 1)); i.instanceCount = n; schalenform.set(k, i); return i;
}
export const uniformen = () => ({ uSchlaff: { value: 0 }, uAtem: { value: 0 }, uRiss: { value: 0.1 }, uGold: { value: 0.12 }, uFell: { value: 1 } });

export function buttonFigur({ schalen = 10, buehne = false } = {}) {
  const F = buttonForm(), o = new THREE.Group(); o.name = 'held_button'; if (!F) return o;
  const K = knochenbaum(F), u = o.u = uniformen(); o.teil = K.teil; for (const b of K.frei) o.add(b);
  const netz = (g, m, schatten) => { const me = new THREE.SkinnedMesh(g, m); me.frustumCulled = false; me.castShadow = schatten; o.add(me); me.bind(K.skelett, new THREE.Matrix4()); return me; };
  netz(F.netze.koerper, buttonStoff('fell', u, { buehne }), true); netz(F.netze.kram, buttonStoff('garn', u, { buehne }), false); netz(F.netze.stoff, buttonStoff('stoff', u, { buehne }), true);
  if (schalen) o.fell = netz(mitSchalen(F.netze.koerper, schalen), buttonStoff('fell', u, { schalen: true, buehne }), false);
  const wm = buttonStoff('watte', u, { buehne }), Z = new THREE.Vector3(0, 0, 1);
  o.watte = WATTE.map(([n, form, gross, da, ab], i) => {
    const [bone, x, y, z, nx, ny, nz] = F.risse[n], b = K.teil[bone], m = new THREE.Mesh(F.netze['watte' + form], wm); m.castShadow = true; m.frustumCulled = false;
    m.position.set(x, y, z).sub(F.knochen.find((k) => k.name === bone).ort); m.quaternion.setFromUnitVectors(Z, new THREE.Vector3(nx, ny, nz)); m.rotateZ(i * 1.7); b.add(m); return Object.assign(m, { gross, da, ab, stand: -1, n: new THREE.Vector3(nx, ny, nz), ort0: m.position.clone(), ruhe: new THREE.Vector3(x, y, z) });
  });
  o.fuellung = (f) => {
    o.voll = f; u.uSchlaff.value = weich((1 - f) * 1.05); u.uRiss.value = 0.12 + 0.88 * klemm((1 - f) * 1.25);
    for (const w of o.watte) { const q = Math.max(w.da, weich((w.ab - f) / 0.22) * (0.85 + 0.25 * (1 - f))); w.visible = q > 0.02; w.scale.set(q * w.gross, q * w.gross, q * w.gross * 1.15); gesackt(w, 1 - f, q); }
  };
  o.fuellung(1); o.leben = new Buttonleben(o, F); return o;
}
export const buttonModell = (buehne = false, schalen = 10) => ({ name: 'held_button', baue: () => buttonFigur({ buehne, schalen: typeof schalen === 'function' ? schalen() : schalen }) });
