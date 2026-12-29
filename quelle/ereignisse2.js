// The director of chapters 2 to 6: story events on top of ereignisse.js (which passes every event it does not know here).
//   besetzung { wer, id, ort:[x,z,y], blick, pose, traegt }   someone enters (figuren2.js); id defaults to wer
//   gang      { id, nach:[x,z], tempo, weg, pose }            walks there in a straight line; weg: gone on arrival; pose: afterwards
//   pose      { id, pose, licht, blick }                      stands, sits, kneels, salutes, thumbs up …
//   abgang    { id }                                          leaves the stage
//   compass   { an, ort, markiert }                           the partner: follows the player, marks cores through walls
//   buehne    { name } | { aus:true }                         builds a set (buehnen.js) or takes it down
//   versetze  { ort:[x,z,y], blick:[x,z] }                    puts the player there
//   held      { id }                                          who the player is from now on; a hero not built yet changes nothing
//   rueckblick { an }                                         the warm, faded look of a memory
//   auto      { modell, von:[x,z], nach:[x,z], tempo }        a car drives off (Velden)
//   schlafende { ort:[x,z], nx, nz, dreh }                    people lying in rows (KERN's quiet zones)
//   brand     { orte:[[x,z,r,h],…], rauch }                   fires in the city; they burn whoever stands in them
//   beben     { stark, dauer }                                the ground shakes
//   warten    { ort:[x,z], n, r }                             robots that stand still with lowered arms (KERN lets go)
//   ruhig     { an }                                          no random rescue moments (quiet missions)
//   ladung    { }                                             lightning strikes the player (Volta gets her power; the mast)
//   funkgeraet { ort } | { an }                               Mara's old radio on the bench, its display lights up
//   kraniche  { ort, n } | { auf }                            Aiko's paper cranes: on the steps, then in the air
//   bienen    { ort, wartet } | { jagt }                      Emil's bees: a cloud on the roof, then after the robots
//   helm      { an }                                          the rim of Wendt's helmet frames the view (Hall 4)
//   lichter   { ort:[x,z], n, r } | { ort, aus }                             warm lights over a quarter that was switched on by hand
import * as THREE from 'three';
import { figur, laeuferFigur, FEINDE } from './figuren2.js';
import { baueBuehne, Brandbild } from './buehnen.js';
import { alsObjekt } from './modelle.js';
import { bauStoff } from './baustelle.js';
import { REGIE2 } from './regie2.js';
import { HELDEN_WAEHLBAR } from './helden.js';

export const EIGENE = ['besetzung', 'gang', 'pose', 'abgang', 'compass', 'buehne', 'versetze', 'held', 'rueckblick', 'auto', 'schlafende', 'brand', 'beben', 'warten', 'ruhig', 'lichter', 'ladung', 'funkgeraet', 'kraniche', 'bienen', 'helm'];
export const FOLGE = { nah: 2.6, weit: 6, tempo: 9.2, sprung: 40, markiert: 48 };   // Compass: distances in metres
const _v = new THREE.Vector3(), _w = new THREE.Vector3();
const dreh = (von, nach, k) => { let d = nach - von; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return von + d * k; };

function raute(farbe = '#ff7a1a') {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.translate(32, 32); x.rotate(Math.PI / 4); x.strokeStyle = farbe; x.lineWidth = 7; x.strokeRect(-15, -15, 30, 30); x.fillStyle = '#fff2c0'; x.fillRect(-6, -6, 12, 12);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function schein(farbe) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 1, 32, 32, 31);
  g.addColorStop(0, farbe); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const TEX = {};
const textur = (n, f) => TEX[n] || (TEX[n] = f());
export const leuchten = (farbe, groesse, o = 0.9) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur('s' + farbe, () => schein(farbe)), blending: THREE.AdditiveBlending, transparent: true, opacity: o, depthWrite: false, fog: false, toneMapped: false })); m.scale.setScalar(groesse); return m; };

export class Regie {
  constructor(ev) { this.ev = ev; this.akteure = new Map(); this.buehne = null; this.braende = []; this.autos = []; this.marken = []; this.zeugs = []; this.takte = new Set(); this.zittern = 0; this.compassMarkiert = false; this.haltUhr = 0; }
  get W() { return this.ev.w; }
  get S() { return this.ev.w.spiel || null; }
  get k() { return this.ev.w.spieler ? this.ev.w.spieler.k : { x: 0, y: 0, z: 0 }; }

  leuchte(farbe, g, o) { return leuchten(farbe, g, o); }
  leeren() {
    const drin = this.buehne; this.schrittEnde(); this.kran = this.funkg = this.imme = null; this.gelegt = null; this._helm({ an: false });
    for (const id of [...this.akteure.keys()]) this.abgang(id);
    this.abbau(); const K = this.S && this.S.lauf.kampagne, m = K && K.aktuell; if (drin && m) { this.versetze([m.start[0], m.start[1], m.start[2] || 0], m.blick); }   // never left behind out at sea
    for (const o of this.zeugs) this.W.scene.remove(o); this.zeugs.length = 0;
    this.braende.length = 0; this.autos.length = 0; this.takte.clear(); this.zittern = 0; this.compassMarkiert = false; this._marken(0);
    this.rueckblick(false); const S = this.S; if (!S) return;
    S.lauf.ruhig = false; S.lauf.nutzt = false; S.endgegner = null;
    if (this.heldVorher) { const h = this.heldVorher; this.heldVorher = null; if (S.waehleHeld) S.waehleHeld(h); }
  }

  dazu(o) { this.W.scene.add(o); this.zeugs.push(o); return o; }
  fort(o) { this.W.scene.remove(o); const i = this.zeugs.indexOf(o); if (i >= 0) this.zeugs.splice(i, 1); }
  // something of a step that runs every frame until it returns true
  takt(f) { this.takte.add(f); return f; }

  // ---- people ----
  besetzung(e) {
    const id = e.id || e.wer; this.abgang(id);
    const o = figur(this.W, e.wer), [x, z, y] = e.ort, A = { id, wer: e.wer, o, x, z, y: y || 0, gier: e.blick || 0, ph: 0, pose: e.pose || 'steh', ziel: null, tempo: 0 };
    o.userData.pose(A.pose); o.position.set(x, A.y, z); o.rotation.y = A.gier; o.traverse((q) => { if (q.isMesh) q.castShadow = true; });
    this.W.scene.add(o); this.akteure.set(id, A);
    if (e.traegt) { const l = figur(this.W, e.traegt === true ? 'frau' : e.traegt); l.userData.pose('lieg'); l.position.set(0.85, 1.0, 0.55); l.rotation.y = -Math.PI / 2; l.scale.multiplyScalar(0.92); o.add(l); o.userData.pose('trag'); A.pose = 'trag'; A.last = l; }
    return A;
  }
  abgang(id) { const A = this.akteure.get(id); if (!A) return; this.W.scene.remove(A.o); this.akteure.delete(id); }
  stell(id, pose) { const A = this.akteure.get(id); if (!A) return; A.pose = pose; A.o.userData.pose(pose); }
  geh(id, nach, tempo = 1.6, o = {}) { const A = this.akteure.get(id); if (A) { A.ziel = { x: nach[0], z: nach[1] }; A.tempo = tempo; A.weg = !!o.weg; A.danach = o.pose; if (!A.last && A.pose !== 'steh') this.stell(id, 'steh'); } }

  _akteur(A, dt) {
    const o = A.o; let lauf = 0;
    if (A.folgt) lauf = this._folge(A, dt);
    else if (A.ziel) {
      const dx = A.ziel.x - A.x, dz = A.ziel.z - A.z, d = Math.hypot(dx, dz), s = Math.min(d, A.tempo * dt);
      if (d < 0.08) { A.ziel = null; if (A.weg) { this.abgang(A.id); return; } if (A.danach) this.stell(A.id, A.danach); }
      else { A.x += dx / d * s; A.z += dz / d * s; A.gier = dreh(A.gier, Math.atan2(dx, dz), Math.min(1, dt * 9)); lauf = A.tempo; }
    }
    if (lauf > 0.2) { A.ph += dt * lauf * 2.1; o.userData.gehe(Math.sin(A.ph) * Math.min(0.75, 0.25 + lauf * 0.07)); A.lief = true; }
    else if (A.lief) { A.lief = false; o.userData.pose(A.pose); }
    o.position.set(A.x, A.y + (lauf > 0.2 ? Math.abs(Math.sin(A.ph)) * 0.04 : 0), A.z); o.rotation.y = A.gier;
  }

  // Compass walks beside the player: street by street with real collision, and catches up behind a corner when far off
  _folge(A, dt) {
    const k = this.k, sp = this.W.spieler, g = sp ? sp.gier : 0;
    const seit = { x: k.x + Math.cos(g) * 1.7 + Math.sin(g) * 1.2, z: k.z - Math.sin(g) * 1.7 + Math.cos(g) * 1.2 };
    const d = Math.hypot(seit.x - A.x, seit.z - A.z), kk = A.k || (A.k = { x: A.x, y: A.y, z: A.z, vy: 0, r: 0.4, h: 1.9, boden: true });
    if (d > FOLGE.sprung || Math.abs(k.y - kk.y) > 6) { kk.x = k.x + Math.sin(g) * 2.5; kk.z = k.z + Math.cos(g) * 2.5; kk.y = k.y + 0.3; kk.vy = 0; this.W.raum.bewege(kk, 0, 0, dt); }
    else {
      A.geht = d > (A.geht ? 0.8 : FOLGE.nah);
      const v = A.geht ? Math.min(FOLGE.tempo, 2 + d * 1.6) : 0, x0 = kk.x, z0 = kk.z;
      this.W.raum.bewege(kk, d > 0.01 ? (seit.x - kk.x) / d * v * dt : 0, d > 0.01 ? (seit.z - kk.z) / d * v * dt : 0, dt);
      A.steht = v > 1 && Math.hypot(kk.x - x0, kk.z - z0) < v * dt * 0.25 ? (A.steht || 0) + dt : 0;
      if (A.steht > 1.4) { A.steht = 0; kk.x = k.x + Math.sin(g) * 2; kk.z = k.z + Math.cos(g) * 2; kk.y = k.y + 0.3; }
    }
    const v = Math.hypot(kk.x - A.x, kk.z - A.z) / Math.max(dt, 1e-3), dx = kk.x - A.x, dz = kk.z - A.z;
    const f = this._feindNah(kk.x, kk.z, 26);
    A.gier = dreh(A.gier, v > 0.5 ? Math.atan2(dx, dz) : f ? Math.atan2(f.k.x - A.x, f.k.z - A.z) : Math.atan2(k.x - A.x, k.z - A.z), Math.min(1, dt * 7));
    A.x = kk.x; A.z = kk.z; A.y = kk.y; this._lebt(A, v, !!f, dt);
    return Math.min(9, v);
  }
  // Compass has a life of his own: when nothing happens he looks at things, picks something up, hums out of tune, waves
  _lebt(A, v, kampf, dt) {
    A.ruhe = v > 0.4 || kampf ? 0 : (A.ruhe || 0) + dt; if (!A.ruhe) { if (A.spielt) { A.spielt = null; if (v <= 0.4) this.stell(A.id, 'steh'); } A.naechste = 5; return; }
    if (A.ruhe < A.naechste) return; A.nr = (A.nr || 0) + 1; const p = ['hock', 'steh', 'zeig', 'gib', 'steh'][A.nr % 5]; A.spielt = p; this.stell(A.id, p); A.naechste = A.ruhe + 3.2 + (A.nr % 3);
    if (p === 'steh' && this.S && A.nr % 2) [392, 440, 379, 330, 402].forEach((h, i) => setTimeout(() => { if (this.akteure.get('compass') === A && this.S.klang.ctx) this.S.klang._ton('triangle', h, h * 0.99, 0.32, 0.035); }, i * 360));
  }
  _feindNah(x, z, r) { const G = this.W.gegner ? this.W.gegner() : []; let b = null, bw = r; for (const g of G) { if (g.leben <= 0) continue; const d = Math.hypot(g.k.x - x, g.k.z - z); if (d < bw) { bw = d; b = g; } } return b; }

  // core marks through the walls (from The Defector until Keystone)
  _marken(n) { while (this.marken.length > n) this.W.scene.remove(this.marken.pop()); while (this.marken.length < n) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur('raute', () => raute()), depthTest: false, transparent: true, fog: false, sizeAttenuation: false, toneMapped: false })); s.scale.setScalar(0.03); s.renderOrder = 997; this.W.scene.add(s); this.marken.push(s); } }
  _markiere() {
    if (!this.compassMarkiert) { if (this.marken.length) this._marken(0); return; }
    const k = this.k, L = (this.W.gegner ? this.W.gegner() : []).filter((g) => g.leben > 0 && !g.a.schwarm && Math.hypot(g.k.x - k.x, g.k.z - k.z) < FOLGE.markiert).slice(0, 14);
    this._marken(L.length);
    L.forEach((g, i) => { const m = this.marken[i], d = Math.hypot(g.k.x - k.x, g.k.z - k.z); m.position.set(g.k.x, g.k.y + (g.a.h || 1.8) * 0.68, g.k.z); m.material.opacity = 0.9 - 0.5 * d / FOLGE.markiert; });
  }

  // ---- places ----
  abbau() {
    const B = this.buehne; if (!B) return; this.buehne = null; this._weite(0);
    this.W.scene.remove(B.o); B.o.traverse((q) => { if (q.geometry) q.geometry.dispose(); }); for (const b of B.kaesten) b.aus = true;
    const L = this.S && this.S.gefecht.schlacht.innen; if (L) { const i = L.indexOf(B.bau); if (i >= 0) L.splice(i, 1); }
  }
  _weite(m) { const k = this.S && this.S.kamera; if (!k) return; if (m) { this.fernVorher = this.fernVorher || k.far; k.far = m; } else if (this.fernVorher) { k.far = this.fernVorher; this.fernVorher = 0; } k.updateProjectionMatrix(); }
  aufbau(name) {
    if (this.buehne && this.buehne.name === name) return; this.abbau();
    const B = this.buehne = baueBuehne(name); if (!B) return;
    this.W.scene.add(B.o); for (const b of B.kaesten) this.W.raum.dazu(b);
    if (this.S) { this.S.gefecht.schlacht.innen.push(B.bau); if (!B.offen) this._weite(95); }   // closed on all sides: the whole city behind the walls need not be drawn (60 frames on a laptop)
  }
  versetze(ort, blick) {
    const sp = this.W.spieler; if (!sp) return;
    sp.setzeOrt(ort[0], ort[1], blick ? Math.atan2(ort[0] - blick[0], ort[1] - blick[1]) : undefined, (ort[2] || 0) + 0.3);
    const c = this.akteure.get('compass'); if (c && c.folgt) { c.k = null; c.x = ort[0] + 1.5; c.z = ort[1] + 1; c.y = ort[2] || 0; }
  }
  rueckblick(an) { if (typeof document === 'undefined') return; document.body.classList.toggle('rueckblick', !!an); const c = document.getElementById('bild'); if (c) c.style.filter = an ? 'sepia(.5) saturate(1.35) contrast(.94) brightness(1.06)' : ''; }

  starte(e) {
    if (!EIGENE.includes(e.was)) return false;
    const S = this.S;
    if (e.was === 'besetzung') this.besetzung(e);
    else if (e.was === 'gang') this.geh(e.id, e.nach, e.tempo, e);
    else if (e.was === 'pose') { const A = this.akteure.get(e.id); if (A) { this.stell(e.id, e.pose || A.pose); if (e.blick !== undefined) A.gier = e.blick; if (e.licht !== undefined && A.o.userData.licht) A.o.userData.licht(e.licht); } }
    else if (e.was === 'abgang') this.abgang(e.id);
    else if (e.was === 'compass') {
      if (e.an === false) { this.abgang('compass'); this.compassMarkiert = false; return true; }
      const k = this.k, A = this.akteure.get('compass') || this.besetzung({ wer: 'compass', ort: e.ort || [k.x + 2, k.z + 2, k.y] });
      A.folgt = e.folgt !== false; A.ziel = null; if (e.markiert !== undefined) this.compassMarkiert = !!e.markiert;
      if (!A.folgt) A.k = null; if (A.pose !== 'steh' && A.folgt) this.stell('compass', 'steh');
    }
    else if (e.was === 'buehne') { if (e.aus) this.abbau(); else this.aufbau(e.name); }
    else if (e.was === 'versetze') this.versetze(e.ort, e.blick);
    else if (e.was === 'held') { if (HELDEN_WAEHLBAR.includes(e.id) && S && S.waehleHeld && S.heldId !== e.id && !S.gefecht.fern) { if (!this.heldVorher) this.heldVorher = S.heldId; if (e.id === this.heldVorher) this.heldVorher = null; S.waehleHeld(e.id); } }
    else if (e.was === 'rueckblick') this.rueckblick(e.an !== false);
    else if (e.was === 'auto') this._auto(e);
    else if (e.was === 'schlafende') this._schlafende(e);
    else if (e.was === 'brand') { const F = e.orte.map(([x, z, r, h]) => ({ x, z, r: r || 1.3, h: h || 3 })), o = this.dazu(new THREE.Group()); this.braende.push({ F, bild: new Brandbild(o, F, { rauch: e.rauch || F.length * 2, h: 11 }) }); }
    else if (e.was === 'beben') { this.zittern = Math.max(this.zittern, e.dauer || 1.2); this.zitterStark = e.stark || 0.6; if (S) S.klang.explosion(1.2, 1.4); }
    else if (e.was === 'warten') for (let i = 0; i < (e.n || 6); i++) { const a = i / (e.n || 6) * 6.28, r = e.r || 9, x = e.ort[0] + Math.cos(a) * r, z = e.ort[1] + Math.sin(a) * r, A = this.besetzung({ wer: 'laeufer', id: `ruht${e.ort[0]}${i}`, ort: [x, z, e.ort[2] || 0], blick: Math.atan2(e.ort[0] - x, e.ort[1] - z) }); A.o.userData.licht(e.licht || 0xffd9a0); }
    else if (e.was === 'ruhig') { if (S) S.lauf.ruhig = e.an !== false; }
    else if (e.was === 'lichter') this._lichter(e);
    else this[`_${e.was}`](e);
    return true;
  }

  _auto(e) {
    const M = this.S && this.S.modelle.autos, m = M && M[e.modell || 'limo'], [x, z] = e.von, [nx, nz] = e.nach, o = new THREE.Group();
    if (m) { const a = alsObjekt(m, (art) => (art === 'lack' ? new THREE.MeshStandardMaterial({ color: e.farbe || 0x14141c, roughness: 0.25, metalness: 0.6 }) : bauStoff(art))); const b = new THREE.Box3().setFromObject(a), g = b.getSize(new THREE.Vector3()); if (g.x > g.z) a.rotation.y = -Math.PI / 2; o.add(a); }
    else o.add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 4.4), new THREE.MeshStandardMaterial({ color: 0x14141c })));
    for (const s of [-0.6, 0.6]) { const l = leuchten('rgba(255,60,40,1)', 0.8); l.position.set(s, 0.75, -2.3); o.add(l); }
    this.dazu(o); this.autos.push({ o, x, z, nx, nz, v: 0, tempo: e.tempo || 11, warte: e.warte || 0 });
    o.position.set(x, 0, z); o.rotation.y = Math.atan2(nx - x, nz - z);
  }
  _schlafende(e) {
    const nx = e.nx || 6, nz = e.nz || 3, d = e.dreh || 0, W = ['frau', 'mann', 'kind', 'patient'], matte = new THREE.MeshStandardMaterial({ color: 0xdde4ec, roughness: 0.9 }), geo = new THREE.BoxGeometry(0.95, 0.12, 2.1), licht = new THREE.MeshBasicMaterial({ color: 0x9fd4ff, toneMapped: false });
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const u = (i - (nx - 1) / 2) * 1.7, v = (j - (nz - 1) / 2) * 2.9, x = e.ort[0] + u * Math.cos(d) + v * Math.sin(d), z = e.ort[1] - u * Math.sin(d) + v * Math.cos(d), y = e.ort[2] || 0;
      const b = this.dazu(new THREE.Mesh(geo, matte)); b.position.set(x, y + 0.07, z); b.rotation.y = d; b.receiveShadow = true;
      const f = this.dazu(figur(this.W, W[(i * 2 + j) % W.length])); f.userData.pose('lieg'); f.position.set(x - Math.sin(d) * -0.85, y + 0.1, z + Math.cos(d) * 0.85); f.rotation.y = d;
      const l = this.dazu(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.05), licht)); l.position.set(x + Math.sin(d) * 1.06, y + 0.14, z + Math.cos(d) * 1.06); l.rotation.y = d;
    }
  }
  _lichter(e) {
    const name = `licht${Math.round(e.ort[0])}/${Math.round(e.ort[1])}`; if (e.aus) { for (const o of this.zeugs.filter((q) => q.name === name)) this.fort(o); if (this.S) this.S.klang.taumeln(); return; }
    const n = e.n || 40, r = e.r || 45; let i = 0, t = 0;
    this.takt((dt) => { t += dt; while (i < n && t > i * 0.05) { const a = i * 2.4, d = r * Math.sqrt((i + 1) / n), l = this.dazu(leuchten('rgba(255,196,110,1)', 2.6 + (i % 3), 0.75)); l.name = name; l.position.set(e.ort[0] + Math.cos(a) * d, 4 + (i * 7 % 13), e.ort[1] + Math.sin(a) * d); i++; if (i % 6 === 0 && this.S) this.S.klang.marker(true); } return i >= n; });
  }

  // ---- helpers for the steps (schritte2.js) ----
  // F or E held: seconds in a row; on a phone every tap of POWER counts as a push
  haelt(dt, an) {
    const S = this.S; if (!S) return 0;
    S.lauf.nutzt = !!an; const e = S.eingabe, z = e.zahl.kraft || 0, tippt = e.touch && z !== this._zahl; this._zahl = z;
    const h = an && (e.tasten.has('KeyE') || e.tasten.has('KeyF'));
    this.haltUhr = h ? this.haltUhr + dt : tippt && an ? this.haltUhr + 0.6 : Math.max(0, this.haltUhr - dt * 1.5);
    return this.haltUhr;
  }
  schaden(n, x, z) {
    const S = this.S; if (!S || S.lauf.tot) return; const H = S.gefecht.held;
    if (H.schaden(n, false)) { S.klang.aua(); S.anzeige.schaden(0, Math.min(1, n / 20)); S.bild.wirkung.treffer = Math.min(1.2, S.bild.wirkung.treffer + n / 30); if (n > 8) S.spieler.beben = Math.min(1.6, S.spieler.beben + 0.8); }
  }
  feuerBei(x, z) { let b = false; const pr = (f) => { if (Math.hypot(f.x - x, f.z - z) < f.r * 0.9 + 0.3) b = true; }; if (this.buehne) this.buehne.feuer.forEach(pr); for (const B of this.braende) B.F.forEach(pr); return b; }
  // Funke's axe held across the view (standing against Volta)
  axt(an) {
    const S = this.S; if (!S) return; const kam = S.kamera;
    if (!an) { if (this._axt) { kam.remove(this._axt); this._axt = null; } return null; }
    if (!this._axt) { const a = S.gefecht.bild.extra && S.gefecht.bild.extra.axt(); this._axt = new THREE.Group(); if (a) this._axt.add(a); this._axt.position.set(0.35, -0.42, -0.75); kam.add(this._axt); }
    return this._axt;
  }
  blitz(von, nach, farbe = 0xc9a8ff, dauer = 0.22) {
    const o = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: farbe, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }); let a = _v.set(...von).clone(); const b = _w.set(...nach).clone(), n = 9;
    for (let i = 1; i <= n; i++) { const q = new THREE.Vector3(...von).lerp(b, i / n); if (i < n) q.add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(1.1)); const l = a.distanceTo(q), s = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, l, 5), m); s.position.copy(a).add(q).multiplyScalar(0.5); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(a).normalize()); o.add(s); a = q; }
    this.dazu(o); let t = 0; this.takt((dt) => { t += dt; m.opacity = 1 - t / dauer; if (t > dauer) { this.fort(o); return true; } return false; });
  }

  schritt(dt) {
    this._andenken();
    for (const A of [...this.akteure.values()]) this._akteur(A, dt);
    this._markiere();
    if (this.buehne && this.buehne.brand) this.buehne.brand.schritt(dt);
    for (const B of this.braende) B.bild.schritt(dt);
    for (const f of [...this.takte]) if (f(dt)) this.takte.delete(f);
    for (const a of this.autos) { if ((a.warte -= dt) > 0) continue; const dx = a.nx - a.x, dz = a.nz - a.z, d = Math.hypot(dx, dz); a.v = Math.min(a.tempo, a.v + dt * 5); if (d < 1) { a.o.visible = false; continue; } a.x += dx / d * a.v * dt; a.z += dz / d * a.v * dt; a.o.position.set(a.x, 0, a.z); }
    const S = this.S; if (!S) return;
    // robots inside a set never get "unstuck" to a street
    if (this.buehne) for (const g of S.gefecht.schlacht.gegner) g.stehtUhr = 0;
    const k = this.k, heiss = (this.buehne || this.braende.length) && k.y < 1.2 && this.feuerBei(k.x, k.z);
    this.hitze = heiss ? (this.hitze || 0) + dt : 0;
    if (this.hitze > 0.35) { this.hitze = 0.05; this.schaden(7); }
    if (this.zittern > 0) { this.zittern -= dt; S.spieler.beben = Math.max(S.spieler.beben, this.zitterStark); }
  }
}
Object.assign(Regie.prototype, REGIE2);
export { FEINDE, laeuferFigur };
