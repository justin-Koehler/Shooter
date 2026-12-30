# PANTHEON · Stilregeln

Ziel: ein spielbarer Comic. **55 % Overwatch** (Formen, Materialien, Licht), **30 % Spider-Verse** (Farbe, Shader, Effekte), **15 % Valorant** (Klarheit).
Aufbau und Stimmung kommen vom [Zielbild](bilder/pantheon-brooklyn-zielbild.jpg), die Farben sind kühler und kräftiger als dort. Kein vereinfachter Realismus.
Die Farbwerte stehen als Code in `quelle/stil.js`. Bitte von dort einbinden, nicht abschreiben.

## Farben und wofür sie stehen

| Farbe | Wert | Nur für |
|---|---|---|
| Gold | `#ffd36a`, Kern `#fff3c4` | Aether: Risse, Ultimate, wichtigste Schaltfläche. Nie für Schüsse oder Warnungen |
| Türkis | `#3fe0d0` | Energie des Helden: Zellen am Gewehr, bereite Fähigkeit |
| Mint | `#4ff0b4` | Heilung und Verbündete (Doppelpfeil über dem Kopf, Pluszeichen) |
| Feuerorange | `#ff7a1f` | Funke: Glut, Axt, Ärmel, Mündungsfeuer |
| Rot | `#ff3b30` | Gegner: Visier, Zielstrahl, Schaden. Sonst sparsam (Markisen, Schilder) |
| Magenta, Violett | `#ff2fa0`, `#5b2a8c` | Anomalien (zusammen mit Gold) und Hollow |
| Tinte | `#101a3c` | Konturen und Schatten in Effekten. Nie reines Schwarz |
| Creme | `#e9dfc9` | Heldentechnik: Gewehr, Geräte |
| Panzerweiß | `#e6e8ea` | AEGIS |
| Nacht | `#0d1420` | Grund der Menüs, dunkle Teile |

## Welt

| Teil | Farbe | Rauheit / Metall |
|---|---|---|
| Backstein | Koralle `#f08a62`, `#d9583f`, Terrakotta `#c4452f`; je Haus ein Ton, Fugen kaum sichtbar | 0,9 / 0 |
| Hochbahn, Geländer | Petrol `#146a78`, wenig Rost an Kanten | 0,6 / 0,3 |
| Asphalt | kühles Blaugrau `#5a6478` | 0,95 / 0 |
| Gehweg, Sturz, Sims | hell und kühl `#d8d2cc` | 0,9 / 0 |
| Laub | Gold `#f2a51e` bis `#ffd23c`, dazu kräftiges Grün `#3f9e3c`; große Blattgruppen | 0,9 / 0 |
| Taxi | `#f5b31c` | 0,35 / 0,1 |
| Heldenmetall | Creme und `#2a2d33` | 0,5 / 0,2 |

- Große Flächen haben einen sanften Verlauf (unten dunkler und wärmer) statt Rauschen. Kanten bekommen eine helle Fase.
- Je Figur höchstens zwei Hauptfarben und eine Leuchtfarbe. Die Silhouette muss auf 40 m lesbar sein.

- Texturen: große ruhige Farbflächen, vereinfachte Ziegel, Abnutzung an den Kanten. Kein Rauschen, nichts Fotografisches.

## Licht und Schattierung

- Sonne warm golden (`#ffc56a`), 25 bis 30 Grad hoch. Himmel oben `#1290e6`, am Horizont hellcyan `#9fe0f5`. Dunst dünn und bläulich, damit die Ferne klar bleibt.
- `quelle/comic.js` zeichnet jedes beleuchtete Material (Standard, Physical, Lambert) von selbst im Comic-Look, auch Eckpunktfarben ohne Textur. Es ist nichts einzubauen:
  - Licht in drei Stufen plus Schatten, jede Kante kurz und weich.
  - Schatten werden blauviolett. Farben deshalb **im Licht** wählen und den Schatten nicht selbst blau malen.
  - Warme Lichtkante an runden Formen, im Schatten kühl blau. Flache Wände bekommen keine: Fasen und Rundungen machen den Unterschied.
  - Rasterpunkte am Übergang zum Schatten, Schraffur im tiefen Schatten, beides nur bis etwa 45 m.
- Ausnahmen je Material: `material.defines.COMIC_GLATT = 1` (bei Lambert vorher `material.defines = {}`) lässt Raster und Schraffur weg (Gesichter, Schilder, kleine Teile).
- Konturen (`quelle/bild.js`) entstehen aus der Bildtiefe, also ohne zweites Zeichnen: Umrisse kräftig, Kanten dünn und nur nah. In der Stufe „niedrig“ gibt es keine.
- Leuchten (Bloom) erst ab Helligkeit 1,25: nur Aether, Energie, Visiere, Lampen und Feuer.
- Vergleich: `?comic=0` zeigt das Spiel ohne Comic-Code.

## Comic-Effekte

Gezielt, nie dauernd. „Screen shake & flashes: off“ schaltet die Trefferbilder ab.

| Effekt | Wann | Aufruf |
|---|---|---|
| Trefferbild (Tinte, Gold, Papier; etwa 3 Bilder, höchstens eins pro Sekunde) | Finisher, große Gegner fallen, Ultimate | `bild.schlag()` |
| Wischbogen | Hieb im Nahkampf | `bild.hieb(neigung)`, Neigung im Bogenmaß, Vorzeichen = Seite |
| Tempolinien | Dash, Rutschen, sehr schnelle Bewegung | von selbst über `bild.wirkung.tempo` (0 bis 1) |
| Farbversatz | am Riss und bei Treffern | von selbst über `bild.wirkung.riss` und `.treffer` |

Zum Ansehen hält `?fx=schlag`, `?fx=tempo` oder `?fx=hieb` den Effekt fest.

## Goldrisse

- Wenige kräftige, spitz auslaufende Linien mit weißgoldenem Kern und weichem Hof. Sie pulsieren langsam (etwa 6 s) und blinken nie.
- Ein großer Riss am Himmel je Ort. In Wänden und Straße nur an Stellen, die zur Geschichte gehören.
- Bei aktiver Ultimate laufen sie auch über Waffe und Arme.

## Anzeige

- Unten links Pluszeichen, schräge weiße Segmente, Zahl. Unten rechts Fähigkeiten im Umriss mit Taste darunter, Trennstrich, Munition. Oben das Ziel. Mitte ein kleines Fadenkreuz.
- Weiß auf dem Bild, keine Kästen. Farbe nur, wenn sich etwas ändert. Alles auch an der Form erkennbar.
- Schrift Barlow Condensed kursiv für Zahlen und Titel, Barlow für Text. Oberfläche auf Englisch.

## Einbau im Code

- `quelle/goldriss.js`: `Himmelsriss` steht schon in `main.js`. Eine Tageszeit in `himmel.js` zeigt ihn mit `riss: 1` (0 bis 1). Zum Ansehen reicht `?riss=1`. Lage und Größe: `new Himmelsriss(scene, { az, el, gross, seed })`.
- `flaechenrisse([{ x, y, z, normal, r, seed }])` liefert alle Risse in Wänden und Straße als ein Netz.
- `aetherAdern(objekt)` legt goldene Adern über Waffe und Arme. Läuft bei aktiver Ultimate von selbst.
- `anzeige.zellen(stand, zustand)`: sechs Zellen der Ultimate, `stand` 0 bis 6, `zustand` `laden`, `bereit` oder `aktiv`.
- `stil.css` gehört zur Seite und muss beim Veröffentlichen mitkopiert werden.
- Bilder aller Anzeigen und Menüs: `node werkzeuge/designbilder.mjs <ordner> [namen]`.
