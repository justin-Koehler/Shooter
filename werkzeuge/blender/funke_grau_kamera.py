"""Kameraabgleich fuer Funkes Kopf: Bildpunkte der Vorlage gegen Gesichtspunkte (cm). Entwurf, nicht im Spiel."""
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as R
W, H = 900, 740
# Name: (3D-Vorgabe cm [x=seine linke Seite, y=hinten, z=oben], Toleranz cm, Bildpunkt links(+x), Bildpunkt rechts(-x))
L = {
 'nasion':  ((0,-2.0,0.3), .6, (250,150), None),
 'glabella':((0,-2.7,1.7), .6, (240,135), None),
 'spitze':  ((0,-5.4,-5.3), 1.0, (297,534), None),
 'spitzeK': ((0.7,-5.0,-5.3), .7, (326,529), None),
 'fluegel': ((2.3,-2.8,-4.3), .8, (412,421), None),
 'ruecken': ((0.75,-2.4,-0.1), .5, (270,297), (230,298)),
 'auge':    ((3.3,-1.2,0.0), .5, (398,262), (202,328)),
 'innen':   ((1.8,-1.1,-0.4), .5, (365,283), None),
 'aussen':  ((4.9,-0.5,0.3), .6, (440,243), None),
 'braueI':  ((1.1,-3.0,0.9), .8, (263,280), (222,300)),
 'braueA':  ((6.1,-1.4,2.4), 1.0, (457,176), (97,270)),
 'mund':    ((0,-2.9,-8.2), .8, (362,553), None),
 'winkel':  ((3.1,-1.3,-8.5), .9, (510,513), None),
 'kinnU':   ((0,-2.8,-13.0), 1.6, (438,716), None),
 'kinnK':   ((3.0,-2.0,-12.8), 1.2, (512,700), (384,697)),
 'kiefer':  ((6.6,2.5,-8.8), 1.6, (690,445), None),
 'ohrO':    ((8.0,5.0,2.6), 1.3, (725,57), None),
 'ohrH':    ((9.0,7.2,0.8), 1.3, (785,118), None),
 'ohrU':    ((7.7,4.6,-4.8), 1.3, (696,298), None),
 'ohrV':    ((7.5,3.6,1.2), 1.0, (602,148), None),
 'ohrVU':   ((7.3,3.6,-3.6), 1.0, (655,305), None),
 'jochbein':((6.2,0.0,-2.4), 1.0, None, (178,378)),
 'stirnrand':((5.9,-1.6,3.8), 1.0, None, (99,215)),
}
namen = list(L)
P0 = np.array([L[n][0] for n in namen], float)
def punkte(p):
    d = p[7:].reshape(-1, 3).copy()
    for i, n in enumerate(namen):
        if P0[i, 0] == 0: d[i, 0] = 0
    return P0 + d
def proj(P, p):
    yaw, pit, rol, tx, ty, dist, f = p[:7]
    # Kopf drehen (Gier um z, Nicken um x, Rollen um Blickachse), dann Kamera in -y
    Q = R.from_euler('z', -yaw, degrees=True).apply(P)
    Q = R.from_euler('x', pit, degrees=True).apply(Q)
    Q = R.from_euler('y', rol, degrees=True).apply(Q)
    X, Y, Z = Q[:, 0] + tx, Q[:, 1] + dist, Q[:, 2] + ty
    return np.c_[W / 2 + f * X / Y, H / 2 - f * Z / Y]
def res(p):
    P = punkte(p); r = []
    for i, n in enumerate(namen):
        for s, uv in ((1, L[n][2]), (-1, L[n][3])):
            if uv is None: continue
            Q = P[i] * [s, 1, 1]
            r += list((proj(Q[None], p)[0] - uv) / 9.0)
    d = p[7:].reshape(-1, 3)
    r += list((d / np.array([L[n][1] for n in namen])[:, None]).ravel())
    yaw, pit, rol, tx, ty, dist, f = p[:7]
    r += [(dist - 110) / 1.0, (yaw - 35) / 30, (pit - 15) / 30, rol / 30]
    return np.array(r)
p0 = np.r_[35, 20, -12, 0, 0, 110, 3300, np.zeros(P0.size)]
s = least_squares(res, p0, x_scale=np.r_[10, 10, 10, 2, 2, 20, 500, np.ones(P0.size)], loss='soft_l1', f_scale=2)
p = s.x; P = punkte(p)
print('yaw pitch roll tx tz dist f', np.round(p[:7], 2))
for i, n in enumerate(namen):
    e = [np.linalg.norm(proj((P[i] * [sg, 1, 1])[None], p)[0] - uv) for sg, uv in ((1, L[n][2]), (-1, L[n][3])) if uv is not None]
    print(f'{n:10s}', np.round(P[i], 1), 'Fehler px', np.round(e).astype(int))
np.save('fit.npy', p)
