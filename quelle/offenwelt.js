// The rules of the open world without any picture: what is open, what is done, how angry AEGIS is, how much a quarter trusts you.
// offenspiel.js connects them to the game; tests/offenwelt.test.mjs plays them without it.
import { Suche } from './fahndung.js';
import { HAUPT, NEBEN, EINSAETZE, LAEUFE, SICHER, SEITEN, VIERTEL_OFFEN, ALARM, VERTRAUEN } from './offenplan.js';

const klemm = (x, a, b) => Math.max(a, Math.min(b, x)), weg = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const NAH = 3.4, ENTDECKT = 38;   // metres: [F] works, the place counts as found

export const leererStand = () => ({ v: 1, fertig: {}, entdeckt: [], seiten: [], vertrauen: Object.fromEntries(VIERTEL_OFFEN.map((v) => [v, 0])), rekord: {}, aktiv: null, sicher: null, ort: null, held: 'funke', zeit: 'gold', gesagt: {} });
// a saved game from the browser; anything broken falls back to its default
export function liesStand(json) {
  const s = leererStand(); let g; try { g = JSON.parse(json || 'null'); } catch { g = null; }
  if (!g || typeof g !== 'object' || g.v !== 1) return s;
  const zahl = (x) => Number.isFinite(x);
  for (const k of ['fertig', 'rekord', 'gesagt']) if (g[k] && typeof g[k] === 'object' && !Array.isArray(g[k])) s[k] = g[k];
  for (const k of ['entdeckt', 'seiten']) if (Array.isArray(g[k])) s[k] = [...new Set(g[k].filter((x) => typeof x === 'string'))];
  for (const v of VIERTEL_OFFEN) if (g.vertrauen && zahl(g.vertrauen[v])) s.vertrauen[v] = klemm(g.vertrauen[v], 0, 100);
  if (typeof g.aktiv === 'string' && MISSION[g.aktiv] && MISSION[g.aktiv].gebaut) { s.aktiv = g.aktiv; if (g.sicher && Number.isInteger(g.sicher.schritt) && Array.isArray(g.sicher.ort) && g.sicher.ort.every(zahl)) s.sicher = g.sicher; }
  if (Array.isArray(g.ort) && g.ort.length >= 2 && g.ort.every(zahl)) s.ort = g.ort;
  if (g.helden && typeof g.helden === 'object') for (const [h, o] of Object.entries(g.helden)) if (Array.isArray(o) && o.length === 3 && o.every(zahl)) (s.helden ||= {})[h] = o;   // where heroes were left
  for (const k of ['held', 'zeit']) if (typeof g[k] === 'string') s[k] = g[k];
  return s;
}
export const MISSION = Object.fromEntries([...HAUPT, ...NEBEN].map((m) => [m.id, m]));

export class OffeneWelt {
  constructor(stand = leererStand()) { this.s = stand; }
  fertig(id) { return !!this.s.fertig[id]; }
  // ruhe: the morning before; katastrophe: after the seven seconds; besatzung: AEGIS holds Brooklyn
  get phase() { return this.fertig('sekunden') ? 'besatzung' : this.fertig('first') ? 'katastrophe' : 'ruhe'; }
  // locked, available, discovered, active, checkpoint, done (repeatable from the station); 'spaeter': not built yet
  zustand(m) {
    if (this.s.aktiv === m.id) return this.s.sicher ? 'checkpoint' : 'aktiv';
    if (this.fertig(m.id)) return 'fertig';
    if (!m.nach.every((id) => this.fertig(id))) return 'gesperrt';
    if (!m.gebaut) return 'spaeter';
    return this.s.entdeckt.includes(m.id) ? 'entdeckt' : 'verfuegbar';
  }
  get offen() { return this.phase === 'besatzung'; }   // the city is free to roam for everything besides the story
  // everything with a sign right now: { id, art, x, z, name, zustand, d }
  zeichen() {
    const L = [], dazu = (d, art, zustand, name = d.titel || d.name) => d.ort && L.push({ id: d.id, art, x: d.ort[0], z: d.ort[1], name, zustand, wer: d.wer, d });
    for (const m of [...HAUPT, ...NEBEN]) { const z = this.zustand(m); if (z !== 'gesperrt' && z !== 'fertig') dazu(m, m.art, z); }
    for (const p of SICHER) if (!p.von || this.fertig(p.von)) dazu(p, 'sicher', this.s.entdeckt.includes(p.id) ? 'entdeckt' : 'verfuegbar');
    if (this.offen) {
      for (const l of LAEUFE) dazu(l, 'sport', this.s.rekord[l.id] ? 'fertig' : 'verfuegbar');
      for (const p of SEITEN) if (!this.s.seiten.includes(p.id) && this.s.vertrauen[p.v] >= 20) dazu(p, 'fund', 'verfuegbar', 'Comic page');   // people point them out
    }
    return L;
  }
  naechstes() { return HAUPT.find((m) => ['aktiv', 'checkpoint', 'verfuegbar', 'entdeckt'].includes(this.zustand(m))) || HAUPT.find((m) => this.zustand(m) === 'spaeter') || null; }
  // what [F] would act on: missions, races, safe places; never something that cannot be started
  greifbar(ort, weit = NAH) {
    let best = null, bw = weit;
    for (const q of this.zeichen()) { if (q.zustand === 'spaeter' || q.art === 'fund') continue; const d = weg(ort, [q.x, q.z]); if (d < bw) { bw = d; best = q; } }
    return best;
  }
  // → the signs found for the first time from here
  entdecke(ort) {
    const neu = this.zeichen().filter((q) => q.art !== 'fund' && q.zustand === 'verfuegbar' && q.art !== 'sport' && !this.s.entdeckt.includes(q.id) && weg(ort, [q.x, q.z]) < ENTDECKT);
    for (const q of neu) this.s.entdeckt.push(q.id); return neu;
  }
  starte(id) { const m = MISSION[id]; if (!m || ['gesperrt', 'spaeter'].includes(this.zustand(m))) return false; if (this.s.aktiv !== id) { this.s.aktiv = id; this.s.sicher = null; } return true; }
  sichere(schritt, ort) { if (this.s.aktiv) this.s.sicher = { schritt, ort: ort.map((v) => +v.toFixed(1)) }; }
  verlasse() { this.s.aktiv = null; this.s.sicher = null; }
  // mission done → { neu: missions that are open now, vertrauen }
  beende(id) {
    // erst: pay and trust once per saved game, also when leaving the catastrophe resets `fertig` (offenspiel.js abbrechen)
    const vor = new Set(HAUPT.concat(NEBEN).filter((m) => this.zustand(m) !== 'gesperrt').map((m) => m.id)), erst = !this.fertig(id) && !this.s.gesagt['erst_' + id];
    this.s.gesagt['erst_' + id] = 1; this.s.fertig[id] = (this.s.fertig[id] || 0) + 1; this.verlasse();
    const neu = HAUPT.concat(NEBEN).filter((m) => !vor.has(m.id) && this.zustand(m) !== 'gesperrt'), m = MISSION[id];
    return { erst, neu, vertrauen: erst && m && m.v && VIERTEL_OFFEN.includes(m.v) ? this.vertraue(m.v, m.art === 'haupt' ? 12 : 18) : null };
  }
  // → { v, von, bis, stufe } with stufe set when a step was crossed
  vertraue(v, n) {
    if (!(v in this.s.vertrauen)) return null;
    const von = this.s.vertrauen[v], bis = this.s.vertrauen[v] = klemm(von + n, 0, 100), a = vertrauenStufe(von), b = vertrauenStufe(bis);
    return { v, von, bis, stufe: b > a ? VERTRAUEN[b] : null };
  }
  sammle(ort, weit = 1.6) { const p = this.offen && SEITEN.find((q) => !this.s.seiten.includes(q.id) && weg(ort, q.ort) < weit); if (p) this.s.seiten.push(p.id); return p || null; }
  // race time in seconds → true for a new record
  renne(id, t) { const a = this.s.rekord[id]; if (a && a <= t) return false; this.s.rekord[id] = +t.toFixed(2); return true; }
}
export const vertrauenStufe = (n) => VERTRAUEN.reduce((a, s, i) => (n >= s.ab ? i : a), 0);

// How badly AEGIS wants you: heat 0–100 and the five levels.
export class Alarm {
  constructor() { this.suche = new Suche(); this.neu(); }
  tat(n) { this.hitze = klemm(this.hitze + n, 0, 100); this.ruhig = 0; }
  neu() { this.hitze = 0; this.stufe = 0; this.ruhig = 0; this.uhr = 0; this.gesehen = false; this.kuehlt = false; this.suche.neu(); }
  // the states of section 4, read from level and contact
  get zustand() {
    if (!this.stufe) return this.hitze > 0 ? 'COOLDOWN' : 'IDLE';
    if (!this.gesehen && this.stufe === 1) return 'INVESTIGATING';
    if (!this.gesehen) return this.kuehlt ? 'COOLDOWN' : 'SEARCHING';
    return ['SUSPICIOUS', 'PURSUIT', 'CONTAINMENT', 'LOCKDOWN', 'LOCKDOWN', 'LOCKDOWN'][this.stufe - 1];
  }
  // something looked odd nearby: up to Suspicion, never beyond it
  verdacht() { this.hitze = Math.max(this.hitze, ALARM[1].ab + 4); this.ruhig = 0; }
  // o: { gesehen: an AEGIS unit sees you, sicher: in a safe place, unten: below ground or up on a roof, held: { x, y, z } } → events { typ: 'stufe'|'trupp' }
  schritt(dt, o) {
    const aus = [], A = ALARM[this.stufe], S = this.suche;
    this.gesehen = !!o.gesehen; this.kuehlt = false; S.schritt(dt); if (o.gesehen && o.held) S.gesehen(o.held);
    if (o.sicher) this.hitze = Math.max(0, this.hitze - 40 * dt);
    else if (o.gesehen) { this.ruhig = 0; if (this.stufe) this.hitze = klemm(this.hitze + 0.35 * dt, 0, 100); }
    // out of sight it cools only once you have left the search circle or they have searched long enough
    else if ((this.ruhig += dt) > 6 && (this.ruhig > (A.suche || 0) || (o.held && S.entkommen(o.held, A.radius || 0)))) { this.kuehlt = true; this.hitze = Math.max(0, this.hitze - (o.unten ? 4.5 : 2.2) * dt); }
    const s = ALARM.reduce((a, q, i) => (this.hitze >= q.ab - (i <= this.stufe ? 6 : 0) && (i === 0 || this.hitze > 0) ? i : a), 0);
    if (s !== this.stufe) { aus.push({ typ: 'stufe', stufe: s, hoch: s > this.stufe }); if (s > this.stufe) this.uhr = Math.min(this.uhr, 4); this.stufe = s; }
    if (this.stufe && !S.letzte && o.held) S.melde(o.held);   // nobody saw it and no report says where
    // hidden long enough: nobody new comes
    if (this.stufe && this.ruhig < 10 && (this.uhr -= dt) <= 0) { this.uhr = ALARM[this.stufe].takt; aus.push({ typ: 'trupp', arten: ALARM[this.stufe].trupp }); }
    return aus;
  }
}

// Things to do with [F] held: fires, people, rubble. One list for missions and for events.
export const DAUER = { notlicht: 1.2, automat: 2.4, feuer: 1.6, mensch: 1.4, kind: 1, schweber: 1.1, truemmer: 2.2, kasten: 1.5, riss: 2.4, tuer: 1.8, hitze: 2.2, nimm: 0.5, reden: 0.4 };
export const KNOPF = { notlicht: 'Switch on the light', automat: 'Pull', feuer: 'Put out the fire', mensch: 'Help them up', kind: 'It is safe now', schweber: 'Pull them down', truemmer: 'Lift the rubble', kasten: 'Throw the switch', riss: 'Close the rift', tuer: 'Force the door', hitze: 'Take the heat', nimm: 'Take it', reden: 'Talk' };
export class Handgriffe {
  constructor() { this.liste = []; this.nr = 0; }
  dazu(was, x, z, o = {}) { const h = { id: ++this.nr, was, x, z, knopf: o.knopf || KNOPF[was], dauer: o.dauer || DAUER[was] || 1.5, stand: 0, fertig: false, gruppe: o.gruppe || null, sperre: !!o.sperre, y: o.y }; this.liste.push(h); return h; }
  weg(gruppe) { const L = this.liste.filter((h) => h.gruppe === gruppe); this.liste = this.liste.filter((h) => h.gruppe !== gruppe); return L; }
  bei(id) { return this.liste.find((h) => h.id === id); }
  offen(gruppe) { return this.liste.filter((h) => h.gruppe === gruppe && !h.fertig).length; }
  // h.y: the handle is on a floor below, ort[2] is the height of whoever asks
  naechster(ort, weit = 2.7) { let b = null, bw = weit; for (const h of this.liste) { if (h.fertig || h.sperre || (h.y !== undefined && ort[2] !== undefined && Math.abs(ort[2] - h.y) > 1.6)) continue; const d = weg(ort, [h.x, h.z]); if (d < bw) { bw = d; b = h; } } return b; }
  // haelt: is [F] down. Letting go loses progress slowly. → { h: the one in reach, fertig: the one finished just now }
  schritt(dt, ort, haelt) {
    const h = this.naechster(ort); for (const q of this.liste) if (!q.fertig && q !== h && q.stand > 0) q.stand = Math.max(0, q.stand - dt * 0.6);
    if (!h) return { h: null, fertig: null };
    h.stand = haelt ? Math.min(1, h.stand + dt / h.dauer) : Math.max(0, h.stand - dt * 0.6);
    if (h.stand >= 1) { h.fertig = true; return { h, fertig: h }; }
    return { h, fertig: null };
  }
}

// Which event is on right now. One at a time; it waits, it is never lost (only the hurried ones run out once you are there).
export class Einsaetze {
  constructor(r = Math.random) { this.r = r; this.jetzt = null; this.pause = 25; this.zuletzt = []; this.gemacht = {}; this.seitGross = 9; }
  // The director: what fits here and now. Story and time of day decide what can happen; near, new and not twice the same size is likelier.
  passt(e, welt, zeit) { return welt.fertig(e.nach) && !this.zuletzt.includes(e.id) && (!e.zeiten || !zeit || e.zeiten.includes(zeit)) && (!e.wenn || !!welt.s.gesagt[e.wenn]) && !(e.danach && welt.s.gesagt[e.danach + '_zu']); }
  gewicht(e, ort) { const d = weg(ort, e.ort), g = e.groesse || 2; return (d > 40 && d < 210 ? 1 : 0.02 / (1 + d / 200)) / (1 + 1.6 * (this.gemacht[e.id] || 0)) * (g === 3 ? (this.seitGross < 3 ? 0 : 0.8) : g === 1 ? 1.2 : 1); }
  wahl(ort, welt, zeit = null) { const L = EINSAETZE.filter((e) => this.passt(e, welt, zeit)), G = L.map((e) => this.gewicht(e, ort)); let r = this.r() * G.reduce((a, b) => a + b, 0); for (let i = 0; i < L.length; i++) if ((r -= G[i]) <= 0) return L[i]; return L[L.length - 1] || null; }
  // o: { an: may anything happen now } → events { typ: 'ruf'|'da'|'weg'|'zeit' }
  schritt(dt, ort, welt, o) {
    const aus = [], J = this.jetzt;
    if (!J) { if (o.an && (this.pause -= dt) <= 0) { const e = this.wahl(ort, welt, o.zeit); if (e) { this.nimm(e); aus.push({ typ: 'ruf', e }); } else this.pause = 20; } return aus; }
    const d = weg(ort, J.e.ort);
    if (!J.da && d < 32) { J.da = true; J.rest = J.e.eilig || null; aus.push({ typ: 'da', e: J.e }); }
    else if (J.da && J.rest !== null) { J.rest -= dt; if (J.rest <= 0) { aus.push({ typ: 'zeit', e: J.e }); this.ende(false); } }
    else if (!J.da && !J.e.gesucht) { J.wartet += dt; if (J.wartet > 240 && d > 120) { aus.push({ typ: 'weg', e: J.e }); this.ende(false); } }   // others took care of it
    if (J.da && d > 95 && this.jetzt === J) { aus.push({ typ: 'weg', e: J.e }); this.ende(false); }
    return aus;
  }
  nimm(e) { this.gemacht[e.id] = (this.gemacht[e.id] || 0) + 1; this.seitGross = e.groesse === 3 ? 0 : this.seitGross + 1; this.jetzt = { e, da: false, wartet: 0, rest: null }; }
  ende() { const J = this.jetzt; if (!J) return; this.zuletzt = [J.e.id, ...this.zuletzt].slice(0, 3); this.jetzt = null; this.pause = 45 + this.r() * 60; }
}

// Medal for a finished race, from the length of the course at sprint speed (9 m/s); our proposal, not Justin's numbers
export function medaille(d, t) {
  let m = 0, von = d.ort; for (const p of d.punkte) { m += weg(von, p); von = p; }
  return t <= m / 9 * 1.15 ? 'gold' : t <= m / 9 * 1.4 ? 'silver' : 'bronze';
}

// A race through rings.
export class Rennen {
  constructor(d) { this.d = d; this.nr = 0; this.t = 0; this.ende = null; }
  get ziel() { return this.d.punkte[this.nr] || null; }
  schritt(dt, ort) {
    if (this.ende) return null; this.t += dt;
    if (weg(ort, this.ziel) < 5) { this.nr++; if (!this.ziel) { this.ende = 'geschafft'; return 'geschafft'; } return 'ring'; }
    if (this.t > this.d.zeit) { this.ende = 'zeit'; return 'zeit'; } return null;
  }
}

// Mission area: metres to the goal, how far it was at best → 'gut' | 'fern' | 'verlassen' after ten seconds out there
export class Leine {
  constructor() { this.neu(); }
  neu() { this.uhr = 0; this.nah = Infinity; }
  schritt(dt, d) { if (d === null) { this.uhr = 0; return 'gut'; } this.nah = Math.min(this.nah, d); if (d < Math.max(120, this.nah + 90)) { this.uhr = 0; return 'gut'; } this.uhr += dt; return this.uhr > 45 ? 'verlassen' : 'fern'; }
}

// bearing of a place against the view, −π..π, 0 = straight ahead, + = right (spieler.gier: 0 looks to −z, grows to the left)
export function peilung(gier, dx, dz) { const a = Math.atan2(dx, -dz) + gier; return Math.atan2(Math.sin(a), Math.cos(a)); }
// slice of the hero wheel under a mouse offset; null in the middle
export function radFeld(x, y, n, innen = 38) { if (Math.hypot(x, y) < innen) return null; const a = (Math.atan2(x, -y) + Math.PI * 2) % (Math.PI * 2); return Math.round(a / (Math.PI * 2 / n)) % n; }
