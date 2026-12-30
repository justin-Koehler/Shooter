# The kinds of vehicles. Every recipe returns wheel places and the wheel's own mesh.
import form as f
from form import *
import pkw as P
from pkw import DUNKEL, CHROM, kasten, rohr, blech
ARTEN = {}
def art(fn): ARTEN[fn.__name__] = fn; return fn
def raeder(i, **k): i['radnetz'] = lambda W: P.rad(W, i['r'], **k); return i

def dachschild(N, x, y, zeilen, farbe, schrift_, b=.36, h=.17, t=.13):   # lit sign on the roof
    kasten(N, x - .2, x + .2, y - .02, y + .035, -b * .8, b * .8, '#2b2833', PLASTIK, .012)
    for z in (-b * .6, b * .6): kasten(N, x - .03, x + .03, y + .02, y + .07, z - .03, z + .03, '#2b2833', PLASTIK, .006)
    kasten(N, x - t / 2, x + t / 2, y + .06, y + .06 + h, -b, b, farbe, LEUCHT, .02, oben=(.72, .93)); kasten(N, x - t / 2 - .012, x + t / 2 + .012, y + .05, y + .075, -b - .012, b + .012, '#2b2833', PLASTIK, .006)
    if f.STUFE < 2:
        n = t * .14 / h
        for s in (1, -1): fl = Ebene((x + s * (t / 2 + .002), y + .06, 0), (0, 0, -s), (-s * n, 1, 0)); blech(N, fl, aff.translate(schrift(zeilen, h * .62), 0, h * .5), schrift_, MATT, heb=.002, fase=0, tief=0)

def schachbrett(N, i, x0, x1, y, g, farbe, sgn, reihen=2):   # chequers between two x on the belt
    B = i['B']; n = int((x1 - x0) / g); q = [box(x0 + k * g, y + r * g, x0 + (k + 1) * g, y + (r + 1) * g) for r in range(reihen) for k in range(n) if (k + r) % 2 == 0]
    for p in q: f.blech(N, B, B.seite(p, 9), farbe, MATT, heb=.004, fase=0, tief=0, sgn=sgn)

def seitentext(N, i, text, x, y, h, farbe, band='B', heb=.005, stoff=MATT, dick=700, sgn=(1, -1)):
    if f.STUFE and h and h < .12: return
    B = i[band]; q = schrift(text, h, dick) if isinstance(text, str) else text
    for s in sgn:
        t, v = B.zu([x], [y]); aufschrift(N, B, q, t[0] if s > 0 else 10 - t[0], v[0], farbe, stoff, heb, rechts=1)

@art
def limousine(N):
    i = P.pkw(N); return raeder(i)
@art
def taxi(N, **k):
    i = P.pkw(N, farbe='#f2a51c', stoss='#2b2833', sitzf='#2f2b33', nr='TLC 409', zier=False, dach=1.55, **k); S = f.STUFE
    if S < 2:
        for s in (1, -1): schachbrett(N, i, -.1 if k else -1.0, .98, .565, .066, '#1d1a26', s)
        seitentext(N, i, 'TAXI', .42, .76, .1, '#1d1a26', dick=700); seitentext(N, i, '4K21', -1.98, .84, .06, '#1d1a26')
    dachschild(N, -.42, 1.5, 'TAXI 4K21' if S == 0 else 'TAXI', '#ffd873', '#241d2c'); return raeder(i, art='last', farbe='#8d8f9a')
@art
def polizei(N, **k):
    i = P.pkw(N, farbe='#26335c', tuerf='#e9e6df', stoss='#22202b', sitzf='#2c2a35', nr='PD 0913', zier=False, dach=1.55, chrom='#8f939c', **k); S = f.STUFE
    if S < 2:
        seitentext(N, i, 'POLICE', -.62, .66, .13, '#26335c'); seitentext(N, i, '9TH PRECINCT', -2.0, .84, .045, '#e9e6df')
        for s in (1, -1): f.blech(N, i['B'], P.band_x(i, -1.03, -.15 if k else .98, .545, .575), '#d9a441', MATT, heb=.004, fase=0, tief=0, sgn=s)
        st = Polygon([(math.cos(k * math.pi / 5 + math.pi / 2) * (.085 if k % 2 == 0 else .036), math.sin(k * math.pi / 5 + math.pi / 2) * (.085 if k % 2 == 0 else .036)) for k in range(10)]); seitentext(N, i, st, .62, .80, 0, '#26335c') if not k else None
    x, y = -.31, 1.5; kasten(N, x - .16, x + .16, y - .01, y + .05, -.56, .56, '#22202b', PLASTIK, .015)
    for a, b, c, k in ((-.6, -.2, '#f0332f', BLAUROT), (.2, .6, '#2f6cf0', BLAUBLAU)): kasten(N, x - .13, x + .13, y + .05, y + .16, a, b, c, k, .03, oben=(.8, .96))
    kasten(N, x - .1, x + .1, y + .05, y + .13, -.19, .19, '#d8d4cc', METALL, .02)
    if S == 0:   # push bar, searchlight
        for z in (-.34, .34): rohr(N, [(2.5, .34, z), (2.7, .36, z), (2.72, .5, z), (2.68, .74, z)], .028, '#191722', PLASTIK, 6)
        for q in (.42, .7): rohr(N, [(2.71, q, -.36), (2.71, q, .36)], .022, '#191722', PLASTIK, 6)
        P.drehkoerper(N, [(.06, 0), (.075, .05), (.07, .1), (.001, .1)], 10, '#c3c6cb', METALL, 'x', ort=(.86, 1.12, -.92))
    return raeder(i, art='last', farbe='#5b5d6b')
@art
def kleinwagen(N):
    i = P.pkw(N, xr=-1.92, xf=1.95, w=.86, dach=1.5, xw=(-1.2, 1.24), ra=.4, y0=.23, guertel=((-1.92, .92), (-1.3, .95), (0, .94), (.8, .95), (1.45, .89), (1.95, .74)), kab=((-1.82, 1.0, .75, .08, .24), (-1.42, .22, .63, .06, .13)), tuer=(-.82, -.16, .84), heck='schraeg', licht='rund', yl=(.54, .72), zl=(.42, .64), zg=.3, stoss=CHROM, gitter='quer', radmass=(.33, .2), nr='BK 0312', sitzf='#4a5a6a', griff=(.63,), strich=(.5, .54)); return raeder(i, b=.2, art='kappe', farbe='#e4ddcc')
@art
def kombi(N):
    seg = [(-99, -1.02), (-1.02, -.1), (-.1, 99)]; fen = [(-1.84, -1.12, -1.72, -1.12, .13, .88), (-.95, -.17, -.95, -.17, .13, .9), (-.03, 99, -.03, 99, .13, .9)]
    i = P.pkw(N, xr=-2.4, xf=2.45, w=.97, dach=1.84, xw=(-1.45, 1.52), ra=.49, y0=.36, guertel=((-2.4, 1.1), (-1.7, 1.13), (0, 1.11), (1.0, 1.13), (1.9, 1.07), (2.45, .95)), kab=((-2.34, 1.2, .86, .06, .24), (-2.08, .5, .74, .04, .12)), tuer=(-1.02, -.1, 1.02), heck='schraeg', yl=(.70, .90), zl=(.48, .8), zg=.42, ys=(.42, .64), hoch=1.18, radmass=(.41, .27), reling=True, seg=seg, fen=fen, hsch=[(-1.0, 1.0, .14, .88)], nr='BK 7741', strich=(.64, .71)); return raeder(i, b=.27, art='speiche', farbe='#8f929c')

@art
def taxi_offen(N): return taxi(N, auf={0: 1.1})
@art
def polizei_offen(N): return polizei(N, auf={1: 1.1})
