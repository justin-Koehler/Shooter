// Qualitätsstufen, Budgets und Startprofil (ohne Grafik, damit die Regeln getestet werden können).
// Grundlage: Justins Leistungskonzept, doku/leistung.md (Tabellen in Abschnitt 1, 5, 8, 10 und 12).
// skala: Anteil der Bildschirmauflösung [kleinste, Start, größte]; hoehe: so viele Bildzeilen gelten höchstens als 100 %
// spar: einfache Beleuchtung ohne Umgebungsspiegelung (sparshader.js); lichter: gleichzeitige Punktlichter (lichtvorrat.js)
// kontakt: weicher dunkler Fleck unter Figuren; fassade: bis hier modellierte Fassadenfelder (alte Stadt)
export const STUFEN = {
  kartoffel: { zielFps: 30, skala: [0.5, 0.55, 0.65], hoehe: 1080, pixel: 1, schatten: 0, schattenTakt: 1, lichter: 0, partikel: 100, spar: true, kontakt: true,
    nachbearbeitung: false, verdeckung: 0, bloom: 0, msaa: 0, texturHoch: false, fassade: 0, verkehr: 0.2, fern: 4, figur: 0.15, aniso: 1, sichtweite: 0.7, luft: 0.03 },
  niedrig: { zielFps: 60, skala: [0.65, 0.67, 0.8], hoehe: 1080, pixel: 1, schatten: 1024, schattenTakt: 2, lichter: 1, partikel: 300, spar: true, kontakt: true,
    nachbearbeitung: false, verdeckung: 0, bloom: 0, msaa: 0, texturHoch: false, fassade: 0, verkehr: 0.35, fern: 5, figur: 0.3, aniso: 2, sichtweite: 0.75, luft: 0.1 },
  mittel: { zielFps: 60, skala: [0.7, 0.85, 1], hoehe: 1080, pixel: 1.5, schatten: 1024, schattenTakt: 1, lichter: 2, partikel: 750, spar: false, kontakt: false,
    nachbearbeitung: true, verdeckung: 0.5, bloom: 0.5, msaa: 2, texturHoch: false, fassade: 140, verkehr: 0.6, fern: 7, figur: 0.6, aniso: 4, sichtweite: 1, luft: 0.3 },
  hoch: { zielFps: 60, skala: [0.7, 1, 1], hoehe: 1440, pixel: 1.5, schatten: 2048, schattenTakt: 1, lichter: 4, partikel: 1500, spar: false, kontakt: false,
    nachbearbeitung: true, verdeckung: 1, bloom: 1, msaa: 4, texturHoch: true, fassade: 280, verkehr: 1, fern: 9, figur: 1, aniso: 8, sichtweite: 1, luft: 1 },
};
export const REIHE = Object.keys(STUFEN);
export const stufeDarunter = (n) => REIHE[Math.max(0, REIHE.indexOf(n) - 1)];

// Höchstwerte je Bild (Abschnitt 12). Mittel steht nicht in Justins Tabelle und liegt zwischen Niedrig und Hoch.
export const BUDGET = {
  kartoffel: { aufrufe: 80, dreiecke: 100e3, texturMB: 128, lichter: 0, bildMs: 33.3, ladenMB: 15, partikel: 100 },
  niedrig: { aufrufe: 150, dreiecke: 250e3, texturMB: 256, lichter: 1, bildMs: 16.7, ladenMB: 30, partikel: 300 },
  mittel: { aufrufe: 275, dreiecke: 600e3, texturMB: 512, lichter: 2, bildMs: 16.7, ladenMB: 45, partikel: 750 },
  hoch: { aufrufe: 400, dreiecke: 1e6, texturMB: 768, lichter: 4, bildMs: 16.7, ladenMB: 60, partikel: 1500 },
};
// Was liegt über dem Budget? werte: { aufrufe, dreiecke, ... }; fehlende Werte werden übergangen.
export function ueberBudget(stufe, werte) {
  const b = BUDGET[stufe];
  return Object.keys(b).filter((k) => werte[k] > b[k]);
}

// Startprofil. Der Name der Grafikkarte entscheidet; kennt ihn die Liste nicht, zählt der kurze Leistungstest
// (probeMs, leistungstest.js), sonst das Gerät. Die Zuordnung ist geschätzt und auf echter Hardware zu prüfen;
// Fehler gleicht der Performance Director (leistung.js) im Spiel aus.
const KARTEN = [
  [/swiftshader|llvmpipe|softpipe|basic render|software/i, 'kartoffel'],
  [/iris.{0,6}xe|\barc\b/i, 'mittel'],
  [/intel.*uhd|iris|hd graphics [56]\d\d\b/i, 'niedrig'],
  [/intel/i, 'kartoffel'],                                    // HD 2000 bis 5500 und "HD Graphics" ohne Nummer
  [/geforce (gt |mx ?|[4-9]\d\dm)/i, 'niedrig'],
  [/geforce|nvidia|quadro|rtx|radeon.{0,8}(rx|pro)/i, 'hoch'],
  [/apple/i, 'mittel'],                                       // gemessen auf einem M3 Pro (30.12.2026): Hoch 43 bis 56 FPS, Mittel 84 bis 114
  [/radeon.*(vega|graphics)/i, 'mittel'],
];
export function startStufe({ handy = false, kerne = 0, speicher = 0, karte = '', probeMs = 0 } = {}) {
  if (handy) return (kerne && kerne <= 4) || (speicher && speicher <= 3) ? 'kartoffel' : 'niedrig';
  const treffer = KARTEN.find(([muster]) => muster.test(karte));
  if (treffer) return treffer[1];
  if (probeMs > 0) return probeMs > 60 ? 'kartoffel' : probeMs > 25 ? 'niedrig' : probeMs > 10 ? 'mittel' : 'hoch';
  return (kerne && kerne <= 2) || (speicher && speicher <= 4) ? 'niedrig' : 'mittel';
}

// Vollbild (Justin, 10 Dec: "manchmal stürzt das ab, wenn ich in den Vollbildschirm gehe"): on a big Retina screen the canvas
// and the post-processing targets grew past what the GPU gives one tab and the WebGL context was lost. Hence MAX_PIXEL.
export const MAX_PIXEL = 3.7e6;   // about 2560 × 1440
export const MIN_ZEILEN = 540;    // darunter sind Gegner in der Ferne nicht mehr zu erkennen
// Bildpunkte je CSS-Pixel: 100 % = der Bildschirm, höchstens s.hoehe Zeilen; davon der Anteil skala.
export function pixelVerhaeltnis(dpr, s, skala, breit, hoch, max = MAX_PIXEL) {
  hoch = Math.max(1, hoch);
  const ganz = Math.min(dpr || 1, s.pixel, s.hoehe / hoch);
  const pr = Math.max(ganz * skala, Math.min(ganz, MIN_ZEILEN / hoch));
  return Math.min(pr, Math.sqrt(max / Math.max(1, breit * hoch)));
}
