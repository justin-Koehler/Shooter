// The train fight of FRACTURE (infinity_zug.js) inside a story mission (Justin, 30 Dec: it has to be in the first 20 minutes).
// Same rules and train as in Infinity: fight along the roofs, slide under the low bridges, no Impossible Line.
// Clearing the roofs does not win it (doku/vorgaben/erste-20-minuten.md, section 12): the girl hides on the front car, a
// beam comes down, someone takes the weight (two knocks: let go), one short fight, and a drone reads her again.
import { zugRaum } from './infinity_zug.js';
import { Lastuebergabe } from './rettung.js';

// [seconds, who, line]
export const GESPRAECH = [[0.2, 'funke', 'Hey. I am Jonas.'], [3.4, 'funke', 'My friends call me Funke.'], [6.2, 'maedchen', 'That is a stupid name.'], [8.6, 'funke', 'Told them that too.']];
export const SCAN = [[0.5, 'voss', 'Hold still. Scanning the child.'], [5, 'voss', 'Her readings are back to normal.'], [9, 'voss', 'Unit three. Open the corridor.']];
export const KLOPFEN = 3.5;   // seconds after the lift: Diaz has it and knocks twice
const faellig = (L, von, bis) => L.filter(([t]) => von < t && t <= bis);

export class Zugkampf {
  constructor(d, bild) {
    this.aus = false; this.M = {}; this.bild = bild; this.phase = 'dach'; this.t = 0; this.uhr = 0; this.V = null; this.last = null;
    this.L = { d, P: { welle: 2, linieWar: true }, A: d.anzeige, K: d.klang, neu: (a, x, z) => d.gefecht.setze(a, x, z), _scherben() {}, _geschafft: () => { this._suche(); } };
    zugRaum.start(this.L, this.M);
  }
  schritt(dt) {
    if (this.aus) return; const d = this.L.d; d.kulisse.leben(dt);
    zugRaum.schritt(this.L, this.M, null, dt, d.gefecht.schlacht.gegner.filter((g) => g.leben > 0).length);
    if (this.aus || this.phase === 'dach') return;
    const vorher = this.t; this.t += dt; this._stelle();
    if (this.phase === 'finden' && (this.uhr -= dt) <= 0) { this.uhr = 1.6; this.L.K.blech(0.5, false); }   // something knocks against the wall
    if (this.phase === 'reden') { for (const [, wer, text] of faellig(GESPRAECH, vorher, this.t)) d.welt.funk(wer, text); if (this.t > 11.5) this._beben(); }
    if (this.phase === 'halten') {
      for (const bei of [KLOPFEN, KLOPFEN + 0.35]) if (vorher < bei && this.t >= bei) this.L.K.blech(1, false);
      if (vorher < KLOPFEN + 0.4 && this.t >= KLOPFEN + 0.4) this.L.A.hinweis('Two knocks. He has the weight.', 3);
    }
    if (this.phase === 'scan') { for (const [, wer, text] of faellig(SCAN, vorher, this.t)) d.welt.funk(wer, text); if (this.t > 12) this.ende(); }
  }
  // the roofs are clear: find her; in the second fight: the drone
  _suche() {
    if (this.phase === 'kampf') { this._weiter('scan'); this.V?.drohne(); this.L.K.marker(false); return; }
    if (this.phase !== 'dach') return; if (!this.bild) return this.ende();
    this._weiter('finden'); this.M.bruecken = []; this.V = this.bild.versteck(); this.L.A.banner('THE GIRL', 'She is hiding between the seats', 3, 'blau'); this.L.K.marker(false); this._stelle();
  }
  _weiter(phase) { this.phase = phase; this.t = 0; }
  _ort() { const Z = this.M.zug, q = Z.punkt(Z.n - 1, 4.8, 0.3); return { x: q.x, y: q.y, z: q.z, w: q.w }; }
  _stelle() { if (!this.V) return; const q = this._ort(); this.V.o.position.set(q.x, q.y, q.z); this.V.o.rotation.y = -q.w; }
  _beben() { this._weiter('beben'); this.V.balken(); const d = this.L.d; d.spieler.beben = 1.4; d.bild.schlag(); this.L.K.explosion(4, 0.6); d.welt.funk('funke', 'Get your head down!'); }
  // [F] on the train: kneel, lift, let go
  vor(S, druck) {
    if (this.aus || !['finden', 'beben', 'halten'].includes(this.phase)) return false;
    const q = this._ort(), k = this.L.d.spieler.k; if (Math.hypot(q.x - k.x, q.z - k.z) > 2.6 || Math.abs(q.y - k.y) > 2) return false;
    S.karte.griff({ finden: 'Kneel down', beben: 'Lift the beam', halten: 'Let go' }[this.phase]); if (!druck) return true;
    const d = this.L.d;
    if (this.phase === 'finden') this._weiter('reden');
    else if (this.phase === 'beben') { this._weiter('halten'); this.V.heben(); this.last = new Lastuebergabe(); this.last.druecke(); this.L.K.blech(0.7, false); d.welt.funk('diaz', 'Jonas! Hold it, I am coming.'); }
    else if (this.t < KLOPFEN + 0.35) this.L.A.hinweis('Not yet. Wait for two knocks.', 2);
    else { this.last.druecke(); this.last.druecke(); this.V.abgeben(); S.karte.griff(null); this._kampf(); }
    return true;
  }
  _kampf() {
    this._weiter('kampf'); const n = this.M.zug.n - 1;
    for (const [u, v] of [[-4, 0.6], [-5, -0.6], [-2, 0]]) zugRaum._robo(this.L, this.M, 'crawler', n, u, v);
    this.L.A.banner('THEY ARE CLIMBING UP', 'Keep them away from her', 2.4, 'rot'); this.L.A.hinweis(`${this.L.d.taste?.('super') || 'Q'}: your ultimate, if it is charged`, 4);
  }
  ende() { if (this.aus) return; this.aus = true; if (this.V) this.bild.weg(this.V); this.V = null; zugRaum.weg(this.L, this.M); this.L.d.kulisse.leeren(); }
}
