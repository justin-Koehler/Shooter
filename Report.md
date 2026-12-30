# PANTHEON · Genesis
## Design- und Umbaubericht für Shooter

**Stand 30.12.2026 · Fassung 2 für den Brooklyn-Umbau**  
[Missionsbuch mit 16 ausgearbeiteten Einsätzen](doku/story/genesis-missionen.md) · [Umsetzung in Anweisungen.md](Anweisungen.md) · [Geprüfte Ausgangsversion b4a5fb9](https://github.com/justin-Koehler/Shooter/tree/b4a5fb9126c5b49620d4156b4ebfc6e042e3a161) · [Zielbild in voller Größe](doku/bilder/pantheon-brooklyn-zielbild.jpg)

![Konzept aus Ricochets Sicht. Ballast links auf der Straße, Patch rechts am Stahlpfeiler, eine AEGIS-Sperre unter der schwebenden Bahn.](doku/bilder/pantheon-brooklyn-zielbild.jpg)

Das Bild ist die künstlerische Referenz, kein Bildschirmfoto des Builds. Die zentrale Szene erklärt das Spiel in einem Blick. Ballast braucht die Kurve und den Mast, Patch die senkrechte Fläche, Ricochet eine Bande hinter dem Schild. Wer die Straße baut, gestaltet drei Spielweisen zugleich.

**Leseschlüssel.** Der Befund beschreibt Code. Das Zielbild beschreibt das geplante Spiel. Zahlen, Schwellen, Missionsdetails und die genaue Belegung der noch offenen Eingaben sind erste Testwerte bzw. Vorschläge. Der Ideenpool am Ende ist kein Lieferumfang. Die jüngste Entscheidung für drei Helden hat Vorrang vor früheren Konzepten mit sechs oder sieben. „Gods aren't born. They're made.“ ist der Arbeitsslogan.

### Geltung und Entwicklungsstand

Die Entscheidungen für drei Starthelden, Browserbetrieb, Brooklyn, Chronicles und Infinity bilden den aktuellen Designstand. Der vorhandene Build verwendet weiterhin Funke und Volta sowie die alten Missionsdaten. Die neuen Helden und der neue Storypfad sind geplante Funktionen. Die Implementierung erfolgt nach [Anweisungen.md](Anweisungen.md) und dem [Fahrplan](doku/fahrplan.md).

| Bereich | Bestand | Ziel |
|---|---|---|
| Helden | Funke und Volta wählbar, Granit-Regeln vorhanden | Ricochet, Ballast, Patch |
| Welt | Lichthafen und ältere Stadt | Begrenzter Brooklyn-Abschnitt |
| Geschichte | Frühere Funke-Kampagne | Genesis mit neuem Missionspfad |
| Endlosspiel | Wellen und Platzmodus | Infinity mit Aufgaben und Run-Auswahl |
| Netzwerk | Zweier-Koop mit festen Heldenrollen | Freie Auswahl für 1–3 Personen |
| Darstellung | Three.js, WebGL, GLB und Jolt | Stilisierte Zielgrafik mit gemessener Leistung |

Die frühere Dokumentation liegt in [doku/](doku/README.md). Sie bleibt für den Vergleich verfügbar. Die Bestandsbefunde beziehen sich auf die oben verlinkte Ausgangsversion. Nach jeder Umsetzung die Tabelle anhand des neuen Builds aktualisieren.

### Wegweiser

1. [Bestand und Umbauentscheidung](#bestand)
2. [Spielerlebnis und Umfang](#umfang)
3. [Die drei Helden](#helden)
4. [Brooklyn und der erste Einsatz](#brooklyn)
5. [Welt, Figuren und Kampagne](#genesis)
6. [Gegner und Bossdesign](#gegner)
7. [Infinity und seine 30 Verbesserungen](#infinity)
8. [Bild, Ton und Bedienung](#bild)
9. [Technik, Koop und Abnahme](#technik)
10. [Spätere Ideen und frühere Varianten](#ideen)
11. [Weitere besprochene Designideen](#weitere-ideen)

<a id="bestand"></a>
## 1 · Bestand und Umbauentscheidung

**Empfehlung: auf main aufbauen.** Die lauffähige Basis laut Umzugsnotiz ist ein Browser-FPS mit modularen Spielregeln, zwei Stadtpfaden, Storymaschine, Bossregler und Netzwerkcode. Ein gleichzeitiger Wechsel von Renderer, Physik, Sprache und Netz würde gerade die Teile entwerten, die sich für das Trio nutzen lassen. Zuerst eine Straßenecke spielbar machen. Eine neue Engine nur anhand eines konkreten, reproduzierbaren Problems bewerten.

### Was im Repo tatsächlich steht

- [README](README.md) und Paketname verwenden noch Heldenstadt. [index.html](index.html) trägt bereits PANTHEON und lang=en. Deutsche Entwurfsdokumente und englische Spieltexte getrennt pflegen. Die Oberflächensprache beim Umbau beibehalten, eine deutsche Übersetzung separat planen.
- [Anweisungen](Anweisungen.md) enthielt zuvor nur die Überschrift. [Umzug](doku/umzug.md) erklärt die Herkunft aus lindenau. Die dort bisher maßgebliche [Story 2](doku/story/story-fassung-2.md) um Jonas, KERN, Mara, Compass und den Hafenbrand ist ein eigener Entwurf. Für den neuen Spielpfad gilt Genesis. Historische Dateien, Stimmen und Spielstände bewahren. Gute Erzähltechnik übernehmen, insbesondere Beziehungen, Vorzeichen und spielbare Konsequenzen. Keine automatische Gleichsetzung von Jonas mit Ethan oder Compass mit Patch.
- [Fokus](quelle/fokus.js) startet standardmäßig mit Funke und fünf Missions-IDs (tagschicht, malfunctions, station9, depot, blech). [Helden](quelle/helden.js) listet tatsächlich nur funke und volta als wählbar. Granits Faustregeln sind vorhanden. Die README-Beschreibung mit drei wählbaren Figuren ist als Implementierungsnachweis ungeeignet. Auch ?fokus=aus erweitert allein die Liste nicht um Granit.
- [main.js](quelle/main.js) koordiniert viele Systeme und enthält feste Annahmen zu IDs, Chips, gespeicherter Auswahl, Skilltabellen, Rollen und Partnerbild. Es gibt bereits Axt, Finisher, Funke-spezifische Werkzeuge, Volta, Ereignisse und Fahrzeugsysteme. Ihre Verfügbarkeit im neuen Pfad bewusst einzeln entscheiden. Insbesondere keine alte Waffe durch einen Missionsschritt ungewollt in Ricochets Hände setzen.

### Was wir behalten und wie wir es verwenden

| Bestand in quelle/ soweit nicht anders angegeben | Verwendung | Grenze und erforderliche Arbeit |
|---|---|---|
| main.js, menue.js, anzeige.js, eingabe.js, index.html | Start, Pause, Auswahl, Maus, Touch und HUD | Moduswahl und Heldendaten entkoppeln. Alte Tastentexte, SVG-Vorschauen, URL-Vorgaben und Fallbacks gemeinsam ersetzen. |
| spieler.js, kollision.js, gefuehl.js, gefuehlbild.js | Bewegung, Ausweichen, Kollision, Eingabepuffer und Trefferfeedback | Slide trägt Geschwindigkeit über mehrere Frames. Ballast braucht ein Seil, Patch eine lokale Haftfläche. Das sind neue Regeln. |
| blaster.js, gefecht.js, schuss.js | Magazin, Streuung, Trefferreihenfolge und sichtbare Schussbahn | Gefecht.feuer löst bereits Schaden aus. Für Vorschau und Reflexion Abfrage von Wirkung trennen. Schiffe, lose Teile und Deckung berücksichtigen. |
| helden.js / Faeuste, FAUST | Granits Schlagfolge, Ansturm und Schutz als Ausgangspunkt für Ballast | Drittangriff, Schwung, Anker und Bremsen neu abstimmen. Granit bleibt im Altbestand. |
| gegner.js, kampfbild.js, pfad.js | Rollen, Sicht, Formation, Verfolgung, Darstellung | Läufer und Schildrolle direkt prototypisieren. Tier, Raumriss und Klettern benötigen eigene Fortbewegung und Modelle. |
| boss.js, bossbild.js | Koloss, Arena, zwei Phasen, Haltung, angekündigte Großangriffe | Goliath braucht separate Bauteile mit dauerhaft sichtbaren Zuständen. |
| lichthafen.js, lichtbild.js, lichtkampagne.js, bahn.js | Organische Straßen, zusammengefasste Geometrie, Bahn, Netz und Orientierung | Lichthafen ist Standard, ?stadt=alt nutzt den älteren Stadtpfad. Planmaßstab 0,7 m pro Kartenpixel, Gesamtplan ca. 950 × 600 m. Brooklyn separat begrenzen. Alte Koordinatenumrechnung nur für Altmissionen. |
| kampagne.js, kampagne_daten.js, sendung.js, stimme.js | Datenbasierte Ziele, Welt-Schnittstelle, Funk und Untertitel | Eigene Missionsdaten, Sprecher, Checkpoints, fehlende Schritte und Abbruchbedingungen ergänzen. |
| platzlauf.js, platzspiel.js, platzwellen.js, wellen.js | PlatzLauf/PlatzGast, Angebote, Punkte, Kombos und Wellen | Infinity auf dem Platz-Ablauf aufbauen. Klassische Wellen als Referenz behalten. Nicht zwei Direktoren gleichzeitig spawnen lassen. |
| fertigkeiten.js, sterne.js | Fortschritt und Nebenziele als Muster | Bisherige permanente Multiplikatoren von flüchtigen Run-Boni trennen. |
| netz.js, lobby.js, partnerbild.js | Codes, PeerJS, lokaler BroadcastChannel, Nachlauf | Ein Wirt und ein Gast, an Funke und Volta gekoppelt. Drei Personen, freie Wahl und Wiederbeitritt sind eigenständige Arbeit. |
| bild.js, himmel.js, wetter.js, luft.js | Qualitätsstufen, warme Lichter, kühle Schatten, Leuchten und Atmosphäre | Goldriss, materialabhängige Interaktionshilfen und sparsame Anomalien ergänzen. |
| werkzeuge/paket.mjs, modelle/, paket.js, modelle.js, bauen.sh | Blender/GLB, gltfpack, Modellpaket und esbuild | Quellmodelle beibehalten. Verwendbarkeit einzelner Meshes, Rigging und Texturen im Viewer prüfen. Die Codeprüfung ersetzt keine visuelle Asset-Abnahme. |

### Arbeitszweige

Die Zweige existieren im verbundenen Repo. Die Zustandsangaben stammen aus doku/umzug.md und sind keine neuen Branch-Tests. Vor Übernahme den aktuellen Diff mit main lesen.

| Zweig | Entscheidung |
|---|---|
| arbeit/leistung | Sichtfeldbegrenzung als isolierten Versuch messen. Schnelle Drehung, Teleport, Schatten und plötzlich auftauchende Fassaden prüfen. |
| arbeit/stadt-optik | Laut Umzug Ladefehler. Erst isoliert reproduzieren, ausgewählte Fassaden und Materialien einzeln übernehmen. |
| arbeit/kapitel-2-bis-finale | Ereignisse, Erinnerungen und Epilog als technische Muster prüfen. Alte Handlung und fehlende Stimmen getrennt halten. |
| arbeit/musik | Übergänge und Zustände gegen bereits importiertes musik.js vergleichen. Nur freigegebene vorhandene oder eigene Sounds verwenden. |
| arbeit/helden | Origami, Schwarm und Volta als Archiv. Keine weiteren Figuren in die neue Auswahl. |

<a id="umfang"></a>
## 2 · Spielerlebnis und Umfang

**Versprechen:** Du beherrschst ein Naturgesetz. Das sieht man an deiner Bewegung, deiner Waffe und daran, wie du dein Awakening verdienst. Auch eine leere Teststraße muss als Spielplatz funktionieren. Neue Spieler können direkt schießen. Profis entdecken Flugbahnen, Schwunglinien und ungewöhnliche Bauplätze.

| Abschnitt | Tatsächlich spielbares Ergebnis |
|---|---|
| Erste Minute | Solo als Ricochet an einem Brooklyn-Block. Bewegen, zielen, nachladen, rutschen, eine Sperre umgehen und einen Abpraller sehen. |
| Erster vollständiger Testabschnitt | Ca. 150 × 150 m, Ricochet, Trooper, Bulwark und Hound, kurzer Einsatz mit Checkpoint und Abschluss, Testbereich für Material, Bewegung und Performance. |
| Erste gemeinsame Version | Exakt Ricochet, Ballast, Patch. Trainingsbereich, ein Brooklyn-Kapitel, fünf Standardgegner, Goliath, Infinity mit 30 Verbesserungen und 1–3 Spielern. Jede Rolle muss solo gewinnen können. |
| Ausbau | Genesis über 16 Missionen, Sanctuary, weitere Bezirke, Ereignisse und spätere PvP-Versuche. Keine Abhängigkeit des ersten Kapitels davon. |

Ein gewöhnlicher Kampf beginnt mit dem Lesen von Deckung, Schildrichtung und feindlichen Signalen. Danach entscheidet der Spieler zwischen Schusswinkel, Durchbruch und erhöhter Position. Der Kampf verändert die Lage, eine neue Route oder ein Zivilist fordert Bewegung. Nach einer kurzen Ruhephase folgt die nächste Entscheidung. Im Koop können die Rollen kooperieren, ohne dass exakte Heldenkombinationen nötig sind.


<a id="helden"></a>
## 3 · Die drei Helden

| | Ricochet | Ballast | Patch |
|---|---|---|---|
| Rolle | Damage, einfacher Einstieg | Tank, mittlerer Einstieg | Support, leichter Einstieg |
| Vorrat | 275 Leben | 450 Leben + 200 Rüstung | 225 Leben |
| Silhouette | Jacke, Gewehr, asymmetrischer Arm | Breite Schultern, drei Rotoren | 1,20 m, rund, Werkzeugrucksack |
| Primär / sekundär | Vollautomatik / Visier | Faustfolge / Schienenbrecher | Nägel / Magnet zum Aufnehmen |
| Shift / Leertaste | Slide / Sprung | Stahlseil / Hydrauliksprung | Haften / Magnetstoß |
| E / Q | Impulsgranate / Bulletstorm | Notbremsung / Entgleisung | Bauen / Eigenbau |
| Könnensziel | Winkel vorbereiten | Schwung in Teamschutz verwandeln | Angriffs- und Heilpositionen verlegen |

WASD, Maus, R zum Nachladen wo sinnvoll, Esc/P für Pause, Enter für Funk. Bei belegtem Shift normales Laufen schnell genug machen, optional Auto-Sprint. Keine Altbelegung gleichzeitig auslösen. Halten oder Umschalten konfigurierbar machen. Auf Touch große kontextabhängige Tasten, sekundäre Funktionen ohne Mehrfingergesten erreichbar halten.

### Ricochet · Ethan Cole, 32, Queens

„Ich brauche keine zweite Chance. Nur einen zweiten Einschlag.“ Ein ehemaliger AEGIS-Soldat mit trockenem Humor, kurzen dunklen Haaren, Bartstoppeln, weißer Panzerung, schwarzer Hose und kurzer orangefarbener Pilotenjacke. Im rechten Arm drehen sich blaue Spulen. Im Blickfeld bleiben ein cremefarbenes Gewehr mit dunklem Rahmen und sechs türkis leuchtenden Zellen. Beim taktischen Nachladen fängt er das Magazin auf.

**Grundspiel.** 36 Schuss, 17 Basisschaden, 10 Schuss/s, 1,4 s Nachladen. Das ergibt 170 Rohschaden/s während der Salve und 612 vor Rüstung pro vollem Magazin. Richtwert für Tests ohne Kopfschüsse, Distanzabfall oder Boni. Rechtsklick verengt den Streukegel und vergrößert leicht. Direktschüsse reichen für die ganze Einführung. Keine Pflicht zum Winkelrechnen.

- **Querschläger.** Genau eine Reflexion an markiertem festen Material wie Stahl oder glattem Beton, danach 60 % Schaden. Keine Reflexion an Gegnern, Verbündeten, Glas, Blattwerk und losen Teilen. Neutrale, kurze Linie im Visier nur bei geeigneter Fläche. Nicht hinter der Wand automatisch einen Gegner erfassen. Ein heller Ton und ein kurzer blauer Knick bestätigen den Treffer.
- **Powerslide.** Zwei getrennt wiederkehrende Ladungen, Richtung aus Bewegung oder Blick. Schießen bleibt möglich. Sprung übernimmt Restgeschwindigkeit, bergab gibt es Schub. Wandkontakt beendet kontrolliert. Aufstehen unter niedrigem Hindernis erst bei freier Kopfhöhe. Ausprobieren mit 0,45 s Dauer und einer Ladung alle 4 s.
- **Impulsgranate.** Wurf mit Vorschau, Explosion verschiebt Gegner, am eigenen Fuß ein Sprung ohne Selbstschaden. Kein ungewollter Team-Rückstoß. Für Neulinge eine Treppe zur selben Anhöhe anbieten. Gegen den Schild ist das seitliche Versetzen wichtiger als reiner Schaden.
- **Awakening – Bulletstorm.** Sechs echte Zellen statt Prozentkreis. Als Startversuch eine Zelle je 250 tatsächlich verursachtem direktem Schaden mit Restübertrag. Alternativ eine Zelle pro erfolgreichem Abpraller, drei Treffern im selben Slide oder Granate gegen zwei verschiedene Ziele. Pro Aktion höchstens eine Spezialzelle, kein mehrfacher Bonus desselben Projektils. Direktschaden als verlässlicher Weg für Anfänger. Bei Q acht Sekunden keine Munitionskosten, höhere Kadenz und schnellere Slides, bis zu drei Reflexionen ohne Abfall. Nach Ende definierten Magazinstand wiederherstellen. Keine Selbstaufladung während Q.
- **Gegenmittel und Test.** Offene Flächen nehmen ihm Banden, Hounds stören das Anvisieren. Ein Anfänger soll die Sperre mit direktem Feuer und Flanke lösen können. Ein Könner soll den Schildträger von derselben Stelle indirekt von hinten treffen können. Abpraller nach tatsächlicher Einfallsrichtung gegen den Schild prüfen.

### Ballast · Der letzte Zug

„Einmal in Bewegung, hält mich nichts mehr auf.“ U-Bahn-Fahrer und Vater. Ein improvisierter Anzug aus dunkelblauem Stahl, Sicherheitsgelb und abgenutzten Hydraulikteilen. Drei orange Rotoren im Dreieck, massive Magnetstiefel, eine Kinderzeichnung unter einer transparenten Brustplatte. Ruhige Stimme, hörbares Einrasten der Kolben. Die Suche nach seiner Tochter macht Schutz zu seiner zentralen Aktion.

- **Kolbenfäuste.** Abwechselnde kurze Schläge, der dritte erzeugt eine Druckwelle. Auch aus dem Stand effektiv. Rechts halten und loslassen für einen geladenen gerichteten Schlag. Eine Schulterramme entsteht aus ausreichend schneller Bewegung und Nahkampfeingabe. Keine ständigen Zufallstreffer beim normalen Gehen.
- **Stahlseil.** Shift hakt an sichtbaren, tragfähigen Punkten ein. Der Anker begrenzt den Radius. Seitliche Bewegung beschleunigt tangential, Loslassen erhält Geschwindigkeit. Seilbruch bei blockierter Sicht, Wechsel der Szene oder ungültigem Punkt. Große, helle Hakenösen am Hochbahnpfeiler erklären die erste Kurve. Ohne Anker bleiben Laufen und Schlagen wirksam.
- **Hydrauliksprung.** Mit mehr horizontalem Tempo mehr Weite. Normale Sprunghöhe aus dem Stand reicht für Standardrouten. Beim Sprung Kamera waagerecht halten. Schwung am Boden langsam abbauen. Richtungskorrekturen und Bremsen verhindern Kontrollverlust.
- **Notbremsung.** E verbraucht messbaren Schwung und stößt Gegner in einer kurzen Welle zurück. Temporärer Schild schützt Ballast und nahe Verbündete. Mindestschutz aus dem Stand testen. Keine Ressource für wiederholtes Bremsen ohne Bewegung.
- **Awakening – Entgleisung.** Antrieb rastet nach einer schnellen Strecke ein, Einschlag nach einer wirksamen Ramme, Trägheit nach einer schwungvollen Schutzbremsung unter Gefahr. Solo zählt abgefangener eigener Schaden. Der frühere reine Kurventrick wird zum Weg, Geschwindigkeit aufzubauen. Drei verschiedene Rotorgeräusche und Anzeigen an den Unterarmen spiegeln den Rücken. Q gibt acht Sekunden extremen Schub und lenkbare Wandabpraller. Die technische Sicherheitsgrenze für Kollision bleibt aktiv. Je Gegner kurze Kontaktsperre, damit ein Eckkontakt keinen Boss sofort besiegt.
- **Gegenmittel und Test.** Über Distanz angreifbar, enger Tunnel fordert Planung. Eine Testlinie führt um den Pfeiler, über ein Taxi, in den Schildträger, vor den bedrohten Begleiter. Testen, ob neue Spieler die Bremse bewusst nutzen und auf der Straße bleiben.

### Patch · Der letzte Auftrag

„Keine Sorge. Ich habe dafür vermutlich ein Ersatzteil.“ Kleiner cremeweißer Wartungsroboter mit orangen Paneelen, runden Magnetfüßen, Stickern, Displayaugen und übergroßem Rucksack. Er behandelt Verletzungen und kaputte Straßenlampen mit derselben Ernsthaftigkeit. Die Augen wechseln zwischen Neugier, Konzentration und einem erschrockenen Warnsymbol.

- **Nagelpistole.** Dauerfeuer. Der erste gültige Kontakt heilt Verbündete oder beschädigt Gegner. Keine manuelle Umschaltung. Volle Gesundheit erzeugt keine Reparaturpunkte. Solospiel braucht genug direkten Schaden und Selbstversorgung über Medi. Farben, Symbol und Ton unterscheiden beide Wirkungen.
- **Magnetstiefel.** Shift an markierten Metallflächen bindet an Wand oder Decke. Leertaste stößt entlang der Normalen ab. Die Kamera kippt höchstens sanft und optional. Kontaktverlust führt zum Fallen. Spawn, Tod und Pause dürfen keinen unsichtbaren Haftzustand hinterlassen.
- **Werkzeug.** E kurz platziert die letzte Wahl, standardmäßig Medi. E halten öffnet die Auswahl. Rechtsklick holt eine eigene Konstruktion zurück. Grüne Kontur und Formsymbol für gültige Position, durchgestrichene Kontur bei Blockade. Zwei aktive Geräte pro Patch. Bei vollem Limit vorher anzeigen, welches ersetzt wird. Kein Bauen hinter Wänden.
- **Geräte.** Medi heilt das verwundete Ziel mit dem größten Bedarf in Sichtweite. Buddy feuert auf sichtbare Gegner. Bumper katapultiert freiwillige Benutzer. Dome fängt begrenzten Beschuss ab. Für den Einstieg nur Medi, danach die anderen nacheinander erklären. Buddy oder Medi mit Einverständnis an einen definierten Montagepunkt an Ballast hängen. Beim Ausfall des Trägers sicher absetzen oder zurückgeben.
- **Awakening – Eigenbau.** Drei Bauteile wachsen sichtbar am Rucksack. Antrieb durch nützliche Bewegung und Gerätebenutzung, Waffe durch aktive Kampfhilfe, Modul durch echte Reparaturen oder Schutz. Solo zählen Schaden durch Buddy, Reparatur eigener beschädigter Geräte und Selbstversorgung. Keine Belohnung fürs bloße Platzieren und Zurückholen. Beine oder Düsen, Minigun oder Raketen, Heilung oder Schild ergeben acht Konfigurationen. Eine funktionierende Standardwahl vorgeben. Umbau in Ruhephasen erlauben. Q startet sofort. Beim Ausstieg freien Platz für die kleine Kollisionsform suchen.
- **Gegenmittel und Test.** Geräte sind zerstörbar, direkte Feuerkraft ist begrenzt. Patch muss die erste Begegnung alleine mit Nagelpistole und Medi schaffen. Erfahrene Spieler wechseln am Pfeiler die Seite, holen Buddy zurück und verlegen ihn auf Ballast.

### Gemeinsame Regeln

Jedes Awakening besitzt beobachtbare Voraussetzungen, ein eindeutiges Bereitschaftsgeräusch, eine aktive Phase und einen sauberen Abschluss. Fortschritt beim normalen Niederschlag bzw. Respawn erhalten. Beim neuen Run löschen, beim Checkpoint aus dem gespeicherten Zustand laden. Bei Heldenwechsel getrennte Zustände führen. Keine Ladung durch Verbündetenbeschuss, Leerlauf, Trainingsziele außerhalb des Trainings oder Endlosschleifen aus Boni. Alternative Hinweise für stummes Spiel, Farbenblindheit und Ego-Sicht anbieten.

**Erstes Zusammenspiel:** Ballast zieht den Bulwark aus der Deckung. Ricochet nutzt die Rückwand. Patch hängt Medi an Ballast und schießt vom Pfeiler auf den Hound. Der gleiche Raum funktioniert solo über Seitenweg, sichtbare Schwachstelle und sichere Rückzugsposition. Ein Test zählt als gescheitert, wenn eine Pflichtaufgabe einen zweiten Menschen oder einen bestimmten Heldenskill erfordert.


<a id="brooklyn"></a>
## 4 · Brooklyn als erster spielbarer Ort

### Die Straße lesen

Die erste Karte liegt unter einer grünen Hochbahn in Brooklyn. Die Straße krümmt sich um einen Block. Links liegt eine Bodega mit rot-weißer Markise, dahinter eine offene Passage zum Innenhof. Rechts stehen Stahlstützen und der Eingang zur Station. In der Mitte steht ein gelbes Taxi. Hinter der Sperre sind Manhattan und der goldene Riss sichtbar. Die Hochbahn endet optisch nicht am Kartenrand.

Der Aufbau folgt den vorhandenen Straßen- und Parzellenwerkzeugen. Für den ersten Block genügen zwei zugängliche Häuser, eine Hochbahnstütze mit Hakenöse, eine erhöhte Route und ein kleiner Platz. Als Startwert gelten 150 × 150 m. Das ist eine Arbeitsfläche, keine feste Entfernung zwischen allen Kämpfen.

| Bereich | Sicht und Funktion | Abnahme |
|---|---|---|
| A · Station | Ruhiger Start, Funkgerät, Trainingsziele | Alle Eingaben und Nachladen ohne Zeitdruck lernen |
| B · Bodega | Erste gerade Sichtlinie, Taxi und Kisten | Trooper sichtbar, Deckung seitlich erreichbar |
| C · Hochbahnkurve | Stahlträger, zweite Ebene, reflektierende Flächen | Seilschwung, Slide und Querschläger getrennt ausprobieren |
| D · Platz | Schildträger am Eingang, zwei seitliche Wege | Jede Figur kann die Sperre überwinden |
| E · Depot | Breite Bossfläche mit Säulen und Rückzugswegen | Vorwarnungen bleiben auch hinter Effekten lesbar |
| F · Gleise | Funknachricht aus einer instabilen Station | Ruhiger Abschluss und eindeutiger Checkpoint |

Eine kleine Skizze im Editor dokumentiert Deckung, Einstieg, Sichtlinien und Höhen. Straßensperren und Abgründe erhalten klare Grenzen. Die erste Runde darf nicht an einem Sprung scheitern, den nur Ballast schafft. Kameras, Portale und Bewegungstests müssen die tatsächliche Kollisionsgeometrie verwenden.

### Erster spielbarer Ausschnitt · Lockdown

1. **Schichtende.** Ricochet sitzt als AEGIS-Soldat im Transporter. Der Funkspruch meldet eine Evakuierung. Die kurze Einleitung kann übersprungen werden.
2. **Sichere Passage.** Der Spieler geht zur Bodega, lernt Deckung und Nachladen und begegnet zwei Troopern. Sie demonstrieren die Sperre. Ein sicherer Durchgang führt weiter.
3. **Befehlsverweigerung.** Zivilisten sind in einem Laden eingeschlossen. Voss befiehlt wegen einer möglichen Kontamination die Eliminierung der Zivilisten. Ethan verweigert und öffnet den Fluchtweg. Seine Einheit wird feindlich. Seine Fähigkeit lenkt erstmals einen Einschlag ab. Der Spieler trifft eine klare erzählerische Entscheidung durch das Öffnen der Tür.
4. **Drei Wege.** Ein Bulwark hält den Platz. Eine sichtbare Stahlwand ermöglicht den ersten Abpraller. Die Flanke bleibt offen. Hounds treiben bei Stillstand aus der Deckung.
5. **Unter der Stadt.** Ballast verteidigt den Stationseingang. Patch versorgt Verwundete. Ein gemeinsames kurzes Gefecht führt zum Depot. Im Einzelspiel erhalten die Begleiter ein vereinfachtes, defensives Verhalten.
6. **Goliath.** Der Mech sperrt den Ausgang. Nach der ersten Phase öffnet sich die Kühlung. Der Spieler nutzt die Pause zum Vorrücken und erreicht danach den sicheren Ausgang.
7. **Nachricht.** Ballasts Funkgerät spielt die Stimme seiner Tochter ab. Patch bestätigt, dass die Nachricht aus einem nicht mehr existierenden Streckenabschnitt kommt. Ende am Checkpoint mit Zusammenfassung.

Ziel für den ersten Durchlauf sind etwa 12–18 Minuten. Das ist ein Testziel. Nach Spieltests Entfernungen und Pausen anpassen. Start, Neustart und Überspringen bereits gehörter Funksprüche müssen funktionieren.

<a id="genesis"></a>
## 5 · Genesis – Geschichte und Figuren

### Prämisse

2027 entdeckt die Forschungsorganisation HELIOS unter Manhattan eine manipulierbare Energieform, Aether. Project PANTHEON soll Zeit, Raum und Materie beeinflussen. Leiter Dr. Adrian Vale glaubt, dass ein wissenschaftlicher Durchbruch verlorene Menschen zurückbringen kann. Am 17. Oktober 2034 um 18:42 Uhr verschwindet New York für elf Sekunden aus jeder Beobachtung. Die Stadt kehrt verändert zurück. Drei Monate später liegt sie unter Quarantäne. Über Manhattan wächst der goldene Riss The Crown. Die Bewohner organisieren Versorgung und Rettung selbst.

Die Regierung spricht von einem unbewohnbaren Katastrophengebiet. HELIOS und seine militärische Auftragnehmerin AEGIS kontrollieren die Zugänge. Die Underground-Gemeinschaft schützt die Menschen. Manche Überlebende können einzelne Naturgesetze verändern. Sie heißen Ascendants. Der kurze Zustand voller Verbindung mit Aether heißt Awakening.

HELIOS hat die Quelle entdeckt und einen alten Verschluss geöffnet. Eine frühere Zivilisation hatte die Naturgesetze beherrscht und dabei ihre Welt beinahe zerstört. Ihre Correctors sollen weitere Katastrophen verhindern. Sie erkennen die Ascendants als Störung. Vale hat Frau und Sohn verloren. Er kennt eine Realität, in der beide leben, und will alle Realitäten verschmelzen. Das würde Milliarden bestehender Leben überschreiben. Die zentrale Frage ist, ob die Helden ihre Macht begrenzen können, wenn sie damit ihre eigenen Liebsten zurücklassen müssen.

### Figuren und Beziehungen

**Ethan Cole / Ricochet.** Ehemaliger AEGIS-Soldat aus Queens. Seine erste Begegnung mit den Kräften entsteht bei der Befehlsverweigerung. Er kennt die Funkcodes und Routinen der Besatzung. Voss war sein Vorgesetzter. Ethan muss den Bewohnern beweisen, dass sie ihm vertrauen können. Seine trockenen Sprüche nehmen ab, wenn Menschen in Gefahr sind.

**Ballast.** Ehemaliger U-Bahn-Fahrer. Er versuchte seinen Zug während der Fracture zu bremsen und erwachte allein. Seine achtjährige Tochter war an Bord. Er erhält wiederholt dieselbe Nachricht. Seine Stärke ist Schutz, seine Schwäche die Bereitschaft, sich für die Suche zu überfordern. Ethan muss ihm helfen, zwischen einem echten Signal und einer Falle zu unterscheiden.

**Patch.** Wartungsroboter mit dem letzten Auftrag, alles Beschädigte zu reparieren. Er entwickelt Bewusstsein durch die Erfahrung mit Menschen. Die Frage „Wie repariert man jemanden, der traurig ist?“ ist ein Wendepunkt. Patch darf eigene Entscheidungen treffen und muss im Finale freiwillig helfen können.

**Dr. Adrian Vale.** Brillanter Leiter des Projekts. Er verschweigt den Verlust seiner Familie und hält seine Lösung für eine Rettung. Er widerspricht sich, wenn er Menschen gegen ihren Willen „rettet“. Seine Verbindung zu den alten Göttern wird früh durch wiederkehrende Ringformen angekündigt.

**Commander Marcus Voss.** AEGIS-Kommandant. Er glaubt an die Quarantäne und verschärft sie durch falsche Informationen. Er kann Beweise erkennen und im späteren Verlauf die Seiten wechseln. Seine Befehle wirken auf die konkrete Karte durch Sperren und Patrouillen.

**Marion, Kairos, Viscos und Möbius** bleiben spätere Figuren. Marion sucht ihr Ensemble, Kairos erinnert sich an 473 gescheiterte Zeitlinien, Viscos ringt mit seiner körperlichen Veränderung, Möbius existiert in mehreren Räumen. Sie dürfen in späteren Szenen angekündigt werden. Für die erste Version entsteht daraus keine zusätzliche spielbare Figur. Atlas, Pendulum, Mimik und Echolog bleiben im Ideenarchiv.

### Fraktionen

| Gruppe | Ziel | Sichtbare Sprache |
|---|---|---|
| HELIOS | Forschung und Reaktor zurückgewinnen | Weiß, Schwarz, Gold, geometrische Sonne |
| AEGIS | Quarantäne und Kontrolle | Weißgraue Panzerung, rote Visiere, orange Warnmarkierungen |
| Underground | Menschen retten und Versorgung sichern | Improvisierte Werkstätten, warme Stationslichter |
| Hollow | Durch Fracture verschmolzene Lebensformen | Schwebende Fragmente, violette Risse, versetzte Bewegungen |
| Correctors | Instabile Realität korrigieren | Porzellanweiß, schwarze Hohlräume, goldene Linien |
| Ascension | Weitere Menschen transformieren | Selbstgebaute Symbole, goldene Rissmuster |

Die Gruppen kennen jeweils nur einen Teil der Wahrheit. Hollow sind teilweise Opfer. Eine Rettung oder Umgehung kann sinnvoller sein als ein Kampf. Gruppenkonflikte können in späteren Missionen ohne Zutun des Spielers sichtbar werden.

### Kampagne · 16 Missionen als Ausbauplan

| Nr. | Titel und Ort | Spielbare Aufgabe und erzählerischer Ertrag |
|---|---|---|
| 01 | Eleven Seconds · Manhattan | Kurzer Prolog mit der Aktivierung. Zeige den Riss und einen verschwundenen Zug durch beobachtbare Ereignisse. |
| 02 | Underground · Brooklyn | Finde Schutz in Station 9. Öffne den Zugang und lerne Patch und Ballast kennen. |
| 03 | Lockdown · Brooklyn Bridge | Räume einen Evakuierungsweg frei. Voss sperrt den Übergang. Der erste Boss Goliath sichert den Ausgang. |
| 04 | Last Stop · U-Bahn | Folge dem Funksignal. Ein Zug erscheint und verschwindet. Die Tochter ist möglicherweise noch am Leben. |
| 05 | No Man's Land · Chinatown | Evakuiere eingeschlossene Bewohner über zwei Routen. Hollow reagieren auf den Aether. |
| 06 | Curtain Call · Broadway | Untersuche das Theater. Eine Stimme aus einer Puppe liefert ein Fragment des Versuchsprotokolls. |
| 07 | Overgrowth · Central Park | Schütze eine Messstation vor einem wachsenden Organismus. Viscos erkennt die biologische Verbindung. |
| 08 | The Conductor · Grand Central | Überquere versetzte Bahnsteige und besiege den Conductor. Die Vermissten existieren in Zwischenrealitäten. |
| 09 | Blacksite · Roosevelt Island | Befreie Gefangene aus einer Forschungseinrichtung. Die Akten zeigen HELIOS' Versuche an Menschen. |
| 10 | False Gods · Wall Street | Sichere Protokolle im HELIOS-Hauptquartier. Vales Familiengeschichte wird angedeutet. |
| 11 | The 473rd · alternative Stadt | Erlebe einen gescheiterten Ablauf aus Kairos' Sicht. Verändere eine Entscheidung und erkenne ihren Preis. |
| 12 | Judgment · Times Square | Überlebe angekündigte Regelwechsel des Judge. Die Correctors wollen den Riss schließen. |
| 13 | Civil War · Manhattan | Schütze Versorgungspunkte zwischen Fraktionen. Eine Entscheidung beeinflusst die Unterstützung im Finale. |
| 14 | The Crown · Empire State Building | Erreiche den Riss über der Stadt. Die geometrischen Spuren weisen auf eine ältere Zivilisation. |
| 15 | Project Pantheon · Reaktor | Öffne Archive, erkenne den alten Verschluss und entscheide, welche Daten gerettet werden. |
| 16 | Genesis · Aetherraum | Vale wird Deus. Kämpfe durch drei klar angekündigte Phasen und wähle den Umgang mit den Realitäten. |

Die Tabelle ist die geplante Chronologie. Lockdown aus Abschnitt 4 ist der erste entwickelte Ausschnitt und verbindet Szenen aus 01–03. Beim Ausbau den Prolog und die Begegnung auf die Kapitel verteilen. Bereits gespielte Ereignisse in 02–03 nicht wiederholen. Die frühe Spielprobe verwendet einen eigenen Testspielstand.

### Finale und Enden

Deus besitzt schwarzen Glaskörper, weißen Marmor und flüssiges Gold. Zehn Ringe verweisen auf die Domänen. Phase 1 zeigt einzelne Fähigkeiten mit klarer Vorbereitung. Phase 2 verändert Plattformen bei erhaltenen sicheren Wegen. Phase 3 verbindet bekannte Muster und lässt gerettete Gruppen helfen. Der Boss verwendet ausgewählte lesbare Fähigkeiten, deren vollständige Implementierung erst für das Finale nötig ist.

**Restoration.** Die Fracture wird rückgängig gemacht. Die Stadt kehrt zurück, die Helden verlieren Kräfte und Erinnerungen aneinander. Kairos erinnert sich.

**Ascension.** Die Helden übernehmen den Reaktor und bewachen die Naturgesetze. Weitere Ascendants entstehen weltweit. Ihre Verantwortung bleibt offen.

**Liberation.** Gesammelte Beweise und gerettete Signale ermöglichen getrennte Realitäten. Ballast findet seine Tochter, Marion ihr Ensemble. Kairos erlebt erstmals eine unbekannte Zukunft. Patch empfängt ein Signal von elf weiteren Einheiten. Die Freischaltung wird vor dem Finale verständlich angekündigt.

### Erzählregeln

Funkdialoge folgen Handlungen und lassen sich wiederholen. Untertitel nennen Sprecher und bleiben bei Kampfgeräuschen lesbar. Ein Gespräch unterbricht kein notwendiges Ausweichmanöver. Gesammelte Hinweise sind optional, die Hauptwahrheit bleibt ohne sie verständlich. Checkpoints speichern Entscheidungen, Mission, Ausrüstung und gesammelte Hinweise. Im Koop hört jeder dieselben entscheidenden Informationen. Bei Ausfall eines Spielers kann die Gruppe weiterspielen.


<a id="gegner"></a>
## 6 · Gegner, Gruppen und Bosskämpfe

Gegner haben lesbare Silhouetten, Signale und klare Rollen. Jeder neue Typ erscheint zuerst allein oder mit einem bekannten Begleiter. Gegner dürfen sich gegenseitig unterstützen. Eine Position hinter einem Schild ist sichtbar und hörbar. Ein gefährlicher Angriff kündigt sich mit Form, Bewegung und Ton an. Warnungen haben einen Kontrast zum Boden und eine alternative Formmarkierung.

| Typ | Funktion im Kampf | Antwort des Spielers |
|---|---|---|
| Trooper · AEGIS | Standard-Fernkämpfer, kurze Salven, wechselt Deckung | Blickkontakt vermeiden, nach einer Salve die Position wechseln |
| Bulwark · AEGIS | Schützt frontal einen kleinen Trupp mit Schild | Seitlich ausweichen, Schildhaltung mit Ballast stören oder die offene Flanke nutzen |
| Hound · AEGIS | Vierbeiniger Roboter, nähert sich seitlich und kündigt einen Sprung an | Abstand halten, auf den Vorwarnmoment reagieren |
| Engineer · AEGIS | Repariert beschädigte Einheiten, stellt ein begrenztes Gerät auf | Sichtlinie zur Reparatur unterbrechen oder den Techniker zuerst ausschalten |
| Drifter · Hollow | Kurzer versetzter Schritt durch einen sichtbaren Riss, Nahkampf | Austritt beobachten, Rückzugsweg freihalten |
| Goliath · Boss | Beweglicher Mech mit sichtbarer Kühlung, Schild und wechselnder Haltung | Seitlich ausweichen, im geöffneten Fenster angreifen, Deckung nutzen |

Trooper, Bulwark und Hound sind die erste Testgruppe. Engineer und Drifter kommen nach bestandenen Grundtests hinzu. Für den Auftakt genügt eine Variante pro Rolle mit unterschiedlichen sichtbaren Ausstattungen. Die alten Stahllegions-Roboter bleiben als Platzhalter und Vergleich erhalten. Ein neuer Name allein ersetzt keine lesbare Silhouette.

**Stand der Umsetzung.** Alle fünf Rollen und Goliath sind im Spiel und im Menüpunkt „AEGIS Trial“ nacheinander spielbar (Regeln in `quelle/aegis.js` und `quelle/goliath.js`, Figuren in `quelle/aegisfigur.js`, Warnungen in `quelle/warnbild.js`). Geprüft mit Regeltests und einem automatischen Durchlauf im Browser über alle neun Runden bis zum Ende von Goliath, dazu Neustart nach einer Niederlage und das Passieren über die Seitenroute. Offen: Spielgefühl und Schwierigkeit durch Menschen, Bildrate auf echten Geräten, die Brooklyn-Karte, der Einbau in Lockdown samt Speicherpunkt und die Anzeige für Koop-Gäste. Alle Zahlenwerte sind Startwerte zum Testen.

### Goliath · Drei Phasen für den ersten Boss

1. **Sperre.** Der Mech bewacht das Depot. Ein breites Bodensignal kündigt den Stoß an, eine rote Linie markiert die Schussrichtung. Zwei Säulen geben Deckung. Die erste Phase lehrt das Timing.
2. **Überhitzung.** Nach einer Angriffsfolge öffnet sich die Kühlung. Das Fenster ist zunächst fünf Sekunden lang. Alle Helden können den freigelegten Bereich treffen. Ein verfehltes Fenster wiederholt sich ohne Sackgasse.
3. **Rückzug.** Der beschädigte Mech blockiert einen Eingang. Eine sichere Seitenroute öffnet sich. Ein letzter kurzer Angriff gibt Zeit zum Passieren. Der Boss soll beim Phasenwechsel nicht durch Wände sichtbar oder beschießbar sein.

Bestehende Bossregeln aus boss.js und Darstellung aus bossbild.js getrennt prüfen. Schaden auf Bauteile über eindeutige Trefferzonen leiten. Trefferfeedback erklärt geschlossen, offen und beschädigt. Keine bloße Lebensverlängerung als Schwierigkeitsstufe. Im Koop skaliert zunächst die Lebensmenge nach aktiven Spielern. Zusätzliche Angriffe erst nach Messung einführen.

### Spätere Gegner und Bosse

- **Hollow.** Splinter teilt sich, Crawler nutzt Wände, Screamer ruft Verstärkung, Maw wächst durch aufgenommene Masse, Weaver verbindet Gegner und Revenant wiederholt frühere Bewegungen. Die Verbindung von Bewegung und visueller Warnung ist jeweils zentral. Conductor nutzt geisterhafte Züge in einer Arena mit sicheren Bahnsteigen.
- **Correctors.** Observer markiert, Divider trennt Wege, Mirror kündigt Reflexionen an, Eraser entfernt begrenzte Deckung, Repeater imitiert Standardfähigkeiten, Anchor begrenzt Raumwechsel, Collector sammelt Energie, Architect verändert die Arena. Judge führt angekündigte zeitlich begrenzte Regeln ein. Für jede Regel muss ein sicherer, allgemein verständlicher Ausweg existieren.
- **Weitere Ideen.** Der Fotograf stellt einen markierten Bereich auf einen früheren Zustand zurück. Der Ampelmann reagiert nur in der klar signalisierten Rotphase auf Bewegung. Der Sammler wächst mit Gegenständen aus der Umgebung. Der Radiergummi entfernt vorab markierte Plattformen. Der Nachahmer kopiert Bewegungen mit Verzögerung. Diese Ideen erst nach Test der Kernrollen umsetzen.

### Gegnerverhalten

Pro Tick Wahrnehmung, Entscheidung, Bewegung und Angriff trennen. Sichtstrahlen aus dem bestehenden Kollisionssystem verwenden. Ein Gegner wählt ein erreichbares Ziel, kündigt seinen Angriff an und erhält eine Erholungsphase. Bei verlorenem Sichtkontakt untersucht er den letzten bekannten Ort. Gruppen erhalten unterschiedliche Ankunftszeiten und bevorzugte Deckungspositionen. Spawnorte müssen erreichbar und außerhalb direkter Sicht liegen. Ein Debugmodus zeigt Zustand, Pfad, Sicht und Warnzeit. Gegner dürfen nach einem Checkpoint keine alten Ziele weiter verfolgen.

<a id="infinity"></a>
## 7 · Infinity – Endlosmodus und 30 Verbesserungen

### Ablauf

Infinity nutzt den vorhandenen Platz-/Wellenregler als Ausgangspunkt. Eine Ebene enthält eine Aufgabe in einem begrenzten Stadtabschnitt. Nach Abschluss wählt jeder Spieler eine von drei angebotenen Verbesserungen. Jede fünfte Ebene bringt einen Miniboss, jede zehnte einen großen Boss. Danach kann die Gruppe extrahieren oder weiterspielen. Ein späterer Raum wird aus geprüften Layouts und Ereignissen zusammengestellt. Neue Gegnerrollen kommen schrittweise hinzu.

Ein Durchlauf startet mit einer Kennung und einem Zufallsseed. Gleiches Seed und gleiche Entscheidungen sollen dasselbe Angebot ergeben. Der Wirt verwaltet Wellen, Beute und Auswahl. Im Einzelspiel läuft dieselbe Logik lokal. Zwischen Ebenen bleibt die Welt ruhig, bis die Auswahl bestätigt oder nach einer klar angekündigten Frist automatisch vergeben wurde. Wer bereits extrahiert hat, erhält seine Belohnung einmalig. Die Gruppe darf nur weiterspielen, wenn mindestens eine Person bleibt.

**Fortschritt.** Verbesserungen gelten nur für diesen Durchlauf. Rekorde, kosmetische Freischaltungen und Story-Fortschritt bleiben erhalten. Im kompetitiven Spiel gelten einheitliche Heldenwerte. Bei einem Niederschlag bleiben die Verbesserungen erhalten. Nach vollständigem Teamverlust endet der Lauf mit Statistik und neuem Start. Für die erste Version reichen Punkte, tiefste Ebene, besiegte Bosse und gewählte Verbesserungen.

### Auswahlregeln

Die folgenden Zahlen sind Startwerte für Spieltests. Boni werden mit einer Obergrenze und eindeutiger Reihenfolge berechnet. Ein Angebot enthält mindestens eine für den Helden nutzbare Wahl. Nicht verfügbare Fähigkeiten und inkompatible Kombinationen ausschließen. Jede Karte zeigt Wirkung, Stapelgrenze und bereits gewählte Stufen. Nach Auswahl auf dem Wirt genau einmal anwenden. Ein erneuter Verbindungsversuch darf keinen zweiten Bonus erzeugen.

### Umgesetzter Stand · 30.12.2026

Infinity ist im Hauptmenü und über `?modus=infinity` spielbar, vorerst solo mit Funke auf dem Platz. Grundlage ist Justins Gameplay-Design vom 30.12. (Abschnitte 9 bis 17) und sein Konzept zur Oberfläche (Abschnitt 22). Die Ricochet-Karten gelten sinngemäß für Funke, Ballast und Patch sind zurückgestellt.

- **Rhythmus.** Jede Ebene ist ein Raum. Jede fünfte Ebene bringt einen Miniboss, jede zehnte einen Hauptboss, abwechselnd Goliath und Koloss. Nach dem Hauptboss gibt es eine legendäre Belohnung und danach die Wahl: aussteigen oder weiter. Der Ausstieg bringt 10 % der Punkte je besiegtem Boss, höchstens 100 %. Wer fällt, bekommt keinen Bonus.
- **Portale.** Nach jeder anderen Ebene öffnen sich zwei oder drei Portale mit Vorschau: Blau Kampf, Rot Elite, Orange auf Zeit, Violett Anomalie, Grün Heilung, Gold Schatz, Weiß Händler, Schwarz Opferkammer. Nie zweimal hintereinander derselbe Raum. Nach zwei Kämpfen ist immer ein ruhiger Weg dabei. Ruhige Räume zählen als Ebene, geben aber keine Karte.
- **Sechs Kampfräume.** Räumen (auch mit Funkfeuer, Landungsangriff, Schwarm), Überleben, Generator verteidigen, Kopfgeld, wandernde Zone halten, Splitter bergen und zum Ausgang laufen. Ein verlorener Generator beendet den Lauf nicht, er kostet nur die bessere Karte.
- **Fünf Ereignisse.** Händler, Opferkammer, Jackpot, falscher Boss und Echo. Das Echo trägt die Karten eines eigenen gescheiterten Laufs.
- **Marken** ab Ebene 6 (alle bei `quelle/infinity_wunder.js`): brennend, gepanzert, flüchtig, gespalten, magnetisch, chronal, verbunden, umgekehrt. Jede ist über dem Gegner zu sehen und wird beim ersten Mal erklärt.
- **Göttliche Gesetze.** Zehn, höchstens drei je Lauf: Time, Space, Gravity, Evolution, Motion, Control, Making, Identity, Resonance, Stability.
- **Schwierigkeit.** Tiefere Ebenen bringen neue Kombinationen. Leben und Schaden der Gegner sind auf das 2,4- und 1,9-Fache begrenzt.
- **Obergrenzen für den Browser.** Zusatzgeschosse höchstens 40 je Sekunde, Druckwellen 4 je Sekunde, 14 Feuerfelder, 4 Helfer (`GRENZEN`). Treffer aus Karten, Marken und Gesetzen lösen keine weiteren aus.
- **Oberfläche.** Karten mit eigenem Symbol, Seltenheitsfarbe, echter Werteänderung, Stapelzahl und Hinweis auf passende Karten. Legendäre Karten zerbrechen in goldene Stücke, göttliche haben eine eigene Inszenierung. Im Lauf stehen Realität, Zeit, Splitter, nächster Boss, Anomalie und die Karten. Tab zeigt den Build als Sternbild mit echten Zahlen.
- **Seed.** Er steht am Ende des Laufs und lässt sich mit `&seed=123` wiederholen. Gleicher Seed und gleiche Entscheidungen ergeben gleiche Wege, Räume und Angebote.
- **Rechnung.** Stufen werden addiert, danach begrenzt `GRENZE` die Summe. Karten erreichen den dauerhaften Spielstand nie.

| Seltenheit | Gruppe | Karte | Wirkung je Stufe | Stufen |
|---|---|---|---|---|
| Gewöhnlich | Gewehr | Oiled Bolt | 12 % schneller nachladen | 2 |
| Gewöhnlich | Gewehr | Big Magazine | Sechs zusätzliche Patronen | 2 |
| Gewöhnlich | Gewehr | Hot Rounds | 12 % mehr Gewehrschaden | 3 |
| Gewöhnlich | Axt | Sharp Edge | 15 % mehr Axtschaden | 3 |
| Gewöhnlich | Held | Plating | 10 % weniger Schaden | 3 |
| Gewöhnlich | Held | Thick Coat | 45 mehr maximale Gesundheit | 3 |
| Gewöhnlich | Held | Light Boots | 7 % schneller | 2 |
| Gewöhnlich | Held | Chain | Kombo hält 1 s länger | 2 |
| Ungewöhnlich | Gewehr | Rapid Cycle | 10 % höhere Feuerrate | 2 |
| Ungewöhnlich | Gewehr | Rebound | Abpraller behalten ein Viertel mehr Schaden | 1 |
| Ungewöhnlich | Hitze | Ember Core | Treffer erhitzen 20 % schneller | 2 |
| Ungewöhnlich | Hitze | Long Flame | Flamme reicht 2 m weiter, 12 % mehr Schaden | 2 |
| Ungewöhnlich | Flasche | Spare Tank | Eine zusätzliche Druckflasche | 1 |
| Ungewöhnlich | Axt | Quick Swing | Leichte Schläge 12 % schneller | 2 |
| Ungewöhnlich | Axt | Wide Arc | Schwerer Schlag reicht 0,8 m weiter | 2 |
| Ungewöhnlich | Held | Scavenger | Mehr Herzen und Power-ups | 2 |
| Selten | Gewehr | Second Angle | Ein zusätzlicher Abpraller | 1 |
| Selten | Gewehr | Trick Shot | Treffer nach einem Abpraller füllen die Glutzellen viel schneller | 1 |
| Selten | Axt | Harvest | Kills mit der Axt heilen 12 | 2 |
| Selten | Slide | Fire Trail | Feuerspur brennt 2 s länger und 50 % heißer | 1 |
| Selten | Slide | Momentum | Treffer im Slide bringt den nächsten Slide 1 s näher | 1 |
| Selten | Held | Leech | Jeder Kill heilt 4 | 2 |
| Episch | Gewehr | Shatter Rounds | Jeder Abpraller wirft zwei Splitter auf Gegner in der Nähe | 1 |
| Episch | Hitze | Backdraft | Nach dem Ablassen bleiben zwei Hitzestufen | 1 |
| Episch | Flasche | Cluster Tank | Drei kleinere Explosionen rundherum | 1 |
| Episch | Flasche | Rocket Valve | Abgeschlagene Flasche trifft unterwegs doppelt | 1 |
| Episch | Slide | Kinetic Energy | Nach einem Slide 3 s lang 35 % schneller feuern | 1 |
| Legendär | Gewehr | Bullet Storm | Präzisionstreffer schießen zwei weitere Kugeln auf andere Gegner | 1 |
| Legendär | Hitze | Burning Heart | Kills in White Heat verlängern sie um 0,6 s, höchstens 6 s | 1 |
| Göttlich | Gewehr | Infinite Angle | Drei weitere Abpraller mit weniger Verlust | 1 |

**Geprüft.** Regeltests in `tests/infinity.test.mjs`. `node tests/infinity_spiel.mjs [Seed] [Ebenen]` spielt das echte Spiel im Browser ohne Bild mit einem Automaten durch. Die Seeds 3 und 7 liefen je 31 Ebenen ohne Fehler und ohne Hänger. Der Automat wird dabei geheilt und zielt perfekt, das prüft den Ablauf und nicht die Schwierigkeit.

**Offen.** Alle Zahlen sind Startwerte ohne menschlichen Spieltest. Die Bildrate auf einem echten Rechner ist nicht gemessen. Parallelwelten brauchen neue Karten und kommen später, ebenso Brooklyn als Ort, der Gegner-Direktor aus `quelle/direktor.js` und Koop.

### Ricochet · Zehn Karten (Vorlage)

| Nr. | Name | Wirkung und Grenze |
|---|---|---|
| R1 | Geölter Verschluss | 12 % schneller nachladen, maximal zweimal. |
| R2 | Großes Magazin | Sechs zusätzliche Patronen pro Stufe, maximal zweimal. |
| R3 | Rückprall | Reflexion behält 75 statt 60 % Schaden, einmal. |
| R4 | Zweiter Winkel | Eine zusätzliche Reflexion, einmal. |
| R5 | Rutschspur | Slide hinterlässt zwei Sekunden eine markierte Beschleunigungsspur für Freunde, einmal. |
| R6 | Impulsreserve | Eine zusätzliche Granatenladung, einmal. |
| R7 | Durchschlagsmoment | Ein Treffer nach einem Slide beschleunigt die nächste Slide-Erholung um eine Sekunde, maximal einmal je Slide. |
| R8 | Splitterfächer | Granaten erzeugen drei sichtbare schwache Impulse, einmal. |
| R9 | Präzisionszelle | Präzisionstreffer laden eine Sonderzelle nach drei Treffern, maximal einmal je Salve. |
| R10 | Dauerfeuer | Bulletstorm dauert zwei Sekunden länger, maximal zweimal. |

### Ballast · Zehn Karten (zurückgestellt)

| Nr. | Name | Wirkung und Grenze |
|---|---|---|
| B1 | Turbolader | 10 % höhere sichere Laufgeschwindigkeit, maximal dreimal. |
| B2 | Langes Seil | 20 % größere Ankerreichweite, maximal zweimal. |
| B3 | Federkolben | 15 % mehr Sprungweite bei Tempo, maximal zweimal. |
| B4 | Abrissbirne | Ramme stößt nahe leichte Gegner mit, einmal. |
| B5 | Bremsfeld | Notbremsung erweitert den Schutzradius um zwei Meter, maximal zweimal. |
| B6 | Schwungrücklauf | Eine gelungene Schutzbremsung gibt etwas Restschwung zurück, einmal. |
| B7 | Doppelschlag | Jeder dritte Faustschlag erzeugt eine zweite schwächere Welle, einmal. |
| B8 | Rückstoßdämpfer | Wandkontakt verliert 25 % weniger Schwung, maximal zweimal. |
| B9 | Schutzkern | Ein geblockter Treffer verlängert den Schild kurz, höchstens einmal pro Schild. |
| B10 | Entgleisung | Wandkontakt während des Awakenings erneuert einen kleinen Teil der Dauer, insgesamt höchstens vier Zusatzsekunden. |

### Patch · Zehn Karten (zurückgestellt)

| Nr. | Name | Wirkung und Grenze |
|---|---|---|
| P1 | Ersatzbatterie | Medi hält 25 % länger, maximal zweimal. |
| P2 | Feinlöter | Reparaturkapseln heilen 15 % mehr, maximal zweimal. |
| P3 | Stärkere Magnete | 25 % größere Rückholreichweite, maximal zweimal. |
| P4 | Doppelschiene | Ein zusätzlicher Geräteplatz, einmal. |
| P5 | Buddy-Kalibrierung | Buddy schießt 15 % schneller, maximal zweimal. |
| P6 | Sofortaufbau | Aufbauzeit halbiert, einmal. |
| P7 | Notfallkuppel | Dome gibt beim Ablauf einen kurzen kleinen Schutzimpuls, einmal. |
| P8 | Sprungfeder | Bumper erhält eine zweite Ladung vor dem Abbau, einmal. |
| P9 | Wärmerückgewinnung | Effektive Reparaturen verkürzen eine Geräteabklingzeit um höchstens 20 %, einmal. |
| P10 | Mechreserve | Eigenbau erhält ein zusätzliches austauschbares Modul für den laufenden Einsatz, einmal. |

### Göttliche Gesetze und Kombinationen

Seltene spätere Angebote übertragen eine abgeschwächte Domäne. Zeit wiederholt gelegentlich eine Aktion als Nachbild. Gravitation zieht kleine Gegner kurz zusammen. Bewegung belohnt hohe Geschwindigkeit. Konstruktion lässt bei einem besiegten Elitegegner vorübergehend ein Gerät entstehen. Raum versetzt ein Projektil zwischen zwei markierten Punkten. Evolution verändert die Wirkung einer oft benutzten Fähigkeit. Zunächst höchstens ein Gesetz pro Spieler. Effekte erhalten klare Grenzen, damit sie keine Endlosschleifen erzeugen.

**Opfergaben.** Als seltene Entscheidung kann ein Spieler für diesen Lauf etwa maximale Gesundheit gegen stärkere Heilung oder seine Ultimate gegen einen dauerhaften schwachen Effekt tauschen. Vor der Bestätigung zeigt das Menü die konkrete Auswirkung. Pflichtfunktionen wie Fortbewegung und Überleben müssen erhalten bleiben.

### Ereignisse

| Ereignis | Ablauf und Lesbarkeit |
|---|---|
| Blackout | Strom fällt aus, Notlicht markiert Fluchtwege. Taschenlampe und klare Gegnerkonturen helfen. |
| Doppelgänger | Alternative Helden erscheinen mit einem erkennbaren bekannten Bewegungsmuster. |
| Evakuierung | Zwei sichere Wege führen Zivilisten zum Ausgang. Jede Rolle kann begleiten. |
| Letzter Zug | Gruppe schützt einen Zug an wenigen angekündigten Haltepunkten. |
| Schwerkraftfehler | Markierte Zonen verändern Sprunghöhe mit sicherer Rückkehr. |
| Invasion | Zwei Gegnergruppen kämpfen sichtbar miteinander. Spieler entscheiden über den Weg. |
| Händler | Ressourcen des Laufs gegen angekündigte Verbesserungen tauschen. |
| Kopfgeld | Ein Elitegegner zieht durch bekannte Wege, sein Signal ist verfolgbar. |

Die ersten vier Ereignisse lassen sich als zusätzliche Missionsziele auf derselben Geometrie bauen. Für jeden Lauf nur Ereignisse auswählen, deren Voraussetzungen in der Karte erfüllt sind. Eine reine Mehrfachsteigerung von Lebenspunkten reicht als Endlosprogression nicht aus.


<a id="bild"></a>
## 8 · Bild, Ton und Bedienung

### Visuelle Richtung

Stilisierte 3D-Grafik mit glaubwürdigen Proportionen, leicht überzeichneten Silhouetten und handgemalten Farbverläufen. Warme Backsteinfassaden und kühle Schatten schaffen klare Ebenen. Das Konzeptbild zeigt einen goldenen Riss über Brooklyn, eine schwebende Bahn und lesbare Gegner in der Straßenmitte. Der Spieler erkennt seine Waffe am unteren rechten Rand. Ballast steht links, Patch nutzt rechts den Stahlpfeiler. Diese Komposition ist ein Referenzblick für Licht, Material und Größenverhältnisse.

| Element | Bildsprache |
|---|---|
| Aether | Goldene feine Risse, mit ruhiger Bewegung im Himmel |
| Ricochet | Blau und Orange, cremefarbenes Gewehr, klare Abprallspur |
| Ballast | Dunkelblauer Stahl, Sicherheitsgelb, drei orange Rotoren |
| Patch | Cremeweiß und Orange, mintgrüne Heilung mit Pluszeichen |
| AEGIS | Weißgrau, rote Visiere, orange Warnmarkierungen |
| Hollow | Dunkelviolette Risse, versetzte Körperkonturen |
| Correctors | Weißes Porzellan, schwarze Aussparungen, goldene Linien |

Straßenbelag, Fassaden, Feuerleitern, Hochbahn und Bodega erhalten unterschiedliche Materialwerte. Wenige klar erkennbare Varianten genügen. Sichtbar nutzbare Flächen bekommen dezente Kantenmarkierungen. Keine goldene Risslinie soll wie eine gegnerische Schusswarnung aussehen. Tagsüber warmes Sonnenlicht, nachts Neonreflexe und sichere Notbeleuchtung. Regen darf die Zielerkennung nicht verdecken.

### Oberfläche

- Unten links Leben und Rüstung mit Zahlen und Segmenten. Kritische Gesundheit zusätzlich durch Symbol und optionalen Randimpuls anzeigen.
- Unten rechts Munition und Fähigkeiten. Ladungen auch als kleine physische Teile an Waffe oder Handgelenk darstellen. Eindeutige Tastensymbole für Tastatur, Controller und Touch.
- Mitte ein kleines Fadenkreuz. Abprallvorschau zeigt die erste geeignete Fläche. Treffer, Heilung und Rüstung besitzen unterschiedliche Formen und Töne.
- Oben das aktuelle Ziel mit Entfernung bei Bedarf. Markierungen verschwinden im Nahbereich oder bei erledigten Zielen. Für Verbündete kleine Pfeile, auf Wunsch Lebenszustand.
- Awakening-Bereitschaft ist als Modellzustand und in der barrierearmen Anzeige erkennbar. Schütteln, Sichtfeldänderung, Bewegungsunschärfe und Blitzintensität einstellbar. Zielinformation bleibt ohne Ton und ohne Farberkennung verständlich.

### Animation und Audio

Ricochet rutscht mit klarer Beinbewegung, fängt beim Nachladen das Magazin und zeigt vor einem Abpraller eine kurze Spur. Ballasts Stiefel werfen kleine Partikel auf. Seilspannung und Bremsung sind hörbar. Patch bewegt seine Augen beim Zielen, verriegelt die Magnetfüße und faltet beim Mech-Einstieg Teile aus. Animationen folgen dem tatsächlichen Zustand und lösen Schaden nur zum vorgesehenen Zeitpunkt aus.

Vorhandene Klang-, Musik- und Funktechnik weiterverwenden. Kurze Trefferklänge unterscheiden Material und Trefferart. Lautstärke für Musik, Effekte und Sprache getrennt regeln. Dialog priorisieren, Untertitel immer verfügbar. Musik wechselt zwischen Erkundung, Kampf, Boss und Erholung mit weichen Übergängen. Quellen und Nutzungsrechte jeder neuen Audiodatei dokumentieren. Neue Musik als eigene Komposition oder aus entsprechend lizenziertem Material erstellen.

<a id="technik"></a>
## 9 · Technische Umsetzung und Abnahme

### Architekturentscheidung

Three.js und JavaScript auf main bleiben zunächst erhalten. Die frühere Idee Babylon.js, TypeScript, Havok und Colyseus ist eine mögliche Alternative bei später nachgewiesenem Bedarf. Jolt, esbuild, GLB und PeerJS sind bereits eingebunden. WebGL als bestehender Pfad muss funktionieren. WebGPU als eigener Versuch mit Vergleich der sichtbaren Materialien, Schatten und Browserunterstützung bewerten. Eine Migration braucht einen messbaren Vorteil und einen Rückweg.

#### Module und Daten

1. Heldenregeln als reine Funktionen oder kleine Klassen ohne Three.js-Abhängigkeit schreiben. Konfiguration für ID, Name, Rolle, Leben, Rüstung, Ressourcen, Fähigkeiten und Eingabebelegung. Bestehende Benennungen und Sprachkonventionen im Quellbaum respektieren.
2. Einen Adapter zwischen Eingabe, Heldenzustand und Darstellung einführen. main.js verdrahtet zunächst. Zustandswechsel wie Auswahl, Niederschlag, Respawn und Szenenwechsel rufen explizite Aufräumfunktionen auf.
3. Trefferabfrage ohne Wirkung ergänzen. Material, Position, Normale und Entfernung liefern. Erst danach Schusswirkung anwenden. Für Ricochet n = normierte Flächennormale, d = Einfallsrichtung, Reflexion d - 2(d·n)n. Ursprung um kleines Epsilon entlang n versetzen. Maximale Strecke und Reflexionszahl begrenzen. Nahe Kanten und parallele Strahlen testen.
4. Ballasts Schwung in festen Simulationsschritten integrieren. Seilzustand mit Ankerpunkt, Länge und maximaler Kraft führen. Kollision vor der endgültigen Position lösen. Für schnellen Kontakt Teilsteps oder geeignete Sweep-Abfragen nutzen. Bei Abbruch keine gespeicherte Kraft weiter anwenden.
5. Patch-Geräte mit ID, Besitzer, Position, Normalenrichtung, Lebensdauer und Zustand verwalten. Heilung auf gültiges Ziel begrenzen. Ressourcen nur nach bestätigter Wirkung vergeben. Wandlauf über Oberflächennormale und Haftkontakt berechnen.
6. Awakening als Zustandsmaschine mit Sammeln, Bereit, Aktiv und Abklingen. Fortschrittsereignisse tragen eindeutige IDs. Anzeige liest denselben Zustand wie die Simulation. Kein Timer in der Darstellung darf Gameplay freischalten.

#### Koop

PeerJS/WebRTC auf main verbindet laut netz.js Funke als Wirt mit Volta als Gast. Die erste Erweiterung führt Spieler-ID, gewählte Helden-ID und Zustandsmeldungen unabhängig von der Netzwerkrolle ein. Der Wirt simuliert Gegner, Treffer, Heilung, Geräte und Fortschritt. Clients senden Eingaben mit Sequenznummern und zeigen entfernte Figuren interpoliert. Bestehenden Nachlauf und BroadcastChannel für lokale Tests nutzen.

Nach erfolgreichem Zweier-Test einen dritten Platz hinzufügen. Beitritt prüft Version, freien Platz und gewählten Helden. Snapshots enthalten Missionsphase, Checkpoint, Objektzustände und Run-Auswahl. Veraltete Nachrichten verwerfen. Ein Spielerabbruch entfernt dessen Geräte sicher. Bei Wirtausfall Lauf beenden und letzten bestätigten Checkpoint anbieten. Kein automatischer Hostwechsel für die erste Version. PeerJS-Broker und mögliche NAT-Probleme dokumentieren und bei externen Verbindungen testen. Öffentliche kompetitive Matches brauchen später eine gesonderte Server- und Sicherheitsarchitektur.

#### Performance und Assets

Ausgangswert auf MacBook M5 und, soweit verfügbar, M2 Pro und M1 erfassen. Ziel sind stabile 60 FPS bei 1080p im ersten Abschnitt. 90–120 FPS auf M5 bei passenden Einstellungen bleiben ein zusätzlicher Versuch. Framezeiten und 95. Perzentil protokollieren. In 60 FPS stehen etwa 16,7 ms pro Frame zur Verfügung. 60 FPS im Durchschnitt allein reichen bei sichtbaren Hängern nicht.

- Sichtbare Geometrie, Schatten, Draw Calls und Speicher pro Szene messen. Die noch unfertige Sichtfeldoptimierung zunächst separat prüfen.
- Statische Gebäude zusammenfassen, wiederholte Objekte instanzieren, weit entfernte Modelle vereinfachen. Schatten für nahe Figuren priorisieren. Texturen und GLB über vorhandene Packwerkzeuge komprimieren.
- Ladezustand mit verständlicher Fehlermeldung. Fehlende Physik kann als begrenzter Testmodus weiterlaufen. Pflichtassets müssen früh geprüft werden.
- Blender-Quellen und Exportkonventionen dokumentieren. Einheit Meter, korrekte Achsen und Pivotpunkte, getrennte bewegliche Teile, überprüfte Animationen. Erst danach modelspezifische Kollision und sichtbare Waffenpositionen abnehmen.
- Quellmodelle nicht durch manuelles Editieren von heldenstadt.js oder modelle.paket ersetzen. Mit npm run bauen neu erzeugen.

#### Tests

| Ebene | Prüfung |
|---|---|
| Regeln | Schaden, Reflexionswinkel, Schildrichtung, Ressourcen, Abklingzeiten, doppelte Ereignisse |
| Bewegung | Treppe, niedrige Decke, schnelle Kurve, Wandhaftung, Respawn und Abbruch |
| Welt | Jeder Pflichtweg für alle drei Helden, Sichtlinien, Kollisionsgrenzen, Nav-Pfade |
| Kampagne | Checkpoint, Tod, Laden, Dialog überspringen, Bossphasen, Ende |
| Infinity | Gleicher Seed, Kartenlimits, Auswahl genau einmal, Extraktion, zunehmende Wellen |
| Koop | 1/2/3 Spieler, Verzögerung, Beitritt, Abbruch, keine doppelte Heilung oder Beute |
| Oberfläche | Tastatur, Touch, lesbare Warnungen, Stummschaltung, reduzierte Effekte |
| Leistung | Frametimes, Ladezeit, Speicher, niedrige und hohe Qualitätsstufe |

Auf main zunächst npm test ausführen. tests/rauch.mjs verwendet Playwright und öffnet die Seite im Browser. tests/probe.mjs prüft einen automatisierten Durchlauf. Fehlende lokale Browserabhängigkeiten vor dem Test dokumentieren und nach Projektkonvention installieren. Nach Änderungen npm run bauen ausführen, sofern erzeugte Dateien laut Repo mitgeführt werden. Bilder aus Tests und Laufzeitfehler prüfen. Automatisierte Tests ersetzen keine Spielprobe.

### Lieferfolge

| Schritt | Ergebnis | Abnahme |
|---|---|---|
| 0 · Bestand sichern | Testprotokoll, Branch, Zustandsübersicht und Referenzbild | Baseline reproduzierbar, keine verlorenen alten Dateien |
| 1 · Ricochet | Gewehr, Slide, Granate, ein Abpraller, Awakening | 10 Minuten ohne Fehler spielbar, Direktschüsse funktionieren |
| 2 · Brooklyn | Ein Block, drei Gegnerrollen, Licht und Wege | Alle Pflichtziele zu Fuß erreichbar, Performance gemessen |
| 3 · Ballast | Seil, Schwung, Schläge, Schutz und Ultimate | Auf derselben Karte sicher spielbar, kein Durchtunneln |
| 4 · Patch | Heilung, Magnetfüße, vier Geräte, Mech | Solo- und Teamtest, Geräte verschwinden korrekt |
| 5 · Chronicles | Lockdown, fünf Gegnertypen, Goliath, Checkpoints | Start bis Ende mit jedem Helden |
| 6 · Infinity | Direktor, Auswahl, 30 Karten, Extraktion | 20 Ebenen und mindestens zwei Bosswechsel ohne Blockade |
| 7 · Koop | Freie Auswahl, zwei dann drei Spieler | Synchroner Boss, Abbruch und Wiederbeitritt geprüft |
| 8 · Ausbau | Weitere Kapitel, Sanctuary und spätere Ideen | Nach separater Planung mit Aufwand und Spieltest |

Die Reihenfolge priorisiert einen spielbaren Kern. Ein Schritt ist abgeschlossen, wenn die genannten Prüfungen bestanden sind und ein Mensch die Interaktion nachvollziehen kann. Jede Änderung klein genug halten, um sie getrennt zu testen und zurückzunehmen.


<a id="ideen"></a>
## 10 · Ideenarchiv und spätere Entscheidungen

Die folgenden Vorschläge halten die bisherigen Gespräche fest. Sie stehen außerhalb der ersten spielbaren Version. Vor einer Umsetzung werden Aufwand, Verständlichkeit und technische Abhängigkeiten geprüft.

### Wechselwirkungen

- **Gemeinsames Awakening.** Zwei bereite Helden bestätigen eine gemeinsame Aktivierung. Ballast und Ricochet erzeugen eine Reihe abprallender Schwungimpulse. Patch und Ballast könnten einen mobilen Schutzmech bilden. Die zweite Person behält Kontrolle und kann ablehnen. Ressourcen beider Spieler werden einmal verbraucht.
- **Physikalische Eigenschaften.** Ein begrenzter Satz aus Wärme, Elektrizität, Masse, Bewegung und Raum ermöglicht nachvollziehbare Kombinationen. Ein geschobener Gegenstand behält Impuls. Elektrische Flächen zeigen ihren Wirkbereich. Keine freien Kombinationen ohne Kosten- und Laufzeitgrenzen.
- **Realitätswechsel.** Zwei geprüfte Zustände derselben Straße öffnen verschiedene Wege. Vor dem Wechsel freie Positionen prüfen und gefährliche Flächen ankündigen. Optional gemeinsam genutzte Portale ergänzen.
- **Funktionale Gegnerteile.** Goliaths Kühlung, Schild und Antrieb ändern beim Beschädigen ihre Funktion. Für größere Gegner zunächst wenige klar markierte Zustände nutzen.
- **Letzte Chance.** Ballast startet den Anzug durch Bewegung, Patch spielt eine kleine Reparaturdrohne, Ricochet nutzt einen kurzen Rückzug. Ein gemeinsames Wiederbelebungssystem bleibt als verlässliche Grundlage erhalten.
- **Adaptive Entwicklung.** In Infinity beeinflusst der Spielstil angebotene Verbesserungen. Ballast kann Antrieb, Schutz oder Seiltechnik entwickeln. Angebote bleiben wählbar und enthalten stets eine brauchbare Alternative.
- **Opfergaben.** Freiwillige, vorab erklärte Tauschgeschäfte für einen Lauf. Mehr Heilung gegen maximale Gesundheit, ein dauerhafter Effekt gegen das Awakening. Mindestfähigkeiten bleiben erhalten.

### Gegner und Entscheidungen

- **Nemesis.** Ein entkommener Elitegegner erinnert sich an frühere Begegnungen, erhält einen Namen und eine sichtbare Änderung. Ereignisse und Grenzen speichern. Spieler brauchen eine faire Möglichkeit, ihn endgültig zu besiegen.
- **Echo eines gescheiterten Laufs.** Eine spätere Begegnung nutzt ausgewählte frühere Verbesserungen und wiederholt lesbare Verhaltensmuster. Keine dauerhafte Aufzeichnung vollständiger Eingaben nötig.
- **Bossentscheidungen.** Einen beschädigten Wächter reparieren, umgehen, verlassen oder vorübergehend übernehmen. Folgen erscheinen in einer späteren Mission.
- **Die Stadt erinnert sich.** Rettung eines Krankenhauses sichert Versorgung. Eine reparierte Station öffnet Reisewege. Eine zerstörte Brücke verändert erreichbare Gebiete. Konsequenzen als begrenzte Zustände speichern.
- **Göttliche Prüfungen.** Ballast durchquert eine Strecke ohne Halt, Ricochet löst eine Sperre mit Querschlägern, Patch baut einen Mech aus Bosskomponenten. Kosmetische Belohnungen und optionale Szenen.
- **Versteigerung.** Ein Händler bietet seltene Verbesserungen gegen Ressourcen, Ausrüstung oder einen klar beschriebenen Nachteil. Andere Figuren können als simulierte Bieter auftreten.

### Weitere Modi und Orte

**Chronicles** ist die Kampagne. **Infinity** ist der wiederholbare PvE-Lauf. **Convergence** ist ein späteres PvP-Konzept. Vorgeschlagene Modi umfassen Fracture mit kontrollierbaren Ankern, Extraction mit Transportziel, Overload um einen Kern, Elimination ohne Respawn und Anomaly mit angekündigten Regelwechseln. Ranked benötigt ausreichend große Auswahl, faire Spiegelregeln und getrennte Serverplanung.

**Sanctuary** ist die verlassene Station 9 als wachsender Hub. Trainingshalle, Werkstatt, Archiv, Einsatzzentrale, Trophäenraum und Wohnbereiche werden schrittweise zugänglich. Gerettete NPCs ziehen ein und liefern kurze Gespräche. Ein einfaches Menü bleibt als schneller Zugang zu Missionen erhalten.

**Boss Rush** verbindet bekannte Bosse. **Rogue City** wäre eine größere PvE-Zone mit Weltbossen. **Godfall** stellt einen gesteuerten Boss einer Gruppe gegenüber. **Draft** oder **Randomizer** kombinieren Fähigkeiten unter geprüften Regeln. Ein asymmetrischer Spielleiter könnte Ereignisse und Gegner aus begrenztem Budget setzen. Diese Modi benötigen jeweils eigene Tests und kommen nach dem Kernspiel.

### Frühere Helden und Namensvarianten

Kairos kontrolliert Zeit mit Nachbildern und verzögerten Schüssen. Marion nutzt zwei unterscheidbare Puppen und gespannte Fäden. Viscos verteilt Biomasse und gewinnt sie auf dem Rückweg zurück. Möbius verbindet Räume über Portale. Pendulum nutzt gravitative Kugeln und Trickfolgen. Echolog liest Geräusche, Mimik täuscht Identitäten, Atlas bietet mobilen Schutz. Ihre Konzepte bleiben als Ideen erhalten. In Version 1 werden ausschließlich Ricochet, Ballast und Patch auswählbar.

Der frühere Titel NYC – FRACTURE bezeichnet einen Entwurf. PANTHEON ist der Arbeitstitel, Genesis der Kampagnenbogen. Awakening bezeichnet die Ultimate. Verfügbarkeit von Namen und Marken vor einer Veröffentlichung gesondert prüfen. Die alte Heldenstadt-Geschichte, Modelle und Musik bleiben im Repository als nachvollziehbarer Bestand.

<a id="weitere-ideen"></a>
## 11 · Weitere besprochene Designideen

### Spätere Helden

Diese Figuren sind Vorschläge für spätere Erweiterungen. Ihre Fähigkeiten und Werte brauchen eigene Spieltests.

| Held | Rolle und Erscheinung | Kernidee und Awakening |
|---|---|---|
| Kairos | Präzisions-Damage, schwarzer Mantel und Uhrwerk | Verzögerte Schüsse und Nachbilder. Drei Uhrzeiger sammeln Fortschritt durch Präzision, Nachbild und vorbereitete Treffer. Paradox lässt eine zweite Zeitsequenz mitkämpfen. |
| Marion | Damage, dunkelrotes Bühnenkostüm und Porzellanmaske | Zwei unterschiedliche Puppen, gespannte Fäden und Positionswechsel. Vier Theatermasken öffnen das Grand Finale mit einem Ensemble. |
| Viscos | Tank, türkisfarbene Biomasse und sichtbares Skelett | Masse zwischen Bewegung und Schlägen verteilen. Verschossene Masse auf dem Rückweg nutzen. Mutation aus Aktionen ergibt Predator, Fortress, Hive oder Apex. |
| Möbius | Support, schwebende Porzellanteile und violette Ringe | Portale erhalten Schwung. Rettungen, Heilung und Portalangriffe vervollständigen den räumlichen Würfel. Impossible Geometry verbindet die Grenzen eines Bereichs. |
| Pendulum | Beweglicher Damage, zwei magnetische Kugeln | Unterschiedliche Tricks in einer Folge laden Singularität. Bewegung, Lufttreffer und Umlaufbahnen bilden die Meisterung. |
| Atlas | Tank, vierbeinige mobile Festung | Verbündete können freiwillig mitfahren. Stationäre Schutzstellung und Transport bilden die Grundlage. Mobile Basis ergänzt Heilung und Deckung. |
| Mimik | Damage, spiegelnde Gestalt | Beobachtet Gegner und imitiert Aussehen und Bewegung. Paranoia erzeugt zeitlich begrenzte Doppelgänger. |
| Echolog | Damage, geschlossenes Visier und Resonanztechnik | Liest Geräusche, reflektiert Schall und erzeugt falsche Schritte. Eine angekündigte Resonanzwelle nutzt die gespeicherte Energie. |

### Weitere Erlebnisse

- **Fracture:** Drei Anker verändern lokale Wege. Zwei kontrollierte Anker stabilisieren eine Realität. Wechsel werden angekündigt, sichere Routen bleiben offen.
- **Extraction:** Ein Team begleitet einen instabilen Kern durch die Stadt. Das andere kann alternative Wege sperren.
- **Overload:** Teams kämpfen um einen Kern mit begrenzten sicheren Tragezeiten.
- **Anomaly:** Eine angekündigte Regel wechselt etwa alle 60 Sekunden. Vor jedem Wechsel Zeit zum Reagieren geben.
- **Elimination:** Kurze Runden ohne Respawn. Zuschauende erhalten eine schnelle Rückkehr in die nächste Runde.
- **Godfall:** Eine Person spielt einen großen Boss gegen eine Gruppe. Eigenes Balancing und eigene Karten nötig.
- **Draft und Randomizer:** Fähigkeiten werden aus geprüften Kombinationen zusammengestellt. Ein zufälliger Wechsel darf keine Pflichtfunktion entfernen.
- **Rogue City:** Größere PvE-Zone mit wechselnden Ereignissen und Weltbossen.
- **Boss Rush:** Bekannte Bossphasen hintereinander mit kurzen Erholungspausen.
- **Spielleiter:** Eine Person setzt mit begrenztem Budget Gegner und Anomalien. Die Gruppe sieht Warnungen und erhält Erholungszeit.

### Infinity und langfristiger Fortschritt

Ein Lauf wechselt zwischen Kampf, Entscheidung und Erholung. Die angebotenen Verbesserungen verändern Fähigkeiten sichtbar. Beispielsweise kann Ballast mehr Schwung behalten, während Patch Geräte umsetzt. Kombinationen mit Wiederholungen und Zusatzschaden erhalten Grenzen. Die Wahl zwischen Extraktion und einer weiteren Ebene soll nach einem Boss verständlich sein.

Sanctuary wächst mit geretteten Menschen. Werkstatt, Archiv, Training und Trophäen zeigen Fortschritt. Meisterschaft kann kosmetische Belohnungen, Sprüche und persönliche Missionen freischalten. Die früher vorgeschlagenen Stufen 5, 10, 20, 30, 40, 50, 75 und 100 bleiben Vorschläge für eine spätere Prüfung. Im kompetitiven Modus bleiben Leistungswerte einheitlich.

### Offene Entscheidungen vor Veröffentlichung

- Markenverfügbarkeit von PANTHEON prüfen.
- Konkrete Zahlen nach Spieltests einstellen. Besonders Schadenswerte, Heilung, Abklingzeiten und Awakening-Dauer gemeinsam messen.
- Controller- und Touch-Belegung anhand tatsächlicher Eingabeprobleme prüfen.
- PvP-Teamgröße und Figurenwahl erst mit ausreichendem Testbestand festlegen.
- Zielgeräte und reale Browserleistung dokumentieren. Die bisherigen FPS-Angaben sind Entwicklungsziele.
