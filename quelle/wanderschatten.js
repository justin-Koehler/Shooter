// Shadows of everything that moves (people, enemies, cars, rubble). The city's own shadow is drawn once and kept (brooklynlicht.js);
// this is a second, small map around the player with only the moving things in it. comic.js multiplies both. It uses three's own
// shadow drawing, but with a sun that is not part of the scene: no material has to be compiled again.
// What moves: every child of the scene except the city; inside the city every object with userData.wandert = true.
import * as THREE from 'three';
import { WANDER } from './comic.js';

const HALB = 26;   // metres around the point in front of the player
export class Wanderschatten {
  constructor(welt) {
    this.welt = welt; this.sonne = new THREE.DirectionalLight(); const s = this.sonne.shadow; this.sonne.castShadow = true;
    s.camera.left = s.camera.bottom = -HALB; s.camera.right = s.camera.top = HALB; s.camera.near = 1; s.camera.far = 160; s.camera.updateProjectionMatrix();
    this.liste = new THREE.Object3D(); this.klein = new THREE.WebGLRenderTarget(1, 1); this.drin = null;
    // three can only draw a shadow map while it draws a picture: an empty one, one point large
    this.leer = new THREE.Scene(); const h = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial()); h.frustumCulled = false; this.leer.add(h);
    h.onBeforeRender = (r) => { const m = r.shadowMap, a = m.autoUpdate; m.autoUpdate = true; m.render([this.sonne], this.liste, this.kamera); m.autoUpdate = a; };
  }
  aus() { WANDER.w = 0; }
  schritt(himmel, r, scene, kamera, stufe) {
    if (stufe !== 'hoch' && stufe !== 'mittel') { this.aus(); return; }
    if (!this.drin) { this.drin = []; this.welt.traverse((o) => { if (o.userData.wandert) this.drin.push(o); }); }
    const l = this.liste.children; l.length = 0;
    for (const o of scene.children) if (o.visible && o !== this.welt && !o.isLight && !o.userData.stehtFest) l.push(o);
    if (this.welt.visible) for (const o of this.drin) { let da = o.visible; o.traverseAncestors((p) => { da = da && p.visible; }); if (da) l.push(o); }
    if (!l.length || himmel.dir.y < 0.05) { this.aus(); return; }
    const s = this.sonne, sh = s.shadow, n = stufe === 'hoch' ? 2048 : 1024, k = _v.setFromMatrixPosition(kamera.matrixWorld);
    if (!sh.map) { WANDER.karte.dispose(); sh.map = new THREE.WebGLRenderTarget(n, n); sh.map.depthTexture = WANDER.karte; WANDER.karte.image.width = WANDER.karte.image.height = n; WANDER.karte.needsUpdate = true; }
    sh.mapSize.set(n, n);
    // the map stands on whole steps of its own grid, else edges would crawl while walking
    kamera.getWorldDirection(_r); const z = s.target.position.set(k.x + _r.x * HALB * 0.7, k.y, k.z + _r.z * HALB * 0.7), t = 2 * HALB / n;
    _s.set(0, 1, 0).cross(himmel.dir).normalize(); _h.crossVectors(himmel.dir, _s);
    for (const a of [_s, _h]) { const w = z.dot(a); z.addScaledVector(a, Math.round(w / t) * t - w); }
    s.position.copy(z).addScaledVector(himmel.dir, 90); s.updateMatrixWorld(); s.target.updateMatrixWorld();
    const ziel = r.getRenderTarget(); r.setRenderTarget(this.klein); this.kamera = kamera; r.render(this.leer, kamera); r.setRenderTarget(ziel);
    sh.matrix.toArray(WANDER.matrix.elements); WANDER.w = 1; WANDER.schritt = 1 / n;
  }
}
const _v = new THREE.Vector3(), _r = new THREE.Vector3(), _s = new THREE.Vector3(), _h = new THREE.Vector3();
