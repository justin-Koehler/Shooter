# PANTHEON – Gameplay & Game Design

> **Hinweis (30.12.2026):** Dieses Dokument ist Justins Spieldesign im Wortlaut. Seither gilt: Statt Ricochet ist der überarbeitete **Funke** spielbar, der Feuerwehrmann Jonas mit Sturmgewehr und Axt. **Ballast und Patch** sind als spielbare Helden vorerst pausiert. Die Abschnitte zu Ricochet beschreiben deshalb Bausteine, die für Funke angepasst werden; die Abschnitte zu Ballast und Patch gelten erst nach deren Wiederaufnahme. Die Geschichte dazu steht in [story/genesis-kampagne-funke.md](story/genesis-kampagne-funke.md).

Ich würde PANTHEON so entwickeln, dass es drei unterschiedliche Arten von Spielern dauerhaft begeistert.

* Spieler, die einfach eine spektakuläre Story erleben möchten.
* Spieler, die Movement, Fähigkeiten und Kampfsystem perfektionieren möchten.
* Spieler, die in Infinity völlig absurde Builds erschaffen und Herausforderungen meistern möchten.

Das wichtigste Ziel ist, dass bereits das reine Spielen Spaß macht, auch ohne Belohnungen, Erfahrungspunkte und Story.

---

## 1. Das fundamentale Spielgefühl

### Movement

Die Bewegung muss schnell, flüssig und direkt sein. Jeder Spieler soll das Gefühl haben, einen außergewöhnlichen Charakter zu kontrollieren.

#### Allgemeine Mechaniken

| Mechanik | Funktion |
|---|---|
| Sprint | Schnelle Fortbewegung ohne Ausdauerverbrauch |
| Slide | Rutschen unter Hindernissen und durch Gegnergruppen |
| Vaulting | Automatisches Überwinden kleiner Hindernisse |
| Mantling | Hochziehen an erreichbaren Kanten |
| Air Control | Kontrollierte Richtungsänderungen in der Luft |
| Coyote Time | Kurzes Sprungfenster nach Verlassen einer Kante |
| Jump Buffer | Kurz vor der Landung eingegebene Sprünge werden gespeichert |
| Momentum | Geschwindigkeit bleibt bei bestimmten Manövern erhalten |
| Höhenvorteil | Dächer, Balkone und Hochbahnen sind taktisch nutzbar |
| Umgebungsinteraktion | Fahrzeuge, Sprungflächen und bewegliche Objekte beeinflussen Bewegung |

Der normale Slide sollte für Ricochet besonders stark sein. Ballast und Patch erhalten jeweils eine eigene Variante der schnellen Fortbewegung.

#### Erste Testwerte

| Eigenschaft | Ricochet | Ballast | Patch |
|---|---|---|---|
| Laufgeschwindigkeit | 6,5 m/s | 5,5 m/s | 6 m/s |
| Sprint | 9 m/s | 8–17 m/s | 8,5 m/s |
| Normale Sprunghöhe | 1,4 m | 1,2 m | 1,6 m |
| Maximale Spezialbewegung | 15 m/s | 28 m/s | 16 m/s |
| Coyote Time | 120 ms | 120 ms | 150 ms |

Das sind Ausgangswerte für Spieltests.

#### Besonders wichtig

* Keine gewöhnlichen Fallschäden.
* Keine unnötigen Ausdauerbalken.
* Keine langen Aufstehanimationen.
* Keine kleinen Bordsteine, an denen man hängen bleibt.
* Fähigkeiten müssen mit Bewegung kombinierbar sein.
* Bewegungsfähigkeiten sollten möglichst selten die Kontrolle über die Kamera übernehmen.

---

## 2. Gunplay und Treffergefühl

Ein einziger Treffer muss bereits befriedigend sein.

Dafür würde ich ein mehrschichtiges Feedbacksystem entwickeln.

### Wenn der Spieler schießt

* Kurzer mechanischer Rückstoß der Waffe.
* Leichte Bewegung der Hände.
* Stilisiertes Mündungsfeuer.
* Sichtbare Patronenhülsen, sofern die Waffe solche verwendet.
* Unterschiedliche Schussgeräusche je nach Umgebung.
* Kurze Lichtreflexion auf der Umgebung.
* Dezente Kamerabewegung.

### Wenn der Spieler trifft

| Treffer | Visuelles Feedback | Akustisches Feedback |
|---|---|---|
| Normal | Weißer Hitmarker | Kurzes Klicken |
| Kritisch | Gelber Hitmarker | Heller metallischer Ton |
| Rüstung | Blaue Funken | Dumpfer Metallschlag |
| Rüstungsbruch | Zerbrechende Fragmente | Markantes Knacken |
| Schild | Hexagonale Welle | Elektrisches Summen |
| Eliminierung | Vergrößerter Hitmarker | Kurzer Bestätigungston |
| Querschläger | Türkisfarbener Winkel | Heller Ping |
| Heilung | Mintgrüner Impuls | Warmer Bestätigungston |

### Impact Frames

Bei besonders mächtigen Angriffen würde ich für wenige Frames einen Comic-Effekt einbauen.

Beispielsweise wenn Ballast einen Gegner mit maximaler Geschwindigkeit trifft.

* Kurzzeitig stark erhöhter Kontrast.
* Schwarze und gelbe Strahlen.
* Gezeichnete Schockwelle.
* Kurzer visueller Hitstop.
* Anschließend fliegen Trümmer und Partikel auseinander.

Im Koop bleibt die eigentliche Simulation dabei aktiv.

### Gegner reagieren physisch

* Ein getroffener Arm schlägt zurück.
* Panzerplatten lösen sich.
* Roboter verlieren Funken und Bauteile.
* Schwere Treffer drücken Gegner sichtbar zurück.
* Gegner können durch Schaufenster und zerstörbare Absperrungen geschleudert werden.
* Ein beschädigter Roboter versucht, sein Gleichgewicht wiederzufinden.

---

## 3. Unsere drei Helden im Detail

### 🔵 RICOCHET – Gott der kinetischen Energie

Rolle: Damage
Einstieg: ★☆☆☆☆
Meisterung: ★★★★☆

#### Persönlichkeit

Selbstbewusst, spontan, sarkastisch und gelegentlich etwas überfordert.

Ricochet ist der menschlichste Zugang zur Welt von PANTHEON.

#### Aussehen

* Kurze dunkle Haare.
* Bartstoppeln.
* Orangefarbene Pilotenjacke.
* Cremeweiße und dunkelblaue Panzerung.
* Mechanischer rechter Arm.
* Türkisfarbene Energieleitungen.
* Sechs Energiezellen an seinem Sturmgewehr.

#### Fähigkeiten

| Taste | Fähigkeit | Beschreibung |
|---|---|---|
| LMB | Impulsgewehr | Vollautomatisches Sturmgewehr |
| RMB | Präzisionsvisier | Leichte Vergrößerung und höhere Präzision |
| Shift | Powerslide | Schneller Slide mit zwei Ladungen |
| E | Impulsgranate | Explosiver Rückstoß und Granatensprünge |
| R | Nachladen | Schneller Magazinwechsel |
| Q | Bulletstorm | Acht Sekunden kinetische Überladung |

#### Passive – Querschläger

Kugeln können von geeigneten Oberflächen abprallen.

Die Oberfläche bestimmt das Verhalten.

| Material | Verhalten |
|---|---|
| Stahl | Starker kontrollierter Abpraller |
| Beton | Schwächerer Abpraller |
| Glas | Durchschlag |
| Holz | Absorption oder begrenzter Durchschlag |
| Aether | Besondere Richtungsänderung |

Beim Anvisieren erscheint eine kurze Vorschau des Abprallwinkels.

#### Awakening – Bulletstorm

Sechs Energiezellen werden durch folgende Aktionen geladen.

* Direkter Schaden.
* Erfolgreiche Querschläger.
* Treffer während eines Slides.
* Mehrfachtreffer durch Granaten.
* Präzisionstreffer.

Während Bulletstorm:

* Unbegrenzte Munition.
* Erhöhte Feuerrate.
* Drei mögliche Abpraller.
* Kein Schadensverlust bei Reflexionen.
* Schnellere Bewegung.

#### Was soll besonders Spaß machen?

Ricochet soll sich wie der Held eines übertriebenen Actionfilms spielen.

Der Spieler rutscht unter einer Absperrung hindurch, wirft eine Granate vor seine Füße, katapultiert sich auf ein Taxi und trifft einen Schildträger über die Wand hinter ihm.

Anfänger können ihn sofort spielen. Erfahrene Spieler lernen die Geometrie jeder Map auswendig.

---

### 🟡 BALLAST – Gott der Bewegung

Rolle: Tank
Einstieg: ★★★☆☆
Meisterung: ★★★★★

#### Persönlichkeit

Ruhig, väterlich, bodenständig und beschützend.

Der größte und massivste Charakter der Gruppe besitzt die sanfteste Persönlichkeit.

#### Aussehen

* Rund 2,35 Meter groß im Exoskelett.
* Dunkelblauer Industriestahl.
* Sicherheitsgelbe Schutzplatten.
* Gigantische hydraulische Unterarme.
* Drei rotierende Schwungräder.
* Magnetische Arbeitsstiefel.
* Die Zeichnung seiner Tochter auf der Brust.

#### Fähigkeiten

| Taste | Fähigkeit | Beschreibung |
|---|---|---|
| LMB | Kolbenfäuste | Dreiteilige Schlagkombination |
| RMB | Schienenbrecher | Aufladbarer Faustschlag |
| Shift | Stahlseil | An Oberflächen festhaken und schwingen |
| E | Notbremsung | Schwung in Schild und Druckwelle umwandeln |
| Space | Hydrauliksprung | Sprungweite abhängig vom Momentum |
| Q | Entgleisung | Extreme Geschwindigkeit und Wandabpraller |

#### Passive – Momentum

Ballast entwickelt mit zunehmender Bewegung immer mehr kinetische Energie.

| Geschwindigkeit | Effekt |
|---|---|
| 0–5 m/s | Normale Nahkampfangriffe |
| 5–10 m/s | Verstärkte Faustschläge |
| 10–15 m/s | Schulterramme und Rückstoß |
| 15–20 m/s | Durchbricht leichte Hindernisse |
| Über 20 m/s | Maximale Einschlagswirkung |

#### Besondere Mechanik – Physikalisches Schwingen

Ballast befestigt sein Stahlseil an einer Oberfläche.

Der Spieler kann durch seitliche Bewegung einen Kreis um den Anker ziehen und Geschwindigkeit aufbauen.

Beim Loslassen behält er seinen Schwung.

Mögliche Kombinationen:

* Um einen Laternenmast schwingen.
* Von der Hochbahn abspringen.
* Einen Gegner durch ein Schaufenster rammen.
* Mit einem geladenen Faustschlag landen.
* Mit der Notbremsung Verbündete schützen.

#### Awakening – Entgleisung

Die drei Schwungräder stehen für drei Leistungen.

* Antrieb: Geschwindigkeit erfolgreich aufbauen.
* Einschlag: Gegner mit ausreichend Momentum treffen.
* Trägheit: Schwung für einen erfolgreichen Schutzmoment einsetzen.

Sind alle aktiviert, öffnen sich seine Kühlschlitze.

Die Maschinen beginnen zu glühen.

Ballast stößt ein gewaltiges, an ein Zughorn erinnerndes Signal aus.

Für acht Sekunden kann er von Wänden abprallen und seine Geschwindigkeit nahezu ungehindert steigern.

#### Was soll besonders Spaß machen?

Ballast soll das befriedigendste Movement des Spiels besitzen.

Ein richtig guter Ballast-Spieler kann durch eine komplette Straße navigieren, ohne jemals vollständig anzuhalten.

---

### 🟠 PATCH – Gott der Konstruktion

Rolle: Support
Einstieg: ★★☆☆☆
Meisterung: ★★★★☆

#### Persönlichkeit

Neugierig, höflich, optimistisch und unfreiwillig lustig.

Patch versteht menschliche Verhaltensweisen häufig falsch.

#### Aussehen

* Etwa 1,20 Meter groß.
* Runde, kompakte Körperform.
* Cremeweißes Gehäuse.
* Orangefarbene Kunststoffelemente.
* Schwarzes Gesichtsdisplay.
* Animierte mintgrüne Augen.
* Überdimensionierter Werkzeugrucksack.
* Kleine magnetische Füße.

#### Fähigkeiten

| Taste | Fähigkeit | Beschreibung |
|---|---|---|
| LMB | Nagelpistole | Heilt Verbündete und beschädigt Gegner |
| RMB | Magnetgreifer | Eigene Konstruktionen zurückholen |
| Shift | Magnetstiefel | Wände und Decken entlanglaufen |
| E | Konstruktion | Gerät platzieren |
| Space | Magnetstoß | Von Oberflächen abstoßen |
| Q | Eigenbau | Selbst zusammengestellten Mech aktivieren |

#### Seine Konstruktionen

| Gerät | Aussehen | Funktion |
|---|---|---|
| Medi | Kleine schwebende Kugel mit zwei Flügeln | Automatische Heilung |
| Buddy | Kleiner zweibeiniger Geschützturm | Automatisches Feuer |
| Bumper | Gelb-schwarze Federplattform | Katapultiert Spieler |
| Dome | Dreibeiniger Projektor | Erzeugt eine Schutzkuppel |

Patch kann zwei Geräte gleichzeitig betreiben.

Die Geräte lassen sich auf dem Boden, an Wänden und teilweise auf Ballast montieren.

#### Awakening – Eigenbau

Patch baut seinen eigenen Kampfmech zusammen.

Antrieb

| Variante | Eigenschaft |
|---|---|
| Hydraulikbeine | Hoher Sprung und stabiler Stand |
| Düsenantrieb | Schweben und schnelle Richtungswechsel |

Bewaffnung

| Variante | Eigenschaft |
|---|---|
| Minigun | Dauerfeuer gegen viele Gegner |
| Raketenwerfer | Explosiver Flächenschaden |

Unterstützung

| Variante | Eigenschaft |
|---|---|
| Schildgenerator | Große bewegliche Schutzkuppel |
| Heilungssystem | Reparaturwellen für Verbündete |

Damit entstehen acht unterschiedliche Mechs.

Patch sammelt die Komponenten durch erfolgreiche Heilungen, Kampfhilfe und sinnvolle Verwendung seiner Geräte.

#### Was soll besonders Spaß machen?

Patch besitzt die größte kreative Freiheit.

Ein Spieler kann an der Decke hängen, seine Verbündeten heilen und gleichzeitig ein Geschütz auf Ballasts Rücken montieren.

Dann verwandelt sich der kleinste Held der Gruppe in einen vier Meter hohen Kampfroboter.

---

## 4. Dynamische Teammechaniken

### Kombinierte Fähigkeiten

| Kombination | Ergebnis |
|---|---|
| Ballast + Buddy | Mobiler Geschützturm |
| Ballast + Medi | Bewegliche Heilungsstation |
| Ballast + Bumper | Extrem weiter Katapultsprüng |
| Ricochet + Bumper | Luftangriffe und Granatenkombinationen |
| Ricochet + Dome | Speziell markierte Reflektionsflächen für Trickschüsse |
| Patch + Impulsgranate | Geräte werden gezielt umpositioniert |
| Ballast + Impulsgranate | Zusätzlicher kontrollierter Geschwindigkeitsschub |

### Divine Fusion – Gemeinsame Ultimates

Eine spätere Erweiterung, die ich besonders spannend finde.

#### Ricochet + Ballast – Railgun

Ballast lädt seine Bewegungsenergie auf.

Ricochet verbindet sein Gewehr mit Ballasts Reaktor.

Gemeinsam erzeugen sie einen gewaltigen kinetischen Energiestrahl.

#### Ballast + Patch – Juggernaut

Patchs Mech verbindet sich mit Ballasts Exoskelett.

Ballast steuert Bewegung und Nahkampf.

Patch kontrolliert Türme, Schilde und Raketen.

#### Patch + Ricochet – Bullet Factory

Patch erzeugt mehrere schwebende Reflektoren.

Ricochets Projektile springen zwischen ihnen und verteilen sich über den Kampfbereich.

#### Alle drei – PANTHEON

Ein besonderes Ereignis für Bosskämpfe.

Ballast liefert die Energie, Patch konstruiert den Reaktor und Ricochet kontrolliert dessen Entladung.

Alle drei Spieler erhalten währenddessen eine eigene aktive Aufgabe.

---

## 5. Die Gegner

Ich würde drei große visuell und spielerisch unterschiedliche Gegnerfamilien entwickeln.

| Fraktion | Spielgefühl |
|---|---|
| AEGIS | Taktische Kämpfe, Deckung, Formation |
| Hollow | Chaos, Geschwindigkeit, Kreaturen und Masse |
| Correctors | Rätsel, Präzision und veränderte Spielregeln |

---

## 6. AEGIS – Die Quarantänetruppe

### Gemeinsames Design

* Cremeweiße bis hellgraue Panzerung.
* Schwarze mechanische Gelenke.
* Rote horizontale Visiere.
* Orangefarbene Sicherheitsmarkierungen.
* Klare, überzeichnete Formen.
* Unterschiedliche Körperproportionen je nach Funktion.

Sie sollen wie eine futuristische, standardisierte Einsatztruppe wirken.

### 6.1 Trooper

Leben: 120
Gefahr: ★☆☆☆☆

Aussehen

Ein normal großer Soldat mit kompaktem Helm, leichter Brustpanzerung und kurzem Sturmgewehr.

Verhalten

* Erscheint meistens in Zweier- oder Dreiergruppen.
* Sucht hinter Fahrzeugen Schutz.
* Feuert kurze Salven.
* Wechselt nach mehreren Salven die Position.
* Versucht den Spieler einzukreisen.
* Reagiert auf den Tod seiner Kameraden.

Besonderheit

Wenn ein Trooper seine Rüstung verliert, verändert sich sein Verhalten. Er wird vorsichtiger und sucht Unterstützung.

Spielspaß: Ein schneller, befriedigender Standardgegner, der den Spieler mächtig fühlen lässt.

### 6.2 Bulwark

Leben: 300
Schild: 450
Gefahr: ★★☆☆☆

Aussehen

Breite Schultern, schwere Beinpanzerung und ein fast körpergroßer rechteckiger Energieschild.

Eine kleine Sichtöffnung im Schild zeigt sein rotes Visier.

Verhalten

* Bewegt sich langsam auf den Spieler zu.
* Schützt andere Trooper.
* Schiebt den Spieler mit Schildstößen zurück.
* Richtet sich auf die aktuell größte Bedrohung aus.

Kontermöglichkeiten

* Ricochet schießt über eine Wand hinter ihn.
* Ballast durchbricht seine Haltung.
* Patch platziert einen Geschützturm oberhalb des Schildes.
* Jeder Held kann ihn flankieren oder den Schild beschädigen.

### 6.3 Hound

Leben: 80
Gefahr: ★★☆☆☆

Aussehen

Ein vierbeiniger Roboterhund mit langen mechanischen Beinen, einem kleinen gepanzerten Kopf und einem leuchtenden roten Sensor.

Verhalten

* Rennt seitlich um den Spieler.
* Springt über Fahrzeuge.
* Versteckt sich kurz hinter Deckungen.
* Kündigt seinen Angriff durch ein mechanisches Knurren an.
* Springt anschließend auf seine Zielposition.

Verfehlt er sein Ziel, gerät er kurz ins Rutschen.

Besonderheit

Mehrere Hounds versuchen, den Spieler aus verschiedenen Richtungen unter Druck zu setzen. Ihre Sprünge werden zeitlich versetzt.

### 6.4 Marksman

Leben: 100
Gefahr: ★★★☆☆

Aussehen

Schmale, hochgewachsene Silhouette mit verlängertem Visier, leichtem Umhang und einem großen Präzisionsgewehr.

Verhalten

* Positioniert sich auf Balkonen und Dächern.
* Erfasst sein Ziel mit einem sichtbaren Laser.
* Schießt nach einer kurzen eindeutigen Warnung.
* Wechselt anschließend seine Position.

Sein Laser verändert während des Zielens die Intensität und Form.

Der Spieler kann seinen Schuss durch Deckung, Bewegung oder einen Treffer unterbrechen.

### 6.5 Engineer

Leben: 175
Gefahr: ★★★☆☆

Aussehen

Technischer Einsatzanzug mit großem mechanischem Rucksack und zwei zusätzlichen Reparaturarmen.

Verhalten

* Bleibt hinter anderen Einheiten.
* Repariert beschädigte Rüstungen.
* Stellt kleine Geschütztürme auf.
* Reaktiviert ausgewählte zerstörte Roboter.
* Flieht bei direktem Nahkampfdruck.

Besonderheit

Seine Reparaturverbindungen sind deutlich sichtbar.

Nach seiner Eliminierung kann Patch unter bestimmten Bedingungen eines seiner Geräte vorübergehend übernehmen.

### 6.6 Breacher

Leben: 400
Gefahr: ★★★☆☆

Aussehen

Ein schwer gepanzerter Soldat mit breitem Schutzvisier, hydraulischen Beinen und einer massiven Schrotflinte.

Verhalten

* Durchbricht leichte Deckungen.
* Stürmt auf Spieler zu.
* Verwendet kurze, extrem kräftige Angriffe.
* Muss nach einer Angriffskombination seine Waffe entlüften.

Ein gefährlicher Gegner für Spieler, die sich dauerhaft an derselben Stelle verstecken.

### 6.7 Warden

Leben: 250
Gefahr: ★★★★☆

Aussehen

Schwarze Spezialpanzerung mit weißen Platten und einem leuchtenden Aether-Unterdrücker auf dem Rücken.

Verhalten

Erzeugt einen sichtbaren Bereich, in dem übernatürliche Fähigkeiten abgeschwächt werden.

Primärwaffen und grundlegende Fortbewegung bleiben verfügbar.

Der Generator besitzt eine sichtbare Schwachstelle.

Wichtig: Dieser Gegner darf nur sparsam eingesetzt werden. Die einzigartigen Fähigkeiten sind einer der Hauptgründe, PANTHEON zu spielen.

### 6.8 Commander

Leben: 350
Gefahr: ★★★★☆

Aussehen

Weiß-schwarze Offiziersrüstung, asymmetrische Schulterplatten, goldene Rangabzeichen und ein holografisches Kommandoarmband.

Verhalten

* Koordiniert flankierende Angriffe.
* Befiehlt Troopern, Deckung zu wechseln.
* Fordert begrenzte Verstärkung an.
* Markiert gefährliche Spieler.
* Zieht sich bei Verlust seines Trupps zurück.

Fällt er, verlieren seine unterstellten Einheiten kurzfristig ihre koordinierte Formation.

---

## 7. THE HOLLOW – Die Verlorenen

### Gemeinsames Design

Die Hollow bestehen aus verschmolzenen Menschen, Tieren, Gegenständen und alternativen Realitäten.

* Dunkelviolette Körper.
* Leuchtende Aether-Risse.
* Schwebende Körperfragmente.
* Teilweise durchsichtige Gliedmaßen.
* Unvollständige Gesichter.
* Zeitversetzte Bewegungen.

Ich würde sie unheimlich und tragisch gestalten, mit stilisierter Darstellung und ohne übermäßige Gewaltdetails.

### 7.1 Drifter

Leben: 90

Ein humanoides Wesen mit langen Armen und einem unvollständigen Oberkörper.

Es bewegt sich zunächst langsam und überwindet dann kurze Entfernungen durch einen Raumriss.

An seiner Zielposition erscheint vorher eine violette Verzerrung.

Gefühl: Der Spieler muss aufmerksam bleiben.

### 7.2 Crawler

Leben: 45

Eine kleine, spinnenartige Kreatur aus mehreren schwebenden Gliedmaßen.

* Läuft über Wände und Decken.
* Springt zwischen Gebäuden.
* Greift bevorzugt aus ungewöhnlichen Winkeln an.
* Erscheint in kleinen Schwärmen.

Gefühl: Schnelle Zielwechsel und vertikale Kämpfe.

### 7.3 Splinter

Leben: 130

Ein aufgeblähtes Wesen mit mehreren leuchtenden Kernen.

Beim Tod zerfällt es in drei kleinere Kreaturen.

Wer seine Kerne vorher zerstört, verhindert die Teilung.

### 7.4 Screamer

Leben: 100

Ein schwebendes Wesen mit einem trichterförmigen Kopf und mehreren ineinanderliegenden Gesichtsmasken.

Es erzeugt eine aufladende Schallwelle.

* Alarmiert andere Hollow.
* Lockt Verstärkung an.
* Verändert kurzzeitig die akustische Wahrnehmung.
* Kann während des Aufladens unterbrochen werden.

### 7.5 Maw

Leben: 350–1.200

Eine schwere, instabile Kreatur mit mehreren kreisenden Körpersegmenten.

Sie absorbiert besiegte Hollow und wächst mit jeder aufgenommenen Masse.

Je länger sie lebt, desto gefährlicher wird sie.

### 7.6 Weaver

Leben: 180

Eine schwebende Gestalt mit langen geometrischen Armen und violetten Fäden.

Sie verbindet mehrere Hollow miteinander.

* Verteilt Schaden zwischen verbundenen Zielen.
* Kann einzelne Gegner vorübergehend stabilisieren.
* Sichtbare Verbindungen lassen sich durch Distanz oder Hindernisse unterbrechen.

### 7.7 Revenant

Leben: 220

Ein Wesen, dessen Körper permanent zwischen mehreren Bewegungszuständen wechselt.

Nach seiner Eliminierung wiederholt ein Nachbild seine letzten fünf Sekunden.

Der Spieler muss sich an die vorherige Angriffsbewegung erinnern.

### 7.8 The Collector

Leben: Variabel

Beginnt als kleiner humanoider Aether-Kern.

Während des Kampfes zieht er Umgebungsgegenstände an.

* Fahrräder.
* Klimaanlagen.
* Hydranten.
* Autos.
* Verkaufsstände.
* Straßenlaternen.

Sein Körper entsteht während des Kampfes tatsächlich aus diesen Komponenten.

Je nach eingesammelten Gegenständen erhält er unterschiedliche Angriffe.

---

## 8. THE CORRECTORS – Die Korrektoren

### Gemeinsames Design

Diese Gegner sollen majestätisch, fremdartig und intelligent wirken.

* Weißes Porzellan.
* Schwarze Leerräume.
* Goldene geometrische Linien.
* Perfekte Symmetrie.
* Schwebende Körperteile.
* Bewegungen ohne sichtbare Muskel- oder Motorarbeit.

Ihre Angriffe werden durch geometrische Formen angekündigt.

| Gegner | Aussehen | Mechanik |
|---|---|---|
| Observer | Schwebender goldener Augenring | Markiert Spieler und verfolgt sie |
| Divider | Drei rotierende Steinplatten | Teilt die Arena mit Energiewänden |
| Mirror | Humanoide Spiegelgestalt | Reflektiert Angriffe aus markierter Richtung |
| Eraser | Schwarzer Würfel mit goldenen Armen | Entfernt ausgewählte Deckungen temporär |
| Repeater | Unvollständige Kopie eines Helden | Imitiert zuletzt eingesetzte Standardfähigkeiten |
| Anchor | Schwebender Obelisk | Stabilisiert einen Raum und begrenzt Spezialbewegungen |
| Collector | Mehrere ineinanderliegende Ringe | Speichert Projektile und entlädt sie |
| Architect | Große Gestalt mit sechs Armen | Verändert Plattformen und Laufwege |

Den Corrector namens Collector würde ich zur besseren Unterscheidung vom Hollow-Boss in Reservoir umbenennen.

### Drei besonders außergewöhnliche Gegner

#### The Photographer

Ein schwebendes Wesen mit einer gigantischen Kameralinse.

Es fotografiert einen Bereich.

Fünf Sekunden später wird der Zustand dieses Bereichs wiederhergestellt.

Der Spieler kann das bewusst nutzen, um eine zerstörte Plattform wiederherzustellen oder einen Gegner an seine alte Position zurückzubringen.

#### The Conductor

Ein gigantischer Schaffner, dessen Körper mit einem U-Bahn-Waggon verschmolzen ist.

Er kontrolliert ein Netz aus geisterhaften Bahngleisen und lässt ganze Züge durch die Arena fahren.

#### The Judge

Eine sechsarmige, vier Meter hohe Gestalt mit einer rotierenden geometrischen Krone.

Alle 20 Sekunden führt sie eine neue Kampfregel ein.

Sie ist einer der anspruchsvollsten Gegner des Spiels.

---

## 9. INFINITY – Der Endlosmodus

### Das Grundkonzept

Infinity soll ein vollständiges zweites Spielerlebnis werden.

Die Geschichte erklärt den Modus durch Expeditionen in instabile Parallelwelten.

Jeder Durchlauf führt die Spieler durch eine andere Version von New York.

Eine Welt, in der Manhattan vollständig überwuchert wurde.

Eine Welt, in der HELIOS gewonnen hat.

Eine Welt, in der sämtliche Gebäude kopfüber schweben.

Eine Welt, in der die Helden selbst zu den Antagonisten geworden sind.

### Eckdaten

| Eigenschaft | Umsetzung |
|---|---|
| Spielerzahl | 1–3 |
| Genre | Action-Roguelite |
| Kurzer Durchlauf | 15–25 Minuten |
| Langer Durchlauf | 45–90 Minuten oder länger |
| Ebenen | Endlos |
| Miniboss | Jede fünfte Ebene |
| Hauptboss | Jede zehnte Ebene |
| Verbesserungen | Nach jeder abgeschlossenen Ebene |
| Extraktion | Nach jedem Hauptboss |
| Permanente Belohnungen | Kosmetik, Meisterschaft, Archiv und Freischaltungen |

---

## 10. Der Ablauf eines Infinity-Runs

```mermaid
flowchart TD
    A["Held auswählen"] --> B["Parallelwelt betreten"]
    B --> C["Herausforderung"]
    C --> D["Eine von drei Verbesserungen"]
    D --> E{"Welche Ebene?"}
    E -->|Normal| F["Nächsten Weg wählen"]
    E -->|5, 15, 25 …| G["Miniboss"]
    E -->|10, 20, 30 …| H["Dimensionsboss"]
    G --> F
    F --> C
    H --> I["Legendäre Belohnung"]
    I --> J{"Entscheidung"}
    J -->|Extraktion| K["Belohnungen sichern"]
    J -->|Weiter| L["Neue Realität"]
    L --> C
```

In der Umsetzung bestimmt die anstehende Ebenennummer den jeweiligen Begegnungstyp. Die Belohnung erscheint nach dessen Abschluss.

### Wegentscheidungen

Nach einer Begegnung öffnen sich zwei oder drei Portale.

Der Spieler sieht vorab eine grobe Vorschau.

| Portal | Bedeutung |
|---|---|
| 🔵 Blau | Normale Begegnung |
| 🔴 Rot | Elitegegner und bessere Belohnungen |
| 🟢 Grün | Heilung oder Unterstützung |
| 🟡 Gold | Schatzkammer |
| 🟣 Violett | Anomalie |
| ⚪ Weiß | Händler |
| ⚫ Schwarz | Opfergabe |
| 🟠 Orange | Herausforderung mit Zeitlimit |

Beispielsweise entscheidet sich der Spieler zwischen einer sicheren Heilungsstation und einem gefährlichen Elitekampf mit garantierter epischer Verbesserung.

---

## 11. Die unterschiedlichen Infinity-Welten

### Welt 1 – Fallen Brooklyn

Ebenen 1–10 im beispielhaften ersten Durchlauf

Brooklyn wurde von AEGIS vollständig besetzt.

* Militärfahrzeuge.
* Kontrollpunkte.
* Barrikaden.
* Suchscheinwerfer.
* Drohnen.
* Geschlossene Geschäfte.

Boss: Goliath MK-II.

Spielgefühl: Klassisches, schnelles Shooter-Gameplay.

### Welt 2 – The Overgrowth

Ein vollständig von Pflanzen überwuchertes New York.

* Riesige Wurzeln.
* Mutierte Organismen.
* Giftige, klar markierte Flächen.
* Springende Pflanzen.
* Biologische Zwischenbosse.

Boss: Mother Earth.

Spielgefühl: Vertikalität und Kreaturenchaos.

### Welt 3 – Neon Abyss

Eine alternative, ewig nächtliche Version von Times Square.

* Neonreklamen.
* Dauerregen.
* Holografische Gegner.
* Bewegliche Werbetafeln.
* Elektrische Anomalien.

Boss: The Phantom.

Spielgefühl: Geschwindigkeit und visuelles Spektakel.

### Welt 4 – Null Gravity

Manhattan zerfällt in schwebende Inseln.

* Veränderte Schwerkraft.
* Schwebende Fahrzeuge.
* Gebäude als Plattformen.
* Luftkämpfe.
* Bewegliche Raumrisse.

Boss: The Architect.

Spielgefühl: Freiheit und spektakuläres Movement.

### Welt 5 – The Perfect World

Eine scheinbar perfekte, vollständig weiße Version von New York.

Alle Straßen sind sauber.

Alle Gebäude sind symmetrisch.

Es gibt keine Menschen.

Die Correctors haben gewonnen.

Boss: The Judge.

Spielgefühl: Unbehagen, Präzision und taktische Herausforderungen.

Nach diesen Welten entstehen zunehmend ungewöhnliche Kombinationen aus Bezirken, Gegnerfamilien und Naturgesetzen.

---

## 12. Infinity-Herausforderungen

Ich würde mindestens 15 verschiedene Raumtypen entwickeln.

| Herausforderung | Aufgabe |
|---|---|
| Extermination | Alle Gegner besiegen |
| Survival | Eine bestimmte Zeit überleben |
| Defense | Einen Generator verteidigen |
| Escort | Einen Transporter beschützen |
| Bounty | Einen Elitegegner verfolgen |
| Extraction | Aether-Fragmente sammeln und entkommen |
| Train Heist | Auf einem fahrenden Zug kämpfen |
| King of the Hill | Einen wechselnden Bereich kontrollieren |
| Blackout | Einen Bereich bei Stromausfall überstehen |
| Doppelgänger | Alternative Versionen des eigenen Teams besiegen |
| Rescue | Zivilisten retten |
| Parkour | Einen instabilen Stadtabschnitt überwinden |
| Titan | Einen gigantischen Gegner erklimmen und deaktivieren |
| Invasion | Zwei verfeindete Fraktionen überleben |
| Collapse | Einer sich auflösenden Realität entkommen |

Kein Raumtyp sollte mehrfach direkt hintereinander auftreten.

Nach zwei besonders intensiven Kämpfen würde ich eine ruhigere Phase mit Erkundung, Händler oder einer Entscheidung einplanen.

---

## 13. Das Verbesserungssystem

### Seltenheitsstufen

| Seltenheit | Funktion |
|---|---|
| ⚪ Gewöhnlich | Grundwerte verbessern |
| 🟢 Ungewöhnlich | Bestehende Fähigkeiten erweitern |
| 🔵 Selten | Neue Wechselwirkungen erzeugen |
| 🟣 Episch | Fähigkeiten stark verändern |
| 🟡 Legendär | Neue Spielmechaniken hinzufügen |
| 🔴 Göttlich | Ein Naturgesetz verändern |

### Beispiel – Ricochet

| Verbesserung | Seltenheit | Effekt |
|---|---|---|
| Großes Magazin | Gewöhnlich | Sechs zusätzliche Schuss |
| Schnellverschluss | Gewöhnlich | Schnelleres Nachladen |
| Doppelimpuls | Ungewöhnlich | Zweite Granatenladung |
| Rückprall | Ungewöhnlich | Mehr Schaden nach Reflexion |
| Pingpong | Selten | Zusätzlicher Abpraller |
| Trickshot | Selten | Querschläger laden Energiezellen schneller |
| Splittermunition | Episch | Abpraller teilen sich in mehrere Projektile |
| Bewegungsenergie | Episch | Slides erhöhen kurzfristig die Feuerrate |
| Kugelgewitter | Legendär | Kritische Treffer erzeugen zusätzliche Geschosse |
| Unendlicher Winkel | Göttlich | Projektile können zwischen geeigneten Oberflächen mehrfach reflektieren |

### Beispiel – Ballast

| Verbesserung | Seltenheit | Effekt |
|---|---|---|
| Turbolader | Gewöhnlich | Höhere Geschwindigkeit |
| Verstärkte Kolben | Gewöhnlich | Mehr Nahkampfschaden |
| Stahlseil XXL | Ungewöhnlich | Größere Hakenreichweite |
| Federkern | Ungewöhnlich | Höhere Sprünge |
| Abrissbirne | Selten | Gerammte Gegner werden zu Geschossen |
| Nachbrenner | Selten | Hinterlässt eine brennende Spur |
| Doppelanker | Episch | Zwei Enterhaken |
| Magnetschwung | Episch | Zieht leichte Gegner beim Fahren an |
| Unaufhaltsam | Legendär | Erfolgreiche Einschläge verlängern die Ultimate begrenzt |
| Schwarzer Motor | Göttlich | Maximale Einschläge erzeugen kleine Gravitationsfelder |

### Beispiel – Patch

| Verbesserung | Seltenheit | Effekt |
|---|---|---|
| Ersatzbatterie | Gewöhnlich | Längere Gerätelaufzeit |
| Feinmechanik | Gewöhnlich | Mehr Heilung |
| Starke Magnete | Ungewöhnlich | Größere Magnetreichweite |
| Ersatzteile | Ungewöhnlich | Schnellerer Gerätebau |
| Doppelwerkstatt | Selten | Zusätzliches Gerät |
| Selbstreparatur | Selten | Geräte regenerieren sich |
| Roboterschwarm | Episch | Buddy erhält kleine Begleitdrohnen |
| Mobile Fabrik | Episch | Konstruktionen können Patch folgen |
| Overengineering | Legendär | Zerstörte Roboter liefern temporäre Verbündete |
| Maschinenherrscher | Göttlich | Der Mech kann eigene Kampfdrohnen produzieren |

Diese erweiterten Kartenideen ergänzen die bereits im Report definierten 30 Startverbesserungen. Für den langfristigen Ausbau würde ich ungefähr 100–150 unterschiedliche Verbesserungen anstreben.

---

## 14. Göttliche Gesetze

Das wäre eines der wichtigsten Alleinstellungsmerkmale von Infinity.

Jeder Held kann Fähigkeiten anderer göttlicher Domänen erhalten.

| Gesetz | Effekt |
|---|---|
| Zeit | Angriffe werden zeitversetzt wiederholt |
| Raum | Projektile wechseln zwischen markierten Raumpositionen |
| Gravitation | Eliminierte Gegner erzeugen kleine Gravitationsfelder |
| Evolution | Häufig verwendete Fähigkeiten entwickeln sich weiter |
| Bewegung | Geschwindigkeit verstärkt Schaden |
| Kontrolle | Bestimmte besiegte Gegner kämpfen kurzzeitig für dich |
| Konstruktion | Elitegegner hinterlassen temporäre Geräte |
| Identität | Erfolgreiche Manöver erzeugen Doppelgänger |
| Resonanz | Wiederholte Treffer erzeugen Schallwellen |
| Stabilität | Erfolgreiche Schutzaktionen erzeugen zusätzliche Schilde |

Dadurch können sich Helden im späteren Durchlauf völlig unterschiedlich spielen.

---

## 15. Beispiel für drei verrückte Builds

### Ricochet – Der Flipperautomat

* Drei zusätzliche Querschläger.
* Splittermunition.
* Zeitversetzte Schüsse.
* Automatisches Nachladen durch Präzision.
* Gravitationsfelder bei Eliminierungen.

Ricochet feuert eine Salve in eine Menschenleere Ecke. Die Kugeln springen durch den Raum, vervielfältigen sich und treffen mehrere Gegner.

### Ballast – Der Schwarze Zug

* Dreifache Beschleunigung.
* Brennende Fahrspur.
* Doppelanker.
* Magnetische Anziehung.
* Gravitationsfelder bei Kollisionen.

Ballast rast durch die Straßen, zieht leichte Gegner hinter sich her und schleudert sie beim Einschlag auseinander.

### Patch – Die Roboterarmee

* Vier aktive Konstruktionen.
* Bewegliche Geschütztürme.
* Begleitdrohnen.
* Übernahme beschädigter Roboter.
* Drohnen produzierender Mech.

Am Ende kommandiert Patch eine kleine Armee.

Solche übermächtigen Kombinationen würde ich im Endlosmodus ausdrücklich zulassen. Technische Obergrenzen für Projektile, Gegner und automatische Effekte müssen dabei verhindern, dass das Spiel oder der Browser zusammenbricht.

---

## 16. Besondere Infinity-Ereignisse

### Der Händler

Ein mysteriöser Reisender zwischen den Realitäten.

Er sitzt manchmal in einer gewöhnlichen Bodega mitten in einer zerstörten Stadt.

Er verkauft Verbesserungen, zusätzliche Auswahlmöglichkeiten, Reparaturen und seltene Gegenstände gegen während des Runs gesammelte Aether-Fragmente.

### Die Opferkammer

Der Spieler tauscht freiwillig einen Vorteil gegen einen anderen.

| Opfer | Belohnung |
|---|---|
| 40 % maximales Leben | Starker Lebensraub |
| Ultimate | Dauerhaft abgeschwächte Ultimate |
| Eine Granatenladung | Zusätzlicher Projektilabpraller |
| Ein Geräteplatz | Alle übrigen Geräte sind deutlich stärker |
| Rüstung | Erhöhte Beweglichkeit |

### Das Echo

Der Spieler begegnet einer alternativen Version eines früheren gescheiterten Durchlaufs.

Diese Version besitzt ausgewählte Verbesserungen, die der Spieler damals verwendet hat.

Bei einem Sieg darf er eine davon übernehmen.

### Jackpot-Raum

Ein seltener Raum voller zerstörbarer Aether-Kristalle.

30 Sekunden Zeit, möglichst viel Beute einzusammeln.

Keine Gegner. Einfach Chaos, Bewegung und Belohnungen.

### Der falsche Boss

Die Spieler betreten eine gigantische Bossarena.

Dramatische Musik setzt ein.

Die Tore öffnen sich.

Ein winziger, offensichtlich überforderter Reinigungsroboter kommt heraus.

Patch erklärt ihn sofort zu einem würdigen Gegner.

Solche seltenen Überraschungen geben dem Spiel Persönlichkeit.

---

## 17. Dynamische Gegnerentwicklung

Ab höheren Ebenen erhalten einzelne Gegner Modifikatoren.

| Modifikator | Sichtbares Merkmal | Wirkung |
|---|---|---|
| Brennend | Orange Risse | Hinterlässt Feuer |
| Gepanzert | Zusätzliche Platten | Mehr Widerstand |
| Chronal | Goldene Nachbilder | Wiederholt Angriffe |
| Gespalten | Violette Körperfragmente | Teilt sich nach dem Tod |
| Magnetisch | Kreisende Metallteile | Beeinflusst Projektile |
| Flüchtig | Instabiler leuchtender Kern | Explodiert nach Vorwarnung |
| Verbunden | Sichtbare Energiefäden | Teilt Schaden |
| Umgekehrt | Schwebende Körperform | Verändert lokal die Gravitation |

Die Schwierigkeit soll durch neue Kombinationen, taktische Situationen und Raumveränderungen entstehen.

Reine Lebenspunktsteigerungen würde ich begrenzen.

---

## 18. Langzeitmotivation

### Heldenmeisterschaft

Jeder Held erhält ein eigenes Fortschrittssystem.

| Stufe | Belohnung |
|---|---|
| 5 | Sprachausgabe |
| 10 | Waffen-Skin |
| 15 | Profilbild |
| 20 | Emote |
| 25 | Persönliche Herausforderung |
| 30 | Alternative Siegesanimation |
| 40 | Charaktermission |
| 50 | Legendärer Skin |
| 75 | Neue Awakening-Effekte |
| 100 | Göttliche Erscheinungsform |

### Persönliche Herausforderungen

Ricochet

* Drei Gegner mit einer reflektierten Salve treffen.
* Einen Miniboss ausschließlich durch Querschläger besiegen.
* Während eines einzigen Slides fünf Gegner treffen.

Ballast

* Einen Stadtabschnitt ohne Stillstand durchqueren.
* Fünf Gegner mit einer Ramme treffen.
* Einen Verbündeten durch eine Notbremsung retten.

Patch

* Eine komplette Begegnung ohne Bodenkontakt absolvieren.
* Mit allen acht Mech-Konfigurationen einen Boss besiegen.
* Einen Boss ausschließlich mit Konstruktionen besiegen.

---

## 19. Kleine Spaßmechaniken, die viel ausmachen

Diese Dinge würde ich unbedingt einbauen.

### Interaktive Umgebung

* Basketballkörbe, in die man tatsächlich werfen kann.
* Hydranten, die Wasserfontänen erzeugen.
* Benutzbare Spielautomaten.
* Funktionierende Aufzüge.
* Verkaufsautomaten mit kleinen Heilgegenständen.
* Skateboards, die über Straßen rollen.
* Spielbare Klaviere.
* Fahrräder und bewegliche Einkaufswagen.
* Zerbrechende Schaufenster.
* Kleine Katzen, die man streicheln kann.

### Heldeninteraktionen

* Patch kann freiwillig auf Ballasts Schulter sitzen.
* Ballast kann Patch auf erhöhte Plattformen werfen.
* Ricochet kann Münzen in die Luft werfen und daran Trickschüsse ausprobieren.
* Patch versucht, beschädigte Straßenlaternen zu reparieren.
* Ballast kann Fahrzeuge aus dem Weg schieben.
* Helden kommentieren außergewöhnliche Leistungen ihrer Mitspieler.

### Versteckte Inhalte

* Geheimräume hinter beweglichen Bücherregalen.
* Alternative Versionen des Hauptquartiers.
* Versteckte Entwicklerzimmer.
* Seltene goldene Roboter.
* Sammelbare Zeichnungen von Mia.
* Alte Aufnahmen von HELIOS.
* Funke und Volta aus dem bisherigen Spiel als Figuren einer alternativen Realität.

Gerade den letzten Punkt fände ich schön, weil dadurch die bisherige Entwicklung von Shooter in der neuen Welt weiterlebt.

---

## 20. Worauf wir bei der Entwicklung besonders achten müssen

### Die größten Fehler, die wir vermeiden sollten

| Fehler | Unsere Lösung |
|---|---|
| Zu viele Fähigkeiten gleichzeitig | Wenige Fähigkeiten mit vielen Kombinationsmöglichkeiten |
| Gegner mit endlos viel Leben | Schwachstellen und neue Angriffsmuster |
| Unfaire Treffer | Klare akustische und visuelle Warnungen |
| Dauerhafte Kontrollverluste | Betäubungen selten und kurz halten |
| Leere Stadt | Kleine Ereignisse und interaktive Orte |
| Überladene Grafik | Effekte priorisieren und Gegner lesbar halten |
| Unverständliche Ultimate-Aufladung | Sichtbare, nachvollziehbare Zustände |
| Langweilige Upgrades | Fähigkeiten sichtbar verändern |
| Nutzloser Support im Solomodus | Patch besitzt vollständige offensive Möglichkeiten |
| Frustrierende Checkpoints | Vor Bossen und nach wichtigen Szenen speichern |
| Lange Laufwege | Abkürzungen und sinnvolle Bewegungsoptionen |
| Zu viele zufällige Systeme | Entscheidungen und nachvollziehbare Regeln |
| Leistungsprobleme | Partikel, Physik und Gegnerzahlen begrenzen |
| Zu große erste Version | Drei Helden und ein hochwertiges Stadtgebiet |

### Meine wichtigsten Regeln für den Spielspaß

1. Alle zehn Sekunden sollte der Spieler eine interessante Entscheidung treffen können.
2. Jeder Gegner braucht eine verständliche Kontermöglichkeit.
3. Jede Fähigkeit muss auch außerhalb ihrer offensichtlichen Verwendung interessant sein.
4. Jeder Held muss alleine Spaß machen.
5. Anfänger müssen sich schnell mächtig fühlen.
6. Erfahrene Spieler müssen weiterhin neue Tricks entdecken können.
7. Spieler sollen ihre Fehler verstehen.
8. Spektakuläre Momente sollen aus eigenen Handlungen entstehen.
9. Die Welt muss auf den Spieler reagieren.
10. Ein verlorener Infinity-Run soll unmittelbar Lust auf einen weiteren Versuch machen.

---

## 21. Was ich für die erste wirklich gute Version bauen würde

| Inhalt | Umfang |
|---|---|
| Vollständig ausgearbeitete Helden | 3 |
| Standardgegner | 5 |
| Elitegegner-Varianten | 6 |
| Hauptboss | 1 |
| Minibosse | 2 |
| Stadtviertel | 1 |
| Begehbare Gebäude | 5–8 |
| Story-Einsatz | 1 |
| Infinity-Verbesserungen | 30 |
| Infinity-Raumtypen | 6 |
| Zufällige Ereignisse | 5 |
| Trainingsbereich | 1 |
| Koop | 1–3 Spieler |

Das würde bereits eine sehr vielseitige Grundlage ergeben.

Mein persönliches Ziel für PANTHEON wäre, dass Spieler wegen der Grafik und der außergewöhnlichen Helden kommen, wegen der Story bleiben und wegen Infinity immer wieder zurückkehren.

Die zusätzlichen Mechaniken, Gegnerwerte, Infinity-Welten und erweiterten Builds in dieser Fassung sind Designvorschläge. Ich habe sie hier ausgearbeitet und noch nicht in dein Repository übertragen.
