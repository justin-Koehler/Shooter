// The difficulty screen (Justin, 30 Dec, doku/schwierigkeit.md, section 3): five slanted comic cards, the chosen one steps forward,
// sky, light and music follow it. Below: CUSTOM and DIRECTOR. The rules are in schwierigkeit.js, the glue in schwierigspiel.js.
import { REIHE, TEXTE, REGLER, LOHN } from './schwierigkeit.js';

const $ = (id) => document.getElementById(id);
export const HIMMEL_STUFE = { story: 'prolog', recruit: 'fulton', hero: 'invasion', legend: 'eskalation', godslayer: 'vorfinale', custom: 'risse', director: 'risse' };
const FARBE = { custom: '#39c6c6', director: '#b48cff' };
const WORT = {
  custom: ['Your own rules', 'Every slider is yours. Records are kept in a list of their own.'],
  director: ['Adaptive', 'The game watches how you cope and adjusts squads, pauses and supplies between fights, never during one.'],
};
export const lohnBild = {   // small signs for the collection, own drawings
  story: '<path d="M8 6h26l8 8v28H8z" fill="none"/><path d="M14 16h14M14 24h20M14 32h12"/>', recruit: '<rect x="16" y="16" width="18" height="28" rx="3"/><path d="M20 16v-6h10v6M36 10l6-4M37 14h7M36 18l6 3"/>',
  hero: '<path d="M4 26h30l6-6h4v10h-8l-4 6H22l-4 8h-8l4-8H4z"/>', legend: '<path d="M14 8l10 6 10-6 8 8-6 6v22H12V22l-6-6zM22 22l5 7-6 4 5 8"/>', godslayer: '<path d="M25 4l5 14 15 1-12 9 4 15-12-9-12 9 4-15L5 19l15-1z"/>', fracture10: '<path d="M25 4L10 26h10l-6 20 24-28H26z"/>',
};
const zeichen = (id) => `<svg viewBox="0 0 50 50" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${lohnBild[id]}</svg>`;
const wert = (R, w) => (R.worte ? R.worte[w] : `${Math.round(w * 100)} %`);

export class SchwierigBild {
  // d: { spiel: SchwierigSpiel, menue, gewaehlt(id), starte(a, w) }
  constructor(d) {
    this.d = d; this.ziel = null; const M = $('m-schwierig');
    $('sg-karten').innerHTML = REIHE.map((id) => { const t = TEXTE[id]; return `<button class="sg" data-a="stufe" data-w="${id}" style="--ton:${t.farbe}" aria-label="${t.name}, ${t.art}"><i class="hinten" style="background-image:url(zeichen/karten/sg-${id}-o.webp)"></i><i class="vorn" style="background-image:url(zeichen/karten/sg-${id}.webp)"></i>${id === 'hero' ? '<u>Recommended</u>' : ''}<span><em>${t.art}</em><b>${t.name}</b></span></button>`; }).join('');
    $('sg-regler').innerHTML = REGLER.map((R) => `<div class="reihe"${R.nur ? ' title="Takes effect in co-op"' : ''}><label>${R.name}${R.nur ? ` <small>${R.nur}</small>` : ''}</label>` + (R.bis === undefined
      ? `<div class="wahl"><button data-a="eigen" data-w="${R.id}:1">On</button><button data-a="eigen" data-w="${R.id}:0">Off</button></div></div>`
      : R.worte ? `<div class="wahl${R.worte.length > 3 ? ' eng' : ''}">${R.worte.map((n, i) => `<button data-a="eigen" data-w="${R.id}:${i}">${n}</button>`).join('')}</div></div>`
        : `<input type="range" data-r="${R.id}" aria-label="${R.name}" min="${R.von}" max="${R.bis}" step="${R.takt}"><output></output></div>`)).join('');
    $('sg-regler').addEventListener('input', (e) => { const id = e.target.dataset.r; if (id) { d.spiel.setzeEigen(id, parseFloat(e.target.value)); this.zeichne(); } });
    M.addEventListener('pointermove', (e) => { const m = e.target.closest('.sg'); if (!m) return; const b = m.getBoundingClientRect(); m.style.setProperty('--px', ((e.clientX - b.left) / b.width - 0.5).toFixed(3)); m.style.setProperty('--py', ((e.clientY - b.top) / b.height - 0.5).toFixed(3)); });
    M.addEventListener('dblclick', (e) => { if (e.target.closest('.sg') && this.ziel) d.starte(this.ziel.a, this.ziel.w); });
    M.addEventListener('keydown', (e) => {   // left and right walk through the cards
      const i = REIHE.indexOf(d.spiel.id), s = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!s || i < 0 || e.target.tagName === 'INPUT') return;
      e.preventDefault(); const n = REIHE[Math.max(0, Math.min(4, i + s))]; d.menue.tu('stufe', n); $('sg-karten').children[REIHE.indexOf(n)].focus({ preventScroll: true });
    });
  }
  // ziel: { a, w, name } what starts afterwards; null: only choosing (settings, pause)
  zeige(ziel) {
    this.ziel = ziel; $('sg-instabil').hidden = !(ziel && ziel.a === 'infinity'); $('sg-start').querySelector('b').textContent = ziel ? 'Start' : 'Done'; $('sg-titel').textContent = 'Choose your difficulty'; $('sg-wofuer').textContent = ziel ? ziel.name : '';
    this.d.menue.zeige('schwierig'); this.zeichne(); const k = $('sg-karten').querySelector('.an') || $('sg-start'); if (!('ontouchstart' in window)) k.focus({ preventScroll: true });
  }
  zeichne() {
    const S = this.d.spiel, id = S.id, t = TEXTE[id], M = $('m-schwierig'); M.dataset.stufe = id; M.style.setProperty('--ton', t ? t.farbe : FARBE[id]); $('menue').style.setProperty('--sg', t ? t.farbe : FARBE[id]); M.style.setProperty('--bild', t ? `url(zeichen/karten/sg-${id}-o.webp)` : 'none');
    for (const b of $('sg-karten').children) { const an = b.dataset.w === id; b.classList.toggle('an', an); b.setAttribute('aria-pressed', an); }
    for (const b of $('sg-extra').querySelectorAll('[data-a="stufe"]')) b.classList.toggle('an', b.dataset.w === id);
    const T = $('sg-text'); T.innerHTML = t ? `<div><q>${t.spruch}</q><p>${t.fuer}</p></div><ul>${t.punkte.map((p) => `<li>${p}</li>`).join('')}</ul><div class="sg-lohn${S.hat(id) ? ' hat' : ''}">${zeichen(id)}<div><small>${S.hat(id) ? 'Earned' : 'Finish for'}</small><b>${LOHN[id].name}</b></div></div>` : `<div><q>${WORT[id][0]}</q><p>${WORT[id][1]}</p></div>`;
    $('sg-regler').hidden = id !== 'custom';
    if (id === 'custom') for (const R of REGLER) {
      const w = S.eigen[R.id], e = $('sg-regler').querySelector(`[data-r="${R.id}"]`);
      if (e) { e.value = w; e.nextElementSibling.textContent = wert(R, w); } else for (const b of $('sg-regler').querySelectorAll(`[data-w^="${R.id}:"]`)) b.classList.toggle('an', b.dataset.w === `${R.id}:${+w}`);
    }
  }
}
// the rewards for the collection: covers to look at, looks to put on
const TITEL = { mission01: ['The Refused Order', 1], lockdown: ['Lockdown', 2], campaign: ['The City Is Free', 3] };
export function lohnListe(S) {
  const an = S.look, L = Object.entries(LOHN).map(([id, l]) => {
    const hat = S.hat(id), tragbar = hat && id !== 'story' && id !== 'recruit';
    const text = hat ? (id === 'recruit' ? `Press ${S.taste || 'B'} at a wall to spray your hero’s emblem` : l.text) : id === 'fracture10' ? 'For FRACTURE on instability 10, not in the game yet' : `Finish a story mission on ${TEXTE[id].name}`;
    return `<button class="${hat ? 'hat' : ''}${an === l.id ? ' an' : ''}" ${tragbar ? `data-a="look" data-w="${l.id}"` : 'disabled'}>${zeichen(id)}<b>${l.name}</b><small>${text}</small>${tragbar ? `<em>${an === l.id ? 'Wearing it' : 'Wear'}</em>` : ''}</button>`;
  }).join('');
  const C = S.covers().map(({ was, stufe }) => { const [t, nr] = TITEL[was] || [was, 1]; return `<figure class="cover" style="--ton:${TEXTE[stufe].farbe};background-image:url(zeichen/karten/sg-${stufe}-o.webp)"><i style="background-image:url(zeichen/karten/sg-${stufe}.webp)"></i><b>PANTHEON</b><small>No. ${nr}</small><figcaption>${t}<span>${TEXTE[stufe].name}</span></figcaption></figure>`; }).join('');
  return `<div class="lohn">${L}</div>${C ? `<div class="covers">${C}</div>` : ''}`;
}
