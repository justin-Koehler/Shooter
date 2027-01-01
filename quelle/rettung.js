// The rescue at the car in First Response (P2.2 of doku/technical/ERSTE_20_BESTAND.md): the fire (unfallbrand.js), the door broken in
// stages with the axe, the weight handed over with two knocks, and the driver carried to safety. The last three are
// 'szene' steps (kampagne.js) that any mission can use again; the pictures are in rettungbild.js.
import * as B from './rettungbild.js';
import { handPose, grussPose, KLOPF_DAUER } from './rettunghand.js';
import { BRANDSZENEN, BRAND_ZEILEN } from './unfallbrand.js';

export const SPRECHER = { kollege: { name: 'Firefighter', farbe: '#ffb070' }, daniel: { name: 'Daniel', farbe: '#e8dcc0' } };

// everything said in the rescue (werkzeuge/figuren_liste.mjs gives each line a voice)
const Z = {
  klemmt: ['kollege', 'Door is jammed solid. Keller, the axe!'],
  ab: ['kollege', "It's off! Hold on, the frame is coming down on him."],
  rahmen: ['kollege', "I've got the frame. Get under it. Two knocks, then I let go."],
  hast: ['kollege', 'Got him?'],
  zweimal: ['kollege', 'Twice, Keller. Knock twice.'],
  habIhn: ['funke', 'Got him.'],
};
const WEG = [['funke', "Hey. What's your name?"], ['daniel', 'Daniel.'], ['funke', "Okay, Daniel. I'm Jonas. We're just going to walk over there."],
  ['daniel', 'My car …'], ['funke', 'Honestly? It looks pretty damn bad.'], ['daniel', "Heh … ow. Don't make me laugh."]];
const DANK = [['daniel', 'Thanks, Jonas.'], ['funke', 'Sure. But next time, take the train.']];
// Daniel's first words through the glass (unfallszene.js)
export const HALLO = [['daniel', 'Hello? Can you hear me?'], ['funke', "Yeah. I'm here. Stay with me."]];
export const ZEILEN = [...Object.values(Z), ...Object.values(BRAND_ZEILEN), ...WEG, ...DANK, ...HALLO];
const zeile = ([wer, text]) => ({ wer, text });

export const HIEBE = 4;              // axe blows until the door comes out
export const KLOPF_FENSTER = 3;      // seconds for the second knock
export const BEHANDLUNG = [23, 30];  // where the driver is taken

// Handing a weight over: take it, then knock twice. Only the second knock lets the other one let go.
export class Lastuebergabe {
  constructor() { this.gegriffen = false; this.klopfer = 0; this.fertig = false; this.uhr = 0; }
  // → 'greifen' | 'klopf' | 'uebergeben' | null
  druecke() {
    if (this.fertig) return null;
    if (!this.gegriffen) { this.gegriffen = true; return 'greifen'; }
    this.klopfer++; this.uhr = KLOPF_FENSTER;
    if (this.klopfer < 2) return 'klopf';
    this.fertig = true; return 'uebergeben';
  }
  // true: one knock alone, too long ago – it does not count
  schritt(dt) { if (this.fertig || this.klopfer !== 1 || (this.uhr -= dt) > 0) return false; this.klopfer = 0; return true; }
}

const TUER = [4.2, 9.8];   // where one stands at the driver door (no marker column that close)
export const RETTUNG = [
  { typ: 'szene', szene: 'loeschen', waffen: 'keine', text: 'Take the hose from the hydrant and put out the engine', tipp: 'Take the hose at the hydrant, then hold F and aim at the engine.' },
  { typ: 'szene', szene: 'bringen', was: 'sand', waffen: 'keine', text: 'Smother the burning fuel with sand', tipp: 'Sacks are in the box by the road. Throw one on each flame.' },
  { typ: 'szene', szene: 'bringen', was: 'kisten', waffen: 'keine', text: 'Clear the spilled load off the driver door', dabei: [zeile(BRAND_ZEILEN.kisten)] },
  { typ: 'szene', szene: 'tuer', waffen: 'axt', text: 'Break the driver door open with your axe', ereignis: [{ was: 'autoaus' }],
    dabei: [zeile(Z.klemmt)] },
  { typ: 'szene', szene: 'last', waffen: 'keine', text: 'Take the weight from your colleague', ereignis: [{ was: 'tueroffen' }],
    dabei: [zeile(Z.rahmen)] },
  { typ: 'szene', szene: 'trage', ort: BEHANDLUNG, waffen: 'keine', text: 'Get the driver out and to safety' },
];

const szene = (S) => { const s = S.d.lauf.art === 'kampagne' && S.d.lauf.kampagne?.s; return s && s.d.typ === 'szene' ? s : null; };
const abstand = (k, o) => Math.hypot(k.x - o[0], k.z - o[1]);

const SZENEN = {
  ...BRANDSZENEN,
  // blow by blow: the door gives way a bit more with each one
  tuer: {
    an(S, s) { s.n = 0; s.ruhe = 0; S.d.lauf.kampagne.w.marke(null); B.fahrer(S); B.kollege(S); S.d.anzeige.hinweis(S.d.handy ? 'FIRE: swing the axe at the door' : 'Left click: swing the axe at the door', 4); },
    hieb(S, s, k, gier, schwer) {
      if (s.n >= HIEBE || s.ruhe > 0 || abstand(k, TUER) > 3) return;
      const p = B.tuerPunkt(S), dx = p.x - k.x, dz = p.z - k.z;
      if ((dx * -Math.sin(gier) + dz * -Math.cos(gier)) / (Math.hypot(dx, dz) || 1) < 0.5) return;
      s.n = Math.min(HIEBE, s.n + (schwer ? 2 : 1)); s.ruhe = 0.3; B.hieb(S, s.n, HIEBE);
      if (s.n >= HIEBE) S._funk(...Z.ab);
    },
    schritt(S, s, dt) { s.ruhe -= dt; return s.n >= HIEBE && s.ruhe <= -0.6; },
  },
  // the colleague holds the frame; get under it and knock twice
  last: {
    an(S, s) { s.last = new Lastuebergabe(); s.nach = 0; B.fahrer(S); B.kollege(S); B.halten(S); },
    vor(S, s, druck) {
      const u = s.last; if (u.fertig || abstand(S.d.spieler.k, TUER) > 2.4) return false;
      S.karte.griff(!u.gegriffen ? 'Take the weight' : `Knock on the frame (${u.klopfer + 1}/2)`);
      if (!druck) return true;
      const was = u.druecke();
      if (was === 'greifen') { B.griff(S); S._funk(...Z.hast); }
      else { s.klopfZeit = KLOPF_DAUER; B.klopf(S, u.klopfer); if (was === 'uebergeben') { B.loslassen(S); S._funk(...Z.habIhn); S.karte.griff(null); } }
      return true;
    },
    schritt(S, s, dt) {
      if (s.klopfZeit > 0) s.klopfZeit -= dt;
      if (s.last.schritt(dt)) S._funk(...Z.zweimal);
      return s.last.fertig && (s.nach += dt) > 1.2;
    },
  },
  // pull him out, then walk him over: you steer, but not faster than he can manage
  trage: {
    an(S, s) { s.zug = 0; s.t = 0; s.traegt = false; B.fahrer(S); B.ziel(S, BEHANDLUNG); },
    vor(S, s, druck, haelt) {
      if (s.traegt || abstand(S.d.spieler.k, TUER) > 2.4) return false;
      s.haelt = haelt; S.karte.griff('Pull the driver out', s.zug); return true;
    },
    schritt(S, s, dt) {
      if (!s.traegt) {
        s.zug = Math.max(0, s.zug + (s.haelt ? dt / 1.6 : -dt * 0.6)); s.haelt = false;
        B.zieht(S, s.zug);
        if (s.zug < 1) return false;
        s.traegt = true; S.karte.griff(null); B.raus(S);
        S.d.lauf.kampagne.funkListe.push(...WEG.map(zeile));
        return false;
      }
      s.t += dt; const k = S.d.spieler.k;
      S.tempoF = 0.4 + 0.18 * Math.max(0, Math.sin(s.t * 3.7)) * (1 + Math.sin(s.t * 1.3)) / 2;   // uneven steps
      if (S.d.spieler.slide) S.d.spieler.slideEnde();
      B.stuetzen(S, s.t, dt);
      if (S.d.lauf.kampagne.funkListe[0]?.text === WEG[4][1]) B.schaut(S, B.tuerPunkt(S));   // "My car …": he looks back
      if (abstand(k, BEHANDLUNG) < 7) B.entgegen(S, dt);
      if (abstand(k, BEHANDLUNG) > 3) return false;
      S.tempoF = 1; B.abgeben(S, BEHANDLUNG); S.d.lauf.kampagne.funkListe.push(...DANK.map(zeile));
      S.w.s.gesagt.daniel = 1; S.d.lauf.gerettet = (S.d.lauf.gerettet || 0) + 1;   // he is in the save from now on
      S._sage('CIVILIAN_RESCUED', { ziel: 'daniel', ort: k });
      return true;
    },
  },
};

// the part for offenspiel.js (TEILE)
export const RETTUNGSTEIL = {
  ereignisse: {
    tueroffen(S) { S.bild.wagen?.tuer(1.15); },
    // loaded after the rescue: Daniel and the paramedic are where they were left (played live they are there anyway)
    daniel(S, e, still) { if (still) B.versorgt(S, BEHANDLUNG); },
  },
  szeneAn(S, d, s) { SZENEN[d.szene]?.an(S, s); },
  szene(S, d, s, dt) { return SZENEN[d.szene]?.schritt(S, s, dt); },
  vor(S, dt, druck, haelt) { const s = szene(S); return !!s && !!SZENEN[s.d.szene]?.vor?.(S, s, druck, haelt); },
  hieb(S, k, gier, schwer) { const s = szene(S); if (s) SZENEN[s.d.szene]?.hieb?.(S, s, k, gier, schwer); },
  takt(S, dt) {
    if (S.rettung?.getragen && szene(S)?.d.szene !== 'trage') { S.rettung.getragen = false; S.tempoF = 1; }   // left or restarted while carrying
    const jetzt = szene(S);
    if (S.schwer && jetzt?.d.szene !== 'bringen') { S.schwer = false; S.tempoF = 1; }
    else if (jetzt?.d.szene === 'bringen') S.schwer = true;
    B.takt(S, dt);
    S.tuerschlag = jetzt?.d.szene === 'tuer';   // main.js: the slow blow (axt.js)
    const sp = S.d.spieler, last = jetzt?.d.szene === 'last' && jetzt.last.gegriffen;   // under the weight the view sinks
    if (sp && (last || S.gesenkt > 0.001)) { const vor = S.gesenkt || 0; S.gesenkt = vor + ((last ? 0.14 : 0) - vor) * Math.min(1, 6 * dt); sp.auge += vor - S.gesenkt; }
    // Jonas' own hands (rettunghand.js); main.js shows them
    const s = szene(S), k = S.d.spieler?.k;
    S.handPose = s && k ? handPose(s.d.szene, s, S.uhr, abstand(k, TUER) <= 2.4) : grussPose(S.uhr - (S.gruss ?? -9));
  },
};
