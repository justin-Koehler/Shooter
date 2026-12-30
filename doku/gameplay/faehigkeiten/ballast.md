# Fähigkeiten · Ballast

Stand 30.12.2026, am Code nachgelesen, nicht von Menschen gespielt. Regeln: `quelle/ballast.js`, Verdrahtung: `quelle/ballastspiel.js`, Bild: `quelle/ballastbild.js`. Zahlen stehen nur in der Tabelle `BALLAST`, hier steht der Name des Werts. Vorgabe: [Helden](../../helden.md), [Report](../../../Report.md).

**Charakter:** Gabe Moreno, Tank. **Kern:** Schwung ist Kraft. Tempo sammeln, dann in Treffer, Schutz oder Ulti umsetzen.

| Fähigkeit | Taste | Wartezeit |
|---|---|---|
| [Schwung](#schwung-passiv) | Laufen, Leertaste | keine |
| [Kolbenfäuste](#kolbenfäuste) | Links | `BALLAST.faust.takt` |
| [Schulterramme](#schulterramme) | Links oder V im schnellen Lauf | `BALLAST.ramme.abklingen` |
| [Schienenbrecher](#schienenbrecher) | Rechts halten, loslassen | `BALLAST.schiene.pause` |
| [Stahlseil](#stahlseil) | Shift | `BALLAST.seil.abklingen` |
| [Notbremsung](#notbremsung) | E | `BALLAST.bremse.abklingen` |
| [Entgleisung](#entgleisung) | Q | drei Schwungräder |

**Gilt für alle:** Tod, Heldenwechsel und Versetzen um mehr als 3 m löschen Schwung, Seil, Schild, Ladung und Ramme (`abbruch()`). Schwungräder bleiben nach dem Tod, außer die Entgleisung lief. Ein neuer Lauf löscht sie. Ist die Eingabe gesperrt, lösen gehaltene Tasten nichts aus.

## Schwung (passiv)
| | |
|---|---|
| Spielerziel | In Bewegung bleiben, Umwege mit Tempo statt mit Zeit bezahlen |
| Bedingung | Vorwärts über Gehtempo (`BALLAST.gehen`), dann Anlauf bis `BALLAST.lauf.max` |
| Wirkung | Fäuste treffen mit Tempo bis zu 50 % härter, Sprünge gehen weiter (`BALLAST.sprung`), harte Landungen schlagen eine Welle (`BALLAST.landung`) |
| Physik | Feste Teilschritte, daher bei jeder Bildrate gleich weit. Wände kosten Tempo (`BALLAST.wand`), niedrige Hindernisse überspringt er |
| Rückmeldung | km/h statt Munition, Funken unter den Sohlen, Rotorgeräusch, weiteres Blickfeld |
| Tests | Gehen und Anlauf, Bildrate, Sprung, Wand, Stufe, harte Landung |

## Kolbenfäuste
| | |
|---|---|
| Spielerziel | Nahkampf ohne Anlauf |
| Ziel, Reichweite | Kegel nach vorn, `BALLAST.faust.reichweite` |
| Ablauf | Links, rechts, beide. Der dritte Schlag hat eine Druckwelle (`BALLAST.faust.welle`). Nach `BALLAST.faust.pause` beginnt die Folge neu |
| Schaden | `BALLAST.faust.schaden`, mal Schwung |
| Welt | Trifft zerstörbare Dinge |
| Abbruch | Eingabe gesperrt, Tod, Heldenwechsel |
| Tests | Faustfolge aus dem Stand |

## Schulterramme
| | |
|---|---|
| Spielerziel | Anlauf in einen Treffer verwandeln, IMPACT einrasten |
| Bedingung | Tempo ab `BALLAST.ramme.ab`, nicht beim Laden, nicht in der Entgleisung |
| Ziel | Alles auf der gefahrenen Strecke und knapp davor, jeder Gegner höchstens einmal je `BALLAST.ramme.sperre` |
| Schaden, Dauer | `BALLAST.ramme.schaden` plus `BALLAST.ramme.jeTempo`, höchstens `BALLAST.ramme.max`; `BALLAST.ramme.dauer` |
| Kosten | Der erste Treffer kostet Schwung (`BALLAST.ramme.behaelt` bleibt) |
| Physik | Leichte Gegner fliegen zur Seite, schwere und Bosse bleiben stehen. Lose Dinge werden weggestoßen |
| Tests | Ramme nur mit Tempo und Schlag |

## Schienenbrecher
| | |
|---|---|
| Spielerziel | Einen Gegner die Straße hinunter in andere schleudern |
| Eingabe | Rechts halten lädt bis `BALLAST.schiene.voll`, Loslassen schlägt |
| Schaden, Stoß | Zwischen den beiden Werten von `BALLAST.schiene.schaden` und `BALLAST.schiene.stoss`, je nach Ladung |
| Zusammenspiel | Gut geladen und aus schnellem Lauf rastet ein Treffer IMPACT ein. Die Notbremsung ist auch beim Laden möglich |
| Rückmeldung | Ladeton, Signal bei voller Ladung, engeres Blickfeld |
| Fehlerfall | Gesperrte Eingabe beim Laden: kein Schlag |
| Tests | Schienenbrecher je nach Ladung, Abbruch löst nichts aus |

## Stahlseil
| | |
|---|---|
| Spielerziel | Kurven ohne Tempoverlust, Höhe gewinnen, Gegner holen |
| Eingabe | Shift halten, loslassen löst. Kurz antippen lässt es hängen, noch einmal tippen löst. Touch: antippen |
| Zielauswahl | Zuerst gelbe Haken nahe am Fadenkreuz (`BALLAST.seil.kegel`), sonst feste Flächen. Kein Glas, kein Boden, kein Kartenrand. Reichweite `BALLAST.seil.reichweite` |
| Wirkung | Mit Fahrt quer zum Seil schwingt er, sonst zieht ihn die Winde hin (`BALLAST.seil.winde`) |
| Gegner | Im Stand oder langsam mit Gegner im Fadenkreuz: heranziehen (`BALLAST.seil.ziehen`). Schwere bleiben stehen, Hinweis „Too heavy for the cable“ |
| Abbruch | Sprung, Notbremsung, Entgleisung, Sicht länger als `BALLAST.seil.blind` verdeckt, zu weit weg |
| Fehlerfall | Kein Halt in 0,35 s: Hinweis, keine Wartezeit |
| Tests | Sieben Seil-, Winden- und Hakentests in `ballast.test.mjs` |

## Notbremsung
| | |
|---|---|
| Spielerziel | Schwung in eine Welle und einen Schild verwandeln, INERTIA einrasten |
| Bedingung | Immer, auch im Stand. In der Luft stürzt er herab und bremst beim Aufprall, Fallhöhe zählt mit |
| Welle | Radius, Schaden und Stoß wachsen mit Tempo (`BALLAST.bremse.radius`, `BALLAST.bremse.schaden`, `BALLAST.bremse.stoss`). Ab `BALLAST.bremse.wirksam` betäubt sie |
| Schild | `BALLAST.bremse.mindSchild` plus `BALLAST.bremse.jeTempo` je m/s, höchstens `BALLAST.bremse.dauer`. Fängt Treffer aus allen Richtungen vor Rüstung und Leben, der Rest geht durch |
| Kosten | Der ganze Schwung |
| Rückmeldung | Türkiser Teil der Lebensleiste (`held.schildPunkte`), Ton je Treffer und am Ende |
| Tests | Mindestschutz und Tempo, Sturz aus der Luft, Reihenfolge der Schutzschichten, Schild im Spiel |

## Entgleisung
| | |
|---|---|
| Spielerziel | Acht Sekunden Rammbock |
| Bedingung | DRIVE: `BALLAST.rad.strecke` am Stück ab `BALLAST.rad.tempo`. IMPACT: Ramme oder geladener Schlag aus vollem Lauf. INERTIA: Schild aus einer Bremsung ab `BALLAST.bremse.wirksam` fängt `BALLAST.rad.abgefangen` Schaden |
| Wirkung | Fährt von selbst los, bis `BALLAST.ulti.max`, prallt von Wänden ab (`BALLAST.ulti.prall`), jeder Abprall schlägt eine Welle. Schaden wie die Ramme |
| Dauer | `BALLAST.ulti.dauer`, danach kurze Pause (`BALLAST.ulti.abklingen`), dann beginnt das Sammeln neu. In der Ulti lädt nichts |
| Fehlerfall | Rad fehlt: Hinweis nennt das nächste fehlende. Im Sturz aus der Luft startet sie nicht |
| Rückmeldung | Zugpfeife, „LAST STOP!“, drei Räder in der Anzeige |
| Tests | Schwungräder, Antrieb, Entgleisung, Zünden ohne Räder |

## Abweichungen und offene Punkte
Beobachtet, nichts davon ist entschieden.

| Punkt | Stand |
|---|---|
| Notbremsung „schützt nahe Verbündete“ (Vorgabe) | Nicht gebaut, der Schild gilt nur für ihn |
| Seil „schwere Objekte bewegen“ (Vorgabe) | Nicht gebaut, es zieht nur leichte Gegner |
| `BALLAST.bremse.schutz` | Wird nirgends gelesen. Die FRACTURE-Karte „Brake Field“ verspricht mehr Wegstoß und erhöht nur diesen Wert und den Radius |
| Schild und Schaden | Gegnerschaden zählt bei ihm 2,25-fach (`mass`), die Schildpunkte nicht. INERTIA rastet daher nach etwa 20 Punkten Gegnerschaden ein. Nach dem Schildfehler neu abstimmen |
| F10 | Keine Regler für seine Werte |
