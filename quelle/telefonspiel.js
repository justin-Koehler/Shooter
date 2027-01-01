// The smartphone (Justin, 31.12., doku/vorgaben/wirtschaft-und-lieferdienst.md, section 12): key J, on the phone its own button.
// Only apps for what the game has: the map, DASH, the paid jobs, the bank account. A new app (NEST for the flats next) is one
// entry in APPS and one method that returns its page. Drawn into the sheet of the map (offenkarte.js), styled in offen.css.
import { LOKALE } from './dash.js';
import { KIOSK } from './auftraege.js';
import { fuss } from './offenkarte.js';
import { MOTIVE } from './fotos.js';

const c = (n) => `${n} ₵`;
const UHR = { gold: 'Golden hour', tag: 'Midday', abend: 'Dusk', nacht: 'Night' };
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const APPS = [
  { id: 'maps', name: 'MAPS', farbe: '#2f8f83', bild: svg('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14"/>') },
  { id: 'dash', name: 'DASH', farbe: '#e4631f', bild: svg('<path d="M4 8h16v12H4z M4 8l3-4h10l3 4 M9 13h6"/>') },
  { id: 'bounty', name: 'BOUNTY', farbe: '#a3423d', bild: svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v6 M12 17v6 M1 12h6 M17 12h6"/>') },
  { id: 'camera', name: 'CAMERA', farbe: '#a8761c', bild: svg('<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="4"/>') },
  { id: 'ghost', name: 'GHOST', farbe: '#4a3a66', bild: svg('<path d="M5 21V10a7 7 0 0 1 14 0v11l-3-2-2 2-2-2-2 2-2-2z M9 10h.01 M15 10h.01"/>') },
  { id: 'vault', name: 'VAULT', farbe: '#41558c', bild: svg('<path d="M2 9l10-6 10 6z M5 11v7 M10 11v7 M14 11v7 M19 11v7 M3 21h18"/>') },
];
const knopf = (w, titel, unter = '', aus = false) => `<button data-o="t-tu" data-w="${w}"${aus ? ' disabled' : ''}><span><b>${titel}</b>${unter ? `<small>${unter}</small>` : ''}</span></button>`;

export class Telefon {
  // o: the open world (offenspiel.js)
  constructor(o) {
    this.o = o; this.app = null;
    if (o.d.handy && !document.getElementById('of-telefon')) { const b = document.createElement('button'); b.id = 'of-telefon'; b.innerHTML = '<b>PHONE</b>'; document.getElementById('hud').append(b); b.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); o.d.eingabe._druck('telefon'); }, { passive: false }); }
  }
  oeffne() {
    if (this.o.d.lauf.tot || this.o.wechsel?.an) return;
    this.o._halt(true); this.o.d.klang.tick(); this.app = null; this.zeige();
  }
  // jobs only run while the city is free
  get frei() { return this.o.d.lauf.art === 'offen'; }
  zeige() {
    const a = APPS.find((q) => q.id === this.app), zeit = UHR[this.o.d.spiel.zeit] || '';
    const laeuft = { dash: !!this.o.dash.lauf, bounty: !!(this.o.auftraege.liefern || this.o.auftraege.jagen), ghost: !!this.o.unterwelt?.lauf };
    const innen = a ? `<button class="heim" data-o="t-heim">‹ Home</button>${this[a.id]()}`
      : `<div class="apps">${APPS.map((q) => `<button data-o="t-app" data-w="${q.id}"><i style="--app:${q.farbe}">${q.bild}${laeuft[q.id] ? '<em></em>' : ''}</i><span>${q.name}</span></button>`).join('')}</div>`;
    this.o.karte._seite('telefon', a ? a.name : 'Brooklyn', zeit, `<div class="inhalt">${innen}</div>`);
  }
  wahl(a, w) {
    if (a === 't-heim') this.app = null;
    else if (a === 't-app') { if (w === 'maps') { this.o.schliesse(); this.o.oeffneKarte(); return; } this.app = w; }
    else if (this._tu(w)) return;
    this.zeige();
  }
  // → true: the phone is put away (or somebody else closed it)
  _tu(w) {
    const [was, x] = w.split(':'), o = this.o;
    if (was === 'foto') { o.schliesse(); o.foto.auf(); return true; }
    if (was === 'nimm') { o.dash.wahl('d-nimm', x); return true; }
    if (was === 'lass') { o.dash.lass(); o.dash._frei(); return false; }
    if (was === 'job') { o.auftraege.wahl(x); return x.startsWith('nimm'); }
    // show on the map: a job's sign, or Nora's counter
    o.zielZeichen = was === 'ziel' ? x : null; o.marke = was === 'nora' ? [...KIOSK] : null;
    o.schliesse(); o.d.klang.marker(true); o.d.anzeige.hinweis('Marked. Follow the marker', 2.2); return true;
  }
  dash() {
    const d = this.o.dash, b = d.bewertung(), q = d.lauf;
    const kopf = `<p class="zahl"><b>${b ? `★ ${b.toFixed(1)}` : 'New rider'}</b><small>${d.n} delivered</small></p>`;
    if (!this.frei) return `${kopf}<p>No orders during a mission.</p>`;
    if (q) return `${kopf}<h3>Your order</h3><p>${LOKALE[q.von].ware} from ${LOKALE[q.von].name} to the ${q.kunde.wer}. ${q.geholt ? 'Picked up.' : 'Waiting at the counter.'}</p>${knopf('ziel:dash-lauf', 'Show on map')}${knopf('lass', 'Cancel the order', 'nothing is paid')}`;
    const L = d.angebote().map((a) => knopf(`nimm:${a.n}`, `${LOKALE[a.von].ware} · ${c(a.lohn)} + tip`, `${LOKALE[a.von].name} → ${a.kunde.wer}${a.kunde.dach ? ' (on a roof)' : ''} · ${a.soll} s for the full tip`)).join('');
    return `${kopf}<h3>Orders</h3>${L || '<p>The next orders are coming in.</p>'}`;
  }
  bounty() {
    const A = this.o.auftraege;
    if (!this.frei) return '<p>No jobs during a mission.</p>';
    const J = A.jagen, j = A.angebot('jagen');
    const jagd = J ? `<p>${J.name} · ${c(J.lohn)}</p>${knopf('ziel:auftrag-jagen', 'Show on map')}${knopf('job:lass-jagen', 'Drop the bounty')}`
      : !this.o.w.offen ? '<p>No bounties while the city is still calm.</p>'
      : j ? knopf('job:nimm-jagen', `${j.name} · ${c(j.lohn)}`, 'Bring it down. AEGIS will notice.') : '<p>No new bounty yet.</p>';
    const L = A.liefern, n = A.angebot('liefern');
    const paket = L ? `<p>For ${fuss(L.name)} · ${c(L.lohn)}</p>${knopf('ziel:auftrag-liefern', 'Show on map')}${knopf('job:lass-liefern', 'Give the parcel back')}`
      : n ? `<p>Nora has a parcel for ${fuss(n.name)} · ${c(n.lohn)}. Pick it up at her counter.</p>${knopf('nora', 'Show Nora’s on map')}` : '<p>Nora is packing the next one.</p>';
    return `<h3>Bounty</h3>${jagd}<h3>Parcel</h3>${paket}`;
  }
  camera() {
    const F = this.o.foto;
    const L = F.album.map((f) => `<li><img src="${f.bild}" alt=""><span>${MOTIVE[f.motiv].name} ${'★'.repeat(f.sterne)}</span><b class="plus">+${c(f.lohn)}</b></li>`).join('');
    return `${this.frei ? knopf('foto', 'Take the camera out', 'The Brooklyn Signal pays for good pictures') : '<p>No photos during a mission.</p>'}<h3>Sold</h3>${L ? `<ul class="fotos">${L}</ul>` : '<p>Nothing yet. Try the skyline, street art, AEGIS, the rift.</p>'}`;
  }
  ghost() { return this.frei ? this.o.unterwelt.ghost().replaceAll('data-o="u-tu" data-w="zeig:', 'data-o="t-tu" data-w="ziel:') : '<p>Nobody answers during a mission.</p>'; }
  // only to look: paying in and out stays at the bank and its machines
  vault() {
    const h = this.o.handel, s = h.s, beute = Object.entries(s.beute).reduce((n, [b, k]) => n + h.beute(b, k), 0);
    const zeilen = (s.buch || []).map(([was, n, konto]) => `<li><span>${fuss(was)}<small>${konto ? 'account' : 'cash'}</small></span><b class="${n > 0 ? 'plus' : 'minus'}">${n > 0 ? '+' : '−'}${c(Math.abs(n))}</b></li>`).join('');
    return `<p class="zahl"><b>${c(s.konto)}</b><small>Meridian Bank account</small></p><ul class="konto"><li><span>Cash</span><b>${c(s.bar)}</b></li>${beute ? `<li><span>Loot, at RESTWERT</span><b>${c(beute)}</b></li>` : ''}</ul><h3>Transactions</h3>${zeilen ? `<ul class="konto">${zeilen}</ul>` : '<p>Nothing yet.</p>'}`;
  }
}
