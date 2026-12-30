# First-Person Gameplay und Environment Review

> Von Justin, 30.12.2026, 14:55 Uhr (Berlin), im Wortlaut; nur Überschriften und Tabellen sind für Markdown gesetzt. Gilt für Spielersicht, Boden und Uferpark. Später geändert: Heldenporträt und Ultimate-Symbol kommen nicht ins HUD (Justin, 14:56), das geht vor Abschnitt 8.

---

PANTHEON – First-Person Gameplay & Environment Review

Jetzt sieht man erstmals richtig, wie die Welt aus der tatsächlichen Spielerperspektive wirkt. Dadurch fällt ein entscheidendes Problem auf.

Die Waffe und die Arme des Charaktermodells besitzen momentan einen deutlich höheren visuellen Detailgrad als die unmittelbare Umgebung.

Die Waffe wirkt bereits wie ein ausgearbeitetes Hero-Shooter-Asset. Das Karussell, der Boden und Teile der Vegetation wirken dagegen noch wie vereinfachte Prototypen.

Die gesamte Umgebung muss sich qualitativ stärker am Waffenmodell orientieren.

---

## 1. Aktuelle Bewertung

| Bereich | Bewertung |
|---|---|
| Waffenmodell | 9/10 |
| Charakterarme | 8,5/10 |
| Farbkomposition | 8,5/10 |
| Himmel | 8/10 |
| Vegetation | 7/10 |
| Beleuchtung | 7/10 |
| HUD | 7/10 |
| Karussell | 4/10 |
| Bodenmaterial | 4/10 |
| Umgebungsdetails | 5/10 |
| Visuelle Glaubwürdigkeit | 6/10 |
| Einheitlichkeit des Artstyles | 6/10 |

---

## 2. Karussell – Asset Redesign

Das Karussell ist aktuell das größte Problem dieser Szene. Es besteht optisch aus sehr einfachen geometrischen Grundformen.

Es fehlen vor allem Secondary Shapes, Tertiary Details, Material Definition und eine charakteristische Silhouette.

### 2.1 Dachkonstruktion

Das Dach wirkt momentan wie eine flache, farbig unterteilte Scheibe.

Änderungen

* Deutlich stärker gewölbtes Zeltdach.
* Geschwungene Dachsegmente.
* Radial verlaufende Stoffbahnen.
* Goldene Zierleisten zwischen den Segmenten.
* Aufwendig gestaltete Dachspitze.
* Kleine dekorative Flaggen.
* Geschwungene Dachunterkante.
* Ornamentale Holzverkleidungen.
* Dreidimensionale Zierelemente.
* Sichtbare innere Tragkonstruktion.
* Mehrere konzentrische Beleuchtungsringe.

Geometrischer Aufbau

Das Karussell sollte aus separaten Bauteilen bestehen:

1. Foundation – Fundament.
2. Rotating Platform – Drehplattform.
3. Central Column – Mittelsäule.
4. Radial Support Beams – Dachstreben.
5. Canopy – Zeltdach.
6. Decorative Fascia – verzierte Dachblende.
7. Crown – Dachkrone.
8. Finial – dekorative Dachspitze.
9. Lighting Fixtures – Lampenfassungen.
10. Ride Vehicles – Karussellfiguren.

### 2.2 Karussellpferde

Die Pferde wirken momentan extrem abstrahiert und erinnern an einfache geometrische Konstruktionen.

Sie benötigen echte stilisierte Tiermodelle.

Modellierung

* Anatomisch lesbare Pferdekörper.
* Dynamisch angewinkelte Beine.
* Geschwungene Hälse.
* Ausdrucksstarke Köpfe.
* Modellierte Mähnen.
* Geschwungene Schweife.
* Große stilisierte Augen.
* Ledersättel.
* Steigbügel.
* Zaumzeug.
* Goldene Verzierungen.
* Bemalte Holzelemente.
* Unterschiedliche Posen.

Varianten

| Variante | Gestaltung |
|---|---|
| Royal | Weiß, Rot und Gold |
| Midnight | Dunkelblau und Silber |
| Sunrise | Creme und Orange |
| Emerald | Türkis und Gold |
| Rose | Rosa und Elfenbein |
| Classic | Braun und dunkelrotes Leder |

Zusätzlich könnten zwei kleine Kutschen integriert werden.

### 2.3 Materialgestaltung

Das Karussell benötigt eine historische, leicht abgenutzte Oberfläche.

* Painted Wood Material.
* Messing mit stilisierten Glanzlichtern.
* Goldfarbene Zierleisten.
* Leichte Lackabplatzungen.
* Handgemalte Ornamente.
* Unterschiedliche Roughness-Werte.
* Curvature-Based Edge Wear.
* Dezente Holzmaserung.
* Individuell bemalte Pferde.

Farbpalette

| Element | Farbe |
|---|---|
| Historisches Rot | #AD3946 |
| Elfenbein | #F5E3BC |
| Türkis | #278D91 |
| Messing | #D6A34C |
| Dunkles Holz | #673B31 |
| Lampenlicht | #FFD68A |

### 2.4 Animation und Funktion

Das Karussell sollte ein vollständig animiertes Umgebungsobjekt werden.

* Gleichmäßige Rotation um die lokale Y-Achse, sofern diese die Hochachse der Engine ist.
* Vertikale Bewegung der Pferde.
* Phasenversetzte Sinusbewegungen.
* Sanftes Beschleunigen und Abbremsen.
* Animierte Glühbirnen.
* Bewegliche Flaggen.
* Ein- und aussteigende NPCs.
* Funktionierende Eingangsschranke.
* Fahrkartenkontrolle.

Die Pferde sollten sich mit unterschiedlichen Phasen bewegen, damit keine vollkommen synchrone Bewegung entsteht.

---

## 3. Boden – Ground Material Overhaul

Der Boden ist aktuell die schwächste große Fläche im Bild.

Er wirkt wie eine flache, grünbraune Tarnmustertextur. Die Art Direction der Waffe und Vegetation findet sich darin kaum wieder.

### 3.1 Stylized Grass Shader

Der Boden benötigt mehrere miteinander kombinierte Materialebenen.

Base Layer

* Handgemalte Grasstruktur.
* Sanfte Farbverläufe.
* Kleine Vegetationsformen.
* Reduzierte Farbsättigung in Schattenbereichen.

Detail Layer

* Kleine Grasbüschel.
* Einzelne Grashalme.
* Kleeblätter.
* Moos.
* Erde.
* Kleine Steine.
* Heruntergefallene Blätter.

Macro Variation

* Größere natürliche Farbunterschiede.
* Trockene Stellen.
* Schattenbereiche unter Bäumen.
* Unterschiedliche Feuchtigkeit.
* Abgenutzte Laufwege.

Empfohlene Farbpalette

| Bereich | Farbe |
|---|---|
| Dunkles Gras | #425A36 |
| Mittleres Gras | #718A45 |
| Sonnenbeschienenes Gras | #A4B85A |
| Trockenes Gras | #B7A065 |
| Erde | #826347 |
| Moos | #536F45 |

### 3.2 Vegetation Scatter System

Die Nahdistanz benötigt echte geometrische Vegetation.

* Instanced Grass Clusters.
* Vertex Color Variation.
* Randomisierte Rotation.
* Höhenvariation.
* Wind Animation.
* Density Masks.
* Distance-Based Fading.

| Entfernung | Darstellung |
|---|---|
| 0–10 m | Detaillierte Grasbüschel |
| 10–25 m | Vereinfachte Vegetationsgruppen |
| 25–50 m | Stark reduzierte Vegetation |
| Ab 50 m | Bodenmaterial und größere Cluster |

### 3.3 Boden um das Karussell

Ein öffentliches Karussell würde ich auf einer gestalteten Platzfläche positionieren.

* Kreisförmiger Pflasterplatz.
* Radial verlegte Pflastersteine.
* Abgesetzte Bordsteine.
* Metallumzäunung.
* Eingang und Ausgang.
* Warteschlange.
* Gepflasterte Verbindungswege.
* Entwässerungsrinnen.
* Leichte Gebrauchsspuren.

Der Übergang zwischen Pflaster und Gras sollte über Vertex Blending und Decals gestaltet werden.

---

## 4. Riverside – Environmental Set Dressing

Die Fläche rund um das Karussell ist momentan viel zu leer.

Es sollte ein kleiner belebter Freizeitbereich entstehen.

Unmittelbare Umgebung

* Historischer Ticketstand.
* Popcornwagen.
* Zuckerwattestand.
* Eisverkäufer.
* Luftballons.
* Sitzbänke.
* Mülleimer.
* Fahrradständer.
* Parkbeleuchtung.
* Informationstafeln.
* Blumenbeete.
* Niedrige Hecken.
* Dekorative Absperrungen.
* Kinderwagen.
* Trinkbrunnen.

Erweiterte Umgebung

* Kleiner Spielplatz.
* Musikpavillon.
* Straßenmusiker.
* Ententeich oder Wasserbecken.
* Picknickbereich.
* Öffentliche Toiletten.
* Aussichtspunkt auf Manhattan.
* Kleine Souvenirhütte.
* Lichterketten zwischen Bäumen.

Composition Design

Die Objekte sollten in funktionalen Gruppen angeordnet werden.

| Bereich | Funktion |
|---|---|
| Vordergrund | Gras, Blätter, Wege und kleine Details |
| Mittelgrund | Karussell und Besucher |
| Hintergrund | Promenade, Hochbahn und Skyline |
| Seitliche Bildbereiche | Bäume, Verkaufsstände und Sitzgelegenheiten |

Die zentrale Sichtachse muss für Orientierung und Gameplay frei bleiben.

---

## 5. Vegetation – Foliage Art Direction

Die Baumkronen rechts oben besitzen bereits eine gute stilisierte Formsprache.

Allerdings sollten die verschiedenen Bäume stärker miteinander harmonieren.

Verbesserungen

* Größere Blattcluster.
* Klarere Silhouetten.
* Unterschiedlich dichte Baumkronen.
* Unregelmäßige Astverzweigungen.
* Sichtbare Hauptäste.
* Modellierte Wurzelansätze.
* Stilisiert aufgebrochene Lichtflächen.
* Warme Lichtkanten.
* Kühle Schattenbereiche.
* Subtile Transluzenz im Gegenlicht.

Wind Simulation

Die Vegetation sollte auf mehreren Frequenzen animiert werden.

| Bewegung | Verhalten |
|---|---|
| Stamm | Sehr geringe, langsame Bewegung |
| Hauptäste | Leichtes Schwanken |
| Kleine Äste | Mittlere Bewegung |
| Blätter | Schnelle lokale Bewegung |
| Gras | Wellenförmige Windbewegung |
| Laub | Physikalisch inspirierte Partikelbewegung |

Ein globales Wind Vector Field sollte die Bewegungsrichtung sämtlicher Vegetation und Partikeleffekte koordinieren.

---

## 6. Beleuchtung – Golden Hour Lighting

Die aktuelle Sonnenuntergangsstimmung passt sehr gut zu PANTHEON. Allerdings fehlt noch eine deutliche räumliche Lichtwirkung.

### 6.1 Karussellbeleuchtung

Die Glühbirnen wirken momentan überwiegend wie helle weiße Punkte.

Sie benötigen:

* Warmes Emissive Material.
* Sichtbare Lampenfassungen.
* Kleine Lichtkegel.
* Subtiles Bloom.
* Indirekte Beleuchtung des Daches.
* Lichtreflexionen auf Messing.
* Warme Lichtflächen auf der Drehplattform.
* Lokale Aufhellung des Bodens.

Aus Performancegründen sollten nicht alle Glühbirnen eigene dynamische Punktlichter besitzen. Wenige strategisch platzierte Lichtquellen können die gemeinsame Lichtwirkung simulieren.

### 6.2 Contact Shadows

Besonders wichtig für:

* Pferde und Plattform.
* Karussell und Fundament.
* Füße der NPCs.
* Baumstämme und Boden.
* Bänke und Wege.
* Waffe und Charakterhände.

### 6.3 Chromatic Shadows

Der Boden wirkt momentan relativ braun und dunkel.

Die Schatten sollten stärker die violetten Farbtöne des Himmels aufnehmen.

| Lichtbereich | Farbrichtung |
|---|---|
| Direktes Sonnenlicht | Goldorange |
| Himmelslicht | Lavendelblau |
| Kernschatten | Dunkelviolett |
| Indirektes Licht | Warmes Pfirsich |
| Karusselllicht | Bernstein |

---

## 7. Waffenmodell – First-Person Viewmodel

Die Waffe ist momentan das qualitativ stärkste Asset im Screenshot.

Besonders gut funktionieren:

* Die industrielle Formsprache.
* Die weißen Panzerungselemente.
* Die schwarzen mechanischen Komponenten.
* Die orangefarbenen Akzente.
* Die Warnmarkierungen.
* Die Munitionsanzeige.
* Die Handschuhe.
* Der rote Feuerwehrärmel mit Reflexstreifen.

Das vermittelt bereits eine eigene Charakteridentität für Funke.

### 7.1 Viewmodel Position

Die Waffe beansprucht relativ viel Platz im rechten unteren Bildbereich.

Ich würde folgende Varianten testen:

* Waffe etwa 5–8 % tiefer positionieren.
* Vorderen Lauf etwas näher an die Bildschirmmitte bringen.
* Sichtbarkeit des Handschuhs erhalten.
* Separates Viewmodel FOV verwenden.
* Kollision beziehungsweise Clipping mit Wänden verhindern.

Empfohlene Ausgangswerte

| Parameter | Wert |
|---|---|
| World FOV horizontal | 90–105° |
| Viewmodel FOV horizontal | 60–75° |
| Idle Sway | Sehr gering |
| Sprint Sway | Mittel |
| Weapon Bob | Gering |
| Landing Impact | Kurz und deutlich |
| Camera Shake | Anpassbar |

### 7.2 Weapon Animation Polish

Folgende Animationen sollten umgesetzt oder überprüft werden:

* Procedural Weapon Sway.
* Breathing Animation.
* Movement Bob.
* Sprint Transition.
* Jump Anticipation.
* Landing Compression.
* Recoil Impulse.
* Recoil Recovery.
* Reload Animation.
* Equip Animation.
* Inspect Animation.
* Ability Transitions.
* Wall Proximity Lowering.

Die Bewegung der Waffe sollte durch Feder-Dämpfer-Systeme beziehungsweise Spring-Damper Interpolation weich abgefangen werden.

### 7.3 Funke visuell individualisieren

Da er offenbar eine Feuerwehrästhetik besitzt, würde ich diese Identität noch stärker ausarbeiten.

* Temperaturanzeige an der Waffe.
* Mechanische Druckanzeige.
* Keramische Hitzeschutzplatten.
* Persönliche Seriennummer.
* Feuerwehrabzeichen.
* Gebrauchsspuren durch Hitze.
* Leichte Rußspuren.
* Individuelle handschriftliche Markierungen.
* Sichtbare Energieversorgung.
* Animierte Kühlrippen.

Die Waffe könnte abhängig vom Zustand ihre visuelle Erscheinung verändern.

| Zustand | Darstellung |
|---|---|
| Normal | Türkise Statusbeleuchtung |
| Hohe Belastung | Orangefarbene Leuchtelemente |
| Überhitzung | Rote Kühlrippen und Hitzeflimmern |
| Abkühlung | Wasserdampf und mechanische Bewegung |
| Ultimate bereit | Pulsierende goldene Elemente |

---

## 8. HUD – User Interface Redesign

Das HUD funktioniert grundsätzlich, wirkt aber noch relativ klein und teilweise schwer lesbar.

Außerdem konkurrieren einige Elemente miteinander.

### 8.1 Lebensanzeige

Aktuell sieht man links unten die Minimap, den Namen FUNKE und die segmentierte Lebensanzeige.

Ich würde diesen Bereich stärker zu einer zusammengehörigen visuellen Einheit gestalten.

* Charakterporträt oder individuelles Heldenemblem.
* Größerer aktueller Lebenswert.
* Deutlich kleinerer maximaler Lebenswert.
* Klarer Rahmen um die Lebenssegmente.
* Separat erkennbare Rüstung.
* Animierte Schadensanzeige.
* Verzögert abfallende Schadensspur.

Farbsemantik

| Status | Farbe |
|---|---|
| Leben | Elfenbein |
| Rüstung | Orange |
| Schild | Türkis |
| Heilung | Grün |
| Kritischer Zustand | Rot |
| Temporäre Lebenspunkte | Gold |

### 8.2 Fähigkeiten

Die Fähigkeitensymbole unten rechts sind sehr klein und optisch dicht angeordnet.

Änderungen

* Icons um etwa 20–30 % vergrößern.
* Einheitliche Icon-Silhouetten.
* Einheitliche Hintergrundformen.
* Bessere Trennung zwischen Fähigkeiten.
* Deutlich sichtbare Tastenzuweisungen.
* Radiale Cooldown-Anzeige.
* Numerische Restzeit.
* Visuelles Feedback bei erneuter Verfügbarkeit.
* Eigenes, größeres Ultimate-Symbol.

Jede Fähigkeit sollte anhand ihrer Silhouette unmittelbar erkennbar sein.

### 8.3 Munitionsanzeige

Die Munitionsanzahl ist sowohl auf der Waffe als auch im HUD sichtbar.

Das ist grundsätzlich sinnvoll, sofern beide Anzeigen verschiedene Funktionen erfüllen.

* Waffenanzeige als diegetische Benutzeroberfläche.
* HUD-Anzeige für schnelle Erfassung während intensiver Kämpfe.
* Farbwechsel bei niedriger Munition.
* Kleine Nachladeaufforderung.
* Animierte Ziffernänderung.

### 8.4 Minimap

Die Minimap wirkt momentan sehr reduziert.

Sie benötigt:

* Klarere Straßenkonturen.
* Gebäudegrundrisse.
* Wasserflächen.
* Höhenindikatoren.
* Missionsmarker.
* NPC-Marker für wichtige Charaktere.
* Richtungsanzeige.
* Hochbahnstationen.
* GPS-Route.
* Gefahrenbereiche.
* Filterung unwichtiger Informationen.

Für den PANTHEON-Artstyle würde ich eine leicht abgeschrägte, dunkelblaue Comic-Rahmung mit feinen goldenen Akzenten verwenden.

### 8.5 Kompass

Der obere Kompass ist im Screenshot sehr schwer lesbar.

* Größere Himmelsrichtungen.
* Höherer Kontrast.
* Dezente Kontur.
* Klare Distanzangaben.
* Markierungen für Missionsziele.
* Automatisches Ausblenden irrelevanter Symbole.

### 8.6 Fadenkreuz

Das Fadenkreuz ist auf dem Screenshot kaum erkennbar.

Es sollte pro Charakter und Waffentyp konfigurierbar sein.

* Vier kurze Linien.
* Kleiner zentraler Punkt.
* Dynamische Streuungsanzeige.
* Kontrollierte Kontrastkontur.
* Trefferbestätigung.
* Unterschiedliche Rückmeldung bei kritischen Treffern.
* Einstellbare Farbe, Größe und Transparenz.

---

## 9. Ein wichtiger Punkt für die Open World – Adaptive Weapon Stance

Ich würde verhindern, dass Funke permanent mit vollständig erhobener Waffe durch einen friedlichen Freizeitpark läuft.

Das passt atmosphärisch nur bedingt zur offenen Spielwelt.

Dafür benötigt PANTHEON ein kontextabhängiges Haltungssystem.

| Zustand | Waffenhaltung |
|---|---|
| Freies Erkunden | Waffe gesenkt |
| Sicherer Innenraum | Waffe verstaut |
| Gespräch | Waffe ausgeblendet |
| Sprint | Seitlich abgesenkt |
| Gefahr erkannt | Übergang in Bereitschaft |
| Kampf | Aktuelle Waffenhaltung |
| Interaktion | Freie Hand sichtbar |
| Klettern | Waffe verstaut |

Der Übergang sollte schnell und jederzeit durch Spielereingaben unterbrechbar sein.

Zusätzlich würde ich das HUD außerhalb von Kämpfen automatisch reduzieren.

Exploration Mode

* Kleine Minimap.
* Dezenter Kompass.
* Aktuelles Missionsziel.
* Kontextabhängige Interaktionshinweise.

Combat Mode

* Lebensanzeige.
* Fähigkeiten.
* Munition.
* Fadenkreuz.
* Gegnerinformationen.
* Status-Effekte.

Das würde die Welt deutlich immersiver wirken lassen.

---

## 10. Das Karussell als interaktives Open-World-Element

Das Karussell sollte eine echte Funktion innerhalb der Welt besitzen.

Normalzustand

* Besucher fahren Karussell.
* Familien warten am Eingang.
* Verkäufer verkauft Tickets.
* Kinder und Erwachsene besuchen den Freizeitbereich.
* NPCs fotografieren das Karussell.
* Abends wird die Beleuchtung eingeschaltet.

Bei einem dynamischen Ereignis

* Die Stromversorgung fällt aus.
* Das Karussell bleibt stehen.
* Besucher benötigen Hilfe.
* Funke kann seine Fähigkeiten zur Rettung einsetzen.
* Die Feuerwehr trifft ein.
* NPCs reagieren auf den Spieler.

Nach Abschluss

* Reparaturpersonal erscheint.
* Der Bereich wird vorübergehend abgesperrt.
* Später öffnet das Karussell wieder.
* Der Spieler erhält öffentliches Ansehen.
* Daily Pulse berichtet eventuell über die Rettung.

So entsteht aus einem einzelnen Umgebungsobjekt ein vollständiger kleiner Gameplay-Schauplatz.

---

## 11. Technische Prioritäten für die nächste Version

| Priorität | Aufgabe | Auswirkung |
|---|---|---|
| P0 | Karussell vollständig neu modellieren | Sehr hoch |
| P0 | Gras- und Bodenmaterial überarbeiten | Sehr hoch |
| P0 | Pflasterplatz und Wege erstellen | Sehr hoch |
| P0 | Kontextabhängige Waffenhaltung | Sehr hoch |
| P1 | NPCs und Besucher implementieren | Sehr hoch |
| P1 | Karussellbeleuchtung verbessern | Hoch |
| P1 | Kontaktverschattung verbessern | Hoch |
| P1 | Verkaufsstände und Parkmöbel | Hoch |
| P1 | HUD-Lesbarkeit verbessern | Hoch |
| P1 | Vegetation Scatter System | Hoch |
| P2 | Interaktives Karussell | Hoch |
| P2 | Dynamische Umgebungsgeräusche | Mittel |
| P2 | Charakterbezogene Waffenanimationen | Hoch |
| P2 | Rettungsereignisse | Sehr hoch |

Meine wichtigste gestalterische Vorgabe für die weitere Entwicklung: Die Waffe von Funke sollte ab sofort als Referenz für den gesamten PANTHEON-Artstyle dienen.

Die Kombination aus stilisierter Geometrie, klaren Materialgrenzen, mechanischen Details, kräftigen Farbflächen und gezielt gesetzten Gebrauchsspuren funktioniert bereits sehr gut. Genau diese gestalterische Qualität müssen wir auf Gebäude, Fahrzeuge, Möbel, Parkanlagen und interaktive Objekte übertragen.

Dann wirkt PANTHEON auch aus unmittelbarer Nähe wie eine zusammenhängende, hochwertig gestaltete Spielwelt.
