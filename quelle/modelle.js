// Lädt die Blender-Modelle (GLB). Materialnamen "<art>_<rrggbb>" werden zu Art + Eckfarbe; gleiche Arten werden zusammengelegt.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const _c = new THREE.Color();

function vorbereiten(mesh, m4) {
  let g = mesh.geometry.clone();
  if (m4) g.applyMatrix4(m4);
  const name = (mesh.material && mesh.material.name) || 'matt_ff00ff';
  const k = name.lastIndexOf('_');
  const art = k > 0 ? name.slice(0, k) : name, hex = k > 0 ? name.slice(k + 1, k + 7) : 'ffffff';
  _c.set('#' + (/^[0-9a-f]{6}$/i.test(hex) ? hex : 'ffffff'));
  const n = g.attributes.position.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', g.attributes.position);
  out.setAttribute('normal', g.attributes.normal);
  out.setAttribute('uv', g.attributes.uv || new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.setIndex(g.index);
  return { art, geo: out };
}

function legeZusammen(liste) {
  const nachArt = {};
  for (const t of liste) (nachArt[t.art] || (nachArt[t.art] = [])).push(t.geo);
  return Object.keys(nachArt).map((art) => {
    // indexed parts stay indexed: shared corners are computed once by the graphics card
    if (!nachArt[art].every((g) => g.index)) nachArt[art] = nachArt[art].map((g) => (g.index ? g.toNonIndexed() : g));
    const geo = nachArt[art].length > 1 ? mergeGeometries(nachArt[art]) : nachArt[art][0];
    geo.computeBoundingBox(); geo.computeBoundingSphere();
    return { art, geo };
  });
}

// Der Lader zählt gleiche Knotennamen durch ("rumpf_1"); hier gilt der Name aus der Datei.
let KNOTEN = null;
const echterName = (k, a) => (KNOTEN && a && KNOTEN[a.nodes] && KNOTEN[a.nodes].name) || k.name;

function wandle(node, assoc, wurzel) {
  node.updateMatrix();
  const eigen = [], kinder = {};
  const m4 = wurzel ? node.matrix : null;   // die Lage der Wurzel wird eingerechnet, Kinder behalten ihre Lage
  if (node.isMesh) eigen.push(vorbereiten(node, m4));
  for (const k of node.children) {
    const a = assoc.get(k);
    if (a && a.nodes !== undefined) {
      const kind = wandle(k, assoc, false);
      if (m4) { kind.pos.applyMatrix4(m4); kind.quat.premultiply(node.quaternion); }
      kinder[echterName(k, a)] = kind;
    } else if (k.isMesh) eigen.push(vorbereiten(k, m4));
  }
  return { name: node.name, teile: legeZusammen(eigen), kinder, pos: node.position.clone(), quat: node.quaternion.clone() };
}

// Alle Teile samt Kindern zu einer flachen Liste [{ art, geo }] – für Dinge, die sich nicht bewegen.
export function flach(modell) {
  const liste = [];
  const geh = (m, m4) => {
    for (const t of m.teile) { const g = t.geo.clone(); if (m4) g.applyMatrix4(m4); liste.push({ art: t.art, geo: g }); }
    for (const n in m.kinder) {
      const k = m.kinder[n], km = new THREE.Matrix4().compose(k.pos, k.quat, new THREE.Vector3(1, 1, 1));
      geh(k, m4 ? new THREE.Matrix4().multiplyMatrices(m4, km) : km);
    }
  };
  geh(modell, null);
  return legeZusammen(liste);
}

// quelle: Adresse einer GLB-Datei oder ihre Bytes (Uint8Array).
export async function ladeGlb(quelle) {
  const lader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);   // gepackte Modelle (bauen.sh)
  const gltf = typeof quelle === 'string' ? await lader.loadAsync(quelle)
    : await lader.parseAsync(quelle.buffer.slice(quelle.byteOffset, quelle.byteOffset + quelle.byteLength), '');
  const out = {};
  KNOTEN = gltf.parser.json.nodes;
  for (const k of gltf.scene.children) out[k.name] = wandle(k, gltf.parser.associations, true);
  KNOTEN = null;
  return out;
}

// Bewegliches Modell als Object3D-Baum; mat(art) liefert das Material.
export function alsObjekt(modell, mat) {
  const o = new THREE.Group();
  o.name = modell.name;
  for (const t of modell.teile) { const me = new THREE.Mesh(t.geo, mat(t.art)); me.castShadow = true; o.add(me); }
  o.teil = {};
  for (const n in modell.kinder) {
    const k = alsObjekt(modell.kinder[n], mat);
    k.position.copy(modell.kinder[n].pos); k.quaternion.copy(modell.kinder[n].quat);
    o.add(k); o.teil[n] = k;
    for (const u in k.teil) if (!(u in o.teil)) o.teil[u] = k.teil[u];
  }
  return o;
}
