# Aufgaben

Stand 30.12.2026, 17:00 (Berlin). Fassung 5 ist online, die Sperre ist aufgehoben. Pflege: wer eine Aufgabe bearbeitet. Fertiges löschen, der Verlauf steht in Git und [CHANGELOG](../doku/core/CHANGELOG.md).

**Zustände:** `läuft` · `bereit` (kann beginnen) · `geplant` (eingeordnet, später) · `pausiert` (nur Justin gibt frei) · `Justin` (wartet auf ihn)

Vorrang: P0 zuerst, P1 danach, P2 wenn Zeit ist. Fehler haben eigene Schweregrade in [KNOWN_BUGS](KNOWN_BUGS.md). Größere Aufgaben bekommen einen [Auftrag](../templates/auftrag.md) mit PAN-Nummer in `backlog/`, der bei Beginn nach `active/`, zur Prüfung nach `review/` und am Ende nach `completed/` wandert.

31.12.: Funke neu, Schritt 1: Anatomie, Gesicht, Haare (Justin; `claude/project-thread-burztc`; `werkzeuge/blender/funke_*.py`, `helden_funke.py`, `modelle/helden.glb`): im Pull Request. **Justin prüft das Gesicht.** Offen: Gesicht unter der Maske, Kleidung, Ausrüstung.

31.12.: Wohnungen, erster Teil: Zimmer in The Heights kaufen, betreten, einrichten (Justin; `claude/project-thread-qsd74b`; `quelle/wohnung*.js`, Anschlüsse in `offenspiel.js`, `handel.js`, `stadt_grandavenue.js`, `stadt_ga_innen.js`): fertig. **Justin prüft von Hand.** Offen: Loft, Penthouse, Trophäenwand, Kleiderschrank, Werkbank, echte Aussicht.
31.12.: AEGIS-Propaganda in der Stadt (Justin; `claude/project-thread-aualx6`; `quelle/stadt_propaganda.js`): Plakate, Laternenbanner, zwei Bildschirme an der Kreuzung, fünf Durchsagen; vor dem Riss nur freundliche Heimschutz-Werbung. Sprüche und Orte sind Vorschlag. **Justin prüft von Hand.** Offen: Chalk übermalt Plakate (eigener Schritt).
31.12.: Verstärkung bei Fahndung fährt oder fliegt an, niemand erscheint mehr aus dem Nichts (Justin; `claude/project-thread-nngjzl`; `quelle/anfahrt.js`, `_trupp` in `offenspiel.js`): fertig. **Justin prüft von Hand.** Offen: Kanone und Zerstörbarkeit des Transporters (dieser Thread); Fahrzeuge in Missionen und Arenen.
31.12.: Verstärkung bei Fahndung fährt oder fliegt an, niemand erscheint mehr aus dem Nichts (Justin; `claude/project-thread-nngjzl`; `quelle/anfahrt.js`, `_trupp` in `offenspiel.js`): fertig. **Justin prüft von Hand.** Kanone, Zerstörbarkeit und angreifende Streifen-Transporter dazu (`quelle/anfahrtbild.js`); Werte in `ANFAHRT` sind Vorschlag. Offen: Fahrzeuge in Missionen und Arenen.
31.12.: Geldsystem mit Kaufen und Verkaufen (Justin; `claude/project-thread-1b3qgg`; `quelle/geld.js`, `handel.js`, Anschlüsse in `offenspiel.js`, `station9spiel.js`, `npc/nora.js`): fertig. Offen: Spielprobe und Justins Details; Kleidung und Figuren haben noch keine sichtbare Wirkung.
31.12.: AEGIS laufen statt zu schweben, fünf Trupps auf Streife oder Posten (Justin; `claude/project-thread-9lww5u`; `quelle/streifen.js`, `_ruhen` in `gegner.js`, `_streifen` in `offenspiel.js`): fertig. **Justin prüft von Hand.** Offen: Ankunft per Transporter und Carrier, Fahndung (eigener Thread).
31.12.: Missionszeichen und Rennabschluss (Justin; `claude/project-thread-jxzb4d`; `quelle/offenzeichen.js`, `offenbild.js`, `offenspiel.js`, `offenwelt.js`): Zeichen mit Art, Name und Taste in der Welt, Tafel im Ziel mit Zeit, Bestzeit, Medaille. Offen: Spielprobe von Hand; Medaillengrenzen (`medaille`, Vorschlag).
31.12.: Open World 2.0 Phase 1, Bestandsaufnahme (Justin; `claude/project-thread-6jo0br`; `doku/technical/OPEN_WORLD_2_BESTAND.md`, `doku/vorgaben/open-world-2.md`): fertig, zwei kleine Fehler behoben. Nächstes: Phase 2 World Event Bus (bereit).
