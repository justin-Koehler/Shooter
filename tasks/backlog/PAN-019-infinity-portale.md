# PAN-019 · Infinity-Portale „Reality Fractures“ · Ablauf und Regeln

**Zustand:** Planung, Beginn nach dem Upload und nach [PAN-018](PAN-018-infinity-neue-gegner.md) (die Vorschauen sollen die neuen Gegner zeigen). **Verantwortlich:** Gameplay Engineer für Ablauf und Regeln, Art Director für Aussehen und Shader, UI/UX Designer für Symbol und Infozeile. **Quelle:** Justin, 30.12.2026, 16:32.

**Lesart:** Der Stopp für FRACTURE ist auch für die Portale aufgehoben, weil Justin sie selbst beauftragt. Helden-Echos und Instabilität bleiben gestoppt. Alles unter „Vorschlag“ ist noch nicht von ihm bestätigt.

## 1. Arten (Vorschlag)
Heute steht die Farbe für die Belohnung und der Raum wird dazu gewürfelt. Künftig sagt die Art, **was man tut**. Räume ohne eigenes Portal gehen in Justins neun Arten auf, keiner fällt weg.

| Portal (Justin) | Räume dahinter | Heute | Belohnung |
|---|---|---|---|
| Fight | `sturm`, `jagd`, `kopfgeld`, `zug`, `belagerung`, `duell` | Fight | Karte |
| Elite | dieselben Räume, härter | Elite, **Danger**, **Cursed** | seltene Karte, siehe unten |
| Survival | `ueberleben`, `verteidigen`, `halten`, `flucht` | Räume unter Fight | Karte |
| Salvage | `bergung`, `parkour`, `schatz` | Raum unter Fight, **Treasure** | Karte, bei `schatz` nur Splitter |
| Collector | `haendler` | Trader | Handel |
| Recovery | `rast` ohne Werkstatt | Rest | volles Leben |
| Upgrade | Werkstatt aus `rast`, eigener ruhiger Raum | neu, aus Rest gelöst | eine Karte verbessern |
| Mystery | Ereignisse, `anomalie` | Unknown, **Secret** | unbekannt |
| Boss | `miniboss`, `elite` (Ebene 15, 35 …), `boss` | kein Portal | wie heute |

- **Danger** wird die obere Stufe von Elite: mehr gefüllte Punkte bei der Schwierigkeit, epische Karte, doppelte Splitter.
- **Cursed** wird ein Elite mit Fluch. Die Infozeile nennt den Fluch immer vorher, er darf nie überraschen.
- **Secret** steckt selten in Mystery. Man sieht es ihm nicht an, die legendäre Karte ist die Überraschung.
- **Treasure** ist die ruhige Form von Salvage, die Infozeile nennt „30 seconds, no enemies“.
- **Boss:** `wege()` liefert vor einer Bossebene heute nichts. Künftig liefert es genau ein Portal. Man wählt nicht, man geht bewusst hinein.
- Unverändert: zwei bis drei Portale, nie zweimal derselbe Raum, nach zwei lauten Kämpfen immer ein ruhiger Weg. Dieselbe Art darf nicht doppelt nebeneinander stehen.

## 2. Ablauf nach dem Kampf (Vorschlag, einig mit dem Art Director)
Justins Zeitplan enthält die Kartenwahl nicht, seine Infozeile nennt aber die Karte als Belohnung. Deshalb bleibt sie, und die Uhr hält dafür an.

| Zeit | Ereignis |
|---|---|
| 0,0 bis 1,5 s | wie bei Justin: Zeitlupe, „LEVEL CLEARED“, Flackern, Risse |
| 1,5 s | Uhr hält, Kartenwahl. Die dünnen Risse stehen dahinter |
| 1,5 bis 2,5 s | nach der Wahl: Aufbrechen, Entfalten, Vorschau, danach wählbar |

Nach ruhigen Räumen gibt es keine Karte, der Zeitplan läuft durch. Nach einem Dimensionsboss kommt die Frage „Extract or go deeper?“ an dieselbe Stelle, die Risse entstehen erst bei „Go deeper“.

## 3. Betreten (Vorschlag)
- Justin schreibt „[E] Dimension betreten“, also gilt E: **höchstens 2,5 m entfernt und das Portal angeschaut**. Nur dann nimmt das Portal die Taste an, sonst wirkt sie wie immer. Es ist kein Gegner mehr da, es geht also nichts verloren.
- Bloßes Hindurchlaufen betritt nichts mehr. So wählt niemand aus Versehen.
- Angezeigt wird die belegte Taste von `kraft`, am Handy ein Knopf, am Controller dessen Taste.
- Fähigkeiten bleiben bei allen Helden unverändert, auch bei Ori.

## 4. Schnittstelle zum Shader
`infinityspiel.js` setzt je Portal vier Werte, der Shader entscheidet nichts. Die Zeit führt das Bild selbst.

| Wert | Bedeutung |
|---|---|
| `art` | `fight`, `elite`, `survival`, `salvage`, `collector`, `recovery`, `mystery`, `boss`, `upgrade` |
| `auf` | 0 bis 1 aus dem Ablauf, bleibt danach 1 |
| `blick` | 0 bis 1, geglättet. Höchstens ein Portal steigt auf 1 |
| `naehe` | 0 ab 6 m, 1 ab 2,5 m. Die 12 % mehr Öffnung rechnet das Bild daraus |

## 5. Platz
Zuerst Justins Maße: Halbkreis, 10 bis 14 m entfernt, 6 bis 8 m Abstand. Reicht der Platz nicht: 4 m Abstand und kleinere Portale. Unter 4 m wird die Person wie heute an einen freien Platz auf die Straße gesetzt (`versetze`), nie überlappen sich zwei Portale. Das ist heute möglich, weil `_toreAuf()` am Ende Abstand 0 zulässt.

## Abnahme
1. Regeltest über viele Startwerte: jeder Raum erreichbar, keine Art doppelt, vor jeder Bossebene genau ein Bossportal, Fluch steht immer in der Infozeile.
2. E nah am Portal löst bei keinem Helden die Fähigkeit aus, weiter weg immer.
3. Kartenwahl, ruhiger Raum und Bossausstieg laufen je einmal im Browser durch, auch im Koop.
4. Auf keiner Infinity-Karte überlappen sich Portale.
5. Bilder und Video mit Ton für Justin, alle vier Grafikstufen, GPU-Zeit gemessen (Ziel: höchstens 1,5 bis 2 ms).

## Offen für Justin
Ob Danger und Cursed in Elite aufgehen dürfen und Rest in Recovery und Upgrade geteilt wird.
