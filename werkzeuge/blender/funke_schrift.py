"""Schrift, Nähte und Zeichen als Masken auf Körperkoordinaten (Meter)."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

SCHRIFT = [p for p in ('/usr/share/fonts/truetype/liberation/LiberationSansNarrow-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
                       '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') if os.path.exists(p)]
_fertig = {}


def _maske(t):
    if t not in _fertig:
        f = ImageFont.truetype(SCHRIFT[0], 160) if SCHRIFT else ImageFont.load_default()
        b = f.getbbox(t); im = Image.new('L', (b[2] - b[0] + 20, b[3] - b[1] + 20), 0)
        ImageDraw.Draw(im).text((10 - b[0], 10 - b[1]), t, 255, font=f, stroke_width=2, stroke_fill=255)
        _fertig[t] = np.asarray(im, float) / 255
    return _fertig[t]


def text(t, u, v, hoehe, richtung=1):
    """Deckung 0..1 des Texts an (u, v), Mitte im Ursprung; richtung −1 = u läuft gegen die Leserichtung."""
    M = _maske(t); h, w = M.shape; k = (h - 20) / hoehe
    return ndimage.map_coordinates(M, [h / 2 - v * k, w / 2 + richtung * u * k], order=1, cval=0)


def naht(c, d, s, farbe, wo=True, l=0.0085, b=0.0011):
    """Steppnaht: d Abstand zur Linie, s Weg entlang."""
    h = np.array([int(farbe[k:k + 2], 16) / 255 for k in (0, 2, 4)])
    m = (np.abs(d) < b) & ((s / l) % 1 < 0.62) & wo
    n = (np.abs(d) < b * 1.9) & ~m & wo
    return np.where(m[:, None], h, np.where(n[:, None], c * 0.80, c))


def neun(u, v, h):
    return text('9', u, v, h)
