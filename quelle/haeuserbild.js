// Die Häuser von Lichthafen als Blender-Modelle (modelle/haeuser.glb, werkzeuge/blender/haeuser.py).
// Jedes Grundstück bekommt einen Haustyp seines Viertels in passender Größe, gestreckt auf das Grundstück.
// Nahe Zellen zeigen die Modelle (instanziert je Typ und Stoff), ferne die alten Kästen mit Shader-Fenstern.
import * as THREE from 'three';
import { hausStoffe } from './hausstoff.js';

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
const WAND = new Set(['putz', 'ziegel', 'stein', 'dach']);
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

const BLICK = new THREE.Frustum(), _pm = new THREE.Matrix4(), _vm = new THREE.Matrix4();

export const zellKey = (x, z, zelle) => Math.floor(x / zelle) + ',' + Math.floor(z / zelle);

export class Haeuserbild {
  // lose: Grundstücke [{ cx, cz, w, d, dreh, y0, y1, viertel, farbe }]; modelle: { typ: [{ art, geo }] } (flach());
  // kaesten: { zellKey: Mesh } der fernen Kästen; nah: ab hier (m bis Zellmitte) Modelle statt Kästen
  constructor(welt, lose, modelle, M, { schatten = false, kaesten = {}, zelle = 120, nah = 250 } = {}) {
    this.zelle = zelle; this.nah = nah; this.kaesten = kaesten; this.letzte = null;
    const stoff = hausStoffe(M, { hoehe: 16 });
    const r = ((s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; })(11);
    this.typen = {};
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
    const pier = modelle.speicher_pier7 ? pierSieben(lose) : null;
    for (const t of lose) {
      const n0 = waehleTyp(t), n = t.offen && modelle[n0 + '_offen'] ? n0 + '_offen' : t === pier ? 'speicher_pier7' : waehleModell(t, modelle);   // laeden.js: the open shop variant
      if (!n || !modelle[n]) continue;
      const [B, T, H] = HAUSTYPEN[n0];
      q.setFromAxisAngle(Y, -(t.dreh || 0));
      m4.compose(new THREE.Vector3(t.cx, t.y0 || 0, t.cz), q, new THREE.Vector3(t.w / B, (t.y1 - (t.y0 || 0)) / (H + (DACH[n0] || 0)), t.d / T));
      const putz = putzFarbe(t);
      const ziegel = new THREE.Color(1, 1, 1).multiplyScalar(0.85 + r() * 0.25);
      (this.typen[n] || (this.typen[n] = { lose: [] })).lose.push({ zelle: zellKey(t.cx, t.cz, zelle), m: m4.clone(), putz, ziegel });
    }
    for (const [n, T] of Object.entries(this.typen)) {
      const [B, Tief, H] = HAUSTYPEN[n] || HAUSTYPEN[n.replace(/_offen$/, '')];
      const kugel = new THREE.Sphere(new THREE.Vector3(0, H / 2, 0), Math.hypot(B / 2 + 2, H / 2 + 5, Tief / 2 + 2));   // + Erker, Markisen, Schornsteine
      for (const l of T.lose) l.kugel = kugel.clone().applyMatrix4(l.m);
      // alle Stoffe eines Typs teilen sich die Lagen: eine Änderung wird nur einmal zur Grafikkarte geschickt
      T.lagen = new THREE.InstancedBufferAttribute(new Float32Array(T.lose.length * 16), 16);
      T.nah = []; T.folge = ''; T.sicht = 0;
      T.meshes = modelle[n].map(({ art, geo }) => {
        const im = new THREE.InstancedMesh(geo, stoff(art), T.lose.length);
        im.name = 'haus_' + n + '_' + art; im.count = 0; im.frustumCulled = false;
        im.castShadow = schatten && WAND.has(art);   // Schatten nur von den großen Flächen im.receiveShadow = art !== 'leucht';
        if (art === 'putz' || art === 'ziegel') im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(T.lose.length * 3), 3);
        im.userData.art = art; im.instanceMatrix = T.lagen;
        // Schatten werfen alle nahen Häuser, auch die hinter der Kamera; ins Bild kommen nur die sichtbaren (vorn in der Liste)
        if (im.castShadow) { im.onBeforeShadow = () => { im.count = T.nah.length; }; im.onAfterShadow = () => { im.count = T.sicht; }; }
        welt.add(im);
        return im;
      });
    }
  }

  // Zellen nah/fern umschalten, sobald die Kamera 12 m weiter ist; mit kamera: nur Häuser im Blickfeld zeichnen
  schritt(pos, kamera = null) {
    if (!this.letzte || Math.hypot(pos.x - this.letzte.x, pos.z - this.letzte.z) >= 12) {
      this.letzte = { x: pos.x, z: pos.z };
      const Z = this.zelle, nahe = new Set();
      for (const k in this.kaesten) {
        const [i, j] = k.split(',').map(Number);
        const nah = Math.hypot((i + 0.5) * Z - pos.x, (j + 0.5) * Z - pos.z) < this.nah;
        this.kaesten[k].visible = !nah;
        if (nah) nahe.add(k);
      }
      for (const T of Object.values(this.typen)) { T.nah = T.lose.filter((l) => nahe.has(l.zelle)); T.folge = null; }
    } else if (!kamera) return;
    if (kamera) { kamera.updateMatrixWorld(); BLICK.setFromProjectionMatrix(_pm.multiplyMatrices(kamera.projectionMatrix, _vm.copy(kamera.matrixWorld).invert())); }
    for (const T of Object.values(this.typen)) {
      let folge = '';
      for (const l of T.nah) folge += (l.da = !kamera || BLICK.intersectsSphere(l.kugel)) ? '1' : '0';
      if (folge === T.folge) continue;
      T.folge = folge;
      const reihe = [...T.nah.filter((l) => l.da), ...T.nah.filter((l) => !l.da)];
      T.sicht = T.nah.filter((l) => l.da).length;
      reihe.forEach((l, c) => l.m.toArray(T.lagen.array, c * 16));
      T.lagen.needsUpdate = true;
      for (const im of T.meshes) {
        im.count = T.sicht; im.visible = T.sicht > 0 || (im.castShadow && reihe.length > 0);
        if (im.instanceColor) { reihe.forEach((l, c) => im.setColorAt(c, im.userData.art === 'putz' ? l.putz : l.ziegel)); im.instanceColor.needsUpdate = true; }
      }
    }
  }

  // Dreiecke, die gerade gezeichnet werden (für Tests und Rauchtest)
  dreiecke() {
    let n = 0;
    for (const T of Object.values(this.typen)) for (const im of T.meshes) n += im.count * (im.geometry.index ? im.geometry.index.count : im.geometry.attributes.position.count) / 3;
    return n;
  }
}
