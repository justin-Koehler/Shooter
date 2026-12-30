# Roadmap

Zusammengeführt aus Justins Texten vom 30.12.2026: [Reihenfolge der Stadtviertel](../vorgaben/reihenfolge-stadtviertel.md) (15:54) und [Reihenfolge der Systeme mit First Playable Alpha](../vorgaben/reihenfolge-systeme.md) (15:58) und [Spielgefühl](../vorgaben/spielgefuehl.md) (16:02). Was darin nicht steht, ist mit **V** (Vorschlag) gekennzeichnet. Einzelne Aufgaben: [TASKS](../../tasks/TASKS.md).

## Leitlinien
- Erst das Grundgerüst der ganzen Karte. Danach etwa **70 % der Arbeit in Gameplay, 30 % in Grafik**.
- Zuerst muss es Spaß machen, als Superheld durch die Stadt zu laufen und mit ihr zu spielen.
- Fünf Säulen: Freiheit, spürbare Stärke, lebendige Welt, ungeplante Situationen, Können. Jede aktive Fähigkeit taugt für Kampf, Fortbewegung **und** Welt.
- Von Station 9 nach außen. Jedes Viertel führt neue Systeme ein und benutzt die der vorigen.
- **Erster Maßstab ist eine einzige Straße vor der Feuerwache**, auf der alles funktioniert: zerstörbare Bank, fahrende Autos, Passanten, die reagieren, Ballasts Fahrzeugschild, Funkes Wasser. Ersetzt den Block an der Grand Avenue als ersten Maßstab.
- Zuerst werden Funke und Ballast vollständig, dann Patch, Chalk, Ori, Button, GL!TCH.
- V: Greybox nur dort, wo umgebaut wird. Fertige Teile der Stadt bleiben stehen.

## Der Weg
| Schritt | Karte | Systeme, die hier entstehen | Version |
|---|---|---|---|
| **0 Upload** | keine Änderung | Fassung 5 auf die Webseite | |
| **1 Absichern** (V) | keine Änderung | Ballasts Schildfehler, fertige Branches nach main, Ruckler und Bildrate | |
| **2 Grundgerüst** | Straßen, Grundstücke, Höhen, [Eisenbahnnetz](../../tasks/backlog/PAN-019-eisenbahnnetz.md) zuerst, Hochbahn, Ufer, Brücken, Untergrund | Streaming, Licht und Tageszeiten, Wege für Menschen und Autos. Schritt 3 beginnt parallel, er hängt nicht am Umbau | |
| **3 Gameplay Sandbox** | [150 × 150 m um Station 9](../../tasks/backlog/PAN-020-gameplay-sandbox.md), darin zuerst die eine Straße vor Engine 9. Läuft neben dem Gleisplan, der Bahnumbau berührt das Gebiet nicht | Bewegung, Physik, Interaktion, Zerstörung, Kampfgefühl, Funke und Ballast vollständig, erste Bewohner und Autos | |
| **4 Station 9** (P0) | Feuerwache, eigenes Polizeipräsidium für Captain Ruiz, Krankenhaus, Stationsplatz | Heldenwechsel, Gespräche, Missionsannahme, Türen, Tutorial, Speicherpunkte, Gegnerverhalten | 0.1 |
| **5 The Heights** (P0) | Wohnviertel, Geschäfte, Höfe, Dächer | Tagesabläufe, Geschäfte, Innenräume, Klettern, Verkehr, kleine Verbrechen, öffentliches Ansehen | 0.2 |
| **6 Riverside** (P0) | Park und Promenade | Wasser, Schwimmen, Wind, Pflanzen, Menschenmengen, Wetter | 0.3 |
| **★ First Playable Alpha** | die drei Viertel zusammen | siehe unten | 0.3 |
| **7 Iron District** (P1) | Stahlwerk, Schrottplatz, Fabrik | Fahrzeuge und Container bewegen, Wände, Kräne, Kettenreaktionen | 0.4 |
| **8 Bahndepot, Central Station** (P1) | Bahnhof, Güterbahnhof, Betriebswerk | Fahrpläne, begehbare Züge, Rangieren, Schnellreise | 0.5 |
| **9 Hafen** (P1) | Containerkai, Frachter HOPE | Schiffe, Verladung, Schmuggel | 0.6 |
| **10 Kraftwerk** (P2) | Turbinen, Umspannwerk | Stromversorgung, die andere Viertel beeinflusst | 0.7 |
| **11 Downtown** (P2) | HELIOS Tower, AEGIS, Hochhäuser | Aufzüge, Höhe, dichte Menge, große Bosskämpfe | 0.8 |
| **12 Ground Zero** (P2) | Sperrzone, Krater | Schwerkraft, Risse, Finale | 0.9 |
| **13 Abschluss** | ganze Stadt | Optimierung, Balancing, Veröffentlichung | 1.0 |

Wie viele Tage ein Schritt dauert, steht hier bewusst nicht. Dafür gibt es noch keine Grundlage.

**Läuft durchgehend mit** (P1, sofern nicht anders gesagt): Animationen, Oberfläche und Geräusche je System, sobald es entsteht. Missionen werden schon geschrieben, gebaut wird nach den Grundsystemen. Technik (Speichern, Leistung, Tests, Fehlerprotokoll): [Stand](../technical/ARCHITECTURE.md#mitlaufende-technik). Fortschritt und Belohnungen sind P2, nach der Alpha.

## First Playable Alpha
20 bis 30 Minuten, vollständig spielbar. Sie nimmt die früheren Ziele „15 Minuten ohne Platzhalter“ und „Brooklyn Alive“ auf (V). Danach spielen fünf Leute ohne Erklärung.

| Inhalt | Heute im Hauptstand | Fehlt |
|---|---|---|
| Zwei vollständige Helden | Funke und Ballast spielbar | Funkes Waffenhaltung und Wasser, Ballasts Fahrzeugschild, Werfen, Wände, Schildfehler |
| Drei begehbare Viertel | Station 9, The Heights, Riverside begehbar | Abnahme nach der Liste unten |
| Funktionierende Feuerwache | begehbar, Einsatztisch, Nebenräume | Fahrzeughalle bis Dachterrasse nach Justins Liste prüfen |
| Fünf Gegnertypen, ein Miniboss | 12 Einheiten, Goliath | Auswahl für die Alpha, Umgebung nutzen, Rückzug prüfen |
| Eine Hauptmission | 01 bis 03 als Prototyp | eine davon auf Endqualität |
| Drei Nebenmissionen | drei, davon „Weightless“ am Ground Zero | eine dritte in den drei Alpha-Vierteln |
| Fünf Weltereignisse | vier | eines, und alle in Endqualität |
| Interaktive Geschäfte | begehbare Läden | benutzen, einkaufen |
| Zerstörbare Umgebung | rund um Station 9 | The Heights, Riverside |
| Verkehr | auf dem Branch des AI Engineers fertig | nach main |
| Lebendige Bewohner | Profile geschrieben | Modelle und Verhalten |
| Vollständiges HUD | überarbeitet, in main | Prüfung im Spieltest |
| Speicherfunktion | Fortschritt der offenen Welt | Schäden, mehrere Stände, Sicherung |

Der Stand stammt aus der Doku und dem Code, nicht aus einem Spieltest.

## So wird jedes Viertel gebaut
Justins 16 Schritte auf unsere zehn Rollen übertragen. Rollen, die es bei uns nicht gibt: Environment Artist → World Designer, Technical Artist → Art Director, Physics Engineer → Gameplay Engineer, Audio Designer → Story Designer.

| Schritt | Aufgabe | Rolle |
|---|---|---|
| 1 | Konzept und Identität | Director |
| 2, 3 | Straßen, Grundriss, Greybox, Maßstab | World Designer |
| 4 | Bewegungswege und Spielbarkeit | Gameplay Engineer |
| 5, 6 | Architektur, Gebäude, Innenräume | World Designer |
| 7, 8 | Material, Texturen, Licht, Stimmung | Art Director |
| 9 | Möbel und Einzelheiten | World Designer |
| 10, 11 | Physik, Zerstörung, Interaktion je Held | Gameplay Engineer |
| 12 | Bewohner und Verkehr | AI Engineer |
| 13, 14 | Geräusche, Missionen, Ereignisse | Story Designer |
| 15 | Leistung und Fehler | QA Engineer |
| 16 | Visuelle Abnahme | Art Director |

Schnittstellen, Budgets und Spielbarkeit werden schon in den ersten Schritten geklärt, nicht erst am Ende.

**Fertig** ist ein Viertel, wenn sein „Fertig, wenn“-Satz erfüllt ist und Justins [Abnahmeliste](../vorgaben/reihenfolge-stadtviertel.md#12-wann-gilt-ein-viertel-als-fertig) abgehakt ist. Der ausgefüllte Bogen liegt unter `reports/qa/`.

## Die zehn Alleinstellungsmerkmale
Rang und Vorrang von Justin (Abschnitt 19), der Einstieg ist V.

| Rang | Merkmal | Vorrang | Beginnt in | Führt |
|---|---|---|---|---|
| 1 | Jeder Held benutzt die Welt anders | extrem hoch | Schritt 3 | Gameplay |
| 2 | Fast alle Gegenstände reagieren physikalisch | extrem hoch | Schritt 3 | Gameplay |
| 3 | Eigene Bewegung je Held | extrem hoch | Schritt 3, Ballast und Funke | Gameplay |
| 4 | Kombinationen zwischen Superkräften | extrem hoch | Schritt 4, mit dem ersten Begleiter | Gameplay |
| 5 | Dynamische Rettungen, Regie nach Lage und Ruhephasen | sehr hoch | Schritt 4 | Story, AI |
| 6 | Feuerwache als Zuhause | sehr hoch | Schritt 4 | World, Story |
| 7 | Bewohner mit Erinnerungen, 25 bis 40 feste Figuren | sehr hoch | Schritt 5, zuerst Lucky Slice und The Lamplight | AI, Story |
| 8 | Bleibende Zerstörung und Wiederaufbau | sehr hoch | Speichern in Schritt 4, Wiederaufbau in Schritt 5 | Gameplay, Architect |
| 9 | Daily Pulse berichtet über eigene Taten | hoch | Schritt 5 | Story, UI/UX |
| 10 | Comicseiten aus eigenen Momenten | hoch | Prototyp nach Schritt 4. Ein Fotograf und eine Comicseite für Läufe sind im Code schon da (`comicstudio.js`) | UI/UX, Art Director |

Merkmale 7, 9, 10 und der Ruf brauchen dasselbe: **eine** Liste bemerkenswerter Ereignisse (was, wer, wo, wann, wen betraf es). Sie wird einmal gebaut (Architect, V) und von Bewohnern, Zeitung, Ruf und Comic gelesen.

## Nicht im Plan der Texte
FRACTURE, Koop und Manhattan (Missionen 13 bis 20) kommen dort nicht vor. V: FRACTURE bekommt nur die schon freigegebenen neuen Gegner, Koop und Manhattan folgen nach Brooklyn.
