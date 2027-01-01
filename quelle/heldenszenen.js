// What a hero does when you meet him (scene names in heldenalltag.js). Pure decoration: no ability, no rules.
// Each scene: ({ o, y, prop, kranich }) → lauf(t), called after the figure's own animation of that picture.
// o: figure (Funke: rigid parts in o.teil; Ori and Chalk: o.leben with bones), prop(obj): add something, placed relative to his feet and facing.
import * as THREE from 'three';
import { mimikVon } from './modelle.js';

const ein = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const netz = (geo, farbe, rau = 0.8) => new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: farbe, roughness: rau, side: THREE.DoubleSide }));
const V = new THREE.Vector3(), F = new THREE.Vector3(), N = new THREE.Vector3();
const hand = (o, s, x, y, z, w = 1) => { o.updateMatrixWorld(true); o.leben.greif(s, V.set(x, y, z), F.set(0, 0.1, 1), N.set(0, -1, 0.2), w); };
const beuge = (o, h, knie) => { o.teil.rumpf.position.y -= h; for (const s of ['l', 'r']) { o.leben._dreh('bein_' + s, -knie[s][0]); o.leben._dreh('schenkel_' + s, knie[s][1]); o.leben._dreh('fuss_' + s, knie[s][0] - knie[s][1]); } };

// the fist of a rigid arm: the middle of what hangs lowest in its rest pose
function tiefste(arm) {
  arm.updateMatrixWorld(true); const zu = arm.matrixWorld.clone().invert(), box = new THREE.Box3();
  arm.traverse((m) => { if (m.isMesh) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox.clone().applyMatrix4(zu.clone().multiply(m.matrixWorld))); } });
  return box.isEmpty() ? new THREE.Vector3(0, -0.6, 0) : new THREE.Vector3((box.min.x + box.max.x) / 2, box.min.y + 0.07, (box.min.z + box.max.z) / 2);
}

export const SZENEN = {
  // Funke: a mug from the station, a sip every few seconds
  kaffee({ o, prop }) {
    const T = o.teil, faust = tiefste(T.arm_r), becher = new THREE.Group(), b = netz(new THREE.CylinderGeometry(0.055, 0.048, 0.12, 16), '#d8432f', 0.4), henkel = netz(new THREE.TorusGeometry(0.035, 0.01, 6, 12), '#d8432f', 0.4); henkel.position.x = 0.06; becher.add(b, henkel); prop(becher);
    const G = mimikVon(o)?.ruhe(); let trank = false;
    return (t) => { const s = ein(Math.sin(t * 1.4) * 2 - 0.8); if (trank && s < 0.3) G?.zeige('freude', 0.45, 1.6); trank = s > 0.7; T.arm_r.rotation.set(-1.15 - s * 0.55, 0, 0.12 + s * 0.28); T.arm_l.rotation.x = -0.1; T.kopf.rotation.x = -0.12 * s; o.updateMatrixWorld(true); const h = T.arm_r.localToWorld(V.copy(faust)); h.y += 0.11; becher.position.copy(becher.parent.worldToLocal(h)); };
  },
  // Funke: push-ups
  training({ o, y }) {
    const T = o.teil, g = o.rotation.y, x = o.position.x, z = o.position.z; mimikVon(o)?.ruhe().zeige('entschlossen');
    return (t) => { const tief = 0.5 - 0.5 * Math.cos(t * 3.4), w = 1.12 + 0.24 * tief; o.rotation.set(w, g, 0, 'YXZ'); o.position.set(x - Math.sin(g) * 0.9, y + 0.06, z - Math.cos(g) * 0.9); T.arm_l.rotation.x = T.arm_r.rotation.x = -w + 0.45 * tief; T.kopf.rotation.x = -0.6; };
  },
  // Funke: rolls up a hose
  schlauch({ o, prop }) {
    const T = o.teil, rolle = new THREE.Group(), ring = netz(new THREE.TorusGeometry(0.16, 0.055, 10, 24), '#b98a45'), kupplung = netz(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 12), '#d6a23c', 0.35), bahn = netz(new THREE.BoxGeometry(0.11, 0.03, 2.2), '#b98a45');
    rolle.add(ring); ring.rotation.y = Math.PI / 2; rolle.position.set(0, 0.22, 0.55); bahn.position.set(0, 0.015, 1.65); kupplung.position.set(0, 0.06, 2.75); kupplung.rotation.x = Math.PI / 2; prop(rolle); prop(bahn); prop(kupplung); mimikVon(o)?.ruhe().zeige('entschlossen', 0.5);
    return (t) => { const p = ein(t / 4.5), r = 1 + p * 1.1; ring.scale.set(r, r, 1.6); ring.rotation.z = -t * 3; rolle.position.y = 0.055 + 0.17 * r; T.rumpf.rotation.x = 0.75; T.kopf.rotation.x = -0.3; T.arm_l.rotation.x = -1.35 + Math.sin(t * 6) * 0.18; T.arm_r.rotation.x = -1.35 - Math.sin(t * 6) * 0.18; };
  },
  // Ori: sits and folds; each finished crane takes off
  falten({ o, prop, kranich }) {
    const blatt = netz(new THREE.PlaneGeometry(0.22, 0.22), '#f5e9d3'), k = kranich('#f5e9d3'); blatt.rotation.x = -1.2; prop(blatt); prop(k); const G = mimikVon(o)?.ruhe(); let flog = false;
    return (t) => { const p = (t % 3.2) / 3.2; if (p > 0.55 && !flog) G?.zeige('freude', 0.7, 1.3); flog = p > 0.55; beuge(o, 0.72, { l: [1.75, 2.1], r: [1.5, 2.0] }); o.leben._dreh('brust', 0.18); o.leben._dreh('kopf', 0.25); const a = Math.sin(t * 9) * 0.03;
      hand(o, 'l', 0.09 + a, 0.62, 0.42); hand(o, 'r', -0.09 + a, 0.62, 0.42);
      blatt.visible = p < 0.55; blatt.position.set(0, 0.66, 0.46); blatt.scale.set(1 - p, 1 - p * 0.6, 1); blatt.rotation.z = Math.floor(p * 8) * 0.785;
      k.visible = !blatt.visible; const f = ein((p - 0.55) / 0.45); k.position.set(f * 0.8, 0.68 + f * 1.7, 0.46 + f * 0.9); k.rotation.y = f * 2; k.rotation.z = Math.sin(t * 14) * 0.35 * f; k.scale.setScalar(0.55 + f * 0.25); };
  },
  // Ori: a paper kite on a long string
  drache({ o, prop }) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.42, 0, -0.28, 0.1, 0, 0, 0.1, 0.05, 0, 0.42, 0, 0, 0.1, 0.05, 0.28, 0.1, 0, -0.28, 0.1, 0, 0, -0.34, 0, 0, 0.1, 0.05, 0, 0.1, 0.05, 0, -0.34, 0, 0.28, 0.1, 0], 3)); g.computeVertexNormals();
    const kite = netz(g, '#d8432f'), schnur = netz(new THREE.CylinderGeometry(0.004, 0.004, 1, 4), '#f5e9d3'), fahne = Array.from({ length: 5 }, () => netz(new THREE.PlaneGeometry(0.11, 0.07), '#ffbc48')); prop(kite); prop(schnur); fahne.forEach(prop);
    const von = new THREE.Vector3(-0.2, 1.45, 0.4), bis = new THREE.Vector3(), hoch = new THREE.Vector3(0, 1, 0); mimikVon(o)?.ruhe().zeige('schmunzeln', 0.7);
    return (t) => { bis.set(-1.25 + Math.sin(t * 1.1) * 0.35, 2.55 + Math.sin(t * 1.9) * 0.2 * ein(t), 0.5 + Math.cos(t * 0.8) * 0.2);
      hand(o, 'r', von.x, von.y + Math.sin(t * 1.9) * 0.05, von.z); o.leben._dreh('kopf', -0.28, -0.45);
      kite.position.copy(bis); kite.rotation.z = 0.35 + Math.sin(t * 2.3) * 0.15; schnur.position.lerpVectors(von, bis, 0.5); schnur.scale.y = von.distanceTo(bis); schnur.quaternion.setFromUnitVectors(hoch, V.subVectors(bis, von).normalize());
      fahne.forEach((f, i) => { f.position.set(bis.x + Math.sin(t * 6 - i) * 0.07 + i * 0.05, bis.y - 0.45 - i * 0.15, bis.z); f.rotation.z = Math.sin(t * 5 - i) * 0.5; }); };
  },
  // Chalk: crouches and sprays her crown on the ground
  boden({ o, prop }) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const k = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const bild = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2 })); bild.rotation.set(-Math.PI / 2, 0, Math.PI); bild.position.set(0, 0.03, 0.95); prop(bild);
    const P = [[50, 180], [40, 70], [95, 125], [128, 45], [161, 125], [216, 70], [206, 180], [50, 180], [58, 212], [198, 212]]; let n = 0; mimikVon(o)?.ruhe().zeige('entschlossen', 0.8);
    return (t) => { const bis = Math.min(1, t / 3.8) * (P.length - 1);
      for (; n < bis * 12 | 0; n++) { const i = Math.min(P.length - 2, n / 12 | 0), f = n / 12 - i, a = P[i], b = P[i + 1]; if (i === 7) continue; k.fillStyle = '#e048ac'; k.beginPath(); k.arc(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 8, 0, 7); k.fill(); tex.needsUpdate = true; }
      beuge(o, 0.5, { l: [1.5, 1.9], r: [0.35, 2.0] }); o.leben._dreh('bauch', 0.35); o.leben._dreh('brust', 0.25); o.leben._dreh('kopf', 0.15);
      const w = t * 5; hand(o, 'r', -0.12 + Math.cos(w) * 0.18, 0.42, 0.55 + Math.sin(w) * 0.1); };
  },
  // Chalk: shakes the can, throws it up, catches it (her own idle animation, Offenbild switches it on)
  dose({ o }) { if (o.leben) o.leben.naechster = 0.4; return () => {}; },
};
