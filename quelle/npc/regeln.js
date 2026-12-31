// Residents with a mind (Justin, 31 Dec): profile, the actions the game can really play, the rules without a language model,
// and the check every answer has to pass. Pure data: the game (nora.js) and the local service (ki/) both use it.
export const PROFILE = {
  nora: {
    id: 'nora', name: 'Nora', alter: 42, beruf: 'Kioskbesitzerin an der Grand Avenue, wohnt über dem Kiosk',
    art: 'direkt, fürsorglich, humorvoll, wenig geduldig', sprache: 'schlagfertig, kommentiert alles',
    werte: { mut: 65, neugier: 80, freundlichkeit: 75, geduld: 35, vertrauen_funke: 85, vertrauen_helios: 20 },
    freunde: ['Ruiz', 'Oskar', 'Frau Aydin'], abneigungen: ['Diebstahl', 'beschädigte Einrichtung'],
    // what she already knows when a game starts (Justin's example); zeit 0 = from before the game
    erinnerungen: [
      ['lieferung', 'Funke hat mir vor drei Tagen bei einer Lieferung geholfen.', 8],
      ['kaffee', 'Chalk hat meinen Kaffee gestohlen.', 6],
      ['unfall', 'Vor meinem Laden ist ein Auto verunglückt.', 7],
      ['sperre', 'HELIOS hat gestern meine Straße abgesperrt.', 7],
      ['schulden', 'Oskar schuldet mir noch Geld.', 5],
    ].map(([id, text, gewicht]) => ({ id: 'start_' + id, text, gewicht, zeit: 0, quelle: 'erlebt' })),
  },
};

// name → what it means (the model reads this); ort: where she has to be for it
export const AKTIONEN = {
  weiterarbeiten: { was: 'vor dem Kiosk weiterarbeiten', ort: 'draussen' },
  kaffee_trinken: { was: 'eine Kaffeepause machen', ort: 'draussen' },
  winken: { was: 'dem Helden zuwinken', ort: 'draussen', braucht: 'held' },
  reden: { was: 'mit dem Helden reden', braucht: 'held' },
  rausschauen: { was: 'an der Tür stehen und nach draußen schauen', ort: 'tuer' },
  reingehen: { was: 'in den Kiosk gehen (Regen, Gefahr, Pause)', ort: 'drin' },
  ducken: { was: 'in Deckung gehen', braucht: 'gefahr' },
};
export const STIMMUNGEN = ['ruhig', 'froh', 'genervt', 'besorgt', 'neugierig'];
export const HELDNAMEN = { funke: 'Funke', chalk: 'Chalk', ori: 'Ori', ballast: 'Ballast' };

// z: { zeit, wetter, held, heldNah, gefahr, taetigkeit, durst, anlass }
export function verfuegbar(z) {
  if (z.gefahr) return ['ducken', 'reingehen'];
  return Object.keys(AKTIONEN).filter((n) => { const b = AKTIONEN[n].braucht; return !b || (b === 'held' && z.heldNah); });
}

export function schema(erlaubt) {
  return {
    type: 'object', additionalProperties: false, required: ['action', 'emotion', 'dialogue'],
    properties: { action: { type: 'string', enum: erlaubt }, emotion: { type: 'string', enum: STIMMUNGEN }, dialogue: { type: 'string' } },
  };
}

// an answer from anywhere → a decision the game may play, or null
export function pruefe(a, erlaubt) {
  if (!a || typeof a !== 'object' || !erlaubt.includes(a.action)) return null;
  return { action: a.action, emotion: STIMMUNGEN.includes(a.emotion) ? a.emotion : 'ruhig', dialogue: String(a.dialogue || '').replace(/\s+/g, ' ').trim().slice(0, 160) };
}

// without a model: the same input gives the same answer; n turns the lines over
export function entscheide(profil, z, erinnerungen = [], n = 0) {
  const erlaubt = verfuegbar(z), held = HELDNAMEN[z.held] || 'du', wahl = (L) => L[n % L.length];
  const e = (action, emotion, dialogue = '') => pruefe({ action: erlaubt.includes(action) ? action : erlaubt[0], emotion, dialogue }, erlaubt);
  if (z.gefahr) return e(z.anlass === 'ereignis' && profil.werte.mut > 80 ? 'reingehen' : 'ducken', 'besorgt', wahl(['Runter!', 'Nicht schon wieder vor meinem Laden!']));
  if (z.anlass === 'gespraech') {
    const weiss = (id) => erinnerungen.some((m) => m.id === id);
    const saetze = z.held === 'chalk' && weiss('start_kaffee') ? ['Du bezahlst heute zwei Kaffee. Einen schuldest du mir noch.']
      : z.held === 'funke' && weiss('start_lieferung') ? ['Funke! Die Kisten neulich, das vergesse ich nicht.', 'Na, wieder was zu schleppen? Ich hätte da was.']
        : ['Kaffee ist heiß. Zeitung von heute.', 'HELIOS sperrt ab, und wer bezahlt meinen Ausfall?'];
    const neu = erinnerungen.find((m) => m.id.startsWith('kampf_'));
    return e('reden', 'froh', wahl(neu ? [neu.text.replace(/^Ich habe gesehen/, 'Ich hab gesehen'), ...saetze] : saetze));
  }
  if (z.anlass === 'nachher') return e('weiterarbeiten', 'genervt', 'Solange du meinen Laden stehen lässt.');   // Justin's line for her
  if (z.wetter === 'regen') return e('reingehen', 'genervt', 'Regen. Die Zeitungen!');
  if (z.anlass === 'held') return z.held === 'chalk' ? e('rausschauen', 'genervt', 'Finger weg vom Kaffee.') : e('winken', 'froh', `Hey, ${held}!`);
  if (z.durst > 60) return e('kaffee_trinken', 'ruhig', 'Fünf Minuten Pause.');
  return e(wahl(['weiterarbeiten', 'weiterarbeiten', 'rausschauen']), 'ruhig');
}

// keep what matters: one entry per id, small things fade after a day, at most 30
export function merke(liste, neu, jetzt) {
  const alle = new Map();
  for (const m of [...liste, ...neu]) if (!alle.has(m.id) && (m.gewicht >= 5 || !m.zeit || jetzt - m.zeit < 864e5)) alle.set(m.id, m);
  return [...alle.values()].sort((a, b) => b.gewicht - a.gewicht || b.zeit - a.zeit).slice(0, 30);
}
