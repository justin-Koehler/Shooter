> Historischer Stand vor dem PANTHEON-Umbau. Aktuelle Planung in [Report.md](../../Report.md) und [Fahrplan](../fahrplan.md).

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

## Nachtrag: realistischer Look, Wetter, Waffe (Wunsch vom 8.12.)

Wunsch: Ich-Sicht mit sichtbarer Waffe, Staub in der Luft, Neonschilder, manchmal Regen – jeweils als Shader –, die Gebäude aus
Blender, insgesamt ein möglichst realistischer Look.

Entschieden (meine Wahl, weil der Weg mir überlassen wurde):

- **Gebäude aus Blender als Bausatz, nicht als fertige Einzelhäuser.** Ein Feld = eine Fensterachse × ein Stockwerk, in Blender mit
  echter Tiefe modelliert (zurückgesetzte Fenster, Fensterbänke, Pfosten, Pfeiler). Das Spiel setzt daraus per Instancing rund
  60 000 Felder zu den Häusern der Innenstadt zusammen. Grund: Jedes Haus einzeln zu exportieren wären über 100 MB – zu viel für
  Browser und Handy. Der Bausatz ist rund 100 KB groß. Verworfen: (a) alles als ein großes Blender-Modell (zu groß), (b) Tiefe nur
  per Shader vortäuschen (keine echte Silhouette, kein Schattenwurf in den Laibungen).
- Die Felder zeigen dieselbe gemalte Kachel wie die flache Wand (UV = Kachelkoordinate). So sehen ferne flache Häuser und nahe
  modellierte gleich aus, und schwache Geräte (Stufe „niedrig“) schalten einfach auf die flachen Wände zurück.
- **Regen** (`wetter.js` Regeln, `luft.js` Bild): Regenfäden als Instanzen in einem Kasten um die Kamera, Tropfenringe und Pfützen im
  Boden-Shader, dunkler Himmel, mehr Dunst, Regenrauschen. Es regnet rund ein Viertel der Zeit; die Straße trocknet danach langsam.
- **Lichtspiegel auf nasser Straße**: Jede Laterne und jedes Leuchtschild zieht einen Streifen zum Betrachter hin (Shader, kein
  teures Spiegeln der ganzen Szene).
- **Staub**: schwebende Teilchen um die Kamera, die im Gegenlicht aufleuchten; bei Regen verschwinden sie.
- **Neon**: Röhrenschilder aus Blender (`neon.glb`) in Schaufenstern und als Ausleger; der Shader lässt sie summen und manche flackern.
- **Waffe in der Hand** (`blaster.js` Regeln, `schuss.js` Bild, `klang.js` Ton): eigene kleine Szene vor der Welt, damit die Waffe nie
  in Wände ragt. Energiebolzen, Funken, Brandflecken, Mündungsblitz, Rückstoß, Nachladen, Fadenkreuz, Munitionsanzeige, Touch-Knöpfe.

Grenze, ehrlich gesagt: „Hyperrealistisch“ wie ein Konsolenspiel geht im Browser nicht (kein Raytracing, begrenzte Dreiecke und
Texturen). Ziel ist das Beste, was ein Browser flüssig schafft.

## Nachtrag: Roboter, Wellen-Modus, Kampagne, Hauptmenü (Wunsch vom 8.12.)

Gewünscht: Roboter als Gegner („Doom Bots oder das Gegenstück“), ein Wellen-Modus zum Verteidigen, eine sehr ausführliche, lange Kampagne und ein Hauptmenü.

- **Gegner:** eine eigene Roboter-Armee, die „Stahllegion“ – keine Figuren aus fremden Reihen. Vier Arten: Späher (Flugdrohne), Läufer (Soldat mit Salven), Brecher (schwerer Nahkämpfer), Koloss (Endgegner mit Kanone, Raketen, Stampfen; Schwachstelle ist der Kern in der Brust). Regeln ohne Grafik in `quelle/gegner.js`, Wege durchs Straßennetz in `quelle/pfad.js`.
- **Held:** 100 Lebenspunkte, erholt sich nach fünf Sekunden ohne Treffer; Energiekerne erledigter Roboter heilen (`quelle/held.js`, `quelle/gefecht.js`). Kopftreffer zählen doppelt.
- **Wellen-Modus:** immer größere Wellen, jede fünfte mit Koloss; Punkte, Rekord wird gemerkt (`quelle/wellen.js`).
- **Kampagne:** offene Stadt; der nächste Auftrag ist als Lichtsäule und auf der Karte markiert. Ein Auftrag ist eine Liste von Schritten (Funk, Gehen, Kampf, Halten, Zerstören, Sammeln, Endgegner, Tageszeit/Wetter setzen, sicherer Punkt). Die Maschine dazu steht in `quelle/kampagne.js` und spricht nur über eine schmale Schnittstelle mit dem Spiel; die Geschichte steht als reine Daten in `quelle/kampagne_daten.js` und wird von `pruefe()` und einem Durchspiel-Test geprüft. Wer fällt, startet am letzten sicheren Punkt. Fortschritt wird im Browser gemerkt.
- **Hauptmenü:** Kampagne (fortsetzen, Auftragsliste nach Kapiteln, von vorn), Wellen-Modus, freies Erkunden, Einstellungen (Grafik, Blick-Tempo, Lautstärke); Pause mit Esc/P bzw. Knopf am Handy. Hinter dem Menü fährt die Kamera durch die lebende Stadt.
- **Anzeige:** Lebensbalken, Trefferzeichen, Schadensrichtung, Auftrag mit Richtungspfeil und Entfernung, Stadtkarte, Funk-Kasten mit Sprecher, Wellen-Zähler, Balken des Endgegners.
- **Handy:** Zielhilfe (ein Schuss knapp neben einen Roboter wird auf ihn gelenkt), Funk per Antippen weiter, Pause-Knopf.

Wege, die zur Wahl standen: (a) Kampagne als feste Abfolge von Arenen – einfach, aber nicht die gewünschte offene Stadt; (b) offene Stadt mit Auftragsmarken und Schritt-Maschine – gewählt, weil sie zur Stadt passt und sich Inhalt als Daten ergänzen lässt; (c) frei geskriptete Missionen in Code – am flexibelsten, aber nicht prüfbar und fehleranfällig.

## Nachtrag: Bosskämpfe im Stil der „Soulslike“-Spiele, schönere Grafik und Anzeige (Wunsch vom 8.12.)

Gewünscht: Bosslevel „ähnlich wie bei Elden Ring“, dazu alles detaillierter und schöner, bessere Anzeige und Grafik. Übernommen
wird nur das Spielprinzip des Genres; Namen, Figuren, Bilder, Texte und Klänge sind eigene.

- **Arena:** Jeder Koloss ist ein Bosskampf. In der Kampagne wartet er in einer Arena (Mitte, Radius aus den Missionsdaten); wer
  eintritt, löst den Auftritt aus, eine glühende Wand fährt hoch und lässt erst nach dem Sieg wieder hinaus. Im Wellen-Modus
  schließt sich die Arena sofort um den Helden.
- **Boss** (`quelle/boss.js`, ohne Grafik, getestet): zwei Phasen (ab halbem Leben brüllt er, ist kurz unverwundbar, wird schneller
  und lernt Druckwelle und Strahl), Haltung – Kerntreffer füllen sie, ist sie voll, taumelt er 4 s und nimmt doppelten Schaden.
  Große Angriffe werden angekündigt (Ring am Boden, Ziellinie): Stampfen, Sprung auf die Stelle des Helden, Druckwelle (überspringen),
  Strahl in einem Bogen (überspringen oder ausweichen).
- **Held:** Ausdauer für Rennen und Ausweichrolle (C / rechte Maustaste / ROLLE am Handy); die Rolle macht kurz unverwundbar.
- **Anzeige:** Bossleiste unten mit Name, Titel, verzögertem Schadensstück und Haltungsbalken; Bänder „BEZWUNGEN“ und „GEFALLEN“;
  Ausdauerbalken und verzögertes Lebensstück beim Helden.
- **Klang:** eigene Bossmusik (Brummen, Chor, Trommeln; Phase 2 schneller und höher), Brüllen, Taumeln, Ausweichen, Sieg.
- **Grafik:** weicher Rauch und Feuer bei Explosionen und beschädigten Robotern (`quelle/rauch.js`), Boss-Posen und Effekte
  (`quelle/bossbild.js`), Licht für die Waffe bei Nacht, ein letzter Bildschliff (Farbstimmung, Vignette, Korn, Farbsäume bei
  Treffern, entsättigtes Bild mit rotem Rand bei wenig Leben), kurze Zeitlupe nach dem Sieg.

## Nachtrag: zwei neue Helden mit ganz anderem Spielstil (Wunsch vom 8.12.)

Gewünscht: „noch zwei Helden, die komplett anders vom Spielstil sind“, dazu geniale Grafik. Beide sind eigene Figuren.

- **Funke** (bisher): Fernkampf mit Impulsblaster, Rolle, Nachladen.
- **Granit „Das Bollwerk“:** Nahkampf-Tank mit Steinfäusten, 190 Leben, 20 % weniger Schaden, langsamer. Faustkombo
  (2 Schläge, dann Aufwärtshaken mit Rückstoß), Schild halten (blockt Treffer von vorn gegen Ausdauer; leer = Schild bricht),
  Ansturm (rammt Roboter beiseite), Erdstoß (Ring-Schaden; aus der Luft größer und stärker, mit Sturzflug).
- **Volta „Die Gewitterschwinge“:** fliegende Blitzheldin, 80 Leben, schnell. Kettenblitz (Strahl, springt auf zwei Nachbarn;
  verbraucht Energie, leer = kurze Sperre), Schweben mit Leertaste (kostet Energie, danach Gleiten), Blitzsprung (kurzer Sprint),
  Donnerschlag (Einschlag am Boden, aus der Luft stärker).
- Regeln ohne Grafik in `quelle/helden.js` (getestet); Hände, Schild, Blitze, Ringe in `quelle/heldenbild.js`; Robotern kann
  man jetzt einen Rückstoß geben (der Koloss bleibt stehen). Heldenwahl im Hauptmenü mit Karten und Werten; die Anzeige
  wechselt je Held (Munition, Energie, Kraft-Uhr). Gilt in allen Modi; die Funksprüche der Kampagne sprechen weiter Funke an.


## Nachtrag: Grafik-Schliff (Wunsch vom 9.12.)

Gewünscht: die Grafik noch schöner, Helden bleiben.

- **Bäume:** Kronen aus vielen Blattbüscheln (Karten mit durchsichtiger Blatt-Textur) um einen dunklen Kern statt glatter
  Kugeln; zwei Baumformen; die Kronen wiegen im Wind und werfen löchrige Schatten.
- **Nasse Straße:** abends und nachts ist der Asphalt feuchter, und Neon, Laternen und Scheinwerfer ziehen farbige
  Lichtstreifen auf der Straße – auch ohne Regen.
- **Lichtstrahlen:** ein Bildschritt verwischt freien Himmel rund um die Sonne zu Strahlen (Maske aus dem Tiefenpuffer).
  Die Abendsonne steht jetzt genau im Westen und geht am Ende der Ost-West-Straßen unter.
- **Granit:** Unterarm aus Steinplatten mit schmalem Metallband und glühender Rune statt großer Leuchtringe.

## Nachtrag: echte Physik (Wunsch vom 9.12.)

Gewünscht: prüfen, ob fünf Bibliotheken von GitHub dem Projekt helfen, und einbauen, was hilft. Die Story wartet.

- **Jolt Physics** – hilft und ist eingebaut (Browser-Fassung `jolt-physics`, MIT-Lizenz).
- **Recast** (Wegfindung) – später: im Straßenraster bringt es wenig, für die neuen Orte der Kampagne lohnt es sich.
- **Effekseer** (Effekte) – nein: die Effekte müssten erst in einem eigenen Editor gebaut werden.
- **Terrain3D, Voxel Tools** – nein: beides sind Erweiterungen für die Godot-Engine, nicht für den Browser.

Was die Physik im Spiel tut:

- **Lose Dinge** an den Gehwegecken aller Kreuzungen: Sprengfässer, Mülltonnen, Kisten, Kartons, Leitkegel, Paletten.
  Sie fallen, rollen, stapeln sich und werden von Held, Robotern und Autos weggeschoben.
- **Sprengfässer:** Schüsse, Schläge und Explosionen zünden sie. Nach kurzer Zündschnur reißen sie Roboter im Umkreis
  mit, schaden auch dem Helden und zünden Nachbarfässer.
- **Wracks:** ein zerstörter Roboter zerfällt in seine echten Bauteile, die wegfliegen, liegen bleiben und nach einigen
  Sekunden verschwinden.
- **Stöße:** Schüsse, Nahkampf, Erdstoß, Donnerschlag, Granaten und Boss-Landungen stoßen alles Lose weg.

Wie es gebaut ist: `physik.js` (Regeln, ohne Grafik, getestet) spricht mit Jolt; `physikplan.js` verteilt die Dinge;
`physikbild.js` zeichnet sie. Held, Roboter und Schüsse behalten ihre eigene, einfache Kollision – die Physik rechnet nur
das Lose. Jolt liegt als eigene Datei `heldenphysik.js` bei und lädt im Hintergrund nach. Lädt sie nicht, läuft das Spiel
wie vorher. Auf dem Handy gibt es weniger Wrackteile zugleich.
