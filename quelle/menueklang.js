// Menü und Heldenauswahl (doku/sound-und-musik.md, Abschnitt 24 P1). Alles über den Regler „interface“.
// ton(a, w): a = data-a des Knopfs, 'hover' oder 'karten' (Angebot erscheint, w = Anzahl).
const START = /^(fortsetzen|mission|platz|infinity|aegis|lockdown|mission|training|neu|nochmal)/;

export function menueKlang(klang) {
  return (a, w) => {
    const K = klang; if (!K.ctx || (a === 'hover' && !K._frei('menue_hover', 0.05))) return;
    const o = (bei = 0, mehr = {}) => ({ ziel: K.ui, bei, ...mehr });
    const t = (form, f0, f1, d, l, bei, m) => K._ton(form, f0, f1, d, l, o(bei, m));
    const s = (d, f, l, art, q, bei, m) => K._stoss(d, f, l, art, q, o(bei, m));
    K.als('interface', 80, () => {
      if (a === 'hover') { s(0.018, 3200, 0.05, 'bandpass', 6); return; }
      if (a === 'zurueck') { t('triangle', 620, 410, 0.09, 0.08); s(0.03, 1500, 0.08, 'bandpass', 4); return; }
      if (a === 'held') {                                   // Heldenwahl: Zündung und Stahl
        s(0.4, 700, 0.16, 'bandpass', 0.8, 0, { an: 0.12 }); t('sawtooth', 90, 180, 0.35, 0.09);
        K._metall([880, 1320, 2350], 0.5, 0.08, o(0.12)); return;
      }
      if (a === 'karten') {                                 // jede Karte: Papier, dann Einrasten
        for (let i = 0; i < w; i++) { s(0.09, 4200, 0.1, 'highpass', 0, i * 0.14, { an: 0.03 }); s(0.025, 1900, 0.14, 'bandpass', 5, i * 0.14 + 0.08); t('sine', 520 + i * 130, 520 + i * 130, 0.12, 0.05, i * 0.14 + 0.08); }
        return;
      }
      s(0.03, 2200, 0.16, 'bandpass', 5); t('square', 240, 150, 0.06, 0.07);
      if (START.test(a)) { t('sawtooth', 147, 294, 0.45, 0.08, 0.03, { an: 0.1 }); K._metall([587, 880], 0.7, 0.09, o(0.2)); }
    });
  };
}
