// Ballast (doku/helden.md, Report.md Abschnitt 3): die Regeln ohne Grafik. Alles hängt am Schwung.
//   Bewegung   eigene Rechnung in festen Teilschritten: Anlauf bis 17 m/s, Seil, Sprung, Wandkontakt
//   Angriff    Kolbenfäuste, geladener Schienenbrecher, Schulterramme aus dem Lauf
//   Schutz     Notbremsung macht aus Schwung Druckwelle und Schild
//   Ulti       drei Schwungräder (Antrieb, Einschlag, Trägheit), dann Entgleisung
// ballastspiel.js verbindet das mit Eingabe und Welt, ballastbild.js zeigt es. Beide lesen nur diesen Zustand.
import { kanteFinden, HOPP } from './kante.js';

const G = 20;   // Schwerkraft wie in kollision.js
export const BALLAST = {
  schritt: 1 / 120,
  gehen: { tempo: 5.5, zug: 32, seit: 0.85, rueck: 0.75, luft: 9 },
  lauf: { max: 17, anfahren: 5, rollen: 2.2, aus: 6.5, bremsen: 20, lenken: 3.4, luftLenken: 1.3 },   // rollen: Abbau über max, aus: ohne Eingabe
  sprung: { kraft: 6.93, jeTempo: 0.14, mehr: 2.2 },   // 1,2 m aus dem Stand
  landung: { staub: 3, welle: 5, radius: 5.5, schaden: 60, stoss: 10 },
  wand: { verlust: 0.35, knall: 9 },
  seil: { reichweite: 24, kegel: 0.3, min: 3.5, einholen: 4, kuerzer: 0.75, zug: 8, kraft: 150, reisst: 1.35, blind: 0.25, brust: 1.4, abklingen: 0.6, winde: { tempo: 15, zug: 55, quer: 7, nah: 2.3, hoch: 7, wand: 6, dauer: 2.6, steckt: 0.25 }, ziehen: { weit: 16, tempo: 15, abklingen: 3 } },
  faust: { schaden: [80, 80, 140], takt: [0.36, 0.38, 0.68], ausholen: [0.07, 0.07, 0.16], reichweite: [3.3, 3.3, 3.6], stoss: [4, 4, 11], pause: 0.9, welle: 4.5 },
  schiene: { mind: 0.2, voll: 1, schaden: [120, 260], stoss: [10, 26], reichweite: 3.9, pause: 0.55 },
  ramme: { ab: 10, dauer: 0.5, schaden: 100, jeTempo: 13, max: 340, stoss: 14, reichweite: 2.3, behaelt: 0.8, abklingen: 0.8, sperre: 0.8 },
  bremse: { abklingen: 6, mindSchild: 90, jeTempo: 16, dauer: 3, radius: 4.5, radiusJe: 0.22, schaden: 40, schadenJe: 10, stoss: 8, stossJe: 0.7, schutz: 5, sturz: 24, wirksam: 8 },
  rad: { tempo: 10, strecke: 45, halten: 0.6, abgefangen: 45 },
  ulti: { dauer: 8, max: 28, schub: 15, lenken: 3.6, prall: 0.92, abklingen: 1 },
  // Schalter für Infinity (Report, Kapitel 7: B4, B6, B7, B9, B10). Alles 0 = ohne Karten
  karte: { abriss: 0, restschwung: 0, doppel: 0, schutzkern: 0, entgleisung: 0 },
};
export const RAEDER = ['antrieb', 'einschlag', 'traegheit'];
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export class Ballast {
  constructor() { this.neu(true); }

  // ganz: neuer Lauf. Sonst Respawn: die Schwungräder bleiben.
  neu(ganz = true) {
    if (ganz || this.phase === 'aktiv' || this.phase === 'abklingen') { this.rad = { antrieb: false, einschlag: false, traegheit: false }; this.phase = 'sammeln'; }
    this.ultiRest = 0; this.ultiMehr = 0; this.nach = 0; this.e = []; this.bremsUhr = 0; this.seilUhr = 0; this.ziehUhr = 0;
    this.kombo = 0; this.warte = 0; this.seit = 9; this.schlag = null;
    this.abbruch();
  }
  // Tod, Heldenwechsel, Szenenwechsel, Versetzen: keine gespeicherte Kraft wirkt weiter
  abbruch() {
    this.vx = 0; this.vz = 0; this.seil = null; this.sturz = null; this.schild = null; this.ramme = null; this.rammUhr = 0;
    this.ladung = 0; this.laedt = false; this.schlag = null; this.kante = 0; this.merk = 0; this.hoch = 0; this.hoehe = null; this.wandUhr = 0;
    this.strecke = 0; this.langsam = 0; this.sperren = new Map(); this.letzt = null; this.lage = 0;
  }
  get tempo() { return Math.hypot(this.vx, this.vz); }
  get aktiv() { return this.phase === 'aktiv'; }
  get bereit() { return this.phase === 'bereit'; }
  get wucht() { return 1 + 0.5 * klemm((this.tempo - 5) / 15); }                    // Fäuste treffen mit Schwung bis +50 %
  get bremskraft() { return klemm(this.tempo / BALLAST.lauf.max); }                  // Anzeige: wie stark die nächste Notbremsung wird
  get antrieb() { return this.rad.antrieb ? 1 : klemm(this.strecke / BALLAST.rad.strecke); }
  ereignisse() { const a = this.e; this.e = []; return a; }

  // ---------- Bewegung
  // e: { vor, seit (-1..1), gier, sprung (einmal), gesperrt }; k: Körper, raum: Raum aus kollision.js
  bewege(dt, e, k, raum, extra = null, grenze = null) {
    // von außen versetzt (Checkpoint, Szenenwechsel)
    if (this.letzt && Math.hypot(k.x - this.letzt.x, k.y - this.letzt.y, k.z - this.letzt.z) > 3) this.abbruch();
    const n = Math.max(1, Math.min(30, Math.ceil(dt / BALLAST.schritt - 1e-6))), h = dt / n;
    this.seilUhr = Math.max(0, this.seilUhr - dt); this.ziehUhr = Math.max(0, this.ziehUhr - dt); this.wandUhr = Math.max(0, this.wandUhr - dt);
    this.merk = e.sprung && !e.gesperrt ? 0.15 : Math.max(0, this.merk - dt);
    this._seilPruefen(dt, k, raum);
    this._klettern(e, k, raum, extra, dt);
    const sg = Math.sin(e.gier), cg = Math.cos(e.gier), wx = -sg * e.vor + cg * e.seit, wz = -cg * e.vor - sg * e.seit, wl = Math.min(1, Math.hypot(wx, wz));
    const W = { x: wl > 0.05 ? wx / Math.hypot(wx, wz) : 0, z: wl > 0.05 ? wz / Math.hypot(wx, wz) : 0, l: wl > 0.05 ? wl : 0, vor: e.vor, seit: e.seit, bx: -sg, bz: -cg };
    for (let i = 0; i < n; i++) this._teil(h, W, k, raum, extra, grenze);
    this._strecke(dt);
    this.letzt = { x: k.x, y: k.y, z: k.z };
  }

  _teil(h, W, k, raum, extra, grenze) {
    const B = BALLAST;
    this.kante = k.boden ? 0.12 : Math.max(0, this.kante - h);
    if (this.merk > 0 && this.kante > 0 && k.vy <= 0.5) this._spring(k);
    if (this.sturz) { this.vx *= Math.max(0, 1 - 6 * h); this.vz *= Math.max(0, 1 - 6 * h); k.vy = Math.min(k.vy, -B.bremse.sturz); }
    else this._lenke(h, W, k);
    if (this.seil && this.seil.winde && !this.aktiv) this._winde(h, W, k);
    const x0 = k.x, z0 = k.z, dx = this.vx * h, dz = this.vz * h, warBoden = k.boden;
    raum.bewege(k, dx, dz, h, extra, grenze);
    this._wand(dx, dz, k.x - x0, k.z - z0);
    if (this.seil && (!this.seil.winde || this.aktiv)) this._seil(h, W, k, raum, extra);
    // Fallhöhe
    if (k.boden) {
      if (!warBoden && this.hoehe !== null) this._gelandet(this.hoehe - k.y);
      this.hoehe = null;
    } else this.hoehe = this.hoehe === null ? k.y : Math.max(this.hoehe, k.y);
  }

  _spring(k) {
    const S = BALLAST.sprung;
    k.vy = S.kraft + Math.min(S.mehr, Math.max(0, this.tempo - BALLAST.gehen.tempo) * S.jeTempo);
    k.boden = false; this.kante = 0; this.merk = 0;
    if (this.seil) this.loslassen();
    this.e.push({ typ: 'sprung', tempo: this.tempo });
  }

  _lenke(h, W, k) {
    const B = BALLAST, L = B.lauf, U = B.ulti, gehen = B.gehen;
    let v = this.tempo;
    if (this.aktiv) {
      // Entgleisung: Schub in Laufrichtung, ohne Eingabe in Blickrichtung
      const x = W.l ? W.x : W.bx, z = W.l ? W.z : W.bz;
      if (v < 1) { this.vx = x * 1.5; this.vz = z * 1.5; } else this._drehe(x, z, U.lenken * h);
      this._setzeTempo(Math.min(U.max, this.tempo + U.schub * h));
      return;
    }
    if (this.seil && (this.seil.straff || this.seil.winde)) return;   // das Seil führt
    if (v <= gehen.tempo + 0.01) {
      const f = W.vor < -0.3 ? gehen.rueck : Math.abs(W.seit) > 0.7 && W.vor < 0.3 ? gehen.seit : 1, ziel = gehen.tempo * W.l * f;
      const rx = W.x * ziel - this.vx, rz = W.z * ziel - this.vz, r = Math.hypot(rx, rz), a = (k.boden ? gehen.zug : gehen.luft * (W.l ? 1 : 0.2)) * h;
      if (r <= a) { this.vx = W.x * ziel; this.vz = W.z * ziel; } else { this.vx += rx / r * a; this.vz += rz / r * a; }
      if (!k.boden || W.vor <= 0.5 || this.tempo < gehen.tempo - 0.05) return;
      v = this.tempo;
    }
    const c = W.l ? (this.vx * W.x + this.vz * W.z) / v : 0;
    if (!W.l) { if (k.boden) this._setzeTempo(Math.max(0, v - L.aus * h)); return; }
    if (c < -0.3) { this._setzeTempo(Math.max(0, v - (k.boden ? L.bremsen : gehen.luft) * h)); return; }
    this._drehe(W.x, W.z, (k.boden ? L.lenken * Math.sqrt(8 / Math.max(8, v)) : L.luftLenken) * h);
    if (!k.boden) return;
    if (v > L.max) v = Math.max(L.max, v - L.rollen * h);
    else if (W.vor > 0.5 && c > 0.5) v = Math.min(L.max, v + L.anfahren * (1.25 - v / L.max) * h);
    else v = Math.max(gehen.tempo, v - L.rollen * h);
    this._setzeTempo(v);
  }
  _setzeTempo(v) { const a = this.tempo; if (a > 1e-6) { this.vx *= v / a; this.vz *= v / a; } }
  // Fahrtrichtung um höchstens w (rad) auf (x, z) zu drehen, Tempo bleibt
  _drehe(x, z, w) {
    const v = this.tempo; if (v < 1e-6) return;
    const a = Math.atan2(this.vz, this.vx), d = Math.atan2(z, x) - a, r = klemm(Math.atan2(Math.sin(d), Math.cos(d)), -w, w);
    this.vx = Math.cos(a + r) * v; this.vz = Math.sin(a + r) * v; this.lage = r / Math.max(1e-6, w);
  }

  // Was der Körper weniger weit kam als gewollt, zeigt die Wand
  _wand(dx, dz, ax, az) {
    const lx = dx - ax, lz = dz - az, l = Math.hypot(lx, lz), soll = Math.hypot(dx, dz);
    if (soll < 1e-5 || l < soll * 0.15) return;
    const nx = -lx / l, nz = -lz / l, vn = this.vx * nx + this.vz * nz;
    if (vn >= 0) return;
    const v = this.tempo;
    if (this.aktiv && -vn > 3) {
      this.vx -= 2 * vn * nx; this.vz -= 2 * vn * nz; this._setzeTempo(v * BALLAST.ulti.prall);
      if (this.wandUhr <= 0) { const m = Math.min(BALLAST.karte.entgleisung, 4 - this.ultiMehr); if (m > 0) { this.ultiMehr += m; this.ultiRest += m; } this.wandUhr = 0.15; this.e.push({ typ: 'abprall', nx, nz, tempo: v }); }
      return;
    }
    this.vx -= vn * nx; this.vz -= vn * nz;
    this._setzeTempo(this.tempo * (1 - BALLAST.wand.verlust * klemm(-vn / Math.max(v, 1))));
    if (-vn > BALLAST.wand.knall && this.wandUhr <= 0) { this.wandUhr = 0.3; this.e.push({ typ: 'wand', nx, nz, tempo: -vn }); }
  }

  // Kanten hochziehen und Niedriges überspringen wie die anderen Helden (kante.js); der Schwung bleibt
  _klettern(e, k, raum, extra, dt) {
    this.hoch = Math.max(0, this.hoch - dt);
    if (e.gesperrt || this.seil || this.sturz || this.hoch > 0 || e.vor <= 0.3) return;
    const fx = -Math.sin(e.gier), fz = -Math.cos(e.gier);
    if (!k.boden && k.vy < 4) {
      const y = kanteFinden(raum, k, fx, fz, extra);
      if (y !== null) { k.vy = Math.sqrt(2 * G * (y - k.y + 0.25)); this.hoch = 0.45; if (this.tempo < 2.6) { this.vx = fx * 2.6; this.vz = fz * 2.6; } }
    } else if (k.boden && this.tempo > 5) {
      // je schneller, desto früher; nicht über ein Geländer in die Tiefe
      const v = this.tempo, vor = Math.max(HOPP.vor, v * 0.13), y = kanteFinden(raum, k, this.vx, this.vz, extra, { brust: 0.6, vor });
      const t = (k.r + vor + 1.5) / v, x = k.x + this.vx * t, z = k.z + this.vz * t;
      if (y !== null && y <= k.y + HOPP.hoch && (raum.strahl(x, y + 0.3, z, 0, -1, 0, y + 0.3 - k.y + HOPP.tief, extra) || raum.grund(x, z) > k.y - HOPP.tief)) { k.vy = Math.sqrt(2 * G * (y - k.y + 0.3)); k.boden = false; this.kante = 0; this.hoch = 0.4; this.e.push({ typ: 'hopp' }); }
    }
  }

  _gelandet(tief) {
    const L = BALLAST.landung;
    if (this.sturz) { const s = this.sturz; this.sturz = null; this._bremse(s.tempo, Math.max(0, tief)); return; }
    if (tief >= L.welle) this.e.push({ typ: 'landung', tief, welle: true, radius: L.radius, schaden: L.schaden, stoss: L.stoss });
    else if (tief > 0.8) this.e.push({ typ: 'landung', tief, welle: false });
  }

  _strecke(dt) {
    const R = BALLAST.rad, v = this.tempo;
    if (this.phase !== 'sammeln' || this.rad.antrieb) { this.strecke = 0; return; }
    if (v >= R.tempo) { this.langsam = 0; this.strecke += v * dt; if (this.strecke >= R.strecke) this._raste('antrieb'); }
    else if ((this.langsam += dt) > R.halten) this.strecke = 0;
  }

  // ---------- Stahlseil
  // p: { x, y, z } fester Punkt. Liefert, ob es hält.
  anker(p, k) {
    const S = BALLAST.seil, d = Math.hypot(p.x - k.x, p.y - k.y - S.brust, p.z - k.z);
    if (this.seil || this.seilUhr > 0 || this.sturz || !(d <= S.reichweite)) return false;
    // Schwingen nur mit Fahrt quer zum Seil oder im schnellen Flug; sonst zieht ihn die Winde hin
    const f = Math.hypot(p.x - k.x, p.z - k.z) || 1e-6, quer = Math.abs(this.vx * (p.z - k.z) - this.vz * (p.x - k.x)) / f, winde = quer < S.winde.quer && (k.boden || this.tempo < S.winde.quer);
    this.seil = { oese: p.oese !== false, winde, zeit: 0, steckt: 0, x: p.x, y: p.y, z: p.z, l: Math.max(S.min, d), kurz: Math.max(S.min, d * S.kuerzer), blind: 0, straff: false };
    this.e.push({ typ: 'anker' });
    return true;
  }
  loslassen(grund = 'los') {
    if (!this.seil) return;
    this.seil = null; this.seilUhr = BALLAST.seil.abklingen; this.e.push({ typ: grund === 'los' ? 'los' : 'riss', grund, tempo: this.tempo });
  }
  _seilPruefen(dt, k, raum) {
    const s = this.seil, S = BALLAST.seil; if (!s) return;
    const x = s.x - k.x, y = s.y - k.y - S.brust, z = s.z - k.z, d = Math.hypot(x, y, z);
    if (d > s.l * S.reisst + 0.5) { this.loslassen('zu weit'); return; }
    // der Pfeiler, an dem es hängt, darf im Weg stehen
    const w = d > 2 ? raum.strahl(k.x, k.y + S.brust, k.z, x / d, y / d, z / d, d - 1.8) : null;
    s.blind = w ? s.blind + dt : 0;
    if (s.blind > S.blind) { this.loslassen('verdeckt'); return; }
    s.l = Math.max(s.kurz, s.l - S.einholen * dt);
    if (!s.winde && k.boden && this.tempo < 4) { s.winde = true; s.zeit = 0; }   // Kurve ausgelaufen: das Seil hängt nie nutzlos
  }
  // Winde: reißt ihn zum Haken, hebt ihn vom Boden und wirft ihn am Ende darüber hinaus
  _winde(h, W, k) {
    const s = this.seil, D = BALLAST.seil.winde, x = s.x - k.x, y = s.y - k.y - BALLAST.seil.brust, z = s.z - k.z, d = Math.hypot(x, y, z);
    if (s.zeit === 0 && k.boden) { k.vy = Math.max(k.vy, 3.5); k.boden = false; this.kante = 0; }
    s.zeit += h; s.straff = true; s.l = d; s.steckt = s.zeit > 0.3 && Math.hypot(this.vx, k.vy, this.vz) < 2.5 ? s.steckt + h : 0;
    if (d < D.nah || s.zeit > D.dauer || s.steckt > D.steckt) {
      k.vy = Math.max(k.vy, D.hoch); if (!s.oese) this._setzeTempo(Math.min(this.tempo, D.wand)); this.loslassen(); return;
    }
    const v = Math.max(D.tempo, Math.min(BALLAST.lauf.max, this.tempo)), a = D.zug * h, ex = x / d * v + W.x * 3 - this.vx, ey = y / d * v - k.vy, ez = z / d * v + W.z * 3 - this.vz, l = Math.hypot(ex, ey, ez), q = l > a ? a / l : 1;
    this.vx += ex * q; this.vz += ez * q; k.vy += ey * q + G * h;
  }
  _seil(h, W, k, raum, extra) {
    const s = this.seil, S = BALLAST.seil, dy = k.y + S.brust - s.y, am = k.boden;
    let x = k.x - s.x, z = k.z - s.z;
    const flach = Math.hypot(x, z) || 1e-6;
    // am Boden hält es nur waagerecht (sonst hüpft er), in der Luft in alle Richtungen
    const d = am ? flach : Math.hypot(x, dy, z), l = am ? Math.sqrt(Math.max(4, s.l * s.l - dy * dy)) : s.l, y = am ? 0 : dy / d;
    x /= d; z /= d;
    s.straff = d > l - 0.25;
    if (s.straff) {
      const v = this.tempo, mit = v > 0.5 ? (W.x * this.vx + W.z * this.vz) / v * W.l : 0, max = this.aktiv ? BALLAST.ulti.max : BALLAST.lauf.max;
      if (mit > 0.2 && v < max) this._setzeTempo(Math.min(max, v + S.zug * mit * h));
      else if (v <= 0.5 && W.l) { this.vx += W.x * S.zug * h; this.vz += W.z * S.zug * h; }
      else if (mit < -0.3) this._setzeTempo(Math.max(0, v - BALLAST.gehen.luft * h));
    }
    if (d <= l) return;
    const vr = this.vx * x + k.vy * y + this.vz * z;
    if (vr > 0) { const a = Math.min(vr, S.kraft * h); this.vx -= x * a; this.vz -= z * a; if (!am) k.vy -= y * a; }
    const zu = Math.min(d - l, 0.3 * (d - l) + 3 * h);
    raum.bewege(k, -x * zu, -z * zu, 0, extra);
    if (!am && y < 0) k.y -= y * zu;
  }
  // Der beste Punkt vor ihm: erst Hakenösen nah an der Blickrichtung, sonst jede feste Fläche unter dem Fadenkreuz
  // punkte: [{x,y,z}], o: Auge, d: Blick (Länge 1), raum für die Sicht. Liefert { x, y, z, oese } oder null.
  static ziel(punkte, o, d, raum) {
    const S = BALLAST.seil; let best = null, bw = Infinity;
    for (const p of punkte) {
      const x = p.x - o.x, y = p.y - o.y, z = p.z - o.z, l = Math.hypot(x, y, z);
      if (l > S.reichweite || l < 2) continue;
      const w = Math.acos(klemm((x * d.x + y * d.y + z * d.z) / l, -1, 1));
      if (w > S.kegel || w + l * 0.004 > bw || raum.strahl(o.x, o.y, o.z, x / l, y / l, z / l, l - 0.6)) continue;
      bw = w + l * 0.004; best = { x: p.x, y: p.y, z: p.z, oese: true };
    }
    if (best) return best;
    const t = raum.strahl(o.x, o.y, o.z, d.x, d.y, d.z, S.reichweite);
    if (!t || t.t < 2.5 || t.kasten.rand || t.kasten.robot || t.kasten.glas) return null;
    const y = o.y + d.y * t.t;
    if (y < o.y - 0.4) return null;   // Boden und Sockel nicht; auf Augenhöhe zieht ihn die Winde hin
    const u = t.t - 0.12;
    return { x: o.x + d.x * u, y: o.y + d.y * u, z: o.z + d.z * u, oese: false };
  }

  // ---------- Angriff, Schutz, Ulti
  // e: { feuer, laden (gehalten), nah, bremse, ulti (einmal), boden }
  schritt(dt, e) {
    const B = BALLAST;
    this.warte = Math.max(0, this.warte - dt); this.seit += dt; this.rammUhr = Math.max(0, this.rammUhr - dt); this.bremsUhr = Math.max(0, this.bremsUhr - dt);
    for (const [g, t] of this.sperren) if (t - dt <= 0) this.sperren.delete(g); else this.sperren.set(g, t - dt);
    if (this.schild && (this.schild.rest -= dt) <= 0) this._schildEnde();
    if (this.nach > 0 && (this.nach -= dt) <= 0) this.e.push({ typ: 'nachwelle', radius: B.faust.welle * 1.3 });
    this._ulti(dt, e);
    if (e.bremse && this.bremsUhr <= 0 && !this.sturz) {
      this.bremsUhr = B.bremse.abklingen; this.ramme = null; if (this.seil) this.loslassen();
      if (e.boden) this._bremse(this.tempo); else { this.sturz = { tempo: this.tempo }; this.e.push({ typ: 'sturz' }); }
    }
    if (this.ramme) { if ((this.ramme.rest -= dt) <= 0) this.ramme = null; return; }
    if (this.schlag && (this.schlag.t -= dt) <= 0) this._schlagSitzt();
    // Schulterramme: schnell genug und zugeschlagen
    if ((e.feuer || e.nah) && !this.laedt && !this.schlag && !this.aktiv && this.tempo >= B.ramme.ab && this.rammUhr <= 0) {
      this.ramme = { rest: B.ramme.dauer, getroffen: false }; this.rammUhr = B.ramme.abklingen; this.e.push({ typ: 'ramme', tempo: this.tempo }); return;
    }
    // Schienenbrecher: halten und loslassen
    if (e.laden && !this.schlag && (this.laedt || this.warte <= 0)) {
      if (!this.laedt) { this.laedt = true; this.ladung = 0; this.e.push({ typ: 'laden' }); }
      const vor = this.ladung; this.ladung = Math.min(B.schiene.voll, this.ladung + dt);
      if (vor < B.schiene.voll && this.ladung >= B.schiene.voll) this.e.push({ typ: 'geladen' });
      return;
    }
    if (this.laedt) {
      const S = B.schiene, f = klemm((this.ladung - S.mind) / (S.voll - S.mind)); this.laedt = false; this.ladung = 0; this.warte = S.pause; this.seit = 0; this.kombo = 0;
      this.e.push({ typ: 'schiene', f, schaden: S.schaden[0] + (S.schaden[1] - S.schaden[0]) * f, stoss: (S.stoss[0] + (S.stoss[1] - S.stoss[0]) * f) * Math.min(1.25, this.wucht), reichweite: S.reichweite, tempo: this.tempo });
      return;
    }
    const F = B.faust;
    if (this.seit > F.pause && this.warte <= 0) this.kombo = 0;
    if ((e.feuer || e.nah) && this.warte <= 0 && !this.schlag) {
      const nr = this.kombo; this.kombo = (nr + 1) % 3; this.warte = F.takt[nr]; this.seit = 0;
      this.schlag = { nr, t: F.ausholen[nr] }; this.e.push({ typ: 'ausholen', nr });
    }
  }
  // Eingaben gesperrt (Film, Tod): der gehaltene Arm löst nichts aus
  ruhe() { this.laedt = false; this.ladung = 0; this.schlag = null; this.ramme = null; }

  _schlagSitzt() {
    const F = BALLAST.faust, nr = this.schlag.nr; this.schlag = null; if (nr === 2 && BALLAST.karte.doppel) this.nach = 0.28;
    this.e.push({ typ: 'schlag', nr, schaden: F.schaden[nr] * this.wucht, reichweite: F.reichweite[nr], stoss: F.stoss[nr] * this.wucht, welle: nr === 2 ? F.welle : 0 });
  }

  // Ramme und Entgleisung: Schaden des Kontakts; jeder Gegner danach kurz gesperrt
  get stossend() { return !!this.ramme || this.aktiv; }
  gesperrte() { return new Set(this.sperren.keys()); }
  rammSchaden() { const R = BALLAST.ramme; return Math.min(R.max, R.schaden + Math.max(0, this.tempo - R.ab) * R.jeTempo); }
  // ziele: die eben Getroffenen
  gerammt(ziele) {
    if (!ziele.length) return;
    const R = BALLAST.ramme, v = this.tempo;
    for (const g of ziele) this.sperren.set(g, R.sperre);
    if (this.ramme && !this.ramme.getroffen) { this.ramme.getroffen = true; if (v >= R.ab) this._raste('einschlag'); this._setzeTempo(v * R.behaelt); }
  }
  // ein geladener Schlag aus vollem Lauf zählt auch als Einschlag
  einschlag(tempo) { if (tempo >= BALLAST.ramme.ab) this._raste('einschlag'); }

  _bremse(tempo, tief = 0) {
    const N = BALLAST.bremse, v = Math.min(BALLAST.ulti.max, tempo + Math.min(6, tief));
    const a = this.tempo, rest = v >= N.wirksam && a > 0.01 ? BALLAST.karte.restschwung * tempo / a : 0; this.vx *= rest; this.vz *= rest;
    this.schild = { rest: N.dauer, dauer: N.dauer, voll: N.mindSchild + N.jeTempo * v, punkte: N.mindSchild + N.jeTempo * v, tempo, abgefangen: 0 };
    this.e.push({ typ: 'bremse', tempo: v, radius: N.radius + N.radiusJe * v, schaden: N.schaden + N.schadenJe * v, stoss: N.stoss + N.stossJe * v, bricht: v >= N.wirksam });
  }
  // Schaden, der durch den Schild kommt (held.js, schirm). Nur echter Schaden lädt die Trägheit, und nur nach einer Bremsung aus dem Schwung.
  schirm(w) {
    const s = this.schild; if (!s || w <= 0) return w;
    const ab = Math.min(s.punkte, w); s.punkte -= ab; s.abgefangen += ab;
    if (BALLAST.karte.schutzkern && !s.kern) { s.kern = true; s.rest += BALLAST.karte.schutzkern; s.dauer += BALLAST.karte.schutzkern; }
    if (s.tempo >= BALLAST.bremse.wirksam && s.abgefangen >= BALLAST.rad.abgefangen) this._raste('traegheit');
    if (s.punkte <= 0) this._schildEnde();
    return w - ab;
  }
  _schildEnde() { this.schild = null; this.e.push({ typ: 'schildEnde' }); }

  _raste(id) {
    if (this.phase !== 'sammeln' || this.rad[id]) return;
    this.rad[id] = true; this.e.push({ typ: 'rad', id, nr: RAEDER.indexOf(id) });
    if (RAEDER.every((r) => this.rad[r])) { this.phase = 'bereit'; this.e.push({ typ: 'bereit' }); }
  }
  _ulti(dt, e) {
    const U = BALLAST.ulti;
    if (e.ulti && !this.sturz) {
      if (this.bereit) { this.phase = 'aktiv'; this.ultiRest = U.dauer; this.ultiMehr = 0; this.laedt = false; this.ladung = 0; this.e.push({ typ: 'ulti' }); } else if (!this.aktiv) this.e.push({ typ: 'leer' });
      return;
    }
    if (this.phase === 'aktiv' && (this.ultiRest -= dt) <= 0) {
      this.phase = 'abklingen'; this.ultiRest = U.abklingen; this.rad = { antrieb: false, einschlag: false, traegheit: false }; this.sperren.clear();
      if (this.tempo > BALLAST.lauf.max) this._setzeTempo(BALLAST.lauf.max);
      this.e.push({ typ: 'ultiEnde' });
    } else if (this.phase === 'abklingen' && (this.ultiRest -= dt) <= 0) this.phase = 'sammeln';
  }
}
