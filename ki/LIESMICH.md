# Bewohner mit KI

Stand: eine Testperson, Nora hinter dem Tresen ihres Kiosks an der Grand Avenue. Ohne Dienst lebt sie nach festen Regeln
(`quelle/npc/regeln.js`); mit Dienst und `?ki=1` entscheidet Ollama oder Claude. Das Spiel wartet nie auf die Antwort
und prüft sie: nur Aktionen aus der Liste, die gerade möglich sind.

## Starten (Node ab 22.13)

    npm ci
    npm run spiel     # Dienst und Spiel zusammen

Dann `http://localhost:8080/?stadt=brooklyn&karte=gross&ki=1`. Nur der Dienst: `npm run ki`.

## Anbieter

Einstellungen stehen in `~/.pantheon-ki.env` (Vorlage `ki/.env.example`), außerhalb des Repositorys, damit weder git noch
der Webserver des Spiels sie sehen. Ohne Datei: Ollama, falls es läuft und ein Modell bis 6 GB hat, sonst Regeln.
Es wird nichts heruntergeladen.

Claude kostet Geld und läuft nur mit `NPC_AI_PROVIDER=claude`. Wer mit `ant auth login` angemeldet ist, braucht keinen
Schlüssel. Sonst im Terminal (der Schlüssel wird beim Tippen nicht angezeigt; die Zeile überschreibt die Datei):

    read -rs K && printf 'NPC_AI_PROVIDER=claude\nANTHROPIC_API_KEY=%s\n' "$K" > ~/.pantheon-ki.env && chmod 600 ~/.pantheon-ki.env

Kostenschutz: höchstens 120 Modellanfragen je Stunde und ein Tokenbudget je Dienststart, danach gelten die Regeln.
Ein Monatslimit zusätzlich in der Claude Console setzen.

## Schnittstellen (nur 127.0.0.1, nur Seiten von localhost)

| Weg | Zweck |
|---|---|
| `GET /api/npc/health` | Anbieter, Modell, Anfragen, Tokens |
| `POST /api/npc/decide` | `{ npcId, zustand, erinnerungen }` → Entscheidung |
| `POST /api/npc/event` | Erinnerungen ablegen |
| `GET /api/npc/:id/memory` | Erinnerungen lesen (SQLite, `~/.pantheon-ki.sqlite`) |

## Noch nicht gebaut
`batch`, `dialogue`, `conversation`, `city/director`, weitere Bewohner, Beziehungen und Gerüchte untereinander,
F10-Ansicht. Zugang von außen (Anmeldung, Quoten) gibt es nicht: nicht öffentlich betreiben.
