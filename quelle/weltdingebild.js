// Bild und Wirkung der interaktiven Karte (Regeln: weltdinge.js). Ein Ding bleibt im gemeinsamen Netz der Straße und kostet keinen Aufruf,
// bis es sich löst: dann werden seine Dreiecke dort ausgeblendet und als eigenes Netz mit demselben Stoff an einen Körper der Physik gehängt.
import * as THREE from 'three';
import { Weltdinge, WELT, STOFFE } from './weltdinge.js';

const NETZE = /^b_(bau|nah|dinge|bild|schild|glas|buesche)/, RAND = 0.16, _v = new THREE.Vector3(), _m = new THREE.Matrix4();
const GERADE = { a: 0 }, NULLPUNKT = new THREE.Vector3();
// Manche Dinge sind größer als ihr Kasten: so viel Rand (m) und Höhe gehört dazu
const WEIT = { cafe_tisch: [1, 2.2] };

// Zerlegt ausgeschnittene Dreiecke ([{ n: Netz, alt: Ecken }]) in das, was zusammenhängt: gemeinsame Ecken, dann Kästen, die ineinander stecken.
// Liefert höchstens max Teile, jedes eine Map Netz -> Ecken; Kleinkram kommt zum nächsten Teil
// raus(kasten): dieses Teil gehört nicht dazu (Markise über dem Tisch); seine Dreiecke verschwinden aus teile und bleiben in der Karte
export function einzelteile(teile, max = 7, raus = null) {
  const vater = [], K = [], ecke = new Map(), D = []; const wurzel = (i) => { while (vater[i] !== i) i = vater[i] = vater[vater[i]]; return i; };
  teile.forEach(({ n, alt }, nr) => { const P = n.geometry.attributes.position.array; for (let i = 0; i < alt.length; i += 3) {
    const id = vater.length, b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; vater.push(id); K.push(b); D.push([n, alt[i], alt[i + 1], alt[i + 2], nr, i / 3]);
    for (let j = 0; j < 3; j++) { const e = alt[i + j] * 3, s = Math.round(P[e] * 200) + ',' + Math.round(P[e + 1] * 200) + ',' + Math.round(P[e + 2] * 200); for (let a = 0; a < 3; a++) { b[a] = Math.min(b[a], P[e + a]); b[a + 3] = Math.max(b[a + 3], P[e + a]); } const q = ecke.get(s); if (q === undefined) ecke.set(s, id); else { const u = wurzel(q), v = wurzel(id); if (u !== v) vater[v] = u; } }
  } });
  const G = new Map(); for (let i = 0; i < D.length; i++) { const w = wurzel(i); let g = G.get(w); if (!g) G.set(w, g = { b: K[i].slice(), i: [] }); g.i.push(i); for (let a = 0; a < 3; a++) { g.b[a] = Math.min(g.b[a], K[i][a]); g.b[a + 3] = Math.max(g.b[a + 3], K[i][a + 3]); } }
  let L = [...G.values()]; const rein = (g, q) => { g.i.push(...q.i); for (let a = 0; a < 3; a++) { g.b[a] = Math.min(g.b[a], q.b[a]); g.b[a + 3] = Math.max(g.b[a + 3], q.b[a + 3]); } };
  const steckt = (g, q) => { for (let a = 0; a < 3; a++) if (Math.min(g.b[a + 3], q.b[a + 3]) - Math.max(g.b[a], q.b[a]) < (a === 1 ? 0.012 : -0.004)) return false; return true; };
  const beruehrt = (g, q) => steckt(g, q) && g.i.some((i) => { const a = { b: K[i] }; return steckt(a, q) && q.i.some((j) => steckt(a, { b: K[j] })); });
  for (let neu = true; neu;) { neu = false; for (let i = 0; i < L.length; i++) for (let j = L.length - 1; j > i; j--) if (beruehrt(L[i], L[j])) { rein(L[i], L[j]); L.splice(j, 1); neu = true; } }
  if (raus) { const weg = teile.map(() => new Set()); L = L.filter((g) => { if (!raus(g.b)) return true; for (const i of g.i) weg[D[i][4]].add(D[i][5]); return false; }); weg.forEach((W, nr) => { if (!W.size) return; const t = teile[nr]; t.wo = t.wo.filter((_, i) => !W.has(i)); t.alt = t.alt.filter((_, i) => !W.has(Math.floor(i / 3))); }); }
  const vol = (g) => (g.b[3] - g.b[0] + 0.02) * (g.b[4] - g.b[1] + 0.02) * (g.b[5] - g.b[2] + 0.02), mitte = (g, a) => (g.b[a] + g.b[a + 3]) / 2; L.sort((a, b) => vol(b) - vol(a));
  while (L.length > 1 && (L.length > max || vol(L.at(-1)) < 0.004)) { const q = L.pop(); let best = L[0], bw = Infinity; for (const g of L) { const w = Math.hypot(mitte(g, 0) - mitte(q, 0), mitte(g, 1) - mitte(q, 1), mitte(g, 2) - mitte(q, 2)); if (w < bw) { bw = w; best = g; } } rein(best, q); }
  return L.map((g) => { const M = new Map(); for (const i of g.i) { const [n, p, q, t] = D[i], e = [p, q, t]; let E = M.get(n); if (!E) M.set(n, E = []); E.push(...e); } return M; });
}

// d: { welt, kaesten, gefecht, spieler, schuss, klang, schattenNeu(), stufe(), boden(x, z), sieht(x, z), nutzt(b) }
export class Weltdingespiel {
  constructor(d) {
    this.d = d; this.regeln = new Weltdinge(d.kaesten, d.nutzt); this.gruppe = new THREE.Group(); this.gruppe.name = 'weltdinge'; d.welt.parent.add(this.gruppe);
    this.schnitte = new Map(); this.bilder = new Map(); this.schattenUhr = 0; this.klangUhr = 0; d.gefecht.weltdinge = this.regeln;
  }
  _netze() { if (!this.netze) { this.netze = []; this.d.welt.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && NETZE.test(o.name) && o.geometry.index) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); this.netze.push(o); } if (o.isMesh && o.geometry.attributes.iA && o.geometry.attributes.iB) this.kontakt = o; }); } return this.netze; }

  // Schneidet das Ding aus den Netzen: alle Dreiecke, die ganz in seinem Kasten liegen. Merkt sich, was wiederherzustellen ist
  _schneide(o) {
    const S = { teile: [] }, c = Math.cos(o.a), s = Math.sin(o.a), g = Math.max(o.y0, this.d.boden(o.x, o.z)), [rand, hoch] = WEIT[o.b.was] || [o.b.was ? 0.36 : RAND, 0.45], hw = o.hw + rand, hd = o.hd + rand, y0 = g - 0.06, y1 = o.y1 + hoch, r = Math.hypot(hw, hd);
    for (const n of this._netze()) {
      const B = n.geometry.boundingBox; if (B.min.x > o.x + r || B.max.x < o.x - r || B.min.z > o.z + r || B.max.z < o.z - r || B.min.y > y1) continue;
      const I = n.geometry.index, A = I.array, P = n.geometry.attributes.position.array, wo = [], alt = []; let a0 = Infinity, a1 = -1;
      const drin = (i) => { const x = P[i * 3] - o.x, y = P[i * 3 + 1], z = P[i * 3 + 2] - o.z; return y >= y0 && y <= y1 && Math.abs(x * c - z * s) <= hw && Math.abs(x * s + z * c) <= hd; };
      for (let i = 0; i < A.length; i += 3) {
        const p = A[i], q = A[i + 1], t = A[i + 2]; if (p === q || Math.abs(P[p * 3] - o.x) > r || Math.abs(P[p * 3 + 2] - o.z) > r || !drin(p) || !drin(q) || !drin(t)) continue;
        if (Math.max(P[p * 3 + 1], P[q * 3 + 1], P[t * 3 + 1]) < g + 0.035) continue;   // liegt flach auf dem Boden: Laub, Farbe, Platten
        wo.push(i); alt.push(p, q, t); if (i < a0) a0 = i; if (i > a1) a1 = i;
      }
      if (wo.length) S.teile.push({ n, wo, alt, a0, a1 });
    }
    // was über dem Kasten schwebt und nicht über seiner Mitte steht (Markise, Ast, Schild), bleibt
    S.stuecke = einzelteile(S.teile, 7, (b) => b[1] > o.y1 + 0.15 && !(b[0] < o.x && b[3] > o.x && b[2] < o.z && b[5] > o.z));
    for (const { n, wo, a0, a1 } of S.teile) { const I = n.geometry.index, A = I.array; for (const i of wo) A[i] = A[i + 1] = A[i + 2] = 0; I.addUpdateRange(a0, a1 + 3 - a0); I.needsUpdate = true; }
    if (this.kontakt) { const A = this.kontakt.geometry.attributes, L = A.iA.array; for (let i = 0; i < L.length; i += 4) if (Math.abs(L[i] - o.x) < 0.02 && Math.abs(L[i + 1] - o.z) < 0.02 && A.iB.array[i + 3] > 0) { S.fleck = [i + 3, A.iB.array[i + 3]]; A.iB.array[i + 3] = 0; A.iB.needsUpdate = true; break; } }
    this.schnitte.set(o.id, S); return S;
  }
  _flicke(o) {
    const S = this.schnitte.get(o.id); if (!S) return; this.schnitte.delete(o.id);
    for (const { n, wo, alt, a0, a1 } of S.teile) { const I = n.geometry.index, A = I.array; wo.forEach((i, j) => { A[i] = alt[j * 3]; A[i + 1] = alt[j * 3 + 1]; A[i + 2] = alt[j * 3 + 2]; }); I.addUpdateRange(a0, a1 + 3 - a0); I.needsUpdate = true; }
    if (S.fleck) { const B = this.kontakt.geometry.attributes.iB; B.array[S.fleck[0]] = S.fleck[1]; B.needsUpdate = true; }
  }
  // Dreiecke (Ecken je Netz) als eigene Geometrie im Raum des Dings, Ursprung m
  _form(n, ecken, o, m) {
    const Q = n.geometry.attributes, neu = new Map(), index = [], folge = []; for (const e of ecken) { let k = neu.get(e); if (k === undefined) { k = folge.length; neu.set(e, k); folge.push(e); } index.push(k); }
    const g = new THREE.BufferGeometry(); for (const [name, A] of Object.entries(Q)) { const B = new A.array.constructor(folge.length * A.itemSize); folge.forEach((e, k) => { for (let j = 0; j < A.itemSize; j++) B[k * A.itemSize + j] = A.array[e * A.itemSize + j]; }); g.setAttribute(name, new THREE.BufferAttribute(B, A.itemSize, A.normalized)); }
    g.setIndex(index); g.applyMatrix4(_m.makeRotationY(-o.a).multiply(new THREE.Matrix4().makeTranslation(-m.x, -m.y, -m.z))); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
  }
  // Das ausgeschnittene Bild, zerlegt in Einzelteile (jede Kiste, jeder Stuhl für sich): [{ G, m, h, masse }]
  _bild(o) {
    const S = this._schneide(o), m = { x: o.x, y: 0, z: o.z }, TE = S.stuecke, L = [];
    for (const nach of TE) {
      const G = new THREE.Group(), kasten = new THREE.Box3(); for (const [n, ecken] of nach) { const me = new THREE.Mesh(this._form(n, ecken, o, m), n.material); me.castShadow = n.castShadow; me.receiveShadow = true; kasten.union(me.geometry.boundingBox); G.add(me); }
      const mi = kasten.getCenter(new THREE.Vector3()), h = kasten.getSize(new THREE.Vector3()).multiplyScalar(0.5); for (const me of G.children) me.geometry.translate(-mi.x, -mi.y, -mi.z);
      G.position.copy(mi).applyAxisAngle(THREE.Object3D.DEFAULT_UP, o.a).add(_v.set(o.x, 0, o.z)); G.rotation.y = o.a; h.x = Math.max(0.06, h.x); h.y = Math.max(0.06, h.y); h.z = Math.max(0.06, h.z); L.push({ G, h, k: null, vol: h.x * h.y * h.z });
    }
    const v = L.reduce((a, t) => a + t.vol, 0); for (const t of L) t.masse = Math.max(2, o.masse * t.vol / v); return L;
  }
  _hole(o) { let L = this.bilder.get(o.id); if (L) return L; L = this._bild(o); const P = this.d.gefecht.physik; if (P) P.festWeg(o.b); this.schattenUhr = Math.max(this.schattenUhr, 0.2); for (const t of L) this.gruppe.add(t.G); this.bilder.set(o.id, L); return L; }
  _los(e) {
    const { o, d, tempo } = e, P = this.d.gefecht.physik, L = this._hole(o); if (!P) return;
    for (const t of L) {
      const q = t.G.quaternion, k = t.k = P.frei(t.h, t.G.position, q, t.masse), f = tempo * Math.min(1.5, Math.sqrt(o.masse / t.masse) * 0.8) * (0.75 + Math.random() * 0.5), w = () => (Math.random() - 0.5) * f * 0.7;
      k.weltding = o; k.beiSchaden = (s) => this.regeln.treffe(o, s, 'schuss', { x: 0, y: 0.4, z: 0 }, 2);
      P.stupse(k, d.x * f + w() * 0.3, Math.max(0.6, (d.y || 0) * f), d.z * f + w() * 0.3, d.z * f * 0.35 + w() * 0.4, w(), -d.x * f * 0.35 + w() * 0.4);
    }
    o.k = L.length ? L[0].k : null;
  }
  // Zerbricht: dieselben Dreiecke, nach Lage in Stücke geteilt, fliegen auseinander
  _bruch(e) {
    const { o, d, tempo } = e, P = this.d.gefecht.physik, pb = this.d.gefecht.pbild, L = this._hole(o), F = STOFFE[o.stoff].funken; this.bilder.delete(o.id); o.k = null;
    for (const B of L) {
      if (B.k && P) P.dingWeg(B.k); this.gruppe.remove(B.G); B.G.updateMatrixWorld(true); this.d.schuss.funkenWurf(B.G.position, { x: d.x * 0.5, y: 0.8, z: d.z * 0.5 }, Math.ceil(26 / L.length), F, 7); if (!P || !pb) continue;
      const viele = L.length > 3, nx = B.h.x > 0.4 ? 2 : 1, ny = B.h.y > 0.4 && !viele ? 2 : 1, nz = B.h.z > 0.4 && !viele ? 2 : 1, zelle = (x, y, z) => (x > 0 ? nx - 1 : 0) + 2 * (y > 0 ? ny - 1 : 0) + 4 * (z > 0 ? nz - 1 : 0), stuecke = new Map();
      for (const me of B.G.children) { const p = me.geometry.attributes.position.array, I = me.geometry.index.array; for (let i = 0; i < I.length; i += 3) { const s = (k) => p[I[i] * 3 + k] + p[I[i + 1] * 3 + k] + p[I[i + 2] * 3 + k], z = zelle(s(0), s(1), s(2)); let Q = stuecke.get(z); if (!Q) stuecke.set(z, Q = new Map()); let E = Q.get(me); if (!E) Q.set(me, E = []); E.push(I[i], I[i + 1], I[i + 2]); } }
      const q = B.G.quaternion;
      for (const Q of stuecke.values()) {
        const G = new THREE.Group(), kasten = new THREE.Box3(); for (const [me, E] of Q) { const t = new THREE.Mesh(this._form(me, E, GERADE, NULLPUNKT), me.material); t.castShadow = me.castShadow; t.receiveShadow = true; kasten.union(t.geometry.boundingBox); G.add(t); }
        const c = kasten.getCenter(new THREE.Vector3()), h = kasten.getSize(new THREE.Vector3()).multiplyScalar(0.46); for (const t of G.children) t.geometry.translate(-c.x, -c.y, -c.z);
        const ort = c.clone().applyMatrix4(B.G.matrixWorld), r = () => Math.random() - 0.5, weg = _v.copy(ort).sub(B.G.position).normalize(), t = 1.6 + Math.random() * 2;
        const k = P.teil(h.x, h.y, h.z, ort.x, ort.y, ort.z, q, { x: weg.x * t + d.x * tempo * 0.6, y: 1.8 + Math.random() * 2, z: weg.z * t + d.z * tempo * 0.6 }, { x: r() * 9, y: r() * 9, z: r() * 9 }, Math.max(1.5, B.masse / stuecke.size), 9 + Math.random() * 5);
        k.weltteil = true; G.position.copy(ort); G.quaternion.copy(q); pb.gruppe.add(G); pb.wracks.set(k.nr, { o: G, k });
      }
    }
  }
  _heil(e) {
    const o = e.o, P = this.d.gefecht.physik, L = this.bilder.get(o.id); o.k = null; if (L) { for (const B of L) { if (B.k && P) P.dingWeg(B.k); this.gruppe.remove(B.G); for (const me of B.G.children) me.geometry.dispose(); } this.bilder.delete(o.id); }
    this._flicke(o); if (P) P.festDazu(o.b); this.schattenUhr = Math.max(this.schattenUhr, 0.2);
  }
  neu() { this.regeln.neu(); this._ereignisse(this.regeln.schritt(0, null)); }
  _ereignisse(E) {
    const K = this.d.klang, H = this.d.spieler.k;
    for (const e of E) {
      const o = e.o, w = Math.hypot(o.x - H.x, o.z - H.z);
      if (e.typ === 'heil') this._heil(e);
      else if (e.typ === 'los') { this._los(e); if (e.quelle !== 'schuss') K.blech(w / 12, false); }
      else if (e.typ === 'bruch') { this._bruch(e); if (o.stoff === 'metall') K.blech(w / 12, true); else K.krach ? K.krach(w / 12) : K.blech(w / 12, true); }
    }
  }
  schritt(dt, vx = 0, vz = 0, wucht = 1) {
    const R = this.regeln, k = this.d.spieler.k; R.max = WELT.max[this.d.stufe()] || WELT.max.hoch; if (dt > 0) R.lauf(k, vx, vz, wucht);
    this._ereignisse(R.schritt(dt, k, this.d.sieht));
    let weg = null; for (const o of R.lose) for (const t of this.bilder.get(o.id) || []) { const q = t.k; if (!q) continue; if (q.weg) { weg = o; break; } if (q.wach) { t.G.position.set(q.x, q.y, q.z); t.G.quaternion.set(q.qx, q.qy, q.qz, q.qw); } }
    if (weg) R.heil(weg);   // in die Tiefe gefallen oder die Physik wurde geleert
    if (this.schattenUhr > 0 && (this.schattenUhr -= dt) <= 0) this.d.schattenNeu();
  }
}
