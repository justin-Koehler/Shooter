// The paid jobs in the game: the offer on the counter page (handel.js), the sign at the goal, handing over, the marked robot.
// Only in the free city; a mission or a change of hero only puts them aside. Rules in auftraege.js.
import { Auftraege } from './auftraege.js';

const COUNTER = { spaetschicht: 'liefern', restwert: 'jagen' };
const ART = { liefern: 'neben', jagen: 'elite' };
const c = (n) => `${n} ₵`;
const knopf = (w, titel, unter, aus = false) => `<button data-o="g-job" data-w="${w}"${aus ? ' disabled' : ''}><span><b>${titel}</b><small>${unter}</small></span></button>`;

export class Auftragspiel extends Auftraege {
  // o: the open world (offenspiel.js)
  constructor(o) { super(); this.o = o; this.g = null; this.empf = null; }
  // the column "Work" on Nora's and RESTWERT's page
  spalte(seite) {
    const art = COUNTER[seite]; if (!art) return '';
    const q = this[art], n = this.angebot(art); let innen;
    if (q) innen = knopf(`lass-${art}`, art === 'liefern' ? 'Give the parcel back' : 'Drop the bounty', art === 'liefern' ? `For ${q.name} · ${c(q.lohn)}` : `${q.name} · ${c(q.lohn)}`);
    else if (art === 'jagen' && !this.o.w.offen) innen = '<p>No bounties while the city is still calm.</p>';
    else if (n) innen = knopf(`nimm-${art}`, art === 'liefern' ? `Deliver a parcel · ${c(n.lohn)}` : `Bounty: ${n.name} · ${c(n.lohn)}`, art === 'liefern' ? `To ${n.name}` : 'Bring it down. AEGIS will notice.');
    else innen = `<p>${art === 'liefern' ? 'Nora is packing the next one.' : 'No new bounty yet.'}</p>`;
    return `<section style="grid-column:1/-1;max-width:340px"><h3>Work</h3>${innen}</section>`;
  }
  wahl(w) {
    const [was, art] = w.split('-');
    if (was === 'lass') { this.lass(art); this._weg(art); return; }
    const q = this.nimm(art); if (!q) return;
    this.o.schliesse(); this.o.zielZeichen = `auftrag-${art}`; this.o.marke = null;
    this.o.d.klang.marker(true);
    this.o.d.anzeige.hinweis(art === 'liefern' ? `Parcel for ${q.name}. Follow the marker` : `Bounty: ${q.name}. Follow the marker`, 3.5);
  }
  _weg(art) {
    if (this.o.zielZeichen === `auftrag-${art}`) { this.o.zielZeichen = null; this.o.marke = null; }
    if (art === 'liefern') { this.o.griffe.weg('auftrag'); this.o.bild.raeume('auftrag'); this.empf = null; return; }
    if (this.g && this.g.leben > 0) this.o.d.entferneGegner(this.g);
    this.g = null;
  }
  // where a job points now: for the map, the compass and the beam
  zeichen() {
    return ['liefern', 'jagen'].filter((a) => this[a]).map((a) => {
      const q = this[a], k = a === 'jagen' && this.g?.leben > 0 ? this.g.k : null, id = `auftrag-${a}`;
      return { id, art: ART[a], x: k ? k.x : q.ort[0], z: k ? k.z : q.ort[1], name: a === 'liefern' ? `Parcel: ${q.name}` : `Bounty: ${q.name}`, zustand: 'aktiv', ziel: this.o.zielZeichen === id };
    });
  }
  schilder(ort) {
    for (const z of this.zeichen()) { const l = Math.hypot(ort[0] - z.x, ort[1] - z.z); if (l > 4 && l < 90) this.o.bild.schild(z.id, z.art, null, Math.round(z.x), Math.round(z.z), 3.2); }
  }
  // only while the city is free
  schritt(dt, ort) {
    super.schritt(dt);
    const L = this.liefern;
    // a mission or a new run clears handles and figures: set them up again
    if (L && !this.o.griffe.liste.some((h) => h.gruppe === 'auftrag')) {
      this.o.bild.raeume('auftrag'); const [x, z] = L.ort;
      this.empf = this.o.bild.steht(this.o.bild.mensch(x, z, this.nr.liefern + 2, { gruppe: 'auftrag' }));
      this.o.griffe.dazu('reden', x, z, { gruppe: 'auftrag', knopf: 'Hand over the parcel' });
    }
    const J = this.jagen; if (!J) return;
    if (this.g && this.g.leben <= 0) { this.g = null; this._zahle('jagen'); return; }
    const G = this.o.d.gefecht;
    if (this.g && !G.schlacht.gegner.includes(this.g)) this.g = null;   // cleared away (far off, mission, hero change): it comes back
    if (!this.g && Math.hypot(ort[0] - J.ort[0], ort[1] - J.ort[1]) < 70) this.g = G.setze(J.art, J.ort[0], J.ort[1], { wache: true });
  }
  // the parcel was handed over
  getan() {
    const q = this.liefern; if (!q) return;
    this.o.d.anzeige.rede(q.wer, q.satz, 3.4);
    this.o.griffe.weg('auftrag'); if (this.empf) this.empf.gruppe = 'nach'; this.empf = null;
    this._zahle('liefern');
  }
  _zahle(art) {
    const id = `${art}_${this.nr[art]}`, d = this.o.d, lohn = this.fertig(art);
    if (this.o.zielZeichen === `auftrag-${art}`) { this.o.zielZeichen = null; this.o.marke = null; }
    d.spiel.bus.sende('MISSION_COMPLETED', { ziel: id, ort: d.spieler.k, daten: { lohn, lohnNach: art === 'liefern' ? 1.5 : 1 } });
    d.klang.geschafft(); this.o.sichere();
  }
}
