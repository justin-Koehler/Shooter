// The city remembers Station 9 and wakes with the story (Justin, 31.12.: masterprompt section 13, city ideas section 10).
// Rules only: what there is to see at which state of the saved game (station9.js). Picture and talk: stadt_erwacht_bild.js.
// Everything comes from the missions done (s.fertig), so it survives in the save and nothing new has to be stored.
// Which mission wakes what, and the lines, are proposals (Justin named the things, not the order).

export function erwacht(s) {
  const f = (n) => !!s.fertig['s9_' + n], frei = !s.aktiv;
  return {
    // thank-you letters and children's drawings on the station wall: small, one per mission, two more after the correction
    briefe: [1, 2, 3, 5].filter(f).length + (s.mara ? 2 : 0),
    wehrAmWrack: f(1) && !f(2),                  // the fire brigade is still at the wreck
    nora: frei && f(1),                          // Nora knows him again
    stufe: f(1),                                 // the first resident sits in front of the house
    oskar: frei && f(2),                         // the kiosk owner about the theft
    haendler: f(2),                              // a trader sets up
    farbe: f(2) && !f(4),                        // Chalk's paint: washed off by the time the wreck is towed
    cafe: f(3),                                  // light in the café, somebody with a coffee
    jugend: f(3),                                // two play on the basketball lot again
    zweifel: f(4) && !s.mara,                    // some doubt him, others defend him
    gegendarstellung: s.mara,
    park: f(5),                                  // people in the park
    karussell: f(5),                             // the carousel turns
  };
}

// Ruiz and the crew after mission 5: they answer what was done that night
export function wacheSatz(s, wer) {
  if (wer === 'ruiz') {
    if (s.mara) return 'Seite eins. Ich habe zwei Stück gekauft. Sag das keinem.';
    if (s.wand) return 'Saubere Streifen an meiner Wand. Morgen machst du den Rest.';
    if (s.eingang === 'haupttor') return 'Nächstes Mal klingelst du wieder. Das war fast erwachsen.';
    return 'Ich habe dich seit Tagen nicht gesehen. Offiziell.';
  }
  if (s.mara) return 'Wir haben nie an dir gezweifelt. Fast nie.';
  return s.eingang === 'leise' || s.eingang === 'dach' ? 'War da neulich nachts was? Nein. Gar nichts.' : 'Du weißt, dass wir dich gesehen haben, oder?';
}
