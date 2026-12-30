# Heldenakte · Ori

Stand: zweiter Art-Pass in main (PR 68), Justins Urteil steht aus. Bauweg und offene Liste: [umsetzung.md](../umsetzung.md), Abschnitt Ori. Vorgaben: [Art-Pass](../vorgaben/ori-art-pass.md), [Konzept](../vorgaben/chalk-und-ori.md).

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
Lider und Augen wie bei Funke, definierte Wangenknochen, etwas mehr Volumen, eine Braue minimal gehoben, ruhiger Blick.

## Haare
Schwarzer Knoten, unterschiedlich große Strähnen, weiße Strähne in drei bis fünf Teilen.

## Kleidung
**Der Mantel ist gefaltetes Papier, kein Stoff** (feste Regel oben, geht vor Abschnitt 5.3). Aus 5.3 übernommen, soweit es zu Papier passt (Lesart): sichtbare Dicke, umgeschlagene Kanten, Lagen, dunkelrote Innenseite, goldene Verschlüsse. Bekannte Schwächen: mehr kleine Falten als im Konzept, am Rücken sticht ein roter Zacken durch, der Übergang an der Taille steht ab.

## Materialien
Rauheit je Material: [Character Design Bible](../vorgaben/character-design-bible.md), Abschnitt 12. Mantel: matte Washi-Struktur. Handschuhe und Stiefel: dunkles Leder. **Farbtexturen nicht ändern**, bis der [Charaktershader](../art/charaktershader.md) steht.

## Farbpalette
Werte im Art-Pass, Abschnitt 4: Elfenbein `#E9DFC8`, Zinnober `#B82C32`, Pflaumenschwarz `#211B2C`, Gold `#BD9250`.

## Ausrüstung
Kranich Sen auf der Schulter, Papiertasche, Notizbuch, Gürtel mit Messingschnalle. Schwebende Formen sind Papier, nie Kristall. Formation, Rotation und innerer Kern aus Abschnitt 5.4 gelten dafür sinngemäß.

## Waffen
Paper Cut: Papierklingen, Fächer im Nahkampf.

## Fähigkeiten
Crease, Unfold, Paper Plane, A Thousand Shapes, Fold, SENBAZURU. Texte: `quelle/heldenkonfig.js`. Diese Fähigkeiten bleiben unverändert, es kommen keine neuen dazu. Bild und Bewegung dazu dürfen besser werden (Lesart).

## Animationen
Ruhe: Papierformen lenken, Blatt falten. Lauf: fließend. Haltung: aufrecht. Vorhanden: Faltritual (`quelle/orifaltung.js`), Gang, Wind (`quelle/orifigur.js`). Dazu Stand- und Kampfpose, Sen als Begleiter. Offen: Landen, Nachladen, wenig Leben, Verwandlung zur Ultimate, Drache mit Video der ganzen Ultimate (nur Entwurf, nie gezeichnet).

## Weltinteraktionen
Sechs Stadt-Interaktionen gebaut, aber nur auf `claude/project-thread-7iuucc`. Ideen: [Synergy](../synergy.md).

## Darstellung in der Ich-Sicht
Beide Hände mit schwebenden Blättern (`modelle/ori_hand.glb`).

## Skelett und Griffpunkte
38 Knochen (`modelle/ori.glb`), darunter `hand_*`, `finger_*`, `spitzen_*`, `daumen_*`, `klinge`, `kranich`, `schwinge_*`, vier `schoss_*` für den Mantel. Mimik: blinzeln, lächeln, ernst, sprechen, staunen.

## Technische Budgets
Ziel 50.000–75.000 Dreiecke. Heute 62.388 nah, 14.960 fern (gemessen, `modelle/ori.glb`).

## Unverzichtbare Merkmale
Weißer Mantel, dunkle Hochsteckfrisur, rote schwebende Formen.

## Referenzbilder, positiv und negativ
Richtung: R9, Konzeptbild. Negativ: Ori auf R1 überragt Funke zu weit und wirkt zu sehr nach Anime.

## Abnahmekriterien
Gemeinsame Liste in der [CHARACTER_BIBLE](CHARACTER_BIBLE.md#fertig-ist-eine-figur-wenn). Zusätzlich: Gegenüberstellung mit dem Konzeptbild in gleichen Perspektiven; keine überbelichteten Mantelflächen.
