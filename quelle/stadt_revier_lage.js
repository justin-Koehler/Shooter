// What the 9th Precinct knows about the city: the free city hands itself in once per step (a part in offenspiel.js, TEILE).
// No picture here; read by stadt_revier_leben.js and stadt_revier_tisch.js.
export const LAGE = { spiel: null };
export const REVIERTEIL = { ereignisse: {}, takt(O) { LAGE.spiel = O; } };
