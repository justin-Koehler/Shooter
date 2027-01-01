// Mission 04 · The Last Job, first part (doku/story/CAMPAIGN.md 04, doku/missions/04-the-last-job.md): down into the dark
// subway station, light it, find Patch in a vending machine, fetch three parts, keep AEGIS away while Patch charges.
// Pure data for the machine in kampagne.js, in Brooklyn metres. The collapsed tunnel and the five people are the second part.
// The wording of every line is a proposal.
import { TIEF } from './brooklynuntenplan.js';

export const JOB_SPRECHER = {
  patch: { name: 'Patch', farbe: '#42f5be' },
  ruiz: { name: 'Captain Ruiz', farbe: '#ff9a5a' },
  funke: { name: 'Funke', farbe: '#ffb02e' },
  trooper: { name: 'AEGIS Trooper', farbe: '#ff8a6a' },
};
const ROHR = { was: 'klopfen', zahl: 1, rohr: true };
const lampe = (x, z) => ['notlicht', x, z, 'Switch on the emergency light', TIEF];
export const AUTOMAT = [12.6, 10.4];   // the vending machine on the platform, Patch is stuck in it

export const JOB = {
  id: 'job', titel: 'The Last Job', unter: 'Brooklyn · Station 9, below', kapitel: 1, stadt: 'brooklyn',
  start: [30, 28], blick: [29, 14], schluss: 'The Last Job – to be continued.', tipper: 'funke',
  schritte: [
    { typ: 'setze' },
    { typ: 'sicher' },
    // 1 · The knocking
    { typ: 'geh', ort: [29.2, 9], radius: 5, tief: true, text: 'Follow the knocking down into the station', ereignis: [ROHR],
      dabei: [{ wer: 'ruiz', text: 'Somebody down there has been knocking on a pipe all night. Same rhythm. People get tired. This does not.' }, { wer: 'funke', text: 'One knock. Always one. All right, I am coming down.' }] },
    // 2 · Light
    { typ: 'tue', marke: 'lampen', orte: [lampe(27, 3.4), lampe(17.5, 8.2), lampe(8, 3.6)], text: 'Switch on the three emergency lights', ereignis: [ROHR],
      dabei: [{ wer: 'funke', text: 'Somebody swept the floor. Down here. Today.' }] },
    { typ: 'sicher' },
    // 3 · The find
    { typ: 'geh', ort: [10.6, 10.4], radius: 3, tief: true, text: 'Find the source of the knocking', ereignis: [ROHR],
      dabei: [{ wer: 'funke', text: 'Cables patched with lemonade labels. Somebody has been busy.' }] },
    { typ: 'funk', wer: 'patch', text: 'Hello, platform. Hello, person. Please hold. This machine owes a lady a lemonade.', ziel: 'Listen' },
    { typ: 'tue', marke: 'ziehen', orte: [['automat', 11.5, 10.4, 'Pull the robot out of the machine', TIEF]], text: 'Pull the robot out of the vending machine' },
    { typ: 'funk', wer: 'patch', text: 'Battery at one percent. That is still a percent.', ziel: 'Listen' },
    { typ: 'funk', wer: 'funke', text: 'That was you knocking? Why only once?', ziel: 'Listen' },
    { typ: 'funk', wer: 'patch', text: 'One knock means: still working. I did not have the power for two.', ziel: 'Listen' },
    // 4 · Three parts
    { typ: 'sammle', was: 'zelle', orte: [[7.2, 15.2, TIEF, 'Power cell'], [10.2, 13.6, TIEF, 'Fuse']], text: 'Find a power cell and a fuse on the platform',
      dabei: [{ wer: 'patch', text: 'I need a cell, a fuse and a core. The train has one, the kiosk has one. AEGIS has the third and will object.' }] },
    { typ: 'sicher' },
    { typ: 'kampf', ort: [36, 21], text: 'An AEGIS patrol carries the core – take it', zugleich: 3, gegner: { trooper: 2, hound: 1 }, zuFuss: [10, 22] },
    { typ: 'sammle', was: 'kern', orte: [[36, 21]], text: 'Pick up the core' },
    { typ: 'sicher' },
    // 5 · Written off
    { typ: 'halte', ort: [30, 29], radius: 10, sekunden: 45, takt: 12, zugleich: 5, gruppe: 2, text: 'Keep AEGIS off the stairs while Patch charges', gegner: { trooper: 5, hound: 2 }, zuFuss: [16, 30],
      dabei: [{ wer: 'trooper', text: 'Unit PT-CH-0009. Owner: none. Status: scrap. Step away from the scrap.' }, { wer: 'patch', bei: 32, text: 'I am not scrap. I have a list.' }, { wer: 'funke', bei: 20, text: 'You heard him. He has a list.' }] },
    { typ: 'kampf', ort: [30, 29], text: 'Clear the last of them', vorhanden: true, gegner: { trooper: 1 }, zuFuss: [14, 26] },
    { typ: 'geh', ort: [10.6, 10.4], radius: 3.5, tief: true, text: 'Go back down to Patch' },
    { typ: 'funk', wer: 'patch', text: 'Battery at forty percent. Thank you. Now the others.', ziel: 'Listen' },
    { typ: 'funk', wer: 'funke', text: 'What others?', ziel: 'Listen' },
    { typ: 'funk', wer: 'patch', text: 'Five people behind the collapsed tunnel. I knocked so they would know somebody was still working.', ziel: 'Listen', ereignis: [ROHR] },
    { typ: 'funk', wer: 'funke', text: 'Then we keep working.' },
  ],
};
