// STATION 9 – DIE KAPSEL (Justins Masterprompt, 31.12.): five story missions of their own inside the open city, with their own
// saved game. Data and rules only, no picture: station9spiel.js plays it, station9bild.js builds what stands around,
// tests/station9.test.mjs checks it. The German lines are Justin's where his text has them; the others are proposals.

export const S9_SPRECHER = {
  funke: { name: 'Funke', farbe: '#ff9a5a' }, chalk: { name: 'Chalk', farbe: '#9fe8b0' }, ruiz: { name: 'Ruiz', farbe: '#ffd27a' },
  oskar: { name: 'Oskar', farbe: '#d8c0a0' }, nora: { name: 'Nora', farbe: '#ffb0c8' }, levin: { name: 'Levin', farbe: '#e8dcc0' },
  gegner: { name: 'Mann', farbe: '#ff5a4a' }, aydin: { name: 'Frau Aydin', farbe: '#c9a8ff' }, tv: { name: 'Nachrichten', farbe: '#8fd8ff' },
  mara: { name: 'Mara', farbe: '#9fc8ff' }, ben: { name: 'Ben', farbe: '#b8c8a0' }, wehr: { name: 'Feuerwehrfrau', farbe: '#ffd27a' },
  nachbarin: { name: 'Nachbarin', farbe: '#ffb0c8' }, kind: { name: 'Kind', farbe: '#9fe8b0' }, alt: { name: 'Alter Mann', farbe: '#d8c0a0' }, bild: { name: 'Video', farbe: '#f5f1e6' },
};

// real places of the city, [x, z] in metres; all inside the small map (x -186..100, z -131..122)
export const ORT = {
  wand: [36, 69.6], rekorder: [31.2, 63], schreibtisch: [46, 65], seitentor: [30.8, 57], seitentorAussen: [28, 57], haupttor: [36.7, 42.5], rueckseite: [43, 73.6],
  unfall: [-83, 40.5], unfallNaehe: [-72, 38], kiosk: [-97, 9.6], kioskDrin: [-104, 9.6], uebergabe: [-95.5, 13],
  hochbahn: [-132, -37], treppe: [-95.8, 1], dachTuer: [-108, -1], wohnung: [-168.2, -76.8], tisch: [-167.9, -75.6],
  redaktion: [-158.6, -29.2], redaktionTisch: [-166.3, -17.3], tor: [-124, -33], benEnde: [-112, -32.6],
};
export const DACH_HOEHE = 8.3;   // the flat roof of the junk shop (stadt_grandavenue.js, 'restwert')
export const DACH = { x0: -112, x1: -99, z0: -3, z1: 5 };
// the floors of the two rooms (stadt_grandavenue.js, 'aydin' and 'zeitung'); ben watches from the barber's roof
export const WOHN_HOEHE = 3.45, RED_HOEHE = 0.45, BEN_DACH = [-140.2, -9, 12.95];

const F = (wer, text) => ({ wer, text });
const funk = (wer, text, ziel, mehr) => ({ typ: 'funk', wer, text, ziel, ...mehr });
const sz = (name, text, ort, mehr) => ({ typ: 'szene', name, text, ort, ...mehr });
const SICHER = { typ: 'sicher' };
const M = (id, nummer, titel, start, schritte, mehr) => ({ id, nummer, titel, unter: 'Station 9 – Die Kapsel', kapitel: 1, stadt: 'brooklyn', start, zeit: 'gold', himmel: 'prolog', tipper: 'ruiz', schluss: titel, schritte, ...mehr });

export const MISSIONEN = {
  s9_1: M('s9_1', 1, 'Der schlechteste Feuerwehrmann', ORT.wand, [
    SICHER,
    sz('wand', 'Schrubb die Brandstelle weg', ORT.wand),
    sz('rekorder', 'Nimm deinen Einsatzrekorder aus der Ladestation', ORT.rekorder),
    SICHER,
    { typ: 'geh', ort: ORT.unfallNaehe, radius: 16, text: 'Geh zu Oskar: Richtung Orange Street' },
    sz('unfall', 'Ein Unfall an der Kreuzung!', ORT.unfall),
    sz('rettung', 'Öffne die Fahrertür', ORT.unfall),
    sz('tragen', 'Bring Levin zu Ruiz vor den Kiosk', ORT.uebergabe),
    sz('uebergabe', 'Übergib Levin', ORT.uebergabe),
    SICHER,
    funk('ruiz', 'Die Feuerwehr übernimmt. Und Funke: Fass das Auto nicht noch mal an.', 'Atme durch'),
  ], { geber: 'Ruiz', stelle: 'Fire Station 9' }),
  s9_2: M('s9_2', 2, 'Das war meiner!', [-93, 9.6], [
    SICHER,
    sz('oskar', 'Geh in den Kiosk', ORT.kioskDrin),
    sz('diebstahl', 'Warte am Tresen', ORT.kioskDrin),
    SICHER,
    sz('jagd', 'Hol die Diebin ein', ORT.hochbahn),
    sz('abfangen', 'Die Kapsel', ORT.hochbahn),
    SICHER,
    sz('wagen', 'Schwarze Wagen', ORT.hochbahn),
    sz('deckung', 'Kämpf oder flieh zur Ladenstraße', ORT.treppe),
    SICHER,
    funk('chalk', 'Hier lang. Schnell, bevor die mehr werden.', 'Folge Chalk'),
  ], { geber: 'Nora', stelle: 'Grand Avenue kiosk', folgt: 's9_3' }),
  s9_3: M('s9_3', 3, 'Zwei Idioten, eine Kapsel', ORT.treppe, [
    SICHER,
    sz('treppe', 'Vor der abgebrochenen Treppe', ORT.treppe),
    sz('wechseln', 'TAB: Übernimm Chalk', ORT.treppe),
    sz('zeichnen', 'Zeichne ein Dreieck an der Treppe und spring aufs Dach', ORT.treppe),
    SICHER,
    sz('dach', 'Häng die Verfolger ab: zeichne ihnen eine Tür', ORT.dachTuer),
    sz('schuhe', 'Auf den Balkon', ORT.wohnung),
    sz('tee', 'Setz dich an den Tisch', ORT.tisch),
    SICHER,
    funk('aydin', 'Morgen ist auch noch ein Tag. Geht schlafen, ihr zwei.', 'Die Stadt gehört wieder dir'),
  ], { geber: 'Chalk', stelle: 'Broken stairs' }),
  s9_4: M('s9_4', 4, 'Schlechte Presse', [-154, -34], [
    SICHER,
    sz('zeitung', 'Geh zur Redaktion des Daily Pulse', ORT.redaktion),
    sz('video', 'Sieh dir Maras Video an', ORT.redaktionTisch),
    SICHER,
    sz('kamera', 'Da drüben bewegt sich etwas', ORT.redaktionTisch),
    sz('verfolgung', 'Schneidet ihm den Weg ab (TAB wechselt)', ORT.benEnde),
    SICHER,
    sz('ben', 'Sprich mit Ben', ORT.benEnde),
    funk('ruiz', 'Funke. Komm zur Wache. Sofort.', 'Zur Feuerwache 9'),
  ], { geber: 'Mara', stelle: 'Daily Pulse', zeit: 'tag' }),
  s9_5: M('s9_5', 5, 'Hausverbot', [43, 41], [
    SICHER,
    sz('suspendierung', 'Geh zu Ruiz an den Schreibtisch', ORT.schreibtisch),
    sz('schluessel', 'Draußen wartet Chalk', ORT.haupttor),
    sz('nacht', 'Wenn du bereit bist: an die Rückseite der Wache', ORT.rueckseite),
    SICHER,
    sz('einbruch', 'Hol die Aufnahme: Ladestation an der Westwand', ORT.rekorder),
    sz('aufnahme', 'Spiel die Originalaufnahme ab', ORT.rekorder),
    sz('stuhl', 'Ruiz', ORT.wand),
    sz('wandputzen', 'Geh, oder bleib und mach die Wand sauber', ORT.wand),
    funk('ruiz', 'Und jetzt raus hier, bevor ich es mir anders überlege.', 'Freie Erkundung'),
  ], { geber: 'Ruiz', stelle: 'Fire Station 9' }),
};
export const REIHE = ['s9_1', 's9_2', 's9_3', 's9_4', 's9_5'];
// where the next one is picked up in the free city (3 follows 2 at once)
export const EINSTIEG = { s9_1: [36, 66], s9_2: ORT.kiosk, s9_3: ORT.treppe, s9_4: [-154, -33], s9_5: [43, 41] };

// ---------- saved game (its own key, the campaign's stays untouched)
export const SPEICHER9 = 'station9';
export const leer9 = () => ({ v: 1, fertig: {}, aktiv: null, sicher: null, ort: null, held: 'funke', zeit: 'gold', kapsel: null, variante: null, gerettet: [], rekorder: 'funke', kopie: false, eingang: null, wand: false, mara: false, entdeckt: [], seiten: [], vertrauen: { station: 0, heights: 0, riverside: 0 }, rekord: {}, gesagt: {} });
export function lies9(json) {
  const s = leer9(); let g; try { g = JSON.parse(json || 'null'); } catch { g = null; }
  if (!g || typeof g !== 'object' || g.v !== 1) return s;
  for (const k of ['fertig', 'gesagt']) if (g[k] && typeof g[k] === 'object' && !Array.isArray(g[k])) s[k] = g[k];
  if (MISSIONEN[g.aktiv]) { s.aktiv = g.aktiv; const q = g.sicher; if (q && Number.isInteger(q.schritt) && Array.isArray(q.ort) && q.ort.every(Number.isFinite)) s.sicher = q; }
  if (Array.isArray(g.ort) && g.ort.length >= 2 && g.ort.every(Number.isFinite)) s.ort = g.ort;
  for (const k of ['held', 'zeit', 'kapsel', 'variante', 'rekorder', 'eingang']) if (typeof g[k] === 'string') s[k] = g[k];
  for (const k of ['kopie', 'wand', 'mara']) s[k] = !!g[k];
  if (Array.isArray(g.gerettet)) s.gerettet = g.gerettet.filter((x) => typeof x === 'string');
  return s;
}
// → the mission that can be started now, or null when the story is told
export const naechste = (s) => REIHE.find((id) => !s.fertig[id]) || null;

// ---------- the chase: the one in front never gets faster, waits a moment to look back, and can be caught
export class Jagd {
  constructor(weg, { tempo = 7.2, fang = 2.2, verloren = 45, frist = 3 } = {}) { Object.assign(this, { weg, tempo, fang, verloren, frist, i: 1, x: weg[0][0], z: weg[0][1], fern: 0, zustand: 'laeuft', schau: 0 }); }
  // p: the player { x, z } → 'laeuft' | 'gefangen' | 'entwischt' (lost: it waits at the end) | 'wartet'
  schritt(dt, p) {
    const d = Math.hypot(p.x - this.x, p.z - this.z);
    if (this.zustand === 'laeuft') {
      if (d < this.fang) return (this.zustand = 'gefangen');
      this.fern = d > this.verloren ? this.fern + dt : 0;
      if (this.fern > this.frist) { this.zustand = 'wartet'; [this.x, this.z] = this.weg.at(-1); return 'entwischt'; }
      let v = this.tempo * (d > 20 ? 0.7 : 1) * dt;
      while (v > 0 && this.i < this.weg.length) { const [a, b] = this.weg[this.i], l = Math.hypot(a - this.x, b - this.z); if (l <= v) { this.x = a; this.z = b; v -= l; this.i++; } else { this.x += (a - this.x) / l * v; this.z += (b - this.z) / l * v; v = 0; } }
      if (this.i >= this.weg.length) this.zustand = 'wartet';
    } else if (this.zustand === 'wartet' && d < this.fang + 1.5) return (this.zustand = 'gefangen');
    return this.zustand;
  }
}

// ---------- the night in the own station: unnoticed → suspicious → recognized
export const SICHT9 = { weit: 9, winkel: 0.9, laut: 7, reagiert: 0.8 };
export class Wahrnehmung {
  constructor() { this.zustand = 'unbemerkt'; this.uhr = 0; }
  // w: { x, z, gier } the colleague (looking along (sin, cos) of gier); p: { x, z }; laut: running or a loud door; frei: line of sight
  schritt(dt, w, p, laut = false, frei = true) {
    if (this.zustand === 'erkannt') return this.zustand;
    const dx = p.x - w.x, dz = p.z - w.z, d = Math.hypot(dx, dz), sieht = frei && d < SICHT9.weit && (d < 1.6 || (dx * Math.sin(w.gier) + dz * Math.cos(w.gier)) / d > Math.cos(SICHT9.winkel)), hoert = laut && d < SICHT9.laut;
    if (sieht || hoert) { this.uhr += dt * (sieht && d < 3 ? 2 : 1); this.zustand = this.uhr > SICHT9.reagiert && sieht ? 'erkannt' : 'verdacht'; }
    else { this.uhr = Math.max(0, this.uhr - dt * 0.5); if (!this.uhr) this.zustand = 'unbemerkt'; }
    return this.zustand;
  }
}

// what Ruiz says, by the way you came in
export const STUHL = { seitentor: 'Ich dachte, du nimmst das Seitentor.', leise: 'Du hast endlich gelernt, die Klinke unten zu halten.', haupttor: 'Klingeln wäre auch gegangen.', dach: 'Ich dachte, du nimmst das Seitentor.' };
// residents after the video (mission 4) until Mara has the proof
export const NACHREDE = [['Nachbar', 'Der war das doch. Hab ich gelesen.'], ['Nora', 'Lies weniger. Er hat den Jungen da rausgeholt.'], ['Nachbarin', 'Ich weiß nicht, was ich glauben soll.'], ['Kioskkunde', 'Kopf hoch, Funke. Wir kennen dich.']];
export const DIALOG = {
  wand: [F('ruiz', 'Weißt du, wie lange ich bei der Leitstelle erklären musste, warum unsere Wache brennt?'), F('funke', 'Hast du gesagt, wie schnell wir da waren?'), F('ruiz', 'Geh zu Oskar. Hol den Ersatzregler. Und heute fasst du in meiner Garage nichts mehr an.')],
};
