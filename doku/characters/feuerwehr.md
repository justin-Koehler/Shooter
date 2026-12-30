# Station 9: Captain Ruiz und seine Mannschaft

Auftrag (Justin, 30.12.): Captain und Feuerwehrleute in unserem Stil. Modell `modelle/feuerwehr.glb`, Code `quelle/feuerwehr.js`, Bau `werkzeuge/blender/feuerwehr.py` (Körper, Ausgabe) und `wehr_kopf.py` (Köpfe). Aussehen und Rollen der drei Feuerwehrleute sind ein **Vorschlag**, Namen haben sie noch nicht.

| Wer | Aussehen | Wo |
|---|---|---|
| `ruiz` | um 55, breit, grauer Schnauzer, wettergegerbtes Gesicht, cremefarbener Helm mit Schild 9, sandfarbene Jacke, Funkgerät, keine Maske | vor der Wache, später am Einsatztisch |
| `wehr1` | Frau, dunkle Haut, Zopf, gelber Helm mit Lampe, rote Jacke, Schlauch über der Schulter | Wache, kämpft in Mission 02 mit |
| `wehr2` | sehr breit, roter Vollbart, schwarzer Helm, rostbraune Jacke, Luftflasche | Wache, kämpft in Mission 02 mit; Karussell |
| `wehr3` | jung, schmal, schwarzes Haar, roter Helm, pflaumenfarbene Jacke | Wache, Karussell |

Funke bleibt die auffälligste Figur: Orange trägt nur er.

## Benutzen
`feuerwehr(wer)` liefert sofort eine Figur (Blick +z, Füße auf y 0). Solange `helden.paket` noch lädt, steht dort der alte Bewohner und wird danach von selbst getauscht. Darum Teile immer über `o.children[0].teil` holen und nicht merken.
- `teil`: rumpf, kopf, arm_l, arm_r, bein_l, bein_r. +x hebt Arm oder Bein nach vorn.
- `userData`: `gehe(sw)`, `hocke(an)`, `mund(0..1)`, `beuge(0..1, 'l' | 'r')` für den Unterarm, `axt(an)`.
- Nur Ruiz' Mund ist für Sprechen gebaut und geprüft.

## Grenzen
Dreiecke: Ruiz bis 25.000, die anderen bis 15.000. Dazu je Glied ein leichtes Netz für die Ferne; auf schwacher Grafik gilt es immer. `tests/feuerwehr.test.mjs` prüft Budget, Maße und Haltungen.

## Neu bauen
```bash
KOERPER_DATEN=<anny/data/mpfb2> python3 werkzeuge/blender/feuerwehr.py ruiz wehr1 wehr2 wehr3 +glb && npm run bauen
```

## Offen
- Ruiz spricht in der offenen Stadt noch mit geschlossenem Mund; `mund()` ist für die Zwischensequenzen da.
- In der leichten Stufe sind die Hände aus der Nähe kantig.
- Prüfung durch QA und Art Director steht aus.
