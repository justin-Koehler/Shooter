// What follows from a world event in the open world: wanted level, loot and pay, trust, the news. The sources (offenspiel.js,
// station9spiel.js) only say what happened; an event is delivered once, so it pays and raises the heat once. Pure wiring,
// tests/weltbus.test.mjs.
import { METRO } from './offenplan.js';

// heat per deed (offenwelt.js Alarm, 0–100); `wache`: a robot that guarded the spot of a call
export const HITZE = { erkannt: 13, angriff: 28, wrack: 9, abschuss: 9, wache: 4 };

// o: the open world (offenspiel.js) → disconnect
export function verbinde(o, bus) {
  const ab = [
    // wanted level
    ...['AEGIS_ATTACKED', 'AEGIS_DESTROYED', 'VEHICLE_DESTROYED'].map((art) => bus.hoere(art, (e) => { if (e.position) o.alarm.suche?.melde(e.position); }, 3)),
    bus.hoere('SUSPICIOUS_ACTIVITY', () => o.alarm.verdacht(), 2),
    bus.hoere('PLAYER_IDENTIFIED', () => { if (o.alarm.stufe === 0) o.alarm.tat(HITZE.erkannt); }, 2),
    bus.hoere('AEGIS_ATTACKED', () => o.alarm.tat(HITZE.angriff), 2),
    bus.hoere('VEHICLE_DESTROYED', () => o.alarm.tat(HITZE.wrack), 2),
    bus.hoere('AEGIS_DESTROYED', (e) => { if (e.daten.frei) o.alarm.tat(e.daten.wache ? HITZE.wache : HITZE.abschuss); }, 2),
    // what the groups think of it (ansehen.js)
    bus.hoere('*', (e) => o.ansehen?.ereignis(e)),
    // loot and pay
    bus.hoere('AEGIS_DESTROYED', (e) => o.handel.abschuss(e.daten), 1),
    bus.hoere('MISSION_COMPLETED', (e) => { if (e.daten.lohn) o.handel.lohn(e.daten.lohn, e.daten.lohnNach); }, 1),
    // trust, then the news
    bus.hoere('MISSION_COMPLETED', (e) => { const v = e.daten.vertrauen; if (!v) return; o._vertrauen(o.w.vertraue(v.v, v.n), v.nach); o.sichere(); }),
    bus.hoere('MISSION_COMPLETED', (e) => { if (e.daten.nachricht && METRO[e.daten.nachricht]) o.radio.push(e.daten.nachricht); }),
  ];
  return () => ab.forEach((f) => f());
}
