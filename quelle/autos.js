// Fuhrpark: draws parked and moving cars. One BatchedMesh per material holds every car type in both versions
// (near: full model, far: <name>_lod1), so all cars together cost one draw call per material.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { flach } from './modelle.js';
import { artMaterial } from './material.js';
import { schraegerKasten } from './kollision.js';
import { linear, AUTOFARBEN, LIEFERFARBEN, FARBE } from './autoplan.js';

const _r = new THREE.Matrix4(), _a = new THREE.Vector3();
// Breaker's throw: up at 5.5 m/s, rolls half a turn in the air (lands on its roof)
const WURF = { hoch: 5.5, rollen: 5.8, weit: 7 };
export { WURF };
export const NAMEN = ['limo', 'taxi', 'gelaende', 'transporter', 'bus', 'polizei'];
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
const nichtIndiziert = (g) => (g.index ? g.toNonIndexed() : g);
const SCHATTEN = ['lack', 'matt', 'metall'];
// All lamps in one batch (lichtvorn): himmel.js keeps rear lights at 3/4 of the front lights at every hour, so they get 3/4 here.
const LICHT = { lichthinten: 0.75 };
function lampenZusammen(teile) {
  const l = teile.filter((t) => t.art.startsWith('licht'));
  if (l.length < 2) return teile;
  const geos = l.map((t) => {
    const g = nichtIndiziert(t.geo).clone(), k = LICHT[t.art] ?? 1, c = g.attributes.color.array;
    if (k !== 1) for (let i = 0; i < c.length; i++) c[i] *= k;
    return g;
  });
  return [...teile.filter((t) => !t.art.startsWith('licht')), { art: 'lichtvorn', geo: mergeGeometries(geos) }];
}   // the big parts cast shadows; glass, chrome and lamps add draw calls, not shape
// the box of a car standing at (x, z), nose along angle ry (model front is +x)
export const autoKasten = (x, z, t, ry) => schraegerKasten(x, z, t.L, t.B, -ry, 0, t.H, { auto: true });

export class Fuhrpark {
  constructor(scene, modelle, M, parken, verkehr, r, _farben, koll) {
    this.typ = {};
    this.kaesten = [];      // boxes of the moving cars near the player
    this.verkehr = verkehr;
    this.nah = 45; this.weit = 320;   // full model up close, the lean one up to 320 m, beyond that nothing
    this.eintraege = [];
    const gruppe = this.gruppe = new THREE.Group();
    gruppe.name = 'autos';
    scene.add(gruppe);
    for (const name of NAMEN) {
      if (!modelle[name]) continue;
      const roh = flach(modelle[name]), box = new THREE.Box3();
      for (const t of roh) box.union(t.geo.boundingBox);
      const voll = lampenZusammen(roh), lod = modelle[name + '_lod1'] ? lampenZusammen(flach(modelle[name + '_lod1'])) : voll;
      this.typ[name] = { name, voll, lod, L: box.max.x - box.min.x, B: box.max.z - box.min.z, H: box.max.y };
    }
    const ersatz = this.typ.limo || Object.values(this.typ)[0];
    for (const p of parken) {
      const t = this.typ[p.typ] || ersatz;
      if (!t) continue;
      const box = autoKasten(p.x, p.z, t, p.ry);
      koll.push(box);
      this.eintraege.push({ t, m: new THREE.Matrix4().makeRotationY(p.ry).setPosition(p.x, 0, p.z), c: new THREE.Color(p.farbe[0], p.farbe[1], p.farbe[2]), x: p.x, z: p.z, ry: p.ry, auto: null, box });
    }
    for (const a of verkehr.autos) {
      const t = this.typ[a.typ] || ersatz;
      if (!t) continue;
      const f = FARBE[a.typ] || (a.typ === 'transporter' ? r.w(LIEFERFARBEN) : r.w(AUTOFARBEN));
      this.eintraege.push({ t, m: new THREE.Matrix4(), c: new THREE.Color().setRGB(...linear(f)), x: 0, z: 0, ry: 0, auto: a });
      a.len = t.L;
    }
    // one batch per material: every type and version that uses it is one geometry in it
    const n = this.eintraege.length;
    this.stapel = [];
    if (!n) return;
    const arten = [...new Set(Object.values(this.typ).flatMap((t) => [...t.voll, ...t.lod].map((x) => x.art)))];
    for (const art of arten) {
      const geos = [];
      for (const t of Object.values(this.typ)) for (const stufe of ['voll', 'lod']) {
        const g = t[stufe].find((x) => x.art === art);
        if (g) geos.push({ t, stufe, geo: nichtIndiziert(g.geo) });
      }
      const ecken = geos.reduce((s, g) => s + g.geo.attributes.position.count, 0);
      const bm = new THREE.BatchedMesh(n, ecken, 0, artMaterial(M, art));
      bm.name = 'autos_' + art; bm.frustumCulled = false; bm.sortObjects = false;
      bm.castShadow = SCHATTEN.includes(art); bm.receiveShadow = false;
      const id = {};
      for (const g of geos) id[g.t.name + g.stufe] = bm.addGeometry(g.geo);
      const irgendeine = geos[0] ? id[geos[0].t.name + geos[0].stufe] : 0;
      for (const e of this.eintraege) {
        const i = bm.addInstance(id[e.t.name + 'voll'] ?? id[e.t.name + 'lod'] ?? irgendeine);
        bm.setVisibleAt(i, false); bm.setMatrixAt(i, e.m);
        if (art === 'lack') bm.setColorAt(i, e.c);
      }
      this.stapel.push({ bm, id, art });
      gruppe.add(bm);
    }
    this.eintraege.forEach((e, i) => { e.i = i; e.stufe = 0; });
    this.blob = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), M.schatten, Math.max(1, n));
    this.blob.frustumCulled = false; this.blob.count = 0; this.blob.renderOrder = 1;
    this.blob.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    gruppe.add(this.blob);
  }

  // Parked cars near (x, z): cover the Breaker can throw aside. fn(entry, radius)
  geparktNah(x, z, r, fn) {
    for (const e of this.eintraege) {
      if (!e.box || e.flug || e.box.aus) continue;
      if (Math.abs(e.x - x) < r && Math.abs(e.z - z) < r) fn(e, e.t.B * 0.5 + 0.3);
    }
  }

  // Breaker throws a parked car aside: it flies, rolls over and lands on its roof as new cover elsewhere.
  wirf(e, vx, vz, raum) {
    if (!e.box || e.flug) return;
    e.box.aus = true;
    const l = Math.hypot(vx, vz) || 1;
    e.flug = { vx, vz, y: 0, vy: WURF.hoch, rollen: 0, ax: -vz / l, az: vx / l, raum };
  }

  _fliegt(e, t, dt) {
    const f = e.flug;
    f.vy -= 20 * dt; f.y += f.vy * dt; e.x += f.vx * dt; e.z += f.vz * dt;
    f.rollen = Math.min(Math.PI, f.rollen + WURF.rollen * dt);
    if (f.y <= 0 && f.vy < 0) {
      f.y = 0; f.rollen = Math.PI; e.flug = null;
      // half a roll about the horizontal axis a mirrors the heading h: h' = 2 (h·a) a − h
      const hx = Math.cos(e.ry), hz = -Math.sin(e.ry), d = hx * f.ax + hz * f.az;
      e.box = autoKasten(e.x, e.z, t, Math.atan2(-(2 * d * f.az - hz), 2 * d * f.ax - hx));
      f.raum.dazu(e.box);
    }
    _a.set(f.ax, 0, f.az);
    e.m.makeTranslation(0, -t.H / 2, 0).premultiply(_r.makeRotationY(e.ry)).premultiply(_r.makeRotationAxis(_a, f.rollen));
    e.m.premultiply(_r.makeTranslation(e.x, f.y + t.H / 2, e.z));
  }

  // which version an entry shows: 0 none, 1 near (full), 2 far
  _stufe(e, stufe, neu) {
    if (stufe !== e.stufe) {
      for (const s of this.stapel) {
        const g = stufe === 1 ? s.id[e.t.name + 'voll'] : stufe === 2 ? s.id[e.t.name + 'lod'] : undefined;
        if (g === undefined) s.bm.setVisibleAt(e.i, false);
        else { s.bm.setGeometryIdAt(e.i, g); s.bm.setVisibleAt(e.i, true); }
      }
      e.stufe = stufe;
    }
    if (neu && stufe) for (const s of this.stapel) s.bm.setMatrixAt(e.i, e.m);
  }

  schritt(kam, spieler, dt = 1 / 60) {   // kam: the camera (or just a position)
    if (!this.stapel.length) return;
    const V = this.verkehr, nah2 = this.nah * this.nah, weit2 = this.weit * this.weit, kp = kam.isCamera ? kam.position : kam;
    // where the camera looks (flat) and how wide (half the horizontal view + 0.5 rad for a car's own length):
    // clearing the streets, cars out of sight go from 20 m on
    let bx = 0, bz = 0, sicht = 1;
    if (kam.isCamera && V.raeumen) {
      kam.getWorldDirection(_a); const l = Math.hypot(_a.x, _a.z);
      if (l > 0.3) { bx = _a.x / l; bz = _a.z / l; sicht = Math.cos(Math.min(Math.PI, Math.atan(Math.tan(kam.fov * Math.PI / 360) * kam.aspect) + 0.5)); }
    }
    this.kaesten.length = 0;
    let nb = 0;
    for (const e of this.eintraege) {
      const a = e.auto, t = e.t;
      let neu = false;
      if (a) {
        if (a.weg) { this._stufe(e, 0, false); continue; }
        const o = V.ort(a);
        e.x = o.x; e.z = o.z; e.ry = Math.atan2(-o.dz, o.dx);
        e.m.makeRotationY(e.ry).setPosition(o.x, 0, o.z);
        neu = true;
      } else if (e.flug) { this._fliegt(e, t, Math.min(dt, 0.1)); neu = true; }
      // a closed area (the prologue's building site): no parked or passing car inside it
      if (this.sperre && this.sperre(e.x, e.z)) { if (a) a.weg = true; if (e.box) e.box.aus = true; this._stufe(e, 0, false); continue; }
      else if (e.box && e.box.aus && !e.flug) e.box.aus = false;
      const dx = e.x - kp.x, dz = e.z - kp.z, d2 = dx * dx + dz * dz;
      if (a && V.raeumen && (d2 > 40000 || (d2 > 400 && (bx || bz) && dx * bx + dz * bz < sicht * Math.sqrt(d2)))) { a.weg = true; this._stufe(e, 0, false); continue; }   // far or unseen cars just go
      const stufe = d2 > weit2 ? 0 : d2 < nah2 ? 1 : 2;
      this._stufe(e, stufe, neu || e.stufe === 0);
      if (stufe !== 1) continue;
      _m.copy(e.m); _m.decompose(_p, _q, _s); _p.y = 0.03; _s.set(t.L + 1.0, 1, t.B + 0.7);
      this.blob.setMatrixAt(nb++, _m.compose(_p, _q, _s));
      if (a && spieler) {
        const sx = e.x - spieler.x, sz = e.z - spieler.z;
        if (sx * sx + sz * sz < 900) this.kaesten.push(autoKasten(e.x, e.z, t, e.ry));
      }
    }
    this.blob.count = nb; this.blob.instanceMatrix.needsUpdate = true;
  }
}
