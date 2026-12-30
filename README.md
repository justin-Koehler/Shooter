# PANTHEON

Ein stilisierter 3D-Hero-Shooter im Browser. Sieben Sekunden haben Brooklyn zerrissen. Fünf Helden kämpfen in einer offenen Stadt, jeder auf seine Art. Dazu kommt der Endlosmodus FRACTURE.

## Entwicklungsstand

Auf main laufen die große Brooklyn-Karte (800 × 800 m), die offene Welt mit den Missionen 01 bis 03, FRACTURE, Training und die Arcade-Modi. Spielbar sind Funke, Ballast, Patch, Ori und Chalk. Direkt in die Stadt: `?stadt=brooklyn&karte=gross`.

Wer mitarbeitet, beginnt mit [AGENTS.md](AGENTS.md). Aufgaben und bekannte Fehler: [TASKS](tasks/TASKS.md), [KNOWN_BUGS](tasks/KNOWN_BUGS.md).

Die Gegner sind im Menü unter **AEGIS Trial** einzeln spielbar (17 Runden, `?auto=1&modus=aegis&welle=17` startet bei Goliath). **AEGIS Patrol** (`&modus=patrouille`, `&welle=1` bis `3`) sind drei Runden mit Spannungsverlauf: Ruhe, Ankündigung, Angriff, Eskalation, Höhepunkt, Erholung. `&debug=gegner` zeigt Zustand, Weg, Sicht und Warnzeit.

Gegner aufstellen:
- Entwicklermodus und Tests: `gefecht.stelleAuf('bulwark')`, `gefecht.stelleAuf('hound', { anzahl: 3, weit: 14, ruhig: true })`, `gefecht.stelleAuf(['commander', 'trooper'])`, `gefecht.stelleAuf('goliath')` (mit eigener Arena). Listen für Menüs: `GEGNER_LISTE` und `GEGNER_GRUPPEN` in `quelle/gegnerliste.js`. Leeren: `gefecht.raeume()`.
- Hintergrundarmee: `gefecht.heer(['trooper', …])` stellt eine Kolonne weit vor den Spieler (`quelle/armee.js`, `armeebild.js`). Sie greift nie an; wer nah kommt, beschossen oder vom Direktor gerufen wird, wird zum echten Gegner. Einfachere Figuren auf schwachen Rechnern: `FIGUR_STUFEN.faktor` in `quelle/aegisfigur.js` unter 1 setzen.
- Bilder aller Gegner mit Namen: `node werkzeuge/gegnerbilder.mjs <ordner>`.
- Missionen: `gefecht.setze('trooper', x, z)`. Goliath nimmt vorher `gefecht.bossPlan = { mitte, radius, rueckzug, ausgang }`.
- Mit Direktor: `new Direktor({ angriff, eskalation, hoehepunkt }, r)` aus `quelle/direktor.js`, Beispiel in `quelle/patrouille.js`. Faire Plätze vor dem Spieler liefert `gefecht.ortFuerGruppe()`, aufgestellt wird mit `gefecht.bringe(arten, ort)`.

**Training** im Menü (direkt: `?stadt=brooklyn&modus=training`) führt auf ein Stück Fulton Avenue mit Straße, Backsteinwand, Hochbahnträgern, Transporter und fünf Robotern, die nie angreifen und zwei Sekunden nach ihrem Fall wieder dastehen. Es gibt keine Punkte und keine Freischaltungen, nur die Anzeige für Schaden je Sekunde. Plätze stehen in `quelle/training.js`.

## Entwicklermodus (F10)

F10 (am Mac meist fn+F10) oder die Taste links neben der 1 öffnet im laufenden Spiel ein Feld mit Messwerten (FPS, Bildzeit, Draw Calls), Gegnern und Bossen zum Aufstellen, Schaltern (unverwundbar, Munition, Fähigkeiten ohne Wartezeit, Kollisionen, Wegenetz), Spieltempo, Tageszeit und Wetter sowie Reglern für alle Werte von Funke, Axt, Bewegung, Treffergefühl und Gegnern. Regler wirken sofort und bleiben im Browser gespeichert, bis „Alle zurück“ gedrückt wird. „Kopieren“ liefert die Änderungen als Text, dauerhaft werden sie erst im Quelltext. Neue Zahlen in den Tabellen erscheinen von selbst.

Der Modus steckt nur im Entwicklungs-Build. `ENTWICKLUNG=false npm run bauen` baut ohne ihn, `werkzeuge/website.sh` und `werkzeuge/pantheon_hochladen.sh` tun das automatisch.

## Lokal starten

Voraussetzungen sind Node.js mit npm und ein Browser mit WebGL. Im Repo-Ordner ausführen

```bash
npm install
npm test
npm run bauen
python3 -m http.server 8080
```

Danach [http://localhost:8080](http://localhost:8080) öffnen. Der Build erzeugt `heldenstadt.js`, `heldenphysik.js` und `modelle.paket` aus den Quellen. Das Spiel über HTTP laden. Die Dateien werden als statische Website ausgeliefert. Online-Koop benötigt zusätzlich die PeerJS-Verbindung.

Für den Browser-Rauchtest ist Playwright mit Chromium nötig. Die Testdatei importiert Playwright, das im aktuellen package.json noch nicht als Abhängigkeit eingetragen ist. Bei Bedarf lokal installieren und Chromium bereitstellen

```bash
npm install --no-save playwright
npx playwright install chromium
npm run rauch
node tests/probe.mjs "modus=wellen" 60
node tests/infinity_spiel.mjs 11 21      # Automat spielt Infinity im Zeitraffer (Seed, Ebenen)
```

Die lokale Testinstallation kann die Lockdatei verändern. Vor einem Commit prüfen.

## Bedienung des vorhandenen Builds

| Aktion | Tastatur und Maus |
|---|---|
| Bewegen / umsehen | WASD oder Pfeile / Maus |
| Schießen / Zielen (Axt: schwerer Schlag) | Linke / rechte Maustaste |
| Powerslide / springen (Rennen geht von selbst) | Shift / Leertaste |
| Powerslide, im Axtduell Seitschritt | C |
| Gewehr / Axtduell | 1 / 2 |
| Axtschlag (dreimal: Kombo; im Sprung und im Slide eigene Schläge) / Schmelzschlag | V / V halten |
| Axt werfen (bringt die Druckflasche zur Explosion) | Zielen + V |
| Waffe ansehen | F |
| Nachladen (heiß: Hitze ablassen) / Druckflasche | R / E |
| White Heat (sechs Zellen voll) / Karte | Q / M |
| Funk weiter / Pause | Enter / Esc oder P |

**Patch** (`?held=patch`, am besten mit `&stadt=brooklyn`)

| Taste | Wirkung |
| --- | --- |
| Linke Maustaste | Nagelpistole FIX-IT 9000: schadet Robotern, repariert Freunde und eigene Geräte |
| Rechte Maustaste | MEDI: eine Drohne, die mitfliegt und heilt |
| E | BUDDY: Geschütz an Boden, Wand oder Decke, bis zu drei; halten zeigt den Platz |
| Zwei BUDDYs, die sich sehen | Kurzschluss: ein Strahl aus Strom zwischen ihnen lähmt und schadet |
| Shift | Magnetstiefel: läuft auf jeder Wand und Decke; Leertaste stößt ab, Shift lässt los |
| R | nachladen |
| Q | Mech „Some Assembly Required“, wenn alle drei Bauteile fertig sind; 1, 2, 3 bauen ihn um |

**Ori** (`?held=ori`, am besten mit `&stadt=brooklyn`)

| Taste | Wirkung |
| --- | --- |
| Linke Maustaste | Paper Cut: Papierklingen, bleiben stecken; goldene Falten zeigen, wie viel Leben ein Ziel verloren hat |
| Rechte Maustaste | Unfold: alle Klingen fliegen zurück und schneiden, was im Weg steht |
| Shift | Paper Plane: fliegt dem Blick nach, noch einmal Shift landet, Shift halten gleitet danach weiter |
| E | Falten: Gegner werden zu Kranichen, die auf andere fliegen; danach ist der Papierflieger sofort bereit |
| R | neuen Fächer falten |
| Q | Senbazuru: Papierdrache folgt sechs Sekunden dem Blick |

**Ballast** (`?held=ballast`, am besten mit `&stadt=brooklyn`)

| Aktion | Tastatur und Maus | Touch |
|---|---|---|
| Kolbenfäuste, ab 10 m/s Schulterramme | Linke Maustaste oder V | FIRE, MELEE |
| Schienenbrecher: halten, loslassen | Rechte Maustaste | CHARGE |
| Stahlseil: halten zum Schwingen, loslassen (Touch: antippen, antippen); Roboter im Fadenkreuz wird herangezogen | Shift | CABLE |
| Hydrauliksprung | Leertaste | JUMP |
| Notbremsung: Schwung wird Druckwelle und Schild | E | BRAKE |
| Entgleisung (drei Schwungräder) | Q | SUPER |

**Chalk** (`?held=chalk`, am besten mit `&stadt=brooklyn`)

| Aktion | Tastatur und Maus | Touch |
|---|---|---|
| Spraydose: färbt Gegner und Boden (er schneller, Gegner langsamer), wenig Schaden; nach unten sprühen und darauf rennen | Linke Maustaste | FIRE |
| Neue Dose holen (leer geht es von selbst) | R | |
| Zeichnen: halten, malen, loslassen. Linie = WALL, Kreis = BALL, Dreieck = BOUNCE, Stern = POP, Zacken wie ein M = HAND. Größer gemalt ist stärker und kostet mehr | Rechte Maustaste | DRAW halten und ziehen |
| Stern an die Hand: sie wirft die Bombe. Dreieck an die Hand: sie schnippt Gegner weg | Rechte Maustaste | DRAW |
| Radierer: Loch in Wand, Auto oder Boden, zeichnet sich wieder zu; löscht Geschosse vor ihm | E | ERASE |
| MASTERPIECE: Doodle rufen, danach Ziel zuweisen | Q | SUPER |

Die genaue Wirkung hängt im Bestand vom gewählten Helden und der Szene ab. Touch hat eigene Bildschirmtasten. In der offenen Welt wechselt TAB den Helden, F spricht mit Bewohnern und startet Missionen.

## Dokumentation

- [AGENTS.md](AGENTS.md) enthält die Regeln für die Zusammenarbeit und führt zu allen Fachdateien.
- [Wegweiser](doku/WEGWEISER.md) führt je Bereich zu den ersten Dateien.
- [Anweisungen.md](Anweisungen.md) enthält den Auftrag für die Umsetzung.
- [Report.md](Report.md) enthält Spieldesign, Geschichte, Helden, Gegner, Infinity und die Bestandsanalyse.
- [Missionsbuch](doku/story/genesis-missionen.md) beschreibt die 16 Story-Missionen.
- [Roadmap](doku/core/ROADMAP.md) enthält die Reihenfolge, [Architektur](doku/technical/ARCHITECTURE.md) Module, Daten und Builds.
- [Dokumentationsübersicht](doku/README.md) erklärt aktuelle und historische Dateien.
- [Brooklyn-Zielbild](doku/bilder/pantheon-brooklyn-zielbild.jpg) zeigt die visuelle Richtung als Konzeptbild.

## Quellen

`quelle/` enthält den Spielcode. `modelle/` und `werkzeuge/blender/` enthalten GLB-Dateien und Blender-Skripte. `tests/` enthält Regel- und Browsertests. `bauen.sh` bündelt den Code und packt Modelle. Änderungen an erzeugten Dateien über den Build erzeugen.

Three.js und Jolt Physics stehen unter MIT-Lizenzen. Die Musik ist eigene Komposition (`werkzeuge/musik.py`), ihre Instrumentenklänge stammen aus freien Aufnahmen (CC0: VSCO 2 Community Edition und Virtuosity Drums von Versilian Studios, Karoryfer Samples, Kenney, OpenGameArt, FSD50K, SFX Kit von Wyzowl, Sonic Pi) und aus den SoundFonts MuseScore General und FluidR3 (MIT, © S. Christian Collins, Frank Wen u. a.). Für weitere Abhängigkeiten und Assets die jeweiligen Lizenzdateien prüfen. Eigene Figuren und Geschichten verwenden.
