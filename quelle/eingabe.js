import { GEFUEHL } from './gefuehl.js';
import { Controller } from './controller.js';

// Tastenbelegung: Aktion, Name im Menü, Standard-Code. Escape ist nie belegbar.
export const AKTIONEN = [
  ['vor', 'Move forward', 'KeyW'], ['zurueck', 'Move back', 'KeyS'], ['links', 'Move left', 'KeyA'], ['seitrechts', 'Move right', 'KeyD'],
  ['sprung', 'Jump', 'Space'], ['umschalt', 'Slide / dash', 'ShiftLeft'], ['rennen', 'Sprint', 'AltLeft'],
  ['nachladen', 'Reload / vent', 'KeyR'], ['kraft', 'Tank', 'KeyE'], ['nahkampf', 'Axe', 'KeyV'], ['super', 'Ultimate', 'KeyQ'],
  ['schau', 'Inspect', 'KeyF'], ['waffe1', 'Rifle', 'Digit1'], ['waffe2', 'Fire axe', 'Digit2'], ['spray', 'Spray (reward)', 'KeyB'],
];
export const STANDARD = Object.fromEntries(AKTIONEN.map(([a, , c]) => [a, c]));
// Neue Taste für eine Aktion; war sie schon vergeben, wird getauscht
export function tausche(belegung, aktion, code) {
  if (!(aktion in belegung) || !code || code === 'Escape') return belegung;
  const neu = { ...belegung, [aktion]: code }, andere = Object.keys(belegung).find((a) => a !== aktion && belegung[a] === code);
  if (andere) neu[andere] = belegung[aktion];
  return neu;
}
// Gespeicherte Belegung (JSON) prüfen; Unbrauchbares fällt auf den Standard zurück
export function ladeBelegung(json) {
  let b = { ...STANDARD };
  try { const g = JSON.parse(json || '{}'); for (const a in STANDARD) if (typeof g[a] === 'string' && g[a]) b = tausche(b, a, g[a]); } catch (e) { /* Standard */ }
  return b;
}
const NAMEN = { ShiftLeft: 'Shift', ShiftRight: 'R-Shift', ControlLeft: 'Ctrl', ControlRight: 'R-Ctrl', AltLeft: 'Alt', AltRight: 'R-Alt', CapsLock: 'Caps', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
export const tastenName = (code) => NAMEN[code] || code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
// feste Tasten; eine Belegung aus der Tabelle geht vor
const FEST = { KeyU: 'flug', KeyT: 'zeit', KeyG: 'wetter', KeyO: 'qualitaet', KeyM: 'karte', KeyN: 'wo', KeyH: 'hudaus', KeyI: 'beutel', KeyJ: 'telefon', Escape: 'pause', KeyP: 'pause', Enter: 'weiter', KeyC: 'ausweichen', KeyX: 'einrichten' };
// while decorating (einrichten.js) these keys mean something else; e.key for the letters that swap places on German keyboards
const BAU = { KeyF: 'setze', KeyR: 'dreh+', KeyQ: 'dreh-', KeyC: 'farbe', KeyE: 'katalog', KeyG: 'raster', KeyX: 'einrichten', Delete: 'weg', Backspace: 'weg' };
const HALTEN = ['vor', 'zurueck', 'links', 'seitrechts', 'rennen'];   // nur gehalten, kein Druck

// Eingabe: Tastatur + Maus am Rechner, zwei Daumen am Handy. Liefert für alle dieselben Werte.
export class Eingabe {
  constructor(flaeche) {
    this.el = flaeche;
    this.vor = 0; this.seit = 0;          // −1..1
    this.bx = 0; this.by = 0;             // aufgelaufene Blickbewegung (wird je Runde abgeholt)
    this.feuer = false; this.rennen = false;
    this.zweit = false;                   // rechte Maustaste / SCHILD gehalten
    this.hochTouch = false;               // HOCH-Knopf gehalten (Schweben)
    this.einmal = new Set(); this.zeit = new Map(); this.zahl = {};              // Tasten, die einmal gedrückt wurden ('sprung', 'nachladen', 'flug', 'zeit', ...)
    this.tasten = new Set();
    this.touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    this.gesperrt = false;                // Maus eingefangen?
    this.bau = false;                     // decorating a home: mouse and some keys move furniture
    this.aktiv = false;                   // Spiel läuft (nicht im Menü)
    this.empf = 1;
    this.empfZiel = 1;                    // zusätzlich beim Zielen
    this.belegung = { ...STANDARD };
    this.fang = null;                     // wartet auf die nächste Taste (Einstellungen)
    this.schiebtRennen = true;            // Slide-Taste zählt auch als Rennen
    this.pad = new Controller(); this.padHoch = false; this.padHieb = false;
    this.zoomF = 1;                       // Zielfernrohr: Blick langsamer
    this._ziehen = false;
    this.stick = { id: null, x0: 0, y0: 0, x: 0, y: 0 };
    this.blick = { id: null, x: 0, y: 0 };
    this.feuerId = null;
    this.strich = null;                   // [{ x, y }] solange Chalk zeichnet: die Maus malt, statt den Blick zu drehen
    this.rad = null;                      // { x, y } solange ein Auswahlrad offen ist: die Maus wählt, statt den Blick zu drehen
    this.mx = 0; this.kraftId = null;     // rohe Mausbewegung (Bauauswahl), Finger auf dem Kraft-Knopf

    addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (this.fang) { e.preventDefault(); const f = this.fang; this.fang = null; f(e.code === 'Escape' ? null : e.code); return; }
      if (this.bau && this.aktiv) { const k = e.key?.toLowerCase(), m = k === 'z' ? 'undo' : k === 'y' ? 'redo' : BAU[e.code]; if (m) { this._druck(m); e.preventDefault(); return; } }
      this.tasten.add(e.code);
      const a = this._aktionVon(e.code), m = a ? (HALTEN.includes(a) ? null : a) : FEST[e.code];
      if (m) this._druck(m);
      if (this.aktiv && (e.altKey || ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code))) e.preventDefault();
    });
    addEventListener('keyup', (e) => { this.tasten.delete(e.code); if (this.aktiv && e.code.startsWith('Alt')) e.preventDefault(); });
    addEventListener('pointerdown', () => { const f = this.fang; this.fang = null; if (f) f(null); }, true);
    addEventListener('blur', () => { this.tasten.clear(); this.feuer = false; this.zweit = false; });

    flaeche.addEventListener('mousedown', (e) => {
      if (!this.aktiv) return;
      if (!this.gesperrt) { this.sperren(); this._ziehen = true; }
      if (this.bau) { this._druck(e.button === 2 ? 'weg' : 'setze'); return; }
      if (e.button === 0) this.feuer = true;
      if (e.button === 2) { this.zweit = true; this._druck('rechts'); }
    });
    addEventListener('mouseup', (e) => { if (e.button === 0) this.feuer = false; if (e.button === 2) this.zweit = false; this._ziehen = false; });
    addEventListener('mousemove', (e) => {
      if (!this.aktiv) return;
      if (this.rad) { this.rad.x += e.movementX; this.rad.y += e.movementY; return; }
      if (this.strich && (this.gesperrt || this._ziehen)) { this._male(e.movementX, e.movementY); return; }
      if (this.gesperrt || this._ziehen) { const f = 0.0022 * this.empf * this.zoomF; this.mx += e.movementX; this.bx += e.movementX * f; this.by += e.movementY * f; }
    });
    flaeche.addEventListener('contextmenu', (e) => e.preventDefault());
    flaeche.addEventListener('wheel', (e) => { if (this.aktiv && Math.abs(e.deltaY) > 4) this._druck(this.bau ? (e.deltaY < 0 ? 'dreh+' : 'dreh-') : 'waffeRad'); }, { passive: true });
    document.addEventListener('pointerlockchange', () => { this.gesperrt = document.pointerLockElement === flaeche; if (!this.gesperrt && this.aktiv && !this.touch) this._druck('entsperrt'); });
    document.addEventListener('pointerlockerror', () => { this.gesperrt = false; });

    // Daumen: linke Bildhälfte = Laufen (Stick entsteht, wo der Daumen aufsetzt), rechte = Umsehen.
    const start = (e) => {
      if (!this.aktiv) return;
      for (const t of e.changedTouches) {
        const ziel = t.target.closest ? t.target.closest('[data-knopf]') : null;
        if (ziel) {
          const k = ziel.dataset.knopf;
          if (this.bau && k === 'feuer') this._druck('setze');
          else if (k === 'feuer') { this.feuer = true; this.feuerId = t.identifier; if (this.blick.id === null) { this.blick.id = t.identifier; this.blick.x = t.clientX; this.blick.y = t.clientY; } }
          else if (k === 'rennen') this.rennen = !this.rennen;
          else if (k === 'schild') { this.zweit = true; this.zweitId = t.identifier; this.zweitX = t.clientX; this.zweitY = t.clientY; this._druck('rechts'); }
          else if (k === 'sprung') { this._druck(k); this.hochTouch = true; this.hochId = t.identifier; }
          else { this._druck(k); if (k === 'nahkampf') this.hiebId = t.identifier; if (k === 'kraft') this.kraftId = t.identifier; if (k === 'ausweichen') this.wegId = t.identifier; }
          continue;
        }
        if (t.clientX < innerWidth * 0.42 && this.stick.id === null) {
          this.stick.id = t.identifier; this.stick.x0 = this.stick.x = t.clientX; this.stick.y0 = this.stick.y = t.clientY;
          this.stickZeigen && this.stickZeigen(true, t.clientX, t.clientY, 0, 0);
        } else if (this.blick.id === null) { this.blick.id = t.identifier; this.blick.x = t.clientX; this.blick.y = t.clientY; }
      }
      e.preventDefault();
    };
    const zug = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.stick.id) {
          const R = 56; let dx = t.clientX - this.stick.x0, dy = t.clientY - this.stick.y0; const l = Math.hypot(dx, dy);
          if (l > R) { dx *= R / l; dy *= R / l; }
          this.seit = dx / R; this.vor = -dy / R;
          this.stickZeigen && this.stickZeigen(true, this.stick.x0, this.stick.y0, dx, dy);
        } else if (this.strich && t.identifier === this.zweitId) {
          this._male(t.clientX - this.zweitX, t.clientY - this.zweitY); this.zweitX = t.clientX; this.zweitY = t.clientY;
        } else if (t.identifier === this.blick.id) {
          const f = 0.0052 * this.empf * this.zoomF; this.bx += (t.clientX - this.blick.x) * f; this.by += (t.clientY - this.blick.y) * f;
          this.blick.x = t.clientX; this.blick.y = t.clientY;
        }
      }
      if (this.aktiv) e.preventDefault();
    };
    const ende = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.stick.id) { this.stick.id = null; this.vor = this.seit = 0; this.stickZeigen && this.stickZeigen(false); }
        if (t.identifier === this.blick.id) this.blick.id = null;
        if (t.identifier === this.feuerId) { this.feuerId = null; this.feuer = false; }
        if (t.identifier === this.hiebId) this.hiebId = null;
        if (t.identifier === this.kraftId) this.kraftId = null;
        if (t.identifier === this.wegId) this.wegId = null;
        if (t.identifier === this.zweitId) { this.zweitId = null; this.zweit = false; }
        if (t.identifier === this.hochId) { this.hochId = null; this.hochTouch = false; }
      }
    };
    document.addEventListener('touchstart', start, { passive: false });
    document.addEventListener('touchmove', zug, { passive: false });
    document.addEventListener('touchend', ende);
    document.addEventListener('touchcancel', ende);
  }

  sperren() {
    if (this.touch) return;
    try { const p = this.el.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* eingebettete Seiten dürfen das manchmal nicht: dann wird gezogen */ }
  }
  freigeben() { if (document.pointerLockElement) document.exitPointerLock(); }

  // Einmal je Runde: Tastatur in Laufrichtung umrechnen.
  lesen() {
    const t = this.tasten;
    if (!this.touch || t.size) {
      const pfeil = (c) => t.has(c) && !this._aktionVon(c);
      const v = (this._halt('vor') || pfeil('ArrowUp') ? 1 : 0) - (this._halt('zurueck') || pfeil('ArrowDown') ? 1 : 0);
      const s = (this._halt('seitrechts') || pfeil('ArrowRight') ? 1 : 0) - (this._halt('links') || pfeil('ArrowLeft') ? 1 : 0);
      if (this.stick.id === null) { this.vor = v; this.seit = s; }
      if (!this.touch) this.rennen = this._halt('rennen') || (this.schiebtRennen && this._halt('umschalt'));
    }
    this.pad.lesen(this);
    const bx = this.bx, by = this.by;
    this.bx = 0; this.by = 0;
    return { bx, by };
  }
  _male(dx, dy) { const S = this.strich, p = S[S.length - 1]; if (dx || dy) S.push({ x: p.x + dx, y: p.y + dy }); }
  _druck(name) { this.einmal.add(name); this.zeit.set(name, performance.now()); this.zahl[name] = (this.zahl[name] || 0) + 1; }   // zahl: presses so far (tutorial)
  war(name) { return this.einmal.delete(name); }
  // Vorgemerkte Eingabe (Bibel, Nachsicht): ging die Aktion gerade nicht, bleibt der Druck kurz gemerkt.
  halte(name) { const z = this.zeit.get(name); if (z !== undefined && performance.now() - z <= GEFUEHL.puffer * 1000) this.einmal.add(name); }
  _aktionVon(code) {
    const b = this.belegung, a = Object.keys(b).find((k) => b[k] === code);
    return a || (code === 'ShiftRight' && b.umschalt === 'ShiftLeft' ? 'umschalt' : null);   // rechte Shift-Taste zählt mit
  }
  _halt(aktion) { const c = this.belegung[aktion]; return this.tasten.has(c) || (c === 'ShiftLeft' && this.tasten.has('ShiftRight') && !Object.values(this.belegung).includes('ShiftRight')); }
  // gehalten? (Knopf oder Taste einer Aktion)
  haelt(name) { if (name === 'umschalt' && (this.wegId != null || this.padWeg || this.tasten.has('KeyC'))) return true; if (name !== 'nahkampf') return this._halt(name); return this.hiebId != null || (name === 'nahkampf' && (this.padHieb || this._halt('nahkampf'))); }
  hoch() { return this._halt('sprung') || this.hochTouch || this.padHoch; }
  runter() { return ['KeyC', 'ControlLeft'].some((c) => this.tasten.has(c) && !this._aktionVon(c)); }
  haeltKraft() { return this.kraftId != null || this._halt('kraft'); }
}
