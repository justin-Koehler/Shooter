# Gemalter Figurenstil: Ablauf zum Übernehmen

**Bestätigt (Justin, 31.12.):** Funkes bemalter Kopf („Ja genauso gefällt mir das Gesicht“). Derselbe Stil, jeweils mit eigenem Aussehen, gilt für Ori, Chalk und die Bewohner. Ori bleibt Papier (AGENTS.md, Regel 7).

Alles Übrige hier ist das Verfahren dahinter, kein Wortlaut von Justin.

## Dateien
| Datei in `werkzeuge/blender/` | Zweck |
|---|---|
| `stil_figur.py` | **Baukasten für neue Figuren.** `python3 stil_figur.py ausgabeordner` rendert eine schlichte Probe mit allen Bausteinen |
| `kopf_funke.py`, `kopf_funke_haar.py`, `kopf_funke_farbe.py` | **Funkes heutiger Kopf** (1.1.) auf dem gemeinsamen Grundnetz: Form, Haare, Bemalung |
| `kopf_spiel.py`, `kopf_funke_spiel.py` | **Dieser Kopf ins Spiel:** Werkzeuge für alle Helden und Funkes Rezept, siehe „Heldenköpfe auf dem Grundnetz“ |
| `funke_neu_kopf.py` | Funkes Kopf vom 31.12., abgelöst |
| `funke_grau_form.py` | Funkes früherer Kopf: Körper, Augenhöhlen, Lider, Ohren, Falten, Haarkappe |
| `funke_grau_farbe.py` | Bemalung des früheren Kopfs: Farbfeld, Strichrichtungen, Bart, Haare, Kragen. Beste Vorlage für die Werte |
| `funke_grau_kamera.py` | Kameraabgleich mit einem Vorlagenbild. Nur nötig, wenn eine Figur einem bestimmten Bild gleichen soll |
| `funke_grau_bild.py`, `funke_grau_licht.py` | Funkes Bilder, grau und bemalt |
| `funke_spielkopf.py` | Vereinfachen, Textur, Einsetzen ins Spiel für den Kopf vom 31.12., abgelöst |


Einrichten: `pip install bpy scipy numpy pillow scikit-image`.

## Reihenfolge
1. **Nur grau.** Große Formen als kantige Körper setzen (`Form.koerper`), weich verschmelzen (`dazu`), Augenhöhlen abziehen (`weg`). Mit `zeige(..., ton=True)` von vorn, schräg und von der Seite ansehen. Erst weiter, wenn die Figur ohne Farbe erkennbar ist.
2. **Mittlere Formen:** Brauenbogen, Wangenknochen, Nase als Keil, Kiefer, Lider um den echten Augapfel.
3. **Haare, Brauen, Bart** als wenige große Massen (`partie`, `masse`). Fünf bis acht Partien, dazu zwei oder drei lose Strähnen.
4. **Malen:** `Malen.grund` mit lokalen Farben, `richtung` je Gesichtsbereich, dann `striche` von groß nach klein, zuletzt `linie` für Falten und Lidkanten.
5. **Licht** zuletzt. `zeige` benutzt dasselbe Licht wie Funkes Bilder, damit alle Figuren vergleichbar sind.

## Was den Stil ausmacht
- Klare Flächen mit gerundeten Kanten. Kantenrundung 0,07 bis 0,35 cm, Verschmelzung 0,2 bis 1,0 cm. Große Werte machen alles rund.
- Jeder Strich nimmt die Farbe seiner Mitte und zieht sie in Richtung der Anatomie weiter. Kein Rauschen als Hautstruktur.
- Keine Schlagschatten in der Farbe, nur Vertiefungen etwas dunkler.
- Matte Werkstoffe (`RAU`), keine Lichtdurchlässigkeit der Haut, keine Einzelhaare, keine Punktstoppeln.
- Merkmale überzeichnen und je Figur andere Grundformen wählen. Funkes Nase, Kiefer und Ohren gehören Funke.

## Fallstricke
- `bpy` vor `mathutils` laden.
- Netze von Hand gemachter Körper brauchen Eckpunkte bis hinter die Fläche, sonst entstehen Löcher.
- Globales Glätten löscht die Flächen. Sechs Durchgänge reichen.
- Falten als dichte Punktfolge anlegen (40 je Abschnitt), sonst werden sie gestrichelt.

## Heldenköpfe auf dem Grundnetz (seit 1.1.)
Gilt für Funke, Chalk und Ori. `python3 kopf_funke_spiel.py ordner` nimmt `kopf.npz`, `haar.npz` und `farbe.npz` aus dem Ordner von `kopf_funke_farbe.py` und ersetzt den Kopf in `modelle/helden.glb`, beliebig oft; danach `npm run bauen`. Auch nach `helden.py` und `glb_klein.py` erneut laufen lassen.

- **Haut:** das Grundnetz selbst, nicht vereinfacht. Die Punktnummern bleiben, deshalb passen alle Mimik-Ziele aus MakeHuman (`form(k, 'jawOpen', …)` in `kopf_spiel.py`).
- **Bart, Kurzhaar, Brauen** sind kein eigenes Netz. Die Haut wird auf ihre Höhe angehoben, die Feinheit steht in Farbe und Normalen. Die Form `glatt` drückt sie unter Helm und Maske flach.
- **Formen** (Morph Targets): `zu_l`, `zu_r` schließen die Lider, `bogen_l`, `bogen_r` halten sie auf halbem Weg vom Auge weg, dazu `glatt`. Weitere Formen hängt man hinten an.
- **Augen** haben einen eigenen Knoten `augapfel`, weil `gltfpack` in einem Netz überall gleich viele Formen verlangt. Die Textur zeigt nur das Augenweiß, die Iris zeichnet der Shader.
- **Shader und Leben:** `quelle/heldenkopf.js` (Stoffe, Iris, Blinzeln, Blick), Hautlicht im Zweig `COMIC_KOPF` in `quelle/comic.js`. Werte je Figur reisen in `extras.kopf` der GLB mit.
- **Fallen:** Anhebung nicht steiler als 0,55, sonst entstehen Zacken am Mundwinkel. 
- **Figuren mit Knochen** (Chalk, Ori): `python3 kopf_chalk_spiel.py ordner` ersetzt den Kopf in `modelle/chalk.glb`, beliebig oft, auch nach `chalk_frau_spiel.py`; die Kopfhörer bleiben als Knoten `hoerer` stehen. Eigene Netze am Skelett: `kopfnah` (Haut mit Formen, trägt `extras.kopf`), `haarnah`, `augen`, dazu `kopffern` und `haarfern` mit denselben Bildern. `mitSkelett` in `quelle/modelle.js` erkennt sie an den Stoffnamen `haut_`, `haar_`, `auge_`. `extras.kopf.lage` sagt, wo der Kopfraum in der ruhenden Figur liegt, `auge` und `r` gelten in diesem Raum. Die Augen hängen am Knochen `kopf`, den Blick dreht der Shader.
- **Ori:** `python3 kopf_ori_spiel.py ordner` ersetzt den Kopf in `modelle/ori.glb`, auch nach `held_ori.py bauen`. `alter_kopf_weg()` entfernt alles, was fest am Knochen `kopf` hängt. Hals und Brust sind eine Haut: `Brust.leg()` legt das Netz unten auf die Haut im offenen Kragen und übernimmt deren Gewichte. Zopf und weiße Strähne hängen an `knoten` und `locke`. Mehrere Strähnenteile, zusätzliche Mimik und die Fernstufe gehen über `straehnen_`, `mimik` und `ferne` in `kopf()`.
- **Lidstrich und Mundspalt:** `wimpernlage()` hält die Wimpern vor der Lidhaut, `mundgrund()` schließt den Spalt zwischen den Lippen dunkel ab. Beides wirkt bei Funke erst nach erneutem Lauf seines Rezepts.
- **Fernstufe:** Chalk und Ori bekommen sie aus ihren Rezepten, Funke aus `python3 kopf_fern.py` (nimmt den nahen Kopf aus `modelle/helden.glb`, braucht keine weiteren Daten; nach jedem Lauf von `kopf_funke_spiel.py` erneut starten). Den Wechsel macht `quelle/modelle.js` (`kopfWeit`, Grenzen `WEIT` und `KOPFNAH`). Auf `kartoffel` ist der Körper immer leicht, der Kopf aber aus der Nähe der volle. Funkes ferne Haut behält nur die Form `glatt` für die Maske.
- **Umgebungslicht der Fernstufe** immer vom nahen Netz übernehmen, nie neu rechnen: ein verdeckter Punkt verdunkelt dort ein großes Dreieck (so entstand der Fleck auf Oris Stirn).
- **Blick vorgeben:** `kopfleben.hin = [Grad zur linken Seite, Grad nach oben]`, `null` gibt ihn wieder frei.
- **Verschieden dichte Strähnen:** `gitter()` in `kopf_spiel.py` nimmt je Strähne Ringe, Seiten und Platz im Blatt und liefert mit derselben Texturlage auch die Fernstufe. Scharfe Linien in der Farbe (Chalks rasierte Seite) je Bildpunkt ziehen (`nach=` in `kopf()`), nicht über die Punktfarben.

### Mimik (Funke, Chalk und Ori seit 1.1.)
- **Bewegungen:** `EINHEITEN` in `kopf_mimik.py` ordnet jedem Namen im Spiel MakeHuman-Ziele zu, `EIGENE` sind von Hand geformt (Lidrand, Zornfalte, Wange). `gesicht=ZIELE` in `kopf()` schaltet alles ein, samt Mundhöhle, Zähnen und Zunge. `ZIELE` sind die Verformungen aus dem grauen Rezept des Helden.
- **Ausdrücke:** `MIMIK[held]` in `quelle/mimik.js` mischt Bewegungen zu Gefühlen. Den Helden nennt `'wer'` in `extras.kopf` des Rezepts.
- **Auslösen:** `mimikVon(figur)?.zeige('freude', stärke, dauer, tempo)`, `.rede(dauer)`, `.ruhe()`. Gefühle blenden ineinander über und dürfen sich mit dem Sprechen überlagern. Unter der Maske bleiben nur Augen und Brauen.
- **Ansehen:** `node werkzeuge/mimikschau.mjs bild.jpg modelle/helden.glb funke -8 "freude,wut" 0.27`, etwa fünf Sekunden. Statt eines Gefühls geht auch `kiefer:0.3+mund_rund:0.6`.
- **Chalk:** zwei eigene Gefühle mehr, `grinsen` und `kampfgrinsen`. `quelle/chalkleben.js` zeigt aus dem, was sie tut, jedes Bild das passende Gefühl (kurze Dauer, klingt von selbst ab). Die Fernstufe hat keine Mimik. **Ori:** `laecheln` und `staunen` gehören zum Faltritual im Menü und bleiben eigene Formen neben den gemeinsamen.
- **Lider im Gefühl:** `lid` in `MIMIK` senkt sie (Schmerz, Trauer), ist aber keine eigene Form.
- **Je Kopf einstellbar:** `ruhige` in `kopf()` glättet Bewegungen, die Kanten werfen (bei Chalk Brauen und Wangen), `lidglatt` nimmt großen Augen die Zacke am äußeren Lidwinkel, `kopf_mimik.BOGEN` im Rezept macht das Gebiss schmaler.
- **Nachbessern je Held:** `nachform(q, F_)` in `kopf()` glättet Formen, wo glatte Haut Knicke zeigt (Ori: Brauen, Lächeln). `zaehne` versetzt die Zahnreihen. Steht der Mund in der Skulptur offen, schimmern sonst die Zähne durch: `lippen_zu()` in `kopf_ori_spiel.py`.
- **Blick als Gefühl:** `blick_ab` senkt die Augen, `blick_seit` wirft einen kurzen Blick zur Seite; beide sind keine Formen, `heldenkopf.js` dreht damit die Iris.
- **Fallen:** Wangen und Lidrand nah am Auge ausblenden, sonst entsteht beim Blinzeln eine Lücke oder eine graue Tasche. Lächeln am Bartrand glätten (`ruhig()`). Die Eckfarbe dunkelt den Mund innen ab, auch gegen das Randlicht.

## Ins Spiel bringen
Dieser Abschnitt beschreibt den älteren Weg, der für Ori, Chalk und die Bewohner noch gilt.

`funke_spielkopf.py teile.npz` macht aus der Bemalung das Spielmodell (etwa 20 Sekunden), danach `npm run bauen`. Einmalig: `pip install bpy scipy numpy pillow scikit-image xatlas`.

### 1. Vereinfachen
- Verdecktes zuerst weglassen: Haut unter der Haarkappe, Rückseite der Augen, alles unter dem Kragen.
- Jedes Teil einzeln vereinfachen (Blender, `DECIMATE`), nie den ganzen Kopf auf einmal, sonst verlieren Augen und Brauen zuerst ihre Form. Zielzahlen je Teil stehen in `ZIEL`. Funke: von 1,6 Millionen auf rund 9.700 Dreiecke.
- Die Normalen vom dichten Netz übernehmen (Mittel der vier nächsten Punkte). Dadurch bleiben die Flächen des Gesichts trotz weniger Dreiecke sauber.

### 2. Textur
- Alle Teile teilen sich ein Blatt (1024 Pixel, JPEG), mit `xatlas` ausgelegt. Augen bekommen mehr Platz, die Haarkappe weniger.
- Für jeden Bildpunkt den Ort auf der Figur ausrechnen und die Farbe der drei nächsten Punkte des dichten Netzes mischen. Leere Flächen mit der Nachbarfarbe füllen, sonst entstehen Nähte.
- Dreiecke ohne Fläche im Blatt weglassen, sonst wird `tests/paket.test.mjs` rot.
- Materialien heißen `<art>_<farbe>`, hier `haut_`, `haar_`, `auge_` mit `fffffb`. Je Knoten darf eine Art nur ein Bild haben, deshalb liegt der bemalte Kopf in einem eigenen Knoten.

### 3. Rig
Funke hat keine Knochen mit Gewichten, seine Teile hängen starr an Knoten. Der neue Kopf wird an den alten Augen ausgerichtet (Mitte und Blickachse) und mit `LAGE` fein verschoben. Der Knoten `kopf` hat danach zwei Kinder: `einsatz` (Helm und Maske) und `offen` (Gesicht). Animationen drehen weiter `kopf`, `gesicht(figur, true)` in `quelle/modelle.js` schaltet um.

### 4. Shader
Der Charaktershader legt sonst Punkte und harte Lichtstufen über die Farbe. `COMIC_GEMALT` (`quelle/comic.js`) schaltet beides ab. Bisher setzt `alsObjekt` in `quelle/modelle.js` das nur für einen Knoten namens `offen` und nur bei starren Figuren.

### Was bei den anderen Figuren anders ist
Die Schritte 1 und 2 passen überall. Rig und Shader sind nur an Funke erprobt; die rechte Spalte ist ein Vorschlag und ungetestet.

| Figur | Heutiger Aufbau | Vorschlag |
|---|---|---|
| Bürger der Straße | wie die Story-Personen, sechs Körper `buerger_a` … `f` | `person_buerger.py` (ein Gerüst, sechs Gesichter), leichtere Fassung in `person_spielkopf.py`; der alte Kopf bleibt als Fernstufe |
| Ori (gebaut 01.01.) | Ein Netz mit Knochengewichten, dazu `fern` | Gemalter Kopf aus `ori_stil.py`, `ori_neukopf.py` setzt ihn in `held_ori.py` ein; `COMIC_GEMALT` über `GEMALT` in `quelle/modelle.js` |
| Ori, Chalk | Ein Netz mit Knochengewichten, dazu die einfachere Fassung `fern` | Schritt 4 von `funke_spielkopf.py` nicht verwenden. Kopf im eigenen Bauskript (`ori_kopf.py`, `chalk_kopf.py`) ersetzen, ganz an den Knochen `kopf` binden, am Hals weich zu `hals` übergehen, Augen an `auge_l` und `auge_r`. `fern` mit erneuern und `COMIC_GEMALT` auch auf dem Weg für Figuren mit Knochen setzen |
| Story-Personen (Levin, Nora, Frau Aydin, Mara, Ben, Oskar, Ruiz) | Starre Körper aus `leute.glb` und `feuerwehr.glb` mit eigenem Knoten `kopf` | `person_spielkopf.py` baut `modelle/koepfe.glb`, `quelle/koepfe.js` tauscht den Kopf. Lädt mit `helden.paket`, nicht mit dem ersten Download. Bei Ruiz steht der Mund dabei still |

### Neu bauen
Nach `helden.py` und `glb_klein.py` muss `kopf_funke_spiel.py` erneut laufen. `modelle.paket`, `helden.paket` und `heldenstadt.js` bei Konflikten nie von Hand zusammenführen, sondern neu bauen.

## Offen
Funkes Körper hat noch keine einfachere Stufe für große Entfernung, nur sein Kopf. Die Bildrate ist nicht auf einem echten Rechner gemessen.
