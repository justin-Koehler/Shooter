# Spielgefühl: Stand, Lücken, Reihenfolge

Plan des Gameplay Engineers zu Justins Entwicklungsreihenfolge vom 30.12.2026, 15:58, Abschnitte 1 bis 4. Am Code nachgelesen, nichts davon neu gebaut oder von Menschen gespielt. Reihenfolge und Lösungen sind Vorschläge.

**Da** heißt im Spiel, **halb** heißt teilweise oder nur für einzelne Helden oder Orte, **fehlt** heißt im Code nicht gefunden.

## 1. Bewegung
| Punkt | Stand | Was da ist, was fehlt |
|---|---|---|
| Laufen, Sprinten | da | Rennen von selbst, je Held eigenes Tempo (`heldenkonfig.js`) |
| Schleichen | fehlt | Geduckt wird nur, wer im Slide unter etwas liegen bleibt. Gegner hören noch keinen Unterschied |
| Springen, Landen | da | Sprung kurz nach der Kante und Vormerken, Landung nach Fallhöhe, Abrollen bei Funke. Kein Fallschaden, das bleibt so |
| Hochziehen, Übersteigen | da | `kante.js`, für alle. Eine Figur, die sichtbar greift, fehlt |
| Sliding | halb | Nur Funke. Vorschlag: Er behält es als Merkmal, Chalk bekommt es im Parkour |
| Schwimmen | fehlt | Eine unsichtbare Wand sperrt das Wasser. Braucht vom World Designer Einstiege und Tiefen am Uferpark |
| Leitern, Feuerleitern | fehlt | Feuerleitern sind nur gezeichnet, ohne Körper |
| Treppen ohne Ruckeln | halb | Stufen bis 0,5 m gehen von selbst, das Auge folgt weich. Auf den neuen Höhen nie gemessen |
| Kamera | da | Blickfeld, Neigung, Landung, Schritte, abschaltbares Wackeln |
| Beschleunigung, Trägheit | halb | Ballast hat eine eigene Rechnung mit Schwung. Die übrigen vier unterscheiden sich fast nur in Zahlen |
| Kollision, Boden | da | Mit Regeltests. Auf Hügeln und schrägen Kästen mehr Prüfung nötig |

| Held | Eigene Fortbewegung (Justin) | Stand |
|---|---|---|
| Funke | Druckluftsprung | halb: nur über eine Druckflasche vor den Füßen |
| Ballast | Supersprung und Durchbruch | fehlt. Sprünge gehen mit Tempo weiter, durch Wände kommt er nicht |
| Ori | Schweben und Plattformen | halb: Fliegen und Gleiten da, Plattformen fehlen. Aus Papier statt Kristall (Justin, 15:09, Lesart) |
| Chalk | Dynamischer Parkour | halb: Sprungfelder und Wände zeichnen da, Wandlauf und Ketten fehlen |
| Patch | Schwebedüsen | fehlt. Heute Magnetstiefel an Stahlwänden, die bleiben |
| Button, GL!TCH | Federn, Teleportation | Button nur auf seinem Branch, GL!TCH nicht begonnen |

## 2. Interaktion, Physik, Zerstörung
| Punkt | Stand | Was da ist, was fehlt |
|---|---|---|
| Aufnehmen, Werfen | fehlt | Lose Dinge gibt es (`DINGE` in `physik.js`), greifen kann sie niemand. Ori wirft gefaltete Autos (Branch) |
| Türen, Fenster öffnen | halb | Sie gehen nur kaputt, nicht auf |
| Fahrzeuge bewegen | fehlt | Geparkte Autos sind fest, außer für Ori und Chalk (Branch). Auftrag für Ballast: [PAN-017](../../tasks/backlog/PAN-017-ballast-fahrzeugschild.md) |
| Möbel umwerfen | fehlt | Möbel gehören fest zum Raum |
| Glas zerstören | da | Schaufenster, Splitter, Durchspringen |
| Wände durchbrechen | fehlt | Nur Türen, Fenster und das Lager |
| Maschinen, Lichtschalter | halb | Karussell und Getränkeautomat reagieren, Schalter fehlen |
| Untersuchen | fehlt | |
| Sitzen | halb | Bänke am Ufer |
| Je Held verschieden | halb | Je sechs für Ori und Chalk (Branch), Funke über Hitze und Wasser |
| Kettenreaktionen | da | Aus Eigenschaften, nicht einzeln gebaut ([Zerstörung](../zerstoerung.md)) |
| Bleibende Schäden | fehlt | Nach dem Neuladen ist alles heil |
| Ort | halb | Das Zerbrechliche steht nur rund um Station 9 und Fulton Avenue, nicht auf der übrigen großen Karte |

**Grundlage:** kein zweites System. Eigenschaften in `umwelt.js`, Schaden in `bruch.js`, Körper in `physik.js`. Neu ist nur Zustand und Besitz eines Dings, gemeinsam mit dem Architect.

## 3. Kampfgefühl
| Punkt | Stand | Was da ist, was fehlt |
|---|---|---|
| Rückstoß, Streuung, Nachladen, Wechsel | da | Der Rückstoß ist klein und geht von selbst zurück, ohne Muster |
| Trefferzonen | da | Kopf, Arme, Bein, Kerne |
| Projektile | halb | Gegner schießen sichtbare Geschosse, Funkes Schüsse treffen sofort. Vorschlag: so lassen |
| Einschläge je Material | da | Funken, Splitter, Abprall je Stoff |
| Nahkampf | da | Axt mit Richtungen, Fäuste |
| Hitmarker, kritisch, Teilchen, Ton, Hitstop | da | |
| Trefferanimation der Gegner | da | Zucken, Taumeln, Teile fliegen ab |
| Camera Shake | halb | Nur an oder aus. Regler in Stufen fehlt |
| Ragdoll | halb | Zerstörte Roboter zerfallen in Körper mit Physik. Kein schlaffer Körper, bei Hollow Zerfall (Vorschlag: so lassen) |
| Ausweichen, Blocken | halb | Slide, Blocken nur mit Funkes Axt, Ballasts Schild |
| Unterbrechen, Betäuben, Rückstoß | da | Regel, welcher Angriff was unterbricht, ist nirgends einheitlich |
| Umweltangriffe | halb | Nur wo Zerbrechliches steht |
| Fähigkeiten kombinieren | halb | Je Held ja, zwischen Helden nicht |

## 4. Funke und Ballast vollständig
| Funke | Stand | Ballast | Stand |
|---|---|---|---|
| Gewehr | da | Nahkampf | da |
| Feuerwehr-Axt | da | Fahrzeuge anheben | fehlt |
| Hitze | da | Fahrzeugschild | fehlt |
| Druckflasche | da | Gegenstände werfen | fehlt |
| Weißglut | da | Supersprung | fehlt |
| Feuer und Wasser | halb: Löschen fehlt als Fähigkeit | Bodenschlag | da: Notbremsung aus der Luft |
| Animationen in der Ich-Sicht | halb: Hände und Waffen da, Greifen, Klettern und Haltung nach Lage fehlen | Wände durchbrechen, Physik | fehlt |

Einzelheiten: [Ballast](faehigkeiten/ballast.md), [Funke](faehigkeiten/funke.md).

## Reihenfolge
Zuerst, wie schon geplant: Ballasts Schildkorrektur, dann [PAN-018](../../tasks/backlog/PAN-018-infinity-neue-gegner.md). Die fertigen Stadt-Interaktionen von Ori und Chalk kommen dabei mit nach main, weil spätere Schritte darauf aufbauen. Danach:

| Schritt | Inhalt | Fertig, wenn | Braucht |
|---|---|---|---|
| 1 | **Teststrecke Bewegung:** Treppen, Hänge, Kanten, Lücken, Engstellen. Messwerte je Held für Antritt, Bremsweg, Sprung und Kameraruckeln | Jeder Held läuft sie automatisch bei 30 und 144 Bildern gleich, Lücken sind notiert | |
| 2 | **Grundbewegung:** Treppen und Hänge glatt, Schleichen, Feuerleitern | Vom Gehweg aufs Dach ohne Fähigkeit, Gegner hören Schleichen später | World: Körper und Einstiege der Feuerleitern. AI: Gehör |
| 3 | **Ballasts Supersprung, Funkes Druckluftsprung** | Beide erreichen dasselbe Dach auf verschiedene Art | Character: Haltungen |
| 4 | **Zustand und Besitz von Dingen**, Aufnehmen und Werfen für alle, Gewicht je Held | Kiste und Tonne: greifen, tragen, werfen, ablegen, auch bei Tod und Heldenwechsel | Architect: Vertrag. UI: Hinweise |
| 5 | **Ballast und das Auto:** PAN-017, danach Werfen und Schieben | Prüffälle in PAN-017 | Character: Griff und Finger |
| 6 | **Durchbruch:** markierte Wände, Möbel, Türen öffnen, Lichtschalter | Ballast stürmt durch eine Wand in einen Laden, andere nehmen die Tür | World: welche Wände |
| 7 | **Kampfgefühl:** Waffenhaltung nach Lage, Rückstoß, Regel fürs Unterbrechen, Wackeln in Stufen, Löschen für Funke | Fünf Minuten Kampf machen ohne Mission Spaß (Urteil Justin) | UI: Regler |
| 8 | **Zerbrechliches in weiteren Vierteln**, bleibende Schäden | Schaden ist nach Neuladen noch da | World: Aufstellung. Architect: Speichern |
| 9 | **Schwimmen** | Am Uferpark hinein und wieder heraus | World: Wasser, Einstiege |
| 10 | Eigene Fortbewegung für Patch, Chalk, Ori, dann Button, GL!TCH | Je Held die Strecke aus Schritt 1 | |

Funkes Waffenhaltung (P0 von Justin, 14:55) kann vorgezogen werden, wenn Schritt 2 oder 3 auf andere Rollen wartet. Nach jedem Schritt gibt es ein Video mit Ton und etwas zum Selberspielen.

## Für die Animation
Zeiten stehen im Code, hier der Ort. Die geplanten Werte sind Startvorschläge, sie ziehen beim Bau in den Code um.

| Vorhandene Bewegung | Dauer | Treffer oder Griff | Abbruch |
|---|---|---|---|
| Hochziehen | 0,45 s (`spieler.hochzieh`, Ballast `hoch`) | sofort an der Kante | nein |
| Übersteigen | 0,4 s (`spieler.hopp`) | sofort | nein |
| Abrollen | 0,44 s (`spieler.rolle`) | bei der Landung | nein |
| Slide | `FUNKE.rutschen.dauer` | rempelt durchgehend | Sprung, Axt |
| Axtschlag | rund 0,45 s | 0,07 s nach dem Loslassen | ab `FUNKE.hieb.abbrechen` durch Schuss |
| Schmelzschlag | halten ab `FUNKE.hieb.halten`, voll nach `FUNKE.hieb.voll` | 0,07 s nach dem Loslassen | wie Axtschlag |
| Ballasts Fäuste | `BALLAST.faust.takt` | nach `BALLAST.faust.ausholen` | Tod, gesperrte Eingabe |
| Schienenbrecher | laden bis `BALLAST.schiene.voll` | beim Loslassen | gesperrte Eingabe |
| Bodenschlag | bis zur Landung | beim Aufprall | nein |

| Geplante Bewegung | Zustände | Startvorschlag | Abbruch |
|---|---|---|---|
| Leiter | `ansetzen`, `klettern`, `oben` | Ansetzen 0,25 s, oben aussteigen 0,45 s | jederzeit durch Sprung |
| Schwimmen | `eintauchen`, `schwimmen`, `aussteigen` | Aussteigen 0,6 s | nur im Schwimmen |
| Schleichen | `geduckt` | Wechsel 0,18 s | jederzeit |
| Druckluftsprung | `stoss`, `flug` | Stoß 0,1 s | nach dem Stoß |
| Supersprung | `spannen`, `absprung`, `flug`, `aufprall`, `aufrichten` | Spannen bis 0,7 s, Absprung 0,08 s, Aufrichten nach dem Aufprall 0,4 s | im Spannen, beim Aufrichten nach 0,15 s durch Laufen oder Schlagen |
| Aufnehmen, Werfen | `greifen`, `halten`, `ausholen`, `loslassen` | Griff bei 0,2 s, Loslassen bei 0,15 s | bis zum Griff |
| Auto heben | wie PAN-017 | Griff bei 0,3 s, schützt ab 0,8 s (Justins Testwert), ganz oben bei 1,2 s, damit man die Last sieht (Character Artist) | bis zum Griff |

**Ballast macht wegen seiner Masse anders:** Leitern hält er nicht aus, er springt oder zieht sich mit dem Seil hoch. Übersteigen heißt bei ihm drüberwalzen. Er rollt nicht ab, er schlägt ein. Schleichen gibt es bei ihm nicht. Im Wasser sinkt er und läuft am Grund. Alles Vorschläge, Justin hat dazu nichts gesagt.

## Fallen
- **Schleichen nicht auf Strg:** Strg + W schließt im Browser den Tab. Vorschlag: C, dort liegt heute eine zweite Taste für Slide und Ausweichen.
- **Taste F** ist dreifach belegt ([GAMEPLAY](GAMEPLAY.md)). Vor Schritt 4 eine Reihenfolge festlegen, Justins Vorgabe ist F für alles im Zusammenhang, F halten für mehr.
- **Kollision:** Ballasts Durchbruch und bewegte Autos ändern feste Kästen. Gegnerwege und Deckung müssen das mitbekommen.
- **Zielrechner:** Bleibende Trümmer und Autos als Körper brauchen Obergrenzen je Grafikstufe. Die Wirkung im Spiel bleibt auf jeder Stufe gleich.
