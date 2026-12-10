// Qualitätsstufen (ohne Grafik, damit die Regel getestet werden kann).
// fassade: bis zu dieser Entfernung (Meter) haben Häuser modellierte Fassadenfelder, dahinter flache Wände.
export const STUFEN = {
  niedrig: { pixel: 1, schatten: 0, nachbearbeitung: false, verdeckung: false, texturHoch: false, fassade: 0, verkehr: 0.35, fern: 5, aniso: 2, sichtweite: 0.75 },
  mittel: { pixel: 1.5, schatten: 2048, nachbearbeitung: true, verdeckung: false, texturHoch: false, fassade: 140, verkehr: 0.6, fern: 7, aniso: 4, sichtweite: 1 },
  hoch: { pixel: 1.5, schatten: 4096, nachbearbeitung: true, verdeckung: true, texturHoch: true, fassade: 280, verkehr: 1, fern: 9, aniso: 8, sichtweite: 1 },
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

// 60 fps (Justin, 10 Dec): the picture keeps its rate by itself. Every second the frame rate is measured:
//   too slow  -> render fewer pixels (skala down to 0.6) and the shadows every second frame;
//   still too slow at the smallest size for three seconds in a row -> one quality level down (only if allowed);
//   long enough at 60 -> a little more resolution again. Each time it had to go back down after going up, it waits
//   twice as long before trying again (no pendulum).
export const ZIEL_FPS = 60;
export function neuerRegler(skala = 1) { return { skala, unten: 0, oben: 0, geduld: 5, warHoch: false, schattenTakt: 1 }; }
export function regle(r, fps, { stufe, darfStufe = true, min = 0.6 } = {}) {
  const neu = { ...r, stufe };
  if (fps < ZIEL_FPS - 3) {
    neu.oben = 0;
    if (r.warHoch) { neu.geduld = Math.min(80, r.geduld * 2); neu.warHoch = false; }
    if (r.skala > min + 1e-6) neu.skala = Math.round(Math.max(min, r.skala - (fps < 40 ? 0.15 : fps < 50 ? 0.08 : 0.04)) * 100) / 100;
    else if (darfStufe && (neu.unten = r.unten + 1) >= 3) { neu.stufe = naechsteStufe(stufe, 0); neu.unten = 0; if (neu.stufe !== stufe) neu.skala = 0.85; }
    neu.schattenTakt = neu.skala < 0.9 ? 2 : 1;
  } else {
    neu.unten = 0;
    if (fps >= ZIEL_FPS - 1 && r.skala < 1) {
      neu.oben = r.oben + 1;
      if (neu.oben >= r.geduld) { neu.skala = Math.round(Math.min(1, r.skala + 0.04) * 100) / 100; neu.oben = 0; neu.warHoch = true; }
    } else neu.oben = 0;
    neu.schattenTakt = neu.skala < 0.9 ? 2 : 1;
  }
  return neu;
}

// Vollbild (Justin, 10 Dec: "manchmal stürzt das ab, wenn ich in den Vollbildschirm gehe"): on a big Retina screen in full
// screen the canvas and the post-processing targets (half float, 4× MSAA, AO, bloom) grew past what the GPU gives one
// tab – the WebGL context was lost. The pixel ratio is capped so the canvas never draws more than MAX_PIXEL pixels.
export const MAX_PIXEL = 3.7e6;   // about 2560 × 1440
export function pixelVerhaeltnis(dpr, pixel, skala, breit, hoch, max = MAX_PIXEL) {
  const pr = Math.min(dpr || 1, pixel) * skala;
  return Math.max(0.5, Math.min(pr, Math.sqrt(max / Math.max(1, breit * hoch))));
}
