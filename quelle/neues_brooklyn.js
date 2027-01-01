// The new Brooklyn (doku/vorgaben/erste-20-minuten.md, section 13): cutscene 02, the timeline only, no three.js.
// neues_brooklynbild.js shows it. It ends Seven Seconds; after it the city is free and LOCKDOWN waits at the station.
export const SPRECHER = { elias: { name: 'A man on the radio', farbe: '#c9b6ff' }, diaz: { name: 'Diaz', farbe: '#ffb070' } };

export const DAUER = 34;
// [second, speaker, line]
export const SAETZE = [
  [4.5, 'diaz', 'How many are still missing?'],
  [8, 'funke', 'No idea.'],
  [18, 'elias', 'Mia? Mia, can you hear me?'],
  [22, 'funke', 'This is Fire Station 9. I hear you.'],
  [27, 'funke', 'Hello?'],
];
export const RAUSCHEN = [17.2, 20.8, 25];   // radio static
export const ZUG_AB = 25.5;                 // the empty train comes through; in one window, for a few frames, a small girl
export const SILHOUETTE = [29.4, 29.55];
export const TITEL = ['PANTHEON', 'FRACTURE'];

export const SCHLUSS = [
  { typ: 'szene', szene: 'schluss', waffen: 'keine', text: 'What is left' },
  { typ: 'funk', wer: 'ruiz', text: 'Good work, Keller. The station door is open. Go where you are needed.' },
];

export class Schlussszene {
  // bild: { bild(t), satz(wer, text), rauschen() }
  constructor(bild) { this.b = bild; this.t = 0; this.s = 0; this.r = 0; this.fertig = false; }
  schritt(dt) {
    if (this.fertig) return true; this.t += dt;
    while (this.s < SAETZE.length && SAETZE[this.s][0] <= this.t) this.b.satz(SAETZE[this.s][1], SAETZE[this.s++][2]);
    while (this.r < RAUSCHEN.length && RAUSCHEN[this.r] <= this.t) { this.b.rauschen(); this.r++; }
    this.b.bild(Math.min(this.t, DAUER));
    return (this.fertig = this.t >= DAUER);
  }
}
