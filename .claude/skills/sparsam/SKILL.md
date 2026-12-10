---
name: sparsam
description: Use for all work on IRON PANTHEON (heldenstadt) and whenever the user says "sparsam", "token sparen" or "effizient". Rules to spend as few tokens as possible without losing quality.
---

# Sparsam arbeiten

Ziel: gleiche Qualität, weniger Tokens. Jede Lese- und Ausgabezeile kostet bei jedem weiteren Schritt erneut.

## Lesen
- Erst `grep -n` / `sed -n a,bp`, nie ganze große Dateien (main.js, index.html, kampagne_daten.js).
- Nichts zweimal lesen. Nach Edit nicht nachlesen.
- Bibel und Fahrplan: nur den Tab oder Abschnitt lesen, der gebraucht wird. Stand steht in `doku/fahrplan.md`.
- Helfer (Agent) nur für breite Suchen über viele Dateien; nicht für Dinge, die 1–3 Befehle lösen.

## Befehle
- Ausgabe kürzen: `| tail -3`, `| grep -E "^# (pass|fail)|^not ok"`, `>/dev/null`.
- Tests: `node --test tests/*.test.mjs 2>&1 | grep -E "^# (pass|fail)|error:"`.
- Bauen: `npm run bauen >/dev/null 2>&1`.
- Mehrere unabhängige Schritte in einen Bash-Aufruf oder parallele Aufrufe.
- Mehrere Änderungen an einer Datei: ein Python-Skript mit `replace` und `assert`, statt vieler Edits.

## Schreiben
- Code knapp, Kommentare kurz, keine Wiederholung bekannter Fakten.
- Commit nur am Ende eines Schritts, Nachricht 1–3 Zeilen plus Pflicht-Fußzeilen.

## Antworten
- Caveman-Stil, Deutsch, höchstens 3 Punkte. Zahlen statt Prosa.
- Keine Zusammenfassung von dem, was der Nutzer schon sieht. Keine Optionen-Listen ohne Grund.
- Fragen nur, wenn wirklich unklar (dann AskUserQuestion, eine Frage).

## Nicht sparen an
- Tests vor dem Commit, Prüfung im Browser bei sichtbaren Änderungen, ehrliche Ergebnisse.

## Veröffentlichen (Nutzer, 10. Dezember)
- Nach jeder sichtbaren Änderung, die der Nutzer verlangt: bauen, testen, committen, pushen, dann die Website neu veröffentlichen und die URL nennen.
- Website: Artefakt-Slug `28c9d0b1-a755-4d0e-a12a-d603d637056e`. `get_artifact` für base_version/read-Modus, dann `publish_files` mit index.html, heldenstadt.js (bei Bedarf heldenphysik.js, schrift/, stimmen.*).
