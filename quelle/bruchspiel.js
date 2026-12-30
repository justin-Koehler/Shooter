// Verbindet die zerstörbaren Dinge mit dem Spiel: Regeln (bruch.js), Bild (bruchbild.js), Ton, Hinweise, Belohnung.
// main.js legt es nur für Brooklyn an und ruft neu() je Durchlauf und schritt() je Bild. gefecht.bruch meldet Treffer (gefecht.js).
import { Bruch } from './bruch.js';
import { bruchPlan, vorbereite, LOSE_B } from './bruchplan.js';
import { Bruchbild } from './bruchbild.js';
import { BORD, mitte } from './brooklynplan.js';

// vor dem Raum: Kästen der Karte anpassen, Regeln anlegen
export function bruchFuer(kaesten) { vorbereite(kaesten); return new Bruch(bruchPlan()); }

// d: { scene, bruch, raum, luft, gefecht, klang, schuss, spieler, anzeige, brenner, axtHitze() 0..1, axtKuehle(f), lauf, schattenNeu() }
export class Bruchspiel {
  constructor(d) {
    this.d = d; const { bruch, raum, gefecht, luft } = d;
    for (const b of bruch.kaesten) raum.dazu(b);
    const farbe = luft.spiegel.geometry.attributes.aFarbe, voll = farbe.array.slice();
    this.bild = new Bruchbild({ scene: d.scene, bruch, lichtAn: (i, an) => { for (let j = 0; j < 3; j++) farbe.array[i * 3 + j] = an ? voll[i * 3 + j] : 0; farbe.needsUpdate = true; } });
    gefecht.bruch = bruch; bruch.axtHitze = d.axtHitze; bruch.gewehrHitze = () => d.brenner.stufen;
    gefecht.schlacht.verdeckt = (...a) => bruch.wolken.length > 0 && bruch.verdeckt(...a);
    this.kaltUhr = 0; this.schattenUhr = 0; this.ms = 0; this._koerper = [];
    const S = gefecht.schlacht;
    this.u = {
      held: null, gegner: S.gegner, felder: null, betaeube: (g, t) => S.betaeube(g, t), schade: (g, w, r) => S.treffe(g, w, false, false, 2, { x: r.x * 6, z: r.z * 6, y: 2 }),
      nimm: (m) => { const B = d.brenner; if (B.weiss) return m; const w = Math.min(B.stufen, m); B.stufen -= w; const a = d.axtHitze(); if (a > 0.02) { d.axtKuehle(m / 10); return w + Math.min(a * 10, m); } return w > 1e-4 ? w : 0; },
      heb: (v) => { const k = d.spieler.k; if (k.vy < v * 0.6) { k.vy = v; k.boden = false; } },
    };
    this.c = { held: d.spieler.k, physik: null, licht: 1, funken: (x, y, z, r, n, f, t) => d.schuss.funkenWurf({ x, y, z }, { x: r.x * 0.6, y: 0.8, z: r.z * 0.6 }, n, f, t) };
  }
  neu() { this.d.bruch.neu(); this.stelleLose(); this.schattenUhr = 0.05; }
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
    const bild = this.d.gefecht.pbild; bild.formen.tonne = this.bild.tonne; bild.dinge(P.dinge);   // the drawn street bin instead of the plain one
  }
  schritt(dt) {
    const t0 = performance.now(), { bruch, gefecht, klang, spieler, anzeige, lauf } = this.d, S = gefecht.schlacht, k = spieler.k, u = this.u, P = gefecht.physik;
    this.kaltUhr = Math.max(0, this.kaltUhr - dt); u.held = lauf.tot ? null : k; u.gegner = S.gegner; u.felder = S.felder; this.c.physik = P; this.c.licht = gefecht.licht || 1;
    if (spieler.slide) bruch.durch(k.x, k.y, k.z, { x: spieler.slide.dx, y: 0, z: spieler.slide.dz });
    for (const e of bruch.schritt(dt, u)) {
      if (e.typ === 'bruch' && (e.neu === 2 || e.alt === 2)) this.schattenUhr = 0.25;   // viele auf einmal: nur einmal neu zeichnen
      this.bild.ereignis(e, this.c); const w = e.o ? Math.hypot(e.o.x - k.x, e.o.z - k.z) : 0, laut = Math.max(0, 1 - w / 45);
      if (e.typ === 'zuKalt') { if (this.kaltUhr <= 0) { this.kaltUhr = 4; klang.geblockt(); anzeige.hinweis('Locked. Melt it: hot axe, hot rifle or vent (R)', 2); } }
      else if (e.typ === 'bruch' && e.neu > e.alt && laut > 0) this._ton(e, laut, w);
      else if (e.typ === 'strom') { if (Math.hypot(e.x - k.x, e.z - k.z) < 40) { klang.donner(false); anzeige.hinweis('Power out', 1); } }
      else if (e.typ === 'nassSchlag') { anzeige.hinweis('SHOCKED – ' + e.n + ' in the water', 1.4); klang.marker(true); }
      else if (e.typ === 'wolke') klang.zischen(Math.hypot(e.w.x - k.x, e.w.z - k.z));
      else if (e.typ === 'mastLiegt') { klang.blech(Math.hypot(e.x - k.x, e.z - k.z) / 10, true); spieler.beben = Math.min(1.2, spieler.beben + 0.3 * Math.max(0, 1 - Math.hypot(e.x - k.x, e.z - k.z) / 20)); }
      if (e.typ === 'bruch' && e.neu === 2) this._lohn(e.o);
    }
    if (P) { const L = this._koerper; L.length = 0; for (const q of P.dinge) if (q.wach) L.push(q); for (const q of P.teile) if (q.bruch && q.wach) L.push(q); if (L.length) bruch.geschosse(dt, L, S.gegner, u.schade); }
    this.bild.schritt(dt, this.c);
    if (this.schattenUhr > 0 && (this.schattenUhr -= dt) <= 0) this.d.schattenNeu();
    this.ms = this.ms * 0.95 + (performance.now() - t0) * 0.05;   // smoothed cost, for measuring
  }
  _ton(e, laut, w) {
    const K = this.d.klang, a = e.o.art, ganz = e.neu === 2;
    if (a === 'schaufenster') K.klirr(laut * (ganz ? 1 : 0.4));
    else if (a === 'holztuer' || a === 'marktstand') { K.schritt('holz', laut * 2); if (ganz) K.explosion(w, 0.35); }
    else if (ganz) { K.blech(w / 10, true); K.explosion(w, 0.4); } else K.blech(w / 10, false);
  }
  _lohn(o) {
    const { gefecht, brenner, anzeige, lauf } = this.d; if (lauf.art === 'menue') return;
    if (o.art === 'metalltuer') { gefecht.sammler('herz', o.x - Math.sin(o.a) * 1.5, o.z - Math.cos(o.a) * 1.5, 0, 0); if (brenner.zellen < 6 && !brenner.weiss) brenner.zellen++; anzeige.hinweis('Supply locker open · ember cell', 1.8); }
    else if (o.art === 'automat') gefecht.sammler('herz', o.x + Math.sin(o.a) * 1.6, o.z + Math.cos(o.a) * 1.6, 40, 0);
  }
}
