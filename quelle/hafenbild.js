// Lighthaven's harbour, drawn from the kit in modelle/hafen.glb (werkzeuge/blender/hafen.py) after hafenplan.js:
// deck fields and quay stones as InstancedMeshes (only near the camera), everything else merged into one mesh per
// half of the harbour (shown within ~260 m) plus one for all lamp glass, a cheap far version of decks and quay wall,
// and pools of lamp light on the decks at night. Every mesh is drawn up to three times (picture, shadow, AO normals). Lamps glow through M.leucht (dim by day, bright in the evening, off in a power cut).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { artMaterial } from './material.js';
import { planeHafen } from './hafenplan.js';

const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
const matrix = (s) => new THREE.Matrix4().compose(_p.set(s.x, s.y, s.z), _q.setFromAxisAngle(Y, s.gier || 0), _s.set(s.sx || 1, 1, 1));
const REIHE = { steg_feld: 240, kai_kante: 180 };   // instanced, with their reach in metres
const WEIT = 260;                                    // the merged halves
const SCHATTEN = { steg_feld: false, kai_kante: false };   // the decks only take shadows

// one geometry with position, normal and colour only (the kit parts are vertex-coloured, the materials have no maps)
function roh(g, m4) {
  const out = new THREE.BufferGeometry(), q = g.index ? g.toNonIndexed() : g;
  for (const a of ['position', 'normal', 'color']) out.setAttribute(a, q.attributes[a].clone());
  if (m4) out.applyMatrix4(m4);
  return out;
}

function quader(cx, cz, w, d, dreh, y0, y1, farbe, liste) {   // a box as six quads, for the far version
  const g = new THREE.BoxGeometry(w, y1 - y0, d);
  g.applyMatrix4(new THREE.Matrix4().compose(_p.set(cx, (y0 + y1) / 2, cz), _q.setFromAxisAngle(Y, -dreh), _s.set(1, 1, 1)));
  const c = new THREE.Color(farbe), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  liste.push(roh(g));
}

export class Hafenbild {
  constructor(welt, G, kit, M, { schatten = false } = {}) {
    const plan = this.plan = planeHafen(G);
    this.gruppe = new THREE.Group(); this.gruppe.name = 'hafen';
    const teile = (name) => {   // the model's parts grouped by the material they are drawn with
      const m = new Map();
      for (const t of kit[name] || []) { const st = artMaterial(M, t.art); if (!m.has(st)) m.set(st, []); m.get(st).push(roh(t.geo)); }
      return [...m].map(([st, gs]) => [st, gs.length > 1 ? mergeGeometries(gs) : gs[0]]);
    };

    // deck fields and quay stones: many copies of one model, drawn near the camera only
    this.reihen = [];
    for (const name in REIHE) {
      const liste = plan.stuecke.filter((s) => s.m === name);
      if (!liste.length || !kit[name]) continue;
      const ims = teile(name).map(([st, geo]) => {
        const im = new THREE.InstancedMesh(geo, st, liste.length);
        im.name = 'hafen_' + name; im.count = 0; im.castShadow = schatten && SCHATTEN[name] && st !== M.leucht; im.receiveShadow = true;
        this.gruppe.add(im); return im;
      });
      this.reihen.push({ liste, matrizen: liste.map(matrix), ims, weit: REIHE[name] });
    }

    // everything else: merged per material for each half of the harbour; all lamp glass in one mesh (glows from afar)
    this.strecken = [];
    const rest = plan.stuecke.filter((s) => !(s.m in REIHE) && kit[s.m]);
    const formen = {}, glas = [];
    for (const g of new Set(rest.map((s) => s.gruppe))) {
      const hier = rest.filter((s) => s.gruppe === g), proStoff = new Map();
      for (const s of hier) {
        const m4 = matrix(s);
        for (const [st, geo] of formen[s.m] || (formen[s.m] = teile(s.m))) {
          if (st === M.leucht) { glas.push(roh(geo, m4)); continue; }
          if (!proStoff.has(st)) proStoff.set(st, []);
          proStoff.get(st).push(roh(geo, m4));
        }
      }
      const meshes = [...proStoff].map(([st, gs]) => {
        const me = new THREE.Mesh(mergeGeometries(gs), st);
        me.name = 'hafen_' + g; me.castShadow = schatten; me.receiveShadow = true;
        this.gruppe.add(me); return me;
      });
      const xs = hier.map((s) => s.x), zs = hier.map((s) => s.z);
      this.strecken.push({ meshes, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) });
    }
    if (glas.length) { const me = new THREE.Mesh(mergeGeometries(glas), M.leucht); me.name = 'hafen_glas'; this.gruppe.add(me); }

    // far version: plain boxes under the decks and inside the quay stones (always drawn, they hide under the kit nearby)
    const fern = [];
    for (const s of plan.fern.stege) quader(s.x, (s.z0 + s.z1) / 2, 7.9, s.z1 - s.z0, 0, -0.1, 0.36, '#5e4432', fern);
    for (const k of plan.fern.kai) quader(k.cx, k.cz, k.w, 1.1, k.dreh, -0.5, 0.86, '#8f8a80', fern);
    if (fern.length) { const me = new THREE.Mesh(mergeGeometries(fern), M.matt); me.name = 'hafen_fern'; me.receiveShadow = true; this.gruppe.add(me); }

    // pools of lamp light on the decks (M.lichtfleck: invisible by day)
    if (plan.lampen.length && M.lichtfleck) {
      const pos = [], uv = [], idx = [];
      for (const l of plan.lampen) {
        const n = pos.length / 3;
        for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pos.push(l.x + (u - 0.5) * 2 * l.r, l.y, l.z - (v - 0.5) * 2 * l.r); uv.push(u, v); }
        idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
      g.computeVertexNormals();
      const me = new THREE.Mesh(g, M.lichtfleck); me.name = 'hafen_licht'; me.renderOrder = 1; this.gruppe.add(me);
    }
    welt.add(this.gruppe);
    this.ox = Infinity; this.oz = Infinity;
  }

  // show only what is near the camera; cheap, and only after the camera has moved a few metres
  schritt(kam) {
    if (Math.hypot(kam.x - this.ox, kam.z - this.oz) < 4) return;
    this.ox = kam.x; this.oz = kam.z;
    for (const r of this.reihen) {
      const w2 = r.weit * r.weit; let n = 0;
      for (let i = 0; i < r.liste.length; i++) {
        const s = r.liste[i], dx = s.x - kam.x, dz = s.z - kam.z;
        if (dx * dx + dz * dz > w2) continue;
        for (const im of r.ims) im.setMatrixAt(n, r.matrizen[i]);
        n++;
      }
      for (const im of r.ims) { im.count = n; im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); }
    }
    for (const s of this.strecken) {
      const dx = Math.max(s.x0 - kam.x, 0, kam.x - s.x1), dz = Math.max(s.z0 - kam.z, 0, kam.z - s.z1);
      const an = Math.hypot(dx, dz) < WEIT;
      for (const me of s.meshes) me.visible = an;
    }
  }
}
