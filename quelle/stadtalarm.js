// How the city answers the highest wanted levels (Justin, 31 Dec, section 11 of the economy text): shops let their shutters down,
// residents get indoors, Line A runs through without stopping. Nothing opens again before the search is over.
// Which level does what is our reading of his table; the times are proposals.
export const STADTALARM = {
  laeden: 4, evak: 5, zuege: 5,                  // from this wanted level on
  zurueck: { zuege: 4, evak: 10, laeden: 18 },   // s after the search has ended
};

export class Stadtalarm {
  constructor() { this.neu(); }
  neu() { this.laeden = this.evak = this.zuege = false; this.ruhe = 0; }
  // stufe: the wanted level, 0 once they have given up
  schritt(dt, stufe) {
    this.ruhe = stufe ? 0 : this.ruhe + dt;
    for (const k of ['laeden', 'evak', 'zuege']) if (stufe >= STADTALARM[k]) this[k] = true; else if (this[k] && this.ruhe >= STADTALARM.zurueck[k]) this[k] = false;
    return this;
  }
}
