# Rollen

Grundlage sind Justins Agentenpaket und Handbuch vom 30.12.2026, 15:35, abgeglichen mit unserem Projekt. Abweichungen stehen in [DECISIONS](../doku/core/DECISIONS.md).

| Rolle | Prompt | Arbeitsblatt | Fachvorlage |
|---|---|---|---|
| Director | [director](director.md) | [Blatt](../templates/arbeitsblatt-director.md) | [Auftrag](../templates/auftrag.md) |
| Architect | [architect](architect.md) | [Blatt](../templates/arbeitsblatt-architect.md) | [System](../templates/system.md) |
| Art Director | [art-director](art-director.md) | [Blatt](../templates/arbeitsblatt-art-director.md) | |
| Character Artist | [character-artist](character-artist.md) | [Blatt](../templates/arbeitsblatt-character-artist.md) | [Heldenakte](../templates/heldenakte.md) |
| World Designer | [world-designer](world-designer.md) | [Blatt](../templates/arbeitsblatt-world-designer.md) | [Viertel](../templates/viertel.md), [Gebäude](../templates/gebaeude.md) |
| UI/UX Designer | [ui-ux-designer](ui-ux-designer.md) | [Blatt](../templates/arbeitsblatt-ui-ux-designer.md) | |
| Gameplay Engineer | [gameplay-engineer](gameplay-engineer.md) | [Blatt](../templates/arbeitsblatt-gameplay-engineer.md) | [Fähigkeit](../templates/faehigkeit.md) |
| AI Engineer | [ai-engineer](ai-engineer.md) | [Blatt](../templates/arbeitsblatt-ai-engineer.md) | [Bewohner oder Gegner](../templates/npc.md) |
| Story Designer | [story-designer](story-designer.md) | [Blatt](../templates/arbeitsblatt-story-designer.md) | [Mission](../templates/mission.md) |
| QA Engineer | [qa-engineer](qa-engineer.md) | [Blatt](../templates/arbeitsblatt-qa-engineer.md) | [Fehlerbericht](../templates/fehlerbericht.md) |

Für alle: [Übergabe](../templates/uebergabe.md), [Entscheidung](../templates/entscheidung.md).

## Was welche Rolle liest
● Hauptquelle, ○ bei Bedarf. Dazu immer der eigene Auftrag und die passenden Einträge in DECISIONS.

| Rolle | Spielkonzept | Art | Charaktere | Welt | Technik | Story |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| Director | ● | ● | ● | ● | ● | ● |
| Architect | ● | ○ | ○ | ○ | ● | ○ |
| Art Director | ● | ● | ● | ● | ○ | ○ |
| Character Artist | ○ | ● | ● | ○ | ● | ● |
| World Designer | ● | ● | ○ | ● | ● | ● |
| UI/UX Designer | ● | ● | ● | ○ | ● | ○ |
| Gameplay Engineer | ● | ○ | ● | ● | ● | ○ |
| AI Engineer | ● | ○ | ● | ● | ● | ● |
| Story Designer | ● | ○ | ● | ● | ○ | ● |
| QA Engineer | ● | ○ | ● | ● | ● | ○ |

Spielkonzept: [Vision](../doku/core/PROJECT_VISION.md), [GAME_DESIGN](../doku/core/GAME_DESIGN.md) · Art: [ART_BIBLE](../doku/art/ART_BIBLE.md) · Charaktere: [CHARACTER_BIBLE](../doku/characters/CHARACTER_BIBLE.md) · Welt: [WORLD_BIBLE](../doku/world/WORLD_BIBLE.md) · Technik: [ARCHITECTURE](../doku/technical/ARCHITECTURE.md) · Story: [LORE_BIBLE](../doku/story/LORE_BIBLE.md)

## Ablauf eines Auftrags
```mermaid
flowchart TD
    A["Justins Idee"] --> B["Director"]
    B --> C["Technische Planung"]
    B --> D["Visuelle Planung"]
    C --> E["Gameplay und Physik"]
    D --> F["Figur und Animation"]
    D --> G["Oberfläche und Effekte"]
    E --> H["Zusammenführen"]
    F --> H
    G --> H
    H --> I["QA"]
    I --> J{"Bestanden?"}
    J -->|Nein| K["Gezielte Korrektur"]
    K --> H
    J -->|Ja| L["Doku und Abschluss"]
```
Kleine Änderungen brauchen kein Arbeitsblatt, ein Eintrag in [TASKS](../tasks/TASKS.md) genügt. Größere bekommen eine Datei `PAN-Nummer-titel.md`. Vollständiges Beispiel: [PAN-017](../tasks/backlog/PAN-017-ballast-fahrzeugschild.md).
