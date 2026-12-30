// The end of a run: what is worth telling (Chronik) and the comic page that tells it (comicSeite). No DOM, no three.js; pictures come from outside.
import { GEGNER_NAMEN } from './gegnerliste.js';

const en = (n) => Math.round(n).toLocaleString('en-US');
export const uhr = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const sauber = (t) => String(t).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
const ART = { feuer: 'An explosion', rakete: 'A rocket', welle: 'A shock wave' };
const RAUM_TOD = { flucht: 'The collapsing dimension', zug: 'The fall off the train' };

export class Chronik {
  // foto(fn): calls fn(picture) after the next frame; missing in tests
  constructor(foto = null) { this.foto = foto; this.m = new Map(); this.hieb = 0; this.womit = ''; this.von = ''; this.offen = new Map(); this.ruhe = 0; }
  // a moment worth a panel; the same kind again replaces the older one
  merk(art, titel, text, ebene) {
    const e = { art, titel, text, ebene, bild: null }; this.m.set(art, e); this.offen.set(art, e);
  }
  // pictures are taken one at a time, at most four in a second
  schritt(dt) {
    this.ruhe -= dt; if (!this.foto || this.ruhe > 0 || !this.offen.size) return;
    const [k, e] = this.offen.entries().next().value; this.offen.delete(k); this.ruhe = 0.25; this.foto((b) => { e.bild = b; });
  }
  schlag(w, name, ebene) {
    if (w <= this.hieb) return false; this.hieb = w;
    if (w >= 150) this.merk('hieb', en(w), `Hardest hit: ${name}`, ebene); return true;
  }
  serie(n, ebene) { if (n >= 4) this.merk('serie', `${n} at once`, 'Longest chain', ebene); }
  boss(name, ebene) { this.merk('boss', name, 'Beaten', ebene); }
  // who did it: the nearest robot, the boss for its own traps, otherwise the room
  aua(e, gegner, kampf, aufgabe, chef = null) {
    if (e.art === 'feuer') { this.von = kampf ? kampf : RAUM_TOD[aufgabe] || ART.feuer; return; }
    let b = null, n = 1e9; for (const g of gegner) { const d = Math.hypot(g.k.x - e.x, g.k.z - e.z); if (d < n) { n = d; b = g; } }
    this.von = b ? (kampf && b === chef ? kampf : GEGNER_NAMEN[b.typ] || GEGNER_NAMEN[b.art]) || ART[e.art] || 'A robot' : ART[e.art] || ART.feuer;
  }
  // up to five panels in the order they happened, the end is always the last one
  bilder() {
    const L = [...this.m.values()], ende = L.find((e) => e.art === 'ende'), rang = { boss: 0, hieb: 1, serie: 2, fusion: 3, start: 4 };
    const vor = L.filter((e) => e !== ende).sort((a, b) => rang[a.art] - rang[b.art]).slice(0, 4).sort((a, b) => a.ebene - b.ebene || rang[b.art] - rang[a.art]);
    return ende ? [...vor, ende] : vor;
  }
}

// d: { titel, ebene, punkte, zeit, roboter, hieb, serie, combo, geheim, von, seed, raus, neu: Set of record names, best, namen: new finds, taten: [cards] }
export function comicWerte(d) {
  const w = (name, wert, rekord) => ({ name, wert: String(wert), neu: d.neu.has(rekord) });
  return [w('Level', d.ebene, 'ebene'), w('Time', uhr(d.zeit), 'zeit30'), w('Kills', en(d.roboter)), w('Highest hit', en(d.hieb), 'schaden'), w('Longest chain', d.serie, 'serie'), w('Best combo', `×${d.combo}`, 'combo'), w('Secrets', d.geheim), w('Score', en(d.punkte), 'punkte')];
}
export function comicSeite(d) {
  const B = d.bilder, n = B.length;
  const feld = (e, i) => `<figure class="feld f${i + 1}${e.art === 'ende' ? ' schluss' : ''}">${e.bild ? `<img alt="" src="${e.bild}">` : '<i class="leer"></i>'}<figcaption><small>Level ${e.ebene}</small>${sauber(e.text)}</figcaption><b>${sauber(e.titel)}</b></figure>`;
  return `<header><h2>${sauber(d.titel)}</h2><p>${d.raus ? 'Out of the fracture alive' : `Cause of death: <b>${sauber(d.von || 'Unknown')}</b>`}</p><p class="best">${sauber(d.best)}</p></header>
  <div class="felder n${n}">${B.map(feld).join('')}</div>
  <div class="werte">${comicWerte(d).map((w) => `<div${w.neu ? ' class="neu"' : ''}><small>${w.name}</small><b>${sauber(w.wert)}</b></div>`).join('')}</div>
  <div class="bau"><span>${d.karten}</span><small>${d.namen.length ? `Discovered: ${sauber(d.namen.join(', '))} · ` : ''}Seed ${sauber(d.seed)}</small></div>`;
}
