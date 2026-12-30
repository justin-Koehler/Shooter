"""Die spielbaren Helden als stilisierte Figuren -> modelle/helden.glb (Menü-Vitrine, Mitspieler im Koop).

Aufruf:  python3 helden.py [funke|volta|granit ...] [+bild]
  ohne Namen: alle Helden, schreibt modelle/helden.glb; mit Namen: nur diese (glb nur mit +glb)
  +bild: Vorschau nach doku/entwuerfe/held_<name>.png (Cycles, 16 Proben)

Achsen: z oben, der Held blickt nach −y, Füße auf z = 0, Ursprung zwischen den Füßen. Je Held eine Wurzel held_<name>:
  rumpf (Gelenk Hüfte) -> kopf (Hals), arm_l / arm_r (Schulter), waffe (Griff, Kind 'muendung');  bein_l / bein_r (Hüftgelenk)
Arme und Beine schwingen um x (±0.6 rad); Kugelkappen an den Gelenken decken die Fugen.
Stoffe "<art>_<rrggbb>" wie im Spiel (material.js: matt, gummi, lack, panzer, metall, chrom, glas, leucht = leuchtet).
"""
import os, sys, math
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)

import bpy
from mathutils import Vector, Matrix
from gemeinsam import leeren, mat, eltern, kugel
import helden_teile as H
import helden_bild as B
from helden_teile import (V, RAD, loft, band, auf_rumpf, strang, schlauchzug, riemen, schale, faust, ellbogen, spx, beide,
                          teil, gewehr, kasten, prisma, stab, rohr, ball, huelle, glied, an, leer, glieder, neun, reflex, stiefel)


# ================================================================================================ Ablauf

from helden_funke import funke
from held_volta import volta
from helden_granit import granit
SCHMIER = os.environ.get('SCHMIER', '/tmp')
HELDEN = {'funke': funke, 'volta': volta, 'granit': granit}


def main():
    args = sys.argv[1:]
    namen = [a for a in args if a in HELDEN] or list(HELDEN)
    mit_bild = '+bild' in args
    leeren()
    wurzeln = []
    for n in namen:
        w, teile, st = HELDEN[n]()
        wurzeln.append(w)
        koerper = loft('pruefkoerper', st, None, 24)        # geschlossener Rumpf ohne Anbauten, nur für die Prüfung
        koerper.data.transform(Matrix.Scale(w['massstab'], 4))
        for g in ('bein_l', 'bein_r', 'arm_l', 'arm_r'):
            print('  Schwung %-6s ±0.6: tiefste Ecke im Mantel %s' % (g, H.schwung(teile[g], [koerper])))
        bpy.data.objects.remove(koerper, do_unlink=True)
    zahlen = {}
    for w in wurzeln:
        n, hoehe, zmin = H.bericht(w)
        zahlen[w.name] = n
        grenze = 52000 if w.name == 'held_volta' else 38000
        assert n <= grenze, '%s: %d Dreiecke' % (w.name, n)
        assert abs(zmin) < 0.003, '%s steht nicht auf z = 0 (%.4f)' % (w.name, zmin)
    if len(namen) == len(HELDEN) or '+glb' in args:
        H.exportiere(wurzeln)
    if mit_bild:
        B.stoffe_fuer_bild()
        B.buehne()
        for w in wurzeln:
            name = w.name[5:]
            hoehe = {'granit': 2.1, 'volta': 1.85}.get(name, 1.85)
            blick = (0.41, -0.91, 0.0)                                         # wie in der Lobby (Figur um −0.42 gedreht)
            B.bild(w, os.path.join(H.BILDER, 'held_%s.png' % name), hoehe, blick)
            if '+nah' in args:
                B.bild(w, os.path.join(SCHMIER, 'held_%s_nah.png' % name), hoehe, blick, aufl=(480, 480), nah=True)
            if '+hinten' in args:
                B.bild(w, os.path.join(SCHMIER, 'held_%s_hinten.png' % name), hoehe, (0.62, 0.78, 0.0), (288, 360))
            if '+rechts' in args:
                B.bild(w, os.path.join(SCHMIER, 'held_%s_rechts.png' % name), hoehe, (-0.62, 0.78, 0.0), (288, 360))


if __name__ == '__main__':
    main()
