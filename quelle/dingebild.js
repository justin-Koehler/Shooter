// Die Dinge der Stadt als Blender-Modelle (modelle/dinge.glb, werkzeuge/blender/dinge.py): Bäume, Barrikaden, Wracks,
// Container, das Denkmal und die Gerüste der Platz-Bildschirme. Instanziert je Modell und Stoff.
import * as THREE from 'three';
import { hausStoffe } from './hausstoff.js';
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

export class Dingbild {
  // liste: [{ modell, m, farbe }]; modelle: { name: [{ art, geo }] } (flach())
  constructor(welt, liste, modelle, M, { schatten = false } = {}) {
    const stoff = hausStoffe(M, { hoehe: 4 });
    const laub = mitWind(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
    const nach = {};
    for (const d of liste) if (modelle[d.modell]) (nach[d.modell] || (nach[d.modell] = [])).push(d);
    this.meshes = [];
    for (const [n, ds] of Object.entries(nach)) {
      for (const { art, geo } of modelle[n]) {
        const im = new THREE.InstancedMesh(geo, art === 'laub' ? laub : stoff(art), ds.length);
        im.name = 'ding_' + n + '_' + art; im.frustumCulled = false;
        im.castShadow = schatten && art !== 'leucht'; im.receiveShadow = art !== 'leucht';
        const faerben = art === 'putz' || art === 'laub';
        ds.forEach((d, i) => { im.setMatrixAt(i, d.m); if (faerben) im.setColorAt(i, d.farbe || new THREE.Color(1, 1, 1)); });
        welt.add(im); this.meshes.push(im);
      }
    }
  }
}
