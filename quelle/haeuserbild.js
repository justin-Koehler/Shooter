// Die Häuser von Lichthafen als Blender-Modelle (modelle/haeuser.glb, werkzeuge/blender/haeuser.py).
// Jedes Grundstück bekommt einen Haustyp seines Viertels in passender Größe, gestreckt auf das Grundstück.
// Nahe Zellen zeigen die Modelle (instanziert je Typ und Stoff), ferne die alten Kästen mit Shader-Fenstern.
import * as THREE from 'three';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { hausStoffEins, verbacke } from './hausstoff.js';
import { beimBlick, blickNeu, schattenZahl } from './sicht.js';

// Maße (B quer zur Straße, T tief, H Traufe/Dach) wie TYPEN in haeuser.py. backstein_*/putz_*: H = Traufe der Reihenhäuser
// (Brüstung, Giebel und Schornsteine ragen darüber); die begehbaren *_offen aus haeuser.glb stehen bewusst nicht hier.
export const HAUSTYPEN = {
  backstein_k: [10, 10, 11.8], backstein_g: [16, 15, 11.8], backstein_hoch: [16, 15, 15],
  putz_k: [10, 10, 15], putz_g: [16, 15, 15], putz_hoch_k: [10, 10, 21], putz_hoch_g: [16, 15, 24],
  lichter_k: [10, 10, 18], lichter_g: [16, 15, 22],
  turm_k: [12, 12, 40], turm_g: [18, 16, 45], turm_hoch: [18, 16, 70],
  speicher_k: [10, 12, 8], speicher_g: [16, 14, 10], speicher_hoch: [16, 14, 14],
};
// Varianten (Justin, 10 Dec: Häuser vielfältiger): gleiche Maße wie der Grundtyp, andere Läden, Erker, Balkone, Ziegel,
// Feuertreppen, Kronen und Laderampen. Die Typwahl bleibt beim Grundtyp (Läden, Plakate, Dächer rechnen damit);
// welches Modell ein Grundstück zeigt, entscheidet waehleModell. speicher_pier7 steht genau einmal am Hafen.
export const VARIANTEN = {};
for (const n of Object.keys(HAUSTYPEN)) { VARIANTEN[n] = [n, n + '2']; HAUSTYPEN[n + '2'] = HAUSTYPEN[n]; }
HAUSTYPEN.speicher_pier7 = HAUSTYPEN.speicher_g;
const GRUND = (n) => !/2$|_pier7$/.test(n);
// the row houses' roof slab lies this far above H: the model is scaled so that the slab meets the lot's top (the collision
// box), so robots a Skyhook sets on a roof stand on it, not in it
const DACH = { backstein_k: 0.72, backstein_g: 0.72, backstein_hoch: 0.72, putz_k: 0.72, putz_g: 0.72, putz_hoch_k: 0.72, putz_hoch_g: 0.72 };
const FAMILIE = { florian: 'backstein', linden: 'backstein', nordstadt: 'putz', theater: 'putz', lichter: 'lichter', muenz: 'turm', hafen: 'speicher' };
const PASTELL = ['#e9b98f', '#dcc9a2', '#b8d0c2', '#e4a993', '#c8b7d8', '#f0d89c', '#a8c5da', '#e8c4b2', '#d6dcae'];

// Typ fürs Grundstück: Familie nach Viertel, dann die kleinste Streckung (Höhe zählt doppelt: Geschosse sollen passen)
export function waehleTyp(t) {
  const fam = FAMILIE[t.viertel] || 'putz';
  let best = null, bs = Infinity;
  for (const [n, [B, T, H]] of Object.entries(HAUSTYPEN)) {
    if (!n.startsWith(fam + '_') || !GRUND(n)) continue;
    const s = Math.abs(Math.log(t.w / B)) + Math.abs(Math.log(t.d / T)) + 2 * Math.abs(Math.log((t.y1 - (t.y0 || 0)) / H));
    if (s < bs) { bs = s; best = n; }
  }
  return best;
}

const hash = (t) => { const v = Math.sin(t.cx * 12.9898 + t.cz * 78.233) * 43758.5453; return v - Math.floor(v); };
const hash2 = (t) => { const v = Math.sin(t.cx * 39.3468 + t.cz * 11.135 + 4.1) * 24634.6345; return v - Math.floor(v); };
// the model a lot shows: one of the variants of its type (fixed per lot); modelle: only variants that exist
export function waehleModell(t, modelle) {
  const n = waehleTyp(t);
  if (!n) return null;
  const v = (VARIANTEN[n] || [n]).filter((x) => !modelle || modelle[x]);
  return v.length ? v[Math.floor(hash2(t) * v.length)] : n;
}
// the one lot that carries PIER 7: the big warehouse nearest to the water (largest z), deterministic
export function pierSieben(lose) {
  let best = null;
  for (const t of lose) if (waehleTyp(t) === 'speicher_g' && !t.offen && (!best || t.cz > best.cz || (t.cz === best.cz && t.cx < best.cx))) best = t;
  return best;
}
// Putzfarbe des Hauses (fest je Grundstück): Modell und ferner Kasten tragen dieselbe
export const putzFarbe = (t) => new THREE.Color(t.farbe || PASTELL[Math.floor(hash(t) * PASTELL.length)]);
// Farbe des fernen Kastens: wie die Wand des Modells (Backstein rot, Turm Stein, sonst Putz)
export function fernFarbe(t) {
  const n = waehleTyp(t) || '';
  if (n.startsWith('backstein') || n.startsWith('speicher')) return new THREE.Color('#a8503a').multiplyScalar(0.9 + hash(t) * 0.2);
  if (n.startsWith('turm')) return new THREE.Color('#e6d8bc');
  return putzFarbe(t).multiplyScalar(0.92);
}

export const zellKey = (x, z, zelle) => Math.floor(x / zelle) + ',' + Math.floor(z / zelle);

// distances (m): full model with its own shadow | full model | simplified model up to "nah", then the far boxes
const SCHATTEN_NAH = 55, VOLL = 95;

export class Haeuserbild {
  // lose: Grundstücke [{ cx, cz, w, d, dreh, y0, y1, viertel, farbe }]; modelle: { typ: [{ art, geo }] } (flach());
  // kaesten: { zellKey: Mesh } der fernen Kästen; nah: ab hier (m bis Zellmitte) Modelle statt Kästen
  constructor(welt, lose, modelle, M, { schatten = false, kaesten = {}, zelle = 120, nah = 280 } = {}) {
    this.zelle = zelle; this.nah = nah; this.kaesten = kaesten; this.letzte = null; this.nahe = new Set();
    const stoff = hausStoffEins(M, { hoehe: 16, haus: true });
    const r = ((s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; })(11);
    this.typen = {}; this.lose = [];
    const q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
    const pier = modelle.speicher_pier7 ? pierSieben(lose) : null;
    for (const t of lose) {
      const n0 = waehleTyp(t), n = t.offen && modelle[n0 + '_offen'] ? n0 + '_offen' : t === pier ? 'speicher_pier7' : waehleModell(t, modelle);   // laeden.js: the open shop variant
      if (!n || !modelle[n]) continue;
      const [B, T, H] = HAUSTYPEN[n0], y0 = t.y0 || 0;
      q.setFromAxisAngle(Y, -(t.dreh || 0));
      const m = new THREE.Matrix4().compose(new THREE.Vector3(t.cx, y0, t.cz), q, new THREE.Vector3(t.w / B, (t.y1 - y0) / (H + (DACH[n0] || 0)), t.d / T));
      const kasten = new THREE.Matrix4().compose(new THREE.Vector3(t.cx, (y0 + t.y1) / 2, t.cz), q, new THREE.Vector3(t.w - 0.3, t.y1 - y0, t.d - 0.3));
      const putz = putzFarbe(t), ho = (t.y1 - y0) / 2 + 3;
      const l = { typ: n, zelle: zellKey(t.cx, t.cz, zelle), m, kasten, ton: [putz.r, putz.g, putz.b, 0.85 + r() * 0.25], x: t.cx, y: y0 + ho, z: t.cz, r: Math.hypot(t.w / 2 + 1.5, t.d / 2 + 1.5, ho) };
      (this.typen[n] || (this.typen[n] = { lose: [] })).lose.push(l); this.lose.push(l);
    }
    const netz = (geo, n, name) => {
      const g = new THREE.BufferGeometry(); g.index = geo.index;
      for (const a in geo.attributes) g.setAttribute(a, geo.attributes[a]);
      g.setAttribute('aTon', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4));
      const im = new THREE.InstancedMesh(g, stoff, n);
      im.name = name; im.count = 0; im.frustumCulled = false; im.receiveShadow = true;
      welt.add(im);
      return im;
    };
    for (const [n, T] of Object.entries(this.typen)) {
      const geo = verbacke(modelle[n]);
      T.voll = netz(geo, T.lose.length, 'haus_' + n); T.fern = netz(geo, T.lose.length, 'hausfern_' + n);
      T.voll.castShadow = schatten; schattenZahl(T.voll);
      T.meshes = [T.voll, T.fern];
    }
    this.vereinfacht = MeshoptSimplifier.ready.then(() => {
      for (const T of Object.values(this.typen)) {
        const g = T.fern.geometry, i = einfacher(g);
        if (i) g.setIndex(new THREE.BufferAttribute(i, 1));
      }
    }).catch(() => {});
    // the shadows of all houses that do not cast their own: plain boxes, invisible in the picture itself
    this.schattenKasten = schattenZahl(new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), Math.max(1, this.lose.length)));
    Object.assign(this.schattenKasten, { name: 'haus_schatten', count: 0, castShadow: true, frustumCulled: false });
    welt.add(this.schattenKasten);
    this.eigen = schatten;
    beimBlick((ort, sieht) => this.blick(ort, sieht));
  }

  // Zellen nah/fern umschalten, sobald die Kamera 12 m weiter ist
  schritt(pos) {
    if (this.letzte && Math.hypot(pos.x - this.letzte.x, pos.z - this.letzte.z) < 12) return;
    this.letzte = { x: pos.x, z: pos.z };
    const Z = this.zelle; this.nahe.clear();
    for (const k in this.kaesten) {
      const [i, j] = k.split(',').map(Number);
      const nah = Math.hypot((i + 0.5) * Z - pos.x, (j + 0.5) * Z - pos.z) < this.nah;
      this.kaesten[k].visible = !nah;
      if (nah) this.nahe.add(k);
    }
    blickNeu();
  }

  // fill the instances: first the houses close by (they cast shadows, seen or not), then what is in the picture
  blick(ort, sieht) {
    const sk = this.schattenKasten; let nk = 0;
    for (const T of Object.values(this.typen)) {
      const V = T.voll, F = T.fern, vt = V.geometry.attributes.aTon, ft = F.geometry.attributes.aTon;
      let v = 0, f = 0;
      const setze = (im, ton, l, k) => { l.m.toArray(im.instanceMatrix.array, k * 16); ton.array.set(l.ton, k * 4); };
      const spaeter = [];
      for (const l of T.lose) {
        const d = Math.hypot(l.x - ort.x, l.z - ort.z), da = this.nahe.has(l.zelle);
        if (da && this.eigen && d < SCHATTEN_NAH) { setze(V, vt, l, v++); continue; }
        l.kasten.toArray(sk.instanceMatrix.array, nk++ * 16);
        if (!da || !sieht(l.x, l.y, l.z, l.r)) continue;
        if (d < VOLL) spaeter.push(l); else setze(F, ft, l, f++);
      }
      V.userData.schatten = v;
      for (const l of spaeter) setze(V, vt, l, v++);
      V.count = v; F.count = f;
      for (const im of [V, F]) { im.visible = im.count > 0; im.instanceMatrix.needsUpdate = true; im.geometry.attributes.aTon.needsUpdate = true; }
    }
    sk.userData.schatten = nk; sk.instanceMatrix.needsUpdate = true;
  }

  // Dreiecke, die gerade gezeichnet werden (für Tests und Rauchtest)
  dreiecke() {
    let n = 0;
    for (const T of Object.values(this.typen)) for (const im of T.meshes) n += im.count * im.geometry.index.count / 3;
    return n;
  }
}

// fewer triangles for the distance: bevels, consoles and small loose parts go, the big forms and their colours stay
function einfacher(g) {
  const p = g.attributes.position, n = p.count, attr = new Float32Array(n * 7), no = g.attributes.normal, c = g.attributes.color, a = g.attributes.aStoff;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = p.getX(i); pos[i * 3 + 1] = p.getY(i); pos[i * 3 + 2] = p.getZ(i);
    attr.set([no.getX(i), no.getY(i), no.getZ(i), c.getX(i), c.getY(i), c.getZ(i), a.getX(i) / 10], i * 7);
  }
  const idx = new Uint32Array(g.index.array), ziel = Math.floor(idx.length * 0.22 / 3) * 3;
  const [neu] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, attr, 7, [0.3, 0.3, 0.3, 0.5, 0.5, 0.5, 1], null, ziel, 0.012, ['Prune', 'Permissive']);
  return neu.length >= 36 ? neu : null;
}
