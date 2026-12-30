// What the player can set about HUD, crosshair and comic effects (Justin's design, sections 21 and 24). One table drives
// the settings page, the storage and the effect on the page. No three.js here, so the reading rules can be tested.
export const WAHL = {
  hudArt: { name: 'HUD', werte: { ruhig: 'Steps back when calm', immer: 'Always complete' }, vor: 'ruhig' },
  hud: { name: 'HUD size', werte: { klein: 'Small', normal: 'Normal', gross: 'Large' }, vor: 'normal' },
  kreuz: { name: 'Crosshair', werte: { linien: 'Lines', punkt: 'Dot', kreis: 'Circle' }, vor: 'linien' },
  kreuzGross: { name: 'Crosshair size', werte: { klein: 'Small', normal: 'Normal', gross: 'Large' }, vor: 'normal' },
  kreuzFarbe: { name: 'Crosshair colour', werte: { weiss: 'White', cyan: 'Cyan', gruen: 'Green', gelb: 'Yellow' }, vor: 'weiss' },
  kreuzKraft: { name: 'Crosshair opacity', werte: { voll: '100 %', mittel: '70 %', zart: '45 %' }, vor: 'voll' },
  abprall: { name: 'Bounce preview while aiming', werte: { an: 'On', aus: 'Off' }, vor: 'an' },
  schrift: { name: 'Subtitle size', werte: { klein: 'Small', normal: 'Normal', gross: 'Large' }, vor: 'normal' },
  grund: { name: 'Subtitle background', werte: { zart: 'Light', normal: 'Normal', voll: 'Solid' }, vor: 'normal' },
  comic: { name: 'Comic effects', werte: { voll: 'Full', wenig: 'Reduced', aus: 'Off' }, vor: 'voll' },
  feind: { name: 'Enemy colour', werte: { rot: 'Red', gelb: 'Yellow', magenta: 'Magenta' }, vor: 'rot' },
};
export const FASSUNG = 1;
export const MASS = { klein: 0.85, normal: 1, gross: 1.2 };
const FARBE = { weiss: '#ffffff', cyan: '#42d9ff', gruen: '#48e5ab', gelb: '#ffe14a' }, FEIND = { rot: '#f04455', gelb: '#ffd21f', magenta: '#ff3fd0' };

// stored text → a complete, valid set; anything unknown falls back to the default
export function lies(text) {
  let o = {}; try { o = JSON.parse(text || '{}') || {}; } catch (e) { /* damaged: defaults */ }
  const w = o.f === FASSUNG && o.w && typeof o.w === 'object' ? o.w : {};
  return Object.fromEntries(Object.entries(WAHL).map(([k, d]) => [k, Object.hasOwn(d.werte, w[k]) ? w[k] : d.vor]));
}
export const schreib = (w) => JSON.stringify({ f: FASSUNG, w });
// 'kreuz:punkt' from a button → the changed set (or the same one)
export function setze(w, befehl) { const [k, v] = String(befehl).split(':'); return Object.hasOwn(WAHL, k) && Object.hasOwn(WAHL[k].werte, v) ? { ...w, [k]: v } : w; }

// the strength of the drawn effects: raster and hatching, screen effects
export const comicKraft = (w) => ({ voll: [1, 1], wenig: [0.45, 0.5], aus: [0, 0] })[w.comic];
export function wende(w, wurzel) {
  const s = wurzel.style;
  s.setProperty('--kreuzmass', MASS[w.kreuzGross]); s.setProperty('--kreuzfarbe', FARBE[w.kreuzFarbe]);
  s.setProperty('--kreuzkraft', { voll: 1, mittel: 0.7, zart: 0.45 }[w.kreuzKraft]); s.setProperty('--rot', FEIND[w.feind]);
  s.setProperty('--untertitel', MASS[w.schrift]); s.setProperty('--untergrund', { zart: 0.45, normal: 0.78, voll: 1 }[w.grund]);
  wurzel.dataset.kreuz = w.kreuz;
}
