> **Archiv, nicht mehr maßgeblich.** Heute gelten [WEGWEISER](WEGWEISER.md), [ROADMAP](core/ROADMAP.md) und [TASKS](../tasks/TASKS.md). Die Datei bleibt hier, weil Report.md auf sie verweist.

# PANTHEON – Fahrplan

[Report](../Report.md) · [Anweisungen](../Anweisungen.md) · [Technischer Plan](archiv/plan-30-12.md)

## Ausgangslage

Der vorhandene Build ist Heldenstadt. Funke und Volta sind wählbar, Granits Nahkampfregeln existieren. Stadt, Gegner, Kampagne, Wellen, Platzmodus und Zweier-Koop liefern wiederverwendbare Grundlagen. Das neue Trio und die Brooklyn-Mission benötigen eigene Implementierung und Spieltests. Der Bericht enthält die Zuordnung der Module.

## Reihenfolge

- [ ] **0 · Bestand sichern.** Auf aktuellem main testen, Build und Browserstart prüfen, Geräte und Ergebnisse protokollieren. Alte Spielstände sichern.
- [ ] **1 · Ricochet.** Vollautomatik, Visier, Slide, Impulsgranate und Querschläger. Sechs Energiezellen für Bulletstorm mit verständlichen Ladewegen. Anfänger können durch Direkttreffer laden.
- [ ] **2 · Brooklyn.** Einen ungefähr 150 × 150 m großen Bereich mit Hochbahn, Bodega, Station, Platz und Depot spielbar machen. Trooper, Bulwark und Hound zuerst. Alle Pflichtwege sind zu Fuß erreichbar. *Stand: Die drei Gegner sind gebaut und auf der alten Karte automatisch geprüft, der Test in Brooklyn fehlt.*
- [ ] **3 · Ballast.** Schwung, Ankerseil, Schläge, Notbremsung und Entgleisung. Die drei Schwungräder über echte Aktionen aktivieren. Schnelle Kontakte und enge Räume prüfen.
- [ ] **4 · Patch.** Nagelpistole, Magnetstiefel, Geräte und Eigenbau. Heilung und Schaden eindeutig bestätigen. Acht Mech-Konfigurationen als Startentwurf.
- [ ] **5 · Chronicles.** Lockdown als ersten vollständigen Einsatz umsetzen. Engineer, Drifter und Goliath ergänzen. Checkpoints, Funk und Untertitel prüfen. *Stand: Engineer, Drifter und Goliath sind gebaut und automatisch geprüft, der Einsatz selbst fehlt.*
- [ ] **6 · Infinity.** Vorhandenen Platzregler erweitern. Drei Kartenangebote je Ebene, 30 Verbesserungen, Bossrhythmus und Extraktion testen. Stand 30.12.2026: solo mit Funke umgesetzt (Portale, Seltenheiten, sechs Kampfräume, fünf Ereignisse, Marken, Gesetze, Goliath und Koloss, Build-Übersicht), automatisch über 31 Ebenen geprüft. Offen sind menschlicher Spieltest, Bildrate, Brooklyn-Karte, Parallelwelten und Koop.
- [ ] **7 · Koop.** Freie Heldenwahl für zwei Spieler, danach dritten Platz. Synchronisierung, Verbindungsabbruch und bestätigte Checkpoints prüfen.
- [ ] **8 · Ausbau.** Weitere Genesis-Kapitel und Sanctuary planen. Zusätzliche Helden und PvP nach einer eigenen Design- und Technikprüfung aufnehmen.

## Abnahme je Schritt

1. Relevante Regeltests ergänzen und `npm test` ausführen.
2. Mit `npm run bauen` generierte Dateien aktualisieren.
3. Rauchtest und passende Spielprobe im Browser ausführen.
4. Steuerung, Bild, Audio und erreichbare Ziele manuell prüfen.
5. Ergebnisse, bekannte Fehler und nächste Arbeit in der Änderung dokumentieren.

Die Kästchen stehen für die PANTHEON-Umsetzung. Vorhandene Bestandssysteme allein erfüllen die Abnahme nicht. Frühere Planung steht im [Archiv](archiv/fahrplan.md).
