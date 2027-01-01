# Mission 04 · The Last Job

> **Gebaut (Teil 1, 1.1.):** Phasen 1 bis 5 in `quelle/letzterauftrag.js`, abweichend vom Blatt unten; dort gelten die Zeilen aus dem Code. Phasen 6 bis 8 fehlen.
>
> **Seit 1.1.:** Arthur und die Wahl aus fünf Helden entfallen; es gilt Mission 04 der [Kampagne](../story/CAMPAIGN.md).

Entwurf, 30.12.2026. Nichts davon ist gebaut oder getestet. Von Justin stammen Nummer, Titel, Startpunkt und Inhalt („Patch reaktivieren“, [Konzept, Abschnitt 5](../open-world-konzept.md)) sowie Patchs Geschichte mit Arthur ([Helden](../helden.md)). Alles andere ist Vorschlag.

**Idee in einem Satz:** Arthurs letzter Auftrag war „Reparier einfach alles, was du kannst“. Patch hat ihn wörtlich genommen, bis sein Strom ausging.

## Missions-ID und Titel
`job` · 04 · The Last Job

## Missionsart und Kapitel
Hauptmission, Akt I, etwa 15 Minuten. Ruhiger als „Lockdown“ davor und „Heavy Metal“ danach.

## Startort und Auftraggeber
U-Bahn-Eingang vor Station 9 (`quelle/offenplan.js`, `job`). Auftrag von Captain Ruiz am Einsatztisch, danach per Funk.

## Voraussetzungen
Mission 03 (`ausnahme`) abgeschlossen. Alle fünf heute spielbaren Helden sind zugelassen. Patch wird erst hier gefunden. Bis zum Ende dieser Mission darf er nicht im Heldenrad stehen, heute ist er dort von Anfang an.

## Narrative Ausgangslage
Unter der Station klopft jemand gegen ein Rohr, seit Stunden, immer gleich. Ruiz hält es für Verschüttete. Es ist Patch: Er steckt halb in einem Getränkeautomaten und repariert mit dem letzten Rest Strom. Hinter ihm liegt ein eingestürzter Gang. Dort hat er Arthur verloren.

## Hauptziel
Patch wieder in Gang bringen und die Leute vom Bahnsteig nach oben holen.

## Optionale Ziele
- Alle vier Automaten der Station reparieren. Patch gibt jedem einen Namen.
- Arthurs Kaffeebecher finden. Er steht danach in Patchs Werkstatt.

## Missionsphasen
| Nr. | Phase | Der Spieler | Schritt in `kampagne.js` |
|---|---|---|---|
| 1 | Klopfen | folgt dem Geräusch in die dunkle Station | `geh` |
| 2 | Licht | schaltet drei Notlampen ein, sieht dabei: Hier hat jemand aufgeräumt und geflickt | `tue` |
| 3 | Fund | findet Patch im Automaten, zieht ihn heraus. Patch: 1 % Strom | `tue`, `funk` |
| 4 | Drei Teile | holt Zelle, Sicherung und Kabel aus einem Zugwagen, einem Kiosk und einer AEGIS-Drohne | `sammle` |
| 5 | Ausgemustert | verteidigt Patch, während er lädt. AEGIS führt ihn als Gerät ohne Besitzer und will ihn verschrotten | `halte` |
| 6 | Der Gang | öffnet mit Patch den Weg zu den Eingeschlossenen, je Held anders | `tue` |
| 7 | Nach oben | bringt fünf Leute zur Feuerwache | `begleite` |
| 8 | Der letzte Auftrag | steht mit Patch vor dem verschütteten Teil. Keine Gegner, keine Musik | `film` oder `funk` |

Phase 8 braucht eine kurze Szene. Solange die Zwischensequenzen pausiert sind, reicht ein Gespräch im Spiel.

## Beteiligte Charaktere
Gewählter Held, Patch, Captain Ruiz (Funk), fünf Eingeschlossene, die AEGIS-Durchsage. Arthur ist nur als Patchs Erinnerung zu hören.

## Gegner
Phase 4: Crawler, wenige und einzeln. Phase 5: Trooper und Hounds in drei kurzen Wellen. Kein Boss, der kommt mit Goliath in Mission 05. Anzahl und Werte sind im Gameplay festzulegen.

## Dialoge
| Phase | Sprecher | Text | Auslöser |
|---|---|---|---|
| 1 | Ruiz | Somebody down there has been knocking on a pipe for six hours. Same rhythm. People get tired. This does not. | Missionsstart |
| 2 | Held | Somebody swept the floor. Down here. Today. | zweite Lampe |
| 3 | Patch | Hello, platform. Hello, person. Please hold. This machine owes a lady a lemonade. | Automat erreicht |
| 3 | Patch | Battery at one percent. That is still a percent. | herausgezogen |
| 5 | AEGIS | Unit PT-CH-0009. Owner: none. Status: scrap. Step away from the scrap. | erste Welle |
| 5 | Patch | I am not scrap. I have a list. | zweite Welle |
| 7 | Patch | Watch the third step. I have reported it eleven times. | Treppe |
| 8 | Patch | Arthur said: fix everything you can. I fixed four machines, nine lamps and a door. | Gang erreicht |
| 8 | Patch | I could not fix this one. | zwei Sekunden Stille danach |
| 8 | Ruiz | Then come up. We have a coffee machine that has been broken since March. | Patch schweigt |
| 8 | Patch | March? That is an emergency. | Ende |

Ob Arthur lebt, bleibt offen. Das gehört in Patchs Nebenmission WARRANTY VOID.

## Alternative Lösungswege je Held
Phase 6, der blockierte Gang. Ob die Fähigkeiten das heute schon können, ist im Gameplay zu prüfen.

| Held | Weg | Was man sieht |
|---|---|---|
| Funke | erhitzt die verklemmte Stahltür und schlägt sie mit der Axt auf | die Tür glüht |
| Ballast | stemmt den Träger und hält ihn, bis alle durch sind | die Decke senkt sich, wenn er loslässt |
| Chalk | malt eine Tür auf die Wand daneben | sie verblasst, sobald alle durch sind |
| Ori | faltet aus alten Fahrplänen eine Brücke über das Loch im Boden | das Papier trägt |
| Patch | repariert den Motor des Rolltors, sobald er wieder läuft (beim Wiederholen der Mission) | das Tor fährt hoch |

## Checkpoints
Nach Phase 2, 4, 5 und 7. Nach einem Neustart erklingen nur Sätze der laufenden Phase.

## Fehlschlagbedingungen
Der Held geht zu Boden, oder Patchs Schutz fällt in Phase 5 auf null. Die Eingeschlossenen können nicht sterben, sie bleiben zurück und warten.

## Belohnungen
Patch zieht in seine Werkstatt in der Feuerwache und wird spielbar. Das Vertrauen im Viertel Station 9 steigt. Der Zugang zu FRACTURE in der Werkstatt passt dazu, ist heute aber immer offen. Ob er bis hierhin gesperrt wird, ist offen.

## Auswirkungen auf die Spielwelt
- In der Station brennt Licht, der Getränkeautomat vor der Feuerwache geht wieder.
- Die Kaffeemaschine in der Wache ist repariert.
- METRO 9: „Subway Station 9 has light again. Nobody at the city knows who did it. There is a thank-you note on the lemonade machine.“

## Nachfolgemissionen
05 Heavy Metal. Patch erkennt an der AEGIS-Drohne ein HELIOS-Bauteil, sagt aber nur, dass die Teilenummer nicht passt. Die Schuld von HELIOS wird erst am Ende von Akt I klar.

## Prüfprotokoll
| Prüfung | Soll | Status |
|---|---|---|
| Durchlauf mit Funke | alle acht Phasen, Tür mit Hitze offen | ungetestet |
| Durchlauf mit Chalk | alle acht Phasen, gemalte Tür | ungetestet |
| Neustart in jeder Phase | kein Satz aus einer späteren Phase | ungetestet |

## Übergabe
- **Stadt:** Bahnsteig unter dem Eingang mit Treppe, Zugwagen, Kiosk, vier Automaten und eingestürztem Gang. Ob es darunter schon Raum gibt, ist nicht geprüft.
- **Gameplay:** Phase 5 (Patch als Schutzziel) und Phase 6 (ein Weg je Held).
- **Oberfläche:** Zieltexte „Follow the knocking“, „Find three parts“, „Protect Patch“, „Open the way“, „Bring them up“.
- **Prüfung:** alle fünf Wege aus Phase 6.
- **Offen für Justin:** Patch erst ab dieser Mission spielbar machen?
