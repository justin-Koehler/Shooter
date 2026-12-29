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
| Rennen / Springen | Shift / Leertaste | LAUF / HOCH |
| Funkspruch weiter | Enter | Funk-Kasten antippen |
| Pause | Esc oder P | Knopf oben rechts |

Den Helden wählt man im Hauptmenü unter „Held wählen“ (oder mit `?held=funke|granit|volta` in der Adresse).
Jeder spielt anders:

| | Funke (Blaster) | Granit (Nahkampf, Tank) | Volta (fliegt, Blitze) |
|---|---|---|---|
| Linksklick / FEUER | Schießen | Faustkombo (dritter Schlag: Aufwärtshaken) | Kettenblitz halten (kostet Energie, springt auf Nachbarn) |
| Rechte Maustaste / SCHILD | Ausweichrolle | Schild halten (blockt von vorn, kostet Ausdauer) | Blitzsprung |
| C | Ausweichrolle | Ansturm (rammt Roboter weg) | Blitzsprung (kurzer Teleport-Sprint) |
| R | Nachladen | Erdstoß (aus der Luft stärker) | Donnerschlag (aus der Luft stärker) |
| Leertaste halten | Springen | Springen | Schweben, dann gleiten |

## Aufbau

- `quelle/` – das Spiel. Regeln ohne Grafik (getestet): `plan`, `kollision`, `verkehr`, `wetter`, `blaster`, `pfad`, `gegner`, `held`, `wellen`, `dinge`, `kampagne`, `boss`, `helden`, `physik`, `physikplan`. Bild und Ton: `welt`, `gebaeude`, `strasse`, `himmel`, `luft`, `schuss`, `kampfbild`, `bossbild`, `heldenbild`, `physikbild`, `rauch`, `bild`, `klang`. Oberfläche: `menue`, `anzeige`, `main`.
- `quelle/kampagne_daten.js` – die Geschichte als Daten (Sprecher, Kapitel, Aufträge).
- `heldenphysik.js` – Jolt Physics (WebAssembly) als eigene Datei. Sie lädt im Hintergrund nach; fehlt sie, läuft das Spiel ohne lose Dinge und Wrackteile (`?physik=0` schaltet sie ab).
- `modelle/` – Modelle aus Blender (`werkzeuge/blender/*.py` erzeugt sie).
- `tests/` – `npm test` (Regeln, Daten, Modelle), `node tests/rauch.mjs` (Seite im Browser öffnen, Bild ablegen), `node tests/probe.mjs` (ein Automat spielt Wellen oder Kampagne).
- `doku/` – Entwurf und Plan.

Alle Figuren, Namen und die Geschichte sind eigene Erfindungen.

Fremde Bausteine: three.js (MIT) für das Bild, Jolt Physics (MIT, © Jorrit Rouwe) für die Physik. Musik: eigene Komposition (`werkzeuge/musik.py`), Instrumentenklänge aus dem SoundFont MuseScore General (MIT, © S. Christian Collins, Frank Wen u. a.).
