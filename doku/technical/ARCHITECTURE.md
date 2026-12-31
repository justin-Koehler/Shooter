# Architektur

## Überblick
Statische Webseite ohne Server. `quelle/main.js` verdrahtet rund 350 Module in `quelle/`. esbuild bündelt sie zu `heldenstadt.js`. Rendering: three.js 0.187. Physik: Jolt in `heldenphysik.js`. Koop: PeerJS.

| Erzeugte Datei | Inhalt |
|---|---|
| `heldenstadt.js` | Gebündelter Code |
| `heldenphysik.js` | Jolt |
| `modelle.paket` | Modelle, die sofort gebraucht werden |
| `helden.paket` | Helden, die bei Bedarf laden |

## Aufteilung im Code
| Muster | Bedeutung |
|---|---|
| `x.js` | Regeln ohne Grafik, in Node testbar |
| `xbild.js` | Darstellung |
| `xspiel.js` | Verdrahtung mit dem Spiel |
| `*plan.js`, `*_daten.js` | Daten |

Diese Trennung einhalten: Eine Regel, die three.js einbindet, lässt sich nicht mehr schnell testen. Gemeinsame Bausteine zuerst suchen: `brooklynform.js`, `kollision.js`, `zufall.js`, `modelle.js`, `material.js`, `stil.js`, `stufen.js`, `partikel.js`.

Speicher im Browser: Schlüssel beginnen mit `heldenstadt.`. Die Namen bleiben, sonst gehen Spielstände verloren.

## Schnittstellen
- `spiel.lage`: `erkunden`, `innen`, `gespraech`, `interaktion`, `gefahr`, `kampf`, sonst `undefined`. HUD und Waffenhaltung richten sich danach.
- `spiel.leistung.daten()`: Messwerte. Neue Partikel über `partikelTopf` in `partikel.js`.
- `offenplan.js`: alle Orte der offenen Welt.
- `umwelt.js` (`TATEN`) und `umweltspiel.js` (`TU`): Stadt-Interaktionen, noch auf dem Branch.
- `resonanz.js` (Regeln, `TATEN`), `resonanzplan.js` (Orte), `resonanzspiel.js` (Vorführung), `resonanzbild.js`/`resonanzpapier.js`/`resonanzfunke.js` (Netze): die Stadt reagiert von selbst auf Funke, Chalk und Ori.

## Weltereignisse (World Event Bus)

`spiel.bus` (`quelle/weltbus.js`, reine Regel): Quellen rufen `bus.sende(ART, { ziel, ort, daten })`, Empfänger `bus.hoere(ART, tu, rang)`; `main.js` stellt einmal je Bild zu. Arten, Schwere und Sperren stehen in `ARTEN`. Payload nach Abschnitt 3 der [Vorgabe](../vorgaben/open-world-2.md), dazu `daten` je Art; `districtId` ist `station` oder `heights`, `witnesses` bleibt leer, bis Bewohner IDs haben (Phase 3).

- Doppelt zählt nicht: je Ziel nur einmal (`einmal`) oder erst nach `sperre` Sekunden. Ketten brechen nach `TIEFE` Gliedern und im Kreis ab.
- Folgen in der freien Stadt: `quelle/weltfolgen.js` (Fahndung, Beute, Lohn, Vertrauen, Nachrichten). Neue Folgen dort oder als eigener Empfänger, nicht als direkter Aufruf an der Quelle.
- Gesendet wird: AEGIS_ATTACKED, AEGIS_DESTROYED, VEHICLE_DESTROYED (Transporter), CIVILIAN_RESCUED, CIVILIAN_INJURED, BUILDING_DAMAGED, MISSION_COMPLETED (Missionen, Einsätze, Rennen), DISTRICT_LOCKDOWN, PLAYER_IDENTIFIED, PLAYER_ESCAPED, ITEM_PURCHASED. Die übrigen Arten haben noch keine Quelle.
- Nicht auf dem Bus: Wahrnehmung je Bild (`melde('explosion'|'kampf')` an Verkehr, Tauben, Bewohner) und Treffer im Gefecht.

## Gemeinsame Grundlage für Weltobjekte (geplant)
Justins Handbuch nennt Bausteine wie `InteractableObject`, `DamageableComponent` und `ObjectState`. Wir haben kein Komponentensystem. Vorschlag: denselben Zweck mit dem erfüllen, was es gibt, und keine zweite Verwaltung daneben bauen.

| Baustein | Heute |
|---|---|
| Körper und Masse | `physik.js` (`DINGE`) |
| Schaden und Material | `bruch.js` (`ARTEN`) |
| Interaktion je Held | `umwelt.js` (`TATEN`), noch auf dem Branch |
| Zustand und Besitz eines Objekts | fehlt, wird mit [PAN-017](../../tasks/backlog/PAN-017-ballast-fahrzeugschild.md) festgelegt |

## Mitlaufende Technik
Justins Abschnitt 12 ([Reihenfolge der Systeme](../vorgaben/reihenfolge-systeme.md)) läuft ab jetzt neben allem anderen. Stand im Code vom 30.12.2026:

| System | Gibt es | Fehlt |
|---|---|---|
| Speicherstand | Fortschritt der offenen Welt: Missionen, Vertrauen, entdeckte Orte, Ort, Held, Tageszeit (`offenwelt.js`, Version 1). Einstellungen und Fertigkeiten getrennt | Mehrere Stände, Schäden in der Stadt, laufende FRACTURE-Läufe |
| Automatisches Speichern | Ort und Fortschritt der offenen Welt, Prüfpunkt je Mission | Sichtbares Zeichen, dass gespeichert wurde |
| Wiederherstellung | Kaputte Teile eines Stands fallen einzeln auf den Anfangswert zurück | Sicherungskopie des letzten guten Stands, Umzug alter Versionen |
| Leistung | Vier Stufen, Regelung im Betrieb, F3, F4, Stresstest | Budgets einhalten ([PERFORMANCE](PERFORMANCE.md)) |
| Streaming | Figuren laden bei Bedarf. Die Stadt ist ganz im Speicher und wird nach Entfernung gezeigt | Stadt in Sektoren laden und freigeben |
| Detailstufen | Häuser nah und fern, Bäume, Kleinteile nach Entfernung je Stufe | Einheitlich für alle Viertel, Figuren |
| Object Pooling | Partikel, Splitter, Geschosse in festen Töpfen, je Datei eigene | Messen, wo im Kampf noch neu angelegt wird |
| Speicherverwaltung | Einzelne Aufräumroutinen | Messung über eine lange Sitzung |
| Fehlerprotokoll | Fehler werden abgefangen und als Meldung gezeigt | Sammeln mit Stand, Stufe und Ort, zum Kopieren für den Spieler. Nichts wird ungefragt verschickt |
| Automatische Tests | über 900 Regeltests, Rauchtest, Kartenlauf | Lauf bei jedem Pull Request, Bildvergleich je Stufe |
| Versionen | Git, Fassungen im [CHANGELOG](../core/CHANGELOG.md) | Versionsnummer sichtbar im Spiel |
| Debug-Menü | F10: Messwerte, Gegner aufstellen, Schalter, Werte einstellen. Nicht in der Webseiten-Fassung | Heldenwechsel, Missionssprung, alle Helden |
| Entwicklerkonsole | nur `window.__spiel` in der Konsole des Browsers | Vorschlag: keine eigene bauen, F10 erweitern |

Reihenfolge (Vorschlag): Tests bei Pull Requests, Ruckler im Kampf, Fehlerprotokoll, Sicherungskopie des Spielstands. Streaming gehört zu Phase 0 und wird mit dem neuen Straßen- und Gleisplan entworfen.

## Eisenbahn (geplant)
[Entwurf Gleisnetz](GLEISNETZ.md): Datenformat, Stellwerk, automatische Prüfung.

## Parameter in der Adresse
| Parameter | Wirkung |
|---|---|
| `stadt=brooklyn`, `karte=gross` | Brooklyn, große Karte |
| `modus=` | `offen`, `mission01`, `lockdown`, `infinity`, `training`, `referenz`, `aegis`, `patrouille` |
| `held=` | `funke`, `ballast`, `patch`, `ori`, `chalk` |
| `stufe=` | `kartoffel`, `niedrig`, `mittel`, `hoch` |
| `schwer=`, `welle=`, `seed=`, `schritt=`, `szene=` | Schwierigkeit, Runde, Zufall, Einstieg |
| `auto=1`, `leistung=1`, `stress=1`, `debug=gegner` | Selbst starten, Messung, Stresstest, Gegnerzustände |
| `comic=0`, `bruch=0` | Ohne Comic-Look, ohne Zerstörung |

## Builds und Versionen
1. `npm run bauen` baut mit Entwicklermodus (F10).
2. `werkzeuge/website.sh <Ordner>` baut die Webseiten-Fassung ohne F10, kopiert alle nötigen Dateien und setzt `?v=`. Diese Fassung kommt nicht nach `main`.
3. Neue Dateien im Hauptordner müssen in `website.sh` stehen.
4. Jede Fassung bekommt einen Eintrag in [CHANGELOG](../core/CHANGELOG.md) mit Nummer und Commit.

## Technische Schulden (gemessen am 30.12., main 4b391cc)
- `main.js` hat 2.516 Zeilen und bindet 136 Module ein.
- Kreise beim Einbinden: `brooklynarena/hof/oben/plan` (4 Module), die Brooklyn-Bilddateien rund um `brooklynplatz.js` und `brooklynhaus.js` (11), `stadt_ga_strasse/innen/bild` (3), `stresstest/leistungsbild` (2).
- Vom Spiel nicht erreichbar: `bahnplan.js`, `orte.js`. Vor dem Löschen prüfen, ob Tests oder geplante Arbeit sie brauchen.
- Es gibt keine automatische Prüfung bei Pull Requests.
