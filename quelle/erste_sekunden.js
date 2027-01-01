// Mission 2, Seven Seconds. Data for the machine in kampagne.js and what its events do in the world.
// A part of the story (offenspiel.js TEILE): ereignisse by name (S: the Offenspiel; still: restoring after a checkpoint),
// and takt(S, dt) every step of the open world if it needs one.
export const SPRECHER = {
  aegis: { name: 'AEGIS broadcast', farbe: '#ff5a4a' }, relief: { name: 'HELIOS Relief', farbe: '#8fd8ff' }, frau: { name: 'Woman', farbe: '#e8dcc0' },
};

export const SEKUNDEN = {
  id: 'sekunden', nummer: 2, titel: 'Seven Seconds', unter: 'Brooklyn · 08:42', kapitel: 1, stadt: 'brooklyn', start: [20, 29], blick: [38, 34], zeit: 'gold', himmel: 'eskalation', tipper: 'ruiz',
  schluss: 'BROOKLYN', stadtfrei: true,
  schritte: [
    { typ: 'sicher', cp: 'CP05' },   // right after the seven seconds
    { typ: 'szene', szene: 'aufstehen', waffen: 'keine', text: 'Get up', ereignis: [{ was: 'nachriss' }] },   // nach_dem_riss.js
    { typ: 'tue', waffen: 'axt', orte: [['truemmer', 26, 35.5], ['mensch', 25, 36.6], ['mensch', 34.5, 27.6], ['mensch', 14, 20.4], ['kasten', 10, 27, 'Cut the live wire']], nach: 'wache', text: 'Help the people', ereignis: [{ was: 'truemmerfeld' }],
      dabei: [{ wer: 'ruiz', text: 'Keller! Talk to me! Everybody who can walk, to the station. Everybody else, we carry.' }, { wer: 'funke', text: 'You are all right. Look at me. The station is right there, red doors, go.' }] },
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
    { typ: 'tue', helios: 'tragen', orte: [['mensch', 34, 33.5]], nach: [28.4, 40.6], text: 'Work with them: get the injured man to the tent', dabei: [{ wer: 'relief', text: 'Thank you, firefighter. We will take good care of him.' }] },
    { typ: 'sicher' },
    { typ: 'funk', wer: 'relief', text: 'Please remain inside the perimeter. For your own safety.', ziel: 'Look at the avenue', ort: [13, 35], ereignis: [{ was: 'zaun' }] },
    { typ: 'geh', ort: [13, 35], radius: 4, text: 'Somebody is arguing at the new fence', dabei: [{ wer: 'frau', text: 'My daughter is two streets down. Let me through.' }, { wer: 'relief', text: 'Movement is not authorized.' }] },
    { typ: 'funk', wer: 'funke', text: 'She is going to get her kid. Step aside.', ziel: 'Stand by her' },
    { typ: 'funk', wer: 'relief', text: 'Thank you for your help, firefighter. Step back.', ziel: 'Stand by her', ereignis: [{ was: 'helfer' }] },
    { typ: 'funk', wer: 'aegis', text: 'Attention. Brooklyn is now a contamination zone. Return to your position or we will fire.', ziel: 'Stand by her', ereignis: [{ was: 'umschwung' }] },
    { typ: 'funk', wer: 'funke', text: 'You came here to help. Put the gun down.', ziel: 'Stand by her' },
    { typ: 'kampf', waffen: 'alle', ort: [14, 35], text: 'AEGIS opened fire: protect the people', zugleich: 3, aufstellung: [['trooper', 13, 32.5], ['trooper', 13, 37.5], ['trooper', 15.4, 36.4]], gegner: { trooper: 1 }, zuFuss: [10, 22], ereignis: [{ was: 'angriff' }, { was: 'schuss' }],
      tipp: 'A red line shows where a trooper aims. Step out of it.', dabei: [{ wer: 'ruiz', text: 'They are shooting at people! Keller, take them down!' }] },
    { typ: 'sicher' },
    { typ: 'sicher' },
    { typ: 'funk', wer: 'ruiz', text: 'Keller, they are loading people onto the Nine train. Her daughter is on it.', ziel: 'Get on the train' },
    { typ: 'zug', waffen: 'alle', text: 'Fight your way along the train', tipp: 'Slide under the low bridges. Stay on the roofs.', dabei: [{ wer: 'funke', text: 'Stay down, kid. I am coming.' }] },
    { typ: 'funk', wer: 'frau', text: 'She is here. You brought her back. Thank you. Thank you.', ziel: 'Listen' },
    { typ: 'funk', wer: 'funke', text: 'At 08:42 I had another girl by the wrist. Mia. By the carousel.', ziel: 'Remember' },   // the flashback (Justin, 30 Dec: the seven seconds stay at 08:42)
    { typ: 'funk', wer: 'funke', text: 'Then white. When I could see again I was holding half a bracelet.', ziel: 'Remember' },
    { typ: 'funk', wer: 'ruiz', text: 'Big white trucks on the bridge. They are not here to save us. They are here to keep us in.', ziel: 'Listen' },
    { typ: 'funk', wer: 'funke', text: 'Then we get people out ourselves.', ziel: 'Listen' },
    { typ: 'funk', wer: 'ruiz', text: 'Your hand is still smoking. What the hell are you now?', ziel: 'Listen' },
    { typ: 'funk', wer: 'funke', text: 'Still a firefighter.', ziel: 'Listen', waffen: 'keine' },
    { typ: 'funk', wer: 'ruiz', text: 'Good. Then the station door is open. Go where you are needed.' },
  ],
};

export const ERSTE_SEKUNDEN = {
  ereignisse: {
    truemmerfeld(S) { const B = S.bild; for (const [x, z, g] of [[30, 33.5, 1.2], [18.6, 24.6, 0.9], [34, 21.6, 1.1], [12.4, 31, 0.8], [27, 21.4, 0.7]]) B.truemmer(x, z, 'dauer', g); B.feuer(33, 20.4, 0.9, 'dauer');
      // the wreck of First Response, also after loading
      B.unfall(2.4, 10, 0.4 - Math.PI / 2, 'dauer', 5); if (!S.kasten) S.d.raum.dazu(S.kasten = { x0: 1.1, x1: 3.7, z0: 8.1, z1: 11.9, y0: 0, y1: 1.4 });
    },
    helfer(S, e, still) { const d = S.d, B = S.bild; const r = (S.relief || [])[2]; if (r) { const k = d.spieler.k; r.ziel = null; B.scharf(r, k.x, k.z); if (!still) { d.klang.schuss(); d.funken(k.x + 0.8, k.y + 0.3, k.z); d.spieler.beben = 0.4; } } },
    zaun(S, e, still) { const d = S.d, B = S.bild; B.zaun(10, 27, 43); (S.relief || []).slice(0, 2).forEach((r, i) => { const z = [13, [32.5, 37.5][i]]; if (still) r.o.position.set(z[0], r.hoch, z[1]); else r.ziel = z; }); const h = (S.relief || [])[2]; if (h) { if (still) h.o.position.set(15.4, h.hoch, 36.4); else h.ziel = [15.4, 36.4]; h.blick = [13, 35]; } S.frau = B.mensch(11.3, 35, 2, { gruppe: 'relief', gier: Math.PI / 2, farbe: '#b0564a' }); if (!still) d.klang.schwung(true); },
    umschwung(S, e, still) { const d = S.d, B = S.bild; for (const r of S.relief || []) B.scharf(r, 11.3, 35); if (!still) { d.klang.marker(true); d.bild.schlag(); } },
    schuss(S, e, still) { const d = S.d; if (S.frau) { const f = S.frau.fig; f.userData.hocke && f.userData.hocke(true); d.funken(f.position.x + 0.6, f.position.y + 0.2, f.position.z); } if (!still) { d.klang.schuss(); d.klang.explosion(8, 0.6); d.spieler.beben = 0.5; } },
    angriff(S) { const B = S.bild; for (const r of S.relief || []) B.weg(r); S.relief = []; },
    erwacht() {},   // Funke's awakening is told by the step itself
  },
};
