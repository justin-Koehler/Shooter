# PANTHEON · Stilregeln

> Bei Widerspruch gilt die neuere [Art Bible](artbible.md) (Justin, 30.12., 13:35). Hier stehen die technischen Bausteine und ihre Anwendung.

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
| Riss-Violett | `#a344ff`, dunkel `#5b2a8c` | Riss und Anomalien (zusammen mit Gold), Hollow |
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

- Sonne warm golden (`#ffd18a`), 25 Grad hoch. Himmel siehe unten, Schatten `#514d79`. Dunst dünn und bläulich, damit die Ferne klar bleibt.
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

## Himmel

- `quelle/malerhimmel.js` malt die Goldene Stunde (`maler2` in `himmel.js`). Verlauf: `#4266c5` oben, `#528de0`, `#87c4f1`, Horizont `#d6c9ed`, zur Sonne `#ffd2a0` und `#fff2cb`, am Riss `#9162dc`. Die Farben werden rückwärts durch die Tonwertkurve gerechnet (`vorAces`) und kommen so auf dem Bildschirm an.
- Vier Wolkenebenen in einem Zeichenaufruf: hohe Pinselstriche, verbundene Formationen sehr verschiedener Größe mit flacher, ausgezogener Unterseite, eine mächtige Formation hinter der Skyline und lange Bänke am Horizont, Fetzen im Sog des Risses. Creme oben, goldener Rand, Rosa, Lavendel unten, blauer Schatten. Die Formen werden beim Start einmal gemalt, im Spiel nur noch nachgeschlagen.
- `PHASEN` hat je Story-Abschnitt Farben, Rissöffnung, Blitze und zerbrochene Himmelsflächen: `prolog, risse, fulton, invasion, eskalation, vorfinale, finale, danach`. Ansehen mit `?himmel=finale`, im Spiel `himmel.setzePhase('finale', 6)` (Sekunden der Überblendung). Sonne, Himmelslicht und Dunst der Stadt wechseln mit (`stadt`), `himmel.stufe` sagt anderen Teilen, wie weit die Stadt zerrissen ist (0 Prolog, 0,5 normale Mission, 1 Eskalation). Belegung: Menü `finale`, Missionen `invasion`, Infinity `eskalation`, Boss `vorfinale`, Free Roam `fulton`.
- `quelle/himmelsleben.js`: Vögel, Helikopter, Flugzeuge, Zeitungen. Alles aus der Zeit im Shader, nichts wird einzeln bewegt.
- Tiefe (`bild.wirkung.ferne`): bis 10 m scharf, bis 40 m unverändert, bis 120 m weniger Kontrast, dahinter blauviolett. Figuren sind weitgehend ausgenommen, damit Gegner lesbar bleiben.
- Raster, Schraffur und die gemalten Farbschwankungen haften an der Oberfläche (Weltmeter), nichts gleitet über den Bildschirm. Figuren tragen kein Raster.
- Raster und Schraffur sind im Ruhezustand schwach und steigen im Kampf (`bild.wirkung.kampf`, klingt in etwa fünf Sekunden ab).

## Goldrisse

- Am Himmel **ein klarer Hauptbruch**, davon wenige, ungleich starke Äste. Von außen nach innen: dünne goldene Glasäste, ungleiche Bruchkante, drehende Splitter, eckige dunkelviolette Wände, Indigo mit Sternenstaub, hängende Stadt und zerbrochener Planet, weißer Kern. Die Ebenen verschieben sich beim Gehen und Umsehen. Der Bruch ist sehr ungleich breit: eine große Bruchstelle, zwei kleinere, dazwischen fast geschlossen. Kleine Lichter laufen in jedem Ast zu eigener Zeit nach außen, nichts blinkt.
- Im Bruch hängt ein anderes New York kopfüber: Türme, zweiter Mond, violette Energie, langsam drehende Rahmen. Die Schichten verschieben sich beim Laufen.
- Etwa alle drei Minuten läuft ein Energieimpuls durch (`rissPuls` aus `goldriss.js`, 0 bis 1 über 5 Sekunden). Fenster, Blätter und Staub können darauf reagieren.
- In Wänden und Straße nur an Stellen, die zur Geschichte gehören.
- Bei aktiver Ultimate laufen sie auch über Waffe und Arme.

## Oberfläche

- Farben: Schrift `#f7f9ff`, Grund `#101725` und `#1b263b`, Gold `#ffc857`, aktiv `#42d9ff`, Bestätigung `#48e5ab`, Warnung `#ff614d`, legendär `#ff9d37`, Aether `#a66bff`. Schriften, nur diese drei: Barlow Condensed ExtraBold Italic (Titel, Namen), Rajdhani Bold (Zahlen, Tasten, Menü), Inter Medium (Text, Untertitel).
- Im Spiel gilt Justins Konzept in `hud.md`: Mission oben links, Boss oben Mitte, Leben und Rüstung unten links, direkt darunter die Ultimate-Ladung als schmale Linie, Funk darüber, Fähigkeiten und Waffe mit Hitze unten rechts. HUD-Farben stehen als `--h-…` am Anfang von `hud.css`. Was fünf Sekunden nicht gebraucht wird, blendet aus (`quelle/hudruhe.js`). In der offenen Welt entscheidet `spiel.lage` (erkunden, innen, gespraech, interaktion, gefahr, kampf); `body[data-hud]` nennt den Zustand für Teile außerhalb von `#pult`.
- Größen im HUD sind Pixel bei 1920 × 1080, `#pult` skaliert sie als Ganzes. Keine losen Kästen: Schräge 7 Grad, abgeschnittene Ecke, Tinte `#101627`, eine Akzentfarbe je Held.
- Logo: nur `quelle/logo.js` (Schriftzug `logoSvg`, Zeichen `zeichenSvg`), nie als Schrift gesetzt. Nach Änderungen `node werkzeuge/logo.mjs` (Ladebildschirm, Symbol im Tab, Dateien in `zeichen/`).
- Logo, Regeln: flach, cremeweiß, versetzter dunkelvioletter Schatten, kein Glühen. Der goldene Riss bleibt im A, dem Dimensionszeichen. Keine Linie läuft durch Schriftzüge, auch nicht bei der Auswahl im Hauptmenü (Justin, 30.12.). Einfarbig: `logoEinfarbig`.
- Hauptmenü: jeder Held steht in seiner eigenen Szene (`SZENEN` in `quelle/menuebuehne.js`): Funke vor der offenen Feuerwache 9, Ballast im Bahndepot (`depotszene.js`), Patch auf der Werkbank (`werkbank.js`). Kein Sockel, der Held wirft einen echten weichen Schatten (`figurenschatten.js`). Wie groß und wo der Held steht und wie scharf der Hintergrund ist, steht je Seite in `SICHT`. Links PLAY, HEROES, COLLECTION, TRAINING, unten klein Settings, Accessibility, Credits, Patch Notes, unten rechts Name und Heldenwechsel.
- Heldenauswahl: schräge Comicpanels, danach eine Detailseite. Texte je Held in `heldenkonfig.js` (`mensch`, `schwierig`, `spruch`), Zeichen je Held in `WAPPEN` (`menue.js`), Vorführung der Fähigkeiten in `menuebuehne.js` (`_kraft`).
- Play: vier Modusbilder (Story, Free Roam, Infinity, Co-op), kleine Modi unter Arcade.
- Modus- und Heldenbilder entstehen aus den Spielmodellen. Nach jeder Änderung an einem Modell: `node werkzeuge/kartenbilder.mjs <ordner>`, dann `python3 werkzeuge/kartenbilder.py <ordner>`. Beide nehmen Namen an, um nur einzelne Bilder zu erneuern.
- Intro beim ersten Start 8 Sekunden, danach kurz, jede Taste überspringt es (`?intro=0` aus, `?intro=1` lang).
- Einstellungen in `quelle/anzeigewahl.js`: HUD-Größe, Fadenkreuz (Form, Größe, Farbe, Rand, Deckkraft, auch je Held), Comic-Effekte, Gegnerfarbe, HUD immer zeigen, Untertitelgröße und -grund, Abpraller-Vorschau.
- `stil.css`, `hud.css`, `schrift/` und `zeichen/` müssen beim Veröffentlichen mit.

## Referenzszene und Materialien

- `?stadt=brooklyn&modus=referenz` zeigt die Referenzszene (Art Bible, Abschnitt 23) vor der Feuerwache 9: `quelle/referenz.js`. Tasten: 1 bis 9 Ansichten, L Licht (Sonne, Schatten, Riss), S Silhouetten, G Graustufen, Maus dreht. Neue oder geänderte Figuren zuerst hier ansehen. Bilder: `node werkzeuge/referenzbilder.mjs <ordner> [ansichten] [sonne|schatten|riss] [silhouette]`.
- Materialbibliothek der Stadt: `quelle/brooklynstoff.js`. `bauStoff()` malt Backstein (`ziegelwand`), Stein, Putz und Beton (`putzwand`), Lack und Metall (`bandglanz`), `grundStoff()` malt Asphalt (`asphalt`) und Gehweg (`beton`). Alles in Weltmetern, gilt ohne Zutun für jedes Haus und jede Straße. Der Lack- und Rostton hängt an der Farbe des Teils.
- Wasser: `flussStoff()` in `quelle/brooklynwasser.js`. Den Abstand zum Ufer rechnet `uferfeld()` einmal beim Start aus dem Stadtplan (Land, Uferlinie, alles mit Boden unter -2,9 m wie Frachter und Pfeiler), daran hängen Schaumkante und Farbtöne. Eigene Farben für Riverside, Station 9, Hafen und Ground Zero. Bilder: Ansichten `wa_…` in `ansichten.mjs`.
- Bleistiftwelt: `SKIZZE` in `quelle/comic.js` (Mitte und Radius in Metern, 0 = aus). Im Umkreis reißt die Farbe auf und die Stadt wird zur Zeichnung. Genau ein Ort zur gleichen Zeit. Figuren bleiben gemalt. Fugen zeichnet ein Stoff selbst, wenn er `COMIC_NAHT` setzt und `cNaht` füllt.
- Kleiner Dimensionsriss am Boden: `Papierriss` in `quelle/papierriss.js`.

## Einbau im Code

- `quelle/goldriss.js`: `Himmelsriss` steht schon in `main.js`. Eine Tageszeit in `himmel.js` zeigt ihn mit `riss: 1` (0 bis 1). Zum Ansehen reicht `?riss=1`. Lage und Größe: `new Himmelsriss(scene, { az, el, gross, seed })`.
- `flaechenrisse([{ x, y, z, normal, r, seed }])` liefert alle Risse in Wänden und Straße als ein Netz.
- `aetherAdern(objekt)` legt goldene Adern über Waffe und Arme. Läuft bei aktiver Ultimate von selbst.
- `anzeige.zellen(stand, zustand)`: Stand der Ultimate, `stand` 0 bis 6, `zustand` `laden`, `bereit` oder `aktiv`. Gezeigt wird eine Linie unter dem Leben, Teile je Held in `quelle/hudinstrumente.js` (Funke 6, Ballast 3, Patch 3). Bei „bereit“ leuchtet sie, daneben stehen Taste und Name. Justin 30.12.: kein Heldenporträt und kein Ultimate-Symbol im HUD.
- `anzeige.mission(nr, titel, art)`, `ziel(text)`, `fortschritt(0..1)`, `zielmarke(ort, meter, feind, kamera, v)`: Auftrag oben links und Marke in der Welt.
- `anzeige.funk(sprecher, text, wer)`: Funk mit Bild des Sprechers (`FUNKBILD` in `quelle/hudportraet.js`), der eigene Held spricht ohne Bild, lange Texte werden zu Seiten. `anzeige.rede(name, text, dauer, farbe)`: Rufe von Gegnern, unten Mitte.
- `anzeige.waffe({ zahl, max, hitze, stufe, knapp, axt, kombo })`, `anzeige.neben([...])`: Waffe und kleine Zusatztasten.
- `anzeige.bossAuftritt(boss, kurz)` zeigt das Banner (1,45 s, kurz 0,75 s) und gibt die Dauer zurück. `anzeige.boss(boss)`: eine Platte je Phase nach `boss.grenzen`. Neuer Boss: Bild und Zeichen in `quelle/hudboss.js`.
- Bilder aller HUD-Zustände: `node werkzeuge/hudbilder.mjs <ordner> [namen]`.
- Bilder aller Anzeigen und Menüs: `node werkzeuge/designbilder.mjs <ordner> [namen]`.

## Licht, Schatten und Material der Umgebung (Environment Review, 30.12. 14:29)
- Stadtschatten: `brooklynlicht.js` zeichnet eine feste Karte um die Kamera und neu, sobald sie sich weit genug entfernt. Nach jedem Versetzen der Sonne deren Matrizen von Hand auffrischen, die Szene tut es nicht mehr selbst.
- Bewegtes (`wanderschatten.js`): zweite kleine Karte um den Spieler, Stufen mittel und hoch. Jedes Kind der Szene außer der Stadt wirft dort Schatten (mit `castShadow`). Bewegliches innerhalb der Stadt bekommt `userData.wandert = true`.
- Wolkenschatten: `WOLKENSCHATTEN` in `comic.js`. Es zählt immer der dunkelste der drei Schatten, sie addieren sich nicht.
- Boden (`bodenfeld.js`): Abstand zum nächsten Haus, Stahl darüber und Geländehöhe für die ganze Karte. Daraus kommen dunkle Hausfüße, warmes Licht vor besonnten Wänden, Türkis unter der Hochbahn. `kontakt()` legt weiche violette Flecken um alles Kleine, ein Zeichenaufruf.
- `cRueck` und `cSchein` (nur mit `COMIC_RUECK`): Licht von Nachbarflächen, das erste nur in der Sonne, das zweite immer.
- Verdeckung ist blauviolett, nie grau. Konturen (`tinte()`): Figuren rund 2 px, Architektur unter 1, Ferne keine; vorstehende Kanten von Dingen werden heller statt dunkler.
- Stahl: Fasenfarben (hellere Petroltöne) blättern an Kanten ab, Rost nur wo Wasser läuft, jeder Träger etwas anders.
- Rasen (`WIESE` in `bodenfeld.js`): Justins Palette vom 30.12. 14:55, heller aufgetragen, weil das goldene Licht Grün schluckt. Moos, Erde und Laub entstehen um Bäume, kahle Stellen um Bänke und Laternen, beides aus den Kästen des Plans. Gilt für `S.gras` auf ebenen Flächen und Boden 7.
- `S.lackholz` und `S.messing`: bemaltes altes Holz und Messing, rechnen in Objektkoordinaten (drehen sich mit). Zuerst am Karussell.

### Offen (Stand 30.12. 15:10, Arbeit auf Justins Wunsch vor dem Upload beendet)
- Bildrate auf echter Grafikkarte nie gemessen. Ohne Grafikkarte kostet ein Bild auf Hoch mit den neuen Schatten rund 15 % mehr, der neue Rasen ist darin nicht enthalten.
- Karusselllicht (Review 6.1): Lampenfassungen, kleine Lichtkegel, warme Flächen auf Plattform und Boden.
- Wind als gemeinsames Richtungsfeld für Bäume, Gras und Laub (Review 5).
- Funkes Waffe als Maßstab für Gebäude, Möbel und Fahrzeuge: bisher nur Stahl, Rasen und Karussell nachgezogen.
- Feine gepunktete Linien auf der Fahrbahn der Grand Avenue (vermutlich Nähte im Bodennetz, war schon vorher da).
- Gemeinsamer Charaktershader aus dem Funke-Thread noch nicht in der Referenzszene.
