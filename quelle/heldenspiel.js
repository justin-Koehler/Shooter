import { baueBallast } from './ballastspiel.js';
import { baueButton } from './buttonspiel.js';
import { bauePatch } from './patchspiel.js';
import { baueChalk } from './chalkspiel.js';
import { baueOri } from './orispiel.js';
// Adapter zwischen Eingabe, Heldenregeln und Darstellung. main.js ruft für den gewählten Helden nur diese Schnittstelle auf;
// Funke läuft (noch) direkt in main.js. Ein Held trägt sich mit einer Zeile in BAUER ein: ballast: baueBallast
//
// baueX(c) → Adapter. c: { eingabe, spieler, kamera, gefecht, held, anzeige, klang, heldenbild, schuss, raum, lauf, scene, handy, modelle,
//                          halt(s) Trefferpause, zeitlupe(s), schlagbild() Comic-Standbild bei harten Treffern, haken [{x,y,z}] Seilpunkte der Karte }
// Pflicht:
//   neu(ganz)            ganz = true: neuer Lauf oder Heldenwahl, alles auf Anfang. false: Respawn, Fortschritt der Ulti bleibt.
//   aufraeumen(grund)    'wechsel' | 'tod' | 'menue' | 'pause' – Seil, Haftung, Geräte, Dauertöne weg. 'pause' nur Töne.
//   schritt(dt, darf)    eine Runde Regeln + Welt, nach spieler.schritt. darf = false: Eingaben ignorieren. Tasten mit eingabe.war(…)
//   anzeige()            { munition: { zahl, max?, knapp, balken 0..1 }, chips: [{ a: 0..1, an, n }], ulti: { voll 0..1, bereit, aktiv 0..1 }, spalt, laedt 0..1 }
// Optional:
//   bewege(dt, vor, seit, extra)  eigene Bewegung vor der normalen. true = selbst bewegt (raum.bewege aufrufen), false = normal weiter
//   bild(dt)             Darstellung nach schuss.schritt (Kamera steht fest)
//   ereignis(e)          jedes Ereignis aus gefecht.schritt (tot, treffer, geblockt …)
//   nahkampf: false      kein allgemeiner Schlag auf V
const BAUER = {
  ballast: baueBallast,
  patch: bauePatch,
  chalk: baueChalk,
  ori: baueOri,
  button: baueButton,
};

export function baueHeldenspiel(c, bauer = BAUER) {
  const gebaut = {};
  let id = null;
  const da = () => (id && gebaut[id]) || null;
  return {
    get aktiv() { return da(); },
    hat: (h) => !!bauer[h],
    waehle(h) {
      if (da()) da().aufraeumen('wechsel');
      id = bauer[h] ? h : null;
      if (id && !gebaut[id]) gebaut[id] = bauer[id](c);
      const a = da();
      c.spieler.regel = a && a.bewege ? (...x) => a.bewege(...x) : null;
      if (a) a.neu(true);
    },
    neu(ganz) { if (da()) da().neu(ganz); },
    aufraeumen(grund) { if (da()) da().aufraeumen(grund); },
  };
}
