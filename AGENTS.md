# PANTHEON: Regeln für alle Agenten

Comic-Hero-Shooter im Browser (three.js, JavaScript, Jolt). Diese Datei zuerst lesen, danach nur die Dateien, die zur Aufgabe gehören.

## Wer entscheidet
Justin ist Creative Director. **Seine neueste Aussage gilt**, auch gegen ältere Texte von ihm und gegen jede Datei hier. Was nicht von ihm stammt, heißt „Vorschlag“ oder „Lesart“ und bleibt so gekennzeichnet, bis er es bestätigt.

## Regeln
1. **Vor der Arbeit** TASKS lesen und den Eintrag zur eigenen Aufgabe auf „läuft“ setzen. Pausiertes bleibt pausiert, bis Justin es freigibt.
2. **Erst nachsehen, dann bauen.** Vorhandene Systeme und Modelle zuerst prüfen, bestehende Funktionen erhalten, die Änderung auf den Auftrag begrenzen.
3. **Wortlaut von Justin** nie ändern: `Anweisungen.md`, `Report.md`, `doku/vorgaben/` und die als Wortlaut bezeichneten Dateien in `doku/`. Neue lange Vorgaben im Wortlaut in `doku/vorgaben/` ablegen.
4. **Zahlen stehen an einer Stelle**, im Code. Die Doku verweist darauf, statt sie zu kopieren.
5. **Das Repo ist öffentlich.** Keine privaten Angaben, Zugangsdaten, internen Links oder Namen von Geräten.
6. **Nicht weiterentwickeln:** Volta, Origami, Schwarm und die alten Kapitel 2 bis 6.
7. **Ori ist immer Papier, und seine heutigen Fähigkeiten bleiben unverändert** (Justin, 30.12., 16:03: „egal was ich sag“). Nennt ein Text bei Ori Kristall oder andere Fähigkeiten, gilt trotzdem diese Regel. Das ist die eine Ausnahme von „die neueste Aussage gilt“.
8. **Nichts erfinden.** Bestätigte Vorgabe, beobachteter Stand, Vorschlag und offene Frage unterscheiden. Was nicht ausgeführt wurde, heißt „ungetestet“. Bei Widersprüchen Quelle und Auswirkung in DECISIONS festhalten und Justin nennen.
9. **Das Spiel kennt den Zustand, die Oberfläche zeigt ihn.** Animation und Bewohner reagieren auf vereinbarte Ereignisse.
10. **Erzeugte Dateien nie von Hand ändern:** `heldenstadt.js`, `heldenphysik.js`, `modelle.paket` und `helden.paket` entstehen nur durch `npm run bauen`.

## Fertig heißt
1. Sichtbares wurde im Browser angesehen, auf **allen vier Grafikstufen**. Die Tests merken fehlende Bilder nicht.
2. TASKS, KNOWN_BUGS, CHANGELOG und die betroffene Fachdatei sind nachgezogen.

Fertige Stände kommen ohne Rückfrage per Pull Request nach `main` (Justin, 30.12., 10:34).

## Befehle
```bash
npm ci                   # einmalig
npm run bauen            # Bündel und Modellpakete
npm test                 # Regeltests, etwa 2 Minuten
node tests/rauch.mjs     # Rauchtest im Browser (Playwright nötig)
python3 -m http.server 8080
```
Tests und Build laufen nach Bedarf, sie sind keine Pflicht (Justin, 31.12.). Eine Codeänderung kommt aber erst mit `npm run bauen` im Spiel an.

Einstieg in die Stadt: `http://localhost:8080/?stadt=brooklyn&karte=gross`. Weitere Parameter: [ARCHITECTURE](doku/technical/ARCHITECTURE.md).

## Ordnung
| Ordner | Inhalt |
|---|---|
| `templates/` | Fachvorlagen |
| `tasks/` | TASKS (Übersicht), KNOWN_BUGS, ausführliche Aufträge in `backlog/`, `active/`, `review/`, `completed/` |
| `references/` | Maßgebliche Bilder für Figuren, Umgebung und Oberfläche |
| `reports/` | Prüfberichte in `qa/`, `performance/`, `screenshots/` (entsteht mit dem ersten Bericht) |
| `doku/core`, `art`, `characters`, `world`, `gameplay`, `ui`, `story`, `missions`, `technical` | Was heute gilt, nach Fach |
| `modellierung/` | Anleitungen und Modelldateien, auch die von Justin gelieferten. Modelle und Design machen die Agenten (Justin, 30.12., 16:27) |
| `doku/vorgaben/` und `doku/*.md` | Justins Texte im Wortlaut und Technik im Einzelnen |

## Das gemeinsame Gedächtnis
| Thema | Datei |
|---|---|
| Was das Spiel ist | [PROJECT_VISION](doku/core/PROJECT_VISION.md), [GAME_DESIGN](doku/core/GAME_DESIGN.md) |
| Aussehen | [ART_BIBLE](doku/art/ART_BIBLE.md), [Referenzen](references/README.md) |
| Figuren | [CHARACTER_BIBLE](doku/characters/CHARACTER_BIBLE.md) |
| Stadt | [WORLD_BIBLE](doku/world/WORLD_BIBLE.md) |
| Geschichte | [LORE_BIBLE](doku/story/LORE_BIBLE.md), [MISSIONS](doku/missions/MISSIONS.md) |
| Oberfläche | [UI_DESIGN_SYSTEM](doku/ui/UI_DESIGN_SYSTEM.md) |
| Technik | [ARCHITECTURE](doku/technical/ARCHITECTURE.md), [PERFORMANCE](doku/technical/PERFORMANCE.md) |
| Spielregeln | [GAMEPLAY](doku/gameplay/GAMEPLAY.md), [INTERACTIONS](doku/gameplay/INTERACTIONS.md), [BALANCING](doku/gameplay/BALANCING.md) |
| Planung | [ROADMAP](doku/core/ROADMAP.md), [TASKS](tasks/TASKS.md) |
| Verlauf | [DECISIONS](doku/core/DECISIONS.md), [CHANGELOG](doku/core/CHANGELOG.md), [KNOWN_BUGS](tasks/KNOWN_BUGS.md) |
| Justins Texte im Wortlaut | [doku/vorgaben](doku/vorgaben/README.md), [doku/README](doku/README.md) |
