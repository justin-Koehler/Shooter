// Mission 2, Seven Seconds. Data for the machine in kampagne.js and what its events do in the world.
// A part of the story (offenspiel.js TEILE): ereignisse by name (S: the Offenspiel; still: restoring after a checkpoint),
// and takt(S, dt) every step of the open world if it needs one.
import { SAMMEL } from './erste_sammelpunkt.js';
import { GRENZE } from './erste_grenze.js';
import { ZUG } from './erster_zug.js';
import { SCHLUSS } from './neues_brooklyn.js';
export const SPRECHER = {
  aegis: { name: 'AEGIS broadcast', farbe: '#ff5a4a' }, relief: { name: 'HELIOS Relief', farbe: '#8fd8ff' }, frau: { name: 'Woman', farbe: '#e8dcc0' },
};

export const SEKUNDEN = {
  id: 'sekunden', nummer: 2, titel: 'Seven Seconds', unter: 'Brooklyn · 08:42', kapitel: 1, stadt: 'brooklyn', start: [20, 29], blick: [38, 34], zeit: 'gold', himmel: 'eskalation', tipper: 'ruiz',
  schluss: 'BROOKLYN', stadtfrei: true,
  schritte: [
    { typ: 'sicher', cp: 'CP05' },   // right after the seven seconds
    { typ: 'szene', szene: 'aufstehen', waffen: 'keine', text: 'Get up', ereignis: [{ was: 'nachriss' }] },   // nach_dem_riss.js
    { typ: 'tue', waffen: 'axt', orte: [['truemmer', 26, 35.5], ['mensch', 25, 36.6], ['mensch', 14, 20.4], ['kasten', 10, 27, 'Cut the live wire']], nach: 'wache', text: 'Help the people', ereignis: [{ was: 'truemmerfeld' }, { was: 'verletzte' }],
      dabei: [{ wer: 'ruiz', text: 'Keller! Talk to me! Everybody who can walk, to the station. Everybody else, we carry.' }, { wer: 'funke', text: 'You are all right. Look at me. The station is right there, red doors, go.' }] },
    { typ: 'szene', szene: 'sammel', waffen: 'keine', ort: SAMMEL, text: 'Two cannot walk. Get them to the station', ereignis: [{ was: 'versammelt' }] },
    { typ: 'sicher' },
    { typ: 'tue', waffen: 'axt', orte: [['feuer', 7.6, 27.6], ['hitze', 5.2, 25]], text: 'The bus shelter is burning, someone is behind it', ereignis: [{ was: 'erwacht' }],
      dabei: [{ wer: 'funke', text: 'No water. No hose. Fine. Then with my hands.' }], tipp: 'Stand in front of the big flame and hold the key. It will not hurt you.' },
    { typ: 'funk', wer: 'funke', text: 'That should have hurt. It went into me. The axe is glowing.', ziel: 'Look at the axe' },
    { typ: 'tue', orte: [['mensch', 4.4, 22.4]], nach: 'wache', text: 'Get the last one out' },
    { typ: 'sicher' },
    { typ: 'funk', wer: 'ruiz', text: 'Keller! Catch. We got rifles after the last anomaly. I never wanted you to need this.', ziel: 'Take the rifle', waffen: 'alle' },
    { typ: 'sicher', cp: 'CP06' },   // before the first Hollow
    { typ: 'geh', ort: [9, 25], radius: 3.5, text: 'A woman is calling someone at the bus stop', ereignis: [{ was: 'ben' }] },
    { typ: 'szene', szene: 'ben', text: 'Check on the man behind the sign' },   // erstes_hollow.js
    { typ: 'sicher' },
    { typ: 'geh', ort: [26, 27], radius: 6, text: 'Back to the station', dabei: [{ wer: 'ruiz', text: 'Something is coming up the subway stairs. Those are not people, Jonas.' }] },
    { typ: 'kampf', ort: [29, 25], text: 'Keep them away from the station', zugleich: 3, aufstellung: [['crawler', 29, 27], ['crawler', 33, 22]], gegner: { crawler: 2 }, zuFuss: [12, 24], taste: { k: ['V'], t: 'Axe' },
      tipp: 'They come low and fast. Step aside, then strike.', dabei: [{ wer: 'funke', text: 'What are you? What were you?' }] },
    { typ: 'sicher' },
    { typ: 'kampf', waffen: 'alle', ort: [30, 30], text: 'Hold the forecourt', zugleich: 4, aufstellung: [['drifter', 18, 22]], gegner: { crawler: 4 }, zuFuss: [14, 28], taste: { k: ['LMB'], t: 'Rifle – R lets the heat out' },
      tipp: 'The Drifter steps through its own rift. Watch the far end, not the near one.' },
    // HELIOS arrives (helios_kommt.js, section 10)
    { typ: 'sicher', cp: 'CP07' },
    { typ: 'geh', ort: [29, 40], radius: 4, text: 'Meet the relief team', ereignis: [{ was: 'helios' }],
      dabei: [{ wer: 'ruiz', text: 'HELIOS relief units. About time somebody came. Give them a hand, Keller.' }, { wer: 'relief', text: 'This is HELIOS Relief. Help is here. Please stay calm.' }, { wer: 'medic', text: 'Walking wounded to the tent. Stretchers first, everybody move.' }] },
    { typ: 'kampf', helios: 'kampf', waffen: 'alle', ort: [0, 48], text: 'Support the response team', zugleich: 2, vorhanden: true, gegner: { crawler: 1 }, zuFuss: [12, 24], ereignis: [{ was: 'heliosangriff' }],
      tipp: 'Shots glance off bare metal. Slide to change sides. E throws the pressure bottle: shoot it.', dabei: [{ wer: 'ruiz', text: 'Their squad is pinned on the avenue. Keller, help them out!' }] },
    { typ: 'sicher' },
    { typ: 'funk', helios: 'danach', wer: 'voss', text: 'Good work, firefighter. We will take it from here.', ziel: 'Listen' },
    { typ: 'funk', wer: 'funke', text: 'Then we could use a few more hands over there.', ziel: 'Listen' },
    { typ: 'funk', wer: 'voss', text: 'On their way.', ziel: 'Listen', ereignis: [{ was: 'haende' }] },
    { typ: 'funk', wer: 'relief', text: 'We are here to help. Please let us carry your injured.', ziel: 'Carry him together' },
    { typ: 'szene', szene: 'bahre', helios: 'tragen', ort: [28.4, 40.6], waffen: 'keine', text: 'Carry the injured man to the tent together', dabei: [{ wer: 'relief', text: 'Thank you, firefighter. We will take good care of him.' }] },
    { typ: 'sicher' },
    ...GRENZE, ...ZUG, ...SCHLUSS,   // sections 11 to 13: erste_grenze.js, erster_zug.js, neues_brooklyn.js
  ],
};

export const ERSTE_SEKUNDEN = {
  ereignisse: {
    truemmerfeld(S) { const B = S.bild; for (const [x, z, g] of [[30, 33.5, 1.2], [18.6, 24.6, 0.9], [34, 21.6, 1.1], [12.4, 31, 0.8], [27, 21.4, 0.7]]) B.truemmer(x, z, 'dauer', g); B.feuer(33, 20.4, 0.9, 'dauer');
      // the wreck of First Response, also after loading
      B.unfall(2.4, 10, 0.4 - Math.PI / 2, 'dauer', 5); if (!S.kasten) S.d.raum.dazu(S.kasten = { x0: 1.1, x1: 3.7, z0: 8.1, z1: 11.9, y0: 0, y1: 1.4 });
    },
    erwacht() {},   // Funke's awakening is told by the step itself
  },
};
