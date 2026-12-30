// Buttons Regeln ohne Bild und Ton: Füllung, Tatzen, Beschützer, Zusammenflicken, Knuddler, NIEMAND TUT DIR WEH.
// Alle Zahlen in BUTTON. Die Welt (Treffer, Schüsse, Gegner) kennt nur buttonspiel.js.
const kl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export const BUTTON = {
  lauf: 5.1, renn: 5.6, sprung: 6.2, koerper: { h: 2.2, r: 0.5, auge: 1.95 }, duenn: { h: 1.9, r: 0.3, auge: 1.7 },
  // Füllung: nimmt von jedem Treffer den Anteil weg, solange sie reicht; kommt außerhalb des Kampfs zurück
  fuellung: { max: 600, anteil: 0.6, ruhe: 4, zurueck: 85, stufen: [0.75, 0.5, 0.25, 0], tempo: [1, 1, 1.05, 1.18, 1.3], duennAb: 0.25, dickAb: 0.4 },
  tatze: { schaden: 120, pause: 0.52, trifft: 0.16, weite: 4.1, stoss: 5.5 },
  schutz: { radius: 3.4, tempo: 0.55, anteil: 0.5, wachsen: 0.18, mindest: 0.05 },
  flicken: { dauer: 2.2, fuellung: 0.6, leben: 400, abklingen: 12, tempo: 0.45, polster: 1 },
  knuddler: { weite: 3.4, dauer: 0.95, drueckt: 160, wurf: 24, schaden: 200, abklingen: 7 },
  landung: { ab: 3.2, radius: 4.2, schaden: 100, stoss: 8, max: 2.2 },
  ulti: { dauer: 10, gross: 5, wachsen: 0.7, extra: 1200, radius: 8, schaden: 1.8, stampf: 0.62, ladung: 1900, stampfSchaden: 130, stampfRadius: 6 },
  nass: { dauer: 14, schutz: 0.25, tempo: 0.88 },   // vollgesogen: hält mehr aus, wird aber schwer
};

export class Button {
  constructor() { this.e = []; this.neu(true); }
  neu(ganz) {
    const F = BUTTON.fuellung; Object.assign(this, { fuell: F.max, extra: 0, ruhe: 99, nr: 0, hiebUhr: 0, trifft: -1, schutz: false, schutzF: 0, flick: null, flickUhr: 0, griff: null, griffUhr: 0, ultiRest: 0, gross: 0, stampfUhr: 0, nass: 0, nassWar: 0, duenn: false });
    if (ganz) this.ladung = 0; this.e.length = 0; this.stufe = 0;
  }
  get voll() { return this.fuell / BUTTON.fuellung.max; }
  get aktiv() { return this.ultiRest > 0; }
  get bereit() { return this.ladung >= 1 && !this.aktiv; }
  get haende() { return !this.flick && !this.griff; }   // Tatzen frei
  // 0 prall … 4 leer
  get stand() { const v = this.voll; return v > 0.75 ? 0 : v > 0.5 ? 1 : v > 0.25 ? 2 : v > 0 ? 3 : 4; }
  get tempo() { const B = BUTTON; if (this.aktiv) return 1; return B.fuellung.tempo[this.stand] * (this.schutz ? B.schutz.tempo : 1) * (this.flick ? B.flicken.tempo : 1) * (this.nass > 0 ? B.nass.tempo : 1); }
  ereignisse() { return this.e.splice(0); }
  _melde(typ, mehr) { this.e.push({ typ, ...mehr }); }
  lade(w) { if (this.aktiv || w <= 0) return; const vor = this.ladung; this.ladung = Math.min(1, vor + w / BUTTON.ulti.ladung); if (vor < 1 && this.ladung >= 1) this._melde('bereit'); }
  _stand() { const s = this.stand; if (s !== this.stufe) { if (s > this.stufe) this._melde('platzt', { stufe: s }); this.stufe = s; } }
  stopfe(w) { this.fuell = Math.min(BUTTON.fuellung.max, this.fuell + w); this._stand(); }
  // Watte verlieren; liefert, was nicht mehr hineinpasst
  _nimm(w) {
    const a = Math.min(this.extra, w); this.extra -= a; w -= a; const b = Math.min(this.fuell, w); this.fuell -= b; if (a + b > 0) this._melde('watte', { w: a + b }); this._stand(); return w - b;
  }
  // Schaden an ihm selbst: ein Teil geht in die Füllung, mit offenen Armen alles. Bei der Ulti hält die Zusatzfüllung alles auf.
  schirm(w) {
    if (this.nass > 0) w *= 1 - BUTTON.nass.schutz; this.ruhe = 0; const a = this.extra > 0 || this.schutz ? w : w * BUTTON.fuellung.anteil, uebrig = this._nimm(a); this.lade(w); return w - a + uebrig;
  }
  // Geschoss, das er für andere auffängt. true = gefangen
  fange(w) { if (!this.schutz && !this.aktiv) return false; this.ruhe = 0; const f = this.aktiv ? 1 : BUTTON.schutz.anteil; this._nimm(w * f); this.lade(w * 1.5); this._melde('gefangen', { w }); return true; }
  nassMachen() { if (this.nass <= 0) this._melde('nass'); this.nass = BUTTON.nass.dauer; }

  // ein: { hieb, schutz, flicken, knuddeln, ulti, polster (Matratze in Reichweite), greifbar (Gegner) }
  schritt(dt, ein = {}) {
    const B = BUTTON, F = B.fuellung; for (const n of ['hiebUhr', 'flickUhr', 'griffUhr', 'nass']) this[n] = Math.max(0, this[n] - dt);
    this.ruhe += dt; if (this.ruhe > F.ruhe && this.fuell < F.max && !this.flick) this.stopfe(F.zurueck * dt);
    // Ulti
    if (this.aktiv) { this.ultiRest -= dt; if (this.ultiRest <= 0) { this.ultiRest = 0; this.extra = 0; this._melde('ultiEnde'); } }
    else if (ein.ulti) { if (this.bereit) { this.ladung = 0; this.ultiRest = B.ulti.dauer; this.extra = B.ulti.extra; this.fuell = F.max; this.stufe = 0; this.flick = null; if (this.griff) this._lass(); this._melde('ulti'); } else this._melde('leer', { was: 'ulti' }); }
    this.gross += ((this.aktiv ? 1 : 0) - this.gross) * (1 - Math.exp(-dt / (B.ulti.wachsen * 0.36))); if (!this.aktiv && this.gross < 0.004) this.gross = 0;
    // Zusammenflicken; mit einer Matratze in Reichweite wird er ganz voll
    if (ein.flicken && !this.aktiv && !this.griff) { if (this.flick) { /* näht schon */ } else if (this.flickUhr <= 0) { this.flick = { t: 0, menge: ein.polster ? B.flicken.polster : B.flicken.fuellung }; this.flickUhr = B.flicken.abklingen; this.trifft = -1; this._melde('naeht', { polster: ein.polster || null }); } else this._melde('leer', { was: 'flicken' }); }
    if (this.flick) { const q = this.flick, d = Math.min(dt, B.flicken.dauer - q.t); q.t += d; this.stopfe(F.max * q.menge * d / B.flicken.dauer); this._melde('heilt', { w: B.flicken.leben * d / B.flicken.dauer }); if (q.t >= B.flicken.dauer - 1e-6) { this.flick = null; this._melde('fertig'); } }
    // Knuddler
    if (ein.knuddeln && this.haende) { if (this.griffUhr > 0) this._melde('leer', { was: 'knuddler' }); else if (ein.greifbar) { this.griff = { g: ein.greifbar, t: B.knuddler.dauer }; this.griffUhr = B.knuddler.abklingen; this.trifft = -1; this._melde('gepackt', { g: ein.greifbar }); } else this._melde('leer', { was: 'greifen' }); }
    if (this.griff) { const q = this.griff; q.t -= dt; if (q.g.leben <= 0) this.griff = null; else if (!q.fest && q.t < B.knuddler.dauer * 0.45) { q.fest = true; this._melde('drueckt', { g: q.g }); } if (this.griff && q.t <= 0) { this.griff = null; this._melde('wirft', { g: q.g }); } }
    // Beschützer
    const will = !!ein.schutz && this.haende && !this.aktiv && this.voll > (this.schutz ? 0 : B.schutz.mindest); if (will && !this.schutz) this._melde('schuetzt'); if (ein.schutz && !will && !this.schutzLeer && this.haende && !this.aktiv) { this.schutzLeer = true; this._melde('leer', { was: 'schutz' }); } if (!ein.schutz) this.schutzLeer = false; this.schutz = will;
    this.schutzF = kl(this.schutzF + (will ? dt : -dt) / B.schutz.wachsen);
    // Tatzen: links, rechts im Wechsel; in der Ulti Hammerschläge auf den Boden
    if (this.trifft >= 0 && (this.trifft -= dt) < 0) { this.trifft = -1; const u = this.aktiv; this._melde(u ? 'stampf' : 'hieb', { nr: this.nr, schaden: u ? B.ulti.stampfSchaden : B.tatze.schaden }); this.nr ^= 1; }
    if (ein.hieb && this.haende && !this.schutz && this.hiebUhr <= 0) { this.hiebUhr = this.aktiv ? B.ulti.stampf : B.tatze.pause; this.trifft = B.tatze.trifft; this._melde('ausholen', { nr: this.nr }); }
    // leer wird er schmal und passt durch enge Spalten
    this.duenn = !this.aktiv && this.gross < 0.02 && (this.duenn ? this.voll < F.dickAb : this.voll <= F.duennAb);
  }
  _lass() { if (this.griff) { this._melde('losgelassen', { g: this.griff.g }); this.griff = null; } }
  abbruch() { this._lass(); this.flick = null; this.schutz = false; this.trifft = -1; if (this.aktiv) { this.ultiRest = 0; this.extra = 0; } this.gross = 0; this.e.length = 0; }
}
// Landung auf dem weichen Bauch: ab welcher Fallhöhe es eine Welle gibt und wie stark
export const plumps = (hoehe) => { const L = BUTTON.landung; return hoehe < L.ab ? 0 : Math.min(L.max, 1 + (hoehe - L.ab) / 8); };
