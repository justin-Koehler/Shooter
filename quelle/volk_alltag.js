// Who a resident is, what they do where they stop, and what they remember (Open World 2.0, section 7). Pure rules, no picture,
// tests/volk_alltag.test.mjs. volk.js walks them, volk_dinge.js shows what they hold. Kinds, weights and lines are our proposal.
// There is no clock in the game: the day has the phases of the sky (tag, abend, nacht).

// fear: how long they run · curiosity: how often they stop for a hero · brave: they watch a robot from afar instead of running
export const CHARAKTERE = {
  aengstlich: { furcht: 1.6, neugier: 0.1 }, neugierig: { furcht: 1, neugier: 0.9 }, mutig: { furcht: 0.5, neugier: 0.5, mutig: true },
  hilfsbereit: { furcht: 0.9, neugier: 0.3, hilft: true }, misstrauisch: { furcht: 1.1, neugier: 0.1, scheu: true },
  gleichgueltig: { furcht: 0.8, neugier: 0 }, heldenfan: { furcht: 0.8, neugier: 1, fan: true }, aegisfreund: { furcht: 1, neugier: 0.2, aegis: true },
};
const ARTEN = Object.keys(CHARAKTERE);
// trade → where they work (ort of volk_wege.ziele)
export const BERUFE = { pendler: 'bahn', haendler: 'laeden', handwerker: 'kreuzung', studentin: 'kiosk', rentner: 'ufer', bote: 'station' };
const BERUF = Object.keys(BERUFE), HEIM = ['station', 'laeden'];   // home is behind a shop front or down the subway

export function steckbrief(nr) {
  const art = ARTEN[(nr * 3 + 1) % ARTEN.length], beruf = BERUF[(nr * 5 + 2) % BERUF.length];
  return { id: `anw_${nr}`, art, ...CHARAKTERE[art], beruf, arbeit: BERUFE[beruf], heim: HEIM[nr % 2], erinnert: [] };
}

// how much a goal draws this person in this phase of the day
export function zug(p, zeit, ziel) {
  if (zeit === 'abend') return ziel.ort === 'ufer' || ziel.ort === 'kiosk' || ziel.tut === 'sitzen' ? 2 : 1;
  if (zeit === 'nacht' || zeit === 'dunkel' || zeit === 'stromlos') return ziel.offen && ziel.ort === p.heim ? 5 : ziel.offen ? 2 : 0.6;
  return ziel.ort === p.arbeit ? 3.5 : 1;
}

// what one does at a goal of kind tut; a name may stand twice to weigh more
const TUN = {
  sitzen: ['sitzen', 'zeitung', 'zeitung', 'tippen', 'essen'],
  stehen: ['stehen', 'telefon', 'kaffee', 'haende', 'schuhe', 'tippen'],
  schauen: ['haende', 'foto', 'stehen', 'kaffee'],
  telefon: ['telefon'], reden: ['reden'], bahn: ['tippen', 'haende', 'kaffee', 'telefon'],
};
export function taetigkeit(p, tut, r) {
  if (p.fan && tut === 'schauen') return 'foto';
  if (p.beruf === 'rentner' && tut === 'sitzen') return 'zeitung';
  const L = TUN[tut] || [tut]; return L[Math.floor(r() * L.length)];
}

// what a world event does to the opinion of somebody who saw it; an AEGIS friend sees the fight with the robots the other way
export const EINDRUCK = { CIVILIAN_RESCUED: 2, CIVILIAN_INJURED: -3, BUILDING_DAMAGED: -1, VEHICLE_DESTROYED: -1, AEGIS_DESTROYED: 1, AEGIS_ATTACKED: 0, MISSION_COMPLETED: 1, ROBBERY_STARTED: -2 };
export const MERKT = 5, WIEDER = 60;   // memories kept; seconds before the same deed counts again (no farming)
export function merke(p, e, uhr) {
  const roh = EINDRUCK[e.type]; if (roh === undefined) return false;
  const wert = p.aegis && e.type.startsWith('AEGIS_') ? -2 : roh, alt = p.erinnert.find((m) => m.was === e.type && m.held === e.heroId);
  if (alt && uhr - alt.t < WIEDER) return true;
  if (alt) p.erinnert.splice(p.erinnert.indexOf(alt), 1);
  p.erinnert.push({ was: e.type, held: e.heroId, wert, t: uhr }); if (p.erinnert.length > MERKT) p.erinnert.shift();
  return true;
}
export const meinung = (p) => p.erinnert.reduce((s, m) => s + m.wert, 0);

const ERZAEHLT = {
  CIVILIAN_RESCUED: 'I saw you get them out. Thank you.', CIVILIAN_INJURED: 'You hurt somebody. I was right there.', BUILDING_DAMAGED: 'You broke that wall. Who pays for it?',
  VEHICLE_DESTROYED: 'That truck burned right in front of me.', AEGIS_DESTROYED: 'You took that robot down. I saw it.', MISSION_COMPLETED: 'People are talking about what you did.', ROBBERY_STARTED: 'I saw that robbery. I saw you.',
};
// → the line about the strongest memory, or null
export function erzaehlt(p) {
  const m = [...p.erinnert].reverse().sort((a, b) => Math.abs(b.wert) - Math.abs(a.wert))[0]; if (!m) return null;
  if (p.aegis && m.was.startsWith('AEGIS_')) return 'AEGIS keeps us safe. You attack them.';
  return ERZAEHLT[m.was] || null;
}
