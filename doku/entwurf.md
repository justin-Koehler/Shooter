# Heldenstadt – Entwurf Schritt 1: die Stadt

Stand: 8. Dez. 2026

## Worum es geht

Ein 3D-Shooter aus der Ich-Sicht im Comic-Helden-Stil: Man wählt einen Helden und besiegt Roboter in einer Stadt, die an New York
erinnert. Gebaut wird in Schritten, die der Auftraggeber einzeln ansagt. **Schritt 1 ist nur die Stadt**: Häuser, Straßen, Autos und
alles, was dazugehört, so detailliert wie im Browser möglich. Helden und Roboter kommen später.

## Ziele

- Eine kleine, begehbare Stadt im New-York-Stil: 4 × 4 Blöcke, Avenues und Straßen im Raster, ein Platz mit Bildschirmen, ein Park.
- Hoher Detailgrad auf Augenhöhe: Schaufenster mit Innenleben, Feuertreppen, Wassertürme, Ampeln, Laternen, Hydranten, Markierungen,
  Kanaldeckel, Pfützen, fahrende und parkende Autos.
- Drei Tageszeiten (Tag, Abend, Nacht) mit passenden Lichtern.
- Läuft im Browser per Link, am Rechner (Maus + Tastatur) und am Handy (Touch).

## Nicht-Ziele (in diesem Schritt)

- Keine Helden, keine Waffen, keine Roboter, keine Fußgänger, kein Ton.
- Keine Gebäude zum Betreten.

## Was auf keinen Fall passieren darf

- Geschützte Figuren, Namen, Logos oder Orte nachbauen. Helden werden eigene Figuren; Läden, Werbung und Straßennamen sind erfunden.
- Das Spiel Lindenau/Alexandria im selben Repo anfassen (`index.html`, `Lindenau.html`, `kern/`, …).
- Eine Stadt, die schön aussieht, aber ruckelt: Die Qualität regelt sich selbst herunter, wenn der Rechner zu langsam ist.

## Wege, die zur Wahl standen

1. **Browser mit Three.js, Stadt aus Code, Modelle aus Blender (gewählt).** Das Raster, die Häuser und die Texturen entstehen aus Code,
   damit jedes Haus anders ist und nichts heruntergeladen werden muss. Autos, Bäume und Straßenmöbel werden in Blender per Skript
   modelliert und als GLB geladen. Lässt sich hier bauen, starten und prüfen; sofort per Link spielbar.
2. **Unity mit Asset-Store-Paketen.** Sieht schnell gut aus, aber der Store braucht Konto und Editor auf dem eigenen Rechner; von hier aus
   nicht start- oder prüfbar. Verworfen (Absprache: Browser).
3. **Fertige freie Modellpakete im Browser.** Wenig Arbeit, aber Spielzeug-Optik und kein einheitlicher Stil; die Download-Seiten sind von
   hier aus gesperrt. Verworfen.

## Wie es gebaut wird

- Ordner `heldenstadt/` neben Lindenau, eigenes kleines Projekt. Quelltext in `quelle/`, gebündelt mit esbuild zu `heldenstadt.js`, damit
  der Ordner ohne Build-Schritt als statische Seite läuft.
- **Stadtplan** (`plan.js`): Avenues (Nord-Süd, 19 m Fahrbahn) und Straßen (Ost-West, 12 m), Blöcke 86 × 56 m Baufläche, Gehwege 5,5/4,5 m.
  Innen 4 × 4 Blöcke Spielfläche, darum ein Ring begehbarer Randblöcke, darum 9 Ringe Kulisse bis in den Dunst.
- **Häuser** (`gebaeude.js`): sechs Fassadenarten (Backstein, Sandstein, Glas, Stahlraster, Beton, Art déco), jede Kachel ein Fenster, das
  nachts für sich leuchtet. Erdgeschoss mit Läden, Lobbys oder Hauseingängen; Rücksprünge, Gesimse, Dachaufbauten.
- **Straße** (`strasse.js`): Asphalt mit Pfützen, Gehwegplatten mit runden Ecken, Markierungen, Abziehbilder, Möbel, Park.
- **Modelle aus Blender** (`werkzeuge/blender/*.py` → `modelle/*.glb`): Autos (Limousine, Taxi, Geländewagen, Transporter, Bus, Polizei),
  Bäume, Straßenmöbel. Teile heißen nach Material (`lack`, `glas`, `teile`, `licht`), das Spiel setzt die eigenen Materialien ein.
- **Verkehr** (`verkehr.js`, ohne Grafik, getestet): Autos fahren auf Spuren, halten bei Rot, halten Abstand, bremsen für den Spieler.
- **Himmel** (`himmel.js`): eigener Himmel-Shader mit Wolken, Sonne/Mond, Sternen; Umgebungslicht daraus; Schatten folgen dem Spieler.
- **Spieler** (`spieler.js`, `kollision.js` ohne Grafik, getestet): Laufen, Rennen, Springen, auf Autos steigen, Freiflug zum Umsehen.
- **Bild**: Schatten, Leuchten (Bloom), Umgebungsverdeckung in der höchsten Stufe; drei Qualitätsstufen, automatische Rückstufung.

## Dem Bauenden überlassen

Genaue Farben, Mengen und Abstände der Möbel, Feinheiten der Texturen, Anzahl der Autos je Qualitätsstufe.
