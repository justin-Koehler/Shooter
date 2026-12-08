// Fuhrpark: zeichnet parkende und fahrende Autos als Instanzen, nah mit vollem Modell, fern mit der sparsamen Fassung.
import * as THREE from 'three';
import { flach } from './modelle.js';
import { artMaterial } from './material.js';

const NAMEN = ['limo', 'taxi', 'gelaende', 'transporter', 'bus', 'polizei'];
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _achse = new THREE.Vector3(0, 1, 0), _c = new THREE.Color();

export class Fuhrpark {
  constructor(scene, modelle, M, parken, verkehr, r, farben, koll) {
    this.typ = {};
    this.kaesten = [];      // bewegliche Kästen in der Nähe des Spielers
    this.hindernisse = [];
    this.verkehr = verkehr;
    this.nah = 55; this.weit = 420;
    const gruppe = new THREE.Group();
    gruppe.name = 'autos';
    scene.add(gruppe);
    for (const name of NAMEN) {
      if (!modelle[name]) continue;
      const voll = flach(modelle[name]), lod = modelle[name + '_lod1'] ? flach(modelle[name + '_lod1']) : voll;
      const box = new THREE.Box3();
      for (const t of voll) box.union(t.geo.boundingBox);
      this.typ[name] = { voll, lod, L: box.max.x - box.min.x, B: box.max.z - box.min.z, H: box.max.y, eintraege: [], netzeNah: [], netzeFern: [] };
    }
    for (const p of parken) {
      const t = this.typ[p.typ] || this.typ.limo;
      if (!t) continue;
      const m = new THREE.Matrix4().makeRotationY(p.ry).setPosition(p.x, 0, p.z);
      t.eintraege.push({ m, c: new THREE.Color(p.farbe[0], p.farbe[1], p.farbe[2]), x: p.x, z: p.z, ry: p.ry, auto: null });
      const hl = t.L / 2, hb = t.B / 2;
      koll.push(p.laengs ? { x0: p.x - hl, x1: p.x + hl, z0: p.z - hb, z1: p.z + hb, y0: 0, y1: t.H, auto: true } : { x0: p.x - hb, x1: p.x + hb, z0: p.z - hl, z1: p.z + hl, y0: 0, y1: t.H, auto: true });
    }
    for (const a of verkehr.autos) {
      const t = this.typ[a.typ] || this.typ.limo;
      if (!t) continue;
      const f = a.typ === 'taxi' ? '#f2b70a' : a.typ === 'polizei' || a.typ === 'bus' ? '#f2f2f0' : a.typ === 'transporter' ? r.w(farben.LIEFERFARBEN) : r.w(farben.AUTOFARBEN);
      t.eintraege.push({ m: new THREE.Matrix4(), c: new THREE.Color(f), x: 0, z: 0, ry: 0, auto: a });
      a.len = t.L;
    }
    for (const name in this.typ) {
      const t = this.typ[name], n = t.eintraege.length;
      if (!n) continue;
      const baue = (teile, liste, schatten) => {
        for (const teil of teile) {
          const im = new THREE.InstancedMesh(teil.geo, artMaterial(M, teil.art), n);
          im.frustumCulled = false; im.castShadow = schatten && !teil.art.startsWith('licht'); im.receiveShadow = false; im.count = 0;
          if (teil.art === 'lack') im.setColorAt(0, _c.set(0xffffff));
          im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
          liste.push(im); gruppe.add(im);
        }
      };
      baue(t.voll, t.netzeNah, true);
      baue(t.lod, t.netzeFern, false);
    }
    const anz = parken.length + verkehr.autos.length;
    this.blob = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), M.schatten, Math.max(1, anz));
    this.blob.frustumCulled = false; this.blob.count = 0; this.blob.renderOrder = 1;
    this.blob.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    gruppe.add(this.blob);
  }

  schritt(kam, spieler) {
    const V = this.verkehr, nah2 = this.nah * this.nah, weit2 = this.weit * this.weit;
    this.kaesten.length = 0;
    let nb = 0;
    for (const name in this.typ) {
      const t = this.typ[name];
      let nN = 0, nF = 0;
      for (const e of t.eintraege) {
        const a = e.auto;
        if (a) {
          if (a.weg) continue;
          const o = V.ort(a);
          e.x = o.x; e.z = o.z;
          e.m.makeRotationY(Math.atan2(-o.dz, o.dx)).setPosition(o.x, 0, o.z);
          e.laengs = o.dx !== 0;
        }
        const dx = e.x - kam.x, dz = e.z - kam.z, d2 = dx * dx + dz * dz;
        if (d2 > weit2) continue;
        if (d2 < nah2) {
          for (const im of t.netzeNah) { im.setMatrixAt(nN, e.m); if (im.instanceColor) im.setColorAt(nN, e.c); }
          nN++;
          _m.copy(e.m); _m.decompose(_p, _q, _s); _p.y = 0.03; _s.set(t.L + 1.0, 1, t.B + 0.7);
          this.blob.setMatrixAt(nb++, _m.compose(_p, _q, _s));
          if (a && spieler) {
            const sx = e.x - spieler.x, sz = e.z - spieler.z;
            if (sx * sx + sz * sz < 900) {
              const hl = t.L / 2, hb = t.B / 2;
              this.kaesten.push(e.laengs ? { x0: e.x - hl, x1: e.x + hl, z0: e.z - hb, z1: e.z + hb, y0: 0, y1: t.H, auto: true } : { x0: e.x - hb, x1: e.x + hb, z0: e.z - hl, z1: e.z + hl, y0: 0, y1: t.H, auto: true });
            }
          }
        } else {
          for (const im of t.netzeFern) { im.setMatrixAt(nF, e.m); if (im.instanceColor) im.setColorAt(nF, e.c); }
          nF++;
        }
      }
      for (const im of t.netzeNah) { im.count = nN; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
      for (const im of t.netzeFern) { im.count = nF; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
    }
    this.blob.count = nb; this.blob.instanceMatrix.needsUpdate = true;
  }
}
