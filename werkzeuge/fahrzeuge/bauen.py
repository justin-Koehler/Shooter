# Builds bemalt/fahrzeuge.glb: python3 werkzeuge/fahrzeuge/bauen.py [names,...] [--roh]   (names: only these, into /tmp/fahrzeuge_test.glb)
import sys, os, json, time
import numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import form, ausgabe, arten, gross

def eins(auf):
    name, stufe = auf; form.STUFE = stufe; N = form.Netz(); info = arten.ARTEN[name](N); teile = {}; R = None; k = N.fertig(); mass = [round(float(v), 3) for v in (*k[0].min(0), *k[0].max(0))]; q = info.get('fleck') or (mass[0], mass[3], *np.quantile(k[0][:, 2], (.02, .98))); form.bodenschatten(N, *q); k = N.fertig()
    if 'radnetz' in info:
        W = form.Netz(); info['radnetz'](W); R = W.fertig()
        if stufe == 2:   # far away the wheels belong to the body
            for x, y, z in info['rad']:
                d = 1 if z >= 0 else -1; M = form.lage(x, y, z, ry=0 if d > 0 else 3.14159); N.dazu(R[0] @ M[:3, :3].T + M[:3, 3], R[1] @ M[:3, :3].T, R[4], '#888888', 0); N.S[-1] = R[3]; N.C[-1] = R[2]
            k = N.fertig()
        else: teile[f'{name}_rad_{stufe}'] = ausgabe.verdeckung(R, [R], -9)
    alle = [k]
    if R is not None and stufe < 2:
        for x, y, z in info['rad']: M = form.lage(x, y, z, ry=0 if z >= 0 else 3.14159); alle.append((R[0] @ M[:3, :3].T + M[:3, 3], None, None, R[3], R[4]))
    teile[f'{name}_{stufe}'] = ausgabe.verdeckung(k, alle, info.get('boden', 0.))
    info = {q: info[q] for q in ('rad', 'r', 'massen', 'schienen', 'sitze') if q in info}; info['box'] = mass; mass[1] = min(mass[1], 0.)
    return name, stufe, teile, info

if __name__ == '__main__':
    nur = [a for a in sys.argv[1:] if not a.startswith('-')]; namen = nur[0].split(',') if nur else list(arten.ARTEN); t = time.time(); netze, plan = {}, {}
    with ProcessPoolExecutor(4) as ex:
        for name, stufe, teile, info in ex.map(eins, [(n, s) for n in namen for s in ((0, 1, 2) if '--eins' not in sys.argv else (0,))]):
            netze.update(teile)
            if stufe == 0: plan[name] = info
            print(name, stufe, {k: len(v[4]) for k, v in teile.items()}, info['box'] if stufe == 0 else '')
    ziel = '/tmp/fahrzeuge_test.glb' if nur else ausgabe.WURZEL + '/bemalt/fahrzeuge.glb'; ausgabe.schreibe(netze, ziel); 
    if not nur: open(ausgabe.WURZEL + '/quelle/fahrzeugplan.js', 'w').write('// Written by werkzeuge/fahrzeuge/bauen.py: per vehicle box [x0, y0, z0, x1, y1, z1], wheel places [x, y, z] and wheel radius r, in metres.\nexport const FAHRZEUGE = {\n' + ''.join(f'  {k}: {json.dumps(v)},\n' for k, v in plan.items()) + '};\n')
    else: json.dump(plan, open(ziel.replace('.glb', '.json'), 'w'))
    print(ziel, round(os.path.getsize(ziel) / 1e6, 2), 'MB', round(time.time() - t), 's')
