// Flats in the free city: the street door, the bed, the plan board and their pages (data and rules: wohnung.js).
import { WOHNUNGEN, stufe, baueAus } from './wohnung.js';
import { bauWohnungen } from './wohnung_bild.js';
import { HAUS_GA, lokalGA } from './stadt_grandavenue.js';

const welt = (w, [x, z]) => lokalGA(HAUS_GA[w.haus].S[0], x, z);
const blickt = (von, nach) => Math.atan2(von[0] - nach[0], von[1] - nach[1]);   // the player looks along -z

export class Wohnen {
  // o: the open world (offenspiel.js), after its Handel
  constructor(o) { this.o = o; this.seite = null; this.netz = o.wohnNetz ||= bauWohnungen(o.bild.g, WOHNUNGEN); this.zeigeBild(); }
  get s() { return this.o.handel.s; }
  zeigeBild() { for (const [id, n] of Object.entries(this.netz)) { const q = stufe(this.s, id); n.stufen.forEach((m, i) => { m.visible = q === i + 1; }); n.schild.visible = !q; } this.zeigeHeld(); }
  zeigeHeld() { const held = this.o.d.spiel.heldId; for (const [id, n] of Object.entries(this.netz)) { const da = stufe(this.s, id) > 0; for (const [wer, m] of Object.entries(n.helden)) m.visible = da && wer === held; } }
  // the thing to do where the player stands, for the [F] prompt
  nah() {
    if (this.o.d.lauf.art !== 'offen') return null;
    const k = this.o.d.spieler.k; this.zeigeHeld();
    for (const [id, w] of Object.entries(WOHNUNGEN)) {
      const h = HAUS_GA[w.haus], y = h.y + w.hoch, da = (p, r) => { const [a, b] = welt(w, p); return Math.hypot(k.x - a, k.z - b) < r; }, q = stufe(this.s, id);
      if (Math.abs(k.y - y) < 1.5) {
        if (da(w.innen, 1.1)) return { text: 'Go outside', tu: () => this.gehe(w, false) };
        if (da(w.bett, w.bett[2])) return { text: 'Rest', tu: () => this.o.oeffneSicher({ id: 'wohnung', name: w.name, text: 'Your own four walls.' }) };
        if (da(w.plan, w.plan[2])) return { text: 'Improve the room', tu: () => this.oeffne(id) };
      } else if (k.y < h.y + 2 && da(w.tuer, 1.5)) {
        if (!q) return { text: `${w.name} · for sale`, tu: () => this.oeffne(id) };
        return { text: `Enter ${w.name}`, tu: () => { if (this.o.alarm.stufe) this.o.d.anzeige.hinweis('They are right behind you. Lose them first', 2.5); else this.gehe(w, true); } };
      }
    }
    return null;
  }
  gehe(w, rein) {
    const h = HAUS_GA[w.haus], von = welt(w, rein ? w.tuer : w.innen), nach = welt(w, rein ? w.innen : w.tuer), ziel = welt(w, rein ? [w.innen[0], -5] : [w.tuer[0], 6]);
    this.o.toene.holz(); this.o._blende(() => this.o.d.spieler.setzeOrt(nach[0], nach[1], blickt(rein ? nach : von, ziel), h.y + (rein ? w.hoch : 0) + 0.3));
  }
  oeffne(id) { if (this.o.d.lauf.tot || this.o.wechsel?.an) return; this.o._halt(true); this.seite = id; this.zeige(); }
  zeige() {
    const id = this.seite, w = WOHNUNGEN[id], q = stufe(this.s, id), s = this.s;
    const L = w.stufen.map((t, i) => `<button data-o="w-bau" data-w="${id}"${i !== q || s.bar + s.konto < t.preis ? ' disabled' : ''}><span><b>${i ? t.name : `Buy · ${t.name}`} · ${i < q ? 'yours' : `${t.preis} ₵`}</b><small>${t.text}${i > q ? ' · buy the room first' : ''}</small></span></button>`).join('');
    this.o.karte._seite('handel', w.name, `Cash ${s.bar} ₵ · Account ${s.konto} ₵`, `<div class="spalten"><section><h3>${q ? 'Improve' : 'For sale'}</h3>${L}</section></div>`);
  }
  wahl(a, id) {
    if (a !== 'w-bau' || baueAus(this.s, id) !== 'ok') return;
    this.o.handel.sichere(); this.o.d.klang.sammeln(); this.zeigeBild(); this.zeige();
  }
}
