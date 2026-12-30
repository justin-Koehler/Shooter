// Entwicklermodus (Justin, 30. Dezember, Prioritäten Abschnitt 16): F10 oder die Taste links neben der 1 öffnet das Feld.
// Steckt nur in Entwicklungs-Builds: main.js legt ihn hinter ENTWICKLUNG an, die Webseite wird ohne gebaut (bauen.sh, website.sh).
// Das Spiel läuft weiter, solange das Feld offen ist: Klick ins Bild fängt die Maus wieder ein, Esc gibt sie frei.
import * as THREE from 'three';
import * as SPIELER from './spieler.js';
import { Werte, bereich, Framezeiten } from './werte.js';
import { KollisionsBild } from './kollisionsbild.js';
import { LAGEN } from './aegislauf.js';
import { ARTEN, ROLLEN } from './gegner.js';
import { AEGIS_ARTEN } from './aegis.js';
import { FUNKE } from './funke.js';
import { AXT } from './axt.js';
import { GEFUEHL, WUCHT } from './gefuehl.js';
import { KANTE, HOPP } from './kante.js';
import { COMIC } from './comic.js';

const SPEICHER = 'entwickler';
const NAMEN = { trooper: 'Trooper', bulwark: 'Bulwark', hound: 'Hound', engineer: 'Engineer', drifter: 'Drifter', laeufer: 'Walker', spaeher: 'Scout', brecher: 'Breaker', krabbler: 'Krabbler', marksman: 'Marksman', breacher: 'Breacher', commander: 'Commander', warden: 'Warden', crawler: 'Crawler', splinter: 'Splinter', splitter: 'Shard', screamer: 'Screamer', goliath: 'Goliath', koloss: 'Colossus' };
const CSS = `
#entw { position: fixed; left: 10px; top: 10px; bottom: 10px; width: 380px; z-index: 35; display: none; flex-direction: column; gap: 8px; padding: 12px; box-sizing: border-box; background: rgba(10,15,26,.93); color: #f7f9ff; font: 13px/1.35 Inter, system-ui, sans-serif; border-radius: 6px; }
#entw.an { display: flex; } #entw * { box-sizing: border-box; }
#entw h3 { margin: 0; font-size: 15px; } #entw .mess { font-variant-numeric: tabular-nums; white-space: pre-line; } #entw canvas { width: 100%; height: 44px; background: #060a12; border-radius: 3px; flex: none; }
#entw .roll { overflow-y: auto; flex: 1; min-height: 0; padding-right: 4px; } #entw details { border-top: 1px solid #2a3750; padding: 6px 0; } #entw summary { cursor: pointer; font-weight: 700; padding: 3px 0; }
#entw .kn { display: flex; flex-wrap: wrap; gap: 5px; margin: 6px 0; } #entw button, #entw select, #entw input[type=search], #entw input[type=number] { background: #1b263b; color: inherit; border: 1px solid #3a4b6b; border-radius: 4px; font: inherit; padding: 4px 8px; }
#entw button { cursor: pointer; } #entw button:hover { border-color: #ffc857; } #entw :focus-visible { outline: 2px solid #42d9ff; } #entw label { display: flex; gap: 7px; align-items: center; padding: 2px 0; }
#entw .wert { display: grid; grid-template-columns: 1fr 74px 24px; gap: 2px 6px; align-items: center; padding: 3px 0; } #entw .wert input[type=range] { grid-column: 1 / -1; width: 100%; accent-color: #42d9ff; } #entw .wert input[type=number] { width: 74px; padding: 2px 4px; }
#entw .wert button { padding: 1px 0; visibility: hidden; } #entw .wert.neu { color: #ffc857; } #entw .wert.neu button { visibility: visible; } #entw .meldung { color: #ffc857; min-height: 1.35em; }
#entw-kurz { position: fixed; right: 10px; bottom: 6px; z-index: 35; font: 12px Inter, system-ui, sans-serif; color: #ffc857; background: rgba(10,15,26,.8); padding: 2px 8px; border-radius: 3px; pointer-events: none; display: none; }`;

// Element mit Eigenschaften und Kindern
const el = (art, eig = {}, ...kinder) => { const e = Object.assign(document.createElement(art), eig); e.append(...kinder); return e; };
// alles aus o außer den genannten Schlüsseln, mit Schreiben bis ins Original
const ohne = (o, weg) => { const t = {}; for (const k of Object.keys(o)) if (!weg.includes(k)) Object.defineProperty(t, k, { enumerable: true, get: () => o[k], set: (v) => { o[k] = v; } }); return t; };
// eine Tabelle, die nur ausgewählte Zahlen eines Objekts zeigt und dorthin schreibt
const auswahl = (o, namen) => { const t = {}; for (const [name, k] of Object.entries(namen)) if (typeof o[k] === 'number') Object.defineProperty(t, name, { enumerable: true, get: () => o[k], set: (v) => { o[k] = v; } }); return t; };

export class Entwickler {
  // d: { spiel, held, merk, zeiten, setzeZeit, beginne }
  constructor(d) {
    this.d = d; this.offen = false; this.tempo = 1; this.zeiten = new Framezeiten(); this.zuletzt = 0; this.rechnen = 0; this.messUhr = 0;
    this.an = { unverwundbar: false, munition: false, bereit: false, starr: false, kollision: false, wege: false };
    const S = d.spiel;
    let alt = {}; try { alt = JSON.parse(d.merk.hol(SPEICHER) || '{}'); } catch (e) { /* unlesbar: von vorn */ }
    this.werte = new Werte({
      Bewegung: auswahl(S.spieler, { Laufen: 'laufTempo', Rennen: 'rennTempo', Sprungkraft: 'sprungKraft', Luftlenkung: 'luftZug', Antritt: 'antritt', Augenhöhe: 'augeGrund' }),
      ...(SPIELER.SICHT ? { Sichtfeld: SPIELER.SICHT } : {}),
      Gewehr: { Waffe: auswahl(S.blaster, { Magazin: 'groesse', Schusstakt: 'takt', Ladezeit: 'ladezeit' }), Schuss: ohne(FUNKE.gewehr, ['magazin', 'takt', 'ladezeit']) },   // diese drei hat sich der Blaster beim Start kopiert
      Funke: ohne(FUNKE, ['gewehr']), Held: auswahl(d.held, { Leben: 'max', Panzer: 'panzerMax' }),
      Axt: AXT, Klettern: { Hochziehen: KANTE, Überspringen: HOPP }, Treffergefühl: WUCHT, Nachsicht: GEFUEHL, Gegner: AEGIS_ARTEN,
      Comic: auswahl(COMIC, { Stärke: 'x', Punktgröße: 'y', Halftone: 'z', Schraffur: 'w' }),
    }, alt);
    this.bild = new KollisionsBild(S.scene);
    this._baue();
    addEventListener('keydown', (e) => { if (e.code !== 'F10' && (e.code !== 'Backquote' || e.target.closest && e.target.closest('input'))) return; e.preventDefault(); if (!e.repeat) this.schalte(!this.offen); });
    S.eingabe.el.addEventListener('mousedown', () => { if (document.activeElement) document.activeElement.blur(); });
  }

  schalte(an) {
    const e = this.d.spiel.eingabe, l = this.d.spiel.lauf;
    this.offen = an; this.el.classList.toggle('an', an);
    if (an) for (const q of this.zeilen.values()) q.stand();
    if (an) e.freigeben(); else if (l.art !== 'menue' && !l.pause) e.sperren();
  }

  // --- je Bild, von main.js gerufen
  // Anfang: echte Framezeit messen, Spieltempo, verstellte Werte und Schalter anwenden. Liefert das neue dt
  vor(dt) {
    const jetzt = performance.now(), { spieler, blaster, brenner, gefecht } = this.d.spiel, A = this.an, held = this.d.held;
    if (this.zuletzt) this.zeiten.dazu(jetzt - this.zuletzt);
    this.zuletzt = this.beginn = jetzt;
    this.werte.anwenden();
    if (A.unverwundbar && !held.tot) held.schutz = Math.max(held.schutz, 0.2);
    if (A.munition && !blaster.laedt) blaster.magazin = blaster.groesse;
    if (A.bereit) { brenner.flaschenUhr = brenner.ablassUhr = brenner.halliganUhr = 0; brenner.ladungen = FUNKE.rutschen.ladungen; }
    if (A.starr) for (const g of gefecht.schlacht.gegner) if (!g.boss && !g.uebung) g.starr = Math.max(g.starr || 0, 0.2);
    if (spieler.flug && !this.flog) this._melde('Freiflug an: Leertaste hoch, C runter, Umschalt schnell'); this.flog = spieler.flug;
    return dt * this.tempo;
  }
  // nach dem Zeichnen
  nach() {
    const S = this.d.spiel, jetzt = performance.now();
    this.rechnen += (jetzt - this.beginn - this.rechnen) * 0.1;
    if (this.an.kollision || this.an.wege) this.bild.zeige(S, this.an);
    else this.bild.aus();
    if (jetzt < this.messUhr) return;
    this.messUhr = jetzt + 250;
    const n = this.werte.neu.size + Object.values(this.an).filter(Boolean).length + (this.tempo !== 1 ? 1 : 0);
    this.kurz.style.display = n && !this.offen ? 'block' : 'none'; this.kurz.textContent = `Entwicklermodus: ${n} geändert (F10)`;
    if (this.offen) this._messwerte();
  }
  _messwerte() {
    const S = this.d.spiel, i = S.bild.r.info, z = this.zeiten.stand(), z1 = (x) => x.toFixed(1), zahl = (x) => x.toLocaleString('de-DE');
    this.mess.textContent = `${Math.round(z.fps)} FPS · Bild ${z1(z.mittel)} ms · langsamste 1 % ${z1(z.schlimm)} ms\nRechenzeit ${z1(this.rechnen)} ms · Draw Calls ${zahl(i.render.calls)} · Dreiecke ${zahl(i.render.triangles)}\nGrafik ${S.stufe}, Auflösung ${Math.round(S.bild.skala * 100)} % · Gegner ${S.gefecht.schlacht.gegner.length} · Tempo ${z1(S.spieler.tempo)} m/s`;
    // Verlauf: ein Strich je Bild, Linien bei 16,7 und 33,3 ms
    const c = this.kurve, x = c.getContext('2d'), h = c.height, y = (ms) => h - Math.min(h, ms / 50 * h);
    x.clearRect(0, 0, c.width, h);
    this.zeiten.l.forEach((ms, k) => { x.fillStyle = ms > 34 ? '#ff614d' : ms > 17.5 ? '#ffc857' : '#48e5ab'; x.fillRect(k * 2, y(ms), 2, h); });
    x.fillStyle = 'rgba(247,249,255,.45)'; for (const ms of [16.7, 33.3]) x.fillRect(0, y(ms), c.width, 1);
  }

  _melde(t) { this.meldung.textContent = t; }
  _sichern() { this.d.merk.setz(SPEICHER, JSON.stringify(this.werte.speicher())); }
  _spielt() { const l = this.d.spiel.lauf; if (l.art !== 'menue' && !l.pause) return true; this._melde('Dafür muss ein Spiel laufen, zum Beispiel Training.'); return false; }

  // --- Gegner: vor den Spieler, sonst irgendwo in der Nähe
  stelle(arten) {
    if (!this._spielt()) return;
    const S = this.d.spiel, k = S.spieler.k, sg = Math.sin(S.spieler.gier), cg = Math.cos(S.spieler.gier), G = S.gefecht;
    const frei = G.plaetze(60, [k.x, k.z], 9, 40), vorn = (p) => { const dx = p.x - k.x, dz = p.z - k.z, l = Math.hypot(dx, dz) || 1; return (-dx * sg - dz * cg) / l - l / 60; };
    frei.sort((a, b) => vorn(b) - vorn(a));
    if (!frei.length) { this._melde('Hier ist kein freier Platz für Gegner.'); return; }
    arten.forEach((art, i) => { const p = frei[i % frei.length], w = i >= frei.length ? i : 0; G.setze(art, p.x + Math.cos(w) * (w ? 1 : 0), p.z + Math.sin(w) * (w ? 1 : 0)); });
    this._melde(arten.length === 1 ? `${NAMEN[arten[0]] || arten[0]} aufgestellt.` : `${arten.length} Gegner aufgestellt.`);
  }

  _baue() {
    const S = this.d.spiel, knopf = (t, fn) => el('button', { type: 'button', textContent: t, onclick: fn });
    const haken = (k, t) => { const i = el('input', { type: 'checkbox', onchange: () => { this.an[k] = i.checked; } }); return el('label', {}, i, t); };
    const teil = (t, offen, ...k) => el('details', { open: offen }, el('summary', { textContent: t }), ...k), reihe = (...k) => el('div', { className: 'kn' }, ...k);
    const liste = (namen, wahl, fn) => { const s = el('select', { onchange: () => fn(s.value) }, ...namen.map(([w, t]) => el('option', { value: w, textContent: t, selected: w === wahl }))); return s; };
    document.head.append(el('style', { textContent: CSS }));
    this.mess = el('div', { className: 'mess' }); this.kurve = el('canvas', { width: 360, height: 44 }); this.meldung = el('div', { className: 'meldung' }); this.meldung.setAttribute('role', 'status');
    this.kurz = el('div', { id: 'entw-kurz' });

    let anzahl = 1;
    const einzeln = Object.keys(ARTEN).filter((a) => !['goliath', 'koloss', 'turm'].includes(a) && !ROLLEN[a]);
    const gegner = teil('Gegner', true,
      el('label', {}, 'Anzahl', liste([1, 3, 5, 10, 20].map((n) => [String(n), n]), '1', (v) => { anzahl = +v; })),
      reihe(...einzeln.map((a) => knopf(NAMEN[a] || a, () => this.stelle(Array(anzahl).fill(a))))),
      el('b', { textContent: 'Gruppen' }), reihe(...LAGEN.filter((l) => l.gegner.length > 1).map((l) => knopf(l.name, () => this.stelle(l.gegner)))),
      el('b', { textContent: 'Boss' }), reihe(...[['Goliath', 'goliath'], ['Colossus', 'koloss']].map(([t, a]) => knopf(t, () => { if (!this._spielt()) return; if (S.gefecht.bosse.length) { this._melde('Es läuft schon ein Bosskampf.'); return; } S.gefecht.bossPlan = null; this.stelle([a]); }))),
      haken('starr', 'Gegner anhalten'), reihe(knopf('Alle Gegner entfernen', () => { if (this._spielt()) S.gefecht.raeume(); })));

    const B = S.brenner, flug = knopf('Freiflug an/aus', () => { if (this._spielt()) S.spieler.flug = !S.spieler.flug; });
    const held = teil('Held', true, haken('unverwundbar', 'Unverwundbar'), haken('munition', 'Unbegrenzte Munition'), haken('bereit', 'Fähigkeiten ohne Wartezeit'),
      reihe(knopf('Weißglut aufladen', () => { B.zellen = FUNKE.zellen.anzahl; B.rest = 0; }), knopf('Gewehr heiß', () => { B.stufen = FUNKE.ueberhitzen.stufen; B.ruhe = 0; }), knopf('Heilen', () => this.d.held.heile(999)), flug));

    const tempo = el('label', {}, 'Spieltempo', liste([['1', 'normal'], ['0.5', 'halb'], ['0.25', 'viertel'], ['0.1', 'zehntel']], '1', (v) => { this.tempo = +v; }));
    const welt = teil('Welt', false, tempo,
      el('label', {}, 'Tageszeit', liste(Object.entries(this.d.zeiten).map(([k, z]) => [k, z.name || k]), S.zeit, (v) => this.d.setzeZeit(v))),
      reihe(knopf('Regen', () => S.wetter.erzwinge('regen')), knopf('Trocken', () => S.wetter.erzwinge('trocken')), knopf('Zum Trainingsbereich', () => this.d.beginne('training'))),
      haken('kollision', 'Kollisionen anzeigen (Farbe = Material für Abpraller)'), haken('wege', 'Wegenetz der Gegner anzeigen'));

    // --- Werte-Editor
    const suche = el('input', { type: 'search', placeholder: 'Wert suchen, z. B. rutschen' }); suche.setAttribute('aria-label', 'Wert suchen');
    this.zeilen = new Map(); const gruppen = new Map();
    for (const p of this.werte.pfade()) {
      const g = p.slice(0, p.indexOf('.')), b = bereich(this.werte.basis.get(p)), name = p.slice(g.length + 1).replaceAll('.', ' · ');
      const regler = el('input', { type: 'range', min: b.min, max: b.max, step: b.schritt }), zahl = el('input', { type: 'number', step: 'any' }), z = el('div', { className: 'wert' }, el('span', { textContent: name }), zahl, knopf('↺', () => { this.werte.zurueck(p); stand(); this._sichern(); }), regler);
      regler.setAttribute('aria-label', name); zahl.setAttribute('aria-label', name + ' als Zahl'); z.querySelector('button').title = 'Ausgangswert';
      const stand = () => { const v = this.werte.neu.get(p) ?? this.werte.lies(p); regler.value = v; zahl.value = v; z.classList.toggle('neu', this.werte.neu.has(p)); };
      const nimm = (v) => { if (v === '' || !Number.isFinite(+v)) return; this.werte.setze(p, +v); stand(); this._sichern(); };
      regler.oninput = () => nimm(regler.value); zahl.onchange = () => { nimm(zahl.value); stand(); };
      stand(); this.zeilen.set(p, { z, stand });
      if (!gruppen.has(g)) gruppen.set(g, teil(g, g === 'Bewegung')); gruppen.get(g).append(z);
    }
    suche.oninput = () => {
      const s = suche.value.trim().toLowerCase();
      for (const [p, { z }] of this.zeilen) z.style.display = !s || p.toLowerCase().includes(s) ? '' : 'none';
      for (const [g, d] of gruppen) { const da = !s || [...this.zeilen].some(([p]) => p.startsWith(g + '.') && p.toLowerCase().includes(s)); d.style.display = da ? '' : 'none'; if (s && da) d.open = true; }
    };
    const kopiere = async () => {
      const t = this.werte.text(); if (!t) { this._melde('Noch nichts geändert.'); return; }
      try { await navigator.clipboard.writeText(t); this._melde('Geänderte Werte kopiert.'); } catch (e) { this._melde(t); }
    };
    const editor = teil('Werte live einstellen', true, reihe(suche, knopf('Kopieren', kopiere), knopf('Alle zurück', () => { this.werte.zurueck(); for (const q of this.zeilen.values()) q.stand(); this._sichern(); })), ...gruppen.values());

    this.el = el('section', { id: 'entw' }, el('h3', { textContent: 'Entwicklermodus' }), this.mess, this.kurve, this.meldung, el('div', { className: 'roll' }, gegner, held, welt, editor));
    this.el.setAttribute('aria-label', 'Entwicklermodus');
    // was hier getippt wird, geht das Spiel nichts an (F10 und Esc schon)
    this.el.addEventListener('keydown', (e) => { if (e.code !== 'F10' && e.code !== 'Escape' && e.code !== 'Backquote') e.stopPropagation(); });
    document.body.append(this.el, this.kurz);
  }
}
