"""Straßenmöbel im Overwatch-Stil (King's Row) -> modelle/strasse.glb, ein Wurzelobjekt je Modell.

Aufruf:  python3 strasse.py [nur_name ...] [+bild]          (aus werkzeuge/blender)
Blender: z oben, Vorderseite -y (im Spiel +z), Ursprung Boden-Mitte; Wandteile: Ursprung an der Wand.
Stoffe '<art>_<hex>': stein putz lack matt metall gold glas, licht (nur nachts), leucht (immer).
'putz_ffffff' färbt das Spiel je Exemplar (Banner, Telefonzelle, Kübel, Papierkorb, Hydrant, Briefkasten, Fass, Zeitungsstand);
'putz_9a9a9a' ist der dunklere Zweitton derselben Farbe.
Teile: strasse_hilfe (Werkzeug), strasse_licht (Laternen, Uhr, Ampel), strasse_schilder (Schilder, Reklame),
strasse_moebel (Haltestelle, Telefonzelle, Kleinkram, Vögel), strasse_kram (Kisten, Fässer, Säcke, Bauzaun, Werkzeug),
strasse_staende (Zeitungsstand, Blumenkarren, Cafétisch, Obststand).
"""
import os, sys, re, json, struct
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
import bpy
from gemeinsam import leeren, exportiere
from strasse_hilfe import FEIN, dreiecke
import strasse_licht as L, strasse_schilder as S, strasse_moebel as M, strasse_kram as K, strasse_staende as St

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'strasse.glb'))

BAUER = {
    'laterne': L.laterne, 'laterne_doppel': L.laterne_doppel, 'wandlaterne': L.wandlaterne,
    'strassenschild': S.strassenschild, **{n: (lambda n=n: S.schildtext(n)) for n in S.STRASSEN},
    'verkehrsschild_stop': S.stop, 'verkehrsschild_einbahn': S.einbahn, 'verkehrsschild_halt_verboten': S.halt_verboten,
    'verkehrsschild_fussgaenger': S.fussgaenger, 'ampel': L.ampel,
    'litfass': S.litfass, 'plakatwand': S.plakatwand, 'dachreklame': S.dachreklame,
    'haltestelle': M.haltestelle, 'telefonzelle': M.telefonzelle, 'briefkasten': M.briefkasten, 'uhr': L.uhr,
    'bank': M.bank, 'papierkorb': M.papierkorb, 'hydrant': M.hydrant, 'blumenkuebel': M.blumenkuebel,
    'fahrradstaender': M.fahrradstaender, 'poller': M.poller,
    'taube': M.taube, 'taube_fluegel': M.taube_fluegel, 'moewe': M.moewe, 'moewe_fluegel': M.moewe_fluegel,
    'kiste_holz': K.kiste_holz, 'kiste_stapel': K.kiste_stapel, 'palette': K.palette, 'fass': K.fass, 'fass_gruppe': K.fass_gruppe,
    'muellsack_haufen': K.muellsack_haufen, 'bauzaun': K.bauzaun, 'leiter': K.leiter, 'werkzeugkiste': K.werkzeugkiste,
    'gasflaschen': K.gasflaschen, 'rohrstapel': K.rohrstapel,
    'zeitungsstand': St.zeitungsstand, 'blumenstand': St.blumenstand, 'cafe_tisch': St.cafe_tisch, 'obststand': St.obststand,
}
KRAM = ('kiste_holz', 'kiste_stapel', 'palette', 'fass', 'fass_gruppe', 'muellsack_haufen', 'zeitungsstand', 'blumenstand',
        'cafe_tisch', 'obststand', 'bauzaun', 'leiter', 'werkzeugkiste', 'gasflaschen', 'rohrstapel')
GRENZE = {'laterne': 1200, **{n: 1200 for n in KRAM}, 'taube': 300, 'taube_fluegel': 300, 'moewe': 300, 'moewe_fluegel': 300, **{n: 400 for n in S.STRASSEN}}
STOFF = re.compile(r'^(stein|putz|lack|matt|metall|gold|glas|licht|leucht)_[0-9a-f]{6}$')
WAND = ('wandlaterne',)
OHNE_BODEN = ('wandlaterne', 'dachreklame', 'taube_fluegel', 'moewe_fluegel') + tuple(S.STRASSEN)


FEHLER = []


def pruefe(o):
    n, d = o.name, dreiecke(o)
    if d > GRENZE.get(n, 900):
        FEHLER.append('%s: %d Dreiecke' % (n, d))
    for m in o.data.materials:
        assert m and STOFF.match(m.name), '%s: Stoff %s' % (n, m and m.name)
    zs = [v.co.z for v in o.data.vertices]; ys = [v.co.y for v in o.data.vertices]; xs = [v.co.x for v in o.data.vertices]
    if n not in OHNE_BODEN:
        assert min(zs) > -0.005, '%s ragt unter den Boden (%.3f)' % (n, min(zs))
    if n in WAND:
        assert max(ys) < 0.005, '%s ragt hinter die Wand' % n
    if n.endswith('_fluegel'):
        assert min(xs) > -0.035, '%s: Flügel muss nach +x zeigen' % n
    return d


def glb_namen(pfad):
    with open(pfad, 'rb') as f:
        f.read(12); laenge, art = struct.unpack('<II', f.read(8)); js = json.loads(f.read(laenge))
    wurzeln = [js['nodes'][i]['name'] for i in js['scenes'][0]['nodes']]
    return wurzeln, [m['name'] for m in js.get('materials', [])]


def main():
    nur = [a for a in sys.argv[1:] if not a.startswith('+')]
    leeren()
    wurzeln, summe = [], 0
    for n, f in BAUER.items():
        if nur and n not in nur:
            continue
        o = f(); o.name = n; o.data.name = n
        assert o.name == n, 'Name belegt: %s' % o.name
        d = pruefe(o); summe += d; wurzeln.append(o)
        print('%-30s %5d Dreiecke' % (n, d), flush=True)
    print('zusammen %d Dreiecke, %d Modelle' % (summe, len(wurzeln)))
    assert not FEHLER, FEHLER
    if FEIN:
        return wurzeln
    exportiere(ZIEL, wurzeln)
    namen, stoffe = glb_namen(ZIEL)
    assert sorted(namen) == sorted(o.name for o in wurzeln), namen
    assert all(STOFF.match(s) for s in stoffe), stoffe
    if not nur:
        assert len(namen) == len(BAUER) == 52, len(namen)
    print('GLB geprüft: %d Wurzeln, %d Stoffe, %.0f KB' % (len(namen), len(stoffe), os.path.getsize(ZIEL) / 1024))
    return wurzeln


if __name__ == '__main__':
    main()
