# Erzähler

**Stand 31.12.:** Die Zwischensequenzen sind entfernt, der Erzähler ist derzeit nicht im Spiel.

Der Erzähler spricht in Zwischensequenzen und auf Missionskarten, nie im Gefecht. Justin hat am 30.12.2026 aus neun Proben die Nummer 7 gewählt: tief, ruhig, eindringlich, am Satzende fast geflüstert. Er spricht Englisch wie alle Figuren.

Die Stimme ist künstlich und keiner echten Person nachgebildet. Sie wurde mit Qwen3-TTS (Apache 2.0) nur aus einer Beschreibung entworfen.

## Im Spiel

- Sprecher-Kennung `erzaehler`. Die fertigen Aufnahmen liegen in `werkzeuge/erzaehler/` und stecken im gemeinsamen Paket `stimmen.mp3` / `stimmen.json`. `stimme.sag('erzaehler', text)` spielt sie ab, Musik und Geräusche treten dabei zurück.
- Der Schlüssel ist der **genaue Bildschirmtext**. Wer ein Wort oder Satzzeichen ändert, braucht eine neue Aufnahme, sonst bleibt der Erzähler an dieser Stelle still.
- Szene *The City That Broke* (`quelle/szene_stadt.js`): Alle neun Sätze stehen in `LIEST` mit ihrer Zeit und als gelber Kasten auf der Seite, deshalb gibt es keine Untertitel. Die Nachrichten spricht eine zweite künstliche Stimme (Kennung `reyes`, siehe Figurenstimmen).

- Missionskarten 01 und 02: `passiert`, `warum`, `erreicht`, `erfahren` und `weiter` aus dem [Drehbuch](story/drehbuch-erste-zehn-minuten.md) sind aufgenommen und im Paket, aber noch **nicht angeschlossen**, weil es die Karten im Spiel noch nicht gibt. Wer sie baut, spielt die Sätze nacheinander mit `stimme.sag('erzaehler', text)`, den nächsten erst nach `stimme.dauer('erzaehler', text)` Sekunden (Sätze, die mehr als 4 s warten müssten, lässt `sag` weg).

## Figurenstimmen

Funke, Captain Ruiz, Voss und die übrigen Figuren aus Intro, Heldenwechsel, Raubzug „Heavy Metal“, Mission 01, Lockdown und der offenen Welt haben eigene Qwen-Stimmen, je nur aus einer Beschreibung entworfen. Besetzung und Ablauf stehen in `werkzeuge/figuren_stimmen.py`, die Satzliste in `werkzeuge/figuren_liste.mjs`, die Aufnahmen in `werkzeuge/figurenstimmen/`. Neuer oder geänderter Satz: `figuren_stimmen.py zeilen` ausführen, dann `erzaehler_packen.py`. Für eine Zeile, die in beiden Ordnern liegt, gilt die Figurenaufnahme.

## Neue Sätze aufnehmen

1. Mit Qwen3-TTS-12Hz-1.7B-Base (`generate_voice_clone`) sprechen lassen. Vorlage ist `werkzeuge/erzaehler/vorlage.mp3`, ihr Text: „Brooklyn. A Thursday in October. Nothing special. The best kind of day. Gabe drives the three-ten. As always. Fire Station Nine. Coffee break.“ Zahlen und Abkürzungen ausschreiben (*eight forty-two*, *Aegis*).
2. Mit `fertig()` aus `werkzeuge/stimmen.py` auf Lautstärke bringen und als `erzaehler_<schlüssel>.mp3` ablegen (andere Sprecher ebenso, zum Beispiel `reyes_<schlüssel>.mp3`) (Schlüssel: `stimmKey('erzaehler', text)` aus `quelle/stimme.js`).
3. `python3 werkzeuge/erzaehler_packen.py`, dann `STIMMEN_V` in `quelle/stimme.js` erhöhen und `npm run bauen`.
