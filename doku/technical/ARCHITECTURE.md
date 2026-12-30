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

## Gemeinsame Grundlage für Weltobjekte (geplant)
Justins Handbuch nennt Bausteine wie `InteractableObject`, `DamageableComponent` und `ObjectState`. Wir haben kein Komponentensystem. Vorschlag: denselben Zweck mit dem erfüllen, was es gibt, und keine zweite Verwaltung daneben bauen.

| Baustein | Heute |
|---|---|
| Körper und Masse | `physik.js` (`DINGE`) |
| Schaden und Material | `bruch.js` (`ARTEN`) |
| Interaktion je Held | `umwelt.js` (`TATEN`), noch auf dem Branch |
| Zustand und Besitz eines Objekts | fehlt, wird mit [PAN-017](../../tasks/backlog/PAN-017-ballast-fahrzeugschild.md) festgelegt |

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
3. Nur eine von der QA geprüfte Fassung geht zum Upload. Neue Dateien im Hauptordner müssen in `website.sh` stehen.
4. Jede Fassung bekommt einen Eintrag in [CHANGELOG](../core/CHANGELOG.md) mit Nummer und Commit.

Die laufende Fassung baut noch der Story Designer (Sound). Danach übernimmt der Architect.

## Technische Schulden (gemessen am 30.12., main 4b391cc)
- `main.js` hat 2.516 Zeilen und bindet 136 Module ein.
- Kreise beim Einbinden: `brooklynarena/hof/oben/plan` (4 Module), die Brooklyn-Bilddateien rund um `brooklynplatz.js` und `brooklynhaus.js` (11), `stadt_ga_strasse/innen/bild` (3), `infinity_zug/raeume` (2), `stresstest/leistungsbild` (2).
- Vom Spiel nicht erreichbar: `bahnplan.js`, `orte.js`, `stadtleben_daten.js`, `stadtleben_geschichten.js`. Vor dem Löschen prüfen, ob Tests oder geplante Arbeit sie brauchen.
- Es gibt keine automatische Prüfung bei Pull Requests.
