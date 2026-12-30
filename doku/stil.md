# PANTHEON · Stilregeln

Ziel: jedes Bild soll neben [dem Zielbild](bilder/pantheon-brooklyn-zielbild.jpg) bestehen. Kurz: warme Backsteinstraße, kühle Schatten, cremeweiße Technik, ein goldener Riss im blauen Himmel.
Die Farbwerte stehen als Code in `quelle/stil.js`. Bitte von dort einbinden, nicht abschreiben.

## Farben und wofür sie stehen

| Farbe | Wert | Nur für |
|---|---|---|
| Gold | `#ffd36a`, Kern `#fff3c4` | Aether: Risse, Ultimate, wichtigste Schaltfläche. Nie für Schüsse oder Warnungen |
| Türkis | `#3fe0d0` | Energie des Helden: Zellen am Gewehr, bereite Fähigkeit |
| Mint | `#4ff0b4` | Heilung und Verbündete (Doppelpfeil über dem Kopf, Pluszeichen) |
| Feuerorange | `#ff7a1f` | Funke: Glut, Axt, Ärmel, Mündungsfeuer |
| Rot | `#ff3b30` | Gegner: Visier, Zielstrahl, Schaden. Sonst sparsam (Markisen, Schilder) |
| Violett | `#5b2a8c` | Hollow |
| Creme | `#e9dfc9` | Heldentechnik: Gewehr, Geräte |
| Panzerweiß | `#e6e8ea` | AEGIS |
| Nacht | `#0d1420` | Grund der Menüs, dunkle Teile |

## Welt

| Teil | Farbe | Rauheit / Metall |
|---|---|---|
| Backstein | `#a8492f` bis `#c4643f`, Fugen heller | 0,9 / 0 |
| Hochbahn, Geländer | `#2f5a4a`, Rost `#8a4a2c` an Kanten | 0,6 / 0,3 |
| Asphalt | `#4a4c55`, warm im Licht, nie rein blau | 0,95 / 0 |
| Gehweg, Sturz, Sims | `#c9b79c` | 0,9 / 0 |
| Laub | `#d9a528` bis `#f0c83c` | 0,9 / 0 |
| Taxi | `#f5b31c` | 0,35 / 0,1 |
| Heldenmetall | Creme und `#2a2d33` | 0,5 / 0,2 |

- Große Flächen haben einen sanften Verlauf (unten dunkler und wärmer) statt Rauschen. Kanten bekommen eine helle Fase.
- Je Figur höchstens zwei Hauptfarben und eine Leuchtfarbe. Die Silhouette muss auf 40 m lesbar sein.

## Licht

- Standard ist der späte Nachmittag: Sonne 25 bis 30 Grad hoch, warm (`#ffd2a0`), lange Schatten quer über die Straße.
- Schatten sind blauviolett (`#5a62a0` als Himmelslicht), aber nie schwarz und nie knallblau.
- Himmel oben `#2f78d8`, am Horizont `#f6cfae`. Dunst warm und dünn, damit die Ferne heller wird.
- Leuchten (Werte über 1) nur für Aether, Energie, Visiere, Lampen und Feuer.

## Goldrisse

- Verästelte, spitz auslaufende Linien mit weißgoldenem Kern und weichem Hof. Sie pulsieren langsam (etwa 6 s) und blinken nie.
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
