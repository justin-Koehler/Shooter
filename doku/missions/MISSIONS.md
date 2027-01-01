# Missionen

> **Seit 1.1. gilt die [Kampagne](../story/CAMPAIGN.md)** ([Vorgabe](../vorgaben/storykanon-fracture.md)). Die Tabelle unten ist überholt; gebaut sind weiter 01 bis 03.

Es gilt die Liste aus dem [Open-World-Konzept, Abschnitt 5](../open-world-konzept.md) (Justin, 13:05). Ältere Missionsbücher liefern Szenen und Ideen, aber nicht Reihenfolge und Namen.

| Nr. | Mission | Startpunkt | Stand |
|---|---|---|---|
| 01 | First Response | Feuerwache | spielbar (Prototyp) |
| 02 | Seven Seconds | Fulton Avenue | spielbar (Prototyp) |
| 03 | Lockdown | Station-9-Platz | spielbar (Prototyp) |
| 04 | [The Last Job](04-the-last-job.md) | U-Bahn-Station | Missionsblatt, Entwurf |
| 05 | Heavy Metal | Transit Depot | geplant |
| 06 | The Last Train | Bahndepot | geplant |
| 07 | Out of Line | Basketballplatz | geplant |
| 08 | Missing | Ballasts Wohnung | geplant |
| 09 | The Lost Toy | Spielzeugladen | geplant |
| 10 | Power Failure | Kraftwerk | geplant |
| 11 | The Ark | Frachter HOPE | geplant |
| 12 | Beyond Brooklyn | HELIOS Tower | geplant |
| 13 | A Thousand Wishes | Chinatown | geplant |
| 14 | Curtain Call | Broadway | geplant |
| 15 | The Silent Park | Central Park | geplant |
| 16 | Lost and Found | Grand Central | geplant |
| 17 | Kairos | HELIOS-Forschungseinrichtung | geplant |
| 18 | Fatal Error | Times Square | geplant |
| 19 | The Crown | HELIOS-Hauptquartier | geplant |
| 20 | Ground Zero | Dimensionskern | geplant |

Vorschlag, Antwort von Justin offen: Mission 12 endet auf der ganz begehbaren Brooklyn Bridge.

Die fünf Missionen der Geschichte „Station 9 – Die Kapsel“ stehen für sich: [station9.md](station9.md).

## Dazu in main
Einsätze, AEGIS ALERT, Vertrauen, drei Gesuchte, vier Ereignisse, Karussell-Stromausfall, eine Anomalie, Captain Ruiz am Einsatztisch. Nebenmissionen: Class Dismissed (The Heights), Lights in the Park (Riverside), Weightless (Ground Zero).

Es fehlen die Ereignisse Verfolgungsjagd, entgleister Zug, Brückeneinsturz, Angriff auf das AEGIS-HQ und Stromausfall ganzer Viertel.

## Bauen
- Neue Missionen nach der [Vorlage](../../templates/mission.md). Jeder zugelassene Held braucht einen eigenen Lösungsweg. Beispiel aus Justins Handbuch: In „Die letzte Haltestelle“ stützt Ballast den Waggon, Funke löscht, Patch versorgt Verletzte, Chalk malt Fluchtwege, Ori faltet Plattformen aus Papier.
- Orte und Daten zentral in `quelle/offenplan.js`, Ablauf in `quelle/offenmissionen.js`. `tests/offenwelt.test.mjs` prüft, ob Orte frei stehen.
- Vor jeder Mission eine Comicseite mit drei Fragen.
- Alle fünf Helden sind heute von Anfang an verfügbar. Das ist unsere Übergangslösung, bis es ihre Missionen gibt.

Szenen: [Drehbuch](../story/drehbuch-erste-zehn-minuten.md), [Bauvorlage 01–03](../story/missionen-01-03.md), [Zwischensequenzen](../zwischensequenzen.md).
