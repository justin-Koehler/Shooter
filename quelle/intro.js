// The first 25 seconds of New Game (Justin's section 05, "an ordinary day"): the timeline only, no three.js. introbild.js shows it.
export const DAUER = 24.5;   // control comes back no later than 25 s
export const SCHNITTE = [0, 4, 8, 13, 18];   // start of shots 1 to 5
// [second, speaker, line]
export const SAETZE = [
  [5.0, 'Diaz', 'You know we have coffee, right?'],
  [6.6, 'Jonas', 'That’s why I moved it.'],
  [9.6, 'TV · HELIOS', 'Today, the next generation of our energy supply begins.'],
  [14.6, 'Ruiz', 'Jonas.'],
  [16.6, 'Jonas', 'It was like that already.'],
];
export const STIMME = { Jonas: 'funke', Diaz: 'diaz', Ruiz: 'ruiz', 'TV · HELIOS': 'helios' };   // who records each speaker
// [second, sound]
export const TOENE = [[0, 'maschine'], [0.3, 'radio'], [1.2, 'zug'], [3.0, 'tropfen'], [4.5, 'schieben'], [6.0, 'dose'], [14.0, 'blech'], [18.0, 'alarm'], [18.9, 'alarm'], [19.4, 'abstellen']];

export const schnittBei = (t) => SCHNITTE.filter((s) => t >= s).length;   // 1 to 5

export class Intro {
  // ende(): the player takes over. bild: { auf(), bild(t, schnitt), ton(name), satz(wer, text), ab() }
  constructor(bild) { this.b = bild; this.t = -1; this.ende = null; }
  get an() { return this.t >= 0; }
  starte(ende) { this.ende = ende; this.t = 0; this.s = 0; this.k = 0; this.b.auf(); this.schritt(0); }
  schritt(dt) {
    if (!this.an) return; this.t += dt;
    if (this.t >= DAUER) return this.fertig();
    while (this.s < SAETZE.length && SAETZE[this.s][0] <= this.t) this.b.satz(SAETZE[this.s][1], SAETZE[this.s++][2]);
    while (this.k < TOENE.length && TOENE[this.k][0] <= this.t) this.b.ton(TOENE[this.k++][1]);
    this.b.bild(this.t, schnittBei(this.t));
  }
  // over or skipped
  fertig() { if (!this.an) return; const e = this.ende; this.abbrechen(); e?.(); }
  abbrechen() { if (!this.an) return; this.t = -1; this.ende = null; this.b.ab(); }
}
