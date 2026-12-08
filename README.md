# Heldenstadt

Ein 3D-Ego-Shooter im Comic-Helden-Stil für den Browser (Rechner und Handy). Als Held „Funke“ verteidigt man eine Großstadt im New-York-Stil gegen die Roboter der „Stahllegion“.

- **Kampagne:** offene Stadt, Aufträge mit Funksprüchen, Kämpfen, Verteidigen, Zerstören, Sammeln und Endgegnern.
- **Wellen-Modus:** immer größere Wellen, jede fünfte mit einem Koloss; Rekord wird gemerkt.
- **Freies Erkunden:** die Stadt ohne Roboter (T Tageszeit, G Regen, F Freiflug).

## Starten

Die Seite besteht aus `index.html` und `heldenstadt.js` (alles andere ist darin eingebaut). Lokal:

```
npm install
npm run bauen        # baut heldenstadt.js aus quelle/ und modelle/
npx http-server .    # oder ein anderer kleiner Webserver, dann index.html öffnen
```

## Bedienung

| | Rechner | Handy |
|---|---|---|
| Laufen | WASD | linker Daumen |
| Umsehen | Maus | rechter Daumen |
| Schießen | Linksklick | FEUER |
| Nachladen | R | LADEN |
| Rennen / Springen | Shift / Leertaste | LAUF / HOCH |
| Ausweichrolle | C oder rechte Maustaste | ROLLE |
| Funkspruch weiter | Enter | Funk-Kasten antippen |
| Pause | Esc oder P | Knopf oben rechts |

## Aufbau

- `quelle/` – das Spiel. Regeln ohne Grafik (getestet): `plan`, `kollision`, `verkehr`, `wetter`, `blaster`, `pfad`, `gegner`, `held`, `wellen`, `dinge`, `kampagne`, `boss`. Bild und Ton: `welt`, `gebaeude`, `strasse`, `himmel`, `luft`, `schuss`, `kampfbild`, `bossbild`, `rauch`, `bild`, `klang`. Oberfläche: `menue`, `anzeige`, `main`.
- `quelle/kampagne_daten.js` – die Geschichte als Daten (Sprecher, Kapitel, Aufträge).
- `modelle/` – Modelle aus Blender (`werkzeuge/blender/*.py` erzeugt sie).
- `tests/` – `npm test` (Regeln, Daten, Modelle), `node tests/rauch.mjs` (Seite im Browser öffnen, Bild ablegen), `node tests/probe.mjs` (ein Automat spielt Wellen oder Kampagne).
- `doku/` – Entwurf und Plan.

Alle Figuren, Namen und die Geschichte sind eigene Erfindungen.
