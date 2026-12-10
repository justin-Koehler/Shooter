"""Übernimmt für unveränderte Helden die Dreiecksindizes aus der alten GLB, wenn alle Ecken-Daten gleich sind
(der Exporter trianguliert entartete Vierecke nicht deterministisch). Aufruf: indexfix.py alt.glb neu.glb held_volta held_granit (die unveränderten)"""
import sys, json, struct
alt, neu = sys.argv[1], sys.argv[2]


def lade(p):
    d = open(p, 'rb').read()
    n = struct.unpack('<I', d[12:16])[0]
    return d, json.loads(d[20:20 + n]), 20 + n + 8


def lage(j, i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
    comp = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}[a['componentType']]
    k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    return bv.get('byteOffset', 0) + a.get('byteOffset', 0), a['count'] * comp * k


def prims(j, wurzel):
    out = {}
    def geh(i, pfad):
        n = j['nodes'][i]
        if 'mesh' in n:
            for pr in j['meshes'][n['mesh']]['primitives']:
                out[pfad + n['name'] + ':' + j['materials'][pr['material']]['name']] = pr
        for c in n.get('children', []):
            geh(c, pfad + n['name'] + '/')
    for s in j['scenes'][0]['nodes']:
        if j['nodes'][s]['name'] == wurzel:
            geh(s, '')
    return out


da, ja, oa = lade(alt)
dn, jn, on = lade(neu)
dn = bytearray(dn)
for w in sys.argv[3:]:
    pa, pn = prims(ja, w), prims(jn, w)
    assert pa.keys() == pn.keys(), w
    for k in pa:
        gleich = True
        for att in pa[k]['attributes']:
            (o1, l1), (o2, l2) = lage(ja, pa[k]['attributes'][att]), lage(jn, pn[k]['attributes'][att])
            gleich &= l1 == l2 and da[oa + o1:oa + o1 + l1] == dn[on + o2:on + o2 + l2]
        (o1, l1), (o2, l2) = lage(ja, pa[k]['indices']), lage(jn, pn[k]['indices'])
        if gleich and l1 == l2 and da[oa + o1:oa + o1 + l1] != dn[on + o2:on + o2 + l2]:
            dn[on + o2:on + o2 + l2] = da[oa + o1:oa + o1 + l1]
            print('Indizes übernommen:', k)
        elif not gleich:
            print('ECKEN ANDERS:', k)
open(neu, 'wb').write(dn)
