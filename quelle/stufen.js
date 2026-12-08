// Qualitätsstufen (ohne Grafik, damit die Regel getestet werden kann).
// fassade: bis zu dieser Entfernung (Meter) haben Häuser modellierte Fassadenfelder, dahinter flache Wände.
export const STUFEN = {
  niedrig: { pixel: 1, schatten: 0, nachbearbeitung: false, verdeckung: false, texturHoch: false, fassade: 0, verkehr: 0.35, fern: 5, aniso: 2, sichtweite: 0.75 },
  mittel: { pixel: 1.5, schatten: 2048, nachbearbeitung: true, verdeckung: false, texturHoch: false, fassade: 140, verkehr: 0.6, fern: 7, aniso: 4, sichtweite: 1 },
  hoch: { pixel: 2, schatten: 4096, nachbearbeitung: true, verdeckung: true, texturHoch: true, fassade: 280, verkehr: 1, fern: 9, aniso: 8, sichtweite: 1 },
};
const REIHE = ['niedrig', 'mittel', 'hoch'];

// Unter 26 Bildern pro Sekunde geht es eine Stufe hinunter; hinauf geht es nie von selbst (das würde pendeln).
export function naechsteStufe(stufe, fps) {
  const k = REIHE.indexOf(stufe);
  if (k > 0 && fps < 26) return REIHE[k - 1];
  return stufe;
}

// Startstufe nach Gerät: Handy mittel, sonst hoch; sehr kleine oder schwache Geräte niedrig.
export function startStufe(g) {
  if (g.handy) return (g.kerne && g.kerne <= 4) || (g.speicher && g.speicher <= 3) ? 'niedrig' : 'mittel';
  return 'hoch';
}
