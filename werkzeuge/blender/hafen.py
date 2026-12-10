"""Hafen-Bausatz für Lichthafen -> modelle/hafen.glb, ein Wurzelobjekt je Modell (hafenbild.js setzt sie auf die Stege).

Aufruf:  python3 hafen.py [nur_name ...] [+bild]          (aus werkzeuge/blender)
Blender: z oben, Vorderseite -y (im Spiel +z = seewärts), Ursprung Boden-Mitte. Stoffe '<art>_<hex>': holz und matt
(beide matt im Spiel), leucht (glimmt am Tag schwach, leuchtet abends; geht im Stromausfall aus).
Teile: hafen_teile (Stegfeld, Kopf, Kaimauer, Tor), hafen_kram (Poller bis Dalben), hafen_boote (Boote, Hafenmeisterei).
"""
import os, sys, re, json, struct
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
from gemeinsam import leeren, exportiere
from strasse_hilfe import FEIN, dreiecke
import hafen_teile as H, hafen_kram as K, hafen_boote as B

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'hafen.glb'))

BAUER = {
    'steg_feld': H.steg_feld, 'steg_kopf': H.steg_kopf, 'kai_kante': H.kai_kante, 'steg_tor': H.steg_tor, 'fender': H.fender,
    'poller': K.poller, 'poller_rot': K.poller_rot, 'klampe': K.klampe, 'seilrolle': K.seilrolle, 'leiter': K.leiter,
    'laterne_hafen': K.laterne_hafen, 'rettungsring': K.rettungsring, 'fischkisten': K.fischkisten, 'kisten': K.kisten, 'netzhaufen': K.netzhaufen,
    'reusen': K.reusen, 'boje': K.boje, 'boje_gelb': K.boje_gelb, 'spitzboje': K.spitzboje, 'dalben': K.dalben,
    'ruderboot': B.ruderboot, 'fischerboot': B.fischerboot, 'hafenmeister': B.hafenmeister,
}
GRENZE = {'steg_feld': 1300, 'kai_kante': 700, 'steg_tor': 1400, 'fischerboot': 3000, 'hafenmeister': 2000, 'ruderboot': 1400, 'fischkisten': 1300}
STOFF = re.compile(r'^(holz|matt|leucht)_[0-9a-f]{6}$')
IM_WASSER = ('fender', 'steg_feld', 'steg_kopf', 'kai_kante', 'leiter', 'boje', 'boje_gelb', 'spitzboje', 'dalben', 'ruderboot', 'fischerboot')
FEHLER = []


def pruefe(o):
    n, d = o.name, dreiecke(o)
    if d > GRENZE.get(n, 900):
        FEHLER.append('%s: %d Dreiecke' % (n, d))
    for m in o.data.materials:
        assert m and STOFF.match(m.name), '%s: Stoff %s' % (n, m and m.name)
    zs = [v.co.z for v in o.data.vertices]
    if n not in IM_WASSER:
        assert min(zs) > -0.005, '%s ragt unter den Boden (%.3f)' % (n, min(zs))
    if n in ('steg_feld', 'steg_kopf'):
        xs = [v.co.x for v in o.data.vertices]
        assert max(abs(min(xs)), max(xs)) < 4.06, '%s breiter als der Steg' % n
    return d


def glb_namen(pfad):
    with open(pfad, 'rb') as f:
        f.read(12); laenge, art = struct.unpack('<II', f.read(8)); js = json.loads(f.read(laenge))
    return [js['nodes'][i]['name'] for i in js['scenes'][0]['nodes']], [m['name'] for m in js.get('materials', [])]


def main():
    nur = [a for a in sys.argv[1:] if not a.startswith(('+', '='))]
    leeren()
    wurzeln, summe = [], 0
    for n, f in BAUER.items():
        if nur and n not in nur:
            continue
        o = f(); o.name = n; o.data.name = n
        assert o.name == n, 'Name belegt: %s' % o.name
        d = pruefe(o); summe += d; wurzeln.append(o)
        print('%-16s %5d Dreiecke' % (n, d), flush=True)
    print('zusammen %d Dreiecke, %d Modelle' % (summe, len(wurzeln)))
    assert not FEHLER, FEHLER
    if FEIN:
        return wurzeln
    exportiere(ZIEL, wurzeln)
    namen, stoffe = glb_namen(ZIEL)
    assert sorted(namen) == sorted(o.name for o in wurzeln), namen
    assert all(STOFF.match(s) for s in stoffe), stoffe
    print('GLB geprüft: %d Wurzeln, %d Stoffe, %.0f KB' % (len(namen), len(stoffe), os.path.getsize(ZIEL) / 1024))
    return wurzeln


if __name__ == '__main__':
    main()
