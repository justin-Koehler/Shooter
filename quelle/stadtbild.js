// The big city as a picture (stadtplan.js holds the data). Every kind of building exists once in detail; the houses of the
// blocks round the camera are drawn as instances of it. All other blocks stand as simple houses in a few big meshes, whose
// shader leaves out the blocks that are near. So the city needs no loading while one walks, and costs little far away.
import * as THREE from 'three';
import { Form, S, F, lcg } from './brooklynform.js';
import { ARTEN, STRASSEN, BLOECKE, GRENZE_S, KERN, LAND, BORD_S, stadtplan, platten, viertelBei } from './stadtplan.js';
import { baueNah, baueFern } from './stadthaus.js';
import { fernStoff } from './brooklynferndaecher.js';
import { GLATT } from './stadtfern.js';
import { TEILE } from './stadtteile.js';
import { grundStoff } from './brooklynstoff.js';
import { limousine } from './brooklynplatz.js';
import { sortiere, FEIN, BODEN } from './brooklynferne.js';
import { beimBlick, blickNeu } from './sicht.js';

const TEIL = { kartoffel: 45, hoch: 170, mittel: 110, niedrig: 60 }, WEIT = { kartoffel: 15, hoch: 62, mittel: 40, niedrig: 20 }, KLEIN = { kartoffel: 34, hoch: 95, mittel: 65, niedrig: 42 };
const KASTEN = 270;   // the far city in fields of this size

// ground of the whole city, the hand-made block left out
function boden() {
  const f = new Form(), ASPHALT = F('#4a4c55'), GEH = F('#d2c0ab'), KANTE = F('#bdb8c4'), WEISS = F('#e8e0cc'), GELB = F('#e6ae2c'), HOF = { heights: ['#a8a07f', 10], iron: ['#8f8a7c', 6], downtown: ['#c4b4a8', 1], station: ['#9c9284', 2], zero: ['#6a5f78', 6], kraft: ['#8a8a86', 6], depot: ['#7f766c', 6], hafen: ['#8d8f96', 6] };
  // rectangle minus the hand-made block, cut into pieces so that the light of the fog stays smooth
  const K = [[KERN.x0 + 11, 6.3, KERN.z0, KERN.z1], [6.3, KERN.x1, KERN.z0, KERN.suedOst]];
  const rest = (R) => { let L = [R]; for (const [a, b, c, d] of K) L = L.flatMap(([x0, x1, z0, z1]) => { if (x1 <= a || x0 >= b || z1 <= c || z0 >= d) return [[x0, x1, z0, z1]]; return [[x0, x1, z0, c], [x0, x1, d, z1], [x0, a, Math.max(z0, c), Math.min(z1, d)], [b, x1, Math.max(z0, c), Math.min(z1, d)]].filter(([p, q, u, v]) => q - p > 0.01 && v - u > 0.01); }); return L; };
  const eben = (x0, x1, z0, z1, y, c, st) => { for (const [a, b, u, v] of rest([x0, x1, z0, z1])) f.quad([a, y, v], [b, y, v], [b, y, u], [a, y, u], c, st, [0, 1, 0]); };
  for (const [x0, x1, z0, z1] of LAND) eben(x0, x1, z0, z1, 0, ASPHALT, 0);
  for (const [x0, x1, z0, z1, b] of platten()) {
    const y = BORD_S; if (x1 - x0 > 60 && !b && x0 >= 57) { eben(x0, x1, z0, z1, y, F(z0 < 0 ? '#7fa04a' : '#8d8f96'), z0 < 0 ? 10 : 6); continue; }
    if (b) { const [c, s] = HOF[b.v] || HOF.station; eben(b.x0, b.x1, b.z0, b.z1, y, F(c), s); for (const q of [[x0, x1, z0, b.z0], [x0, x1, b.z1, z1], [x0, b.x0, b.z0, b.z1], [b.x1, x1, b.z0, b.z1]]) if (q[1] - q[0] > 0.01 && q[3] - q[2] > 0.01) eben(...q, y, GEH, 1); } else eben(x0, x1, z0, z1, y, GEH, 1);
    for (const [a, c, n] of [[[x0, z1], [x1, z1], [0, 0, 1]], [[x1, z0], [x0, z0], [0, 0, -1]], [[x0, z0], [x0, z1], [-1, 0, 0]], [[x1, z1], [x1, z0], [1, 0, 0]]]) { const m = [(a[0] + c[0]) / 2 + n[0], (a[1] + c[1]) / 2 + n[2]]; if (K.some(([p, q, u, v]) => m[0] > p && m[0] < q && m[1] > u && m[1] < v)) continue; f.quad([a[0], 0, a[1]], [c[0], 0, c[1]], [c[0], y, c[1]], [a[0], y, a[1]], KANTE, 5, n); const e = 0.3; eben(Math.min(a[0], c[0]) + (n[0] > 0 ? -e : 0), Math.max(a[0], c[0]) + (n[0] < 0 ? e : 0), Math.min(a[1], c[1]) + (n[2] > 0 ? -e : 0), Math.max(a[1], c[1]) + (n[2] < 0 ? e : 0), y + 0.004, KANTE, 5); }
  }
  // paint: double yellow line, stop lines and crossings
  const Y = 0.012;
  for (const [ax, pos, halb, von, bis] of STRASSEN) {
    const quer = STRASSEN.filter(([b, p, , v, w]) => b !== ax && p > von - 1 && p < bis + 1 && pos > v - 1 && pos < w + 1).map(([, p, h]) => [p - h - 5, p + h + 5]).sort((a, b) => a[0] - b[0]), R = (q0, q1, t0, t1, c, st) => (ax === 'x' ? eben(q0, q1, t0, t1, Y, c, st) : eben(t0, t1, q0, q1, Y, c, st)); let t = von;
    for (const [a, b] of [...quer, [bis, bis]]) { if (a > t) { for (const s of [-0.16, 0.08]) R(pos + s, pos + s + 0.09, t, a, GELB, 4); } t = Math.max(t, b); }
    for (const [a, b] of quer) for (const e of [[a + 0.4, a + 3.6], [b - 3.6, b - 0.4]]) { if (e[0] < von || e[1] > bis) continue; for (let q = pos - halb + 0.4; q < pos + halb - 0.5; q += 1.15) R(q, q + 0.62, ...e, WEISS, 3); }
  }
  // quay walls down to the water
  for (const [x0, x1, z, n] of [[57.4, 250, -80, 1], [57.4, 150, 128, -1], [250, 330, -205, 1]]) f.quad([x0, -3, z], [x1, -3, z], [x1, BORD_S, z], [x0, BORD_S, z], F('#8d8578'), 5, [0, 0, n]);
  for (const [x, z0, z1] of [[57.4, -80, 128], [250, -205, -80], [150, 128, 380]]) f.quad([x, -3, z0], [x, -3, z1], [x, BORD_S, z1], [x, BORD_S, z0], F('#8d8578'), 5, [1, 0, 0]);
  for (const [x0, x1, z0, z1] of [[-1100, -430, -420, 1100], [-430, 57.4, 380, 1100], [57.4, 150, 380, 520]]) f.quad([x0, 0.02, z1], [x1, 0.02, z1], [x1, 0.02, z0], [x0, 0.02, z0], F('#a89a94'), 1, [0, 1, 0]);
  const me = new THREE.Mesh(f.geometrie(), grundStoff()); me.name = 'st_grund'; me.receiveShadow = true; return me;
}

// Brooklyn goes on behind the edge of the map, to the west and south: rows of simple houses that nobody reaches
function umland() {
  const L = [], r = lcg(88), z0 = Object.keys(ARTEN).filter((k) => 'zb'.includes(k[0]));
  const zeile = (x, z, a, len) => { let u = 0; while (u < len - 7) { const k = r() < 0.03 ? 't2' : z0[r() * z0.length | 0], w = ARTEN[k].w; if (u + w > len + 2) { u += 3; continue; } L.push({ art: k, x: x + Math.cos(a) * u, z: z - Math.sin(a) * u, a }); u += w; } };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 11; j++) { const x = -448 - i * 74, z = -410 + j * 86; zeile(x, z + 68, Math.PI / 2, 68); if (i < 3) zeile(x - 42, z, -Math.PI / 2, 68); }
  for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) { const x = -430 + j * 90, z = 398 + i * 74; zeile(x + 72, z, Math.PI, 72); if (i < 2) zeile(x, z + 42, 0, 72); }
  return L;
}

const lampe = (f) => { const c = F('#1f4a4c'); f.zyl(0, 0, 0, 0.5, 0.2, 0.13, 8, c, S.metall); f.zyl(0, 0, 0.5, 4.5, 0.075, 0.055, 7, c, S.metall, ''); f.stab([0, 4.4, 0], [0, 4.75, 0.9], 0.07, c, S.metall); f.k(-0.17, 0.17, 4.5, 4.78, 0.75, 1.2, c, S.metall, 'u', 0.04); f.k(-0.13, 0.13, 4.46, 4.5, 0.8, 1.15, F('#ffdf9f'), S.leucht); };
export const KLEINTEILE = { lampe, auto0: (f) => limousine(f, '#eda60c', true), auto1: (f) => limousine(f, '#2f5d78'), auto2: (f) => limousine(f, '#a8352b'), auto3: (f) => limousine(f, '#c9c2b4') };

export class Stadt {
  // stoff: the building material; schilder: list for the sign atlas; baum: { nah: [meshes' geometries], fern, laub }; teile: things of the quarters
  constructor(welt, { stoff, schilder, baeume, laub, ferne }) {
    const P = this.plan = stadtplan(), r = lcg(9); this.gruppen = []; this.stoff = stoff; this.stufe = ''; this.welt = welt;
    welt.add(boden());
    const M = (x, y, z, a, s = 1, t = 1) => new THREE.Matrix4().makeRotationY(a).setPosition(x, y, z).multiply(new THREE.Matrix4().makeScale(s, t, 1));
    // buildings: detail as instances, signs once for all, far blocks
    const fern = new Map(), nach = {}, fs = fernStoff(true); this.nahFeld = fs.uniforms.uNah.value;
    for (const h of P.haeuser) (nach[h.art] || (nach[h.art] = [])).push(h);
    for (const [id, L] of Object.entries(nach)) {
      const A = ARTEN[id], f = new Form(), tafeln = []; baueNah(f, A, id, f, tafeln); this._gruppe(id, f, L.map((h) => { const m = M(h.x, 0, h.z, h.a, h.s), cx = (h.box.x0 + h.box.x1) / 2, cz = (h.box.z0 + h.box.z1) / 2; for (const t of tafeln) schilder.push({ ...t, m: m.clone().multiply(t.m) }); return { m, x: cx, y: A.h / 2, z: cz, r: Math.hypot(A.w, A.h, A.d) / 2, block: h.block }; }), 0, true);
      for (const h of L) { const k = Math.floor(h.x / KASTEN) + ',' + Math.floor(h.z / KASTEN), g = fern.get(k) || fern.set(k, { f: new Form(), b: [] }).get(k); g.f.mit(M(h.x, 0, h.z, h.a, h.s), () => baueFern(g.f, A, id)); while (g.b.length < g.f.s.length) g.b.push(h.block); }
    }
    // landmarks: one mesh each near by, in the far mesh of their field otherwise
    this.teile = TEILE.map((T, i) => { const nr = P.anzahl + i, f = new Form(), g = new Form(), k = 'teil' + Math.floor(T.x0 / KASTEN) + ',' + Math.floor(T.z0 / KASTEN), w = fern.get(k) || fern.set(k, { f: new Form(), b: [] }).get(k); T.nah(f, { schilder, glas: g }); T.fern(w.f); while (w.b.length < w.f.s.length) w.b.push(nr);
      const geo = f.geometrie(), h = sortiere(geo), me = new THREE.Mesh(geo, stoff); me.name = 'st_teil_' + T.id; me.castShadow = me.receiveShadow = true; me.matrixAutoUpdate = false; me.visible = false; welt.add(me); return { T, nr, me, h }; });
    for (const h of umland()) { const A = ARTEN[h.art], k = 'um' + Math.floor(h.x / 400) + ',' + Math.floor(h.z / 400), g = fern.get(k) || fern.set(k, { f: new Form(), b: [] }).get(k); g.f.mit(M(h.x, 0, h.z, h.a), () => baueFern(g.f, A, h.art)); while (g.b.length < g.f.s.length) g.b.push(127); }
    for (const g of fern.values()) { const geo = g.f.geometrie(); geo.setAttribute('aBlock', new THREE.Float32BufferAttribute(g.b, 1)); const me = new THREE.Mesh(geo, fs); me.name = 'st_fern'; me.matrixAutoUpdate = false; welt.add(me); }
    this.felder = Array.from({ length: P.anzahl }, () => ({ x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity })); for (const h of P.haeuser) { const q = this.felder[h.block]; q.x0 = Math.min(q.x0, h.box.x0); q.x1 = Math.max(q.x1, h.box.x1); q.z0 = Math.min(q.z0, h.box.z0); q.z1 = Math.max(q.z1, h.box.z1); }
    // small things
    const klein = {}; for (const d of P.dinge) (klein[d.art] || (klein[d.art] = [])).push(d);
    for (const [id, L] of Object.entries(klein)) { if (id === 'baum') continue; const f = new Form(); KLEINTEILE[id](f); this._gruppe(id, f, L.map((d) => ({ m: M(d.x, d.y, d.z, d.a), x: d.x, y: 1.5, z: d.z, r: 3, block: -1 })), 1, id !== 'lampe'); }
    // trees: near with leaves, far as a few coloured clumps in one mesh
    const wald = klein.baum || []; baeume.forEach(({ nah, fern: weit }, i) => { const L = wald.filter((_, n) => n % baeume.length === i).map((d) => ({ m: M(d.x, d.y, d.z, d.a, 1, 0.9 + n2(d.x) * 0.3), x: d.x, y: 4, z: d.z, r: 4.5, block: -1 })); nah.forEach((g, k) => this._gruppe('baum' + i + k, null, L, 2, true, g, k ? laub : stoff)); weit.forEach((g, k) => this._gruppe('baumw' + i + k, null, L, 3, true, g, k ? laub : stoff)); });
    { const f = new Form(), ort = []; for (const d of klein.baum || []) { const c = F(['#d98a2f', '#e8a838', '#c9622f', '#8fa03f'][Math.floor(n2(d.x + d.z) * 4)]); f.k(d.x - 0.15, d.x + 0.15, 0, 3, d.z - 0.15, d.z + 0.15, F('#6a4632'), GLATT, 'uo'); for (const [u, y, v, q] of [[0, 4.3, 0, 1.9], [0.9, 5.3, 0.5, 1.3], [-0.8, 5.5, -0.4, 1.35]]) f.kugel(d.x + u, y, d.z + v, q, 5, c, GLATT, 0.85); while (ort.length < f.s.length * 2) ort.push(d.x, d.z); }
      // these stand in only where no real tree is drawn: from this distance on
      const g = f.geometrie(), bs = fernStoff(); g.setAttribute('aOrt', new THREE.Float32BufferAttribute(ort, 2)); this.baumAb = bs.uniforms.uAb = { value: 70 }; bs.vertexShader = bs.vertexShader.replace('attribute float aStoff;', 'attribute float aStoff; attribute vec2 aOrt; uniform float uAb;').replace(/ }$/, ' if ( distance( aOrt, cameraPosition.xz ) < uAb ) gl_Position = vec4( 0.0, 0.0, -2.0, 1.0 ); }'); bs.customProgramCacheKey = () => 'stadt_baum';
      const me = new THREE.Mesh(g, bs); me.name = 'st_baumfern'; me.matrixAutoUpdate = false; this.baumfern = me; welt.add(me); }
    beimBlick((o, s) => this.blick(o, s)); void r; void ferne;
  }
  // art 0: follows the blocks, 1: small thing by distance, 2: tree
  _gruppe(name, form, orte, art, schatten, geo = null, stoff = this.stoff) {
    const g = geo || form.geometrie(), h = geo ? null : sortiere(g), im = new THREE.InstancedMesh(g, stoff, orte.length); im.name = 'st_' + name; im.count = 0; im.frustumCulled = false; im.castShadow = schatten; im.receiveShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.welt.add(im); this.gruppen.push({ im, h, orte, art }); return im;
  }
  setzeStufe(s) { if (s === this.stufe) return; this.stufe = s; blickNeu(); }
  _teile(o, weit, grund, fein) {
    for (const { T, nr, me, h } of this.teile) { const d = Math.hypot(Math.max(T.x0 - o.x, 0, o.x - T.x1), Math.max(T.z0 - o.z, 0, o.z - T.z1)), da = d < weit + (me.visible ? 8 : 0); me.visible = da; this.nahFeld[nr >> 2].setComponent(nr & 3, da ? 1 : 0); if (!da) continue; const grenze = grund + Math.max(0, d - 6) * fein; let a = 0, b = h.length; while (a < b) { const m = (a + b) >> 1; if (h[m] >= grenze) a = m + 1; else b = m; } me.geometry.setDrawRange(0, a * 3); }
  }
  _nah(o, weite) { this.felder.forEach((f, i) => { const d = Math.hypot(Math.max(f.x0 - o.x, 0, o.x - f.x1), Math.max(f.z0 - o.z, 0, o.z - f.z1)), war = this.nahFeld[i >> 2].getComponent(i & 3) > 0.5; this.nahFeld[i >> 2].setComponent(i & 3, d < weite + (war ? 6 : 0) ? 1 : 0); }); }
  istNah(i) { return this.nahFeld[i >> 2].getComponent(i & 3) > 0.5; }
  blick(o, sieht) {
    const st = this.stufe || 'hoch'; this.baumAb.value = KLEIN[st] * 0.8; this._nah(o, WEIT[st]); this._teile(o, TEIL[st], BODEN[st] || 0, FEIN[st] || FEIN.hoch); this._fuelle(o, sieht, KLEIN[st], BODEN[st] || 0, FEIN[st] || FEIN.hoch);
  }
  _fuelle(o, sieht, klein, grund, fein) {
    for (const g of this.gruppen) {
      let n = 0, min = Infinity; for (const q of g.orte) { const d = Math.hypot(q.x - o.x, q.z - o.z); if (g.art === 0 ? !this.istNah(q.block) : g.art === 1 ? d > klein : g.art === 2 ? d > klein * 0.28 : d <= klein * 0.28 || d > klein * 0.8) continue; if (sieht && !sieht(q.x, q.y, q.z, q.r)) continue; g.im.setMatrixAt(n++, q.m); min = Math.min(min, Math.max(0, d - q.r * 0.8)); }
      g.im.count = n; g.im.visible = n > 0; if (!n) continue; g.im.instanceMatrix.needsUpdate = true;
      if (g.h) { const grenze = grund + Math.max(0, min - 6) * fein; let a = 0, b = g.h.length; while (a < b) { const m = (a + b) >> 1; if (g.h[m] >= grenze) a = m + 1; else b = m; } g.im.geometry.setDrawRange(0, a * 3); }
    }
  }
  // for the shadow map: everything round its middle, thin things left out
  voll(mitte, grenze) { this._nah(mitte, 95); this._teile(mitte, 100, grenze, 0); this._fuelle(mitte, null, 100, grenze, 0); }
}
const n2 = (v) => { const q = Math.sin(v * 12.9898) * 43758.5453; return q - Math.floor(q); };
export { viertelBei, GRENZE_S };
