# Anweisungen für die Umsetzung von PANTHEON

## Auftrag

Baue den vorhandenen Browser-Shooter in Shooter schrittweise zu PANTHEON um. Die vollständige Gestaltung, Geschichte, Zahlen für Spieltests und die Bestandsanalyse stehen in [Report.md](Report.md). Für jede Story-Mission gilt das [Missionsbuch](doku/story/genesis-missionen.md). Die [Dokumentationsübersicht](doku/README.md) trennt aktuelle und historische Unterlagen. Das visuelle Ziel ist [Brooklyn](doku/bilder/pantheon-brooklyn-zielbild.jpg). Lies den Report vor Änderungen vollständig. Die bisherigen Storyfassungen und Modelle bleiben als Vergleich erhalten.

Die erste spielbare Version hat genau drei auswählbare Helden, Ricochet, Ballast und Patch. Der Fokus liegt auf befriedigendem Spielgefühl, einer hochwertigen kleinen Brooklyn-Karte, einer vollständigen Mission und Infinity. Der Report beschreibt auch spätere Ideen. Setze diese nach dem Kernspiel einzeln um.

## Ausgangspunkt

- Arbeite auf dem aktuellen Stand von main. Prüfe vor dem Start Git-Status, vorhandene Anweisungen und aktuelle Tests. Bewahre Änderungen anderer Personen.
- Bestehende Basis ist Three.js mit JavaScript, Jolt, esbuild, GLB und PeerJS. Behalte sie für den ersten Umbau. Eine Engine-Migration braucht einen dokumentierten technischen Grund und einen messbaren Vergleich.
- Nutze quelle/ als Quellcode, modelle/ und werkzeuge/blender/ für Modelle. heldenstadt.js, heldenphysik.js und modelle.paket werden durch npm run bauen erzeugt.
- Die bisherigen Helden Funke und Volta sind standardmäßig wählbar. Granits Faustregeln sind ein Ausgangspunkt für Ballast. Die alten Pfade bleiben bis zur erfolgreichen Migration über Tests oder einen getrennten Legacy-Einstieg erreichbar.
- Bestehende Spielstände versionieren und beim Laden mit klarer Rückfalloption behandeln. Historische Storydaten, Stimmen und Assets erhalten.

## Arbeitsweise

1. Lies die betroffenen Module und ergänze zuerst passende Regeltests. Führe npm test vor und nach Änderungen aus.
2. Entwickle in kleinen Schritten. Jeder Schritt soll spielbar und überprüfbar bleiben. Dokumentiere geänderte Dateien, Testbefehle und offene Fehler.
3. Verwende für jede neue Mechanik denselben Zustand für Simulation und Anzeige. Trenne Eingabe, Regeln, Darstellung und Netzwerk.
4. Spiele Änderungen im Browser mit den vorhandenen Rauch- und Probetests durch. Kontrolliere Konsole, sichtbare Fehler, Eingaben, Ladezeit und Bild.
5. Baue nach Änderungen mit npm run bauen. Prüfe die erzeugte Seite und die zugehörigen Assets. Aktualisiere README und Tests, wenn sich Bedienung oder Start ändern.
6. Halte den Report bei getroffenen Designentscheidungen aktuell. Markiere Testwerte und offene Fragen. Keine ungetestete Funktion als fertig kennzeichnen.

## Umsetzung in Reihenfolge

### 1 · Basis und Ricochet

- Sichere den Ausgangszustand mit Testprotokoll. Prüfe quelle/main.js, helden.js, spieler.js, eingabe.js, blaster.js, gefecht.js und kollision.js.
- Führe eine gemeinsame Heldenkonfiguration mit stabilen IDs ein. Trenne Heldenwahl von Wirt-/Gastrolle und alten Speicherwerten.
- Implementiere Vollautomatik, Visier, Slide mit zwei Ladungen, Impulsgranate und genau einen materialabhängigen Abpraller. Die Trefferabfrage muss ohne Schaden nutzbar sein.
- Bulletstorm nutzt sichtbare Energiezellen und unterschiedliche Ladewege. Direkter Schaden muss für Anfänger genügen.
- Prüfe Nachladen, Reflexionswinkel, Schildrichtung, Slide unter Hindernissen, Granatensprung, Respawn und Touch.

### 2 · Brooklyn

- Nutze lichthafen.js und lichtbild.js als Grundlage für eine begrenzte Karte von ungefähr 150 × 150 Metern.
- Baue Bodega, Hochbahn, Taxi, Station, Platz und Depot mit zwei sicheren Wegen. Setze Hakenpunkte, reflektierende Flächen und Magnetflächen als Daten.
- Orientiere Licht, Silhouetten, Farben und goldene Risse am Zielbild. Prüfe Kollision, Sicht und Navigation für jeden Helden.
- Implementiere Trooper, Bulwark und Hound zuerst. Engineer und Drifter folgen nach den Grundtests.

### 3 · Ballast

- Verwende Faeuste und die Granit-Regeln als Ausgangspunkt. Ergänze Schwung, Ankerseil, Sprung, Notbremsung und drei Schwungräder.
- Prüfe schnelle Kollisionen und Abbruchzustände. Ballast muss ohne Anlauf einen Gegner abwehren können.
- Entgleisung erhält eine begrenzte Dauer und sichere Kontaktintervalle. Teste eine vollständige Schwunglinie und einen Schutzmoment.

### 4 · Patch

- Implementiere Nagelpistole mit automatischer Heilung, Magnethaftung, Rückholung und vier begrenzte Geräte.
- Führe Eigenbau mit drei Bauteilen und acht Startkonfigurationen ein. Geräte brauchen Besitzer, Lebensdauer und saubere Entfernung.
- Prüfe Solospiel, Wandlauf, Deckenkontakt, Heilung bei voller Gesundheit und Montage auf Ballast.

### 5 · Chronicles

- Verwende kampagne.js, kampagne_daten.js, sendung.js und boss.js. Schreibe Lockdown als neue Mission mit eigenen IDs.
- Erzähle Ricochets Befehlsverweigerung, die Begegnung mit Ballast und Patch sowie das Signal der Tochter. Nutze das Missionsbuch für Ziele, Szenen, Übergänge und Checkpoints.
- Ergänze Goliaths angekündigte Phasen, Checkpoints, Untertitel, Wiederholung und überspringbare Dialoge. Prüfe die Mission mit jedem Helden.

### 6 · Infinity

- Verwende PlatzLauf und PlatzGast als Ausgangspunkt. Ergänze Aufgaben, drei Angebote pro Auswahl, 30 definierte Karten und Extraktion nach Bossen.
- Halte Run-Boni getrennt von dauerhaftem Fortschritt. Gleicher Seed muss gleiche Angebote erzeugen. Auswahl und Belohnung dürfen nur einmal wirken.
- Prüfe 20 Ebenen, Bosswechsel, Teamverlust und Extraktion.

### 7 · Koop

- Löse feste Funke-/Volta-Zuordnungen aus netz.js, lobby.js und partnerbild.js. Prüfe zuerst zwei freie Heldenwahlen, dann drei Spieler.
- Der Wirt bestätigt Treffer, Heilung, Geräte und Fortschritt. Clients senden Eingaben und interpolieren entfernte Figuren.
- Teste Verzögerung, Versionskonflikt, Abbruch, Wiederbeitritt und Rückkehr zum letzten bestätigten Checkpoint.

### 8 · Ausbau

- Erst nach dem Kernspiel weitere Genesis-Missionen, Sanctuary, zusätzliche Gegner und die Ideen aus dem Report planen.
- PvP benötigt eigene Balance, genügend Heldenauswahl und eine geeignete Serverarchitektur.

## Abnahme

Für jeden Schritt gelten die konkreten Tests und Spielproben aus Report.md. Ein Schritt ist fertig, wenn die Funktion im Browser geprüft wurde, die relevanten Tests bestehen und bekannte Einschränkungen dokumentiert sind. Schätze Performance anhand gemessener Framezeiten auf den verfügbaren Geräten. Ziel für den ersten Abschnitt sind stabile 60 FPS bei 1080p.

## Befehle

- npm install
- npm test
- npm run bauen
- npm run rauch
- node tests/probe.mjs "modus=wellen" 60

Für Playwright gegebenenfalls die zum Projekt passende Browserinstallation vornehmen. Bei fehlenden Abhängigkeiten oder nicht verfügbaren Geräten die Einschränkung im Testprotokoll festhalten.

## Umfang

Die Dokumentation legt PANTHEON als Ziel fest. Die hier beschriebene Umsetzung erfolgt schrittweise. Alte Quellen und Storyfassungen bleiben bis zur geprüften Ablösung erhalten. Veränderungen an generierten Dateien erfolgen über die Buildwerkzeuge.

## Dokumentation bei Änderungen

- Aktualisiere bei einer umgesetzten Funktion den Status in Report und Fahrplan anhand der tatsächlich bestandenen Tests.
- Halte README, Eingaben, technische Pläne und Modellkonventionen mit dem Build synchron.
- Historische Storyfassungen und Messungen behalten ihren ursprünglichen Stand. Neue Messungen nennen Build, Gerät und Testbedingungen.
- Die alte Heldenstadt bleibt während der Migration startbar. Lösche Altbestände erst nach geprüfter Migration von Spielständen und Assets.
