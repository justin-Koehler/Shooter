// Funke's fire axe (Justin, 10 Dec): melee after For Honor. Pure rules, no picture.
//   1 / 2 or the mouse wheel switch rifle and axe (touch: the switch button). Drawing the axe takes a moment.
//   Three guard directions – left, right, top – chosen by flicking the mouse; the stance shows at the crosshair.
//   Left click: light strike, fast, into the stance direction. Right click: heavy sweep, slow, hits all around.
//   The masses (Walkers, Scouts, Crawlers) never block – they are cut down. The big ones (Breaker, Colossus, armoured
//   Walkers) hold a guard in one direction and strike from a direction you see coming: match your stance to block, switch
//   into it just before the hit to parry (they stagger, your next strike hits double). Locked onto a big one, the camera
//   swings over the shoulder (main.js); let go and it is back in first person.
export const AXT = {
  ziehen: 0.3,
  leicht: { dauer: 0.38, treffer: 0.14, schaden: 115, reichweite: 3.4, kegel: 0.95, stoss: 7 },
  schwer: { dauer: 0.9, treffer: 0.55, schaden: 320, radius: 4.6, stoss: 16 },
  wechselSchwelle: 0.045,   // mouse flick (radians of look) that changes the stance
  parade: 0.3,              // switching into the right direction this short before the hit parries
  konter: 1.8,              // stagger after a parry; the next strike hits double
  duellWeit: 9,             // lock on to a big robot up to this distance in front
  deckungWechsel: [1.2, 2.4],
  angriff: { alle: [1.6, 3.0], ausholen: 0.75, schaden: 26 },
};
export const RICHTUNGEN = ['links', 'oben', 'rechts'];
export const gross = (g) => g && g.leben > 0 && (g.art === 'brecher' || g.art === 'koloss' || (g.art === 'laeufer' && (g.ruestung || 0) >= 100));

// stance from a mouse flick (bx > 0: to the right, by < 0: upward); small movements keep the stance
export function richtungAus(alt, bx, by) {
  const S = AXT.wechselSchwelle;
  if (Math.abs(bx) < S && Math.abs(by) < S) return alt;
  if (Math.abs(bx) >= Math.abs(by)) return bx < 0 ? 'links' : 'rechts';
  return by < 0 ? 'oben' : alt;
}

export class Axt {
  constructor() { this.neu(); }
  neu() { this.richtung = 'oben'; this.schlag = null; this.ziehUhr = 0; this.wechselUhr = 9; this.konter = 0; this.summeX = 0; this.summeY = 0; }
  ziehe() { this.ziehUhr = AXT.ziehen; this.schlag = null; }
  // e: { leicht, schwer, bx, by } → events [{ typ: 'schlag', art, richtung, doppelt }] at the moment of the hit
  schritt(dt, e) {
    const aus = [];
    this.ziehUhr = Math.max(0, this.ziehUhr - dt); this.wechselUhr += dt; this.konter = Math.max(0, this.konter - dt);
    // flicks add up over a short window, so a deliberate move counts and shaking does not
    this.summeX = this.summeX * 0.8 + (e.bx || 0); this.summeY = this.summeY * 0.8 + (e.by || 0);
    if (!this.schlag) { const r = richtungAus(this.richtung, this.summeX, this.summeY); if (r !== this.richtung) { this.richtung = r; this.wechselUhr = 0; this.summeX = 0; this.summeY = 0; } }
    if (this.schlag) {
      const s = this.schlag, A = AXT[s.art];
      s.t += dt;
      if (!s.getroffen && s.t >= A.treffer) { s.getroffen = true; aus.push({ typ: 'schlag', art: s.art, richtung: s.richtung, doppelt: this.konter > 0 }); if (this.konter > 0) this.konter = 0; }
      if (s.t >= A.dauer) this.schlag = null;
    } else if (this.ziehUhr <= 0 && (e.leicht || e.schwer)) this.schlag = { art: e.schwer ? 'schwer' : 'leicht', richtung: this.richtung, t: 0, getroffen: false };
    return aus;
  }
  // a big robot's strike arrives from 'richtung': blocked if the stance matches; parried if it changed into it just now
  abwehr(richtung) {
    if (this.schlag || this.ziehUhr > 0 || richtung !== this.richtung) return 'treffer';
    if (this.wechselUhr <= AXT.parade) { this.konter = AXT.konter; return 'parade'; }
    return 'block';
  }
}

// a light strike on a big robot: does its guard face the strike?
export const geblockt = (g, richtung) => gross(g) && g.deckung === richtung;
