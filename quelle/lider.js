// Blinking for the painted heads: two eyelids laid over the eyeballs for a moment. Built once per head from the head itself
// (the eyeballs are the two big pieces of the 'auge' mesh, the skin colour is the texel just above each eye), so
// koepfe.glb stays as it is.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const ZU = 0.13;   // seconds the eyes stay shut
export const zwinkert = (t, saat) => (t + saat * 1.37) % (2.6 + ((saat * 0.61) % 2.8)) < ZU;

// the pieces of a mesh that hang together: [{ lo, hi, n }]
export function stuecke(geo) {
  const p = geo.attributes.position, I = geo.index, id = new Map(), v = new Array(p.count), par = [];
  for (let i = 0; i < p.count; i++) { const k = `${Math.round(p.getX(i) * 1e4)},${Math.round(p.getY(i) * 1e4)},${Math.round(p.getZ(i) * 1e4)}`; if (!id.has(k)) { id.set(k, par.length); par.push(par.length); } v[i] = id.get(k); }
  const f = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }, n = I ? I.count : p.count;
  for (let i = 0; i < n; i += 3) { const [a, b, c] = [0, 1, 2].map((j) => v[I ? I.getX(i + j) : i + j]); par[f(b)] = f(a); par[f(c)] = f(a); }
  const C = new Map(), q = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { const r = f(v[i]); let s = C.get(r); if (!s) C.set(r, (s = { box: new THREE.Box3(), n: 0 })); s.box.expandByPoint(q.fromBufferAttribute(p, i)); s.n++; }
  return [...C.values()].map((s) => ({ lo: s.box.min, hi: s.box.max, n: s.n }));
}
export const augen = (geo) => stuecke(geo).filter((s) => s.n > 1000);

// the vertex of geo nearest to o
function naechster(geo, o) {
  const p = geo.attributes.position, q = new THREE.Vector3(); let best = 0, d = Infinity;
  for (let i = 0; i < p.count; i++) { const e = q.fromBufferAttribute(p, i).distanceToSquared(o); if (e < d) { d = e; best = i; } }
  return best;
}
// give every vertex of g the texel (and vertex colour) of vertex i of von
function farbeVon(g, von, i) {
  const uv = von.attributes.uv, n = g.attributes.position.count, a = new Float32Array(n * 2);
  for (let k = 0; k < n; k++) { a[k * 2] = uv.getX(i); a[k * 2 + 1] = uv.getY(i); }
  g.setAttribute('uv', new THREE.BufferAttribute(a, 2));
  const c = von.attributes.color;
  if (c) { const f = new Float32Array(n * c.itemSize); for (let k = 0; k < n; k++) for (let j = 0; j < c.itemSize; j++) f[k * c.itemSize + j] = c.getComponent(i, j); g.setAttribute('color', new THREE.BufferAttribute(f, c.itemSize)); }
  return g;
}

const LAGER = new Map();
// kopf: the painted head as built by alsObjekt, looking along -z. -> mesh 'lider' (hidden), or null
export function lider(kopf, name) {
  const teil = (art) => kopf.children.find((m) => m.userData.art === art);
  const auge = teil('auge'), haut = teil('haut'), haar = teil('haar');
  if (!auge || !haut || !haut.geometry.attributes.uv) return null;
  let g = LAGER.get(name);
  if (g === undefined) {
    const L = [];
    for (const { lo, hi } of augen(auge.geometry)) {
      const r = (hi.x - lo.x) / 2, c = new THREE.Vector3((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z + r);
      // a cap of the ball just outside the eye, facing front (-z); what reaches past the opening lies inside the face
      const kappe = new THREE.SphereGeometry(r * 1.13, 10, 8, Math.PI * 1.5 - 1.05, 2.1, Math.PI / 2 - 0.85, 1.7).translate(c.x, c.y, c.z);
      L.push(farbeVon(kappe, haut.geometry, naechster(haut.geometry, new THREE.Vector3(c.x, c.y - r * 1.7, lo.z))));
      if (haar) {   // the closed lashes: a thin dark arc, coloured like the eyebrow
        const R = r * 1.16, pts = [-0.75, -0.4, 0, 0.4, 0.75].map((w) => new THREE.Vector3(c.x + Math.sin(w) * R, c.y - r * 0.22 + w * w * r * 0.35, c.z - Math.cos(w) * R));
        const strich = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, r * 0.055, 4);
        L.push(farbeVon(strich, haar.geometry, naechster(haar.geometry, new THREE.Vector3(c.x, c.y + r * 1.7, lo.z))));
      }
    }
    LAGER.set(name, (g = L.length ? mergeGeometries(L) : null));
  }
  if (!g) return null;
  const m = new THREE.Mesh(g, haut.material); m.name = 'lider'; m.userData.art = 'haut'; m.visible = false; m.castShadow = false;
  return m;
}

// A figure that is drawn by itself (not as an instance) blinks on its own: the lids are there, but draw only while shut.
export function blinzelSelbst(m) {
  m.visible = true;
  m.onBeforeRender = () => { m.geometry.setDrawRange(0, zwinkert(performance.now() / 1000, m.id) ? Infinity : 0); };
}
