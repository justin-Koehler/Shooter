// Die Menüs: Hauptmenü, Kampagnen-Liste, Einstellungen, Pause, Ende einer Wellen-Runde, Abspann.
const $ = (id) => document.getElementById(id);

// Wappen der Helden (eigene Zeichnungen)
const WAPPEN = {
  funke: `<svg viewBox="0 0 120 120"><g stroke="#0a0c12" stroke-width="4" stroke-linejoin="round">
    <path d="M60 6 L70 46 L112 40 L76 62 L96 104 L60 78 L24 104 L44 62 L8 40 L50 46 Z" fill="#fff7c2"/>
    <circle cx="60" cy="58" r="16" fill="#3fd0ff"/><circle cx="60" cy="58" r="6" fill="#fff"/></g></svg>`,
  granit: `<svg viewBox="0 0 120 120"><g stroke="#0a0c12" stroke-width="4" stroke-linejoin="round">
    <path d="M60 6 L106 32 L106 84 L60 112 L14 84 L14 32 Z" fill="#3b3632"/>
    <path d="M34 50 h52 v30 q0 14 -14 14 h-24 q-14 0 -14 -14 Z" fill="#5a524b"/>
    <path d="M34 50 v-10 q0 -6 6 -6 h0 q6 0 6 6 v10 M46 50 v-12 q0 -6 6 -6 q6 0 6 6 v12 M58 50 v-12 q0 -6 6 -6 q6 0 6 6 v12 M70 50 v-10 q0 -6 6 -6 q6 0 6 6 v10" fill="#5a524b"/>
    <path d="M44 62 l10 8 l-4 10 l12 6 M70 58 l-6 12 l10 6" fill="none" stroke="#ff8a2a" stroke-width="3.5"/></g></svg>`,
  volta: `<svg viewBox="0 0 120 120"><g stroke="#0a0c12" stroke-width="4" stroke-linejoin="round">
    <path d="M60 64 C40 40 22 34 6 36 C18 46 22 58 22 70 C34 62 46 62 60 64 Z" fill="#e8deff"/>
    <path d="M60 64 C80 40 98 34 114 36 C102 46 98 58 98 70 C86 62 74 62 60 64 Z" fill="#e8deff"/>
    <path d="M66 8 L44 62 L60 62 L50 112 L80 50 L64 50 L76 8 Z" fill="#b48cff"/></g></svg>`,
};

export class Menue {
  // aktion(name, wert): wird bei jedem Knopf gerufen (data-a, data-w)
  constructor(aktion) {
    this.el = $('menue'); this.seite = null; this.vorher = [];
    this.tafeln = [...this.el.querySelectorAll('.tafel')];
    this.el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]');
      if (!b) return;
      if (b.dataset.a === 'zurueck') { this.zurueck(); return; }
      aktion(b.dataset.a, b.dataset.w);
    });
  }

  get offen() { return this.seite !== null; }

  zeige(name, merken = true) {
    if (merken && this.seite && this.seite !== name) this.vorher.push(this.seite);
    this.seite = name;
    this.el.style.display = 'flex'; this.el.dataset.seite = name;
    for (const t of this.tafeln) t.classList.toggle('an', t.id === 'm-' + name);
    const erster = this.el.querySelector('.tafel.an button');
    if (erster && !('ontouchstart' in window)) erster.focus({ preventScroll: true });
  }
  zurueck() { const v = this.vorher.pop(); if (v) this.zeige(v, false); }
  zu() { this.seite = null; this.vorher.length = 0; this.el.style.display = 'none'; }

  // Texte im Hauptmenü
  haupt(d) {
    $('i-kampagne').textContent = d.kampagne;
    $('i-wellen').textContent = d.wellen;
  }

  // Liste aller Aufträge, nach Kapiteln; stand = so viele sind geschafft
  kampagne(missionen, kapitel, stand) {
    const fertig = stand >= missionen.length, m = missionen[Math.min(stand, missionen.length - 1)];
    $('i-fort').textContent = fertig ? 'Abgeschlossen' : stand > 0 ? 'Fortsetzen' : 'Beginnen';
    $('i-fort-klein').textContent = fertig ? 'Alle Aufträge geschafft – wähle unten einen aus' : `Auftrag ${stand + 1} von ${missionen.length}: ${m.titel}`;
    this.el.querySelector('[data-a="fortsetzen"]').classList.toggle('zu', fertig);
    const L = $('m-liste');
    L.textContent = '';
    let kap = 0;
    missionen.forEach((mi, i) => {
      if (mi.kapitel !== kap) {
        kap = mi.kapitel;
        const h = document.createElement('div'); h.className = 'kapitel'; h.textContent = `Kapitel ${kap} · ${kapitel[kap - 1] || ''}`;
        L.appendChild(h);
      }
      const b = document.createElement('button'), nr = document.createElement('i'), t = document.createElement('span');
      nr.textContent = i + 1; t.textContent = i <= stand ? mi.titel : '– gesperrt –';
      b.append(nr, t);
      if (i > stand) b.className = 'zu'; else { b.dataset.a = 'mission'; b.dataset.w = i; if (i === stand) b.className = 'naechste'; }
      L.appendChild(b);
    });
  }

  // Heldenwahl: eine Karte je Held; aktiv = gewählter Held
  helden(HELDEN, liste, aktiv) {
    const K = $('karten');
    if (!K.childElementCount) {
      for (const id of liste) {
        const h = HELDEN[id], b = document.createElement('button');
        b.className = 'heldkarte'; b.dataset.a = 'held'; b.dataset.w = id; b.style.setProperty('--farbe', h.farbe);
        const balken = (n) => Array.from({ length: 5 }, (_, i) => `<u class="${i < n ? 'ja' : ''}"></u>`).join('');
        b.innerHTML = `<span class="gewaehlt">GEWÄHLT</span><div class="bild">${WAPPEN[id] || ''}</div><div class="inhalt">`
          + `<h3>${h.name}</h3><span class="titel">${h.titel}</span><p>${h.text}</p>`
          + `<div class="werte"><span>Leben</span><i>${balken(h.werte.leben)}</i><span>Tempo</span><i>${balken(h.werte.tempo)}</i><span>Reichweite</span><i>${balken(h.werte.reichweite)}</i><span>Wucht</span><i>${balken(h.werte.wucht)}</i></div>`
          + `<ul>${h.tasten.map((t) => `<li>${t}</li>`).join('')}</ul></div>`;
        K.appendChild(b);
      }
    }
    for (const b of K.children) b.classList.toggle('an', b.dataset.w === aktiv);
    const h = HELDEN[aktiv];
    $('i-held').textContent = h.name; $('i-held-klein').textContent = `${h.titel} – ${h.waffe.toLowerCase().replace(/^./, (c) => c.toUpperCase())}`;
  }

  einstellungen(d) {
    for (const b of $('e-grafik').children) b.classList.toggle('an', b.dataset.w === d.stufe);
    for (const b of $('e-schwer').children) b.classList.toggle('an', b.dataset.w === d.schwer);
    $('e-empf').value = d.empf; $('e-laut').value = d.laut;
  }

  pause(mitAbbrechen) { $('b-abbrechen').style.display = mitAbbrechen ? '' : 'none'; }

  ende(d) {
    $('z-welle').textContent = d.welle; $('z-punkte').textContent = d.punkte.toLocaleString('de-DE'); $('z-roboter').textContent = d.roboter;
    $('m-rekord').textContent = d.rekord ? 'Neuer Rekord!' : `Rekord: Welle ${d.bestWelle} · ${d.bestPunkte.toLocaleString('de-DE')} Punkte`;
  }
}
