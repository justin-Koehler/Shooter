# Heldenakte · Ori

Kopf seit dem 01.01. abends neu (Justin: „Ja, übernehmen und einbauen“): `kopf_ori*.py`, Einbau mit `kopf_ori_spiel.py`, siehe [gemalter-stil](../art/gemalter-stil.md). Davor: Stand 01.01.: Kopf im gemalten Stil wie Funke, ruhiger Papiermantel, engerer Stand (Bauweg des Kopfs: `werkzeuge/blender/ori_stil.py` und `ori_neukopf.py`). Justins Urteil steht aus. Bauweg und offene Liste: [umsetzung.md](../umsetzung.md), Abschnitt Ori. Vorgaben: [Art-Pass](../vorgaben/ori-art-pass.md), [Konzept](../vorgaben/chalk-und-ori.md).

Maßgeblich ist die [Character Design Bible](../vorgaben/character-design-bible.md). „Lesart“ und „Vorschlag“ hat Justin nicht bestätigt. „Heute“ beschreibt den Code vom 30.12.2026.

**Feste Regel (Justin, 30.12., 16:03): „ori ist immer papier und nie fähigkeiten ändern egal was ich sag“.** Sie geht auch vor späteren Texten, die Kristall, Stoff oder andere Fähigkeiten nennen.

## Identität und Hintergrund
Ren Akiyama, Buchbinder und Origami-Künstler aus Kyoto, lebt in New York. Seine Schwester arbeitete für HELIOS. **Offen:** Das Konzept nennt 37 Jahre, der Art-Pass will ihn wie Anfang bis Mitte 20. Für das Aussehen gilt der neuere Art-Pass, das Alter in der Geschichte ist nicht entschieden.

## Persönlichkeit
Ruhig, höflich, trockener Humor. Seinem Gegner drei Schritte voraus.

## Gameplay-Rolle
Damage / Flanker. Zahlen: `quelle/ori.js`.

## Körpergröße und Proportionen
193 cm (älter: 184 cm). Heute 218 cm mit Haarknoten (gemessen). Schultern leicht breiter, Unterarme und Unterschenkel kräftiger, bleibt schlank. Kollision heute 1,80 m, Augen 1,72 m.

## Primäre Formen
Lange Dreiecke.

## Sekundäre Formen
Geschwungene Linien.

## Gesicht
Lider und Augen wie bei Funke, definierte Wangenknochen, etwas mehr Volumen, eine Braue minimal gehoben, ruhiger Blick. Ausdrücke: `MIMIK.ori` in `quelle/mimik.js`, bewusst zurückhaltend nach Justins Tabelle vom 1.1.; Stärke ist ein Vorschlag.

## Haare
Schwarzer Knoten, unterschiedlich große Strähnen, weiße Strähne in drei bis fünf Teilen.

## Kleidung
**Der Mantel ist gefaltetes Papier, kein Stoff** (feste Regel oben, geht vor Abschnitt 5.3). Aus 5.3 übernommen, soweit es zu Papier passt (Lesart): sichtbare Dicke, umgeschlagene Kanten, Lagen, dunkelrote Innenseite, goldene Verschlüsse. Seit 01.01. wenige große Falten und ruhige Flächen (Justins Figurentext, 31.12.). Bekannte Schwächen: schmale dunkle Schlitze seitlich am Mantel, Schulterlagen bewusst kantig (Papier), Kranich am Rücken spitz.

## Materialien
Rauheit je Material: [Character Design Bible](../vorgaben/character-design-bible.md), Abschnitt 12. Mantel: matte Washi-Struktur. Handschuhe und Stiefel: dunkles Leder. **Farbtexturen nicht ändern**, bis der [Charaktershader](../art/charaktershader.md) steht.

## Farbpalette
Werte im Art-Pass, Abschnitt 4: Elfenbein `#E9DFC8`, Zinnober `#B82C32`, Pflaumenschwarz `#211B2C`, Gold `#BD9250`.

## Ausrüstung
Kranich Sen auf der Schulter, Papiertasche, Notizbuch, Gürtel mit Messingschnalle. Schwebende Formen sind Papier, nie Kristall. Formation, Rotation und innerer Kern aus Abschnitt 5.4 gelten dafür sinngemäß.

## Waffen
Paper Cut: Papierklingen, Fächer im Nahkampf.

## Fähigkeiten
Paper Cut, Unfold, Paper Plane, Fold, SENBAZURU. Texte: `quelle/heldenkonfig.js`.

## Animationen
Ruhe: Papierformen lenken, Blatt falten. Lauf: fließend. Haltung: aufrecht. Vorhanden: Faltritual (`quelle/orifaltung.js`), Gang, Wind (`quelle/orifigur.js`). Gebaut, Justins Urteil offen: neuer Drache SENBAZURU mit Video der ganzen Ultimate (Abschnitt unten). Dazu Stand- und Kampfpose, Sen als Begleiter. Offen: Landen, wenig Leben, Verwandlung zur Ultimate.

## Hände, Sen und Falten auf Gegnern
Vorgabe: Justin, 30.12.: „wäre bei ori cool wenn er jeden schuss faltet und dann wirft und das zuvor das blat aus seinem Ärmel holt“, „er soll auch die handbewegungen immer machen wenn er etwas faltet auch bei seiner ulti“. Alles reine Optik, die Zahlen in `quelle/ori.js` bleiben.

- **Werfen** (`quelle/orihand.js`): die Hände wechseln sich ab. Nach dem Wurf gleitet ein Blatt aus dem Ärmel, Ecken, Flanken und Mitte klappen an echten Falzen um, die Klinge liegt zwischen Zeige- und Mittelfinger bereit. Varianten: Daumenknick, Handgelenkdreher, zwei Blätter auf einmal (das zweite ist der nächste Wurf dieser Hand). Der frühere schwebende Fächer über der linken Hand entfällt (Vorschlag), die Klingen kommen jetzt aus den Ärmeln.
- **Nachladen**: Griff in den linken Ärmel, Stapel falten, Fächer, die Klingen gleiten in beide Ärmel.
- **Gesten**: `falteHaende('kranich' | 'flieger' | 'drache', Sekunden)`, Abläufe in `GESTEN`.
- **Sen** (`quelle/orisen.js`, an der Figur `quelle/orifigur.js`): schaut zur nächsten Gefahr, duckt sich bei Treffern, fliegt beim Drachen als Erste los.
- **Falten auf Gegnern** (`quelle/orifalz.js`): der erste Treffer markiert, E faltet alle markierten in Reichweite (Regel: `faltZiele` in `quelle/ori.js`); nach Stand 1 bis 3 mehr und breitere Knicke, dann Papierflächen; wen Ori besiegt, der faltet sich zusammen (nicht Bosse und Gegner über 4 m). Sitzt auch auf Figuren mit Skelett.
- **Kombi** (`Flieger` in `quelle/ori.js`): fliegen markiert auch knapp neben der Bahn, landen, E faltet, der Flieger ist sofort wieder bereit. Im Flug geht E nicht. Genug Schaden im Flug holt ihn herunter, dann gilt die volle Wartezeit.

## Drache SENBAZURU
Vorgabe: Justin, 30.12., 10:54 (alter Drache: 5 von 10). Nur Aussehen, Bewegung, Klang und Umgebung sind neu. Schaden, Dauer, Breite, Tempo, Ladung und Steuerung in `quelle/ori.js` sind unverändert, auf jeder Grafikstufe (`tests/oridrache.test.mjs`).

- **Figur** (`quelle/oridrache.js`): alles aus gefalteten Flächen im Code, kein Modell im Download. Kopf 20 % größer als vorher, Goldhörner, dreilagige Ohren, Schnurrhaare, beweglicher Kiefer mit Zahnreihen, Goldglut im Rachen, leuchtender Kranich auf der Stirn. Mähne außen elfenbein, innen dunkelrot. Schuppen, roter Rückenkamm, Bauchplatten, vier Beine, Schwanzbänder, keine Flügel. Zwei Netze, der Leib biegt sich auf der Grafikkarte. „Rote Kristallfaltungen“ am Rücken sind wegen der festen Regel als Papierfalten gebaut.
- **Ablauf** (`quelle/oriulti.js`): Beschwörung nach Justins Zeitplan (Zahlen: `ABLAUF`), Leib entsteht aus dem Schwarm, Ende als Schwarm in den Himmel, ein roter Kranich setzt sich auf die linke Schulter. Mengen je Stufe: `MENGE`.
- **Umgebung**: Zeitungen, Laub, Markisen und Bäume im Fahrtwind, Tonnen kippen, Schaufenster reißen, Spritzer über Wasser, Papierstreifen um getroffene Gegner, goldene Faltlinien am Boden.
- **Lesarten**: Während der Beschwörung fliegt der Kopf schon, weil der Drache nach den Regeln sofort startet; er blickt dabei zu Ori zurück. Nahe an der Kamera fehlen einzelne Papierflächen, damit Ziele sichtbar bleiben. Beim Erscheinen ist der Kopf kurz bis zu 35 % größer, die Trefferbreite bleibt.

## Weltinteraktionen
Sechs Stadt-Interaktionen gebaut, aber nur auf `claude/project-thread-7iuucc`. Ideen: [Synergy](../synergy.md).

## Darstellung in der Ich-Sicht
Beide Hände falten und werfen im Wechsel (`modelle/ori_hand.glb`, `quelle/orihand.js`), Sen fliegt selbst (klebt nicht am Sichtfeld), meist links unten (`quelle/orisen.js`). Statt schwebender Zeichen zeigen seine Sachen den Stand (`quelle/orianzeige.js`, [Vorgabe](../vorgaben/ori-ich-sicht.md)): Blätter in der linken Manschette = Magazin, so breit wie das Blatt, das er faltet; goldener Flieger auf dem rechten Handschuh = Shift; Falzlinie links und Sens Flügel, Goldkanten und Blick = E. Die Hände stehen je nach `spiel.lage` tiefer oder weiter auseinander (`quelle/orihand.js`). Bei Q wird das Blatt in sieben Falzen zum Drachen (`quelle/orifaltdrache.js`).

## Skelett und Griffpunkte
38 Knochen (`modelle/ori.glb`), darunter `hand_*`, `finger_*`, `spitzen_*`, `daumen_*`, `klinge`, `kranich`, `schwinge_*`, vier `schoss_*` für den Mantel. Mimik: blinzeln, lächeln, ernst, sprechen, staunen.

## Technische Budgets
Ziel 50.000–75.000 Dreiecke. Heute 62.388 nah, 14.960 fern (gemessen, `modelle/ori.glb`).

## Unverzichtbare Merkmale
Anzeige an der Figur statt im HUD (Justin, Ich-Sicht): Blattstapel unter der Manschette links = Munition, Flieger am rechten Handrücken = Shift, Wunschpapier links = E, Sens Blattgold = Ultimate, goldene Mittellinie auf steckenden Klingen = Rückruf, Faltanleitung auf Gegnern, die E jetzt falten würde. Bereit ist ein kurzer Impuls, im Kampf fliegt Sen engere, seltenere Runden. Code in `quelle/orianzeige.js`, `orikunst.js`, `orisen.js`, `orifalz.js`.
Weißer Mantel, dunkle Hochsteckfrisur, rote schwebende Formen.

## Referenzbilder, positiv und negativ
Richtung: R9, Konzeptbild. Negativ: Ori auf R1 überragt Funke zu weit und wirkt zu sehr nach Anime.

## Abnahmekriterien
Gemeinsame Liste in der [CHARACTER_BIBLE](CHARACTER_BIBLE.md#fertig-ist-eine-figur-wenn). Zusätzlich: Gegenüberstellung mit dem Konzeptbild in gleichen Perspektiven; keine überbelichteten Mantelflächen.
