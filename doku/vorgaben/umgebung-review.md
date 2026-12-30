# Environment Art und Level Design Review

> Von Justin, 30.12.2026, 14:29 Uhr (Berlin), im Wortlaut; nur Überschriften und Tabellen sind für Markdown gesetzt. Gilt für die Umgebung. Für Boden und Uferpark ist spielersicht.md neuer, für die Stadtstruktur stadtplanung-v3.md.

---

PANTHEON – Environment Art & Level Design Review

Die visuelle Grundlage der beiden Szenen funktioniert bereits gut. Die größte Schwäche liegt momentan in der Materialdarstellung, der geometrischen Komplexität, der visuellen Hierarchie und der fehlenden Glaubwürdigkeit der Spielwelt.

Die Stadt wirkt stellenweise noch wie eine stilisierte 3D-Testumgebung. Unser Ziel sollte eine hochwertige, handgemalt wirkende Open World mit einer klar definierten Comic-Art-Direction sein.

Ich würde folgende Änderungen für die Entwicklung vorgeben.

---

## 1. Art Direction – Einheitliche visuelle Identität

Der bestehende Stil sollte konsequent in Richtung Stylized Painterly 3D mit Non-Photorealistic Rendering (NPR) weiterentwickelt werden.

Die Welt soll dreidimensional und räumlich glaubwürdig bleiben, gleichzeitig aber wie eine hochwertige Comic-Illustration wirken.

Technische Stilvorgaben

| Bereich | Zielsetzung |
|---|---|
| Rendering | Stylized PBR mit NPR-Elementen |
| Shading | Soft Cel Shading |
| Texturen | Hand-Painted Textures |
| Konturen | Selective Edge Outlining |
| Beleuchtung | Cinematic Stylized Lighting |
| Schatten | Chromatic Shadows |
| Geometrie | Stylized Mid-Poly |
| Atmosphäre | Atmospheric Perspective |
| Farbgebung | Art-directed Color Grading |
| Effekte | Stylized VFX |
| Oberflächen | Controlled Surface Variation |

Wichtig ist, dass sämtliche Assets derselben gestalterischen Logik folgen. Fahrzeuge, Gebäude, Vegetation und Charaktere müssen aussehen, als wären sie vom selben Künstler entworfen worden.

---

## 2. Beleuchtung – Lighting & Shadow Design

Die Beleuchtung ist einer der größten Hebel für die grafische Qualität.

Aktuell wirken einige Oberflächen relativ flach. Besonders unter der Stahlkonstruktion fehlt eine deutlichere räumliche Trennung zwischen beleuchteten und verschatteten Bereichen.

### 2.1 Directional Lighting

Die Sonne sollte eine klar erkennbare Lichtrichtung besitzen.

Umsetzung

* Wärmeres, gerichtetes Sonnenlicht.
* Deutlichere Schattenprojektion durch Gebäude.
* Lange Schatten während der Golden Hour.
* Stärkere Lichtkontraste zwischen Straßen und Seitengassen.
* Sichtbare Schatten der Stahlkonstruktion auf der Fahrbahn.
* Dynamische Schatten durch Fahrzeuge und Charaktere.
* Leicht weichgezeichnete Schattenkanten durch variable Penumbra.

Empfohlene Ausgangswerte für die Golden Hour

| Parameter | Zielwert |
|---|---|
| Sonnenhöhe | 12–25° |
| Farbtemperatur | 3.800–4.800 K |
| Schattenfarbe | Blauviolett |
| Sonnenlicht | Warmes Gold |
| Umgebungslicht | Kühles Himmelblau |
| Schattenhärte | Mittelweich |

### 2.2 Ambient Occlusion

Es fehlt stellenweise an sogenannten Contact Shadows und Ambient Occlusion, wodurch Objekte weniger fest mit ihrer Umgebung verbunden wirken.

Besonders sichtbar bei:

* Fahrzeugreifen und Asphalt.
* Laternen und Gehwegen.
* Geländern und Beton.
* Stahlträgern und Fundamenten.
* Bänken und Bodenflächen.
* Gebäuden und Straßen.
* Baumstämmen und Grasflächen.

Technische Umsetzung

* GTAO oder SSAO für lokale Verschattung.
* Baked Ambient Occlusion für statische Architektur.
* Contact Shadows für dynamische Objekte.
* Vertex Color AO für kleinere geometrische Details.
* Kombination mit stilisierten Schattenfarben.

Die Verschattung sollte dunkelblau oder violett getönt sein. Zu viel Schwarz würde die farbenfrohe Art Direction beeinträchtigen.

### 2.3 Global Illumination & Bounce Lighting

Die Umgebung benötigt stärkere indirekte Beleuchtung.

Beispiele:

* Türkise Stahlträger reflektieren subtil Farbe auf den Asphalt.
* Rote Backsteinfassaden erzeugen warme Lichtreflexionen auf Gehwegen.
* Wasser erzeugt bewegte Lichtreflexionen an Ufermauern.
* Heller Beton reflektiert Sonnenlicht auf die Unterseite von Brücken.
* Verschattete Gebäudeseiten erhalten kühles Himmelslicht.

Je nach Engine kann das über Lightmaps, Light Probes, Irradiance Volumes oder dynamische Global Illumination umgesetzt werden.

---

## 3. Materialien – Material & Surface Design

Das ist aktuell einer der auffälligsten Schwachpunkte.

Viele Oberflächen wirken hinsichtlich ihrer Materialeigenschaften zu ähnlich. Metall, Asphalt, Beton und Kunststoff benötigen eine deutlichere visuelle Differenzierung.

### 3.1 Stylized PBR Material System

Jedes Hauptmaterial sollte über folgende Eigenschaften verfügen:

* Base Color / Albedo
* Normal Map
* Roughness Map
* Metallic Map
* Ambient Occlusion
* Detail Normal Map
* Optionale Material Masks

Die physikalischen Materialeigenschaften dienen als Grundlage und werden anschließend künstlerisch stilisiert.

Empfohlene Roughness-Ausgangswerte

| Material | Roughness |
|---|---|
| Autolack | 0,15–0,30 |
| Fensterglas | 0,05–0,15 |
| Lackierter Stahl | 0,30–0,50 |
| Verwittertes Metall | 0,55–0,75 |
| Asphalt | 0,75–0,95 |
| Beton | 0,65–0,90 |
| Backstein | 0,75–0,95 |
| Holz | 0,50–0,80 |
| Wasser | 0,05–0,20 |

Das sind Ausgangswerte für die künstlerische Abstimmung.

### 3.2 Edge Wear & Curvature Mapping

Aktuell wirken viele Kanten zu sauber und künstlich.

Folgende Techniken sollten eingesetzt werden:

* Curvature Masks für abgenutzte Kanten.
* Edge Highlighting für stilisierte Lichtkanten.
* Cavity Masks für Schmutz in Vertiefungen.
* Grunge Masks für Materialvariationen.
* Directional Weathering für wetterbedingte Abnutzung.
* Vertex Painting für lokale Materialübergänge.

Beispielsweise benötigt ein türkiser Stahlträger:

* Abgeplatzten Lack an beanspruchten Kanten.
* Leichte Roststellen an Verschraubungen.
* Dunklere Bereiche an Verbindungsstellen.
* Wasserablaufspuren.
* Gezielte helle Pinselstriche.
* Unterschiedliche Lackintensitäten.

Dabei sollten die Gebrauchsspuren große, grafisch lesbare Formen besitzen.

### 3.3 Texture Repetition

Die Wiederholung identischer Oberflächen muss reduziert werden.

Umsetzung

* Macro Variation Maps
* Stochastic Texture Tiling
* UV Randomization
* World-Space Texture Mapping
* Vertex Blending
* Decal Projection
* Material Instances
* Per-Instance Color Variation

Dadurch sollten zwei nebeneinanderstehende Stahlträger trotz identischer Grundgeometrie individuell wirken.

---

## 4. Geometrie – Asset Quality & Silhouette Design

Die aktuelle Geometrie wirkt an einigen Stellen zu primitiv und kantig.

Besonders bei Fahrzeugen, Geländern, Laternen, Bordsteinen und Industriegebäuden.

### 4.1 Bevels und Weighted Normals

Nahezu alle sichtbaren harten Kanten benötigen kleine abgeschrägte Flächen.

Empfohlene Bevel-Größen

| Objekt | Bevel |
|---|---|
| Metallgeländer | 2–5 mm |
| Stahlträger | 5–15 mm |
| Bordsteine | 10–25 mm |
| Betonfundamente | 15–40 mm |
| Gebäudekanten | 20–60 mm |
| Möbel | 3–10 mm |

Verwendung von:

* Bevel Modifiers
* Weighted Normals
* Custom Split Normals
* Smooth Shading
* Trim Sheets
* High-to-Low Normal Baking

Dadurch entstehen natürliche Lichtkanten, die das Volumen der Objekte wesentlich besser vermitteln.

### 4.2 Shape Language

PANTHEON sollte eine eigene geometrische Formsprache entwickeln.

| Objekttyp | Formsprache |
|---|---|
| Öffentliche Infrastruktur | Abgerundete, robuste Formen |
| Industrie | Massive, kantige Konstruktionen |
| Wohnviertel | Warme, weichere Geometrie |
| Heldenarchitektur | Aufstrebende, dynamische Formen |
| Gegnerarchitektur | Aggressive, asymmetrische Formen |
| Hochtechnologie | Präzise, segmentierte Flächen |

Diese Formsprache sollte bereits anhand der Silhouette erkennbar sein.

### 4.3 Primary, Secondary & Tertiary Shapes

Jedes größere Asset sollte drei Detailebenen besitzen.

Am Beispiel eines Stahlträgers:

Primary Shapes

* Hauptstütze.
* Querträger.
* Tragende Konstruktion.

Secondary Shapes

* Verstrebungen.
* Fundamentplatten.
* Verbindungselemente.
* Wartungsplattformen.

Tertiary Shapes

* Schrauben.
* Schweißnähte.
* Kabel.
* Warnmarkierungen.
* Wartungsnummern.
* Lackschäden.

Momentan dominieren in der Industrieszene die Primary Shapes zu stark.

---

## 5. Uferpromenade – Konkrete Überarbeitung

### 5.1 Wasser – Stylized Water Shader

Das Wasser wirkt auf dem Screenshot relativ homogen und besitzt zu wenig visuelle Tiefe.

Der Wassershader benötigt:

* Depth-Based Color Gradient.
* Fresnel Reflections.
* Zwei unterschiedlich bewegte Normal Maps.
* Stylized Specular Highlights.
* Intersection Foam.
* Shoreline Foam.
* Kleine Oberflächenwellen.
* Verzerrte Umgebungsreflexionen.
* Dynamische Ripple-Effekte.
* Stilisiertes Caustics-Muster.

Farbpalette

| Bereich | Farbe |
|---|---|
| Tiefes Wasser | #174C64 |
| Mittleres Wasser | #247F91 |
| Flaches Wasser | #46A9AD |
| Sonnenreflexion | #FFE5B0 |
| Schaum | #D6F4ED |

Das Wasser sollte grafisch lesbare, handgemalt wirkende Reflexionsformen besitzen.

### 5.2 Geländer

Die Geländer sind ein gutes Wiedererkennungsmerkmal. Allerdings wirken sie momentan sehr gleichmäßig.

Verbesserungen:

* Sichtbare Befestigungsplatten.
* Verschraubungen im Beton.
* Unterschiedliche Abnutzungsgrade.
* Leichte Farbvariationen.
* Abgerundete Handläufe.
* Vereinzelte Aufkleber.
* Rettungsringe.
* Kleine Warnschilder.
* Angelhalterungen.
* Beschädigte Segmente.

Zusätzlich sollte das Geländer als interaktives Gameplay-Element funktionieren.

* Vaulting.
* Darüber springen.
* Darauf balancieren.
* Gegner dagegen schleudern.
* Einzelne Segmente zerstören.

### 5.3 Gehweg

Der Gehweg benötigt mehr Surface Breakup.

Aktuell sind die Flächen zu groß und gleichmäßig.

Ergänzen:

* Unterschiedliche Betonplatten.
* Dehnungsfugen.
* Reparaturstellen.
* Kleine abgesplitterte Kanten.
* Risse entlang mechanischer Belastungspunkte.
* Entwässerungsrinnen.
* Gullydeckel.
* Eingelassene Bodenleuchten.
* Laubansammlungen.
* Feuchtigkeit in Vertiefungen.
* Farbvariationen durch Vertex Painting.

Die Details sollten sich vor allem an Rändern und Übergängen konzentrieren, damit die spielbare Fläche übersichtlich bleibt.

### 5.4 Vegetation

Die Baumkronen besitzen bereits eine gute malerische Richtung. Sie benötigen allerdings mehr Volumen und individuelle Silhouetten.

Technische Umsetzung

* Cluster-Based Foliage.
* Stylized Leaf Cards.
* Custom Vertex Normals.
* Two-Sided Foliage Shading.
* Subsurface-Scattering-Approximation.
* Vertex-Shader-Windanimation.
* Per-Instance Randomization.
* Farbverläufe innerhalb der Baumkrone.
* Kontaktverschattung zwischen Vegetationsgruppen.

Die Baumkrone sollte oben goldgelb, mittig orange und auf der Schattenseite leicht rotviolett erscheinen.

Zusätzlich:

* Unterschiedliche Baumgrößen.
* Freiliegende Wurzeln.
* Kleine Büsche.
* Grasbüschel.
* Blumen.
* Laub unter den Bäumen.
* Vom Wind bewegte Blätter.

### 5.5 Environmental Props

Die Promenade benötigt mehr funktionale Objekte.

* Fahrradständer.
* Getränkeautomaten.
* Kaffeewagen.
* Öffentliche Toiletten.
* Informationskarten.
* Aussichtspunkte.
* Mülleimer.
* Trinkbrunnen.
* Bootsanleger.
* Foodtrucks.
* Ferngläser.
* Straßenmusiker.
* Kleine Verkaufsstände.

Diese sollten in logischen Gruppen angeordnet werden. Beispielsweise ein Kaffeewagen neben Sitzgelegenheiten, einem Mülleimer und wartenden Passanten.

Im Environment Art spricht man dabei von Prop Clustering und Contextual Set Dressing.

---

## 6. Industrieviertel – Konkrete Überarbeitung

Das Industrieviertel benötigt im Vergleich zur Promenade deutlich mehr Arbeit.

### 6.1 Stahlkonstruktion

Die Hochbahn- beziehungsweise Brückenkonstruktion wirkt momentan zu modular und repetitiv.

Geometrische Ergänzungen

* Diagonal Bracing.
* Gusset Plates – Knotenbleche.
* Bolted Connections – Schraubverbindungen.
* Base Plates – Fußplatten.
* Wartungstreppen.
* Inspektionsplattformen.
* Wartungsgeländer.
* Kabeltrassen.
* Entwässerungsrohre.
* Technische Verteilerkästen.
* Beleuchtung unter der Konstruktion.
* Unterschiedliche Verstrebungselemente.

Die Tragwerkskonstruktion sollte visuell nachvollziehbar sein.

Momentan erkennt man vor allem eine Folge identischer türkisfarbener Rahmen.

Modulares System

Ich würde mindestens fünf Varianten entwickeln:

| Variante | Eigenschaften |
|---|---|
| A | Standardtragwerk |
| B | Tragwerk mit Wartungsplattform |
| C | Tragwerk mit Kabeltrassen |
| D | Verstärktes Kreuzungselement |
| E | Beschädigtes oder repariertes Element |

Diese Varianten werden anhand der jeweiligen Umgebung sinnvoll kombiniert.

### 6.2 Straßenoberfläche

Die Straße wirkt momentan zu sauber und farblich zu homogen.

Benötigte Details

* Asphalt Aggregate Texture.
* Tire Wear.
* Skid Mark Decals.
* Asphalt Patches.
* Oil Stains.
* Drainage Grates.
* Manhole Covers.
* Road Cracks.
* Faded Road Markings.
* Potholes.
* Puddle Masks.
* Dirt Accumulation entlang der Bordsteine.

Die Straße sollte eine eigene Geschichte erzählen.

Im Industriegebiet fahren beispielsweise schwere Lastwagen. Dadurch entstehen stärkere Abnutzungsspuren, Reparaturstellen und verschmutzte Kurvenbereiche.

### 6.3 Industriegebäude

Die Fassaden wirken momentan zu flach.

Sie benötigen mehr Facade Depth und Architectural Layering.

Ergänzen:

* Zurückversetzte Fenster.
* Fensterrahmen mit echter Tiefe.
* Fensterbänke.
* Unterschiedliche Glasreflexionen.
* Teilweise sichtbare Innenräume.
* Lamellen und Lüftungsgitter.
* Klimaanlagen.
* Außentreppen.
* Regenrinnen.
* Rolltore.
* Verladerampen.
* Vordächer.
* Dachaufbauten.
* Firmenlogos.
* Sicherheitsbeleuchtung.

Für nicht betretbare Innenräume kann Interior Mapping beziehungsweise Parallax Interior Mapping eingesetzt werden.

Dadurch wirken Gebäude bewohnt, ohne jeden Innenraum vollständig modellieren zu müssen.

### 6.4 Industrie-Set-Dressing

Der rechte Bereich der Industrieszene besitzt besonders viel ungenutzte Fläche.

Dort würde ich ergänzen:

* Gabelstapler.
* Paletten.
* Gestapelte Container.
* Rohrleitungen.
* Stromgeneratoren.
* Kabelrollen.
* Bauzäune.
* Betonbarrieren.
* Warnkegel.
* Lieferfahrzeuge.
* Schrottcontainer.
* Sicherheitskabinen.
* Verladekräne.
* Umzäunte Lagerbereiche.

Dabei sollten bewusst freie Kampfzonen und Durchgänge erhalten bleiben.

---

## 7. Fahrzeuge – Vehicle Art & Simulation

Die Fahrzeuge gehören aktuell zu den Assets, die am stärksten nach Platzhaltern aussehen.

### 7.1 Fahrzeugmodellierung

Folgende Details fehlen beziehungsweise sollten stärker ausgearbeitet werden:

* Abgesetzte Karosserieteile.
* Panel Gaps.
* Modellierte Radkästen.
* Dreidimensionale Felgen.
* Reifenprofile über Normal Maps.
* Türgriffe.
* Außenspiegel.
* Nummernschilder.
* Kühlergrills.
* Scheinwerfer mit Tiefe.
* Rückleuchten mit Emissive Materials.
* Vereinfachte Fahrzeuginnenräume.
* Sichtbare Fahrer.
* Leicht getönte Scheiben.

### 7.2 Fahrzeugmaterialien

Ein Fahrzeug sollte mindestens folgende Materialtypen unterscheiden:

* Clear Coat Paint.
* Rubber.
* Glass.
* Polished Metal.
* Matte Plastic.
* Emissive Lighting.
* Interior Fabric.

Der Autolack benötigt stilisierte Glanzlichter und klare Reflexionsverläufe, damit die Karosserie plastischer wirkt.

### 7.3 Fahrzeugvielfalt

| Fahrzeugtyp | Einsatzgebiet |
|---|---|
| Kleinwagen | Wohnviertel |
| Limousinen | Innenstadt |
| SUVs | Gemischte Bereiche |
| Sportwagen | Wohlhabende Viertel |
| Transporter | Gewerbe |
| LKW | Industrie |
| Taxis | Innenstadt |
| Polizeifahrzeuge | Stadtweit |
| Rettungswagen | Dynamische Ereignisse |
| Busse | Hauptverkehrsstraßen |

Zusätzlich sollten Fahrzeuge unterschiedliche Verschmutzungsgrade, Lackierungen und kleinere Beschädigungen besitzen.

### 7.4 Gameplay-Interaktion

Für PANTHEON besonders wichtig:

* Fahrzeuge als Deckung.
* Zerstörbare Scheiben.
* Verformbare Karosserien.
* Durch Kräfte verschiebbare Fahrzeuge.
* Auslösbare Alarmanlagen.
* Reaktionen auf nahe Explosionen.
* Ausweichmanöver bei Kämpfen.
* Fahrzeuge als Wurfobjekte für entsprechend starke Helden.

---

## 8. Himmel und Atmosphäre

Der Himmel ist bereits eines der stärksten Elemente der beiden Screenshots.

Die Wolken besitzen eine schöne handgemalte Formensprache. Diese Qualität sollte erhalten bleiben.

Verbesserungen

Atmospheric Perspective

Entfernte Objekte sollten mit zunehmender Distanz:

* Weniger Kontrast besitzen.
* Weniger gesättigt erscheinen.
* Einen höheren Anteil der atmosphärischen Himmelsfarbe erhalten.
* Weniger hochfrequente Details zeigen.

Dadurch entsteht eine bessere räumliche Tiefenwirkung.

Weitere Effekte

* Height Fog.
* Distance Fog.
* Subtle Volumetric Lighting.
* God Rays zwischen Gebäuden.
* Bewegte Wolkenschatten.
* Langsame Wolkenbewegung.
* Luftpartikel im Gegenlicht.
* Vereinzelte Vogelschwärme.
* Industrieller Dampf.
* Rauch aus Schornsteinen.

Die Wolken sollten weiterhin ihre gemalte Ästhetik behalten.

---

## 9. PANTHEON-spezifischer Comic-Shader

Für den eigenen visuellen Wiedererkennungswert würde ich einen zentralen PANTHEON Master Shader entwickeln.

### 9.1 Soft Cel Shading

Jedes Objekt erhält drei bis vier kontrollierte Helligkeitsbereiche:

1. Shadow.
2. Midtone.
3. Light.
4. Highlight.

Die Übergänge werden über eine individuell gestaltete Lighting Ramp beziehungsweise Toon Ramp gesteuert.

Dabei bleiben weiche Übergänge zwischen den einzelnen Helligkeitsbereichen erhalten.

### 9.2 Selective Outlines

Konturen sollten abhängig von Objektklasse, Entfernung und Blickwinkel angewendet werden.

| Objekt | Konturstärke bei 1080p |
|---|---|
| Spielercharakter | 2–3 px |
| Gegner | 1,5–2,5 px |
| NPCs | 1–1,5 px |
| Fahrzeuge | 0,8–1,5 px |
| Interaktive Objekte | 1–1,5 px |
| Architektur | 0,3–0,8 px |
| Entfernte Gebäude | 0 px |

Technisch umsetzbar durch:

* Depth-Based Edge Detection.
* Normal-Based Edge Detection.
* Object ID Masks.
* Inverted Hull Outlines für Charaktere.
* Distance-Based Outline Fading.

Konturfarben sollten von der lokalen Objektfarbe abgeleitet und abgedunkelt werden.

Empfohlene Grundfarben:

* Dunkelblau #192638
* Dunkelviolett #30243D
* Dunkelbraun #412E32

### 9.3 Painterly Surface Treatment

Die handgemalte Wirkung sollte sich auf alle Materialien erstrecken.

* Directional Brush Stroke Textures.
* Handgemalte Roughness-Variation.
* Stilisiert aufgebrochene Lichtkanten.
* Große, kontrollierte Farbflächen.
* Dezente Pinselstruktur in Schatten.
* Grafisch überzeichnete Reflexionen.
* Unterschiedliche Pinselrichtungen abhängig vom Material.

Die Pinselstruktur sollte überwiegend an der Oberfläche verankert sein, damit sie bei Kamerabewegungen stabil bleibt.

---

## 10. Level Design – Die Stadt spielbarer machen

Momentan besitzen beide Szenen sehr lineare Blickachsen. Für ein Superhelden-Open-World-Spiel benötigen wir mehr räumliche Entscheidungen und vertikale Bewegungsmöglichkeiten.

### 10.1 Verticality

Jeder größere Stadtbereich sollte mehrere spielbare Höhenebenen bieten.

| Ebene | Spielbereich |
|---|---|
| -1 | Kanalisation, Unterführungen, Tiefgaragen |
| 0 | Straßen, Gehwege, Plätze |
| 1 | Vordächer, Fahrzeuge, Container |
| 2 | Balkone, Feuerleitern, Hochbahn |
| 3 | Gebäudedächer |
| 4 | Kräne, Hochhäuser, Türme |

Industrieviertel

* Auf Stahlträger springen.
* Über Wartungsplattformen laufen.
* Container als erhöhte Position nutzen.
* Über Dächer zwischen Gebäuden wechseln.
* Durch Lagerhallen abkürzen.
* An Kränen hochklettern.

Uferpromenade

* Über Stege springen.
* Auf Brücken gelangen.
* Unter Brücken kämpfen.
* Boote als Plattformen nutzen.
* Über Geländer springen.
* Über Gebäude zurück in die Stadt gelangen.

### 10.2 Traversal Affordances

Spieler müssen intuitiv erkennen können, welche Objekte benutzbar sind.

Dafür benötigt PANTHEON eine konsistente visuelle Sprache.

* Greifbare Kanten mit leicht helleren Highlights.
* Besteigbare Konstruktionen mit erkennbaren Handgriffen.
* Zerstörbare Wände mit charakteristischen Rissen.
* Interaktive Türen mit funktionaler Beleuchtung.
* Bewegliche Objekte mit klarer Silhouette.
* Landepunkte mit ausreichend freier Fläche.

Diese Hinweise sollten in die Weltgestaltung integriert werden.

### 10.3 Combat Spaces

Die Umgebung muss auf Superheldenkämpfe ausgelegt sein.

Als erste Testwerte für einen menschlich großen Third-Person-Charakter:

| Bereich | Empfohlene Größe |
|---|---|
| Kleine Kampfzone | 12 × 12 m |
| Mittlere Kampfzone | 25 × 25 m |
| Große Kampfzone | 40 × 40 m |
| Bosskampf | 60 × 60 m |
| Hauptgehweg | 3–6 m breit |
| Hauptstraße | 12–20 m breit |
| Nebengasse | 4–8 m breit |

Die endgültigen Dimensionen müssen anhand der Bewegungsgeschwindigkeit, Kameradistanz und Reichweite der Superkräfte getestet werden.

---

## 11. Environmental Storytelling

Das ist für mich der größte konzeptionelle Verbesserungspunkt.

Wenn man sich momentan die Screenshots anschaut, könnte die Stadt zu vielen unterschiedlichen Spielen gehören. Wir benötigen eine visuelle Identität, die unmittelbar mit PANTHEON verbunden ist.

Permanente Spuren von Superkräften

* Einschlagkrater in Straßen.
* Durch Hitze geschmolzene Metallträger.
* In Gebäudefassaden eingeschlagene Fahrzeuge.
* Reparierte Brückensegmente.
* Durch Superkräfte deformierte Laternen.
* Verbrannte Silhouetten auf Beton.
* Schwebende Gesteinsfragmente.
* Unnatürliche Kristallformationen.
* Beschädigte Hochhäuser.
* Von Behörden untersuchte Anomalien.

Gesellschaftliche Auswirkungen

* Heldenwerbung auf Plakatwänden.
* Protestplakate gegen Superhelden.
* Nachrichtenübertragungen.
* Versicherungswerbung für Superheldenschäden.
* Spezielle Einsatzfahrzeuge.
* Evakuierungsbeschilderung.
* Öffentliche Schutzräume.
* Gedenkstätten.
* Heldenstatuen.
* Kinder mit selbst gebastelten Heldenmasken.

Die schwebenden Würfel

Die schwebenden geometrischen Fragmente im Hintergrund des Industrieviertels könnten ein starkes Alleinstellungsmerkmal werden, sofern sie bewusst zur Spielwelt gehören.

Ich würde daraus eine räumliche Anomalie entwickeln.

* Langsam rotierende Gebäudefragmente.
* Verzerrte Gravitation.
* Schwebende Fahrzeuge.
* Aufsteigende Trümmer.
* Lokale Lichtverzerrungen.
* Pulsierende Energierisse.
* Abgesperrte Sicherheitsbereiche.
* Wissenschaftliche Messstationen.
* Eigene Soundkulisse.
* Veränderungen im Verlauf der Story.

Damit erhält die Skyline einen markanten Orientierungspunkt und gleichzeitig einen möglichen Missionsschauplatz.

---

## 12. NPCs und dynamische Spielwelt

Beide Screenshots wirken momentan sehr menschenleer.

Die Stadt benötigt ein Ambient AI System mit verschiedenen Verhaltenszuständen.

NPC-Verhalten

* Idle.
* Walking.
* Talking.
* Shopping.
* Working.
* Sitting.
* Jogging.
* Observing.
* Photographing.
* Investigating.
* Panicking.
* Fleeing.
* Hiding.
* Returning to Routine.

Reaktionen auf den Spieler

| Spieleraktion | NPC-Reaktion |
|---|---|
| Held läuft vorbei | Blickkontakt |
| Held landet vor NPC | Zurückweichen |
| Held fliegt vorbei | Nach oben schauen |
| Held benutzt Superkraft | Staunen oder Angst |
| Kampf beginnt | Flucht |
| Explosion | Deckung suchen |
| Gegner besiegt | Vorsichtige Rückkehr |
| Bekannter Held erscheint | Fotografieren und Jubeln |
| Spieler verursacht Schäden | Beschwerden und Notrufe |

Technische Grundlage:

* Navigation Mesh.
* Behavior Trees oder State Machines.
* AI Perception.
* Local Avoidance.
* Crowd Simulation.
* Smart Objects.
* Contextual Animation.
* Distance-Based AI LOD.

NPCs sollten mit ihrer Umgebung interagieren können. Eine Bank benötigt beispielsweise definierte Sitzpositionen, ein Verkaufsstand Wartepunkte und eine Werkstatt Arbeitsbereiche.

---

## 13. Performance und technische Optimierung

Die zusätzlichen Details müssen mit einer sauberen Rendering-Architektur kombiniert werden.

Empfohlene Systeme

* GPU Instancing für wiederkehrende Assets.
* Hierarchical Level of Detail.
* Frustum Culling.
* Occlusion Culling.
* Distance-Based Culling.
* Spatial Partitioning.
* World Streaming.
* Texture Atlases.
* Trim Sheets.
* Object Pooling.
* Shader Variant Management.
* Adaptive Shadow Resolution.
* Animation LOD.
* Impostors für entfernte Vegetation und Gebäude.

Vorgeschlagene Detailstufen

| Entfernung | Darstellung |
|---|---|
| 0–15 m | Vollständige Geometrie und Materialdetails |
| 15–40 m | Reduzierte Geometrie |
| 40–100 m | Vereinfachte Assets und Shader |
| 100–250 m | Zusammengefasste Gebäudemodelle |
| Ab 250 m | Skyline-Meshes und Impostors |

Diese Werte sind Startpunkte und müssen anhand von Kamera, Engine und Zielhardware profiliert werden.

---

## 14. Prioritäten für die nächste Entwicklungsphase

Ich würde die Verbesserungen in folgender Reihenfolge umsetzen.

| Priorität | Aufgabe | Visueller Einfluss |
|---|---|---|
| P0 | Lighting und Shadow Mapping überarbeiten | Sehr hoch |
| P0 | Ambient Occlusion und Contact Shadows | Sehr hoch |
| P0 | PANTHEON Master Shader | Sehr hoch |
| P0 | Materialsystem vereinheitlichen | Sehr hoch |
| P1 | Fahrzeugmodelle überarbeiten | Sehr hoch |
| P1 | Architektur und geometrische Tiefe | Hoch |
| P1 | NPCs und Straßenverkehr | Sehr hoch |
| P1 | Environmental Storytelling | Sehr hoch |
| P1 | Straßen und Gehwege überarbeiten | Hoch |
| P1 | Wasser-Shader | Hoch |
| P2 | Vegetation und Windanimation | Hoch |
| P2 | Vertikale Spielbereiche | Hoch |
| P2 | Zerstörbare Umgebung | Hoch |
| P2 | Atmosphärische Partikeleffekte | Mittel |
| P3 | Kleine Materialdetails | Mittel |
| P3 | Zusätzliche Assetvarianten | Mittel |

Meine aktuelle Bewertung anhand der Screenshots

| Kategorie | Aktuell | Ziel |
|---|---|---|
| Farbpalette | 9/10 | 10/10 |
| Himmel | 9/10 | 10/10 |
| Beleuchtung | 7/10 | 9/10 |
| Schatten | 5/10 | 9/10 |
| Materialien | 5/10 | 9/10 |
| Architektur | 6/10 | 9/10 |
| Vegetation | 7/10 | 9/10 |
| Fahrzeuge | 4/10 | 9/10 |
| Detailgrad | 5/10 | 9/10 |
| Visuelle Lebendigkeit | 3/10 | 10/10 |
| Wiedererkennungswert | 6/10 | 10/10 |
| Superhelden-Atmosphäre | 4/10 | 10/10 |

Meine klare Empfehlung für PANTHEON: Die Farbgebung, die malerischen Wolken, die warmen Lichtverhältnisse und die türkisfarbene Infrastruktur unbedingt beibehalten. Das ist bereits eine sehr gute Grundlage für unsere visuelle Identität.

Als Nächstes würde ich eine einzelne Straße und einen Abschnitt der Uferpromenade als vollständig ausgearbeiteten Environment Vertical Slice fertigstellen. Dort entwickeln wir alle Materialien, Shader, NPC-Interaktionen, Zerstörungseffekte und Beleuchtungssysteme bis zur angestrebten finalen Qualität. Anschließend übertragen wir diesen Qualitätsstandard auf die gesamte Stadt.
