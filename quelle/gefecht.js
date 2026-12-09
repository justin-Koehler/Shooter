// Das Gefecht: verbindet die Regeln (Roboter, Dinge, Lebensenergie) mit Bild und Ton.
import * as THREE from 'three';
import { Schlacht } from './gegner.js';
import { Kampfbild } from './kampfbild.js';
import { Dinge, plaetze } from './dinge.js';
import { Held } from './held.js';
import { Boss, Arena } from './boss.js';

// Namen für Kolosse ohne eigenen Namen (Wellen-Modus)
const NAMEN = ['Rammbock', 'Hochofen', 'Stahlträger', 'Amboss', 'Walzwerk', 'Pfeiler', 'Kranhaken', 'Schmiedehammer'];
import { ziele } from './schuss.js';
import { imSchlag, kette, BLITZ } from './helden.js';
import { Bauten, SCHATTEN } from './helden2.js';

const SCHADEN = 14;                 // ein Bolzen des Impulsblasters
const HERZ = { spaeher: 0.07, laeufer: 0.11, brecher: 0.4, koloss: 1 };
const _p = new THREE.Vector3(), _n = new THREE.Vector3();
const OBEN = { x: 0, y: 1, z: 0 };

export class Gefecht {
  // o: { scene, raum, modelle, M, schuss, klang, fuhrpark, spieler, kamera, r, handy }
  constructor(o) {
    Object.assign(this, o);
    this.schlacht = new Schlacht(o.raum, o.r);
    this.bild = new Kampfbild(o.scene, o.modelle, o.M, o.schuss);
    this.dinge = new Dinge();
    this.held = new Held();
    this.extra = [];           // Kästen für Schüsse und Roboter: Autos in der Nähe + Ziele
    this.extraSpieler = [];    // dazu die Roboter selbst – der Held läuft nicht durch sie hindurch
    this.sp = { x: 0, y: 0, z: 0, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true };
    this.bosse = []; this.arena = null; this.bossPlan = null; this.bossNr = 0;
    this.bauten = new Bauten();   // Geschütz, Minen, Eiswände, Köder der Helden
    this.blind = null;            // getarnter Held: die Stelle, an der ihn die Roboter zuletzt sahen
    this.zeitF = 1;               // Zeitlupe (Superkraft): Roboter und ihre Schüsse laufen langsamer
  }

  lebend() { return this.schlacht.gegner.length; }

  // opt.wache: der Roboter bleibt an seinem Platz, bis der Held nah kommt, ihn trifft oder gesehen wird
  setze(art, x, z, opt) {
    const g = this.schlacht.setze(art, x, z);
    g.stehtUhr = 0; g.altX = x; g.altZ = z;
    if (opt && opt.wache) { g.wacht = true; g.fest = true; }
    if (art === 'koloss') this._boss(g);
    this.bild.dazu(g);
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
    const b = new Boss(g, this.schlacht, { name, titel: p.titel || 'Koloss der Stahllegion', arena: this.arena, wartet: !!p.mitte, r: this.r });
    // ohne Plan ist die Arena sofort zu; den Koloss nah genug heranholen
    if (!p.mitte) { this.arena.halte(g.k); }
    this.bosse.push(b);
    return b;
  }

  plaetze(n, um, min, max) { return plaetze(this.r, n, um, min, max, this.spieler.k); }

  objekt(art, x, z, leben) { const id = this.dinge.objekt(art, x, z, leben); this.bild.zeige(this.dinge.alle.get(id)); return id; }
  sammler(art, x, z, dauer) { const id = this.dinge.sammler(art, x, z, dauer); this.bild.zeige(this.dinge.alle.get(id)); return id; }

  // Alles vom Feld nehmen (Mission vorbei, Modus gewechselt).
  raeume() {
    this.schlacht.gegner.length = 0; this.schlacht.geschosse.length = 0;
    this.bosse.length = 0; this.arena = null;
    this.dinge.leeren();
    this.bild.leeren();
    this.bauten.leeren(); this.blind = null; this.zeitF = 1;
  }

  // Kästen für diese Runde zusammenstellen (nach fuhrpark.schritt, vor spieler.schritt).
  vorbereiten() {
    const E = this.extra, S = this.extraSpieler;
    E.length = 0; S.length = 0;
    for (const k of this.fuhrpark.kaesten) { E.push(k); S.push(k); }
    for (const k of this.dinge.kaesten) { E.push(k); S.push(k); }
    for (const k of this.bauten.kaesten) { E.push(k); S.push(k); }
    for (const g of this.schlacht.gegner) {
      if (g.a.flug || g.zustand !== 'jagt') continue;
      const k = g.k, r = g.a.r * 0.7;
      const b = g.kasten || (g.kasten = { y0: 0, robot: true });
      b.x0 = k.x - r; b.x1 = k.x + r; b.z0 = k.z - r; b.z1 = k.z + r; b.y0 = k.y; b.y1 = k.y + g.a.h;
      S.push(b);
    }
  }

  // Ein Schuss des Helden ab o in Richtung d (Länge 1; wird am Handy zum Roboter hin korrigiert).
  // Liefert { punkt, normale, kasten, robot: { g, kopf, kern } | null, tot }.
  // schaden: Zahl oder Funktion (Entfernung, Treffer) → Zahl. opt: { ohneHilfe, stoss (m/s zurück), farbe (Funken), wucht }
  feuer(o, d, schaden = SCHADEN, opt = null) {
    const S = this.schlacht;
    if (!(opt && opt.ohneHilfe)) this.zielhilfe(o, d);
    const z = ziele(this.raum, o, d, 320, this.extra);
    const t = S.strahl(o.x, o.y, o.z, d.x, d.y, d.z, z.t);
    if (t) {
      const punkt = o.clone().addScaledVector(d, t.t);
      const w = typeof schaden === 'function' ? schaden(t.t, t) : schaden, st = opt && opt.stoss;
      S.treffe(t.g, w, t.kopf, t.kern, (opt && opt.wucht) || 1, st ? { x: d.x * st, z: d.z * st } : null);
      t.g.kopfZuletzt = t.kopf || t.kern;
      _n.copy(d).multiplyScalar(-1);
      this.schuss.funkenWurf(punkt, _n, t.kopf || t.kern ? 16 : 9, t.kern ? [1.0, 0.6, 0.2] : (opt && opt.farbe) || [0.5, 0.85, 1.0], 6);
      return { punkt, normale: null, kasten: null, robot: t, tot: t.g.leben <= 0, weit: t.t };
    }
    if (z.kasten && z.kasten.ding) this.dinge.treffe(z.kasten.ding, typeof schaden === 'function' ? schaden(z.t, null) : schaden);
    return { punkt: z.punkt, normale: z.normale, kasten: z.kasten, robot: null, tot: false, ding: !!(z.kasten && z.kasten.ding), weit: z.t };
  }

  // Zielhilfe am Handy: dreht d zum Roboter, der dem Fadenkreuz am nächsten ist
  zielhilfe(o, d, winkel = 0.075) {
    if (!this.handy) return false;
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
    return aus;
  }

  // Druckwelle eines Helden (Erdstoß, Donnerschlag): nach außen schwächer, wirft Roboter weg. Liefert die Getroffenen.
  wucht(x, y, z, radius, schaden, stoss, wucht = 2) {
    const S = this.schlacht, aus = [];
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
    const sp = this.sp;
    sp.x = k.x; sp.y = k.y; sp.z = k.z; sp.vx = this.spieler.vx; sp.vz = this.spieler.vz; sp.boden = k.boden;
    const weit = (x, z) => Math.hypot(x - k.x, z - k.z);
    if (!this.held.tot) {
      const zt = dt * this.zeitF, B2 = this.bauten;
      const alle = S.schritt(zt, sp, this.extra, B2.koeder || this.blind ? { koeder: B2.koeder, blind: this.blind } : null);
      // Bauten der Helden: Geschütz feuert, Minen zünden, Eiswände schmelzen, der Köder platzt
      for (const e of B2.schritt(dt, S.gegner, (ax, ay, az, bx, by, bz) => this.raum.sicht(ax, ay, az, bx, by, bz, this.fuhrpark.kaesten))) {
        if (e.typ === 'gSchuss') { S.treffe(e.g, e.schaden, false, false, 0.5); e.tot = e.g.leben <= 0; }
        else if (e.typ === 'koederBumm') this.koederPlatzt(e);
        else if (e.typ === 'mineBumm') { e.getroffen = this.wucht(e.x, e.y + 0.6, e.z, e.radius, e.schaden, 9, 2); B.explosion(e.x, e.y + 0.6, e.z, 1.3); K.explosion(weit(e.x, e.z), 1.5); aus.push({ typ: 'beben', stark: Math.max(0, 1 - weit(e.x, e.z) / 22) }); }
        aus.push(e);
      }
      for (const b of this.bosse) for (const e of b.schritt(zt, sp)) {
        if (e.typ === 'erwacht') { K.bruellen(weit(e.g.k.x, e.g.k.z)); aus.push({ typ: 'bossErwacht', boss: b }, { typ: 'beben', stark: 1.2 }); }
        else if (e.typ === 'phase') { K.bruellen(weit(e.g.k.x, e.g.k.z), true); aus.push({ typ: 'bossPhase', boss: b }, { typ: 'beben', stark: 1.6 }); }
        else if (e.typ === 'taumelt') { K.taumeln(); aus.push({ typ: 'bossTaumelt', boss: b }); }
        else if (e.typ === 'warnung') { K.warnung(weit(e.g.k.x, e.g.k.z)); }
        else if (e.typ === 'landung') { K.explosion(weit(e.x, e.z), 2.2); this.bild.explosion(e.x, 0.6, e.z, 1.4); }
        else if (e.typ === 'welleStart') K.explosion(weit(e.x, e.z), 1.6);
        if (e.typ !== 'landung') alle.push(e);
      }
      for (const e of alle) {
        B.ereignis(e);
        if (e.typ === 'schuss') K.roboSchuss(weit(e.x, e.z));
        else if (e.typ === 'beben') aus.push(e);
        else if (e.typ === 'explosion') { K.explosion(weit(e.x, e.z), 1.2); aus.push({ typ: 'beben', stark: Math.max(0, 1 - weit(e.x, e.z) / 25) }); }
        else if (e.typ === 'stampf') { K.explosion(weit(e.x, e.z), 2); aus.push({ typ: 'beben', stark: Math.max(0.2, 1.6 - weit(e.x, e.z) / 20) }); }
        else if (e.typ === 'ausholen') K.warnung(weit(e.g.k.x, e.g.k.z));
        else if (e.typ === 'spielerTreffer') {
          const sg = this.spieler.gier, wx = e.x - k.x, wz = e.z - k.z, wl = Math.hypot(wx, wz) || 1;
          const vonVorn = (wx * -Math.sin(sg) + wz * -Math.cos(sg)) / wl > 0.35;
          const l0 = this.held.leben;
          if (this.held.schaden(e.schaden, vonVorn)) {
            if (this.held.geblockt) { K.geblockt(); aus.push({ typ: 'geblockt', schaden: e.schaden, x: e.x, z: e.z }); }
            else { K.aua(); aus.push({ typ: 'treffer', schaden: l0 - this.held.leben, x: e.x, z: e.z, art: e.art }); }
          }
          else aus.push({ typ: 'ausgewichen' });
        }
        else if (e.typ === 'tot') {
          const g = e.g, gross = g.art === 'koloss' ? 3 : g.art === 'brecher' ? 1.6 : 1;
          K.explosion(weit(g.k.x, g.k.z), gross);
          if (g.art === 'koloss') aus.push({ typ: 'beben', stark: 1.5 });
          // manchmal bleibt ein Energiekern liegen, der heilt – öfter, wenn es eng wird
          const p = HERZ[g.art] * (this.held.leben < 50 ? 2 : 1);
          if (this.r() < p) this.sammler('herz', g.k.x, g.k.z, 30);
          aus.push({ typ: 'tot', g, kopf: !!g.kopfZuletzt });
          if (g.boss) {
            const i = this.bosse.indexOf(g.boss); if (i >= 0) this.bosse.splice(i, 1);
            if (!this.bosse.length && this.arena) this.arena.zu = false;
            aus.push({ typ: 'bossTot', boss: g.boss });
          }
        }
      }
      // Wer festhängt und den Helden nicht sieht, wird neu abgesetzt – so hängt keine Welle an einem verirrten Roboter.
      for (const g of S.gegner) {
        if (g.wacht && (g.sieht || g.getroffen > 0 || weit(g.k.x, g.k.z) < 36)) { g.wacht = false; g.fest = false; }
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
      B.entferne(d);
      if (e.typ === 'zerstoert') {
        B.explosion(d.x, 1.2, d.z, d.art === 'sendemast' ? 3 : 2);
        K.explosion(weit(d.x, d.z), 1.8);
        aus.push({ typ: 'beben', stark: Math.max(0, 1.2 - weit(d.x, d.z) / 30) });
        aus.push(e);
      } else if (e.typ === 'gesammelt') {
        K.sammeln();
        this.schuss.funkenWurf(_p.set(d.x, 1, d.z), OBEN, 14, d.art === 'herz' ? [0.3, 1.0, 0.55] : [0.3, 0.8, 1.0], 4);
        if (d.art === 'herz') this.held.heile(35);
        aus.push(e);
      }
    }
    this.held.schritt(dt);
    B.schritt(dt, S, this.kamera, this.bosse, this.arena, this.licht === undefined ? 1 : this.licht);
    if (this.arena && !this.arena.zu && B.boss.hoch < 0.02 && !this.bosse.length) this.arena = null;
    return aus;
  }
}
