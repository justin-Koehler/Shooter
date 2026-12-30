# PANTHEON · HUD

Justins Konzept vom 30.12., 04:46, im Wortlaut (nur Überschriften, Listen und Tabellen sind in Markdown gesetzt). Was davon gebaut ist, steht in [umsetzung.md](umsetzung.md).

Ja, ich sehe genau, was dich stört. Die Spielwelt hat mittlerweile deutlich mehr Persönlichkeit als das HUD. Die aktuelle GUI wirkt wie eine funktionale Entwickleroberfläche, die nachträglich über das Spiel gelegt wurde.

Uns fehlt eine eigene, durchgängige Designsprache für PANTHEON.

## 1. Was aktuell billig wirkt

| Element | Problem |
|---|---|
| Heldenporträt | Wirkt wie ein kleines generisches App-Icon |
| Lebensanzeige | Sehr einfache weiße Rechtecke |
| Fähigkeiten | Unterschiedlich wirkende Symbole in Standardrahmen |
| Ultimate | Kleine, unscheinbare Balken |
| Munition | Schwebt relativ zusammenhanglos am Bildschirmrand |
| Bossanzeige | Einfacher roter Balken ohne Persönlichkeit |
| Missionsanzeige | Erinnert an eine Website |
| Dialogbox | Wirkt wie ein eingeblendetes Entwicklerfenster |
| Goliath Awakens | Zu klein und unspektakulär |
| Typografie | Zu viele unterschiedliche Größen und Abstände |
| Gesamtkomposition | Viele einzelne Elemente ohne gemeinsamen visuellen Zusammenhang |

## 2. Die neue Designsprache von PANTHEON

Ich würde eine Mischung aus hochwertigem Hero-Shooter-Interface und moderner Comic-Grafik entwickeln.

### Grundelemente

- Angeschnittene geometrische Formen.
- Leicht geneigte Flächen.
- Individuell gezeichnete Fähigkeitssymbole.
- Dezente Comic-Rasterpunkte.
- Dynamische Pinselstriche.
- Dunkelblaue Schattenflächen.
- Weiße, kräftige Typografie.
- Heldenspezifische Akzentfarben.
- Kurze, präzise Animationen.
- Weniger dauerhaft sichtbare Rahmen.

### Farbpalette

| Verwendung | Farbe |
|---|---|
| Haupttext | #FFF9EF |
| Dunkle Flächen | #101627 |
| Sekundärflächen | #222C46 |
| Funke | #FF7628 |
| Ballast | #FFBB27 |
| Patch | #42E8B4 |
| Fracture | #A65BFF |
| Gefahr | #FF4059 |
| Rüstung | #FFC857 |
| Heilung | #55E5B0 |

Ich würde weitgehend auf klassische abgerundete, transparente Rechtecke verzichten. Unser Interface darf kantiger, mutiger und illustrativer sein.

## 3. Lebensanzeige – unten links

Das aktuelle Heldenbild würde ich vollständig ersetzen.

### Heldenporträt

Wir verwenden ein eigens illustriertes Comic-Porträt des jeweiligen Helden, basierend auf unseren Konzeptbildern.

Bei Funke:

- Gesicht mit rotem Feuerwehrhelm.
- Sichtbare Bartstoppeln.
- Selbstbewusster Gesichtsausdruck.
- Orangefarbene Lichtkante.
- Dunkelblauer, angeschnittener Hintergrund.
- Dezente Rasterpunkte.
- Der Helm ragt leicht über den Rahmen hinaus.

### Dynamische Gesichtsausdrücke

| Zustand | Darstellung |
|---|---|
| Normal | Konzentriert |
| Unter 50 % Leben | Angespannter Gesichtsausdruck |
| Unter 25 % Leben | Ruß, kleine Verletzungen und beschädigter Helm |
| Geheilt | Kurzes Aufatmen |
| Ultimate bereit | Glühende Augenreflexionen |
| Weißglut aktiv | Flammen und weißgoldene Beleuchtung |

Das lässt sich über wenige vorbereitete Illustrationen performant umsetzen.

### Lebensbalken

- Etwas größer und deutlich kräftiger.
- Einheitliche diagonale Segmentierung.
- Dunkle Grundfläche hinter fehlendem Leben.
- Cremeweiße Lebenssegmente.
- Goldgelbe Rüstungssegmente.
- Türkise temporäre Schilde.
- Große, klar lesbare Lebenszahl.
- Kleinerer maximaler Lebenswert optional.

Bei Funke bleiben die 225 Lebenspunkte und 50 Rüstung erhalten.

### Trefferanimation

Bei einem Treffer:

1. Der Lebenswert verändert sich sofort.
2. Der verlorene Anteil bleibt kurz rot sichtbar.
3. Der rote Abschnitt zieht sich innerhalb von etwa 300 Millisekunden zurück.
4. Ein kurzer gerichteter Comic-Impuls erscheint am Bildschirmrand.

Keine permanent pulsierende Lebensanzeige.

## 4. Die Ultimate muss das Herzstück des HUDs werden

Das ist aktuell für mich die größte Schwachstelle.

Die sechs kleinen Balken unten in der Mitte gehen zwischen den anderen Elementen unter. Dabei haben wir gerade für die Ultimate so besondere Mechaniken entwickelt.

### Funke – Weißglut

Ich würde einen kompakten, mechanischen Glutreaktor gestalten.

- Kreisförmiger dunkler Metallkern.
- Sechs einzeln erkennbare Glutzellen entlang des Außenrings.
- Flammensymbol in der Mitte.
- Angeschnittene äußere Metallfassung.
- Kleine orangefarbene Lichtreflexionen.
- Q als integrierter Tastenhinweis.

Ladezustände

| Glutzellen | Darstellung |
|---|---|
| 0/6 | Dunkle, erkaltete Mechanik |
| 1/6 | Erste Zelle glüht |
| 2/6 | Kleine Funken |
| 3/6 | Der Kern beginnt zu leuchten |
| 4/6 | Deutliche Hitzeverfärbung |
| 5/6 | Kurzes mechanisches Pulsieren |
| 6/6 | Weißgoldener Kern, vollständiges Flammensymbol |
| Aktiv | Die Zellen verbrennen nacheinander |

Beim vollständigen Aufladen darf das Symbol einmal kurz über seine normale Größe hinauswachsen und mit einem kräftigen mechanischen Sound einrasten.

Keine Prozentanzeige.

### Ballast – Entgleisung

- Drei ineinandergreifende Turbinen.
- Industrielle gelbe Metallfassung.
- Sichtbar rotierende Rotorblätter.
- Kleine Funken bei hoher Geschwindigkeit.
- Bei vollständiger Ladung erscheint ein stilisiertes Lokomotivsymbol.

### Patch – Eigenbau

- Kleine technische Bauzeichnung seines Mechs.
- Drei einzelne Bauteile werden sichtbar zusammengesetzt.
- Zahnräder greifen ineinander.
- Bei vollständiger Ladung erwacht das Gesicht des Mechs.

Jeder Held behält dieselbe HUD-Position, bekommt aber ein individuelles Ultimate-Instrument.

## 5. Fähigkeiten – unten rechts

Die aktuellen weißen Kästchen wirken besonders generisch.

Ich würde sie durch eigenständige, leicht geneigte Fähigkeitssymbole ersetzen.

### Funkes Symbole

| Fähigkeit | Neues Icon |
|---|---|
| R – Entlüften | Druckventil mit austretender Feuerwelle |
| E – Druckflasche | Geneigte Gasflasche mit Druckanzeige und Bewegungslinien |
| Shift – Powerslide | Rutschender Feuerwehrmann mit Flammenspur |
| V – Halligan | Stilisiertes Brechwerkzeug mit auseinanderbrechender Panzerung |
| 2 – Axt | Glühende Feuerwehraxt |

Die beiden letztgenannten könnten als kleinere sekundäre Hinweise erscheinen.

### Zustände

Bereit

- Weißes Symbol.
- Dunkler Hintergrund.
- Schmale heldenfarbene Unterkante.

Auf Abklingzeit

- Entsättigtes Symbol.
- Große verbleibende Sekunden.
- Oberfläche füllt sich von unten wieder auf.

Wieder bereit

- Kurzer Lichtstreifen läuft über das Symbol.
- Kleiner akustischer Impuls.
- Dezente Größenanimation.

Zwei Ladungen

Beim Powerslide würde ich zwei separate Energieleisten unter dem Symbol verwenden. Die kleine aufgesetzte Zahl aus dem aktuellen Screenshot kann dadurch entfallen.

## 6. Munition und Waffenhitze

Die drei Patronen und die Zahl 34 wirken momentan relativ einfach.

Ich würde daraus einen zusammenhängenden Waffenbereich machen.

- Große aktuelle Munitionszahl.
- Kleine maximale Magazingröße.
- Individuelle Silhouette des Gewehrs.
- Integrierte Hitzeanzeige.
- Dezenter Trennstrich zu den Fähigkeiten.
- Farbwechsel entsprechend der Hitze.

### Hitzeanzeige

| Zustand | Farbe |
|---|---|
| Kalt | Kühles Türkis |
| Warm | Gelborange |
| Heiß | Kräftiges Orange |
| Maximale Hitze | Leuchtendes Rot |
| Weißglut | Weißgold |

Die Anzeige sollte mit den mechanischen Veränderungen der Waffe synchronisiert sein.

Wenn die Axt gezogen wird, verwandelt sich dieser gesamte Bereich in die Nahkampfanzeige mit Kombostufe und gespeicherter Hitze.

## 7. Boss-Lebensanzeige

Der aktuelle Goliath-Balken ist zu unspektakulär für einen Boss.

Ich würde ihn deutlich stärker inszenieren.

### GOLIATH

- Großes, individuelles Bosssymbol.
- Kräftiger, kursiver Name.
- Kleine Typenbezeichnung AEGIS SIEGE PLATFORM 01.
- Dunkler, asymmetrischer Hintergrund mit Comic-Schraffur.
- Dreigeteilter Lebensbalken entsprechend seiner Kampfphasen.
- Kleine Symbole für aktive Panzerungsmodule.
- Sichtbare mechanische Trennstellen.

### Phasenwechsel

Wenn Goliath eine Kampfphase verliert:

- Das entsprechende Panzersegment der Anzeige zerbricht.
- Einige grafische Splitter fallen herunter.
- Ein kurzer metallischer Sound ertönt.
- Die nächste Phase wird sichtbar.
- Die Akzentfarbe verändert sich leicht.

Der Bossbalken selbst sollte ungefähr 35–42 % der Bildschirmbreite einnehmen.

## 8. „GOLIATH AWAKENS“ komplett anders inszenieren

Momentan ist das ein kleiner weißer Text mitten im Bildschirm.

Das ist verschenktes Potenzial.

Beim allerersten Bossauftritt würde ich eine ungefähr zweisekündige Comic-Inszenierung verwenden.

### Ablauf

0,0–0,4 Sekunden

Goliath landet auf dem Boden. Staub steigt auf.

0,4–0,8 Sekunden

Ein kurzer stilisierter Freeze-Frame. Die Farben werden reduziert, schwarze Pinselstriche erscheinen.

0,8–1,6 Sekunden

Ein großes schräges Comic-Banner erscheint mit seinem Namen.

GOLIATH

AEGIS SIEGE PLATFORM 01

Dahinter seine vergrößerte, illustrierte Silhouette.

1,6–2,2 Sekunden

Das Banner zerreißt in grafische Fragmente und geht in die normale Bossanzeige über.

Bei wiederholten Begegnungen reicht eine stark verkürzte Variante. Während der Einführung darf der Spieler keinen unvermeidbaren Schaden bekommen.

## 9. Missionsanzeige oben links

Die aktuelle Anzeige erinnert mich zu sehr an ein Informationsfeld einer Website.

Ich würde sie wesentlich kompakter gestalten.

- Kleines individuelles Missionssymbol.
- Kapitelnummer in der Akzentfarbe.
- Kurzer, kräftiger Missionstitel.
- Aktuelles Ziel darunter.
- Optionaler Fortschrittsbalken.
- Entfernung direkt am räumlichen Zielmarker.

Beispielsweise:

01 // LAST STOP
Destroy Goliath

Die Entfernung von 10 Metern gehört aus meiner Sicht direkt an den Gegner beziehungsweise das Missionsziel in der Spielwelt.

Nach einigen Sekunden reduziert sich die Missionsanzeige auf eine kompakte Zeile. Bei Änderungen erweitert sie sich vorübergehend wieder.

## 10. Dialoge und Untertitel

Die aktuelle Dialogbox über der Lebensanzeige verdeckt zu viel und wirkt optisch unabhängig vom restlichen Interface.

Ich würde zwei Arten unterscheiden.

### Funkgespräche

- Kleines illustriertes Porträt des Sprechers.
- Individuelle Fraktionsfarbe.
- Animierte Funkwellen.
- Name und kurze Untertitel.
- Position links oberhalb des Spielerporträts.
- Maximal zwei bis drei Textzeilen.

Commander Voss bekommt beispielsweise ein rotes AEGIS-Funkdesign mit einem leicht gestörten Übertragungsbild.

### Normale Gespräche

- Zentriert im unteren Bildschirmbereich.
- Oberhalb der Ultimate.
- Gut lesbare Schrift mit kontrastreicher Hinterlegung.
- Sprechername in individueller Farbe.
- Einstellbare Größe und Hintergrunddeckkraft.

Während hektischer Kämpfe sollten längere optionale Gespräche pausieren.

## 11. Das Fadenkreuz

Das Fadenkreuz sollte ebenfalls eine eigene visuelle Qualität besitzen.

### Funke

- Kleiner zentraler Punkt.
- Vier kurze, leicht angeschrägte Striche.
- Dunkle Kontrastkante.
- Dezente Reaktion auf die tatsächliche Streuung.
- Beim Zielen kleinere Außenlinien.
- Optionale Anzeige der Querschlägerrichtung.

### Ballast

- Zwei gegenüberliegende mechanische Klammern.
- Veränderung bei einem erreichbaren Nahkampfziel.
- Zusätzliche Anzeige für einen gültigen Stahlseil-Ankerpunkt.

### Patch

- Kleine technische Zielmarkierung.
- Wechsel zwischen Reparatur- und Schadensanzeige.
- Separates Symbol für aufnehmbare Geräte.

Alle Varianten sollten individuell einstellbar sein.

## 12. Das HUD muss sich dynamisch reduzieren

Das wäre für mich besonders wichtig, damit unsere schöne Stadt weiterhin sichtbar bleibt.

| Situation | Sichtbare Elemente |
|---|---|
| Ruhiges Erkunden | Dezente Lebensanzeige, optionales Fadenkreuz |
| Feuerwache | Interaktionshinweise |
| Normaler Kampf | Vollständiges Kampf-HUD |
| Bosskampf | Zusätzlich Bossanzeige |
| Kritische Lebenspunkte | Hervorgehobene Lebensanzeige |
| Ultimate aktiv | Individuelle Ultimate-Anzeige |
| Dialog | Porträt und Untertitel |
| Cutscene | Optional nur Untertitel |
| Fotomodus | Keine Oberfläche |

Nach etwa fünf Sekunden außerhalb eines Kampfes können volle Ressourcen und vollständig verfügbare Fähigkeiten sanft ausgeblendet werden. Als Einstellung sollte das vollständige HUD dauerhaft sichtbar bleiben können.

## 13. Einheitliche Typografie

Ich würde maximal drei Schriftstile im gesamten Spiel verwenden.

| Verwendung | Stilrichtung |
|---|---|
| Helden, Bosse und Überschriften | Barlow Condensed ExtraBold Italic |
| Lebenspunkte, Schaden und Munition | Rajdhani Bold |
| Dialoge und Beschreibungen | Inter Medium |

Für PANTHEON selbst entwickeln wir ein eigenes Logo.

Wichtig sind einheitliche Abstände, eine klare Hierarchie und besonders gut erkennbare Zahlen.

## 14. Konkrete Größen für die Umsetzung

Als Ausgangspunkt bei 1920 × 1080 Pixeln:

| Element | Zielgröße |
|---|---|
| Abstand zum Bildschirmrand | 40–48 px |
| Heldenporträt | 105 × 105 px |
| Lebensbalken | 290 × 25 px |
| Lebenszahl | 42 px |
| Heldenname | 19 px |
| Ultimate | 100–115 px |
| Fähigkeitssymbole | 64 × 64 px |
| Tastenhinweise | 16–18 px |
| Munitionszahl | 50 px |
| Bossbalken | 720 × 18 px |
| Bossname | 30 px |
| Missionstitel | 24 px |
| Missionsziel | 19 px |
| Untertitel | 24 px |

Das gesamte HUD muss unabhängig von der internen Renderauflösung scharf bleiben und auch auf Ultrawide-Monitoren sinnvoll positioniert werden.

## 15. Meine wichtigsten Änderungen in der Reihenfolge

| Priorität | Änderung |
|---|---|
| 1 | Illustrierte Heldenporträts |
| 2 | Individuelle Ultimate-Instrumente |
| 3 | Komplett neue Fähigkeitssymbole |
| 4 | Zusammenhängende Lebens- und Rüstungsanzeige |
| 5 | Hochwertige Bossanzeige mit Phasen |
| 6 | Verbesserte Munitions- und Hitzeanzeige |
| 7 | Neue Missions- und Funkanzeige |
| 8 | Einheitliche Typografie |
| 9 | Professionelle Mikroanimationen |
| 10 | Dynamisches Ausblenden unnötiger Elemente |

Ich würde das bestehende HUD gestalterisch tatsächlich komplett neu entwickeln und seine funktionierende Spiellogik übernehmen.

Die größte Besonderheit sollte sein, dass sich das HUD wie ein Teil des jeweiligen Helden anfühlt. Funke bekommt eine feuerwehrtechnische Oberfläche, Ballast industrielle Instrumente einer Lokomotive und Patch eine verspielte digitale Werkstatt. Die Positionen und grundlegenden Bedienregeln bleiben für alle drei identisch.

Damit hätte PANTHEON auch beim Interface eine eigene, wiedererkennbare Identität.
