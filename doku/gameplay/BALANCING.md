# Balancing

Alle Zahlen sind Startwerte und stehen im Code. Hier steht nur, wo.

| Bereich | Datei in `quelle/` | In F10 regelbar |
|---|---|---|
| Funke, Axt | `funke.js` (`FUNKE`), `axt.js` (`AXT`) | ja |
| Ballast | `ballast.js` (`BALLAST`) | nein |
| Patch | `patch.js` (`PATCH`) | nein |
| Ori | `ori.js` (`ORI`) | nein |
| Chalk | `chalk.js` (`CHALK`) | nein |
| Zerstörung, Dinge, Sprengkraft | `bruch.js` (`BRUCH`, `ARTEN`), `physik.js` (`DINGE`, `SPRENG`) | nein |
| Schwierigkeit | `schwierigkeit.js` (`STUFEN`) | nein |
| FRACTURE | `infinity.js` (`ebene`), `infinity_bosse.js` (`BOSS`), `infinity_wunder.js` | nein |
| Bewegung, Gegner | über `entwickler.js` | ja |

## Regeln
- Höhere Schwierigkeit macht Gegner klüger, nicht nur zäher.
- FRACTURE: Im Lauf darf der Spieler übermächtig werden. Dauerhafte Verbesserungen erhöhen keinen Schaden.
- Eine Änderung nennt vorher, nachher und den Grund und bekommt einen Test, wenn eine Regel daran hängt.

## Offen
- Kein Wert wurde je von einem Menschen erprobt.
- Ballast ist wegen eines Fehlers derzeit unverwundbar, solange sein Bremsschild steht ([KNOWN_BUGS](../../tasks/KNOWN_BUGS.md)). Nach der Behebung muss er neu abgestimmt werden.
