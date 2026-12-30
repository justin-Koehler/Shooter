// Die Menüs: Hauptmenü, Kampagnen-Liste, Einstellungen, Pause, Ende einer Wellen-Runde, Abspann.
import { AKTIONEN, tastenName } from './eingabe.js';
import { SYMBOL } from './hudzeichen.js';
import { zerbrich } from './infinityzeichen.js';
import { ORDEN, SCHATTEN } from './menuebild.js';
import { logoSvg, zeichenSvg } from './logo.js';
import { NEUES, CREDITS } from './menuetexte.js';
import { WAHL } from './anzeigewahl.js';
import { auszeichnungen, ALLE_ORDEN } from './auszeichnung.js';

const $ = (id) => document.getElementById(id);

// Wappen der Helden (eigene Zeichnungen)
export const WAPPEN = {
  funke: `<svg viewBox="0 0 120 120"><g stroke="#1d0d44" stroke-width="4" stroke-linejoin="round">
    <path d="M62 4 C68 20 90 24 92 46 C98 42 99 34 98 28 C112 46 114 72 100 92 C90 108 76 114 60 114 C44 114 30 108 20 92 C8 72 14 52 28 38 C28 48 32 54 38 56 C36 34 54 26 62 4 Z" fill="#ff7a1f"/>
    <path d="M60 42 L88 54 V78 Q86 98 60 107 Q34 98 32 78 V54 Z" fill="#ffc857"/></g>
    <text x="60" y="94" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="900" font-style="italic" font-size="50" fill="#1d0d44">9</text></svg>`,
  granit: `<svg viewBox="0 0 120 120"><g stroke="#0a0c12" stroke-width="4" stroke-linejoin="round">
    <path d="M60 6 L106 32 L106 84 L60 112 L14 84 L14 32 Z" fill="#3b3632"/>
    <path d="M34 50 h52 v30 q0 14 -14 14 h-24 q-14 0 -14 -14 Z" fill="#5a524b"/>
    <path d="M34 50 v-10 q0 -6 6 -6 h0 q6 0 6 6 v10 M46 50 v-12 q0 -6 6 -6 q6 0 6 6 v12 M58 50 v-12 q0 -6 6 -6 q6 0 6 6 v12 M70 50 v-10 q0 -6 6 -6 q6 0 6 6 v10" fill="#5a524b"/>
    <path d="M44 62 l10 8 l-4 10 l12 6 M70 58 l-6 12 l10 6" fill="none" stroke="#ff8a2a" stroke-width="3.5"/></g></svg>`,
  volta: `<svg viewBox="0 0 120 120"><g stroke="#0a0c12" stroke-width="4" stroke-linejoin="round">
    <path d="M60 64 C40 40 22 34 6 36 C18 46 22 58 22 70 C34 62 46 62 60 64 Z" fill="#e8deff"/>
    <path d="M60 64 C80 40 98 34 114 36 C102 46 98 58 98 70 C86 62 74 62 60 64 Z" fill="#e8deff"/>
    <path d="M66 8 L44 62 L60 62 L50 112 L80 50 L64 50 L76 8 Z" fill="#b48cff"/></g></svg>`,
  haken: `<svg viewBox="0 0 120 120"><g stroke="#0a0c12" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M60 8 v18" fill="none" stroke-width="9"/><circle cx="60" cy="12" r="8" fill="#fff3c0"/>
    <path d="M52 24 h16 v44 q0 18 18 18 q14 0 16 -16 l10 10 q-6 30 -30 30 q-30 0 -30 -34 Z" fill="#ffd23a"/>
    <path d="M52 68 q0 18 -18 18 q-14 0 -16 -16 l-10 10 q6 30 30 30 q16 0 24 -12" fill="#e0b022"/>
    <path d="M60 32 v30" fill="none" stroke="#fff3c0" stroke-width="3"/></g></svg>`,
  frost: `<svg viewBox="0 0 120 120"><g stroke="#0a0c12" stroke-width="4" stroke-linejoin="round">
    <path d="M60 6 L78 40 L112 46 L86 68 L94 104 L60 88 L26 104 L34 68 L8 46 L42 40 Z" fill="#e6faff"/>
    <path d="M60 22 L72 52 L60 84 L48 52 Z" fill="#9ff0ff"/>
    <path d="M60 22 v62 M38 52 h44 M44 36 l32 34 M76 36 l-32 34" fill="none" stroke="#3aa8d0" stroke-width="2.5"/></g></svg>`,
  kurbel: `<svg viewBox="0 0 120 120"><g stroke="#0a0c12" stroke-width="4" stroke-linejoin="round">
    <path d="M52 6 h16 l3 13 l12 5 l11 -7 l11 11 l-7 11 l5 12 l13 3 v16 l-13 3 l-5 12 l7 11 l-11 11 l-11 -7 l-12 5 l-3 13 h-16 l-3 -13 l-12 -5 l-11 7 l-11 -11 l7 -11 l-5 -12 l-13 -3 v-16 l13 -3 l5 -12 l-7 -11 l11 -11 l11 7 l12 -5 Z" fill="#ff6a4d"/>
    <circle cx="60" cy="60" r="24" fill="#2a2d33"/>
    <path d="M46 74 l16 -16 q-6 -14 8 -20 l-4 10 l8 6 l10 -4 q-2 14 -16 12 l-16 16 q-6 4 -8 -2 Z" fill="#ffd9a0"/></g></svg>`,
  schatten: `<svg viewBox="0 0 120 120"><g stroke="#0a0c12" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M60 10 C34 10 20 30 20 54 C20 78 36 98 60 112 C84 98 100 78 100 54 C100 30 86 10 60 10 Z" fill="#14201c"/>
    <circle cx="60" cy="56" r="27" fill="none" stroke="#7dffb0" stroke-width="5"/>
    <path d="M60 22 v20 M60 70 v20 M26 56 h20 M74 56 h20" fill="none" stroke="#7dffb0" stroke-width="4"/>
    <circle cx="60" cy="56" r="6" fill="#eafff2"/></g></svg>`,
};

// the cards of the build as a row of small signs. All texts are our own
export const symbolReihe = (L) => L.map((k) => `<span style="color:${k.farbe}" title="${k.name}">${k.bild}${k.n > 1 ? `<b>${k.n}</b>` : ''}</span>`).join('');
const ROLLE = { Damage: 'feuer', Tank: 'schild', Support: 'heilung' };

export class Menue {
  // aktion(name, wert): wird bei jedem Knopf gerufen (data-a, data-w)
  constructor(aktion) {
    this.tu = aktion; this.el = $('menue'); this.seite = null; this.vorher = [];
    $('m-logo').innerHTML = logoSvg('mk');
    // the mode cards: a picture of the game behind, heroes in front of it, both move a little with the mouse
    for (const k of ['story', 'frei', 'infinity', 'koop']) this.el.querySelector(`.modus.${k}`).insertAdjacentHTML('afterbegin', `<i class="hinten" style="background-image:url(zeichen/karten/modus-${k}-o.webp)"></i><i class="vorn" style="background-image:url(zeichen/karten/modus-${k}.webp)"></i>`);
    $('modi').addEventListener('pointermove', (e) => { const m = e.target.closest('.modus'); if (!m) return; const b = m.getBoundingClientRect(); m.style.setProperty('--px', ((e.clientX - b.left) / b.width - 0.5).toFixed(3)); m.style.setProperty('--py', ((e.clientY - b.top) / b.height - 0.5).toFixed(3)); });
    // a small mechanical click whenever the choice moves on; quiet when the page itself sets the focus
    let zuletzt = null; const tick = (e) => { const b = e.target.closest && e.target.closest('button'); if (b && b !== zuletzt && !b.disabled && this.ton && performance.now() > (this.still || 0)) this.ton('hover'); zuletzt = b; };
    this.el.addEventListener('pointerover', tick); this.el.addEventListener('focusin', tick);
    const absatz = (L) => L.map(([t, x]) => `<h3>${t}</h3>${Array.isArray(x) ? `<ul>${x.map((z) => `<li>${z}</li>`).join('')}</ul>` : `<p>${x}</p>`}`).join('');
    $('n-text').innerHTML = absatz(NEUES); $('c-text').innerHTML = `<div class="c-zeichen">${zeichenSvg('cz')}</div>` + absatz(CREDITS);
    const wahlReihe = ([k, d]) => `<div class="reihe"><label>${d.name}</label><div class="wahl">${Object.entries(d.werte).map(([w, n]) => `<button data-a="opt" data-w="${k}:${w}">${n}</button>`).join('')}</div></div>`;
    $('u-reihen').innerHTML = '<div class="reihe"><label>Screen shake &amp; flashes</label><div class="wahl u-wackeln"><button data-a="wackeln" data-w="an">On</button><button data-a="wackeln" data-w="aus">Off</button></div></div>' + Object.entries(WAHL).filter(([k]) => ['comic', 'hud', 'feind', 'kreuz', 'kreuzGross', 'kreuzFarbe'].includes(k)).map(wahlReihe).join('')
      + '<div class="reihe"><label>Aim</label><div class="wahl u-zielart"><button data-a="zielart" data-w="halten">Hold</button><button data-a="zielart" data-w="um">Toggle</button></div></div><div class="reihe"><label>Auto-sprint</label><div class="wahl u-autosprint"><button data-a="autosprint" data-w="an">On</button><button data-a="autosprint" data-w="aus">Off</button></div></div>';
    $('e-anzeige').innerHTML = Object.entries(WAHL).map(([k, d]) => `<div class="reihe"><label>${d.name}</label><div class="wahl">${Object.entries(d.werte).map(([w, n]) => `<button data-a="opt" data-w="${k}:${w}">${n}</button>`).join('')}</div></div>`).join('') + '<div class="reihe" id="e-probe"><label>Preview</label><div><i></i><i></i><i></i><i></i><b></b></div></div>';
    this.tafeln = [...this.el.querySelectorAll('.tafel')];
    this.el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]');
      if (!b) return;
      const { a, w } = b.dataset, karte = a === 'inf' && this.karten?.find((x) => x.w === w);
      if (a === 'zurueck') { this.zurueck(); this.ton?.(a); return; }
      if (b.dataset.bruch) zerbrich(b, { goettlich: b.dataset.bruch === '5', farbe: b.style.getPropertyValue('--rang'), name: b.querySelector('b').textContent });
      aktion(a, w);
      this.ton?.(a, karte ? karte.art : w);   // nach der Aktion: der erste Klick startet erst den Ton
    });
  }

  get offen() { return this.seite !== null; }

  zeige(name, merken = true) {
    if (merken && this.seite && this.seite !== name) this.vorher.push(this.seite);
    this.seite = name;
    this.el.style.display = 'flex'; this.el.dataset.seite = name;
    if (this.lobby) this.lobby.an(!document.body.classList.contains('buehne') && ['haupt', 'heldblatt', 'ende', 'sieg'].includes(name));
    for (const t of this.tafeln) t.classList.toggle('an', t.id === 'm-' + name); this.still = performance.now() + 60;
    const erster = this.el.querySelector('.tafel.an button');
    if (erster && !('ontouchstart' in window)) erster.focus({ preventScroll: true });
  }
  zurueck() { const v = this.vorher.pop(); if (v) this.zeige(v, false); }
  zu() { this.seite = null; this.vorher.length = 0; this.el.style.display = 'none'; if (this.lobby) this.lobby.an(false); }

  // Texte im Hauptmenü
  haupt(d) {
    if ($('i-offen')) { $('i-offen').textContent = d.offen || ''; $('b-offen').style.display = d.offen ? '' : 'none'; $('b-offen-neu').classList.toggle('haupt', !d.offen); }
    if ($('i-kampagne')) $('i-kampagne').textContent = d.kampagne;
    if ($('i-lockdown') && d.lockdown) $('i-lockdown').textContent = d.lockdown;
    if ($('b-lockdown-neu')) $('b-lockdown-neu').style.display = d.gesichert ? '' : 'none';
    if (d.platz) $('i-platz').textContent = d.platz;
    if (d.infinity) $('i-infinity').textContent = d.infinity;
  }

  // Liste aller Aufträge, nach Kapiteln; stand = so viele sind geschafft
  kampagne(missionen, kapitel, stand, sterne = {}) {
    const fertig = stand >= missionen.length, m = missionen[Math.min(stand, missionen.length - 1)];
    $('i-fort').textContent = fertig ? 'Completed' : stand > 0 ? 'Continue' : 'Begin';
    $('i-fort-klein').textContent = fertig ? 'All missions done – pick one below' : `Mission ${stand + 1} of ${missionen.length}: ${m.titel}`;
    this.el.querySelector('[data-a="fortsetzen"]').classList.toggle('zu', fertig);
    const L = $('m-liste');
    L.textContent = '';
    let kap = 0;
    missionen.forEach((mi, i) => {
      if (mi.kapitel !== kap) {
        kap = mi.kapitel;
        const h = document.createElement('div'); h.className = 'kapitel'; h.textContent = `Chapter ${kap} · ${kapitel[kap - 1] || ''}`;
        L.appendChild(h);
      }
      const b = document.createElement('button'), nr = document.createElement('i'), t = document.createElement('span');
      nr.textContent = i + 1; t.textContent = i <= stand ? mi.titel : '– locked –';
      b.append(nr, t);
      if (i <= stand && sterne[mi.id] !== undefined) { const st = document.createElement('small'); st.className = 'sterne'; st.textContent = '★'.repeat(sterne[mi.id]) + '☆'.repeat(3 - sterne[mi.id]); b.append(st); }
      if (i > stand) b.className = 'zu'; else { b.dataset.a = 'mission'; b.dataset.w = i; if (i === stand) b.className = 'naechste'; }
      L.appendChild(b);
    });
  }

  // Hero choice, first view: three slanted comic panels side by side. aktiv: the chosen hero; vorschau: not playable yet
  helden(HELDEN, liste, aktiv, vorschau = []) {
    $('h-tafeln').replaceChildren(...[...liste, ...vorschau].map((id) => {
      const h = HELDEN[id], b = document.createElement('button'); b.dataset.a = 'heldzeige'; b.dataset.w = id; b.disabled = !liste.includes(id); b.className = 'ht' + (id === aktiv ? ' an' : ''); b.style.setProperty('--farbe', h.farbe);
      b.innerHTML = `<i class="o" style="background-image:url(zeichen/karten/tafel-${id}-o.webp)"></i><i class="motiv">${WAPPEN[id] || h.wappen || ''}</i><i class="funken">${'<s></s>'.repeat(9)}</i><img src="zeichen/karten/tafel-${id}.webp" alt=""><span><b>${h.name}</b><em>${h.rolle}</em><small>${h.schwierig || ''} · ${h.leben + h.panzer} life</small>${id === aktiv ? '<u>Selected</u>' : ''}${b.disabled ? '<u>Locked for now</u>' : ''}</span>`;
      return b; }));
    if (aktiv) this.heldBlatt(HELDEN, aktiv); this.zeigeHeld(HELDEN, aktiv);
  }

  // second view: one hero. Large signs for the abilities; a sign shows its short text and the model performs it (zeigKraft)
  heldBlatt(HELDEN, id) {
    const h = HELDEN[id], KURZ = { 'Left click': 'LMB', 'Right click': 'RMB' }, gross = (t) => t.replace(/^./, (c) => c.toUpperCase());
    const L = h.tasten.map((t) => /^([^:]{1,14}): (.*)$/.exec(t)).filter((t) => t && t[1] !== 'Q' && t[1].toLowerCase() !== h.super.name.toLowerCase()).map(([, k, rest]) => {
      const taste = KURZ[k] || k, chip = [...h.chips, ...(h.neben || [])].find((c) => c.taste === taste), [, name, mehr = ''] = /^(.*?)(?: – | (?=\()|$)(.*)$/.exec(rest);
      return { taste, name: gross(chip ? chip.name : name), text: gross(mehr.replace(/^\((.*)\)$/, '$1')), zeichen: (chip && /^<svg/.test(chip.symbol) && chip.symbol) || SYMBOL[h.zeichen && h.zeichen[taste] ? h.zeichen[taste] : chip ? chip.symbol : taste === 'V' ? 'halligan' : taste === 'RMB' ? 'visier' : taste === '2' ? 'beil' : taste === 'Space' ? 'sprung' : 'feuer'] };
      }).map((x, i) => [i === 0 ? 0 : h.chips.some((c) => c.taste === x.taste) ? 1 : 2, i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 5).map((x) => x[2]);   // attack first, then the three on the display
    L.push({ taste: 'Q', name: h.super.name, text: h.super.text, zeichen: SYMBOL.riss, ulti: true }); this.kraefte = L; this.blatt = id;
    const B = $('h-blatt'); B.style.setProperty('--farbe', h.farbe);
    B.innerHTML = `<h2>${h.name}</h2><div class="wer"><b>${h.rolle}</b><span>${h.schwierig || ''}</span><span>${h.mensch || h.titel}</span></div><p class="spruch">“${h.spruch || h.titel}”</p>
<div class="werte"><div><b>${h.leben}</b><small>Health</small></div>${h.panzer ? `<div><b>${h.panzer}</b><small>Armour</small></div>` : ''}<div><b>${String(h.lauf).replace(/\.0$/, '')}</b><small>Metres per second</small></div></div>
<div id="h-zeichen">${L.map((x, i) => `<button data-a="kraftzeig" data-w="${i}" class="${x.ulti ? 'ulti' : ''}" aria-label="${x.name}"><i>${x.zeichen || ''}</i><kbd>${x.taste}</kbd></button>`).join('')}</div><div id="h-text"></div>`;
    this.el.querySelector('#h-knoepfe [data-a="held"]').dataset.w = this.el.querySelector('[data-a="heldprobe"]').dataset.w = id; this.zeigKraft(0); this.story = false; this._HELDEN = HELDEN;
  }
  zeigKraft(i) { const x = this.kraefte[i]; this.story = false; [...$('h-zeichen').children].forEach((b, j) => b.classList.toggle('an', j === +i)); $('h-text').innerHTML = `<b>${x.name}</b><p>${x.text}</p>`; return x.taste; }
  heldStory() { this.story = !this.story; if (!this.story) return this.zeigKraft(0); const h = this._HELDEN[this.blatt]; for (const b of $('h-zeichen').children) b.classList.remove('an'); $('h-text').innerHTML = `<b>${h.titel}</b><p>${h.text}</p>`; }

  // the hero on the main page: card and 3D model; bald = a preview of a hero that is not playable yet
  // liste: every hero there is; from two on small marks show which one stands there
  zeigeHeld(HELDEN, id, bald = false, liste = this.heldenListe || []) {
    const h = HELDEN[id], S = $('m-held'); this.heldenListe = liste;
    if (!S) return;
    S.style.setProperty('--farbe', h.farbe); S.querySelector('.wappen').innerHTML = WAPPEN[id] || h.wappen || ''; if (this.lobby) this.lobby.held(id, h.farbe);
    S.querySelector('.rolle').innerHTML = bald ? 'Preview · coming soon' : (SYMBOL[ROLLE[h.rolle]] || '') + `<span>${h.rolle || 'Hero'}</span>`;
    S.querySelector('.mensch').textContent = h.mensch || ''; S.querySelector('.kraefte').innerHTML = h.chips.slice(0, 3).map((c) => `<i title="${c.name}">${SYMBOL[c.symbol] || (/^<svg/.test(c.symbol) ? c.symbol : '')}</i>`).join('');
    S.querySelector('.wechsel').innerHTML = liste.length < 2 ? '' : liste.map((x) => `<button data-a="heldtausch" data-w="${x}" style="--f:${HELDEN[x].farbe}"${x === id ? ' class="an" aria-pressed="true"' : ''}>${HELDEN[x].name}</button>`).join('');
    S.querySelector('.name').textContent = h.name; S.querySelector('.titel').textContent = h.titel;
  }

  einstellungen(d) {
    for (const b of $('e-grafik').children) b.classList.toggle('an', b.dataset.w === (d.auto ? 'auto' : d.stufe));
    $('e-schwer').firstElementChild.textContent = d.schwer; for (const b of $('e-hilfe').children) b.classList.toggle('an', b.dataset.w === (d.hilfe ? 'an' : 'aus'));
    for (const b of $('e-wackeln').children) b.classList.toggle('an', b.dataset.w === (d.wackeln ? 'an' : 'aus'));
    for (const b of this.el.querySelectorAll('[data-a="opt"]')) { const [k, w] = b.dataset.w.split(':'); b.classList.toggle('an', d.wahl[k] === w); }
    for (const b of $('e-flugsicht').children) b.classList.toggle('an', b.dataset.w === d.flugsicht);
    for (const [k, w] of [['wackeln', d.wackeln ? 'an' : 'aus'], ['zielart', d.zielart], ['autosprint', d.autosprint ? 'an' : 'aus']]) for (const b of this.el.querySelector('.u-' + k).children) b.classList.toggle('an', b.dataset.w === w);
    $('e-empf').value = d.empf; $('e-laut').value = d.laut;
    for (const [n, v] of Object.entries(d.mix || {})) if ($('e-mix-' + n)) $('e-mix-' + n).value = v;
    $('e-ziel').value = d.empfZiel; $('e-sicht').value = d.sicht; $('e-sicht-wert').textContent = d.sicht + '°';
    for (const id of ['dynsicht', 'autosprint', 'autolade']) for (const b of $('e-' + id).children) b.classList.toggle('an', b.dataset.w === (d[id] ? 'an' : 'aus'));
    for (const b of $('e-zielart').children) b.classList.toggle('an', b.dataset.w === d.zielart);
    $('e-tasten').innerHTML = AKTIONEN.map(([a, name]) => `<div class="reihe"><label>${name}</label><div class="wahl"><button data-a="taste" data-w="${a}">${tastenName(d.tasten[a])}</button></div></div>`).join('');
  }

  // Feld der Aktion wartet auf die neue Taste
  warteTaste(aktion) {
    const b = $('e-tasten').querySelector(`[data-w="${aktion}"]`);
    if (b) { b.classList.add('an'); b.textContent = 'Press a key…'; }
  }

  // Collection: what this player has really done. orden: { name: how often }, werte: [[label, value]]
  sammlung({ orden = {}, werte = [], eigen = [], lohn = '' }) {
    const zahlen = (L) => L.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join(''); $('s-werte').innerHTML = zahlen(werte); $('s-eigen').innerHTML = zahlen(eigen); $('s-eigen').hidden = $('s-eigen-titel').hidden = !eigen.length; $('s-lohn').innerHTML = lohn;
    $('s-zahl').textContent = `${ALLE_ORDEN.filter((o) => orden[o.name]).length} of ${ALLE_ORDEN.length}`;
    $('s-orden').innerHTML = ALLE_ORDEN.map((o) => `<div class="${orden[o.name] ? 'hat' : ''}">${ORDEN[o.zeichen]}<b>${o.name}</b><small>${orden[o.name] ? `Earned ${orden[o.name]} ×` : o.wie}</small></div>`).join('');
  }

  pause(mitAbbrechen, stufe = '') { $('p-schwer').textContent = stufe; $('b-abbrechen').style.display = mitAbbrechen ? '' : 'none'; }

  // titel, wort: Infinity can end with 'Extracted' and counts levels
  ende(d) {
    $('m-ende').classList.toggle('comic', !!d.ausgabe); this.el.classList.toggle('mit-comic', !!d.ausgabe); if (d.ausgabe && this.comic) this.comic(d.ausgabe); this.endeSeit = performance.now();
    const wort = d.wort || 'Wave';
    $('ende-titel').textContent = d.titel || 'Fallen'; $('z-wort').textContent = wort;
    $('z-welle').textContent = d.welle; $('z-punkte').textContent = d.punkte.toLocaleString('en-US'); $('z-roboter').textContent = d.roboter;
    $('m-rekord').textContent = d.rekord ? 'New record!' : `Best: ${wort.toLowerCase()} ${d.bestWelle} · ${d.bestPunkte.toLocaleString('en-US')} points`;
    // plaza waves: more stats, the upgrades taken, and "Again" starts the same mode
    const mehr = d.mehr || [], el = $('z-mehr');
    el.style.display = mehr.length ? '' : 'none';
    el.replaceChildren(...mehr.map(([k, v]) => { const x = document.createElement('div'), s = document.createElement('small'), b = document.createElement('b'); s.textContent = k; b.textContent = v; x.append(s, b); return x; }));
    const orden = auszeichnungen({ roboter: d.roboter, welle: d.welle, rekord: d.rekord, ...d.werte }); if (orden.length && this.neueOrden) this.neueOrden(orden.map((o) => o.name));
    $('z-orden').innerHTML = orden.map((o) => `<div>${ORDEN[o.zeichen]}<b>${o.name}</b><small>${o.text}</small></div>`).join('');
    $('z-gaben').textContent = d.gaben && d.gaben.length ? 'Upgrades: ' + d.gaben.join(' · ') : '';
    $('b-nochmal').dataset.a = d.nochmal || 'wellen'; $('b-nochmal').style.display = d.nochmal === '' ? 'none' : '';   // '': co-op guest, the host starts again
  }

  // Infinity: cards or the way out, in the same panel as the plaza's upgrades. liste: [{ w, name, text, art?, stand?, haupt?, rang?: { farbe },
  //   bild?: SVG of our own, werte?: [{ name, alt, neu }], bund?: [{ mit, text }], bruch?: rarity 4 or 5 (the card breaks) }]; habe: [{ bild, farbe, n, name }] the build so far
  wahl(titel, text, liste, habe = [], breit = false) {
    this.karten = liste; this.ton?.('karten', liste.length);
    const p = document.createElement('p'); p.textContent = text;
    $('gabe-titel').textContent = titel;
    $('m-gabe').style.setProperty('--spalten', liste.length > 9 ? 5 : liste.length > 6 ? 4 : liste.length > 4 ? 3 : Math.max(2, liste.length)); $('m-gabe').classList.toggle('dicht', liste.length > 6);
    $('m-gabe').replaceChildren($('gabe-titel'), p, ...liste.map((x) => {
      const b = document.createElement('button'); b.dataset.a = 'inf'; if (x.bruch) b.dataset.bruch = x.bruch; b.dataset.w = x.w; if (x.haupt) b.className = 'haupt'; if (x.rang) { b.classList.add('rang'); b.style.setProperty('--rang', x.rang.farbe); if (x.seltenheit) b.classList.add('r-' + x.seltenheit); }
      const teil = (tag, t, kl) => { if (!t) return; const n = document.createElement(tag); n.textContent = t; if (kl) n.className = kl; b.append(n); };
      if (x.kunst) { const i = document.createElement('span'); i.className = 'kunst'; i.innerHTML = x.kunst; b.append(i); b.classList.add('mit-kunst'); }
      if (x.bild) { const i = document.createElement('span'); i.className = 'bild'; i.innerHTML = x.bild; b.append(i); }
      teil('small', x.art, 'art'); teil('b', x.name); teil('small', x.text); teil('small', x.preis, 'fluchpreis');
        if (x.fusion) teil('small', `FUSION with ${x.fusion.mit}: ${x.fusion.name}`, 'fusion');
      for (const w of x.werte || []) { const n = document.createElement('small'), a = document.createElement('i'), e = document.createElement('em'); n.className = 'wert'; a.textContent = `${w.name} ${w.alt} → `; e.textContent = w.neu; n.append(a, e); b.append(n); }
      for (const w of (x.bund || []).slice(0, 2)) teil('small', `+ ${w.mit}: ${w.text}`, 'bund');
      teil('small', x.stand, 'stapel');
      return b;
    }));
    if (habe.length) { const h = document.createElement('div'); h.className = 'habe'; h.innerHTML = symbolReihe(habe); $('m-gabe').append(h); }
  }

  // between plaza waves: three upgrades to choose from
  gaben(liste, welle) {
    $('m-gabe').style.setProperty('--spalten', 3);
    $('gabe-titel').textContent = `Wave ${welle} is coming – choose an upgrade`;
    $('m-gabe').replaceChildren($('gabe-titel'), ...liste.map((g, i) => {   // buttons straight in the panel: the panel's button style
      const b = document.createElement('button'), n = document.createElement('b'), t = document.createElement('small');
      b.dataset.a = 'gabe'; b.dataset.w = g.id; if (!i) b.className = 'haupt';
      n.textContent = g.name; t.textContent = g.text; b.append(n, t); return b;
    }));
  }
}
