// Lädt die Blender-Modelle (GLB). Materialnamen "<art>_<rrggbb>" werden zu Art + Eckfarbe; gleiche Arten werden zusammengelegt.
import { meisterStoff } from './comic.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clone as klone } from 'three/addons/utils/SkeletonUtils.js';
import { OriFigur } from './orifigur.js';
import { ChalkFigur } from './chalkleben.js';
import { kopfStoff, Kopfleben } from './heldenkopf.js';

const _c = new THREE.Color();
// gepackte Modelle haben Normalen als 8-Bit-Zahlen: hier wieder Kommazahlen, damit sich alles zusammenlegen lässt
function alsFloat(a) {
  if (!a || (a.array instanceof Float32Array && !a.isInterleavedBufferAttribute)) return a;
  const n = a.itemSize, out = new Float32Array(a.count * n);
  for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) out[i * n + k] = a.getComponent(i, k);
  return new THREE.BufferAttribute(out, n);
}

function vorbereiten(mesh, m4) {
  const g = mesh.geometry.clone();
  for (const k of ['position', 'normal', 'uv', 'color']) if (g.attributes[k]) g.setAttribute(k, alsFloat(g.attributes[k]));
  if (m4) g.applyMatrix4(m4);
  const name = (mesh.material && mesh.material.name) || 'matt_ff00ff';
  const k = name.lastIndexOf('_');
  const art = k > 0 ? name.slice(0, k) : name, hex = k > 0 ? name.slice(k + 1, k + 7) : 'ffffff';
  _c.set('#' + (/^[0-9a-f]{6}$/i.test(hex) ? hex : 'ffffff'));
  const n = g.attributes.position.count, col = new Float32Array(n * 3);
  // Bemalte Modelle: Eckfarbe = eingebackene Schatten; bei Gewehr und Axt (waffe_form.py) ist es überall 1
  const F = g.attributes.color, kante = F && F.itemSize === 4 ? new Float32Array(n) : null;
  for (let i = 0; i < n; i++) { col[i * 3] = _c.r * (F ? F.getX(i) : 1); col[i * 3 + 1] = _c.g * (F ? F.getY(i) : 1); col[i * 3 + 2] = _c.b * (F ? F.getZ(i) : 1); if (kante) kante[i] = F.getW(i); }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', g.attributes.position);
  out.setAttribute('normal', g.attributes.normal);
  out.setAttribute('uv', g.attributes.uv || new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (kante) out.setAttribute('aKante', new THREE.BufferAttribute(kante, 1));
  // Formen (Shape Keys, z. B. Oris Hand): als Abweichung von der Grundform
  const mo = g.morphAttributes; if (mo.position) { out.morphTargetsRelative = true; for (const k of ['position', 'normal']) if (mo[k]) out.morphAttributes[k] = mo[k].map((a) => { const f = alsFloat(a); if (m4 && k === 'position') f.applyMatrix4(new THREE.Matrix4().extractRotation(m4).scale(new THREE.Vector3().setFromMatrixScale(m4))); return f; }); }
  out.setIndex(g.index);
  const bild = (mesh.material && mesh.material.map) || null; if (bild && mesh.material.normalMap) bild.userData.relief = mesh.material;   // Normal Map zum Blatt
  return { art, geo: out, bild };   // bild: painted sheet (Funke), else null
}

function legeZusammen(liste) {
  const nachArt = {}, bilder = {};
  for (const t of liste) if (t.bild) bilder[t.art] = t.bild;
  for (const t of liste) (nachArt[t.art] || (nachArt[t.art] = [])).push(t.geo.index ? t.geo.toNonIndexed() : t.geo);
  return Object.keys(nachArt).map((art) => {
    const geo = nachArt[art].length > 1 ? mergeGeometries(nachArt[art]) : nachArt[art][0];
    geo.computeBoundingBox(); geo.computeBoundingSphere();
    return { art, geo, bild: bilder[art] || null };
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
    // gltfpack hängt geteilte Netze als namenlose Knoten ohne eigene Lage an: sie gehören zum Teil selbst
    if (a && a.nodes !== undefined && KNOTEN && KNOTEN[a.nodes] && KNOTEN[a.nodes].name === undefined) {
      k.traverse((x) => { if (x.isMesh) eigen.push(vorbereiten(x, m4)); });
      continue;
    }
    if (a && a.nodes !== undefined) {
      const kind = wandle(k, assoc, false);
      if (m4) { kind.pos.applyMatrix4(m4); kind.quat.premultiply(node.quaternion); }
      kinder[echterName(k, a)] = kind;
    } else if (k.isMesh) eigen.push(vorbereiten(k, m4));
  }
  return { name: node.name, teile: legeZusammen(eigen), kinder, extras: node.userData, pos: node.position.clone(), quat: node.quaternion.clone() };
}

// Alle Teile samt Kindern zu einer flachen Liste [{ art, geo }] – für Dinge, die sich nicht bewegen.
export function flach(modell) {
  const liste = [];
  const geh = (m, m4) => {
    for (const t of m.teile) { const g = t.geo.clone(); if (m4) g.applyMatrix4(m4); liste.push({ art: t.art, geo: g, bild: t.bild }); }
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
  if (typeof document === 'undefined') lader.register(() => ({ name: 'OHNE_BILD', loadTexture: () => Promise.resolve(null) }));   // Tests in Node: ohne Bilder
  const gltf = typeof quelle === 'string' ? await lader.loadAsync(quelle)
    : await lader.parseAsync(quelle.buffer.slice(quelle.byteOffset, quelle.byteOffset + quelle.byteLength), '');
  const out = {};
  let haut = false; gltf.scene.traverse((o) => { haut = haut || !!o.isSkinnedMesh; });
  if (haut) { const m = skelettModell(gltf); return { [m.name]: m }; }
  KNOTEN = gltf.parser.json.nodes;
  for (const k of gltf.scene.children) out[k.name] = wandle(k, gltf.parser.associations, true);
  KNOTEN = null;
  return out;
}

// Modell mit gemalten Texturen: die Teile bleiben, wie sie in der Datei stehen, samt Material { name: Mesh }.
export async function ladeBemalt(adresse) {
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(adresse);
  return Object.fromEntries([...gltf.scene.children].map((o) => [o.name, o]));
}

// Bemalte Teile: das Material der Art, dazu das Texturblatt (je Material und Bild nur einmal).
function mitBild(m, bild) {
  if (!bild) return m;
  const alle = m.userData.bemalt || (m.userData.bemalt = new Map());
  if (!alle.has(bild)) {
    const n = new m.constructor();   // ohne clone(): userData enthält die Karte selbst
    const u = m.userData; m.userData = {}; n.copy(m); m.userData = u;
    n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey;
    bild.anisotropy = 4; n.map = bild; const r = bild.userData.relief; if (r) { n.normalMap = r.normalMap; n.normalScale = r.normalScale.clone(); } alle.set(bild, n);
  }
  return alle.get(bild);
}

// Figuren mit Skelett (werkzeuge/blender/held_skelett.py): ein Netz, ein Material mit Bildern (Farbe, Relief, Rauheit), Knochen statt
// Teile (o.teil[name]), dazu die leichte Stufe "fern". Jede Figur bekommt ihr eigenes Skelett. LEBEN: wer die Knochen bewegt.
const GEMALT = new Set(['held_chalk', 'held_ori']);   // Figuren mit gemaltem Gesicht (doku/art/gemalter-stil.md)
const LEBEN = { held_ori: OriFigur, held_chalk: ChalkFigur }, WEIT = 9, _o = new THREE.Vector3(), _k = new THREE.Vector3();
let LEICHT = false; export const leichteFiguren = (ja) => { LEICHT = ja; }, istLeicht = () => LEICHT;   // schwache PCs: immer das leichte Netz
// The heads change to their far stage at WEIT; on weak PCs already at KOPFNAH, closer than that the face is the real one, feelings and all.
const KOPFNAH = 3.5, abstand = (o, kam) => _o.setFromMatrixPosition(o.matrixWorld).distanceTo(_k.setFromMatrixPosition(kam.matrixWorld)) * Math.tan(kam.fov * Math.PI / 360) / 0.7;   // metres as seen at the usual field of view
const kopfWeit = (d, war) => d > (LEICHT ? KOPFNAH : WEIT) * (war ? 0.92 : 1);   // a little slack, so it never flickers at the border
function skelettModell(gltf) {
  const wurzel = gltf.scene.children.find((k) => { let b = false; k.traverse((o) => { b = b || o.isBone; }); return b; }), name = wurzel.name;
  gltf.scene.traverse((o) => { if (o.isSkinnedMesh) { o.userData.fern = /fern$/.test(o.name) || !!(o.parent && /fern$/.test(o.parent.name)); o.geometry.computeBoundingBox(); } });
  return { name, teile: [], kinder: {}, haut: gltf.scene };
}
const mitKarten = (m, q, gemalt) => {   // das Material der Art mit den Bildern der Figur; einfache Stoffe (schwache PCs) nehmen nur die Farbe
  const alle = m.userData.karten || (m.userData.karten = new Map());
  if (!alle.has(q)) {
    const n = new m.constructor(), u = m.userData; m.userData = {}; n.copy(m); m.userData = u; n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey; if (m.defines) n.defines = { ...m.defines };   // copy() wirft die Comic-Schalter weg
    if (gemalt) n.defines = { ...n.defines, COMIC_GEMALT: 1 };   // gemalte Figur: keine Punkte in den Schatten
   
    n.vertexColors = false; n.side = THREE.DoubleSide; n.shadowSide = THREE.FrontSide; n.map = q.map; if (q.map) q.map.anisotropy = 4;
    if (n.isMeshStandardMaterial) { n.normalMap = q.normalMap; n.roughnessMap = n.metalnessMap = q.roughnessMap; n.aoMap = q.aoMap; n.roughness = q.roughnessMap ? 1 : q.roughness; n.metalness = q.metalnessMap ? 1 : q.metalness; }
    alle.set(q, n);
  }
  return alle.get(q);
};
function mitSkelett(modell, mat) {
  const o = new THREE.Group(), k = klone(modell.haut), netze = []; o.name = modell.name; o.teil = {}; o.add(k);
  k.traverse((x) => { if (x.isBone) o.teil[x.name] = x; if (x.isSkinnedMesh) netze.push(x); });
  // one of the new painted heads (heldenkopf.js): own materials; its eyes stay in both stages and hang on the bone of the head
  const kn = netze.find((x) => x.userData.kopf), K = kn && kn.userData.kopf; let augen = null;
  if (K) {
    o.updateMatrixWorld(true); const s = kn.skeleton, [x, y, z, ...q] = K.lage, kopf = o.teil.kopf, L = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(...q), new THREE.Vector3(1, 1, 1));
    const innen = L.clone().invert().multiply(s.bones[0].matrixWorld).multiply(s.boneInverses[0]).multiply(kn.bindMatrix);   // mesh numbers (packed: 16 bit) -> figure at rest -> head
    for (const n of netze) { const art = /^(haut|haar|auge)_/.exec(n.material.name)?.[1]; if (!art) continue; const m0 = mat(art), b = n.material.map; if (b) b.userData.relief = n.material; n.material = kopfStoff(meisterStoff(mitBild(m0, b), art, { ...m0.defines, COMIC_GEMALT: 1 }), art, K, innen); n.castShadow = n.receiveShadow = true; n.frustumCulled = false; n.userData.art = art; if (art === 'auge') augen = n; }
    o.kopfleben = new Kopfleben(K, kn, augen); kn.onBeforeRender = () => {}; const raum = new THREE.Matrix4(), ruhe = kopf.matrixWorld.clone().invert().multiply(L);
    augen.onBeforeRender = (a, b, kamera) => o.kopfleben.bild(kamera, raum.multiplyMatrices(kopf.matrixWorld, ruhe));
  }
  for (const x of netze) if (!/^(haut|haar|auge)$/.test(x.userData.art)) { x.material = mitKarten(mat('bild'), x.material, GEMALT.has(modell.name)); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; x.userData.art = 'bild'; }
  const nah = netze.filter((x) => !x.userData.fern && x !== augen), fern = netze.filter((x) => x.userData.fern); o.nah = nah; o.fern = fern;
  // weit weg oder auf schwachen PCs das leichte Netz; d = Abstand
  const amKopf = (x) => x.userData.art === 'haut' || x.userData.art === 'haar', stufe = (d) => { const f = fern.length > 0 && (LEICHT || d > WEIT), k = fern.length > 0 && kopfWeit(d, o.kopffern); o.kopffern = k; for (const x of nah) x.visible = !(amKopf(x) ? k : f); for (const x of fern) x.visible = amKopf(x) ? k : f; };
  const pruefe = (r, s, kam) => { if (kam.isPerspectiveCamera) stufe(abstand(o, kam)); }; for (const x of netze) { const vor = x === augen && x.onBeforeRender; x.onBeforeRender = vor ? (...a) => { vor(...a); pruefe(...a); } : pruefe; } stufe(0);
  const L = LEBEN[modell.name]; if (L) o.leben = new L(o);
  return o;
}

// Bewegliches Modell als Object3D-Baum; mat(art) liefert das Material.
// Figuren mit dem Charaktershader (comic.js). Funke zuerst (Justin, 30.12.), die anderen folgen mit ihren neuen Texturen.
const MEISTER = new Set(['held_funke']);
export function alsObjekt(modell, mat, meister = MEISTER.has(modell.name), kopf = null) {
  if (modell.haut) return mitSkelett(modell, mat);
  if (modell.baue) return modell.baue();   // Figur aus Code mit eigenem Skelett (ballastfigur.js)
  const o = new THREE.Group();
  o.name = modell.name;
  const K = modell.extras?.kopf || kopf;   // one of the new painted heads (heldenkopf.js)
  for (const t of modell.teile) { const m0 = mat(t.art), m1 = mitBild(m0, t.bild), m2 = meister ? meisterStoff(m1, t.art, modell.name === 'offen' || modell.name === 'schopf' || K || modell.gemalt ? { ...m0.defines, COMIC_GEMALT: 1 } : m0.defines) : m1, me = new THREE.Mesh(t.geo, K ? kopfStoff(m2, t.art, K) : m2); me.castShadow = true; me.userData.art = t.art; o.add(me); }
  o.teil = {};
  for (const n in modell.kinder) {
    const k = alsObjekt(modell.kinder[n], mat, meister, K);
    k.position.copy(modell.kinder[n].pos); k.quaternion.copy(modell.kinder[n].quat);
    o.add(k); o.teil[n] = k;
    for (const u in k.teil) if (!(u in o.teil)) o.teil[u] = k.teil[u];
  }
  if (modell.extras?.kopf) { o.kopfleben = new Kopfleben(K, o.children.find((m) => m.userData.art === 'haut'), o.teil.augapfel?.children[0]); if (o.teil.kopffern) kopfstufen(o); }
  gesicht(o, false);
  return o;
}
// Funke's head, a part of its own: near and far stage (werkzeuge/blender/kopf_fern.py). Far hair hangs on the near one, so helmet and mask hide both
function kopfstufen(o) {
  const L = o.kopfleben, T = o.teil, netze = (g) => g.children.filter((m) => m.isMesh), nah = [L.haut, ...netze(T.schopf)], fern = [...netze(T.kopffern), ...netze(T.schopffern)]; L.fernhaut = fern[0];
  const stufe = (d) => { const f = o.kopffern = kopfWeit(d, o.kopffern); for (const x of nah) x.visible = !f; for (const x of fern) x.visible = f; };
  for (const x of [L.haut, L.fernhaut]) { x.frustumCulled = false; x.onBeforeRender = (r, s, kam) => { L.bild(kam, L.haut.matrixWorld); if (kam.isPerspectiveCamera) stufe(abstand(o, kam)); }; } stufe(0);
}
// the face of a figure (mimik.js): mimikVon(o)?.zeige('freude', 1, 2), .rede(3); undefined for figures without one
export const mimikVon = (o) => o && (o.teil?.offen?.kopfleben || o.kopfleben)?.mimik;
// Funke: "offen" (bemaltes Gesicht) ist immer da; "einsatz" (Helm und Maske) und "schopf" (Deckhaar) wechseln sich ab
export function gesicht(o, offen) { const T = o && o.teil; if (T && T.offen && T.einsatz) { T.offen.visible = true; T.einsatz.visible = !offen; if (T.schopf) T.schopf.visible = !!offen; T.offen.kopfleben?.glatt(!offen); } return o; }
