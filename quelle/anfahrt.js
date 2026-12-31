// Backup for somebody wanted comes down the real streets (Justin, 31 Dec: like in GTA, it spawns out of sight and drives up):
// an AEGIS troop transporter or a police car starts a few streets away, takes the shortest free way over the carriageways,
// stops near the hero and lets its people out. It drives itself, not on the lanes of the traffic: those are closed on Fulton
// Avenue round Station 9, where emergency vehicles weave through. Rules only, no picture.
import { STRASSEN, DIAGONALEN } from './stadtplan.js';
import { strassenHoehe } from './gelaende.js';

export const ANFAHRT = {
  nah: 12, halt: 60,        // m: it stops between these two from the hero
  startNah: 60, startWeit: 150, weg: [55, 300],   // m: where it may appear, and how long the drive may be
  tempo: 11, zug: 5,        // m/s, m/s² (braking and speeding up)
  geduld: 40,               // s on the way before it gives up
  takt: 0.45, bleibt: 3,    // s between two who get out; s the transporter stands after the last one
  fort: 70,                 // m: a vehicle that is done disappears beyond this, out of sight
};
const R = 2, BREIT = 1.3;   // grid of the streets (m), half width of the vehicle
const NACHBARN = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.41], [1, -1, 1.41], [-1, 1, 1.41], [-1, -1, 1.41]];

function aufStrasse(x, z) {
  for (const [ax, p, h, v, b] of STRASSEN) { const q = ax === 'x' ? x : z, l = ax === 'x' ? z : x; if (Math.abs(q - p) <= h - 1 && l >= v && l <= b) return true; }
  return DIAGONALEN.some(([, h, P]) => P.slice(1).some(([bx, bz], i) => { const [ax, az] = P[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * t, z - az - dz * t) <= h - 2; }));
}

export class Anfahrt {
  constructor(verkehr) { this.V = verkehr; this.L = []; this.zellen = new Map(); }
  // who is still sitting in a transporter
  wartet() { return this.L.reduce((n, a) => n + a.fracht.length, 0); }
  hat(typ) { return this.L.some((a) => a.typ === typ && !a.weg2); }

  _frei(i, j) {
    const s = i * 4096 + j; let f = this.zellen.get(s);
    if (f === undefined) { const x = i * R, z = j * R; this.zellen.set(s, f = aufStrasse(x, z) && this.V._frei(x, z, BREIT, strassenHoehe(x, z))); }
    return f;
  }
  // the free street cell nearest to (x, z), at least `ab` m away from it
  _zelle(x, z, ab, bis, frei = () => true) {
    let best = null, bw = bis;
    for (let i = Math.floor((x - bis) / R); i <= (x + bis) / R; i++) for (let j = Math.floor((z - bis) / R); j <= (z + bis) / R; j++) { const d = Math.hypot(i * R - x, j * R - z); if (d >= ab && d < bw && this._frei(i, j) && frei(i * R, j * R)) { bw = d; best = [i, j]; } }
    return best;
  }
  // every cell that can be reached from `von`, with the way length and the cell before it
  _flut(von) {
    const da = new Map([[von[0] * 4096 + von[1], { i: von[0], j: von[1], l: 0, vor: null }]]), offen = [von[0] * 4096 + von[1]];
    for (let n = 0; n < offen.length; n++) {
      const q = da.get(offen[n]); q.wartet = false; if (q.l > ANFAHRT.weg[1]) continue;
      for (const [di, dj, c] of NACHBARN) {
        const i = q.i + di, j = q.j + dj; if (!this._frei(i, j)) continue;
        const s = i * 4096 + j, l = q.l + c * R, alt = da.get(s);
        if (!alt) { da.set(s, { i, j, l, vor: q, wartet: true }); offen.push(s); } else if (l < alt.l - 0.01) { alt.l = l; alt.vor = q; if (!alt.wartet) { alt.wartet = true; offen.push(s); } }
      }
    }
    return da;
  }
  // a way from somewhere far and unseen to the cell `ziel` (hin) or from `ziel` out there → points [x, z], or null
  _weg(ziel, held, hin, naeher = 0) {
    const fern = (q) => Math.hypot(q.i * R - held.x, q.j * R - held.z);
    let L = [...this._flut(ziel).values()].filter((q) => q.l >= ANFAHRT.weg[0] - naeher && q.l <= ANFAHRT.weg[1] && fern(q) >= ANFAHRT.startNah - naeher && fern(q) <= ANFAHRT.startWeit);
    if (hin) L = L.filter((q) => !this.V.sichtbar(q.i * R, q.j * R));
    if (!L.length) return null;
    let q = L[Math.floor(this.V.r() * L.length)];
    const P = []; for (; q; q = q.vor) P.push([q.i * R, q.j * R]);
    if (!hin) P.reverse();
    // round off the steps of the grid
    for (let n = 0; n < 3; n++) for (let i = 1; i + 1 < P.length; i++) P[i] = [(P[i - 1][0] + 2 * P[i][0] + P[i + 1][0]) / 4, (P[i - 1][1] + 2 * P[i][1] + P[i + 1][1]) / 4];
    const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return { P, S, l: S[S.length - 1] };
  }

  // typ: 'aegis' | 'polizei'; fracht: who sits in it. false: no way there right now
  ruf(typ, fracht, held) {
    const V = this.V; if (!V.ort) return false;
    // each stops in a place of its own
    const belegt = this.L.filter((a) => !a.weg2).map((a) => a.weg.P[a.weg.P.length - 1]);
    const ziel = this._zelle(held.x, held.z, ANFAHRT.nah, ANFAHRT.halt, (x, z) => belegt.every((p) => Math.hypot(p[0] - x, p[1] - z) > 9)), weg = ziel && this._weg(ziel, held, true);
    if (!weg) return false;
    const w = V._wagen(typ);
    Object.assign(w, { dienst: true, b: { autos: [] }, res: null, her: null, v: ANFAHRT.tempo, a: 0, angst: 0, flucht: 0, leer: false, einsatz: true, willRaus: null, mensch: 99, auf: 0, im: 0, wart: 0, steht: 0, quer: 0, ds: 0, weg: 0, lenk: 0, bremse: 0, licht: 0, blinker: 0, blaulicht: 0.01, saat: Math.floor(V.r() * 1e6), nr: ++V.nr });
    w.farbe.set('#ffffff'); w.k.da = false; w.k.wagen = w; V.liste.push(w); V.dienst.push(w);
    const a = { typ, w, weg, s: 0, fracht: [...fracht], da: false, weg2: false, t: 0, uhr: 0, steht: 0, leute: [], nr: w.nr };
    this.L.push(a); this._stelle(a, 0); return true;
  }

  // both axles on the way, the body between them
  _punkt(W, s) {
    const { P, S } = W; let i = 0; while (i < S.length - 2 && S[i + 1] < s) i++;
    const l = S[i + 1] - S[i] || 1, t = (s - S[i]) / l;   // before the start and past the end it goes straight on
    return [P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t];
  }
  _stelle(a, dt) {
    const w = a.w, [fx, fz] = this._punkt(a.weg, a.s + w.va), [hx, hz] = this._punkt(a.weg, a.s + w.ha), u = -w.ha / (w.va - w.ha), r = Math.atan2(fz - hz, fx - hx), y = strassenHoehe(hx + (fx - hx) * u, hz + (fz - hz) * u), c = Math.cos(r), s = Math.sin(r);
    w.x = hx + (fx - hx) * u; w.z = hz + (fz - hz) * u; w.y = y;
    w.m.makeRotationY(-r).setPosition(w.x, y, w.z); w.weg += w.v * dt; if (w.blaulicht) w.blaulicht += dt * 2.3;
    const p = this.V.ort; w.nah = Math.hypot(w.x - p.x, w.z - p.z) < 45; w.k.stelle(w.x, y, w.z, r, dt || 0.02, w.nah);
    return [c, s];
  }
  // drive on; true once it stands at the end of its way
  _fahre(a, dt, held) {
    const w = a.w, c = Math.cos(w.k.a), s = Math.sin(w.k.a), vorn = (x, z, weit, quer) => { const u = (x - w.x) * c + (z - w.z) * s; return u > 0 && u < w.vorn + weit && Math.abs(-(x - w.x) * s + (z - w.z) * c) < w.breit + quer; };
    // the hero or another one of them in front of it
    const imWeg = held.y < w.y + 2.5 && vorn(held.x, held.z, 9, 0.8) || this.V.dienst.some((o) => o !== w && vorn(o.x, o.z, 8, 1.2));
    const soll = imWeg ? 0 : Math.min(ANFAHRT.tempo, Math.sqrt(2 * ANFAHRT.zug * Math.max(0, a.weg.l - a.s)));
    w.v = soll < w.v ? Math.max(soll, w.v - 2 * ANFAHRT.zug * dt) : Math.min(soll, w.v + ANFAHRT.zug * dt);
    w.bremse = w.v < 0.5 ? 1 : 0; a.s = Math.min(a.weg.l, a.s + Math.max(w.v, a.weg.l - a.s > 0.05 && !imWeg ? 0.6 : 0) * dt); this._stelle(a, dt);
    return a.weg.l - a.s < 0.1;
  }

  // the place beside the back of the vehicle where number n gets out
  _tuer(w, n) {
    const c = Math.cos(w.k.a), s = Math.sin(w.k.a), h = -w.hinten - 0.8 - Math.floor(n / 3) * 1.1, q = [-1.1, 1.1, 0][n % 3];
    return [w.x + c * h - s * q, w.z + s * h + c * q];
  }

  // d: { setze(art, x, z), aussteigen(x, z, blick) → figure, einsteigen(figure), ersatz(fracht) } · gesucht: somebody is still wanted
  schritt(dt, held, d, gesucht) {
    const V = this.V;
    for (let i = this.L.length - 1; i >= 0; i--) {
      const a = this.L[i], w = a.w;
      // taken out of the traffic (a jump across the map, the streets cleared)
      if (!V.liste.includes(w) || w.nr !== a.nr) { this._ende(i, d); continue; }
      const dist = Math.hypot(w.x - held.x, w.z - held.z);
      if (!gesucht && !a.weg2) this._heim(a, d, held);
      if (a.weg2) {   // done: it drives off and is gone once nobody sees it
        this._fahre(a, dt, held); if (dist > ANFAHRT.fort && !V.sichtbar(w.x, w.z) || (a.t += dt) > 60) this._ende(i, d);
      } else if (!a.da) {
        a.t += dt; a.steht = w.v < 0.4 ? a.steht + dt : 0;
        // there, or held up close enough (the hero in the road): they get out where it stands
        if (this._fahre(a, dt, held) || (dist < ANFAHRT.halt && a.steht > 2.5)) { a.da = true; w.v = 0; w.bremse = 1; }
        else if (a.t > ANFAHRT.geduld) { if (a.fracht.length) d.ersatz(a.fracht); this._ende(i, d); }
      } else {
        this._stelle(a, dt); a.uhr -= dt;
        if (a.typ === 'polizei') {
          // the officers get out, one each side, and stay with their car
          if (a.uhr <= 0 && a.leute.length < 2) { a.uhr = ANFAHRT.takt; const c = Math.cos(w.k.a), s = Math.sin(w.k.a), q = a.leute.length ? 1.5 : -1.5; a.leute.push(d.aussteigen(w.x - s * q, w.z + c * q, Math.atan2(held.x - w.x, held.z - w.z))); w.leer = true; }
          if (dist > ANFAHRT.startWeit && !V.sichtbar(w.x, w.z)) this._ende(i, d);
        } else if (a.uhr <= 0) {
          if (a.fracht.length) { const n = a.fracht.length, [x, z] = this._tuer(w, n - 1); d.setze(a.fracht.shift(), x, z); a.uhr = a.fracht.length ? ANFAHRT.takt : ANFAHRT.bleibt; }
          else this._heim(a, d, held);
        }
      }
    }
  }

  // officers get in, the vehicle takes a way out of here (or, without one, waits until nobody looks)
  _heim(a, d, held) {
    for (const f of a.leute) d.einsteigen(f);
    a.leute = []; a.fracht = []; a.weg2 = true; a.t = 0; a.w.leer = false; a.w.blaulicht = 0; a.w.einsatz = true;
    const von = this._zelle(a.w.x, a.w.z, 0, 8), weg = von && this._weg(von, held, false, 30);
    if (weg) { a.weg = weg; a.s = 0; } else a.weg = { ...a.weg, l: a.s };
  }
  _ende(i, d) {
    const a = this.L[i], w = a.w, V = this.V; this.L.splice(i, 1);
    for (const f of a.leute) d.einsteigen(f);
    V.dienst.splice(V.dienst.indexOf(w), 1);
    if (w.nr === a.nr && V.liste.includes(w)) V._weg(w);
  }
  leere(d) { while (this.L.length) this._ende(this.L.length - 1, d); }
}
