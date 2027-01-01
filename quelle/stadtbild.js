// The big city as a picture (stadtplan.js holds the data). Every kind of building exists once in detail; the houses of the
// blocks round the camera are drawn as instances of it. All other blocks stand as simple houses in a few big meshes, whose
// shader leaves out the blocks that are near. So the city needs no loading while one walks, and costs little far away.
import * as THREE from 'three';
import { Form, S, F, lcg } from './brooklynform.js';
import { ARTEN, STRASSEN, BLOECKE, GRENZE_S, KERN, LAND, BORD_S, DIAGONALEN, stadtplan, platten, viertelBei, teilHoehe } from './stadtplan.js';
import { GEH, BORDSTEIN, HUEGEL, BRUCH_X, BRUCH_Z, strassenHoehe, seiten, versetzt, stuecke, ohneStueck } from './gelaende.js';
import { eigenNah, eigenFern, mauernNah } from './stadt_eigen.js';
import { baueNah, baueFern } from './stadthaus.js';
import { viertelVon, imViertel } from './stadt_viertel.js';
import { fernStoff } from './brooklynferndaecher.js';
import { GLATT } from './stadtfern.js';
import { ORTE, belegt, umlandOrt } from './umland.js';
import { tank } from './brooklynferndaecher.js';
import { TEILE } from './stadtteile.js';
import './stadt_ga_bild.js';
import './stadt_ufer_bild.js';
import { Gras } from './gras.js';
import { LEBEN, MEHR, markise } from './stadt_leben.js';
import { baueSpuren } from './stadt_spuren.js';
import { baueRegung } from './stadt_regung.js';
import { rasen, UX0, UZ0, UZ1 } from './stadt_ufer.js';
import { grundStoff } from './brooklynstoff.js';
import { sortiere, zerlege, zimmer, abHoehe, FEIN, BODEN, GROB, grenzeBei } from './brooklynferne.js';
import { beimBlick, blickNeu } from './sicht.js';
import { RING } from './stadt_bahn.js';
import { pflanzeFuer } from './brooklyngruen.js';
import { WOHNUNGEN, grube } from './wohnung.js';

const TEIL = { kartoffel: 45, hoch: 170, mittel: 110, niedrig: 60 }, WEIT = { kartoffel: 15, hoch: 62, mittel: 40, niedrig: 20 }, KLEIN = { kartoffel: 34, hoch: 95, mittel: 65, niedrig: 42 };
const KASTEN = 270;   // the far city in fields of this size
// weak levels: the far houses keep only walls, roofs and what is at least this high (no aerials, tank legs, parapets)
const FERN = { mittel: 0.3, niedrig: 1.3, kartoffel: 1.8 };

// ground of the whole city, the hand-made block left out
function boden() {
  const f = new Form(), ASPHALT = F('#4a4c55'), GEH_F = F('#d2c0ab'), KANTE = F('#bdb8c4'), WEISS = F('#e8e0cc'), GELB = F('#e6ae2c'), HOF = { heights: ['#8f9a52', 7], iron: ['#8f8a7c', 6], downtown: ['#c4b4a8', 1], station: ['#9c9284', 2], zero: ['#6a5f78', 6], kraft: ['#8a8a86', 6], depot: ['#7f766c', 6], hafen: ['#8d8f96', 6] };
  // rectangle minus the hand-made block, cut into pieces so that the light of the fog stays smooth
  const HK = [HUEGEL.x0, HUEGEL.x1, HUEGEL.z0, HUEGEL.z1], K = [HK, [KERN.x0 + 11, 6.3, KERN.z0, KERN.z1], [6.3, KERN.x1, KERN.z0, KERN.suedOst], grube(WOHNUNGEN.keller)];   // the last: a basement flat (wohnung.js)
  const rest = (R) => { let L = [R]; for (const [a, b, c, d] of K) L = L.flatMap(([x0, x1, z0, z1]) => { if (x1 <= a || x0 >= b || z1 <= c || z0 >= d) return [[x0, x1, z0, z1]]; return [[x0, x1, z0, c], [x0, x1, d, z1], [x0, a, Math.max(z0, c), Math.min(z1, d)], [b, x1, Math.max(z0, c), Math.min(z1, d)]].filter(([p, q, u, v]) => q - p > 0.01 && v - u > 0.01); }); return L; };
  const eben = (x0, x1, z0, z1, y, c, st) => { for (const [a, b, u, v] of rest([x0, x1, z0, z1])) f.quad([a, y, v], [b, y, v], [b, y, u], [a, y, u], c, st, [0, 1, 0]); };
  for (const [x0, x1, z0, z1] of LAND) eben(x0, x1, z0, z1, 0, ASPHALT, 0);
  // hill and cut blocks: polygons in even pieces, every corner at the height of its street
  const hang = BLOECKE.filter((b) => b.hang), auf = (P, dy, c, st, fest = null) => { for (const Q of fest === null ? stuecke(P) : [P]) { const mx = Q.reduce((a, p) => a + p[0], 0) / Q.length, mz = Q.reduce((a, p) => a + p[1], 0) / Q.length, Y = (p) => (fest ?? strassenHoehe(p[0] + (mx - p[0]) * 1e-3, p[1] + (mz - p[1]) * 1e-3)) + dy; for (let i = 1; i + 1 < Q.length; i++) f.dreieck([Q[0][0], Y(Q[0]), Q[0][1]], [Q[i][0], Y(Q[i]), Q[i][1]], [Q[i + 1][0], Y(Q[i + 1]), Q[i + 1][1]], c, st, [0, 1, 0]); } };
  const rechteck = (a, b, u, v) => [[a, v], [b, v], [b, u], [a, u]], gehsteig = (b) => versetzt(b.P, (s) => (s.nx < -0.9 && b.x0 <= -430 ? 0 : GEH));
  { let L = [rechteck(...HK)]; for (const b of hang) L = L.flatMap((P) => ohneStueck(P, gehsteig(b))); for (const P of L) auf(P, 0, ASPHALT, 0); }
  for (const b of hang) {
    const A = gehsteig(b), [c, s] = HOF[b.v] || HOF.station; for (const P of ohneStueck(A, b.P)) if (P !== A) auf(P, BORDSTEIN, GEH_F, 1);
    let L = [b.P]; for (const g of b.gaenge || []) { const e = (u, t) => [g.x + g.dx * u - g.nx * t, g.z + g.dz * u - g.nz * t], R = [e(0, 0), e(g.b, 0), e(g.b, g.t), e(0, g.t)]; L = L.flatMap((P) => ohneStueck(P, R)); f.quad([R[0][0], g.y, R[0][1]], [R[1][0], g.y, R[1][1]], [R[2][0], b.hof, R[2][1]], [R[3][0], b.hof, R[3][1]], F('#b8a596'), 1, [0, 1, 0]); } for (const P of L) auf(P, 0, F(c), s, b.hof);
    for (const w of seiten(A)) { if (w.nx < -0.9 && b.x0 <= -430) continue; const n = Math.ceil(w.l / 3), T = [0, w.l]; for (const [B, o, d] of [[BRUCH_X, w.a[0], w.dx], [BRUCH_Z, w.a[1], w.dz]]) if (Math.abs(d) > 1e-6) for (const v of B) { const t = (v - o) / d; if (t > 0.01 && t < w.l - 0.01) T.push(t); } void n; T.sort((p, q) => p - q);
      for (let i = 0; i + 1 < T.length; i++) { const p = [T[i], T[i + 1]].map((t) => [w.a[0] + w.dx * t, w.a[1] + w.dz * t]), m = (T[i] + T[i + 1]) / 2, y = p.map((q, k) => strassenHoehe(q[0] + (w.a[0] + w.dx * m - q[0]) * 1e-3 - w.nx * 0.01, q[1] + (w.a[1] + w.dz * m - q[1]) * 1e-3 - w.nz * 0.01)), I = p.map((q) => [q[0] - w.nx * 0.3, q[1] - w.nz * 0.3]); f.quad([p[0][0], y[0], p[0][1]], [p[1][0], y[1], p[1][1]], [p[1][0], y[1] + BORDSTEIN, p[1][1]], [p[0][0], y[0] + BORDSTEIN, p[0][1]], KANTE, 5, [w.nx, 0, w.nz]); f.quad([p[0][0], y[0] + 0.144, p[0][1]], [p[1][0], y[1] + 0.144, p[1][1]], [I[1][0], y[1] + 0.144, I[1][1]], [I[0][0], y[0] + 0.144, I[0][1]], KANTE, 5, [0, 1, 0]); } }
  }
  for (const [x0, x1, z0, z1, b] of platten()) {
    const y = BORD_S; if (x1 - x0 > 60 && !b && x0 >= 57) { eben(x0, x1, z0, z1, y, F(z0 < 0 ? '#7fa04a' : '#8d8f96'), z0 < 0 ? 7 : 6); continue; }
    if (b) { const [c, s] = HOF[b.v] || HOF.station; eben(b.x0, b.x1, b.z0, b.z1, y, F(c), s); for (const q of [[x0, x1, z0, b.z0], [x0, x1, b.z1, z1], [x0, b.x0, b.z0, b.z1], [b.x1, x1, b.z0, b.z1]]) if (q[1] - q[0] > 0.01 && q[3] - q[2] > 0.01) eben(...q, y, GEH_F, 1); } else eben(x0, x1, z0, z1, y, GEH_F, 1);
    for (const [a, c, n] of [[[x0, z1], [x1, z1], [0, 0, 1]], [[x1, z0], [x0, z0], [0, 0, -1]], [[x0, z0], [x0, z1], [-1, 0, 0]], [[x1, z1], [x1, z0], [1, 0, 0]]]) { const m = [(a[0] + c[0]) / 2 + n[0], (a[1] + c[1]) / 2 + n[2]]; if (K.some(([p, q, u, v]) => m[0] > p && m[0] < q && m[1] > u && m[1] < v)) continue; f.quad([a[0], 0, a[1]], [c[0], 0, c[1]], [c[0], y, c[1]], [a[0], y, a[1]], KANTE, 5, n); const e = 0.3; eben(Math.min(a[0], c[0]) + (n[0] > 0 ? -e : 0), Math.max(a[0], c[0]) + (n[0] < 0 ? e : 0), Math.min(a[1], c[1]) + (n[2] > 0 ? -e : 0), Math.max(a[1], c[1]) + (n[2] < 0 ? e : 0), y + 0.004, KANTE, 5); }
  }
  // paint: double yellow line, stop lines and crossings
  const Y = 0.012;
  const soft = (x0, x1, z0, z1, quer, q0, q1, c0, c1) => { for (const [a, b, u, v] of rest([x0, x1, z0, z1])) { const i = [[a, v], [b, v], [b, u], [a, u]].map(([x, z]) => { const t = Math.min(1, Math.max(0, ((quer ? x : z) - q0) / (q1 - q0))); return f._ecke([x, 0.005, z], [0, 1, 0], c0.map((c, k) => c + (c1[k] - c) * t), 0); }); f.i.push(i[0], i[1], i[2], i[0], i[2], i[3]); } };
  const RINNE = F('#2e2e36'), SPUR = F('#3b3c45');
  for (const [ax, pos, halb, von, bis] of STRASSEN) {
    const quer = STRASSEN.filter(([b, p, , v, w]) => b !== ax && p > von - 1 && p < bis + 1 && pos > v - 1 && pos < w + 1).map(([, p, h]) => [p - h - 5, p + h + 5]).sort((a, b) => a[0] - b[0]), R = (q0, q1, t0, t1, c, st) => { const [a, b, u, v] = ax === 'x' ? [q0, q1, t0, t1] : [t0, t1, q0, q1]; eben(a, b, u, v, Y, c, st); const h = [Math.max(a, HK[0]), Math.min(b, HK[1]), Math.max(u, HK[2]), Math.min(v, HK[3])]; if (h[1] > h[0] + 0.01 && h[3] > h[2] + 0.01) auf(rechteck(...h), Y + 0.004, c, st); }; let t = von;
    for (const [a, b] of [...quer, [bis, bis]]) { if (a > t) { for (const s of [-0.16, 0.08]) R(pos + s, pos + s + 0.09, t, a, GELB, 4);
        const weich = (p, q, c0, c1) => (ax === 'x' ? soft(p, q, t, a, true, p, q, c0, c1) : soft(t, a, p, q, false, p, q, c0, c1));
        weich(pos - halb, pos - halb + 0.8, RINNE, ASPHALT); weich(pos + halb - 0.8, pos + halb, ASPHALT, RINNE);
        for (const s of [-1, 1]) for (const r of [-0.8, 0.8]) { const m = pos + s * halb * 0.5 + r; weich(m - 0.4, m, ASPHALT, SPUR); weich(m, m + 0.4, SPUR, ASPHALT); } } t = Math.max(t, b); }
    for (const [a, b] of quer) for (const e of [[a + 0.4, a + 3.6], [b - 3.6, b - 0.4]]) { if (e[0] < von || e[1] > bis) continue; for (let q = pos - halb + 0.4; q < pos + halb - 0.5; q += 1.15) R(q, q + 0.62, ...e, WEISS, 3); }
  }
  for (const [, halb, L] of DIAGONALEN) for (let i = 0; i + 1 < L.length; i++) { // the diagonals: white lanes, crossings before the junctions
    const a = L[i], b = L[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, R = (q0, q1, t0, t1, c, st) => auf([[q0, t0], [q1, t0], [q1, t1], [q0, t1]].map(([q, t]) => [a[0] + dx * t - dz * q, a[1] + dz * t + dx * q]).reverse(), Y + 0.004, c, st), auf_ = (t) => STRASSEN.some(([ax, p, h, v, w]) => { const x = a[0] + dx * t, z = a[1] + dz * t, [q, u] = ax === 'x' ? [x, z] : [z, x]; return Math.abs(q - p) < h + 7 && u > v - 5 && u < w + 5; });
    let vor = true; for (let t = 1; t < l - 1; t += 1) { const zu = auf_(t); if (!zu) { for (const s of [-0.18, 0.09]) R(s, s + 0.1, t, t + 1, GELB, 4); if (halb > 7 && t % 6 < 3) for (const s of [-halb / 2, halb / 2]) R(s - 0.06, s + 0.06, t, t + 1, WEISS, 4); } if (zu !== vor && t > 2) for (let q = -halb + 0.4; q < halb - 0.5; q += 1.15) R(q, q + 0.62, zu ? t - 3.4 : t, zu ? t - 0.2 : t + 3.2, WEISS, 3); vor = zu; }
  }
  // far ground up to the horizon (west and south; east is the river)
  for (const [x0, x1, z0, z1] of [[-1100, -430, -420, -51], [-1100, -430, 106, 1100], [-430, 57.4, 380, 1100]]) f.quad([x0, 0.02, z1], [x1, 0.02, z1], [x1, 0.02, z0], [x0, 0.02, z0], F('#6e7282'), 1, [0, 1, 0]);
  f.quad([-1100, -0.1, -51], [-430, -0.1, -51], [-430, 5.01, -51], [-1100, 5.01, -51], F('#a88f86'), 1, [0, 0, -1]);
  for (const [a, b] of [[-51, -31], [-31, 27], [27, 45], [45, 106]]) { const Y = (z, m) => strassenHoehe(-430, z + (m - z) * 1e-3), m = (a + b) / 2; f.quad([-1100, Y(b, m), b], [-430, Y(b, m), b], [-430, Y(a, m), a], [-1100, Y(a, m), a], F('#6e7282'), 1, [0, 1, 0]); }
  const me = new THREE.Mesh(f.geometrie(), grundStoff()); me.name = 'st_grund'; me.receiveShadow = true; return me;
}

// Brooklyn goes on behind the edge of the map, to the west, north and south: rows of simple houses that nobody reaches.
// The outer streets run on between them, and the elevated railway keeps its way.
const GASSEN_X = [-180, -90, 0, 13.5], GASSEN_Z = [-125, -40, 36, 115];   // x of the streets that leave north and south, z of those that leave west
function umland() {
  const L = [], r = lcg(88), arten = Object.keys(ARTEN).filter((k) => 'zb'.includes(k[0]));
  const frei = (x, z) => !RING.some((q) => Math.abs(q.x - x) < 14 && Math.abs(q.z - z) < 14);
  const zeile = (x, z, a, len, gassen) => { let u = 0; while (u < len - 7) { const k = r() < 0.03 ? 't2' : arten[r() * arten.length | 0], w = ARTEN[k].w, c = Math.cos(a), s = Math.sin(a), mx = x + c * (u + w / 2), mz = z - s * (u + w / 2), q = Math.abs(c) > 0.5 ? mx : mz;
    if (gassen.some((g) => Math.abs(q - g) < w / 2 + 7)) { u += 3; continue; } // heights go up and down in neighbourhoods, a few stand out, some carry a water tower
    const t = 0.72 + 0.5 * (0.5 + 0.5 * Math.sin(mx * 0.043 + 1.7) * Math.sin(mz * 0.031)) + (r() < 0.06 ? 0.45 : 0);
    if (frei(mx - s * 6, mz - c * 6) && !belegt(mx - s * 6, mz - c * 6)) L.push({ art: k, x: x + c * u, z: z - s * u, a, t, tank: r() < 0.09 ? w / 2 : 0 }); u += w; } };
  for (let x = -212; x > -420; x -= 44) { zeile(x, 270, Math.PI / 2, 540, GASSEN_Z); zeile(x - 28, -270, -Math.PI / 2, 540, GASSEN_Z); }   // west
  for (let z = -150; z > -400; z -= 44) { zeile(-204, z, 0, 260, GASSEN_X); zeile(56, z - 28, Math.PI, 260, GASSEN_X); }                   // north
  for (let z = 148; z < 380; z += 44) { zeile(56, z, Math.PI, 260, GASSEN_X); zeile(-204, z + 28, 0, 260, GASSEN_X); }                     // south
  return L;
}

const lampe = (f) => { const c = F('#1f4a4c'); f.zyl(0, 0, 0, 0.5, 0.2, 0.13, 8, c, S.metall); f.zyl(0, 0, 0.5, 4.5, 0.075, 0.055, 7, c, S.metall, ''); f.stab([0, 4.4, 0], [0, 4.75, 0.9], 0.07, c, S.metall); f.k(-0.17, 0.17, 4.5, 4.78, 0.75, 1.2, c, S.metall, 'u', 0.04); f.k(-0.13, 0.13, 4.46, 4.5, 0.8, 1.15, F('#ffdf9f'), S.leucht); };
export const KLEINTEILE = { lampe };   // parked cars: fahrzeuge.js (Parkplatz), set up in brooklyn.js

export class Stadt {
  // stoff: the building material; schilder: list for the sign atlas; baum: { nah: [meshes' geometries], fern, laub }; teile: things of the quarters
  constructor(welt, { stoff, schilder, baeume, laub, ferne }) {
    const P = this.plan = stadtplan(), r = lcg(9); this.gruppen = []; this.stoff = stoff; this.stufe = ''; this.welt = welt;
    welt.add(boden());
    const M = (x, y, z, a, s = 1, t = 1) => new THREE.Matrix4().makeRotationY(a).setPosition(x, y, z).multiply(new THREE.Matrix4().makeScale(s, t, 1));
    // buildings: detail as instances, signs once for all, far blocks
    this.fernteile = [];
    const fern = new Map(), nach = {}, fs = fernStoff(true); this.nahFeld = fs.uniforms.uNah.value;
    for (const h of P.haeuser) { const k = h.art + '@' + (h.viertel = viertelVon((h.box.x0 + h.box.x1) / 2, (h.box.z0 + h.box.z1) / 2)); (nach[k] || (nach[k] = [])).push(h); }
    for (const L of Object.values(nach)) {
      const id = L[0].art, A = imViertel(ARTEN[id], id, L[0].viertel), f = new Form(), tafeln = []; baueNah(f, A, id, f, tafeln); this._gruppe(id, f, L.map((h) => { const m = M(h.x, h.y, h.z, h.a, h.s), cx = (h.box.x0 + h.box.x1) / 2, cz = (h.box.z0 + h.box.z1) / 2; for (const t of tafeln) schilder.push({ ...t, m: m.clone().multiply(t.m) }); return { m, x: cx, y: h.y + A.h / 2, z: cz, r: Math.hypot(A.w, A.h, A.d) / 2, block: h.block }; }), 0, true);
      for (const h of L) { const k = Math.floor(h.x / KASTEN) + ',' + Math.floor(h.z / KASTEN), g = fern.get(k) || fern.set(k, { f: new Form(), b: [] }).get(k); g.f.mit(M(h.x, h.y, h.z, h.a, h.s), () => baueFern(g.f, A, id)); while (g.b.length < g.f.s.length) g.b.push(h.block); }
    }
    // landmarks: one mesh each near by, in the far mesh of their field otherwise
    this.teile = TEILE.map((T, i) => { const nr = P.anzahl + i, f = new Form(), g = new Form(), k = 'teil' + Math.floor(T.x0 / KASTEN) + ',' + Math.floor(T.z0 / KASTEN), w = fern.get(k) || fern.set(k, { f: new Form(), b: [] }).get(k); const ty = teilHoehe(T), auf = (q, fn) => q.in(0, ty, 0, 0, fn); const dazu = []; auf(f, () => auf(g, () => dazu.push(...(T.nah(f, { schilder, glas: g, laub }) || [])))); auf(w.f, () => T.fern(w.f)); while (w.b.length < w.f.s.length) w.b.push(nr);
      const me = new THREE.Group(); me.name = 'st_teil_' + T.id;
      // Niedrig: the shop rooms are a mesh of their own, so that the goods in rooms far off can be left out
      let ganz = f.geometrie(), innen = null;
      if (Form.nieMehr && T.raeume) { innen = zimmer(ganz, T.raeume); ganz = innen.draussen; const x = new THREE.Mesh(innen.geo, stoff); x.name = me.name; x.castShadow = x.receiveShadow = true; x.matrixAutoUpdate = false; me.add(x); }
      const stuecke = zerlege(ganz, 32).map((geo) => { const h = sortiere(geo), x = new THREE.Mesh(geo, stoff); x.name = me.name; x.castShadow = x.receiveShadow = true; x.matrixAutoUpdate = false; me.add(x); return { x, h, box: geo.boundingBox }; });
      if (T.glas) { const s = new THREE.Mesh(g.geometrie(), new THREE.MeshStandardMaterial({ color: '#bcd6dc', roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.16, depthWrite: false })); s.name = 'st_glas'; dazu.push(s); } if (dazu.length) me.add(...dazu); me.matrixAutoUpdate = false; me.visible = false; welt.add(me); return { T, nr, me, stuecke, innen }; });
    for (const e of P.eigen) { const k = Math.floor(e.P[0][0] / KASTEN) + ',' + Math.floor(e.P[0][1] / KASTEN), g = fern.get(k) || fern.set(k, { f: new Form(), b: [] }).get(k); eigenFern(g.f, e); while (g.b.length < g.f.s.length) g.b.push(e.block); }
    for (const h of umland()) { const hy = strassenHoehe(Math.max(h.x, -430), h.z); const A = ARTEN[h.art], k = 'um' + Math.floor(h.x / 400) + ',' + Math.floor(h.z / 400), g = fern.get(k) || fern.set(k, { f: new Form(), b: [] }).get(k); g.f.mit(M(h.x, hy, h.z, h.a, 1, h.t), () => baueFern(g.f, A, h.art)); if (h.tank) g.f.mit(M(h.x, hy + A.h * h.t, h.z, h.a), () => tank(g.f, h.tank, 0, -5, 0.75)); while (g.b.length < g.f.s.length) g.b.push(190); }   // 190: a block that is never "near" (Vector4 starts with w = 1, so 191 hid them)
    ORTE.forEach((o, i) => { const x = o[1], z = o[2], k = 'um' + Math.floor(x / 400) + ',' + Math.floor(z / 400), g = fern.get(k) || fern.set(k, { f: new Form(), b: [] }).get(k); umlandOrt(g.f, o, strassenHoehe(Math.max(x, -430), z), i); while (g.b.length < g.f.s.length) g.b.push(190); });
    for (const g of fern.values()) { const geo = g.f.geometrie(); geo.setAttribute('aBlock', new THREE.Float32BufferAttribute(g.b, 1)); const fest = new Uint8Array(geo.attributes.position.count); for (const [a, b] of g.f.halte || []) for (let i = a; i < b; i++) fest[g.f.i[i]] = 1; geo.setAttribute('aFest', new THREE.BufferAttribute(fest, 1)); for (const teil of zerlege(geo, 150)) { const h = sortiere(teil); teil.deleteAttribute('aFest'); const me = new THREE.Mesh(teil, fs); me.name = 'st_fern'; me.matrixAutoUpdate = false; welt.add(me); this.fernteile.push({ geo: teil, h }); } }
    // buildings of their own shape, one mesh for each block; walls and stairs of the terraces
    this.eigen = []; for (const b of new Set(P.eigen.map((e) => e.block))) { const L = P.eigen.filter((e) => e.block === b), g = new Form(); for (const e of L) eigenNah(g, e); const geo = g.geometrie(), h = sortiere(geo), me = new THREE.Mesh(geo, stoff); me.name = 'st_eigen'; me.castShadow = me.receiveShadow = true; me.matrixAutoUpdate = false; me.visible = false; welt.add(me); this.eigen.push({ b, me, h }); }
    { const g = new Form(); mauernNah(g, P.mauern, P.treppen); if (P.mauern.length) { const me = new THREE.Mesh(g.geometrie(), stoff); me.name = 'st_mauern'; me.castShadow = me.receiveShadow = true; me.matrixAutoUpdate = false; welt.add(me); ferne && ferne.nimm && ferne.nimm(me); } }
    this.felder = Array.from({ length: P.anzahl }, () => ({ x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity })); for (const h of P.haeuser) { const q = this.felder[h.block]; q.x0 = Math.min(q.x0, h.box.x0); q.x1 = Math.max(q.x1, h.box.x1); q.z0 = Math.min(q.z0, h.box.z0); q.z1 = Math.max(q.z1, h.box.z1); } for (const e of P.eigen) { const q = this.felder[e.block]; for (const [x, z] of e.P) { q.x0 = Math.min(q.x0, x); q.x1 = Math.max(q.x1, x); q.z0 = Math.min(q.z0, z); q.z1 = Math.max(q.z1, z); } }
    // small things
    const klein = {}; for (const d of P.dinge) (klein[d.art] || (klein[d.art] = [])).push(d);
    for (const [id, L] of Object.entries(klein)) { if (id === 'baum' || id.startsWith('auto')) continue; const f = new Form(); KLEINTEILE[id](f); this._gruppe(id, f, L.map((d) => ({ m: M(d.x, d.y, d.z, d.a), x: d.x, y: d.y + 1.5, z: d.z, r: 3, block: -1 })), 1, id !== 'lampe'); }
    // street life: things by distance like the lamps, awnings with them
    { const nach = {}; for (const d of P.leben.dinge) (nach[d.art] || (nach[d.art] = [])).push(d);
      for (const [id, L] of Object.entries(nach)) { const f = new Form(); LEBEN[id](f); this._gruppe('leben_' + id, f, L.map((d) => ({ m: M(d.x, d.y, d.z, d.a), x: d.x, y: d.y + 0.6, z: d.z, r: 2, block: -1 })), 1, false);
        if (MEHR[id]) { const g = new Form(); MEHR[id](g); this._gruppe('mehr_' + id, g, L.filter((_, i) => i % 2 === 0).map((d) => ({ m: M(d.x, d.y, d.z, d.a), x: d.x, y: d.y + 0.6, z: d.z, r: 2, block: -1 })), 1, false); this.gruppen[this.gruppen.length - 1].mehr = true; } }
      const mk = {}; for (const m of P.leben.markisen) { const k = m.farbe + '_' + Math.round(m.b); (mk[k] || (mk[k] = [])).push(m); }
      for (const [k, L] of Object.entries(mk)) { const [farbe, b] = k.split('_').map(Number), f = new Form(); markise(f, b, farbe); this._gruppe('markise_' + k, f, L.map((m) => ({ m: M(m.x, m.y, m.z, m.a), x: m.x, y: m.y + 3, z: m.z, r: 5, block: -1 })), 1, true); } }
    // trees: near with leaves, far as a few coloured clumps in one mesh
    const wald = klein.baum || []; baeume.forEach(({ nah, fern: weit }, i) => { const L = wald.filter((_, n) => n % baeume.length === i).map((d) => ({ m: M(d.x, d.y, d.z, d.a).scale(new THREE.Vector3(d.g || 1, (d.g || 1) * (0.9 + n2(d.x) * 0.3), d.g || 1)), x: d.x, y: d.y + 4, z: d.z, r: 4.5, block: -1 })); nah.forEach((g, k) => this._gruppe('baum' + i + k, null, L, 2, true, g, k ? laub : stoff)); weit.forEach((g, k) => this._gruppe('baumw' + i + k, null, L, 3, true, g, k ? laub : stoff)); });
    { const f = new Form(), ort = []; for (const kronen of [[[0, 4.3, 0, 1.9]], [[0.9, 5.3, 0.5, 1.3], [-0.8, 5.5, -0.4, 1.35]]]) { for (const d of klein.baum || []) { const c = F(['#d98a2f', '#e8a838', '#c9622f', '#8fa03f'][Math.floor(n2(d.x + d.z) * 4)]), e = d.g || 1; if (kronen.length === 1) f.k(d.x - 0.15, d.x + 0.15, d.y - 0.14, d.y + 3, d.z - 0.15, d.z + 0.15, F('#6a4632'), GLATT, 'uo'); for (const [u, y, v, q] of kronen) f.kugel(d.x + u * e, d.y + y * e, d.z + v * e, q * e, 5, c, GLATT, 0.85); while (ort.length < f.s.length * 2) ort.push(d.x, d.z); } this.baumKern ||= f.i.length; }   // trunk and big crown of every tree first: the weak levels stop there
      // these stand in only where no real tree is drawn: from this distance on
      const g = f.geometrie(), bs = fernStoff(); g.setAttribute('aOrt', new THREE.Float32BufferAttribute(ort, 2)); this.baumAb = bs.uniforms.uAb = { value: 70 }; bs.vertexShader = bs.vertexShader.replace('attribute float aStoff;', 'attribute float aStoff; attribute vec2 aOrt; uniform float uAb;').replace(/ }$/, ' if ( distance( aOrt, cameraPosition.xz ) < uAb ) gl_Position = vec4( 0.0, 0.0, -2.0, 1.0 ); }'); bs.customProgramCacheKey = () => 'stadt_baum';
      const me = new THREE.Mesh(g, bs); me.name = 'st_baumfern'; me.matrixAutoUpdate = false; this.baumfern = me; welt.add(me); }
    this.spuren = baueSpuren(welt, stoff); this.regung = baueRegung(welt, stoff);
    this.gras = new Gras(welt, [[UX0, 106, UZ0, UZ1, 0.17, rasen]], () => this.stufe || 'hoch'); beimBlick((o, s) => this.blick(o, s)); void r; void ferne;
  }
  // art 0: follows the blocks, 1: small thing by distance, 2: tree
  _gruppe(name, form, orte, art, schatten, geo = null, stoff = this.stoff) {
    const g = geo || form.geometrie(), h = geo ? null : sortiere(g), im = new THREE.InstancedMesh(g, stoff, orte.length); im.name = 'st_' + name; im.count = 0; im.frustumCulled = false; im.castShadow = schatten; im.receiveShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.welt.add(im); this.gruppen.push({ im, h, orte, art, geo: g }); return im;
  }
  setzeStufe(s) { if (s === this.stufe) return; this.stufe = s; this.spuren.setzeStufe(s); this.regung.setzeStufe(s); for (const { T } of this.teile) T.stufe?.(s); this.baumfern.geometry.setDrawRange(0, s === 'kartoffel' || s === 'niedrig' ? this.baumKern : Infinity); for (const q of this.gruppen) if (q.geo.userData.grob) q.im.geometry = pflanzeFuer(q.geo, s); for (const { geo, h } of this.fernteile) geo.setDrawRange(0, abHoehe(h, FERN[s] || 0) * 3); blickNeu(); }
  _teile(o, weit, grund, fein) {
    for (const { T, nr, me, stuecke, innen } of this.teile) { const d = Math.hypot(Math.max(T.x0 - o.x, 0, o.x - T.x1), Math.max((T.nord ?? T.z0) - o.z, 0, o.z - T.z1)), da = d < weit + (me.visible ? 8 : 0) && !(T.aus && T.aus(this.stufe)); me.visible = da; this.nahFeld[nr >> 2].setComponent(nr & 3, da ? 1 : 0); if (!da) continue; const grob = !/ufer|spielplatz|rand/.test(T.id) && GROB[this.stufe] || 1; innen?.setze(o, (e) => grenzeBei(e, grund, fein, grob)); for (const { x, h, box } of stuecke) { const e = Math.hypot(Math.max(box.min.x - o.x, 0, o.x - box.max.x), Math.max(box.min.z - o.z, 0, o.z - box.max.z)), grenze = grenzeBei(e, grund, fein, grob); let a = 0, b = h.length; while (a < b) { const m = (a + b) >> 1; if (h[m] >= grenze) a = m + 1; else b = m; } x.geometry.setDrawRange(0, a * 3); } }
  }
  _nah(o, weite) { this.felder.forEach((f, i) => { const d = Math.hypot(Math.max(f.x0 - o.x, 0, o.x - f.x1), Math.max(f.z0 - o.z, 0, o.z - f.z1)), war = this.nahFeld[i >> 2].getComponent(i & 3) > 0.5; this.nahFeld[i >> 2].setComponent(i & 3, d < weite + (war ? 6 : 0) ? 1 : 0); }); }
  _eigen(o, grund, fein) { for (const { b, me, h } of this.eigen) { me.visible = this.istNah(b); if (!me.visible) continue; const f = this.felder[b], d = Math.hypot(Math.max(f.x0 - o.x, 0, o.x - f.x1), Math.max(f.z0 - o.z, 0, o.z - f.z1)), grenze = grenzeBei(d, grund, fein, GROB[this.stufe] || 1); let u = 0, v = h.length; while (u < v) { const m = (u + v) >> 1; if (h[m] >= grenze) u = m + 1; else v = m; } me.geometry.setDrawRange(0, u * 3); } }
  istNah(i) { return this.nahFeld[i >> 2].getComponent(i & 3) > 0.5; }
  blick(o, sieht) {
    const st = this.stufe || 'hoch'; this.baumAb.value = KLEIN[st] * 0.8; this._nah(o, WEIT[st]); this._teile(o, TEIL[st], BODEN[st] || 0, FEIN[st] || FEIN.hoch); this._fuelle(o, sieht, KLEIN[st], BODEN[st] || 0, FEIN[st] || FEIN.hoch);
  }
  _fuelle(o, sieht, klein, grund, fein) {
    this._eigen(o, grund, fein);
    for (const g of this.gruppen) {
      let n = 0, min = Infinity; for (const q of g.orte) { const d = Math.hypot(q.x - o.x, q.z - o.z); if (g.mehr && grund > BODEN.mittel ? true : g.art === 0 ? !this.istNah(q.block) : g.art === 1 ? d > klein : g.art === 2 ? d > klein * 0.28 : d <= klein * 0.28 || d > klein * 0.8) continue; if (sieht && !sieht(q.x, q.y, q.z, q.r)) continue; g.im.setMatrixAt(n++, q.m); min = Math.min(min, Math.max(0, d - q.r * 0.8)); }
      g.im.count = n; g.im.visible = n > 0; if (!n) continue; g.im.instanceMatrix.needsUpdate = true;
      if (g.h) { const grenze = grund + Math.max(0, min - 6) * fein; let a = 0, b = g.h.length; while (a < b) { const m = (a + b) >> 1; if (g.h[m] >= grenze) a = m + 1; else b = m; } g.im.geometry.setDrawRange(0, a * 3); }
    }
  }
  // for the shadow map: everything round its middle, thin things left out
  voll(mitte, grenze) { this._nah(mitte, 95); this._teile(mitte, 100, grenze, 0); this._fuelle(mitte, null, 100, grenze, 0); }
}
const n2 = (v) => { const q = Math.sin(v * 12.9898) * 43758.5453; return q - Math.floor(q); };
export { viertelBei, GRENZE_S };
