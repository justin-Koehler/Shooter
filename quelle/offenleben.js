// Everyday life in the open world ("Brooklyn Alive"): a coffee, a bench on the pier where the weapon goes away and sometimes somebody
// sits down beside you, the carousel, the train, the heroes outside, METRO 9 on its pillars. Data: offenplan.js. Used by offenspiel.js.
import * as THREE from 'three';
import { LEBEN, ALLTAG, KAFFEE, BANK, BANK_ANTWORT, KARUSSELL, METRO, NACHRICHT0, HALLE } from './offenplan.js';
import { TAETIG, nahe, waehle, blickfrei } from './heldenalltag.js';
import { stoff, maltafel, weich } from './offenbild.js';
import { bauStoff } from './brooklynstoff.js';
import { mimikVon } from './modelle.js';
import { Karussell } from './karussell.js';
import { gruppe, REIT_R } from './stadt_ufer_karussell.js';
import { weltKlang } from './weltklang.js';
import { rissKlang } from './rissklang.js';
import { UFERBAENKE } from './stadt_ufer.js';

const weg = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), eins = (L) => L[Math.floor(Math.random() * L.length)], K = (w, h, d, s, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), s); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; return q; };
const Z = (r, h, s, x, y, z, r2 = r) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, 20), s); q.position.set(x, y, z); q.castShadow = true; return q; };
const SITZE = UFERBAENKE.map(([x, z, blick]) => ({ ort: [x, z], blick, pier: x > 105 }));
const SITZT = { ori: [0.78, 0.5, 0.35], chalk: [0.62, 0.4, 0.3], funke: [0.78, 0.42, 0.35], ballast: [2.5, 0, 0.6] };   // beside you: distance, how deep, turned to you
const TAGE = ['gold', 'tag', 'abend', 'nacht'], AUGE = 1.26;

export class Leben {
  constructor(S) { this.S = S; this.sitz = null; this.da = new Map(); this.npc = new Map(); this.kar = new Karussell(S.d.scene, bauStoff()); this.klang = weltKlang(S.d.klang); this.riss = rissKlang(S.d.klang); }
  get w() { return this.S.w; }
  get b() { return this.S.bild; }
  // ---------- what stands there ----------
  baue() {
    const B = this.b, d = this.S.d; B.raeume('leben'); this.fort(); this.tafeln = [];
    // the coffee cart: three wheels, a striped roof, a copper machine
    { const o = new THREE.Group(), r = stoff('#a3423d', 0.55), c = stoff('#f5e9d3', 0.7), m = stoff('#d08a4a', 0.32, 0.8), n = stoff('#191724', 0.6), t = maltafel(512, 128, (x, w, h) => { x.fillStyle = '#17324a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffbc48'; x.font = 'italic 900 74px "Barlow Condensed", sans-serif'; x.fillText('BRICK & BEAN', 40, 90); });
      o.add(K(1.7, 0.75, 0.85, r, 0, 0.78, 0), K(1.84, 0.07, 0.99, stoff('#8a5a3c', 0.6), 0, 1.19, 0)); for (const [x, z] of [[-0.62, 0.46], [-0.62, -0.46], [0.8, 0]]) { const q = Z(0.33, 0.08, n, x, 0.33, z), f = Z(0.2, 0.1, m, x, 0.33, z); q.rotation.x = f.rotation.x = 1.5708; o.add(q, f); }
      for (const [x, z] of [[-0.84, 0.42], [0.84, 0.42], [-0.84, -0.42], [0.84, -0.42]]) o.add(Z(0.025, 1.15, c, x, 1.76, z)); for (let i = 0; i < 7; i++) { const s = K(0.29, 0.05, 1.45, i % 2 ? c : r, -0.87 + i * 0.29, 2.4, 0), v = K(0.29, 0.2, 0.04, i % 2 ? c : r, -0.87 + i * 0.29, 2.29, 0.72); o.add(s, v); }
      o.add(K(0.52, 0.46, 0.42, m, 0.42, 1.45, -0.08), Z(0.13, 0.22, m, 0.42, 1.78, -0.08, 0.06), Z(0.02, 0.16, n, 0.28, 1.4, 0.18), Z(0.02, 0.16, n, 0.5, 1.4, 0.18)); for (let i = 0; i < 7; i++) o.add(Z(0.045, 0.12, c, -0.66 + (i % 4) * 0.12, 1.28 + (i / 4 | 0) * 0.12, 0.2, 0.06));
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.38), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); p.position.set(0, 0.8, 0.432); o.add(p); const l = new THREE.PointLight(0xffc27a, 5, 6, 2); l.position.set(0, 2.2, 0.2); o.add(l);
      const [x, z] = LEBEN.kaffee.ort, g = LEBEN.kaffee.gier; B.ort(o, x, z, g); B._dazu(o, null, 'leben').eigen = true; const v = B.steht(B.mensch(x - Math.sin(g) * 1.05, z - Math.cos(g) * 1.05, 1, { gruppe: 'leben', farbe: 0x3f6f86, gier: g }), g); this.rosa = v; }
    // METRO 9: a round pillar with the news of the hour, four sides
    for (const [x, z, g] of LEBEN.saeulen) { const o = new THREE.Group(), n = stoff('#17324a', 0.55, 0.3); o.add(Z(0.52, 0.3, n, 0, 0.15, 0), Z(0.44, 2.4, n, 0, 1.4, 0), Z(0.62, 0.12, stoff('#d6a23c', 0.4, 0.6), 0, 2.64, 0), Z(0.5, 0.34, n, 0, 2.84, 0, 0.12)); const c = document.createElement('canvas'); c.width = 384; c.height = 640; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.55, roughness: 0.5 });
      for (let i = 0; i < 2; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.455, 0.455, 2, 20, 1, true, i * Math.PI - 0.72, 1.44), m); s.position.y = 1.45; o.add(s); } B.ort(o, x, z, g); B._dazu(o, null, 'leben').eigen = true; this.tafeln.push({ c, t }); }
    this.nachricht();
    { const k = LEBEN.karussell.kasten, o = new THREE.Group(), g = this.w.s.gesagt.karussell, l = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: g ? new THREE.Color(0.4, 3, 0.9) : new THREE.Color(3, 0.3, 0.3) })); l.position.y = 1.32; o.add(K(0.62, 1.2, 0.42, stoff('#d6402e', 0.55), 0, 0.6, 0), K(0.46, 0.62, 0.03, stoff('#fff0d8', 0.6), 0, 0.74, 0.22), l); B.ort(o, ...k, -1.2); B._dazu(o, null, 'leben').eigen = true; this.lampe = l; if (this.kar) this.kar.an = !!g; }
    if (this.w.s.gesagt.mias_karte === undefined && this.S.d.spiel.heldId === 'ballast') { const t = maltafel(128, 72, (x, w, h) => { x.fillStyle = '#ffbc48'; x.fillRect(0, 0, w, h); x.fillStyle = '#a3423d'; x.font = 'bold 20px sans-serif'; x.fillText('ADMIT ONE', 9, 30); x.fillText('CHILD', 9, 56); }), m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.19), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, emissive: 0x6a4510 })); m.rotation.x = -1.4; const o = new THREE.Group(); m.position.y = 0.06; o.add(m); B.ort(o, ...LEBEN.karussell.karte, 0.5); B._dazu(o, () => { m.position.y = 0.12 + 0.04 * Math.sin(B.t * 2); }, 'karte').eigen = true; } else B.raeume('karte');
    if (!this.fest) { this.fest = true; const k = (x, z, r, h) => d.raum.dazu({ x0: x - r, x1: x + r, z0: z - r, z1: z + r, y0: 0, y1: h }); k(...LEBEN.kaffee.ort, 0.75, 1.3); for (const [x, z] of LEBEN.saeulen) k(x, z, 0.5, 3); k(...LEBEN.karussell.kasten, 0.35, 1.3); }
  }
  nachricht() {
    const text = METRO[this.w.s.gesagt.news] || NACHRICHT0; for (const { c, t } of this.tafeln || []) { const x = c.getContext('2d'), w = c.width; x.fillStyle = '#f5e9d3'; x.fillRect(0, 0, w, c.height); x.fillStyle = '#a3423d'; x.fillRect(0, 0, w, 118); x.fillStyle = '#f5e9d3'; x.font = 'italic 900 78px "Barlow Condensed", sans-serif'; x.fillText('METRO 9', 26, 86); x.fillStyle = '#191724'; x.font = 'italic 800 45px "Barlow Condensed", sans-serif'; let z = '', y = 182; for (const q of text.split(' ')) { if (x.measureText(z + q).width > w - 52) { x.fillText(z, 26, y); y += 48; z = ''; } z += q + ' '; } x.fillText(z, 26, y); x.fillStyle = '#42dccb'; x.fillRect(26, y + 24, 120, 8); x.fillStyle = '#5a5068'; x.font = '600 24px "Barlow Condensed", sans-serif'; x.fillText('Live from Brooklyn', 26, c.height - 30); t.needsUpdate = true; }
  }
  // who of the heroes is outside at this hour
  draussen() {
    const z = this.S.d.spiel.zeit, ich = this.S.d.spiel.heldId, links = this.w.s.helden || {}; if (!this.w.offen) return [];
    // who you left somewhere lives there now, at every hour; the others keep to their usual places
    return [...ALLTAG.filter((q) => q.held !== ich && !links[q.held] && q.zeiten.includes(z)), ...this.S.d.waehlbar.filter((h) => h !== ich && links[h] && TAETIG[h]).map((h) => this._npc(h, links[h]))];
  }
  _npc(held, da) {
    let n = this.npc.get(held); if (!n || n.von !== String(da)) { const [x, z, y] = nahe(this.S.d.raum, da); n = { held, von: String(da), heim: da, ort: [x, z], hoehe: y, satz: ALLTAG.find((q) => q.held === held)?.satz || TAETIG[held].map((q) => q[1]), npc: true }; this.npc.set(held, n); }
    return n;
  }
  // a left hero: does something for a while, strolls a few steps, takes up the next thing
  _lebe(n, g) {
    const B = this.b, raum = this.S.d.raum; let o = null;
    const tut = () => {
      const [szene] = waehle(TAETIG[n.held], n.szene); n.szene = szene; B.raeume(g + '_tut');
      const s = B.szene({ held: n.held, ort: n.ort, hoehe: n.hoehe, szene, dreh: blickfrei(raum, [...n.ort, n.hoehe]) }, g + '_tut', o); if (!s) return; o = s.fig; let t = 0, dauer = 14 + Math.random() * 12;
      B._dazu(new THREE.Group(), (_, dt) => { s.lauf(t += dt); if (t > dauer) geh(); }, g + '_tut').eigen = true;
    };
    const geh = () => {
      const [x, z, y] = nahe(raum, n.heim, Math.random, 2, 7), k = { x: n.ort[0], y: n.hoehe + 0.05, z: n.ort[1], vy: 0, r: 0.35, h: 1.7, boden: true }, T = () => o.teil; B.raeume(g + '_tut'); let t = 0;
      o.rotation.set(0, o.rotation.y, 0, 'XYZ'); if (!o.leben) for (const b of ['rumpf', 'kopf', 'arm_l', 'arm_r']) T()[b]?.rotation.set(0, 0, 0);
      const d = B._dazu(o, (_, dt) => {
        const dx = x - k.x, dz = z - k.z, l = Math.hypot(dx, dz); t += dt; d.tempo = 1.4; if (l > 0.4 && t < 7) { raum.bewege(k, dx / l * 1.4 * dt, dz / l * 1.4 * dt, dt); o.rotation.y = Math.atan2(dx, dz); }
        o.position.set(k.x, k.y, k.z); n.ort = [k.x, k.z]; n.hoehe = k.y; if (!o.leben) for (const [b, v] of [['bein_l', 1], ['bein_r', -1]]) T()[b].rotation.x = Math.sin(t * 5) * 0.4 * v;
        if (l <= 0.4 || t >= 7) { if (!o.leben) for (const b of ['bein_l', 'bein_r']) T()[b].rotation.x = 0; B.raeume(g + '_tut'); tut(); }
      }, g + '_tut');
    };
    tut(); return !!o;
  }
  // before a hero change: nobody may stand twice
  fort() { for (const g of this.da.values()) { this.b.raeume(g); this.b.raeume(g + '_tut'); } this.da.clear(); this.npc.clear(); }
  // ---------- what can be done here → { text, tu } ----------
  nah(ort) {
    const S = this.S, d = S.d, G = this.w.s.gesagt, ich = d.spiel.heldId, P = LEBEN, h = this.draussen().find((q) => weg(ort, q.ort) < 2.6), y = d.spieler.k.y; if (y > 2.4 || y < -1) return null;
    if (ich === 'ballast' && !G.mias_karte && weg(ort, P.karussell.karte) < 1.9) return { text: 'Pick up the old ticket', tu: () => { G.mias_karte = 1; this.b.raeume('karte'); d.anzeige.rede(d.name('ballast'), KARUSSELL.ballast, 6); this.klang.zettel(); S.sichere(); } };
    if (h) return { text: `Talk to ${d.name(h.held)}`, tu: () => { const satz = h.satz[(this.nr = (this.nr || 0) + 1) % h.satz.length]; d.anzeige.rede(d.name(h.held), satz, 3.8); d.sprich(h.held, satz); const q = this.b.dinge.find((e) => mimikVon(e.o) && Math.hypot(e.o.position.x - h.ort[0], e.o.position.z - h.ort[1]) < 2); if (q) { mimikVon(q.o).zeige('freude', 0.35, 3.6).rede(Math.min(3.4, 0.5 + satz.length * 0.055)); } } };
    if (weg(ort, P.kaffee.ort) < 2.3) return { text: 'Buy a coffee', tu: () => { d.held.heile(40); this.klang.kaffee(); d.anzeige.rede(P.kaffee.name, KAFFEE[ich] || KAFFEE.funke, 4); } };
    const b = SITZE.find((q) => weg(ort, q.ort) < 1.9); if (b) return { text: 'Sit down', tu: () => this.setze(b) };
    if (weg(ort, P.karussell.kasten) < 1.9 && !G.karussell) return { text: 'Repair the carousel', tu: () => { G.karussell = 1; if (this.kar) this.kar.an = true; this.lampe.material.color.setRGB(0.4, 3, 0.9); this.klang.reparieren(); d.anzeige.rede(d.name(ich), ich === 'ballast' ? 'There. She would have clapped now.' : KARUSSELL[ich], 5); S._vertrauen(this.w.vertraue('station', 5), 5); S.sichere(); } };
    if (G.karussell_zu && weg(ort, P.karussell.ort) < 10) return { text: 'Ask the repair crew', tu: () => d.anzeige.rede('Mechanic', 'Fuse, belt, one bearing. Give us a few minutes. Nobody rides before I do.', 4) };
    if (G.karussell && weg(ort, P.karussell.ort) < 8) return { text: 'Ride the carousel', tu: () => this.reite() };
    return null;
  }
  // ---------- sitting: the weapon goes down, the display goes away ----------
  _hin(s) { const d = this.S.d; if (this.S.alarm.stufe) { d.anzeige.hinweis('Not while AEGIS is looking for you', 2.4); return false; } this.sitz = { t: 0, gx: 0, gy: 0, ...s }; d.spieler.gesperrt = true; d.eingabe.feuer = false; this.S.karte.tafel(null); this.S.karte.still(true); this.klang.setzen(); this.von = d.kamera.position.clone(); this.vonQ = d.kamera.quaternion.clone(); return true; }
  auf(still = false) { const s = this.sitz, d = this.S.d; if (!s) return; this.sitz = null; d.spieler.gesperrt = false; if (!still) this.klang.aufstehen(); this.b.raeume('bankgast'); if (this.S.himmel === 'eskalation' && s.riss) this.S.himmel = null; this.S.karte.still(!!this.S.stillAn); this.S.karte.griff(null); if (!still && s.ab) d.spieler.setzeOrt(s.ab[0], s.ab[1], s.ab[2], this.S.boden(s.ab[0], s.ab[1]) + 0.1); }
  setze(b) { const [x, z] = b.ort, g = b.blick, f = [Math.sin(g), Math.cos(g)], y = this.S.boden(x + f[0] * 0.9, z + f[1] * 0.9); this._hin({ art: 'bank', b, y, g, ab: [x + f[0] * 0.95, z + f[1] * 0.95, g + Math.PI] }); }
  reite() { this._hin({ art: 'pferd', w: 0, ab: [LEBEN.karussell.kasten[0] - 1.4, LEBEN.karussell.kasten[1], -Math.PI / 2] }); }
  // before the player moves; → true while seated
  vor(dt, druck) {
    const s = this.sitz, S = this.S, d = S.d, e = d.eingabe; if (!s) return false; s.gx = Math.max(-1.5, Math.min(1.5, s.gx - e.bx)); s.gy = Math.max(-0.5, Math.min(0.6, s.gy - e.by)); e.bx = e.by = 0; const zeitweg = s.art === 'bank' && s.t > 3 && e.einmal.has('sprung'); e.einmal.clear(); e.feuer = false;
    if (s.t > 0.8 && druck) { this.auf(); return true; }
    if (zeitweg && !s.weiter) { s.weiter = true; this.klang.zeit(); S._blende(() => { const n = TAGE[(TAGE.indexOf(d.spiel.zeit) + 1) % 4]; d.setzeZeit(n); this.w.s.zeit = n; S._stadt(); s.weiter = false; s.t = 3; S.sichere(); }); }
    S.karte.griff(s.t > 0.8 && s.t < 6 ? 'Stand up' : null); if (s.art === 'bank' && s.t > 6 && s.t < 6.1) d.anzeige.hinweis(d.handy ? 'Jump: let the time pass' : 'Space: let the time pass', 4); return true;
  }
  kamera(dt) {
    const s = this.sitz; if (!s) return; const d = this.S.d, C = d.kamera; s.t += dt; let x, y, z, g, n = 0;
    if (s.art === 'bank') { const f = [Math.sin(s.g), Math.cos(s.g)], [bx, bz] = s.b.ort; x = bx - f[1] * 0.45; z = bz + f[0] * 0.45; y = s.y + AUGE + 0.012 * Math.sin(s.t * 1.3); g = s.g + Math.PI; const k = s.gast ? weich(Math.max(0, Math.min(1, (s.t - s.gast) / 2))) * (1 - weich(Math.max(0, Math.min(1, (s.t - s.gast - 13.5) / 2.5)))) : 0; g += 0.92 * k; n = -0.03; this._gast(s); }
    else if (s.art === 'pferd') { const v = this.kar ? this.kar.v : 0.42, r = REIT_R, w = s.w = this.kar ? -this.kar.dreh + Math.PI / 6 : s.w - v * dt, [cx, cz] = LEBEN.karussell.ort; x = cx + Math.cos(w) * r; z = cz + Math.sin(w) * r; y = 2.95 + (this.kar ? this.kar.hub(gruppe(1)) : 0); g = Math.atan2(-Math.sin(w), Math.cos(w)); }
    this.hq ||= new THREE.Quaternion(); this.he ||= new THREE.Euler(0, 0, 0, 'YXZ'); this.he.set(n + s.gy, g + s.gx, 0); this.hq.setFromEuler(this.he); const k = weich(Math.min(1, s.t / 0.9)); C.position.set(this.von.x + (x - this.von.x) * k, this.von.y + (y - this.von.y) * k, this.von.z + (z - this.von.z) * k); C.quaternion.copy(this.vonQ).slerp(this.hq, k);
  }
  _gast(s) {
    const S = this.S, d = S.d, G = this.w.s.gesagt, [bx, bz] = s.b.ort, f = [Math.sin(s.g), Math.cos(s.g)]; if (!this.w.offen || s.drinnen) return;   // at home nobody joins and no sky opens
    if (!s.gast && !s.allein && s.t > 9) {
      if (G.bank && Math.random() < 0.35) { s.allein = true; } else {
        const L = d.waehlbar.filter((h) => h !== d.spiel.heldId && h !== s.letzter && h !== G.bank && BANK[h]), h = eins(L), o = this.b.held(h); s.allein = !o; if (o) { const st = h === 'ballast', T = o.teil || {}; if (T.waffe) T.waffe.visible = false; if (T.chalk_waffe) T.chalk_waffe.visible = false; const [weit, tief, dreh] = SITZT[h]; this.b.ort(o, bx + f[1] * weit, bz - f[0] * weit, s.g - dreh); if (!st) { o.position.y -= tief; if (!o.leben) for (const b of ['bein_l', 'bein_r']) if (T[b]) T[b].rotation.x = -1.42; if (!o.leben) { if (T.arm_l) T.arm_l.rotation.x = -0.5; if (T.arm_r) T.arm_r.rotation.x = -0.5; } } const y0 = o.position.y; this.b._dazu(o, () => { o.position.y = y0 + 0.006 * Math.sin(this.b.t * 1.6); if (T.kopf && !o.leben) T.kopf.rotation.y = 0.35 * Math.sin(this.b.t * 0.35); }, 'bankgast').sitzt = !st; s.gast = s.t; s.wer = h; s.text = eins(BANK[h]); s.nr = 0; G.bank = h; } }
    }
    if (s.gast && s.nr < 4 && s.t > s.gast + 1.6 + s.nr * 4) { const n = s.nr++; if (n < 3) d.anzeige.rede(d.name(s.wer), s.text[n], 3.6); else d.anzeige.rede(d.name(d.spiel.heldId), BANK_ANTWORT[d.spiel.heldId], 3.4); }
    // once, in the evening: over Downtown the sky opens
    const abend = ['abend', 'nacht'].includes(d.spiel.zeit); if (abend && !G.riss && s.t > (s.gast || 9) + 20 && Math.cos(s.g) < -0.5) { G.riss = 1; s.riss = s.t; S.himmel = 'eskalation'; d.klang.donner(true); d.bild.schlag(); S._funk('zentrale', 'All units: something just opened over Downtown. Stay where you are. Watch it.'); }
    if (s.riss && s.t > s.riss + 18) { S.himmel = null; s.riss = null; }
  }
  // the event at the carousel: it stops; afterwards the fire brigade and a repair crew, closed; then it turns again and METRO 9 says so
  sperre() { this.w.s.gesagt.karussell_zu = 1; this.zuUhr = 240; if (this.kar) this.kar.an = false; this._mannschaft(true); }
  _mannschaft(feuerwehr = false) {
    const B = this.b, [x, z] = LEBEN.karussell.kasten; B.raeume('kar_zu'); for (const [a, b, i, h, f] of [[x - 2, z + 2.2, 3, '#ffbc48', 0x3f6f86], [x - 2.4, z - 1.7, 5, '#ffbc48', 0x8a5a3a], ...(feuerwehr ? [[x - 5, z + 4, 'wehr3'], [x - 6, z + 2.6, 'wehr2']] : [])]) { if (!h) { B.steht(B.wehrmann(i, a, b, { gruppe: 'kar_zu', gier: 1.4 }), 1.4); continue; } const m = B.steht(B.mensch(a, b, i, { gruppe: 'kar_zu', farbe: f, gier: 1.4 }), 1.4); B.helm(m.fig, h); }
    for (let i = 0; i < 4; i++) { const o = new THREE.Group(), r = stoff('#ad3946', 0.5), w = stoff('#f5e3bc', 0.6); for (let k = 0; k < 6; k++) o.add(K(0.25, 0.2, 0.05, k % 2 ? w : r, -0.625 + k * 0.25, 0.86, 0)); for (const s of [-0.6, 0.6]) o.add(K(0.06, 0.95, 0.06, w, s, 0.48, 0), K(0.08, 0.05, 0.5, w, s, 0.03, 0)); B.ort(o, x - 3.2, z + [-1.6, 2.2, 5.2, 8.2][i], Math.PI / 2 + 0.06 * (i % 2)); B._dazu(o, null, 'kar_zu').eigen = true; }
  }
  schritt(dt, ort) {
    this.riss.schritt(dt, this.b.dinge.flatMap((q) => q.o.userData.waende || []), ort);   // the rift walls, whoever put them up
    { const G = this.w.s.gesagt, J = this.S.ein.jetzt; if (this.kar) this.kar.an = !!G.karussell && !G.karussell_zu && !(J && J.e.danach === 'karussell'); if (G.karussell_zu) { this.zuUhr = (this.zuUhr ?? 60) - dt; if (!this.b.dinge.some((q) => q.gruppe === 'kar_zu')) this._mannschaft(); if (this.zuUhr <= 0 && weg(ort, LEBEN.karussell.ort) > 24) { delete G.karussell_zu; this.zuUhr = undefined; this.b.raeume('kar_zu'); this.S.radio.push('karussell_auf'); this.S.sichere(); } } }
    if (this.kar) this.kar.schritt(dt, this.S.d.spiel.zeit, this.S.d.spieler.k);
    if (this.kar && this.kar.an) this.klang.karussell(dt, weg(ort, LEBEN.karussell.ort));
    // the heroes outside: there while somebody is close enough to see them
    const L = this.S.d.lauf.art === 'offen' ? this.draussen() : []; for (const h of new Set([...L.map((q) => q.held), ...this.da.keys()])) { const q = L.find((p) => p.held === h), da = this.da.get(h), soll = q && weg(ort, q.ort) < (da ? 75 : 62); if (soll && !da) { const g = 'alltag_' + h; if (q.npc) { if (this._lebe(q, g)) this.da.set(h, g); } else if (q.szene) { const s = this.b.szene({ held: q.held, ort: q.ort, szene: q.szene }, g); if (s) { let t = 0; this.da.set(q.held, g); this.b._dazu(new THREE.Group(), (_, dt2) => s.lauf(t += dt2), g); } } else { const o = this.b.held(q.held); if (o) { this.b.ort(o, ...q.ort, q.gier); this.b.steht(Object.assign(this.b._dazu(o, null, g), { fig: o }), q.gier); this.da.set(q.held, g); } } } else if (!soll && da) { this.b.raeume(da); this.b.raeume(da + '_tut'); this.da.delete(h); } }
  }
  halle() { const D = new Set(this.draussen().map((q) => q.held)); return HALLE.filter((q) => !D.has(q[0])); }
}
