import { GegnerAudio } from './gegneraudio.js';
// Das Gefecht: verbindet die Regeln (Roboter, Dinge, Lebensenergie) mit Bild und Ton.
import { Spiegel } from './koop.js';
import * as THREE from 'three';
import { Schlacht } from './gegner.js';
import { Kampfbild } from './kampfbild.js';
import { Dinge, plaetze } from './dinge.js';
import { ortVorn, DIREKTOR } from './direktor.js';
import { GRENZE } from './plan.js';
import { Armee, ARMEE } from './armee.js';
import { Armeebild } from './armeebild.js';
import { naechstesZiel } from './pfad.js';
import { Held } from './held.js';
import { Boss, Arena } from './boss.js';
import { Goliath } from './goliath.js';

// Namen für Kolosse ohne eigenen Namen (Wellen-Modus)
const NAMEN = ['Battering Ram', 'Blast Furnace', 'Girder', 'Anvil', 'Rolling Mill', 'Pillar', 'Crane Hook', 'Forge Hammer'];
import { ziele } from './schuss.js';
import { STOFFE, dicke, spiegeln, stoffVon } from './kollision.js';
import { imSchlag, kette, BLITZ } from './helden.js';
import { Bauten, SCHATTEN } from './helden2.js';
import { SPRENG } from './physik.js';
import { WURF } from './autos.js';
import { Landungen } from './landung.js';
import { Landungsbild } from './landungsbild.js';

const FERN = ['treffe', 'zuende', 'kuehle', 'betaeube', 'ziehe', 'feuerfeld'];   // what a partner may do to the host's battle

const SCHADEN = 14;                 // ein Bolzen des Impulsblasters
const HERZ = { spaeher: 0.07, laeufer: 0.11, brecher: 0.4, koloss: 1, trooper: 0.12, bulwark: 0.35, hound: 0.12, engineer: 0.25, drifter: 0.2, turm: 0, marksman: 0.25, breacher: 0.45, commander: 0.5, warden: 0.5, crawler: 0.06, splinter: 0.3, splitter: 0.02, screamer: 0.25, goliath: 1 };
// news of the new enemies that main.js turns into hints
const MELDET = new Set(['heilungAus', 'schildBruch', 'anlegen', 'schildWeg', 'zielAus', 'lueftet', 'markiert', 'rufAus', 'feldAus', 'abgefangen', 'rissBruch', 'gedaempft', 'kernAus', 'schreiAus', 'schrei', 'ruestungAb']);
const _p = new THREE.Vector3(), _n = new THREE.Vector3();
const OBEN = { x: 0, y: 1, z: 0 };

export class Gefecht {
  // o: { scene, raum, modelle, leute, M, schuss, klang, fuhrpark, spieler, kamera, r, handy }
  constructor(o) {
    Object.assign(this, o);
    this.schlacht = new Schlacht(o.raum, o.r);
    this.bild = new Kampfbild(o.scene, o.modelle, o.M, o.schuss, o.leute);
    this.armee = new Armee(naechstesZiel); this.abild = new Armeebild(o.scene);   // columns in the background, many for two draw calls
    this.dinge = new Dinge();
    this.held = new Held();
    this.extra = [];           // Kästen für Schüsse und Roboter: Autos in der Nähe + Ziele
    this.extraSpieler = [];    // dazu die Roboter selbst – der Held läuft nicht durch sie hindurch
    this.sp = { x: 0, y: 0, z: 0, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true };
    this.bosse = []; this.arena = null; this.bossPlan = null; this.bossNr = 0;
    this.bauten = new Bauten();   // Geschütz, Minen, Eiswände, Köder der Helden
    this.lockt = null;            // Scheinziel eines Helden, das sich selbst bewegt (Oris Fuchs): { x, y, z, h, r, vx, vz, boden, falsch }
    this.blind = null;            // getarnter Held: die Stelle, an der ihn die Roboter zuletzt sahen
    this.zeitF = 1;               // Zeitlupe (Superkraft): Roboter und ihre Schüsse laufen langsamer
    this.physik = null;           // lose Dinge und Wrackteile (physik.js); null, solange Jolt nicht geladen ist
    this.pbild = null;
    this._schieber = [];
    this.heldKaesten = [];        // Wände, die der Held gerade stehen hat (Chalk): fangen Schüsse, Roboter und ihn selbst
    this.landungen = new Landungen();   // Landeschiffe bringen die Roboter
    this.lbild = new Landungsbild(o.scene, this.bild.rauch, o.schuss, o.modelle);
    this._schiffWeg = [];
    this.uhr = 0;
    this.eigenAua = [];           // hits on the player from outside the battle (Infinity: fire, blasts): { schaden, x, z, art }
    this.abreissbar = [];         // plaza cover boxes the Breaker may tear down (main.js fills it)
  }

  // Physik anschließen: Roboter zerfallen ab jetzt in ihre Teile, Dinge auf der Straße lassen sich wegstoßen.
  physikAn(physik, pbild) {
    this.physik = physik; this.pbild = pbild;
    this.bild.wrack = (o, g) => {
      const k = this.spieler.k, dx = g.k.x - k.x, dz = g.k.z - k.z, l = Math.hypot(dx, dz) || 1;
      pbild.wrack(o, g, physik, dx / l * 6, dz / l * 6);
    };
  }

  // Roboter auf dem Feld plus die, die noch in Landeschiffen sitzen
  lebend() { const w = this.landungen.wartet(); return this.schlacht.gegner.filter((g) => !g.friedlich).length + w.gross + w.schwarm; }
  schwarmLebend() { let n = this.landungen.wartet().schwarm; for (const g of this.schlacht.gegner) if (g.a.schwarm) n++; return n; }

  // Ein Landeschiff bringt die Fracht [Arten] zum Punkt (x, z)
  // herkunft (main.js): (x, z, fracht) → { von, dach } – the ship comes out of the fleet, and Walkers may be set on a roof
  landen(x, z, fracht, opt) { if (this.fracht) fracht = this.fracht(fracht); return this.landungen.ruf(x, z, fracht, opt || (this.herkunft ? this.herkunft(x, z, fracht) : null)); }

  // opt.wache: der Roboter bleibt an seinem Platz, bis der Held nah kommt, ihn trifft oder gesehen wird
  setze(art, x, z, opt) {
    const g = this.schlacht.setze(art, x, z);
    g.stehtUhr = 0; g.altX = x; g.altZ = z;
    if (opt && opt.wache) { g.wacht = true; g.fest = true; }
    if (opt && opt.friedlich) { g.friedlich = true; g.fest = true; g.gier = opt.gier || 0; g.zustand = 'jagt'; }   // stands there in peace until it turns (Lockdown: your own squad)
    if (opt && opt.ruestung) g.ruestung = opt.ruestung;   // an armoured one (the prologue's demolition robot): big enough for the axe duel
    if (opt && opt.y !== undefined) { g.k.y = opt.y; g.ausSchiff = true; g.uhr = g.a.flug ? 0.5 : 1.15; }
    if (opt && opt.h) { g.a = { ...g.a, h: opt.h }; g.k.h = opt.h; }   // its own size (the prologue's builders)
    if (opt && opt.figur) g.figur = opt.figur;                         // its own look: () => Object3D (front +x, parts like the legion)
    if (art === 'koloss') this._boss(g); else if (art === 'goliath') this._goliath(g);
    this.bild.dazu(g, !!(opt && opt.y !== undefined));
    return g;
  }

  // Jeder Koloss ist ein Bosskampf. Plan (Kampagne): { mitte: [x, z], name, titel, radius }; sonst Arena um den Helden.
  _boss(g) {
    const p = this.bossPlan || {}, k = this.spieler.k;
    if (!this.arena || !this.arena.zu) {
      const m = p.mitte || [k.x, k.z];
      this.arena = new Arena(m[0], m[1], p.radius || 38);
    }
    const name = p.name || NAMEN[this.bossNr++ % NAMEN.length];
    const b = new Boss(g, this.schlacht, { name, titel: p.titel || 'Colossus of the Steel Legion', arena: this.arena, wartet: !!p.mitte, r: this.r });
    // ohne Plan ist die Arena sofort zu; den Koloss nah genug heranholen
    if (!p.mitte) { this.arena.halte(g.k); }
    this.bosse.push(b);
    return b;
  }

  // Goliath (goliath.js). Plan (mission): { mitte, radius, name, titel, rueckzug: [x, z], ausgang: [x, z] }; without one the arena lies around its post.
  _goliath(g) {
    const p = this.bossPlan || {}, m = p.mitte || [(g.k.x + this.spieler.k.x) / 2, (g.k.z + this.spieler.k.z) / 2];
    this.arena = new Arena(m[0], m[1], p.radius || 30);
    const b = new Goliath(g, this.schlacht, { ...p, arena: this.arena, wartet: !!p.mitte, r: this.r, spieler: 1 + (this.schlacht.partner ? 1 : 0) });
    this.bosse.push(b);
    return b;
  }

  plaetze(n, um, min, max) { return plaetze(this.r, n, um, min, max, this.spieler.k); }

  // --- AEGIS and Hollow groups
  // a fair place for a group: ahead of the player, 20 m or more, never behind (direktor.js); um: near this point first. Null: nowhere right now.
  // versuch: how often there was none in a row (about one a second). Facing a wall or the edge of the map, the search widens: first to the
  // sides, much later all around, but then far away, so nobody ever appears at your back
  ortFuerGruppe(um, versuch = 0) {
    const k = this.spieler.k, sp = { x: k.x, z: k.z, gier: this.spieler.gier }, L = plaetze(this.r, 80, um || [k.x, k.z], 0, um ? 26 : versuch > 12 ? 60 : 46, k);
    return ortVorn(L, sp, (p) => this.raum.sicht(k.x, k.y + 1.6, k.z, p.x, k.y + 1.2, p.z, this.extra), versuch > 12 ? { ...DIREKTOR, winkel: Math.PI, minWeit: 32, maxWeit: 60 } : versuch > 4 ? { ...DIREKTOR, winkel: 2 } : DIREKTOR);
  }
  // out of sight or Hollow: they are simply there and walk in; in the open: a landing ship brings them
  bringe(arten, o, ohneSchiff = false) {
    if (!o.verdeckt && !ohneSchiff) { for (let i = 0; i < arten.length; i += 5) this.landen(o.x + i, o.z, arten.slice(i, i + 5)); return; }
    arten.forEach((art, i) => { const w = i * 2.4, r = i ? 1.2 + i * 0.35 : 0, x = o.x + Math.cos(w) * r, z = o.z + Math.sin(w) * r, p = { x, y: 0.3, z, vy: 0, r: 0.6, h: 2, boden: false }; this.raum.bewege(p, 0, 0, 1e-4, this.extra, GRENZE); this.setze(art, p.x, p.z); });
  }
  // a column in the background, far ahead: it marches up, waits out of reach and steps in one by one (armee.js). → false: no room for it now
  heer(arten) {
    const k = this.spieler.k, L = plaetze(this.r, 80, [k.x, k.z], 58, 105, k), o = ortVorn(L, { x: k.x, z: k.z, gier: this.spieler.gier }, (p) => !this.raum.sicht(k.x, k.y + 1.6, k.z, p.x, 1.6, p.z), { minWeit: 58, maxWeit: 110, winkel: 1.2 });
    return !!(o && this.armee.kolonne(arten, o, { winkel: Math.atan2(o.x - k.x, o.z - k.z) }));
  }
  _herauf(m) { const g = this.schlacht.setze(m.art, m.x, m.z); g.stehtUhr = 0; g.altX = m.x; g.altZ = m.z; g.k.y = 0.1; g.gier = m.w; g.zustand = 'jagt'; g.leben = Math.max(1, m.leben); g.gewarnt = true; this.bild.dazu(g, true); return g; }
  // the director wants a group: soldiers of the column, if it stands ahead of the player. → the kinds still missing
  ausHeer(arten) {
    const k = this.spieler.k, w = this.spieler.gier, K = this.armee.kolonnen.find((q) => !q.ab && (q.x - k.x) * -Math.sin(w) + (q.z - k.z) * -Math.cos(w) > 20);
    if (!K) return arten; const L = this.armee.hol(arten), rest = arten.slice(); for (const m of L) { this._herauf(m); rest.splice(rest.indexOf(m.art), 1); } return rest;
  }
  // For tools (developer mode): one kind or a list, in front of the player. opt: { anzahl, weit (m, 14), ruhig: they stand there and do not attack }.
  // stelleAuf('goliath') sets up its arena, too. Kinds and ready-made squads: gegnerliste.js. Clear the field: raeume(). → the robots
  stelleAuf(arten, opt = {}) {
    const L = Array.isArray(arten) ? arten : Array(opt.anzahl || 1).fill(arten), k = this.spieler.k, w = this.spieler.gier, weit = opt.weit || (L.includes('goliath') ? 20 : 14), aus = [];
    L.forEach((art, i) => {
      const s = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2.2, p = { x: k.x - Math.sin(w) * weit + Math.cos(w) * s, y: k.y + 0.3, z: k.z - Math.cos(w) * weit - Math.sin(w) * s, vy: 0, r: 0.6, h: 2, boden: false };
      this.raum.bewege(p, 0, 0, 1e-4, this.extra, GRENZE);
      const plan = this.bossPlan; if (art === 'goliath') this.bossPlan = null;   // its arena around you, not the mission's
      const g = this.setze(art, p.x, p.z); this.bossPlan = plan; if (opt.ruhig) g.still = g.gewarnt = true; aus.push(g);
    });
    return aus;
  }

  objekt(art, x, z, leben) { const id = this.dinge.objekt(art, x, z, leben); this.bild.zeige(this.dinge.alle.get(id)); return id; }
  sammler(art, x, z, dauer, y, name, satz) { const id = this.dinge.sammler(art, x, z, dauer, y, name, satz); this.bild.zeige(this.dinge.alle.get(id)); return id; }

  // Alles vom Feld nehmen (Mission vorbei, Modus gewechselt).
  raeume() {
    this.schlacht.gegner.length = 0; this.schlacht.geschosse.length = 0; this.eigenAua.length = 0;
    this.bosse.length = 0; this.arena = null; this.schlacht.trupp.wissen = null;   // nobody remembers where you were before
    this.dinge.leeren(); this.armee.leeren(); this.abild.schritt(this.armee);
    this.bild.leeren();
    this.bauten.leeren(); this.blind = this.lockt = null; this.zeitF = 1;
    this.landungen.leeren(); this.lbild.leeren(); this._schiffWeg.length = 0;
    if (this.physik) { this.physik.leeren('teile'); this.pbild.leeren(); }
  }

  // Player's table – Breaker: plaza cover, parked cars and heavy things on the street near the player.
  // The same object stays with the same piece of cover, so a torn-down piece stays torn down.
  _deckungSammeln(D) {
    const k = this.spieler.k, R = 14, M = this._dk || (this._dk = new WeakMap());
    const nimm = (ref, art, x, z, r) => {
      if (Math.abs(x - k.x) > R || Math.abs(z - k.z) > R) return;
      let d = M.get(ref);
      if (!d) M.set(ref, d = { ref, art, r, weg: false });
      if (d.weg) return;
      d.x = x; d.z = z; D.push(d);
    };
    for (const b of this.abreissbar) if (!b.aus) nimm(b, 'platz', b.cx, b.cz, Math.max(b.hw, b.hd));
    this.fuhrpark.geparktNah(k.x, k.z, R, (e, r) => nimm(e, 'auto', e.x, e.z, r));
    if (this.physik) for (const d of this.physik.dinge) if (!d.weg && d.masse >= 9) nimm(d, 'ding', d.x, d.z, 0.5);
  }
  deckungNeu() { this._dk = null; }

  // Kästen für diese Runde zusammenstellen (nach fuhrpark.schritt, vor spieler.schritt).
  vorbereiten() {
    const E = this.extra, S = this.extraSpieler;
    E.length = 0; S.length = 0;
    for (const k of this.fuhrpark.kaesten) { E.push(k); S.push(k); }
    for (const k of this.dinge.kaesten) { E.push(k); S.push(k); }
    for (const k of this.bauten.kaesten) { E.push(k); S.push(k); }
    if (this.mobil) for (const k of this.mobil) { E.push(k); S.push(k); }   // Infinity: the train that can be ridden
    for (const k of this.heldKaesten) { E.push(k); S.push(k); }
    // cover the Breaker may tear down (only gathered while a Breaker is on the field)
    const D = this.schlacht.deckung; D.length = 0;
    if (this.schlacht.gegner.some((g) => g.art === 'brecher')) {
      this._deckungSammeln(D);
      // Funke's pressure tank lying on the ground: a Breaker goes for it first (and blows itself up)
      if (this.flaschen) for (const f of this.flaschen.liste) if (f.zustand === 'liegt') { const d = f.deckung || (f.deckung = { ref: f, art: 'flasche', r: 0.4, weg: false, lockt: true }); d.x = f.p.x; d.z = f.p.z; D.push(d); }
    }
    for (const g of this.schlacht.gegner) {
      if (g.a.flug || g.zustand !== 'jagt') continue;
      const k = g.k, r = g.a.r * 0.7;
      const b = g.kasten || (g.kasten = { y0: 0, robot: true });
      b.x0 = k.x - r; b.x1 = k.x + r; b.z0 = k.z - r; b.z1 = k.z + r; b.y0 = k.y; b.y1 = k.y + g.a.h; b.klein = g.a.r < 0.7;   // klein: der Powerslide geht mitten hindurch
      S.push(b);
    }
  }

  // Ein Schuss des Helden ab o in Richtung d (Länge 1; wird am Handy zum Roboter hin korrigiert).
  // Liefert { punkt, normale, kasten, robot: { g, kopf, kern } | null, tot }.
  // schaden: Zahl oder Funktion (Entfernung, Treffer) → Zahl. opt: { ohneHilfe, stoss (m/s zurück), farbe (Funken), wucht }
  // opt.prall: { max, f, weit, voll } – prallt von festen Flächen ab und schlägt durch Glas und dünnes Holz (STOFFE). f vervielfacht
  // den Anteil des Stoffs, voll: kein Verlust. Das Ergebnis trägt dann prall: das Ergebnis des nächsten Stücks, darin
  // durch: true nach einem Durchschlag und nr: wie oft der Schuss bis dahin abgeprallt ist
  feuer(o, d, schaden = SCHADEN, opt = null) {
    if (!(opt && opt.ohneHilfe)) this.zielhilfe(o, d);
    const heer = this.armee && this.armee.zahl ? this.heerSchuss(o, d, schaden, opt) : null; if (heer) return heer;
    const erg = this.wirke(o, d, this.abfrage(o, d), schaden, opt);
    if (opt && opt.prall) {
      const P = opt.prall, wert = (w, t) => (typeof schaden === 'function' ? schaden(w, t) : schaden);
      let letztes = erg, von = d, weg = erg.weit, f = 1;
      const da = P.sprung ? new Set() : null;   // robots a jumping round has already met
      for (let nr = 0, n = 0; n < P.max + 3 + (P.sprung || 0); n++) {
        const s = da && letztes.robot && da.size < P.sprung ? this._sprung(letztes, da) : null, w = s || this.weiter(letztes, von, P.lenkt);
        if (!w) break;
        if (s) nr++; else if (!w.durch && ++nr > P.max) break;
        if (P.je > 1 && !w.durch) f = Math.min(8, f * P.je); else if (!P.voll && !s) f *= w.durch ? w.f : Math.min(1, w.f * P.f);
        const bis = weg, faktor = f;
        const e = letztes.prall = this.wirke(w.o, w.d, this.abfrage(w.o, w.d, P.weit), (t, r) => wert(bis + t, r) * faktor, opt);
        e.durch = w.durch; e.nr = nr; letztes = e; von = w.d; weg += e.weit;
      }
    }
    return erg;
  }

  // Wohin ginge ein Schuss? Ohne jede Wirkung. art: 'schiff' | 'lose' | 'robot' | 'welt', t = Entfernung
  abfrage(o, d, weit = 320) {
    const z = ziele(this.raum, o, d, weit, this.extra), t = this.schlacht.strahl(o.x, o.y, o.z, d.x, d.y, d.z, z.t), bis = t ? t.t : z.t;
    const schiff = this.landungen.schiffe.length ? this.landungen.strahl(o.x, o.y, o.z, d.x, d.y, d.z, bis) : null;
    if (schiff) return { art: 'schiff', t: schiff.t, schiff: schiff.s };
    // lose Dinge (Fässer, Kisten, Wrackteile) fangen den Schuss ab, wenn sie näher sind
    const lose = this.physik && this.physik.strahl(o.x, o.y, o.z, d.x, d.y, d.z, bis);
    if (lose) return { art: 'lose', t: lose.t, lose };
    if (t) return { art: 'robot', t: t.t, robot: t };
    return { art: 'welt', t: z.t, punkt: z.punkt, normale: z.normale, kasten: z.kasten };
  }

  // Wie der Schuss hinter einem Kasten weitergeht: { o, d, f, durch } oder null. e: { punkt, normale, kasten } aus abfrage oder feuer
  weiter(e, d, lenkt = 0) {
    if (!e.normale || !e.kasten) return null;
    const S = STOFFE[stoffVon(e.kasten)];
    if (S.durch) {
      const l = dicke(e.kasten, e.punkt, d);
      return l > S.dick ? null : { o: e.punkt.clone().addScaledVector(d, l + 0.02), d: d.clone(), f: S.durch, durch: true };
    }
    const r = S.prall ? spiegeln(d, e.normale) : null;
    if (!r) return null;
    const w = { o: e.punkt.clone().addScaledVector(e.normale, 0.02), d: new THREE.Vector3(r.x, r.y, r.z).normalize(), f: S.prall, durch: false };
    if (S.lenkt || lenkt) {
      let best = S.lenkt ? 40 : lenkt;
      for (const g of this.schlacht.gegner) {
        if (g.leben <= 0) continue;
        const x = g.k.x - w.o.x, y = g.k.y + g.a.h * 0.55 - w.o.y, z = g.k.z - w.o.z, l = Math.hypot(x, y, z);
        if (l < best && x * e.normale.x + y * e.normale.y + z * e.normale.z > 0 && this.raum.sicht(w.o.x, w.o.y, w.o.z, g.k.x, g.k.y + g.a.h * 0.55, g.k.z, this.extra)) { best = l; w.d.set(x / l, y / l, z / l); }
      }
    }
    return w;
  }

  // Infinity (fusion): from the robot just hit on to the nearest one that is new and in sight
  _sprung(e, da) {
    const g = e.robot.g; da.add(g);
    let b = null, bw = 18; const y0 = g.k.y + g.a.h * 0.6;
    for (const o of this.schlacht.gegner) {
      if (o.leben <= 0 || o.friedlich || da.has(o)) continue;
      const w = Math.hypot(o.k.x - g.k.x, o.k.z - g.k.z);
      if (w < bw && this.raum.sicht(g.k.x, y0, g.k.z, o.k.x, o.k.y + o.a.h * 0.6, o.k.z, this.extra)) { bw = w; b = o; }
    }
    if (!b) return null;
    const d = new THREE.Vector3(b.k.x - g.k.x, b.k.y + b.a.h * 0.6 - y0, b.k.z - g.k.z).normalize();
    return { o: new THREE.Vector3(g.k.x, y0, g.k.z).addScaledVector(d, Math.min(g.a.r + 0.3, bw * 0.5)), d, f: 1, durch: false };
  }

  // Die Wirkung einer Abfrage
  wirke(o, d, a, schaden, opt) {
    const wert = (t) => (typeof schaden === 'function' ? schaden(a.t, t) : schaden), punkt = a.punkt || o.clone().addScaledVector(d, a.t);
    if (a.art === 'schiff') {   // Landeschiffe abschießen (ihre Fracht ist dann verloren)
      const e = this.landungen.treffe(a.schiff, wert(null));
      if (e) this._schiffWeg.push(e);
      this.schuss.funkenWurf(punkt, _n.copy(d).multiplyScalar(-1), 8, [1.0, 0.7, 0.3], 5);
      return { punkt, normale: null, kasten: null, robot: null, tot: !!e, ding: true, weit: a.t, schiff: a.schiff };
    }
    if (a.art === 'lose') {
      const l = a.lose;
      this.physik.treffe(l.k, wert(null), d.x, d.y, d.z, l.x, l.y, l.z, (opt && opt.wucht) || 1);
      this.schuss.funkenWurf(punkt, _n.copy(d).multiplyScalar(-1), 7, l.k.art === 'fass' ? [1.0, 0.7, 0.3] : [0.9, 0.8, 0.6], 4);
      return { punkt, normale: null, kasten: null, robot: null, tot: false, weit: a.t, lose: l.k };
    }
    if (a.art === 'robot') {
      const t = a.robot, st = opt && opt.stoss !== undefined ? opt.stoss : 1.2;   // Bibel: jeder Treffer bewegt das Ziel
      this.schlacht.treffe(t.g, wert(t), t.kopf, t.kern, (opt && opt.wucht) || 1, st ? { x: d.x * st, z: d.z * st } : null, t.teil, { x: d.x, z: d.z });
      t.g.kopfZuletzt = t.kopf || t.kern;
      this.schuss.funkenWurf(punkt, _n.copy(d).multiplyScalar(-1), t.kopf || t.kern ? 16 : 9, t.kern ? [1.0, 0.6, 0.2] : (opt && opt.farbe) || [0.5, 0.85, 1.0], 6);
      return { punkt, normale: null, kasten: null, robot: t, tot: t.g.leben <= 0, weit: a.t };
    }
    const ding = !!(a.kasten && a.kasten.ding && a.kasten.wd === undefined);
    if (ding) this.dinge.treffe(a.kasten.ding, wert(null));
    else if (this.bruch && a.kasten && a.kasten.bruch !== undefined) this.bruch.schuss(a.kasten.bruch, wert(null), d, punkt);
    else if (this.weltdinge && a.kasten && a.kasten.wd !== undefined) { this.weltdinge.treffe(a.kasten.wd, wert(null), 'schuss', { x: d.x, y: 0.15, z: d.z }, 3.2, punkt); this.schuss.funkenWurf(punkt, _n.copy(d).multiplyScalar(-1), 6, [0.9, 0.8, 0.6], 4); }   // interactive map (weltdinge.js)
    else if (this.bruch && a.kasten) this.bruch.beruehrt(punkt.x, punkt.y, punkt.z);
    return { punkt, normale: a.normale, kasten: a.kasten, robot: null, tot: false, ding, weit: a.t };
  }

  // A shot into the background army: the one you hit becomes a real opponent (→ null, the shot goes on and hits him).
  // Is the field full, he just takes the hit where he stands.
  heerSchuss(o, d, schaden, opt) {
    const S = this.schlacht, h = this.armee.strahl(o.x, o.y, o.z, d.x, d.y, d.z, ziele(this.raum, o, d, 320, this.extra).t);
    if (!h || S.strahl(o.x, o.y, o.z, d.x, d.y, d.z, h.t)) return null;
    if (S.gegner.length < ARMEE.echt) { this._herauf(this.armee._raus(h.K, h.m)); return null; }
    const punkt = o.clone().addScaledVector(d, h.t), tot = this.armee.treffe(h, typeof schaden === 'function' ? schaden(h.t, null) : schaden);
    this.schuss.funkenWurf(punkt, _n.copy(d).multiplyScalar(-1), 9, (opt && opt.farbe) || [0.5, 0.85, 1.0], 6); if (tot) this.bild.explosion(h.m.x, 1, h.m.z, 1);
    return { punkt, normale: null, kasten: null, robot: null, tot, ding: true, weit: h.t };
  }

  // Zielhilfe am Handy: dreht d zum Roboter, der dem Fadenkreuz am nächsten ist
  zielhilfe(o, d, winkel = 0.075) {
    const hilfe = this.hilfe ? this.hilfe() : 0; if (!this.handy && !hilfe) return false;   // on a computer only as the difficulty allows (STORY, CUSTOM)
    winkel *= Math.max(this.handy ? 1 : 0, hilfe);
    const h = this.schlacht.imKegel(o.x, o.y, o.z, d.x, d.y, d.z, winkel, 90);
    if (h && this.raum.sicht(o.x, o.y, o.z, o.x + h.dx * h.t, o.y + h.dy * h.t, o.z + h.dz * h.t, this.extra)) { d.set(h.dx, h.dy, h.dz); return true; }
    return false;
  }

  // Der Roboter unter dem Fadenkreuz (großzügig gesucht, mit freier Sicht) – für Kettenzug und Greifhaken. Liefert { g, t } oder null.
  anvisiert(o, d, weit, winkel = 0.11) {
    const S = this.schlacht, z = ziele(this.raum, o, d, weit, this.extra);
    const t = S.strahl(o.x, o.y, o.z, d.x, d.y, d.z, z.t);
    if (t) return { g: t.g, t: t.t };
    const h = S.imKegel(o.x, o.y, o.z, d.x, d.y, d.z, this.handy ? winkel * 1.5 : winkel, weit);
    if (h && this.raum.sicht(o.x, o.y, o.z, o.x + h.dx * h.t, o.y + h.dy * h.t, o.z + h.dz * h.t, this.extra)) return { g: h.g, t: h.t };
    return null;
  }

  // Alle Roboter in einem Kegel vor dem Helden mit freier Sicht (Froststrahl)
  kegel(o, d, weit, winkel) {
    const aus = [], cw = Math.cos(winkel);
    for (const g of this.schlacht.gegner) {
      if (g.leben <= 0) continue;
      const k = g.k, vx = k.x - o.x, vy = k.y + g.a.h * 0.55 - o.y, vz = k.z - o.z, l = Math.hypot(vx, vy, vz);
      if (l > weit + g.a.r) continue;
      // nahe, große Roboter füllen mehr vom Kegel
      const c = (vx * d.x + vy * d.y + vz * d.z) / (l || 1), zugabe = Math.min(0.5, g.a.r / Math.max(l, 0.5));
      if (c < cw - zugabe * 0.6) continue;
      if (!this.raum.sicht(o.x, o.y, o.z, k.x, k.y + g.a.h * 0.55, k.z, this.extra)) continue;
      aus.push(g);
    }
    return aus;
  }

  // --- Kräfte der Helden
  // Nahkampf (Granit): trifft alle Roboter im Schlagbereich vor dem Helden. schon: Set, damit ein Ansturm jeden nur einmal trifft.
  // Liefert [{ g, tot, kern, punkt }] und trifft auch Dinge (Störsender …) in Reichweite.
  nahkampf(gier, reichweite, schaden, stoss, hoch = false, wucht = 3, schon = null) {
    const S = this.schlacht, k = this.spieler.k, aus = [];
    for (const t of imSchlag(S.gegner, k.x, k.y, k.z, gier, reichweite, hoch ? 0.5 : 0.8, hoch)) {
      const g = t.g;
      if (schon) { if (schon.has(g)) continue; schon.add(g); }
      const vorn = -Math.sin(g.gier) * -t.nx + -Math.cos(g.gier) * -t.nz > 0.3;
      const kern = g.art === 'koloss' && vorn && k.y + 1.7 > g.k.y + g.a.h * 0.42;
      S.treffe(g, schaden, false, kern, wucht, { x: t.nx * stoss, z: t.nz * stoss, y: stoss > 6 ? 5 : 1.2 });
      g.kopfZuletzt = kern;
      const punkt = new THREE.Vector3(g.k.x - t.nx * g.a.r * 0.8, Math.min(g.k.y + g.a.h * 0.6, k.y + 1.4), g.k.z - t.nz * g.a.r * 0.8);
      this.schuss.funkenWurf(punkt, _n.set(-t.nx, 0.4, -t.nz), kern ? 22 : 14, kern ? [1.0, 0.6, 0.2] : [1.0, 0.5, 0.15], 7);
      aus.push({ g, tot: g.leben <= 0, kern, punkt });
    }
    const fx = -Math.sin(gier), fz = -Math.cos(gier);
    for (const d of this.dinge.liste) {
      if (!d.kasten || d.weg || d.leben <= 0) continue;
      const dx = d.x - k.x, dz = d.z - k.z, l = Math.hypot(dx, dz);
      if (l < reichweite + 1.2 && (dx * fx + dz * fz) / (l || 1) > 0.5) { this.dinge.treffe(d.id, schaden); aus.push({ ding: d }); }
    }
    if (this.weltdinge) for (const o of this.weltdinge.hieb(k.x, k.y, k.z, gier, reichweite, schaden)) aus.push({ ding: o });
    if (this.bruch) for (const o of this.bruch.hieb(k.x, k.y, k.z, gier, reichweite, schaden, this.bruch.axtHitze())) aus.push({ ding: o });
    // Fäuste schleudern lose Dinge weg (und zünden Sprengfässer – Vorsicht)
    if (this.physik) this.physik.stoss(k.x + fx * reichweite * 0.6, k.y + 0.7, k.z + fz * reichweite * 0.6, reichweite * 0.75 + 0.8, Math.min(13, 5 + stoss * 0.7), schaden * 0.7);
    return aus;
  }

  // Druckwelle eines Helden (Erdstoß, Donnerschlag): nach außen schwächer, wirft Roboter weg. Liefert die Getroffenen.
  // Kegel vor dem Helden (Flammenstoß, Druckstoß): o Ursprung, d Blickrichtung (normiert), halber Öffnungswinkel in rad.
  // Trifft jeden Roboter darin mit schaden (nach Abstand schwächer) und stößt ihn weg; liefert die Getroffenen.
  kegelTreffer(o, d, reichweite, winkel, schaden, stoss = 0, abfall = true) {   // damage cone (Funke); kegel() above only finds robots
    const S = this.schlacht, aus = [], c = Math.cos(winkel);
    for (const g of S.gegner) {
      if (g.leben <= 0) continue;
      const dx = g.k.x - o.x, dy = g.k.y + g.a.h / 2 - o.y, dz = g.k.z - o.z, l = Math.hypot(dx, dy, dz);
      if (l > reichweite + g.a.r || l < 1e-6) continue;
      if ((dx * d.x + dy * d.y + dz * d.z) / l < c && l > g.a.r + 0.8) continue;
      const f = abfall ? 1 - 0.5 * Math.min(1, l / reichweite) : 1, lh = Math.hypot(dx, dz) || 1;
      S.treffe(g, schaden * f, false, false, 1, stoss ? { x: dx / lh * stoss * f, z: dz / lh * stoss * f, y: 3 * f } : null);
      aus.push(g);
    }
    if (this.bruch) this.bruch.kegel(o, d, reichweite, winkel, schaden);
    if (this.physik && stoss) this.physik.stoss(o.x + d.x * reichweite * 0.5, o.y, o.z + d.z * reichweite * 0.5, reichweite * 0.6, Math.min(13, stoss), schaden * 0.4);
    return aus;
  }

  wucht(x, y, z, radius, schaden, stoss, wucht = 2, ohnePhysik = false) {
    const S = this.schlacht, aus = [];
    if (this.weltdinge && !ohnePhysik) this.weltdinge.knall(x, y, z, radius, schaden, Math.min(13, 3 + stoss * 0.8));
    if (this.bruch) this.bruch.knall(x, y, z, radius, schaden);
    if (this.physik && !ohnePhysik) this.physik.stoss(x, y, z, radius, Math.min(13, 3 + stoss * 0.8), schaden * 0.5);
    for (const g of S.gegner) {
      const dx = g.k.x - x, dz = g.k.z - z, d = Math.hypot(dx, g.k.y + g.a.h / 2 - y, dz), R = radius + g.a.r;
      if (d >= R || g.leben <= 0) continue;
      const f = 1 - 0.6 * d / R, l = Math.hypot(dx, dz) || 1;
      S.treffe(g, schaden * f, false, false, wucht, { x: dx / l * stoss * f, z: dz / l * stoss * f, y: 7 * f });
      aus.push(g);
    }
    for (const d of this.dinge.liste) if (d.kasten && !d.weg && d.leben > 0 && Math.hypot(d.x - x, d.z - z) < radius + 1) this.dinge.treffe(d.id, schaden * 0.8);
    return aus;
  }

  // Das Trugbild der getarnten Schatten platzt und reißt Roboter in der Nähe mit
  koederPlatzt(e) {
    const k = this.spieler.k, w = Math.hypot(e.x - k.x, e.z - k.z);
    e.getroffen = this.wucht(e.x, e.y + 1, e.z, SCHATTEN.koeder.radius, SCHATTEN.koeder.schaden, 8, 2);
    this.schuss.funkenWurf(_p.set(e.x, e.y + 1, e.z), OBEN, 40, [0.45, 1.0, 0.7], 9);
    this.klang.explosion(w, 1.1);
    return e.getroffen;
  }

  // Kettenblitz (Volta): das Ziel unter dem Fadenkreuz (großzügig gesucht), dann Sprünge zu Nachbarn.
  // Liefert { ziele: [g …], punkt } – punkt ist das Ende, wenn kein Roboter getroffen wurde.
  blitz(o, d, schaden) {
    const S = this.schlacht;
    const z = ziele(this.raum, o, d, BLITZ.reichweite, this.extra);
    let erst = null, kern = false;
    const t = S.strahl(o.x, o.y, o.z, d.x, d.y, d.z, z.t);
    if (t) { erst = t.g; kern = t.kern; }
    else {
      const h = S.imKegel(o.x, o.y, o.z, d.x, d.y, d.z, this.handy ? 0.16 : 0.11, BLITZ.reichweite);
      if (h && this.raum.sicht(o.x, o.y, o.z, o.x + h.dx * h.t, o.y + h.dy * h.t, o.z + h.dz * h.t, this.extra)) erst = h.g;
    }
    if (!erst) {
      const lose = this.physik && this.physik.strahl(o.x, o.y, o.z, d.x, d.y, d.z, z.t);
      if (lose) { this.physik.treffe(lose.k, schaden, d.x, d.y, d.z, lose.x, lose.y, lose.z, 0.6); return { ziele: [], punkt: new THREE.Vector3(lose.x, lose.y, lose.z), ding: false }; }
      if (z.kasten && z.kasten.ding) this.dinge.treffe(z.kasten.ding, schaden);
      return { ziele: [], punkt: z.punkt, ding: !!(z.kasten && z.kasten.ding) };
    }
    const L = kette(S.gegner, erst), f = [1, ...BLITZ.kette];
    L.forEach((g, i) => { S.treffe(g, schaden * f[i], false, i === 0 && kern, 0.5, null); g.kopfZuletzt = i === 0 && kern; });
    return { ziele: L, punkt: null, kern };
  }

  // Liefert, was das Spiel wissen muss: { typ: 'treffer', schaden, x, z } (Held getroffen), { typ: 'tot', g, kopf },
  // { typ: 'gesammelt', ding }, { typ: 'zerstoert', ding }, { typ: 'beben', stark }.
  schritt(dt) {
    const S = this.schlacht, B = this.bild, K = this.klang, k = this.spieler.k, aus = [];
    this.ga = this.ga || new GegnerAudio(K);
    const sp = this.sp; S.mass = Math.max(0.8, (this.held.max + this.held.panzerMax) / 125);
    sp.x = k.x; sp.y = k.y; sp.z = k.z; sp.vx = this.spieler.vx; sp.vz = this.spieler.vz; sp.boden = k.boden; sp.h = k.h; sp.r = k.r; sp.tot = this.held.tot;
    if (this.spieler.richtung) { sp.dx = this.spieler.richtung.x; sp.dz = this.spieler.richtung.z; }   // where the player aims (robots sidestep)
    const weit = (x, z) => Math.hypot(x - k.x, z - k.z);
    if (this.fern) this._fern(dt, aus, weit);
    else if (!this.held.tot || (S.partner && !S.partner.tot)) {   // co-op: the robots go on while the partner lives
      const zt = dt * this.zeitF, B2 = this.bauten;
      if (this.armee.zahl) for (const m of this.armee.schritt(zt, sp, ARMEE.echt - S.gegner.length)) this._herauf(m);
      const alle = S.schritt(zt, sp, this.extra, B2.koeder || this.lockt || this.blind ? { koeder: B2.koeder || this.lockt, blind: this.blind } : null);
      this._bauten(dt, aus, weit);
      for (const b of this.bosse) for (const e of b.schritt(zt, sp)) {
        if (e.typ === 'erwacht') { K.bruellen(weit(e.g.k.x, e.g.k.z)); aus.push({ typ: 'bossErwacht', boss: b }, { typ: 'beben', stark: 1.2 }); }
        else if (e.typ === 'phase') { K.bruellen(weit(e.g.k.x, e.g.k.z), true); aus.push({ typ: 'bossPhase', boss: b }, { typ: 'beben', stark: 1.6 }); }
        else if (e.typ === 'teilAb' || e.typ === 'seitenroute' || e.typ === 'kuehlungZu') aus.push({ ...e, boss: b });
        else if (e.typ === 'einschuss') { this.schuss.funkenWurf(_p.set(e.x, 0.15, e.z), OBEN, 9, [1.0, 0.5, 0.2], 7); this.bild.rauch.staub(e.x, e.z, 1.2); K.roboSchuss(weit(e.x, e.z)); }
        else if (e.typ === 'umgangen') { const i = this.bosse.indexOf(b); if (i >= 0) this.bosse.splice(i, 1); aus.push({ typ: 'bossUmgangen', boss: b }); }
        else if (e.typ === 'taumelt') { K.taumeln(); aus.push({ typ: 'bossTaumelt', boss: b }); }
        else if (e.typ === 'warnung') { this.ga.warnung(e.g.art, weit(e.g.k.x, e.g.k.z)); }
        else if (e.typ === 'landung') { K.explosion(weit(e.x, e.z), 2.2); this.bild.explosion(e.x, 0.6, e.z, 1.4); if (this.physik) this.physik.stoss(e.x, 0.3, e.z, 9, 9, 30); }
        else if (e.typ === 'welleStart') K.explosion(weit(e.x, e.z), 1.6);
        if (e.typ !== 'landung') alle.push(e);
      }
      const P = this.physik;
      for (const e of alle) {
        if (this.weltdinge && (e.typ === 'explosion' || e.typ === 'stampf')) this.weltdinge.knall(e.x, e.y || 0.5, e.z, e.typ === 'stampf' ? 5 : e.radius || 5, 90);
        if (this.bruch && (e.typ === 'explosion' || e.typ === 'stampf')) this.bruch.knall(e.x, e.y || 0.5, e.z, e.typ === 'stampf' ? 6 : e.radius || 5, 90, e.typ === 'explosion');
        if (P) {
          if (e.typ === 'explosion') P.stoss(e.x, e.y, e.z, (e.radius || 5) + 1.5, 8, 30);
          else if (e.typ === 'stampf') P.stoss(e.x, 0.3, e.z, 9, 9, 30);
          else if (e.typ === 'tot' && !e.g.leise) P.stoss(e.g.k.x, e.g.k.y + e.g.a.h * 0.4, e.g.k.z, e.g.art === 'koloss' ? 9 : e.g.art === 'brecher' ? 5 : 3.2, e.g.art === 'koloss' ? 10 : 5, 0);
        }
        B.ereignis(e);
        if (e.typ === 'schuss') K.roboSchuss(weit(e.x, e.z));
        else if (e.typ === 'beben') aus.push(e);
        else if (e.typ === 'explosion') { K.explosion(weit(e.x, e.z), 1.2); aus.push({ typ: 'beben', stark: Math.max(0, 1 - weit(e.x, e.z) / 25) }); }
        else if (e.typ === 'stampf') { K.explosion(weit(e.x, e.z), 2); aus.push({ typ: 'beben', stark: Math.max(0.2, 1.6 - weit(e.x, e.z) / 20) }); }
        else if (e.typ === 'ton') { K.aegis(e.art, weit(e.g.k.x, e.g.k.z)); if (/^(ausholen|knurren|laser|anlauf|laden|zischen|riss|funkruf|boss_(ramme|kanone|stampf|sperrfeuer))$/.test(e.art)) this.ga.warnung(e.g.art, weit(e.g.k.x, e.g.k.z)); if (e.art === 'bruch') B.licht.intensity = Math.max(B.licht.intensity, 40); }
        else if (e.typ === 'aufgestellt') { const q = e.g; q.stehtUhr = 0; q.altX = q.k.x; q.altZ = q.k.z; B.dazu(q, true); }
        else if (e.typ === 'rissAustritt') this.schuss.funkenWurf(_p.set(e.x, e.g.k.y + 1, e.z), OBEN, 18, [0.7, 0.35, 1.0], 5);
        else if (MELDET.has(e.typ)) aus.push(e);
        else if (e.typ === 'ausholen') this.ga.warnung(e.g.art, weit(e.g.k.x, e.g.k.z));
        else if (e.typ === 'spricht' || e.typ === 'gemeldet' || e.typ === 'ruft' || e.typ === 'schutzTreffer' || e.typ === 'verwirrt' || e.typ === 'ab') aus.push(e);
        else if (e.typ === 'ruf') { aus.push(e); const q = (e.art && this.ortFuerGruppe([e.x, e.z])) || (this.plaetze ? this.plaetze(1, [e.x, e.z], 6, 14)[0] : null); this.landen(q ? q.x : e.x, q ? q.z : e.z, Array(e.n).fill(e.art || 'laeufer')); }   // the caller's reinforcements come in a Skyhook
        else if (e.typ === 'schildBlock') { K.blech(weit(e.g.k.x, e.g.k.z), false); if (Math.random() < 0.3) this.schuss.funkenWurf(new THREE.Vector3(e.g.k.x - Math.sin(e.g.gier) * 0.7, e.g.k.y + 1.2, e.g.k.z - Math.cos(e.g.gier) * 0.7), { x: 0, y: 0.5, z: 0 }, 5, [0.8, 0.9, 1.0], 3); }
        else if (e.typ === 'abriss') {
          const d = e.d, w = weit(e.x, e.z);
          K.explosion(w, 0.9); aus.push({ typ: 'beben', stark: Math.max(0.15, 1 - w / 20) });
          this.bild.explosion(e.x, 0.5, e.z, 0.7);
          if (d.art === 'auto') this.fuhrpark.wirf(d.ref, e.rx * WURF.weit, e.rz * WURF.weit, this.raum);
          else if (d.art === 'ding') { if (this.physik) this.physik.stoss(e.x - e.rx, 0.3, e.z - e.rz, 2.5, 12); }
          else if (d.art === 'platz') d.ref.aus = true;
          aus.push(e);
        }
        else if (e.typ === 'spielerTreffer' && e.partner) aus.push({ typ: 'partnerTreffer', schaden: e.schaden, x: e.x, z: e.z, art: e.art });
        else if (e.typ === 'spielerTreffer') this._aua(e, aus, k);
        else if (e.typ === 'tot') {
          const g = e.g, gross = g.boss ? 3 : g.art === 'brecher' || g.art === 'bulwark' ? 1.6 : 1;
          if (!g.leise) K.explosion(weit(g.k.x, g.k.z), gross);   // folded by Ori, fell into a hole: no bang
          if (g.art === 'koloss') aus.push({ typ: 'beben', stark: 1.5 });
          // manchmal bleibt ein Energiekern liegen, der heilt – öfter, wenn es eng wird
          const p = HERZ[g.art] * (this.held.leben < this.held.max * 0.5 ? 2 : 1) * S.schwer.heilung;
          if (this.r() < p) this.sammler('herz', g.k.x, g.k.z, 30);
          aus.push({ typ: 'tot', g, kopf: !!g.kopfZuletzt });
          if (this.toteNr) this.toteNr.push(g.nr);   // co-op host: tell the guest
          if (g.boss) {
            const i = this.bosse.indexOf(g.boss); if (i >= 0) this.bosse.splice(i, 1);
            if (!this.bosse.length && this.arena) this.arena.zu = false;
            aus.push({ typ: 'bossTot', boss: g.boss });
          }
        }
      }
      // Wer festhängt und den Helden nicht sieht, wird neu abgesetzt – so hängt keine Welle an einem verirrten Roboter.
      for (const g of S.gegner) {
        if (g.wacht && (g.sieht || g.getroffen > 0 || g.gemeldet > 0 || weit(g.k.x, g.k.z) < 36)) { g.wacht = false; g.fest = false; }
        if (g.zustand !== 'jagt' || g.fest || g.boss) continue;
        g.stehtUhr += dt;
        if (Math.hypot(g.k.x - g.altX, g.k.z - g.altZ) > 1.5 || g.sieht) { g.stehtUhr = 0; g.altX = g.k.x; g.altZ = g.k.z; }
        if (g.stehtUhr > 7 || (weit(g.k.x, g.k.z) > 150 && g.stehtUhr > 2)) {
          const p = this.plaetze(1, [k.x, k.z], 26, 60)[0];
          if (p) { g.k.x = p.x; g.k.z = p.z; g.k.y = g.a.flug || 0.3; g.zustand = 'landet'; g.uhr = 0.9; g.stehtUhr = 0; g.altX = p.x; g.altZ = p.z; B.saeulen.push({ x: p.x, z: p.z, rest: 0.7, dauer: 0.7 }); }
        }
      }
    }
    for (const e of this.dinge.schritt(k, dt)) {
      const d = e.ding;
      if (e.typ === 'haelt') { K.blech(0.2, false); aus.push(e); continue; }
      B.entferne(d);
      if (e.typ === 'zerstoert') {
        if (d.art === 'puppe') {   // a training dummy bursts into straw and splinters, no explosion
          this.schuss.funkenWurf(_p.set(d.x, 1.3, d.z), OBEN, 26, [0.9, 0.78, 0.45], 6);
          if (K.blech) K.blech(0.5, true);
        } else {
          B.explosion(d.x, 1.2, d.z, d.art === 'sendemast' ? 3 : 2);
          K.explosion(weit(d.x, d.z), 1.8);
          aus.push({ typ: 'beben', stark: Math.max(0, 1.2 - weit(d.x, d.z) / 30) });
        }
        aus.push(e);
      } else if (e.typ === 'gesammelt') {
        if (this.gefuehl) this.gefuehl.aufsammeln(d.art, d);   // particles, light ring, sound, HUD pulse (gefuehlbild.js)
        else { K.sammeln(); this.schuss.funkenWurf(_p.set(d.x, 1, d.z), OBEN, 14, d.art === 'herz' ? [0.3, 1.0, 0.55] : [0.3, 0.8, 1.0], 4); }
        if (d.art === 'herz') this.held.heile(35);
        aus.push(e);
      }
    }
    // co-op host: the partner can pick things up too (residents, cases) – no healing for the host from that
    const P = this.schlacht.partner;
    if (P && !P.tot && !this.fern) for (const e of this.dinge.schritt(P, 0)) { B.entferne(e.ding); if (e.typ === 'gesammelt') { if (this.gefuehl) this.gefuehl.aufsammeln(e.ding.art, e.ding, true); else K.sammeln(); e.partner = true; aus.push(e); } }
    this.held.schritt(dt);
    this._schiffe(dt, aus, weit);
    if (this.eigenAua.length) for (const e of this.eigenAua.splice(0)) this._aua(e, aus, k);
    if (this.physik) this._physik(dt, aus, weit);
    this.abild.schritt(this.armee);
    B.schritt(dt, S, this.kamera, this.bosse, this.arena, this.licht === undefined ? 1 : this.licht);
    if (this.arena && !this.arena.zu && B.boss.hoch < 0.02 && !this.bosse.length) this.arena = null;
    return aus;
  }

  // Bauten der Helden: Geschütz feuert, Minen zünden, Eiswände schmelzen, der Köder platzt
  _bauten(dt, aus, weit) {
    const S = this.schlacht, B = this.bild, K = this.klang;
    for (const e of this.bauten.schritt(dt, S.gegner, (ax, ay, az, bx, by, bz) => this.raum.sicht(ax, ay, az, bx, by, bz, this.fuhrpark.kaesten))) {
      if (e.typ === 'gSchuss') { S.treffe(e.g, e.schaden, false, false, 0.5); e.tot = e.g.leben <= 0; }
      else if (e.typ === 'koederBumm') this.koederPlatzt(e);
      else if (e.typ === 'mineBumm') { e.getroffen = this.wucht(e.x, e.y + 0.6, e.z, e.radius, e.schaden, 9, 2); B.explosion(e.x, e.y + 0.6, e.z, 1.3); K.explosion(weit(e.x, e.z), 1.5); aus.push({ typ: 'beben', stark: Math.max(0, 1 - weit(e.x, e.z) / 22) }); }
      aus.push(e);
    }
  }

  // a robot hit the player (here, or on the co-op guest: the host sends it)
  _aua(e, aus, k) {
    if (this.held.tot) return;
    const K = this.klang, sg = this.spieler.gier, wx = e.x - k.x, wz = e.z - k.z, wl = Math.hypot(wx, wz) || 1;
    const vonVorn = (wx * -Math.sin(sg) + wz * -Math.cos(sg)) / wl > 0.35;
    const l0 = this.held.leben;
    if (this.held.schaden(e.schaden, vonVorn)) {
      if (this.held.geblockt) { K.geblockt(); aus.push({ typ: 'geblockt', schaden: e.schaden, x: e.x, z: e.z }); }
      else { K.aua(); aus.push({ typ: 'treffer', schaden: (l0 - this.held.leben) / this.held.mass, x: e.x, z: e.z, art: e.art }); }
    }
    else aus.push({ typ: 'ausgewichen' });
  }

  // --- Co-op guest: the robots belong to the host. Here they are pictures that follow its snapshots;
  // every hit the guest lands goes to the host as well (and counts here at once, so it feels direct).
  // online (Infinity): { figur(name), partner() } – the guest works out the shots that fly at it itself (shields, walls), its cards count in its hits
  gastWerden(sende, online = null) {
    const S = this.schlacht; this.online = online;
    this.raeume(); this.fern = true; this.spiegel = this.spiegel || new Spiegel(); this.spiegel.leeren(); this.fernSchiffe = []; this.fernEreignisse = []; this.fernAua = [];
    for (const m of ['treffe', 'zuende', 'kuehle', 'betaeube', 'ziehe']) {
      const orig = Object.getPrototypeOf(S)[m].bind(S);
      S[m] = (g, ...a) => { if (g && g.fern !== undefined && g.leben > 0) sende(m, g.fern, a); return orig(g, ...a); };
    }
    if (online) this._gastOnline(sende);
  }
  _gastOnline(sende) {
    const S = this.schlacht, treffe = Object.getPrototypeOf(S).treffe.bind(S), feld = Object.getPrototypeOf(S).feuerfeld.bind(S);
    S.treffe = (g, w, ...a) => {
      const fern = g && g.fern !== undefined && g.leben > 0; S.fernF = S.mehr || 1; treffe(g, w, ...a);
      if (fern && w > 0) sende('treffe', g.fern, [w * S.fernF, ...a]);
      if (fern && g.zaeh && g.leben <= 0) { g.leben = 1; g.zustand = 'jagt'; }   // a boss falls when the host says so
    };
    S.feuerfeld = (x, z, r, t, dps, feind) => { if (!feind) sende('feuerfeld', -1, [x, z, r, t, dps || 0]); return feld(x, z, r, t, dps, feind); };
  }
  gastEnde() {
    const S = this.schlacht; delete S.feuerfeld; this.online = null;
    this.fern = false; for (const m of ['treffe', 'zuende', 'kuehle', 'betaeube', 'ziehe']) delete S[m];
    this.raeume();
  }
  // guest: the host's snapshot
  spiegelBild(b) {
    const fort = this.spiegel.wende(this.schlacht, b, performance.now() / 1000, (art, x, z, m) => this.setze(art, x, z, this.online && m && m.z ? { figur: this.online.figur(m.z) } : undefined));
    for (const g of fort) this.fernEreignisse.push({ typ: 'tot', g });
  }
  // guest: the host's robots fired these shots
  spiegelSchuesse(l) {
    const S = this.schlacht;
    for (const [nr, art, x, y, z, vx, vy, vz, rest, schaden, mir] of l) {
      S.geschosse.push({ x, y, z, vx, vy, vz, rest, art, schaden: this.online ? schaden * this.online.schutz() : 0, ziel: this.online && !mir ? this.online.partner() : null });
      const g = S.gegner.find((o) => o.fern === nr);
      this.fernEreignisse.push({ typ: 'schuss', g: g || { nr: -1 }, x, y, z, art });
    }
  }
  // guest: the host saw this pick-up happen (by either player): take the local copy away
  fernGenommen(x, z) {
    const d = this.dinge.liste.find((q) => !q.ziel && Math.hypot(q.x - x, q.z - z) < 1.5);
    if (d) { d.genommen = true; this.dinge._weg(d); this.bild.entferne(d); }
  }
  // host: a hit from the guest
  fernTreffer(m, nr, a) {
    const S = this.schlacht, R = this.fernRegel;
    if (!FERN.includes(m) || !Array.isArray(a)) return;
    if (m === 'feuerfeld') { if (R && a.every(Number.isFinite)) S.feuerfeld(a[0], a[1], Math.min(8, a[2]), Math.min(20, a[3]), a[4]); return; }
    const g = S.gegner.find((o) => o.nr === nr); if (!g || g.leben <= 0) return;
    if (!R || m !== 'treffe') { S[m](g, ...a); return; }
    // online: the partner's own cards are already in the number; none of the host's cards, charge or damage numbers come from it
    if (!Number.isFinite(a[0])) return;
    const { mehr, wandle, schadenSumme } = S, n = S.zahlen ? S.zahlen.length : 0;
    S.mehr = 1; S.wandle = R; try { S.treffe(g, ...a); } finally { S.mehr = mehr; S.wandle = wandle; S.schadenSumme = schadenSumme; if (S.zahlen) S.zahlen.length = Math.min(S.zahlen.length, n); }
    if (g.leben <= 0) g.fernTot = true;
  }
  _fern(dt, aus, weit) {
    const S = this.schlacht, B = this.bild, K = this.klang, jetzt = performance.now() / 1000;
    this.fernSchiffe = this.spiegel.schritt(S, jetzt, dt);
    S.e = []; S.fliegen(dt * this.zeitF, this.online && !this.held.tot ? [this.sp] : [], this.extra);
    if (this.online) { if (S.felder) S.felder = S.felder.filter((f) => (f.t -= dt) > 0); S.zonen = S.zonen.filter((z) => (z.t -= dt) > 0); this._bauten(dt, aus, weit); }
    // robots the guest itself brought down: gone at once (the host will agree)
    for (let i = S.gegner.length - 1; i >= 0; i--) {
      const g = S.gegner[i];
      if (g.leben > 0 && g.zustand !== 'tot') continue;
      S.gegner.splice(i, 1); this.spiegel.getoetet(g, jetzt);
      this.fernEreignisse.push({ typ: 'tot', g, selbst: true });
    }
    for (const e of this.fernAua) this._aua(e, aus, this.spieler.k);
    this.fernAua.length = 0;
    for (const e of [...S.e, ...this.fernEreignisse]) {
      if (e.typ !== 'schuss' || e.g.nr >= 0) B.ereignis(e);
      if (e.typ === 'spielerTreffer') this._aua(e, aus, this.spieler.k);
      else if (e.typ === 'schuss') K.roboSchuss(weit(e.x, e.z));
      else if (e.typ === 'explosion') { K.explosion(weit(e.x, e.z), 1.2); aus.push({ typ: 'beben', stark: Math.max(0, 1 - weit(e.x, e.z) / 25) }); }
      else if (e.typ === 'tot') {
        const g = e.g; K.explosion(weit(g.k.x, g.k.z), g.art === 'koloss' ? 3 : g.art === 'brecher' ? 1.6 : 1);
        if (this.physik) this.physik.stoss(g.k.x, g.k.y + g.a.h * 0.4, g.k.z, g.art === 'brecher' ? 5 : 3.2, 5, 0);
        if (e.selbst) aus.push({ typ: 'tot', g, kopf: !!g.kopfZuletzt });
      }
    }
    this.fernEreignisse.length = 0;
  }

  // Landeschiffe: fliegen ein, lassen Roboter fallen, fliegen fort – oder stürzen brennend ab.
  _schiffe(dt, aus, weit) {
    const L = this.landungen, K = this.klang;
    this.uhr += dt;
    for (const e of this.fern ? [] : L.schritt(dt * this.zeitF)) {
      if (e.typ === 'absetzen') {
        const g = this.setze(e.art, e.x, e.z, { y: e.y });
        if (e.dach) g.dach = e.dach;   // set on a roof: holds it while it sees you (gegner.js)
        if (!g.a.schwarm) this.schuss.funkenWurf(_p.set(e.x, e.y, e.z), OBEN, 6, [1.0, 0.6, 0.2], 3);
      } else if (e.typ === 'ankunft') { K.luke && K.luke(weit(e.x, e.z)); aus.push({ typ: 'schiffDa', x: e.x, z: e.z }); }
    }
    for (const e of this._schiffWeg) {
      this.bild.explosion(e.x, e.y, e.z, 4); this.bild.explosion(e.x, Math.max(2, e.y - 4), e.z, 2.5);
      K.explosion(weit(e.x, e.z), 3);
      if (this.physik) this.physik.stoss(e.x, 0.5, e.z, 10, 10, 20);
      this.wucht(e.x, Math.max(1, e.y - 6), e.z, 9, 60, 6, 2, true);
      this.lbild.weg(e.s, true);
      aus.push({ typ: 'beben', stark: Math.max(0, 1.8 - weit(e.x, e.z) / 25) }, { typ: 'schiffAbgeschossen', x: e.x, z: e.z });
    }
    this._schiffWeg.length = 0;
    // Triebwerke: so laut wie das nächste Schiff
    let nah = 999;
    const schiffe = this.fern ? this.fernSchiffe : L.schiffe;
    for (const s of schiffe) nah = Math.min(nah, Math.hypot(s.x - this.spieler.k.x, s.y - this.spieler.k.y, s.z - this.spieler.k.z));
    if (K.triebwerk) K.triebwerk(Math.max(0, 1 - nah / 110));
    this.lbild.schritt(dt, schiffe, this.uhr);
  }

  // Lose Dinge und Wrackteile: Held, Roboter und Autos schieben sie weg; Sprengfässer zünden.
  _physik(dt, aus, weit) {
    const P = this.physik, L = this._schieber, k = this.spieler.k;
    let n = 0;
    const dazu = (x, y, z, hx, hy, hz) => { const s = L[n] || (L[n] = {}); s.x = x; s.y = y; s.z = z; s.hx = hx; s.hy = hy; s.hz = hz; n++; };
    if (!this.spieler.flug && !this.held.tot) dazu(k.x, k.y + 0.95, k.z, 0.5, 0.75, 0.5);
    for (const g of this.schlacht.gegner) if (g.zustand !== 'landet') dazu(g.k.x, g.k.y + g.a.h / 2, g.k.z, g.a.r * 0.75, g.a.h / 2, g.a.r * 0.75);
    for (const b of this.fuhrpark.kaesten) dazu((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2 + 0.1, (b.z0 + b.z1) / 2, (b.x1 - b.x0) / 2, (b.y1 - b.y0) / 2 - 0.1, (b.z1 - b.z0) / 2);
    L.length = n;
    P.schiebe(L, dt);
    for (const e of P.schritt(dt)) {
      this.pbild.ereignis(e);
      if (e.typ === 'fassZischt') this.klang.zischen(weit(e.k.x, e.k.z));
      else if (e.typ === 'fassBumm') {
        const w = weit(e.x, e.z);
        e.getroffen = this.wucht(e.x, e.y + 0.3, e.z, SPRENG.radius, SPRENG.schaden, 11, 3, true);
        this.bild.explosion(e.x, e.y + 0.4, e.z, 2.4); this.klang.explosion(w, 2.2);
        aus.push({ typ: 'beben', stark: Math.max(0, 1.6 - w / 18) });
        // zu nah dran: das Fass trifft auch den Helden
        const d = Math.hypot(e.x - k.x, e.y - (k.y + 0.9), e.z - k.z), R = SPRENG.radius * 0.75;
        if (d < R && !this.held.tot) {
          const l0 = this.held.leben;
          if (this.held.schaden(SPRENG.held * (1 - 0.7 * d / R), false) && !this.held.geblockt) { this.klang.aua(); aus.push({ typ: 'treffer', schaden: (l0 - this.held.leben) / this.held.mass, x: e.x, z: e.z, art: 'fass' }); }
        }
        aus.push(e);
      }
    }
    this.pbild.schritt(P, dt);
  }
}
