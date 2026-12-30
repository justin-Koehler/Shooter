// Gleiche Körperteile vieler Figuren in einem Zeichenaufruf (doku/leistung.md, Abschnitt 4). Ein Roboter besteht aus zehn bis
// zwanzig einzelnen Teilen; dreißig davon waren über 500 Aufrufe. Die Figuren bleiben, wie sie sind (Gelenke, Trefferblitz durch
// Materialtausch, abgerissene Teile): Dieser Stapel liest in jedem Bild ihre fertigen Lagen und zeichnet Gleiches gemeinsam.
import * as THREE from 'three';
import { zwilling } from './stoffzwilling.js';

const _k = new THREE.Sphere(), _f = new THREE.Frustum(), _p = new THREE.Matrix4();
const stapelbar = (m) => m.isMeshStandardMaterial || m.isMeshBasicMaterial || m.isMeshLambertMaterial;

export class Gliederstapel {
  constructor(scene, gruppe) { this.scene = scene; this.gruppe = gruppe; this.stapel = new Map(); this.teile = 0; }
  // nach scene.updateMatrixWorld(), vor dem Zeichnen
  schritt(kamera, alle = false) {
    _f.setFromProjectionMatrix(_p.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse));
    for (const s of this.stapel.values()) s.n = 0;
    this.teile = 0;
    for (const o of this.gruppe.children) {
      if (!o.visible) continue;
      // großzügig: auch wer knapp hinter der Kamera steht, wirft noch seinen Schatten ins Bild
      _k.center.setFromMatrixPosition(o.matrixWorld); _k.radius = 9;
      this._geh(o, alle || _f.intersectsSphere(_k));
    }
    for (const s of this.stapel.values()) {
      s.netz.count = s.n; s.netz.visible = s.n > 0;
      if (s.n) { s.netz.instanceMatrix.clearUpdateRanges(); s.netz.instanceMatrix.addUpdateRange(0, s.n * 16); s.netz.instanceMatrix.needsUpdate = true; s.leer = 0; }
      else if (++s.leer > 1800) { this.scene.remove(s.netz); s.netz.dispose(); this.stapel.delete(s.key); }
    }
  }
  _geh(o, da) {
    if (!o.visible) return;
    if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh) {
      const m = o.material;
      if (!Array.isArray(m) && stapelbar(m) && !m.transparent && o.renderOrder === 0) {
        o.layers.mask = 0;   // zeichnet jetzt der Stapel
        if (da && m.visible) this._dazu(o, m);
      } else if (o.layers.mask === 0) o.layers.mask = 1;
    }
    const c = o.children; for (let i = 0; i < c.length; i++) this._geh(c[i], da);
  }
  _dazu(o, m) {
    const key = (o.geometry.id * 65536 + m.id) * 2 + (o.castShadow ? 1 : 0);
    let s = this.stapel.get(key);
    if (!s || s.n >= s.platz) s = this._neu(key, o, m, s);
    o.matrixWorld.toArray(s.netz.instanceMatrix.array, s.n++ * 16); this.teile++;
  }
  _neu(key, o, m, alt) {
    const platz = alt ? alt.platz * 2 : 8, netz = new THREE.InstancedMesh(o.geometry, zwilling(m), platz);
    netz.instanceMatrix.setUsage(THREE.DynamicDrawUsage); netz.frustumCulled = false; netz.castShadow = o.castShadow; netz.receiveShadow = o.receiveShadow; netz.name = 'stapel_' + (o.name || (o.parent && o.parent.name) || '');
    netz.matrixAutoUpdate = false;
    if (alt) { netz.instanceMatrix.array.set(alt.netz.instanceMatrix.array); this.scene.remove(alt.netz); alt.netz.dispose(); }
    this.scene.add(netz); const s = { key, netz, platz, n: alt ? alt.n : 0, leer: 0 }; this.stapel.set(key, s); return s;
  }
}
