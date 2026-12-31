// What the people in the cars do about what happens (Justin, 31 Dec: like in GTA). Rules only, called by stadtverkehr.js;
// insassen.js draws them. Somebody who gets out runs with the same flight as the residents (volk.js, Leben.flucht).
export const ZIVIL = /^(limousine|taxi|taxi_offen|kleinwagen|kombi|lieferwagen|kastenwagen|helios)$/;
export const RAUS = { hoch: 4, mittel: 3, niedrig: 2, kartoffel: 1 };   // how many can be out of their cars at once
export const mut = (w) => { const q = w.saat % 10; return q < 4 ? 'angst' : q < 7 ? 'ruhig' : 'wut'; };
export const RUFE = {
  weg: { angst: ['Please. Just let me through.', 'Um. Hello? The road?'], ruhig: ['Hey! Watch it.', 'You are standing in the road.'], wut: ['Move it!', 'Get out of the road, hero!'] },
  knapp: { angst: ['Oh my god!'], ruhig: ['Whoa! Eyes open!'], wut: ['Are you out of your mind?!'] },
  drauf: { angst: ['No no no no!'], ruhig: ['Get off my roof!', 'That is not a bus stop!'], wut: ['My paint! Get down!'] },
  gefahr: { angst: ['Run!'], ruhig: ['I am out of here!'], wut: ['Not today!'] },
};
const NAH = 16;

// a line from behind the wheel, only near the player and never one on top of the other
export function ruf(V, w, art) {
  if (V.rufBis > V.uhr || !V.ort || Math.hypot(w.x - V.ort.x, w.z - V.ort.z) > NAH) return; V.rufBis = V.uhr + 4;
  const L = RUFE[art][mut(w)]; if (V.sag) V.sag(w.typ.startsWith('taxi') ? 'Cabbie' : 'Driver', L[(w.saat + V.nr) % L.length]);
}

// gets out of the car: 'flieht' runs from von, 'schimpft' stands by the door and shouts. → false: stays in
export function steigAus(V, w, art, von = null) {
  const L = V.leben; if (!L || w.leer || w.einsatz || !ZIVIL.test(w.typ) || V.zuFuss.length >= (RAUS[V.stufe] || RAUS.mittel) || w.v > 0.6) return false;
  const c = Math.cos(w.k.a), s = Math.sin(w.k.a), d = w.breit + 0.55;
  // the driver's door is on the left; the other side if a wall is in the way
  let x = w.x + s * d, z = w.z - c * d; if (!L.frei(w.x, w.z, x, z)) { x = w.x - s * d; z = w.z + c * d; }
  w.leer = true; w.schuettel = 0;
  V.zuFuss.push({ x, z, w: Math.atan2(c, s), az: art, art, t: 0, angst: art === 'flieht' ? 6 + V.r() * 4 : 0, lauf: 3.5, von: von ? [von.x, von.z] : [w.x, w.z], sw: 0, tuer: [x, z], wagen: w, nr: w.nr, saat: w.saat });
  ruf(V, w, art === 'flieht' ? 'gefahr' : 'weg'); return true;
}

// one car, every step: → { halt, tempo } (tempo: speed wished for, or null)
export function fahrerDenkt(V, w, dt, k, drauf) {
  if (w.leer) return { halt: true, tempo: null };
  const t = mut(w);
  // somebody stands in front of the bumper
  if (w.mensch < 90) {
    if (!w.knapp && w.v > 4 && w.mensch < w.v * w.v / 12 + 2) { w.knapp = true; w.hupUhr = 0; V._hupe(w); ruf(V, w, 'knapp'); }
    if (w.mensch < 6 && w.v < 0.4) { const vorher = w.im; w.im += dt; if (vorher <= 2.2 && w.im > 2.2) ruf(V, w, 'weg'); if (w.im > 6 && t === 'wut' && steigAus(V, w, 'schimpft')) w.im = 0; }
  } else { w.im = 0; w.knapp = false; }
  // somebody on the roof or the hood
  if (drauf) {
    if (w.auf === 0) { w.ruck = 0.5; w.hupUhr = 0; V._hupe(w); ruf(V, w, 'drauf'); }
    const vorher = w.auf; w.auf += dt;
    if (vorher <= 1.6 && w.auf > 1.6 && ZIVIL.test(w.typ) && !(t !== 'ruhig' && steigAus(V, w, t === 'angst' ? 'flieht' : 'schimpft', k))) w.schuettel = 6;
  } else w.auf = Math.max(0, w.auf - dt * 2);
  // shot at or blown up right beside a car that cannot get away
  if (w.willRaus && w.angst > 0 && steigAus(V, w, 'flieht', w.willRaus)) w.willRaus = null; else if (w.angst <= 0) w.willRaus = null;
  if (w.leer) return { halt: true, tempo: null };
  // shaking him off: gas, brake, gas, and from side to side
  if (w.schuettel > 0) { w.schuettel -= dt; return { halt: false, tempo: Math.sin(V.uhr * 2.4) > -0.3 ? 8 : 1.2 }; }
  return { halt: drauf, tempo: null };
}

// everybody who is out of a car
export function zuFussSchritt(V, dt, k) {
  const L = V.leben, Z = V.zuFuss;
  for (let i = Z.length - 1; i >= 0; i--) {
    const p = Z[i], w = p.wagen, da = w.nr === p.nr && V.liste.includes(w), fern = V.ort && Math.hypot(p.x - V.ort.x, p.z - V.ort.z), weg = () => { if (da) w.leer = false; Z[i] = Z[Z.length - 1]; Z.length--; };
    p.t += dt; p.sw *= Math.max(0, 1 - 8 * dt);
    if (p.angst > 0) { L.flucht(p, dt); continue; }
    if (!da) { p.art = 'geht'; p.az = 'geht'; if (fern > 35 || p.t > 25) weg(); else L._geh(p, p.x + Math.sin(p.w) * 2, p.z + Math.cos(p.w) * 2, 1.2, dt); continue; }
    // shouts as long as the reason is there, but not for ever
    if (p.art === 'schimpft' && p.t < 9 && k && (p.t < 2.5 || k.traeger === w.k || Math.hypot(k.x - w.x, k.z - w.z) < 5)) { p.az = 'schimpft'; L._dreh(p, Math.atan2(k.x - p.x, k.z - p.z), dt); if (Math.hypot(k.x - p.x, k.z - p.z) > 1.2 && Math.hypot(p.x - p.tuer[0], p.z - p.tuer[1]) > 0.3) p.art = 'zurueck'; continue; }
    // back to the car; in as soon as nobody is on it
    const d = Math.hypot(p.x - p.tuer[0], p.z - p.tuer[1]);
    if (d > 0.5) { p.az = 'geht'; L._geh(p, p.tuer[0], p.tuer[1], 1.7, dt); if (p.t > 30 && !V.sichtbar(w.x, w.z)) weg(); } else if (!(k && k.traeger === w.k)) weg(); else p.az = 'schimpft';
  }
}
