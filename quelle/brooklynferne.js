// Less far away: the triangles of every city cell are sorted by their height (how thin they are). Whatever would be thinner
// than about a pixel at a cell's distance is not drawn: bevels, rivets, thin bars. Same mesh, same draw call, only a shorter
// draw range, so nothing pops and no second model has to be kept.
import * as THREE from 'three';
import { beimBlick, blickNeu } from './sicht.js';
import { pflanzeFuer } from './brooklyngruen.js';

export const FEIN = { hoch: 0.0009, mittel: 0.003, niedrig: 0.0045, kartoffel: 0.0065 }, BODEN = { hoch: 0, mittel: 0.012, niedrig: 0.021, kartoffel: 0.03 };   // smallest height drawn: per metre of distance, and at least
// houses on weak levels thin out `GROB` times sooner with distance, but only parts thinner than DICK: girders and bridges
// stay as long as before. Up close nothing changes (BODEN stays, or railings go).
export const GROB = { niedrig: 3, kartoffel: 4 }, DICK = 0.4;
export const grenzeBei = (d, grund, fein, grob = 1) => { const x = Math.max(0, d - 6), g = grund + x * fein; return Math.max(g, Math.min(grund + x * fein * grob, DICK)); };

export function sortiere(g) {
  const fest = g.attributes.aFest?.array, p = g.attributes.position.array, I = g.index.array, n = I.length / 3, h = new Float32Array(n), folge = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const a = I[i * 3] * 3, b = I[i * 3 + 1] * 3, c = I[i * 3 + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    const f = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx), l = Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(vx - ux, vy - uy, vz - uz));
    h[i] = fest && fest[I[i * 3]] ? Infinity : l > 0 ? f / l : 0; folge[i] = i;   // aFest: never thinned out (what stands on it would float)
  }
  folge.sort((a, b) => h[b] - h[a]); const neu = new Uint32Array(n * 3), hoehe = new Float32Array(n);
  folge.forEach((q, i) => { neu[i * 3] = I[q * 3]; neu[i * 3 + 1] = I[q * 3 + 1]; neu[i * 3 + 2] = I[q * 3 + 2]; hoehe[i] = h[q]; });
  let m = n; while (m > 0 && hoehe[m - 1] === 0) m--;   // triangles without any area are never drawn
  g.setIndex(new THREE.BufferAttribute(neu.subarray(0, m * 3).slice(), 1)); return hoehe.subarray(0, m);
}

// One big mesh is drawn whole as soon as any corner of it is in sight. Cut into square fields of `feld` metres (by where a
// triangle's middle stands), the camera leaves out the fields behind it and each field thins out by its own distance.
export function zerlege(g, feld, ab = 20000) {
  const I = g.index.array, p = g.attributes.position, n = I.length / 3; if (n < ab) return [g];
  const felder = new Map();
  for (let i = 0; i < n; i++) {
    const a = I[i * 3], b = I[i * 3 + 1], c = I[i * 3 + 2], k = Math.floor((p.getX(a) + p.getX(b) + p.getX(c)) / 3 / feld) + ',' + Math.floor((p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3 / feld);
    (felder.get(k) || felder.set(k, []).get(k)).push(a, b, c);
  }
  return [...felder.values()].map((ecken) => auswahl(g, ecken));
}

// a geometry of its own from some triangles of g (three corner numbers each), with only the corners they use
function auswahl(g, ecken) {
  const neu = new Map(), index = new Uint32Array(ecken.length), teil = new THREE.BufferGeometry();
  ecken.forEach((e, i) => { let q = neu.get(e); if (q === undefined) neu.set(e, (q = neu.size)); index[i] = q; });
  for (const [name, A] of Object.entries(g.attributes)) {
    const w = A.itemSize, aus = new A.array.constructor(neu.size * w); for (const [alt, q] of neu) for (let j = 0; j < w; j++) aus[q * w + j] = A.array[alt * w + j];
    teil.setAttribute(name, new THREE.BufferAttribute(aus, w, A.normalized));
  }
  teil.setIndex(new THREE.BufferAttribute(index, 1)); teil.computeBoundingBox(); teil.computeBoundingSphere(); return teil;
}

// The shop rooms of a block, cut out of its mesh: one mesh, one draw call, but every room thins out by its own distance.
// raeume: { a: [x, z] and w: where and how the house stands, x, z: the room in the house's own space, y: its floor }.
export function zimmer(g, raeume) {
  const I = g.index.array, p = g.attributes.position, draussen = [], teile = raeume.map((r) => ({ ...r, c: Math.cos(r.w), s: Math.sin(r.w), ecken: [] }));
  const lokal = (r, x, z) => [(x - r.a[0]) * r.c - (z - r.a[1]) * r.s, (x - r.a[0]) * r.s + (z - r.a[1]) * r.c];
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i], b = I[i + 1], c = I[i + 2], x = (p.getX(a) + p.getX(b) + p.getX(c)) / 3, y = (p.getY(a) + p.getY(b) + p.getY(c)) / 3, z = (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3;
    const r = teile.find((r) => { if (y < r.y - 0.1 || y > r.y + 4) return false; const [u, v] = lokal(r, x, z); return u > r.x[0] && u < r.x[1] && v > r.z[0] && v < r.z[1]; });
    (r ? r.ecken : draussen).push(a, b, c);
  }
  const geo = auswahl(g, teile.flatMap((r) => r.ecken)); let ab = 0;
  for (const r of teile) {
    const t = new THREE.BufferGeometry(); t.setAttribute('position', geo.attributes.position); t.setIndex(new THREE.BufferAttribute(geo.index.array.slice(ab, ab + r.ecken.length), 1)); ab += r.ecken.length;
    r.h = sortiere(t); r.index = t.index.array; r.n = -1; delete r.ecken;
  }
  const index = new THREE.BufferAttribute(new Uint32Array(ab), 1); index.setUsage(THREE.DynamicDrawUsage); geo.setIndex(index);
  // grenzeVon(distance) -> smallest height drawn at that distance; distance is from o to the room itself
  const setze = (o, grenzeVon) => {
    let neu = false;
    for (const r of teile) { const [u, v] = lokal(r, o.x, o.z), n = abHoehe(r.h, grenzeVon(Math.hypot(Math.max(r.x[0] - u, 0, u - r.x[1]), Math.max(r.z[0] - v, 0, v - r.z[1])))) * 3; if (n !== r.n) { r.n = n; neu = true; } }
    if (!neu) return; let k = 0; for (const r of teile) { index.array.set(r.index.subarray(0, r.n), k); k += r.n; } index.needsUpdate = true; geo.setDrawRange(0, k);
  };
  setze({ x: 0, z: 0 }, () => 0);
  return { draussen: auswahl(g, draussen), geo, setze };
}

// how many of the sorted triangles are at least `grenze` high
export const abHoehe = (h, grenze) => { let a = 0, b = h.length; while (a < b) { const m = (a + b) >> 1; if (h[m] >= grenze) a = m + 1; else b = m; } return a; };

export class Ferne {
  constructor() { this.liste = []; this.wald = []; this.streu = []; this.pflanzen = [];   // pflanzen: leaf meshes with a coarse second geometry (brooklyngruen.js); streu: scattered things, fewer on weak levels
    this.x = Infinity; this.z = 0; this.stufe = ''; beimBlick((o, s) => this.waldSchritt(o, s)); }
  nimm(mesh, reichweite = 0, haus = false, nur = '') { this.liste.push({ mesh, reichweite, haus, nur, h: sortiere(mesh.geometry), box: mesh.geometry.boundingBox.clone() }); return mesh; }   // reichweite: small things in a room, not drawn at all from further away than this (half of it on low)
  pflanze(me) { this.pflanzen.push({ me, geo: me.geometry }); return me; }
  baeume(orte, nah, fern) { this.wald.push({ orte, nah, fern }); for (const im of [...nah, ...fern]) this.pflanze(im); }   // every tree is in the near or in the far mesh
  voll(grenze = 0, mitte = null) { if (this.stadt) this.stadt.voll(mitte, grenze); if (this.park && mitte) this.park.voll(mitte); for (const w of this.wald) { w.orte.forEach((m, i) => { for (const im of w.nah) im.setMatrixAt(i, m); }); for (const im of w.nah) { im.count = w.orte.length; im.instanceMatrix.needsUpdate = true; } for (const im of w.nah) im.visible = true; for (const im of w.fern) im.count = 0; } for (const q of this.liste) { let n = q.h.length; if (grenze) { let a = 0; while (a < n) { const m = (a + n) >> 1; if (q.h[m] >= grenze) a = m + 1; else n = m; } } q.mesh.geometry.setDrawRange(0, n * 3); } this.x = Infinity; blickNeu(); }   // for the shadow map
  // near and far trees; whatever the camera does not see is left out (its shadow is in the city's map already)
  waldSchritt(ort, sieht) {
    const weit = { hoch: 34, mittel: 24, niedrig: 14, kartoffel: 10 }[this.stufe] || 34;
    for (const w of this.wald) { let a = 0, b = 0; for (const m of w.orte) { const x = m.elements[12], z = m.elements[14]; if (!sieht(x, 4, z, 4.5)) continue; const nah = Math.hypot(x - ort.x, z - ort.z) < weit, n = nah ? a++ : b++; for (const im of nah ? w.nah : w.fern) im.setMatrixAt(n, m); }
      for (const [L, n] of [[w.nah, a], [w.fern, b]]) for (const im of L) { im.count = n; im.visible = n > 0; im.instanceMatrix.needsUpdate = true; } }
  }
  schritt(ort, stufe) {
    if (this.stadt) this.stadt.setzeStufe(stufe); if (this.park) this.park.stufe = stufe;
    if (stufe === this.stufe && Math.hypot(ort.x - this.x, ort.z - this.z) < 2) return; this.x = ort.x; this.z = ort.z; if (stufe !== this.stufe) { blickNeu(); for (const { me, geo } of this.pflanzen) me.geometry = pflanzeFuer(geo, stufe); } this.stufe = stufe;
    // every kind of leaf is a draw call of its own: weak levels show only some of the kinds, not just fewer of each
    this.streu.forEach((im, i) => { im.count = Math.round(im.userData.n * ({ mittel: 0.75, niedrig: 0.4, kartoffel: 0.25 }[stufe] || 1)); im.visible = i % ({ niedrig: 2, kartoffel: 3 }[stufe] || 1) === 0; });
    for (const q of this.liste) {
      // nur: 'fein' only on hoch and mittel, 'grob' only on the weak levels
      const darf = !q.nur || (q.nur === 'fein') === !GROB[stufe]; if (q.nur && !(q.mesh.visible = darf)) continue;
      if (q.reichweite && !(q.mesh.visible = q.box.distanceToPoint(ort) < q.reichweite * ({ mittel: 0.7, niedrig: 0.45, kartoffel: 0.4 }[stufe] || 1))) continue;
      const grenze = grenzeBei(q.box.distanceToPoint(ort), BODEN[stufe] || 0, FEIN[stufe] || FEIN.hoch, q.haus && GROB[stufe] || 1); let a = 0, b = q.h.length;
      while (a < b) { const m = (a + b) >> 1; if (q.h[m] >= grenze) a = m + 1; else b = m; }
      q.mesh.geometry.setDrawRange(0, a * 3);
    }
  }
}
