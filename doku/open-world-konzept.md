# PANTHEON – Open-World- und Missionskonzept

> **Maßgeblich für die offene Welt.** Von Justin, 30.12.2026, 13:05 Uhr, im Wortlaut (nur Tabellen und Überschriften sind formatiert). Später geändert: keine betretbaren Fahrzeuge bis auf Weiteres (Justin, 13:38, geht vor Abschnitt 12). Erster Bereich ist „Brooklyn Alive“: Feuerwache, Grand Avenue, Uferpark (Justin, 13:46). Was davon gebaut ist, steht in [umsetzung.md](umsetzung.md).

Ich würde PANTHEON zu einem Open-World-Hero-Shooter mit einer zusammenhängenden Storykampagne entwickeln. Vom grundsätzlichen Spielablauf ähnlich wie GTA, kombiniert mit der Bewegungsfreiheit eines Superheldenspiels und unseren individuellen Heldenfähigkeiten.

Die Stadt wird zum zentralen Bestandteil des Spiels. Der Spieler entscheidet selbst, wann er die Geschichte fortsetzt, welche Orte er erkundet und welchen Menschen er hilft.

## 1. Der grundlegende Spielablauf

Das Hauptmenü würde ich entsprechend verändern.

* FORTSETZEN – Direkt zurück in die offene Welt.
* NEUES SPIEL – Beginn der Storykampagne.
* FRACTURE – Eigenständiger Roguelite-Modus.
* HELDEN – Fähigkeiten, Skins und Hintergrundgeschichten.
* SAMMLUNG – Comics, Geheimnisse und Erfolge.
* TRAINING – Übungsgelände und Sandbox.
* EINSTELLUNGEN

Den bisherigen separaten Free-Roam-Modus würde ich mit der Kampagne zusammenführen.

```mermaid
flowchart TD
    A["Spielstart"] --> B["Story-Intro"]
    B --> C["Offene Welt"]
    C --> D["Hauptmission"]
    C --> E["Nebenmission"]
    C --> F["Dynamisches Ereignis"]
    C --> G["Freie Erkundung"]
    D --> H["Storyfortschritt"]
    H --> I["Veränderte Spielwelt"]
    I --> C
    E --> C
    F --> C
    G --> C
```

Nach jeder Mission befindet sich der Spieler wieder nahtlos in Brooklyn.

Keine obligatorische Rückkehr ins Hauptmenü. Keine automatische Teleportation zur nächsten Mission. Keine ständige Unterbrechung durch Auswahlbildschirme.

## 2. Wie Missionen gestartet werden

Überall in der Stadt befinden sich physische Missionsstartpunkte.

Der Spieler muss beispielsweise zur Feuerwache laufen, mit Captain Ruiz sprechen oder einen bestimmten Ort untersuchen.

**Beispiel – Hauptmission an der Feuerwache**

Der Spieler nähert sich Station 9.

Vor der Feuerwache stehen Captain Ruiz und zwei Feuerwehrleute. Aus einem Funkgerät hört man einen Notruf.

Über Ruiz erscheint ein kleines goldenes Missionssymbol.

In seiner Nähe erscheint eine dezente Anzeige:

> 01 — FIRST RESPONSE
> Captain Ruiz · Fire Station 9
> Geschätzte Dauer 10–15 Minuten
>
> [F] Mission starten

Der Spieler kann einfach weiterlaufen und später zurückkehren.

Erst beim Bestätigen beginnt die inszenierte Missionssequenz.

**Unterschiedliche Arten von Missionsstarts**

| Auslöser | Beispiel |
|---|---|
| Gespräch | Captain Ruiz erteilt einen Einsatzauftrag |
| Funkgerät | Ein verschlüsselter Notruf geht ein |
| Untersuchung | Ein beschädigter HELIOS-Transporter |
| Gebäude betreten | Alte U-Bahn-Station |
| Gegenstand | Mias verlorener Rucksack |
| Beobachtung | Verdächtiger AEGIS-Konvoi |
| Interaktion | Aktivierung eines Generators |
| Dimensionsriss | Betreten einer Parallelwelt |
| Persönlicher Besuch | Ballast in seiner Werkstatt |
| Entdeckung | Versteckter Eingang unter einem Geschäft |

Damit beginnt nicht jede Mission auf dieselbe Weise.

## 3. Missionssymbole und Kartenlegende

Ich würde ein eigenes Symbolsystem entwickeln, das zu unserer Comic-Ästhetik passt.

| Symbol | Farbe | Bedeutung |
|---|---|---|
| ◆ | Gold | Hauptmission |
| ! | Türkis | Nebenmission |
| ? | Weiß | Unbekannte Begegnung |
| ⚡ | Violett | Dimensionsanomalie |
| ✚ | Grün | Rettungseinsatz |
| ☠ | Rot | Elitegegner oder Boss |
| ★ | Orange | Persönliche Heldenmission |
| ◉ | Blau | Herausforderung |
| ◇ | Silber | Sammelobjekt |
| ⌂ | Hellblau | Sicherer Ort |

**Individuelle Heldenmarker**

Ähnlich wie die Buchstaben der Auftraggeber bei GTA bekommt jeder Held sein eigenes gezeichnetes Symbol.

| Charakter | Missionssymbol |
|---|---|
| Captain Ruiz | Weißer Feuerwehrhelm |
| Funke | Flamme |
| Ballast | Eisenbahnrad |
| Patch | Schraubenschlüssel |
| Chalk | Spraydose |
| Ori | Papierkranich |
| Button | Knopf |
| Wick | Kerzenflamme |
| GL!TCH | Pixelfehler |

Die Symbole erscheinen auf der Stadtkarte und bei Annäherung in der Spielwelt.

Ich würde keine permanenten, riesigen leuchtenden Kreise auf den Boden setzen. Die Missionsorte sollen durch ihre Gestaltung und die dort wartenden Charaktere auffallen.

## 4. Die ersten 30 Minuten des Spiels

**Prolog – Before the Fracture**

Der Spieler beginnt als Funke in der Feuerwache.

Brooklyn befindet sich noch im normalen Zustand.

Der Spieler kann:

* Mit Captain Ruiz sprechen.
* Einen Kaffee trinken.
* Die Feuerwache erkunden.
* Seine Ausrüstung betrachten.
* Mit Patch interagieren.
* Auf dem Trainingshof üben.
* Die umliegenden Straßen erkunden.

Nach einem kurzen Einstieg erhält er seinen ersten regulären Einsatz.

**Mission 01 – FIRST RESPONSE**

Startort: Feuerwehrfahrzeug an Station 9.

Ein Fahrzeug ist auf der Fulton Avenue in Brand geraten.

Der Spieler lernt:

* Laufen und Springen.
* Seine Feuerwehraxt benutzen.
* Mit der Umgebung interagieren.
* Brände löschen.
* Zivilisten retten.

Auf dem Rückweg beginnt das HELIOS-Experiment.

Der Himmel zerbricht.

Die Katastrophe beginnt.

**Mission 02 – SEVEN SECONDS**

Der Spieler erwacht zwischen Trümmern.

* Menschen aus einem beschädigten Gebäude retten.
* Verletzte zur Feuerwache bringen.
* Erste Veränderungen seiner Fähigkeiten entdecken.
* Den ersten Hollow begegnen.

Nach Abschluss erscheint erstmals die vollständige Open World.

> BROOKLYN
> Die Stadt braucht dich.

Von diesem Moment an entscheidet der Spieler selbst, wohin er geht.

## 5. Die Hauptkampagne auf der Open-World-Map

Ich würde die geplanten 20 Hauptmissionen behalten und zwölf davon direkt in Brooklyn ansiedeln.

**Akt I – Der Zusammenbruch**

| Nr. | Mission | Startpunkt | Inhalt |
|---|---|---|---|
| 01 | First Response | Feuerwache | Gewöhnlicher Feuerwehreinsatz |
| 02 | Seven Seconds | Fulton Avenue | Die Katastrophe überleben |
| 03 | Lockdown | Station-9-Platz | AEGIS verhindert die Evakuierung |
| 04 | The Last Job | U-Bahn-Station | Patch reaktivieren |
| 05 | Heavy Metal | Transit Depot | Bosskampf gegen Goliath |

**Akt II – Die Vermissten**

| Nr. | Mission | Startpunkt | Inhalt |
|---|---|---|---|
| 06 | The Last Train | Bahndepot | Ballast und der entgleiste Zug |
| 07 | Out of Line | Basketballplatz | Chalk und das lebendige Graffiti |
| 08 | Missing | Ballasts Wohnung | Suche nach Mia |
| 09 | The Lost Toy | Spielzeugladen | Button entdecken |
| 10 | Power Failure | Kraftwerk | Stromversorgung wiederherstellen |
| 11 | The Ark | Frachter HOPE | HELIOS-Geheimnisse entdecken |
| 12 | Beyond Brooklyn | HELIOS Tower | Zugang nach Manhattan öffnen |

**Akt III – Die andere Seite**

| Nr. | Mission | Startpunkt |
|---|---|---|
| 13 | A Thousand Wishes | Chinatown – Buchbinderei |
| 14 | Curtain Call | Broadway – Theater |
| 15 | The Silent Park | Central Park |
| 16 | Lost and Found | Grand Central – Mia |

**Akt IV – PANTHEON**

| Nr. | Mission | Startpunkt |
|---|---|---|
| 17 | Kairos | HELIOS-Forschungseinrichtung |
| 18 | Fatal Error | Times Square |
| 19 | The Crown | HELIOS-Hauptquartier |
| 20 | Ground Zero | Dimensionskern |

Manhattan könnte zunächst aus einzelnen größeren, miteinander verbundenen Missionskarten bestehen. Brooklyn bleibt jederzeit als offene Heimatwelt erhalten.

## 6. Mehrere gleichzeitig verfügbare Hauptmissionen

Die Kampagne muss nicht vollständig linear sein.

Nach dem ersten Goliath-Kampf könnten gleichzeitig drei neue Handlungsstränge freigeschaltet werden.

```mermaid
flowchart TD
    A["Goliath besiegt"] --> B["Ballast – Bahndepot"]
    A --> C["Chalk – Basketballplatz"]
    A --> D["Patch – Kraftwerk"]
    B --> E["Suche nach Mia"]
    E --> F["Button entdecken"]
    C --> G["Hinweise auf HELIOS"]
    D --> G
    F --> H["Frachter HOPE"]
    G --> H
    H --> I["HELIOS Tower"]
    I --> J["Manhattan"]
```

Der Spieler entscheidet, ob er zuerst Ballast hilft, Chalk kennenlernt oder mit Patch das Kraftwerk repariert.

Bei bestimmten Schlüsselmomenten laufen die Geschichten wieder zusammen.

Das gibt dem Spieler Freiheit, während die zentrale Handlung verständlich bleibt.

## 7. Heldenwechsel in der offenen Welt

Ich würde einen Heldenwechsel ähnlich dem Prinzip von GTA V entwickeln.

**Variante A – Direkter Heldenwechsel**

Der Spieler hält TAB gedrückt.

Die Zeit verlangsamt sich. Ein kreisförmiges Auswahlmenü mit illustrierten Charakterportraits erscheint.

Nach der Auswahl:

1. Die Kamera steigt über Brooklyn auf.
2. Die Stadt wird aus der Vogelperspektive sichtbar.
3. Die Kamera bewegt sich zum Aufenthaltsort des gewählten Helden.
4. Eine kurze individuelle Szene beginnt.
5. Der Spieler übernimmt die Kontrolle.

Was die Helden währenddessen machen:

| Held | Mögliche Situation beim Wechsel |
|---|---|
| Funke | Löscht gerade einen kleinen Brand |
| Ballast | Repariert einen Zug |
| Patch | Steckt halb in einem Getränkeautomaten |
| Chalk | Sprüht ein neues Graffiti |
| Ori | Faltet Papierkraniche auf einem Dach |
| Button | Sitzt mit Kindern auf einem Spielplatz |
| Wick | Zündet Kerzen in einer Kirche an |
| GL!TCH | Springt aus einem Arcade-Automaten |

Die Szenen wechseln zufällig und berücksichtigen den aktuellen Storyfortschritt.

**Variante B – Schneller Wechsel am eigenen Standort**

An sicheren Orten kann der Spieler einen anderen Helden über Funk anfordern.

Dieser erscheint am aktuellen Standort und übernimmt.

Ich würde beide Varianten anbieten. Der schnelle Wechsel ist besonders sinnvoll, wenn man gerade eine bestimmte Umgebungsinteraktion ausprobieren möchte.

**Einschränkungen**

* Nur bereits freigeschaltete Helden.
* Kein beliebiges Wechseln während eines Bosskampfes.
* Storymissionen können bestimmte Helden voraussetzen.
* Bei einer solchen Mission kann der benötigte Held direkt vor Ort übernommen werden.
* Im Koop behält jeder Spieler seinen eigenen Charakter.

## 8. Das Leben zwischen den Hauptmissionen

Die offene Welt muss auch ohne aktive Mission unterhaltsam sein.

Dafür würde ich vier Kategorien entwickeln.

**A. Dynamische Rettungseinsätze**

Diese entstehen zufällig in der Umgebung.

| Ereignis | Aufgabe |
|---|---|
| Wohnungsbrand | Bewohner retten |
| Verkehrsunfall | Eingeklemmte Personen befreien |
| Zugunglück | Waggon stabilisieren |
| Vermisstes Kind | Spuren verfolgen |
| Stromausfall | Generator reparieren |
| Schwebender Bus | Fahrgäste evakuieren |
| Eingestürztes Gebäude | Verschüttete finden |
| Hafenunfall | Menschen aus dem Wasser retten |

Der Spieler kann helfen oder vorbeilaufen.

Zeitkritische Rettungseinsätze werden klar gekennzeichnet. Die Hauptgeschichte wartet hingegen auf den Spieler.

**B. AEGIS-Aktivitäten**

* Kontrollpunkte ausschalten.
* Gefangene Zivilisten befreien.
* Überwachungssysteme deaktivieren.
* Transportkonvois abfangen.
* Robotereinheiten sabotieren.
* Produktionsstätten schließen.
* Kommandanten besiegen.
* Geheime Dokumente finden.

**C. Dimensionsereignisse**

* Instabile Portale schließen.
* Schwebende Gebäude erkunden.
* Alternative Versionen von Brooklyn betreten.
* Zeitblasen untersuchen.
* Dimensionskristalle bergen.
* Hollow-Nester zerstören.
* Verlorene Erinnerungen entdecken.
* Seltene Weltbosse bekämpfen.

**D. Freizeitaktivitäten**

Diese sind für die Abwechslung besonders wichtig.

* Basketball spielen.
* Arcade-Automaten benutzen.
* Graffiti gestalten.
* Parkour-Zeitrennen.
* Dachrennen.
* Zielschießen.
* Bowling mit Button.
* Zugfahren.
* Drohnenrennen mit Patch.
* Papierflieger-Wettbewerbe mit Ori.
* Fahrzeugweitwurf mit Ballast.
* Versteckte Aussichtspunkte fotografieren.

## 9. Ein eigenes Fahndungssystem – AEGIS ALERT

Das klassische Fahndungsprinzip würde ich an die Geschichte von PANTHEON anpassen.

AEGIS betrachtet die Helden als unautorisierte Dimensionswesen und überwacht Brooklyn.

Je stärker der Spieler gegen AEGIS vorgeht, desto größer wird die Reaktion.

| Alarmstufe | Reaktion |
|---|---|
| 0 – Unentdeckt | Reguläre Patrouillen |
| 1 – Verdacht | Aufklärungsdrohnen untersuchen das Gebiet |
| 2 – Identifiziert | Trooper und Hounds verfolgen den Spieler |
| 3 – Eingedämmt | Straßensperren, Marksmen und Bulwarks |
| 4 – Hochrisiko | Eliteeinheiten und Luftunterstützung |
| 5 – Vernichtungsprotokoll | Schwerer Einsatztrupp mit Mini-Boss |

**Alarm abbauen**

* Sichtkontakt unterbrechen.
* Durch den Untergrund entkommen.
* Über Dächer flüchten.
* Überwachungsterminals deaktivieren.
* In einer Menschenmenge untertauchen, sofern der Held dazu passt.
* Einen sicheren Unterschlupf erreichen.
* Einen fahrenden Zug zur Flucht benutzen.

Die Alarmstufe wird über fünf stilisierte AEGIS-Symbole dargestellt.

Das Retten von Menschen sollte grundsätzlich keine Bestrafung auslösen.

## 10. Das zweite System – Vertrauen der Bevölkerung

Als Gegenstück zum AEGIS-Alarm erhält jedes Viertel einen eigenen Vertrauenswert.

Je mehr Menschen der Spieler rettet und je stärker er die Infrastruktur wiederherstellt, desto mehr unterstützt ihn die Bevölkerung.

| Vertrauen | Auswirkung |
|---|---|
| 0 % | Menschen haben Angst und verstecken sich |
| 20 % | Bewohner geben erste Hinweise |
| 40 % | Geschäfte öffnen wieder |
| 60 % | Zusätzliche Versorgung und geheime Wege |
| 80 % | Bürger warnen vor AEGIS-Patrouillen |
| 100 % | Viertel besitzt einen dauerhaften sicheren Stützpunkt |

**Sichtbare Auswirkungen**

* Kinder malen Bilder der Helden.
* Geschäfte hängen Dankesplakate auf.
* Passanten grüßen den Spieler.
* Lokale Nachrichten berichten über Rettungseinsätze.
* Neue Wandgemälde entstehen.
* Wiederaufgebaute Geschäfte bieten kleine Aktivitäten.

Ein Viertel darf trotz hoher Vertrauenswerte weiterhin spannende Ereignisse bieten.

## 11. Die Feuerwache als Heimatbasis

Die Fire Station 9 wird zu unserem zentralen Treffpunkt.

Der Spieler kann jederzeit physisch dorthin zurückkehren.

| Bereich | Funktion |
|---|---|
| Funkzentrale | Aktuelle Haupt- und Nebenmissionen |
| Einsatzkarte | Übersicht über Brooklyn |
| Umkleide | Helden und Skins wechseln |
| Werkstatt | Ausrüstung anpassen |
| Trainingshof | Fähigkeiten ausprobieren |
| Aufenthaltsraum | Mit Helden sprechen |
| Ermittlungswand | Storyzusammenfassung |
| Comicregal | Vergangene FRACTURE-Durchläufe |
| Garage | Fahrzeuge auswählen |
| Dachterrasse | Aussicht und Zeitwechsel |
| Labor von Patch | Zugang zu FRACTURE |

Die Helden bewegen sich selbstständig durch die Feuerwache und unterhalten sich miteinander.

Ein zusätzlicher Vorteil ist, dass viele Menüfunktionen dadurch glaubwürdig in der Spielwelt existieren.

## 12. Fortbewegung durch Brooklyn

Bei einer 800 × 800 Meter großen Stadt würde ich Fahrzeuge ergänzen, aber den Fokus weiterhin auf die Heldenfähigkeiten legen.

**Nutzbare Fahrzeuge**

* Fahrräder.
* Motorräder.
* Taxis.
* Feuerwehrfahrzeuge.
* Lieferwagen.
* Kleine Hafenboote.
* U-Bahn.
* Hochbahn.
* Übernehmbare AEGIS-Fahrzeuge.

Jedes Fahrzeug sollte einen eigenen Nutzen besitzen.

Beispielsweise verfügt das Feuerwehrfahrzeug über einen Wasservorrat, eine Drehleiter und zusätzliche Rettungsausrüstung.

**Schnellreise**

Schnellreisepunkte werden durch das Entdecken und Reparieren von Stationen freigeschaltet.

* Station 9.
* Riverside.
* Downtown.
* Iron District.
* Kraftwerk.
* Bahndepot.
* Hafen.

Man kann entweder die vollständige Zugfahrt erleben oder die Fahrt überspringen.

## 13. Die Stadt verändert sich mit der Geschichte

Das wäre für mich eines der wichtigsten Features des gesamten Spiels.

**Kapitel 1 – Normalität**

* Sonniges Brooklyn.
* Regulärer Straßenverkehr.
* Menschen gehen ihren Alltagstätigkeiten nach.
* Funktionierende Geschäfte.
* Friedliche Atmosphäre.

**Kapitel 2 – Katastrophe**

* Brennende Fahrzeuge.
* Evakuierungen.
* Erste Dimensionsrisse.
* Abgesperrte Straßen.
* Rettungskräfte.

**Kapitel 3 – Besatzung**

* AEGIS-Kontrollpunkte.
* Militärische Transporter.
* Überwachungsdrohnen.
* Propagandaplakate.
* Verlassene Wohngebiete.

**Kapitel 4 – Zerfall**

* Schwebende Gebäude.
* Instabile Schwerkraft.
* Hollow-Invasionen.
* Zerstörte Hochbahn.
* Große Dimensionsanomalien.

**Kapitel 5 – Wiederaufbau**

* Reparierte Straßen.
* Rückkehrende Bewohner.
* Neue Geschäfte.
* Gedenkstätten.
* Wiederhergestellte öffentliche Verkehrsmittel.
* Sichtbare Narben der Katastrophe.

Die Helden erleben dieselbe Stadt in unterschiedlichen Zuständen.

## 14. Wie Missionen technisch aufgebaut sein sollten

Jede Mission erhält einen eigenen Zustand innerhalb der offenen Welt.

| Zustand | Bedeutung |
|---|---|
| Gesperrt | Voraussetzungen fehlen |
| Verfügbar | Missionsgeber befindet sich am Ort |
| Entdeckt | Spieler kennt den Startpunkt |
| Aktiv | Missionsziele laufen |
| Checkpoint | Fortschritt wurde gesichert |
| Abgeschlossen | Veränderungen werden gespeichert |
| Wiederholbar | Über die Feuerwache erneut spielbar |

**Beim Start einer Mission**

* Aktuelle Weltzeit und relevante Objektzustände speichern.
* Missionsgegner aktivieren.
* Unpassende Zufallsereignisse im Einsatzgebiet unterbrechen.
* Missionsdialoge starten.
* Benötigte Objekte und Charaktere vorbereiten.
* Gebiet bei Bedarf für die Mission verändern.

**Beim Abschluss**

* Belohnungen vergeben.
* Weltzustand aktualisieren.
* Neue Missionsorte freischalten.
* Beschädigte Gebäude entsprechend der Geschichte erhalten.
* Autosave durchführen.
* Den Spieler direkt weiterspielen lassen.

**Bei einem Fehlschlag**

* Letzten Checkpoint laden.
* Mission neu starten.
* Mission verlassen und zur offenen Welt zurückkehren.

Wer sich während einer Mission zu weit entfernt, bekommt eine nachvollziehbare Warnung und die Möglichkeit, den Einsatz abzubrechen.

## 15. Open-World-HUD

Ich würde eure Benutzeroberfläche abhängig von der aktuellen Situation dynamisch verändern.

**Freie Erkundung**

Sehr reduziertes HUD.

* Kleine Minimap unten links.
* Kompass am oberen Bildschirmrand.
* Dezente Missionsmarker.
* Lebensanzeige nur bei Bedarf.
* Fähigkeiten bei Benutzung einblenden.
* Waffenanzeige beim Ziehen der Waffe.
* Optionaler vollständig ausgeblendeter Erkundungsmodus.

**Während eines Kampfes**

* Vollständige Lebensanzeige.
* Fähigkeiten und Abklingzeiten.
* Ultimate-Fortschritt.
* Munition.
* Gegnerwarnungen.
* AEGIS-Alarmstufe.

**Während einer Mission**

* Missionsname.
* Aktuelles Ziel.
* Entfernung zum Ziel.
* Optionale Zusatzziele.
* Situationsabhängige Hinweise.

Ich würde besonders darauf achten, dass das Spiel während der freien Erkundung optisch ruhig bleibt.

## 16. Womit mein erster spielbarer Umfang starten würde

Ich würde für die erste vollständige Open-World-Version folgende Größenordnung anstreben.

| Inhalt | Zielumfang |
|---|---|
| Hauptmissionen | 20 |
| Davon in Brooklyn | 12 |
| Persönliche Heldenmissionen | 16 |
| Allgemeine Nebenmissionen | 12 |
| Dynamische Ereignistypen | 12 |
| AEGIS-Stützpunkte | 6 |
| Dimensionsanomalien | 10 |
| Parkour-Herausforderungen | 8 |
| Geheimräume | 12 |
| Freizeitaktivitäten | 6 |
| Sichere Orte | 5 |
| Versteckte Comicseiten | 30 |

Das ist ein langfristiger Zielumfang. Für den ersten Prototyp würde ich mit Station 9, The Heights und Riverside beginnen und dort den vollständigen Spielablauf testen.

## 17. So könnte eine normale Spielsession aussehen

Du startest PANTHEON und befindest dich als Funke in der Feuerwache.

Patch repariert gerade einen Getränkeautomaten. Ballast sitzt am Tisch und betrachtet ein Foto von Mia.

Du verlässt die Feuerwache. Draußen hörst du einen Notruf. Zwei Straßen weiter brennt ein Wohnhaus.

Du entscheidest dich zu helfen, rettest drei Menschen und erhältst einen Hinweis auf einen geheimen HELIOS-Transport.

Auf dem Weg dorthin entdeckst du am Basketballplatz Chalk, der ein Graffiti malt. Über ihm erscheint sein persönliches Missionssymbol.

Du ignorierst es zunächst.

Stattdessen wechselst du zu Ori, gleitest von einem Dach auf die Hochbahn und fährst Richtung Downtown.

Dort greifst du einen AEGIS-Konvoi an. Die Alarmstufe steigt. Du flüchtest durch ein Einkaufszentrum und entkommst über einen Wartungstunnel.

Anschließend erreichst du das Bahndepot. Ballast wartet vor einem beschädigten Zug.

Du sprichst ihn an.

Ballast: „Ich habe etwas gefunden. Eine Aufnahme von Mia. Sie war in diesem Zug.“

Die Kamera fährt langsam zurück.

Die Musik setzt ein.

> THE LAST TRAIN
> Hauptmission 06

Und die nächste Storymission beginnt.

Genau so würde ich PANTHEON aufbauen. Die Freiheit und spontane Erkundung eines GTA, die individuellen Fortbewegungsmöglichkeiten eines Superheldenspiels, die interaktive Umgebung und die emotionale Geschichte unserer Charaktere.

FRACTURE bleibt zusätzlich als eigenständiger, unbegrenzt wiederholbarer Spielmodus erhalten.

Damit hätten wir drei langfristige Säulen für das Spiel:

* Story: Eine inszenierte, zusammenhängende Kampagne.
* Open World: Freiheit, Erkundung, Rettungseinsätze und Stadtentwicklung.
* FRACTURE: Roguelite-Durchläufe, verrückte Fähigkeitenkombinationen und langfristige Herausforderungen.
