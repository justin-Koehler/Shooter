# PANTHEON – FRACTURE

<!-- Justin, 01.01.2027, 11:08 (Berlin). Wortlaut, nicht ändern; nur Überschriften, Tabellen und Listen sind für Markdown gesetzt. -->

Mission 01 – FIRST RESPONSE

„Ein ganz gewöhnlicher Morgen“

Ich habe mir dein aktuelles GitHub-Repository Shooter, die Missionslogik, die Rettungsmechaniken und das ältere Szenenbuch angesehen. Die folgende Fassung baut auf der tatsächlich implementierten Mission mit Daniel auf der Fulton Avenue auf.

Mein wichtigster Ansatz für diese Mission ist, dass der Spieler Brooklyn und Jonas bereits liebt, bevor überhaupt etwas Übernatürliches passiert.

Der spätere Untergang der Stadt soll sich persönlich anfühlen.

Alles nachfolgende ist als detaillierte Produktionsvorgabe für Claude gedacht. Bestehende Mechaniken werden berücksichtigt. Materialien, zusätzliche Inszenierungen, Animationen und Regiedetails sind meine neuen Gestaltungsvorschläge.

⸻

## 1. Missionsübersicht

| Eigenschaft | Festlegung |
|---|---|
| Missions-ID | first |
| Titel | First Response |
| Kapitel | Akt I – Der Zusammenbruch |
| Datum | 17. Oktober 2034 |
| Uhrzeit | 08:34–08:42 Uhr |
| Schauplatz | Brooklyn |
| Spielercharakter | Jonas Keller – Funke |
| Startpunkt | Station 9 |
| Einsatzort | Fulton Avenue |
| Zieldauer | 8:15 Minuten |
| Mit Erkundung | 10–14 Minuten |
| Wetter | Klarer Herbstmorgen nach nächtlichem Regen |
| Emotionaler Einstieg | Geborgenheit, Humor, Vertrautheit |
| Emotionaler Höhepunkt | Rettung Daniels |
| Emotionales Ende | Zufriedenheit, anschließend unterschwellige Unruhe |
| Gegner | Keine |
| Verfügbare Ausrüstung | Feuerwehraxt und Rettungsausrüstung |
| Nächste Mission | Seven Seconds |

Die erste Mission hat sechs zentrale Aufgaben.

* Jonas als liebenswerten Menschen etablieren.
* Station 9 als emotionales Zuhause aufbauen.
* Brooklyn als funktionierende Gesellschaft zeigen.
* Die grundlegende Steuerung organisch vermitteln.
* Das zweimalige Klopfen als spätere emotionale Schlüsselmechanik etablieren.
* Den Spieler für einen kurzen Moment glauben lassen, dass alles gut wird.

Dramaturgischer Ablauf

| Spielzeit | Abschnitt | Gefühl |
|---|---|---|
| 00:00–00:25 | Ein gewöhnlicher Morgen | Vertrautheit |
| 00:25–01:45 | Station 9 | Zugehörigkeit |
| 01:45–03:00 | Brooklyn erwacht | Neugier |
| 03:00–03:30 | Der Unfall | Anspannung |
| 03:30–04:30 | Feuer eindämmen | Konzentration |
| 04:30–05:30 | Zugang schaffen | Körperliche Anstrengung |
| 05:30–06:30 | Zweimal klopfen | Vertrauen |
| 06:30–07:30 | Daniel retten | Menschlichkeit |
| 07:30–08:15 | Die Ruhe davor | Erleichterung |
| 08:15 | Übergang zu Seven Seconds | Unbehagen |

Die Zeitangaben sind Regieziele. Der Spieler darf schneller oder langsamer sein. Ereignisse werden über Missionszustände und räumliche Trigger gesteuert.

⸻

## 2. ART DIRECTION – Die visuelle Identität

### 2.1 Grundästhetik

Die visuelle Qualität soll sich an der handgemalten Materialwirkung von Arcane, der grafischen Expressivität von Spider-Verse und der klaren Formensprache von Overwatch orientieren, dabei aber eine eigenständige PANTHEON-Bildsprache entwickeln.

Technische Grundlage:

* Stylized Physically Based Rendering
* Painterly Texture Mapping
* Hand-painted Albedo
* Controlled Specular Highlights
* Stylized Global Illumination
* Directional Brushstroke Textures
* Selective Edge Highlighting
* Material Separation
* Atmospheric Perspective
* Art-directed Color Grading
* Screen Space Contact Shadows
* Localized Volumetric Lighting

Jeder Screenshot soll eine klare Bildkomposition besitzen. Auch wenn der Spieler stehen bleibt und eine gewöhnliche Wand betrachtet, muss er dort nachvollziehbare Materialität, Nutzung und Geschichte erkennen können.

### 2.2 Farbpalette

| Farbe | Hex | Verwendung |
|---|---|---|
| Sonnenhonig | #FFC477 | Direktes Morgenlicht |
| Warmes Elfenbein | #F3DFBB | Helle Innenflächen |
| Feuerwehrrot | #B83B32 | Fahrzeuge und Ausrüstung |
| Verwittertes Rot | #88443A | Backstein |
| Petrol | #286466 | Hochbahn und Stahl |
| Tiefes Marineblau | #233346 | Uniformen |
| Schattenblau | #43566D | Indirektes Licht |
| Graphit | #252B35 | Gummi und Metall |
| Mango-Orange | #FF982B | Jonas und FIZZ! |
| HELIOS-Weiß | #E5F0ED | Konzerntechnologie |
| HELIOS-Cyan | #5CCFD0 | Displays und Werbung |

Vor dem Riss dominieren natürliche, warme Farben.

Violett und intensive Magentatöne bleiben für spätere Dimensionsphänomene reserviert. Dadurch erhält der Riss eine wesentlich stärkere visuelle Wirkung.

### 2.3 Materialbibliothek

Die folgenden Werte sind Ausgangswerte für die Abstimmung in der bestehenden Three.js-Renderpipeline.

| Material | Roughness | Metalness | Besonderheiten |
|---|---|---|---|
| Backstein | 0,85 | 0,00 | Unregelmäßige Fugen, Farbvariation |
| Lackierter Stahl | 0,38 | 0,05 | Abplatzungen an Kontaktflächen |
| Freiliegender Stahl | 0,32 | 0,90 | Gebürstete Reflexion |
| Feuerwehrjacke | 0,82 | 0,00 | Gewebestruktur, Falten |
| Lederschuhe | 0,55 | 0,00 | Polierte Knickstellen |
| Gummi | 0,76 | 0,00 | Feine Abriebspuren |
| Keramiktasse | 0,23 | 0,00 | Gebrochene Glasur |
| Getränkedose | 0,28 | 0,15 | Bedruckter Lack, blanke Kanten |
| Nasser Asphalt | 0,27 | 0,00 | Lokale Spiegelungen |
| Trockener Asphalt | 0,88 | 0,00 | Körnung und Flickstellen |
| Gebrauchtes Holz | 0,69 | 0,00 | Sichtbare Faserrichtung |
| Fahrzeugscheibe | 0,10 | 0,00 | Fresnel-Reflexion, Verschmutzung |

Verbindliche Materialregeln

Jedes wichtige Objekt erhält mindestens:

1. Base Color Map für die Grundfarbgebung.
2. Normal Map für Oberflächendetails.
3. Roughness Map für unterschiedliche Lichtreaktionen.
4. Ambient Occlusion für Kontaktbereiche.
5. Wear Mask für tatsächlich beanspruchte Stellen.
6. Painterly Detail Layer für die gemeinsame Bildsprache.

Für Metallobjekte zusätzlich eine differenzierte Metalness-Maske.

Beschädigungen müssen logisch entstehen. Ein Türgriff ist dort blank, wo Menschen ihn anfassen. Der Boden besitzt Laufspuren an häufig benutzten Wegen. Die Wand hinter einer geöffneten Tür besitzt Stoßstellen auf Höhe der Türklinke.

⸻

## 3. STATION 9 – Umgebungsdesign

Station 9 muss der Ort werden, an den der Spieler später freiwillig zurückkehrt.

Sie ist alt, etwas chaotisch, liebevoll gepflegt und voller persönlicher Erinnerungen.

### 3.1 Außenfassade

Architektonisch eine historische New Yorker Feuerwache, die über mehrere Jahrzehnte modernisiert wurde.

Hauptmerkmale

* Zweigeschossiges Backsteingebäude.
* Große, leicht zurückgesetzte Garagentore.
* Natursteinsockel.
* Abgenutzte rote Stahlrahmen.
* Große metallene Neun über der Garage.
* Alte Stationsbeschriftung mit einzelnen ausgetauschten Buchstaben.
* Außenliegende Stromleitungen.
* Regenrinnen mit vereinzelten Rostspuren.
* Alte Klimaanlagen.
* Kleine Überwachungskamera.
* Schwarze Feuerleiter.
* Mannschaftsflagge.
* Blumen in improvisierten Behältern.
* Fahrräder an einer Seitenwand.

Geometrie

Die Fassade darf nicht aus einem einzigen texturierten Rechteck bestehen.

Erforderlich sind:

* Mehrstufige Fensterlaibungen.
* Hervorstehende Fensterbänke.
* Modellierte Türrahmen.
* Separate Sockelgeometrie.
* Gesimse und Dachüberstände.
* Bevels an sichtbaren Kanten.
* Weighted Vertex Normals.
* Unterschiedliche Tiefenebenen der Backsteinfassade.
* Kleine Decals für Reparaturen und historische Beschriftungen.

Die Zahl 9 soll aus der Entfernung auch ohne Missionsmarker erkennbar sein.

### 3.2 Innenraum

Die Wache besteht aus mehreren visuell unterscheidbaren Bereichen.

| Bereich | Atmosphäre | Licht |
|---|---|---|
| Gemeinschaftsraum | Warm, privat | Warmes Fensterlicht |
| Küche | Benutzt, gemütlich | Warmweiß |
| Fahrzeughalle | Groß, industriell | Direktes Sonnenlicht |
| Spindbereich | Persönlich, enger | Kühles Oberlicht |
| Einsatzplanung | Funktional | Neutrales Arbeitslicht |
| Werkbank | Improvisiert, mechanisch | Lokale Arbeitsleuchte |
| Ruiz’ Büro | Ruhig, geordnet | Gedämpftes Morgenlicht |

### 3.3 Environmental Storytelling

Jeder Bereich muss etwas über seine Bewohner erzählen.

Jonas’ persönliche Gegenstände

* Eine angeschlagene Tasse mit „JONAS“.
* FIZZ! Mango.
* Ein beschädigter Handschuh.
* Ein leicht schiefer Spindaufkleber.
* Mehrere Fotos der Mannschaft.
* Ein handgeschriebener Zettel mit einer Erinnerung an die Lampe seiner Nachbarin.
* Eine alte Feuerwehraxt mit erneuertem Griffband.
* Eine Kinderzeichnung von Jonas als übertrieben muskulösem Feuerwehrmann.

Mannschaftsbereich

* Eine halbvolle Pizzaschachtel.
* Unterschiedliche Tassen.
* Ein Kartenspiel.
* Ein ausgeblichenes Sofa.
* Eine Decke über der Rückenlehne.
* Ein offener Werkzeugkasten.
* Ein Whiteboard mit Dienstplan.
* Ein handgeschriebener Hinweis, dass Jonas das Garagentor in Ruhe lassen soll.
* Ein Fernseher mit dem Morgenprogramm.
* Eine Pflanze, die sichtbar zu selten gegossen wird.

Das Mannschaftsfoto ist ein besonders wichtiges Hero Prop. Es sollte später erneut verwendet werden, wenn Jonas bereits tot ist.

⸻

## 4. CHARAKTERREGIE UND NPC-BLOCKING

### 4.1 Jonas Keller – Funke

Emotionales Profil

Jonas ist der Mensch, den jeder im Viertel kennt. Er repariert Dinge, macht schlechte Witze und merkt sich die Probleme anderer Menschen.

Er soll noch keinen klassischen Superhelden darstellen.

Kleidung

* Dunkelblaue Feuerwehrhose.
* Schwere schwarze Einsatzstiefel.
* Gebrauchtes dunkelblaues Shirt.
* Einsatzjacke im Spind.
* Reflektierende gelbe und silberne Streifen.
* Karabiner und Ausrüstungsschlaufen.
* Abgenutzte Handschuhe.
* Persönlich markierte Feuerwehraxt.

Character Animation

Jonas trägt seinen Schwerpunkt leicht nach vorne.

Sein Movement basiert auf:

* Weight Transfer
* Anticipation
* Follow Through
* Secondary Motion
* Additive Upper Body Animation
* Procedural Foot IK
* Hand IK
* Motion Warping
* Aim Offset
* Look-at Constraints
* Inertial Blending

Beim normalen Gehen bewegen sich die Schultern leicht gegeneinander. Beim Beschleunigen senkt sich sein Oberkörper etwas ab. Beim abrupten Anhalten benötigt er einen kleinen Ausgleichsschritt.

Seine Ausrüstung besitzt eine leichte zeitliche Verzögerung gegenüber der Körperbewegung.

### 4.2 Captain Ruiz

Ruiz ist der emotionale Vater der Mannschaft.

Körpersprache

* Ruhiger, stabiler Stand.
* Wenige, präzise Bewegungen.
* Kontrollierte Blickwechsel.
* Leicht gesenktes Kinn.
* Hebt bei Jonas gelegentlich eine Augenbraue.
* Unterbricht Tätigkeiten nur, wenn es notwendig ist.

Während Jonas sich viel bewegt, besitzt Ruiz eine visuelle Ruhe.

### 4.3 Diaz

Diaz ist Jonas’ enger Kollege und sein Gegenpart für alltäglichen Humor.

* Lockerer Stand.
* Schnelle Reaktionen.
* Spricht häufig während einer Tätigkeit.
* Kennt Jonas’ Gewohnheiten.
* Nimmt später dessen Getränkedose mit.

### 4.4 Weitere Figuren

| Figur | Erste Position | Aufgabe |
|---|---|---|
| Ruiz | Fahrzeughalle | Einsatzleitung |
| Diaz | Gemeinschaftsraum | Humor, spätere Getränkerückgabe |
| Chen | Sitzbank bei den Spinden | Schuhe binden, Einsatzvorbereitung |
| Feuerwehrkollege | Später am Unfallwagen | Lastübergabe |
| Frau Alvarez | Gehweg vor der Wache | Beziehung zum Viertel |
| Daniel | Fahrersitz | Rettungsziel |
| Sanitäterin | Behandlungsstelle | Übernahme Daniels |
| Polizeikraft | Ende der Unfallstraße | Verkehr umleiten |
| Junge mit Kranich | Gehweg bei der Behandlungsstelle | Foreshadowing |
| Passanten | Mehrere Straßenabschnitte | Glaubwürdige Stadtreaktionen |

⸻

## 5. SZENE 01 – EIN GEWÖHNLICHER TAG

00:00–00:25

### Shot 01 – Der letzte Tropfen

00:00–00:04

Schwarzbild.

Noch bevor irgendetwas sichtbar wird, hören wir:

* Das mechanische Brummen einer Kaffeemaschine.
* Wasser, das durch eine Leitung läuft.
* Ein entferntes Autohupen.
* Das metallische Rattern der Hochbahn.
* Ein leicht rauschendes Radio.
* Gedämpftes Lachen aus einem anderen Raum.

Langsames Fade-in.

Extreme Close-up einer Kaffeemaschine.

Ein letzter Tropfen hängt unter dem Auslauf.

Er wächst langsam, löst sich und fällt in die Tasse darunter.

Die Tasse besitzt einen kleinen Sprung. Auf der Vorderseite steht in leicht abgeplatzter schwarzer Schrift:

JONAS

Kameratechnik

| Parameter | Zielwert |
|---|---|
| Virtuelle Brennweite | 85 mm |
| Kameraabstand | ca. 25 cm |
| Tiefenschärfe | Sehr gering |
| Fokuspunkt | Kaffeetropfen |
| Bewegung | Minimaler Dolly-in |
| Beleuchtung | Warmes seitliches Gegenlicht |

Das Licht bricht sich am Tropfen. Die Keramik besitzt eine leicht ungleichmäßige Glasur.

Im Hintergrund sind die Konturen eines Menschen erkennbar.

⸻

### Shot 02 – Jonas’ Frühstück

00:04–00:08

Eine Hand greift ins Bild und schiebt die Tasse zur Seite.

Eine orangefarbene FIZZ!-Dose wird ins Bild gestellt.

Jonas öffnet sie.

Der Aluminiumverschluss springt auf, kleine Kondensationstropfen laufen an der Dose herunter.

Diaz, außerhalb des Bildes

„Du weißt schon, dass wir Kaffee haben?“

Jonas

„Deswegen hab ich den ja weggestellt.“

Aus dem Hintergrund ein kurzes Lachen.

Animation

Der Daumen drückt gegen die Dosenlasche. Der Zeigefinger hebt sie an. Das Metall federt nach. Die Dose wird minimal zusammengedrückt.

Verwende Finger-Rigging und tatsächliche Kontaktpunkte für die Hand.

⸻

### Shot 03 – Zuhause

00:08–00:13

Die Kamera bewegt sich auf einer kurzen, kontrollierten Dolly-Fahrt durch den Gemeinschaftsraum.

Vordergrund, Mittelgrund und Hintergrund müssen getrennte Bildebenen bilden.

Vordergrund

* Unscharfe Jacke über einem Stuhl.
* Pizzaschachtel.
* Getränkedosen.

Mittelgrund

* Chen bindet seine Schuhe.
* Diaz nimmt ein Werkzeug vom Tisch.
* Jonas trinkt.

Hintergrund

* Mannschaftsfoto.
* Kinderzeichnungen.
* Fernseher.
* Sonnenlicht aus der Fahrzeughalle.

Im Fernsehen läuft eine HELIOS-Werbung.

„Heute beginnt die nächste Generation unserer Energieversorgung.“

Keiner der Feuerwehrleute schenkt der Werbung Aufmerksamkeit.

HELIOS wirkt modern, vertrauenswürdig und beinahe alltäglich.

⸻

### Shot 04 – War schon so

00:13–00:18

Jonas steht am Garagentor.

Eine dünne Metallabdeckung ist leicht verbogen.

Er versucht, sie mit dem Fuß wieder an ihren Platz zu drücken.

Ein metallisches Knacken.

Ruiz bleibt stehen.

Er betrachtet zuerst das Garagentor, dann Jonas’ Fuß und schließlich Jonas.

Ruiz

„Jonas.“

Jonas zieht den Fuß langsam zurück.

Jonas

„War schon so.“

Ruiz atmet durch die Nase aus und geht weiter.

Das Tor bleibt leicht schief.

Dieses Detail muss später im freien Spiel weiterhin sichtbar sein.

⸻

### Shot 05 – Einsatz

00:18–00:25

Ein Einsatzsignal durchbricht die Raumkulisse.

Innerhalb einer Sekunde verändert sich die gesamte Körpersprache der Mannschaft.

* Diaz stellt seine Tasse ab.
* Chen zieht seine Schnürsenkel fest.
* Ruiz greift zum Funkgerät.
* Ein Kollege öffnet die Fahrzeugtür.
* Jonas stellt seine FIZZ!-Dose ab.
* Das Garagentor beginnt sich zu bewegen.
* Warnleuchten reflektieren auf dem Hallenboden.

Die Bewegungen starten leicht zeitversetzt.

Die Kamera fährt an Jonas’ Schulter vorbei und geht nahtlos in die reguläre Spielerperspektive über.

Kein Schwarzbild. Kein Ladebildschirm.

Einblendung:

BROOKLYN
17. OKTOBER 2034 · 08:34
FIRST RESPONSE

⸻

## 6. SZENE 02 – MACH DICH EINSATZBEREIT

00:25–01:45

Der Spieler erhält die Kontrolle.

Bestehende Weltkoordinaten

Diese Positionen stammen aus der aktuellen Missionsimplementierung und sollten beim Ausbau der Umgebung erhalten oder gemeinsam mit allen abhängigen Triggern angepasst werden.

| Objekt | X | Z |
|---|---|---|
| Spielerstart | 40,5 | 34 |
| Jonas’ Spind | 32,9 | 49 |
| Kaffeemaschine | 54,2 | 48,2 |
| FIZZ!-Dose | 54,3 | 46,8 |
| Mannschaftsfoto | 54,3 | 52,9 |
| Einsatzkarte | 45,25 | 61,3 |
| Diaz | 44,5 | 50,5 |

Erstes Missionsziel

Mach dich einsatzbereit.

Ein kleines kontextuelles Interaktionssymbol erscheint am Spind.

Ein Lichtreflex auf der Metallkante unterstützt die Blickführung.

Keine große leuchtende Säule.

### 6.1 Optionale Interaktionen

Kaffeemaschine

Jonas hebt die Tasse an und nimmt einen Schluck.

Seine Hand hält kurz inne.

Jonas

„Kalt. Schon wieder vergessen.“

Er stellt die Tasse zurück.

FIZZ!-Dose

Jonas hebt die Dose an und schüttelt sie leicht.

Jonas

„Noch halb voll. Diaz darf die nicht sehen.“

Mannschaftsfoto

Die Kamera nähert sich dem Foto durch eine kurze Inspect-Animation.

Auf dem Bild stehen alle Mitglieder vor Engine 9.

Chen hat die Augen geschlossen.

Jonas

„Chen hat geblinzelt. Chen blinzelt immer.“

Das Foto erhält eine wesentlich höhere Texturauflösung als gewöhnliche Dekoration.

Gespräch mit Diaz

Diaz

„Hast du dem Captain das mit dem Tor gesagt?“

Jonas

„Das war schon so, als ich angekommen bin.“

Diaz

„Du warst dabei, als wir es eingebaut haben.“

Dieser letzte Satz ist eine neue Dialogergänzung.

Einsatzkarte

Eine große physische Karte Brooklyns mit:

* Fulton Avenue.
* Water Street.
* Orange Street.
* Station 9.
* Hochbahn.
* Markierten Hydranten.
* Handschriftlichen Notizen.
* Kleinen Magneten.
* Verschiedenen Einsatzgebieten.

Jonas

„Fulton, Water Street, Orange. Jede Woche dieselben drei Ecken.“

⸻

### 6.2 Dynamische Reaktionen

Wenn der Spieler trödelt, reagiert die Mannschaft.

| Zeit seit Kontrollübernahme | Ereignis |
|---|---|
| 0–12 Sekunden | Normale Einsatzvorbereitung |
| Nach 12 Sekunden | „Keller, kommst du?“ |
| Nach 35 Sekunden | „Wir lassen dich hier, wenn du noch frühstücken willst.“ |
| Danach | Keine weiteren wiederholten Zurufe |

Vorbeigehen an einem Kollegen löst einen kurzen Gruß aus.

Jonas hebt die Hand. Der Kollege nickt oder erwidert die Geste.

Technisch über einen Additive Animation Layer auf Schulter, Arm und Hand, während der normale Locomotion Blend Tree weiterläuft.

⸻

### 6.3 Ausrüstung aufnehmen

Der Spieler drückt F am Spind.

Animationsablauf

| Zeitpunkt | Bewegung |
|---|---|
| 0,00–0,25 s | Hand bewegt sich zum Griff |
| 0,25–0,55 s | Spindtür öffnet sich |
| 0,55–1,10 s | Jonas greift nach der Jacke |
| 1,10–1,85 s | Jacke wird über die Schultern gezogen |
| 1,85–2,30 s | Verschluss wird geschlossen |
| 2,30–2,70 s | Handschuhe werden festgezogen |
| 2,70–3,20 s | Axt wird aufgenommen |
| 3,20–3,60 s | Ausrüstung setzt sich, Kontrolle vollständig zurück |

Die Kamera bleibt weitgehend beweglich.

Die Axt soll Gewicht vermitteln. Nach dem Aufnehmen sinkt sie minimal ab und wird anschließend stabilisiert.

Funkdialog

Ruiz

„Engine Nine. Fahrzeugbrand auf der Fulton Avenue. Fahrer noch im Fahrzeug. Keller, mit mir.“

Jonas

„Mein Kaffee hatte gerade die richtige Temperatur.“

Wenn der Spieler zuvor kalten Kaffee untersucht hat, sollte eine alternative Antwort verwendet werden.

Jonas

„Na gut. Der Kaffee war sowieso kalt.“

⸻

## 7. SZENE 03 – BROOKLYN ERWACHT

01:45–03:00

Das ist der erste große visuelle Höhepunkt.

Der Spieler verlässt die relativ dunkle Fahrzeughalle und tritt in die Morgensonne.

### 7.1 Lichtübergang

Beim Verlassen der Wache:

* Kurze, kontrollierte Belichtungsanpassung.
* Warme Lichtkante an Jonas’ Handschuhen.
* Reflexionen auf dem Asphalt.
* Staubpartikel im Sonnenlicht.
* Kühles indirektes Licht unter der Hochbahn.
* Leichter atmosphärischer Dunst zwischen den Häuserzeilen.

Die Belichtungsanpassung dauert ungefähr 0,4–0,8 Sekunden.

Der Himmel behält seine Zeichnung. Weiße Fassaden dürfen nicht vollständig ausbrennen.

### 7.2 Bildkomposition

Die erste Ansicht der Stadt besitzt drei Tiefenebenen.

Vordergrund, 0–15 Meter

* Engine 9.
* Fahrradständer.
* Hydrant.
* Zeitung auf dem Gehweg.
* Kleine Pfützen.
* Fußgänger.
* Lieferkisten.
* Schatten des Garagentors.

Mittelgrund, 15–60 Meter

* Geschäfte.
* Hochbahn.
* Fahrzeuge.
* Ampeln.
* Straßenmusiker.
* Kreuzung.
* Aufsteigender Rauch.

Hintergrund, ab 60 Metern

* Weitere Gebäudefassaden.
* Wassertürme.
* Dachaufbauten.
* Manhattan-Silhouette.
* HELIOS-Tower.
* Kräne.
* Entfernte Züge.
* Atmosphärische Farbabstufungen.

Durch Parallax, Occlusion, Layered Skylines und Atmospheric Perspective soll die kleine spielbare Map wesentlich größer wirken.

⸻

### 7.3 Ereignisse entlang des Weges

Die Ereignisse werden räumlich ausgelöst, damit sie auch bei unterschiedlichem Spieltempo funktionieren.

| Position X/Z | Ereignis |
|---|---|
| 27,8 / 27,2 | Zwei Bauarbeiter am Stromkasten |
| 18 / 32 | Frau Alvarez |
| 14,2 / 36,6 | Hund am Imbiss |
| 17 / 26 | Hochbahn und Bahnsteig |
| 12,6 / 22,4 | Schulkinder |
| 6,4 / 26 | Lieferfahrzeug |
| 7 / 18 | Eintritt in den Einsatzbereich |
| 2,4 / 10 | Brennendes Fahrzeug |

Ereignis A – Engine 9

Engine 9 fährt aus der Garage.

Die Vorderachse lenkt sichtbar ein. Das Fahrzeug federt beim Übergang von der Hallenfläche zur Straße leicht nach.

Ein Kollege blickt aus dem Seitenfenster.

Die Einsatzbeleuchtung erzeugt wechselnde Reflexionen auf:

* Fenstern.
* Fahrzeugen.
* Pfützen.
* Verkehrsschildern.
* Backsteinwänden.

Verwende dafür instanzierte Emissive-Materialien und wenige lokal begrenzte dynamische Lichter.

Ereignis B – Die Fahrradfahrerin

Eine Fahrradfahrerin nähert sich einem Lieferwagen.

Der Fahrer öffnet eine Tür.

Die Fahrradfahrerin weicht aus, klingelt und blickt zurück.

Fahrradfahrerin

„Spiegel! Dafür sind die da!“

Sie fährt anschließend weiter.

Die Bewegung benötigt:

* Sichtbare Pedalrotation.
* Korrekte Radrotation.
* Oberkörperneigung in Kurven.
* Verzögerten Schulterblick.
* Anpassung der Geschwindigkeit an den Verkehr.

Ereignis C – Frau Alvarez

Frau Alvarez steht vor ihrem Hauseingang.

Sie trägt eine lilafarbene Strickjacke und hält einen Holzstock.

Als Jonas näher kommt, erkennt sie ihn.

Sie richtet ihren Oberkörper auf und hebt die freie Hand.

Frau Alvarez

„Jonas! Meine Lampe ist immer noch kaputt!“

Jonas dreht beim Vorbeilaufen kurz den Kopf.

Jonas

„Freitag! Diesmal wirklich!“

Frau Alvarez

„Das hast du letzten Freitag auch gesagt!“

Die letzte Zeile ist eine Ergänzung.

Dieser scheinbar unwichtige Moment erhält später eine enorme emotionale Bedeutung.

Nach Jonas’ Tod könnte der Spieler zu ihrer Wohnung zurückkehren und die Lampe selbst reparieren.

Ereignis D – Hochbahn

Ein Zug fährt über die Straße.

Während er das Sonnenlicht verdeckt, wandern schnelle, rhythmische Schatten über:

* Jonas’ Hände.
* Gehweg.
* Fahrzeuge.
* Gebäudefassaden.

Die Stahlkonstruktion besitzt:

* Große genietete Träger.
* Petrolfarbenen Schutzlack.
* Rost an Wasserabläufen.
* Verschmutzte Unterseiten.
* Kabelkanäle.
* Wartungsstege.
* Nummerierte Stützen.
* Alte Werbeschilder.

Der Zug erzeugt eine kurze akustische Überdeckung der Straßenkulisse.

Später, während der sieben Sekunden, wird genau diese Bewegung plötzlich eingefroren.

Ereignis E – Die zwei Seiten der Stadt

Unter der Hochbahn arbeitet ein Techniker an einem defekten Stromkasten.

Direkt darüber wirbt ein makelloser HELIOS-Bildschirm für unbegrenzte Energie.

Bauarbeiter 1

„Schon wieder dieselbe Leitung.“

Bauarbeiter 2

„Die da oben haben doch seit gestern Strom.“

Der erste Arbeiter blickt kurz zum HELIOS-Bildschirm.

Dieser Moment führt den gesellschaftlichen Konflikt mit der Ebbe früh und subtil ein.

⸻

## 8. SZENE 04 – DER UNFALL

03:00–03:30

Der Spieler erreicht die Fulton Avenue.

Die Musik tritt zurück.

Das Geräusch von Feuer, Funkgeräten, Metall und Menschen übernimmt die Szene.

### 8.1 Unfallkomposition

Im Zentrum steht ein beschädigter Personenwagen mit eingedrücktem Vorderbereich.

Daneben ein Lieferfahrzeug mit beschädigter Ladung.

Der Unfall hat bereits stattgefunden.

Visuelle Details

* Verformte Motorhaube.
* Beschädigte Stoßstange.
* Gebrochener Scheinwerfer.
* Gesplitterte Windschutzscheibe.
* Ausgelöster Airbag.
* Eingedrückte Fahrertür.
* Verrutschte Kisten.
* Scheibenfragmente.
* Reifenspuren.
* Dampf.
* Dunkler Rauch.
* Kleine Bodenbrände.
* Ein verlorener Schuh.
* Persönliche Gegenstände im Fahrzeug.

Die Unfallstelle soll auf einen Blick verständlich sein.

Der Spieler erkennt sofort drei Dinge:

1. Das Feuer.
2. Den eingeklemmten Menschen.
3. Den blockierten Zugang.

### 8.2 Rollenverteilung

| Figur | Verhalten |
|---|---|
| Daniel | Eingeklemmt, desorientiert, bei Bewusstsein |
| Feuerwehrkollege | Prüft die blockierte Fahrertür |
| Ruiz | Koordiniert den Einsatz |
| Polizeikraft | Hält Fahrzeuge zurück |
| Sanitäterin | Bereitet die Behandlungsstelle vor |
| Passant A | Filmt kurz mit dem Handy |
| Passant B | Versucht, andere zurückzuhalten |
| Passant C | Schaut besorgt zum Fahrzeug |
| Lieferfahrer | Sitzt geschockt am Bordstein |

Daniel hebt hinter der Scheibe eine Hand.

Seine Handfläche hinterlässt eine Spur auf dem verschmutzten Glas.

Daniel

„Hallo? Können Sie mich hören?“

Jonas

„Ja. Ich bin da. Bleib bei mir.“

Die Kamera bleibt beim Spieler. Daniels Stimme und Bewegung übernehmen die Aufmerksamkeitsführung.

⸻

## 9. FEUER, RAUCH UND PARTIKELEFFEKTE

Das Feuer muss eines der hochwertigsten visuellen Effekte der ersten Mission werden.

### 9.1 Feueraufbau

Das Feuer besteht aus mehreren getrennten VFX-Layern.

| Layer | Funktion |
|---|---|
| Flame Core | Heller, dichter Flammenkern |
| Flame Body | Große stilisierte Flammenformen |
| Flame Edges | Ausfransende Flammenspitzen |
| Embers | Kleine aufsteigende Glutpartikel |
| Heat Distortion | Lokale Luftverzerrung |
| Smoke Plume | Aufsteigende Rauchsäule |
| Ground Smoke | Bodennaher Rauch |
| Light Flicker | Dynamische Lichtreaktion |
| Scorch Decals | Bleibende Brandspuren |

Shadertechnik

* Animated Flipbook Textures.
* Flow Maps.
* Directional Noise.
* Smoothstep-basierte Maskierung.
* Depth Fade.
* Soft Particles.
* Emissive Color Ramps.
* Kontrolliertes Bloom.
* GPU-Instancing für Partikel.

Die Flammen sollen große, gut lesbare grafische Formen besitzen. Einzelne feine Flammenzungen liefern Bewegung an den Rändern.

Rauch benötigt Volumenwirkung, unterschiedliche Größen, Turbulenzen und sichtbare Lichtabsorption.

### 9.2 Reaktion auf die Umgebung

Das Feuer beeinflusst lokal:

* Licht auf Daniels Gesicht.
* Reflexionen auf der Motorhaube.
* Farbe des Asphalts.
* Jonas’ Handschuhe.
* Rauchfarbe.
* Schattenwurf.
* Bewegungen der Passanten.

Beim Löschen verändert sich das Material des Wagens schrittweise.

Trockener Lack wird nass. Ruß entsteht. Dampf verdeckt kurz Teile der Motorhaube. Wasser sammelt sich in kleinen Vertiefungen.

⸻

## 10. SZENE 05 – DER SPIELBARE RETTUNGSEINSATZ

03:30–05:30

Die bestehenden Mechaniken bleiben erhalten und erhalten hochwertigere audiovisuelle Rückmeldungen.

Die folgende Sequenz beschreibt ausschließlich die fiktiven Spielmechaniken.

### Phase A – Motorbrand

03:30–04:00

Der bestehende Hydrant befindet sich bei [7.6, 15.5].

Missionsziel:

Lösche den Motorbrand.

Der Spieler nimmt die vorhandene Löschausrüstung auf.

Beim Aktivieren:

* Jonas’ Hände schließen sich um das Strahlrohr.
* Die Leitung bewegt sich leicht.
* Die Arme reagieren auf den Druck.
* Der Wasserstrahl besitzt einen dichten Kern.
* Feiner Sprühnebel entsteht.
* Auftreffendes Wasser erzeugt Spritzer.
* Auf heißen Oberflächen entsteht Dampf.

Die bestehende Mechanik benötigt ungefähr sieben Sekunden direkten Trefferkontakt für das vollständige Löschen.

Visuelles Feedback

| Fortschritt | Effekt |
|---|---|
| 0–25 % | Große Flammen, dunkler Rauch |
| 25–50 % | Flammen ziehen sich zusammen |
| 50–75 % | Dampf steigt auf |
| 75–99 % | Einzelne Flammenzungen |
| 100 % | Glut, nasse Oberfläche, Restdampf |

Eine abstrakte Lebensleiste ist hierfür überflüssig.

⸻

### Phase B – Verbleibende Brandstellen

04:00–04:30

Die bestehende Sandkiste befindet sich bei [7.9, 4].

Drei kleine Brandstellen bleiben zurück.

Der Spieler nutzt die bereits vorhandenen Sandsackinteraktionen.

Jeder Sack besitzt:

* Sichtbare Stofffalten.
* Verformung beim Greifen.
* Gewichtsabhängige Armhaltung.
* Eine bewegte Füllung.
* Staubpartikel beim Aufprall.
* Einen bleibenden Materialwechsel am Boden.

Jede abgeschlossene Brandstelle verändert die Geräuschkulisse.

Das Feuer wird insgesamt leiser. Daniels Atmung wird deutlicher hörbar.

⸻

### Phase C – Zugang schaffen

04:30–04:55

Drei Kisten blockieren die Fahrertür.

Die aktuelle Missionslogik sieht folgende Positionen vor.

| Kiste | Start | Ablage |
|---|---|---|
| 1 | 4,3 / 9 | 8,3 / 8,4 |
| 2 | 4,9 / 10 | 8,4 / 9,6 |
| 3 | 4,4 / 11 | 8,3 / 10,8 |

Beim Aufnehmen einer Kiste:

* Senkt Jonas seine Knie.
* Verlagert das Gewicht nach vorne.
* Greift mit beiden Händen.
* Zieht die Last an den Körper.
* Richtet sich auf.
* Bewegt sich langsamer.

Diese Interaktionen sollen zusammenhängend wirken und keine unnötigen Wiederholungswege erzeugen.

Der Feuerwehrkollege versucht währenddessen weiterhin, die Tür zu bewegen.

Beim Entfernen der letzten Kiste erkennt er, dass sich die Tür nicht öffnen lässt.

Feuerwehrkollege

„Die sitzt komplett fest. Keller, die Axt!“

⸻

## 11. SZENE 06 – DIE AXT

04:55–05:30

Hier lernt der Spieler erstmals die physische Wirkung von Funkes späterer Nahkampfwaffe kennen.

Die vorhandene Mechanik erlaubt vier normale Treffer beziehungsweise entsprechend weniger schwere Treffer.

### 11.1 Animationsprinzip

Jeder Schlag besitzt fünf Animationsphasen.

1. Anticipation – Ausholen.
2. Acceleration – Beschleunigung.
3. Impact – Kontakt.
4. Follow Through – Nachbewegung.
5. Recovery – Rückkehr in die Ausgangshaltung.

Beispiel eines normalen Schlages

| Zeit | Bewegung |
|---|---|
| 0–120 ms | Hände wechseln den Griff |
| 120–300 ms | Schulter und Hüfte rotieren |
| 300–430 ms | Axt beschleunigt |
| 430 ms | Aufprall |
| 430–490 ms | Kurzer Impact Hold |
| 490–690 ms | Rückstoß |
| 690–900 ms | Erholung |

Die genauen Animationszeiten müssen auf die bestehende Angriffsgeschwindigkeit abgestimmt werden.

### 11.2 Progressive Beschädigung

Trefferschritt 1

* Lack platzt ab.
* Kleine Metallverformung.
* Dumpfer Schlag.
* Fahrzeug federt leicht.

Trefferschritt 2

* Sichtbare Einkerbung.
* Metall wird freigelegt.
* Glas rieselt herunter.
* Daniel zieht den Kopf zurück.

Trefferschritt 3

* Türrahmen verzieht sich.
* Spalt wird sichtbar.
* Metall knarzt.
* Der Feuerwehrkollege verändert seine Position.

Trefferschritt 4

* Tür löst sich.
* Scharnier gibt nach.
* Die Tür bewegt sich mit nachvollziehbarer Masse.
* Ein letztes metallisches Knacken.
* Der beschädigte Rahmen senkt sich.

Feuerwehrkollege

„Sie ist ab! Warte – der Rahmen kommt runter!“

Er greift zu und übernimmt das Gewicht.

Der Sound verändert sich schlagartig.

Das Geräusch von Feuer verschwindet zunehmend aus dem Vordergrund.

Jetzt stehen das Metall, die Atmung und Daniel im Mittelpunkt.

⸻

## 12. SZENE 07 – ZWEIMAL KLOPFEN

05:30–06:30

Das ist die wichtigste Szene der gesamten ersten Mission.

Sie bereitet Jonas’ Tod elf Missionen später vor.

Der Spieler soll die Bedeutung dieses Moments zunächst als gewöhnlichen Bestandteil der Zusammenarbeit verstehen.

### 12.1 Ausgangsposition

Der Feuerwehrkollege steht seitlich an der geöffneten Fahrertür. Beide Hände befinden sich am beschädigten Rahmen.

Seine Arme zittern leicht.

Daniel sitzt darunter.

Jonas steht vor der Fahrertür.

Blickführung

* Oben im Bild der beschädigte Rahmen.
* Seitlich die Hände des Kollegen.
* In der Bildmitte Daniel.
* Im unteren Bereich Jonas’ Hände.

Die Kamera darf sich leicht vorwärts bewegen. Die Blickrichtung bleibt in einem sinnvollen Bereich steuerbar.

### 12.2 Der Dialog

Feuerwehrkollege

„Ich halte den Rahmen. Geh drunter.“

Jonas greift zu.

Feuerwehrkollege

„Zweimal klopfen, dann lass ich los.“

Der Spieler übernimmt das Gewicht mit F.

Die Kamera sinkt leicht ab.

Die Arme spannen sich an.

Eine kleine Erschütterung vermittelt die Last.

Feuerwehrkollege

„Hast du ihn?“

Jetzt muss der Spieler selbst zweimal klopfen.

### 12.3 Erster Klopfer

Der Spieler drückt F.

Jonas hebt die Hand wenige Zentimeter vom Metall.

Die Knöchel treffen auf den Rahmen.

TOK.

Das Metall vibriert.

Der Kollege hält weiterhin fest.

Daniel schaut zu Jonas.

### 12.4 Zweiter Klopfer

Der Spieler drückt erneut F.

TOK.

Der Kollege löst seinen Griff.

Die Last verschiebt sich sichtbar.

Jonas stabilisiert sich.

Jonas

„Hab ihn.“

Das vorhandene Zeitfenster von drei Sekunden zwischen beiden Klopfzeichen bleibt erhalten.

Verpasst der Spieler das Zeitfenster, erinnert ihn der Kollege ruhig an das Signal.

Es gibt keinen Missionsabbruch.

⸻

### 12.5 Sounddesign des Klopfens

Das Klopfen wird ein wiederkehrendes akustisches Leitmotiv der gesamten Kampagne.

Es benötigt ein eigenes, wiederverwendbares Soundevent.

SFX_Narrative_DoubleKnock

Bestandteile:

* Trockener Kontakt zwischen Handschuh und Metall.
* Kurzer metallischer Resonanzkörper.
* Tiefer Körperschall.
* Leichtes Nachschwingen.
* Unterschiedliche Anschlagsstärken beider Klopfer.

Während der beiden Kontakte wird die Umgebung über Sidechain Ducking kurz um etwa 3–5 dB abgesenkt.

Keine dramatische Musik.

Keine Zeitlupe.

Keine emotionale Erklärung.

In Mission 12 soll Elias dieselbe akustische Signatur erneut verwenden.

Dann wird der Spieler die Bedeutung sofort verstehen.

⸻

## 13. SZENE 08 – EIN MENSCH

06:30–07:30

Der Spieler hält F, um Daniel aus dem Fahrzeug zu ziehen.

Die vorhandene Halteinteraktion dauert ungefähr 1,6 Sekunden.

Bewegungsablauf

| Zeitpunkt | Animation |
|---|---|
| 0,00–0,30 s | Jonas stellt Kontakt zu Daniel her |
| 0,30–0,60 s | Daniel löst seine Hände |
| 0,60–0,95 s | Oberkörper bewegt sich zur Tür |
| 0,95–1,25 s | Beine folgen |
| 1,25–1,60 s | Daniel übernimmt einen Teil seines Gewichts |
| Anschließend | Übergang zum gestützten Gehen |

Die Animation benötigt ein Paired Animation System mit synchronisierten Kontaktpunkten.

Daniel darf nicht sichtbar an Jonas vorbeigleiten.

### 13.1 Gestütztes Gehen

Daniel befindet sich seitlich an Jonas’ Körper.

* Ein Arm liegt über Jonas’ Schulter.
* Der Oberkörper hängt leicht nach vorn.
* Die Knie geben unregelmäßig nach.
* Jonas passt seine Schrittlänge an.
* Die Köpfe befinden sich auf unterschiedlichen Höhen.
* Der Spieler kontrolliert weiterhin die Laufrichtung.

Die vorhandene Geschwindigkeitsvariation von ungefähr 40–58 Prozent der normalen Bewegung passt dazu.

Die Behandlungsstelle befindet sich bei [23, 30].

### 13.2 Gespräch

Während der Spieler Daniel begleitet:

Jonas

„Hey. Wie heißt du?“

Daniel

„Daniel.“

Jonas

„Okay, Daniel. Ich bin Jonas. Wir gehen jetzt einfach da rüber.“

Ein paar Schritte.

Daniel schaut zurück zum Fahrzeug.

Daniel

„Mein Wagen …“

Kurze Pause.

Jonas

„Der sieht ehrlich gesagt ziemlich beschissen aus.“

Daniel lacht unwillkürlich.

Dann verzieht er das Gesicht.

Daniel

„Au … bring mich nicht zum Lachen.“

Jonas lächelt leicht.

Dieser Moment zeigt, dass Jonas selbst unter Druck versucht, anderen Menschen ihre Angst zu nehmen.

### 13.3 Übergabe

Die Sanitäterin tritt auf beide zu.

Sie stellt zunächst Blickkontakt mit Daniel her.

Dann übernimmt sie einen Teil seines Gewichts.

Daniel setzt sich.

Seine Hand bleibt kurz auf Jonas’ Unterarm liegen.

Daniel

„Danke, Jonas.“

Jonas

„Gern. Aber das nächste Mal nimmst du die Bahn.“

Daniel lächelt erschöpft.

Die beiden letzten Sätze sind neue Dialogvorschläge.

Daniel wird als persistenter Weltcharakter gespeichert.

Spätere Konsequenzen

* Daniel kann Jonas später wiedererkennen.
* Er kann in der Stadt erneut auftauchen.
* Er erinnert sich an die Rettung.
* Seine Angehörigen können auf Jonas reagieren.
* Nach Jonas’ Tod kann er Teil einer Gedenkszene werden.

Damit erhält selbst die erste Rettung langfristige Bedeutung.

⸻

## 14. SZENE 09 – DIE RUHE VOR DEM RISS

07:30–08:15

Die unmittelbare Gefahr ist vorbei.

Zum ersten Mal seit dem Einsatzsignal darf der Spieler einfach nur stehen.

### 14.1 Veränderungen der Welt

* Die Feuerwehr räumt Ausrüstung zusammen.
* Der Rauch ist dünner geworden.
* Die Sanitäterin versorgt Daniel.
* Eine Polizeikraft gibt eine Fahrspur frei.
* Passanten gehen wieder ihren Tätigkeiten nach.
* Ein Hund schnuppert an einer Pfütze.
* Die Fahrradfahrerin fährt in der Ferne weiter.
* Der Straßenmusiker setzt wieder ein.
* Wasser tropft von der Motorhaube.
* Eine Taube landet auf einem Verkehrsschild.
* Engine 9 läuft im Leerlauf.

Die Lichtstimmung ist wieder warm.

Dialog

Sanitäterin

„Wir haben ihn, Keller. Er atmet ruhig.“

Diaz

„Du hast was auf dem Wagen vergessen.“

Bei [27, 31] liegt Jonas’ Getränkedose.

Diaz hat sie mitgenommen.

Jonas nimmt sie entgegen.

Jonas

„Du rettest mir den Morgen.“

Damit schließt sich der kleine Handlungsbogen aus der Anfangsszene.

⸻

### 14.2 Zwei wichtige visuelle Vorbereitungen

Der rote Papierkranich

Ein kleiner Junge steht neben einer erwachsenen Begleitperson.

In seiner Hand hält er einen roten Papierkranich.

Er lässt ihn durch die Luft fliegen und fängt ihn wieder auf.

Das Papier besitzt:

* Sichtbare Faltkanten.
* Leicht gebrochene rote Farbflächen.
* Dünne, helle Papierkanten.
* Eine kleine handgezeichnete Markierung.

Keine auffällige magische Beleuchtung.

Keine Kamerafahrt darauf.

Es ist ein Detail, dessen Bedeutung erst mit Ori vollständig verständlich wird.

Das Graffiti

An einer Backsteinwand befindet sich eine verspielte Zeichnung.

* Übertriebene Formen.
* Kräftige Kreidefarben.
* Kleine gezeichnete Augen.
* Ein unvollständiger Stern.
* Eine kleine Krone.
* Sichtbare Fingerwischspuren.

Die Zeichnung trägt bereits die Formsprache von Marisol.

Bei genauer Betrachtung kann durch vorbeiziehendes Licht kurz der Eindruck entstehen, dass sich die Augen bewegen.

Vor dem Riss bleibt dieser Effekt optisch erklärbar.

⸻

## 15. DER LETZTE NORMALE MOMENT

07:55–08:15

Ein großer digitaler Stadtbildschirm wechselt zur HELIOS-Liveübertragung.

Das Bild ist außergewöhnlich sauber und hell.

Weiße Architektur, Cyan-Akzente, ruhige Kamerabewegungen.

Die Moderatorin Reyes erscheint.

Reyes

„Heute Morgen präsentiert HELIOS nach eigenen Angaben den größten technologischen Durchbruch der Menschheitsgeschichte.“

Ruiz steht neben Jonas.

Er schaut zum Bildschirm.

Ruiz

„Unbegrenzte Energie.“

Er nimmt einen Schluck Kaffee.

Ruiz

„Meine Stromrechnung wird trotzdem steigen.“

Jonas grinst.

Auf dem Bildschirm erscheint die Uhrzeit.

08:41

Ein Zug fährt in die Bildkomposition.

Der Junge hebt den Papierkranich.

Daniel sitzt bei der Sanitäterin.

Diaz verstaut Ausrüstung.

Frau Alvarez läuft im Hintergrund weiter.

Die Stadt lebt.

Reyes

„Es ist 08:41 Uhr. Wir schalten jetzt live zum HELIOS-Tower.“

Das Radio beginnt minimal zu rauschen.

Ein tiefer Ton entsteht unterhalb der normalen Stadtgeräusche.

Jonas senkt langsam die Dose.

Er schaut sich um.

Jonas

„Captain?“

Kurze Pause.

Jonas

„Hörst du das?“

Ruiz schaut zu ihm.

Jonas

„Ich hör gar nichts.“

Die Uhr wechselt auf 08:42.

Der Ton bricht ab.

⸻

## MISSION 02 – SEVEN SECONDS

Der Übergang erfolgt unmittelbar und ohne Menü.

Technisch enthält die bestehende Mission first bereits Teile dieses Übergangs. Diese Zustandsübergabe sollte erhalten bleiben, damit keine Ereignisse doppelt ausgelöst werden.

⸻

## 16. AUDIO-DESIGN DER GESAMTEN MISSION

Die Stadt benötigt ein mehrschichtiges räumliches Audiosystem.

| Audio-Layer | Inhalt |
|---|---|
| Global Ambience | Entfernte Stadt, Wind, Verkehr |
| District Ambience | Hochbahn, Geschäfte, Stimmen |
| Local Emitters | Klimaanlagen, Hydranten, Maschinen |
| Character Foley | Kleidung, Schritte, Ausrüstung |
| Interaction Foley | Türen, Spinde, Dosen, Werkzeuge |
| Dynamic Events | Sirenen, Feuer, Glas, Fahrzeuge |
| Dialogue | Räumliche NPC-Stimmen und Funk |
| Narrative Motifs | Klopfen, FIZZ!, Kranichpapier |
| Music | Dezente emotionale Untermalung |

Musikregie

Station 9

Warme, sparsame Instrumentierung mit akustischen Elementen und einem kleinen, eigenen Jonas-Motiv.

Straße

Leichter Rhythmus, der mit den Bewegungen der Stadt harmoniert.

Unfall

Reduzierte tiefe Streicher und dezente perkussive Spannung.

Zweimal klopfen

Musik fast vollständig zurücknehmen.

Daniel

Eine ruhige, warme Variation des Jonas-Motivs.

Vor dem Riss

Die musikalischen Elemente verschwinden nacheinander, bis nur noch die natürliche Welt zu hören ist.

⸻

## 17. TECHNISCHE UMSETZUNG

### 17.1 Missionszustände

Die bestehende Missionsmaschine soll weiterverwendet werden.

```mermaid
flowchart TD
    A["Intro · 25 Sekunden"] --> B["Station 9"]
    B --> C["Ausrüstung aufnehmen"]
    C --> D["Fulton Avenue"]
    D --> E["Motorbrand"]
    E --> F["Weitere Brandstellen"]
    F --> G["Kisten entfernen"]
    G --> H["Fahrertür öffnen"]
    H --> I["Gewicht übernehmen"]
    I --> J["Erster Klopfer"]
    J --> K{"Zweiter Klopfer rechtzeitig?"}
    K -->|Nein| I2["Signal wiederholen"]
    I2 --> J
    K -->|Ja| L["Daniel befreien"]
    L --> M["Zur Behandlung bringen"]
    M --> N["FIZZ! aufnehmen"]
    N --> O["HELIOS-Liveübertragung"]
    O --> P["Seven Seconds"]
```

### 17.2 Existierende Dateien berücksichtigen

| Datei | Zuständigkeit |
|---|---|
| erste_first.js | Missionsablauf |
| erste_wache.js | Interaktionen in Station 9 |
| erste_strasse.js | Straßenereignisse und Bevölkerung |
| rettung.js | Rettungsmechaniken |
| rettungbild.js | Visuelle Rettungsdarstellung |
| rettunghand.js | Handanimationen |
| unfallbrand.js | Brandinteraktionen |

### 17.3 Grafikbudgets

Vorläufige Zielwerte für eine hochwertige Browserversion. Diese müssen durch Profiling auf deinem Mac mini M2 Pro und weiteren Geräten validiert werden.

| Asset | LOD 0 Dreiecke | Texturziel |
|---|---|---|
| Jonas | 35.000–55.000 | 2K–4K |
| Ego-Hände | 12.000–20.000 | 2K |
| Ruiz | 20.000–35.000 | 2K |
| Daniel | 20.000–30.000 | 2K |
| Normale Bewohner | 5.000–12.000 | 1K |
| Engine 9 | 35.000–60.000 | 2K |
| Unfallfahrzeug | 20.000–35.000 | 2K |
| Feuerwehraxt | 4.000–8.000 | 2K |
| FIZZ!-Dose | 800–1.800 | 1K |
| Normales Straßenmöbel | 300–2.000 | Atlas |

Optimierungen

* GPU Instancing für wiederkehrende Objekte.
* Texture Atlasing.
* KTX2/Basis-Texturkompression.
* Frustum Culling.
* Distance-based LOD.
* Occlusion Culling, sofern die Szene davon profitiert.
* Shared Materials.
* Baked Ambient Occlusion.
* Gestaffelte NPC-Updates.
* Object Pooling für Partikel.
* Selektive Schattenberechnung.
* Dynamische Auflösungsanpassung.

Ziel sind stabile 60 FPS auf dem vorgesehenen Hauptgerät bei einer sinnvoll gewählten internen Renderauflösung.

⸻

## 18. WAS DERZEIT NOCH VERBESSERT WERDEN MUSS

In deinem Repository existiert bereits eine interne Zeitschätzung für die ersten 20 Minuten.

Daraus ergibt sich ein wichtiges Problem.

| Abschnitt | Geplant | Aktuell geschätzt |
|---|---|---|
| Intro | 25 Sekunden | 25 Sekunden |
| Feuerwache | 80 Sekunden | 11 Sekunden |
| Weg zum Einsatz | 75 Sekunden | 13 Sekunden |
| Rettung | 270 Sekunden | 163 Sekunden |
| Ruhephase | 45 Sekunden | 35 Sekunden |
| Gesamt | 8:15 Minuten | 4:07 Minuten |

Das sind berechnete Werte aus dem Projekt und keine von mir durchgeführten Spieltests.

Die größte Schwäche liegt momentan im zu schnellen Durchlaufen der Welt.

Ich würde die Spielzeit durch hochwertige zusätzliche Interaktionen, Charakteranimationen, räumliche Erkundung und glaubwürdige Miniereignisse ausbauen. Wer zielstrebig spielt, darf weiterhin schnell sein.

⸻

## 19. VERBINDLICHE QUALITÄTSKRITERIEN

Gib Claude abschließend diese Abnahmekriterien.

| Bereich | Gewichtung |
|---|---|
| Charakterdesign und Gesichter | 12 Punkte |
| Körperanimationen und IK | 12 Punkte |
| Architektur und Geometrie | 10 Punkte |
| Materialien und Texturen | 10 Punkte |
| Licht und Farbgestaltung | 10 Punkte |
| Stadtleben und NPC-Verhalten | 10 Punkte |
| Feuer und Partikeleffekte | 8 Punkte |
| Sounddesign | 8 Punkte |
| Kamera und Inszenierung | 8 Punkte |
| Emotionales Storytelling | 7 Punkte |
| Performance und Stabilität | 5 Punkte |
| Gesamt | 100 Punkte |

Claude soll jede Kategorie anhand von Screenshots, tatsächlichen Spielszenen, automatisierten Tests und Performance-Messungen prüfen. Eine Selbsteinschätzung allein reicht für die Abnahme nicht aus.

⸻

## 20. DER WICHTIGSTE EMOTIONALE GEDANKE

Ich würde bereits in Mission 1 gezielt Dinge etablieren, die nach Jonas’ Tod eine vollkommen andere Bedeutung bekommen.

| Mission 1 | Nach Mission 12 |
|---|---|
| Jonas stellt seine Kaffeetasse ab. | Niemand benutzt seine Tasse mehr. |
| Diaz bringt ihm seine FIZZ!-Dose. | Diaz stellt eine ungeöffnete Dose an seinen Spind. |
| Frau Alvarez wartet auf ihre reparierte Lampe. | Der Spieler kann Jonas’ Versprechen erfüllen. |
| Jonas macht sich über Chens Foto lustig. | Dasselbe Foto steht bei seiner Gedenkfeier. |
| Ruiz ärgert sich über das Garagentor. | Ruiz lässt die Delle absichtlich bestehen. |
| Daniel bedankt sich für seine Rettung. | Daniel kommt zur Trauerfeier. |
| Jonas klopft zweimal und übernimmt das Gewicht. | Elias klopft zweimal und Jonas lässt los. |

Das wäre für mich die eigentliche Stärke dieser ersten Mission.

Beim ersten Durchspielen erlebt man einen sympathischen Feuerwehrmann bei einem gewöhnlichen Einsatz.

Beim zweiten Durchspielen weiß man, dass dies einer der letzten normalen Morgen seines Lebens ist.
