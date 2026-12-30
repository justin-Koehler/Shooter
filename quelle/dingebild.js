// Die Dinge der Stadt als Blender-Modelle (modelle/dinge.glb, werkzeuge/blender/dinge.py): Bäume, Barrikaden, Wracks,
// Container, das Denkmal und die Gerüste der Platz-Bildschirme. Instanziert je Modell und Stoff.
import * as THREE from 'three';
import { hausStoffEins, verbacke } from './hausstoff.js';
import { beimBlick, schattenZahl } from './sicht.js';
import { mitWind } from './material.js';

const LAUB = ['#ffffff', '#ffffff', '#e8f2c8', '#cfe6b0', '#f6d68a', '#ffc0b0'];   // Tönung der Kronen: grün, hell, Herbst, Blüte
const LACK = ['#7a3a2e', '#3c4f63', '#5a5a52', '#8a6a3a', '#40584a', '#6a3040'];  // ausgebrannte Autos
const PALETTE = ['#d8a23a', '#c8462e', '#3f7fb0', '#4a8a5a', '#8a5aa0', '#d06a2a', '#2f6a8a'];

// Teil aus lichtgrau.js -> [{ modell, m (Matrix4), farbe }] oder null, wenn es kein Modell dafür gibt
export function dingeFuer(t, r) {
  const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -(t.dreh || 0));
  const M4 = (x, y, z, s, quat = q) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), quat, s);
  const h = t.y1 - (t.y0 || 0);
  switch (t.art) {
    case 'baum': {
      const s = h / 9, rund = r() < 0.65;
      const qq = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * Math.PI * 2);
      return [{ modell: rund ? 'baum_rund' : 'baum_pappel', m: M4(t.cx, 0, t.cz, new THREE.Vector3(s, s, s), qq), farbe: new THREE.Color(LAUB[Math.floor(r() * LAUB.length)]) }];
    }
    case 'barrikade': return [{ modell: 'barrikade', m: M4(t.cx, t.y0 || 0, t.cz, new THREE.Vector3(t.w / 3.2, h / 1.2, t.d / 0.9)) }];
    case 'wrack': return [{ modell: 'wrack', m: M4(t.cx, t.y0 || 0, t.cz, new THREE.Vector3(t.w / 4.4, h / 1.5, t.d / 1.9)), farbe: new THREE.Color(LACK[Math.floor(r() * LACK.length)]) }];
    case 'container': {
      const n = Math.max(1, Math.round(h / 2.6)), out = [];
      for (let i = 0; i < n; i++) {
        const f = i === 0 && t.farbe ? t.farbe : PALETTE[Math.floor(r() * PALETTE.length)];
        out.push({ modell: 'container', m: M4(t.cx, (t.y0 || 0) + i * h / n, t.cz, new THREE.Vector3(t.w / 12, h / n / 2.6, t.d / 2.5)), farbe: new THREE.Color(f) });
      }
      return out;
    }
    case 'denkmal': return [{ modell: 'denkmal', m: M4(t.cx, 0, t.cz, new THREE.Vector3(t.w / 5, h / 8.3, t.d / 5)) }];
    default: return null;
  }
}

const SCHATTEN_NAH = 45, WEIT = 330;
export class Dingbild {
  // liste: [{ modell, m, farbe }]; modelle: { name: [{ art, geo }] } (flach())
  constructor(welt, liste, modelle, M, { schatten = false } = {}) {
    const stoff = hausStoffEins(M, { hoehe: 4, ton: true });
    const laub = mitWind(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
    const nach = {};
    for (const d of liste) if (modelle[d.modell]) (nach[d.modell] || (nach[d.modell] = [])).push(d);
    this.arten = [];
    for (const [n, ds] of Object.entries(nach)) {
      const krone = modelle[n].filter((t) => t.art === 'laub'), rest = modelle[n].filter((t) => t.art !== 'laub'), meshes = [];
      if (rest.length) {
        const g = verbacke(rest); g.setAttribute('aTon', new THREE.InstancedBufferAttribute(new Float32Array(ds.length * 4), 4));
        meshes.push(new THREE.InstancedMesh(g, stoff, ds.length));
      }
      for (const t of krone) { const im = new THREE.InstancedMesh(t.geo, laub, ds.length); im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(ds.length * 3), 3); meshes.push(im); }
      meshes.forEach((im, i) => { im.name = 'ding_' + n + (i ? '_laub' : ''); im.frustumCulled = false; im.count = 0; im.castShadow = schatten; im.receiveShadow = true; schattenZahl(im); welt.add(im); });
      // big things (screen towers, containers, trees) are never dropped with the distance
      const kugel = new THREE.Sphere(), box = new THREE.Box3(); for (const t of modelle[n]) { if (!t.geo.boundingBox) t.geo.computeBoundingBox(); box.union(t.geo.boundingBox); }
      const stuecke = ds.map((d) => { box.getBoundingSphere(kugel).applyMatrix4(d.m); const f = d.farbe || new THREE.Color(1, 1, 1); return { m: d.m, f: [f.r, f.g, f.b, 1], x: kugel.center.x, y: kugel.center.y, z: kugel.center.z, r: kugel.radius }; });
      this.arten.push({ meshes, stuecke });
    }
    beimBlick((ort, sieht) => this.blick(ort, sieht, schatten));
  }

  blick(ort, sieht, schatten) {
    for (const { meshes, stuecke } of this.arten) {
      const nah = [], da = [];
      for (const s of stuecke) {
        const d = Math.hypot(s.x - ort.x, s.z - ort.z) - s.r;
        if (schatten && d < SCHATTEN_NAH) nah.push(s); else if ((d < WEIT || s.r > 4) && sieht(s.x, s.y, s.z, s.r)) da.push(s);
      }
      const alle = nah.concat(da);
      for (const im of meshes) {
        const a = im.instanceMatrix.array, t = im.geometry.attributes.aTon, c = im.instanceColor;
        alle.forEach((s, k) => { s.m.toArray(a, k * 16); if (t) t.array.set(s.f, k * 4); if (c) { c.array[k * 3] = s.f[0]; c.array[k * 3 + 1] = s.f[1]; c.array[k * 3 + 2] = s.f[2]; } });
        im.count = alle.length; im.userData.schatten = nah.length; im.visible = alle.length > 0; im.instanceMatrix.needsUpdate = true;
        if (t) t.needsUpdate = true; if (c) c.needsUpdate = true;
      }
    }
  }
}
