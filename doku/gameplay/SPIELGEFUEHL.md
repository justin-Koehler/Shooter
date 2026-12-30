# Spielgefühl: Stand, Lücken, Reihenfolge

Plan des Gameplay Engineers zu Justins Entwicklungsreihenfolge (30.12.2026, 15:58, Abschnitte 1 bis 4) und seiner Vorgabe „Wie wir ein außergewöhnliches Spielgefühl entwickeln“ (16:02). Am Code nachgelesen, nichts davon neu gebaut oder von Menschen gespielt. Reihenfolge und Lösungen sind Vorschläge.

**Da** heißt im Spiel, **halb** heißt teilweise oder nur für einzelne Helden oder Orte, **fehlt** heißt im Code nicht gefunden.

## Woran wir es messen
Justins wichtigster Spieltest: Ein neuer Spieler bekommt Ballast, eine belebte Straße und zehn Minuten, ohne Mission, ohne Marke. Will er danach weiterspielen, stimmt das Fundament.

Daraus folgen vier Regeln für jeden Schritt:
1. **Eine Kraft, drei Zwecke.** Jede aktive Fähigkeit taugt für Kampf, Fortbewegung und Welt. Wo ein Zweck fehlt, steht es im Fähigkeitenblatt.
2. **Aus Eigenschaften, nicht aus Einzelfällen.** Was mit einer Bank geht, geht mit jeder Bank.
3. **Unterbrechbar.** Der Spieler verliert die Kontrolle nur kurz und mit Ansage.
4. **Kein Strafen fürs Ausprobieren.** Die Stadt reagiert, sie sperrt nicht.

## Gameplay Sandbox
Lesart: das Gebiet um Station 9 auf der großen Karte, etwa 150 × 150 m, keine eigene Testkarte.

| Justins Liste | Heute im Gebiet | Fehlt |
|---|---|---|
| Mindestens 100 interaktive Gegenstände | 32 zerbrechliche (10 Laternen, 6 Schaufenster, 3 Holztüren, 3 Hydranten und andere) und 17 lose | Greifbares: Bänke, Gullydeckel, Schilder, Tische, Flaschen. Vor allem Gameplay und World |
| Zehn Fahrzeuge | Geparkte Autos als feste Hindernisse | Greifen, Schieben, Werfen (Gameplay) |
| Mehrere zerstörbare Wände | Keine | World wählt, Gameplay baut |
| Restaurant, Wohngebäude, Feuerwache | Bodega, Musikladen, ein weiterer Laden und Teile der Wache | Begehbares Restaurant und Wohnhaus (World) |
| Hochbahnstation, Park, Baustelle, Verkehr | Nicht von mir geprüft | Abgleich mit World und AI |
| 30 NPCs, fünf Gegnertypen | Gegnertypen da, Bewohner nicht von mir gezählt | Reaktionen auf Ballast und Schäden (AI) |
| Funke und Ballast vollständig | Siehe Abschnitt 4 | |

## 1. Bewegung
| Punkt | Stand | Was da ist, was fehlt |
|---|---|---|
| Laufen, Sprinten | da | Rennen von selbst, je Held eigenes Tempo (`heldenkonfig.js`) |
| Schleichen | fehlt | Geduckt wird nur, wer im Slide unter etwas liegen bleibt. Gegner hören noch keinen Unterschied |
| Springen, Landen | da | Sprung kurz nach der Kante und Vormerken, Landung nach Fallhöhe, Abrollen bei Funke. Kein Fallschaden, das bleibt so |
| Hochziehen, Übersteigen | da | `kante.js`, für alle. Eine Figur, die sichtbar greift, fehlt |
| Sliding | halb | Nur Funke. Justin will es für alle (16:02). Vorschlag: alle rutschen kurz, Funkes Powerslide bleibt schneller und mit Feuerspur |
| Schwimmen | fehlt | Eine unsichtbare Wand sperrt das Wasser. Braucht vom World Designer Einstiege und Tiefen am Uferpark |
| Leitern, Feuerleitern | fehlt | Feuerleitern sind nur gezeichnet, ohne Körper |
| Treppen ohne Ruckeln | halb | Stufen bis 0,5 m gehen von selbst, das Auge folgt weich. Auf den neuen Höhen nie gemessen |
| Kamera | da | Blickfeld, Neigung, Landung, Schritte, abschaltbares Wackeln |
| Beschleunigung, Trägheit | halb | Ballast hat eine eigene Rechnung mit Schwung. Die übrigen vier unterscheiden sich fast nur in Zahlen |
| Kollision, Boden | da | Mit Regeltests. Auf Hügeln und schrägen Kästen mehr Prüfung nötig |

| Feinheit (Justin, 16:02) | Stand |
|---|---|
| Sprung kurz nach der Kante, 100 ms | da mit 120 ms (`kanteZeit`), auf 100 ms stellen |
| Sprung kurz vor der Landung vormerken, 120 ms | da mit 120 ms, bei Ballast 150 ms |
| Steuern in der Luft | da, je Held (`luftZug`) |
| Schwung bleibt erhalten | da bei Ballast und Funkes Slide-Sprung, sonst kaum |
| Sprunghöhe nach Tastendauer | fehlt, jeder Sprung ist gleich hoch |
| Hilfe beim Hochziehen, Eckenhilfe | da |
| Animationen abbrechen, Eingaben vormerken | da bei Funke, bei Ballast nur der Sprung |
| Erholung nach der Landung je Held | fehlt, nur die Kamera reagiert |
| An der Kante hängen, balancieren | fehlt, heute zieht er sich sofort hoch |
| Auf fahrenden Fahrzeugen stehen | fehlt für alle Fahrzeuge, nur auf dem Zug in FRACTURE gibt es eine eigene Lösung |

| Held | Eigene Fortbewegung (Justin) | Stand |
|---|---|---|
| Funke | Druckluftsprung, Luftdash, Rückstoß, mit der Axt festhalten, Landung abbremsen, am Hydranten auffüllen | halb: nur über eine Druckflasche vor den Füßen. Es fehlt die Entscheidung „Energie für Bewegung oder Schaden“. Vorschlag: Sprung und Dash kosten Hitze, keine neue Leiste |
| Ballast | Momentum, Supersprung, Durchbruch, Abstoßen von Fassaden, Einschlag, Autos schieben | halb: Schwung, Schulterstoß, Einschlag und Seil sind da. Supersprung, Durchbruch, Abstoßen und Schieben fehlen |
| Ori | Bleibt, wie er ist | Feste Regel, siehe unten. Kranich, Gleiten und Falten sind seine Fortbewegung |
| Chalk | Dynamischer Parkour | halb: Sprungfelder und Wände zeichnen da, Wandlauf und Ketten fehlen |
| Patch | Schwebedüsen | fehlt. Heute Magnetstiefel an Stahlwänden, die bleiben |
| Button, GL!TCH | Federn, Teleportation | Button nur auf seinem Branch, GL!TCH nicht begonnen |

**Feste Regel von Justin (30.12., 16:03):** „ori ist immer papier und nie fähigkeiten ändern egal was ich sag“. Was die Vorgaben von 15:58 und 16:02 Ori an Neuem geben (Kristallplattformen, Teleportieren, in der Luft stehen, Dash), ist deshalb nicht im Plan. Änderungen für alle, etwa Sprunghöhe oder Ducken, dürfen seine Tasten, Werte und Fähigkeiten nicht berühren. Auch seine fertigen Stadt-Interaktionen (Autos falten und andere) kommen deshalb nicht ins Spiel. Lesart: Die Regel gilt nur für Ori.

## 2. Interaktion, Physik, Zerstörung
| Punkt | Stand | Was da ist, was fehlt |
|---|---|---|
| Aufnehmen, Werfen | fehlt | Lose Dinge gibt es (`DINGE` in `physik.js`), greifen kann sie niemand.  |
| Türen, Fenster öffnen | halb | Sie gehen nur kaputt, nicht auf |
| Fahrzeuge bewegen | fehlt | Geparkte Autos sind fest, außer für Chalk (Branch). Auftrag für Ballast: [PAN-017](../../tasks/backlog/PAN-017-ballast-fahrzeugschild.md) |
| Möbel umwerfen | fehlt | Möbel gehören fest zum Raum |
| Glas zerstören | da | Schaufenster, Splitter, Durchspringen |
| Wände durchbrechen | fehlt | Nur Türen, Fenster und das Lager |
| Maschinen, Lichtschalter | halb | Karussell und Getränkeautomat reagieren, Schalter fehlen |
| Untersuchen | fehlt | |
| Sitzen | halb | Bänke am Ufer |
| Je Held verschieden | halb | Sechs für Chalk (Branch), Funke über Hitze und Wasser |
| Kettenreaktionen | da | Aus Eigenschaften, nicht einzeln gebaut ([Zerstörung](../zerstoerung.md)) |
| Bleibende Schäden | fehlt | Nach dem Neuladen ist alles heil |
| Ort | halb | Das Zerbrechliche steht nur rund um Station 9 und Fulton Avenue, nicht auf der übrigen großen Karte |

**Grundlage:** kein zweites System. Eigenschaften in `umwelt.js`, Schaden in `bruch.js`, Körper in `physik.js`. Neu ist nur Zustand und Besitz eines Dings, gemeinsam mit dem Architect.

## 3. Kampfgefühl
| Hitstop | Justins Testwert | Heute |
|---|---|---|
| Schuss | 0 ms | 0, bei kritischen 18 ms |
| Leichter Nahkampf | 25 bis 40 ms | Funke 30, Ballast 35: passt |
| Schwerer Nahkampf | 50 bis 75 ms | Ballast 65: passt |
| Aufgeladen | 70 bis 100 ms | Ballast 70, Funkes Schmelzschlag 60: anheben |
| Finisher | 90 bis 140 ms | prüfen |

Justin will den Hitstop auf die beteiligten Figuren begrenzen. Heute steht das ganze Bild (`haltBild` in `main.js`). Das ist der erste Umbau.

| Punkt | Stand | Was da ist, was fehlt |
|---|---|---|
| Rückstoß, Streuung, Nachladen, Wechsel | da | Der Rückstoß ist klein und geht von selbst zurück, ohne Muster |
| Trefferzonen | da | Kopf, Arme, Bein, Kerne |
| Projektile | halb | Gegner schießen sichtbare Geschosse, Funkes Schüsse treffen sofort. Vorschlag: so lassen |
| Einschläge je Material | da | Funken, Splitter, Abprall je Stoff |
| Nahkampf | da | Axt mit Richtungen, Fäuste |
| Hitmarker, kritisch, Teilchen, Ton, Hitstop | da | |
| Trefferanimation der Gegner | halb | Zucken, Taumeln, Teile fliegen ab. Es fehlen Stolpern, Abfangen an der Wand und Sturz vom Dach |
| Geworfene Gegner treffen die Umgebung | halb | Sie zerbrechen Schaufenster und reißen andere mit, Bänke noch nicht |
| Waffe senkt sich vor Wänden | fehlt | |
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

## 5. Jede Kraft mit drei Zwecken
| Fähigkeit | Kampf | Fortbewegung | Welt |
|---|---|---|---|
| Ballasts Faust | da | fehlt: von Wand oder Boden abstoßen | halb: trifft Zerbrechliches, keine Wände |
| Ballasts Seil | da | da | fehlt: schwere Dinge ziehen |
| Ballasts Notbremsung | da | halb: Sturz aus der Luft | fehlt: Platten und Autos anheben |
| Funkes Druckstoß | da: Hitze ablassen | fehlt: Sprung und Dash | halb: Feuer, noch kein Rauch vertreiben, kein Löschen |
| Funkes Axt | da | fehlt: an Wänden festhalten | da: Türen, Glas, Metall |
| Chalks Farbe, Patchs Reparatur | da | halb | halb: auf dem Branch |

## 6. Begleiter, Fortschritt, Gegner
| Vorgabe | Stand | Vorschlag |
|---|---|---|
| Begleiter mit acht Befehlen, gemeinsame Aktionen | fehlt | Nach Schritt 8. Zuerst „folge“, „warte“ und eine Aktion: Patch auf Ballasts Schulter. Wegfindung mit AI |
| Fortschritt schaltet Möglichkeiten frei | fehlt | Erst bauen, wenn die Fähigkeiten stehen. In der Sandbox ist alles offen. Ballasts Kern (Autos heben, Supersprung) sollte von Anfang an da sein, Justin nennt das selbst als Bedingung |
| Neun Gegnertypen | halb: Teleporter und Illusionist fehlen | Neue Gegner gehören AI und Character, ich liefere Regeln fürs Unterbrechen |
| Vier Schwierigkeitsgrade | Heute fünf | Lesart: Die fünf bleiben |

## Reihenfolge
Zuerst, wie schon geplant: Ballasts Schildkorrektur, dann [PAN-018](../../tasks/backlog/PAN-018-infinity-neue-gegner.md), dazu Chalks fertige Stadt-Interaktionen. Danach arbeitet alles auf den Zehn-Minuten-Test hin, deshalb kommt Ballast früher als im ersten Entwurf und Schwimmen später:

| Schritt | Inhalt | Fertig, wenn | Braucht |
|---|---|---|---|
| 1 | **Teststrecke und Feinheiten:** eine Strecke durch die Sandbox mit Messwerten je Held. Sprunghöhe nach Tastendauer, 100 ms nach der Kante, Landung je Held, Vormerken für alle | Jeder Held läuft sie automatisch bei 30 und 144 Bildern gleich | |
| 2 | **Ballast in Bewegung:** Supersprung, Abstoßen von Fassaden, Kleines wegschieben. **Funke:** Druckluftsprung und Luftdash auf Kosten der Hitze | Beide erreichen dasselbe Dach auf verschiedene Art, die Straße macht ohne Gegner Spaß | Character: Haltungen |
| 3 | **Greifen, Tragen, Werfen** für alle, mit Zustand und Besitz von Dingen, Gewicht je Held | Kiste, Tonne, Bank, Gullydeckel, auch bei Tod und Heldenwechsel | Architect: Vertrag. UI: Hinweise |
| 4 | **Ballast und das Auto:** PAN-017, danach Werfen, Schieben, Tür als Schild | Prüffälle in PAN-017 | Character: Griff und Finger |
| 5 | **Durchbruch:** leichte Wände, Möbel, Türen öffnen | Ballast bricht durch mehrere Hindernisse hintereinander | World: Wände, Möbel |
| 6 | **Treffer:** Hitstop nur für Beteiligte, Reaktionen an Wand und Kante, Druckwelle, Regel fürs Unterbrechen, Wackeln in Stufen | Ballasts Schlag erfüllt Justins zwölf Punkte | Character, UI: Regler |
| 7 | **Zehn-Minuten-Test**, dazu 100 Gegenstände in der Sandbox | Justin spielt Ballast und Funke ohne Mission | World, AI: Reaktionen der Bewohner |
| 8 | **Funke vollständig:** Waffenhaltung nach Lage, Waffe vor Wänden senken, Löschen, Rauch vertreiben, Axt an der Wand | Eine Rettung hat drei Lösungswege | Character |
| 9 | **Rest der Grundbewegung:** Ducken, Rutschen für alle, Feuerleitern, Kante halten, auf Fahrzeugen stehen | Vom Gehweg aufs Dach ohne Fähigkeit | World: Körper der Feuerleitern |
| 10 | **Bleibende Schäden**, Zerbrechliches in weiteren Vierteln | Schaden ist nach dem Neuladen noch da und wird später repariert | Architect: Speichern |
| 11 | Schwimmen, dann Patch, Chalk, Button, GL!TCH, Begleiter | Je Held die Strecke aus Schritt 1 | World: Wasser |

Funkes Waffenhaltung (P0 von Justin, 14:55) ziehe ich vor, sobald ein Schritt auf andere Rollen wartet. Nach jedem Schritt gibt es ein Video mit Ton und etwas zum Selberspielen.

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

**Ballast macht wegen seiner Masse anders:** Justins gemeinsame Grundlage nennt Leitern, Rutschen und Ducken für jeden Helden. Vorschlag für ihn: Leitern hält er nicht aus, er springt oder zieht sich mit dem Seil hoch. Übersteigen heißt bei ihm drüberwalzen. Er rollt nicht ab, er schlägt ein. Ducken kann er sich, leise ist er dabei nicht. Rutschen ist bei ihm die Notbremsung. Im Wasser sinkt er und läuft am Grund. Das ist alles noch nicht bestätigt.

## Fallen
- **Schleichen nicht auf Strg:** Strg + W schließt im Browser den Tab. Vorschlag: C, dort liegt heute eine zweite Taste für Slide und Ausweichen.
- **Taste F** ist dreifach belegt ([GAMEPLAY](GAMEPLAY.md)). Vor Schritt 3 eine Reihenfolge festlegen, Justins Vorgabe ist F für alles im Zusammenhang, F halten für mehr.
- **Kollision:** Ballasts Durchbruch und bewegte Autos ändern feste Kästen. Gegnerwege und Deckung müssen das mitbekommen.
- **Zielrechner:** Bleibende Trümmer und Autos als Körper brauchen Obergrenzen je Grafikstufe. Die Wirkung im Spiel bleibt auf jeder Stufe gleich.
