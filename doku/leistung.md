# Leistungskonzept

Justins Text vom 30.12.2026 im Wortlaut (Tabellen als Markdown gesetzt). Was davon umgesetzt ist und wie man misst: [leistung-technik.md](leistung-technik.md).

# Teil 1

Für PANTHEON würde ich eine klare Philosophie verfolgen: Wir investieren in die Illusion von Grafikqualität. Gerade unser stilisierter Comic-Look bietet dafür enorme Möglichkeiten.

Wir können sehr viel vorberechnen, vortäuschen und wiederverwenden, ohne dass der Spieler es bewusst merkt.

## 1. Unsere Performance-Ziele

| Hardware | Ziel-FPS | Interne Auflösung |
|---|---|---|
| Sehr alter Laptop mit Intel HD 4000 | 30 | 540p |
| Intel UHD 620 | 60 | 720p |
| Moderner Büro-Laptop | 60 | 900p |
| MacBook M1 | 60 | 1080p |
| Gaming-PC | 120+ | 1440p |
| High-End-PC | 144+ | Nativ |

Das sind Entwicklungsziele, keine garantierten Messwerte. Gerade bei sehr alten Geräten müssen Browser und Grafiktreiber WebGL 2 unterstützen.

## 2. Die effektivsten Grafiktricks

### Beleuchtung vorberechnen – Light Baking

Das wäre eine meiner höchsten Prioritäten.

Wir berechnen die Beleuchtung der statischen Stadt vorab und speichern sie in Texturen.

* Schatten der Gebäude
* Schatten der Hochbahn
* Indirekte Beleuchtung
* Licht unter Markisen
* Farbreflexionen der Backsteinfassaden
* Umgebungsverdeckung
* Dunkle Gebäudeecken

Während des Spielens müssen hauptsächlich bewegliche Objekte dynamisch beleuchtet werden.

Ergebnis: Hochwertige Beleuchtung bei sehr geringen laufenden Kosten.

### Schatten vortäuschen

Ein dynamischer Schatten für jeden Gegenstand ist teuer.

| Objekt | Umsetzung |
|---|---|
| Gebäude | Vorberechnete Schatten |
| Hochbahn | Vorberechnete Schatten |
| Bäume | Vorberechnete Schatten mit leichter Animation |
| Autos | Dunkle Bodentextur |
| Gegner | Weiche Kontaktschatten |
| Spieler | Dynamischer Schatten ab mittlerer Qualität |
| Partikel | Keine Schatten |

Gerade bei unserem Comic-Look können stilisierte Bodenschatten sogar besser aussehen.

### Fenster mit gefälschten Innenräumen

Hinter den Fenstern müssen keine echten Wohnungen existieren.

Mit Interior Mapping simulieren wir dreidimensionale Räume innerhalb einer einzigen Fensterfläche.

Der Spieler sieht beim Vorbeilaufen perspektivisch korrekte Innenräume mit Möbeln, Vorhängen und Beleuchtung.

Auf sehr schwacher Hardware verwenden wir stattdessen mehrere vorgefertigte Fenstertexturen.

### Die Skyline als Kulisse

Manhattan muss nicht vollständig modelliert sein.

* Nahe Gebäude besitzen echte Geometrie.
* Mittlere Gebäude bestehen aus einfachen Formen.
* Entfernte Gebäude werden durch mehrere transparente Kulissen dargestellt.
* Die hinterste Skyline ist Bestandteil des Himmels.

Durch unterschiedliche Entfernungen entsteht trotzdem räumliche Tiefe.

### Handgemalte Wolken

Keine aufwendige Echtzeit-Wolkensimulation.

Drei bis vier übereinanderliegende, animierte Wolkentexturen mit unterschiedlichen Geschwindigkeiten reichen für einen beeindruckenden Himmel.

Die goldenen Lichtkanten und violetten Schatten können bereits eingezeichnet sein.

### Reflexionen vortäuschen

* Fenster verwenden vorberechnete Umgebungskarten.
* Metall erhält stilisierte Glanzstreifen.
* Pfützen verwenden verzerrte Spiegeltexturen.
* Wasser bekommt animierte Normal Maps.
* Waffen verwenden vorberechnete Materialbeleuchtung.

Keine echten Spiegelungen der gesamten Szene auf niedrigen Einstellungen.

## 3. Nur rendern, was der Spieler wirklich sieht

### Level of Detail – LOD

Ein Gegenstand benötigt in 100 Metern Entfernung erheblich weniger Details.

Beispiel für ein Taxi als anfängliches Polygonbudget:

| Entfernung | Dreiecke |
|---|---|
| 0–10 m | 12.000 |
| 10–30 m | 4.000 |
| 30–60 m | 800 |
| 60–100 m | 100 |
| Über 100 m | 2–12 |

Die Übergänge sollten möglichst unauffällig erfolgen. Idealerweise entscheiden wir anhand der tatsächlichen Bildschirmgröße des Objekts.

### Occlusion Culling

Wenn ein Gebäude die nächste Straße vollständig verdeckt, müssen wir die dortigen Objekte nicht zeichnen.

Dafür unterteilen wir Brooklyn in kleine Bereiche.

* Straßenabschnitte
* Kreuzungen
* Hinterhöfe
* Dächer
* U-Bahn-Stationen
* Innenräume

Für jeden Bereich speichern wir, welche anderen Bereiche grundsätzlich sichtbar sein können.

### Frustum Culling

Alles außerhalb des Kamerasichtfelds wird beim Zeichnen übersprungen.

Three.js unterstützt das bereits. Wir müssen lediglich darauf achten, dass unsere zusammengefassten Modelle räumlich sinnvoll aufgeteilt sind.

### Impostors

Entfernte Bäume, Fahrzeuge und sogar Gebäudedetails können durch vorberechnete Bilder aus mehreren Blickwinkeln ersetzt werden.

Das funktioniert besonders gut bei:

* Baumkronen
* Dachaufbauten
* Wasserspeichern
* Feuerleitern
* Entfernten Fahrzeugen
* Schwebenden Trümmern

## 4. Tausende Objekte mit wenigen Zeichenbefehlen

### GPU Instancing

Wir haben auf der Map vermutlich Hunderte wiederkehrende Gegenstände.

* Straßenlaternen
* Fenster
* Mülltonnen
* Parkbänke
* Bäume
* Absperrungen
* Hydranten
* Hochbahnpfeiler
* Klimaanlagen

Identische Geometrien und Materialien können wir über THREE.InstancedMesh gemeinsam zeichnen.

Farben, Größen, Ausrichtung und Verschmutzung dürfen trotzdem variieren.

### Texture Atlases

Statt jedem kleinen Objekt eine eigene Textur zu geben, fassen wir Materialien zusammen.

Beispielsweise:

* brooklyn_buildings
* street_props
* signs_and_brands
* vegetation
* vehicles
* enemy_parts

Das reduziert Materialwechsel und erleichtert das Zusammenfassen von Geometrie.

### Geometrie zusammenfassen

Statische Gegenstände innerhalb eines Straßenabschnitts können zu gemeinsamen Meshes zusammengefasst werden.

Dabei die Stadt in überschaubare Abschnitte unterteilen, damit das Culling weiterhin funktioniert.

## 5. Dynamische Auflösung – extrem wichtig

Das Spiel sollte selbstständig erkennen, wenn die Grafikkarte überfordert ist.

Beispiel bei einem 1080p-Bildschirm:

| Skalierung | Interne Auflösung | Pixelersparnis |
|---|---|---|
| 100 % | 1920 × 1080 | 0 % |
| 90 % | 1728 × 972 | 19 % |
| 80 % | 1536 × 864 | 36 % |
| 70 % | 1344 × 756 | 51 % |
| 60 % | 1152 × 648 | 64 % |
| 50 % | 960 × 540 | 75 % |

Gerade in hektischen Kämpfen fällt eine kurzfristig reduzierte Auflösung weniger auf.

Anschließend skalieren wir das Bild mit einem günstigen Upscaling-Verfahren hoch und schärfen es leicht nach.

HUD, Fadenkreuz, Texte und Menüs bleiben immer in nativer Auflösung.

Die Waffe kann ebenfalls separat in höherer Auflösung gerendert werden, sofern genug Leistung verfügbar ist.

## 6. Gegner intelligent optimieren

Gerade für unseren Infinity-Modus ist das entscheidend.

Wir müssen verhindern, dass 100 Gegner gleichzeitig dieselben aufwendigen Berechnungen durchführen.

| Gegnerentfernung | KI-Aktualisierung |
|---|---|
| Unter 10 m | 30–60 Hz |
| 10–25 m | 20 Hz |
| 25–50 m | 10 Hz |
| 50–100 m | 5 Hz |
| Außerhalb des Kampfbereichs | 1–2 Hz |

Die Bewegungen werden zwischen den Berechnungen interpoliert.

Treffer, unmittelbare Gefahren und spielrelevante Angriffe müssen weiterhin zuverlässig funktionieren.

### Weitere Tricks

* Gegner teilen sich berechnete Laufwege.
* Gruppen verwenden gemeinsame Navigationsfelder.
* Entfernte Gegner erhalten vereinfachte Animationen.
* Nur relevante Gegner führen aufwendige Sichtprüfungen durch.
* Besiegte Gegner zerfallen nach kurzer Zeit.
* Roboterteile verwenden vereinfachte Physik.
* Gegner außerhalb des spielbaren Kampfbereichs können abstrakt simuliert werden.

Bei größeren Gruppen können wir zudem Animationen über vorberechnete GPU-Animationstexturen abspielen.

## 7. Physik massiv vereinfachen

Ein hochwertiges Spiel benötigt keine realistische Simulation jedes Objekts.

| Objekt | Physik |
|---|---|
| Gebäude | Einfache Kollisionsboxen |
| Laternen | Zylinder |
| Bäume | Kapseln um den Stamm |
| Autos | Wenige kombinierte Boxen |
| Gegner | Kapseln und Trefferzonen |
| Geschosse | Strahlen- oder vereinfachte Flugbahnberechnung |
| Trümmer | Vorberechnete Flugbahnen |
| Blätter | Shader-Animation |
| Kleidung | Animierte Knochen oder Shader |
| Schwebende Autos | Mathematische Bewegungskurven |

Die schwebenden Fahrzeuge der Fracture können beispielsweise mit wenigen Sinusfunktionen sehr glaubwürdig bewegt werden.

## 8. Partikel und Explosionen

Unser Comic-Look ist dafür perfekt.

Eine riesige Explosion kann aus folgenden Elementen bestehen:

* Einer animierten Explosionstextur.
* Zwei gezeichneten Rauchwolken.
* Einem expandierenden Ring.
* Zehn Funken.
* Einem kurzen Lichtblitz.
* Einer subtilen Kamerareaktion.
* Einem starken Soundeffekt.

Dafür brauchen wir keine Tausenden physikalisch simulierten Partikel.

### Partikelbudget als Ausgangspunkt

| Qualität | Gleichzeitig sichtbare Partikel |
|---|---|
| Kartoffel | 100 |
| Niedrig | 300 |
| Mittel | 750 |
| Hoch | 1.500 |
| Ultra | 3.000 |

Auch die Bildschirmfläche transparenter Effekte muss begrenzt werden, weil große überlagerte Rauchflächen sehr teuer sein können.

## 9. Browser-spezifische Optimierungen

Das ist für unser Projekt besonders wichtig.

* KTX2-Texturen für geringeren Grafikspeicherverbrauch.
* Meshopt-Kompression für kompakte 3D-Modelle.
* Web Worker für rechenintensive Hintergrundaufgaben.
* Object Pooling für Geschosse, Gegner und Partikel.
* Keine unnötigen neuen JavaScript-Objekte pro Frame.
* Shader vor dem ersten Kampf kompilieren.
* Assets im Browser zwischenspeichern.
* Weitere Mapbereiche im Hintergrund laden.
* Physik mit festen Zeitschritten berechnen.
* Versteckte Browser-Tabs pausieren.
* Pixeldichte hochauflösender Displays begrenzen.
* Unnötige Renderdurchläufe vermeiden.

Gerade der letzte Punkt mit der Pixeldichte ist wichtig. Ein Retina-Display kann bei unbeschränkter Auflösung schnell ein Vielfaches der eigentlich erforderlichen Pixel verursachen.

## 10. Eigener Kartoffelmodus

Ich würde tatsächlich einen liebevoll gestalteten Potato Mode einbauen.

Dieser bekommt eine eigene, besonders reduzierte Comic-Art-Direction.

| Funktion | Kartoffel | Niedrig | Mittel | Hoch |
|---|---|---|---|---|
| Auflösung | 50–65 % | 65–80 % | 80–100 % | 100 % |
| Licht | Gebacken | Gebacken | Hybrid | Hybrid |
| Dynamische Schatten | Aus | Minimal | 1024 | 2048 |
| Bloom | Simuliert | Reduziert | Halbiert | Hoch |
| Ambient Occlusion | Gebacken | Gebacken | Reduziert | Dynamisch |
| Wolkenebenen | 1 | 2 | 3 | 4 |
| Vegetation | Vereinfacht | Reduziert | Normal | Komplett |
| Fenster | Texturen | Texturen | Interior Mapping | Interior Mapping |
| Reflexionen | Simuliert | Simuliert | Cubemaps | Erweitert |
| Trümmerphysik | Aus | Minimal | Normal | Komplett |
| Comic-Konturen | Materialbasiert | Materialbasiert | Selektiv | Erweitert |
| Fracture | Animierte Textur | Einfacher Shader | Parallax | Mehrschichtig |

Wichtig ist, dass sämtliche spielrelevanten Informationen und Gegner auf jeder Qualitätsstufe erhalten bleiben.

## 11. Automatische Performance-Steuerung

Ich würde einen sogenannten Performance Director entwickeln.

```mermaid
flowchart TD
    A[Spielstart] --> B[Kurzer Leistungstest]
    B --> C[Grafikprofil bestimmen]
    C --> D[Framezeiten überwachen]
    D --> E{Leistung ausreichend?}
    E -->|Ja| F[Qualität stabil halten]
    E -->|Nein| G[Engpass bestimmen]
    G --> H[GPU entlasten]
    G --> I[CPU entlasten]
    H --> D
    I --> D
    F --> D
```

Wenn das Spiel langsamer wird, reduzieren wir schrittweise:

1. Unsichtbare Hintergrundberechnungen.
2. Dekorative Partikel.
3. Schattenaktualisierungen.
4. Aufwendige Nachbearbeitung.
5. Interne Auflösung bei GPU-Engpässen.
6. Detailgrad entfernter Objekte.
7. Dekorative Sichtweite.

Wenn anschließend wieder ausreichend Leistung vorhanden ist, erhöhen wir die Qualität langsam.

Wichtig sind unterschiedliche Schwellenwerte für das Hoch- und Herunterregeln, damit die Grafik nicht ständig sichtbar wechselt.

## 12. Feste Performance-Budgets

Diese würde ich als erste Richtwerte für die Entwicklung festlegen und anschließend auf echter Hardware überprüfen.

| Messwert | Kartoffel | Niedrig | Hoch |
|---|---|---|---|
| Draw Calls pro Frame | 80 | 150 | 400 |
| Sichtbare Dreiecke | 100.000 | 250.000 | 1.000.000 |
| Texture-Speicher | 128 MB | 256 MB | 768 MB |
| Dynamische Lichtquellen | 0 | 1 | 4 |
| Framezeit | 33,3 ms | 16,7 ms | 16,7 ms |
| Anfänglicher Download | <15 MB | <30 MB | <60 MB |

Zusätzlich brauchen wir ein internes Entwicklermenü, das FPS, Framezeiten, Draw Calls, Dreiecke, aktive Gegner, Partikel und Speicherverbrauch anzeigt.

⸻

## Was ich niemals für Performance opfern würde

* Präzises Zielen.
* Direkte Mausbewegungen.
* Flüssige Heldenbewegungen.
* Trefferfeedback.
* Gegnerlesbarkeit.
* Waffenanimationen.
* Verständliche Angriffswarnungen.
* Sauberes Fadenkreuz.
* Die charakteristische Farbpalette.
* Die Persönlichkeit der Helden.

Mein ambitioniertestes Ziel wäre, dass PANTHEON selbst auf einem alten Schulcomputer noch wie ein bewusst gestaltetes Comic-Spiel aussieht. Auf einem Gaming-PC bekommt dieselbe Welt dann mehr Tiefe, Bewegung, Beleuchtung und Effekte.

# Teil 2

Wir können noch deutlich weitergehen. Gerade weil PANTHEON ein Browsergame mit einer stilisierten Welt ist, können wir einige ziemlich clevere Tricks einsetzen.

## 1. Die Map selbst als Performance-Werkzeug

### Unsichtbare Sichtbegrenzung

Eine kilometerlange gerade Straße zwingt uns dazu, sehr viele Objekte gleichzeitig darzustellen.

Wir können das Leveldesign entsprechend gestalten:

* Leichte Straßenkurven.
* Versetzte Häuserblöcke.
* Hochbahnbrücken als Sichtbarrieren.
* Große Werbetafeln.
* Umgestürzte Busse.
* Baustellen.
* Schwebende Gebäudeteile.
* Fracture-Nebel zwischen Stadtvierteln.

Der Spieler empfindet die Stadt weiterhin als riesig, während im Hintergrund nur einige Straßenabschnitte vollständig dargestellt werden.

### Begehbare Kulissen

Ein komplettes Gebäude braucht häufig nur drei sichtbare Fassaden. Rückseiten, unzugängliche Innenräume und verdeckte Unterseiten können entfallen.

Dabei müssen wir natürlich Funkes Druckflaschensprung und sämtliche erreichbaren Dächer berücksichtigen.

## 2. Die Fracture als natürlicher Performance-Trick

Unsere Story bietet uns eine perfekte Erklärung für technische Vereinfachungen.

* Entfernte Stadtviertel verschwinden hinter Dimensionsverzerrungen.
* Gebäude lösen sich in schwebende Fragmente auf.
* Straßen enden an räumlichen Anomalien.
* Übergänge zwischen Missionen führen durch Dimensionsrisse.
* Energiegewitter verdecken das Nachladen von Mapbereichen.
* Gegner materialisieren sich aus Portalen.

Sogar Ladezeiten können wir damit inszenieren.

## 3. Grafikqualität gezielt dort einsetzen, wo man hinschaut

Wir können die Bildschirmmitte gegenüber den Außenbereichen bevorzugen.

### Fixed Foveated Rendering

| Bildschirmbereich | Renderqualität |
|---|---|
| Fadenkreuz und Zentrum | 100 % |
| Mittlerer Bereich | 85 % |
| Äußerer Bereich | 65 % |
| Äußerste Ecken | 50 % |

Das wäre ein experimenteller Modus. In WebGL müssen wir prüfen, ob der zusätzliche Aufwand für die verschiedenen Renderbereiche tatsächlich Leistung spart.

Wichtige Gegner, HUD und Waffen bleiben gut erkennbar.

## 4. Unterschiedliche Bildraten innerhalb des Spiels

Das passt besonders gut zu unserem Spider-Verse-Look.

| Element | Aktualisierungsrate |
|---|---|
| Kamera | Volle FPS |
| Spielersteuerung | Volle FPS |
| Waffenbewegungen | Volle FPS |
| Gegnerbewegungen | Interpoliert |
| Entfernte Gegneranimationen | 12–24 FPS |
| Schwebende Trümmer | 15 FPS |
| Werbetafeln | 8 FPS |
| Rauchzeichnung | 12 FPS |
| Entfernte Schatten | 5–10 FPS |
| Überwachungskameras | 5 FPS |
| Skyline-Bewegungen | 5 FPS |

Die bewusst abgestuften Animationen können sogar Teil unserer visuellen Identität werden.

## 5. Vorgefertigte Zerstörung

Anstatt Gebäude physikalisch auseinanderbrechen zu lassen, erstellen wir verschiedene Zustände.

* Unbeschädigt
* Beschädigt
* Stark beschädigt
* Zerstört

Beim Einschlag wechseln wir das Modell, erzeugen eine Staubwolke, einige Trümmer und einen kräftigen Soundeffekt.

Der Spieler bekommt eine spektakuläre Zerstörung, während die CPU kaum Physik berechnen muss.

Dasselbe funktioniert bei Autos, Schaufenstern, Straßenlaternen und Verkaufsautomaten.

## 6. Gegnerhorden mit vereinfachter Intelligenz

Gerade für Infinity würde ich ein dreistufiges System entwickeln.

### Aktive Kampfgruppe

* Vollständige KI.
* Individuelles Ausweichen.
* Deckungssuche.
* Spezialfähigkeiten.
* Präzise Trefferzonen.

### Nachrückende Gruppe

* Gemeinsame Wegfindung.
* Vereinfachte Bewegungen.
* Reduzierte Entscheidungsfrequenz.

### Hintergrundarmee

* Günstige instanzierte Animationen.
* Vereinfachte Modelle.
* Gemeinsame Bewegungsrichtungen.

Sobald ein Gegner spielrelevant wird, wechselt er in die entsprechende höhere Stufe.

So können wir eine riesige Invasion vermitteln, ohne jeden Roboter permanent vollständig simulieren zu müssen.

## 7. Einen Großteil der Welt direkt auf der GPU bewegen

Viele Dinge müssen niemals von JavaScript einzeln aktualisiert werden.

* Gras und Blätter.
* Fahnen.
* Stromkabel.
* Schwebende Autos.
* Leuchtreklamen.
* Wasserbewegungen.
* Fracture-Splitter.
* Glühende Energieleitungen.
* Wolken.
* Fensterreflexionen.

Hierfür nutzen wir gemeinsame Vertex-Shader mit Zeitwerten und individuellen Zufallsparametern.

Auf schwachen integrierten GPUs müssen wir diese Shader besonders einfach halten.

## 8. Comic-Effekte direkt ins Material integrieren

Ein nachträglicher Vollbildfilter kann teuer werden.

Viele unserer Effekte lassen sich bereits beim Erstellen der Materialien berücksichtigen.

* Aufgemalte Lichtkanten.
* Eingezeichnete Kratzer.
* Vorgefertigte Schraffuren.
* Farbige Schattenverläufe.
* Rasterpunkte in Texturen.
* Vertex Colors für Farbvariationen.
* Vorgezeichnete Metallreflexionen.
* Kleine Farbpaletten als Lookup-Texturen.

Damit bleibt die Art-Direction auch im niedrigsten Grafikmodus erhalten.

## 9. Ein permanenter Speicherpool

Beim Spielstart reservieren wir beispielsweise Platz für folgende Objekte.

| Objekttyp | Beispielkapazität |
|---|---|
| Projektile | 300 |
| Gegner | 100 |
| Hülsen | 50 |
| Schadenszahlen | 40 |
| Explosionen | 15 |
| Einschusslöcher | 100 |
| Trümmer | 80 |
| Partikel | 1.000 |

Objekte werden anschließend wiederverwendet.

Das reduziert Speicherallokationen und verhindert viele der typischen kurzen Browser-Ruckler durch Garbage Collection.

Wenn ein Pool voll ist, dürfen ausschließlich dekorative Effekte entfallen. Spielrelevante Projektile müssen weiterhin verarbeitet werden.

## 10. Das gesamte Spiel modular laden

Warum sollte jemand beim ersten Start bereits alle Missionen, Helden und Bosse herunterladen?

### Direkt beim Start

* Hauptmenü.
* Benutzeroberfläche.
* Grundeinstellungen.
* Kleine Heldenvorschauen.
* Benötigte Engine-Komponenten.

### Während der Heldenauswahl

* Ausgewählter Held.
* Waffen.
* Fähigkeiten.
* Erste Gegner.
* Erste Spielumgebung.

### Während des Spielens

* Nächste Straßenabschnitte.
* Kommende Gegner.
* Bossmodelle.
* Story-Dialoge.
* Weitere Missionen.

Mit einem Service Worker und einem versionierten lokalen Cache können wir bereits heruntergeladene Inhalte bei späteren Starts wiederverwenden.

## 11. Eine intelligente Effektpriorisierung

Wenn Funke seine Ulti aktiviert und gleichzeitig 30 Roboter explodieren, darf das Spiel nicht einbrechen.

Jeder Effekt bekommt eine Priorität.

| Priorität | Effekt |
|---|---|
| 100 | Gegnerische Angriffswarnung |
| 100 | Fadenkreuz und Trefferfeedback |
| 95 | Eigene Fähigkeiten |
| 90 | Bossfähigkeiten |
| 75 | Explosionen in unmittelbarer Nähe |
| 60 | Gegnerzerstörung |
| 40 | Einschusslöcher |
| 20 | Patronenhülsen |
| 10 | Staub und Blätter |
| 5 | Hintergrunddekoration |

Bei schlechter Performance werden zuerst die unwichtigsten Effekte reduziert.

## 12. Sound als Ersatz für aufwendige Simulationen

Sound kann eine Welt viel größer erscheinen lassen.

* Eine Explosion hinter einem Gebäude.
* Sirenen in parallelen Straßen.
* Eine U-Bahn unter den Füßen.
* Entfernte Hubschrauber.
* Menschen hinter verschlossenen Türen.
* Knarrende Hochbahnträger.
* Donner aus der Fracture.
* Funkverkehr zwischen Einsatzkräften.

Für vieles davon muss überhaupt kein sichtbares 3D-Objekt existieren.

Auch die Anzahl gleichzeitig berechneter räumlicher Soundquellen können wir begrenzen.

## 13. Ein automatischer Benchmark beim ersten Start

Ich würde beim ersten Spielstart eine kurze, animierte Sequenz mit Funke abspielen.

Währenddessen misst das Spiel unauffällig:

* CPU-Leistung.
* GPU-Framezeiten, soweit verfügbar.
* Shader-Kompilierungszeiten.
* Geometrieleistung.
* Leistung bei transparenten Effekten.
* Stabilität der Bildrate.
* Unterstützte Grafikfunktionen.

Anschließend erstellt es automatisch ein individuelles Grafikprofil.

Der Spieler kann sofort loslegen und alle Einstellungen später verändern.

## 14. Ein versteckter Entwickler-Benchmark

Das wäre für uns während der Entwicklung extrem wertvoll.

Über F3 öffnen wir ein Performance-Dashboard.

Über F4 starten wir einen reproduzierbaren Stresstest.

### Der Stresstest

1. Durch Brooklyn laufen.
2. Zehn Gegner erscheinen.
3. Die Gegnerzahl steigt auf 30.
4. Eine Hochbahn fährt vorbei.
5. Die Fracture pulsiert.
6. Funke aktiviert Weißglut.
7. Mehrere Explosionen entstehen.
8. Ein Boss erscheint.
9. Die Kamera blickt über die gesamte Skyline.
10. Ein großer Infinity-Kampf beginnt.

Anschließend erhalten wir einen Bericht mit durchschnittlichen FPS, 1%-Low-FPS, längsten Rucklern, Speicherbedarf und den teuersten Renderdurchläufen.

Diesen Benchmark können wir nach jedem größeren Update automatisch wiederholen.

## 15. Ein eigener Ultra-Low-Renderer

Das wäre mein radikalster Vorschlag.

Für wirklich schwache Hardware bauen wir einen vereinfachten Renderpfad innerhalb derselben Engine.

| Standard-Renderer | Ultra-Low-Renderer |
|---|---|
| Dynamische Beleuchtung | Vorberechnete Farben |
| Komplexe Materialien | Einfache Farbshader |
| Dynamische Schatten | Bodentexturen |
| Mehrere Postprocessing-Effekte | Direkte Bildausgabe |
| Räumliche Fracture | Animierte Himmelskulisse |
| Detaillierte Vegetation | Stilisierte Baumformen |
| Physikalische Trümmer | Animierte Sprites |
| Mehrere Transparenzebenen | Überwiegend undurchsichtige Geometrie |

Die Spielmechaniken, Kollisionsmodelle und Gegner bleiben identisch.

## Was ich für PANTHEON unbedingt umsetzen würde

Meine fünf wichtigsten technischen Systeme wären:

1. Adaptive Performance-Steuerung – reagiert automatisch auf Leistungsengpässe.
2. Sektorbasierte Stadt – lädt und zeichnet nur relevante Bereiche.
3. Vorberechnete Beleuchtung – hochwertige Grafik auf schwacher Hardware.
4. Gestaffelte Gegnersimulation – ermöglicht große Infinity-Schlachten.
5. Automatischer Benchmark – verhindert, dass neue Updates unbemerkt die Performance verschlechtern.

Und noch eine wichtige Regel für die gesamte Entwicklung:

Wir entwickeln das Spiel zuerst für die niedrigste Grafikstufe. Wenn PANTHEON dort bereits wunderschön aussieht und Spaß macht, können wir auf leistungsstärkeren Geräten zusätzliche Effekte, Details und Simulationen hinzufügen.

So bleibt unser Spiel auch auf einem alten Büro-Laptop ein hochwertiges Erlebnis.
