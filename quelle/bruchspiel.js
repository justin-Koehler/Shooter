// Verbindet die zerstörbaren Dinge mit dem Spiel: Regeln (bruch.js), Bild (bruchbild.js), Ton, Hinweise, Belohnung.
// main.js legt es nur für Brooklyn an und ruft neu() je Durchlauf und schritt() je Bild. gefecht.bruch meldet Treffer (gefecht.js).
import { Bruch, BRUCH, FIZZY, STIL } from './bruch.js';
import { bruchPlan, vorbereite, LOSE_B } from './bruchplan.js';
import { Bruchbild } from './bruchbild.js';
import { BORD, mitte, AUTOS_B, KUGELN, LAMPEN } from './brooklynplan.js';
import { Bruchklang } from './bruchklang.js';

// vor dem Raum: Kästen der Karte anpassen, Regeln anlegen
export function bruchFuer(kaesten) { vorbereite(kaesten); return new Bruch(bruchPlan(), { autos: AUTOS_B.map(([, x, z, a]) => ({ x, z, a })), kugeln: KUGELN.map(([x, z], i) => ({ x, y: 2.86, z, licht: LAMPEN.length + i })) }); }

// d: { bus (weltbus.js), scene, bruch, raum, luft, gefecht, klang, schuss, spieler, anzeige, brenner, axtHitze() 0..1, axtKuehle(f), lauf, schattenNeu(), stufe(), held, stil(name, g), schlag() }
export class Bruchspiel {
  constructor(d) {
    this.d = d; const { bruch, raum, gefecht, luft } = d;
    for (const b of bruch.kaesten) raum.dazu(b);
    const farbe = luft.spiegel.geometry.attributes.aFarbe, voll = farbe.array.slice();
    this.bild = new Bruchbild({ scene: d.scene, bruch, stufe: d.stufe, lichtAn: (i, an) => { for (let j = 0; j < 3; j++) farbe.array[i * 3 + j] = an ? voll[i * 3 + j] : 0; farbe.needsUpdate = true; } });
    gefecht.bruch = bruch; bruch.axtHitze = d.axtHitze; bruch.gewehrHitze = () => d.brenner.stufen;
    gefecht.schlacht.verdeckt = (...a) => bruch.wolken.length > 0 && bruch.verdeckt(...a);
    this.kaltUhr = 0; this.schattenUhr = 0; this.ms = 0; this._koerper = []; this.trank = { tempo: 0, kalt: 0 }; this.spruchUhr = 0;
    this.ton = new Bruchklang(d.klang); const S = gefecht.schlacht;
    this.u = {
      held: null, gegner: S.gegner, felder: null, betaeube: (g, t) => S.betaeube(g, t), schade: (g, w, r) => S.treffe(g, w, false, false, 2, { x: r.x * 6, z: r.z * 6, y: 2 }),
      nimm: (m) => { const B = d.brenner; if (B.weiss) return m; const w = Math.min(B.stufen, m); B.stufen -= w; const a = d.axtHitze(); if (a > 0.02) { d.axtKuehle(m / 10); return w + Math.min(a * 10, m); } return w > 1e-4 ? w : 0; },
      // wirft einen Roboter; Fliegende und Bosse bleiben, wo sie sind
      wirf: (g, x, y, z) => { if (g.leben <= 0 || g.boss || g.a.flug) return; g.stoss = { x, z, t: 0.45 }; g.k.vy = y; g.k.boden = false; g.zustand = g.zustand === 'landet' ? 'jagt' : g.zustand; },
      zuende: (g, t) => S.zuende(g, t), stoere: (g) => { S.betaeube(g, 0.35); },
      // der Druck des Feuerlöschers schiebt den Helden an
      schub: (x, z) => { const p = d.spieler; p.vx += x * 9; p.vz += z * 9; p.schwungUhr = 0.9; p.k.vy = Math.max(p.k.vy, 3); p.k.boden = false; this.trank.tempo = Math.max(this.trank.tempo, 1.5); if (Math.random() < 0.3 && this.spruchUhr <= 0) { this.spruchUhr = 90; d.anzeige.hinweis('Funke: “That was not strictly by the book.”', 2.6); } },
      heb: (v) => { const k = d.spieler.k; if (k.vy < v * 0.6) { k.vy = v; k.boden = false; } },
    };
    this.c = { klirr: (x, z) => d.klang.klirr(Math.max(0, 1 - Math.hypot(x - d.spieler.k.x, z - d.spieler.k.z) / 40) * 0.7), held: d.spieler.k, physik: null, licht: 1, funken: (x, y, z, r, n, f, t) => d.schuss.funkenWurf({ x, y, z }, { x: r.x * 0.6, y: 0.8, z: r.z * 0.6 }, n, f, t), aufprall: (masse, x, y, z) => { const w = Math.hypot(x - d.spieler.k.x, z - d.spieler.k.z); d.klang.blech(w / 12, true); d.klang.explosion(w, 0.7); d.spieler.beben = Math.min(1.3, d.spieler.beben + 0.45 * Math.max(0, 1 - w / 16)); } };
  }
  neu() { this.d.bruch.neu(); this.trank.tempo = this.trank.kalt = 0; if (this.d.gefecht.physik) { const P = this.d.gefecht.physik; for (const k of P.teile) if (k.bruch) k.rest = 0; } this.stelleLose(); this.schattenUhr = 0.05; }
  get tempoF() { return this.trank.tempo > 0 ? FIZZY[1].tempo : 1; }
  // weiche Bodenflecken unter Losem und großen Bruchstücken (Bodenschatten in brooklynlicht.js)
  flecken(boden) {
    const P = this.d.gefecht.physik, k = this.d.spieler.k; if (!P) return;
    const fleck = (q, r) => { if (Math.hypot(q.x - k.x, q.z - k.z) > 40) return; const h = this.bild._boden(q.x, q.z); boden.setze(q.x, h, q.z, r, Math.max(0, q.y - h - r)); };
    for (const q of P.dinge) fleck(q, 0.45);
    for (const q of P.teile) if (q.bruch) fleck(q, 0.3);
  }
  // Tonnen und Kisten auf der Straße (physik.js); erst wenn Jolt geladen ist
  stelleLose() {
    const P = this.d.gefecht.physik; if (!P) return; P.leeren('dinge');
    for (const [art, x, z, hoch = 0, gier = 0] of LOSE_B) P.ding(art, x, (Math.abs(x - mitte(z)) < 6 ? 0 : BORD) + hoch + 0.01, z, gier);
    const bild = this.d.gefecht.pbild; bild.formen.tonne = this.bild.tonne; bild.formen.tonneleer = this.bild.tonneleer; bild.dinge(P.dinge);   // the drawn street bin instead of the plain one
  }
  schritt(dt) {
    const t0 = performance.now(), { bruch, gefecht, klang, spieler, anzeige, lauf } = this.d, S = gefecht.schlacht, k = spieler.k, u = this.u, P = gefecht.physik;
    this.kaltUhr = Math.max(0, this.kaltUhr - dt); u.held = lauf.tot ? null : k; u.gegner = S.gegner; u.felder = S.felder; this.c.physik = P; this.c.licht = gefecht.licht || 1;
    this.spruchUhr -= dt; const T = this.trank; if (T.tempo > 0) T.tempo -= dt; if (T.kalt > 0) { T.kalt -= dt; this.d.brenner.schneller(dt * FIZZY[3].abkling); }
    // im Powerslide oder mit Anlauf im Sprung durch die Scheibe
    const vl = Math.hypot(spieler.vx || 0, spieler.vz || 0), R = spieler.slide ? { x: spieler.slide.dx, y: 0, z: spieler.slide.dz } : !k.boden && this.vlAlt > 4.5 ? this.vAlt : null;
    if (R && bruch.durch(k.x, k.y, k.z, R)) { if (this.d.schlag) this.d.schlag(); spieler.beben = Math.min(1.3, spieler.beben + 0.4); if (!spieler.slide) { spieler.vx = R.x * this.vlAlt; spieler.vz = R.z * this.vlAlt; } }
    if (vl > 1) { this.vAlt = { x: spieler.vx / vl, y: 0, z: spieler.vz / vl }; } this.vlAlt = vl;
    for (const e of bruch.schritt(dt, u)) {
      if (e.typ === 'bruch' && (e.neu === 2 || e.alt === 2)) this.schattenUhr = 0.25;   // viele auf einmal: nur einmal neu zeichnen
      this.bild.ereignis(e, this.c); const w = e.o ? Math.hypot(e.o.x - k.x, e.o.z - k.z) : 0, laut = Math.max(0, 1 - w / 45);
      if (e.typ === 'zuKalt') { if (this.kaltUhr <= 0) { this.kaltUhr = 4; klang.geblockt(); anzeige.hinweis('Locked. Melt it: hot axe, hot rifle or vent (R)', 2); } }
      else if (e.typ === 'bruch' && e.neu > e.alt && laut > 0) this._ton(e, laut, w);
      else if (e.typ === 'strom') { if (Math.hypot(e.x - k.x, e.z - k.z) < 40) { klang.donner(false); anzeige.hinweis('Power out', 1); } }
      else if (e.typ === 'nassSchlag') klang.donner(false);
      else if (e.typ === 'unterStrom') { klang.donner(false); }
      else if (e.typ === 'stil') this.d.stil(STIL[e.art], e.g);
      else if (e.typ === 'feuer' && e.an) klang.zuendflamme();
      else if (e.typ === 'gratis') { klang.blech(0.3, false); anzeige.hinweis('One on the house!', 1.4); }
      else if (e.typ === 'ausgerutscht') klang.taumeln();
      else if (e.typ === 'gegessen') klang.sammeln();
      else if (e.typ === 'wolke') klang.zischen(Math.hypot(e.w.x - k.x, e.w.z - k.z));
      else if (e.typ === 'mastLiegt') { klang.blech(Math.hypot(e.x - k.x, e.z - k.z) / 10, true); spieler.beben = Math.min(1.2, spieler.beben + 0.3 * Math.max(0, 1 - Math.hypot(e.x - k.x, e.z - k.z) / 20)); }
      if (e.typ === 'bruch' && e.neu === 2) { this._lohn(e.o); if (lauf.art !== 'menue') this.d.bus?.sende('BUILDING_DAMAGED', { ziel: `${e.o.art}_${e.o.id}`, ort: e.o }); }
    }
    if (P) this._loses(P, k, dt);
    if (P) { const L = this._koerper; L.length = 0; for (const q of P.dinge) if (q.wach) L.push(q); for (const q of P.teile) if (q.bruch && q.wach) L.push(q); if (L.length) bruch.geschosse(dt, L, S.gegner, u.schade); }
    this.bild.schritt(dt, this.c); this.ton.schritt(dt, bruch, k, this.bild.lose);
    if (this.schattenUhr > 0 && (this.schattenUhr -= dt) <= 0) this.d.schattenNeu();
    this.ms = this.ms * 0.95 + (performance.now() - t0) * 0.05;   // smoothed cost, for measuring
  }
  // Obst, Dosen, Pizza und die Mülltonnen
  _loses(P, k, dt) {
    const { bruch, gefecht, held, lauf } = this.d, S = gefecht.schlacht, H = lauf.tot || lauf.art === 'menue' ? null : k, O = this._obst || (this._obst = []); O.length = 0;
    for (const q of P.teile) {
      if (q.frucht) O.push(q);
      else if (H && (q.dose !== undefined || q.pizza) && (q.alt = (q.alt || 0) + dt) > 0.7 && Math.hypot(q.x - k.x, q.z - k.z) < 1.05 && Math.abs(q.y - k.y - 0.4) < 1.2) { q.rest = 0.01; if (q.pizza) { held.heile(60); this.d.klang.sammeln(); this.d.anzeige.hinweis('A perfectly good pizza · +60 health', 2.2); } else this.trinke(q.dose); }
    }
    if (O.length) bruch.obst(O, S.gegner, H, (g, t) => S.betaeube(g, t), () => { if (held.leben >= held.max) return false; held.heile(BRUCH.obst.heilt); return true; });
    for (const q of P.dinge) if (q.art === 'tonne' && q.wach && !q.auf) {
      const kipp = 1 - 2 * (q.qx * q.qx + q.qz * q.qz), v = q.altX === undefined || !(dt > 0) ? 0 : Math.hypot(q.x - q.altX, q.y - q.altY, q.z - q.altZ) / dt; q.altX = q.x; q.altY = q.y; q.altZ = q.z;
      if (kipp < 0.75 || (v > 4 && v < 60)) this.oeffneTonne(q);
    }
  }
  // fund: 'katze' | 'pizza' | 'zelle' | null; ohne Angabe selten zufällig
  oeffneTonne(q, fund) {
    const { gefecht, brenner, anzeige, klang } = this.d, r = Math.random(); if (fund === undefined) fund = r < 0.04 ? 'katze' : r < 0.08 ? 'pizza' : r < 0.12 ? 'zelle' : null;
    q.auf = true; q.art = 'tonneleer'; gefecht.pbild.dinge(gefecht.physik.dinge); this.bild.tonneAuf(q, fund, this.c); klang.blech(Math.hypot(q.x - this.d.spieler.k.x, q.z - this.d.spieler.k.z) / 12, true);
    if (fund === 'zelle' && !brenner.weiss) { brenner.heize(1); anzeige.hinweis('Someone threw away an ember cell', 2); }
  }
  trinke(i) {
    const F = FIZZY[i], { held, anzeige, klang } = this.d, T = this.trank, alles = F.id === 'gold'; klang.sammeln();
    if (alles || F.id === 'original') held.heile(25);
    if (alles || F.id === 'lime') T.tempo = FIZZY[1].dauer;
    if (alles || F.id === 'berry') held.panzer = Math.min(held.panzerMax + 60, held.panzer + 30);
    if (alles || F.id === 'zero') T.kalt = FIZZY[3].dauer;
    anzeige.hinweis(F.name + ' · ' + F.text, 2);
  }
  _ton(e, laut, w) {
    const K = this.d.klang, a = e.o.art, ganz = e.neu === 2;
    if (a === 'schaufenster') K.klirr(laut * (ganz ? 1 : 0.4));
    else if (a === 'holztuer' || a === 'marktstand') { K.schritt('holz', laut * 2); if (ganz) K.explosion(w, 0.35); }
    else if (ganz) { K.blech(w / 10, true); K.explosion(w, 0.4); } else K.blech(w / 10, false);
  }
  _lohn(o) {
    const { gefecht, brenner, anzeige, lauf } = this.d; if (lauf.art === 'menue') return;
    if (o.art === 'metalltuer') { gefecht.sammler('herz', o.x - Math.sin(o.a) * 1.5, o.z - Math.cos(o.a) * 1.5, 0, 0); brenner.heize(1); anzeige.hinweis('Supply locker open · ember cell', 1.8); }
    else if (o.art === 'automat') gefecht.sammler('herz', o.x + Math.sin(o.a) * 1.6, o.z + Math.cos(o.a) * 1.6, 40, 0);
  }
}
