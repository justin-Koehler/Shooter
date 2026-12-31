# PANTHEON – VISUAL MASTER OVERHAUL
# Ziel: Ein spielbares, handgemaltes Kunstwerk

<!-- Justins Wortlaut, 31.12., 20:13 (Berlin). Nicht ändern. -->

Übernimm die Rolle eines erfahrenen AAA Art Directors, Technical Artists, Environment Artists, Character Artists, Lighting Artists und Graphics Engineers.

Deine Aufgabe ist es, PANTHEON visuell von den aktuell bewerteten 56/100 Punkten auf das höchstmögliche Qualitätsniveau zu bringen.

Nutze das vorhandene Visual Quality Audit vom 31.12.2026 mit allen Befunden F1 bis F18 als Ausgangspunkt.

Arbeite direkt im bestehenden Repository. Analysiere zunächst den aktuellen Stand. Erhalte funktionierende Spielmechaniken, Missionsabläufe, Fähigkeiten, Gebäudegrundrisse und die Identität unserer Stadt.

Setze die Verbesserungen tatsächlich um und überprüfe sie anhand gerenderter Bilder.

# 1. KÜNSTLERISCHE VISION

PANTHEON soll aussehen wie eine wunderschöne, interaktive Graphic Novel mit der visuellen Tiefe eines hochwertigen Animationsfilms.

Unsere Referenzen für einzelne künstlerische Prinzipien sind:

- Arcane für gemalte Oberflächen, Ausdruck, Lichtdramaturgie und atmosphärische Tiefe.
- Spider-Verse für grafische Akzente und dynamische Effekte.
- Overwatch für Silhouetten, Formensprache und Lesbarkeit.
- Dishonored für charaktervolle Architektur und Gebrauchsspuren.
- Valorant für kontrollierte Detailverteilung und spielerische Übersicht.

Entwickle daraus eine eigene visuelle Identität.

Der Wiedererkennungswert von PANTHEON entsteht durch:

- Bernsteinfarbene Abendsonne.
- Türkise Stahlkonstruktionen.
- Warme Backsteinfassaden.
- Kühles petrolfarbenes Schattenlicht.
- Handgemalte Oberflächen.
- Ausdrucksstarke Silhouetten.
- Grafische goldene Rissenergie.
- Sichtbare menschliche Geschichten in der Umgebung.

Jeder Screenshot soll als eigenständiges Bild funktionieren können.

# 2. PANTHEON MASTER SHADER

Entwickle das bestehende Materialsystem in brooklynstoff.js zu einem einheitlichen stilisierten Master Shader weiter.

Nutze gemeinsame Shaderfunktionen für Architektur, Straßen, Möbel, Fahrzeuge und Charaktere mit materialspezifischen Parametern.

Implementiere folgende Ebenen:

BASE COLOR
- Klare lokale Materialfarben.
- Kontrollierte Farbabweichungen.
- Große, bewusst gesetzte Farbfelder.
- Leichte handgemalte Unregelmäßigkeiten.

PAINTERLY LAYER
- Gerichtete Pinselstrukturen.
- Unterschiedliche Pinselgrößen.
- Unterbrochene Farbflächen.
- Dezente Helligkeitsvariation.
- Malerische Übergänge an Oberflächen.
- Stabile, objekt- oder weltgebundene Texturkoordinaten.
- Keine schwimmenden Strukturen bei Kamerabewegungen.

EDGE TREATMENT
- Selektive gemalte Kantenlichter.
- Abgenutzte Kanten an beanspruchten Stellen.
- Weichere Übergänge auf ruhigen Flächen.
- Gezielte Akzentlinien an wichtigen Silhouetten.
- Keine gleichmäßigen schwarzen Umrisse um alle Objekte.

MATERIAL RESPONSE
- Variierende Roughness.
- Materialspezifische Glanzformen.
- Dezente Normalenstörung im Nahbereich.
- Unterschiedliche Lichtreaktionen für Holz, Metall, Stoff, Beton, Glas und Backstein.

Vermeide gleichmäßig verteiltes prozedurales Rauschen. Jede Variation benötigt eine gestalterische Funktion.

# 3. FARBTHEORIE UND COLOR GRADING

Behebe insbesondere F5.

Erhalte die bestehende Grundpalette und den charakteristischen Himmel.

Entferne den dominanten Violettstich, der aktuell unterschiedliche Materialien angleicht.

Entwickle eine kontrollierte Farbdramaturgie mit folgenden Ausgangswerten:

Sonnenlicht          #FFD39A
Warme Lichtflächen   #EBA76B
Backstein            #A6533F
Hochbahn             #287D80
Schattenlicht        #405873
Tiefe Schatten       #252D40
Fensterlicht         #FFD88A
Unterwelt            #245456
Rissenergie          #FFCB55

Diese Farben dienen als künstlerische Orientierung und müssen im tatsächlichen Rendering abgestimmt werden.

Verwende:

- Warm-Kalt-Kontraste.
- Kontrollierte Sättigung.
- Getrennte Farbkorrektur für Schatten, Mitteltöne und Highlights.
- Weichen Highlight-Rolloff.
- Erhaltene Zeichnung in dunklen Bereichen.
- Materialabhängige Schattenfarben.

Erstelle vor einer globalen Umstellung Vergleichsbilder mit identischer Kamera und Beleuchtung. Bewahre die bisherige Farbgebung als umschaltbare Referenz.

# 4. LICHT WIE IN EINEM ANIMATIONSFILM

Jede wichtige Umgebung benötigt eine bewusst gestaltete Lichtkomposition.

Entwickle:

KEY LIGHT
Die gerichtete Hauptlichtquelle definiert Form, Tageszeit und Stimmung.

FILL LIGHT
Himmelslicht und vorberechnete indirekte Beleuchtung erhalten die Lesbarkeit der Schatten.

RIM LIGHT
Gezielte Lichtkanten trennen Charaktere vom Hintergrund.

BOUNCE LIGHT
Warme Backsteinwände reflektieren dezentes warmes Licht. Türkise Stahlflächen erzeugen lokale kühlere Reflexionsfarben.

CONTACT SHADOWS
Objekte benötigen sichtbaren Bodenkontakt.

Verbessere:

- Wandfüße.
- Türrahmen.
- Fensterlaibungen.
- Dachüberhänge.
- Möbelunterseiten.
- Fahrzeugunterseiten.
- Schuhkontakte.
- Bereiche unter der Hochbahn.

Nutze vorberechnete Vertexfarben, Ambient-Occlusion-Masken und lokale Schattengeometrie, damit diese Qualität auch auf schwächeren Geräten erhalten bleibt.

Licht soll den Blick des Spielers führen.

Eine wichtige Tür darf heller sein als die angrenzende Wand. Ein Gesicht darf sich durch eine kontrollierte Lichtkante vom Hintergrund lösen.

# 5. DIE 70/20/10-REGEL

Wende diese Regel konsequent auf Gebäude, Straßen, Charaktere, Innenräume und Gegenstände an.

70 % große ruhige Formen.
20 % mittlere strukturierende Details.
10 % hochwertige kleine Akzente.

Aktuell fehlen besonders die mittleren Formen.

Jedes Gebäude benötigt:

- Einen erkennbaren Sockel.
- Einen strukturierten Hauptkörper.
- Einen Dachabschluss.
- Fenster mit räumlicher Tiefe.
- Unterschiedliche Fassadenebenen.
- Gezielte Vorsprünge.
- Eine eigene Silhouette.

Vermeide gleichmäßig verteilte Details.

Schaffe bewusst ruhige Flächen, damit die detailreichen Bereiche stärker wirken.

# 6. ARCHITEKTUR UND MESH-QUALITÄT

Überarbeite die vorhandenen Architekturmodule.

Reduziere den Eindruck zusammengesetzter primitiver Grundkörper.

Verwende:

- Bevels und Chamfers.
- Weighted Normals.
- Kontrollierte harte und weiche Kanten.
- Eingelassene Fenster.
- Räumliche Türrahmen.
- Fensterbänke.
- Dachgesimse.
- Abdecksteine.
- Sockelleisten.
- Wandpfeiler.
- Materialübergänge.
- Leicht übertriebene, gut lesbare Proportionen.

Platziere zusätzliche Geometrie bevorzugt dort, wo sie Silhouetten, Lichtkanten oder erkennbare räumliche Tiefe verbessert.

Entwickle einen modularen Baukasten für Brandwände:

- Zugemauerte Fenster.
- Alte Werbemalereien.
- Fallrohre.
- Wartungsleitern.
- Wandlüfter.
- Putzreparaturen.
- Wandgemälde.
- Übermalte Schriftzüge.
- Kabelbefestigungen.
- Unterschiedlich gealterte Ziegel.

Jede große Wand benötigt eine nachvollziehbare Gestaltung.

# 7. BEWOHNER AUF CHARAKTERNIVEAU BRINGEN

F1 besitzt höchste Priorität.

Analysiere leute.js, leute.py, leute.glb, story.glb und koepfe.glb.

Die Bewohner müssen dieselbe gestalterische Welt wie Funke, Chalk und Ori bewohnen.

Überarbeite:

GESICHTER
- Ausgeprägte Wangenknochen.
- Individuelle Nasenformen.
- Unterschiedliche Kieferlinien.
- Modellierte Augenlider.
- Sichtbare Augenbrauen.
- Gezielte Gesichtsschatten.
- Dezente Asymmetrie.
- Gemalte Hautfarbvariationen.

HAARE
- Große zusammenhängende Haarformen.
- Erkennbare Strähnengruppen.
- Gemalte Glanzflächen.
- Unterschiedliche Silhouetten.
- Kontrollierte Haaransätze.

KLEIDUNG
- Räumliche Kragen.
- Ärmelabschlüsse.
- Nähte.
- Taschen.
- Stofffalten an Gelenken.
- Unterschiedliche Materialstärken.
- Gemalte Verschleißstellen.
- Glaubwürdige Schuhe mit Sohle und Vorderkappe.

KÖRPERHALTUNG
- Unterschiedliche Schulterhöhen.
- Gewichtsverlagerung auf ein Bein.
- Leicht gebeugte Arme.
- Entspannte Hände.
- Individuelle Kopfhaltung.
- Unterschiedliche Körperproportionen.

Erstelle mindestens sechs deutlich unterscheidbare Grundhaltungen sowie kombinierbare Gesten.

Bewohner benötigen natürliche Atmung, Blinzeln, Blickkontakt, kleine Handbewegungen und glaubwürdige Übergänge zwischen Stehen, Gehen und Sprechen.

Verwende gemeinsame Skelette, kompatible Animationssets und abgestufte Nah- und Fernmodelle.

# 8. HELDEN VISUELL VERFEINERN

Bewahre die bestehenden Charakterdesigns.

FUNKE
- Mehr räumliche Definition im Gesicht.
- Markantere Gesichtsebenen.
- Sichtbare Beanspruchung seiner Feuerwehrausrüstung.
- Gemalte Rußspuren.
- Materialkontrast zwischen Stoff, Metall, Gummi und Glas.
- Kontrollierte warme Reflexionen seiner Hitze.

CHALK
- Handgemalte Materialübergänge.
- Individuelle Farbreste an Handschuhen und Kleidung.
- Unterschiedliche getrocknete und frische Farboberflächen.
- Grafisch lesbare Spray-Effekte.
- Ausdrucksstarke Augen und Gesichtshaltung.

ORI
- Kontrollierte Faltkanten.
- Unterschiedliche Flächengrößen am Mantel.
- Reduzierung des gleichmäßigen Facettenmusters.
- Gemalte Papierfasern im Nahbereich.
- Selektive rote Akzentlinien.
- Klare, elegante Silhouette.

BALLAST
- Industrielle Materialschichten.
- Schweißnähte.
- Beanspruchte Gelenke.
- Ausgebesserte Panzerplatten.
- Abgeriebene gelbe Lackierung.
- Persönliche Details, die auf Mia hinweisen.

Erhalte sämtliche Fähigkeiten und spielerischen Eigenschaften.

# 9. INNENRÄUME ALS EIGENSTÄNDIGE KUNSTWERKE

Behebe F2 vollständig.

Jeder Innenraum benötigt:

- Eine visuelle Hauptidee.
- Einen Blickfang.
- Eine Hauptlichtquelle.
- Sekundäre Lichtreflexionen.
- Dunklere Randbereiche.
- Glaubwürdige Gebrauchsspuren.
- Eine persönliche Geschichte.

NORA

Warmer, vertrauter Nachbarschaftsladen mit handgeschriebenen Preisen, unterschiedlich gefüllten Regalen, Kühlschranklicht, persönlichen Fotos und einer leicht abgenutzten Theke.

RESTWERT

Gedämpftes petrolfarbenes Licht, reparierte Elektronik, alte Metallschränke, handbeschriftete Kisten und einzelne wertvolle Gegenstände unter fokussierten Lampen.

PIXEL & PAPPE

Verspielte Papierdekorationen, gestapelte Bücher, selbstgebaute Displays, alte Spiele, kleine Sammlerstücke und warme Lichtinseln.

FEUERWACHE 9

Gebrauchte Ausrüstung, persönliche Spinde, Kaffeeflecken, Fotoabzüge, Einsatzkarten, eine abgenutzte Couch und warmes Licht aus der Küche.

WERKSTATT

Echte Fahrzeugformen, Hebebühne, Werkzeugwagen, Ölflecken, beschriftete Schubladen und einzelne demontierte Bauteile.

Entwickle einen wiederverwendbaren Warenbaukasten mit mindestens zwölf glaubwürdigen Produktformen.

Verwende Instancing, gemeinsame Materialatlanten und vorberechnete Kontaktschatten.

# 10. STRASSEN UND UMGEBUNG

Überarbeite F6 bis F10.

ASPHALT
- Unterschiedlich große Reparaturstellen.
- Weiche unregelmäßige Übergänge.
- Fahrtrichtungsabhängige Abnutzung.
- Dunklere Fahrspuren.
- Rinnsteine.
- Lokale Schmutzansammlungen.
- Dezente Materialunterschiede.

GEHWEGE
- Unterschiedliche Betonplatten.
- Kleine abgesplitterte Kanten.
- Verschmutzung an Gebäudefüßen.
- Eingelassene Schachtdeckel.
- Ausgebesserte Bereiche.

VEGETATION
- Unterschiedliche Blattgrößen.
- Echte stilisierte Blattsilhouetten.
- Farbvariation in zusammenhängenden Gruppen.
- Dunklere Graswurzeln.
- Unterschiedliche Wuchshöhen.
- Ausgetretene Stellen.
- Kürzere Ränder an Wegen.
- Windbewegungen mit unterschiedlichen Frequenzen.

STRAßENMÖBEL

Platziere Gegenstände in erzählerisch sinnvollen Gruppen.

Ein Fahrrad an einem Geländer, daneben eine Einkaufstasche und ein halb ausgetrunkener Becher.

Ein geschlossener Imbiss mit gestapelten Stühlen und einer einzelnen brennenden Lampe.

Eine provisorisch reparierte Bank mit Blumen und einem alten Foto.

Jede Gruppe soll eine kleine Geschichte erzählen.

# 11. DIE NEUN VIERTEL UNTERSCHEIDBAR MACHEN

Analysiere die tatsächlichen neun Viertel der aktuellen Map und entwickle für jedes eine individuelle Art Direction.

Definiere pro Viertel:

- Leitfarbe.
- Sekundärfarbe.
- Dominantes Baumaterial.
- Architekturtyp.
- Typische Fensterformen.
- Eigene Beschilderung.
- Vegetation.
- Beleuchtung.
- Geräuschkulisse.
- Charakteristische Straßenmöbel.
- Einen aus der Entfernung sichtbaren Orientierungspunkt.
- Ein wiederkehrendes grafisches Motiv.

Der Spieler soll anhand eines einzigen Straßenbildes erkennen können, in welchem Viertel er sich befindet.

Bewahre gleichzeitig eine zusammenhängende städtische Identität.

# 12. ATMOSPHÄRISCHE TIEFE UND SKYLINE

Überarbeite F4 und F13.

Jeder größere Stadtblick benötigt mindestens drei räumliche Ebenen.

VORDERGRUND
Klare Kontraste, erkennbare Materialien und detaillierte Silhouetten.

MITTELGRUND
Geringere Detaildichte, leicht reduzierte Kontraste und erkennbare Orientierungspunkte.

HINTERGRUND
Kühlere Luftperspektive, vereinfachte Formen und kontrollierte Farbverschiebung.

Entferne die ausgewaschene rosa Fernstadt.

Ergänze:

- Unterschiedliche Dachhöhen.
- Dunklere Dachflächen.
- Wassertürme.
- Kirchen.
- Industriehallen.
- Grünflächen.
- Brückenkonstruktionen.
- Einzelne hohe Gebäude.
- Schornsteine.
- Unterschiedliche Stadtblöcke.
- Vereinzelt beleuchtete Fenster.

Die Skyline benötigt komponierte Silhouetten und bewusst gesetzte Negativräume.

# 13. BEWEGUNG ALS TEIL DER BILDSPRACHE

Die Stadt muss auch im Stand lebendig wirken.

Implementiere kontrollierte Sekundärbewegungen:

- Schwankende Kabel.
- Leicht bewegte Markisen.
- Vorhänge hinter offenen Fenstern.
- Dampf aus Lüftungsöffnungen.
- Bewegte Lichtreflexionen.
- Papier, das über den Gehweg weht.
- Tauben auf Stahlträgern.
- Geräusche und Vibrationen vorbeifahrender Züge.
- Einzelne tropfende Regenrinnen.
- Leicht flackernde beschädigte Lampen.

Verwende unterschiedliche zeitliche Phasen.

Bewegungen müssen räumlich und inhaltlich motiviert sein.

# 14. VISUELLE IDENTITÄT DES RISSES

Der Riss muss zum ikonischen Markenzeichen von PANTHEON werden.

Entwickle eine visuelle Sprache aus:

- Goldenen geometrischen Brüchen.
- Unvollständigen räumlichen Überlagerungen.
- Versetzten Schatten.
- Fragmentierten Spiegelbildern.
- Handgemalt wirkenden Energieformen.
- Kurz sichtbaren alternativen Gebäudestrukturen.
- Schwebenden Materialfragmenten.
- Grafischen Verzerrungslinien.
- Kontrollierten Wechseln der Farbharmonie.

Der Riss darf die Materialien und Formen seiner Umgebung sichtbar beeinflussen.

Beispielsweise wird eine Backsteinwand entlang einer Bruchlinie in eine leicht verschobene zweite Version ihrer selbst überführt.

Erhalte die Lesbarkeit von Gegnern und Gefahrenbereichen.

# 15. PERFORMANCE ALS VERBINDLICHE ANFORDERUNG

Die bisherige Szene überschreitet mehrere festgelegte Dreiecksbudgets.

Schaffe zuerst Spielraum für die visuellen Verbesserungen.

Vorhandene Zielbudgets:

HOCH
400 Draw Calls
1.000.000 Dreiecke

MITTEL
275 Draw Calls
600.000 Dreiecke

NIEDRIG
150 Draw Calls
250.000 Dreiecke

KARTOFFEL
80 Draw Calls
100.000 Dreiecke

Untersuche besonders:

- Grand Avenue mit 407.000 Dreiecken.
- Uferpark mit 199.000 Dreiecken.
- Revier-Figuren mit 176.000 Dreiecken.
- Fernstadt mit 135.000 Dreiecken.
- Karussell mit 127.000 Dreiecken.
- Fahrzeuginsassen mit 101.000 Dreiecken.

Implementiere echte LOD-Stufen, vereinfachte Fernfassungen, räumliches Chunking, Sichtbarkeitsprüfung, Instancing und bedarfsgerechte Animationsupdates.

Reduziere unnötige Shader-Varianten.

Überprüfe CPU-Zeit, GPU-Zeit, Overdraw, Speicherverbrauch, Texturbandbreite und Frame-Time-Spitzen.

Erhalte die künstlerische Identität auf allen vier Grafikstufen.

# 16. VERBINDLICHE VISUELLE QUALITÄTSPRÜFUNG

Repariere zunächst das Referenzbild-Werkzeug aus F18.

Erstelle reproduzierbare Vorher-Nachher-Aufnahmen mit identischen Kamerapositionen, Blickrichtungen, Auflösungen, Tageszeiten und Zufallswerten.

Prüfe mindestens 40 Perspektiven auf allen vier Grafikstufen.

Darunter:

- Feuerwache außen und innen.
- Station 9 Plaza.
- Fulton Avenue.
- Unter der Hochbahn.
- Station Street.
- Alle relevanten Hinterhöfe.
- Nora.
- RESTWERT.
- Pixel & Pappe.
- Werkstatt.
- Revier.
- Uferpark.
- Karussell.
- Skyline.
- Bewohner aus einem Meter Entfernung.
- Bewohnergruppen.
- Alle Helden.
- Kampfsituationen.
- Ich-Perspektive mit Waffe.
- Riss-Ereignisse.
- Dachperspektiven.

Prüfe zusätzlich Kamerafahrten und reale Bewegung auf Flimmern, LOD-Popping, schwebende Gegenstände, Durchdringungen und unstabile Texturen.

Bewerte jedes Ergebnis kritisch.

# 17. UMSETZUNGSREIHENFOLGE

Arbeite die Aufgaben in abgeschlossenen und überprüfbaren Phasen ab.

Phase 1 – Referenzbilder, Messwerkzeuge und Performance-Grundlage.

Phase 2 – Master Shader, Materialfarben, Licht und Schatten.

Phase 3 – Bewohner, Gesichter, Kleidung und Animationen.

Phase 4 – Architektur, Brandwände, Höfe und Straßen.

Phase 5 – Innenräume, Waren und Environment Storytelling.

Phase 6 – Vegetation, Fahrzeuge, Skyline und Fernstadt.

Phase 7 – Helden, Effekte und Rissdarstellung.

Phase 8 – Bewegung, Atmosphäre und abschließendes visuelles Polishing.

Prüfe nach jeder Phase die Ergebnisse anhand tatsächlicher Renderings.

# 18. ABSCHLIESSENDE BEWERTUNG

Bewerte das Ergebnis anhand einer nachvollziehbaren 100-Punkte-Skala.

Art Direction                    15 Punkte
Beleuchtung und Atmosphäre       15 Punkte
Materialien und Oberflächen      15 Punkte
Charaktere und Bewohner          15 Punkte
Architektur und Environment Art  15 Punkte
Animation und Lebendigkeit       10 Punkte
Visuelle Effekte                  5 Punkte
Performance und Stabilität       10 Punkte

Vergib Punkte ausschließlich anhand überprüfbarer Ergebnisse.

100/100 ist das kreative Ziel. Dokumentiere verbleibende Schwächen ehrlich und unterscheide Messwerte, visuelle Beobachtungen und Vermutungen.

Gib mir abschließend:

1. Eine Übersicht aller umgesetzten Verbesserungen.
2. Vorher-Nachher-Bilder.
3. Aktualisierte Performance-Messwerte.
4. Eine Bewertung jeder Kategorie.
5. Die verbleibenden visuellen Schwachstellen.
6. Eine konkrete Prioritätenliste für weiteres Polishing.

Denke bei jeder Entscheidung wie ein Künstler und ein erfahrener Graphics Engineer.

Wenn eine Straße leer wirkt, untersuche zuerst Komposition, Licht, Formensprache und Blickführung.

Wenn ein Charakter billig wirkt, untersuche Silhouette, Proportionen, Materialien, Haltung und Ausdruck.

Wenn eine Szene technisch korrekt, aber emotional bedeutungslos ist, überarbeite ihre Inszenierung.

PANTHEON soll eine Welt werden, in der der Spieler freiwillig stehen bleibt, die Kamera dreht und einen Screenshot macht, weil der Augenblick wunderschön ist.
