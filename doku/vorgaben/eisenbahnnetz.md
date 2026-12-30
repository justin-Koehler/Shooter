# Eisenbahnnetz und Bahnanlagen

> Von Justin, 30.12.2026, 15:51 Uhr (Berlin), im Wortlaut; nur Überschriften und Tabellen sind für Markdown gesetzt. Gilt für alle Bahnanlagen und den Süden der Karte. Zwei Karten dazu: [Bahnnetz 01](../../references/environment/bahnnetz-01.jpg), [Südliches Gleisfeld, Detail 02](../../references/environment/bahnnetz-02-sueden.jpg). Bei Ori steht hier Kristall, es bleibt bei Papier (Justin, 15:09).

---

Ja, das müssen wir grundlegend überarbeiten. Aktuell wirkt die Eisenbahninfrastruktur wie eine Ansammlung einzelner Industriegebäude, bei denen nachträglich Gleise platziert wurden.

Wir müssen zuerst ein funktionierendes Eisenbahnnetz entwerfen und anschließend die Gebäude, Straßen und Industrieflächen darum herum anordnen.

Ich würde den gesamten südlichen Teil der Karte zu einem zusammenhängenden Eisenbahn- und Logistikkomplex umbauen.

## 1. Was aktuell falsch ist

| Problem | Verbesserung |
|---|---|
| Güterbahnhof oben links | In den Süden zum Bahndepot verlegen |
| Isolierte Gleisabschnitte | Durch Weichen miteinander verbinden |
| Abstellgleise ohne erkennbare Zufahrt | Gemeinsames Einfahrgleis schaffen |
| Drehscheibe isoliert | An das Betriebswerk anschließen |
| Hafen ohne durchgehende Güterbahn | Eigene Hafenbahn entwickeln |
| Kraftwerk ohne Schienenanschluss | Industrielles Anschlussgleis ergänzen |
| Straßen durchtrennen Bahnanlagen | Überführungen und Unterführungen bauen |
| Gleise enden willkürlich | Prellböcke oder Streckenfortsetzungen einsetzen |
| Kein erkennbarer Streckenzugang | Hauptstrecke über den Kartenrand führen |
| Kein richtiger Personenbahnhof | Zentralen Bahnhof ergänzen |
| Zu rechteckige Gleisanlagen | Geschwungene Weichenstraßen und Gleisfächer |

---

## 2. Neue Aufteilung der Eisenbahninfrastruktur

Ich würde drei voneinander unterscheidbare Bahnsysteme entwickeln.

| System | Aufgabe |
|---|---|
| Brooklyn Elevated Railway | Bestehende Hochbahn für den innerstädtischen Personenverkehr |
| Brooklyn Central Station | Regional- und Personenverkehr |
| Brooklyn Freight Terminal | Güterverkehr, Industrie, Kraftwerk und Hafen |

Alle drei Systeme besitzen eine nachvollziehbare Funktion innerhalb der Stadt.

## 3. Neues Gesamtlayout

```mermaid
flowchart TD
    N["Nördliches Umland"] --> I["Iron District"]
    I --> W["Westliche Bahntrasse"]
    W --> C["Brooklyn Central Station"]
    C --> S["Südliches Umland"]
    W --> G["Güterbahnhof"]
    G --> R["Rangierbereich"]
    R --> D["Bahnbetriebswerk"]
    R --> A["Abstellgleise"]
    R --> H["Hafenbahn"]
    R --> K["Kraftwerk"]
    H --> CT["Containerterminal"]
    H --> F["Frachthafen"]
    I --> E["Eisenwerk"]
    I --> SP["Schrottplatz"]
```

Die Hauptstrecke würde entlang des westlichen Kartenrandes verlaufen und sich im Süden in mehrere Funktionsbereiche aufteilen.

Dadurch bleiben Downtown, Riverside und die dicht bebauten Wohnviertel weitgehend frei von zusätzlichen Gütergleisen.

---

## 4. Iron District – Oberer Güterbahnhof

Den bisherigen Güterbahnhof oben links würde ich entfernen und durch einen industriellen Gleisanschluss ersetzen.

Ein großes Rangiergelände macht dort angesichts des vorhandenen Platzes im Süden wenig Sinn.

Neue Nutzung der Fläche

Ironworks Industrial Complex

* Großes Stahlwerk.
* Mehrere miteinander verbundene Produktionshallen.
* Stahlträgerlager.
* Schmelzöfen.
* Förderbänder.
* Hochkräne.
* Lagerhallen.
* Verwaltungsgebäude.
* Rohrleitungen.
* Industrielle Verladestellen.

Gleisanlage

* Ein Anschlussgleis zur westlichen Hauptstrecke.
* Zwei parallele Ladegleise.
* Ein Gleis zum Schrottplatz.
* Ein Gleis in die Produktionshalle.
* Eine Umfahrmöglichkeit für die Rangierlok.

Hier werden hauptsächlich Rohstoffe angeliefert und fertige Stahlprodukte abgeholt.

Das Gebiet erhält dadurch eine nachvollziehbare wirtschaftliche Funktion.

---

## 5. Westliche Hauptstrecke – Mainline

Entlang des westlichen Kartenrandes würde ich eine durchgehende zweigleisige Eisenbahnstrecke entwickeln.

Streckenführung

* Einfahrt aus einem Tunnel oder über eine Eisenbahnbrücke im Nordwesten.
* Verlauf am Iron District entlang.
* Anschluss an Eisenwerk und Schrottplatz.
* Abgesenkter Streckenabschnitt entlang von The Heights.
* Aufteilung in Personen- und Güterverkehr.
* Anbindung des südlichen Bahnhofs.
* Fortsetzung über den südlichen Kartenrand.

Bauliche Gestaltung

* Zweigleisige Hauptstrecke.
* Schotterbett.
* Betonschwellen oder Holzschwellen.
* Entwässerungsgräben.
* Kabelkanäle.
* Signalbrücken.
* Kilometer- beziehungsweise Streckenmarkierungen.
* Lärmschutzwände.
* Stützmauern.
* Wartungswege.
* Sicherheitszäune.

The Heights

Entlang des Wohnviertels würde ich die Bahn in einem offenen Einschnitt führen.

Dieser sogenannte Railway Cutting ermöglicht:

* Straßenbrücken über die Gleise.
* Fußgängerbrücken.
* Interessante Höhenunterschiede.
* Graffiti an Stützmauern.
* Versteckte Wartungsbereiche.
* Glaubwürdige Trennung von Wohngebiet und Eisenbahn.

---

## 6. Brooklyn Central Station – Personenbahnhof

Uns fehlt momentan ein richtiger großer Bahnhof.

Ich würde ihn zwischen Station 9 und dem südlichen Bahndepot positionieren.

Dafür könnten einige der generischen Gebäude nördlich des bisherigen Bahndepots ersetzt werden.

Architektur

Ein historischer amerikanischer Bahnhof mit industriellen und Art-déco-Elementen.

Außenbereich

* Großes Eingangsportal.
* Repräsentative Bahnhofsuhr.
* Hohe Rundbogenfenster.
* Backsteinfassade.
* Große Stahl-Glas-Konstruktion.
* Goldene Schriftzüge.
* Vordach.
* Amerikanische Flaggen.
* Taxistand.
* Bushaltestellen.
* Fahrradparkplätze.
* Bahnhofsvorplatz.
* Zeitungsstände.

Innenbereich

* Große Empfangshalle.
* Historische Bahnhofsuhr.
* Anzeigetafeln.
* Fahrkartenschalter.
* Fahrkartenautomaten.
* Gepäckaufbewahrung.
* Kleine Geschäfte.
* Café.
* Wartebereiche.
* Bahnsteigzugänge.
* Rolltreppen.
* Aufzüge.
* Sicherheitsbüro.
* Personalräume.

Bahnsteiganlage

Für unsere kompakte Karte würde ich einen viergleisigen Durchgangsbahnhof vorsehen.

| Gleis | Funktion |
|---|---|
| Gleis 1 | Regionalverkehr Richtung Norden |
| Gleis 2 | Regionalverkehr Richtung Süden |
| Gleis 3 | Pendlerzüge und Verstärker |
| Gleis 4 | Ankommende und wendende Züge |

Vorgeschlagene Dimensionen

| Element | Größe |
|---|---|
| Bahnsteiglänge | 110–150 m |
| Mittelbahnsteig | 7–10 m Breite |
| Bahnhofshalle | 40–60 m Breite |
| Bahnhofsvorplatz | ca. 45 × 45 m |
| Gesamtanlage | ca. 250 × 80 m |

Das sind komprimierte Level-Design-Werte für PANTHEON.

Gleisaufbau

```mermaid
flowchart TD
    N["Nördliche Hauptstrecke"] --> W1["Nördlicher Bahnhofskopf"]
    W1 --> G1["Gleis 1"]
    W1 --> G2["Gleis 2"]
    W1 --> G3["Gleis 3"]
    W1 --> G4["Gleis 4"]
    G1 --> W2["Südlicher Bahnhofskopf"]
    G2 --> W2
    G3 --> W2
    G4 --> W2
    W2 --> S["Südliche Hauptstrecke"]
    W2 --> A["Abstellung und Werkstatt"]
```

Beide Bahnhofsköpfe benötigen funktionierende Weichenverbindungen.

Zusätzlich sollte eine Verbindung zur bestehenden Hochbahnstation entstehen, sodass ein gemeinsamer Verkehrsknotenpunkt entsteht.

---

## 7. Brooklyn Freight Terminal – Güterbahnhof

Das bisherige Bahndepot würde ich vollständig umstrukturieren.

Hier entsteht ein zusammenhängender Güter- und Rangierbahnhof.

Funktionale Bereiche

A – Einfahrgruppe

Hier kommen Güterzüge aus dem Umland an.

* Zwei bis drei Einfahrgleise.
* Hauptsignale.
* Weichenverbindungen.
* Kontrollgebäude.
* Personalwege.
* Bremsprüfbereiche.

B – Rangiergruppe

Hier werden Güterwagen nach ihrem Ziel sortiert.

* Vier bis sechs parallele Richtungsgleise.
* Gemeinsamer Gleisfächer.
* Ausziehgleis.
* Rangierlokomotiven.
* Weichenstraßen.
* Unterschiedliche Güterwagen.

C – Ausfahrgruppe

Hier werden neue Güterzüge zusammengestellt.

* Zwei Ausfahrgleise.
* Verbindung zur Hauptstrecke.
* Verbindung zum Hafen.
* Ausfahrsignale.
* Wartebereiche für Lokomotiven.

D – Ladebereich

* Güterschuppen.
* Laderampen.
* Gabelstapler.
* Paletten.
* LKW-Zufahrten.
* Lagerhallen.
* Überdachte Ladegleise.

E – Abstellgruppe

* Reservewagen.
* Leere Güterwagen.
* Wartende Güterzüge.
* Beschädigte Waggons.
* Rangierfahrzeuge.

Aufgrund der Kartengröße können Einfahr- und Ausfahrgruppe teilweise dieselben Gleise verwenden.

Funktionaler Gleisplan

```mermaid
flowchart TD
    M["Hauptstrecke"] --> E["Einfahr- und Ausfahrgruppe"]
    E --> W["Weichenstraße"]
    W --> R1["Stahlwerk"]
    W --> R2["Container"]
    W --> R3["Kraftwerk"]
    W --> R4["Stückgut"]
    R1 --> K["Zweiter Bahnhofskopf"]
    R2 --> K
    R3 --> K
    R4 --> K
    K --> H["Hafenbahn"]
    K --> L["Lokdepot"]
    K --> Z["Ausziehgleis"]
```

Der Güterbahnhof muss so aufgebaut sein, dass eine Rangierlok tatsächlich einen Wagen abholen und zu jedem vorgesehenen Ziel bringen kann.

---

## 8. Bahnbetriebswerk – Das eigentliche Depot

Ein Depot dient hauptsächlich der Abstellung, Versorgung und Wartung der Lokomotiven.

Das sollte ein eigener Bereich innerhalb des südlichen Eisenbahnkomplexes werden.

### 8.1 Drehscheibe und Ringlokschuppen

Die vorhandene Drehscheibe würde ich unbedingt behalten. Sie besitzt einen hohen Wiedererkennungswert.

Allerdings benötigt sie eine funktionale Anbindung.

```mermaid
flowchart TD
    G["Güterbahnhof"] --> Z["Depotzufahrt"]
    Z --> T["Drehscheibe"]
    T --> A["Lokstand 1"]
    T --> B["Lokstand 2"]
    T --> C["Lokstand 3"]
    T --> D["Lokstand 4"]
    T --> E["Lokstand 5"]
    Z --> W["Moderne Werkstatt"]
    Z --> V["Betankung und Versorgung"]
```

Gestaltung

* Kreisförmige Drehscheibengrube.
* Bewegliche Stahlbrücke.
* Führerhaus.
* Radial angeordnete Gleise.
* Halbkreisförmiger Lokschuppen.
* Große Werkstatttore.
* Montagegruben.
* Oberlichter.
* Historischer Wasserturm.

Ich würde daraus ein historisch gewachsenes Betriebswerk machen, das heute teilweise als moderne Werkstatt weitergenutzt wird.

### 8.2 Moderne Wartungshalle

* Zwei bis drei durchgehende Wartungsgleise.
* Hebeanlagen.
* Deckenkräne.
* Werkbänke.
* Ersatzteillager.
* Wartungsplattformen.
* Aufenthaltsräume.
* Technische Büros.
* Waschhalle.

### 8.3 Versorgung

* Dieseltankstelle.
* Sandbefüllung.
* Schmierstofflager.
* Kompressoranlage.
* Ersatzteilcontainer.
* Ölauffangbereiche.

---

## 9. Hafenbahn – Harbor Railway

Der Hafen sollte direkt mit dem Güterbahnhof verbunden werden.

Aktuell wirken die Containeranlagen und der Bahnhof infrastrukturell voneinander getrennt.

Neue Streckenführung

Vom östlichen Bahnhofskopf des Güterbahnhofs führt eine Hafenbahn in das Containerterminal.

Dort teilt sie sich auf.

Containerterminal

* Zwei bis drei parallele Ladegleise.
* Containerbrücken.
* Reachstacker.
* Containerwaggons.
* LKW-Ladespuren.
* Zwischenlager.
* Zollkontrolle.

Frachthafen

* Gleise parallel zur Kaimauer.
* Kräne mit ausreichender Ausladung.
* Lagerhallen mit Gleisanschluss.
* Direkte Umlademöglichkeit zwischen Schiff und Güterwagen.

Lagerhallen

* Anschlussgleise bis in die Halle.
* Große Schiebetore.
* Laderampen.
* Überdachte Verladebereiche.

Umfahrgleis

Mindestens eine Möglichkeit, mit einer Lokomotive an abgestellten Wagen vorbeizufahren und diese von der anderen Seite zu übernehmen.

---

## 10. Kraftwerk – Eigener Industrieanschluss

Das Kraftwerk sollte über eine abzweigende Güterstrecke erreichbar sein.

Je nachdem, welche Kraftwerksart wir festlegen, ergibt sich eine andere Nutzung.

| Kraftwerkstyp | Schienentransport |
|---|---|
| Kohlekraftwerk | Kohle und Betriebsstoffe |
| Gaskraftwerk | Ersatzteile und Großkomponenten |
| Kernkraftwerk | Spezialisierte Materialtransporte |
| Biomassekraftwerk | Brennstofflieferungen |

Für PANTHEON würde ich ein älteres, teilweise modernisiertes Industriekraftwerk mit vorhandener Brennstoffentladung wählen.

Ergänzungen

* Zwei Entladegleise.
* Entladebunker.
* Förderband zur Anlage.
* Werkstattanschluss.
* Kontrollhaus.
* Betriebsinterne Straßen.
* Umfahrgleis.

---

## 11. Die Straßen im Süden müssen umgebaut werden

Teilweise verlaufen aktuell Straßen genau dort, wo eigentlich ein durchgängiges Gleisfeld liegen müsste.

Depot Road

Als nördliche Erschließungsstraße des Bahngeländes erhalten.

* Bahnhofsvorplatz.
* Personalparkplätze.
* Taxistände.
* Busbahnhof.
* Lieferzufahrten.

Harbor Road

Zur Hauptzufahrt für den Güterverkehr ausbauen.

* LKW-Spuren.
* Hafenzufahrt.
* Straßenüberführung über die Gleise.
* Logistikgebäude.
* Zufahrt zum Kraftwerk.

Pier Street

Im Bereich des zusammenhängenden Gleisfeldes unterbrechen oder verlegen.

Die Straße sollte entlang des südlichen Geländerandes verlaufen.

Nord-Süd-Straßen

* Eine Straßenunterführung.
* Eine größere Straßenbrücke.
* Kontrollierte Bahnübergänge an weniger befahrenen Industriegleisen.
* Fußgängerbrücken für Personal und Spieler.

Innerhalb des Rangierbahnhofs sollten ausschließlich betriebsinterne Straßen verlaufen.

---

## 12. Technische Umsetzung der Gleise

Das ist besonders wichtig für den zuständigen Entwicklungsagenten.

Die Gleise dürfen nicht einfach aus beliebig platzierten geraden Meshes bestehen.

Spline-Based Railway System

Jedes Gleis wird durch eine zusammenhängende mathematische Kurve definiert.

Bestandteile

* Bézier Curves oder geeignete interpolierende Splines.
* Tangentiale Übergänge.
* Konstante Spurweite.
* Prozedural platzierte Schwellen.
* Automatisch erzeugtes Schotterbett.
* Kurvenabhängige Gleisgeometrie.
* Anschlussknoten.
* Weichenmodule.
* Gleisendpunkte.

Empfohlene Ausgangswerte

Für die kompakte Spielwelt bewusst komprimierte Modellierungswerte.

| Parameter | Zielwert |
|---|---|
| Spurweite | 1,435 m |
| Schwellenabstand | ca. 0,60 m |
| Paralleler Gleismittenabstand | ca. 4–5 m |
| Hauptstreckenradius | möglichst 150–250 m oder größer |
| Rangierkurvenradius | möglichst 80–150 m |
| Industrieanschlussradius | abhängig vom eingesetzten Fahrzeug |
| Steigung im Bahnhofsbereich | möglichst nahe 0 % |

Bei engen Kurven müssen Waggonlänge, Überhang und Kupplungen im Spiel getestet werden. Diese Werte dienen der glaubwürdigen Spielgestaltung und stellen keine reale Eisenbahnplanung dar.

---

## 13. Funktionierendes Railway Graph System

Die optische Verbindung allein reicht nicht aus. Die Gleise müssen technisch miteinander verbunden sein.

Jedes Gleiselement benötigt:

| Eigenschaft | Funktion |
|---|---|
| Track ID | Eindeutige Identifikation |
| Start Node | Anfangspunkt |
| End Node | Endpunkt |
| Spline | Streckenverlauf |
| Length | Gleislänge |
| Speed Limit | Höchstgeschwindigkeit |
| Track Type | Hauptgleis, Nebengleis oder Ladegleis |
| Connections | Angeschlossene Gleise |
| Occupancy | Gleisbelegung |
| Switch State | Weichenstellung |
| Signal State | Signalstatus |
| Reserved By | Reservierter Zug |

Damit können Züge tatsächlich durch die Stadt fahren.

Automatische Validierung

Der QA-Agent soll überprüfen:

- [ ] Jedes aktive Gleis besitzt eine gültige Verbindung.
- [ ] Jede Sackgasse endet mit einem Prellbock oder einem definierten Betriebsziel.
- [ ] Alle Wartungshallen sind erreichbar.
- [ ] Alle Lokstände sind über die Drehscheibe erreichbar.
- [ ] Der Hafen ist mit dem Güterbahnhof verbunden.
- [ ] Das Kraftwerk ist erreichbar.
- [ ] Der Iron District ist erreichbar.
- [ ] Die Hauptstrecke besitzt eine nachvollziehbare Fortsetzung.
- [ ] Keine Gleise durchschneiden unbeabsichtigt Gebäude.
- [ ] Keine Straße kreuzt unkontrolliert ein Gleis.
- [ ] Waggons kollidieren in Kurven nicht mit benachbarten Objekten.
- [ ] Züge können ihre vorgesehenen Rangierbewegungen vollständig durchführen.
- [ ] Die Hochbahn bleibt betrieblich vom Güterverkehr getrennt.

---

## 14. Zugverkehr und lebendige Infrastruktur

Wenn wir den Aufwand betreiben, sollte die Eisenbahn auch funktionieren.

| Zugtyp | Strecke |
|---|---|
| Regionalzug | Kartenrand – Central Station – Kartenrand |
| Containerzug | Hafen – Güterbahnhof – Umland |
| Stahlzug | Eisenwerk – Güterbahnhof |
| Schrottzug | Schrottplatz – Eisenwerk |
| Versorgungszug | Güterbahnhof – Kraftwerk |
| Rangierlok | Güterbahnhof – Hafen – Depot |
| Wartungszug | Betriebswerk – Streckennetz |
| Hochbahn | Innerstädtische Stationen |

Dynamische Ereignisse

* Güterzüge werden zusammengestellt.
* Lokomotiven wechseln die Wagen.
* Schranken schließen sich.
* Container werden verladen.
* Arbeiter überprüfen Fahrzeuge.
* Wartungshallen öffnen sich.
* Züge verlassen die Karte.
* Neue Züge treffen ein.
* Fahrgäste betreten den Bahnhof.

---

## 15. Gameplay-Potenzial

Der neue Eisenbahnkomplex wäre einer der interessantesten Spielbereiche von PANTHEON.

| Held | Interaktion |
|---|---|
| Ballast | Entgleiste Waggons anheben und stabilisieren |
| Funke | Überhitzte Lokomotiven kühlen |
| Chalk | Waggons gestalten und alternative Wege erschaffen |
| Ori | Kristallfähigkeiten zwischen Zügen einsetzen |
| Button | Personen vor Trümmern schützen |
| Patch | Verletzte Fahrgäste versorgen |
| GL!TCH | Zugsteuerung bedienen und digitale Plattformen erzeugen |

Zusätzlich:

* Kämpfe auf fahrenden Zügen.
* Verfolgungen durch Wartungshallen.
* Rettung eines führerlosen Zuges.
* Ermittlungen im Güterbahnhof.
* Verstecke in verlassenen Waggons.
* Geheime Tunnel unter dem Ringlokschuppen.
* Missionsschauplatz in der Bahnhofshalle.

---

## 16. Konkreter Auftrag an unsere Entwicklungsagenten

| Agent | Auftrag |
|---|---|
| Game Director | Gesamten Eisenbahnumbau koordinieren |
| World Designer | Südliches Kartenlayout und westliche Bahntrasse neu planen |
| Architect | Zusammenhängendes Railway Graph System entwickeln |
| Environment Artist | Bahnhof, Werkstätten, Gleisanlagen und Verladestellen gestalten |
| Art Director | Einheitlichen PANTHEON-Industriestil sicherstellen |
| Gameplay Engineer | Begehbare und fahrende Züge implementieren |
| AI Engineer | Zugverkehr, Rangierbetrieb, Personal und Fahrgäste |
| UI/UX Designer | Linienplan, Bahnhofsanzeigen und Kartenintegration |
| Story Designer | Eisenbahnbezogene Missionen entwickeln |
| QA Engineer | Sämtliche Gleisverbindungen und Fahrwege validieren |

Meine klare Empfehlung für die nächste Kartenversion: Den oberen Güterbahnhof auflösen, im Westen eine durchgehende Eisenbahntrasse schaffen und den gesamten südlichen Bereich zwischen Kraftwerk und Hafen als zusammenhängendes Bahngelände neu entwerfen. Dafür würde ich auch mehrere der bestehenden Straßenblöcke entfernen.

Als erstes sollte der World Designer einen reinen Gleisplan ohne Gebäude erstellen. Sobald jede Lokomotive jedes vorgesehene Ziel erreichen kann, werden Bahnhofshallen, Werkstätten, Straßen, Brücken und Industriegebäude darum herum gebaut.
