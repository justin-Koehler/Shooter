// Picture of the troop transporter's cannon (anfahrt.js): a turret on the roof that follows the hero, and the red aiming
// line while it loads.
import * as THREE from 'three';

export function turm(scene) {
  const g = new THREE.Group(), dunkel = new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.55, metalness: 0.4 }), weiss = new THREE.MeshStandardMaterial({ color: 0xe6e8ea, roughness: 0.55, metalness: 0.15 });
  const kopf = new THREE.Group(), rohr = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 1.9, 10).rotateX(Math.PI / 2).translate(0, 0, 1.2), dunkel);
  const haube = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 1.1), weiss), auge = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.05).translate(0, 0.04, 0.57), new THREE.MeshBasicMaterial({ color: 0xff2a3a, toneMapped: false }));
  kopf.add(haube, rohr, auge); kopf.position.y = 0.3;
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.18, 14), dunkel), kopf);
  const strahl = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 5).rotateX(Math.PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ color: 0xff2a3a, transparent: true, depthWrite: false, toneMapped: false }));
  strahl.visible = false;
  scene.add(g, strahl);
  return { g, kopf, strahl, weg: () => scene.remove(g, strahl) };
}
// von: muzzle height and place; ziel: what it looks at; laden: 0..1 while it aims, else null
export function richte(t, von, ziel, laden) {
  t.g.position.set(von.x, von.y - 0.3, von.z); t.kopf.lookAt(ziel.x, ziel.y + 1, ziel.z);
  t.strahl.visible = laden !== null; if (laden === null) return;
  t.strahl.position.set(von.x, von.y, von.z); t.strahl.lookAt(ziel.x, ziel.y + 0.9, ziel.z);
  const l = Math.hypot(ziel.x - von.x, ziel.y + 0.9 - von.y, ziel.z - von.z); t.strahl.scale.set(1 + laden * 2, 1 + laden * 2, l); t.strahl.material.opacity = 0.35 + 0.65 * laden;
}
