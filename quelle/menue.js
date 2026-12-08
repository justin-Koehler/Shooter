// Die Menüs: Hauptmenü, Kampagnen-Liste, Einstellungen, Pause, Ende einer Wellen-Runde, Abspann.
const $ = (id) => document.getElementById(id);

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
