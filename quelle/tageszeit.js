// A day in the big city (Justin, 30 Dec, "Brooklyn Alive", 8 and 9): the clock and the weather, without any graphics so that it can be tested.
// The sun stays where it stands; light, sky and lamps change (PHASEN in malerhimmel.js). Weather art → what it asks of sky, rain and wind.
export const TAGESLAENGE = 75 * 60;   // seconds for 24 hours; Justin: try 60 to 90 minutes first
export const STUNDEN = [[0, 'nacht'], [4.6, 'nacht'], [6.6, 'morgen'], [8.8, 'morgen'], [11, 'mittag'], [14.8, 'mittag'], [17, 'fulton'], [19.2, 'fulton'], [20.4, 'daemmer'], [21, 'daemmer'], [22.4, 'nacht'], [24, 'nacht']];

export class Tagesuhr {
  constructor(stunde = 17, laenge = TAGESLAENGE) { this.stunde = stunde; this.laenge = laenge; this.steht = false; }
  schritt(dt) { if (!this.steht) this.stunde = (this.stunde + dt * 24 / this.laenge) % 24; }
  // between which two skies the hour lies: { von, nach, k }
  lage() {
    let i = 0; while (i + 2 < STUNDEN.length && STUNDEN[i + 1][0] <= this.stunde) i++;
    const [a, von] = STUNDEN[i], [b, nach] = STUNDEN[i + 1], k = Math.min(1, Math.max(0, (this.stunde - a) / (b - a))); return { von, nach, k: von === nach ? 1 : k };
  }
}

// trueb: clouds without rain, regen: strength of the rain, nebel, wind, blitz: flashes a minute; dauer: seconds; oft: how often it comes
export const WETTERLAGEN = {
  klar: { trueb: 0, regen: 0, nebel: 0, wind: 0.2, blitz: 0, dauer: [240, 480], oft: 34 },
  bewoelkt: { trueb: 0.6, regen: 0, nebel: 0.05, wind: 0.35, blitz: 0, dauer: [180, 300], oft: 18 },
  regen: { trueb: 0.5, regen: 0.45, nebel: 0.12, wind: 0.35, blitz: 0, dauer: [120, 240], oft: 14 },
  starkregen: { trueb: 0.9, regen: 1, nebel: 0.42, wind: 0.6, blitz: 0, dauer: [70, 140], oft: 7 },
  gewitter: { trueb: 1, regen: 0.85, nebel: 0.25, wind: 0.8, blitz: 7, dauer: [90, 160], oft: 6 },
  nebel: { trueb: 0.35, regen: 0, nebel: 0.85, wind: 0.05, blitz: 0, dauer: [120, 220], oft: 7 },
  wind: { trueb: 0.12, regen: 0, nebel: 0, wind: 1, blitz: 0, dauer: [120, 220], oft: 11 },
  bruchsturm: { trueb: 0.3, regen: 0, nebel: 0.15, wind: 1, blitz: 14, bruch: 1, dauer: [60, 100], oft: 3 },
};
const WERTE = ['trueb', 'regen', 'nebel', 'wind', 'blitz', 'bruch'];
export class Stadtwetter {
  constructor(zufall = Math.random) { this.zufall = zufall; this.art = 'klar'; this.rest = 200; this.fest = false; this.uhr = 5; this.jetzt = {}; for (const w of WERTE) this.jetzt[w] = WETTERLAGEN.klar[w] || 0; }
  setze(art, sofort = false, fest = false) { if (!WETTERLAGEN[art]) return; const L = WETTERLAGEN[art]; this.art = art; this.fest = fest; this.rest = L.dauer[0] + this.zufall() * (L.dauer[1] - L.dauer[0]); if (sofort) for (const w of WERTE) this.jetzt[w] = L[w] || 0; }
  _naechste() {   // never the same twice, and a storm always clears up first
    if (this.art === 'gewitter' || this.art === 'bruchsturm' || this.art === 'starkregen') return this.zufall() < 0.5 ? 'bewoelkt' : 'klar';
    const L = Object.entries(WETTERLAGEN).filter(([n]) => n !== this.art); let r = this.zufall() * L.reduce((s, [, l]) => s + l.oft, 0); for (const [n, l] of L) if ((r -= l.oft) < 0) return n; return 'klar';
  }
  // → true when lightning strikes
  schritt(dt) {
    if (!this.fest && (this.rest -= dt) <= 0) this.setze(this._naechste());
    const L = WETTERLAGEN[this.art]; for (const w of WERTE) { const z = L[w] || 0, s = dt / (w === 'blitz' ? 3 : 22) * (w === 'blitz' ? 8 : 1), d = z - this.jetzt[w]; this.jetzt[w] += Math.max(-s, Math.min(s, d)); }
    if (this.jetzt.blitz < 1 || (this.uhr -= dt) > 0) return false; this.uhr = 60 / this.jetzt.blitz * (0.4 + 1.2 * this.zufall()); return true;
  }
}
