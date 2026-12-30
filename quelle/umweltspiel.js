// Verbindet Helden, Stadt und Gefecht: Taste F (oder Tippen auf die Aufforderung), die Taten der Helden (TU) und was die Stadt daraus macht.
// Regeln: umwelt.js, Orte: umweltplan.js, Bild: umweltbild.js. main.js ruft vorher() vor dem Helden, nachher() danach und bild() je Bild auf.
// Neuer Held: Taten in umwelt.js eintragen und hier unter TU je Tat eine Funktion (o) → true, wenn sie gelungen ist.
import * as THREE from 'three';
import { Umwelt, UMWELT, TATEN, flug, mittelpunkt } from './umwelt.js';
import { umweltPlan, GRAFFITI } from './umweltplan.js';
import { Umweltbild, MARKEN } from './umweltbild.js';
import { schraegerKasten } from './kollision.js';
import { GRENZE } from './plan.js';

const V = () => new THREE.Vector3(), _o = V(), _d = V(), _p = V(), _n = V(), _q = V(), HOCH = new THREE.Vector3(0, 1, 0);
const PAPIER = [1, 0.96, 0.86], GOLD = [1, 0.74, 0.28], BUNT = [[0.18, 0.84, 0.78], [1, 0.37, 0.66], [1, 0.79, 0.19]];
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const SPRUCH = {
  falteAuto: ['It parks better this way.', 'Forty folds. Same as a crane.'], schild: ['Even a stop sign can listen.'], klingen: ['Bad news. Sharp edges.'], plakatTier: ['Run, little one.'], flicken: ['Nothing is lost while it can be folded.'], kraniche: ['Thank you, small ones.'],
  gesicht: ['Good boy. Now drive.', 'Who is a good taxi?'], sprungstreifen: ['Walk? Nah. Bounce.'], tuer: ['Every wall is a door I have not drawn yet.'], werbung: ['Fixed your ad. You are welcome.'], unterschrift: ['That one stays.'],
};

export class Umweltspiel {
  // d: { scene, raum, gefecht, bruch, klang, schuss, spieler, held, anzeige, eingabe, kamera, heldenspiel, heldenbild, lauf, merk, handy, schattenNeu(), stil(name), halt(s), heldId() }
  constructor(d) {
    this.d = d; this.regeln = new Umwelt(umweltPlan(), d.bruch); this.bildner = new Umweltbild({ scene: d.scene, umwelt: this.regeln, schattenNeu: d.schattenNeu, park: d.park });
    // Autos: ihre Kästen aus der Karte, dazu der Eintrag der Alarmanlage in bruch.js (gleiche Reihenfolge wie AUTOS_B)
    for (const o of this.regeln.liste) if (o.art === 'auto') { o.kasten = this._kaestenAn(o.x, o.z); o.alarm = d.bruch.autos[o.auto]; o.neuKasten = []; }
    this.funde = new Set((d.merk.hol('chalk_graffiti') || '').split(',').filter(Boolean).map(Number)); this.tags = new Set((d.merk.hol('chalk_unterschriften') || '').split(',').filter(Boolean).map(Number));
    this.ziel = null; this.suchUhr = 0; this.zeit = 0; this.traegt = null; this.fliegt = []; this.faehrt = []; this.schildLeben = 0; this.schildUhr = 0; this.lockt = null; this.tueren = []; this.zebras = []; this.wesen = []; this.warten = []; this.tuerUhr = 0; this.probe = {}; this.sprache = -99; this.kranUhr = 0; this.faltet = [];
    const el = this.el = document.createElement('div'); el.id = 'stadttat'; el.innerHTML = '<kbd></kbd><span></span>'; (document.getElementById('taste') || document.body).after(el); el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); d.eingabe.einmal.add('schau'); });
    this._tags();
  }
  _kaestenAn(x, z) { const L = new Set(), R = this.d.raum, Z = R.z; for (let ix = Math.floor((x - 3) / Z); ix <= Math.floor((x + 3) / Z); ix++) for (let iz = Math.floor((z - 3) / Z); iz <= Math.floor((z + 3) / Z); iz++) for (const b of R.gitter.get(ix * 4096 + iz) || []) if (b.stahl && b.cx !== undefined && Math.hypot(b.cx - x, b.cz - z) < 0.45) L.add(b); return [...L]; }
  _tags() { for (const o of this.regeln.liste) { if (o.art === 'unterschrift' && this.tags.has(o.nr)) { o.fertig = true; this.bildner.signiere(o); } if (o.art === 'graffito') o.fertig = this.funde.has(o.nr) && o.geweckt; } }
  get an() { return !!this.d.gefecht.bruch; }
  neu() {
    this.ablegen(); const B = this.bildner; B.raeume(); this.regeln.neu();
    for (const o of this.regeln.liste) { if (o.art === 'auto') this._heim(o); o.geweckt = false; } if (this.d.bruch) for (const o of this.d.bruch.liste) o.geflickt = 0; this._tags(); this.probe = {}; this.zeit = 0; this.sprache = -99;
  }
  // was der Held in der Hand hat oder gerade lenkt, fallen lassen (Tod, Heldenwechsel)
  ablegen() {
    if (this.traegt) { const o = this.traegt; this.traegt = null; this._heim(o); } this.schildLeben = 0; this.bildner.schildHand(null); this.ziel = null; this._zeige(null);
    for (const L of this.wesen) this.bildner.entlasse(L.L); for (const F of this.fliegt) this._heim(F.o); for (const F of this.faehrt) this._stelle(F.o); this.wesen = []; this.fliegt = []; this.faehrt = []; this.faltet = []; this.warten = []; this._locke(null);
    for (const T of this.tueren) for (const x of T.bild) x.zu = true; this.tueren = []; for (const Z of [...this.zebras]) this._zebraAus(Z); this.zebras = [];
  }
  _heim(o) { if (!o.dyn) return; o.dyn = false; o.x = o.x0; o.y = o.y0; o.z = o.z0; o.a = o.a0; o.weg = false; for (const b of o.neuKasten) this.d.raum.raus(b); o.neuKasten = []; for (const b of o.kasten) b.aus = false; const A = this.bildner.auto(o); A.g.visible = false; if (A.gesicht) A.gesicht.visible = false; this.bildner.parkt(o, true); if (o.alarm) { o.alarm.x = o.x; o.alarm.z = o.z; o.alarm.a = o.a; o.alarm.weg = false; } }
  // den Wagen der Karte gegen den eigenen tauschen
  _loese(o) { const A = this.bildner.auto(o); for (const b of o.kasten) b.aus = true; for (const b of o.neuKasten) this.d.raum.raus(b); o.neuKasten = []; if (!o.dyn) { o.dyn = true; this.bildner.parkt(o, false); } A.g.visible = true; this._setzAuto(o, A); if (o.alarm) o.alarm.weg = true; return A; }
  _setzAuto(o, A, neig = 0, roll = 0) { A.g.position.set(o.x, o.y, o.z); A.g.rotation.set(roll, o.a, neig, 'YXZ'); }
  // steht wieder fest: Kästen, Alarm und Leitung an der neuen Stelle
  _stelle(o) {
    o.weg = false; const c = Math.cos(o.a), s = Math.sin(o.a), R = this.d.raum; o.neuKasten = [schraegerKasten(o.x, o.z, 5.2, 1.9, -o.a, o.y, o.y + 1, { deckung: true, art: 'stahl', stahl: true }), schraegerKasten(o.x - 0.33 * c, o.z + 0.33 * s, 2.1, 1.5, -o.a, o.y + 1, o.y + 1.46, { art: 'stahl', stahl: true })]; for (const b of o.neuKasten) R.dazu(b);
    if (o.alarm) { o.alarm.x = o.x; o.alarm.z = o.z; o.alarm.a = o.a; o.alarm.weg = false; } const A = this.bildner.auto(o); this.bildner.falte(A, 0); this._setzAuto(o, A); if (A.gesicht) A.gesicht.visible = false;
  }

  // ---------- kleine Helfer
  _ton(...a) { const K = this.d.klang; if (K.ctx) K._ton(...a); } _stoss(...a) { const K = this.d.klang; if (K.ctx) K._stoss(...a); } _folge(...a) { const K = this.d.klang; if (K.ctx) K._folge(...a); }
  _knister(n = 6, l = 0.24) { for (let i = 0; i < n; i++) this._stoss(0.04 + Math.random() * 0.05, 2400 + Math.random() * 3800, l * (0.6 + Math.random() * 0.6), 'bandpass', 1.4, { bei: i * 0.05 }); }
  _kratz(t = 0.5) { for (let i = 0; i < t / 0.08; i++) this._stoss(0.07, 2700 + (i % 2) * 700, 0.17, 'bandpass', 1.5, { bei: i * 0.08 }); }
  _sprich(tat) { const L = SPRUCH[tat]; if (!L || this.zeit - this.sprache < 12) return; this.sprache = this.zeit; const o = this.d.heldId() === 'ori'; this.d.anzeige.funk({ name: o ? 'ORI' : 'CHALK', farbe: o ? '#e8483a' : '#2fd6c8' }, L[Math.random() * L.length | 0]); }
  _beben(v) { const p = this.d.spieler; p.beben = Math.min(1.2, p.beben + v); }
  _boden(x, y, z) { const u = this.d.raum.strahl(x, y, z, 0, -1, 0, 30); return u ? y - u.t : 0; }
  _roboter() { return this.d.gefecht.schlacht.gegner.filter((g) => g.leben > 0 && !g.friedlich); }
  _fetzen(x, y, z, n) { const A = this.d.heldenspiel.aktiv, b = A && A.ansicht; _p.set(x, y, z); if (b && b.fetzen) b.fetzen(_p, n, 5); this.d.schuss.funkenWurf(_p, HOCH, Math.min(20, n), PAPIER, 5); }
  _farbe(x, y, z, n = 18) { _p.set(x, y, z); for (const f of BUNT) this.d.schuss.funkenWurf(_p, HOCH, n / 3 | 0, f, 5); }
  _spaeter(t, fn) { this.warten.push({ t, fn }); }
  _locke(k) { const G = this.d.gefecht; if (!k && this.lockt && G.lockt === this.lockt) G.lockt = null; this.lockt = k; }

  // ---------- TATEN
  TU = {
    // ---- Ori
    falteAuto: (o) => {
      this._loese(o); o.weg = true; this.traegt = o; o.faltT = 0; o.vonX = o.x; o.vonY = o.y; o.vonZ = o.z; o.vonA = o.a;
      this._knister(12, 0.34); this._stoss(0.5, 420, 0.4, 'lowpass', 0.8, { bis: 1400 }); this._ton('sine', 160, 520, 0.45, 0.12); this._fetzen(o.x, 1, o.z, 26); this._beben(0.25); this.d.heldenbild.ring(o.x, o.z, 3, PAPIER, 0.5, 0.1, o.y + 0.05); return true;
    },
    schild: (o) => { o.weg = true; o.ruht = 45; this.schildLeben = UMWELT.schild.leben; this.schildUhr = UMWELT.schild.dauer; this.bildner.schildHand(o.bild); this._knister(8, 0.3); this._ton('triangle', 420, 1240, 0.18, 0.12); this._fetzen(o.x, o.y + 2.2, o.z, 12); this.d.anzeige.hinweis('SIGN SHIELD · blocks shots from the front', 1.8); return true; },
    klingen: (o) => { const m = this.d.heldenspiel.aktiv.mag, K = UMWELT.klingen; if (!m) return false; m.zahl = Math.min(K.max, m.zahl + K.n); m.laedt = 0; o.ruht = K.pause; this._knister(9, 0.3); this._fetzen(o.x, o.y + 1, o.z, 30); this._folge([[880, 0, 0.06], [1175, 60, 0.06], [1568, 120, 0.12]], 'triangle', 0.1); this.d.anzeige.hinweis(`+${K.n} PAPER BLADES`, 1.4); return true; },
    plakatTier: (o) => { const A = this.d.heldenspiel.aktiv, nx = Math.sin(o.a), nz = Math.cos(o.a); if (!A.stadt) return false; o.weg = true; o.ruht = UMWELT.plakat.pause; A.stadt.fuchs(o.x + nx * 0.7, o.y + 1, o.z + nz * 0.7, Math.atan2(-nx, -nz)); this._knister(9, 0.3); this._fetzen(o.x + nx * 0.2, o.y + 1.6, o.z + nz * 0.2, 22); this._ton('sawtooth', 520, 880, 0.09, 0.05); this._ton('sawtooth', 700, 420, 0.12, 0.05, { bei: 0.12 }); return true; },
    flicken: (o) => {
      const B = this.d.bruch; if (!B.flicke(o.id)) return false; o.geflickt = UMWELT.flicken.dauer; const h = o.h * 0.5; this._knister(12, 0.32); this._folge([[523, 0, 0.1], [784, 90, 0.1], [1047, 180, 0.24]], 'triangle', 0.12); _p.set(o.x, o.y + h, o.z); this.d.schuss.funkenWurf(_p, HOCH, 30, GOLD, 6); this._fetzen(o.x, o.y + h, o.z, 24); this.d.heldenbild.ring(o.x, o.z, 1.8, GOLD, 0.5, 0.1, o.y + 0.05); this.d.anzeige.hinweis(`Folded back for ${UMWELT.flicken.dauer} s`, 1.4); return true;
    },
    // ---- Chalk
    gesicht: (o) => { const A = this._loese(o); this.bildner.gesicht(A).visible = true; o.weg = true; this.faehrt.push({ o, A, t: -UMWELT.fahrt.mal, v: 0, schon: new Set(), k: { x: o.x, y: o.y, z: o.z, vy: 0, r: 1, h: 1.3, boden: true }, spur: 0, fest: 0 }); this._kratz(0.5); this._farbe(o.x + Math.cos(o.a) * 2.6, 1, o.z - Math.sin(o.a) * 2.6); this._ton('square', 392, 392, 0.12, 0.08, { bei: 0.5 }); this._ton('square', 494, 494, 0.24, 0.08, { bei: 0.64 }); return true; },
    sprungstreifen: (o) => {
      const Z = this.bildner.zebra(o); Z.t = 0; Z.sprung = 0; this.zebras.push(Z); o.ruht = UMWELT.zebra.dauer + UMWELT.zebra.abkling; this._kratz(0.35);
      o.streifen.forEach((s, i) => this._spaeter(0.05 * i, () => { { const f = 330 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + (i / 5 | 0)); this._ton('triangle', f, f, 0.12, 0.1); }; this._farbe(s.x, 0.4, s.z, 6); for (const g of this._roboter()) if (!g.a.flug && Math.abs(g.k.x - s.x) < s.w / 2 + g.a.r && Math.abs(g.k.z - s.z) < s.d / 2 + g.a.r && g.k.y < 1) this._wirf(g, 0, UMWELT.zebra.wurf, 0, 30); })); return true;
    },
    tuer: (o) => {
      const p = this.regeln.liste.find((q) => q.art === 'wand' && q.paar === o.paar && q !== o); o.weg = p.weg = true; o.ruht = p.ruht = UMWELT.tuer.dauer; const T = { a: o, b: p, bild: [this.bildner.tuer(o), this.bildner.tuer(p)], t: 0 }; this.tueren.push(T); this._kratz(0.55); this._ton('sine', 220, 660, 0.5, 0.12, { bei: 0.3 }); this._folge([[523, 520, 0.12], [659, 600, 0.12], [988, 700, 0.3]], 'triangle', 0.09); this._farbe(o.x + Math.sin(o.a) * 0.2, 1.6, o.z + Math.cos(o.a) * 0.2, 30); this.d.anzeige.hinweis('Walk through', 1.6); return true;
    },
    werbung: (o) => { o.ruht = UMWELT.werbung.pause; this.bildner.uebermale(o, true); this._spaeter(UMWELT.werbung.pause - 0.2, () => this.bildner.uebermale(o, false)); const nx = Math.sin(o.a), nz = Math.cos(o.a); this._locke({ x: o.x + nx * 0.6, y: this._boden(o.x + nx, 2, o.z + nz), z: o.z + nz * 0.6, h: 1.8, r: 0.3, vx: 0, vz: 0, boden: true, falsch: true, bis: UMWELT.werbung.dauer }); this._kratz(0.5); this._farbe(o.x + nx * 0.2, 1.8, o.z + nz * 0.2, 24); this._ton('square', 330, 520, 0.16, 0.07, { bei: 0.4 }); this.d.anzeige.hinweis('They hate it. They cannot look away.', 1.8); return true; },
    unterschrift: (o) => { this.tags.add(o.nr); this.d.merk.setz('chalk_unterschriften', [...this.tags].join()); o.fertig = true; this.bildner.signiere(o); this._kratz(0.8); this._farbe(o.x + Math.sin(o.a) * 0.3, 1.7, o.z + Math.cos(o.a) * 0.3, 40); this._folge([[392, 300, 0.12], [523, 400, 0.12], [784, 520, 0.3]], 'triangle', 0.12); this.d.anzeige.hinweis(`SIGNED · ${this.tags.size} of ${this.regeln.liste.filter((q) => q.art === 'unterschrift').length} · it stays`, 2.2); return true; },
    graffito: (o) => {
      const G = GRAFFITI[o.nr], neu = !this.funde.has(o.nr); o.fertig = o.geweckt = true; this.funde.add(o.nr); this.d.merk.setz('chalk_graffiti', [...this.funde].join()); this._kratz(0.7); const nx = Math.sin(o.a), nz = Math.cos(o.a); this._farbe(o.x + nx * 0.3, 1.7, o.z + nz * 0.3, 42); this.d.heldenbild.ring(o.x + nx, o.z + nz, 3, BUNT[2], 0.6, 0.1, o.y + 0.05);
      this.d.anzeige.hinweis(`${G.name} · ${this.funde.size} of ${GRAFFITI.length} hidden drawings`, 2.6); if (neu) { this.sprache = this.zeit; this.d.anzeige.funk({ name: 'CHALK', farbe: '#2fd6c8' }, G.text); } this._spaeter(0.5, () => this.WECKE[G.was](o, nx, nz)); return true;
    },
  };
  // was in den versteckten Zeichnungen steckt
  WECKE = {
    krone: (o) => { const H = this.d.held; H.heile(999); H.panzer = Math.min(H.panzerMax + 60, H.panzer + 60); const b = this.d.heldenspiel.aktiv.blatt; if (b) b.farbe = 100; this._folge([[523, 0, 0.12], [659, 100, 0.12], [784, 200, 0.12], [1047, 300, 0.4]], 'square', 0.07); this.d.heldenbild.ring(this.d.spieler.k.x, this.d.spieler.k.z, 2.5, GOLD, 0.8, 0.14, this.d.spieler.k.y); void o; },
    ratten: (o, nx, nz) => { for (let i = 0; i < 6; i++) this._wese('ratte', 0.95, 0.6, { x: o.x + nx * 0.6 + nz * (i - 2.5) * 0.4, y: o.y, z: o.z + nz * 0.6 - nx * (i - 2.5) * 0.4, vx: nx * 4, vz: nz * 4, hopp: 11, wackel: 0.09 }, 14, this._ratte); this._ton('square', 1400, 1900, 0.1, 0.05); this._ton('square', 1700, 1200, 0.12, 0.05, { bei: 0.12 }); },
    radio: (o) => { const L = this._roboter().filter((g) => Math.hypot(g.k.x - o.x, g.k.z - o.z) < 35); for (const g of L) { this.d.gefecht.schlacht.betaeube(g, 5.5); g.tanzt = 5.5; } for (let i = 0; i < 12; i++) { this._ton('sine', 120, 45, 0.18, 0.4, { bei: i * 0.44 }); this._stoss(0.05, 5200, 0.12, 'highpass', 0.8, { bei: i * 0.44 + 0.22 }); this._ton('square', [220, 262, 330, 262][i % 4], [220, 262, 330, 262][i % 4], 0.13, 0.05, { bei: i * 0.44 + 0.11 }); } this.d.anzeige.hinweis(L.length ? `${L.length} ROBOT${L.length > 1 ? 'S DANCE' : ' DANCES'}` : 'No audience. Still a banger.', 2); },
    fisch: (o, nx, nz) => { this._wese('fisch', 6.4, 3.6, { x: o.x + nx, y: o.y + 0.2, z: o.z + nz, vx: nx * 8, vz: nz * 8, wackel: 0.12, f: 1 }, 3.2, this._fisch); this._ton('sine', 90, 210, 1.2, 0.25); this._ton('sine', 210, 120, 1, 0.16, { bei: 0.9 }); },
    tauben: (o, nx, nz) => { for (let i = 0; i < 14; i++) this._wese('taube', 0.6, 0.48, { x: o.x + nx * 0.5 + (Math.random() - 0.5) * 1.6, y: o.y + 1 + Math.random(), z: o.z + nz * 0.5 + (Math.random() - 0.5) * 1.6, vx: nx * 3 + (Math.random() - 0.5) * 5, vz: nz * 3 + (Math.random() - 0.5) * 5, wackel: 0.5, w: i * 0.45 }, 9 + Math.random() * 2, this._taube); const A = this.d.heldenspiel.aktiv; for (const g of this._roboter()) if (Math.hypot(g.k.x - o.x, g.k.z - o.z) < 70 && A.nass) A.nass.treffer(g, true); for (let i = 0; i < 8; i++) this._stoss(0.08, 900 + i * 120, 0.16, 'bandpass', 0.9, { bei: i * 0.07 }); this.d.anzeige.hinweis('The pigeons mark every robot nearby', 2); },
    tuer: () => { const s = this.d.spieler; this._folge([[392, 0, 0.2], [523, 180, 0.2], [659, 360, 0.6]], 'sine', 0.14); this._spaeter(0.35, () => { s.setzeOrt(37, -31.8, 0, 2.9); this.d.gefecht.sammler('herz', 35, -31.8, 40, 2.8); this.d.gefecht.sammler('herz', 39, -31.8, 40, 2.8); this._farbe(37, 3.6, -31.8, 40); s.fovKick = 7; this.d.anzeige.hinweis('The first door still works', 2.4); }); },
  };
  _wese(name, b, h, k, rest, fn) { const L = this.bildner.belebe(name, b, h, k); this.wesen.push({ L, k, rest, fn, schon: new Set() }); return k; }
  _wirf(g, x, y, z, schaden = 0) { const S = this.d.gefecht.schlacht; if (schaden) S.treffe(g, schaden, false, false, 2, { x, y: Math.min(y, 4), z }); if (g.leben <= 0 || g.boss || g.a.flug || g.a.schwer) return; g.stoss = { x, z, t: 0.45 }; g.k.vy = y; g.k.boden = false; }
  _ratte = (W, dt) => { const k = W.k; let z = null, w = 40; for (const g of this._roboter()) { const l = Math.hypot(g.k.x - k.x, g.k.z - k.z) + (W.schon.has(g) ? 14 : 0); if (l < w && !g.a.flug) { w = l; z = g; } } const s = z ? Math.atan2(z.k.x - k.x, z.k.z - k.z) : Math.atan2(k.vx, k.vz) + Math.sin(this.zeit * 5) * dt * 3, f = 1 - Math.exp(-7 * dt); k.vx += (Math.sin(s) * 9.5 - k.vx) * f; k.vz += (Math.cos(s) * 9.5 - k.vz) * f; const c = W.c || (W.c = { x: k.x, y: k.y, z: k.z, vy: 0, r: 0.22, h: 0.4, boden: true }); this.d.raum.bewege(c, k.vx * dt, k.vz * dt, dt, null, GRENZE); k.x = c.x; k.y = c.y; k.z = c.z; W.biss = (W.biss || 0) - dt; if (z && w < z.a.r + 0.6 && W.biss <= 0) { W.biss = 0.8; W.schon.add(z); this.d.gefecht.schlacht.treffe(z, 24, false, false, 1, null); this._farbe(k.x, k.y + 0.6, k.z, 9); this._ton('square', 1500, 900, 0.05, 0.04); } };
  _fisch = (W) => { const k = W.k; k.f = klemm((3.2 - W.rest) / 0.4) * klemm(W.rest / 0.3) || 0.01; k.y = 0.2 + Math.sin((3.2 - W.rest) * 2.4) * 0.9; for (const g of this._roboter()) if (!W.schon.has(g) && Math.hypot(g.k.x - k.x, g.k.z - k.z) < 2.8 + g.a.r) { W.schon.add(g); this._wirf(g, k.vx * 1.3, 7, k.vz * 1.3, 110); this._farbe(g.k.x, g.k.y + 1, g.k.z, 15); } if (W.rest < 0.12 && !W.platsch) { W.platsch = true; const y = this._boden(k.x, 2, k.z); this.d.bruch.pfuetze(k.x, y, k.z); this._farbe(k.x, 1, k.z, 45); this._stoss(0.7, 700, 0.6, 'lowpass', 0.6, { bis: 200 }); this._beben(0.4); } };
  _taube = (W, dt) => { const k = W.k; k.vx += Math.sin(this.zeit * 2 + k.w) * 9 * dt; k.vz += Math.cos(this.zeit * 2 + k.w) * 9 * dt; k.y += (2.4 + Math.sin(this.zeit * 11 + k.w) * 1.4) * dt; };

  // ---------- je Bild, vor dem Helden: Aufforderung, Taste, Werfen
  vorher(dt, darf) {
    const { eingabe, spieler, kamera, lauf, raum } = this.d, H = this.d.heldId(), T = TATEN[H]; if (!T) { if (this.ziel) this._zeige(null); this.ziel = null; return; }
    const F = eingabe.war('schau'), k = spieler.k; if (!darf || lauf.tot || (this.griff ??= document.getElementById('of-griff'))?.classList.contains('an')) { this._zeige(null); this.ziel = null; return; }
    kamera.getWorldPosition(_o); kamera.getWorldDirection(_d);
    if (this.traegt) { this._zeige('Throw it'); this.ziel = null; if (this.traegt.faltT >= UMWELT.auto.falten && (F || eingabe.feuer)) { eingabe.feuer = false; this._wurf(); } else if (eingabe.feuer) eingabe.feuer = false; return; }
    if ((this.suchUhr -= dt) <= 0) { this.suchUhr = 0.08; this.ziel = this.regeln.naechstes(H, _o, _d, (t, o) => this._sichtbar(t, o, k, raum)); }
    this._zeige(this.ziel ? this.ziel.t.text : null); if (F && this.ziel) this.tu(this.ziel.t, this.ziel.o);
  }
  _sichtbar(t, o, k, raum) { if (t.id === 'klingen') { const m = this.d.heldenspiel.aktiv.mag; if (!m || m.zahl >= UMWELT.klingen.max) return false; } if (t.id === 'schild' && this.schildLeben > 0) return false; if (o.art === 'zebra') return true; const m = mittelpunkt(o), nx = Math.sin(o.a) * 0.3, nz = Math.cos(o.a) * 0.3, an = /plakat|wand|graffito|unterschrift/.test(o.art); if (an && (_o.x - o.x) * nx + (_o.z - o.z) * nz < 0) return false; if (o.art === 'auto') return this.bildner.autoDa(o); if (t.kaputt || o.art === 'zeitung') return true; return raum.sicht(_o.x, _o.y, _o.z, m.x + (an ? nx : 0), m.y, m.z + (an ? nz : 0)); }
  tu(t, o) { if (!this.regeln.geht(t, o) || !this.TU[t.id](o)) return false; this.probe[t.id] = (this.probe[t.id] || 0) + 1; this._sprich(t.id); this.suchUhr = 0; this.ziel = null; return true; }
  _zeige(text) { if (text === this.text) return; this.text = text; this.el.classList.toggle('an', !!text); if (text) { this.el.firstChild.textContent = this.d.handy ? 'TAP' : this.d.taste ? this.d.taste('schau') : 'F'; this.el.lastChild.textContent = text; } }
  _wurf() {
    const o = this.traegt, W = UMWELT.auto; this.traegt = null; this.d.gefecht.zielhilfe(_o, _d); const A = this.bildner.auto(o); this.fliegt.push({ o, A, p: { x: A.g.position.x, y: A.g.position.y, z: A.g.position.z, vx: _d.x * W.flug, vy: _d.y * W.flug + 2.2, vz: _d.z * W.flug }, t: 0, dreh: 0 });
    this.d.klang.schwung && this.d.klang.schwung(true); this._stoss(0.35, 900, 0.36, 'bandpass', 0.7, { bis: 300 }); this.d.spieler.fovKick = 4; const b = this.d.heldenspiel.aktiv.ansicht; if (b && b.pose) b.pose('wurf', 0.4);
  }
  // ---------- je Bild, nach dem Helden: alles, was sich bewegt
  nachher(dt) {
    if (!(dt > 0)) return; this.zeit += dt; const { gefecht, spieler } = this.d, S = gefecht.schlacht, k = spieler.k;
    for (let i = this.warten.length - 1; i >= 0; i--) if ((this.warten[i].t -= dt) <= 0) this.warten.splice(i, 1)[0].fn();
    for (const e of this.regeln.schritt(dt, S.felder)) {
      if (e.typ === 'brennt') { this.d.klang.zuendflamme && this.d.klang.zuendflamme(); this.bildner.uebermale(e.o, false); } else if (e.typ === 'asche') { _p.set(e.o.x, e.o.y + 1, e.o.z); this.d.schuss.funkenWurf(_p, HOCH, 26, [0.35, 0.3, 0.32], 3); }
      else if (e.typ === 'zerfaellt') { this._knister(6, 0.2); this._fetzen(e.o.x, e.o.y + 1, e.o.z, 14); }
    }
    for (const o of this.regeln.liste) if (o.brand > 0 && Math.random() < dt * 22) { const b = o.art === 'zeitung' ? 0.8 : 0.4; _p.set(o.x + Math.cos(o.a) * (Math.random() - 0.5) * b * 2 + Math.sin(o.a) * 0.12, o.y + 0.6 + Math.random() * 1.3, o.z - Math.sin(o.a) * (Math.random() - 0.5) * b * 2 + Math.cos(o.a) * 0.12); this.d.schuss.funkenWurf(_p, HOCH, 4, [1, 0.45 + Math.random() * 0.3, 0.12], 2.6); }
    this._fliege(dt); this._fahre(dt);
    if (this.schildLeben > 0) this._schildSchritt(dt, S, k);
    for (const Z of [...this.zebras]) this._zebra(Z, dt, k); this._tueren(dt, k);
    for (let i = this.wesen.length - 1; i >= 0; i--) { const W = this.wesen[i]; W.rest -= dt; if (W.fn) W.fn(W, dt); if (W.fn !== this._ratte) { W.k.x += W.k.vx * dt; W.k.z += W.k.vz * dt; } if (W.rest <= 0) { if (W.fn === this._ratte) this._farbe(W.k.x, W.k.y + 0.3, W.k.z, 9); this.bildner.entlasse(W.L); this.wesen.splice(i, 1); } }
    for (const g of S.gegner) if (g.tanzt > 0) { g.tanzt -= dt; g.gier = (g.gier || 0) + Math.sin(this.zeit * 14.3) * dt * 7; if (g.k.boden && Math.sin(this.zeit * 14.3) > 0.96) { g.k.vy = 2.6; g.k.boden = false; } }
    if (this.lockt) { if ((this.lockt.bis -= dt) <= 0) this._locke(null); else gefecht.lockt = this.lockt; }
    if (this.d.heldId() === 'ori') this._kraniche(dt, k);
  }
  _fliege(dt) {
    const { gefecht } = this.d, W = UMWELT.auto;
    for (const F of [...this.fliegt]) {
      F.t += dt; const p = F.p, v = Math.hypot(p.vx, p.vy, p.vz); _p.set(p.x, p.y, p.z); _n.set(p.vx / v, p.vy / v, p.vz / v); const a = gefecht.abfrage(_p, _n, v * dt + 0.35), auf = a.t < v * dt + 0.3 && (a.art !== 'welt' || a.normale); if (auf || p.y < -1 || F.t > 5) { this._lande(F, a, auf); continue; }
      flug(p, dt); F.A.g.position.set(p.x, p.y, p.z); F.A.g.rotation.set(F.t * 9, Math.atan2(-p.vz, p.vx), F.t * 5); if ((F.spur = (F.spur || 0) - dt) <= 0) { F.spur = 0.05; const b = this.d.heldenspiel.aktiv && this.d.heldenspiel.aktiv.ansicht; if (b && b.blatt && b.fetzen) b.fetzen(_p, 1, 1); }
    }
    for (let i = this.faltet.length - 1; i >= 0; i--) { const F = this.faltet[i]; F.t += dt; const f = klemm(F.t / W.entfalten), z = 1 - f, feder = f < 1 ? 0 : Math.sin((F.t - W.entfalten) * 22) * Math.exp(-(F.t - W.entfalten) * 7) * 0.07; this.bildner.falte(F.A, z * z); F.A.g.scale.setScalar(0.45 + 0.55 * f); F.A.g.position.y = F.o.y + (z * 0.7) + Math.abs(feder); F.A.g.rotation.set(0, F.o.a, feder, 'YXZ'); if (F.t > W.entfalten + 0.7) { F.A.g.scale.setScalar(1); this._setzAuto(F.o, F.A); this.faltet.splice(i, 1); this.d.schattenNeu(); } }
  }
  _lande(F, a, auf) {
    this.fliegt.splice(this.fliegt.indexOf(F), 1); const { gefecht, anzeige, klang } = this.d, W = UMWELT.auto, o = F.o, p = F.p, n = a.normale, l = Math.hypot(p.vx, p.vz) || 1; let x = p.x, z = p.z; if (auf && n && Math.abs(n.y) < 0.6) { x += n.x * 1.4; z += n.z * 1.4; }
    x = klemm(x, GRENZE.x0 !== undefined ? GRENZE.x0 + 3 : -1e9, GRENZE.x1 !== undefined ? GRENZE.x1 - 3 : 1e9); o.a = Math.atan2(-p.vz / l, p.vx / l); if (auf && n && Math.abs(n.y) < 0.6) o.a += Math.PI / 2;   // gegen eine Wand geworfen: quer davor
    const y = Math.max(0, this._boden(x, Math.max(1.2, p.y + 0.4), z)); o.x = x; o.y = y; o.z = z; if (a.art === 'robot') gefecht.schlacht.treffe(a.robot.g, W.direkt, false, false, 3, { x: p.vx / l * 9, z: p.vz / l * 9, y: 4 });
    const T = gefecht.wucht(x, y + 0.8, z, W.radius, W.schaden, W.stoss, 3); this.d.bruch.beruehrt(x, 1, z, 4); this._stelle(o); F.A.g.scale.setScalar(0.45); this.faltet.push({ o, A: F.A, t: 0 }); this.bildner.falte(F.A, 1);
    const w = Math.hypot(x - this.d.spieler.k.x, z - this.d.spieler.k.z); klang.blech(w / 14, true); klang.explosion(w, 1); this._knister(9, 0.3); this._beben(klemm(1 - w / 45) * 0.9); this.d.halt(0.05); this._fetzen(x, y + 1, z, 34); this.d.heldenbild.ring(x, z, W.radius, PAPIER, 0.5, 0.12, y + 0.05); if (o.alarm) { o.alarm.alarm = 0; this.d.bruch.beruehrt(x, 1, z); }
    // wer im Weg steht, wird vom sich öffnenden Wagen zur Seite geschoben
    const k = this.d.spieler.k; if (w < 2.4) { k.y = Math.max(k.y, y + 1.6); k.vy = 4; } if (T.length) { const tot = T.some((g) => g.leben <= 0); anzeige.treffer(false, tot); klang.marker(tot); if (T.filter((g) => g.leben <= 0).length > 1) this.d.stil('PARALLEL PARKING'); }
  }
  _fahre(dt) {
    const { gefecht, raum, klang, spieler } = this.d, W = UMWELT.fahrt;
    for (const F of [...this.faehrt]) {
      F.t += dt; if (F.t < 0) continue; const o = F.o, k = F.k; if (!F.an) { F.an = true; klang.blech(0.4, false); }
      let z = null, w = W.sehen; for (const g of this._roboter()) { const l = Math.hypot(g.k.x - k.x, g.k.z - k.z) + (F.schon.has(g) ? 18 : 0); if (l < w && !g.a.flug && Math.abs(g.k.y - k.y) < 2.5) { w = l; z = g; } }
      const soll = z ? Math.atan2(-(z.k.z - k.z), z.k.x - k.x) : o.a + Math.sin(F.t * 1.7) * 0.5, dg = Math.atan2(Math.sin(soll - o.a), Math.cos(soll - o.a)); o.a += klemm(dg, -W.dreh * dt, W.dreh * dt) * klemm(0.35 + F.v / W.tempo); F.v = Math.min(W.tempo * (Math.abs(dg) > 1.2 ? 0.55 : 1), F.v + 16 * dt); if (F.t > W.dauer - 0.5) F.v = Math.max(0, F.v - 40 * dt);
      const zuruck = F.rueck > 0 ? -0.6 : 1; if (F.rueck > 0) F.rueck -= dt; const vx = Math.cos(o.a) * F.v * zuruck, vz = -Math.sin(o.a) * F.v * zuruck, ax = k.x, az = k.z; raum.bewege(k, vx * dt, vz * dt, dt, null, GRENZE); if (Math.hypot(k.x - ax, k.z - az) < F.v * dt * 0.4 && F.v > 4 && !(F.rueck > 0)) { if ((F.fest += dt) > 0.12) { F.fest = 0; F.rueck = 0.7; o.a += dg > 0 ? 0.5 : -0.5; klang.blech(0.5, false); this.d.bruch.knall(k.x + Math.cos(o.a) * 2.4, 0.8, k.z - Math.sin(o.a) * 2.4, 2, 90, false); } } else F.fest = 0;
      o.x = k.x; o.y = k.y; o.z = k.z; this._setzAuto(o, F.A, Math.sin(F.t * 13) * 0.02 + 0.015, Math.sin(F.t * 9) * 0.03); F.A.g.position.y += Math.abs(Math.sin(F.t * 13)) * 0.07;
      for (const g of this._roboter()) if (!(F.schon.has(g)) && Math.hypot(g.k.x - k.x - Math.cos(o.a) * 1.2, g.k.z - k.z + Math.sin(o.a) * 1.2) < 1.9 + g.a.r && Math.abs(g.k.y - k.y) < 2) { F.schon.add(g); this._wirf(g, vx * 1.1, 6, vz * 1.1, W.schaden); this._farbe(g.k.x, g.k.y + 1, g.k.z, 15); klang.blech(Math.hypot(k.x - spieler.k.x, k.z - spieler.k.z) / 14, true); const tot = g.leben <= 0; this.d.anzeige.treffer(false, tot); if (tot) this.d.stil('ROAD RAGE'); }
      if ((F.spur -= dt) <= 0) { F.spur = 0.09; const b = this.d.heldenspiel.aktiv && this.d.heldenspiel.aktiv.ansicht; F.nr = (F.nr || 0) + 1; if (b && b.klecks) for (const s of [-0.75, 0.75]) b.klecks(_q.set(k.x - Math.cos(o.a) * 2 + Math.sin(o.a) * s, k.y + 0.02, k.z + Math.sin(o.a) * 2 + Math.cos(o.a) * s), HOCH, F.nr % 3, 0.55, 5); this._ton('sawtooth', 70 + F.v * 5, 74 + F.v * 5, 0.1, 0.05); }
      if (F.t >= W.dauer) { this.faehrt.splice(this.faehrt.indexOf(F), 1); this._stelle(o); if (Math.hypot(o.x - spieler.k.x, o.z - spieler.k.z) < 2) { spieler.k.y = o.y + 1.6; spieler.k.vy = 3; } this._farbe(o.x, 1.2, o.z, 30); this._ton('sine', 520, 180, 0.4, 0.08); this.d.schattenNeu(); }
    }
    if (this.traegt) { const o = this.traegt; o.faltT += dt; }
  }
  _schildSchritt(dt, S, k) {
    const Q = S.geschosse, U = UMWELT.schild; _d.set(-Math.sin(this.d.spieler.gier), 0, -Math.cos(this.d.spieler.gier));
    for (let i = Q.length - 1; i >= 0; i--) { const s = Q[i]; if (s.freund) continue; const x = s.x + s.vx * dt * 0.5 - k.x, z = s.z + s.vz * dt * 0.5 - k.z, l = Math.hypot(x, z), v = Math.hypot(s.vx, s.vz) * dt; if (l > 1.1 + v || s.y < k.y - 0.2 || s.y > k.y + k.h + 0.4 || (x * _d.x + z * _d.z) / (l || 1) < U.winkel || s.vx * x + s.vz * z > 0) continue; Q.splice(i, 1); this.schildLeben -= s.schaden * this.d.held.mass; if (this.bildner.hand) this.bildner.hand.ruck = 1; this.d.klang.geblockt(); _p.set(k.x + _d.x * 0.8, s.y, k.z + _d.z * 0.8); this.d.schuss.funkenWurf(_p, _n.copy(_d), 10, GOLD, 5); }
    this.schildUhr -= dt; if (this.schildLeben <= 0 || this.schildUhr <= 0) { const kaputt = this.schildLeben <= 0; this.schildLeben = 0; this.bildner.schildHand(null); this._knister(7, 0.26); this._fetzen(k.x + _d.x, k.y + 1.2, k.z + _d.z, kaputt ? 26 : 10); }
  }
  _zebra(Z, dt, k) {
    const U = UMWELT.zebra, O = Z.o.streifen, s = this.d.spieler; Z.t += dt; Z.sprung = Math.max(0, Z.sprung - dt);
    O.forEach((b, i) => { const an = klemm((Z.t - i * 0.05) / 0.25), aus = klemm((U.dauer - Z.t) / 0.4); Z.v[i] = Math.max(0, Z.v[i] - dt * 3); Z.h[i] = Math.max(0, U.hoch * an * aus * (1 + 0.25 * Math.sin(this.zeit * 2 + i)) + Z.v[i] * 0.4); if (Z.sprung > 0 || an < 1 || aus < 0.6 || s.gesperrt || k.vy > 1 || k.y > U.hoch + 0.5 || Math.abs(k.x - b.x) > b.w / 2 + 0.3 || Math.abs(k.z - b.z) > b.d / 2 + 0.1) return;
      Z.sprung = U.pause; Z.v[i] = 1; k.vy = Math.sqrt(40 * U.hoehe); k.boden = false; s.kante = 0; s.schwungUhr = 0.5; s.fovKick = 6; this._ton('sine', 160, 720, 0.28, 0.28); this._ton('triangle', 320, 1240, 0.2, 0.12, { bei: 0.03 }); this._farbe(b.x, 0.5, b.z, 18); this.probe.sprung = (this.probe.sprung || 0) + 1; });
    if (Z.t >= U.dauer) { this._zebraAus(Z); this.zebras.splice(this.zebras.indexOf(Z), 1); }
  }
  _zebraAus(Z) { if (this.bildner.stufen.includes(Z)) this.bildner.zebraWeg(Z); }
  _tueren(dt, k) {
    this.tuerUhr = Math.max(0, this.tuerUhr - dt); const U = UMWELT.tuer, s = this.d.spieler;
    for (const T of [...this.tueren]) {
      T.t += dt; if (T.t > U.dauer) { for (const x of T.bild) x.zu = true; this.tueren.splice(this.tueren.indexOf(T), 1); continue; } if (T.t < U.mal || this.tuerUhr > 0 || s.gesperrt) continue;
      for (const [a, b] of [[T.a, T.b], [T.b, T.a]]) {
        const nx = Math.sin(a.a), nz = Math.cos(a.a), dx = k.x - a.x, dz = k.z - a.z, vorn = dx * nx + dz * nz; if (vorn > 0.62 || vorn < -0.3 || Math.abs(dx * nz - dz * nx) > U.breit || Math.abs(k.y - a.y) > 1.2) continue;
        const dreh = b.a - a.a + Math.PI, vx = s.vx, vz = s.vz, c = Math.cos(dreh), q = Math.sin(dreh), gier = s.gier + dreh; s.setzeOrt(b.x + Math.sin(b.a) * 0.9, b.z + Math.cos(b.a) * 0.9, gier, b.y + 0.05); s.vx = vx * c + vz * q; s.vz = -vx * q + vz * c; this.tuerUhr = U.pause; s.fovKick = 9; this._ton('sine', 780, 240, 0.35, 0.16); this._stoss(0.35, 1500, 0.24, 'bandpass', 0.7, { bis: 500 }); this._farbe(b.x + Math.sin(b.a) * 0.5, 1.3, b.z + Math.cos(b.a) * 0.5, 24); this.probe.durch = (this.probe.durch || 0) + 1; return;
      }
    }
  }
  // Oris Kraniche: ist kein Gegner da, holen sie herumliegende Sachen
  _kraniche(dt, k) {
    const A = this.d.heldenspiel.aktiv, D = this.d.gefecht.dinge.liste; if (!A || !A.kraniche || !A.kraniche.length) return;
    for (const q of A.kraniche) {
      if (q.ziel) { q.last = null; continue; }
      if (q.last) { const d = q.last; if (d.weg || !D.includes(d)) { if (q.haelt && d.genommen) { this.probe.kraniche = (this.probe.kraniche || 0) + 1; this._sprich('kraniche'); } q.haelt = false; q.last = null; q.sitz = null; q.sitzt = false; continue; } if (!q.haelt) { q.sitz = { x: d.x, y: (d.y || 0) + 0.7, z: d.z }; q.sitzt = false; if (Math.hypot(q.x - d.x, q.z - d.z) < 0.7) { q.haelt = true; this._knister(2, 0.16); this._ton('triangle', 990, 1320, 0.08, 0.06); } } else { q.sitz = { x: k.x, y: this.d.spieler.augeY - 0.2, z: k.z }; q.sitzt = false; d.x = q.x; d.z = q.z; d.y = q.y - 0.6; if (d.kasten) d.kasten = null; if (Math.hypot(q.x - k.x, q.z - k.z) < 1.3) { d.y = k.y; d.x = k.x; d.z = k.z; } } q.uhr = Math.min(q.uhr, 6); continue; }
      let b = null, w = 22; for (const d of D) if (d.genommen === false && !d.ziel && !d.name && !d.weg && !A.kraniche.some((x) => x.last === d)) { const l = Math.hypot(d.x - k.x, d.z - k.z); if (l < w && l > 2) { w = l; b = d; } } if (b) { q.last = b; q.haelt = false; }
    }
  }
  // ---------- je Bild nach der Kamera
  bild(dt) {
    const { kamera, spieler, lauf } = this.d, H = this.d.heldId(), T = TATEN[H], B = this.bildner; kamera.getWorldPosition(_o);
    if (this.traegt) {   // erst faltet es sich an Ort und Stelle, dann springt es in die Hand
      const o = this.traegt, A = B.auto(o), f = klemm(o.faltT / UMWELT.auto.falten), h = klemm((f - 0.55) / 0.45), g = h * h * (3 - 2 * h); B.falte(A, klemm(f / 0.75)); kamera.getWorldDirection(_d); _n.set(1, 0, 0).applyQuaternion(kamera.quaternion); _q.copy(_o).addScaledVector(_d, 1.25).addScaledVector(_n, 0.5); _n.set(0, 1, 0).applyQuaternion(kamera.quaternion); _q.addScaledVector(_n, -0.56 + Math.sin(this.zeit * 2.4) * 0.012); _p.set(o.vonX, o.vonY + f * 0.9, o.vonZ).lerp(_q, g); A.g.position.copy(_p); A.g.rotation.set(0, o.vonA + (spieler.gier + 0.5 - o.vonA) * g, 0); A.g.scale.setScalar(1 - 0.62 * g);
    }
    const L = this._marken || (this._marken = []); L.length = 0;
    if (T && !lauf.tot && lauf.art !== 'menue' && !this.traegt) {
      const z = this.ziel; if (z) { const m = mittelpunkt(z.o); L.push({ x: m.x, y: m.y + (z.o.art === 'auto' ? 1.15 : z.o.art === 'zebra' ? 1.1 : 0.1), z: m.z, an: true, d: 0 }); }
      const K = this._kand || (this._kand = []); K.length = 0; for (const o of this.regeln.liste) { if ((z && z.o === o) || o.art === 'graffito') continue; const l = Math.hypot(o.x - _o.x, o.z - _o.z); if (l < 24 && l > 1.5 && T.some((t) => !t.kaputt && this.regeln.geht(t, o))) K.push({ o, l }); } K.sort((a, b) => a.l - b.l);
      for (const { o, l } of K.slice(0, MARKEN - 1)) { const m = mittelpunkt(o); L.push({ x: m.x, y: m.y + (o.art === 'auto' ? 1.15 : o.art === 'zebra' ? 1.1 : 0.1), z: m.z, an: false, d: l }); }
    }
    B.zeigeMarken(H, L, _o); B.schritt(dt, kamera, H === 'chalk');
  }
}
