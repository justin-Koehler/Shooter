// Die Roboter der Stahllegion als Regelwerk (ohne Grafik): anrücken, zielen, schießen, zuschlagen, getroffen werden.
import { naechsterWeg } from './aegiskern.js';
import { imBau, wegDurch } from './innen.js';
import { GRENZE } from './plan.js';
import { FUNKE } from './funke.js';
import { GEFUEHL, feuernde } from './gefuehl.js';
import { Absprache } from './absprache.js';
import { Trupp, TAKTIK } from './taktik.js';
import { NORMAL, merkmal } from './schwierigkeit.js';
import { AEGIS_ARTEN, aegisSchritt, aegisTreffer, aegisTod } from './aegis.js';
import { kernZone } from './hollow.js';
import { DROHNENHIRN, neu as neuHirn, denke } from './fliegenhirn.js';

export const ARTEN = {
  // Flugdrohne: schwach, schnell, umkreist den Helden
  spaeher: { leben: 60, tempo: 7.5, r: 0.55, h: 0.6, flug: 6.5, reichweite: 40, halte: 15, schaden: 4, takt: 1.5, salve: 1, bolzen: 36, streu: 0.05, punkte: 50, kopf: 1 },
  // pursuit drone (jagddrohnen.js): circles you, `halte` m out and `ueber` m above
  jagddrohne: { leben: 45, tempo: 9, r: 0.75, h: 0.7, flug: 6, ueber: 4.5, jagd: true, reichweite: 32, halte: 10, schaden: 3, takt: 2.4, salve: 2, bolzen: 32, streu: 0.06, punkte: 50, kopf: 1 },
  // Soldat: hält Abstand und schießt Salven
  laeufer: { leben: 150, ruestung: 50, tempo: 3.8, r: 0.45, h: 1.9, reichweite: 34, halte: 15, schaden: 5, takt: 1.5, salve: 3, bolzen: 44, streu: 0.045, punkte: 100, kopf: 2 },
  // Schwerer Nahkämpfer: rennt los und schlägt zu
  brecher: { leben: 1000, ruestung: 400, tempo: 4.4, r: 0.9, h: 2.5, nah: 2.4, schaden: 22, takt: 1.4, punkte: 300, kopf: 1.5 },
  // Krabbler: kleine Laufdrohne, kommt im Schwarm (hundert und mehr), rennt heran und beißt. Ein Treffer genügt.
  krabbler: { leben: 10, tempo: 6.8, r: 0.3, h: 0.5, nah: 0.95, schaden: 3, takt: 0.75, punkte: 10, kopf: 1, schwarm: true },
  // Endgegner: Kanone, Raketen, Stampfen; Schwachstelle ist der Kern in der Brust
  koloss: { leben: 3000, ruestung: 1000, schild: 1000, tempo: 2.1, r: 1.9, h: 5.5, reichweite: 70, halte: 9, schaden: 9, takt: 2.6, salve: 5, bolzen: 46, streu: 0.05, punkte: 3000, kopf: 1, kern: 2.5, stampf: 20, rakete: 28 },
};

// dart of a pursuit drone past a shot: m/s at the start, s it lasts, s until the next one (so it can still be hit)
const AUSWEICH = { tempo: 11, dauer: 0.35, pause: 1.4 };

// Roles (Justin, 29 Dec: "clear roles – you have to decide whom you take out first"): Walkers with one job each, the same
// body with their own kit (kampfbild.js). setze('schildtraeger') makes a Walker of that role (g.art stays 'laeufer', g.typ the role).
//   schildtraeger – a riot shield in front: shots from the front do a sixth; flank it, hit the head, or break its guard with the axe
//   scharfschuetze – keeps far back, takes aim with a red beam for a second and a half, then one heavy shot
//   reparateur – never shoots; mends the most damaged robot near it (life and armour) – a green beam
//   rufer – calls two more Walkers every 14 s while it sees you
//   anfuehrer – the squad leader: while it stands the others aim better; when it falls they are confused for 5 s
export const ROLLEN = {
  schildtraeger: { leben: 240, ruestung: 60, tempo: 3.2, halte: 9, takt: 1.9, salve: 2, punkte: 150, frontSchutz: 0.16 },
  scharfschuetze: { leben: 110, ruestung: 0, tempo: 3.4, reichweite: 95, halte: 48, schaden: 24, takt: 4.6, salve: 1, bolzen: 140, streu: 0.002, zielen: 1.5, punkte: 180 },
  reparateur: { leben: 150, ruestung: 30, tempo: 4.0, halte: 24, salve: 0, heilt: 70, heilWeit: 15, punkte: 200 },
  rufer: { leben: 170, ruestung: 50, punkte: 200, rufTakt: 14, rufN: 2 },
  anfuehrer: { leben: 320, ruestung: 120, punkte: 300, verwirrt: 5, fuehrtWeit: 32, zielBesser: 0.6 },
};
for (const [n, r] of Object.entries(ROLLEN)) ARTEN[n] = { ...ARTEN.laeufer, ...r, basis: 'laeufer', rolle: n };
Object.assign(ARTEN, AEGIS_ARTEN);   // Trooper, Bulwark, Hound, Engineer, Drifter, Goliath (aegis.js, goliath.js)
// Parts you can shoot off (Justin, 29 Dec): head – it shoots blind; gun arm – no gun, it comes to punch; leg – it crawls;
// the shield arm of a shield bearer – no shield. Life of each part (it also takes from the body as usual).
export const TEILE = { kopf: 55, arm_r: 60, arm_l: 60, bein: 70, blindStreu: 6, kriechen: 0.35, faust: { nah: 1.5, schaden: 8 } };

// Schichten wie im Hero-Shooter: erst Schild (lädt nach Ruhe wieder auf), dann Rüstung (schluckt einen Teil), dann Leben.
export const POOL = { ruestungSchluckt: 0.3, schildRuhe: 3, schildLaden: 60 };

// Kälte (Held Frost): bremst erst, friert dann ein; Eingefrorene nehmen mehr Schaden
// Player's table: Walkers in pairs (the one going in keeps 70 % of the usual distance);
// Breaker looks for cover within 8 m of the player, waits 4.5 m away when there is none, the hammer hurts in a 1.4 m spot.
export const LAEUFERPAAR = { geht: 0.7 };
export const BRECHER = { nahHeld: 8, abstand: 4.5, trifft: 1.4, lockt: 22 };
export const KAELTE = { starr: 3.5, bonus: 1.5, tau: 0.22, bremse: 0.6, bossMax: 0.5, danach: 0.3 };

export class Schlacht {
  constructor(raum, r) {
    this.raum = raum; this.r = r;
    this.gegner = []; this.geschosse = [];
    this.e = [];          // Ereignisse dieser Runde
    this.nr = 0;
    this.mass = 1;        // the player's life and armour against the 125 the AEGIS damage numbers are written for (gefecht.js)
    this.staerke = 1;     // Schaden der Roboter (Kapitel, Welle)
    this.schwer = NORMAL; // the numbers of the chosen level (schwierigkeit.js): smarter, never tougher
    this.sturmUhr = 0;    // a joint attack is on (absprache.js)
    this.schadenSumme = 0;   // ausgeteilter Schaden (lädt die Superkraft)
    this.deckung = [];       // cover the Breaker may tear down: [{ x, z, r, weg }]
    this.zahlen = [];        // jeder Treffer { g, w, art, tot } – für die Schadenszahlen; das Spiel leert die Liste
    this.partner = null;     // co-op: the second player { x, y, z, r, h, vx, vz, boden, tot, partner: true }
    this.neuGeschosse = null;   // co-op host: robot shots of this round, sent to the guest
    this.absprache = new Absprache(r); this.heldGlut = false;   // AEGIS squads (absprache.js); heldGlut: the player burns white-hot (main.js)
    this.trupp = new Trupp(r);   // the squad brain (taktik.js): flanking, protected people, last known spot, falling back
    this.schuetzlinge = [];      // people the player protects: [{ wer, x, y, z, r, h, schutz: true }] (set by the campaign)
    this.zeit = 0; this.markiert = 0;   // seconds of fighting; how long the Commander's mark on the player still holds
    this.wracks = [];            // fallen Hounds an Engineer can start again: { art, x, y, z, t }
    this.tick = 0;               // rounds so far (aegis.js: was a robot switched off for a while?)
    this.lager = 0;              // how long the player has been standing still (Hounds drive campers out)
    this.zonen = [];             // Oskar's switch boxes: { art: 'licht' (blinds Scouts) | 'ampel' (halts Walkers), x, z, r, t }
  }

  setze(art, x, z) {
    const a = ARTEN[art], r = this.r;
    const rolle = a.rolle || null; if (a.basis) art = a.basis;
    const g = {
      nr: ++this.nr, art, a, leben: a.leben, max: a.leben, ruestung: a.ruestung || 0, schild: a.schild || 0, ruhe: 0,
      k: { x, y: a.flug || 0.3, z, vy: 0, r: a.r, h: a.h, boden: false },
      gier: 0, zustand: 'landet', uhr: 0.9, sieht: false, sichtUhr: r() * 0.3, wegUhr: 0, ziel: { x, z },
      feuerUhr: 1 + r() * 1.5, salve: 0, salveUhr: 0, seit: r() < 0.5 ? 1 : -1, seitUhr: 2 + r() * 2, spur: (r() - 0.5) * 7,
      schlag: 0, stampf: 0, raketeUhr: 4 + r() * 2, getroffen: 0, gang: 0, tempo: 0, phase: art === 'laeufer' || art === 'brecher' ? 0 : r() * 6.28,
    };
    if (rolle) { g.typ = rolle; if (rolle === 'rufer') g.rufUhr = a.rufTakt * 0.5; }
    if (art === 'laeufer') g.teile = { kopf: TEILE.kopf, arm_r: TEILE.arm_r, arm_l: TEILE.arm_l, bein: TEILE.bein };
    // player's table – Walkers come in pairs: the first secures the corner, the second goes in
    if (art === 'laeufer') {
      const p = this.gegner.find((o) => o.art === 'laeufer' && !o.partner && o.leben > 0);
      if (p) { p.partner = g; g.partner = p; p.rolle = 'sichert'; g.rolle = 'geht'; }
    }
    this.gegner.push(g); merkmal(this, g);
    return g;
  }
  get klug() { return this.schwer.geist >= 3; }   // the old robots know two ways to fight

  // Trifft der Strahl einen Roboter? Liefert { g, t, kopf, kern } des nächsten oder null.
  strahl(ox, oy, oz, dx, dy, dz, max) {
    let best = null, bt = max;
    const A = dx * dx + dz * dz;
    if (A < 1e-9) return null;
    for (const g of this.gegner) {
      const k = g.k, R = g.a.r * 1.1, px = ox - k.x, pz = oz - k.z;
      const B = 2 * (px * dx + pz * dz), C = px * px + pz * pz - R * R, D = B * B - 4 * A * C;
      if (D < 0) continue;
      let t = (-B - Math.sqrt(D)) / (2 * A);
      if (t < 0) { if (C > 0) continue; t = 0; }
      if (t >= bt) continue;
      const y = oy + dy * t;
      const hoch = g.hoch || g.a.h;   // crouched or kneeling robots are lower
      if (y < k.y - 0.05 || y > k.y + hoch + 0.05) continue;
      const rel = (y - k.y) / hoch;
      const vorn = dx * -Math.sin(g.gier) + dz * -Math.cos(g.gier) < -0.2;   // Strahl kommt von vorn
      bt = t;
      best = { g, t, kopf: (g.art === 'laeufer' || g.art === 'brecher' || (g.a.aegis && g.a.kopf > 1)) && rel > 0.8 && !(g.ab && g.ab.kopf), kern: g.art === 'koloss' && rel > 0.55 && rel < 0.78 && vorn };
      if (g.teile) {
        // which part: legs low, arms at the sides of the upper body (left/right as the robot sees it)
        const px2 = ox + dx * t - k.x, pz2 = oz + dz * t - k.z, quer = px2 * Math.cos(g.gier) - pz2 * Math.sin(g.gier);
        best.teil = rel > 0.8 ? 'kopf' : rel < 0.36 ? 'bein' : rel > 0.45 && Math.abs(quer) > g.a.r * 0.5 ? (quer > 0 ? 'arm_r' : 'arm_l') : null;
        best.vorn = vorn;
      }
      if (g.a.aegis && !g.a.schwer) {   // where it was hit: arms flinch, the Splinter's cores, the Warden's generator
        const px2 = ox + dx * t - k.x, pz2 = oz + dz * t - k.z, quer = px2 * Math.cos(g.gier) - pz2 * Math.sin(g.gier);
        best.teil = g.art === 'splinter' ? kernZone(g, rel, quer) : g.art === 'warden' && !vorn && rel > 0.42 && rel < 0.84 && g.generator > 0 ? 'generator' : rel > 0.8 ? 'kopf' : rel < 0.42 ? 'bein' : Math.abs(quer) > g.a.r * 0.45 ? (quer > 0 ? 'arm_r' : 'arm_l') : null;
        if (best.teil && (best.teil === 'generator' || best.teil.startsWith('kern'))) best.kern = true;
      }
      if (g.boss && g.boss.zone) { best.teil = g.boss.zone(rel, vorn); best.kern = g.boss.trifft(best.teil) === 'offen'; }   // Goliath's parts
    }
    return best;
  }

  // Zielhilfe (Handy): der Roboter, der dem Fadenkreuz am nächsten ist und höchstens 'winkel' (Bogenmaß) daneben liegt.
  // Liefert { g, t, dx, dy, dz } mit der Richtung auf seine Körpermitte, oder null.
  imKegel(ox, oy, oz, dx, dy, dz, winkel, max) {
    let best = null, bw = winkel;
    for (const g of this.gegner) {
      const k = g.k, vx = k.x - ox, vy = k.y + g.a.h * 0.6 - oy, vz = k.z - oz, l = Math.hypot(vx, vy, vz);
      if (l > max || l < 0.5) continue;
      const w = Math.acos(Math.max(-1, Math.min(1, (vx * dx + vy * dy + vz * dz) / l)));
      if (w < bw) { bw = w; best = { g, t: l, dx: vx / l, dy: vy / l, dz: vz / l }; }
    }
    return best;
  }

  // wucht: Erschütterung (Haltung des Bosses); stoss: { x, z } Wurf in m/s – der Roboter taumelt kurz zurück
  // von: Flugrichtung des Schusses { x, z } – der Schild fängt, was wirklich von vorn kommt (auch Abpraller); ohne: vom Helden her
  treffe(g, schaden, kopf, kern, wucht = 1, stoss = null, teil = null, von = null) {
    if (g.leben <= 0) return;
    if (g.friedlich) return;   // stray bullets do nothing to your own people
    let kernArt = false;   // a weak spot that only changes the colour of the number, the rules above already did the sums
    let schild = false, bruch = false;   // für Bild und Ton des Treffers: ein Schild fing ihn, Rüstung oder Schild brachen
    // the shield bearer's riot shield: a hit from the front (toward the hero) does a sixth, unless it is the head
    if (g.typ === 'schildtraeger' && !(g.ab && g.ab.arm_l) && !kopf && !(g.offen > 0) && (von || this._held)) {
      const hx = von ? -von.x : this._held.x - g.k.x, hz = von ? -von.z : this._held.z - g.k.z, hl = Math.hypot(hx, hz) || 1;
      if ((hx * -Math.sin(g.gier) + hz * -Math.cos(g.gier)) / hl > 0.45) { schaden *= g.a.frontSchutz; schild = true; this.e.push({ typ: 'schildBlock', g }); }
    }
    if (g.a.aegis) {
      const t = aegisTreffer(this, g, schaden, wucht, stoss, teil);
      schaden = t.schaden; stoss = t.stoss; if (t.block) { kopf = kern = false; schild = true; } else if (!g.a.schwer) kern = false, t.kern && (kernArt = true);
    }
    if (teil && g.teile && !(g.ab && g.ab[teil]) && g.teile[teil] > 0) {
      g.teile[teil] -= schaden;
      if (g.teile[teil] <= 0 && g.leben - schaden > 0) this._ab(g, teil);
    }
    if (g.offen > 0 && !kopf && !g.boss) kern = true;   // Gegenfeuer: der Kern liegt offen
    let w = schaden * (this.mehr || 1) * (kern ? g.a.kern || 1.5 : kopf ? g.a.kopf : 1);   // mehr: the hero's damage upgrades (plaza waves)
    if (g.frost) w *= KAELTE.bonus;
    { const w0 = w; if (this.wandle) w = this.wandle(g, w, kopf || kern); this.fernF = (this.mehr || 1) * (w0 > 0 ? w / w0 : 1); }   // Infinity: marks and laws (infinity_wunder.js); fernF: what this player's cards made of the hit (online)
    if (g.boss) { w = g.boss.treffer(w, kern, wucht, teil); if (w <= 0) { g.getroffen = 0.06; return; } }
    g.ruhe = 0;
    // Schild fängt zuerst
    let ab = 0;   // was Schild und Rüstung abbekommen (zählt für Zahl und Superkraft)
    if (g.schild > 0) { const s = Math.min(g.schild, w); g.schild -= s; w -= s; ab += s; if (g.schild <= 0) bruch = true; else schild = true; }
    // Rüstung schluckt einen Teil (Kopf und Kern treffen voll)
    const panzer = g.ruestung > 0 && w > 0 && !kopf && !kern, hatte = g.ruestung > 0;
    if (g.ruestung > 0 && w > 0) {
      const f = panzer ? 1 - POOL.ruestungSchluckt : 1, r = Math.min(g.ruestung, w * f);
      g.ruestung -= r; w -= r / f; ab += r;
      if (g.ruestung <= 0) bruch = true;
    }
    if (hatte && g.ruestung <= 0.01 && g.a.aegis && !g.boss) { g.ruestung = 0; g.nackt = true; this.e.push({ typ: 'ruestungAb', g }); }   // the plates come off
    const art = kern || kernArt ? 'kern' : kopf && g.a.kopf > 1 ? 'kopf' : g.frost ? 'frost' : panzer ? 'panzer' : 'normal';
    const echt = ab + Math.min(w, g.leben);
    this.schadenSumme += echt;
    if (stoss && g.art !== 'koloss') {
      const f = g.art === 'brecher' || g.art === 'bulwark' ? 0.45 : g.a.flug ? 1.3 : 1;
      g.stoss = { x: stoss.x * f, z: stoss.z * f, t: 0.32 };
      if (stoss.y && !g.a.flug) g.k.vy = stoss.y * f;
    }
    g.leben -= w;
    g.getroffen = 0.18;
    if (g.zustand === 'landet') { g.zustand = 'jagt'; }
    if (g.leben <= 0) { g.leben = 0; g.zustand = 'tot'; }
    this.zahlen.push({ g, w: echt, art, tot: g.leben <= 0, schild, bruch });
    if (this.zahlen.length > 400) this.zahlen.splice(0, 200);
  }

  // a part comes off (TEILE): what the robot can still do changes
  _ab(g, teil) {
    (g.ab || (g.ab = {}))[teil] = true;
    if (teil === 'kopf') g.blindStreu = TEILE.blindStreu;
    else if (teil === 'arm_r') { g.ohneWaffe = true; g.a = { ...g.a, nah: TEILE.faust.nah, schaden: TEILE.faust.schaden, salve: 0 }; g.salve = 0; }
    else if (teil === 'bein') { g.tempoF = (g.tempoF || 1) * TEILE.kriechen; }
    (this.e || []).push({ typ: 'ab', g, teil });
  }

  // Funkes Feuer: brennende Roboter verlieren Rüstung und Leben
  zuende(g, t) { if (g.leben > 0) g.brand = Math.max(g.brand || 0, t); }
  // Gegenfeuer: Wand durch (x, z) mit Normale (nx, nz), Breite b, Dauer t
  // burning ground (Funke's grenade, flamethrower): round patches; robots inside catch fire
  // own people who stood in peace turn on you
  feindlich() { for (const g of this.gegner) if (g.friedlich) { g.friedlich = g.fest = false; g.gemeldet = 8; } }
  feuerfeld(x, z, r, t, dps = 0, feind = false) { const f = { x, z, r, t, dps }; if (feind) f.feind = true; (this.felder || (this.felder = [])).push(f); return f; }
  // feind: fire a robot left behind – it burns the player, not the robots
  // a shot that did not come out of _feuer: the partner has to see it too
  schiesse(ku) { this.geschosse.push(ku); if (this.neuGeschosse) this.neuGeschosse.push({ s: ku, nr: -1 }); return ku; }
  imFeuer(x, z) { return !!this.felder && this.felder.some((f) => Math.hypot(x - f.x, z - f.z) < f.r); }

  // Schild lädt nach POOL.schildRuhe Sekunden ohne Treffer wieder auf; Brand und offener Kern klingen ab
  erhole(g, dt) {
    if (g.offen > 0) g.offen -= dt;
    if (g.brand > 0 && g.leben > 0 && !g.imFeld) {
      g.brand -= dt;
      const r = Math.min(g.ruestung || 0, FUNKE.brand.ruestung * dt); g.ruestung -= r;
      const w = Math.min(g.leben, FUNKE.brand.dps * dt); g.leben -= w; this.schadenSumme += r + w;
      if (g.leben <= 0) { g.leben = 0; g.zustand = 'tot'; }
    }
    g.ruhe = (g.ruhe || 0) + dt;
    if (g.a.schild && g.ruhe >= POOL.schildRuhe) g.schild = Math.min(g.a.schild, g.schild + POOL.schildLaden * dt);
  }

  // Kälte: menge 0…1 je Treffer. Bei 1 friert der Roboter ein; der Koloss (und jeder Boss) wird nur langsamer.

  kuehle(g, menge) {
    if (g.leben <= 0 || g.frost) return false;
    g.eis = (g.eis || 0) + menge;
    if (g.art === 'koloss' || g.boss) { g.eis = Math.min(KAELTE.bossMax, g.eis); return false; }
    if (g.eis < 1) return false;
    g.eis = 1; g.frost = true; g.starr = KAELTE.starr; g.salve = 0; g.schlag = 0;
    this.e.push({ typ: 'gefroren', g });
    return true;
  }

  // Pursuit drone: flies a ring around its target (you, or the spot they search), climbs over what is in the way, fires in
  // short bursts while it sees you. g.heim: called off, it climbs away.
  // Its flight is steered by a small fly brain (fliegenhirn.js, Justin 31 Dec): it turns the ring round now and then or when a
  // neighbour or a wall is in the way, and darts aside when a shot goes past (g.knapp: gefecht.js) or hits it. Movement only.
  _jagddrohne(g, dt, sp, extra) {
    const a = g.a, k = g.k, r = this.r, raum = this.raum, dx = sp.x - k.x, dz = sp.z - k.z, d = Math.hypot(dx, dz) || 0.001, nx = dx / d, nz = dz / d;
    g.sichtUhr -= dt;
    if (g.sichtUhr <= 0) { g.sichtUhr = 0.3; g.sieht = !sp.such && d < a.reichweite && raum.sicht(k.x, k.y + 0.3, k.z, sp.x, sp.y + sp.h * 0.6, sp.z) && !(this.verdeckt && this.verdeckt(k.x, k.y + 0.3, k.z, sp.x, sp.y + sp.h * 0.6, sp.z)); }
    const H = g.hirn || (g.hirn = neuHirn()), s = { laerm: g.getroffen > 0 || g.knapp ? 1 : 0, loom: g.getroffen > 0 || g.knapp ? 1 : 0 };
    // whims: every few seconds something on one side catches its eye
    if ((g.laune = (g.laune ?? 1 + r() * 2) - dt) <= 0) { g.laune = 1.5 + r() * 2.5; g.blick = r() < 0.5 ? 'zielL' : 'zielR'; }
    if (g.laune < 0.3) s[g.blick] = 1;
    let ax0 = 0, az0 = 0;
    for (const o of this.gegner) {   // not into each other
      if (o === g || !o.a.jagd || o.leben <= 0) continue;
      const ax = k.x - o.k.x, az = k.z - o.k.z, w = Math.hypot(ax, az);
      if (w < 3 && w > 1e-4) { ax0 += ax / w * (3 - w) * 2; az0 += az / w * (3 - w) * 2; }
      if (w < 5) { const seite = ax * nz - az * nx > 0 ? 'objR' : 'objL'; s[seite] = Math.max(s[seite] || 0, 1 - w / 5); }
    }
    if (g.eng) s.vorn = 1;
    g.ausweichPause = Math.max(0, (g.ausweichPause || 0) - dt);
    // the giant fibre: a short dart to one side, up or down
    if (denke(DROHNENHIRN, H, s, dt) && !g.ausweichPause && !g.still && !(g.verwirrt > 0)) {
      g.ausweichPause = AUSWEICH.pause;
      g.zack = { seite: g.knapp || (r() < 0.5 ? 1 : -1), hoch: r() < 0.5 ? -1 : 1, t: AUSWEICH.dauer };
    }
    g.knapp = 0;
    if (H.mdn > 0.25) { if (!g.gewendet) g.seit = -g.seit; g.gewendet = true; } else { g.gewendet = false; if (Math.abs(H.dnR - H.dnL) > 0.15) g.seit = H.dnR > H.dnL ? 1 : -1; }
    const halte = a.halte + Math.sin(g.phase * 0.43 + g.nr * 2.1) * 2.5;
    const zug = g.heim ? -a.tempo : Math.max(-a.tempo, Math.min(a.tempo, (d - halte) * 1.2)), um = g.heim ? 0 : g.seit * a.tempo * (0.6 + 0.25 * Math.sin(g.phase * 0.9 + g.nr));
    let vx = nx * zug - nz * um + ax0, vz = nz * zug + nx * um + az0, zy = 0;
    const Z = g.zack;
    if (Z) {
      const f = AUSWEICH.tempo * (Z.t / AUSWEICH.dauer);
      vx -= nz * Z.seite * f; vz += nx * Z.seite * f; zy = Z.hoch * f * 0.4;
      if ((Z.t -= dt) <= 0) g.zack = null;
    }
    g.gier = Math.atan2(-dx, -dz); g.phase += dt;
    const x0 = k.x, z0 = k.z;
    raum.bewege(k, vx * dt, vz * dt, 0.0001, extra, GRENZE);
    const weg = Math.hypot(k.x - x0, k.z - z0), soll = Math.hypot(vx, vz) * dt;
    g.eng = weg < soll * 0.5; g.vx = (k.x - x0) / Math.max(dt, 1e-4); g.vz = (k.z - z0) / Math.max(dt, 1e-4);
    g.hoch = g.eng ? Math.min(22, (g.hoch || 0) + 10 * dt) : Math.max(0, (g.hoch || 0) - 3 * dt);
    k.y += (sp.y + a.ueber + g.hoch + (g.heim ? 20 : 0) + Math.sin(g.phase * 1.7) * 0.5 + Math.sin(g.phase * 0.6 + g.nr) * 0.8 - k.y) * Math.min(1, 2 * dt) - zy * dt; k.vy = 0;
    g.tempo = weg / Math.max(dt, 1e-4);
    if (!g.sieht || g.heim || g.still || g.verwirrt > 0) { if (g.verwirrt > 0) g.verwirrt -= dt; g.salve = 0; g.angelegt = false; return; }
    if (g.salve > 0) { g.salveUhr -= dt; if (g.salveUhr <= 0) { g.salve--; g.salveUhr = 0.15; this._feuer(g, sp, a.bolzen, a.schaden); } return; }
    g.feuerUhr -= dt;
    if (!g.angelegt && g.feuerUhr > 0 && g.feuerUhr < 0.4) { g.angelegt = true; this.e.push({ typ: 'anlegen', g }); }
    if (g.feuerUhr > 0) return;
    if (this._feuernd >= this.schwer.schuetzen) g.feuerUhr = 0.3 + r() * 0.4;
    else { g.angelegt = false; g.salve = a.salve; this._feuernd++; g.salveUhr = 0; g.feuerUhr = (a.takt + r() * 1.2) * this.schwer.pause; }
  }

  // A robot at peace (ruht, set by the open city while nobody has done anything): it walks its round and looks past you.
  _ruhen(g, dt, extra) {
    const k = g.k; g.sieht = false; g.salve = 0; g.misst = 0;
    if (g.zustand === 'landet' && (g.uhr -= dt) <= 0) g.zustand = 'jagt';
    // somebody suspicious (offenspiel.js): it stops and turns towards them
    if (g.mustert) { g.zustand = 'jagt'; const soll = Math.atan2(k.x - g.mustert.x, k.z - g.mustert.z); g.gier += Math.atan2(Math.sin(soll - g.gier), Math.cos(soll - g.gier)) * Math.min(1, 4 * dt); this.raum.bewege(k, 0, 0, g.a.flug ? 0.0001 : dt, extra, GRENZE); g.tempo = 0; return; }
    // heard something: it goes and looks, then back to its round
    const H = g.horch && (g.horch.t -= dt) > 0 ? g.horch : (g.horch = null);
    const P = H || (g.streife && g.runde);   // a squad of the city (streifen.js): it sets the next spot itself, a post or the one in front
    let v = g.zustand === 'jagt' && !g.fest ? Math.min(1.3, g.a.tempo * 0.4) : 0, vx = 0, vz = 0;
    if (v) {
      if (!H && !g.streife && (!g.runde || (g.rundeUhr -= dt) <= 0)) { g.runde = { x: k.x + (this.r() - 0.5) * 40, z: k.z + (this.r() - 0.5) * 40 }; g.rundeUhr = 9 + this.r() * 9; g.wegUhr = 0; }
      const r = H || g.runde, weit = r ? Math.hypot(r.x - k.x, r.z - k.z) : 0;
      if (!r || weit < (P ? r.abstand ?? 1 : 2)) v = 0;   // there: stands and looks about until the next round
      else {
        if (P && (weit < 30 || this.raum.sicht(k.x, k.y + 0.6, k.z, r.x, k.y + 0.6, r.z))) g.ziel = r; else if ((g.wegUhr -= dt) <= 0 || !g.ziel) { g.wegUhr = 0.6; g.ziel = naechsterWeg(this, k, r); }
        const zx = g.ziel.x - k.x, zz = g.ziel.z - k.z, l = Math.hypot(zx, zz);
        if (l < 1 && g.ziel !== r) v = 0;
        else {
          if (P && r.abstand === 2) v = Math.min(g.a.tempo, v + (weit - 2) * 0.4);   // catches up with the one in front
          vx = zx / l * v; vz = zz / l * v; g.gier = Math.atan2(-vx, -vz);
        }
      }
      if (!v && P && r.blick) g.gier = Math.atan2(k.x - r.blick[0], k.z - r.blick[1]);
    }
    const x0 = k.x, z0 = k.z; this.raum.bewege(k, vx * dt, vz * dt, g.a.flug ? 0.0001 : dt, extra, GRENZE);
    g.tempo = v ? Math.hypot(k.x - x0, k.z - z0) / Math.max(dt, 1e-4) : 0; g.gang += g.tempo * dt;   // the legs move with the ground covered
  }
  // you touched one: it and every peaceful one close by stop being peaceful
  reize(g) {
    for (const n of [g, ...this.gegner]) if ((n === g || n.ruht) && Math.hypot(n.k.x - g.k.x, n.k.z - g.k.z) < 30) { n.ruht = false; n.gereizt = true; n.gemeldet = 5; n.wegUhr = 0; }
  }
  // Betäuben: der Roboter tut t Sekunden nichts (Bosse nicht)
  betaeube(g, t) {
    if (g.leben <= 0 || g.art === 'koloss' || g.boss) return false;
    g.starr = Math.max(g.starr || 0, t); g.salve = 0; g.schlag = 0;
    return true;
  }

  // Oskar's switch boxes: a lit street blinds Scouts (stays lit), a red light halts each Walker in reach once
  zone(art, x, z, r = art === 'licht' ? 24 : 20, t = art === 'licht' ? 600 : 6, halt = 4) { const o = { art, x, z, r, t, halt }; this.zonen.push(o); return o; }

  // Kettenzug: zieht den Roboter bis auf 'nah' Meter an (x, z) heran. Der Koloss ist zu schwer.
  ziehe(g, x, z, tempo, nah = 2.6, y = 0) {
    if (g.leben <= 0 || g.art === 'koloss' || g.boss) return false;
    const l = Math.hypot(x - g.k.x, z - g.k.z);
    g.zug = { x, z, y, tempo, nah, t: l / tempo + 0.3 }; g.stoss = null; g.salve = 0; g.schlag = 0;
    return true;
  }

  // Druckwelle: trifft alle Roboter im Umkreis (z. B. explodierende Rakete, später Fähigkeiten des Helden).
  flaeche(x, y, z, radius, schaden) {
    for (const g of this.gegner) { const d = Math.hypot(g.k.x - x, g.k.y + g.a.h / 2 - y, g.k.z - z); if (d < radius + g.a.r) this.treffe(g, schaden * (1 - 0.6 * d / (radius + g.a.r)), false, false); }
  }

  // co-op: each robot hunts the nearer living player; it only switches when the other one is clearly closer
  _jagd(g, held) {
    const p = this.partner;
    if (!p || p.tot) { g.jagtPartner = false; return held; }
    if (held.tot) { g.jagtPartner = true; return p; }
    const dh = Math.hypot(held.x - g.k.x, held.z - g.k.z), dp = Math.hypot(p.x - g.k.x, p.z - g.k.z);
    if (g.jagtPartner) { if (dh < dp * 0.7) g.jagtPartner = false; } else if (dp < dh * 0.7) g.jagtPartner = true;
    return g.jagtPartner ? p : held;
  }

  _feuer(g, sp, tempo, schaden, art, hoch) {
    const falsch = sp.falsch ? sp : null;
    const k = g.k, r = this.r;
    const x = k.x - Math.sin(g.gier) * (g.a.r + 0.2), z = k.z - Math.cos(g.gier) * (g.a.r + 0.2), y = k.y + g.a.h * (hoch || (g.a.flug ? 0.3 : 0.7));
    const weit = Math.hypot(sp.x - x, sp.z - z), flug = weit / tempo;
    // etwas vorhalten, aber nicht perfekt – wer in Bewegung bleibt, wird seltener getroffen
    const zx = sp.x + (sp.vx || 0) * flug * 0.55, zz = sp.z + (sp.vz || 0) * flug * 0.55, zy = sp.y + sp.h * 0.6;
    let dx = zx - x, dy = zy - y, dz = zz - z;
    const l = Math.hypot(dx, dy, dz) || 1, s = g.a.streu * l * this.schwer.streu * (g.blindStreu || 1) * (g.verwirrt > 0 ? 4 : 1) * (this._fuehrt && this._fuehrt.has(g) ? ROLLEN.anfuehrer.zielBesser : 1);
    dx += (r() - 0.5) * 2 * s; dy += (r() - 0.5) * 2 * s; dz += (r() - 0.5) * 2 * s;
    if (g.vorbei && !falsch) {   // Warnschuss: knapp seitlich vorbei
      g.vorbei = false;
      const h = Math.hypot(dx, dz) || 1, sd = r() < 0.5 ? -1 : 1, q = 1.8 + l * 0.04, px = -dz / h, pz = dx / h;
      dx += px * sd * q; dz += pz * sd * q; dy += 0.5;
    }
    const n = Math.hypot(dx, dy, dz) || 1;
    const ku = { x, y, z, vx: dx / n * tempo, vy: dy / n * tempo, vz: dz / n * tempo, schaden: schaden * this.staerke * (g.a.aegis ? sp.partner && sp.mass || this.mass : 1), rest: art === 'rakete' ? 6 : 3, art: art || 'bolzen', ziel: falsch || (sp.partner ? sp : null) };
    this.geschosse.push(ku);
    if (g.marken && this.nachSchuss) this.nachSchuss(g, ku);
    if (this.neuGeschosse) this.neuGeschosse.push({ s: ku, nr: g.nr });
    this.e.push({ typ: 'schuss', g, x, y, z, art: art || 'bolzen' });
  }

  // Krabbler: Weg übers Straßennetz, nah heran direkt; hält Abstand zu Nachbarn (Gitter, einmal je Runde gebaut); beißt.
  _krabbeln(g, dt, sp, extra) {
    const a = g.a, k = g.k, r = this.r, e = this.e;
    const dx = sp.x - k.x, dz = sp.z - k.z, weit = Math.hypot(dx, dz) || 0.001;
    g.wegUhr -= dt;
    if (g.wegUhr <= 0) {
      g.wegUhr = 0.45 + r() * 0.35;
      g.drinnen = this._innenZiel(g, k, sp);   // the hero (or this one) is in a building or below ground
      if (g.drinnen) g.wegUhr = 0.15;
      g.ziel = g.drinnen || (weit < 22 ? { x: sp.x, z: sp.z, direkt: true } : naechsterWeg(this, k, sp));
    }
    let zx, zz;
    if (weit < 22 && !g.drinnen) { zx = dx / weit; zz = dz / weit; } else { zx = g.ziel.x - k.x; zz = g.ziel.z - k.z; const l = Math.hypot(zx, zz) || 1; zx /= l; zz /= l; }
    let tempo = a.tempo * (g.tempoF || 1) * (this.klug ? 1.15 : 1) * (1 - KAELTE.bremse * (g.eis || 0));
    // Biss
    g.feuerUhr -= dt;
    const dran = weit < a.nah + sp.r && Math.abs(sp.y - k.y) < 1.6;
    if (dran) {
      tempo = 0;
      if (g.feuerUhr <= 0 && !sp.falsch && Math.abs(sp.y - k.y) < 1.6) {
        g.feuerUhr = a.takt * (0.85 + r() * 0.3); g.schlag = 0.2;
        e.push({ typ: 'spielerTreffer', schaden: a.schaden * this.staerke, art: 'biss', x: k.x, z: k.z, partner: !!sp.partner });
      }
    }
    if (g.schlag > 0) g.schlag -= dt;
    let vx = zx * tempo + -zz * g.spur * 0.08, vz = zz * tempo + zx * g.spur * 0.08;
    // Nachbarn wegdrücken
    const G = this._gitter, gz = 1.5;
    if (G) {
      const ix = Math.floor(k.x / gz), iz = Math.floor(k.z / gz), soll = a.r * 2 + 0.12;
      for (let ax = ix - 1; ax <= ix + 1; ax++) for (let az = iz - 1; az <= iz + 1; az++) {
        const L = G.get(ax * 65536 + az);
        if (!L) continue;
        for (const o of L) {
          if (o === g) continue;
          const px = k.x - o.k.x, pz = k.z - o.k.z, d = Math.hypot(px, pz);
          if (d < soll) { if (d > 1e-4) { const f = (soll - d) / soll * 7; vx += px / d * f; vz += pz / d * f; } else { vx += Math.cos(g.nr) * 3; vz += Math.sin(g.nr) * 3; } }
        }
      }
    }
    if (g.fest) vx = vz = 0;
    const schaut = Math.atan2(-dx, -dz);
    let dg = schaut - g.gier;
    while (dg > Math.PI) dg -= 2 * Math.PI;
    while (dg < -Math.PI) dg += 2 * Math.PI;
    g.gier += dg * Math.min(1, 10 * dt);
    const x0 = k.x, z0 = k.z;
    this.raum.bewege(k, vx * dt, vz * dt, dt, extra, GRENZE);
    g.tempo = Math.hypot(k.x - x0, k.z - z0) / Math.max(dt, 1e-4);
    g.gang += g.tempo * dt;
  }

  _baueGitter() {
    let G = null;
    for (const g of this.gegner) {
      if (!g.a.schwarm || g.zustand === 'tot') continue;
      if (!G) { G = this._gitterMap || (this._gitterMap = new Map()); G.clear(); }
      const key = Math.floor(g.k.x / 1.5) * 65536 + Math.floor(g.k.z / 1.5);
      let L = G.get(key); if (!L) G.set(key, L = []); L.push(g);
    }
    this._gitter = G;
  }

  // Inside a building (this.innen, from innen.js) robots follow the walk graph: through the front door,
  // up the stairs, through the flat door. Returns the next waypoint or null when no building is involved.
  _innenZiel(g, k, sp) {
    const spy = sp.y || 0;
    for (const bau of this.innen || []) {
      const ich = imBau(bau, k.x, k.z, k.y), er = imBau(bau, sp.x, sp.z, spy);
      if (!ich && !er) continue;
      if (!er && ich) { /* leaving: walk out the front door first */ }
      // more than one entrance: the one nearest to whoever is still outside
      const tor = bau.eingaenge && bau.eingaenge.map((q) => q.map((n) => bau.knoten[n])).sort((a, b) => { const p = ich ? sp : k; return Math.hypot(a[0].x - p.x, a[0].z - p.z) - Math.hypot(b[0].x - p.x, b[0].z - p.z); })[0];
      const aussen = tor ? tor[0] : bau.knoten.aussen;
      if (!ich) {
        const al = Math.hypot(aussen.x - k.x, aussen.z - k.z);
        if (al > 3.5) { const z = al < 22 ? aussen : naechsterWeg(this, k, aussen); return { x: z.x, z: z.z, direkt: true }; }
        // in front of the house: straight for the front door
        const t = tor ? tor[1] : bau.knoten.tuer || aussen;
        if (Math.hypot(t.x - k.x, t.z - k.z) > 0.6) return { x: t.x, z: t.z, direkt: true };
      }
      const von = ich ? { x: k.x, y: k.y, z: k.z } : aussen, nach = er ? { x: sp.x, y: spy, z: sp.z } : aussen;
      const weg = wegDurch(bau, von, nach);
      if (!weg.length) return null;
      if (weg.length === 1 || (er && Math.abs(spy - k.y) < 1.5 && g.sieht)) return { x: sp.x, z: sp.z, direkt: true };
      const n0 = weg[0], nah = Math.hypot(n0.x - k.x, n0.z - k.z) < 0.7 && Math.abs(n0.y - k.y) < 1;
      // already on the way from the first point to the second (stairs, long tunnels): do not turn back for the first
      const n1 = weg[1], ax = n1.x - n0.x, az = n1.z - n0.z, l = Math.hypot(ax, az) || 1, vor = ((k.x - n0.x) * ax + (k.z - n0.z) * az) / l, quer = Math.abs((k.x - n0.x) * az - (k.z - n0.z) * ax) / l;
      const n = nah || (vor > 0 && vor < l && quer < 1) ? n1 : n0;
      return { x: n.x, z: n.z, direkt: true };
    }
    return null;
  }

  // Breaker: which piece of cover to tear down. this.deckung = [{ x, z, r, weg }] (filled by the game each round).
  // Only cover close to the player counts – the cover the player is using.
  _deckungFuer(g, sp) {
    let best = null, bw = Infinity;
    for (const d of this.deckung) {
      if (d.weg) continue;
      // Funke's pressure tank (lockt): the Breaker tears down the nearest cover, and a tank lying close by comes first
      if (d.lockt) { const w = Math.hypot(d.x - g.k.x, d.z - g.k.z); if (w < BRECHER.lockt && w - 100 < bw) { bw = w - 100; best = d; } continue; }
      const zumHeld = Math.hypot(d.x - sp.x, d.z - sp.z);
      if (zumHeld > BRECHER.nahHeld) continue;
      const w = Math.hypot(d.x - g.k.x, d.z - g.k.z) + zumHeld * 0.5;
      if (w < bw) { bw = w; best = d; }
    }
    return best;
  }

  // opt.koeder: Scheinziel, auf das alle gewöhnlichen Roboter losgehen; opt.blind: letzte bekannte Stelle des getarnten Helden.
  // Beide tragen falsch: true – dort trifft kein Schlag den echten Helden. Bosse lassen sich nicht täuschen.
  schritt(dt, held, extra, opt) {
    this._feuernd = feuernde(this.gegner);
    const e = this.e = [], r = this.r, raum = this.raum;
    const schein = opt && (opt.koeder || opt.blind) || null;
    this._baueGitter();
    this.tick++; this.blicke = 6; this._extra = extra; this.zeit += dt; this.markiert = Math.max(0, this.markiert - dt); this.sturmUhr = Math.max(0, this.sturmUhr - dt);
    this.wracks = this.wracks.filter((w) => (w.t -= dt) > 0);
    this.lager = held && Math.hypot(held.vx || 0, held.vz || 0) < 1 ? this.lager + dt : 0;
    if (this.felder) this.felder = this.felder.filter((f) => (f.t -= dt) > 0);
    this.trupp.plane(dt, this, held, e); this.absprache.plane(dt, this);
    this._held = held && (held.k || held);
    // the squad leader's reach: robots near a living leader aim better
    this._fuehrt = null;
    for (const f of this.gegner) if (f.typ === 'anfuehrer' && f.leben > 0) for (const n of this.gegner) if (n !== f && Math.hypot(n.k.x - f.k.x, n.k.z - f.k.z) < f.a.fuehrtWeit) (this._fuehrt || (this._fuehrt = new Set())).add(n);
    this.zonen = this.zonen.filter((z) => (z.t -= dt) > 0);
    // --- Roboter
    for (let i = this.gegner.length - 1; i >= 0; i--) {
      const g = this.gegner[i], a = g.a, k = g.k;
      if (g.zustand === 'tot') {
        if (g.ruht) this.reize(g);   // down in one blow: the ones beside it still saw it
        this.gegner.splice(i, 1); e.push({ typ: 'tot', g });
        if (g.a.aegis) aegisTod(this, g);
        if (g.typ === 'anfuehrer') { let n = 0; for (const o of this.gegner) if (o !== g && Math.hypot(o.k.x - k.x, o.k.z - k.z) < g.a.fuehrtWeit) { o.verwirrt = g.a.verwirrt; n++; } if (n) e.push({ typ: 'verwirrt', g, n }); }
        if (g.offen > 0) for (const n of this.gegner) if (n !== g && Math.hypot(n.k.x - k.x, n.k.z - k.z) < 5) { this.zuende(n, 3); n.offen = Math.max(n.offen || 0, 2); }   // fällt ein Überhitzter, zündet er die Nachbarn an
        continue;
      }
      if (g.zustand === 'weg') { this.gegner.splice(i, 1); e.push({ typ: 'abgelaufen', g }); continue; }   // gone without a fight (the Engineer's turret, a Goliath you slipped past)
      g.imFeld = false;
      if (this.felder && this.felder.length) for (const f of this.felder) {
        if (f.feind || Math.hypot(k.x - f.x, k.z - f.z) >= f.r) continue;
        this.zuende(g, 3);
        if (f.dps > 0 && g.leben > 0 && !g.imFeld) {
          // the grenade's patch burns with its own damage (the 3 s afterburn starts when the robot leaves)
          g.imFeld = true;
          let w = f.dps * dt; const r = Math.min(g.ruestung || 0, w * 0.5); g.ruestung -= r; w -= r;
          w = Math.min(g.leben, w); g.leben -= w; this.schadenSumme += r + w; g.getroffen = Math.max(g.getroffen, 0.05);
          if (g.leben <= 0) { g.leben = 0; g.zustand = 'tot'; }
        }
      }
      if (g.ruht && (g.getroffen > 0 || g.starr > 0 || g.stoss || g.zug)) this.reize(g);   // whatever a hero did to it
      g.getroffen = Math.max(0, g.getroffen - dt);
      this.erhole(g, dt);
      if (g.friedlich) { g.tempo = 0; g.sieht = false; raum.bewege(k, 0, 0, dt, extra, GRENZE); continue; }   // your own squad, before it turns
      if (g.ruht) { this._ruhen(g, dt, extra); continue; }
      if (g.gesteuert) continue;   // ein Regler (z. B. Bosskampf) bewegt ihn gerade selbst
      if (g.stoss) {
        // zurückgeworfen: fliegt ein Stück, bremst ab, kann so lange nichts tun
        const s = g.stoss; s.t -= dt;
        if (g.geworfen > 0) {   // Granits Wurf: reißt mit, was er trifft
          g.geworfen -= dt;
          for (const n of this.gegner) if (n !== g && n.leben > 0 && !(g.mit || (g.mit = new Set())).has(n) && Math.hypot(n.k.x - k.x, n.k.z - k.z) < a.r + n.a.r + 0.4) {
            g.mit.add(n); const l = Math.hypot(s.x, s.z) || 1;
            this.treffe(n, 45, false, false, 2, { x: s.x / l * 12, z: s.z / l * 12, y: 4 });
          }
        }
        raum.bewege(k, s.x * dt, s.z * dt, a.flug ? 0.0001 : dt, extra, GRENZE);
        s.x *= Math.max(0, 1 - 5 * dt); s.z *= Math.max(0, 1 - 5 * dt);
        if (s.t <= 0) g.stoss = null;
        if (g.zustand === 'landet') g.zustand = 'jagt';
        continue;
      }
      if (g.zug) {
        // an der Kette: wird mit festem Tempo zum Helden gezogen (Kettenzug)
        const z = g.zug; z.t -= dt;
        const zx = z.x - k.x, zz = z.z - k.z, l = Math.hypot(zx, zz);
        if (l <= z.nah || z.t <= 0) g.zug = null;
        else { const s = Math.min(l - z.nah, z.tempo * dt); raum.bewege(k, zx / l * s, zz / l * s, a.flug ? 0.0001 : dt, extra, GRENZE); if (a.flug) k.y += (Math.max(1.2, z.y || 0) - k.y) * Math.min(1, 6 * dt); }
        if (g.zustand === 'landet') g.zustand = 'jagt';
        continue;
      }
      for (const z of this.zonen) {
        if (Math.hypot(k.x - z.x, k.z - z.z) > z.r) continue;
        if (z.art === 'licht' && g.art === 'spaeher') g.starr = Math.max(g.starr || 0, 0.25);   // blinded by the lamps: the Scout sags and measures nothing
        else if (z.art === 'ampel' && g.art === 'laeufer' && !(z.hielt || (z.hielt = new Set())).has(g)) { z.hielt.add(g); this.betaeube(g, z.halt || 4); }   // red light: the Walkers obey
      }
      if (g.starr > 0) {
        // betäubt oder eingefroren: steht still (Drohnen sacken ab), tut nichts
        g.starr -= dt; g.tempo = 0;
        raum.bewege(k, 0, 0, dt, extra, GRENZE);
        if (g.starr <= 0) { g.starr = 0; if (g.frost) { g.frost = false; g.eis = KAELTE.danach; e.push({ typ: 'taut', g }); } }
        if (g.zustand === 'landet') g.zustand = 'jagt';
        continue;
      }
      if (g.eis > 0) g.eis = Math.max(0, g.eis - KAELTE.tau * dt);
      const sp = schein && !g.boss ? schein : g.lockt || g.auftrag || (this.suche && !g.boss && this.suche(g)) || this._jagd(g, held);
      if (a.schwarm) { this._krabbeln(g, dt, sp, extra); continue; }
      const dx = sp.x - k.x, dz = sp.z - k.z, weit = Math.hypot(dx, dz) || 0.001;
      if (g.zustand === 'landet') {
        g.uhr -= dt; g.gier = Math.atan2(-dx, -dz);
        if (!a.flug) raum.bewege(k, 0, 0, dt, extra);
        if (g.uhr <= 0) g.zustand = 'jagt';
        continue;
      }
      if (a.jagd) { this._jagddrohne(g, dt, sp, extra); continue; }
      if (a.aegis) { aegisSchritt(this, g, g.zeitF ? dt * g.zeitF : dt, sp, extra); continue; }   // zeitF: time runs slower for this one (Chalk)
      // Sicht prüfen (nicht jede Runde – das ist teuer)
      g.sichtUhr -= dt;
      if (g.sichtUhr <= 0) {
        g.sichtUhr = 0.25 + r() * 0.15;
        const sahVorher = g.sieht;
        g.sieht = !sp.such && weit < (a.reichweite || 30) + 15 && raum.sicht(k.x, k.y + a.h * 0.8, k.z, sp.x, sp.y + sp.h * 0.6, sp.z) && !(this.verdeckt && this.verdeckt(k.x, k.y + a.h * 0.8, k.z, sp.x, sp.y + sp.h * 0.6, sp.z));   // verdeckt: steam and powder clouds (bruch.js)
        if (g.sieht && !sahVorher && (!g.gesehen || g.blind >= GEFUEHL.vorbeiPause)) g.vorbei = true;   // Bibel: neu entdeckt – der erste Schuss geht vorbei
        if (g.sieht) { g.blind = 0; g.gesehen = true; }
        // player's table – Walker (fire service clearance crew): says politely "Please step back." when it spots you
        if (g.art === 'laeufer' && g.sieht && !sahVorher) e.push({ typ: 'spricht', g });
      }
      // Scout (survey): measures you with a red beam; after a moment it calls the others to that spot
      if (g.art === 'spaeher') {
        g.misst = g.sieht && weit < (a.reichweite || 30) ? (g.misst || 0) + dt : 0;
        g.meldeUhr = Math.max(0, (g.meldeUhr || 0) - dt);
        if (g.misst > 0.9 && g.meldeUhr <= 0) {
          g.meldeUhr = 4;
          for (const n of this.gegner) if (n !== g && !n.a.flug && n.zustand !== 'tot' && Math.hypot(n.k.x - k.x, n.k.z - k.z) < 55) { n.gemeldet = 5; n.wegUhr = 0; }
          e.push({ typ: 'gemeldet', g });
        }
      }
      if (g.gemeldet > 0) g.gemeldet -= dt;
      if (!g.sieht) g.blind = (g.blind || 0) + dt;
      // Wohin?
      g.wegUhr -= dt;
      if (g.wegUhr <= 0) {
        g.wegUhr = 0.35 + r() * 0.2;
        // the squad only knows what it saw: unseen robots head for the last known spot and search around it
        const such = !g.sieht && !g.auftrag && !(g.gemeldet > 0) && !sp.falsch && sp === held ? this.trupp.suchOrt(g) : null;
        const hin = g.rueck > 0 ? g.rueckOrt : such || sp, hl = Math.hypot(hin.x - k.x, hin.z - k.z);
        const z = hin === sp ? ((g.sieht && weit < 45) || g.gemeldet > 0 ? sp : naechsterWeg(this, k, sp)) : hl < 25 ? hin : naechsterWeg(this, k, hin);
        g.ziel = z === hin ? { x: hin.x, z: hin.z, direkt: true } : z;
        if (such && Math.hypot(this.trupp.wissen.x - k.x, this.trupp.wissen.z - k.z) < 3 && !g.gesucht) { g.gesucht = true; this.trupp._ruf(e, g, 'suche'); }
        if (g.sieht) g.gesucht = false;
        g.drinnen = !a.flug && this._innenZiel(g, k, sp);
        if (g.drinnen) g.ziel = g.drinnen;
      }
      let zx = g.ziel.x - k.x, zz = g.ziel.z - k.z;
      const zl = Math.hypot(zx, zz) || 0.001;
      zx /= zl; zz /= zl;
      if (!g.ziel.direkt && zl > 6) { zx += -zz * g.spur * 0.02; zz += zx * g.spur * 0.02; }   // nicht alle auf einer Linie
      let vx = 0, vz = 0, tempo = a.tempo * (g.tempoF || 1) * (this.klug ? 1.15 : 1) * (1 - KAELTE.bremse * (g.eis || 0)), schaut = Math.atan2(-zx, -zz);
      const nx = dx / weit, nz = dz / weit;

      if (sp.schutz && g.art !== 'brecher') {
        // bible: the Legion never shoots at citizens. On the job it walks up to them and takes them in its middle.
        const seite = g.nr % 2 ? 1 : -1, hx = sp.hx ?? 0, hz = sp.hz ?? 1, ab = sp.r + 0.55;
        const px = sp.x - hz * seite * ab, pz = sp.z + hx * seite * ab, ax = px - k.x, az = pz - k.z, al = Math.hypot(ax, az) || 0.001;
        if (al < 14) { zx = ax / al; zz = az / al; }
        tempo *= al < 1.5 ? Math.min(1, al / 1.5) * (sp.gefangen ? 0.5 : 1) : 1.1;
        if (al < 0.25) tempo = 0;
        vx = zx * tempo; vz = zz * tempo; g.salve = 0;
        schaut = al < 1.5 ? Math.atan2(-hx, -hz) : Math.atan2(-zx, -zz);
      } else if (g.art === 'brecher') {
        // Breaker (demolition): tears down your cover, and when you come close it swings the hammer at you.
        // The hammer hurts you where it lands.
        const d = g.abriss;
        if (g.schlag > 0) {
          g.schlag -= dt; tempo = 0;
          if (g.aufSpieler) schaut = Math.atan2(-nx, -nz);
          else if (d) schaut = Math.atan2(-(d.x - k.x), -(d.z - k.z));
          if (g.schlag <= 0) {
            g.aufSpieler = false;
            e.push({ typ: 'schlag', g });
            const fx = -Math.sin(g.gier), fz = -Math.cos(g.gier), hx = k.x + fx * a.nah, hz = k.z + fz * a.nah;
            if (d && !d.weg && Math.hypot(d.x - k.x, d.z - k.z) < a.nah + d.r + 0.9) {
              d.weg = true;
              const l = Math.hypot(d.x - k.x, d.z - k.z) || 1;
              e.push({ typ: 'abriss', g, d, x: d.x, z: d.z, rx: (d.x - k.x) / l, rz: (d.z - k.z) / l });
            }
            if (!sp.falsch && Math.hypot(sp.x - hx, sp.z - hz) < BRECHER.trifft + sp.r && Math.abs(sp.y - k.y) < 2.5) e.push({ typ: 'spielerTreffer', schaden: a.schaden * this.staerke, art: 'schlag', x: k.x, z: k.z, partner: !!sp.partner });
            g.feuerUhr = a.takt; g.abriss = null; g.wahlUhr = 0;
          }
        } else {
          g.feuerUhr -= dt;
          g.wahlUhr = (g.wahlUhr || 0) - dt;
          if (g.wahlUhr <= 0 || (d && d.weg)) { g.wahlUhr = 0.5; g.abriss = this._deckungFuer(g, sp); }
          const z = g.abriss;
          if (!sp.falsch && weit < a.nah + 1.0 && Math.abs((sp.y || 0) - k.y) < 2.5) {
            // melee: you came too close
            tempo = 0; schaut = Math.atan2(-nx, -nz);
            if (g.feuerUhr <= 0) { g.schlag = 0.6; g.aufSpieler = true; e.push({ typ: 'ausholen', g }); }
          } else if (z) {
            const ax = z.x - k.x, az = z.z - k.z, al = Math.hypot(ax, az) || 0.001;
            if (al < 10 || g.sieht) { zx = ax / al; zz = az / al; schaut = Math.atan2(-zx, -zz); }   // far and blind: follows the street route to the player
            if (al < 14) tempo *= 1.5;
            if (al < a.nah + z.r) { tempo = 0; if (g.feuerUhr <= 0) { g.schlag = 0.6; e.push({ typ: 'ausholen', g }); } }
          }   // nothing to tear down: it walks straight at you
        }
        vx = zx * tempo; vz = zz * tempo;
      } else {
        const kaempft = g.sieht && weit < a.reichweite;
        // indoors on another floor: keep shooting if it sees you, but walk the stairs
        if (kaempft && g.drinnen && Math.abs((sp.y || 0) - k.y) > 1.5) { vx = zx * tempo; vz = zz * tempo; }
        if (kaempft) {
          schaut = Math.atan2(-nx, -nz);
          g.seitUhr -= dt;
          if (g.seitUhr <= 0) { g.seitUhr = 1.5 + r() * 2.5; g.seit = -g.seit; }
          const paar = g.partner && g.partner.leben > 0 && g.partner.zustand !== 'tot' ? g.rolle : null;
          const halte = (paar === 'geht' ? a.halte * LAEUFERPAAR.geht : a.halte) * (g.drinnen ? 0.25 : 1);   // indoors: rooms are small, they close in
          if (g.drinnen && Math.abs((sp.y || 0) - k.y) > 1.5) { /* walking the stairs, set above */ }
          else if (g.rueck > 0) { vx = zx * tempo * 1.2; vz = zz * tempo * 1.2; }   // falling back (taktik.js), still shooting
          else if (paar === 'sichert' && weit < a.reichweite * 0.95) { /* secures the corner: holds where it saw you and keeps you down */ }
          else if (g.platz && weit > halte * 0.55 && Math.hypot(g.platz.x - k.x, g.platz.z - k.z) > 2.5) {
            // flanking: walk to its slot around the player (taktik.js)
            const px = g.platz.x - k.x, pz = g.platz.z - k.z, pl = Math.hypot(px, pz);
            vx = px / pl * tempo; vz = pz / pl * tempo;
          }
          else if (weit > halte * 1.15) { vx = nx * tempo; vz = nz * tempo; }
          else if (weit < halte * 0.55) { vx = -nx * tempo * 0.6; vz = -nz * tempo * 0.6; }
          else { const f = a.flug ? 0.75 : 0.45; vx = -nz * g.seit * tempo * f; vz = nx * g.seit * tempo * f; }
          // Feuer (nicht, solange ein Großangriff läuft)
          if (g.still || g.verwirrt > 0 || g.ohneWaffe || g.typ === 'reparateur') { /* hält das Feuer (verwirrt, ohne Waffe, Reparateur) */ } else if (g.salve > 0) {
            g.salveUhr -= dt;
            if (g.salveUhr <= 0) { g.salve--; g.salveUhr = 0.13; this._feuer(g, sp, a.bolzen, a.schaden); }
          } else {
            g.feuerUhr -= dt;
            // a warning before the burst (Justin, 10 Dec: panic): the robot takes aim – a whine the player can react to
            if (!g.angelegt && g.feuerUhr > 0 && g.feuerUhr < 0.4 && !sp.falsch) { g.angelegt = true; e.push({ typ: 'anlegen', g }); }
            if (g.feuerUhr <= 0 && !g.boss && g.art !== 'koloss' && this._feuernd >= this.schwer.schuetzen) g.feuerUhr = 0.3 + r() * 0.4;   // Bibel: höchstens drei schießen zugleich
            else if (g.feuerUhr <= 0) { g.angelegt = false; g.salve = a.salve; this._feuernd++; g.salveUhr = 0; g.feuerUhr = (a.takt + r() * 0.9) * (g.taktF || 1) * this.schwer.pause; }
          }
        } else { vx = zx * tempo; vz = zz * tempo; g.salve = 0; }
        if (g.art === 'koloss') {
          // Raketen
          g.raketeUhr -= dt;
          if (g.sieht && !g.still && g.raketeUhr <= 0 && weit > 12) { g.raketeUhr = (7 + r() * 2) * (g.taktF || 1); for (let q = 0; q < 2; q++) this._feuer(g, sp, 17, a.rakete, 'rakete', 0.95); }
          // Stampfen (beim Boss übernimmt das der Bosskampf, mit Ankündigung)
          if (g.boss) { /* siehe boss.js */ } else if (g.stampf > 0) {
            g.stampf -= dt; vx = vz = 0;
            if (g.stampf <= 0) {
              e.push({ typ: 'stampf', g, x: k.x, z: k.z });
              if (!sp.falsch && weit < 8 && sp.boden !== false && sp.y - k.y < 0.6) e.push({ typ: 'spielerTreffer', schaden: a.stampf * this.staerke, art: 'stampf', x: k.x, z: k.z, partner: !!sp.partner });
              g.stampfUhr = 3.2;
            }
          } else {
            g.stampfUhr = (g.stampfUhr === undefined ? 1.2 : g.stampfUhr) - dt;
            if (weit < 6.5 && g.stampfUhr <= 0) { g.stampf = 0.7; e.push({ typ: 'ausholen', g }); }
          }
        }
      }
      // roles and lost parts (29 Dec)
      if (g.verwirrt > 0) { g.verwirrt -= dt; if (g.nr % 3) { vx = Math.sin(g.verwirrt * 2 + g.nr) * tempo * 0.6; vz = Math.cos(g.verwirrt * 1.7 + g.nr) * tempo * 0.6; } }
      if (g.typ === 'scharfschuetze') g.misst = g.sieht && weit < a.reichweite && !g.still && !(g.verwirrt > 0) && g.salve === 0 && g.feuerUhr < a.zielen ? a.zielen - g.feuerUhr : 0;
      if (g.typ === 'reparateur' && g.leben > 0) {
        g.heilUhr = (g.heilUhr || 0) - dt;
        if (g.heilUhr <= 0) { g.heilUhr = 0.5; let best = null, bq = 0.98; for (const o of this.gegner) { if (o === g || o.leben <= 0 || o.a.schwarm || o.boss) continue; const q = o.leben / (o.max || o.a.leben); if (q < bq && Math.hypot(o.k.x - k.x, o.k.z - k.z) < a.heilWeit) { bq = q; best = o; } } g.heilZiel = best; }
        const o = g.heilZiel;
        if (o && o.leben > 0) { o.leben = Math.min(o.max || o.a.leben, o.leben + a.heilt * dt); if ((o.ruestung || 0) < (o.a.ruestung || 0)) o.ruestung = Math.min(o.a.ruestung, o.ruestung + a.heilt * 0.5 * dt); if (Math.hypot(o.k.x - k.x, o.k.z - k.z) > a.heilWeit * 0.6) { const ax = o.k.x - k.x, az = o.k.z - k.z, al = Math.hypot(ax, az) || 1; vx = ax / al * tempo; vz = az / al * tempo; } }
      }
      if (g.typ === 'rufer' && g.sieht && !(g.verwirrt > 0)) { g.rufUhr -= dt; if (g.rufUhr <= 0) { g.rufUhr = a.rufTakt; e.push({ typ: 'ruf', g, n: a.rufN, x: k.x, z: k.z }); } }
      if (g.ohneWaffe && !sp.schutz && !sp.falsch) {
        // no gun arm: it comes to punch you
        vx = nx * tempo * 1.1; vz = nz * tempo * 1.1; schaut = Math.atan2(-nx, -nz);
        g.feuerUhr -= dt;
        if (weit < a.nah + 0.6 && Math.abs((sp.y || 0) - k.y) < 2) { vx = vz = 0; if (g.feuerUhr <= 0) { g.feuerUhr = 1.1; e.push({ typ: 'spielerTreffer', schaden: a.schaden * this.staerke, art: 'schlag', x: k.x, z: k.z, partner: !!sp.partner }); } }
      }
      // reactions (taktik.js): step out of burning ground, sidestep when aimed at
      if (g.flieht) { vx = g.flieht.x * tempo * 1.3; vz = g.flieht.z * tempo * 1.3; }
      else if (g.weich > 0 && g.weichDir) { vx = g.weichDir.x * tempo * TAKTIK.ausweichen.tempo; vz = g.weichDir.z * tempo * TAKTIK.ausweichen.tempo; }
      if (g.fest) vx = vz = 0;
      if (g.drehFix) schaut = g.gier;
      // Abstand zu anderen Robotern halten
      for (const o of this.gegner) {
        if (o === g || !!o.a.flug !== !!a.flug || o.a.schwarm) continue;
        const ax = k.x - o.k.x, az = k.z - o.k.z, d = Math.hypot(ax, az), soll = a.r + o.a.r + 0.25;
        if (d < soll && d > 1e-4) { const f = (soll - d) / soll * 5; vx += ax / d * f; vz += az / d * f; }
        else if (d <= 1e-4) { vx += Math.cos(g.nr) * 2; vz += Math.sin(g.nr) * 2; }
      }
      // Drehen (weich) und bewegen
      let dg = schaut - g.gier;
      while (dg > Math.PI) dg -= 2 * Math.PI;
      while (dg < -Math.PI) dg += 2 * Math.PI;
      g.gier += dg * Math.min(1, (g.art === 'koloss' ? 2.2 : 7) * dt);
      if (g.dach && g.sieht && k.y > g.dach.y - 1 && (g.dachT = (g.dachT || 0) + dt) < 25) {
        // on a roof (a Skyhook set it there): it holds the edge and shoots down; it only jumps when it lost you
        const d = g.dach, px = k.x + vx * 0.4 - d.cx, pz = k.z + vz * 0.4 - d.cz;
        if (Math.abs(px * d.c + pz * d.s) > d.hw - 0.9 || Math.abs(-px * d.s + pz * d.c) > d.hd - 0.9) vx = vz = 0;
      }
      const x0 = k.x, z0 = k.z;
      if (a.flug) {
        g.phase += dt;
        const y = a.flug + Math.sin(g.phase * 1.3) * 0.6;
        raum.bewege(k, vx * dt, vz * dt, 0.0001, extra, GRENZE);
        k.y += (y - k.y) * Math.min(1, 3 * dt); k.vy = 0;
      } else raum.bewege(k, vx * dt, vz * dt, dt, extra, GRENZE);
      g.tempo = Math.hypot(k.x - x0, k.z - z0) / Math.max(dt, 1e-4);
      g.gang += g.tempo * dt;
    }

    // --- Geschosse (co-op: they hit either player)
    this.fliegen(dt, this.partner && !this.partner.tot && !this.partner.selbst ? [held, this.partner] : [held], extra);   // selbst: the online partner works out the shots on its own screen, with its own shields and walls
    return e;
  }

  // Druckstoß (Funke): Schüsse im Kegel fliegen in Blickrichtung zurück und treffen ab jetzt Roboter. Liefert die Zahl
  reflektiere(o, d, weit, winkel) {
    const c = Math.cos(winkel); let n = 0;
    for (const s of this.geschosse) {
      if (s.freund) continue;
      const x = s.x - o.x, y = s.y - o.y, z = s.z - o.z, l = Math.hypot(x, y, z) || 1;
      if (l > weit || (x * d.x + y * d.y + z * d.z) / l < c) continue;
      const v = Math.hypot(s.vx, s.vy, s.vz);
      s.vx = d.x * v; s.vy = d.y * v; s.vz = d.z * v; s.freund = true; s.ziel = null; s.rest = Math.max(s.rest, 1.5); n++;
    }
    return n;
  }

  // Moves the robots' shots; 'ziele' are the players they can hit (none on a co-op guest: there they are only pictures).
  fliegen(dt, ziele, extra) {
    const e = this.e, raum = this.raum;
    for (let i = this.geschosse.length - 1; i >= 0; i--) {
      const s = this.geschosse[i];
      s.rest -= dt;
      const v = Math.hypot(s.vx, s.vy, s.vz) || 1, weg = v * dt, dx = s.vx / v, dy = s.vy / v, dz = s.vz / v;
      if (s.art === 'rakete' && !s.freund && (s.ziel || ziele[0])) {
        // Raketen lenken leicht nach
        const zp = s.ziel || ziele[0];
        const tx = zp.x - s.x, ty = zp.y + zp.h * 0.5 - s.y, tz = zp.z - s.z, tl = Math.hypot(tx, ty, tz) || 1, f = Math.min(1, 1.1 * dt);
        s.vx += (tx / tl * v - s.vx) * f; s.vy += (ty / tl * v - s.vy) * f; s.vz += (tz / tl * v - s.vz) * f;
      }
      let ende = s.rest <= 0, punkt = null;
      const wand = raum.strahl(s.x, s.y, s.z, dx, dy, dz, weg, extra);
      let t = wand ? wand.t : weg;
      { const tb = raum.bodenStrahl(s.x, s.y - 0.02, s.z, dx, dy, dz); if (tb < t) { t = Math.max(0, tb); ende = true; } }
      if (wand) { ende = true; if (wand.kasten.fangt) wand.kasten.fangt(s); }   // fangt: a wall with its own life (Chalk)
      // zurückgeworfen: trifft den ersten Roboter auf dem Weg
      if (s.freund) {
        const r = this.strahl(s.x, s.y, s.z, dx, dy, dz, t);
        if (r) { this.treffe(r.g, s.art === 'rakete' ? 150 : 25, false, false, 2); this.geschosse.splice(i, 1); e.push({ typ: 'einschlag', x: s.x + dx * r.t, y: s.y + dy * r.t, z: s.z + dz * r.t, held: false }); continue; }
      }
      // Spieler: Abstand der Flugstrecke zur Körperachse
      let wen = null;
      for (const sp of s.freund ? [] : ziele) {
        const px = sp.x - s.x, pz = sp.z - s.z;
        const u = Math.max(0, Math.min(t, px * dx + pz * dz));
        const qx = s.x + dx * u, qy = s.y + dy * u, qz = s.z + dz * u;
        if (Math.hypot(qx - sp.x, qz - sp.z) < sp.r + 0.18 && qy > sp.y - 0.1 && qy < sp.y + sp.h + 0.1) { ende = true; t = u; wen = sp; }
      }
      if (ende) {
        punkt = { x: s.x + dx * t, y: s.y + dy * t, z: s.z + dz * t };
        this.geschosse.splice(i, 1);
        if (s.art === 'rakete') {
          e.push({ typ: 'explosion', ...punkt, radius: 5 });
          for (const sp of s.freund ? [] : ziele) {
            const d = Math.hypot(punkt.x - sp.x, punkt.y - (sp.y + sp.h * 0.5), punkt.z - sp.z);
            if (d < 5) e.push({ typ: 'spielerTreffer', schaden: s.schaden * (1 - 0.7 * d / 5), art: 'rakete', x: punkt.x, z: punkt.z, partner: !!sp.partner });
          }
        } else {
          e.push({ typ: 'einschlag', ...punkt, held: !!wen });
          if (wen) e.push({ typ: 'spielerTreffer', schaden: s.schaden, art: 'bolzen', x: s.x - dx * 5, z: s.z - dz * 5, partner: !!wen.partner });
        }
        continue;
      }
      s.x += dx * weg; s.y += dy * weg; s.z += dz * weg;
    }
    return e;
  }
}
