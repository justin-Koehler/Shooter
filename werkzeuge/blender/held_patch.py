"""Patch und alles, was er baut -> modelle/patch.glb

Aufruf:  python3 held_patch.py            (alles, schreibt modelle/patch.glb)
         python3 held_patch.py held_patch patch_mech +datei=/tmp/x.glb   (nur diese Modelle, Probe)
Vorschau: python3 held_patch_bild.py <modell> <vorn|drei|hinten|ich ...> <ziel.png>

Achsen: z oben, vorn −y (im Spiel +z), Ursprung am Boden zwischen den Füßen; patch_medi: Ursprung in der Mitte.
Ausnahme patch_waffe: wie waffe.glb Lauf nach +x, links +y, Ursprung in der Griffmitte.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import leeren
import helden_teile as H
from waffe import dreiecke_netz, masse
import held_patch_form as P
import waffe as WF
from held_patch_figur import held
from held_patch_waffe import ichwaffe
from held_patch_geraete import medi, buddy, bumper, dome
from held_patch_mech import mech
from held_patch_cockpit import cockpit

MODELLE = {'held_patch': (held, 56000, 0.72), 'patch_waffe': (ichwaffe, 22000, 0.9), 'patch_medi': (medi, 12000, 0.9), 'patch_buddy': (buddy, 14000, 0.85),
           'patch_bumper': (bumper, 6000, 0.8), 'patch_dome': (dome, 6000, 0.8), 'patch_mech': (mech, 80000, 0.72), 'patch_cockpit': (cockpit, 26000, 0.9)}
ZIEL = os.path.join(os.path.dirname(H.ZIEL), 'patch.glb')


def main():
    namen = [a for a in sys.argv[1:] if a in MODELLE] or list(MODELLE)
    ziel = next((a[7:] for a in sys.argv[1:] if a.startswith('+datei=')), ZIEL)
    leeren()
    F = P.stoffe()
    W = []
    for n in namen:
        P.FEIN[0] = MODELLE[n][2]
        WF.SEG = 1 if n == 'patch_mech' else 3
        W.append(MODELLE[n][0](F))
    for n, w in zip(namen, W):
        P.bemale(w, 26 if '+schnell' not in sys.argv else 8, {'patch_mech': 0.75, 'patch_medi': 0.12, 'patch_buddy': 0.15, 'patch_waffe': 0.12, 'patch_cockpit': 0.12}.get(n, 0.24))
        lo, hi = masse(w)
        z = dreiecke_netz(w)
        print('%-13s %6d Dreiecke  x %.2f..%.2f  y %.2f..%.2f  z %.3f..%.3f' % (n, z, lo.x, hi.x, lo.y, hi.y, lo.z, hi.z))
        if z > MODELLE[n][1]:
            print('   ZU VIELE DREIECKE (Grenze %d)' % MODELLE[n][1])

        def geh(o, t):
            for k in o.children:
                q = k.matrix_world.translation
                print('   %s%-12s (%.3f, %.3f, %.3f) %s' % ('  ' * t, k.name.split('.')[0], q.x, q.y, q.z, dreiecke_netz(k) or 'Punkt'))
                geh(k, t + 1)
        geh(w, 0)
    H.exportiere(W, ziel, True)


if __name__ == '__main__':
    main()
