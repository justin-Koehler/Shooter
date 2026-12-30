# PANTHEON – Game Feel, Movement & Interface Design

> **Hinweis (30.12.2026):** Dieses Dokument ist Justins Konzept im Wortlaut. Seither gilt: **Funke ersetzt Ricochet endgültig** (Jonas Keller, Feuerwehrmann, Glutgewehr, glühende Axt, Druckflasche, Hitze; siehe [helden.md](helden.md)). Die Werte und Abläufe für Ricochet sind Ausgangspunkte für Funke. **Ballast und Patch** sind als spielbare Helden vorerst pausiert; ihre Abschnitte gelten erst nach der Wiederaufnahme. Das Konzept ist noch nicht umgesetzt.

Ich würde bei PANTHEON extrem viel Wert darauf legen, wie sich jede einzelne Sekunde des Spiels anfühlt. Schon das Hauptmenü soll Lust darauf machen, einen Helden auszuwählen. Bereits das Laufen durch Brooklyn soll so befriedigend sein, dass Spieler freiwillig Abkürzungen und spektakuläre Bewegungsabläufe ausprobieren.

Selbst eine leere Trainingsmap sollte Spaß machen.

---

## 1. Das grundsätzliche Spielgefühl

PANTHEON soll schnell, direkt, dynamisch, kraftvoll und gleichzeitig leicht verständlich sein.

| Inspiration | Was wir daraus übernehmen |
|---|---|
| Overwatch | Heldenidentität, Animationen und Zugänglichkeit |
| Titanfall 2 | Flüssige Bewegungsabläufe und Momentum |
| Apex Legends | Slides, Landungen und Waffenbewegungen |
| Doom Eternal | Aggressives, belohnendes Kampftempo |
| Spider-Verse | Stilisierte Effekte und außergewöhnliche Bildsprache |
| Risk of Rain 2 | Eskalierende Fähigkeiten und Build-Vielfalt |

Unser eigenes Alleinstellungsmerkmal ist, dass jeder Held andere physikalische Gesetzmäßigkeiten für sich nutzt.

### Die wichtigsten Grundregeln

* Der Spieler behält jederzeit möglichst viel Kontrolle.
* Jede Eingabe erhält eine unmittelbare Rückmeldung.
* Bewegung und Angriffe sind kombinierbar.
* Geschwindigkeit muss sich schnell anfühlen.
* Schwere Figuren müssen sich kraftvoll anfühlen.
* Einfache Aktionen müssen bereits hervorragend funktionieren.
* Spektakuläre Situationen entstehen aus den Entscheidungen des Spielers.
* Animationen unterstützen die Steuerung und dürfen sie möglichst selten blockieren.

---

## 2. Movement – Das reine Laufen

### Normales Laufen

Momentan ist bei vielen Browser-Shootern das Problem, dass sich die Kamera wie ein schwebender Punkt durch die Welt bewegt.

Der Spieler braucht ein Gefühl für seinen Körper.

Beim normalen Laufen würde ich folgende Elemente kombinieren:

* Minimale vertikale Kamerabewegung bei jedem Schritt.
* Dezente seitliche Gewichtsverlagerung.
* Leicht verzögerte Bewegung der Waffe.
* Sichtbare Bewegung der Arme.
* Unterschiedliche Schrittgeräusche je Untergrund.
* Kurze Beschleunigung beim Loslaufen.
* Leichtes Abfedern beim Anhalten.
* Minimale Neigung bei Richtungswechseln.

Diese Effekte müssen subtil bleiben.

### Erste technische Zielwerte

| Eigenschaft | Ricochet | Ballast | Patch |
|---|---|---|---|
| Laufgeschwindigkeit | 6,5 m/s | 5,5 m/s | 6 m/s |
| Sprint | 9 m/s | bis 17 m/s | 8,5 m/s |
| Rückwärtsbewegung | 85 % | 75 % | 90 % |
| Seitwärtsbewegung | 95 % | 85 % | 100 % |
| Beschleunigung bis normales Tempo | 90 ms | 180 ms | 70 ms |
| Kameraabfederung | Leicht | Schwer | Federnd |
| Normale Sprunghöhe | 1,4 m | 1,2 m | 1,6 m |
| Augenhöhe | 1,72 m | 2,10 m | 1,05 m |

Alle Werte sind Ausgangspunkte für Spieltests.

### Besonders wichtig

Wenn der Spieler von Ricochet zu Patch wechselt, muss sich die Welt sofort anders anfühlen.

Ein Taxi, über das Ricochet problemlos hinwegsieht, ist für Patch eine richtige Deckung. Ballast hingegen kann beinahe über das gesamte Fahrzeug hinwegschauen.

---

## 3. Sprinten

Beim Sprint soll der Spieler tatsächlich das Gefühl bekommen, schneller zu werden.

### Visuelles Feedback

* Das Sichtfeld erweitert sich sanft.
* Die Waffe wird etwas abgesenkt.
* Die Arme bewegen sich dynamischer.
* Die Kamera neigt sich minimal nach vorne.
* Bei hohen Geschwindigkeiten erscheinen dezente Speedlines am Bildschirmrand.
* Kleine Blätter und Zeitungen werden aufgewirbelt.

### Akustisches Feedback

* Schnellere Schritte.
* Kleidung und Ausrüstung bewegen sich hörbar.
* Windgeräusche nehmen zu.
* Unterschiedliche Geräusche je Held.

### Dynamisches Sichtfeld

Als Startwerte für ein horizontales Sichtfeld bei 16:9:

| Zustand | FOV |
|---|---|
| Stillstand | 95° |
| Laufen | 97° |
| Sprint | 103° |
| Slide | 106° |
| Ballast bei maximalem Momentum | 112° |
| Präzisionsvisier | 75° |

Der Übergang erfolgt innerhalb von ungefähr 150–250 Millisekunden. Dynamisches FOV soll abschaltbar sein.

Ich würde außerdem Auto-Sprint als Standardoption anbieten. Dadurch bleibt Shift für die individuellen Bewegungsfähigkeiten frei.

---

## 4. Springen und Landen

Ein Sprung besteht aus mehreren kleinen Phasen.

### Absprung

* Die Beine drücken sich vom Boden ab.
* Die Waffe bewegt sich kurz nach unten.
* Ein kleiner Bodenimpuls entsteht.
* Die bisherige Laufgeschwindigkeit bleibt erhalten.

### In der Luft

* Kontrollierbare Flugrichtung.
* Schießen und Fähigkeiten bleiben verfügbar.
* Dezente Bewegung der Arme.
* Unterschiedliche Animationen bei seitlichen und rückwärtigen Sprüngen.

### Landung

Je nach Fallhöhe verändert sich die Reaktion.

| Fallhöhe | Reaktion |
|---|---|
| Bis 1 m | Kaum wahrnehmbare Abfederung |
| 1–3 m | Kurze Kamerafederung und Bodengeräusch |
| 3–6 m | Deutlichere Landung mit Staub |
| Über 6 m | Heldenspezifische Superheldenlandung |

Ricochet rollt sich ab, wenn der Spieler weiterläuft.

Ballast erzeugt bei ausreichender Fallhöhe eine kleine Druckwelle.

Patch federt mit seinen mechanischen Beinen ab.

Gewöhnliche Stürze verursachen keinen Fallschaden.

### Unsichtbare Hilfsmechaniken

Diese Mechaniken sind extrem wichtig für ein gutes Spielgefühl.

| Mechanik | Funktion |
|---|---|
| Coyote Time | Bis etwa 120 ms nach Verlassen einer Plattform springen |
| Jump Buffer | Einen Sprung bis etwa 150 ms vor der Landung eingeben |
| Corner Correction | Kleine Korrekturen bei knapp verfehlten Kanten |
| Step Assist | Kleine Bordsteine automatisch überwinden |
| Mantling | An erreichbaren Kanten hochziehen |
| Air Control | Flugrichtung während eines Sprungs beeinflussen |
| Slide Buffer | Einen Slide bereits kurz vor der Landung vorbereiten |

Der Spieler soll das Gefühl haben, dass seine Bewegungen zuverlässig funktionieren.

---

## 5. Rutschen, Klettern und Parkour

### Powerslide

Ricochets wichtigste Movement-Mechanik.

**Ablauf**

* Shift drücken.
* Der Held geht dynamisch in die Knie.
* Die Kamera sinkt auf ungefähr 90 cm Höhe.
* Die Waffe wird leicht seitlich gehalten.
* Der Spieler erhält einen Geschwindigkeitsschub.
* Kleine Funken entstehen an seinen mechanischen Stiefeln.

Währenddessen kann er vollständig zielen und schießen.

**Kombinationen**

* Slide → Sprung.
* Slide → Granatensprung.
* Slide → seitlicher Richtungswechsel.
* Slide → durch eine Marktpassage.
* Slide → Nachladen → Sprung.
* Slide → Querschläger unter einem Fahrzeug hindurch.

Auf Gefällen verlängert sich der Slide.

### Vaulting

Kleine Hindernisse werden im Sprint mit einer flüssigen Animation überwunden.

Beispielsweise:

* Motorhauben.
* Parkbänke.
* Niedrige Mauern.
* Marktstände.
* Absperrungen.
* Fensterrahmen.

Ricochet stützt sich dabei mit einer Hand ab. Die andere hält seine Waffe.

### Mantling

Erreichbare höhere Kanten können durch Gedrückthalten der Sprungtaste erklommen werden.

Die Bewegung sollte kurz sein und sich bei höherer Ausgangsgeschwindigkeit beschleunigen.

---

## 6. Jeder Held braucht ein eigenes Bewegungsgefühl

### 🔵 Ricochet – Schnell und präzise

Ricochet soll sich wie ein sportlicher Actionheld spielen.

**Bewegungsmerkmale**

* Schnelle Richtungswechsel.
* Leichte federnde Laufanimationen.
* Lange Slides.
* Granatensprünge.
* Schnelles Überwinden von Hindernissen.
* Hohe Kontrolle in der Luft.

**Beispiel einer Spielsequenz**

Du sprintest durch Brooklyn. Vor dir stehen zwei Trooper und ein Bulwark.

Du rutschst unter einer Straßenabsperrung hindurch, schießt währenddessen auf den ersten Trooper, wirfst eine Granate vor deine Füße und katapultierst dich auf die Motorhaube eines Lieferwagens.

Während du in der Luft bist, schießt du gegen einen Hochbahnträger. Die Kugeln treffen den Bulwark von hinten.

Du landest und gehst unmittelbar wieder in einen Slide über.

Genau solche Bewegungsfolgen sollen sich nach etwas Übung vollkommen natürlich anfühlen.

### 🟡 Ballast – Gewicht und Geschwindigkeit

Ballast soll sich wie eine schwere Maschine anfühlen, die mit zunehmender Geschwindigkeit immer gefährlicher wird.

**Beim langsamen Gehen**

* Tiefe metallische Schritte.
* Sichtbare Bewegung der Hydraulik.
* Dezente Kamerafederung.
* Mechanische Gelenkgeräusche.
* Leichte Vibration bei Bodenkontakt.

**Beim Beschleunigen**

* Schwungräder drehen schneller.
* Der Motor wird hörbar höher.
* Die Arme gehen in eine Sprintposition.
* Energie beginnt durch die Leitungen zu fließen.
* Kleine Gegenstände reagieren auf seine Bewegung.

**Bei maximaler Geschwindigkeit**

* Orangefarbene Leuchtstreifen.
* Stilisierte Speedlines.
* Funken unter den Stiefeln.
* Kräftiges Motorengeräusch.
* Abreißende Staubwolken hinter ihm.
* Eine eindeutige akustische Warnung für Gegner.

**Das Stahlseil**

Das wichtigste Element ist die Erhaltung des Schwungs.

Der Spieler soll lernen können, eine perfekte Kurve um einen Hochbahnpfeiler zu nehmen.

Ein guter Ballast-Spieler erkennt in einer Straßenkreuzung mehrere mögliche Bewegungslinien.

**Beispiel**

Du beschleunigst eine Straße entlang, befestigst dein Seil an der Hochbahn, schwingst dich um eine Kreuzung und lässt im richtigen Moment los.

Du fliegst über einen Bus, landest zwischen fünf Gegnern und aktivierst unmittelbar deine Notbremsung.

Dein gesamter Schwung verwandelt sich in eine gewaltige Druckwelle und ein Schutzschild für dein Team.

Ballast soll sich stellenweise wie ein Rennspiel mit einem Enterhaken spielen.

### 🟠 Patch – Kreativität und Beweglichkeit

Patch soll sich leicht, mechanisch und etwas verspielt anfühlen.

**Bewegung**

* Schnelle, kleine Schritte.
* Leicht federnde Beine.
* Ein beweglicher Werkzeugrucksack.
* Sichtbare magnetische Impulse.
* Kleine Geräusche bei Richtungswechseln.
* Bewegliche Antenne.

**Magnetstiefel**

Patch kann geeignete Wände und Decken betreten.

Beim Betreten einer Wand entstehen kleine mintgrüne Magnetpartikel.

Die Kamera kann sich sanft anpassen. Eine horizontstabile Einstellung sollte standardmäßig verfügbar sein, um Übelkeit zu vermeiden.

**Magnetstoß**

Patch kann sich von einer magnetischen Oberfläche abstoßen.

Dadurch entstehen Bewegungsfolgen wie:

* Boden → Laternenmast.
* Laternenmast → Hochbahnträger.
* Hochbahnträger → gegenüberliegende Wand.
* Wand → Absprung → Heilung im Flug.

**Beispiel**

Patch läuft an einem Stahlträger nach oben, befestigt eine Heilungsdrohne an der Unterseite der Hochbahn und springt auf einen Balkon.

Von dort platziert er Buddy auf Ballast, während dieser durch eine Gegnergruppe rast.

Ein Hound versucht Patch zu erreichen. Patch stößt sich von der Wand ab und landet auf einem vorbeifahrenden Bus.

---

## 7. Waffenbewegungen in der Ego-Perspektive

Die Waffe ist während eines großen Teils des Spiels sichtbar. Entsprechend hochwertig muss sie animiert sein.

### Weapon Sway

Die Waffe folgt Mausbewegungen mit einer minimalen Verzögerung.

* Beim Blick nach links bewegt sie sich leicht nach rechts.
* Beim schnellen Drehen entsteht eine kleine Trägheit.
* Beim Stillstehen kehrt sie weich in ihre Ausgangsposition zurück.
* Beim Zielen reduziert sich der Effekt.

### Weapon Bobbing

Die Waffenbewegungen werden mit den tatsächlichen Schritten synchronisiert.

| Zustand | Waffenbewegung |
|---|---|
| Stillstand | Minimale Atmung |
| Gehen | Leichte seitliche Bewegung |
| Sprint | Dynamische diagonale Bewegung |
| Sprung | Kurzes Absinken |
| Landung | Federnder Impuls |
| Slide | Seitliche Neigung |
| Zielen | Sehr stabil |

### Waffeninspektion

Mit F kann der Spieler seine Waffe beziehungsweise Ausrüstung inspizieren.

**Ricochet**

Dreht sein Gewehr zur Seite, kontrolliert die Energiezellen und lässt eine Münze über seinen mechanischen Unterarm rollen.

**Ballast**

Öffnet und schließt seine mechanische Faust. Ein Kolben fährt aus und stößt Dampf aus.

Gelegentlich kontrolliert er Mias Zeichnung.

**Patch**

Öffnet seine Werkzeugklappe, zieht ein zufälliges Werkzeug heraus und betrachtet es verwirrt.

Seltene alternative Inspektionsanimationen sorgen für Überraschungen.

---

## 8. Das Treffergefühl – Game Juice

Hier entscheidet sich, ob der Shooter auch nach mehreren Stunden noch Spaß macht.

### Ein normaler Treffer

Innerhalb desselben wahrnehmbaren Moments passieren mehrere Dinge:

1. Die Waffe reagiert mechanisch.
2. Ein stilisiertes Mündungsfeuer erscheint.
3. Das Ziel reagiert körperlich.
4. Eine kleine Trefferwolke entsteht.
5. Das Fadenkreuz bestätigt den Treffer.
6. Ein kurzer Klang bestätigt die Wirkung.
7. Der Gegner verliert sichtbar einen Teil seiner Rüstung oder Energie.

### Kritischer Treffer

* Goldener Hitmarker.
* Kurzer metallischer Bestätigungston.
* Stärkere körperliche Reaktion.
* Kleine geometrische Partikel.
* Optionale größere Schadenszahl.

### Rüstungsbruch

Wenn die Rüstung eines Gegners zerstört wird:

* Sichtbare Panzerplatten lösen sich.
* Kurzer heller Impuls.
* Charakteristisches Knacken.
* Die freigelegte Schwachstelle wird sichtbar.
* Der Gegner verändert seine Haltung.

### Eliminierung

Abhängig von der Schadensart:

| Ursache | Reaktion |
|---|---|
| Normaler Schuss | Physikalisches Zusammenbrechen |
| Querschläger | Türkisfarbene Energiefragmente |
| Ballasts Faust | Gegner wird weggeschleudert |
| Impulsgranate | Rotation und Rückstoß |
| Aether-Angriff | Geometrisches Zerfallen |
| Roboterzerstörung | Funken und mechanische Einzelteile |

### Besonders mächtige Treffer

Bei einem maximal aufgeladenen Angriff von Ballast:

* 40–70 ms lokaler visueller Hitstop als Testwert.
* Kurzer Comic-Impact-Frame.
* Gelbe und schwarze Bewegungslinien.
* Druckwelle über den Boden.
* Umherfliegende Gegenstände.
* Tiefer Bassimpuls.

Im Multiplayer bleibt die Simulation währenddessen aktiv.

---

## 9. Sounddesign und Atmosphäre

Jeder Bereich der Stadt bekommt eine eigene akustische Identität.

### Brooklyn

* Entfernte Polizeisirenen.
* Gespräche der Überlebenden.
* Geräusche der Hochbahn.
* Klimaanlagen.
* Flatternde Markisen.
* Tauben.
* Gelegentliche Radiowerbung.
* Metallisches Knacken der beschädigten Infrastruktur.

### Station 9

* Wartungsgeräte.
* Entfernte Generatoren.
* Kaffeemaschine.
* Werkzeuggeräusche.
* Gedämpfte Gespräche.
* Durchsagen.
* Patchs kleine Roboter.

### Die Fracture

* Tiefes räumliches Grollen.
* Gläsernes Knacken.
* Rückwärts abgespielte Umgebungsgeräusche.
* Gelegentliche Stimmen aus anderen Realitäten.
* Kurze Momente unnatürlicher Stille.

### Adaptive Musik

Die Musik passt sich dem tatsächlichen Gameplay an.

| Zustand | Musikalische Stimmung |
|---|---|
| Erkundung | Ruhige urbane Instrumentierung |
| Gegner entdeckt | Einsetzender Rhythmus |
| Normaler Kampf | Elektronische Beats und Percussion |
| Große Gegnergruppe | Zusätzliche Instrumentenschichten |
| Elitegegner | Markantes musikalisches Motiv |
| Awakening | Heldenspezifischer musikalischer Akzent |
| Bosskampf | Vollständiges dynamisches Arrangement |
| Nach dem Kampf | Ruhiger musikalischer Ausklang |

Jeder Held bekommt ein eigenes musikalisches Motiv.

Ricochet erhält schnelle elektronische Rhythmen, Ballast schwere industrielle Percussion und Patch verspielte Synthesizer.

---

## 10. Das gesamte GUI-Design

### Visuelle Identität

Das Interface soll sich hochwertig, futuristisch und sportlich anfühlen.

Ich würde hier den zugänglichen Aufbau eines klassischen Hero-Shooter-Menüs mit unserer eigenen Aether- und Comic-Ästhetik kombinieren.

### Farbpalette

| Verwendung | Farbe |
|---|---|
| Haupttext | #F7F9FF |
| Dunkler Hintergrund | #101725 |
| Sekundärer Hintergrund | #1B263B |
| PANTHEON-Gold | #FFC857 |
| Aktive Auswahl | #42D9FF |
| Bestätigung | #48E5AB |
| Warnung | #FF614D |
| Legendär | #FF9D37 |
| Aether | #A66BFF |

### Typografie

* Überschriften: Barlow Condensed Black Italic.
* Menüpunkte: Rajdhani Bold.
* Fließtext: Inter.
* Zahlen und Statistiken: Chakra Petch.

### Designelemente

* Große, selbstbewusste Überschriften.
* Leicht geneigte Flächen.
* Abgeschnittene Ecken.
* Dezente geometrische Linien.
* Transparente dunkelblaue Oberflächen.
* Goldene Fracture-Verzierungen.
* Reduzierte Verwendung von Rahmen.
* Großzügige Abstände.
* Hochwertige Heldenmodelle als Mittelpunkt.

---

## 11. Spielstart – Intro

Beim ersten Öffnen des Spiels:

**Sekunde 0–2**

Schwarzer Bildschirm.

Ein einzelner goldener Punkt erscheint.

Ein leises Geräusch von brechendem Glas.

**Sekunde 2–4**

Der Punkt entwickelt sich zu einem goldenen Realitätsriss.

Durch den Riss sieht man verschiedene Versionen von New York.

**Sekunde 4–6**

Der Riss zerbricht.

Aus den Fragmenten setzt sich das PANTHEON-Logo zusammen.

**Sekunde 6–8**

Die Kamera bewegt sich durch den Riss und landet in Brooklyn.

Das Hauptmenü erscheint.

Bei späteren Starts eine verkürzte und überspringbare Variante verwenden.

---

## 12. Das Hauptmenü

Das Hauptmenü bekommt eine vollständig gerenderte 3D-Hintergrundszene.

Unser ausgewählter Held befindet sich im Mittelpunkt der rechten Bildschirmhälfte. Links stehen die wichtigsten Menüpunkte.

### Aufbau des Bildschirms

| Position | Inhalt |
|---|---|
| Oben links | PANTHEON-Logo |
| Oben mittig | Kapitel oder aktuelles Ereignis |
| Oben rechts | Spielerprofil, Level, Freunde und Einstellungen |
| Links mittig | Hauptnavigation |
| Bildschirmmitte | Animierter ausgewählter Held |
| Rechts | Kontextinformationen und Fortschritt |
| Unten links | Gruppenmitglieder |
| Unten rechts | Neuigkeiten und Herausforderungen |
| Hintergrund | Lebendige 3D-Szene |

### Hauptnavigation

SPIELEN

HELDEN

AUSRÜSTUNG

MEISTERSCHAFT

ARCHIV

Darunter etwas kleiner:

* Trainingsbereich
* Freunde
* Einstellungen
* Credits

Der aktuell ausgewählte Menüpunkt vergrößert sich leicht und erhält eine goldene Markierung.

Die anderen Menüpunkte bleiben ruhig und übersichtlich.

---

## 13. Dynamische Hauptmenü-Hintergründe

Das Hauptmenü verändert sich abhängig von deinem ausgewählten Helden.

### Ricochet

Ricochet lehnt auf dem Dach eines Brooklyn-Gebäudes an einer Klimaanlage.

Im Hintergrund sieht man die Skyline Manhattans und die Fracture.

Er wirft eine Münze in die Luft, kontrolliert sein Gewehr und blickt gelegentlich in Richtung Kamera.

Ein FIZZ!-Getränk steht neben ihm.

### Ballast

Ballast sitzt in der Werkstatt von Station 9.

Sein linker mechanischer Arm ist geöffnet. Er zieht mit einem Werkzeug eine Schraube fest.

Gelegentlich betrachtet er Mias Zeichnung.

Im Hintergrund fährt ein Wartungswagen vorbei.

### Patch

Patch steht in seiner Werkstatt und versucht, eine kleine Drohne zu reparieren.

Buddy läuft im Hintergrund herum.

Die Drohne startet plötzlich, fliegt gegen einen Gegenstand und fällt wieder herunter.

Patch schaut in Richtung Kamera.

Seine Augen zeigen Enttäuschung.

### Dynamische Veränderungen

Das Hauptmenü kann auf Folgendes reagieren:

* Tageszeit.
* Story-Fortschritt.
* Wetter.
* Ausgewählter Skin.
* Gerettete NPCs.
* Fortschritt in Infinity.
* Besondere Story-Ereignisse.

Nach dem Abschluss von Mission 8 könnte Ballast im Hauptmenü erstmals eine empfangene Nachricht seiner Tochter abspielen.

---

## 14. Modusauswahl – SPIELEN

Beim Klick auf Spielen fährt die Kamera leicht zurück. Drei große animierte Moduskarten erscheinen.

### CHRONICLES

*Die Geschichte von PANTHEON*

* Großes Artwork unserer drei Helden.
* Aktuelle Mission.
* Kampagnenfortschritt.
* Schwierigkeitsgrad.
* Fortsetzen.
* Kapitelauswahl.
* Neue Kampagne.

Farbe: Gold und Orange.

### INFINITY

*Wie weit wirst du kommen?*

* Schwebende Fragmente von New York.
* Animierte Portale.
* Persönlicher Ebenenrekord.
* Aktuelle Wochenherausforderung.
* Letzter Build.
* Neuer Durchlauf.

Farbe: Violett und Cyan.

### TRAINING

*Meistere deine Fähigkeiten*

* Animierter Trainingsraum.
* Freies Training.
* Bewegungsparcours.
* Schießstand.
* Gegnerlabor.
* Fähigkeitstraining.

Farbe: Türkis und Weiß.

Später kann Convergence als zusätzlicher Modus erscheinen.

---

## 15. Die Heldenauswahl – Hero Gallery

Das ist einer der wichtigsten Bildschirme des gesamten Spiels.

Ich würde die Helden wie hochwertige, animierte 3D-Sammelfiguren präsentieren.

### Aufbau

| Bereich | Inhalt |
|---|---|
| Oben links | HELDEN |
| Links | Name, Rolle, Beschreibung und Fähigkeiten |
| Mitte | Vollständiges 3D-Charaktermodell |
| Rechts | Meisterschaft, Skins und Hintergrundgeschichte |
| Unten | Große Charakterporträts |
| Unten rechts | Held auswählen / ausprobieren |

Das 3D-Modell nimmt ungefähr 65–75 % der Bildschirmhöhe ein.

Der Spieler kann:

* Den Helden mit der Maus drehen.
* Heranzoomen.
* Waffen inspizieren.
* Unterschiedliche Animationen abspielen.
* Fähigkeiten demonstrieren lassen.
* Skins wechseln.
* Sprachzeilen anhören.
* Direkt ins Training wechseln.

### Charakterporträts

Die drei Porträts werden groß und hochwertig dargestellt.

| Ricochet | Ballast | Patch |
|---|---|---|
| Blauer Hintergrund | Gelber Hintergrund | Mintgrüner Hintergrund |
| Damage-Symbol | Tank-Symbol | Support-Symbol |
| ★☆☆☆☆ | ★★★☆☆ | ★★☆☆☆ |
| Meisterschaftslevel | Meisterschaftslevel | Meisterschaftslevel |

Bei drei Helden würde ich bewusst große Porträts verwenden. Die Auswahl soll vollständig und hochwertig wirken.

Keine leeren Plätze für zwanzig zukünftige Helden.

---

## 16. Individuelle Heldenauswahl-Animationen

Wenn der Spieler einen Charakter auswählt, erhält er eine eigene kurze Inszenierung.

### Ricochet – Auswahl

Dauer: ungefähr 2 Sekunden.

Eine Münze fliegt durch das Bild.

Ricochet rutscht ins Bild, fängt die Münze, wirft sie über seine Schulter und legt sein Gewehr auf die Schulter.

Seine Energiezellen leuchten nacheinander auf.

„You’re gonna love this.“

Der Hintergrund wechselt zu einem blauen Comic-Farbverlauf mit kinetischen Linien.

### Ballast – Auswahl

Ein schweres metallisches Geräusch.

Ballast landet mit einem gewaltigen Einschlag im Bild.

Er richtet sich auf, schlägt seine mechanischen Fäuste zusammen und aktiviert seine Schwungräder.

Dampf tritt aus.

„Nobody gets left behind.“

Der Hintergrund erhält industrielle gelbe Formen und stilisierte Druckwellen.

### Patch – Auswahl

Zunächst rollt nur eine kleine Schraube durch das Bild.

Patch rennt hinterher, stolpert, fängt sich wieder und bemerkt die Kamera.

Er winkt.

Sein Werkzeugrucksack öffnet sich und seine kleinen Roboter schauen heraus.

„Hello! I am qualified for almost everything.“

Der Hintergrund erhält mintgrüne technische Zeichnungen.

### Wichtig

Diese Animationen lassen sich jederzeit abbrechen. Bei schnellen Wechseln zwischen Helden werden verkürzte Übergänge verwendet.

Der Spieler darf nie auf das Ende einer Animation warten müssen.

---

## 17. Helden-Detailseite

Jeder Charakter besitzt eine eigene umfangreiche Seite.

### Beispiel – Ricochet

**RICOCHET**

Ethan Cole

Damage · Kinetische Energie · 275 HP

„Ein ehemaliger AEGIS-Soldat, der die Flugbahn seiner Projektile manipulieren und seine Bewegungsenergie in verheerende Angriffe verwandeln kann.“

### Untermenüs

| Menü | Inhalt |
|---|---|
| Übersicht | 3D-Modell, Rolle und Kurzbeschreibung |
| Fähigkeiten | Interaktive Demonstrationen |
| Skins | Kosmetische Erscheinungsformen |
| Waffen | Waffenmodelle und Varianten |
| Emotes | Charakteranimationen |
| Sprachzeilen | Freigeschaltete Sprüche |
| Highlights | Besondere Präsentationsanimationen |
| Geschichte | Biografie und persönliche Dokumente |
| Meisterschaft | Fortschritt und Herausforderungen |
| Statistiken | Individuelle Spielleistung |

### Interaktive Fähigkeitserklärung

Beim Anklicken von Querschläger erscheint neben Ricochet eine Testwand und ein Trainingsroboter.

Ricochet demonstriert die Fähigkeit direkt im 3D-Menü.

Bei Ballast kann der Spieler die drei Schwungräder und deren Funktionsweise beobachten.

Bei Patch können alle acht Mech-Konfigurationen zusammengestellt und betrachtet werden.

---

## 18. Heldenauswahl vor einer Mission

Die Auswahl vor einer Mission erhält einen eigenen Bildschirm.

### Oberer Bereich

* Missionsname.
* Ort.
* Wetter.
* Schwierigkeit.
* Vorgeschlagene Spieldauer.
* Bekannte Gegnerarten.

### Zentraler Bereich

Die ausgewählten Charaktere stehen gemeinsam in einer 3D-Szene.

Wenn ein Freund Patch auswählt, läuft Patch ins Bild.

Wählt ein anderer Ballast, landet er schwer neben ihm.

Die Helden reagieren aufeinander.

Patch kann beispielsweise kurz zu Ballast aufschauen oder seine Rüstung untersuchen.

### Unterer Bereich

* Charakterporträts.
* Fähigkeitenübersicht.
* Auswahl bestätigen.
* Bereitschaft.
* Mission starten.

Im Koop werden die Namen der Spieler über ihren Figuren angezeigt.

Sobald alle bereit sind, beginnt eine gemeinsame kurze Startanimation.

---

## 19. Das eigentliche Ingame-HUD

Der Spieler soll möglichst viel von der Welt sehen.

### Bildschirmaufteilung

| Position | Anzeige |
|---|---|
| Oben links | Aktuelles Missionsziel |
| Oben mittig | Bossleben oder Ereignisfortschritt |
| Oben rechts | Optionale Herausforderungen |
| Links mittig | Teamstatus |
| Bildschirmmitte | Fadenkreuz und Trefferfeedback |
| Unten links | Heldenporträt, Leben und Rüstung |
| Unten mittig | Individuelles Awakening |
| Unten rechts | Fähigkeiten, Munition und Waffenstatus |

### Lebensanzeige

Ich würde die bestehende Lebensanzeige deines Screenshots weiterentwickeln.

* Große, leicht schräge Segmente.
* Weiß für normale Gesundheit.
* Gelb für Rüstung.
* Blau für Schutzschilde.
* Mintgrün für eintreffende Heilung.
* Dunkler Hintergrund für verlorene Gesundheit.
* Kleine verzögerte Schadensspur.

Daneben ein stilisiertes, animiertes Heldenporträt.

Das Porträt reagiert auf:

* Schaden.
* Heilung.
* Kritischen Zustand.
* Awakening.
* Wiederbelebung.
* Besondere Dialoge.

Patch kann beispielsweise bei niedrigem Leben ein besorgtes Gesicht zeigen.

---

## 20. Individuelles HUD für jeden Helden

### Ricochet

Die sechs Energiezellen befinden sich direkt an der Waffe.

Zusätzlich gibt es unten mittig sechs kleine kinetische Segmente.

Bei einem erfolgreichen Querschläger bewegt sich ein kurzer Energieimpuls vom Fadenkreuz zur entsprechenden Zelle.

Sind alle Zellen geladen, verwandelt sich die Anzeige in ein leuchtendes Bulletstorm-Symbol.

### Ballast

Ballast erhält ein mechanisch wirkendes HUD.

* Drei miteinander verbundene Schwungräder.
* Eine Geschwindigkeitsanzeige am unteren Bildschirmrand.
* Kleine hydraulische Druckanzeigen.
* Anzeige des aktuellen Ankerpunkts.
* Visuelles Feedback über die Stärke der nächsten Notbremsung.

Bei hoher Geschwindigkeit beginnen die HUD-Elemente orange zu glühen.

### Patch

Patch besitzt ein freundliches, technisch verspieltes HUD.

* Kleine technische Zeichnung seines Mechs.
* Drei sichtbare Komponentenplätze.
* Aktuelle Konstruktionen.
* Verbleibende Lebenspunkte der Geräte.
* Aktuelle Bauauswahl.
* Kleine Gesichter seiner Roboter.

Wenn Buddy zerstört wird, erscheint ein kleines trauriges Robotersymbol.

---

## 21. Fadenkreuz

Das Fadenkreuz ist ebenfalls individuell.

| Held | Gestaltung |
|---|---|
| Ricochet | Kleiner Mittelpunkt mit vier dynamischen Linien |
| Ballast | Zwei mechanische Klammern |
| Patch | Kreisförmiges Werkzeugvisier |

### Dynamisches Verhalten

* Wird beim Schießen abhängig von der tatsächlichen Streuung größer.
* Verkleinert sich beim Zielen.
* Zeigt gültige Interaktionspunkte an.
* Bestätigt Treffer und Zielarten.
* Zeigt bei Patch heilbare Verbündete.
* Zeigt bei Ballast erreichbare Ankerpunkte.
* Zeigt bei Ricochet geeignete Reflexionsflächen.

Größe, Farbe, Deckkraft und Form sollten einstellbar sein.

---

## 22. Infinity-Interface

Infinity bekommt eine stärkere violette und kosmische Bildsprache.

### Anzeige während eines Runs

* Aktuelle Ebene.
* Aktuelle Realität.
* Laufzeit.
* Aether-Fragmente.
* Aktive Anomalie.
* Nächste Boss-Ebene.
* Kompakte Übersicht der aktiven Verbesserungen.

### Auswahl einer Verbesserung

Nach einer erfolgreich abgeschlossenen Ebene öffnen sich drei große Karten.

Jede besitzt:

* Eigenes illustriertes Symbol.
* Namen.
* Seltenheitsfarbe.
* Kurze Beschreibung.
* Tatsächliche Werteveränderung.
* Aktuelle Stapelanzahl.
* Hinweise auf Synergien.

### Beispiel

| 🔵 RÜCKPRALL | 🟣 SPLITTERMUNITION | 🟡 KUGELGEWITTER |
|---|---|---|
| Selten | Episch | Legendär |
| Abpraller behalten 75 % Schaden | Abpraller teilen sich in zusätzliche Projektile | Kritische Treffer erzeugen weitere Geschosse |
| 0/1 | 0/1 | 0/1 |

Bei der Auswahl einer legendären Verbesserung zerbricht die Karte in goldene geometrische Fragmente, die in den Charakter fliegen.

Göttliche Verbesserungen erhalten eine eigene Inszenierung.

### Build-Übersicht

Mit Tab kann der Spieler seinen aktuellen Build betrachten.

* Alle Verbesserungen.
* Aktive Synergien.
* Tatsächlicher Schaden.
* Bewegungsgeschwindigkeit.
* Heilungsleistung.
* Aktuelle Modifikatoren.
* Dominierende göttliche Domäne.

Die Übersicht könnte wie ein sich entwickelndes Sternbild aufgebaut sein, in dem miteinander kombinierbare Fähigkeiten verbunden werden.

---

## 23. Missionsabschluss

Nach einer gewonnenen Mission würde ich einen hochwertigen Abschlussbildschirm einbauen.

### Siegesanimation

Das gesamte Team steht in einer Szene am Schauplatz der Mission.

Ricochet dreht sein Gewehr.

Ballast faltet die Arme.

Patch versucht, sich vor beide zu stellen, damit man ihn auf dem Gruppenbild sehen kann.

### Persönliche Auszeichnungen

Jeder Spieler erhält passende Auszeichnungen für seine Leistung.

| Auszeichnung | Bedingung |
|---|---|
| Unaufhaltsam | Besonders viele erfolgreiche Rammen |
| Lebensretter | Verbündete vor einem Niederschlag bewahrt |
| Trickshot | Außergewöhnliche Querschläger |
| Ingenieur | Besonders effektive Konstruktionen |
| Luftakrobat | Viele erfolgreiche Luftangriffe |
| Schutzengel | Besonders viel Schaden verhindert |
| Improvisation | Kreative Nutzung der Umgebung |
| Entdecker | Versteckte Geschichten gefunden |

Ich würde bewusst auch Schutz, Heilung und kreative Leistungen hervorheben.

### Highlight-System

Das Spiel merkt sich besonders spektakuläre Momente.

Beispielsweise:

* Ballast rammt mehrere Gegner über eine Kreuzung.
* Patch rettet beide Teammitglieder gleichzeitig.
* Ricochet trifft mehrere Gegner mit einer reflektierten Salve.
* Zwei Helden kombinieren ihre Ultimates.

Für eine spätere Version könnten diese Ereignisse über aufgezeichnete Spielzustände als kurze Wiederholung gezeigt werden.

---

## 24. Kleine Komfortfunktionen

Diese Funktionen wirken unspektakulär, sind aber für die Qualität des Spiels extrem wichtig.

* Frei belegbare Tasten.
* Einstellbare Mausempfindlichkeit.
* Separate Sensitivität beim Zielen.
* Anpassbares FOV.
* Abschaltbare Kamerawackler.
* Abschaltbare Bewegungsunschärfe.
* Einstellbare Comic-Effekte.
* Farbenblindheitsoptionen.
* Untertitel mit Sprechernamen.
* Einstellbare HUD-Größe.
* Controller-Unterstützung.
* Individuelles Fadenkreuz.
* Auto-Sprint.
* Automatisches Nachladen.
* Halten oder Umschalten für Fähigkeiten.
* Sofortiger Neustart ab Checkpoint.
* Überspringbare Zwischensequenzen.
* Wiederholbare Dialoge.
* Direktes Ausprobieren eines Helden aus der Galerie.

---

## 25. Technische Umsetzung im bestehenden Shooter

Für unser Browsergame würde ich die Oberfläche weiterhin mit einer Kombination aus Three.js, HTML und CSS entwickeln.

| Bereich | Technologie |
|---|---|
| 3D-Hauptmenü | Three.js |
| Charaktermodelle | Blender / GLB |
| Charakteranimationen | Skeletal Animation / AnimationMixer |
| Menüoberfläche | HTML und CSS |
| Symbole | Eigene SVG-Grafiken |
| HUD | HTML, CSS und SVG |
| Partikeleffekte | GPU-Instancing und eigene Shader |
| Animationen der Oberfläche | CSS und Web Animations API |
| Einstellungen | Versionierter lokaler Speicher |
| Soundeffekte | Web Audio API |
| Gamepad | Gamepad API |
| Physik | Jolt und bestehende Kollisionslogik |

### Performance-Ziele

| Bereich | Entwicklungsziel |
|---|---|
| Hauptmenü | Stabile 60 FPS |
| Gameplay | Mindestens 60 FPS auf den Referenzgeräten |
| Menüreaktion | Unter 100 ms bei bereits geladenen Inhalten |
| Heldenwechsel | Unter 250 ms bei vorgeladenen Modellen |
| Eingabeverarbeitung | Im nächsten Simulationsschritt |
| Menüanimationen | 150–300 ms |
| Tab-Wechsel | Sofortige visuelle Rückmeldung |

Die Werte müssen wir später im tatsächlichen Build messen.

---

## 26. Was wir zuerst perfektionieren sollten

| Priorität | System | Wichtigkeit |
|---|---|---|
| 1 | Movement und Kameragefühl | 10/10 |
| 2 | Gunplay und Trefferfeedback | 10/10 |
| 3 | Waffenmodelle und Animationen | 10/10 |
| 4 | Individuelles Heldengefühl | 10/10 |
| 5 | Sounddesign | 10/10 |
| 6 | Hauptmenü und Heldenauswahl | 9/10 |
| 7 | Ingame-HUD | 9/10 |
| 8 | Gegnerreaktionen | 9/10 |
| 9 | Infinity-Verbesserungsauswahl | 9/10 |
| 10 | Siegesanimationen und Highlights | 7/10 |

Mein Qualitätsmaßstab für PANTHEON wäre folgender Test:

Wir erstellen einen Trainingsbereich mit einer Straße, einer Wand, einem Hochbahnträger, einem Fahrzeug und fünf Trainingsrobotern.

Keine Story. Keine Erfahrungspunkte. Keine Freischaltungen.

Wenn man dort freiwillig 20 Minuten verbringt, weil das Schwingen mit Ballast, die Trickschüsse mit Ricochet und die Konstruktionen von Patch so viel Spaß machen, dann haben wir das richtige Fundament für unser Spiel.

Diese detaillierte Ausarbeitung ist zunächst ein Designkonzept. Die neuen Movement-Werte, Menüabläufe und Animationen sind noch nicht im Repository umgesetzt oder gespeichert.
