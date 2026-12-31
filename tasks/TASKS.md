# Aufgaben

Stand 30.12.2026, 17:00 (Berlin). Fassung 5 ist online, die Sperre ist aufgehoben. Pflege: wer eine Aufgabe bearbeitet. Fertiges löschen, der Verlauf steht in Git und [CHANGELOG](../doku/core/CHANGELOG.md).

**Zustände:** `läuft` · `bereit` (kann beginnen) · `geplant` (eingeordnet, später) · `pausiert` (nur Justin gibt frei) · `Justin` (wartet auf ihn)

Vorrang: P0 zuerst, P1 danach, P2 wenn Zeit ist. Fehler haben eigene Schweregrade in [KNOWN_BUGS](KNOWN_BUGS.md). Größere Aufgaben bekommen einen [Auftrag](../templates/auftrag.md) mit PAN-Nummer in `backlog/`, der bei Beginn nach `active/`, zur Prüfung nach `review/` und am Ende nach `completed/` wandert.

31.12.: Noras Kiosk innen, Schritt 1 „der Raum“ (Justin; `claude/project-thread-e5iv8q`; `quelle/stadt_kiosk_innen.js`, `warenbild.js`, `raumlicht.js`): Verpackungen mit Form und Marke, Regalfächer, eigenes Licht, Möbel, Kasse, Katze, Pinnwand. **Justin prüft von Hand.** Offen (Schritt 2, nach dem Ereignissystem): Noras Tätigkeiten, Kunden, Weltzustände, wechselnde Pinnwand; Nora selbst hat nachts noch wenig Licht.
31.12.: Verstärkung bei Fahndung fährt oder fliegt an, niemand erscheint mehr aus dem Nichts (Justin; `claude/project-thread-nngjzl`; `quelle/anfahrt.js`, `_trupp` in `offenspiel.js`): fertig. **Justin prüft von Hand.** Kanone, Zerstörbarkeit und angreifende Streifen-Transporter dazu (`quelle/anfahrtbild.js`); Werte in `ANFAHRT` sind Vorschlag. Offen: Fahrzeuge in Missionen und Arenen.
31.12.: Geldsystem mit Kaufen und Verkaufen (Justin; `claude/project-thread-1b3qgg`; `quelle/geld.js`, `handel.js`, Anschlüsse in `offenspiel.js`, `station9spiel.js`, `npc/nora.js`): fertig. Offen: Spielprobe und Justins Details; Kleidung und Figuren haben noch keine sichtbare Wirkung.
31.12.: AEGIS laufen statt zu schweben, fünf Trupps auf Streife oder Posten (Justin; `claude/project-thread-9lww5u`; `quelle/streifen.js`, `_ruhen` in `gegner.js`, `_streifen` in `offenspiel.js`): fertig. **Justin prüft von Hand.** Offen: Ankunft per Transporter und Carrier, Fahndung (eigener Thread).
31.12.: Missionszeichen und Rennabschluss (Justin; `claude/project-thread-jxzb4d`; `quelle/offenzeichen.js`, `offenbild.js`, `offenspiel.js`, `offenwelt.js`): Zeichen mit Art, Name und Taste in der Welt, Tafel im Ziel mit Zeit, Bestzeit, Medaille. Offen: Spielprobe von Hand; Medaillengrenzen (`medaille`, Vorschlag).
