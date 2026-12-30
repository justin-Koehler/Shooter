# Every other card: a few painted motifs per card. Imported by infinitykarten.py.
import math, random

def bau(g):
    globals().update(g)
    W = 'weiss'

    # ---- motifs: painted shapes, big and few ----
    def poly(c, pts, farbe, s=0, rau=2.0, w=0.6): flaeche(c, pts, farbe, s, rau=rau, weich=w)
    def dreh(x, y, a, pts):
        a = math.radians(a); return [(x + l * math.cos(a) - q * math.sin(a), y + l * math.sin(a) + q * math.cos(a)) for l, q in pts]
    def oval(x, y, rx, ry, n=22): return [(x + rx * math.cos(i * math.tau / n), y + ry * math.sin(i * math.tau / n)) for i in range(n)]
    def flamme(c, x, y, h, a=0, s=1):
        F = [(0, 0), (-.34, -.14), (-.3, -.46), (-.12, -.36), (-.16, -.72), (.06, -1.0), (.1, -.66), (.3, -.74), (.36, -.34), (.26, -.06)]
        for i, (f, k) in enumerate((('#a02c20', 1), ('#ee792a', .72), ('#ffd078', .46), ('#fffae8', .2))):
            poly(c, dreh(x, y, a, [(px * h * k, py * h * k) for px, py in F]), f, s * 7 + i, rau=2.5)
    def patrone(c, x, y, l, a=-20, s=0, farbe=('#c98a2e', '#e8b04a', '#ee792a', '#ffd078')):
        b = l * .2
        poly(c, dreh(x, y, a, [(-5, -b - 6), (l * .58, -b - 6), (l * .58, b + 6), (-5, b + 6)]), '#3d1c2c', s)
        poly(c, dreh(x, y, a, [(0, -b), (l * .56, -b), (l * .56, b), (0, b)]), farbe[0], s + 1)
        poly(c, dreh(x, y, a, [(4, -b * .7), (l * .52, -b * .7), (l * .52, -b * .3), (4, -b * .3)]), '#fff0b8', s + 2, rau=.6)
        nase = [(l * .56 + l * .44 * math.cos(t), (b + 4) * math.sin(t)) for t in [-math.pi / 2 + math.pi * k / 12 for k in range(13)]]
        poly(c, dreh(x, y, a, nase), farbe[2], s + 3); poly(c, dreh(x, y, a, [(px - 4, py * .55) for px, py in nase]), farbe[3], s + 4)
    def tank(c, x, y, h, a=0, s=0):
        w = h * .28
        for i, (f, d) in enumerate((('#3d1c2c', 6), ('#c4383a', 0))):
            poly(c, dreh(x, y, a, [(-w - d, -h * .34), (-w * .6, -h * .5 - d), (w * .6, -h * .5 - d), (w + d, -h * .34), (w + d, h * .42), (w * .6, h * .5 + d), (-w * .6, h * .5 + d), (-w - d, h * .42)]), f, s + i, rau=1)
        poly(c, dreh(x, y, a, [(-w * .66, -h * .3), (-w * .24, -h * .32), (-w * .24, h * .4), (-w * .66, h * .36)]), '#ff8a5c', s + 2, rau=1)
        for q in (-.16, .2): poly(c, dreh(x, y, a, [(-w, h * q), (w, h * q), (w, h * (q + .09)), (-w, h * (q + .09))]), '#ffc53d', s + 3, rau=1)
        poly(c, dreh(x, y, a, [(-w * .34, -h * .5), (-w * .34, -h * .62), (w * .34, -h * .62), (w * .34, -h * .5)]), '#8799b8', s + 4, rau=1)
    def axt(c, x, y, l, a=-45, s=0, glut=True):
        poly(c, dreh(x, y, a, [(-l * .55, -l * .045), (l * .42, -l * .045), (l * .42, l * .045), (-l * .55, l * .05)]), '#3d1c2c', s)
        poly(c, dreh(x, y, a, [(-l * .52, -l * .022), (l * .4, -l * .022), (l * .4, l * .006), (-l * .52, l * .008)]), '#c4383a', s + 1, rau=1)
        kopf = [(l * .22, -l * .06), (l * .16, -l * .18), (l * .02, -l * .34), (l * .18, -l * .44), (l * .38, -l * .46), (l * .58, -l * .34), (l * .44, -l * .2), (l * .42, -l * .06), (l * .46, l * .05), (l * .62, l * .12), (l * .4, l * .1), (l * .24, l * .08)]
        poly(c, dreh(x, y, a, [(px, py) for px, py in kopf]), '#3d1c2c', s + 2)
        poly(c, dreh(x, y, a, [((px - l * .32) * .84 + l * .32, (py + l * .18) * .84 - l * .18) for px, py in kopf]), '#d8352a', s + 3, rau=1)
        poly(c, dreh(x, y, a, [(l * .04, -l * .33), (l * .18, -l * .42), (l * .38, -l * .44), (l * .55, -l * .34), (l * .4, -l * .36), (l * .2, -l * .34)]), '#e8eef5', s + 4, rau=1)
        if glut: bahn(c, dreh(x, y, a, [(l * .0, -l * .36), (l * .28, -l * .5), (l * .62, -l * .35)]), ('#ee792a', '#ffd078', '#fffae8'), l * .06, l * .06, s + 5)
    def herz(c, x, y, r, s=0, farbe=('#3d1c2c', '#d8352a', '#ff8a5c')):
        P = [(x + r * 16 * math.sin(t) ** 3 / 17, y - r * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 17) for t in [i * math.tau / 28 for i in range(28)]]
        for i, (f, k) in enumerate(zip(farbe, (1.12, 1.0, .5))): poly(c, [((px - x) * k + x - (r * .22 if i == 2 else 0), (py - y) * k + y - (r * .2 if i == 2 else 0)) for px, py in P], f, s + i, rau=1.2)
    def schild(c, x, y, r, s=0):
        P = [(-1, -.8), (0, -1.05), (1, -.8), (.86, .25), (0, 1.15), (-.86, .25)]
        for i, (f, k) in enumerate((('#1b1d38', 1.14), ('#8799b8', 1.0), ('#2c4490', .72))): poly(c, [(x + px * r * k, y + py * r * k) for px, py in P], f, s + i)
        poly(c, [(x - r * .6, y - r * .55), (x, y - r * .72), (x, y + r * .7), (x - r * .5, y + r * .12)], '#6a90e6', s + 3)
    def ring(c, x, y, rx, ry, farbe, b, s=0, von=0, bis=1):
        P = [(x + rx * math.cos(t), y + ry * math.sin(t)) for t in [(von + (bis - von) * i / 26) * math.tau for i in range(27)]]
        bahn(c, P, farbe, b, b, s)
    def uhr(c, x, y, r, s=0):
        for i, (f, k) in enumerate((('#3d1c2c', 1.14), ('#e8b04a', 1.0), ('#fff0d6', .8))): poly(c, oval(x, y, r * k, r * k), f, s + i, rau=1)
        bahn(c, [(x, y), (x, y - r * .62)], ('#211b38',) * 3, r * .14, r * .06, s + 5); bahn(c, [(x, y), (x + r * .42, y + r * .24)], ('#211b38',) * 3, r * .14, r * .06, s + 6)
    def muenze(c, x, y, r, s=0, farbe=('#3d1c2c', '#1fa8a0', '#8ff0dc')):
        P = lambda k: [(x, y - r * k), (x + r * .72 * k, y), (x, y + r * k), (x - r * .72 * k, y)]
        poly(c, P(1.18), farbe[0], s, rau=1); poly(c, P(1), farbe[1], s + 1, rau=1); poly(c, [(x, y - r), (x, y), (x - r * .72, y)], farbe[2], s + 2, rau=1)
    def funke(c, pose, x, y, h): return setze(c, figur(pose), h, x, y)
    def robot(c, x, y, h, art='trooper_feind', tint=None):
        f = figur(art)
        if tint:
            o = Image.new('RGBA', f.size, rgb(tint) + (255,)); o = Image.blend(f, o, .55); o.putalpha(f.getchannel('A')); f = o
        return setze(c, f, h, x, y)
    def spur(c, x0, y0, x1, y1, farben=('#a02c20', '#ee792a', '#ffd078'), b=40, s=0):
        bahn(c, [(x0, y0), ((x0 + x1) / 2, (y0 + y1) / 2 + 10), (x1, y1)], farben, 4, b, s)
    def tempo(c, y0, farbe='#ffd078', n=6, x=300, s=0):
        z = random.Random(s + 5)
        for i in range(n):
            y = y0 + i * 34 + z.uniform(-8, 8); l = z.uniform(70, 170); bahn(c, [(x - l, y), (x, y - 4)], (farbe, farbe, '#fffae8'), 2, 9, s + i)
    def blitz(c, P, farben=('#2b49c9', '#4da3ff', '#eaf6ff'), b=16, s=0): bahn(c, P, farben, b, b * .5, s)
    def brand(c, x, y, r, s=0): knall(c, x, y, r, ('#d65a27', '#ffd078', '#fffae8'), s)
    def rauch(c, x, y, r, s=0, farbe=('#8e86c4', '#d5d2f2')):
        z = random.Random(s)
        for i in range(6):
            px, py, q = x + z.uniform(-r, r), y + z.uniform(-r * .5, r * .5), r * z.uniform(.45, .7)
            poly(c, oval(px, py, q, q * .8), farbe[0], s + i, rau=2, w=1.5); poly(c, oval(px - q * .2, py - q * .2, q * .55, q * .45), farbe[1], s + i + 20, w=2)

    GOLD = ('#d65a27', '#ffc53d', '#fffae8'); HEISS = ('#a02c20', '#ee792a', '#ffd078'); BLAU = ('#2b49c9', '#4da3ff', '#eaf6ff')
    GRUEN = ('#14705c', '#2fd0a0', '#eafff6'); LILA = ('#5a2a9a', '#a45cff', '#f3e6ff'); ROT = ('#6e0f20', '#d8352a', '#ffb3a0')
    # one background colour per group (Art Director): deep, middle, light
    FARBE = {'Rifle': ('#261a2e', '#6a3f34', '#d68a2a'), 'Heat': ('#2a1020', '#7a2430', '#ee6a2a'), 'Tank': ('#10262e', '#1f5c66', '#2fe0c8'),
             'Axe': ('#2a0f30', '#6e2458', '#e04a8a'), 'Slide': ('#10261e', '#205e46', '#4fe08a'), 'Hero': ('#141c3e', '#2c4490', '#6aa0ff'),
             'Curse': ('#12040a', '#4a0a18', '#c4122f'), 'Fusion': ('#220f3e', '#5a2a8a', '#e06ae0'), 'Law': ('#0c1030', '#2a2a6a', '#ffd078')}

    def R(c, k):
        # ---- rifle ----
        if k == 'verschluss': ring(c, 260, 175, 120, 105, BLAU, 18, 1, .1, .85); patrone(c, 180, 215, 190, -35, 2); poly(c, dreh(358, 100, 55, [(0, -30), (44, 0), (0, 30)]), '#eaf6ff', 9)
        elif k == 'magazin':
            poly(c, [(208, 60), (342, 46), (400, 318), (262, 338)], '#3d1c2c', 1); poly(c, [(220, 70), (334, 58), (388, 310), (270, 326)], '#525f7a', 2); poly(c, [(232, 80), (270, 76), (312, 318), (280, 322)], '#8799b8', 3)
            for i in range(4): patrone(c, 250 + i * 14, 96 + i * 58, 110, -8, 10 + i * 6)
        elif k == 'takt':
            for i in range(4): patrone(c, 80 + i * 60, 270 - i * 55, 150, -18, i * 9)
        elif k == 'rueckprall': poly(c, [(440, 60), (640, 20), (640, 340), (470, 340)], '#7d78a6', 3); bahn(c, [(30, 70), (452, 190), (200, 310)], GOLD, 12, 46, 5); brand(c, 452, 190, 58, 6)
        elif k == 'trick':
            for i in range(6):
                x = 340 + (i % 2) * 105; y = 40 + (i // 2) * 92 + 20
                poly(c, oval(x, y, 44, 40, 6), '#3d1c2c', i); poly(c, oval(x, y, 34, 31, 6), '#ee792a' if i < 4 else '#4a3050', i + 9)
                if i < 4: brand(c, x, y, 16, i)
            bahn(c, [(20, 60), (210, 290), (318, 190)], GOLD, 8, 30, 3)
        elif k == 'scherben':
            poly(c, [(150, 0), (640, 0), (640, 66), (150, 40)], '#7d78a6', 1); bahn(c, [(30, 320), (300, 62)], GOLD, 10, 34, 2)
            brand(c, 300, 62, 64, 4)
            for i, (x, y) in enumerate(((110, 240), (500, 250))): bahn(c, [(300, 70), (x, y)], HEISS, 6, 40, 8 + i); brand(c, x, y, 34, i)
        elif k == 'gewitter':
            robot(c, 415, 60, 300)
            for i, (x, y) in enumerate(((440, 130), (470, 230), (420, 300))): bahn(c, [(20, 180), (x, y)], GOLD, 8, 34, i); brand(c, x, y, 34, 20 + i)
        elif k == 'flipper':
            P = [(60, 300), (190, 50), (300, 280), (420, 60), (520, 250)]
            for x, y in P[1:4]: poly(c, oval(x, y, 44, 44), '#c4383a', x); poly(c, oval(x, y, 24, 24), '#fff0d6', y)
            bahn(c, P, GOLD, 8, 40, 3); brand(c, 520, 250, 52, 4)
        elif k == 'physik': robot(c, 400, 40, 310); bahn(c, [(20, 80), (170, 290), (300, 300), (400, 230), (455, 130)], BLAU, 8, 34, 2); brand(c, 455, 130, 46, 3)
        elif k == 'patrone':
            poly(c, [(190, 190), (340, 180), (356, 330), (214, 338)], '#3d1c2c', 1); poly(c, [(204, 204), (328, 196), (340, 316), (224, 322)], '#525f7a', 2)
            patrone(c, 232, 200, 130, -100, 5); patrone(c, 296, 196, 130, -78, 15); spur(c, 470, 60, 330, 120, GOLD, 26, 3)
        # ---- heat ----
        elif k == 'glutherz': herz(c, 300, 175, 120, 1); flamme(c, 300, 250, 165, 0, 3); uhr(c, 470, 260, 46, 9)
        elif k == 'glutkern':
            for i, f in enumerate(('#3d1c2c', '#8a5424', '#3d1c2c', '#c4383a')): poly(c, oval(300, 170, 150 - i * 24, 145 - i * 23, 6), f, i)
            flamme(c, 300, 245, 160, 0, 4)
        elif k == 'stichflamme':
            for i, (f, h) in enumerate((('#a02c20', 130), ('#ee792a', 90), ('#ffd078', 52), ('#fffae8', 22))): poly(c, [(150, 170), (380, 170 - h), (600, 170 - h * .55), (540, 170), (610, 170 + h * .7), (370, 170 + h)], f, i, rau=10)
            funke(c, 'funke_ziel', 20, 40, 320)
        elif k == 'restglut': tank(c, 160, 230, 170, 74, 1); rauch(c, 360, 110, 90, 3); flamme(c, 250, 215, 130, 40, 8)
        elif k == 'schmelzpunkt':   # a rifle barrel, glowing to the muzzle and dripping
            poly(c, [(-10, 92), (420, 92), (420, 192), (-10, 192)], '#3d1c2c', 1)
            for x0, x1, f in ((0, 120, '#525f7a'), (120, 220, '#8a3a2c'), (220, 320, '#d65a27'), (320, 410, '#ffd078')):
                poly(c, [(x0, 104), (x1, 104), (x1, 180), (x0, 180)], f, x0, rau=1)
            poly(c, [(230, 112), (408, 112), (408, 128), (230, 128)], '#fffae8', 3, rau=1)
            poly(c, [(410, 76), (478, 76), (478, 208), (410, 208)], '#3d1c2c', 4); poly(c, [(420, 88), (468, 88), (468, 196), (420, 196)], '#ffd078', 5); poly(c, oval(468, 142, 14, 34), '#fffae8', 6)
            for x in (60, 130, 200): poly(c, [(x, 66), (x + 34, 66), (x + 30, 92), (x + 4, 92)], '#3d1c2c', x)
            for x, h in ((260, 70), (340, 120), (440, 90)): poly(c, [(x - 20, 180), (x + 20, 180), (x + 7, 190 + h * .6), (x - 7, 190 + h * .6)], '#ee792a', x + 9, rau=1); poly(c, oval(x, 200 + h * .6, 17, 22), '#ffd078', x + 11)
            flamme(c, 505, 150, 110, 90, 12)
        elif k == 'hoellenhund':
            f = robot(c, 210, 130, 230, 'hound_feind') ; brand(c, 320, 180, 92, 3); robot(c, 30, 170, 170, 'trooper_feind'); 
            for x, y, h in ((90, 190, 90), (320, 140, 120), (480, 280, 110)): flamme(c, x, y, h, 0, x)
        elif k == 'feuersturm':
            funke(c, 'funke_axt', 215, 40, 300); ring(c, 300, 200, 230, 80, HEISS, 16, 1)
            for i, (x, y, a) in enumerate(((80, 200, -100), (300, 282, 170), (520, 190, 80))): axt(c, x, y, 130, a, i * 9)
        # ---- tank ----
        elif k == 'reserve': tank(c, 230, 185, 230, -8, 1); tank(c, 360, 195, 210, 10, 11); bahn(c, [(470, 140), (550, 140)], ('#14705c', '#2fe0c8', '#eaf6ff'), 24, 24, 2); bahn(c, [(510, 100), (510, 180)], ('#14705c', '#2fe0c8', '#eaf6ff'), 24, 24, 3)
        elif k == 'splitter':
            brand(c, 300, 175, 120, 2)
            for i, (x, y, a) in enumerate(((120, 90, -40), (470, 140, 55), (240, 285, 205))): tank(c, x, y, 95, a, i * 9); spur(c, 300, 175, x + (300 - x) * .3, y + (175 - y) * .3, HEISS, 22, i)
        elif k == 'rakete': spur(c, -20, 330, 230, 210, HEISS, 90, 1); tank(c, 320, 165, 210, 62, 5); brand(c, 500, 80, 56, 9)
        # ---- axe ----
        elif k == 'schneide': axt(c, 280, 200, 330, -38, 1); brand(c, 460, 140, 44, 3)
        elif k == 'schwung':
            for i in range(3): axt(c, 200 + i * 80, 230 - i * 30, 210 + i * 20, -105 + i * 38, i * 9, glut=i == 2)
            ring(c, 250, 260, 200, 180, ('#8a3a6a', '#e04a8a', '#ffd9ec'), 12, 7, .68, .95)
        elif k == 'kreis': ring(c, 300, 225, 260, 90, HEISS, 30, 1); funke(c, 'funke_axt', 210, 24, 310)
        elif k == 'ernte': axt(c, 210, 190, 300, -60, 1); herz(c, 440, 210, 66, 5); spur(c, 300, 110, 420, 170, GRUEN, 20, 3)
        elif k == 'walkuere':
            robot(c, 250, 90, 250); robot(c, 420, 110, 230)
            bahn(c, [(20, 250), (200, 170), (480, 180)], HEISS, 6, 44, 2); axt(c, 470, 180, 200, 20, 4); brand(c, 300, 180, 48, 8); funke(c, 'funke_axt', -30, 90, 270)
        # ---- slide ----
        elif k == 'feuerwehr':
            for i, x in enumerate(range(40, 330, 55)): flamme(c, x, 322 - i * 3, 70 + i * 16, -12, i)
            funke(c, 'funke_sprung', 310, 60, 270)
        elif k == 'spur':
            spur(c, -20, 300, 560, 180, HEISS, 110, 1)
            for i, x in enumerate((90, 210, 330, 450)): flamme(c, x, 285 - i * 30, 90 + i * 22, 0, i)
            uhr(c, 110, 95, 58, 9)
        elif k == 'moment': tempo(c, 90, '#4fe08a', 6, 270, 1); uhr(c, 400, 175, 105, 3); brand(c, 290, 260, 44, 8)
        elif k == 'bewegung':
            tempo(c, 60, '#4fe08a', 8, 230, 2); funke(c, 'funke_ziel', 170, 30, 310)
            for i in range(3): patrone(c, 420 - i * 12, 110 + i * 60, 100, -14, i * 7)
        # ---- hero ----
        elif k == 'panzer': schild(c, 300, 170, 135, 1)
        elif k == 'leben': herz(c, 280, 180, 140, 1); bahn(c, [(420, 130), (520, 130)], GRUEN, 30, 30, 2); bahn(c, [(470, 82), (470, 180)], GRUEN, 30, 30, 3)
        elif k == 'schritt': tempo(c, 70, '#8fb8ff', 7, 250, 4); funke(c, 'funke_sprung', 220, 40, 290)
        elif k == 'blut':
            robot(c, 30, 70, 280); herz(c, 440, 180, 90, 2)
            for i, y in enumerate((120, 190, 250)): spur(c, 170, y + 10, 360, 180, GRUEN, 22, i)
        elif k == 'kette':
            for i, x in enumerate((130, 230, 330, 430)):
                ring(c, x, 190 - i * 18, 66, 40 if i % 2 == 0 else 14, GOLD, 18, i)
            uhr(c, 500, 265, 42, 9)
        elif k == 'befehl': robot(c, 200, 30, 320, tint='#7a3fd0'); ring(c, 298, 310, 150, 30, LILA, 14, 1); poly(c, [(250, 58), (262, 14), (282, 42), (300, 6), (318, 42), (340, 14), (350, 58)], '#ffc53d', 5)
        elif k == 'beute':
            robot(c, 40, 50, 270); brand(c, 180, 190, 56, 1)
            herz(c, 370, 240, 52, 3); muenze(c, 470, 160, 50, 6, ('#3d1c2c', '#e8b04a', '#fff0b8')); tank(c, 320, 130, 96, -24, 9)
        # ---- curses: black and red ----
        elif k == 'f_glas':
            patrone(c, 140, 250, 300, -32, 1)
            for i, P in enumerate(([(300, 170), (520, 20), (470, 90)], [(300, 170), (600, 250), (500, 210)], [(300, 170), (150, 20), (240, 60)], [(300, 170), (200, 340), (290, 300)], [(300, 170), (40, 190), (130, 140)])): bahn(c, [P[0], P[2], P[1]], ('#8799b8', '#d5e2ff', '#ffffff'), 3, 12, i)
        elif k == 'f_adrenalin':
            bahn(c, [(0, 200), (130, 200), (180, 80), (260, 310), (320, 130), (370, 200), (600, 190)], ROT, 22, 22, 1); herz(c, 470, 185, 62, 3)
        elif k == 'f_blut':
            poly(c, [(300, 20), (400, 180), (412, 240), (370, 305), (300, 325), (230, 305), (188, 240), (200, 180)], '#3d0814', 1); poly(c, [(300, 46), (384, 190), (394, 236), (358, 288), (300, 304), (242, 288), (206, 236), (216, 190)], '#d8352a', 2); poly(c, [(284, 100), (250, 200), (234, 244), (262, 262), (262, 210)], '#ffb3a0', 3)
        elif k == 'f_atem': herz(c, 300, 180, 130, 1, ('#000000', '#6e0f20', '#d8352a')); bahn(c, [(330, 55), (270, 150), (340, 200), (290, 300)], ('#000000', '#211b38', '#fffae8'), 20, 10, 5)
        elif k == 'f_kamikaze': ring(c, 300, 175, 260, 140, ROT, 14, 1); brand(c, 300, 175, 140, 2); tank(c, 300, 175, 140, 18, 4)
        elif k == 'f_gier':
            for i, (x, y, r) in enumerate(((180, 230, 70), (300, 140, 110), (430, 220, 80), (100, 120, 40), (480, 100, 46))): muenze(c, x, y, r, i * 5)
        elif k == 'f_zufall':
            for i, (x, y, a) in enumerate(((220, 190, -16), (390, 180, 15))):
                poly(c, dreh(x, y, a, [(-78, -118), (78, -118), (78, 118), (-78, 118)]), '#3d1c2c', i); poly(c, dreh(x, y, a, [(-66, -106), (66, -106), (66, 106), (-66, 106)]), '#ffc53d', i + 4); brand(c, x, y, 40, i + 8)
        # ---- fusions ----
        elif k == 'x_labyrinth':
            P = [(20, 290), (140, 90), (270, 250), (390, 80), (520, 240)]
            for i, (x, y) in enumerate(P[1:]): robot(c, x - 44, y - 40, 120)
            bahn(c, P, LILA, 8, 34, 2)
            for x, y in P[1:]: brand(c, x, y, 30, x)
        elif k == 'x_sonne':
            for i in range(14): a = i * math.tau / 14; flamme(c, 300 + math.cos(a) * 88, 170 + math.sin(a) * 88, 105, math.degrees(a) + 90, i)
            poly(c, oval(300, 170, 100, 100), '#ee792a', 1); poly(c, oval(292, 162, 66, 66), '#ffd078', 2); poly(c, oval(284, 154, 30, 30), '#fffae8', 3); tank(c, 110, 260, 110, -30, 8)
        elif k == 'x_bumerang':
            ring(c, 290, 190, 220, 115, LILA, 20, 1, .05, .9); axt(c, 470, 130, 210, 30, 3)
            for i, (x, y) in enumerate(((70, 190), (290, 305), (300, 78))): brand(c, x, y, 40, i)
        # ---- laws: gold on indigo ----
        elif k == 'g_zeit': uhr(c, 300, 170, 135, 1); ring(c, 300, 170, 200, 162, BLAU, 8, 5); bahn(c, [(30, 310), (290, 180)], GOLD, 6, 24, 9)
        elif k == 'g_raum':
            for i, (f, r) in enumerate((('#a45cff', 1.0), ('#211b38', .72), ('#05030f', .42))): poly(c, dreh(420, 170, 12, [(0, -160 * r), (70 * r, -40 * r), (40 * r, 160 * r), (-70 * r, 30 * r)]), f, i, rau=8)
            bahn(c, [(20, 60), (400, 110)], GOLD, 6, 22, 2); bahn(c, [(420, 220), (130, 290)], GOLD, 34, 8, 3); brand(c, 130, 290, 46, 4)
        elif k == 'g_masse':   # a heavy round denting steel
            tempo(c, 90, '#ffd078', 5, 190, 7)
            poly(c, [(420, 0), (640, 0), (640, 345), (430, 345)], '#5f6e8e', 1, rau=4)
            poly(c, [(428, 40), (520, 90), (548, 170), (516, 250), (430, 310), (462, 170)], '#2a3248', 2, rau=3)
            poly(c, [(444, 80), (505, 115), (525, 170), (500, 228), (446, 265), (474, 170)], '#a9bbd0', 3, rau=3)
            for i, (x, y) in enumerate(((560, 40), (600, 140), (575, 270), (520, 320))): bahn(c, [(500, 170), (x, y)], ('#1b1d38', '#2a3248', '#d5e2ff'), 12, 3, 20 + i)
            patrone(c, 180, 185, 300, -2, 8); brand(c, 482, 182, 52, 3)
        elif k == 'g_resonanz':
            for i, r in enumerate((160, 118, 76)): ring(c, 300, 170, r * 1.5, r * .96, BLAU if i != 1 else GOLD, 18 - i * 3, i)
            robot(c, 245, 75, 200)
        elif k == 'g_feuer':
            for i in range(9): flamme(c, 60 + i * 60, 330, 150 + 90 * math.sin(i * 1.3) ** 2, (i - 4) * 4, i)
            ring(c, 300, 120, 170, 46, HEISS, 20, 1); ring(c, 300, 200, 120, 34, GOLD, 16, 2)
        elif k == 'g_leben':
            for s in (-1, 1):
                for i in range(5): poly(c, [(300 + s * 40, 180), (300 + s * (250 - i * 26), 50 + i * 52), (300 + s * (210 - i * 26), 100 + i * 52)], ('#ffc53d', '#ffd078', '#ee792a')[i % 3], i + (s + 1) * 9)
            herz(c, 300, 180, 84, 30)
        elif k == 'g_spiegel':
            poly(c, [(300, 10), (330, 8), (322, 332), (292, 334)], '#d5e2ff', 1); funke(c, 'funke_ziel', 40, 30, 310)
            f = figur('funke_ziel').transpose(Image.FLIP_LEFT_RIGHT); o = Image.new('RGBA', f.size, rgb('#4da3ff') + (255,)); o = Image.blend(f, o, .6); o.putalpha(f.getchannel('A').point(lambda v: int(v * .7))); setze(c, o, 300, 350, 40)
        elif k == 'g_chaos':
            for i, f in enumerate(('#d8352a', '#ee792a', '#ffc53d', '#2fd0a0', '#4da3ff', '#a45cff')):
                a = i * 60; poly(c, dreh(300, 175, a, [(40, -30), (170, -52), (185, 0), (150, 40)]), f, i, rau=5)
            muenze(c, 300, 175, 70, 9, ('#3d1c2c', '#fff0d6', '#ffffff'))
        elif k == 'g_leere':
            for i, (f, r) in enumerate((('#5a2a9a', 1.0), ('#a45cff', .72), ('#211b38', .52), ('#05030f', .36))): poly(c, oval(300, 170, 210 * r, 135 * r), f, i, rau=6)
            for i, (x, y) in enumerate(((60, 40), (470, 210), (110, 230))): robot(c, x, y, 110); spur(c, x + 40, y + 55, 300 + (x - 300) * .3, 170 + (y - 170) * .3, LILA, 18, i)
        elif k == 'g_ewig':
            ring(c, 300, 170, 150, 140, GOLD, 24, 1); flamme(c, 300, 262, 200, 0, 3)
            for i in range(12): a = i * math.tau / 12; bahn(c, [(300 + 168 * math.cos(a), 170 + 158 * math.sin(a)), (300 + 196 * math.cos(a), 170 + 184 * math.sin(a))], GOLD, 10, 4, i)
        else: return False
        return True
    return R, FARBE
