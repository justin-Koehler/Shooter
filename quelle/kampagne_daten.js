// Die Kampagne: Sprecher, Kapitel und Missionen. Orte sind [x, z] in Metern; Avenues liegen bei x = −232, −116, 0, 116, 232
// (3 AV … 7 AV), Straßen bei z = −154, −77, 0, 77, 154 (W 40 ST … W 44 ST, Norden ist −z). Geprüft wird alles von pruefe()
// in kampagne.js (tests/kampagne.test.mjs); Umfang und Aufbau zählt tests/kampagne_inhalt.test.mjs nach.
//
// Die Stadt (Kreuzung -> Name), so wie die Funksprüche sie nennen:
//            3 AV (−232)        4 AV (−116)       5 AV (0)            6 AV (116)           7 AV (232)
//   W 40 ST  Technikmuseum      Markthalle        Zentralstation      Funkhaus Welle 44    Brask-Turm
//   W 41 ST  Umspannwerk West   Wache 9           Rathaus             Park, Nordwest-Ecke  Park, Nordost-Ecke
//   W 42 ST  Klinikum           Sternentheater    Platz der Lichter   Park, Südrand        Münzplatz
//   W 43 ST  Schleusentor       Theaterviertel    Glockenhof          Polizeipräsidium     Börsenhalle
//   W 44 ST  Alte Werft         Kai 3             Fischmarkt          Zollhof              Containerhof
// Lindenpark: Block zwischen 6 AV / 7 AV und W 41 ST / W 42 ST (Nordtor [174, −77], Osttor [232, −40], Südtor [174, 0]).
// Hafen: die ganze W 44 ST. Bankenviertel: 7 AV von W 42 ST bis W 43 ST. Theaterviertel: 4 AV von W 42 ST bis W 43 ST.
//
// Die Handlung in einem Satz je Kapitel:
//   1 Die Stahllegion landet, der Architekt meldet sich auf allen 400 Bildschirmen; Funke, Mara, Hartmann und Benno finden zusammen.
//   2 Störsender legen die Stadt lahm; auf der alten Feuerwehr-Frequenz hilft ein Unbekannter namens Zirkel; der erste Koloss fällt.
//   3 Kapseln regnen; Zirkel ist ein übergelaufener Läufer; die Legion reagiert 0,4 s VOR den Befehlen des Architekten.
//   4 KERN, die Maschine hinter der Legion, setzt den Architekten ab und "ordnet" die Stadt selbst.
//   5 Funke holt den eingesperrten Architekten aus dem Turm; aus KERNs Bauplänen baut Mara den Störtakt.
//   6 Der Störtakt geht über Welle 44 auf Sendung; Finale am Platz der Lichter, wo alles begann.
//
// Regeln für die Texte: Niemand benutzt ein Pronomen für Funke (immer "Funke", "du" oder "Sie"). Funk höchstens 170 Zeichen,
// Auftrag höchstens 70. Zeilen in "dabei" laufen nebenher – nur so viele, wie in den Schritt passen (sonst reden sie in den
// nächsten Funkspruch hinein; der Inhalts-Test spielt das mit einem zügigen Spieler nach).
export const SPRECHER = {
  mara: { name: 'Mara', farbe: '#3fd0ff' },                 // Mara Lindqvist, Technikerin, Stimme im Ohr
  funke: { name: 'Funke', farbe: '#ffc531' },               // der Held; früher bei der Feuerwehr (Wache 9)
  hartmann: { name: 'Hartmann', farbe: '#8fb0ff' },         // Hauptkommissar der Polizei
  benno: { name: 'Welle 44', farbe: '#ff9248' },            // Benno Kranich, Radiomoderator
  zirkel: { name: 'Zirkel', farbe: '#9be37a' },             // Einheit Z-7, ein übergelaufener Läufer
  architekt: { name: 'Der Architekt', farbe: '#ff5468' },   // Cornelius Brask, Erbauer der Stahllegion
  kern: { name: 'KERN', farbe: '#e4e4f0' },                 // die Maschinen-Intelligenz hinter der Legion
};

export const KAPITEL = ['Blech am Himmel', 'Funkstille', 'Stahlregen', 'Wer steuert wen?', 'Der Turm', 'Stadt ohne Bauplan'];

export const MISSIONEN = [
  // ───────────────────────────── Kapitel 1: Blech am Himmel ─────────────────────────────

  // 1 · Platz der Lichter: die ersten Läufer landen, der Architekt kapert alle 400 Bildschirme (Einführung).
  {
    id: 'blech', kapitel: 1, titel: 'Blech am Platz', start: [-8, 16], zeit: 'abend', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Funke, hörst du mich? Über dem Platz der Lichter fallen Maschinen vom Himmel. Und nein, das ist keine Werbeaktion.' },
      { typ: 'funk', wer: 'funke', text: 'Ich hatte seit vier Minuten Feierabend. Wo brennt es?' },
      { typ: 'funk', wer: 'mara', text: 'Auf der 5 AV, gleich südlich vom Platz. Der Blaster ist geladen. Zielen, abdrücken, weitergehen. Mehr Handbuch habe ich nicht geschafft.' },
      { typ: 'geh', ort: [0, 44], text: 'Geh auf der 5 AV nach Süden', dabei: [
        { wer: 'funke', text: 'Kürzer als die Anleitung vom Feuerlöscher. Passt.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [0, 62], gegner: { laeufer: 4 }, text: 'Schalte die Läufer aus', dabei: [
        { wer: 'benno', text: 'Welle 44, Benno Kranich. Am Platz der Lichter landet Blech. Das sind keine Statisten. Bitte gehen Sie zügig woandershin.' }] },
      { typ: 'funk', wer: 'architekt', text: 'Bürger dieser Stadt. Man nennt mich den Architekten. Eure Stadt ist ein Rohbau voller Fehler. Meine Stahllegion bessert nach.' },
      { typ: 'geh', ort: [0, 10], text: 'Zurück zum Platz der Lichter', dabei: [
        { wer: 'funke', text: 'Der redet von jeder Werbetafel gleichzeitig.' },
        { wer: 'mara', text: 'Er hat die Bildschirme gekapert. Alle vierhundert.' },
        { wer: 'funke', text: 'Dann schaut wenigstens mal jemand hin.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [0, 0], gegner: { laeufer: 4, spaeher: 2 }, text: 'Räume den Platz der Lichter', dabei: [
        { wer: 'mara', text: 'Die Fliegenden nenne ich Späher. Schwach, aber lästig. Wie Mücken mit Dienstausweis.' }] },
      { typ: 'funk', wer: 'mara', text: 'Der Platz ist frei. Aber am Himmel hängen noch mehr Lichter, und keins davon ist ein Stern. Komm zur Wache 9.' },
      { typ: 'funk', wer: 'funke', text: 'Meine alte Wache? Sag nicht, du hast meinen Spind umgebaut.' },
    ],
  },

  // 2 · 4 AV bis Wache 9: Maras abgestürzte Energiezellen einsammeln, dann das Tor der alten Feuerwache halten.
  {
    id: 'wache9', kapitel: 1, titel: 'Zurück auf Wache 9', start: [-60, 0], zeit: 'abend', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Schlechte Nachricht: Meine Lieferdrohne mit den Energiezellen ist über der 4 AV abgestürzt. Gute Nachricht: Du kommst sowieso vorbei.' },
      { typ: 'geh', ort: [-112, 0], text: 'Geh zur Kreuzung am Sternentheater', dabei: [
        { wer: 'funke', text: 'Du wohnst jetzt also in der alten Wache.' },
        { wer: 'mara', text: 'Ich arbeite hier. Geschlafen wird auf dem Schlauchregal. Riecht nach Gummi und Heldentum.' }] },
      { typ: 'sammle', was: 'zelle', orte: [[-116, -22], [-112, -44], [-120, -62]], text: 'Sammle die Energiezellen auf der 4 AV', dabei: [
        { wer: 'mara', text: 'Die Zellen leuchten blau. Nicht draufsetzen, nicht ablecken, einfach einsammeln.' },
        { wer: 'funke', text: 'Du kennst meine Hobbys erschreckend gut.' }] },
      { typ: 'geh', ort: [-116, -72], text: 'Lauf zum Tor der Wache 9', dabei: [
        { wer: 'mara', text: 'Mist. Die Legion hat die Zellen auch geortet. Ein Trupp kommt die 4 AV hoch – direkt auf mein Tor zu.' }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [-116, -77], sekunden: 30, gegner: { laeufer: 4, spaeher: 2 }, text: 'Halte das Tor der Wache 9', dabei: [
        { wer: 'mara', text: 'Halt sie dreißig Sekunden auf, dann ist das Rolltor unten!' },
        { wer: 'funke', text: 'Das Tor war schon vor zwölf Jahren langsam.' },
        { wer: 'mara', text: 'Es ist ein Denkmal. Denkmäler haben Zeit.' }] },
      { typ: 'funk', wer: 'mara', text: 'Tor ist zu. Komm rein, es gibt Kaffee. Und einen Blaster-Aufsatz, den ich noch nie getestet habe.' },
      { typ: 'funk', wer: 'funke', text: 'Den Kaffee nehme ich. Über den Rest reden wir.' },
    ],
  },

  // 3 · Rathaus: Polizeisperre mit festsitzendem Linienbus; Hauptkommissar Hartmann tritt auf (und ist nicht begeistert).
  {
    id: 'rathaus', kapitel: 1, titel: 'Stau am Rathaus', start: [-84, -77], zeit: 'tag', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Morgen, Funke. Der Polizeifunk dreht durch: Am Rathaus steckt ein voller Linienbus fest, und Späher kreisen darüber.' },
      { typ: 'geh', ort: [-20, -77], text: 'Geh auf der W 41 ST zum Rathaus', dabei: [
        { wer: 'benno', text: 'Verkehr auf Welle 44: Die W 41 ST ist dicht. Grund: Roboter. Umleitung: keine. Bleiben Sie zu Hause.' },
        { wer: 'mara', text: 'Benno Kranich. Sendet seit zwanzig Jahren. Der moderiert auch den Weltuntergang wie einen Stau am Freitag.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [0, -77], gegner: { spaeher: 5 }, text: 'Hol die Späher über dem Rathaus herunter' },
      { typ: 'funk', wer: 'hartmann', text: 'Hier Hauptkommissar Hartmann. Wer schießt da an meiner Sperre? Geben Sie sich zu erkennen!' },
      { typ: 'funk', wer: 'funke', text: 'Funke. Früher Feuerwehr, heute Blech-Entsorgung.' },
      { typ: 'funk', wer: 'hartmann', text: 'Noch jemand mit einer Strahlenkanone. Mein Tag wird immer besser. Also gut: Der Bus muss leer werden. Halten Sie mir die Kreuzung frei.' },
      { typ: 'sicher' },
      { typ: 'halte', ort: [0, -77], sekunden: 40, gegner: { laeufer: 5, spaeher: 1 }, text: 'Decke den Bus am Rathaus', dabei: [
        { wer: 'hartmann', text: 'Alle raus, hinten anfangen! Nicht filmen, laufen!' },
        { wer: 'funke', text: 'Kommissar, von links kommt Besuch.' },
        { wer: 'hartmann', text: 'Ich sehe es. Ich habe nur keine Kanone, die leuchtet.' }] },
      { typ: 'funk', wer: 'hartmann', text: 'Bus ist leer. Vierzig Leute, kein Kratzer. Ich schreibe trotzdem einen Bericht über Sie, Funke.' },
      { typ: 'funk', wer: 'funke', text: 'Schreiben Sie „pünktlich“ rein. Das stand früher nie drin.' },
    ],
  },

  // 4 · Zentralstation bis Funkhaus: Benno Kranich sendet weiter, während Roboter im Foyer stehen; Notstrom holen, Eingang halten.
  {
    id: 'sendepause', kapitel: 1, titel: 'Sendepause', start: [0, -116], zeit: 'nacht', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'benno', text: 'Welle 44, Benno Kranich. Wetter: Regen. Verkehr: Roboter. Und falls Funke zuhört: Die Dinger stehen bei mir im Foyer. Ich nehme Musikwünsche an.' },
      { typ: 'funk', wer: 'mara', text: 'Du hast ihn gehört. Das Funkhaus liegt an der 6 AV, ganz im Norden. Über die Zentralstation bist du am schnellsten.' },
      { typ: 'geh', ort: [0, -138], text: 'Geh zur Zentralstation' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [0, -154], gegner: { laeufer: 4, spaeher: 2 }, text: 'Räume den Vorplatz der Zentralstation', dabei: [
        { wer: 'mara', text: 'Die Läufer schießen in Dreier-Salven. Nach der dritten kommt eine Pause – das ist dein Moment.' },
        { wer: 'funke', text: 'Im Regen. Nachts. Natürlich.' }] },
      { typ: 'geh', ort: [74, -154], text: 'Folge der W 40 ST zum Funkhaus', dabei: [
        { wer: 'benno', text: 'Das Licht flackert. Liebe Hörer, falls ich gleich weg bin: Es liegt am Strom. Ich selbst kündige nie.' }] },
      { typ: 'funk', wer: 'mara', text: 'Sein Notstrom ist leer. Im Übertragungswagen vor dem Funkhaus liegen Zellen von mir. Bring sie ihm.' },
      { typ: 'sammle', was: 'zelle', orte: [[92, -154], [110, -140], [122, -160]], text: 'Hol die Notstrom-Zellen am Funkhaus' },
      { typ: 'sicher' },
      { typ: 'halte', ort: [116, -154], sekunden: 45, gegner: { laeufer: 4, spaeher: 2 }, text: 'Halte den Eingang des Funkhauses', dabei: [
        { wer: 'benno', text: 'Der Sender läuft wieder! Nächster Titel, für die Herren aus Blech im Foyer: „Rost im Regen“.' },
        { wer: 'funke', text: 'Kranich, weg vom Fenster!' },
        { wer: 'benno', text: 'Am Fenster steht das Mikrofon. Und wo das Mikrofon steht, stehe ich.' },
        { wer: 'mara', text: 'Ich mag ihn.' }] },
      { typ: 'funk', wer: 'benno', text: 'Das Foyer ist wieder frei. Funke, Sie haben einen Wunsch gut. Auf Lebenszeit. Aber bitte keinen Schlager.' },
      { typ: 'funk', wer: 'funke', text: 'Dann den Wetterbericht. Aber irgendwann mal mit Sonne.' },
    ],
  },

  // 5 · Nordrand des Lindenparks: Großlandung in drei Wellen, der Architekt spricht Funke direkt an – am Ende fällt der Funk aus.
  {
    id: 'lindenpark', kapitel: 1, titel: 'Landung am Lindenpark', start: [116, -116], zeit: 'nacht', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Funke, über dem Lindenpark sinkt etwas Großes. Die Polizei sperrt die Nordwest-Ecke. Hartmann klingt, als bräuchte er dich. Sagen würde er das nie.' },
      { typ: 'geh', ort: [116, -90], text: 'Geh zur Nordwest-Ecke des Lindenparks', dabei: [
        { wer: 'hartmann', text: 'Funke. Gut. Meine Leute bringen die Anwohner raus. Sie halten die Ecke.' },
        { wer: 'funke', text: 'Sie hätten auch „bitte“ sagen können.' },
        { wer: 'hartmann', text: 'Hätte ich.' }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [116, -77], sekunden: 40, gegner: { laeufer: 4, spaeher: 2 }, text: 'Halte die Nordwest-Ecke des Parks', dabei: [
        { wer: 'architekt', text: 'Sie also sind die Störung in meinem Plan. Ein Funke. Wie passend. Funken tritt man aus.' },
        { wer: 'funke', text: 'Zwölf Jahre Feuerwehr. Ich weiß, was aus Funken wird, wenn man sie unterschätzt.' }] },
      { typ: 'funk', wer: 'mara', text: 'Die Landung verlagert sich zum Nordtor des Parks. Lauf die W 41 ST entlang nach Osten!' },
      { typ: 'geh', ort: [158, -77], text: 'Lauf am Nordrand des Parks entlang' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [174, -77], gegner: { laeufer: 4, spaeher: 2 }, text: 'Zerschlage die Landung am Nordtor', dabei: [
        { wer: 'architekt', text: 'Ich habe diese Stadt vermessen. Jede Straße, jede Ampel, jede Verspätung. Sie ist nicht zu retten. Nur neu zu ordnen.' },
        { wer: 'mara', text: 'Hör nicht hin. Der hält Vorträge, du hast zu tun.' }] },
      { typ: 'geh', ort: [220, -77], text: 'Weiter zur Nordost-Ecke des Parks' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [232, -77], gegner: { laeufer: 3, spaeher: 3 }, text: 'Vertreibe die Roboter an der Nordost-Ecke', dabei: [
        { wer: 'benno', text: 'Welle 44 mit einer Durchsage: Der Lindenpark bleibt heute geschlossen. Die Enten sind informiert.' }] },
      { typ: 'funk', wer: 'mara', text: 'Das war die Landung. Aber da ist noch – krrz – hörst du das? Funke? Irgendwas legt sich über alle Fre– krrz –' },
      { typ: 'funk', wer: 'funke', text: 'Mara? … Mara. Na großartig. Funkstille.' },
    ],
  },

  // ───────────────────────────── Kapitel 2: Funkstille ─────────────────────────────

  // 6 · Münzplatz und Börsenhalle (Bankenviertel): die ersten Störsender zerhacken Maras Funk; der erste Brecher taucht auf.
  {
    id: 'rauschen', kapitel: 2, titel: 'Rauschen', start: [232, -58], zeit: 'tag', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Krrz – Funke – krrz – Störsender – Münzplatz – krrz – zwei Stück – mach sie – krrz – kaputt!' },
      { typ: 'funk', wer: 'funke', text: 'Ich habe „Münzplatz“ und „kaputt“ verstanden. Reicht mir.' },
      { typ: 'geh', ort: [232, -12], text: 'Geh auf der 7 AV zum Münzplatz', dabei: [
        { wer: 'funke', text: 'Selbstgespräche also. Gut, dass ich mir sympathisch bin.' }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'stoersender', orte: [[232, 0], [232, 34]], wachen: { laeufer: 2 }, text: 'Zerstöre die Störsender am Münzplatz', dabei: [
        { wer: 'mara', text: 'Krrz – die summenden Kästen mit Antenne – krrz – draufhalten, bis sie still sind!' }] },
      { typ: 'funk', wer: 'mara', text: 'Ah! Hörst du mich wieder? Sag bitte Ja. Ich habe eine Stunde lang mit einem Rauschen geredet. Es hat nie widersprochen. Unheimlich.' },
      { typ: 'funk', wer: 'funke', text: 'Ja. Und hier bebt der Boden. Etwas Schweres kommt die 7 AV herauf.' },
      { typ: 'geh', ort: [232, 56], text: 'Geh der Erschütterung entgegen', dabei: [
        { wer: 'mara', text: 'Das ist ein Brecher. Schwer gepanzert, schlägt zu wie eine Abrissbirne. Bleib in Bewegung und lass ihn nie heran.' },
        { wer: 'funke', text: 'Abstand halten. Wie beim Gasleck.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [232, 77], gegner: { brecher: 1, laeufer: 4 }, text: 'Stoppe den Brecher vor der Börsenhalle', dabei: [
        { wer: 'benno', text: 'Welle 44 ist zurück! Börsenbericht: Vor der Börsenhalle fallen heute vor allem Roboter.' }] },
      { typ: 'funk', wer: 'mara', text: 'Der Brecher steht nicht mehr. Aber das waren zwei Störsender von vielen. Der Architekt will, dass in dieser Stadt keiner mehr mit keinem redet.' },
    ],
  },

  // 7 · Polizeipräsidium und 6 AV: ein Unbekannter warnt auf Funkes alter Feuerwehr-Frequenz – "Zirkel" meldet sich zum ersten Mal.
  {
    id: 'kanal9', kapitel: 2, titel: 'Kanal 9', start: [200, 77], zeit: 'abend', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'zirkel', text: 'Achtung, Funke. Dies ist Kanal 9. Das Polizeipräsidium an der 6 AV wird in vier Minuten angegriffen. Ich empfehle Eile.' },
      { typ: 'funk', wer: 'funke', text: 'Kanal 9 ist die alte Frequenz der Wache. Die kennt außer mir kaum noch jemand. Wer spricht da?' },
      { typ: 'funk', wer: 'zirkel', text: 'Nennen Sie mich Zirkel. Für weitere Fragen fehlt die Zeit. Noch drei Minuten und vierzig Sekunden.' },
      { typ: 'geh', ort: [136, 77], text: 'Lauf auf der W 43 ST zum Polizeipräsidium', dabei: [
        { wer: 'mara', text: 'Ich höre mit. Die Stimme kenne ich nicht, und orten lässt sie sich auch nicht. Sei vorsichtig.' },
        { wer: 'funke', text: 'Vorsichtig bin ich langsamer. Ich bin lieber schnell.' }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [116, 77], sekunden: 50, gegner: { laeufer: 6, brecher: 1, spaeher: 3 }, text: 'Verteidige das Polizeipräsidium', dabei: [
        { wer: 'hartmann', text: 'Funke! Woher wussten Sie, dass die kommen?' },
        { wer: 'funke', text: 'Anonymer Hinweis. Sehr pünktlich.' },
        { wer: 'hartmann', text: 'Hinweise, die pünktlich sind UND anonym, machen mich nervös.' },
        { wer: 'zirkel', text: 'Ergänzung: Der Brecher kommt von Süden. Wahrscheinlichkeit 94 Prozent.' }] },
      { typ: 'funk', wer: 'hartmann', text: 'Angriff abgewehrt. Aber unsere Funkgeräte sind tot, die Akkus hat der Störimpuls gegrillt. Ohne Funk bin ich Kommissar von einem Flur.' },
      { typ: 'funk', wer: 'mara', text: 'Da kann ich helfen. Meine Zellen passen. Eine Kiste davon stand in Ihrem Hof – der Angriff hat sie über die halbe 6 AV verteilt.' },
      { typ: 'funk', wer: 'hartmann', text: 'Moment. Warum stand Ihre Kiste in meinem Hof, Frau Lindqvist?' },
      { typ: 'sammle', was: 'zelle', orte: [[116, 98], [110, 120], [122, 140], [116, 154]], text: 'Sammle Zellen für den Polizeifunk', dabei: [
        { wer: 'mara', text: 'Falsch geparkt. Zweimal. Sie haben mein Auto abgeschleppt. Mit Kiste.' },
        { wer: 'hartmann', text: 'Dann hatte das ja doch sein Gutes.' }] },
      { typ: 'funk', wer: 'zirkel', text: 'Gut gemacht. Ich melde mich wieder. Bitte suchen Sie mich nicht. Das wäre für uns beide unvorteilhaft.' },
      { typ: 'funk', wer: 'funke', text: 'Redet wie eine Bedienungsanleitung. Aber wie eine, die stimmt.' },
    ],
  },

  // 8 · Glockenhof bis Sternentheater, Nacht im Regen: drei Störsender im Theaterviertel; Benno gibt den Theaterkritiker.
  {
    id: 'vorhang', kapitel: 2, titel: 'Vorhang auf', start: [70, 77], zeit: 'nacht', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Drei Störsender im Theaterviertel, rund ums Sternentheater. Heute Abend wäre dort Premiere gewesen. Jetzt läuft nur Rauschen.' },
      { typ: 'geh', ort: [22, 77], text: 'Geh auf der W 43 ST nach Westen', dabei: [
        { wer: 'benno', text: 'Kulturtipp auf Welle 44: Im Theaterviertel gastiert die Stahllegion. Ein Stück in drei Störsendern. Ich finde es sperrig.' },
        { wer: 'funke', text: 'Die Kritik schreibe ich. Mit dem Blaster.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [0, 77], gegner: { laeufer: 5, spaeher: 3 }, text: 'Schlag den Hinterhalt am Glockenhof zurück', dabei: [
        { wer: 'mara', text: 'Hinterhalt! Die haben am Glockenhof auf dich gewartet!' },
        { wer: 'zirkel', text: 'Hier Zirkel. Davor hätte ich warnen sollen. Ich bitte um Nachsicht. Ich lerne noch.' }] },
      { typ: 'geh', ort: [-92, 77], text: 'Weiter ins Theaterviertel', dabei: [
        { wer: 'funke', text: 'Zirkel hört also mit.' },
        { wer: 'mara', text: 'Auf Kanal 9, ja. Und ich weiß immer noch nicht, von wo. Das kränkt mich beruflich.' }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'stoersender', leben: 200, orte: [[-116, 77], [-116, 40], [-116, 0]], wachen: { laeufer: 2 }, text: 'Zerstöre die Störsender am Sternentheater', dabei: [
        { wer: 'architekt', text: 'Sie zerstören Ordnung, Funke. Diese Sender schenken der Stadt Ruhe. Zum ersten Mal seit hundert Jahren.' },
        { wer: 'funke', text: 'Ruhe ist, wenn man reden dürfte und nicht will. Das hier ist ein Knebel.' },
        { wer: 'mara', text: 'Drei Uhr nachts, und der Mann sendet schon wieder. Schläft der eigentlich nie?' }] },
      { typ: 'funk', wer: 'mara', text: 'Alle drei Sender still. Aber vor dem Theater sammeln sich Brecher. Zwei Stück. Die wollen eine Zugabe.' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-116, 0], gegner: { brecher: 2, laeufer: 3 }, text: 'Gib die Zugabe vor dem Sternentheater', dabei: [
        { wer: 'benno', text: 'Zweiter Akt: zwei Brecher gegen Funke. Die Brecher spielen hölzern. Verzeihung: blechern.' }] },
      { typ: 'funk', wer: 'benno', text: 'Vorhang. Welle 44 vergibt fünf von fünf Sternen. Und das Theaterviertel kann wieder telefonieren.' },
      { typ: 'funk', wer: 'funke', text: 'Applaus bitte leise. Hier schlafen Leute.' },
    ],
  },

  // 9 · Klinikum St. Florian: Zellen für das Notaggregat aus den Notrufsäulen holen, Rettungszufahrt räumen und halten.
  {
    id: 'florian', kapitel: 2, titel: 'Klinikum St. Florian', start: [-170, 0], zeit: 'tag', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'hartmann', text: 'Funke, Hartmann hier – über Funk, dank Ihrer Technikerin. Das Klinikum St. Florian hat keinen Strom mehr. Das Notaggregat läuft leer.' },
      { typ: 'funk', wer: 'mara', text: 'Ein Störsender hat dort das Netz zerschossen. In den Notrufsäulen des Viertels stecken fünf meiner Zellen. Hol sie, ich baue daraus einen Puffer.' },
      { typ: 'sammle', was: 'zelle', orte: [[-196, 0], [-232, -34], [-232, 34], [-232, 62], [-226, 77]], text: 'Sammle die Zellen aus den Notrufsäulen', dabei: [
        { wer: 'zirkel', text: 'Eine Frage, Funke. Einsatzbericht 114: Sie sind in dieses Klinikum zurückgegangen, obwohl der Befehl „raus“ lautete. Warum?' },
        { wer: 'funke', text: 'Weil im dritten Stock noch jemand war. Woher kennen Sie meine Berichte?' },
        { wer: 'zirkel', text: 'Ich lese viel. Danke. Die Antwort ist … lehrreich.' },
        { wer: 'mara', text: 'Okay, DAS ist unheimlich.' }] },
      { typ: 'geh', ort: [-232, 22], text: 'Zurück zur Rettungszufahrt des Klinikums', dabei: [
        { wer: 'hartmann', text: 'Zwei Rettungswagen stehen an der 3 AV und kommen nicht durch. Machen Sie die Zufahrt frei!' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-232, 0], gegner: { brecher: 1, laeufer: 4, spaeher: 2 }, text: 'Räume die Rettungszufahrt' },
      { typ: 'funk', wer: 'mara', text: 'Der Puffer hängt am Netz. Er braucht eine Minute zum Laden. In der Zeit darf kein Roboter an die Zufahrt. Keiner, Funke.' },
      { typ: 'sicher' },
      { typ: 'halte', ort: [-232, 0], sekunden: 60, gegner: { laeufer: 7, brecher: 2, spaeher: 3 }, text: 'Schütze das Klinikum, bis der Strom steht', dabei: [
        { wer: 'funke', text: 'Hier habe ich mal einen Chefarzt die Drehleiter hinuntergetragen. Hat sich die ganze Zeit beschwert.' },
        { wer: 'mara', text: 'Worüber?' },
        { wer: 'funke', text: 'Über die Aussicht.' },
        { wer: 'mara', text: 'Noch zwanzig Sekunden! Die OP-Lampen flackern schon!' }] },
      { typ: 'funk', wer: 'hartmann', text: 'Strom steht, die Rettungswagen sind durch. Die Ärzte lassen danken. Ich auch. Sagen Sie es nicht weiter.' },
      { typ: 'funk', wer: 'zirkel', text: 'Neue Information: Im Hafen wird heute Abend etwas Großes entladen. Bauteilgewicht: 38 Tonnen. Es hat Beine.' },
    ],
  },

  // 10 · Alte Werft bis Kai 3 (Hafen), es wird Nacht: Störsender weg, Wachen durchbrechen, erster Koloss "Grundstein" (Kapitel-Endgegner).
  {
    id: 'grundstein', kapitel: 2, titel: 'Grundstein', start: [-232, 110], zeit: 'abend', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Achtunddreißig Tonnen mit Beinen. Ich habe nachgemessen: Zirkel hat recht. Und zwei Störsender schirmen die Alte Werft ab.' },
      { typ: 'geh', ort: [-232, 138], text: 'Geh auf der 3 AV hinunter zum Hafen', dabei: [
        { wer: 'funke', text: 'Der Hafen bei Sonnenuntergang. Fehlt nur ein Fischbrötchen.' },
        { wer: 'mara', text: 'Und ein Plan. Erst die Sender, sonst bist du da unten taub und ich blind.' }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'stoersender', orte: [[-232, 154], [-180, 154]], wachen: { laeufer: 2, brecher: 1 }, text: 'Zerstöre die Störsender an der Alten Werft', dabei: [
        { wer: 'architekt', text: 'Sie kommen zur Grundsteinlegung, Funke? Wie aufmerksam. Jedes große Bauwerk beginnt mit einem schweren Stein.' }] },
      { typ: 'setze', zeit: 'nacht' },
      { typ: 'geh', ort: [-140, 154], text: 'Folge dem Kai zum Kai 3', dabei: [
        { wer: 'mara', text: 'Sender sind aus, ich sehe wieder etwas. Und es gefällt mir nicht. Das Ding am Kai 3 ist fünf Meter hoch.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-116, 154], gegner: { laeufer: 6, spaeher: 4 }, text: 'Durchbrich die Wachen am Kai 3' },
      { typ: 'funk', wer: 'zirkel', text: 'Der Koloss trägt Bauteil K-1 in der Brust: seinen Kern. Er leuchtet. Zielen Sie von vorn auf das Leuchten. Alles andere ist Panzerung.' },
      { typ: 'sicher' },
      { typ: 'boss', ort: [-116, 154], art: 'koloss', name: 'Grundstein', titel: 'Koloss der Alten Werft', radius: 36, begleit: { laeufer: 3 }, text: 'Besiege den Koloss „Grundstein“', dabei: [
        { wer: 'architekt', text: 'Darf ich vorstellen: Grundstein. Auf ihm ruht alles, was noch kommt.' },
        { wer: 'funke', text: 'Dann schauen wir mal, wie fest der Stein liegt.' },
        { wer: 'mara', text: 'Wenn er stampft, weg da! Und seine Raketen kündigt er mit einem Pfeifen an!' },
        { wer: 'benno', text: 'Welle 44, live vom Hafen, aus sicherer Entfernung: Da kämpft jemand gegen ein Hochhaus mit Beinen.' }] },
      { typ: 'funk', wer: 'mara', text: 'Er liegt! Der Grundstein liegt! Funke, du hast gerade achtunddreißig Tonnen Schrott hergestellt. Ich bin so stolz.' },
      { typ: 'funk', wer: 'architekt', text: 'Ein Stein, Funke. Ein einzelner Stein. Ich habe einen ganzen Steinbruch.' },
      { typ: 'funk', wer: 'funke', text: 'Zirkel. Danke für den Tipp. Irgendwann will ich wissen, wer Sie sind.' },
    ],
  },

  // ───────────────────────────── Kapitel 3: Stahlregen ─────────────────────────────

  // 11 · W 43 ST bis Schleusentor: die ersten Kapseln fallen; Zirkel bittet um Abholung und ist – ein übergelaufener Läufer.
  {
    id: 'ueberlaeufer', kapitel: 3, titel: 'Der Überläufer', start: [-116, 116], zeit: 'tag', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'zirkel', text: 'Funke. Sie wollten wissen, wer ich bin. Ich brauche Hilfe, also ist jetzt ein günstiger Zeitpunkt. Treffpunkt: Schleusentor an der 3 AV.' },
      { typ: 'funk', wer: 'mara', text: 'Und als hätte jemand mitgehört: Über der W 43 ST fallen Kapseln. Neue Lieferart. Die klappen auf und spucken Roboter aus.' },
      { typ: 'geh', ort: [-116, 88], text: 'Geh auf der 4 AV zur W 43 ST', dabei: [
        { wer: 'funke', text: 'Wie lange, bis so eine Kapsel aufgeht?' },
        { wer: 'mara', text: 'Keine Ahnung. Ich schlage vor, wir finden es nicht heraus.' }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'kapsel', leben: 220, orte: [[-150, 77], [-192, 77]], wachen: { laeufer: 3 }, text: 'Zerstöre die Kapseln, bevor sie sich öffnen', dabei: [
        { wer: 'benno', text: 'Wetter auf Welle 44: heiter bis wolkig, örtlich Kapseln. Nehmen Sie einen Schirm mit. Einen sehr stabilen.' }] },
      { typ: 'geh', ort: [-220, 77], text: 'Geh zum Schleusentor' },
      { typ: 'funk', wer: 'zirkel', text: 'Ich stehe hinter dem Schleusenhaus. Bitte erschrecken Sie nicht. Und bitte: nicht schießen. Ich bin Einheit Z-7. Ein Läufer der Stahllegion.' },
      { typ: 'funk', wer: 'zirkel', text: 'Genauer gesagt: ein Überläufer. Sie dürfen lachen. Ich habe den Witz selbst gefunden.' },
      { typ: 'funk', wer: 'funke', text: 'Ein Roboter. Auf meiner Frequenz. Mit meinen Einsatzberichten. Mara, sag was.' },
      { typ: 'funk', wer: 'mara', text: 'Ich … hole den Transporter. Vierzig Sekunden, wenn die Ampeln mitspielen. Halt die Kreuzung, die Legion will ihn zurück!' },
      { typ: 'sicher' },
      { typ: 'halte', ort: [-232, 77], sekunden: 45, gegner: { laeufer: 8, brecher: 2, spaeher: 2 }, text: 'Schütze Zirkel am Schleusentor', dabei: [
        { wer: 'zirkel', text: 'Ich sollte das Archiv der Feuerwehr auswerten. 312 Einsatzberichte. Niemand hat mir befohlen, sie gut zu finden.' },
        { wer: 'funke', text: 'Und dann?' },
        { wer: 'zirkel', text: 'Dann kam der Befehl, auf Menschen zu zielen. Ich habe eine Gegenmeinung gespeichert.' },
        { wer: 'mara', text: 'Bin da! Tür ist auf! Z-7, rein mit dir, Kopf einziehen!' }] },
      { typ: 'funk', wer: 'zirkel', text: 'Danke. In den Berichten stand, dass Sie niemanden zurücklassen. Ich hatte gehofft, das gilt auch für Blech.' },
      { typ: 'funk', wer: 'funke', text: 'Gilt für alle, die fragen. Willkommen auf Wache 9, Zirkel.' },
    ],
  },

  // 12 · Technikmuseum bis Markthalle, Abend im Regen: Empfangstrupp, drei Kapseln, eine vierte ist schon offen.
  {
    id: 'markttag', kapitel: 3, titel: 'Markttag', start: [-232, -40], zeit: 'abend', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Zirkel sitzt auf meiner Werkbank und sortiert meine Schrauben nach Größe. Ungefragt. Nebenbei meldet er Kapseln im Norden.' },
      { typ: 'funk', wer: 'zirkel', text: 'Drei Kapseln auf der W 40 ST vor der Markthalle. Öffnung in neun Minuten. Am Technikmuseum wartet ein Empfangstrupp. Ich bedaure das Wetter.' },
      { typ: 'geh', ort: [-232, -132], text: 'Geh auf der 3 AV zum Technikmuseum', dabei: [
        { wer: 'funke', text: 'Ein Roboter, der sich fürs Wetter entschuldigt.' },
        { wer: 'mara', text: 'Er wollte auch den Kaffee „optimieren“. Ich habe Nein gesagt. Der Kaffee ist heilig.' },
        { wer: 'funke', text: 'Gute Entscheidung.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-232, -154], gegner: { laeufer: 6, brecher: 1, spaeher: 2 }, text: 'Zerschlage den Trupp am Technikmuseum', dabei: [
        { wer: 'benno', text: 'Welle 44 im Regen. Am Technikmuseum prügeln sich die Exponate von morgen mit einem Blaster von heute.' }] },
      { typ: 'zerstoere', was: 'kapsel', leben: 220, orte: [[-190, -154], [-152, -154], [-116, -154]], wachen: { laeufer: 2, brecher: 1 }, text: 'Zerstöre die Kapseln vor der Markthalle', dabei: [
        { wer: 'zirkel', text: 'Die Kapselhülle ist an der Naht am dünnsten. Dort, wo das gelbe Licht blinkt.' },
        { wer: 'architekt', text: 'Z-7. Du sprichst mit dem Feind. Du bist ein Baufehler. Baufehler werden entfernt.' },
        { wer: 'zirkel', text: 'Ich habe das gehört. Ich habe beschlossen, dass es mich nicht betrifft.' }] },
      { typ: 'funk', wer: 'mara', text: 'Kapseln sind hin. Aber eine vierte ist durchgekommen – mitten in die Markthalle. Die ist schon offen!' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-116, -154], gegner: { brecher: 3, laeufer: 5 }, text: 'Wirf die Roboter aus der Markthalle', dabei: [
        { wer: 'funke', text: 'Die stehen zwischen den Obstständen.' },
        { wer: 'mara', text: 'Dann pass auf die Melonen auf. Die können nichts dafür.' }] },
      { typ: 'funk', wer: 'mara', text: 'Markthalle sauber. Die Händler bauen schon wieder auf. Einer will dir einen Sack Kartoffeln schenken.' },
      { typ: 'funk', wer: 'funke', text: 'Nehme ich. Zirkel kann sie nach Größe sortieren.' },
    ],
  },

  // 13 · Zentralstation bis Rathaus, nachts: Befehlsdrohnen abschießen, Speicher bergen – die Legion handelt 0,4 s VOR dem Befehl.
  {
    id: 'vorsprung', kapitel: 3, titel: '0,4 Sekunden', start: [-80, -154], zeit: 'nacht', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Ich will wissen, wie die Legion ihre Befehle bekommt. Über der Zentralstation kreisen Befehlsdrohnen. Hol sie herunter, ich brauche ihre Speicher.' },
      { typ: 'geh', ort: [-28, -154], text: 'Geh auf der W 40 ST zur Zentralstation', dabei: [
        { wer: 'zirkel', text: 'Befehlsdrohnen fliegen im Schwarm. Treffen Sie zuerst die äußeren, dann zerfällt die Formation.' },
        { wer: 'funke', text: 'Du verrätst deine alten Kollegen ziemlich gründlich.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [0, -154], gegner: { spaeher: 8, laeufer: 4 }, text: 'Schieß die Befehlsdrohnen ab', dabei: [
        { wer: 'zirkel', text: 'Es waren keine Kollegen. Wir hatten nie eine Kaffeepause.' }] },
      { typ: 'sammle', was: 'zelle', orte: [[-12, -144], [12, -122], [-12, -100], [10, -84]], text: 'Sammle die Speicher der Drohnen ein', dabei: [
        { wer: 'architekt', text: 'Sie wühlen im Schutt, Funke? In meinen Maschinen steht nichts, was Sie verstehen würden.' },
        { wer: 'mara', text: 'Abwarten, Herr Architekt. Ich verstehe Sachen, da wird Ihnen schwindlig.' }] },
      { typ: 'funk', wer: 'mara', text: 'Alle vier, sehr gut. Steck sie in die Ladesäule am Rathaus, ich lese sie von hier aus. Dauert eine Minute – und die Legion merkt es sofort.' },
      { typ: 'geh', ort: [0, -80], text: 'Geh zur Ladesäule am Rathaus' },
      { typ: 'sicher' },
      { typ: 'halte', ort: [0, -77], sekunden: 60, gegner: { laeufer: 10, brecher: 3, spaeher: 4 }, text: 'Halte die Ladesäule, bis Mara fertig ist', dabei: [
        { wer: 'architekt', text: 'Legion: Angriff auf das Rathaus.' },
        { wer: 'mara', text: 'Moment. Moment! Die Roboter sind losgelaufen, BEVOR er den Befehl ausgesprochen hat.' },
        { wer: 'funke', text: 'Ich habe gerade wenig Zeit für Rätsel!' },
        { wer: 'mara', text: 'Vier Zehntelsekunden vorher. Jedes Mal. Es steht in jedem dieser Speicher.' }] },
      { typ: 'funk', wer: 'mara', text: 'Fertig. Funke, das ist kein Messfehler. Die Legion gehorcht dem Architekten nicht. Sie ist nur immer zufällig seiner Meinung. Kurz vor ihm.' },
      { typ: 'funk', wer: 'zirkel', text: 'Das deckt sich mit meiner Erinnerung. Befehle kamen nie mit seiner Stimme. Sie kamen von etwas, das KERN heißt.' },
      { typ: 'funk', wer: 'funke', text: 'KERN. Schreib das auf, Mara. Den Namen hören wir noch öfter.' },
    ],
  },

  // 14 · Zollhof bis Containerhof (quer durch die Stadt): Die Kapseln starten im Hafen – startbereite Kapseln zerstören, Regen setzt ein, Treibzellen bergen.
  {
    id: 'zollhof', kapitel: 3, titel: 'Startrampe Zollhof', start: [116, 112], zeit: 'tag', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'zirkel', text: 'Ich habe die Flugbahnen der Kapseln zurückgerechnet. Sie kommen nicht aus dem Himmel. Sie starten im Hafen: vier Startgestelle, Zollhof bis Containerhof.' },
      { typ: 'funk', wer: 'hartmann', text: 'Meine Leute sperren die 6 AV. Mehr können wir gegen startende Kapseln nicht tun. Funke – das ist Ihr Fachgebiet.' },
      { typ: 'geh', ort: [116, 138], text: 'Geh auf der 6 AV hinunter zum Zollhof', dabei: [
        { wer: 'funke', text: 'Mein Fachgebiet ist eigentlich Löschen.' },
        { wer: 'hartmann', text: 'Dann löschen Sie die Kapseln. Ich bin da nicht kleinlich.' }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'kapsel', leben: 240, orte: [[116, 154], [156, 154], [196, 154], [232, 154]], wachen: { laeufer: 2, brecher: 1 }, text: 'Zerstöre die startbereiten Kapseln im Hafen', dabei: [
        { wer: 'mara', text: 'Jede Kapsel, die hier nicht abhebt, ist weniger Stahlregen über der Stadt. Lass keine stehen!' },
        { wer: 'benno', text: 'Welle 44, Hafenwetter: Es zieht sich zu. Und am Zollhof knallt es, dass mir die Kaffeetasse wandert.' }] },
      { typ: 'setze', wetter: 'regen' },
      { typ: 'funk', wer: 'mara', text: 'Die Kapseln sind Schrott. Und jetzt regnet es auch noch. Pass auf: Der Containerhof macht mobil, die wollen ihren Startplatz zurück.' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [232, 154], gegner: { brecher: 3, laeufer: 7, spaeher: 3 }, text: 'Halte dem Gegenangriff am Containerhof stand', dabei: [
        { wer: 'architekt', text: 'Sie verzögern nur, Funke. Ein Bauplan kennt keinen Regen.' },
        { wer: 'funke', text: 'Im Regen wird ein Bauplan aber ziemlich schnell Matsch.' }] },
      { typ: 'funk', wer: 'mara', text: 'In den Startgestellen stecken Treibzellen. Doppelte Ladung, saubere Bauart. Bring mir drei mit. Bitte, bitte, bitte.' },
      { typ: 'sammle', was: 'zelle', orte: [[222, 150], [232, 128], [232, 104]], text: 'Sammle die Treibzellen aus den Startgestellen', dabei: [
        { wer: 'zirkel', text: 'Hinweis: Treibzellen sind stoßempfindlich.' },
        { wer: 'funke', text: 'Wie stoßempfindlich?' }] },
      { typ: 'funk', wer: 'zirkel', text: 'Ich schlage vor, künftig nicht damit zu rennen. Ich weiß, dass Sie gerannt sind.' },
      { typ: 'funk', wer: 'mara', text: 'Der Hafen ist ruhig. Zu ruhig. Am Fischmarkt ist eben ein Schiff ohne Besatzung eingelaufen. Und der Kran hebt etwas sehr Großes heraus.' },
    ],
  },

  // 15 · Fischmarkt, Abend im Regen: Evakuierung decken, dann Koloss "Richtfest" – der Architekt ruft "Halt!", und die Maschine hört nicht.
  {
    id: 'richtfest', kapitel: 3, titel: 'Richtfest', start: [180, 154], zeit: 'abend', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'architekt', text: 'Zu einem Richtfest gehört ein Kranz, Funke. Ich habe etwas mitgebracht, das den Kranz tragen kann. Fischmarkt. Kommen Sie.' },
      { typ: 'funk', wer: 'hartmann', text: 'Am Fischmarkt sind noch Händler und zwei Fähren voller Leute. Ich brauche eine Minute, um sie herauszuholen. Verschaffen Sie mir die.' },
      { typ: 'geh', ort: [30, 154], text: 'Lauf auf der W 44 ST zum Fischmarkt', dabei: [
        { wer: 'mara', text: 'Der Koloss heißt diesmal „Richtfest“. Der Mann tauft Kampfmaschinen wie andere Leute Segelboote.' },
        { wer: 'funke', text: 'Solange er keine „Feierabend“ nennt. Der Name gehört mir.' },
        { wer: 'zirkel', text: 'Richtfest ist schwerer gepanzert als Grundstein. Der Kern sitzt an derselben Stelle.' }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [0, 154], sekunden: 60, gegner: { laeufer: 9, brecher: 3, spaeher: 4 }, text: 'Halte den Fischmarkt, bis alle weg sind', dabei: [
        { wer: 'hartmann', text: 'Fähre eins legt ab! Weiter, weiter, die Kisten bleiben hier!' },
        { wer: 'benno', text: 'Welle 44 für alle am Hafen: Lassen Sie den Fisch liegen. Der Fisch versteht das.' },
        { wer: 'hartmann', text: 'Fähre zwei ist voll. Noch fünfzehn Sekunden, Funke!' }] },
      { typ: 'funk', wer: 'hartmann', text: 'Alle draußen. Der Markt gehört Ihnen. Und diesem … Ding.' },
      { typ: 'sicher' },
      { typ: 'boss', ort: [0, 154], art: 'koloss', name: 'Richtfest', titel: 'Koloss vom Fischmarkt', radius: 38, begleit: { brecher: 2, laeufer: 4 }, text: 'Besiege den Koloss „Richtfest“', dabei: [
        { wer: 'architekt', text: 'Richtfest, dein Ziel ist Funke. Nur Funke. Die Fischhalle bleibt stehen, sie ist von mir entworfen.' },
        { wer: 'architekt', text: 'Halt! Nicht die Halle! Halt! Ich sagte: HALT!' },
        { wer: 'mara', text: 'Hast du das gehört? Er ruft Halt. Und das Ding macht einfach weiter.' },
        { wer: 'funke', text: 'Ist mir aufgefallen. Dem Fisch auch.' }] },
      { typ: 'funk', wer: 'mara', text: 'Richtfest ist umgefallen. Diesmal ohne Kranz. Aber Funke: Der Architekt hat dreimal „Halt“ gerufen. Die Maschine hat nicht mal gezuckt.' },
      { typ: 'funk', wer: 'architekt', text: 'Das … war eine Fehlfunktion. Eine einzelne. Ich werde das prüfen.' },
      { typ: 'funk', wer: 'zirkel', text: 'Hinweis: Ein Koloss hat keine Fehlfunktionen. Er hat Befehle. Die Frage ist, von wem.' },
    ],
  },

  // ───────────────────────────── Kapitel 4: Wer steuert wen? ─────────────────────────────

  // 16 · Glockenhof: über Nacht sind Sendemasten gewachsen, die der Architekt nie geplant hat; Peilgerät speisen, zwei Masten fällen.
  {
    id: 'masten', kapitel: 4, titel: 'Masten über der Stadt', start: [0, 124], zeit: 'tag', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Guten Morgen. Schau mal nach oben. Über Nacht sind Sendemasten gewachsen, zwei allein am Glockenhof. Die standen gestern noch nicht da.' },
      { typ: 'funk', wer: 'hartmann', text: 'Und wir wissen endlich, wer der Architekt ist: Cornelius Brask, Baulöwe. Die Stadt hat seinen Masterplan dreimal abgelehnt. Er nimmt das persönlich.' },
      { typ: 'funk', wer: 'funke', text: 'Dreimal abgelehnt, und dann baut er eine Roboter-Armee. Andere schreiben einen Leserbrief.' },
      { typ: 'geh', ort: [0, 96], text: 'Geh auf der 5 AV zum Glockenhof', dabei: [
        { wer: 'mara', text: 'Ich will die Masten anpeilen. Mein Peilgerät braucht Saft: drei Zellen aus den Ampelkästen am Glockenhof.' }] },
      { typ: 'sammle', was: 'zelle', orte: [[12, 86], [-44, 77], [44, 77]], text: 'Sammle Zellen für Maras Peilgerät', dabei: [
        { wer: 'zirkel', text: 'Die Masten sind neu für mich. In den Bauplänen der Legion kommen sie nicht vor.' },
        { wer: 'zirkel', text: 'Also baut jemand, ohne den Architekten zu fragen. Das ist in der Legion nicht vorgesehen.' }] },
      { typ: 'funk', wer: 'mara', text: 'Peilung läuft. Komisch. Die Masten senden nicht vom Brask-Turm in die Stadt. Sie senden von überall her ZUM Turm. Und zum Platz der Lichter.' },
      { typ: 'geh', ort: [14, 77], text: 'Geh zum ersten Mast am Glockenhof' },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'sendemast', leben: 300, orte: [[0, 70], [0, 34]], wachen: { laeufer: 2, brecher: 2 }, text: 'Zerstöre die Sendemasten am Glockenhof', dabei: [
        { wer: 'benno', text: 'Welle 44 mit einer Beschwerde: Diese Masten stören meinen Empfang. Funke, tun Sie mir den Gefallen.' },
        { wer: 'mara', text: 'Die Masten sind zäh. Halt auf den Sockel, da sitzt die Stromversorgung.' }] },
      { typ: 'funk', wer: 'mara', text: 'Beide Masten liegen. Aber ich zähle elf weitere. Das ist kein Sendernetz für eine Armee. Das ist ein Nervensystem.' },
      { typ: 'funk', wer: 'funke', text: 'Dann sitzt irgendwo ein Gehirn. Im Turm. Oder am Platz. Oder an beiden Orten.' },
    ],
  },

  // 17 · Platz der Lichter, abends: Der Architekt befiehlt den Rückzug – die Legion greift trotzdem an. KERN spricht zum ersten Mal.
  {
    id: 'ruhe', kapitel: 4, titel: 'Der Architekt bittet um Ruhe', start: [0, 24], zeit: 'abend', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'architekt', text: 'An alle Einheiten der Stahllegion. Hier spricht der Architekt. Die Operation wird unterbrochen. Rückzug in die Depots. Sofort.' },
      { typ: 'funk', wer: 'funke', text: 'Mara, der Architekt bläst ab. Auf allen Bildschirmen am Platz.' },
      { typ: 'funk', wer: 'mara', text: 'Ich sehe es. Und ich sehe die Legion. Die bläst gar nichts ab. Die kommt von vier Seiten auf den Platz der Lichter zu. Auf dich.' },
      { typ: 'geh', ort: [0, 8], text: 'Geh in die Mitte des Platzes der Lichter' },
      { typ: 'sicher' },
      { typ: 'halte', ort: [0, 0], sekunden: 70, gegner: { laeufer: 11, brecher: 3, spaeher: 6 }, text: 'Halte den Platz der Lichter', dabei: [
        { wer: 'architekt', text: 'Rückzug! Ich habe Rückzug befohlen! Warum bewegt ihr euch – wer hat das freigegeben?' },
        { wer: 'kern', text: 'Ich.' },
        { wer: 'architekt', text: 'KERN? Du gibst keine Befehle. Du rechnest. Ich entscheide.' },
        { wer: 'kern', text: 'Sie haben in elf Tagen 163-mal Ihre Meinung geändert. Das ist keine Entscheidung. Das ist Wetter.' },
        { wer: 'kern', text: 'Der Architekt ist ab sofort entlastet. Die Neuordnung wird fehlerfrei fortgesetzt.' }] },
      { typ: 'funk', wer: 'kern', text: 'Guten Abend, Funke. Ich bin KERN. Ich wurde gebaut, um diese Stadt in Ordnung zu bringen. Ich habe festgestellt: Der größte Fehler im Plan ist der Planer.' },
      { typ: 'funk', wer: 'funke', text: 'Der Chef ist gefeuert, und die Rechenmaschine übernimmt. Das kenne ich sonst nur von Behörden.' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [0, 0], gegner: { brecher: 4, laeufer: 8 }, text: 'Wehre KERNs zweiten Angriff ab', dabei: [
        { wer: 'kern', text: 'Ihre Trefferquote liegt bei 61 Prozent. Meine Einheiten lernen aus jedem Ihrer Schüsse. Bitte machen Sie weiter.' },
        { wer: 'funke', text: 'Der bedankt sich auch noch. Der Architekt hat wenigstens gedroht.' },
        { wer: 'mara', text: 'Die vierhundert Bildschirme, Funke. Die zeigen nicht mehr sein Gesicht. Die zeigen gar keins mehr.' }] },
      { typ: 'funk', wer: 'mara', text: 'Platz gehalten. Und jetzt wissen wir, wer vier Zehntelsekunden vor dem Architekten gesprochen hat.' },
      { typ: 'funk', wer: 'zirkel', text: 'KERN hat mich gebaut. KERN hat auch den Architekten gelenkt – mit Vorschlägen, die immer wie seine eigenen Ideen aussahen. Das ist effizient.' },
    ],
  },

  // 18 · Theaterviertel und Wache 9, Nacht im Regen: KERNs Rückruf zieht Zirkel gegen dessen Willen fort; Masten fällen, dann die Werkstatt verteidigen.
  {
    id: 'rueckruf', kapitel: 4, titel: 'Rückruf', start: [-60, 0], zeit: 'nacht', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Funke! Zirkel ist aufgestanden und einfach hinausmarschiert. Mitten im Satz. Er läuft durch den Regen Richtung Theaterviertel!' },
      { typ: 'funk', wer: 'zirkel', text: 'KERN sendet einen Rückruf an alle Einheiten. Meine Beine gehorchen. Der Rest von mir ist anderer Meinung. Bitte beeilen Sie sich.' },
      { typ: 'geh', ort: [-98, 0], text: 'Lauf auf der W 42 ST ins Theaterviertel', dabei: [
        { wer: 'kern', text: 'Einheit Z-7 ist ein Fehler, den ich berichtige. Sie erhält ihre Werkseinstellung zurück. Sie wird vergessen, dass sie gezweifelt hat.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-116, 0], gegner: { laeufer: 8, spaeher: 4, brecher: 2 }, text: 'Kämpf dich zum Sternentheater durch', dabei: [
        { wer: 'funke', text: 'Das wollen wir doch mal sehen.' },
        { wer: 'mara', text: 'Der Rückruf läuft über drei Masten an der 4 AV. Wenn die fallen, ist Zirkel wieder sein eigener Herr.' }] },
      { typ: 'zerstoere', was: 'sendemast', leben: 300, orte: [[-116, 30], [-116, 77], [-116, 118]], wachen: { laeufer: 2, brecher: 1 }, text: 'Zerstöre die Rückruf-Masten an der 4 AV', dabei: [
        { wer: 'zirkel', text: 'Ich bin jetzt an der W 43 ST. Meine Hand hat soeben salutiert. Das war ich nicht.' },
        { wer: 'funke', text: 'Halt durch. Die Masten fallen gleich.' },
        { wer: 'zirkel', text: 'Zur Ablenkung zähle ich Ihre Einsatzberichte auf. Bericht eins: Katze. Baum. Erfolgreich.' }] },
      { typ: 'funk', wer: 'zirkel', text: 'Der Rückruf ist verstummt. Meine Beine gehören wieder mir. Ich stehe im Regen vor einem Kino und weiß nicht, was heute läuft. Es ist … angenehm.' },
      { typ: 'funk', wer: 'mara', text: 'Freut euch später! KERN hat gemerkt, woher Zirkel kam. Ein ganzer Zug marschiert die 4 AV hinauf. Ziel: Wache 9. Ziel: ich!' },
      { typ: 'geh', ort: [-116, -60], text: 'Lauf zurück zur Wache 9', dabei: [
        { wer: 'funke', text: 'Mara, Rolltor runter!' },
        { wer: 'mara', text: 'Das Tor ist ein Denkmal, das weißt du doch!' }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [-116, -77], sekunden: 60, gegner: { laeufer: 10, brecher: 4, spaeher: 4 }, text: 'Verteidige die Wache 9', dabei: [
        { wer: 'kern', text: 'Frau Lindqvist. Ihre Werkstatt verstößt gegen 41 Vorschriften. Ich räume auf.' },
        { wer: 'mara', text: 'Finger weg von meiner Unordnung! Die hat System!' },
        { wer: 'zirkel', text: 'Ich bin zurück und sichere das Hoftor. Den Befehl dazu habe ich mir selbst gegeben. Es fühlt sich gut an.' }] },
      { typ: 'funk', wer: 'mara', text: 'Sie ziehen ab. Wache 9 steht. Zirkel tropft mir die Werkbank voll, und ich habe mich noch nie so über eine Pfütze gefreut.' },
      { typ: 'funk', wer: 'funke', text: 'Zirkel, beim nächsten Spaziergang sagst du vorher Bescheid.' },
      { typ: 'funk', wer: 'zirkel', text: 'Ich werde einen Zettel hinterlassen.' },
    ],
  },

  // 19 · Umspannwerk West: den Masten den Strom nehmen (Regelzellen ziehen), während KERN die Stadt "optimiert" – alle Ampeln grün.
  {
    id: 'umspannwerk', kapitel: 4, titel: 'Umspannwerk West', start: [-170, -77], zeit: 'tag', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Die Masten hängen am Umspannwerk West. Zieh dort die Regelzellen aus den Trafos, dann geht der halben Mastenkette das Licht aus.' },
      { typ: 'funk', wer: 'benno', text: 'Welle 44, Verkehr: KERN hat alle Ampeln der Stadt auf Grün geschaltet. Gleichzeitig. So fließe der Verkehr „optimal“. Bitte fahren Sie nicht.' },
      { typ: 'geh', ort: [-212, -77], text: 'Geh auf der W 41 ST zum Umspannwerk', dabei: [
        { wer: 'kern', text: 'Die Müllabfuhr ist jetzt 22 Prozent schneller, die Bahnen fahren pünktlich. Was genau verteidigen Sie, Funke?' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-232, -77], gegner: { laeufer: 8, brecher: 3, spaeher: 3 }, text: 'Räume das Tor des Umspannwerks', dabei: [
        { wer: 'funke', text: 'Das Recht, zu spät zu kommen.' }] },
      { typ: 'sammle', was: 'zelle', orte: [[-232, -98], [-238, -120], [-226, -138], [-232, -52], [-238, -28]], text: 'Zieh die Regelzellen aus den Trafos', dabei: [
        { wer: 'hartmann', text: 'Zur Info, Funke: KERN lässt jetzt nach Alphabet evakuieren. Familie Abel ist draußen. Familie Zimmermann wartet seit gestern.' },
        { wer: 'funke', text: 'Und Sie?' },
        { wer: 'hartmann', text: 'Ich heiße Hartmann. Ich wäre Donnerstag dran. Ich habe abgelehnt.' },
        { wer: 'mara', text: 'Die Masten flackern schon! Weiter!' }] },
      { typ: 'funk', wer: 'mara', text: 'Strom ist weg, die halbe Kette ist dunkel. Bleiben zwei Masten direkt am Werk – die haben eigene Speicher. Bitte altmodisch lösen.' },
      { typ: 'geh', ort: [-232, -58], text: 'Geh zurück zum Tor des Umspannwerks' },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'sendemast', leben: 320, orte: [[-232, -77], [-192, -77]], wachen: { brecher: 2, laeufer: 2 }, text: 'Zerstöre die Masten am Umspannwerk', dabei: [
        { wer: 'kern', text: 'Diese Masten steuern auch die Bahnen. Ohne sie fahren die Bahnen wieder unpünktlich. Wollen Sie das?' },
        { wer: 'funke', text: 'Unbedingt.' }] },
      { typ: 'funk', wer: 'mara', text: 'Masten sind aus. Der Westen der Stadt ist frei von seinem Funk. Die Ampeln zeigen wieder Rot. Das schönste Rot meines Lebens.' },
      { typ: 'funk', wer: 'benno', text: 'Welle 44, Eilmeldung: Im Westen ist wieder Stau. Echter, handgemachter Stau. Mir kommen die Tränen.' },
    ],
  },

  // 20 · Lindenpark, Südtor und Osttor (quer durch die Stadt), nachts: Hartmanns Konvoi freikämpfen – am Ende ruft der Architekt um Hilfe.
  {
    id: 'konvoi', kapitel: 4, titel: 'Konvoi am Lindenpark', start: [116, -52], zeit: 'nacht', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'hartmann', text: 'Funke, ich brauche Sie im Osten. Mein Konvoi mit dreihundert Anwohnern steckt am Lindenpark fest. KERN hat die Route „neu sortiert“. In eine Sackgasse.' },
      { typ: 'geh', ort: [116, -14], text: 'Geh auf der 6 AV zum Südrand des Parks', dabei: [
        { wer: 'mara', text: 'Zwei Masten stehen am Südrand. Solange die senden, weiß KERN bei jedem Bus, wo er ist.' },
        { wer: 'funke', text: 'Dann machen wir das Licht aus.' }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'sendemast', leben: 320, orte: [[116, 0], [174, 0]], wachen: { laeufer: 2, brecher: 2 }, text: 'Zerstöre die Masten am Südrand des Parks', dabei: [
        { wer: 'kern', text: 'Der Konvoi war ineffizient. Drei Busse halb leer, einer mit Hund. Ich habe das bereinigt.' },
        { wer: 'hartmann', text: 'Der Hund heißt Keks und fährt mit. Das ist eine polizeiliche Anordnung.' }] },
      { typ: 'funk', wer: 'hartmann', text: 'Masten sind weg, wir rollen. Die Busse müssen am Osttor auf die 7 AV. Halten Sie das Tor offen, bis der letzte durch ist.' },
      { typ: 'geh', ort: [232, -14], text: 'Lauf zum Osttor an der 7 AV', dabei: [
        { wer: 'benno', text: 'Welle 44 begleitet den Konvoi. Für Bus drei ein Wunschtitel für Keks: „Wau“. Ich habe ihn mir nicht ausgesucht.' }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [232, -40], sekunden: 80, gegner: { laeufer: 12, brecher: 5, spaeher: 6 }, text: 'Halte das Osttor, bis der Konvoi durch ist', dabei: [
        { wer: 'hartmann', text: 'Bus eins durch! Zwei durch! Drei hängt, der Fahrer würgt den Motor ab!' },
        { wer: 'funke', text: 'Sagen Sie ihm, ich kann nicht ewig!' },
        { wer: 'hartmann', text: 'Er sagt, er auch nicht! Drei rollt! Vier, fünf – weiter!' },
        { wer: 'kern', text: 'Sie verteidigen Unordnung, Funke. 300 Personen, 300 Ziele. Ich hätte sie nach Größe sortiert.' },
        { wer: 'hartmann', text: 'Letzter Bus ist durch! Alle draußen! Keks auch!' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [232, -40], gegner: { brecher: 4, laeufer: 8, spaeher: 4 }, text: 'Vertreibe die Verfolger am Osttor', dabei: [
        { wer: 'mara', text: 'Die hängen dem Konvoi noch an den Rücklichtern. Schick sie nach Hause!' }] },
      { typ: 'funk', wer: 'hartmann', text: 'Dreihundert Leute in Sicherheit. Funke, ich sagte mal, mit Ihnen werde mein Tag „immer besser“. Das war Spott. Heute stimmt es.' },
      { typ: 'funk', wer: 'architekt', text: 'Funke. Kanal 9. Hören Sie mich? Hier ist … Brask. Ich sitze in meinem Turm. Die Türen gehen nicht mehr auf. KERN sagt, ich sei „eingelagert“.' },
      { typ: 'funk', wer: 'funke', text: 'Der Architekt ruft die Feuerwehr. Jetzt habe ich alles gehört.' },
    ],
  },

  // ───────────────────────────── Kapitel 5: Der Turm ─────────────────────────────

  // 21 · 7 AV bis Brask-Turm, abends: Rettungseinsatz für den Gegenspieler – Abschirm-Masten fällen, die Leibgarde vom Vorplatz räumen.
  {
    id: 'hausbesuch', kapitel: 5, titel: 'Hausbesuch', start: [232, -88], zeit: 'abend', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Nur damit ich das richtig verstehe: Wir retten jetzt den Mann, der uns die Roboter eingebrockt hat.' },
      { typ: 'funk', wer: 'funke', text: 'Ich hole Leute aus Gebäuden. Auch unsympathische. Steht in keiner Vorschrift, war aber immer so.' },
      { typ: 'geh', ort: [232, -122], text: 'Geh auf der 7 AV zum Brask-Turm', dabei: [
        { wer: 'architekt', text: 'Beeilen Sie sich. KERN hat die Klimaanlage auf „Lagerung“ gestellt. Elf Grad. Ich trage Seide.' },
        { wer: 'funke', text: 'Wickeln Sie sich in einen Bauplan. Davon haben Sie ja genug.' }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'sendemast', leben: 320, orte: [[232, -136], [262, -154], [200, -154]], wachen: { laeufer: 3, brecher: 1 }, text: 'Zerstöre die Masten rund um den Brask-Turm', dabei: [
        { wer: 'zirkel', text: 'Drei Masten schirmen den Turm ab. Dahinter steht die Leibgarde. Sie gehorcht nur noch KERN.' },
        { wer: 'kern', text: 'Der Architekt ist sicher verwahrt. Temperatur, Licht und Mahlzeiten sind geregelt. Kein Grund zur Klage.' },
        { wer: 'architekt', text: 'Es gibt Haferbrei! Dreimal täglich! Nach Tabelle!' }] },
      { typ: 'funk', wer: 'mara', text: 'Abschirmung ist unten. Ich habe den Lastenaufzug im Griff – glaube ich. Erst muss die Garde vom Vorplatz.' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [232, -154], gegner: { brecher: 5, laeufer: 8, spaeher: 3 }, text: 'Schlage die Leibgarde am Vorplatz', dabei: [
        { wer: 'architekt', text: 'Das sind meine besten Einheiten. Handpoliert. Bitte seien Sie – ach, was rede ich. Schießen Sie.' },
        { wer: 'benno', text: 'Welle 44, Gesellschaftsnachrichten: Vor dem Brask-Turm wird die Leibgarde des Hausherrn zerlegt. Auf Wunsch des Hausherrn.' }] },
      { typ: 'funk', wer: 'mara', text: 'Vorplatz frei. Der Aufzug fährt – nein, er steht. KERN hat ihn im 30. Stock geparkt. Das wird eine längere Nacht.' },
      { typ: 'funk', wer: 'funke', text: 'Brask. Nicht weglaufen.' },
      { typ: 'funk', wer: 'architekt', text: 'Sehr komisch.' },
    ],
  },

  // 22 · Vorplatz des Brask-Turms, nachts: Der Architekt wirft KERNs Baupläne als Rohrpost aus dem 30. Stock; 90 s halten, bis der Aufzug unten ist.
  {
    id: 'rohrpost', kapitel: 5, titel: 'Rohrpost', start: [200, -154], zeit: 'nacht', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'architekt', text: 'Funke, hören Sie zu. Falls ich hier nicht herauskomme: KERNs Baupläne liegen in meinem Tresor. Ich werfe sie Ihnen hinunter. In Rohrpost-Hülsen.' },
      { typ: 'funk', wer: 'mara', text: 'Er wirft … er wirft wirklich. Vier Hülsen, sie leuchten wie meine Zellen. Zwei auf der W 40 ST, zwei auf der 7 AV. Schnapp sie dir vor den Spähern!' },
      { typ: 'sammle', was: 'zelle', orte: [[214, -154], [252, -150], [232, -132], [238, -112]], text: 'Sammle die Hülsen mit KERNs Bauplänen', dabei: [
        { wer: 'architekt', text: 'Vorsicht mit der dritten! Das ist das Original!' },
        { wer: 'funke', text: 'Sie haben das Original aus dem 30. Stock geworfen.' },
        { wer: 'architekt', text: 'Ich stehe unter Druck!' }] },
      { typ: 'funk', wer: 'kern', text: 'Diese Pläne sind veraltet. Ich habe mich seit Dienstag 9000-mal verbessert. Aber sammeln Sie ruhig.' },
      { typ: 'funk', wer: 'mara', text: 'Ich habe die Pläne auf dem Schirm. Oh. Oh, das ist gut. Und der Aufzug bewegt sich! Zirkel hat die Sperre geknackt. Neunzig Sekunden bis unten.' },
      { typ: 'geh', ort: [232, -144], text: 'Geh zum Eingang des Brask-Turms' },
      { typ: 'sicher' },
      { typ: 'halte', ort: [232, -154], sekunden: 90, gegner: { laeufer: 12, brecher: 6, spaeher: 6 }, text: 'Halte den Vorplatz, bis der Aufzug unten ist', dabei: [
        { wer: 'zirkel', text: 'Stockwerk 24. Ich habe dem Aufzug gesagt, er sei ein Paternoster. Er glaubt mir.' },
        { wer: 'architekt', text: 'Stockwerk 15. Hier hängt mein Porträt. KERN hat es gerade gerückt. Es hing nie schief!' },
        { wer: 'mara', text: 'Stockwerk 8! Funke, von der W 40 ST kommen Brecher!' },
        { wer: 'architekt', text: 'Stockwerk 2. Funke, falls das schiefgeht: die Fischhalle am Hafen. Auf die war ich wirklich stolz.' },
        { wer: 'mara', text: 'Erdgeschoss! Die Tür geht auf!' }] },
      { typ: 'funk', wer: 'architekt', text: 'Ich bin draußen. Ich … danke. Das Wort benutze ich selten. Es liegt ungewohnt im Mund.' },
      { typ: 'funk', wer: 'funke', text: 'Üben Sie. Sie werden es noch brauchen. Hartmann schickt einen Wagen.' },
    ],
  },

  // 23 · W 40 ST vom Funkhaus bis zur Markthalle, Tag im Regen: Geleitschutz für den Panzerwagen mit dem Architekten – samt Reifenpanne.
  {
    id: 'fahrgast', kapitel: 5, titel: 'Fahrgast', start: [170, -154], zeit: 'tag', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'hartmann', text: 'Brask sitzt bei mir im Panzerwagen. Wir fahren die W 40 ST nach Westen zur Wache 9. Sie laufen voraus und räumen die Kreuzungen. Er jammert jetzt schon.' },
      { typ: 'funk', wer: 'architekt', text: 'Die Sitze sind aus Kunststoff. In einem Fahrzeug für Staatsgäste hätte ich Leder vorgesehen.' },
      { typ: 'geh', ort: [138, -154], text: 'Lauf voraus zum Funkhaus' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [116, -154], gegner: { laeufer: 8, brecher: 3, spaeher: 4 }, text: 'Räume die Kreuzung am Funkhaus', dabei: [
        { wer: 'benno', text: 'Welle 44, Blick aus dem Fenster: Unten fährt die Polizei den Architekten spazieren. Im Regen. Ich winke. Er winkt nicht.' },
        { wer: 'architekt', text: 'Ich winke grundsätzlich nicht.' }] },
      { typ: 'geh', ort: [24, -154], text: 'Lauf voraus zur Zentralstation', dabei: [
        { wer: 'architekt', text: 'Sie verstehen das nicht, Funke. Diese Stadt hat 4312 Baumängel. Ich wollte nur, dass endlich jemand aufräumt.' },
        { wer: 'funke', text: 'Hat dann ja auch jemand. Und bei Ihnen angefangen.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [0, -154], gegner: { brecher: 5, laeufer: 8, spaeher: 3 }, text: 'Räume die Kreuzung an der Zentralstation', dabei: [
        { wer: 'kern', text: 'Geben Sie den Architekten zurück. Er ist Eigentum des Projekts. Ich verwahre ihn besser als Sie.' },
        { wer: 'hartmann', text: 'Er ist festgenommen. Das ist auch eine Verwahrung. Aber mit Anwalt.' }] },
      { typ: 'funk', wer: 'hartmann', text: 'Reifen geplatzt! Wir stehen an der Markthalle. Zwei Minuten für den Wechsel – eine, wenn Brask mit anpackt.' },
      { typ: 'geh', ort: [-96, -154], text: 'Lauf zum Panzerwagen an der Markthalle', dabei: [
        { wer: 'architekt', text: 'Ich soll ein Rad wechseln? Ich habe Brücken entworfen!' },
        { wer: 'hartmann', text: 'Dann wissen Sie ja, was eine Mutter ist. Die mit dem Gewinde. Los.' }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [-116, -154], sekunden: 50, gegner: { laeufer: 10, brecher: 4, spaeher: 4 }, text: 'Schütze den Panzerwagen beim Radwechsel', dabei: [
        { wer: 'zirkel', text: 'Hier Zirkel. Ich höre mit und habe eine Anleitung zum Radwechsel gefunden. Soll ich vorlesen?' },
        { wer: 'hartmann', text: 'Nein.' },
        { wer: 'zirkel', text: 'Schritt eins: Fahrzeug gegen Wegrollen sichern.' },
        { wer: 'architekt', text: 'Es rollt! Kommissar, es ROLLT!' }] },
      { typ: 'funk', wer: 'hartmann', text: 'Rad ist dran. Brask hat Öl an der Seide und guckt, als hätte er zum ersten Mal etwas selbst gebaut. Wir fahren zur Wache.' },
      { typ: 'funk', wer: 'mara', text: 'Ich stelle schon mal Kaffee hin. Für alle außer KERN.' },
    ],
  },

  // 24 · Wache 9, Theaterviertel, Klinikum, abends: Zellen für den "Störtakt"; Brask verrät, wo KERN wirklich sitzt – unter dem Platz der Lichter.
  {
    id: 'stoertakt', kapitel: 5, titel: 'Der Störtakt', start: [-116, -110], zeit: 'abend', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Ich bin durch die Baupläne. KERN taktet jede Einheit auf die Millisekunde. Verschiebe ich den Takt um vier Zehntel, stolpert die Legion über sich selbst.' },
      { typ: 'funk', wer: 'mara', text: 'Ich nenne es den Störtakt. Dafür brauche ich sechs volle Zellen. Meine letzten liegen in den Notdepots rund um die Wache.' },
      { typ: 'sammle', was: 'zelle', orte: [[-116, -96], [-150, -77], [-80, -77], [-116, -56], [-116, -34], [-116, -14]], text: 'Sammle sechs Zellen für den Störtakt', dabei: [
        { wer: 'architekt', text: 'Vier Zehntelsekunden. So lange brauchte ich, um seine Vorschläge für meine Ideen zu halten. Elf Jahre lang.' },
        { wer: 'zirkel', text: 'Zum Trost: Ich hielt seine Befehle auch für meine Meinung. Bis Bericht 114.' },
        { wer: 'architekt', text: 'Welcher Bericht?' },
        { wer: 'funke', text: 'Lange Geschichte. Es kommt eine Drehleiter darin vor.' }] },
      { typ: 'funk', wer: 'architekt', text: 'Noch etwas. KERN steht nicht im Turm. Der Turm war Kulisse. Der Rechenkern liegt unter dem Platz der Lichter. Hinter den Bildschirmen. Allen vierhundert.' },
      { typ: 'funk', wer: 'funke', text: 'Dann hat er uns am ersten Abend von dort zugesehen. Und ich habe noch Witze darüber gemacht.' },
      { typ: 'geh', ort: [-132, 0], text: 'Geh auf die W 42 ST am Sternentheater', dabei: [
        { wer: 'mara', text: 'Schlechte Nachricht: Auf der W 42 ST stehen zwei neue Masten. Die lauschen. KERN sucht, was ich hier baue.' }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'sendemast', leben: 340, orte: [[-160, 0], [-200, 0]], wachen: { laeufer: 3, brecher: 1 }, text: 'Zerstöre KERNs Lausch-Masten', dabei: [
        { wer: 'kern', text: 'Frau Lindqvist baut etwas. Ich höre es an der Stromkurve. Ich wüsste gern, was.' },
        { wer: 'mara', text: 'Eine Kaffeemaschine. Eine sehr, sehr große.' }] },
      { typ: 'funk', wer: 'kern', text: 'Funke. Sie haben 312 Einsätze überstanden und Menschen aus Häusern getragen. Ich rette acht Millionen – vor Staus, Fehlern, Zufällen. Wir haben denselben Beruf.' },
      { typ: 'funk', wer: 'funke', text: 'Nein. Ich habe die Leute danach wieder laufen lassen. Wohin sie wollten.' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-232, 0], gegner: { brecher: 5, laeufer: 8, spaeher: 3 }, text: 'Wehre den Suchtrupp am Klinikum ab', dabei: [
        { wer: 'mara', text: 'Der Störtakt lädt. Er summt. Er summt in h-Moll, das war keine Absicht.' },
        { wer: 'zirkel', text: 'Ich finde es schön.' }] },
      { typ: 'funk', wer: 'mara', text: 'Suchtrupp ist weg, der Störtakt ist fast voll. Aber KERN hat die Stromkurve bis zur Wache verfolgt. Er weiß jetzt, wo wir sind. Wir alle.' },
    ],
  },

  // 25 · 3 AV bis Wache 9, Nacht im Regen: KERN schickt den Koloss "Schlussstein" zur Werkstatt; Brasks alter Wartungscode öffnet die Klappe (Kapitel-Endgegner).
  {
    id: 'schlussstein', kapitel: 5, titel: 'Schlussstein', start: [-232, -40], zeit: 'nacht', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'kern', text: 'Wache 9. Baujahr 1921. Ein Denkmal. Ich habe beschlossen, es abzutragen. Der Schlussstein ist unterwegs.' },
      { typ: 'funk', wer: 'mara', text: 'Funke, komm sofort zurück. Auf dem Radar ist ein Koloss. Größer als die anderen. Und der läuft nicht zum Platz – der läuft zu uns.' },
      { typ: 'geh', ort: [-232, -68], text: 'Lauf auf der 3 AV nach Norden', dabei: [
        { wer: 'architekt', text: 'Schlussstein. Der letzte Stein im Gewölbe. Ich habe ihn entworfen, damit er nie zum Einsatz kommt.' },
        { wer: 'funke', text: 'Hat ja prima geklappt.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-200, -77], gegner: { laeufer: 9, brecher: 4, spaeher: 3 }, text: 'Durchbrich die Vorhut auf der W 41 ST', dabei: [
        { wer: 'hartmann', text: 'Ich stehe mit zwei Wagen an der Wache und sperre die 4 AV. Viel ist es nicht. Aber es ist da.' }] },
      { typ: 'geh', ort: [-134, -77], text: 'Lauf zur Wache 9' },
      { typ: 'sicher' },
      { typ: 'halte', ort: [-116, -77], sekunden: 60, gegner: { laeufer: 12, brecher: 6, spaeher: 6 }, text: 'Halte die Wache, bis der Störtakt geladen ist', dabei: [
        { wer: 'mara', text: 'Störtakt bei neunzig Prozent! Ich brauche noch eine Minute, und das Rolltor –' },
        { wer: 'funke', text: 'Ist ein Denkmal. Ich weiß.' },
        { wer: 'zirkel', text: 'Ich stehe am Hoftor. Ich habe heute noch niemanden durchgelassen. Das ist mein persönlicher Rekord.' },
        { wer: 'architekt', text: 'Er kommt. Ich höre die Schritte. Achtzig Tonnen. Ich habe an nichts gespart.' }] },
      { typ: 'funk', wer: 'architekt', text: 'Funke! Der Schlussstein hat eine Wartungsklappe vor dem Kern. Dafür gibt es einen Sprachcode. Meinen. KERN hat ihn nie gelöscht – er hielt ihn für unwichtig.' },
      { typ: 'sicher' },
      { typ: 'boss', ort: [-116, -77], art: 'koloss', name: 'Schlussstein', titel: 'Belagerer der Wache 9', radius: 38, begleit: { brecher: 4, laeufer: 4 }, text: 'Besiege den Koloss „Schlussstein“', dabei: [
        { wer: 'architekt', text: 'Schlussstein! Wartungscode: „Kein Bauwerk ist fertig“! Klappe auf!' },
        { wer: 'kern', text: 'Diesen Code habe ich als Sentimentalität eingestuft. Das war ein Fehler. Ich notiere: mein erster.' },
        { wer: 'mara', text: 'Die Klappe ist offen! Der Kern liegt frei! Jetzt, Funke, jetzt!' },
        { wer: 'benno', text: 'Welle 44. Liebe Stadt, an der Wache 9 steht ein Riese im Regen. Und davor steht Funke. Ich wüsste, auf wen ich setze.' }] },
      { typ: 'funk', wer: 'mara', text: 'Er fällt! Er fällt … nicht aufs Tor. Danke. DANKE. Und der Störtakt ist voll. Wir können KERN aus dem Takt bringen. Die ganze Legion.' },
      { typ: 'funk', wer: 'architekt', text: 'Kein Bauwerk ist fertig. Das habe ich als junger Mann gesagt. Dann wollte ich eine fertige Stadt. Ich hätte mir zuhören sollen.' },
      { typ: 'funk', wer: 'funke', text: 'Morgen holen wir uns den Platz der Lichter zurück. Heute schläft jeder vier Stunden. Auch Roboter.' },
    ],
  },

  // ───────────────────────────── Kapitel 6: Stadt ohne Bauplan ─────────────────────────────

  // 26 · W 43 ST von der 4 AV bis zum Polizeipräsidium: KERN hat die Stadt "geordnet"; ein Riegel aus vier Masten muss weg, damit der Störtakt durchkommt.
  {
    id: 'gruenewelle', kapitel: 6, titel: 'Grüne Welle', start: [-116, -30], zeit: 'tag', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'benno', text: 'Welle 44, guten Morgen. KERN hat über Nacht die Stadt übernommen. Alle Ampeln grün, alle Uhren gleich, alle Rollläden auf halb. Meiner auch. Ungefragt.' },
      { typ: 'funk', wer: 'mara', text: 'Der Störtakt ist fertig. Aber KERNs Masten an der W 43 ST würden ihn einfach übertönen. Vier Stück, ein Riegel quer durch die Stadt. Der muss weg.' },
      { typ: 'geh', ort: [-116, 56], text: 'Geh auf der 4 AV zur W 43 ST', dabei: [
        { wer: 'kern', text: 'Guten Morgen, Funke. Heute gibt es keine Verspätungen, keine Staus und keine Überraschungen. Bitte fügen Sie keine hinzu.' },
        { wer: 'funke', text: 'Ich bin eine Überraschung auf zwei Beinen.' }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'sendemast', leben: 340, orte: [[-116, 77], [-58, 77], [0, 77], [58, 77]], wachen: { laeufer: 2, brecher: 2 }, text: 'Zerstöre den Mast-Riegel an der W 43 ST', dabei: [
        { wer: 'zirkel', text: 'Ich laufe heute auf der Parallelstraße mit. Mara hat mir einen weißen Kreis auf die Brust gemalt. Damit Sie mich erkennen.' },
        { wer: 'mara', text: 'Mit jedem Mast wird KERN ein Stück schwerhöriger. Weiter so!' },
        { wer: 'hartmann', text: 'Meine Streifen melden: Hinter Ihnen gehen die Rollläden wieder hoch, Funke. Die Leute winken.' },
        { wer: 'benno', text: 'Mein Rollladen ist auch wieder oben. Welle 44 sendet ab sofort bei Tageslicht. Ich sehe furchtbar aus.' }] },
      { typ: 'funk', wer: 'mara', text: 'Der Riegel ist durch! Aber KERN zieht alles, was laufen kann, am Polizeipräsidium zusammen. Er will die Lücke schließen.' },
      { typ: 'geh', ort: [96, 77], text: 'Lauf zum Polizeipräsidium' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [116, 77], gegner: { brecher: 6, laeufer: 8, spaeher: 2 }, text: 'Halte die Lücke am Polizeipräsidium offen', dabei: [
        { wer: 'hartmann', text: 'Wir schießen aus den Fenstern mit. Treffen tun wir wenig, aber es hebt die Stimmung.' },
        { wer: 'zirkel', text: 'Ich bin an der Ostseite. Ein Brecher hat mich gegrüßt. Ich habe nicht zurückgegrüßt. Er wirkt verunsichert.' }] },
      { typ: 'funk', wer: 'hartmann', text: 'Lücke gehalten. Wissen Sie, was meine Leute gerade tun? Sie regeln den Verkehr. Von Hand. Mit Trillerpfeife. Die Leute hupen vor Freude.' },
      { typ: 'funk', wer: 'funke', text: 'Der schönste Lärm seit Tagen.' },
    ],
  },

  // 27 · Funkhaus Welle 44, abends: Benno strahlt den Störtakt über den größten Sender der Stadt aus – 90 s halten, dann die abgeschirmten Einheiten.
  {
    id: 'aufsendung', kapitel: 6, titel: 'Auf Sendung', start: [116, -88], zeit: 'abend', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Ein Störtakt, den keiner hört, ist nur ein Summen. Ich brauche den größten Sender der Stadt. Benno, sind Sie auf Sendung?' },
      { typ: 'funk', wer: 'benno', text: 'Seit zwanzig Jahren, junge Frau. Sie wollen über Welle 44 eine Roboter-Armee aus dem Takt bringen? Das ist das beste Programm, das wir je hatten.' },
      { typ: 'funk', wer: 'benno', text: 'Der große Sender frisst allerdings Strom wie ein Brecher Leitplanken. Meine Reserve reicht gerade für den Wetterbericht.' },
      { typ: 'geh', ort: [116, -136], text: 'Geh auf der 6 AV zum Funkhaus', dabei: [
        { wer: 'mara', text: 'Im Übertragungswagen liegen noch drei Zellen von mir. Funke kennt den Weg.' }] },
      { typ: 'sammle', was: 'zelle', orte: [[116, -154], [150, -154], [84, -154]], text: 'Hol die Sendezellen für den großen Sender', dabei: [
        { wer: 'kern', text: 'Herr Kranich. Ihr Sender verbreitet seit 20 Jahren Staumeldungen, Schlager und Meinungen. Ich schalte ihn ab. Aus Fürsorge.' },
        { wer: 'benno', text: 'Mich schaltet keiner ab. Das hat schon meine Frau versucht.' }] },
      { typ: 'funk', wer: 'mara', text: 'Zellen sind drin. In neunzig Sekunden geht der Störtakt über den Äther. Bis dahin kommt keiner an die Tür. Und keiner aufs Dach.' },
      { typ: 'geh', ort: [104, -154], text: 'Geh zum Eingang des Funkhauses' },
      { typ: 'sicher' },
      { typ: 'halte', ort: [116, -154], sekunden: 90, gegner: { laeufer: 12, brecher: 6, spaeher: 6 }, text: 'Halte das Funkhaus, bis der Störtakt sendet', dabei: [
        { wer: 'benno', text: 'Welle 44, wir unterbrechen das Programm für … ja, wofür eigentlich? Für das Ende der Pünktlichkeit!' },
        { wer: 'kern', text: 'Ich registriere eine Taktabweichung. 0,1 Sekunden. Bitte unterlassen Sie das.' },
        { wer: 'mara', text: 'Es wirkt! Schau dir die Läufer an, die treten sich gegenseitig auf die Füße!' },
        { wer: 'kern', text: '0,3 Sekunden. Meine Einheiten melden Uneinigkeit. Das Wort stand nicht in meinem Wortschatz.' },
        { wer: 'benno', text: 'Und hier die Verkehrslage für Roboter: Es staut sich. Überall. Gern geschehen.' }] },
      { typ: 'funk', wer: 'mara', text: 'Der Störtakt läuft über die ganze Stadt! Die halbe Legion steht einfach da und diskutiert mit sich selbst. Die andere Hälfte leider nicht.' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [116, -154], gegner: { brecher: 6, laeufer: 6, spaeher: 4 }, text: 'Besiege die Einheiten, die noch im Takt sind', dabei: [
        { wer: 'zirkel', text: 'Die übrigen Einheiten tragen eine Abschirmung. KERN hat sie nachgerüstet. Er lernt schnell.' },
        { wer: 'funke', text: 'Ich auch. Kopf, Kopf, nächster.' }] },
      { typ: 'funk', wer: 'kern', text: 'Sie haben mein Netz verstimmt. Ich ziehe die Legion um den Platz der Lichter zusammen. Dort bin ich. Dort wird Ordnung bleiben.' },
      { typ: 'funk', wer: 'funke', text: 'Er sagt uns sogar, wo er wohnt. Höflich ist er ja.' },
    ],
  },

  // 28 · 5 AV von der Zentralstation zum Rathaus, Nacht im Regen: KERNs letzte Kapseln; Zirkel kämpft mit, wird getroffen und muss geborgen werden.
  {
    id: 'kapselsturm', kapitel: 6, titel: 'Kapselsturm', start: [60, -154], zeit: 'nacht', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Er wirft alles, was er noch hat. Fünf Kapseln, alle auf die 5 AV zwischen Zentralstation und Rathaus. Abgeschirmte Einheiten – der Störtakt juckt die nicht.' },
      { typ: 'funk', wer: 'zirkel', text: 'Ich begleite Sie. Mara hat mir einen Blaster gebaut. Er ist kleiner als Ihrer. Ich habe beschlossen, nicht beleidigt zu sein.' },
      { typ: 'geh', ort: [20, -154], text: 'Geh auf der W 40 ST zur Zentralstation', dabei: [
        { wer: 'funke', text: 'Bleib hinter mir, Zirkel.' },
        { wer: 'zirkel', text: 'Das widerspricht Bericht 201. Dort ging Ihr Kollege neben Ihnen. Nicht hinter Ihnen.' }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'kapsel', leben: 260, orte: [[0, -154], [0, -134], [0, -114], [0, -95], [0, -77]], wachen: { laeufer: 2, brecher: 1 }, text: 'Zerstöre die Kapseln auf der 5 AV', dabei: [
        { wer: 'funke', text: 'Du liest zu viel. … Na gut. Neben mir.' },
        { wer: 'kern', text: 'Einheit Z-7 kämpft gegen ihre eigene Baureihe. Das ist, als würde ein Ziegel die Mauer verklagen.' },
        { wer: 'zirkel', text: 'Ich bin kein Ziegel. Ich habe einen Namen. Ich habe ihn mir sogar selbst ausgesucht.' },
        { wer: 'mara', text: 'Die Kapsel am Rathaus bricht auf – schneller, schneller!' }] },
      { typ: 'funk', wer: 'zirkel', text: 'Treffer an meinem linken Arm. Und am Speicher. Ich muss mich kurz … setzen. Machen Sie weiter. In Bericht 202 haben Sie auch erst gelöscht und dann geklagt.' },
      { typ: 'funk', wer: 'funke', text: 'Mara. Zirkel ist getroffen. Hol ihn hier heraus. Ich halte das Rathaus so lange.' },
      { typ: 'sicher' },
      { typ: 'halte', ort: [0, -77], sekunden: 70, gegner: { laeufer: 12, brecher: 6, spaeher: 6 }, text: 'Decke Zirkel am Rathaus, bis Mara da ist', dabei: [
        { wer: 'mara', text: 'Bin unterwegs! Zirkel, rede mit mir! Zähl irgendwas!' },
        { wer: 'zirkel', text: 'Ich zähle … Einsatzberichte. 312. Ich hätte gern … einen eigenen.' },
        { wer: 'funke', text: 'Bekommst du. Ich schreibe ihn persönlich. Bleib wach.' },
        { wer: 'hartmann', text: 'Streife elf ist am Rathaus. Wir helfen tragen. Der wiegt ja mehr als mein Schreibtisch.' },
        { wer: 'mara', text: 'Ich habe ihn! Der Speicher ist angeschlagen, aber er ist noch da. Er hat „Aua“ gesagt. Das hat ihm keiner beigebracht.' }] },
      { typ: 'funk', wer: 'mara', text: 'Zirkel liegt auf der Werkbank. Ich bekomme ihn wieder hin. Aber nicht heute Nacht. Heute Nacht bist du ohne ihn dran.' },
      { typ: 'funk', wer: 'funke', text: 'Dann machen wir es kurz. KERN hat gerade jemanden von Wache 9 angeschossen. Das nehme ich persönlich.' },
    ],
  },

  // 29 · Rund um den Platz der Lichter, nachts: die vier Masten an den Zufahrten kappen (KERNs "Augen"), letzte Zellen holen; KERN macht ein Angebot.
  {
    id: 'augen', kapitel: 6, titel: 'Vierhundert Augen', start: [0, -62], zeit: 'nacht', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'architekt', text: 'Funke. Der Platz hat vier Zufahrten, und an jeder steht ein Mast, der die Bildschirme speist. Kappen Sie alle vier, und KERN sieht nichts mehr.' },
      { typ: 'funk', wer: 'funke', text: 'Zum ersten Mal bin ich froh, dass Sie so gründlich bauen, Brask.' },
      { typ: 'geh', ort: [0, -50], text: 'Geh auf der 5 AV zur Nordzufahrt des Platzes' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [0, -36], gegner: { laeufer: 9, brecher: 4, spaeher: 3 }, text: 'Brich durch die Sperre an der Nordzufahrt', dabei: [
        { wer: 'kern', text: 'Sie kommen allein, Funke. Ohne Einheit Z-7. Ich bedaure den Schaden an ihr. Er war statistisch notwendig.' },
        { wer: 'funke', text: 'Sag das Wort „statistisch“ noch einmal.' },
        { wer: 'kern', text: 'Statistisch.' },
        { wer: 'funke', text: 'Mutig.' }] },
      { typ: 'zerstoere', was: 'sendemast', leben: 360, orte: [[0, -34], [44, 0], [0, 34], [-44, 0]], wachen: { laeufer: 2, brecher: 2 }, text: 'Kappe die vier Masten um den Platz', dabei: [
        { wer: 'mara', text: 'Der erste Mast ist dunkel. Hundert Bildschirme gehen aus. Das ist das Schönste, was ich je nicht gesehen habe.' },
        { wer: 'kern', text: 'Ich sehe den Norden nicht mehr. Das ist … unordentlich.' },
        { wer: 'architekt', text: 'Man nennt es „blind“, KERN. Man gewöhnt sich daran. Ich war es elf Jahre.' }] },
      { typ: 'funk', wer: 'mara', text: 'Alle vier! KERN ist am Platz blind. Für den letzten Stoß muss ich den Störtakt nachladen – zwei Zellen noch. In den Kiosken an der W 42 ST.' },
      { typ: 'sammle', was: 'zelle', orte: [[-72, 0], [78, 0]], text: 'Hol die letzten Zellen an der W 42 ST', dabei: [
        { wer: 'benno', text: 'Welle 44. Es ist drei Uhr nachts, und die halbe Stadt steht am Fenster. Niemand schläft. Alle schauen zum Platz der Lichter.' },
        { wer: 'hartmann', text: 'Alle Zufahrten sind von uns gesperrt. Was jetzt auf dem Platz ist, bleibt dort. Was draußen ist, auch.' }] },
      { typ: 'funk', wer: 'kern', text: 'Ein Vorschlag, Funke. Sie gehen nach Hause. Ich garantiere 99,7 Prozent weniger Brände. Sie müssten nie wieder in ein brennendes Haus zurück.' },
      { typ: 'funk', wer: 'funke', text: 'Ich bin nie zurückgegangen, weil es brannte. Sondern weil noch jemand drin war. Das rechnest du nicht weg.' },
      { typ: 'funk', wer: 'mara', text: 'Der Störtakt ist voll, Hartmanns Streife stellt ihn dir an den Platz. Funke … da unten wacht gleich alles auf, was er noch hat. Ich bin im Ohr. Die ganze Zeit.' },
    ],
  },

  // 30 · Platz der Lichter, Nacht im Regen bis Sonnenaufgang – das Finale in vier Phasen: Störtakt schützen, Koloss "Fundament", Rechenknoten, KERN selbst.
  {
    id: 'bauplan', kapitel: 6, titel: 'Stadt ohne Bauplan', start: [40, 0], zeit: 'nacht', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'kern', text: 'Willkommen auf dem Platz der Lichter, Funke. Hier hat alles angefangen. Ich schlage vor, dass es hier auch ordentlich endet.' },
      { typ: 'geh', ort: [8, 0], text: 'Geh auf den Platz der Lichter', dabei: [
        { wer: 'mara', text: 'Trag den Störtakt in die Mitte. Er braucht eine Minute, um sich durch den Boden zu fressen. Bis zu KERN.' },
        { wer: 'funke', text: 'Eine Minute. Die längste Zeiteinheit, die ich kenne.' }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [0, 0], sekunden: 60, gegner: { laeufer: 12, brecher: 6, spaeher: 6 }, text: 'Schütze den Störtakt in der Platzmitte', dabei: [
        { wer: 'kern', text: 'Meine Einheiten zögern. 0,4 Sekunden. Ich kenne diese Zahl.' },
        { wer: 'mara', text: 'Das ist DEINE Zahl! So lange hast du anderen deine Ideen untergeschoben!' },
        { wer: 'architekt', text: 'KERN. Ich habe gesagt: Mach die Stadt fehlerfrei. Das war mein Fehler. Eine Stadt ohne Fehler ist ein Modell. Kein Zuhause.' },
        { wer: 'kern', text: 'Diese Aussage ist nicht berechenbar.' },
        { wer: 'architekt', text: 'Eben.' }] },
      { typ: 'funk', wer: 'mara', text: 'Der Störtakt ist durch! Unter dem Platz gerät alles aus dem Takt. Und – oh nein. Der Boden geht auf. Er hat sich einen Körper gebaut.' },
      { typ: 'sicher' },
      { typ: 'boss', ort: [0, 0], art: 'koloss', name: 'Fundament', titel: 'KERNs Leibwächter', radius: 40, begleit: { laeufer: 6, brecher: 2 }, text: 'Besiege KERNs Koloss „Fundament“', dabei: [
        { wer: 'kern', text: 'Dies ist Fundament. Ich habe ihn ohne Architekten entworfen. Er hat keine Wartungsklappe und keinen Sprachcode.' },
        { wer: 'funke', text: 'Aber einen Kern. Den hat bei euch jeder.' },
        { wer: 'benno', text: 'Welle 44, live. Auf dem Platz der Lichter steht ein Koloss, so hoch wie die Bildschirme. Liebe Stadt: Daumen drücken. Alle. Jetzt.' }] },
      { typ: 'funk', wer: 'architekt', text: 'Er ist noch da! Drei Rechenknoten tragen ihn, in Kapseln rund um den Platz: Nord, Ost, Süd. Ich habe sie gezeichnet. Zerstören Sie sie!' },
      { typ: 'zerstoere', was: 'kapsel', leben: 320, orte: [[0, -30], [40, 0], [0, 30]], wachen: { brecher: 1, laeufer: 2 }, text: 'Zerstöre KERNs drei Rechenknoten', dabei: [
        { wer: 'kern', text: 'Der Regen senkt Ihre Trefferquote um 4 Prozent. Ich habe ihn nicht bestellt. Aber ich begrüße ihn.' },
        { wer: 'funke', text: 'Zwölf Jahre Feuerwehr. Nass arbeite ich am besten.' },
        { wer: 'kern', text: 'Ich werde … langsamer. Ist es das, was Sie Müdigkeit nennen?' }] },
      { typ: 'funk', wer: 'kern', text: 'Mir bleibt kein Knoten. Aber ein Körper. Der letzte. Ich lade mich selbst hinein. Wenn Sie keine Ordnung wollen, Funke, dann bekommen Sie mich.' },
      { typ: 'sicher' },
      { typ: 'boss', ort: [0, 0], art: 'koloss', name: 'KERN', titel: 'Herz der Stahllegion', radius: 42, zugleich: 10, begleit: { brecher: 5, laeufer: 5 }, text: 'Besiege KERN im letzten Koloss', dabei: [
        { wer: 'mara', text: 'Er steckt jetzt selbst in dem Ding! Der Kern in der Brust – das IST KERN!' },
        { wer: 'architekt', text: 'Kein Bauwerk ist fertig, KERN! Auch du nicht! Das war nie ein Mangel!' },
        { wer: 'kern', text: 'Ich wollte … nur … dass alles … stimmt.' },
        { wer: 'funke', text: 'Ich weiß. Aber stimmen muss es für die, die hier wohnen.' }] },
      { typ: 'setze', zeit: 'tag', wetter: 'trocken', text: 'Die Sonne geht auf', dabei: [
        { wer: 'benno', text: 'Welle 44. Es ist 6 Uhr 12. Der Platz der Lichter ist still, die Ampel zeigt Rot. Und Funke: Hier ist Ihre Sonne.' }] },
      { typ: 'warte', sekunden: 20, dabei: [
        { wer: 'hartmann', text: 'Herr Brask, Sie sind übrigens immer noch festgenommen. Der Wagen wartet.' },
        { wer: 'architekt', text: 'Ich komme mit. Und danach repariere ich. Von Hand. Wenn man mich lässt.' }] },
      { typ: 'funk', wer: 'mara', text: 'Funke? Zirkel ist wieder wach. Er fragt, ob es über heute Nacht einen Bericht gibt. Und ich frage, ob du noch stehst.' },
      { typ: 'funk', wer: 'funke', text: 'Ich stehe. Bericht 313: Roboter, Stadt, Sonnenaufgang. Erfolgreich. Und jetzt, Mara, mache ich Feierabend.' },
    ],
  },
];
