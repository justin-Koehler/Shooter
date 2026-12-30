# PANTHEON · Weltplan

Stand 30.12.2026, Vorgabe des Auftraggebers (ersetzt die frühere Größe von 1.800 × 1.400 m). PANTHEON ist eine **Semi-Open-World**: ein zusammenhängendes, frei begehbares Brooklyn von zunächst etwa **600 × 600 m**. Story, Freies Spiel, Infinity und Training benutzen dieselbe Karte. Lieber wenige Häuser, die alle etwas erzählen, als lange leere Straßen.

**Reihenfolge:** 1. ein Abschnitt von etwa 80 m in Marketingbild-Qualität bei 60 FPS (Kern des Viertels Station 9), 2. das Viertel Station 9 fertig, 3. ein Viertel nach dem anderen.

## Die fünf Viertel

| Viertel | Lage | Stimmung | Besonderheit | Grenze nach außen |
|---|---|---|---|---|
| **Station 9** | Mitte, um Fulton Avenue | warme Backsteinhäuser, Läden, Hochbahn | Feuerwache 9 (begehbare Heldenbasis) und Subway-Eingang an derselben Kreuzung | – |
| **Riverside** | Osten, am Wasser | Promenade, Herbstbäume, Skyline | Anomalien und Geheimnisse | Fluss |
| **Iron District** | Süden | Fabriken, Gleise, Lagerhallen | schwere Gegner, Ballasts Vergangenheit | Gleisanlage, Werkmauern |
| **Downtown** | Westen | Hochhäuser, Neonwerbung, Einkaufsstraßen | Kämpfe in der Höhe, Dächer | Fracture-Nebel zwischen den Häusern |
| **Ground Zero** | Norden, unter dem Riss | schwebende Gebäude, zerstörte Straßen | Zentrum der Fracture, Endgame | Straßen enden an Anomalien |

Feuerwache 9 steht am Platz gegenüber dem Subway-Eingang (`quelle/brooklynwache.js`): Fahrzeughalle offen, später Umkleide, Küche, Training, Funkzentrale, Werkstatt, Dachterrasse.

## Sektoren und Sichtgrenzen

- Die Stadt besteht aus Sektoren von etwa 40 × 40 m, je ein zusammengefasstes Mesh (`ZELLE` in `quelle/brooklyn.js`). Feine Teile, die kleiner als ein Bildpunkt wären, werden je Sektor weggelassen (`quelle/brooklynferne.js`).
- Keine gerade Sicht über mehr als etwa 100 m: Straßen biegen sich, Blöcke sind versetzt, Hochbahn, Werbetafeln, Baustellen und umgestürzte Busse schließen den Blick. An den Rändern verdecken Fracture-Nebel und Anomalien das Nachladen.
- Rückseiten und Unterseiten, die niemand erreicht, werden nicht gebaut. Achtung: Funkes Druckflaschensprung erreicht niedrige Dächer.
- Licht der festen Stadt wird einmal berechnet; Bewegliches bekommt weiche Bodenflecken.
- Richtwerte je Bild: höchstens 150 Zeichenaufrufe und 1 Mio. Dreiecke auf „hoch“, 250.000 auf „niedrig“ (noch nicht erreicht).

## Zustand eines Viertels

Stabil (Läden offen, Menschen) · Angespannt (Sirenen, Sperren) · Umkämpft (Patrouillen, Evakuierung) · Instabil (schwebende Autos, stärkere Anomalien) · Kollaps (große Fracture, Boss). Erfolgreiche Einsätze stabilisieren ein Viertel. Himmel und Stadtlicht folgen derselben Stufe.

---

*Alles ab hier stammt aus dem früheren, größeren Plan und gilt nur noch als Ideensammlung für Orte und Missionen nach Brooklyn.*

## Verbindungen

Central Park – Broadway, Grand Central · Broadway – Times Square · Times Square – Grand Central, Empire State · Grand Central – Roosevelt Island, Empire State · Empire State – Chinatown, Reaktor · Chinatown – Wall Street, Brooklyn Bridge · Wall Street – Brooklyn Bridge, Reaktor · Brooklyn Bridge – Brooklyn · Brooklyn – Industriehafen, Station 9 · Station 9 – Grand Central

## Brooklyn jetzt: „Fulton Avenue“

Die bestehende Straße bleibt (`quelle/brooklynplan.js`). Darum herum, in dieser Reihenfolge der Wege:

| Ort | Stand |
|---|---|
| Innenhof links hinter der Bodega | begehbar |
| Station rechts an der Hochbahn, Eingang zu Sanctuary | Treppe steht, Eingang noch zu |
| Große, leicht versetzte Kreuzung am Straßenende | Kreuzung steht, Versatz offen |
| Basketballplatz mit Wohnhäusern hinter der Kreuzung | offen |
| Feuerwehrwache seitlich | offen |
| Industriegebiet mit Busdepot Richtung Wasser | Depot steht, Gebiet offen |
| Zugang zur Brooklyn Bridge dahinter | offen |
| Skyline Manhattans über dem Fluss | steht |

Weitere Orte: Polizeistation, Waschsalon, Tankstelle, Wohnanlage, Hochbahnstation, Baustelle. Besonderheiten: begehbare Läden und Wohnungen, zusammenhängende Dächer, Feuerleitern als Wege, Hochbahn als zweite Ebene. Brooklyn soll sich wie ein Zuhause anfühlen.

## Viertel

| Viertel | Mission | Fläche (m) | Stimmung | Kern |
|---|---|---|---|---|
| Brooklyn – The Beginning | 1–3 | 300 × 300 | warme Sonne, Herbstbäume, Backstein, grüne Hochbahn | Startgebiet |
| Station 9 – Sanctuary | Hauptquartier | – | erst dunkel und geflutet, wächst mit jeder geretteten Person | Bahnsteig (Treffpunkt), Kontrollraum (Missionen), Werkstatt, Wartungstunnel (Training), Krankenstation, Archiv, Zug (Räume der Helden), Maschinenraum (Infinity) |
| Brooklyn Bridge – The Divide | 3 | 350 × 60 | AEGIS-Sperre, verschobene schwebende Fahrbahn | untere Wartungsebene, Fahrbahn, Fußweg, Türme; Boss Goliath am Brooklyn-Brückenkopf, danach Blick auf Manhattan |
| Chinatown – No Man’s Land | 5 | 200 × 200 | rote Laternen, Dampf, enge Gassen, Märkte | Kellertunnel, verbundene Höfe, zerstörbare Stände, erste große Hollow-Nester, Straßenzug in Zeitschleife (Teetasse) |
| Broadway – The Last Show | 6 | 180 × 220 | Violett, Rot, Gold, Leuchtreklame | begehbares Opernhaus, Bühnenbild verschiebt sich; Marion |
| Central Park – The Overgrowth | 7 | 350 × 400 | überwuchert | Garten, Zoo, See, Forschungsstation, Wurzelnetz, riesige Eiche; Viscos |
| Grand Central – The Lost Railway | 4, 8 | 200 × 250 | drei Ebenen, vierte nur in der Fracture | Vorplatz, Halle mit Uhr, Untergrund; Züge an Wänden; Boss The Conductor |
| Roosevelt Island – Blacksite | 9 | 180 × 300 | steril, weiß, geometrisch | HELIOS-Labor, Gefängnis, Seilbahn; Schleichen, Befreien, Flucht |
| Wall Street – False Gods | 10 | 250 × 250 | Banken, Glasbrücken | HELIOS-Tower, Kampf im einstürzenden Hochhaus |
| Times Square – Judgment | 12 | 220 × 250 | riesige Werbetafeln | alle Schirme fallen aus: „REALITY INTEGRITY COMPROMISED. CORRECTION REQUIRED.“; Boss Judge, Straßen werden Wände |
| Empire State – The Crown | 14 | 150 × 150, mehrere Etagen | höchster Punkt | Halle, Aufzüge, Büros, Fassade, Plattform, Antenne; Zugang zum Riss |
| Project Pantheon – Ground Zero | 15–16 | – | Technik geht in uralte göttliche Bauten über | Labore, Reaktor, Tempel, letzte Arena außerhalb der Realität |

## Fünf Ebenen

Dächer (Abkürzungen, Geheimnisse) · Hochbahn (schnelle Wege) · Straße (Hauptkämpfe) · Innenräume (Flanken, Story) · Untergrund (U-Bahn, Hauptquartier). Dazu die Fracture, die Teile davon verändert.

## Die Stadt verändert sich

| Nach | Veränderung |
|---|---|
| Anfang | Brooklyn unter militärischer Kontrolle |
| Mission 3 | Brücke offen, erste Versorgungskonvois |
| Mission 5 | Überlebende bauen Stützpunkte |
| Mission 7 | Pflanzen breiten sich über Manhattan aus |
| Mission 8 | U-Bahn-Netz teilweise wieder in Betrieb |
| Mission 10 | HELIOS verhängt den Ausnahmezustand |
| Mission 12 | Correctors bauen Straßen um |
| Mission 13 | offener Krieg der Fraktionen |
| Mission 14 | große Teile der Stadt schweben |
| Finale | die ganze Skyline zerbricht |

## Technik

Nur die gebrauchten Bezirke werden genau geladen, ferne Viertel erscheinen als einfache Skyline. Ein Bezirk ist ein Plan ohne Grafik (Häuser, Wege, Kollision, Orte) und ein Bauteil, das daraus Netze macht, so wie `brooklynplan.js` und `brooklyn.js`.
