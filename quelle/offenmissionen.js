// The missions of the first stage of the open world: First Response (erste_first.js), Seven Seconds (erste_sekunden.js),
// Lockdown from the plaza on, and one side mission.
// Pure data for the machine in kampagne.js. Lines after doku/story/drehbuch-erste-zehn-minuten.md and Justin's concept of 30 Dec;
// the wording is a proposal. Step 'tue': things to do with [F] held (offenwelt.js, Handgriffe): [what, x, z, prompt?].
import { LOCKDOWN, LOCKDOWN_SPRECHER } from './lockdown.js';
import { JOB, JOB_SPRECHER } from './letzterauftrag.js';
import { FIRST } from './erste_first.js';
import { SEKUNDEN, SPRECHER as SEKUNDEN_SPRECHER } from './erste_sekunden.js';
import { SPRECHER as NACHRISS_SPRECHER } from './nach_dem_riss.js';
import { SPRECHER as HELIOS_SPRECHER } from './helios_kommt.js';
import { SPRECHER as RETTUNG_SPRECHER } from './rettung.js';
import { SPRECHER as GRENZ_SPRECHER } from './erste_grenze.js';
import { SPRECHER as ZUG_SPRECHER } from './erster_zug.js';
import { SPRECHER as SCHLUSS_SPRECHER } from './neues_brooklyn.js';
import { SPRECHER as WACHE_SPRECHER } from './erste_wache.js';
import { SPRECHER as DANACH_SPRECHER } from './wache_danach.js';

export const OFFEN_SPRECHER = {
  ...LOCKDOWN_SPRECHER, ...JOB_SPRECHER,
  ruiz: { name: 'Captain Ruiz', farbe: '#ff9a5a' }, ...RETTUNG_SPRECHER, ...WACHE_SPRECHER, ...SEKUNDEN_SPRECHER, ...NACHRISS_SPRECHER, ...HELIOS_SPRECHER, ...GRENZ_SPRECHER, ...ZUG_SPRECHER, ...SCHLUSS_SPRECHER, ...DANACH_SPRECHER,
  zentrale: { name: 'Dispatch', farbe: '#8fd8ff' }, sal: { name: 'Old Sal', farbe: '#d8c0a0' },
  reyes: { name: 'METRO 9', farbe: '#9fc8ff' },
};
// Lockdown as it was, from the plaza: the avenue fight, the bodega, the refusal, Goliath. The first walk down the avenue falls away.
const LS = LOCKDOWN.schritte, ab = LS.findIndex((d) => d.typ === 'kampf' && d.aufstellung && d.aufstellung.some((a) => a[0] === 'drifter'));
export const AUSNAHME = {
  ...LOCKDOWN, id: 'ausnahme', nummer: 3, unter: 'Brooklyn · sealed off', start: [22, 33], blick: [6, 34], himmel: 'invasion', schluss: 'Lockdown complete',
  schritte: [LS[0], { typ: 'funk', wer: 'voss', text: 'Your first day, Keller. What did I tell you? Funke, raus da.', ziel: 'Answer the radio' }, { typ: 'funk', wer: 'voss', text: 'Keller. Voss. Those units at your station broke protocol. I pulled them back.', ziel: 'Answer the radio' },
    { typ: 'funk', wer: 'funke', text: 'They were herding people onto a train, Chief.', ziel: 'Answer the radio' },
    { typ: 'funk', wer: 'voss', text: 'You still call me Chief. Your squad holds a bodega on Fulton. Hollow only. Do that and your people stay safe.', ziel: 'Report to Fulton Avenue' }, { typ: 'sicher' }, ...LS.slice(ab)],
};

export const LICHTER = {
  id: 'lichter', nummer: '', titel: 'Lights in the Park', unter: 'Shore Park · Pavilion', kapitel: 1, stadt: 'brooklyn', start: [80, 100], zeit: null, himmel: 'invasion', tipper: 'zentrale', schluss: 'Lights in the Park complete',
  schritte: [
    { typ: 'funk', wer: 'sal', text: 'Forty years I play here on a Sunday. No lights, no people. Three boxes, son. My knees will not do it.', ziel: 'Switch on the park lights' },
    { typ: 'tue', orte: [['kasten', 63, 70], ['kasten', 78, 122], ['kasten', 90, 104]], text: 'Switch on the three light boxes', dabei: [{ wer: 'funke', text: 'I put out fires for a living. Now I turn lights on. Career change.' }] },
    { typ: 'sicher' },
    { typ: 'kampf', ort: [80, 106], text: 'The light draws them in: hold the pavilion', zugleich: 5, aufstellung: [['crawler', 70, 112], ['crawler', 90, 98]], gegner: { crawler: 4, drifter: 1 }, zuFuss: [14, 28] },
    { typ: 'geh', ort: [83.4, 99.5], radius: 6, text: 'Go to the pavilion' },
    { typ: 'funk', wer: 'sal', text: 'There. Now it is Sunday. Any requests?' },
  ],
};
export const OFFEN_MISSIONEN = { first: FIRST, sekunden: SEKUNDEN, ausnahme: AUSNAHME, job: JOB, lichter: LICHTER };
