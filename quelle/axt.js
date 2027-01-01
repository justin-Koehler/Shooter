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
  // the light blow on the car door (rettung.js), slow enough to see: wind up, accelerate, hit at 430 ms, hold, recoil
  tuerhieb: { dauer: 0.9, treffer: 0.43, tuer: true },
  wechselSchwelle: 0.045,   // mouse flick (radians of look) that changes the stance
  parade: 0.3,              // switching into the right direction this short before the hit parries
  konter: 1.8,              // stagger after a parry; the next strike hits double
  duellWeit: 9,             // lock on to a big robot up to this distance in front
  deckungWechsel: [1.2, 2.4],
  angriff: { alle: [1.6, 3.0], ausholen: 0.75, schaden: 26 },
  // 29 Dec (Justin: "the melee like For Honor"): chains, guard break, unblockables, dodge, feints, their guard break
  kette: { fenster: 0.55, mal: [1, 1.2, 1.6] },            // light strikes in a row: the third one is the chain finisher
  brechen: { weit: 3.2, offen: 1.4, abklingen: 1.2 },       // V up close: their guard breaks, the next strike lands for sure
  unblockbar: { anteil: 0.25, schaden: 38 },                 // an orange wind-up cannot be blocked – dodge it
  ausweichen: { dauer: 0.38, abklingen: 0.7, tempo: 9 },     // Shift (or C) during a duel: a quick side step, untouchable
  finte: { anteil: 0.22, bei: 0.45 },                        // now and then the wind-up switches sides halfway (breaker, colossus)
  ihrBrechen: { nachBlocks: 3, fenster: 0.55, schaden: 30 }, // turtling: after three blocks in a row they grab you – V in time counters
  // the glowing axe (Justin, 29 Dec): switching to the axe takes the rifle's heat into the blade – more damage, and it sets fire
  glut: { ab: 3, dauer: 14, mehr: 0.7, brand: 2.5 },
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
  neu() { this.richtung = 'oben'; this.schlag = null; this.ziehUhr = 0; this.wechselUhr = 9; this.konter = 0; this.summeX = 0; this.summeY = 0; this.kette = 0; this.seitEnde = 9; this.weichUhr = 0; this.weichAb = 0; this.blocks = 0; }
  ziehe() { this.ziehUhr = AXT.ziehen; this.schlag = null; }
  // e: { leicht, schwer, bx, by } → events [{ typ: 'schlag', art, richtung, doppelt }] at the moment of the hit
  schritt(dt, e) {
    const aus = [];
    this.ziehUhr = Math.max(0, this.ziehUhr - dt); this.wechselUhr += dt; this.konter = Math.max(0, this.konter - dt);
    this.seitEnde += dt; this.weichUhr = Math.max(0, this.weichUhr - dt); this.weichAb = Math.max(0, this.weichAb - dt);
    if (e.ausweichen && this.weichAb <= 0 && !this.schlag) { this.weichUhr = AXT.ausweichen.dauer; this.weichAb = AXT.ausweichen.abklingen; aus.push({ typ: 'ausweichen' }); }
    // flicks add up over a short window, so a deliberate move counts and shaking does not
    this.summeX = this.summeX * 0.8 + (e.bx || 0); this.summeY = this.summeY * 0.8 + (e.by || 0);
    if (!this.schlag) { const r = richtungAus(this.richtung, this.summeX, this.summeY); if (r !== this.richtung) { this.richtung = r; this.wechselUhr = 0; this.summeX = 0; this.summeY = 0; } }
    if (this.schlag) {
      const s = this.schlag, A = s.A;
      s.t += dt;
      if (!s.getroffen && s.t >= A.treffer) { s.getroffen = true; aus.push({ typ: 'schlag', art: s.art, richtung: s.richtung, doppelt: this.konter > 0, kette: s.kette, mal: s.art === 'leicht' ? AXT.kette.mal[s.kette] : 1 }); if (this.konter > 0) this.konter = 0; }
      if (s.t >= A.dauer) { this.schlag = null; this.seitEnde = 0; }
    } else if (this.ziehUhr <= 0 && this.weichUhr <= 0 && (e.leicht || e.schwer)) {
      const art = e.schwer ? 'schwer' : 'leicht';
      // a chain: light strikes that follow each other within the window count up (1, 2, 3 – the third hits hardest), any pause or a heavy resets it
      this.kette = art === 'leicht' && this.seitEnde <= AXT.kette.fenster ? Math.min(this.kette + 1, AXT.kette.mal.length - 1) : 0;
      const A = e.tuer && art === 'leicht' ? AXT.tuerhieb : { ...AXT[art], tuer: !!e.tuer };
      this.schlag = { art, A, richtung: this.richtung, t: 0, getroffen: false, kette: art === 'leicht' ? this.kette : 0 };
    }
    return aus;
  }
  // a big robot's strike arrives from 'richtung': blocked if the stance matches; parried if it changed into it just now
  // unblockbar: only a dodge helps; blocks counts the blocks in a row (turtling invites their guard break)
  abwehr(richtung, unblockbar = false) {
    if (this.weichUhr > 0) { this.blocks = 0; return 'ausgewichen'; }
    if (unblockbar) { this.blocks = 0; return 'treffer'; }
    if (this.schlag || this.ziehUhr > 0 || richtung !== this.richtung) { this.blocks = 0; return 'treffer'; }
    if (this.wechselUhr <= AXT.parade) { this.konter = AXT.konter; this.blocks = 0; return 'parade'; }
    this.blocks++;
    return 'block';
  }
}

// a light strike on a big robot: does its guard face the strike?
export const geblockt = (g, richtung) => gross(g) && g.deckung === richtung;
