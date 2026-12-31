# Gemalter Figurenstil: Ablauf zum Übernehmen

**Bestätigt (Justin, 31.12.):** Funkes bemalter Kopf („Ja genauso gefällt mir das Gesicht“). Derselbe Stil, jeweils mit eigenem Aussehen, gilt für Ori, Chalk und die Bewohner. Ori bleibt Papier (AGENTS.md, Regel 7).

Alles Übrige hier ist das Verfahren dahinter, kein Wortlaut von Justin.

## Dateien
| Datei in `werkzeuge/blender/` | Zweck |
|---|---|
| `stil_figur.py` | **Baukasten für neue Figuren.** `python3 stil_figur.py ausgabeordner` rendert eine schlichte Probe mit allen Bausteinen |
| `funke_grau_form.py` | Funkes Kopf: Körper, Augenhöhlen, Lider, Ohren, Falten, Haarkappe |
| `funke_grau_farbe.py` | Funkes Bemalung: Farbfeld, Strichrichtungen, Bart, Haare, Kragen. Beste Vorlage für die Werte |
| `funke_grau_kamera.py` | Kameraabgleich mit einem Vorlagenbild. Nur nötig, wenn eine Figur einem bestimmten Bild gleichen soll |
| `funke_grau_bild.py`, `funke_grau_licht.py` | Funkes Bilder, grau und bemalt |

`funke_stil*.py` ist der verworfene Weg (Runden 1 bis 3), nicht übernehmen.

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

## Offen
Die Netze haben 0,8 bis 1,6 Millionen Dreiecke. Vereinfachen, Übertragen der Farben auf eine Textur und Anbinden ans Rig entstehen gerade an Funke. Andere Figuren sollten bis zur fertigen Bemalung arbeiten und diesen Schritt danach übernehmen.
