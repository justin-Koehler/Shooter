# Open World 2.0: Bestand (Phase 1)

Stand 31.12.2026, `main` dc4a33a (bis PR 208; PR 207 und 208 nur in den Ereigniswegen nachgezogen). Auftrag: [vorgaben/open-world-2.md](../vorgaben/open-world-2.md). Aus dem Code gelesen, nicht durchgespielt. „Vollständig“ heißt: tut, was es heute soll, nicht, dass der Masterprompt erfüllt ist. Dateien liegen in `quelle/`.

## Bestand (Abschnitt 2)

| Bereich | Heute | Stand | Fehlt für den Masterprompt |
|---|---|---|---|
| Entity Management | Kein gemeinsames System. Eigene Listen je Art: `gefecht.schlacht.gegner`, `volk.leben.v`, `verkehr.liste` und `zuFuss` | teilweise | Stabile IDs (`targetId`, Bewohner haben nur `nr`) |
| Game Loop | `main.js` `runde`: ein `requestAnimationFrame`, `dt` höchstens 0,1 s, ruft die Systeme in fester Folge | vollständig | Takt-Budget für KI |
| Rendering | `bild.js`, `comic.js`, `stufen.js` (vier Stufen), `sicht.js` | vollständig, Budgets überschritten ([KNOWN_BUGS](../../tasks/KNOWN_BUGS.md)) | Phase 12 |
| Combat | `gefecht.js`, `gegner.js`, `aegis.js`, `elite.js`; Trupphirn `taktik.js`, Befehle `absprache.js`, Regie `direktor.js` | vollständig | Trupp-Rollen Repair, Interceptor |
| Navigation | `wegnetz.js`, `pfad.js`, `innen.js` (Roboter), `volk_wege.js` (Bewohner), `strassennetz.js` (Verkehr), `anfahrt.js` (eigener Weg über die Fahrbahn), `offenweg.js`/`leitweg.js` (Führung) | vollständig, mehrere Netze | Kein Umbau nötig; keine weiteren Netze dazu bauen |
| NPC Behavior | `volk.js` Zustände und Ziele, `npc/nora.js` mit Gedächtnis | teilweise | Zuhause, Arbeit, Tagesplan, Persönlichkeit, Gedächtnis, reservierte Plätze, gestaffelte Reaktion |
| Traffic | `stadtverkehr.js`, `fahrer.js`, Ampeln, Hochbahn, ab `unterwegs.js` | vollständig | Umleitung bei Fahndung |
| Mission System | `kampagne.js` (Schritte), `offenmissionen.js`, `offenwelt.js`, `station9.js` | teilweise: nur die erste Etappe der 20 Missionen | Ereignisse bei Start und Ende |
| Economy | `geld.js`, `handel.js`, `waren.js` (16 Marken, 34 Produkte, Startwert 40 ₵) | teilweise | Verlauf, Version im Spielstand, Wohnungen, sichtbare Kosmetik, Lieferung, Kopfgeld, Werttransport |
| Reputation | Vertrauen je Viertel 0 bis 100 (`offenwelt.js`) | teilweise | AEGIS-Bedrohung, Ruhm, Beziehungen, Verfall |
| Savegame | `localStorage`, Schlüssel `heldenstadt.*`; `offen` (v1), Station 9 und `geld` eigene Schlüssel | teilweise | Migration alter Versionen, Weltzustand, Sicherungskopie |
| Event Handling | World Event Bus `weltbus.js` seit Phase 2 ([ARCHITECTURE](ARCHITECTURE.md)); Wahrnehmung und Treffer direkt | teilweise | Zeugen, Quellen für Überfall, Reparatur, Dimension, Ladenschluss |
| Input Mapping | `eingabe.js`: belegbare `AKTIONEN`, feste `FEST`; Controller | teilweise | siehe Widersprüche |
| Hero Abilities | Funke, Ori, Chalk (`*spiel.js`, `heldenkonfig.js`) | vollständig; Ballast ausgeblendet (`ARCHIV`), Patch und Button nicht spielbar | Weltobjekt-Tags, Paint Slide |
| Destruction | `bruch.js`/`bruchspiel.js`, `physik.js` (Jolt) | teilweise | Häuserschäden, Reparatur, Bleiben über Neuladen |
| Audio | `klang.js`, `musikdirektor.js`, Stimmen, `stadt_klang.js` | vollständig, ungehört geprüft | Durchsagen bei Fahndung |
| Physics und Collision | `kollision.js` (Held, Roboter, Schüsse), Jolt nur für lose Dinge | vollständig; Karussellpferde ohne Kollision | Begehbarer Carrier (Moving Platform) |
| Fahndung (Abschnitt 4) | `Alarm` in `offenwelt.js`, Werte `ALARM` in `offenplan.js`, Zeichen `fahndungswelt.js`, Anfahrt und Carrier | teilweise | Sichtfeld, letzte bekannte Position, Suche, Zeugen, Kameras, Zustandsfolge. Heute gilt „gesehen“ = ein AEGIS im Umkreis von 45 m mit freier Sichtlinie |
| Medien (13) | METRO 9 (`METRO` in `offenplan.js`), Bildschirme `fahndungswelt.js`, `sendung.js` | teilweise | Schlagzeilen aus Ereignissen, Daily Pulse |
| Dimension (14) | Feste Wunder und Risse (`stadt_wunder.js`, `brooklynanomalie.js`, `goldriss.js`) | teilweise | Stufen, Wechsel eines Straßenstücks |
| Meridian Bank, Wohnungen (10, 11) | Eigene Aufgaben laufen | geplant/läuft | |

Fehlerhafte Funktionen: [KNOWN_BUGS](../../tasks/KNOWN_BUGS.md).

## Wie die Systeme heute miteinander reden

Stand Phase 1. Seit Phase 2 laufen Fahndung, Beute, Lohn, Ruf und Nachrichten über den Bus; der Abschnitt „Wo der Bus ansetzt“ ist damit umgesetzt (ohne die `melde`-Wege).

| Weg | Von → an | Trägt |
|---|---|---|
| `Unterwegs.melde(art, ort)` | Schüsse und Explosionen → Verkehr, Tauben, Bewohner, Nora | `explosion`, `kampf` |
| `spiel.volk.melde(art, ort)` | `offenspiel._melde`, `abschuss` → Bewohner | `flug`, `landung`, `kampf`, `besiegt` |
| `volk.leben.melde('gegner')`, `nora.melde('gegner')` | `unterwegs.vor`, jedes Bild | Gegner in der Nähe |
| Überschriebenes `gefecht.bild.explosion` | `unterwegs.js` | Einstieg jeder Explosion |
| Rückgabelisten `{ typ }` | Regelmodule (`gefecht`, `kampagne`, `Alarm`, `Einsaetze`) → Aufrufer | Treffer, Tod, Stufe, Trupp, Ruf |
| Direkte Aufrufe | `main.js` → `offen.abschuss/schritt/missionFertig`; `offenspiel` → `handel.lohn`, `w.vertraue`, `alarm.tat`, `radio.push` | Belohnung, Ruf, Fahndung, Nachrichten |
| Rückruf `V.notruf` | Bewohner → nur eine Sprechzeile | Notruf erhöht die Fahndung nicht |
| `gefecht.zivil` → `volk.leben.verletze` | Schüsse und Schläge → Bewohner (PR 207) | Treffer an Menschen; der Haken `opfer(v)` für Fahndung und Ruf ist noch nicht belegt |
| Abfragen je Bild | `spiel.lage`, `alarm.stufe`, `lauf.art` | Zustand |

`ereignisse.js` ist **nicht** der Bus, sondern kleine Szenen in Missionen. Den Bus anders benennen (Vorschlag: `weltbus.js`).

## Wo der Bus ansetzt (Vorschlag für Phase 2)

1. `quelle/weltbus.js` als reine Regel mit Test: `sende(ereignis)`, `hoere(typ, tu)`; Zustellung erst am Ende des Schritts (keine rekursiven Ketten), `sourceEventId`, Entprellen je Typ und Ziel. Nur ein Objekt, an `spiel` gehängt, weil Missionen, Arenen und freie Stadt es teilen.
2. Zuerst die bestehenden `melde`-Wege darauf legen, ohne Verhalten zu ändern: `Unterwegs` abonniert für Verkehr, Tauben, Bewohner, Nora.
3. Dann die Quellen: `offenspiel.abschuss` (AEGIS_DESTROYED), `_wagenGetroffen` (AEGIS_ATTACKED, VEHICLE_DESTROYED), `missionFertig` und `_einsatzFertig` (MISSION_COMPLETED, CIVILIAN_RESCUED), `bruchspiel` (BUILDING_DAMAGED), `handel.wahl` (ITEM_PURCHASED).
4. Zuletzt die Empfänger aus den direkten Aufrufen lösen: Fahndung (`alarm.tat`), Ruf, Nachrichten, Lohn. Belohnung je Ereignis-ID genau einmal.
5. Trefferlisten im Gefecht bleiben, wie sie sind: Sie laufen jedes Bild und sind keine Weltereignisse.

`districtId`: Im Spiel gibt es nur `station` und `heights` (`VIERTEL` in `stadtplan.js`), nicht `station9`.

## Widersprüche zum heutigen Stand

| Masterprompt | Heute | Folge (Vorschlag, bis Justin anders sagt) |
|---|---|---|
| 16: H = Inspect | H blendet das HUD aus; F heißt im Menü „Inspect“ und ist die Kontext-Taste | Phase 8: F in „Interact“ umbenennen, Inspect auf H, HUD-Taste verlegen |
| 16: ohne T, G, B, C | T Tageszeit (bei Chalk Graffiti), G Wetter, B Spray, C Ausweichen, Alt Sprint | Bleiben; T und G gehören eigentlich ins Entwicklermenü |
| 4: Schwellen 10/25/45/65/85 | `ALARM`: 12/28/48/70/90, sechs Stufen 0 bis 5 | Phase 4 stellt um |
| 5: „fünf Patrouillen“ | `STREIFEN` in `streifen.js` | passt |
| 11: Loft im Iron District, Penthouse in Downtown | Karte ist der Ausschnitt um Station 9 mit zwei Vierteln im Code; „Erweitere die Karte nicht“ (22) | Phase 10: Loft und Penthouse an passende Häuser im Ausschnitt legen, Namen klären |
| 15: Ori „Zeitungen falten sich“ usw. | Oris Fähigkeiten bleiben unverändert (feste Regel) | Nur passive Optik (`resonanz.js`), keine Fähigkeit |
| 16: Chalk Paint Slide, „R Resource Recovery“ | neue Bewegung | Keine Ori-Frage; Phase 8 |
| 3 bis 4: keine Anzeige der Fahndung | so gebaut | passt |
| 2: keine automatische Veröffentlichung | AGENTS: fertige Stände per PR nach `main`; Webseite nur per eigenem Upload | passt, kein Upload ohne Justins Ja |
| 12: Ruf | Konzept vom 30.12.: nur Vertrauen je Viertel | Phase 6 erweitert es, ersetzt es nicht |

## Technische Konflikte

Behoben in Phase 1:
- **Explosionen doppelt gemeldet:** `main.js` und `unterwegs.js` überschrieben beide `gefecht.bild.explosion`; Bewohner bekamen jede zweimal.
- **Erster Lohn mehrfach:** Wer „Seven Seconds“ verließ, setzte `fertig` zurück und bekam „First Response“ erneut bezahlt, samt Vertrauen.

Offen, je als eigene Aufgabe:

| Aufgabe | Worum es geht | Wann |
|---|---|---|
| Spielstände vereinen | `offen`, Station 9 und `geld` getrennt; „Neues Spiel“ leert nur `offen`, Geld und Besitz bleiben, Löhne gibt es erneut. Ob das gewollt ist, entscheidet Justin. Dazu Version und Migration | mit Phase 2 oder 5 |
| Fahndung an einen Ort | Heat steigt an mehreren Stellen direkt (`alarm.tat`), ohne Entprellen; Notruf zählt nicht | Phase 4 |
| `offenspiel.js` entlasten | Knotenpunkt für Alarm, Anfahrt, Streifen, Einsätze, Rennen; viele Threads ändern dieselbe Datei | mit Phase 2 und 4 herauslösen |
| Zeugen und Bewohner-IDs | Bewohner ohne feste ID, Ereignisse können keine Zeugen nennen | Phase 3 |

Nicht geprüft: Bildrate, Spielen von Hand, ob einzelne „vollständig“ genannte Systeme im Spiel fehlerfrei sind.
