// The surveillance cameras in the street (kameras.js): a mast, a swinging head and a lens that shows what HELIOS thinks
// of you: pale blue, yellow at Suspicion, red when wanted, dark when broken.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { KAMERA } from './kameras.js';

const H = KAMERA.hoch;

export class Kamerabild {
  constructor(scene, raum, boden, K) {
    Object.assign(this, { scene, raum, K });
    const g = this.g = new THREE.Group(); g.visible = false; scene.add(g);
    const dunkel = new THREE.MeshStandardMaterial({ color: 0x2a2e3d, roughness: 0.55 }), hell = new THREE.MeshStandardMaterial({ color: 0xd8d6d0, roughness: 0.45 });
    this.licht = [0x9fd8ff, 0xffc22e, 0xff2f45, 0x14161c].map((color) => new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    const mast = mergeGeometries([new THREE.CylinderGeometry(0.07, 0.1, H - 0.2, 8).translate(0, (H - 0.2) / 2, 0), new THREE.CylinderGeometry(0.18, 0.18, 0.12, 8).translate(0, 0.06, 0)]);
    const haus = mergeGeometries([new THREE.BoxGeometry(0.34, 0.3, 0.62).translate(0, 0, -0.1), new THREE.BoxGeometry(0.4, 0.05, 0.72).translate(0, 0.18, -0.14)]);
    const linse = new THREE.CylinderGeometry(0.1, 0.1, 0.06, 12).rotateX(Math.PI / 2).translate(0, 0, -0.43);
    const masten = [];
    for (const c of K.L) {
      c.y = boden(c.x, c.z);
      masten.push(mast.clone().translate(c.x, c.y, c.z));
      const kopf = new THREE.Group(); kopf.position.set(c.x, c.y + H, c.z); kopf.rotation.order = 'YXZ'; kopf.rotation.x = -0.35;
      const gehaeuse = new THREE.Mesh(haus, hell), auge = new THREE.Mesh(linse, this.licht[0]); gehaeuse.castShadow = true; kopf.add(gehaeuse, auge); g.add(kopf);
      // the boxes are switched off outside the free city (the grid of the collision cannot forget one)
      const stamm = { x0: c.x - 0.12, x1: c.x + 0.12, z0: c.z - 0.12, z1: c.z + 0.12, y0: c.y - 0.2, y1: c.y + H - 0.25, art: 'metall', aus: true };
      const ziel = { x0: c.x - 0.35, x1: c.x + 0.35, z0: c.z - 0.35, z1: c.z + 0.35, y0: c.y + H - 0.25, y1: c.y + H + 0.3, art: 'metall', aus: true, wagen: c };   // wagen: what gefecht.js calls a thing you can shoot to bits
      raum.dazu(stamm); raum.dazu(ziel);
      c.bild = { kopf, auge, boxen: [stamm, ziel] };
    }
    const m = new THREE.Mesh(mergeGeometries(masten), dunkel); m.castShadow = m.receiveShadow = true; g.add(m);
  }

  zeig(an) { if (an === this.g.visible) return; this.g.visible = an; for (const c of this.K.L) for (const b of c.bild.boxen) b.aus = !an; }

  schritt(stufe) {
    for (const c of this.K.L) {
      const tot = c.leben <= 0, b = c.bild;
      b.kopf.rotation.y = c.gier; b.kopf.rotation.x = tot ? -1.2 : -0.35;
      b.auge.material = this.licht[tot ? 3 : c.sieht || stufe > 1 ? 2 : stufe ? 1 : 0];
    }
  }
}
