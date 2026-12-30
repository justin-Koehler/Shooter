// The tracks of the big city in the picture: ballast, sleepers and two rails, one mesh for each field. No colliders:
// one walks across. Sleepers are only drawn close by.
import * as THREE from 'three';
import { Form, F } from './brooklynform.js';
import { GLATT } from './stadtfern.js';
import { ebeneGleise } from './gleisspur.js';
import { beimBlick } from './sicht.js';

const FELD = 100, WEIT = { hoch: 130, mittel: 100, niedrig: 70, kartoffel: 45 };
const SCHOTTER = F('#8b7b6e'), HOLZ = F('#5a4034'), STAHL = F('#a9b0bc'), FLANKE = F('#6e4a3c');

// boden(x, z): height of the ground there; strasse(x, z): on a carriageway only the rails show
export function gleisbild(welt, stoff, boden, strasse, stufe) {
  const felder = new Map(), feld = (x, z) => { const k = Math.floor(x / FELD) + ',' + Math.floor(z / FELD); return felder.get(k) || felder.set(k, { x: (Math.floor(x / FELD) + 0.5) * FELD, z: (Math.floor(z / FELD) + 0.5) * FELD, f: new Form(), s: new Form() }).get(k); };
  const oben = [0, 1, 0];
  // a strip along the piece a → b, q0…q1 metres to the right of it, at height dy over the ground
  const band = (f, a, b, q0, q1, dy, c, ya, yb) => { const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, P = (p, q, y) => [p.x + nx * q, y + dy, p.z + nz * q]; f.quad(P(a, q1, ya), P(b, q1, yb), P(b, q0, yb), P(a, q0, ya), c, GLATT, oben); };
  for (const [, L] of ebeneGleise()) {
    for (let i = 0; i + 1 < L.length; i += 4) {
      const a = L[i], b = L[Math.min(i + 4, L.length - 1)], ya = boden(a.x, a.z), yb = boden(b.x, b.z), F0 = feld(a.x, a.z), fahrbahn = strasse((a.x + b.x) / 2, (a.z + b.z) / 2);
      if (!fahrbahn) band(F0.f, a, b, -1.35, 1.35, 0.015, SCHOTTER, ya, yb);
      for (const q of [-0.72, 0.72]) {
        band(F0.f, a, b, q - 0.045, q + 0.045, fahrbahn ? 0.02 : 0.12, STAHL, ya, yb);
        if (!fahrbahn) band(F0.f, a, b, q - 0.11, q + 0.11, 0.05, FLANKE, ya, yb);
      }
      if (fahrbahn) continue;
      const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
      for (let s = 0; s < l - 0.1; s += 0.65) { const t = s / l, m = { x: a.x + dx * t, z: a.z + dz * t }, n = { x: m.x + dx / l * 0.26, z: m.z + dz / l * 0.26 }, y = ya + (yb - ya) * t; band(F0.s, m, n, -1.15, 1.15, 0.04, HOLZ, y, y); }
    }
  }
  const nah = [];
  for (const q of felder.values()) for (const [form, name] of [[q.f, 'st_gleis'], [q.s, 'st_schwellen']]) {
    if (!form.s.length) continue;
    const me = new THREE.Mesh(form.geometrie(), stoff); me.name = name; me.receiveShadow = true; me.matrixAutoUpdate = false; welt.add(me);
    if (form === q.s) nah.push({ me, x: q.x, z: q.z });
  }
  beimBlick((o) => { const w = WEIT[stufe()] || WEIT.hoch; for (const n of nah) n.me.visible = Math.hypot(n.x - o.x, n.z - o.z) < w + FELD / 2; });
}
