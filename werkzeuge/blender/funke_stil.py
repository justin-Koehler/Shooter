"""Funke, Stiltest Kopf im gemalten Stil (30.12., nicht im Spiel). Braucht KOERPER_DATEN. Schreibt $SCHMIER/funke_stil/kopf.blend, danach funke_stil_licht.py."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
AUS = os.path.join(os.environ.get('SCHMIER', '/tmp'), 'funke_stil/'); os.makedirs(AUS, exist_ok=True)
import numpy as np, bpy
from mathutils import Vector
from PIL import Image, ImageFilter
import funke_gesicht as G, funke_form as F, funke_malen as M, funke_schau as S
from held_koerper import Koerper, A, norm

# ---- Form: lange kantige Nase, schwere Brauen, kleinere Augen, kräftiges Kinn, große Ohren
z0 = G.ziele
def ziele():
    z = z0()
    z.update({'nose/nose-scale-vert-decr': 0, 'nose/nose-scale-vert-incr': .25, 'nose/nose-scale-depth-incr': .75, 'nose/nose-hump-incr': .55, 'nose/nose-point-up': 0, 'nose/nose-point-down': .2,
              'nose/nose-width2-incr': .25, 'eyeSquintLeft': .9, 'eyeSquintRight': .7, 'eyeBlinkLeft': .10, 'eyeBlinkRight': .04, 'browDownLeft': .55, 'browOuterUpRight': .5, 'eyebrows/eyebrows-trans-forward': .8, 'chin/chin-height-decr': 0, 'mouth/mouth-scale-horiz-incr': .2})
    for s in 'lr': z.update({'ears/%s-ear-scale-incr' % s: .7, 'ears/%s-ear-wing-incr' % s: .45, 'eyes/%s-eye-bag-decr' % s: .3, 'cheek/%s-cheek-volume-decr' % s: .75, 'eyes/%s-eye-scale-incr' % s: 0})
    return z
G.ziele = ziele
G.SCHUB += [((.000, -.030, -.030), (.012, .016, .012), (0, -.0050, -.0015)),   # Nasenspitze
            ((.010, -.015, -.004), (.006, .014, .030), (0, -.0030, 0)),        # gerader Nasenrücken
            ((.026, -.004, .018), (.020, .014, .007), (0, -.0045, -.0020))]    # Brauenwulst
G.EBENEN += [((.012, -.022, -.012), (1, -.55, 0), .016, .95), ((.000, -.034, -.022), (0, -1, .45), .011, .9), ((.000, -.012, .050), (0, -1, .15), .028, .85)]
G.kopf = lambda: (lambda k: (G.schnitze(k), k)[1])(Koerper(G.ziele(), 1.80, beine=1.08, kopf=1.17, augen=1.25))
import funke_kopf3 as KO
KO.BRAUE = {-1: [(.0080, .0110), (.0100, .0290), (.0460, .0420), (.0720, .0250), (.0450, .0255)], 1: [(.0080, .0065), (.0100, .0240), (.0470, .0330), (.0710, .0150), (.0460, .0180)]}

h = F.fbm; hexf, mix, stufe = KO.hexf, KO.mix, KO.stufe
# ---- Farbe: warme Nase und Ohren, Bartstoppeln, Stirnfalten
def nach_haut(T, c, alt=KO.nach_haut):
    c = alt(T, c); Q = T.Q; x, y, z = Q.T; ax = np.abs(x)
    fl = lambda p, r: np.exp(-(((np.c_[ax, y, z] - A(*p)) / A(*r)) ** 2).sum(1))
    c = mix(c, hexf('c25f48') + 0 * c, np.clip(.75 * fl((0, -.125, -.034), (.018, .03, .016)) + .6 * stufe(.082, .10, ax) + .3 * fl((.04, -.085, -.02), (.02, .03, .012)), 0, .7))
    wange = -.052 + .050 * stufe(.040, .085, ax)
    bart = stufe(.010, -.010, z - wange) * stufe(-.170, -.135, z) * stufe(.045, .012, y)
    bart = np.maximum(bart, np.exp(-((z + .0600) / .0065) ** 2) * stufe(.036, .022, ax) * (y < -.075)) * (1 - np.clip(T.innen * 2, 0, 1))
    c = mix(c, hexf('5b4448') + 0 * c, bart * np.clip(.42 + .3 * h(Q, 45, 4, 2), 0, .7))
    richt = np.stack([x * 1.0, y, z * .34 + x * .12], 1); korn = F.rausch(richt, 640, 21)
    c = mix(c, hexf('2e1d20') + 0 * c, bart * stufe(.10, .55, korn) * .55); c = mix(c, hexf('b89484') + 0 * c, bart * stufe(.30, .65, F.rausch(richt, 600, 33)) * .30)
    for z_, w, s_ in ((.066, .045, 1), (.084, .030, -1)):                                  # Stirnfalten als gemalte Striche
        d = np.abs(z - z_ - .006 * np.sin(x * 70 * s_) - .002 * h(Q, 40, 2, 2)); k = stufe(w, w * .5, ax) * (y < -.03)
        c = mix(c, hexf('8a4a40') + 0 * c, np.exp(-(d / .0011) ** 2) * k * .55); c = mix(c, hexf('f6cfa8') + 0 * c, np.exp(-((z - z_ + .0028) / .0012) ** 2) * k * .25)
    d = np.abs(ax - .030 - (-.040 - z) * .45); c = mix(c, hexf('8a4440') + 0 * c, np.exp(-(d / .0018) ** 2) * stufe(-.030, -.040, z) * stufe(-.075, -.062, z) * (y < -.05) * .45)   # Nasolabial
    return c
KO.nach_haut = nach_haut

# ---- Haare: große dunkle Büschel mit feinen losen Spitzen
def haare(alt=KO.haare):
    T = alt(); P = KO._pol
    def zug(pts, b, d, saat, dr=0): T.append(KO.straehne([P(*q) for q in pts], b, d, dreh=dr, saat=saat, voll=.75))
    zug([(-6, 55, .016), (-24, 60, .052), (-52, 44, .048), (-56, 28, .030)], .026, .010, 61, .5)
    zug([(8, 56, .016), (-6, 66, .060), (-40, 62, .062), (-72, 48, .046)], .024, .010, 62, .4)
    zug([(20, 52, .014), (22, 64, .050), (4, 76, .066), (-40, 76, .060)], .022, .009, 63, -.4)
    zug([(-2, 52, .016), (12, 40, .026), (20, 24, .020), (12, 8, .022)], .011, .005, 64, .6)
    for i, (a, h0) in enumerate(((-34, 54), (28, 60), (60, 50), (-70, 46), (110, 66), (160, 56))):
        zug([(a, h0, .012), (a + 10, h0 + 6, .040), (a + 30, h0 - 4, .052)], .006, .003, 70 + i, .5)
    return T

S._leer()
T = [KO.gesicht()] + KO.zaehne()
for s, b in ((-1, (.20, -1, -.02)), (1, (.18, -1, -.02))): T += [KO.auge(s, b), KO.braue(s)]
T += haare()
import funke_koerper as K
jacke = [K.mantel(A(-.35, .02, -.94), A(.35, .02, -.94)), K.kragen(), K.halstuch(), K.shirt()]
for m in jacke: m.bewege(lambda V: (V - A(0, -.020, 1.709)) / 1.12)
T += jacke
T = [F.ausduennen(m, 2200 if m.name == 'gesicht' else int(m.ziel)) if m.ziel and (m.ziel > 1 or m.name == 'gesicht') else m for m in T]
for m in T:
    if m.name == 'gesicht': m.ziel = 2200
    if m.name in ('gesicht', 'braue'): m.EN = F.hartnormalen(m.V, m.F, 17)          # harte Flächen wie mit dem Pinsel abgesetzt
M.PINSEL['haut'] = (1.0, .9, .020, .0075, 5, .050)
M.PINSEL['haar'] = (.9, 1.0, .022, .0020, 4, .11)
M.LICHT = norm(np.array([-.75, -.45, .50])); M.GEGEN = norm(np.array([.85, .35, .35]))
b, n = M.blatt(T, 2048, 32, 1.0, True)
b.save(AUS + 'b.png'); n.save(AUS + 'n.png')
M.objekt('kopf', T, (0, 0, 0), bpy.data.images.load(AUS + 'b.png'), bpy.data.images.load(AUS + 'n.png'))
bpy.ops.wm.save_as_mainfile(filepath=AUS + 'kopf.blend')
