# PAN-018 · Infinity nur mit den neuen Gegnern · Umsetzung

**Vorrang:** P0, Beginn direkt nach dem Upload, nach Ballasts Schildkorrektur. **Verantwortlich:** Gameplay Engineer. **Quelle:** Justin, 30.12.2026, 15:43: „bei infinity sollen die neuen gegner kommen nicht diese gelben roboter“.

**Lesart (Director):** Gelbe Roboter sind die alten Figuren `laeufer`, `spaeher`, `brecher`, `krabbler`, `koloss`. In Infinity kommen nur noch AEGIS, Hollow und Goliath. Der Stopp für FRACTURE ist nur dafür aufgehoben, Helden-Echos und Instabilität bleiben gestoppt.

## Spielerziel
Von Ebene 1 an gegen die neuen Gegner kämpfen, ohne dass der Einstieg schwerer wird.

## Aktueller Stand
Ausgewertet mit `ebene()` über 300 Startwerte je Ebene, Anteil der alten Gegner an den angelieferten:

| Ebene | 1 | 2 | 4 | 8 | 14 | 24 |
|---|---|---|---|---|---|---|
| Alt | 100 % | 58 % | 74 % | 85 % | 77 % | 75 % |

| Fundstelle | Was |
|---|---|
| `infinity.js`, `ebene()` | Größter Teil: übernimmt die Wellen aus `platzwellen.js`, nur die Hälfte der Gruppen wird durch AEGIS ersetzt |
| `infinity_zug.js` | Läufer und Späher auf dem Zug und als Verstärkung |
| `infinityspiel.js` | Ersatzgruppe bei leerem Vorrat, falscher Boss mit Läufer als Unterbau |
| `infinity_raeume.js` | Axt-Raum tauscht Fernkämpfer gegen Läufer |
| `infinity_bosse.js`, `main.js` | Körper des Scrap King |
| `infinity_wunder.js` | „Gespalten“ lässt Krabbler entstehen |
| `platzwellen.js`, `NEU` | Ankündigungen wie „Scouts join the Walkers“ |
| `infinity_portalbild.js` | Gezeichnete Roboter auf den Portalen, Aussehen prüfen |

## Gewünschtes Verhalten (Vorschlag, Anzahl im Spiel abstimmen)
| Alt | Neu | Warum |
|---|---|---|
| `laeufer` | `trooper` | Gleiche Rolle. Weniger Leben, aber stärkere Salven und klügeres Verhalten: auf Ebene 1 bis 3 einer weniger |
| `spaeher` | `hound`, ab Ebene 8 auch `screamer` | Bewegliche Störer. Der Hound trifft deutlich härter als der Späher, daher nur etwa halb so viele |
| `brecher` | `breacher`, einzeln | Schwerer Gegner der Gruppe |
| `krabbler` im Schwarm | `crawler`, etwa ein Viertel der Zahl | Viereinhalbmal so viel Leben, dreifacher Schaden |
| Scrap King | Körper des `breacher` | Regel mit den Magneten, Leben und Name bleiben |
| Falscher Boss | Putzroboter bleibt, Unterbau `trooper` | Eigene Figur, kein alter Roboter |

- Umwandlung an **einer** Stelle am Ende von `ebene()`. `platzwellen.js` bleibt unverändert, weil die Arcade-Wellen es weiter nutzen.
- Eigene Ankündigungen für Infinity statt `NEU`, passend zu dem, was wirklich zuerst auftaucht.
- `je` (gepanzerte Läufer, schnelle Späher) wirkt auf die neuen Arten nicht mehr. Ab Ebene 8 prüfen, ob es zu leicht wird.

## Ausgeschlossen
Arcade-Wellen, Kampagne und offene Welt. Neue Gegner, neue Figuren, Helden-Echos, Instabilität.

## Risiken
- **Leistung:** Der Krabbler-Schwarm wird gesammelt gezeichnet (`schwarmbild.js`), der Crawler ist eine volle Figur. Deshalb weniger davon, gleichzeitige Zahl begrenzen und auf „kartoffel“ messen.
- **Zählung:** `schwarmLebend()` zählt nur Gegner mit `schwarm`. Crawler zählen zu den großen, bei mehr als zehn stockt der Nachschub (`_landen`), und sie geben volle Scherben.
- **Spaltung:** `gespalten` begrenzt sich über `schwarmLebend()`. Mit Crawlern braucht es eine eigene Obergrenze.
- **Zug:** Späher fliegen dort neben dem Wagen. Ein Hound kann das nicht, dort eher `screamer` oder ein Trooper mehr.

## Abnahme
| ID | Gegeben, wenn | Dann | Stand |
|---|---|---|---|
| A1 | 300 Startwerte, Ebene 1 bis 30, alle Portale | Keine alte Art in `drops` | ungetestet |
| A2 | Jeder Raum, Boss und jedes Ereignis läuft im Testspiel | `gefecht.setze` bekommt keine alte Art | ungetestet |
| A3 | Ebene 1 bis 5 | Gesamtleben und möglicher Schaden je Sekunde höchstens wie vorher | ungetestet |
| A4 | Testspieler mit jedem der fünf Helden, gleiche Startwerte vorher und nachher | Ebene 1 bis 5 nicht häufiger verloren | ungetestet |
| A5 | Zug, Axt-Raum, falscher Boss, Scrap King, „Gespalten“ | Laufen ohne Fehlermeldung zu Ende | ungetestet |
| A6 | Ansage „NEW“ | Nennt nur Gegner, die auf dieser Ebene vorkommen | ungetestet |
| A7 | Ebene 6, 14, 24 auf allen vier Grafikstufen | Bilder für Justin, Bildzeit nicht schlechter als vorher | ungetestet |
| A8 | Arcade-Wellen | Unverändert | ungetestet |

## Offen
Die Arcade-Wellen zeigen weiter die alten Roboter. Justin hat nur Infinity genannt.
