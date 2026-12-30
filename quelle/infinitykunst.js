import { heldenKunst } from './infinity_helden.js';
// Infinity: one painted picture per card (werkzeuge/infinitykarten.py, zeichen/karten/infinity/). kunst(id) → '<svg …>' or ''.
// Funke's and the common cards are paintings; the other heroes' cards still draw their own panel.
const GEMALT = new Set(['befehl', 'beute', 'bewegung', 'blut', 'ernte', 'f_adrenalin', 'f_atem', 'f_blut', 'f_gier', 'f_glas', 'f_kamikaze', 'f_zufall', 'feuersturm', 'feuerwehr', 'flipper', 'g_chaos', 'g_ewig', 'g_feuer', 'g_leben', 'g_leere', 'g_masse', 'g_raum', 'g_resonanz', 'g_spiegel', 'g_zeit', 'gewitter', 'glutherz', 'glutkern', 'hoellenhund', 'kette', 'kreis', 'leben', 'magazin', 'moment', 'panzer', 'patrone', 'patronen', 'physik', 'rakete', 'reserve', 'restglut', 'rueckprall', 'scherben', 'schmelzpunkt', 'schneide', 'schritt', 'schwung', 'splitter', 'spur', 'stichflamme', 'takt', 'trick', 'unendlich', 'verschluss', 'walkuere', 'winkel', 'x_bumerang', 'x_labyrinth', 'x_sonne']);
export function kunst(id) {
  return GEMALT.has(id) ? `<svg viewBox="0 0 300 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="zeichen/karten/infinity/${id}.webp" width="300" height="170"/></svg>` : heldenKunst(id);
}
