> Historischer Stand vor dem PANTHEON-Umbau. Aktuelle Planung in [Report.md](../../Report.md) und [Fahrplan](../fahrplan.md).

# Heldenstadt Schritt 1 (Stadt) – Umsetzungsplan

> **Für ausführende Agenten:** PFLICHT-SKILL: superpowers:executing-plans (oder subagent-driven-development). Schritte sind Kästchen.

**Ziel:** Eine begehbare, detailreiche Stadt im New-York-Stil im Browser, mit Verkehr und drei Tageszeiten.

**Aufbau:** Three.js-Seite ohne Server. Stadt, Häuser und Texturen entstehen beim Start aus Code mit festem Zufallswert; Autos, Bäume und
Möbel kommen als GLB aus Blender-Skripten. Logik ohne Grafik (Plan, Kollision, Verkehr) ist getrennt und mit `node --test` geprüft.

**Technik:** three 0.187, esbuild, Blender 5.3 als Python-Modul (`bpy`), Playwright für den Rauchtest.

**Entwurf:** `heldenstadt/doku/entwurf.md`

## Feste Vorgaben

- Alles liegt in `heldenstadt/`; Dateien außerhalb werden nicht geändert.
- Namen im Code und Texte im Spiel auf Deutsch; Schilder in der Stadt dürfen englisch sein, aber nur erfundene Namen.
- Die Seite läuft als statischer Ordner: `index.html` + `heldenstadt.js` + `modelle/*.glb`, keine Netzzugriffe nach außen.
- Fester Zufallswert: Die Stadt sieht bei jedem Start gleich aus.
- Maße aus dem Entwurf: Avenue 19 m, Straße 12 m, Gehweg 5,5 m / 4,5 m, Baufläche 86 × 56 m, Gehweghöhe 0,16 m.

## Worauf die Prüfung achten soll

1. **Kein WebGL / Modell lädt nicht:** verständliche Meldung statt schwarzem Bild. → Aufgabe 1 (Rauchtest prüft die Meldung bei fehlender Datei).
2. **Tab war im Hintergrund:** nach der Rückkehr kein Sprung durch Wände, Autos nicht ineinander. → Aufgaben 7 und 9 (Tests mit dt = 5 s).
3. **Maus lässt sich nicht einfangen** (eingebettete Seite): Umsehen durch Ziehen geht trotzdem. → Aufgabe 10 (Rauchtest ohne Zeigersperre).
4. **Fenstergröße/Handy drehen:** Bild und Steuerung passen sich an. → Aufgabe 10 (Rauchtest mit zwei Größen).
5. **Schwacher Rechner:** Qualität stuft sich herunter statt zu ruckeln. → Aufgabe 8 (Test der Stufenlogik `naechsteStufe`).

---

### Aufgabe 1: Gerüst

**Dateien:** `package.json`, `bauen.sh`, `index.html`, `quelle/main.js`, `tests/rauch.mjs`

- [ ] `package.json` mit `three`, `esbuild`; Skripte `bauen` (esbuild bündelt `quelle/main.js` → `heldenstadt.js`, minifiziert, ESM), `test` (`node --test tests/*.test.mjs`), `rauch` (`node tests/rauch.mjs`).
- [ ] `tests/rauch.mjs`: startet einen kleinen Dateiserver, öffnet die Seite in Chromium, wartet auf `window.__bereit === true`, verlangt 0 Fehler in der Konsole, legt Bilder nach `tests/bilder/` ab. Erwartung zuerst: schlägt fehl (Seite fehlt).
- [ ] `index.html` + `main.js`: Renderer, Startbild, Meldung bei Fehlern (`#fehler`). Rauchtest grün. Commit.

### Aufgabe 2: Stadtplan

**Dateien:** `quelle/plan.js`, `tests/plan.test.mjs`

**Liefert:** `P`, `avX(k)`, `stZ(l)`, `blockRect(i,j)`, `bauRect(i,j)`, `stufe(i,j)`, `lose(i,j,r)` → `[{x0,z0,x1,z1,s:{n,s,w,o},kl,platz?}]`, `GRENZE`.

- [ ] Tests: Für alle 16 Blöcke und 20 Zufallswerte füllen die Grundstücke die Baufläche lückenlos (Flächensumme = 86 × 56 ± 0,01), überlappen nicht, sind mindestens 7 m breit; `avX(2) === 0`, `stZ(2) === 0`; die vier Blöcke am Platz haben ein `platz`-Grundstück an der Ecke zur Mitte.
- [ ] Umsetzen, Tests grün, Commit.

### Aufgabe 3: Texturen und Materialien

**Dateien:** `quelle/texturen.js`, `quelle/material.js`

**Liefert:** `baueTexturen(hoch, aniso)`, `baueMaterial(T)` → `M` (u. a. `M.stil[name]`, `M.asphalt`, `M.lack`), gemeinsame Werte `G` (`uAnteil`, `uFenster`, `uNass`).

- [ ] Umsetzen; Rauchtest zeigt eine Testwand je Fassadenart ohne Shader-Fehler. Commit.

### Aufgabe 4: Häuser

**Dateien:** `quelle/gebaeude.js`

**Liefert:** `baueHaus(N, lot, r, stufe, T)` → Höhe; schreibt Kollisionskästen nach `N.koll`.

- [ ] Umsetzen; Sichtprüfung per Bild (Straßenhöhe und von oben). Commit.

### Aufgabe 5: Straße, Möbel, Park

**Dateien:** `quelle/strasse.js`, `quelle/welt.js`

**Liefert:** `baueWelt(scene, T, M, modelle, stufe)` → `{ koll, spuren, parkplaetze, dampf, karte }`.

- [ ] Umsetzen; Bilder von Kreuzung, Gehweg, Park. Commit.

### Aufgabe 6: Modelle aus Blender

**Dateien:** `werkzeuge/blender/gemeinsam.py`, `autos.py`, `natur.py`, `moebel.py`, `werkzeuge/modelle.sh`, `modelle/*.glb`, `quelle/modelle.js`, `tests/modelle.test.mjs`

**Liefert:** `ladeModelle()` → `{ [name]: { teile: [{ geo, mat }], L, B, H } }`.

- [ ] Test: Jede GLB-Datei enthält die erwarteten Namen (`limo`, `taxi`, `gelaende`, `transporter`, `bus`, `polizei`, `baum1`, `baum2`, Möbel), jedes Auto steht mit den Rädern auf y = 0 (± 2 cm), zeigt mit der Front nach +x und ist höchstens 2000 Dreiecke groß (Bus 3000).
- [ ] Skripte schreiben, GLB erzeugen, Test grün. Commit.

### Aufgabe 7: Verkehr

**Dateien:** `quelle/verkehr.js` (ohne three), `quelle/autos.js`, `tests/verkehr.test.mjs`

**Liefert:** `class Verkehr { constructor(spuren, r, dichte); schritt(dt, ampel, spieler); autos }`, `ampelPhase(t)` → `{ ns, ow }` mit `'gruen'|'gelb'|'rot'`.

- [ ] Tests: Auto hält vor roter Haltelinie (Front nie dahinter); zwei Autos in einer Spur berühren sich nie (auch mit dt = 5 s); Auto bremst für Spieler in der Spur; nach dem Ende der Spur taucht es am Anfang wieder auf; `ampelPhase` zeigt nie auf beiden Achsen gleichzeitig Grün.
- [ ] Umsetzen, Tests grün, Commit.

### Aufgabe 8: Himmel, Tageszeit, Bildqualität

**Dateien:** `quelle/himmel.js`, `quelle/bild.js`, `tests/bild.test.mjs`

**Liefert:** `class Himmel { setze(name) }` mit `'tag'|'abend'|'nacht'`; `naechsteStufe(stufe, fps)` → Stufe.

- [ ] Test: `naechsteStufe('hoch', 20) === 'mittel'`, `('mittel', 20) === 'niedrig'`, `('niedrig', 5) === 'niedrig'`, `('hoch', 50) === 'hoch'`.
- [ ] Umsetzen; Bilder zu allen drei Tageszeiten. Commit.

### Aufgabe 9: Spieler und Kollision

**Dateien:** `quelle/kollision.js` (ohne three), `quelle/spieler.js`, `tests/kollision.test.mjs`

**Liefert:** `class Raum { constructor(kaesten); bewege(k, dx, dz, dt, extra) }`; Körper `k = { x, y, z, vy, r, h, boden }`.

- [ ] Tests: läuft nicht durch eine Wand (auch mit 9 m/s und dt = 0,05); steigt auf den Gehweg (0,16 m); bleibt an 1 m hoher Kante hängen; landet nach Sprung auf einem 0,9 m hohen Kasten; fällt nicht unter y = 0; verlässt `GRENZE` nicht.
- [ ] Umsetzen, Tests grün, Commit.

### Aufgabe 10: Bedienung

**Dateien:** `index.html`, `quelle/hud.js`, `quelle/main.js`

- [ ] Startbild, Fadenkreuz, Minikarte, Knöpfe für Tageszeit und Qualität, Touch-Steuerung, Umsehen durch Ziehen ohne Zeigersperre. Rauchtest in 1280 × 720 und 390 × 844. Commit.

### Aufgabe 11: Abnahme

- [ ] `npm test` und `npm run rauch` grün; Bilder Tag/Abend/Nacht ansehen; Bildrate notieren; README; Link veröffentlichen; pushen.

## Teil 2 und 3: Kampf, Wellen, Kampagne, Menü (Nachtrag 8.12.)

Reihenfolge, jede Regel-Datei zuerst mit Test (node --test):

1. `quelle/pfad.js` – Wege auf Avenues und Straßen (`aufStrasse`, `naechstesZiel`, `strassenPunkte`). Test: `tests/pfad.test.mjs`.
2. `quelle/gegner.js` – `ARTEN`, `Schlacht` (setzen, Strahl, Treffer, Zielhilfe `imKegel`, Schritt mit Ereignissen). Test: `tests/gegner.test.mjs`.
3. `quelle/held.js`, `quelle/wellen.js` – Lebensenergie, Wellenplan, Punkte. Test: `tests/wellen.test.mjs`.
4. `quelle/dinge.js` – zerstörbare Ziele, Aufsammler, Startplätze (`plaetze`). Test: `tests/dinge.test.mjs`.
5. `quelle/kampagne.js` – Schritt-Maschine, `pruefe()`. Test: `tests/kampagne.test.mjs` (prüft Daten, spielt alles durch).
6. `quelle/kampagne_daten.js` – Geschichte (6 Kapitel). Test: `tests/kampagne_inhalt.test.mjs` (Umfang, Abwechslung, Namen).
7. `modelle/kampf.glb` aus `werkzeuge/blender/kampf.py`. Test: `tests/kampf.test.mjs`.
8. Bild und Ton: `quelle/kampfbild.js`, `quelle/gefecht.js`, `quelle/klang.js`.
9. Oberfläche: `index.html` (Menüs, Anzeige), `quelle/menue.js`, `quelle/anzeige.js`, Modi in `quelle/main.js`.
10. Abnahme: `npm test`, `tests/rauch.mjs` (Menü, Rechner, Handy), `tests/probe.mjs` (Automat spielt Wellen und Kampagne), Veröffentlichung.
