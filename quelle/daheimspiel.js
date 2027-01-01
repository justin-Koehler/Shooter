// The homes of "Living Spaces" in the free city (data: wohnung.js, `daheim`; pictures: keller_bild.js, myrtle_bild.js, stadt_enginehouse.js): buy at the
// street door or after a free viewing; bed, sofa, television, fridge, wardrobe, workbench and windows; the street is heard. In the
// cellar also steps overhead and the El in the glasses; upstairs on Myrtle Avenue the window to the fire escape.
import { WOHNUNGEN, stufe } from './wohnung.js';
import { WARE, lagere } from './geld.js';
import { METRO, NACHRICHT0 } from './offenplan.js';
import { lokalGA } from './stadt_grandavenue.js';
import { amTisch } from './fundbild.js';
import { fertig } from './renovieren.js';

const BAHN_NAH = 45;   // metres: how far a train is still felt down here
const zeile = (o, w, titel, text, aus = false) => `<button data-o="${o}" data-w="${w}"${aus ? ' disabled' : ''}><span><b>${titel}</b><small>${text}</small></span></button>`;

export class Daheim {
  // W: Wohnen (wohnungspiel.js)
  constructor(W, id) { this.W = W; this.o = W.o; this.id = id; this.w = WOHNUNGEN[id]; this.n = W.netz[id]; this.uhr = 0; this.schrittUhr = 1; this.beben = 0; this.wirt = null; this.drin = false; this.seite = null; }
  get s() { return this.W.s; }
  get mein() { return stufe(this.s, this.id) > 0; }
  welt([x, z]) { return lokalGA(this.w.s, x, z); }
  inDerWohnung(k) { const { a, dx, dz, nx, nz } = this.w.s, [x0, x1, z0, z1] = this.w.raum, u = k.x - a[0], v = k.z - a[1], x = u * dx + v * dz, z = u * nx + v * nz; const dy = k.y - this.w.boden; return dy > -1.5 && dy < (this.w.oben || 0) + 1.5 && x > x0 - 0.1 && x < x1 + 0.1 && z > z0 - 0.1 && z < z1 + 0.1; }
  zeigeBild() { this.n.schild.visible = !this.mein; if (this.mein) this._wirt(false); }

  // the old caretaker or the owner: there while the flat is for sale and somebody looks at it
  _wirt(da) {
    const B = this.o.bild;
    if (!da) { if (this.wirt) { B.weg(this.wirt); this.wirt = null; } return; }
    if (this.wirt) return;
    const [x, z] = this.welt(this.w.plan), d = B.mensch(x, z, 4, { gruppe: 'keller', farbe: 0x6a5a44, gier: 0 }); d.fig.position.y = this.w.boden; this.wirt = B.steht(d, 0);
  }

  // the thing to do where the player stands → { text, tu } | null
  nah(k) {
    const w = this.w, q = this.mein, weg = (p) => { const [x, z] = this.welt(p); return Math.hypot(k.x - x, k.z - z); }, anz = this.o.d.anzeige;
    if (!this.inDerWohnung(k)) {
      // on the fire escape, outside the big window
      if (q && w.steig && Math.abs(k.y - w.boden) < 1 && weg(w.steig.aussen) < 1) return { text: 'Climb in', tu: () => this.drinnenNur(() => this.steige(true)) };
      if (Math.abs(k.y - this.o.boden(k.x, k.z)) > 1 || weg(w.tuer) > 1.5) return null;
      if (!q) return { text: `${w.name} · for sale`, tu: () => this.oeffne('angebot') };
      return { text: `${w.hin} ${w.name}`, tu: () => this.drinnenNur(() => this.gehe(true)) };
    }
    // a fifth entry names the thing, where the house has two floors (w.hoehen)
    const orte = [[w.raus, w.innen, () => this.gehe(false), 0.9], ['Open the windows', w.orte.fenster, () => this.fenster(), 0.75, 'fenster'], ['Watch the news', w.orte.fernseher, () => this.oeffne('fernseher'), 0.8, 'fernseher']];
    if (this.offen) orte[1][0] = 'Close the windows';
    if (q && w.steig) orte.push(['Out onto the fire escape', w.steig.innen, () => this.steige(false), 0.8]);
    if (!q) orte.push([w.klopfen, w.plan, () => this.oeffne('angebot'), 1.2]);
    else orte.push(['Rest', w.bett, () => this.o.oeffneSicher({ id: 'wohnung', name: w.name, text: 'Your own four walls.' }), w.bett[2], 'bett'], ['Sit on the sofa', w.orte.sofa, () => this.sitze(), 0.7, 'sofa'],
      ['Open the fridge', w.orte.kuehlschrank, () => this.oeffne('kuehlschrank'), 0.75], ['Open the wardrobe', w.orte.schrank, () => this.oeffne('schrank'), 0.65, 'schrank'], ['Workbench', w.orte.werkbank, () => this.W.werk(), 0.65]);
    if (q && Math.abs(k.y - w.boden) < 1.5 && amTisch(w, k) < 0.6) return { text: 'Your finds on the table', tu: () => this.W.tisch() };
    let best = null, nah = Infinity; for (const [text, p, tu, r, was] of orte) { const d = weg(p); if (Math.abs(k.y - w.boden - (w.hoehen?.[was] || 0)) < 1.5 && d < r && d / r < nah) { nah = d / r; best = { text, tu }; } }
    return best;
  }

  // not while they can see the door
  drinnenNur(tu) { if (this.o.alarm.stufe && this.o.gesehen) this.o.d.anzeige.hinweis('They can see you. Break their line of sight first', 2.5); else tu(); }
  steige(rein) {
    const w = this.w, nach = this.welt(rein ? w.steig.innen : w.steig.aussen), von = this.welt(rein ? w.steig.aussen : w.steig.innen);
    this.o.toene.holz(); this.o._blende(() => this.o.d.spieler.setzeOrt(nach[0], nach[1], Math.atan2(von[0] - nach[0], von[1] - nach[1]), w.boden + 0.3));
  }
  gehe(rein) {
    const w = this.w, von = this.welt(rein ? w.tuer : w.innen), nach = this.welt(rein ? w.innen : w.tuer), ziel = this.welt(rein ? w.blick : [w.tuer[0], 8]);
    this.o.toene.holz(); this.o._blende(() => { this.o.d.spieler.setzeOrt(nach[0], nach[1], Math.atan2(nach[0] - ziel[0], nach[1] - ziel[1]), (rein ? w.boden : this.o.boden(...von)) + 0.3); if (rein && !this.mein) this._wirt(true); });
  }
  sitze() {
    const [x, z] = this.welt(this.w.sitz.p);
    this.o.leben._hin({ art: 'bank', b: { ort: [x, z] }, y: this.w.boden + (this.w.hoehen?.sofa || 0), g: this.w.sitz.g, allein: true, drinnen: true });   // eyes to the television
  }
  fenster() { this.offen = !this.offen; this.o.toene.holz(); }

  oeffne(seite) { if (this.o.d.lauf.tot || this.o.wechsel?.an) return; this.o._halt(true); this.W.seite = this.id; this.seite = seite; this.W.zeige(); }
  // draws the page if it is one of the basement's → true
  zeige(id) {
    if (id !== this.id) return false;
    const s = this.s, w = this.w, geld = `Cash ${s.bar} ₵ · Account ${s.konto} ₵`, blatt = (titel, innen, unter = geld) => this.o.karte._seite('handel', titel, unter, `<div class="spalten">${innen}</div>`);
    if (this.seite === 'angebot') {
      const preis = w.stufen[0].preis;
      blatt(w.name, `<section><h3>${this.mein ? 'Yours' : 'For sale'}</h3>${w.angebot.map((p) => `<p>${p}</p>`).join('')}</section><section><h3>&nbsp;</h3>${
        this.mein ? '<p>You have the key.</p>' : (this.inDerWohnung(this.o.d.spieler.k) ? '' : zeile('w-ansehen', this.id, 'Look around first', 'Free. Stay as long as you like.'))
          + zeile('w-bau', this.id, `Buy · ${preis} ₵`, w.stufen[0].text, s.bar + s.konto < preis)}</section>`);
    } else if (this.seite === 'kuehlschrank') {
      const liste = (o, wohin, was) => Object.entries(o || {}).map(([i, n]) => zeile('w-kuehl', `${wohin}:${i}`, `${WARE[i].name} × ${n}`, was)).join('');
      blatt('Fridge', `<section><h3>In the fridge</h3>${liste(s.kuehl, 'raus', 'Into your bag') || '<p>A light and half a lemon.</p>'}</section><section><h3>In your bag</h3>${liste(s.tasche, 'rein', 'Keep it cold') || '<p>Nothing. Nora has something.</p>'}</section>`);
    } else if (this.seite === 'fernseher') {
      const A = this.o.alarm.stufe ? 'AEGIS units are searching the district. Residents are asked to stay away from their windows.' : null;
      blatt('Television', `<section><h3>METRO 9</h3><p>${METRO[this.o.w.s.gesagt.news] || NACHRICHT0}</p>${A ? `<p>${A}</p>` : ''}</section>`, 'Local news');
    } else if (this.seite === 'schrank') {
      const L = Object.keys(s.besitz).filter((i) => WARE[i]?.wirkung.kosmetik).map((i) => `<p>${WARE[i].name}</p>`);
      blatt('Wardrobe', `<section><h3>Your things</h3>${L.join('') || '<p>Two hangers and somebody else\'s scarf.</p>'}<p>Changing clothes comes later.</p></section>`, 'What you bought hangs here');
    } else return false;
    return true;
  }
  wahl(a, v) {
    if (a === 'w-ansehen' && v === this.id) { this.o.schliesse(); this.gehe(true); return true; }
    if (a === 'w-kuehl') { const [wohin, i] = v.split(':'); if (lagere(this.s, i, wohin === 'rein')) { this.o.handel.sichere(); this.o.d.klang.sammeln(); } this.W.zeige(); return true; }
    if (a === 'w-bau' && v === this.id) {
      if (this.mein || this.s.bar + this.s.konto < this.w.stufen[0].preis) return true;
      this.W.kaufe(this.id); this.o.d.anzeige.hinweis(`${this.w.name} is yours. Here is the key`, 3.5); return true;
    }
    return false;
  }

  // the life round it: windows, muffled street, steps overhead, the train in the glasses
  schritt(dt) {
    const d = this.o.d, k = d.spieler.k, drin = d.lauf.art === 'offen' && this.inDerWohnung(k), F = d.klang.dumpf?.frequency;
    this.n.fenster.visible = !this.offen; this.n.offen.visible = !!this.offen;
    const bruch = this.n.reno?.fenster?.[0]; if (bruch) bruch.visible = !this.offen && !fertig(this.s, this.id, 'fenster');   // no cracks in the air
    const [zu, auf] = this.w.dumpf;
    if (!drin) { if (this.drin) { this.drin = false; this._wirt(false); if (F) F.setTargetAtTime(22000, d.klang.ctx.currentTime, 0.2); if (this.n.glaeser) this.n.glaeser.position.y = 0; } return; }
    this.drin = true; this.uhr += dt; if (!this.mein) this._wirt(true);
    if (F) F.setTargetAtTime(this.offen ? auf : zu, d.klang.ctx.currentTime, 0.3);
    if (!this.w.keller) return;
    // somebody walks past the windows: two soft taps
    if ((this.schrittUhr -= dt) <= 0) {
      const [fx, fz] = this.welt([11.1, 1.5]), nah = d.spiel.volk?.leben?.v.some((v) => !v.weg && Math.hypot(v.x - fx, v.z - fz) < 9);
      this.schrittUhr = nah ? 0.55 : 2.5 + Math.random() * 4; if (nah || Math.random() < 0.4) d.klang._stoss?.(0.05, 210, this.offen ? 0.22 : 0.1, 'lowpass');
    }
    // a train on the viaduct: the glasses dance, the floor hums, the view trembles
    let t = Infinity; for (const z of d.spiel.unterwegs?.bahn.zuege || []) for (const c of z.wagen) if (z.v > 1) t = Math.min(t, Math.hypot(c.x - k.x, c.z - k.z));
    const soll = t < BAHN_NAH ? 1 - t / BAHN_NAH : 0; this.beben += (soll - this.beben) * Math.min(1, dt * 3);
    this.n.glaeser.position.y = this.beben > 0.02 ? Math.abs(Math.sin(this.uhr * 71)) * 0.012 * this.beben : 0;
    if (this.beben > 0.05) { if (d.spieler.wackeln) d.spieler.fovKick = Math.sin(this.uhr * 47) * 0.35 * this.beben; if ((this.klirrUhr = (this.klirrUhr || 0) - dt) <= 0) { this.klirrUhr = 0.12 + Math.random() * 0.2; d.klang._ton?.('sine', 2600 + Math.random() * 1400, 2400, 0.05, 0.025 * this.beben); d.klang._stoss?.(0.25, 90, 0.3 * this.beben, 'lowpass'); } }
  }
}
