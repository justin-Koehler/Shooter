# PANTHEON · Stilregeln

Ziel: ein hochwertiger Arcade-Look. **70 % stilisiertes 3D** (runde Kanten, gemalte Verläufe, klare Materialien, weiches Umgebungslicht), **20 % Comic** (Lichtstufen, Raster, farbige Konturen), **10 % Riss-Effekte** (Farbversatz, Verzerrung, Trefferbilder).
Vorbilder sind Overwatch, dazu Spider-Verse und Valorant. Aufbau und Stimmung kommen vom [Zielbild](bilder/pantheon-brooklyn-zielbild.jpg).
Die Umgebung bleibt zurückhaltender als Helden, Gegner und Fähigkeiten, damit man diese sofort sieht.
Die Farbwerte stehen als Code in `quelle/stil.js`. Bitte von dort einbinden, nicht abschreiben.

## Farben und wofür sie stehen

| Farbe | Wert | Nur für |
|---|---|---|
| Gold | `#ffcd48`, Kern `#fff0b8` | Aether: Risse, Ultimate, wichtigste Schaltfläche. Nie für Schüsse oder Warnungen |
| Türkis | `#3fe0d0` | Energie des Helden: Zellen am Gewehr, bereite Fähigkeit |
| Mint | `#42f5be` | Heilung und Verbündete (Doppelpfeil über dem Kopf, Pluszeichen) |
| Feuerorange | `#ff7a1f` | Funke: Glut, Axt, Ärmel, Mündungsfeuer |
| Signalrot | `#f04455` | Gegner: Visier, Zielstrahl, Schaden. Sonst sparsam (Markisen, Schilder) |
| Riss-Violett | `#9c52e8`, dunkel `#5b2a8c` | Riss und Anomalien (zusammen mit Gold), Hollow |
| Metall | `#283d54` | Dunkles Metall, Beschläge |
| Creme | `#e9dfc9` | Heldentechnik: Gewehr, Geräte |
| Panzerweiß | `#e6e8ea` | AEGIS |
| Nacht | `#0d1420` | Grund der Menüs, dunkle Teile |

## Welt

| Teil | Farbe | Rauheit / Metall |
|---|---|---|
| Backstein | warme Koralle um `#d66a4d`; je Haus ein Ton, Fugen kaum sichtbar | 0,9 / 0 |
| Hochbahn, Geländer | Petrol `#23727a`, Kanten heller, Rost nur an Schrauben, Verbindungen und Wasserabläufen | 0,6 / 0,3 |
| Asphalt | kühles Blaugrau `#5a6478` | 0,95 / 0 |
| Gehweg, Sturz, Sims | warmes Beige `#d8c6af` | 0,9 / 0 |
| Laub | von unten nach oben `#174c43`, `#28734b`, `#4e994a`, `#83bb47`, Sonnenspitzen `#c2d95b`; Herbst `#f5a33b` | 0,9 / 0 |
| Taxi | `#f5b31c` | 0,35 / 0,1 |
| Heldenmetall | Creme und `#2a2d33` | 0,5 / 0,2 |

- Große Flächen haben einen sanften Verlauf (unten dunkler und wärmer) statt Rauschen. Kanten bekommen eine helle Fase.
- Je Figur höchstens zwei Hauptfarben und eine Leuchtfarbe. Die Silhouette muss auf 40 m lesbar sein.

- Texturen: große ruhige Farbflächen, vereinfachte Ziegel, Abnutzung an den Kanten. Kein Rauschen, nichts Fotografisches.

## Licht und Schattierung

- Sonne warm golden (`#ffd18a`), 25 bis 30 Grad hoch. Himmel oben `#4ca9ef`, am Horizont hellcyan `#a2ddf5`, Schatten `#514d79`. Dunst dünn und bläulich, damit die Ferne klar bleibt.
- `quelle/comic.js` zeichnet jedes beleuchtete Material (Standard, Physical, Lambert) von selbst im Comic-Look, auch Eckpunktfarben ohne Textur. Es ist nichts einzubauen:
  - Licht in drei Stufen plus Schatten, jede Kante kurz und weich.
  - Schatten werden blauviolett. Farben deshalb **im Licht** wählen und den Schatten nicht selbst blau malen.
  - Warme Lichtkante an runden Formen, im Schatten kühl blau. Flache Wände bekommen keine: Fasen und Rundungen machen den Unterschied.
  - Rasterpunkte am Übergang zum Schatten, Schraffur im tiefen Schatten, beides nur bis etwa 45 m.
- Ausnahmen je Material: `material.defines.COMIC_GLATT = 1` (bei Lambert vorher `material.defines = {}`) lässt Raster und Schraffur weg (Gesichter, Schilder, kleine Teile).
- Konturen (`quelle/bild.js`) entstehen aus der Bildtiefe, also ohne zweites Zeichnen. Nur wichtige Umrisse, nie durchgehend und nie schwarz. Die Farbe folgt dem Ding: Pflanzen dunkelgrün, Metall dunkelblau, Backstein rotbraun. Figuren werden dunkelviolett, wenn ihr Material `material.defines.COMIC_FIGUR = 1` hat. In der Stufe „niedrig“ gibt es keine.
- Leuchten (Bloom) erst ab Helligkeit 1,15 bei Nacht und 1,9 bei Tag (Lampen strahlen tagsüber kaum): nur Aether, Energie, Visiere, Lampen und Feuer.
- Vergleich: `?comic=0` zeigt das Spiel ohne Comic-Code.

## Comic-Effekte

Gezielt, nie dauernd. „Screen shake & flashes: off“ schaltet die Trefferbilder ab.

| Effekt | Wann | Aufruf |
|---|---|---|
| Trefferbild (Tinte, Gold, Papier; etwa 3 Bilder, höchstens eins pro Sekunde) | Finisher, große Gegner fallen, Ultimate | `bild.schlag()` |
| Wischbogen | Hieb im Nahkampf | `bild.hieb(neigung)`, Neigung im Bogenmaß, Vorzeichen = Seite |
| Tempolinien | Dash, Rutschen, sehr schnelle Bewegung | von selbst über `bild.wirkung.tempo` (0 bis 1) |
| Farbversatz | am Riss und bei Treffern | von selbst über `bild.wirkung.riss` und `.treffer` |

Zum Ansehen hält `?fx=schlag`, `?fx=tempo`, `?fx=hieb` oder `?fx=puls` den Effekt fest.

## Goldrisse

- Am Himmel **ein klarer Hauptbruch**, davon wenige, ungleich starke Äste. Gold im Kern, Violett zu den Spitzen, nicht weiß. Energie läuft langsam nach außen, nichts blinkt.
- Im Bruch hängt ein anderes New York kopfüber: Türme, zweiter Mond, violette Energie, langsam drehende Rahmen. Die Schichten verschieben sich beim Laufen.
- Etwa alle drei Minuten läuft ein Energieimpuls durch (`rissPuls` aus `goldriss.js`, 0 bis 1 über 5 Sekunden). Fenster, Blätter und Staub können darauf reagieren.
- In Wänden und Straße nur an Stellen, die zur Geschichte gehören.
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
