# Gameplay

Plan für Bewegung, Interaktion und Kampf: [SPIELGEFUEHL](SPIELGEFUEHL.md).

## Helden
| Held | Rolle im Spiel | Regeln | Vorgabe |
|---|---|---|---|
| Funke | Gewehr und Feuerwehraxt, Hitze, White Heat | `funke.js`, `axt.js` | [Helden](../helden.md) |
| Ballast | Schwung wird Kraft, Stahlseil, Notbremsung | `ballast.js` | [Report](../../Report.md) |
| Patch | Baut Geräte, Magnet, Mech | `patch.js` | [Report](../../Report.md) |
| Ori | Papierklingen, Formen falten, fliegen | `ori.js` | [Chalk und Ori](../vorgaben/chalk-und-ori.md) |
| Chalk | Zeichnet Wände, Kuppeln, Sprungfelder und Doodles | `chalk.js`, `doodle.js` | [Chalk und Ori](../vorgaben/chalk-und-ori.md), [Doodle](../doodle.md) |
| Button | Beschützer aus Füllung, PR 31 | auf dem Branch | [Die Erwachten](../vorgaben/die-erwachten.md) |

**Ori:** immer Papier, seine Fähigkeiten werden nie geändert (Justin, 30.12., 16:03, geht vor allen anderen Texten).

Fähigkeitenblätter: [Ballast](faehigkeiten/ballast.md), [Funke](faehigkeiten/funke.md). Patch, Ori und Chalk fehlen noch.

Chalk hat keine Munition und keine feste Zahl an Zeichnungen (Justin, 12:14). Tasten: [README](../../README.md).

## Waffenhaltung (P0, noch nicht gebaut)
Funkes Haltung richtet sich nach der Lage: beim Erkunden gesenkt, im Kampf bereit ([Spielersicht](../vorgaben/spielersicht.md)). Grundlage ist `spiel.lage`.

## Taste F
Sie ist mehrfach belegt. Vorrang heute: offene Welt (reden, starten), dann Stadt-Interaktion, dann Waffe ansehen. Jede neue Belegung hier eintragen.

## Gegner (AI Engineer)
12 AEGIS- und Hollow-Einheiten und Goliath. Höhere Schwierigkeit heißt klügeres Verhalten: flankieren, Stellung wechseln, sich absprechen. Den Spannungsverlauf steuert `direktor.js`. Aufstellen und Bilder: [README](../../README.md). Vorgabe: [Schwierigkeit](../schwierigkeit.md).

## Weitere Systeme
- Physik und Zerstörung: `physik.js`, `bruch.js`, [Zerstörbare Umgebung](../zerstoerung.md).
- FRACTURE: [Konzept](../infinity-fracture.md). Alle fünf Helden sind spielbar. Helden-Echos und Instabilität 0 bis 10 sind **gestoppt**.
- Training und F10: [README](../../README.md).
