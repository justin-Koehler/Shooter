// The buildings you can enter. Each one replaces the grey block on its lot with a shell you walk through.
// Mission 1 (bible: "Innen (Wohnung, Treppenhaus)"): a tenement on W 44 ST with residents to get out before the dark minute.
import { Bau, MASS, FARBE } from './innen.js';

const G = MASS.geschoss;

// lot: { x, z, w, d, dreh } with +v towards the street (the front door side)
export function mietshaus(lot) {
  const B = new Bau('mietshaus', lot);
  const hu = lot.w / 2 - MASS.wand / 2, hv = lot.d / 2 - MASS.wand / 2;   // centre lines of the outer walls
  const iu = hu - MASS.wand / 2, iv = hv - MASS.wand / 2;                  // inner faces
  const Y = [0, G, 2 * G], dach = 3 * G, oben = dach + 0.6;
  const S = 1.6, mitte = 0.15;          // stairwell: inner half width, centre wall half thickness
  const vA = 0.5, vL = -1.5;            // flights run between v = 0.5 (vestibule side) and v = −1.5 (landing side)
  const vBack = -iv;                    // landings reach the back wall (window)
  const tuerV = 2.2;                    // flat doors from the vestibule
  const fx = [-7.2, -4, 4, 7.2];        // window axes of the flats

  // --- outer walls with windows and the front door
  const vorne = [B.tuer(0, 1.6)], hinten = [], seite = [];
  for (const [f, y] of Y.entries()) {
    for (const u of fx) vorne.push(B.fenster(u, 1.5, y));
    if (f > 0) vorne.push(B.fenster(0, 1.4, y));
    for (const u of [-5.5, 5.5]) hinten.push(B.fenster(u, 1.4, y));
    hinten.push(B.fenster(0, 1.2, y + 1.8, 0.9, 2.2));       // stairwell window at the half landing
    for (const v of [-3, 3]) seite.push(B.fenster(v, 1.3, y));
  }
  B.wandU(hv, -hu - MASS.wand / 2, hu + MASS.wand / 2, 0, oben, vorne, FARBE.aussen);
  B.wandU(-hv, -hu - MASS.wand / 2, hu + MASS.wand / 2, 0, oben, hinten, FARBE.aussen);
  B.wandV(-hu, -hv, hv, 0, oben, seite, FARBE.aussen);
  B.wandV(hu, -hv, hv, 0, oben, seite, FARBE.aussen);
  B.platte(-iu, iu, -iv, iv, dach + MASS.platte, FARBE.dach);
  B.kasten(-0.9, 0.9, hv + 0.15, hv + 1.4, 2.5, 2.7, FARBE.dach);                      // little canopy over the door

  // --- floors: the ground floor is the street level; upper slabs leave the stair void open
  B.kasten(-iu, iu, -iv, iv, 0, 0.02, FARBE.fliese, { koll: false });
  for (const y of Y.slice(1)) {
    B.platte(-iu, -S - mitte, -iv, iv, y);
    B.platte(S + mitte, iu, -iv, iv, y);
    B.platte(-S - mitte, S + mitte, vA, iv, y, FARBE.stein);
  }

  // --- stairwell: walls with the two flat doors per floor, flights, landings, centre wall, railings
  for (const [f, y] of Y.entries()) {
    const dg = [{ ...B.tuer(tuerV), unten: y, oben: y + MASS.tuerH }];
    B.wandV(-S - mitte, -iv, iv, y, y + G, dg, FARBE.treppenhaus);
    B.wandV(S + mitte, -iv, iv, y, y + G, dg, FARBE.treppenhaus);
    if (f < 2) {
      B.treppe(-S / 2 - mitte / 2, vA, '-v', S - mitte, 4, y);                         // flight A up to the half landing
      B.platte(-S, S, vBack, vL, y + 1.8, FARBE.stein);                                // half landing
      B.treppe(S / 2 + mitte / 2, vL, '+v', S - mitte, 4, y + 1.8);                   // flight B up to the next floor
      B.kasten(-mitte, mitte, vL, vA, y, y + G - 0.2, FARBE.treppenhaus);              // centre wall between the flights
      B.lampe(0, (vBack + vL) / 2, y + 1.8 + 2.9);
    }
    B.lampe(0, (vA + iv) / 2, y + G - 0.35);
  }
  // ground floor: under the first half landing and under flight B is a closed store
  B.kasten(-S, S, vBack, vL, 0, 1.5, FARBE.treppenhaus);
  B.kasten(mitte, S, vL, vA, 0, 1.75, FARBE.treppenhaus);
  // top floor: railing in front of the open stair void
  B.kasten(-S, -mitte, vA - 0.1, vA + 0.05, Y[2], Y[2] + 1.0, FARBE.messing);

  // --- flats: living room at the front, bedroom at the back, a door between; furniture
  for (const [f, y] of Y.entries()) {
    for (const sg of [-1, 1]) {
      const a = sg < 0 ? -iu : S + mitte + MASS.wand / 2, b = sg < 0 ? -S - mitte - MASS.wand / 2 : iu, m = (a + b) / 2;
      B.wandU(0, a, b, y, y + G, [{ ...B.tuer(m), unten: y, oben: y + MASS.tuerH }]);
      // living room: sofa, table, shelf
      B.kasten(m - 1.6, m + 0.4, 3.8, 4.7, y, y + 0.8, FARBE.stoff);
      B.kasten(m - 1.2, m + 0.0, 2.0, 2.9, y, y + 0.75, FARBE.moebel);
      B.kasten(sg < 0 ? a : b - 0.5, sg < 0 ? a + 0.5 : b, 0.6, 2.8, y, y + 2.0, FARBE.moebel);
      // bedroom: bed and wardrobe
      B.kasten(m - 1.0, m + 1.0, -iv, -iv + 2.1, y, y + 0.55, FARBE.bett);
      B.kasten(sg < 0 ? b - 0.65 : a, sg < 0 ? b : a + 0.65, -3.4, -1.0, y, y + 2.1, FARBE.moebel);
      B.lampe(m, 2.6, y + G - 0.35);
      B.lampe(m, -2.6, y + G - 0.35);
      // walk graph inside the flat: door from the vestibule → living room → bedroom door → bedroom
      const k = (sg < 0 ? 'w' : 'o') + f, v0 = 'v' + f;
      B.knot(k + 'd', sg * (S + mitte + 0.9), tuerV, y, [v0]);
      B.knot(k + 'l', m, 1.6, y, [k + 'd']);
      B.knot(k + 't', m, 0, y, [k + 'l']);
      B.knot(k + 's', m, -2.0, y, [k + 't']);
    }
  }

  // --- walk graph: street → door → vestibule → flights → landings → next vestibule
  B.knot('aussen', 0, hv + 3, 0);
  B.knot('tuer', 0, iv - 0.6, 0, ['aussen']);
  for (const [f, y] of Y.entries()) {
    B.knot('v' + f, 0, 2.6, y, f === 0 ? ['tuer'] : ['b' + (f - 1) + 'o']);
    if (f < 2) {
      B.knot('a' + f + 'u', -S / 2 - mitte / 2, vA + 0.6, y, ['v' + f]);
      B.knot('a' + f + 'o', -S / 2 - mitte / 2, vL - 0.5, y + 1.8, ['a' + f + 'u']);
      B.knot('l' + f, 0, (vBack + vL) / 2, y + 1.8, ['a' + f + 'o']);
      B.knot('b' + f + 'u', S / 2 + mitte / 2, vL - 0.5, y + 1.8, ['l' + f]);
      B.knot('b' + f + 'o', S / 2 + mitte / 2, vA + 0.6, y + G, ['b' + f + 'u']);
    }
  }
  // re-link the vestibules to the flats (the flats were knotted before the vestibules existed)
  for (const f of [0, 1, 2]) for (const k of ['w', 'o']) { const n = B.knoten[k + f + 'd']; const v = B.knoten['v' + f]; if (!v.nach.includes(n.id)) v.nach.push(n.id); }

  // --- residents (they are still inside when the lights go out) and named places
  B.person(-5.5, 3.0, Y[2], 'Mrs. Brandt, top floor');
  B.person(5.6, -2.4, Y[1], 'Emre and Elif');
  B.person(-5.2, -2.6, Y[0], 'the fish-shop owner, ground floor');
  B.ort('start', 0, 3.4, Y[2]);
  B.ort('treppenhaus', 0, 2.6, Y[0]);
  B.ort('tuer', 0, hv + 3, 0);
  // outside the front door, looking at the building: where mission 1 begins (the player does not start indoors)
  const [dx, dz] = B.orte.tuer;
  return B.ergebnis({ unten: 0, oben: oben + 0.5, start: { x: B.orte.start[0], z: B.orte.start[1], y: B.orte.start[2], gier: -lot.dreh },
    draussen: { x: dx, z: dz, y: 0, gier: Math.atan2(dx - lot.x, dz - lot.z) } });
}

// Chapter 1, mission 5 (Justin, 10 Dec): the Wave 44 studio house next to the Radio House – a lobby with the reception desk
// on the ground floor, the stairwell on the left, the studio with Benny's desk upstairs. The robots stand in the lobby.
export function funkhaus(lot) {
  const B = new Bau('funkhaus', lot);
  const hu = lot.w / 2 - MASS.wand / 2, hv = lot.d / 2 - MASS.wand / 2, iu = hu - MASS.wand / 2, iv = hv - MASS.wand / 2;
  const Y = [0, G], dach = 2 * G, oben = dach + 0.6;
  const S = 1.6, mitte = 0.15, uc = -iu + S + 0.2;      // stairwell along the left wall: centre line uc
  const vA = 0.5, vL = -1.5, vBack = -iv;
  // outer walls: a wide glass front with the door, studio windows upstairs
  const vorne = [B.tuer(0, 2.0), { ...B.fenster(-3.4, 2.6, 0, 0.4, 2.8) }, { ...B.fenster(3.4, 2.6, 0, 0.4, 2.8) }, B.fenster(-3, 2.2, G), B.fenster(3, 2.2, G)];
  const hinten = [B.fenster(2.5, 1.6, G)], seite = [B.fenster(2.5, 1.4, 0), B.fenster(-2.5, 1.4, G)];
  B.wandU(hv, -hu - MASS.wand / 2, hu + MASS.wand / 2, 0, oben, vorne, FARBE.aussen);
  B.wandU(-hv, -hu - MASS.wand / 2, hu + MASS.wand / 2, 0, oben, hinten, FARBE.aussen);
  B.wandV(-hu, -hv, hv, 0, oben, seite, FARBE.aussen);
  B.wandV(hu, -hv, hv, 0, oben, seite, FARBE.aussen);
  B.platte(-iu, iu, -iv, iv, dach + MASS.platte, FARBE.dach);
  B.kasten(-2.2, 2.2, hv + 0.15, hv + 1.6, 2.7, 2.9, FARBE.rot);                                // red canopy: WAVE 44
  // floors
  B.kasten(-iu, iu, -iv, iv, 0, 0.02, FARBE.fliese, { koll: false });
  B.platte(uc + S + mitte, iu, -iv, iv, G);
  B.platte(Math.max(-iu, uc - S - mitte), uc + S + mitte, vA, iv, G, FARBE.stein);
  // stairs: flight up to the half landing at the back, flight back to the studio floor
  B.treppe(uc - S / 2 - mitte / 2, vA, '-v', S - mitte, 4, 0);
  B.platte(uc - S, uc + S, vBack, vL, 1.8, FARBE.stein);
  B.treppe(uc + S / 2 + mitte / 2, vL, '+v', S - mitte, 4, 1.8);
  B.kasten(uc - mitte, uc + mitte, vL, vA, 0, G - 0.2, FARBE.putz);
  B.wandV(uc + S + mitte, -iv, vA, G, dach, [], FARBE.putz);                                      // studio side of the stair void
  B.kasten(uc - S, uc - mitte, vA - 0.1, vA + 0.05, G, G + 1.0, FARBE.messing);                 // railing at the top
  B.lampe(uc, (vBack + vL) / 2, 1.8 + 2.9);
  // lobby: reception desk, benches, the Wave 44 sign on the back wall
  B.kasten(-0.2, 3.4, 1.2, 2.2, 0, 1.1, FARBE.holz);
  B.kasten(2.2, iu - 0.4, 4.6, 5.2, 0, 0.45, FARBE.stoff);
  B.kasten(1.0, 4.6, -iv, -iv + 0.15, 1.6, 2.8, FARBE.rot);
  B.lampe(1.5, 3.5, G - 0.35); B.lampe(1.5, -3.0, G - 0.35);
  // studio: a glass wall, Benny's desk with the console and the microphone, the ON AIR lamp
  B.wandU(-0.8, uc + S + mitte + MASS.wand / 2, iu, G, dach, [{ ...B.tuer(iu - 1.6), unten: G, oben: G + MASS.tuerH }], FARBE.glas);
  B.kasten(1.0, 4.4, -4.2, -3.2, G, G + 0.8, FARBE.moebel);
  B.kasten(1.6, 3.8, -4.1, -3.5, G + 0.8, G + 0.95, FARBE.blech);
  B.kasten(2.6, 2.75, -3.6, -3.45, G + 0.95, G + 1.35, FARBE.blech);
  B.kasten(1.8, 3.6, -iv, -iv + 0.12, G + 2.2, G + 2.6, FARBE.rot);
  B.lampe(2.6, -3.0, dach - 0.35); B.lampe(2.6, 3.0, dach - 0.35);
  // walk graph: street → door → lobby → flights → studio
  B.knot('aussen', 0, hv + 3, 0);
  B.knot('tuer', 0, iv - 0.6, 0, ['aussen']);
  B.knot('lobby', 0, 3.0, 0, ['tuer']);
  B.knot('a0u', uc - S / 2 - mitte / 2, vA + 0.6, 0, ['lobby']);
  B.knot('a0o', uc - S / 2 - mitte / 2, vL - 0.5, 1.8, ['a0u']);
  B.knot('l0', uc, (vBack + vL) / 2, 1.8, ['a0o']);
  B.knot('b0u', uc + S / 2 + mitte / 2, vL - 0.5, 1.8, ['l0']);
  B.knot('b0o', uc + S / 2 + mitte / 2, vA + 0.6, G, ['b0u']);
  B.knot('flur', 2.0, 2.4, G, ['b0o']);
  B.knot('studio', 2.6, -2.2, G, ['flur']);
  B.ort('lobby', 1.0, 3.2, 0);
  B.ort('studio', 2.6, -2.0, G);
  B.ort('tuer', 0, hv + 3, 0);
  const [dx, dz] = B.orte.tuer;
  return B.ergebnis({ unten: 0, oben: oben + 0.5, start: { x: B.orte.lobby[0], z: B.orte.lobby[1], y: 0, gier: -lot.dreh },
    draussen: { x: dx, z: dz, y: 0, gier: Math.atan2(dx - lot.x, dz - lot.z) } });
}

// Which lot each building takes: the lot nearest to 'bei' (centre of the planned lot).
export const INNEN = [
  { name: 'mietshaus', bei: [-102.3, 144.3], baue: mietshaus },
  { name: 'funkhaus', bei: [50.2, -143.5], baue: funkhaus },
];
