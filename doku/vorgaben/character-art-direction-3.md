# Character Art Direction 3.0

> Von Justin, 30.12.2026, 16:16 Uhr (Berlin), im Wortlaut. Gilt für das Aussehen der Figuren, zuerst Funke, und ist neuer als die Character Design Bible (15:07).

---

# PANTHEON – Character Art Direction 3.0
## Funke – Arcane × Spider-Verse

Ich sehe genau, was dich stört. Funke sieht mittlerweile wie eine hochwertige, stilisierte 3D-Sammelfigur aus. Er besitzt aber noch zu wenig von der **handgemalten, grafisch überzeichneten und expressiven Bildsprache**, die wir für PANTHEON anstreben.

Insbesondere die gleichmäßige Beleuchtung, die realistischen Materialoberflächen, die weichen Schatten und die relativ natürliche Anatomie verhindern diesen Look.

Ich würde die bestehende Figur als Grundlage behalten und gezielt Modellierung, Texturen, Shader und Beleuchtung überarbeiten.

## 1. Verbindliche Stilrichtung

Für PANTHEON würde ich folgende gestalterische Gewichtung festlegen.

| Stilrichtung | Gewichtung | Übernommene Eigenschaften |
|---|---:|---|
| Arcane | 50 % | Gesichtsanatomie, Pinselstriche, Materialien, Licht |
| Spider-Verse | 35 % | Konturen, grafische Schatten, Halftones, Überzeichnung |
| PANTHEON | 15 % | Fracture-Energie, Farbidentität, eigene Formsprache |

Diese Gewichtung beschreibt die kreative Richtung, keine mathematische Mischung von Renderverfahren.

Ich würde unseren Stil weiterhin **PANTHEON – Painted Fracture** nennen.

---

# 2. Konkrete Fehleranalyse am aktuellen Modell

| Bereich | Aktuelles Problem | Ziel |
|---|---|---|
| Kopf | Relativ klein und wenig expressiv | Markanter, charakterstärker |
| Augen | Zu klein und tief verdeckt | Größer und ausdrucksstärker |
| Augenbrauen | Zu wenig grafische Definition | Gezeichnete, kantige Formen |
| Helm | Sehr gleichmäßig und rund | Dynamischere Formsprache |
| Maske | Viele kleine realistische Details | Größere grafische Flächen |
| Jacke | Zu gleichmäßige Stoffstruktur | Handgemalte Licht- und Schattenflächen |
| Hose | Zu weich und verwaschen | Klar definierte Stofffalten |
| Stiefel | Realistische Materialreflexionen | Überzeichnete Geometrie |
| Waffe | Zu viele gleichwertige Details | Stärkere visuelle Hierarchie |
| Beleuchtung | Gleichmäßiges Studiolicht | Dramatische Lichtführung |
| Schatten | Zu weich und grau | Farbige, definierte Schatten |
| Oberfläche | Mikrodetails dominieren | Kontrollierte Pinselstruktur |
| Silhouette | Relativ statisch | Dynamisch und asymmetrisch |
| Konturen | Fast vollständig fehlend | Selektives Comic-Inking |

Die zugrunde liegenden Shader, Polygonzahlen und tatsächlichen Modellmaße kann ich anhand des Screenshots nicht auslesen. Die nachfolgenden Werte sind konkrete Ausgangswerte für die Überarbeitung.

---

# 3. Körperproportionen neu berechnen

Funke sollte eine stärkere Hero-Silhouette erhalten. Momentan wirkt seine Anatomie relativ gleichmäßig und kompakt.

Ich würde die Körpergröße von **180 cm ohne Helm** als Referenz verwenden.

## 3.1 Proportionssystem

Für Funke würde ich eine Körperhöhe von ungefähr sieben anatomischen Kopfhöhen verwenden.

\[
Kopfhöhe=\frac{180}{7}=25{,}71\text{ cm}
\]

| Körperbereich | Zielmaß |
|---|---:|
| Anatomische Kopfhöhe | 25,7 cm |
| Kopfbreite | 17,5–18,5 cm |
| Schulterbreite mit Jacke | 55–58 cm |
| Brustbreite | 45–49 cm |
| Taillenbreite | 33–36 cm |
| Hüftbreite | 38–41 cm |
| Handlänge mit Handschuhen | 22–23 cm |
| Stiefellänge | 31–33 cm |
| Helmbreite | 32–35 cm |
| Gesamthöhe mit Helm | ca. 186–189 cm |

## 3.2 Anpassungen am bestehenden Modell

Diese Skalierungen würde ich zunächst als Formtest durchführen.

| Körperteil | Skalierungsfaktor | Änderung |
|---|---:|---:|
| Kopf | 1,08 | +8 % |
| Augenbreite | 1,16 | +16 % |
| Augenhöhe | 1,12 | +12 % |
| Augenbrauenstärke | 1,25 | +25 % |
| Schulterbreite | 1,07 | +7 % |
| Brustkorb | 1,05 | +5 % |
| Taille | 0,94 | −6 % |
| Unterarme | 1,10 | +10 % |
| Hände | 1,12 | +12 % |
| Oberschenkelbreite | 0,97 | −3 % |
| Unterschenkellänge | 1,04 | +4 % |
| Stiefel | 1,06 | +6 % |
| Helm | 1,04 | +4 % |

Die Skalierungen sollten lokal über Sculpting, Lattice Deformation oder angepasste Mesh-Proportionen erfolgen. Anschließend Gesamthöhe und Rigging wieder abgleichen.

### Beispielberechnung

Bei einer aktuellen Schulterbreite von 53 cm:

\[
53 \times 1{,}07=56{,}71\text{ cm}
\]

Bei einer Taillenbreite von 37 cm:

\[
37 \times 0{,}94=34{,}78\text{ cm}
\]

Das ergibt ein Schulter-Taillen-Verhältnis von:

\[
\frac{56{,}71}{34{,}78}=1{,}63
\]

Damit erhält Funke eine stärker ausgeprägte V-Silhouette.

---

# 4. Gesicht – Der wichtigste Arcane-Einfluss

Das Gesicht muss wesentlich expressiver werden. Aktuell verdecken Helm und Atemschutzmaske nahezu seine gesamte Persönlichkeit.

## 4.1 Facial Planes

Das Gesicht sollte aus bewusst gestalteten anatomischen Flächen aufgebaut werden.

- Markante Stirnfläche.
- Deutlich definierter Augenbrauenbogen.
- Kantigere Schläfen.
- Ausgeprägte Wangenknochen.
- Klarer Übergang zwischen Nase und Augenhöhle.
- Modellierte obere und untere Augenlider.
- Leichte Asymmetrie.
- Stärker definierter Kiefer.
- Charakteristische kleine Narbe oder Brandspur.

Die Schattenflächen sollten der Gesichtsanatomie folgen.

## 4.2 Augen

| Parameter | Ziel |
|---|---|
| Augenbreite | +16 % |
| Augenhöhe | +12 % |
| Irisdurchmesser | +8 % |
| Augenbrauenstärke | +25 % |
| Oberliddefinition | Deutlich stärker |
| Augenweiß | Warmes, leicht entsättigtes Elfenbein |
| Iris | Intensives Petrol oder Türkis |
| Catchlight | Ein großes, grafisches Highlight |

### Farbpalette

| Bereich | Hex |
|---|---|
| Augenweiß | `#E4D9C9` |
| Iris außen | `#183D49` |
| Iris innen | `#4DA8B4` |
| Pupille | `#111525` |
| Lichtreflex | `#FFF0D7` |
| Augenbrauen | `#30202A` |

Die Augen sollten im Schatten trotzdem lesbar bleiben. Dafür kann ein kontrollierter Face-Light-Anteil verwendet werden.

## 4.3 Haare

Aktuell sieht man unter dem Helm relativ wenig von seiner Frisur.

Ich würde:

- Zwei bis drei markante Haarsträhnen unter dem Helm hervorschauen lassen.
- Eine leicht unordentliche Frisur verwenden.
- Haare in größere geometrische Strähnengruppen zusammenfassen.
- Spitze und abgerundete Strähnen kombinieren.
- Handgemalte Highlights einsetzen.
- Einzelne dunkle Linien zur Trennung verwenden.

## 4.4 Dynamische Atemschutzmaske

Die Maske sollte einen eigenen Zustand besitzen.

| Situation | Darstellung |
|---|---|
| Freies Erkunden | Maske am Hals |
| Gespräch | Gesicht vollständig sichtbar |
| Kampf | Maske hochgezogen |
| Rauch | Atemschutz aktiv |
| Ultimate | Glühende Filter und sichtbarer Dampf |
| Erholung | Maske wird heruntergezogen |

Das verbessert die emotionale Verbindung zu Funke erheblich.

---

# 5. Feuerwehrhelm überarbeiten

Der Helm besitzt bereits eine gute Grundidee, wirkt aber noch zu gleichmäßig.

## Modellierung

- Vorderen Schirm leicht kantiger gestalten.
- Hinteren Schirm dynamischer nach unten ziehen.
- Größere, vereinfachte Verstärkungsrippen.
- Deutlichere Trennung zwischen Helm und Metallbeschlägen.
- Das Engine-9-Emblem etwa 12 % vergrößern.
- Eine charakteristische Beschädigung an einer Seite.
- Befestigung der Taschenlampe robuster gestalten.
- Leicht asymmetrische Gebrauchsspuren.
- Sichtbare dunkle Innenkante.

## Handgemalte Helmfarben

| Bereich | Farbe |
|---|---|
| Tiefster Schatten | `#431D35` |
| Schatten | `#842638` |
| Grundfarbe | `#C83840` |
| Lichtfläche | `#EF5547` |
| Kantenlicht | `#FF9B68` |
| Extremes Highlight | `#FFE3A0` |

Der Helm erhält fünf bis sechs bewusst gestaltete Farbstufen.

Aktuell verteilt sich die Helligkeit sehr kontinuierlich über seine Rundung. Das würde ich mit größeren, grafisch abgegrenzten Lichtflächen aufbrechen.

---

# 6. Kleidung – Painterly Fabric Design

Die Feuerwehrjacke ist momentan zu stark von realistischen Stofftexturen abhängig.

Ich würde die komplette Oberflächenstruktur neu aufbauen.

## 6.1 Stofffalten

Wir benötigen eine Hierarchie aus drei Ebenen.

### Primary Folds – 60 %

- Große Spannungsfalten zwischen Schulter und Brust.
- Kompressionsfalten am Ellenbogen.
- Stauchungen oberhalb des Gürtels.
- Große diagonale Falten entlang des Oberkörpers.
- Stoffvolumen im unteren Jackenbereich.

### Secondary Folds – 30 %

- Falten um Taschen.
- Falten an Gurten.
- Stoffkompression an Handgelenken.
- Falten entlang des Reißverschlusses.
- Falten oberhalb der Knieschoner.

### Micro Folds – 10 %

- Kleine Nähte.
- Minimale Gewebestruktur.
- Einzelne Gebrauchsspuren.
- Lokale Abnutzungen.

Die Verteilung beschreibt die visuelle Gewichtung.

## 6.2 Jackenfarbpalette

| Bereich | Hex |
|---|---|
| Deep Shadow | `#542239` |
| Shadow | `#923C32` |
| Midtone | `#D65A27` |
| Base Orange | `#EE792A` |
| Light | `#FF9F43` |
| Highlight | `#FFD078` |
| Edge Highlight | `#FFE4A1` |

## 6.3 Hose

Die Hose sollte stärker in Richtung eines dunklen, satten Blauvioletts gehen.

| Bereich | Hex |
|---|---|
| Deep Shadow | `#17162A` |
| Shadow | `#252743` |
| Base | `#343D5C` |
| Light | `#526283` |
| Highlight | `#788AA3` |

Dadurch entsteht ein stärkerer Warm-Kalt-Kontrast zur orangefarbenen Jacke.

## 6.4 Reflexstreifen

Die aktuellen Reflexstreifen sind sehr hell und ziehen teilweise mehr Aufmerksamkeit auf sich als das Gesicht.

- Helligkeit im neutralen Licht um zunächst 20–25 % reduzieren.
- Gelb etwas wärmer gestalten.
- Dunkle Unterkante ergänzen.
- Materialabhängige Lichtreflexion verwenden.
- Leichte Verschmutzung in Vertiefungen.
- Gezielt platzierte harte Highlights.

Sie sollten besonders bei direkter Beleuchtung aufleuchten.

---

# 7. PANTHEON Master Shader – Die wichtigste technische Änderung

Hier würde ich den größten Teil der visuellen Verbesserung erwarten.

Wir benötigen einen eigenen **Non-Photorealistic Rendering Shader (NPR)** mit kontrollierter Lichtberechnung.

## 7.1 Vierstufiges Soft Cel Shading

Zunächst berechnen wir den Winkel zwischen Oberflächennormale und Lichtquelle.

\[
N_L=\max(0,\vec N\cdot\vec L)
\]

Dabei ist:

- \(N\) die normalisierte Oberflächennormale.
- \(L\) die normalisierte Richtung zur Lichtquelle.
- \(N_L\) die direkte Lichtintensität.

Anschließend erzeugen wir kontrollierte Helligkeitsstufen.

| Lichtwert | Helligkeitsfaktor |
|---|---:|
| 0,00–0,18 | 0,32 |
| 0,18–0,45 | 0,52 |
| 0,45–0,78 | 0,79 |
| 0,78–1,00 | 1,00 |

### GLSL-Beispiel

```glsl
float toonLighting(float ndotl)
{
    float shade = 0.32;

    shade += 0.20 * smoothstep(
        0.15, 0.21, ndotl
    );

    shade += 0.27 * smoothstep(
        0.42, 0.48, ndotl
    );

    shade += 0.21 * smoothstep(
        0.75, 0.81, ndotl
    );

    return shade;
}
```

Damit entstehen definierte, leicht weiche Übergänge zwischen den Lichtflächen.

Das ist die Grundlage für unseren stilisierten Renderlook.

---

# 8. Farbige Schatten – Chromatic Shadow System

Das aktuelle Modell verwendet optisch zu viele neutrale Grauwerte in den Schatten.

Wir benötigen kontrollierte violette, blaue und rotbraune Schattenfarben.

## Farbdefinition

| Bereich | Farbe |
|---|---|
| Tiefschatten | `#211B38` |
| Allgemeiner Schatten | `#49335F` |
| Kühles Umgebungslicht | `#7188BD` |
| Warmes Hauptlicht | `#FFD19A` |
| Gegenlicht | `#FF986B` |

### Berechnung

\[
C_{final}=C_{base}\times S\times
\operatorname{mix}(C_{shadow},C_{light},T)
\]

Für die praktische Umsetzung würde ich relative Farbmultiplikatoren verwenden und im linearen Farbraum rechnen.

```glsl
vec3 shadowTint = vec3(
    0.72, 0.62, 1.00
);

vec3 lightTint = vec3(
    1.12, 0.98, 0.80
);

float ndotl = max(
    dot(normal, lightDir), 0.0
);

float shade = toonLighting(ndotl);

float tintFactor = smoothstep(
    0.15, 0.85, ndotl
);

vec3 lighting = mix(
    shadowTint,
    lightTint,
    tintFactor
);

vec3 color = baseColor * lighting * shade;
```

In der vollständigen Rendering Pipeline müssen zusätzlich Schattenkarten, indirektes Licht und Materialeigenschaften berücksichtigt werden.

---

# 9. Handgemalte Pinselstruktur – Brush Stroke Shader

Das ist entscheidend für den malerischen Anteil.

Die Figur benötigt sichtbare, gerichtete Pinselstriche, die den Volumen des Körpers folgen.

## Drei Detailebenen

| Ebene | Größe auf der Figur | Intensität |
|---|---:|---:|
| Macro Brush | 8–20 cm | 6–10 % |
| Medium Brush | 2–6 cm | 4–7 % |
| Fine Brush | 0,5–2 cm | 1–3 % |

Die Striche sollten in den UV-Koordinaten des Modells verankert sein, damit sie sich mit der Figur bewegen.

### GLSL-Beispiel

```glsl
float macroBrush = texture(
    brushMap, uv * 2.0
).r;

float mediumBrush = texture(
    brushMap, uv * 6.0
).g;

float fineBrush = texture(
    brushMap, uv * 18.0
).b;

float painterlyVariation =
    (macroBrush - 0.5) * 0.16 +
    (mediumBrush - 0.5) * 0.10 +
    (fineBrush - 0.5) * 0.04;

color *= 1.0 + painterlyVariation;
```

Die UV-Skalierungen sind Startwerte und müssen an die tatsächliche Texeldichte angepasst werden.

## Pinselrichtung

| Körperbereich | Richtung |
|---|---|
| Stirn | Horizontal und leicht diagonal |
| Wangen | Entlang der Wangenknochen |
| Jacke | Entlang der Stofffalten |
| Oberarme | Entlang des Ärmelverlaufs |
| Metall | Entlang der Bauteilkanten |
| Haare | Entlang der Haarsträhnen |
| Stiefel | Entlang der Lederformen |

Wichtig ist die künstlerische Kontrolle. Eine zufällige Rauschtextur allein würde die Figur lediglich körniger machen.

---

# 10. Comic Outlines – Spider-Verse-Einfluss

Funke benötigt deutlich kontrolliertere Konturen.

Ich würde ein hybrides Outlining-System verwenden.

## 10.1 Äußere Silhouette

Über eine **Inverted-Hull-Technik** oder eine dedizierte Character-Outline-Pass.

## 10.2 Innere Konturen

Über:

- Depth Edge Detection.
- Normal Edge Detection.
- Material Masks.
- Hand-painted Ink Lines.
- Curvature Maps.

### Konturstärken bei 1080p

| Bereich | Stärke |
|---|---:|
| Äußere Silhouette | 2,2 px |
| Helm | 1,8 px |
| Maske | 1,3 px |
| Jackenfalten | 0,8 px |
| Augenbrauen | 1,6 px |
| Gesicht | 0,6 px |
| Waffe | 1,4 px |
| Kleine Details | 0,5 px |

### Auflösungsabhängige Berechnung

\[
OutlineWidth=BaseWidth\times\frac{ScreenHeight}{1080}
\]

Für deinen 3440 × 1440 Monitor:

\[
2{,}2\times\frac{1440}{1080}
=2{,}93\text{ Pixel}
\]

### Shader-Berechnung

```glsl
float outlineWidth =
    2.2 * (resolution.y / 1080.0);

outlineWidth = clamp(
    outlineWidth, 1.0, 4.5
);
```

### Konturfarben

| Material | Kontur |
|---|---|
| Orangefarbene Jacke | `#542439` |
| Roter Helm | `#491D31` |
| Haut | `#633444` |
| Hose | `#17182D` |
| Metall | `#182238` |
| Leder | `#30202A` |

Die Konturen sollten auf der Schattenseite stärker und in beleuchteten Bereichen teilweise unterbrochen sein.

---

# 11. Halftone und Comic-Raster

Hier würde ich den Spider-Verse-Einfluss gezielt einsetzen.

Das Raster sollte hauptsächlich in Schatten, Spezialeffekten und dramatischen Übergängen sichtbar sein.

## Empfohlene Parameter

| Parameter | Ausgangswert |
|---|---:|
| Rasterwinkel | 45° |
| Rasterabstand | 6–9 px bei 1080p |
| Punktgröße | 1–3 px |
| Deckkraft im Schatten | 8–15 % |
| Deckkraft im Licht | 0–3 % |
| Deckkraft bei Ultimate | 20–35 % |

### GLSL-Beispiel

```glsl
float halftone(vec2 coord, float spacing)
{
    float angle = 0.785398;

    mat2 rotation = mat2(
        cos(angle), -sin(angle),
        sin(angle),  cos(angle)
    );

    vec2 grid = rotation * coord / spacing;

    vec2 cell = fract(grid) - 0.5;

    float dist = length(cell);
    float aa = max(fwidth(dist), 0.001);

    return 1.0 - smoothstep(
        0.22 - aa,
        0.22 + aa,
        dist
    );
}
```

Anwendung auf die Schatten:

```glsl
float dots = halftone(
    gl_FragCoord.xy,
    7.0 * resolution.y / 1080.0
);

float shadowMask =
    1.0 - smoothstep(0.2, 0.55, ndotl);

color *= 1.0 - dots * shadowMask * 0.12;
```

Für normale Gameplay-Situationen würde ich das Raster sehr dezent einsetzen. Bei Kamerabewegungen müssen Flimmern und Moiré getestet werden.

---

# 12. Rim Lighting – Charakter vom Hintergrund trennen

Das Modell benötigt stärkere Lichtkanten.

### Fresnel-Berechnung

\[
R=(1-\max(0,N\cdot V))^{3{,}5}
\]

```glsl
float fresnel = pow(
    1.0 - max(dot(normal, viewDir), 0.0),
    3.5
);

float rim = smoothstep(
    0.30,
    0.75,
    fresnel
);

vec3 rimColor = vec3(
    1.0, 0.48, 0.22
);

color += rimColor * rim * 0.28;
```

### Materialabhängige Intensität

| Material | Rim-Intensität |
|---|---:|
| Haut | 0,12 |
| Stoff | 0,20 |
| Leder | 0,24 |
| Helm | 0,32 |
| Metall | 0,40 |
| Energiekern | 0,65 |

Die Lichtkante zusätzlich abhängig von der tatsächlichen Gegenlichtrichtung und Verdeckung modulieren, damit die Figur nicht permanent leuchtet.

---

# 13. Materialsystem überarbeiten

Das aktuelle Modell besitzt zu viele ähnlich kleine Materialdetails.

Ich würde die Materialreaktionen stärker stilisieren.

| Material | Roughness | Metallic | Normal Strength |
|---|---:|---:|---:|
| Haut | 0,52 | 0 | 0,12 |
| Feuerwehrjacke | 0,78 | 0 | 0,22 |
| Hose | 0,83 | 0 | 0,18 |
| Lackierter Helm | 0,38 | 0 | 0,20 |
| Blankes Metall | 0,32 | 1 | 0,28 |
| Leder | 0,55 | 0 | 0,30 |
| Gummi | 0,74 | 0 | 0,18 |
| Waffengehäuse | 0,37 | 0 | 0,25 |
| Glas | 0,09 | 0 | 0,03 |

### Wichtigste Änderungen

- Mikrokratzer deutlich reduzieren.
- Sichtbare Stoffkörnung reduzieren.
- Große Lackabplatzungen gezielt platzieren.
- Spiegelnde Highlights grafisch vereinfachen.
- Materialkanten hervorheben.
- Vertiefungen farbig abdunkeln.
- Handgemalte Gebrauchsspuren ergänzen.

## Stilisierte Specular Highlights

```glsl
vec3 H = normalize(lightDir + viewDir);

float spec = pow(
    max(dot(normal, H), 0.0),
    32.0
);

float stylizedSpec = smoothstep(
    0.45,
    0.60,
    spec
);

color += vec3(
    1.0, 0.85, 0.65
) * stylizedSpec * 0.28;
```

Das ergibt stärker abgegrenzte Glanzflächen, die sich für den grafischen Look eignen. Exponent und Intensität werden pro Material eingestellt.

---

# 14. Waffe überarbeiten

Die Waffe ist im aktuellen Bild sehr dominant und besitzt einige beinahe weiße Flächen, die den Blick vom Gesicht wegziehen.

## Änderungen

- Waffenhelligkeit im neutralen Licht zunächst um 15–20 % reduzieren.
- Türkise Energieelemente stärker zusammenfassen.
- Größere mechanische Baugruppen gestalten.
- Weniger kleine Schrauben und gleichwertige Details.
- Markantere Silhouette am Lauf.
- Schwarze beziehungsweise dunkelblaue Materialtrennungen.
- Handgemalte Lichtkanten.
- Größere Engine-9-Industriekennzeichnung.
- Kontrollierte Hitzespuren.

### Visuelle Gewichtung

| Bereich | Gewichtung |
|---|---:|
| Dunkles Metall | 40 % |
| Elfenbeinfarbene Verkleidung | 30 % |
| Mechanische Elemente | 15 % |
| Orangefarbene Akzente | 10 % |
| Türkise Energie | 5 % |

Die Waffe sollte wie ein spezialisiertes Werkzeug der Feuerwehr wirken, das für außergewöhnliche Einsätze umgebaut wurde.

---

# 15. Beleuchtung komplett verändern

Die aktuelle neutrale Studiobeleuchtung macht die Figur sehr flach.

Für die Präsentation würde ich ein stilisiertes **Three-Point-Lighting-Setup** verwenden.

| Lichtquelle | Farbtemperatur | Relative Intensität |
|---|---:|---:|
| Key Light | 4.200 K | 1,00 |
| Fill Light | 7.500 K | 0,25 |
| Rim Light | 3.200 K | 0,70 |
| Ambient Light | Kühles Blauviolett | 0,15 |

## Positionierung

### Key Light

- 45° seitlich.
- 35–45° von oben.
- Warmes, gerichtetes Licht.
- Klar definierte Schatten.

### Fill Light

- Gegenüberliegende Seite.
- Kühles Umgebungslicht.
- Erhält Details in Schattenflächen.

### Rim Light

- Hinter dem Charakter.
- Leicht seitlich versetzt.
- Warme Lichtkante.
- Besonders sichtbar an Helm, Schultern und Waffe.

## Kontrastverhältnis

Das Verhältnis zwischen Haupt- und Fülllicht würde ich zunächst auf 4:1 einstellen.

\[
\frac{1{,}0}{0{,}25}=4
\]

Das entspricht zwei Blendenstufen Unterschied.

---

# 16. Texturen und technische Budgets

Für die hochwertige Charakterdarstellung würde ich folgende Ausgangsbudgets ansetzen.

## Geometrie

| Körperteil | Dreiecke |
|---|---:|
| Gesicht und Augen | 8.000 |
| Haare | 3.000 |
| Helm | 5.000 |
| Atemschutzmaske | 6.000 |
| Jacke | 12.000 |
| Hose | 7.000 |
| Handschuhe | 5.000 |
| Stiefel | 5.000 |
| Ausrüstung | 6.000 |
| Waffe | 12.000 |
| **Gesamt** | **69.000** |

## LOD-System

| Stufe | Dreiecke | Reduktion |
|---|---:|---:|
| LOD 0 | 69.000 | 0 % |
| LOD 1 | 41.400 | 40 % |
| LOD 2 | 20.700 | 70 % |
| LOD 3 | 8.280 | 88 % |
| LOD 4 | 3.450 | 95 % |

Die endgültige Umschaltung sollte sich an der sichtbaren Bildschirmgröße orientieren.

## Texturauflösung

| Textur | Auflösung |
|---|---:|
| Body Base Color | 2048 × 2048 |
| Body Normal | 2048 × 2048 |
| Body ORM | 2048 × 2048 |
| Face Base Color | 1024 × 1024 |
| Weapon Base Color | 2048 × 2048 |
| Weapon Normal | 1024 × 1024 |
| Weapon ORM | 1024 × 1024 |
| Ink Mask | 1024 × 1024 |
| Brush Map | 1024 × 1024 |
| Emission | 512 × 512 |

### Speicherberechnung

Eine unkomprimierte RGBA8-Textur in 2048 × 2048 benötigt:

\[
2048^2\times4=16.777.216\text{ Bytes}
\]

Das entspricht 16 MiB.

Mit vollständiger Mipmap-Kette:

\[
16\times\frac43=21{,}33\text{ MiB}
\]

Bei einer GPU-Texturkompression mit 8 Bit pro Pixel:

\[
4\times\frac43=5{,}33\text{ MiB}
\]

Für die gesamte aufgeführte Texturliste wären das rechnerisch rund 113,3 MiB unkomprimiert inklusive Mipmaps beziehungsweise etwa 28,3 MiB bei durchgehend 8 Bit pro Pixel.

Für eine Browserimplementierung würde ich KTX2 mit geeigneter GPU-Transkodierung prüfen.

---

# 17. Was wir unbedingt vermeiden müssen

- Fotorealistische Hautporen.
- Gleichmäßige schwarze Umrandung sämtlicher Details.
- Übertriebene Bloom-Effekte.
- Zu viele kleine Kratzer.
- Vollflächige Comic-Raster.
- Sichtbar wiederholte Pinseltexturen.
- Dauerhafte RGB-Verschiebungen.
- Graue, entsättigte Schatten.
- Glänzende Stoffmaterialien.
- Zu weiche Airbrush-Farbverläufe.
- Unbeabsichtigte Low-Poly-Flächen.
- Übertriebene Anime-Augen.
- Zu viele konkurrierende Leuchtelemente.

---

# 18. Der effektivste Weg zur Umsetzung

Ich würde den Charakter jetzt **nicht komplett neu modellieren**. Wir sollten die vorhandene Arbeit nutzen und zunächst die Maßnahmen mit dem größten visuellen Einfluss umsetzen.

| Reihenfolge | Maßnahme | Wirkung | Aufwand |
|---|---|---|---|
| 1 | Beleuchtung überarbeiten | Sehr hoch | Gering |
| 2 | Soft-Cel-Shading implementieren | Sehr hoch | Mittel |
| 3 | Schattenfarben verändern | Sehr hoch | Gering |
| 4 | Selektive Konturen ergänzen | Sehr hoch | Mittel |
| 5 | Materialwerte korrigieren | Hoch | Gering |
| 6 | Körperproportionen anpassen | Hoch | Mittel |
| 7 | Gesicht expressiver modellieren | Sehr hoch | Hoch |
| 8 | Handgemalte Texturen erstellen | Sehr hoch | Hoch |
| 9 | Stofffalten überarbeiten | Hoch | Mittel |
| 10 | Halftone-Effekte ergänzen | Mittel | Gering |
| 11 | Dynamische Maske entwickeln | Hoch | Mittel |
| 12 | Animation und Präsentation | Hoch | Hoch |

## Meine konkrete Anweisung an den Art Director

> Nutze den bestehenden Funke-Charakter als geometrische Grundlage. Bewahre seine Feuerwehridentität, den roten Engine-9-Helm, die orangefarbene Schutzjacke, die Atemschutzmaske, die industrielle Waffe und seine charakteristische Ausrüstung.
>
> Überarbeite die Figur konsequent in Richtung des PANTHEON Painted-Fracture-Artstyles. Entwickle eine expressivere Gesichtsanatomie, eine stärkere V-Silhouette, kontrollierte Proportionsüberzeichnung, handgemalte Texturen, grafisch definierte Lichtflächen, chromatische Schatten und selektive Comic-Konturen.
>
> Implementiere einen wiederverwendbaren Character Master Shader mit vierstufigem Soft Cel Shading, materialabhängigen Specular Highlights, Painterly Brush Masks, selektivem Rim Lighting und dezentem Halftone Shading.
>
> Reduziere realistische Mikrodetails zugunsten größerer, bewusst gestalteter Formen. Stelle das Gesicht als primären visuellen Schwerpunkt heraus.
>
> Erstelle anschließend identische Vorher-Nachher-Aufnahmen in Frontansicht, Seitenansicht, Dreiviertelansicht, Gesichtsnähe und innerhalb der tatsächlichen Spielwelt. Verwende für jeden Vergleich dieselbe Kamera und dokumentiere die Renderingkosten.

**Mein wichtigster Rat:** Lass zuerst einen einzigen PANTHEON Master Shader für Funke entwickeln und perfektionieren. Dieser Shader wird anschließend zur gemeinsamen Grundlage für Ballast, Chalk, Ori, Button, Patch, GL!TCH und sämtliche menschlichen NPCs. Damit erreichen wir effizient eine einheitliche visuelle Identität für das gesamte Spiel.
