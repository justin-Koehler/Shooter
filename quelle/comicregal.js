// The issues of all runs: kept in the browser (IndexedDB), the page that builds itself at the end of a run, and the shelf in the collection.
import { Blatt, DAUER } from './comicblatt.js';
import { karte } from './infinity_karten.js';
import { zeichen } from './infinityzeichen.js';
import { kunst } from './infinitykunst.js';
import { uhr } from './infinityende.js';

export const PLATZ = 60;   // so many issues stay; favourites never make room
const en = (n) => Math.round(n).toLocaleString('en-US'), sauber = (t) => String(t).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
const bitte = (r) => new Promise((ja, nein) => { r.onsuccess = () => ja(r.result); r.onerror = () => nein(r.error); });

// --- storage. Without IndexedDB (private window) the issues live as long as the page
export class Lager {
  constructor() { this.not = new Map(); this.db = null; }
  async _db() {
    if (this.db !== null) return this.db;
    try { const r = indexedDB.open('pantheon-comics', 1); r.onupgradeneeded = () => r.result.createObjectStore('ausgaben', { keyPath: 'id' }); this.db = await bitte(r); } catch (e) { this.db = false; }
    return this.db;
  }
  async _tu(art, f) { const db = await this._db(); if (!db) return null; return bitte(f(db.transaction('ausgaben', art).objectStore('ausgaben'))); }
  async alle() { await this.laeuft; let L; try { L = await this._tu('readonly', (s) => s.getAll()); } catch (e) { L = null; } return (L || [...this.not.values()]).sort((a, b) => b.datum - a.datum); }
  sichere(A) { return this.laeuft = this._sichere(A).catch(() => null); }
  async _sichere(A) {
    try { if (await this._db()) await this._tu('readwrite', (s) => s.put(A)); else this.not.set(A.id, A); } catch (e) { this.not.set(A.id, A); }
    this.laeuft = null; for (const id of zuViel(await this.alle())) await this.weg(id);
  }
  async weg(id) { this.not.delete(id); try { await this._tu('readwrite', (s) => s.delete(id)); } catch (e) { /* stays */ } }
}
export const zuViel = (L, platz = PLATZ) => L.length <= platz ? [] : L.filter((a) => !a.fav).sort((a, b) => a.datum - b.datum).slice(0, L.length - platz).map((a) => a.id);
// the best of every value on the shelf: { value: issue id }
export function besten(L) { const W = { ebene: (a) => a.ebene, punkte: (a) => a.punkte, kills: (a) => a.kills, hieb: (a) => a.roh.hieb, serie: (a) => a.roh.serie, combo: (a) => a.roh.combo }, aus = {}; for (const k in W) { let b = null; for (const a of L) if (W[k](a) > 0 && (!b || W[k](a) > W[k](b))) b = a; aus[k] = b ? { id: b.id, wert: W[k](b) } : null; } return aus; }

const bild = (svg) => new Promise((ja) => { if (!svg) return ja(null); const i = new Image(); i.onload = () => ja(i); const datei = /href="([^"#]+\.webp(?:\?[^"]*)?)"/.exec(svg); if (datei) { i.onerror = () => ja(null); i.src = datei[1]; return; } i.onerror = () => ja(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.includes('xmlns=') ? svg.replace(/<svg /, '<svg width="600" height="340" ') : svg.replace(/<svg /, '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="340" ')); });
const blob = (c, art, q) => new Promise((ja) => c.toBlob(ja, art, q));
export async function lade(A) {   // card pictures and fonts the page needs
  const S = document.fonts ? Promise.all(['italic 900 40px "Barlow Condensed"', 'italic 700 40px "Barlow Condensed"', '600 20px "Inter"', '500 20px "Inter"'].map((f) => document.fonts.load(f).catch(() => null))) : null;
  await Promise.all([S, ...A.panels.filter((p) => p.id).map(async (p) => { p.kunst = await bild(kunst(p.id)); }), ...A.synergien.map(async (q) => { q.kunst = await Promise.all(q.ids.map((id) => bild(kunst(id)))); })]);
}

// --- the end page: freeze, drawing, panels, title, numbers; any key or click jumps to the end
export class Comicende {
  // d: { studio(): finishes the pictures, ton(name): sound, ruhig(): no animation wanted }
  constructor(el, lager, d = {}) {
    this.el = el; this.lager = lager; this.d = d; this.nr = 0; this.c = document.createElement('canvas'); this.c.width = 1920; this.c.height = 1080; this.c.setAttribute('role', 'img'); this.x = this.c.getContext('2d');
    const weiter = (e) => { if (!this.an || (e.type === 'keydown' && (e.code === 'KeyR' || e.repeat || ['Tab', 'ShiftLeft', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)))) return; if (performance.now() - this.t0 < 350) return; this.springt = true; if (e.type === 'keydown' && ['Space', 'Enter'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); } };
    addEventListener('keydown', weiter, true); this.c.addEventListener('pointerdown', weiter);
  }
  async zeige(A) {
    const nr = ++this.nr; this.an = true; this.springt = false; this.t0 = performance.now(); this.A = A; this.blatt = null; this.el.replaceChildren(this.c); this.c.setAttribute('aria-label', `Issue ${A.ebene}, ${A.titel}. ${A.satz} Level ${A.ebene}, ${A.kills} eliminations, ${A.punkte} points.`);
    try {
      if (this.d.studio) this.d.studio(); const roh = (A.panels.find((p) => p.art === 'ende') || {}).foto; if (roh) Blatt.prototype.male.call({ roh, A, panels: [] }, this.x, 0.02); else { this.x.fillStyle = '#171130'; this.x.fillRect(0, 0, 1920, 1080); }
      const start = performance.now(); await lade(A); if (nr !== this.nr) { this._sichere(A, new Blatt(A)); return; }
      const B = this.blatt = new Blatt(A); if (this.d.ruhig && this.d.ruhig()) this.springt = true; let u = Math.min(0.4, (performance.now() - start) / 1000), alt = performance.now(), schlaege = 0, titel = false;
      const lauf = () => {
        if (nr !== this.nr) return; const j = performance.now(); u = this.springt ? DAUER : u + Math.min(0.1, (j - alt) / 1000); alt = j; B.male(this.x, u); this.c.style.transform = B.beben > 0 && u < DAUER ? `translate(${(Math.random() - 0.5) * B.beben}px,${(Math.random() - 0.5) * B.beben}px)` : '';
        if (this.d.ton && !this.springt) { const k = Math.floor((u - 1.05) / (1.5 / Math.max(1, B.panels.length))) + 1; if (u > 1.05 && k > schlaege && schlaege < B.panels.length) { schlaege++; this.d.ton('panel'); } if (u > 2.6 && !titel) { titel = true; this.d.ton('titel'); } }
        if (u < DAUER) requestAnimationFrame(lauf); else { this.an = false; this.c.style.transform = ''; this._sichere(A, B); }
      };
      requestAnimationFrame(lauf);
    } catch (e) { this.an = false; console.warn('comic page', e); }
  }
  // left before the page was finished: it goes on the shelf all the same
  schliesse() { if (this.an && this.blatt) this._sichere(this.A, this.blatt); this.nr++; this.an = false; }
  _sichere(A, B) { if (!A.gesichert) { A.gesichert = true; this.lager.laeuft = this._packe(A, B).catch(() => null); } }
  async _packe(A, B) {
    const seite = await blob(B.bild(1920), 'image/jpeg', 0.9), decke = await blob(B.deckblatt(420), 'image/jpeg', 0.86);
    const { panels, synergien, gesichert, ...rest } = A; await this.lager._sichere({ ...rest, synergien: synergien.map(({ kunst: k, ...q }) => q), panels: panels.map((p) => ({ art: p.art, titel: p.titel, text: p.text, ebene: p.ebene })), seite, decke }); if (this.d.gesichert) this.d.gesichert(A);
  }
}

// --- the shelf
export class Comicregal {
  // d: { spiele(seed), zeige(page), hinweis(text) }
  constructor(regal, blatt, lager, d) {
    this.regal = regal; this.blatt = blatt; this.lager = lager; this.d = d; this.urls = []; this.nur = 'alle';
    for (const el of [regal, blatt]) el.addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (b) { e.stopPropagation(); this._tu(b.dataset.r, b.dataset.w); } });
  }
  _url(b) { if (!b) return ''; const u = URL.createObjectURL(b); this.urls.push(u); return u; }
  _raeume() { for (const u of this.urls) URL.revokeObjectURL(u); this.urls = []; }
  async oeffne() {
    this._raeume(); const L = this.L = await this.lager.alle(), S = this.nur === 'fav' ? L.filter((a) => a.fav) : L, V = new Set(L.map((a) => a.cover).filter((c) => c !== 'normal'));
    this.regal.querySelector('.regal-kopf').innerHTML = `<p>${L.length} issue${L.length === 1 ? '' : 's'}  ·  ${V.size} of 6 special covers</p><button data-r="filter" data-w="alle" class="${this.nur === 'alle' ? 'an' : ''}">All</button><button data-r="filter" data-w="fav" class="${this.nur === 'fav' ? 'an' : ''}">Favourites</button>`;
    this.regal.querySelector('.regal-hefte').innerHTML = S.length ? S.map((a) => `<button data-r="heft" data-w="${sauber(a.id)}" aria-label="Issue ${a.ebene}, ${sauber(a.titel)}"><img alt="" src="${this._url(a.decke)}">${a.fav ? '<i>★</i>' : ''}<small>${new Date(a.datum).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small></button>`).join('') : `<p class="leer">${this.nur === 'fav' ? 'No favourites yet. Open an issue and press the star.' : 'Your shelf is empty. Every Infinity run becomes an issue, win or lose.'}</p>`;
  }
  heft(id) {
    const a = this.heftA = (this.L || []).find((q) => q.id === id); if (!a) return; const B = besten(this.L), w = (n, v, k) => { const b = B[k]; return `<div class="${b && b.id === a.id ? 'best' : ''}"><small>${n}</small><b>${v}</b><em>${b ? (b.id === a.id ? 'Your best' : `Best ${en(b.wert)}`) : ''}</em></div>`; };
    const K = [...(a.fusionen || []), ...Object.keys(a.karten).filter((i) => a.karten[i] > 0)].map((i) => karte(i) && `<li>${zeichen(i)}<span>${sauber(karte(i).name)}${a.karten[i] > 1 ? ` ×${a.karten[i]}` : ''}</span></li>`).filter(Boolean).join('');
    this.blatt.innerHTML = `<img class="heft-seite" alt="${sauber(a.titel)}. ${sauber(a.satz)}" src="${this._url(a.seite)}"><div class="heft-rechts"><h2>${sauber(a.titel)}</h2><p>Issue #${String(a.ebene).padStart(3, '0')}  ·  ${new Date(a.datum).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}  ·  Seed ${a.seed}</p>
      <div class="heft-werte">${w('Level', a.ebene, 'ebene')}${w('Points', en(a.punkte), 'punkte')}${w('Eliminations', en(a.kills), 'kills')}${w('Highest hit', en(a.roh.hieb), 'hieb')}${w('Longest chain', a.roh.serie, 'serie')}${w('Best combo', `×${a.roh.combo}`, 'combo')}<div><small>Time</small><b>${uhr(a.roh.zeit)}</b><em></em></div></div>
      <h3>The build</h3><ul class="heft-bau">${K || '<li>No cards</li>'}</ul>
      <div class="heft-tasten"><button data-r="seed" class="haupt"><b>Play this seed</b></button><button data-r="fav" aria-pressed="${!!a.fav}"><b>${a.fav ? '★ Favourite' : '☆ Favourite'}</b></button><button data-r="bild"><b>Save picture</b></button>${navigator.share ? '<button data-r="teilen"><b>Share</b></button>' : ''}<button data-r="zurueck"><b>Back to shelf</b></button></div></div>`;
    this.d.zeige('heft');
  }
  async _tu(was, w) {
    const a = this.heftA; if (was === 'filter') { this.nur = w; this.oeffne(); } else if (was === 'heft') this.heft(w); else if (was === 'zurueck') { await this.oeffne(); this.d.zeige('regal'); }
    else if (was === 'seed') this.d.spiele(a.seed); else if (was === 'fav') { a.fav = !a.fav; await this.lager.sichere(a); this.heft(a.id); } else if (was === 'bild') speichere(a.seite, a); else if (was === 'teilen') teile(a.seite, a);
  }
}
const name = (a) => `pantheon-fracture-${String(a.ebene).padStart(3, '0')}-${a.titel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`;
export function speichere(b, a) { if (!b) return; const u = URL.createObjectURL(b), l = document.createElement('a'); l.href = u; l.download = name(a); l.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
export async function teile(b, a) { const f = new File([b], name(a), { type: b.type }); try { if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: `PANTHEON — FRACTURE #${a.ebene}`, text: a.satz }); else speichere(b, a); } catch (e) { /* called off */ } }
