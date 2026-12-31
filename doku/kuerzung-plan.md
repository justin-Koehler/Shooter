# Kürzungsplan (Phase 1: nur gemessen, nichts am Code geändert)

Stand: 31.12.2026, `main` bei `dc05a20`. Gemessen wurde mit Wegwerf-Skripten außerhalb des Repositories.

## Kurz gesagt

- **Die ehrliche Ersparnis liegt unter 10 %.** Ohne weitere Entscheidungen von Justin sind es etwa **1,5 %** (rund 0,15 MB). Mit allen Entscheidungen unten sind es höchstens etwa **6 %**.
- Der Code ist schon dicht. Echte Doppelungen sind klein (identische Funktionen in `quelle/`: rund 5 kB, identische Shader-Funktionen: rund 3 kB).
- Der größte Brocken außerhalb des Spiels sind die Werkzeuge (`werkzeuge/`, 2,7 MB, davon Blender 1,9 MB). Die meisten erzeugen Modelle, die das Spiel heute lädt.
- Ein Teil von Phase 3 kann beweisbar sicher sein: Das gebaute Bündel ist reproduzierbar (nachgebaut: Byte für Byte gleich mit `heldenstadt.js`, 5.040.576 Bytes). Bleibt es nach einem Schritt gleich, hat sich für den Spieler nichts geändert.

## Ausgangswerte

| Wert | Stand |
|---|---|
| Quelltext (js, mjs, py, css, html, sh; ohne gebaute Dateien) | 740 Dateien, 10.123.525 Bytes, 108.844 Zeilen, 10.824 Zeilen über 200 Zeichen |
| Tests | 1000 von 1000 grün, 122 s auf 4 Kernen |
| Bündel `heldenstadt.js` | 5.040.576 Bytes |
| Zeit je Bild | **nicht gemessen** (hier gibt es nur Software-Rendering) |

## Gesperrte Dateien (offene Pull Requests)

Offen sind #100, #101, #102, #105 bis #113. Sie berühren **88 Quelldateien mit 1.980 kB (20 % des Quelltexts)**, darunter `quelle/main.js`. Diese Dateien bleiben unangetastet, solange die PRs offen sind.

<details><summary>Liste</summary>

`index.html` · `offen.css` · `quelle/absprache.js` · `quelle/aegis.js` · `quelle/anzeige.js` · `quelle/axtwurf.js` · `quelle/bild.js` · `quelle/brooklynferndaecher.js` · `quelle/brooklynkulisse.js` · `quelle/brooklynplan.js` · `quelle/brooklynstoff.js` · `quelle/bruchspiel.js` · `quelle/button.js` · `quelle/chalk.js` · `quelle/chalkbild.js` · `quelle/chalkhand.js` · `quelle/chalkloch.js` · `quelle/chalklochbild.js` · `quelle/chalkspiel.js` · `quelle/comic.js` · `quelle/eingabe.js` · `quelle/elite.js` · `quelle/entwickler.js` · `quelle/funke.js` · `quelle/funkeklang.js` · `quelle/gefecht.js` · `quelle/gefuehl.js` · `quelle/gefuehlklang.js` · `quelle/heldenkonfig.js` · `quelle/himmel.js` · `quelle/infinity_helden.js` · `quelle/infinity_karten.js` · `quelle/infinity_zug.js` · `quelle/infinitybau.js` · `quelle/infinityspiel.js` · `quelle/klang.js` · `quelle/lockdown.js` · `quelle/lohnbild.js` · `quelle/main.js` · `quelle/malerhimmel.js` · `quelle/material.js` · `quelle/mission01.js` · `quelle/musikdirektor.js` · `quelle/offenbild.js` · `quelle/offenkarte.js` · `quelle/offenmissionen.js` · `quelle/offenplan.js` · `quelle/offenspiel.js` · `quelle/offenwelt.js` · `quelle/offenzeichen.js` · `quelle/offenzug.js` · `quelle/ori.js` · `quelle/oribild.js` · `quelle/orispiel.js` · `quelle/patch.js` · `quelle/patchbild.js` · `quelle/patchhaft.js` · `quelle/patchspiel.js` · `quelle/physik.js` · `quelle/schwierigbild.js` · `quelle/schwierigkeit.js` · `quelle/schwierigspiel.js` · `quelle/spieler.js` · `quelle/stadt_kraft.js` · `quelle/stadt_zero.js` · `quelle/stimme.js` · `quelle/unterwegs.js` · `stil.css` · `tests/abpraller.test.mjs` · `tests/absprache.test.mjs` · `tests/aegis.test.mjs` · `tests/axtwurf.test.mjs` · `tests/button.test.mjs` · `tests/button_browser.mjs` · `tests/chalk.test.mjs` · `tests/chalk_browser.mjs` · `tests/funke.test.mjs` · `tests/gefuehl.test.mjs` · `tests/infinity.test.mjs` · `tests/ori.test.mjs` · `tests/ori_browser.mjs` · `tests/oridrache.test.mjs` · `tests/patch.test.mjs` · `tests/patch_browser.mjs` · `tests/schwierigkeit.test.mjs` · `werkzeuge/ansichten.mjs` · `werkzeuge/figuren_stimmen.py` · `werkzeuge/spieltest.mjs`

</details>

## 1. Größe je Ordner

| Ordner | Dateien | Bytes | Zeilen | Zeilen über 200 |
|---|---|---|---|---|
| quelle | 396 | 6.396.351 | 60.158 | 7.980 |
| werkzeuge/blender | 130 | 1.948.038 | 29.677 | 899 |
| tests | 139 | 810.065 | 10.914 | 545 |
| werkzeuge | 46 | 354.768 | 3.472 | 392 |
| (Wurzel) | 7 | 223.194 | 1.533 | 361 |
| werkzeuge/figuren | 7 | 210.286 | 1.642 | 357 |
| werkzeuge/fahrzeuge | 7 | 127.684 | 1.104 | 212 |
| werkzeuge/stadtplanung | 8 | 53.139 | 344 | 78 |

### Die 40 größten Quelldateien

| Datei | Bytes | Zeilen |
|---|---|---|
| `quelle/main.js` | 230.137 | 2.580 |
| `quelle/kampagne_daten.js` | 119.685 | 1.225 |
| `quelle/stadt_depot.js` | 92.753 | 355 |
| `quelle/stadt_iron.js` | 88.428 | 228 |
| `quelle/stadt_riverside.js` | 88.255 | 349 |
| `index.html` | 83.425 | 726 |
| `stil.css` | 81.819 | 466 |
| `quelle/aegisfigur.js` | 81.693 | 677 |
| `werkzeuge/blender/entwurf.py` | 81.048 | 1.278 |
| `quelle/schuss.js` | 74.518 | 975 |
| `werkzeuge/blender/kampf.py` | 68.817 | 1.164 |
| `quelle/bruchformen.js` | 67.773 | 685 |
| `quelle/stadt_heightshoefe.js` | 67.642 | 236 |
| `quelle/ereignisse.js` | 67.493 | 888 |
| `quelle/stadt_hafen.js` | 60.102 | 227 |
| `quelle/bruchbild.js` | 59.272 | 464 |
| `quelle/stadt_kraft.js` | 58.668 | 241 |
| `quelle/stadt_zero.js` | 57.475 | 247 |
| `werkzeuge/blender/waffe.py` | 56.220 | 875 |
| `quelle/stadt_zentrum.js` | 52.116 | 249 |
| `tests/infinity.test.mjs` | 51.377 | 448 |
| `quelle/gefecht.js` | 50.498 | 749 |
| `werkzeuge/figuren/einheiten.py` | 50.213 | 262 |
| `quelle/gegner.js` | 49.603 | 751 |
| `quelle/klang.js` | 47.766 | 626 |
| `quelle/chalkkunst.js` | 47.681 | 262 |
| `quelle/chalkspiel.js` | 47.668 | 357 |
| `quelle/stadt_heights.js` | 46.439 | 192 |
| `quelle/orte.js` | 46.396 | 421 |
| `quelle/offenspiel.js` | 45.555 | 357 |
| `quelle/brooklynstoff.js` | 44.870 | 316 |
| `quelle/kampagne.js` | 44.448 | 589 |
| `quelle/brooklynwache.js` | 42.718 | 202 |
| `quelle/infinityspiel.js` | 42.516 | 529 |
| `werkzeuge/fahrzeuge/gross.py` | 41.477 | 274 |
| `quelle/chalkbild.js` | 41.476 | 248 |
| `quelle/szene_stadt.js` | 41.398 | 251 |
| `quelle/stadt_ufer_bild.js` | 40.897 | 169 |
| `hud.css` | 40.419 | 231 |
| `quelle/stadt_heightsgarage.js` | 40.117 | 128 |

Über 1500 Zeilen oder über 150 kB ist nur `quelle/main.js`.

## 2. Toter Code

Geprüft über die Importe ab `quelle/main.js` (und `quelle/_jolt.js`). 391 Module in `quelle/` sind erreichbar.

### Nicht erreichbare Dateien

| Datei | Bytes | Über 100 Commits unverändert | Urteil |
|---|---|---|---|
| `quelle/orte.js` (+ `tests/orte.test.mjs`) | 46.396 | ja (11.12.) | **tot.** Der Kopfkommentar nennt `ortbild.js`, das es nicht mehr gibt. Nur der eigene Test lädt sie |
| `quelle/stadtleben_daten.js` | 20.621 | ja | bleibt: `doku/stadtleben.md` merkt die Daten für später vor |
| `quelle/stadtleben_geschichten.js` | 12.508 | ja | bleibt: wie oben, Geschichte (HELIOS-Hinweise) verweist darauf |
| `quelle/gleisnetz.js` | 7.764 | ja | bleibt: laufender Umbau (`doku/technical/GLEISNETZ.md`) |
| `quelle/treffpunkte.js` | 1.529 | nein | bleibt: Sitzplätze für die Bewohner, vom 30.12. |

`ARCHITECTURE.md` (Zeile 87) nennt `bahnplan.js` noch als nicht erreichbar; das ist überholt.

### Dynamische Zugriffe (vor jedem Löschen beachten)

- `quelle/brooklynklang.js:66` und `quelle/infinity_bosse.js:79` rufen Methoden als `this['_' + name]` auf. Diese sehen ungenutzt aus und sind es **nicht**.
- `quelle/main.js:229` lädt alle `modelle/bau_*.glb` über den Namen. `quelle/main.js` lädt `heldenphysik.js` zur Laufzeit.
- `werkzeuge/stadtplanung/ausgabe.mjs` und `bild.mjs` importieren `brooklynplan.js`, `stadtplan.js`, `stadtteile.js` zur Laufzeit.

### Exportiert, aber nirgends benutzt (21)

`quelle/_jolt.js:default` · `quelle/brooklynriss.js:RISS` · `quelle/brooklynriss.js:VIOLETT` · `quelle/bruchformen.js:BRUCH_MASS` · `quelle/chalkkunst.js:Pinselspur` · `quelle/fracturezug.js:weich` · `quelle/heldenkonfig.js:KONFIG_VERSION` · `quelle/intro.js:KURZ` · `quelle/logo.js:logoEinfarbig` · `quelle/menuebild.js:rissBild` · `quelle/menuebild.js:tuerme` · `quelle/menuebild.js:PORTRAET` · `quelle/musikdirektor.js:RAENGE` · `quelle/paket.js:ordne` · `quelle/paket.js:stelleZurueck` · `quelle/patchgesicht.js:GESICHTER` · `quelle/sicht.js:schattenZahl` · `quelle/stadt_grandavenue.js:SITZE` · `quelle/stadt_grandavenue.js:lokalGA` · `quelle/stadtleben_daten.js:MARKEN_SPAETER` · `quelle/stadtleben_daten.js:PLAKATE_SPAETER`

(`_jolt.js:default` ist der Einstieg des Physik-Bündels und bleibt.)

Dazu 201 Exporte, die nur in der eigenen Datei benutzt werden (nur das Wort `export` ist überflüssig, lohnt nicht) und einige, die nur Tests benutzen (bleiben).

### Ohne Aufrufer: Konstanten, Funktionen, Importe (78)

`quelle/aegis.js: import schuetzen` · `quelle/aegisfigur.js: _q` · `quelle/autos.js: _c` · `quelle/brooklyn.js: import S` · `quelle/brooklyn.js: import LAEDEN_H` · `quelle/brooklynarenabild.js: import eck` · `quelle/brooklynarenadinge.js: M4` · `quelle/brooklynbau.js: import mitte` · `quelle/brooklynplakate.js: import lcg` · `quelle/brooklynplakate.js: import LAEDEN_H` · `quelle/brooklynplakate.js: import LADEN_H` · `quelle/brooklynplakate.js: import anLinie` · `quelle/brooklynstation.js: import lcg` · `quelle/brooklynstufen.js: import BORD` · `quelle/brooklynuntenplan.js: hat` · `quelle/brooklynvorplatz.js: import ball` · `quelle/brooklynzeichen.js: import mitte` · `quelle/chalkbild.js: import aufbau` · `quelle/chalkspiel.js: import ARTEN_C` · `quelle/comicblatt.js: PAPIER` · `quelle/comicblatt.js: GOLD` · `quelle/elite.js: import SCHUETZEN` · `quelle/elite.js: import schuetzen` · `quelle/entwickler.js: import THREE` · `quelle/fracturestuecke.js: ASPHALT` · `quelle/fracturestuecke.js: lila` · `quelle/fracturezug.js: import limousine` · `quelle/heldenbild.js: _s` · `quelle/heldenbild.js: _u` · `quelle/hudboss.js: DUNKEL` · `quelle/infinity.js: import KARTEN` · `quelle/infinity_raeume.js: GELB` · `quelle/infinity_raeume.js: TUERKIS` · `quelle/infinitybild.js: css` · `quelle/infinitykoop.js: import karte` · `quelle/kraefte.js: import BLITZ` · `quelle/main.js: import LEITUNG` · `quelle/main.js: import COMIC` · `quelle/main.js: import alsUrl` · `quelle/main.js: import logoSvg` · `quelle/menue.js: import SCHATTEN` · `quelle/offenspiel.js: import LEBEN` · `quelle/oriulti.js: NULL` · `quelle/patchbild.js: _c` · `quelle/schuss.js: sternTextur` · `quelle/stadt_ga_bild.js: import erker` · `quelle/stadt_hafen.js: import GRAU` · `quelle/stadt_iron.js: import LEUCHT` · `quelle/stadt_iron.js: import draht` · `quelle/stadt_kraft.js: import LEUCHT` · `quelle/stadt_ufer_bild.js: import TKH` · `quelle/stadt_ufer_bild.js: import PLATZ_R` · `quelle/stadt_zentrum.js: LILA` · `quelle/stadtbild.js: import mauernFern` · `quelle/strasse.js: import mal` · `quelle/strasse.js: import fl` · `quelle/strasse.js: import uvStrasse` · `quelle/szene_erwachen.js: import klemm` · `quelle/szene_haus.js: import BORD` · `quelle/szene_sekunden.js: import THREE` · `quelle/szene_stadt.js: import mitte` · `quelle/szenenfigur.js: _f` · `quelle/szenenregie.js: _q` · `tests/autoplan.test.mjs: import SPUR` · `tests/ballast.test.mjs: import BALLAST` · `tests/begleite.test.mjs: import FOKUS` · `tests/button.test.mjs: import BUTTON` · `tests/infinity.test.mjs: import haendler` · `tests/lockdown.test.mjs: import DEPOT` · `tests/ori_browser.mjs: hell` · `tests/szene.test.mjs: import einstellung` · `tests/szene.test.mjs: import Taten` · `tests/taktik.test.mjs: import Kampagne` · `werkzeuge/stadtplanung/ausgabe.mjs: zahl` · `werkzeuge/stadtplanung/bild.mjs: import plan` · `werkzeuge/stadtplanung/grundstuecke.mjs: sp` · `werkzeuge/stadtplanung/grundstuecke.mjs: import hoehe` · `werkzeuge/stadtplanung/matrix.mjs: import knoten`

### Methoden, deren Name nirgends sonst vorkommt (vermutlich tot, rund 2 kB)

`ballast.js: bremskraft` · `brooklynstation.js: sandsaecke` · `chalkbild.js: zuWenig` · `ereignisse.js: leuteZahl` · `gegner.js: schiebeFeuer` · `modelle.js: loadTexture` (wird vermutlich von three.js aufgerufen, bleibt) · `musikdirektor.js: themaZeit` · `offenspiel.js: __orte, __e` (Testhaken, prüfen) · `oriklang.js: kroete` · `oripapier.js: panzerkanten, kroetenkopf, kroetenbein` (Formen liegen in `FORM[name]`, vor dem Löschen Namen prüfen; Oris Fähigkeiten ändern sich nicht) · `schwierigspiel.js: fuerListe` · `szenenfigur.js: schieb`

### Schalter mit festem Wert

- `quelle/ballastfigur.js`: ein `if (0)`-Zweig.
- Keine booleschen Konstanten auf oberster Ebene. Geparkte Missionen (`geparkt: true`) sind **pausiert**, nicht tot.
- `ENTWICKLUNG` wird in beiden Stellungen gebaut (Webseite ohne F10) und bleibt.

### Styles

In `hud.css` zwei Regeln ohne Verwender (`.s4`, `.s5`, rund 0,2 kB; vor dem Löschen auf zusammengesetzte Klassennamen prüfen). `stil.css` und `offen.css`: nichts gefunden.

## 3. Doppelungen

| Funktion | Dateien in `quelle/` | Fassungen | Wirklich gleich? | Ersparnis |
|---|---|---|---|---|
| `klemm` | 38 | 6 (häufigste in 25) | nur innerhalb einer Fassung; die Ränder unterscheiden sich | ~0,7 kB |
| `lcg` (Zufall mit Saat) | 8 | 1 | ja | ~0,6 kB |
| `farbig` | 2 | 1 | ja | ~0,5 kB |
| `weich` / `glatt` / `ein` | 22 | 6 | nein, teils andere Kurven | ~0,3 kB |
| `V` (Vektor-Kurzform) | 21 | 4 | nein | ~0,2 kB |
| `blick`, `stoss`, `beben` in chalk-, ori-, patchspiel | 3 | 1 | ja | ~0,1 kB (Dateien gesperrt) |
| `teil`, `box`, `kasten`, `rohr`, `p`, `P`, `q` | je 8 bis 94 | fast alle verschieden | nein, nur gleicher Name | 0 |
| alle übrigen identischen Funktionen | | | | ~2 kB |
| Shader `hz`, `rz`, `ra` | 2 bis 7 | 1 | ja | ~1,7 kB |
| Shader `h`, `n`, `h2` | 5 bis 17 | 3 bis 10 | nur teilweise | ~1,3 kB |
| Browser-Tests (`hell`, `pruef`, Start der Seite) | 3 bis 5 | fast gleich | prüfen | ~3 kB |
| Tests (`held`, `da`, `lauf`, Klang-Attrappe) | 2 bis 6 | teils gleich | prüfen | ~3 kB |
| Blender: `funke_kopf3.py` und `helden_funke_kopf.py` | 2 | teils gleich | prüfen | ~6,6 kB |

Eine Zeile wie `const klemm = …` durch einen Import zu ersetzen spart fast nichts, weil der Import selbst eine Zeile ist.

## 4. Daten im Code

Rund 660 kB in `quelle/` sind reine Werte (0,5 MB Listen und Objekte, 0,15 MB Aufrufe fast nur aus Zahlen).

| Datei | Anteil Daten |
|---|---|
| `kampagne_daten.js` (120 kB) | 97 % |
| `bahnplan.js` | 95 % |
| `stadtleben_geschichten.js` | 93 % |
| `stadtleben_daten.js` | 89 % |
| `offenplan.js` | 84 % |
| `offenmissionen.js` | 84 % |
| `infinity_helden.js` | 75 % |
| `lockdown.js` | 74 % |
| `mission01.js` | 62 % |
| `infinity_karten.js` | 57 % |
| `orte.js` | 49 % |
| `helden.js` | 47 % |
| `heldenkonfig.js` | 39 % |
| `stadt_depot.js`, `stadt_iron.js`, `stadt_riverside.js`, `stadt_zero.js`, `stadt_heightshoefe.js` | 6 bis 17 % (Formen als Code mit Schleifen) |

**Schritt E spart keine Bytes.** Die großen Datendateien sind schon reine Daten; als JSON würden sie eher größer und verlören ihre Begründungs-Kommentare. Die Stadtdateien sind Bauprogramme, keine Tabellen. Vorschlag: E streichen.

## 5. Alte Fassungen

| Was | Beleg | Größe | Urteil |
|---|---|---|---|
| Orte der alten Kampagne (`orte.js`) | Importgraph, fehlendes `ortbild.js` | 51 kB mit Test | ersetzt, löschen (siehe Frage 1) |
| `werkzeuge/blender/stadt.py` | erzeugt `modelle/stadt.glb`, das es nicht gibt | 24 kB | ersetzt, löschen |
| Kapitel 2 bis 6 | `AGENTS.md` Regel 6: „nicht weiterentwickeln“ | ~76 kB Missionsdaten plus Anhang | **stehen in der Missionsliste im Menü.** Löschen ändert das Spiel (Frage 2) |
| Volta, Schwarm, Origami | `AGENTS.md` Regel 6 | ~46 kB eigene Dateien plus Stellen in etwa 20 Dateien | noch erreichbar (z. B. als Koop-Gast). Löschen ändert das Spiel (Frage 2) |
| Funke 3.0, Versuchsskripte (`funke_neutral`, `_posen`, `_mimik`, `_skelett`, `_form3`, `_gesicht`, `_schau`, `_kopf3`) | Arbeitsplan liegt in den Projektdateien, Formtest offen | 66 kB | **pausiert, bleibt** |
| Ballast, Patch | pausiert | | bleiben |
| Einmal-Ansichten und Bilderzeuger in `werkzeuge/` | keine Ablösung dokumentiert | ~146 kB | nicht „ersetzt“, nur selten genutzt (Frage 3) |
| `werkzeuge/stadtplanung/` | Planungsstand in `doku/technical/*plan.md` | 53 kB | wie oben (Frage 3) |

## 6. Wiederholte Muster

Gesucht wurden Blöcke ab 6 Zeilen, die sich nur in Zahlen und Texten unterscheiden und an mindestens drei Stellen stehen: **rund 5 kB** (in `helden.js`, `texturen.js`, `stadtleben_daten.js` und zwischen `landungsbild.js`, `physikbild.js`, `schwarmbild.js`). Die Module je Held, Gegner und Szene sind einzeln geschrieben, nicht kopiert. Sie auf eine gemeinsame Grundlage zu zwingen wäre ein Umbau mit hohem Risiko und kaum Gewinn. **Schritt F lohnt nicht.**

## Zusatz zur Dateizahl

- **Unter 40 Zeilen:** 59 Dateien in `quelle/`, zusammen 149 kB.
- **Von genau einer Datei in `quelle/` importiert:** 205 Dateien. Das ist meist gewollt (ein Thema je Datei).
- **Beides zugleich** (37, Kandidaten für Schritt H): `ampelbild.js` → `unterwegs.js`, `auszeichnung.js` → `menue.js`, `axtwurf.js` → `main.js`, `ballastkopf.js` → `ballastfigur.js`, `brooklynuntenbild.js` → `brooklynunten.js`, `bruchklang.js` → `bruchspiel.js`, `chalkloch.js` → `chalkspiel.js`, `chalklochbild.js` → `chalkbild.js`, `chalksmileybild.js` → `chalkbild.js`, `fahrzeugplan.js` → `fahrzeuge.js`, `figurfilter.js` → `paket.js`, `finisher.js` → `main.js`, `fokus.js` → `main.js`, `heldenwechsel.js` → `offenspiel.js`, `hudboss.js` → `anzeige.js`, `hudinstrumente.js` → `anzeige.js`, `hudportraet.js` → `anzeige.js`, `karussell.js` → `offenleben.js`, `kontaktschatten.js` → `main.js`, `leistungstest.js` → `main.js`, `menuebild.js` → `menue.js`, `menueklang.js` → `main.js`, `menuetexte.js` → `menue.js`, `musikdaten.js` → `musikdirektor.js`, `offenweg.js` → `offenkarte.js`, `offenzug.js` → `offenspiel.js`, `platzaufbau.js` → `main.js`, `stadt_leben.js` → `stadtbild.js`, `stadt_lebenplan.js` → `stadtplan.js`, `stadt_ufer_tafeln.js` → `stadt_ufer_bild.js`, `sterne.js` → `main.js`, `stil.js` → `goldriss.js`, `szenen.js` → `main.js`, `unterwegs.js` → `main.js`, `wanderschatten.js` → `brooklynlicht.js`, `wasserbild.js` → `lichtbild.js`, `wetter.js` → `main.js`.
- **Über 100 Commits unverändert und nicht erreichbar:** `orte.js`, `stadtleben_daten.js`, `stadtleben_geschichten.js`, `gleisnetz.js`.

### Oft gemeinsam geändert (letzte 200 Commits, ohne Merges)

Gezählt: mindestens viermal und in mindestens 60 % der Änderungen zusammen.

| Gruppe | Zeilen | Zusammenlegen? |
|---|---|---|
| `chalk.js`, `chalkbild.js`, `chalkkunst.js`, `heldenkonfig.js`, zwei Chalk-Tests | 931 | nein, zu groß |
| Blender `chalk_kleid`, `chalk_kopf`, `chalk_leib`, `chalk_malen`, `held_chalk` | 660 | nein, eine Kette je Thema |
| `menuebuehne.js`, `modelle.js`, `partnerbild.js`, `held_skelett.py` | 646 | nein, verschiedene Themen |
| `chalkloch.js` und sein Test | 77 | nein (Test) |
| `oribild.js`, `orispiel.js` | 354 | möglich |
| `stadtbild.js`, `stadtplan.js` | 366 | nein (Bild und Logik getrennt) |
| `kampagne.js`, `offenmissionen.js` | 730 | nein, über 600 |
| `infinity_raeume.js`, `infinityspiel.js` | 677 | nein, über 600 |
| `funke_malen.py`, `helden_funke_kopf.py` | 728 | nein |
| `ori_leib.py`, `ori_malen.py` | 210 | möglich |
| `funke_geraet.py`, `helden_funke.py` | 487 | möglich |

Schritt H bringt nach meiner Schätzung 15 bis 25 Dateien weniger, aber nur 3 bis 5 kB. Ein Test hält die Trennung „Logik ohne Grafik / Grafik“ teils am Leben (Node lädt die Logik allein), deshalb je Fall prüfen.

## 7. Funde nach Ersparnis geteilt durch Risiko

| Rang | Fund | Schritt | Ersparnis | Risiko | Abgesichert durch |
|---|---|---|---|---|---|
| 1 | `orte.js` und ihr Test | A | 51 kB | niedrig | Bündel byte-gleich |
| 2 | `stadt.py` | B | 24 kB | niedrig | kein Verwender, kein Modell |
| 3 | unbenutzte Exporte, Konstanten, Importe | A | ~15 kB | niedrig | Bündel byte-gleich, 1000 Tests |
| 4 | tote Methoden, `if (0)`, zwei CSS-Regeln | A, G | ~3 kB | niedrig bis mittel | Tests; bei Ori und HUD Vergleichsbild |
| 5 | Überflüssiges in Funktionen (nur beim Lesen zu finden, **Schätzung**) | G | 20 bis 40 kB | mittel | Tests, Vergleichsbilder |
| 6 | gleiche Hilfsfunktionen, Testhelfer, Shader | C, D | ~12 kB | mittel | Tests, gleicher Shadertext |
| 7 | kleine Dateien zusammenlegen | H | 3 bis 5 kB | mittel | Tests, Bilder |
| 8 | gleich gebaute Muster | F | ~5 kB | hoch | Bilder je Held |
| – | Daten auslagern | E | 0 | mittel | entfällt |

Nur mit Justins Entscheidung:

| Fund | Ersparnis | Risiko | Abgesichert durch |
|---|---|---|---|
| Einmal-Werkzeuge und Stadtplanung | ~200 kB (2 %) | niedrig | Spiel nicht betroffen |
| Kapitel 2 bis 6 | ~100 kB (1 %) | hoch | Kampagnentests müssten angepasst werden |
| Volta, Schwarm, Origami | ~50 bis 100 kB (1 %) | hoch | Vergleichsbilder |
| Funke-3.0-Skripte (falls aufgegeben) | 66 kB (0,7 %) | niedrig | Spiel nicht betroffen |

## Erwartete Gesamtersparnis

| Fall | Ersparnis |
|---|---|
| Nur, was das Spiel und die Regeln nicht berührt (A bis H) | **etwa 1,5 %** (0,12 bis 0,17 MB), davon ein Teil erst nach dem Merge der offenen PRs |
| Zusätzlich alle Entscheidungen oben | **höchstens etwa 6 %** |

Bytes sind geschätzt, wo „~“ steht. Kommentare (rund 0,6 MB in `quelle/`) zähle ich nicht als Ersparnis; die meisten erklären ein Warum.

## Wo sich der Aufwand trotzdem lohnt (Vorschlag)

1. **Erst die offenen PRs abbauen.** Solange 20 % des Quelltexts gesperrt sind, kann man dort nichts anfassen.
2. **Den sicheren Teil machen (Rang 1 bis 4):** rund 90 kB in wenigen kleinen PRs, ohne sichtbares Risiko.
3. **`quelle/main.js` teilen** (230 kB, 2580 Zeilen). Das spart keine Bytes, aber jede Änderung muss weniger lesen, und parallele Arbeit kollidiert seltener. Erst nach den PRs, als reines Verschieben.
4. C, D, F, G, H nur nebenbei, wenn ohnehin jemand in der Datei arbeitet.

## Phase 2: was sich dadurch ändert

- Für Rang 1 bis 3 genügt der Byte-Vergleich des Bündels plus Tests.
- Vergleichsbilder mit fester Saat und Uhr braucht erst, was das Bündel verändert (C, D, F, H, teils G).
- Die Zeit je Bild lässt sich nur auf einem Rechner mit Grafikkarte sinnvoll messen.

## Offene Fragen an Justin

1. Darf mit `orte.js` auch ihr Test weg? Dann sinkt die Testzahl unter 1000. Das widerspricht „gleiche oder größere Anzahl“, passt aber zu Schritt H.
2. Sollen Kapitel 2 bis 6 und Volta, Schwarm, Origami aus dem Spiel verschwinden? Vorschlag: **nein**, weil du „ohne dass sich das Spiel ändert“ willst.
3. Dürfen die Einmal-Werkzeuge und die Stadtplanungs-Skripte weg? Sie bleiben in der Git-Historie.

## Nicht geprüft

- Zeit je Bild und Vergleichsbilder (gehören zu Phase 2).
- Blender- und Musik-Skripte wurden nicht ausgeführt.
- Tote Methoden und Funktionen innerhalb von Klassen nur über Namen, nicht über Aufrufketten.
- Überflüssiges innerhalb von Funktionen (Schritt G) ist eine Schätzung.
