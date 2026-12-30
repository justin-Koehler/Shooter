# Virtuelles Entwicklerstudio aus KI-Agenten

> Von Justin, 30.12.2026, 15:13 Uhr (Berlin), im Wortlaut; nur Überschriften und Tabellen sind für Markdown gesetzt. Freigegeben von Justin um 15:25 Uhr. Umsetzung: AGENTS.md im Hauptordner.

---

Für PANTHEON würde ich ein kleines virtuelles Entwicklerstudio aus spezialisierten KI-Agenten aufbauen. Jeder Agent bekommt einen eigenen Verantwortungsbereich, feste Qualitätsstandards und Zugriff auf eine gemeinsame Projektdokumentation.

Gerade bei den unterschiedlichen Qualitätsstufen unserer Charaktere und Umgebungen brauchen wir eine zentrale Instanz, die den einheitlichen Stil überwacht.

## 1. Empfohlene Agentenstruktur

| Agent | Rolle | Verantwortungsbereich | Priorität |
|---|---|---|---|
| 01 | Game Director | Gesamtvision und Koordination | 🔴 |
| 02 | Technical Director | Architektur und technische Standards | 🔴 |
| 03 | Art Director | Einheitlicher PANTHEON-Artstyle | 🔴 |
| 04 | Character Artist | Helden, Gegner und NPCs | 🔴 |
| 05 | Environment Artist | Gebäude, Natur und Umgebung | 🔴 |
| 06 | UI/UX Designer | HUD, Menüs und Benutzeroberflächen | 🔴 |
| 07 | Gameplay Engineer | Fähigkeiten und Spielmechaniken | 🔴 |
| 08 | Level Designer | Stadtplanung und Spielbereiche | 🔴 |
| 09 | Animation Engineer | Bewegungen und Animationen | 🟠 |
| 10 | Technical Artist | Shader, Beleuchtung und Rendering | 🔴 |
| 11 | AI Engineer | Gegner, NPCs und Verkehr | 🟠 |
| 12 | Narrative Designer | Story, Dialoge und Charaktere | 🟠 |
| 13 | Mission Designer | Missionen und Weltereignisse | 🟠 |
| 14 | VFX Artist | Superkräfte und Spezialeffekte | 🟠 |
| 15 | Audio Designer | Soundeffekte und Atmosphäre | 🟡 |
| 16 | Physics Engineer | Physik und Zerstörung | 🟠 |
| 17 | QA Engineer | Fehler und automatisierte Tests | 🔴 |
| 18 | Performance Engineer | FPS, Speicher und Optimierung | 🟠 |
| 19 | Game Balance Designer | Balancing und Schwierigkeitsgrade | 🟡 |
| 20 | Build & Release Engineer | Versionierung und Veröffentlichung | 🟡 |

🔴 Von Anfang an · 🟠 Nächste Ausbaustufe · 🟡 Später

## 2. Die Geschäftsführung des Projekts

Agent 01 – Game Director

Der wichtigste Agent. Er ist dein zentraler Ansprechpartner und koordiniert alle anderen Agenten.

Aufgaben

* Deine Anforderungen entgegennehmen.
* Aufgabenpakete erstellen.
* Spezialisten beauftragen.
* Abhängigkeiten erkennen.
* Entwicklungsprioritäten festlegen.
* Widersprüchliche Entscheidungen verhindern.
* Ergebnisse überprüfen.
* Entwicklungsfortschritt dokumentieren.
* Roadmap verwalten.
* Das gesamte Spielerlebnis beurteilen.

Wenn du beispielsweise sagst:

„Ich möchte, dass Ballast Autos als Schutzschild verwenden kann.“

Dann teilt der Game Director die Arbeit selbstständig auf.

| Agent | Aufgabe |
|---|---|
| Gameplay Engineer | Greif- und Schildmechanik |
| Physics Engineer | Fahrzeugphysik und Kollision |
| Animation Engineer | Greifen und Hochheben |
| UI/UX Designer | Interaktionsanzeige |
| VFX Artist | Funken und Einschläge |
| Audio Designer | Metall- und Einschlagsgeräusche |
| AI Engineer | Reaktionen der Bevölkerung |
| QA Engineer | Funktionsprüfung |

Du kommunizierst hauptsächlich mit dem Game Director.

Agent 02 – Technical Director

Verantwortlich für die technische Gesundheit des gesamten Projekts.

* Softwarearchitektur.
* Ordnerstruktur.
* Modulare Systeme.
* Schnittstellen.
* Coding Standards.
* Abhängigkeiten.
* Datenstrukturen.
* Code Reviews.
* Versionsverwaltung.
* Vermeidung redundanter Systeme.
* Technische Schulden.
* Performancebudgets.

Er verhindert beispielsweise, dass jeder Charakter eine eigene, vollständig unabhängige Physikimplementierung bekommt.

Agent 03 – Art Director

Für PANTHEON einer der wichtigsten Agenten überhaupt.

Er besitzt die Verantwortung über unseren gesamten Painted-Fracture-Artstyle.

Verantwortlich für

* Farbpaletten.
* Formsprache.
* Charakterproportionen.
* Materialqualität.
* Beleuchtung.
* Schattenfarben.
* Comic-Konturen.
* Texturstil.
* Visuelle Konsistenz.
* Qualitätskontrolle anhand von Screenshots.

Seine Referenzmodelle sind aktuell Funke und Ballast.

Er überprüft beispielsweise, ob GL!TCH neben den anderen Helden tatsächlich wie ein Charakter aus derselben Spielwelt aussieht.

---

## 3. Grafikabteilung

Agent 04 – Character Artist

Verantwortlich für sämtliche Figuren.

* Charaktermodellierung.
* Gesichtsanatomie.
* Kleidung.
* Waffen.
* Ausrüstung.
* Haare.
* Fell.
* Mechanische Konstruktionen.
* Skins.
* Gegnerdesign.
* NPC-Variationen.
* Charakter-Silhouetten.
* Modellierungsqualität.

Aktuelle Aufgaben für PANTHEON

* Chalk vollständig überarbeiten.
* Ori an unseren Stil angleichen.
* Buttons Fell stilisieren.
* GL!TCH entwickeln.
* Patch mechanisch detaillieren.
* Gemeinsame Charakterproportionen etablieren.

Agent 05 – Environment Artist

Verantwortlich für die optische Ausarbeitung der Spielwelt.

* Architektur.
* Gebäudefassaden.
* Innenräume.
* Straßen.
* Vegetation.
* Fahrzeuge.
* Parkanlagen.
* Stadtmöbel.
* Dekorationen.
* Gebrauchsspuren.
* Environmental Storytelling.

Dieser Agent würde beispielsweise das Karussell, die Pizzeria, den Plattenladen und die Dachterrasse überarbeiten.

Agent 06 – UI/UX Designer

Ja, dafür würde ich unbedingt einen eigenen Agenten verwenden.

Er entwickelt sämtliche Benutzeroberflächen und deren Bedienung.

Hauptmenü

* Startbildschirm.
* Spielstandauswahl.
* Schwierigkeitsgrade.
* Einstellungen.
* Charakterauswahl.
* Ladebildschirme.

Ingame-HUD

* Lebensanzeige.
* Fähigkeiten.
* Cooldowns.
* Ultimate-Anzeige.
* Minimap.
* Fadenkreuz.
* Kompass.
* Missionsziele.
* Interaktionshinweise.
* Schadensanzeigen.

Weitere Systeme

* Stadtkarte.
* Charakterübersicht.
* Fähigkeitenbaum.
* Missionsjournal.
* Dialogsystem.
* Tutorial.
* Inventar.
* Benachrichtigungen.
* Barrierefreiheit.

Er benötigt ein verbindliches UI Design System mit Typografie, Farben, Abständen, Komponenten, Icons und Animationen.

Agent 10 – Technical Artist

Die technische Verbindung zwischen Grafik und Programmierung.

* PANTHEON Master Shader.
* Cel Shading.
* Outline Rendering.
* Ambient Occlusion.
* Global Illumination.
* Wasser-Shader.
* Grass Shader.
* Fell-Shader.
* Materialsystem.
* Post Processing.
* Color Grading.
* Tageszeiten.
* Wetter.
* Dynamische Beleuchtung.

Dieser Agent sorgt dafür, dass sämtliche Assets unter denselben Renderingbedingungen funktionieren.

Agent 14 – VFX Artist

Verantwortlich für alle visuellen Effekte.

| Held | Spezialeffekte |
|---|---|
| Chalk | Farbe, Spritzer, Graffiti |
| Ori | Kristalle und Dimensionsenergie |
| Funke | Feuer, Hitze, Rauch und Dampf |
| Ballast | Druckwellen, Trümmer und Staub |
| Button | Stoffpartikel und Füllwatte |
| Patch | Medizinische Energie und Hologramme |
| GL!TCH | Pixel, digitale Verzerrungen und Datenfragmente |

Zusätzlich entwickelt er Explosionen, Einschläge, Geschosse und Umwelteffekte.

---

## 4. Gameplay-Abteilung

Agent 07 – Gameplay Engineer

Er programmiert das eigentliche Spielgefühl.

* Charaktersteuerung.
* Bewegung.
* Springen.
* Sprinten.
* Klettern.
* Kampfsystem.
* Waffen.
* Fähigkeiten.
* Ultimate-System.
* Ressourcen.
* Lebenspunkte.
* Schadensberechnung.
* Interaktionssystem.
* Charakterwechsel.
* First-Person-Kamera.

Jeder Held erhält ein eigenes Gameplay-Profil auf Grundlage gemeinsamer Systeme.

Agent 08 – Level Designer

Plant die spielerische Struktur der Welt.

| Level Designer | Environment Artist |
|---|---|
| Wo steht ein Gebäude? | Wie sieht das Gebäude aus? |
| Welche Wege gibt es? | Wie werden die Wege gestaltet? |
| Wo findet ein Kampf statt? | Welche Objekte stehen dort? |
| Wie erreicht man ein Dach? | Wie sieht die Dachlandschaft aus? |
| Wo startet eine Mission? | Wie wirkt der Missionsstandort? |

Für Brooklyn übernimmt er:

* Straßenhierarchie.
* Viertelstruktur.
* Bewegungsrouten.
* Dachverbindungen.
* Geheimgänge.
* Kampfarenen.
* Hochbahn.
* Untergrund.
* Orientierung.
* Platzierung von Missionsorten.

Agent 09 – Animation Engineer

* Skeleton Rigging.
* Facial Rigging.
* Inverse Kinematics.
* Animation Blending.
* Motion Warping.
* Laufanimationen.
* Kampfanimationen.
* Waffenanimationen.
* Idle-Animationen.
* Stoffbewegungen.
* Secondary Motion.
* Interaktionsanimationen.

Er sorgt beispielsweise dafür, dass Ballast beim Hochheben eines Autos tatsächlich die Hände an der Karosserie positioniert.

Agent 11 – AI Engineer

Verantwortlich für die gesamte künstliche Intelligenz innerhalb des Spiels.

Bevölkerung

* NPC-Tagesabläufe.
* Gespräche.
* Einkaufen.
* Arbeiten.
* Verkehr.
* Panik.
* Fluchtverhalten.
* Reaktionen auf Helden.

Gegner

* Wahrnehmung.
* Wegfindung.
* Deckungssuche.
* Gruppenkoordination.
* Angriffsverhalten.
* Rückzug.
* Bossmechaniken.
* Unterschiedliche Schwierigkeitsgrade.

Begleiter

* Unterstützung.
* Rettung.
* Wiederbelebung.
* Gemeinsame Fähigkeiten.
* Charakterbezogene Entscheidungen.

Agent 16 – Physics Engineer

Für unser geplantes Gameplay besonders wichtig.

* Fahrzeugphysik.
* Zerstörbare Umgebung.
* Gebäudeschäden.
* Greifbare Objekte.
* Wurfmechaniken.
* Gewicht und Trägheit.
* Kollision.
* Ragdoll.
* Materialreaktionen.
* Temperatur.
* Wasser.
* Dynamische Trümmer.

Er entwickelt die Grundlage dafür, dass jeder Held unterschiedlich mit der Stadt interagieren kann.

---

## 5. Story und Spielinhalt

Agent 12 – Narrative Designer

Der Autor des PANTHEON-Universums.

* Hauptgeschichte.
* Hintergrundgeschichten.
* Charakterentwicklung.
* Beziehungen.
* Dialoge.
* Schurken.
* Fraktionen.
* Weltereignisse.
* Historische Ereignisse.
* Zeitungsartikel für Daily Pulse.
* Persönliche Missionen.
* Lore-Konsistenz.

Er verwaltet eine zentrale Lore Bible, damit sich die Geschichte nicht widerspricht.

Agent 13 – Mission Designer

Verwandelt die Geschichte in spielbare Missionen.

* Missionsabläufe.
* Missionsziele.
* Nebenaufgaben.
* Dynamische Ereignisse.
* Alternative Lösungswege.
* Checkpoints.
* Missionsbelohnungen.
* Bosskämpfe.
* Tutorialmissionen.
* Open-World-Aktivitäten.

Agent 19 – Game Balance Designer

* Lebenspunkte.
* Schaden.
* Cooldowns.
* Bewegungsgeschwindigkeit.
* Gegneranzahl.
* Schwierigkeitsgrade.
* Charakterstärken und Schwächen.
* Fähigkeitenkombinationen.
* Fortschrittssystem.
* Belohnungen.

Er sollte beispielsweise prüfen, ob GL!TCH mit seiner Teleportation und Objektduplikation ganze Missionen unbeabsichtigt überspringen kann.

---

## 6. Qualitätssicherung

Agent 17 – QA Engineer

Dieser Agent sucht aktiv nach Fehlern.

* Automatisierte Tests.
* Gameplay-Tests.
* Kollisionstests.
* Regressionstests.
* Screenshotvergleiche.
* Ungültige Spielzustände.
* Speicherstandtests.
* Missionsblockaden.
* Fehlerhafte Animationen.
* UI-Überlappungen.
* Unterschiedliche Bildschirmauflösungen.

Er sollte Änderungen unabhängig von dem Agenten überprüfen, der sie implementiert hat.

Agent 18 – Performance Engineer

* FPS-Analyse.
* CPU-Auslastung.
* GPU-Auslastung.
* RAM-Verbrauch.
* Draw Calls.
* Polygonanzahl.
* Shader-Komplexität.
* LOD-Systeme.
* Instancing.
* World Streaming.
* Speicherlecks.
* Ladezeiten.

Gerade wenn PANTHEON weiterhin im Browser laufen soll, ist dieser Agent extrem wertvoll.

Agent 20 – Build & Release Engineer

* Git-Verwaltung.
* Feature Branches.
* Releases.
* Build-Prozesse.
* Backups.
* Versionsnummern.
* Changelogs.
* Automatisierte Builds.
* Wiederherstellung funktionierender Versionen.

---

## 7. So würde ich die Agenten organisieren

```mermaid
flowchart TD
    U["Justin · Creative Director"] --> GD["Game Director"]
    GD --> TD["Technical Director"]
    GD --> AD["Art Director"]
    GD --> ND["Narrative Designer"]
    GD --> QA["QA Engineer"]
    TD --> GP["Gameplay Engineer"]
    TD --> AI["AI Engineer"]
    TD --> PH["Physics Engineer"]
    TD --> PE["Performance Engineer"]
    GP --> AN["Animation Engineer"]
    GP --> BA["Game Balance"]
    AD --> CA["Character Artist"]
    AD --> EA["Environment Artist"]
    AD --> UI["UI/UX Designer"]
    AD --> TA["Technical Artist"]
    TA --> VFX["VFX Artist"]
    ND --> MD["Mission Designer"]
    MD --> LD["Level Designer"]
    QA --> BR["Build & Release"]
    GD --> AU["Audio Designer"]
```

---

## 8. Gemeinsames Gedächtnis aller Agenten

Das ist entscheidend. Alle Agenten benötigen Zugriff auf dieselben verbindlichen Informationen.

Ich würde folgende Projektdokumentation anlegen.

| Datei | Inhalt |
|---|---|
| AGENTS.md | Allgemeine Regeln und Zuständigkeiten |
| GAME_DESIGN.md | Gesamtes Spielkonzept |
| ART_BIBLE.md | Verbindlicher PANTHEON-Artstyle |
| CHARACTER_BIBLE.md | Sämtliche Charaktere |
| WORLD_BIBLE.md | Stadt, Viertel und Gebäude |
| LORE_BIBLE.md | Geschichte und Universum |
| UI_DESIGN_SYSTEM.md | GUI, Farben und Komponenten |
| ARCHITECTURE.md | Technische Architektur |
| GAMEPLAY.md | Spielmechaniken |
| INTERACTIONS.md | Charakter- und Weltinteraktionen |
| BALANCING.md | Werte und Fähigkeiten |
| MISSIONS.md | Missionsstruktur |
| PERFORMANCE.md | Technische Budgets |
| ROADMAP.md | Geplante Entwicklung |
| TASKS.md | Aktuelle Aufgaben |
| DECISIONS.md | Getroffene Entscheidungen |
| CHANGELOG.md | Änderungen |
| KNOWN_BUGS.md | Bekannte Fehler |

Zusätzlich benötigt ihr einen gemeinsamen Referenzordner mit den freigegebenen Charakterbildern, Screenshots, Farbpaletten und visuellen Qualitätsstandards.

## 9. Welche Agenten würde ich tatsächlich jetzt einrichten?

20 spezialisierte Rollen sind langfristig sinnvoll. Für deinen aktuellen Entwicklungsstand würde ich mit 10 Agenten anfangen und mehrere verwandte Aufgaben zusammenfassen.

| Agent | Zuständigkeit |
|---|---|
| Director | Projektleitung und Koordination |
| Architect | Architektur, Codequalität und Builds |
| Art Director | Artstyle, Shader und Beleuchtung |
| Character Artist | Helden, Gegner und Animationen |
| World Designer | Stadt, Gebäude und Level Design |
| UI/UX Designer | Sämtliche Benutzeroberflächen |
| Gameplay Engineer | Fähigkeiten, Physik und Interaktionen |
| AI Engineer | NPCs, Gegner und Verkehr |
| Story Designer | Geschichte, Missionen und Dialoge |
| QA Engineer | Fehler, Performance und Tests |

Die zehn Agenten müssen nicht permanent gleichzeitig arbeiten. Der Director aktiviert jeweils die benötigten Spezialisten. Dadurch sparst du Kontext, Rechenleistung und Nutzungskontingent und reduzierst Konflikte bei gleichzeitigen Codeänderungen.

Meine Empfehlung für dein Setup: Du bist der Creative Director. Die KI übernimmt die technische Projektleitung und die spezialisierten Entwicklungsaufgaben. Du entscheidest über das kreative Ergebnis und kannst beispielsweise einfach sagen:

Überarbeitet Riverside vollständig nach unserer Art Bible. Verbessert das Karussell, die Vegetation, die NPCs, die Interaktionen und die Beleuchtung. Prüft anschließend die Performance und erstellt Vorher-Nachher-Screenshots.

Der Director zerlegt diese Anforderung in einzelne Aufgaben, koordiniert die zuständigen Agenten und lässt das Gesamtergebnis abschließend prüfen.
