# python3 werkzeuge/kartenbilder.py <folder of kartenbilder.mjs>  ->  zeichen/karten/*.webp
import sys, os
from PIL import Image, ImageChops
q, z = sys.argv[1], 'zeichen/karten'; os.makedirs(z, exist_ok=True)
for n in ['story', 'frei', 'infinity', 'koop']:
    if os.path.exists(f'{q}/h_{n}.png'): Image.open(f'{q}/h_{n}.png').convert('RGB').resize((600, 806), Image.LANCZOS).save(f'{z}/{n}.webp', quality=80, method=6)
# the partner as a dark shape with a golden and a violet edge (his own model is still being built)
if os.path.exists(f'{q}/v_ballast_0.png'):
    a, b = (Image.open(f'{q}/v_ballast_{i}.png').convert('RGB') for i in (0, 1)); al = ImageChops.invert(ImageChops.subtract(b, a).convert('L')); W = Image.new('RGBA', al.size, (0, 0, 0, 0))
    for f, x, y in [((163, 68, 255), -7, 1), ((255, 200, 87), 7, -3)]: W.paste(Image.new('RGBA', al.size, f + (255,)), (0, 0), ImageChops.offset(al, x, y))
    k = a.convert('L').point(lambda v: min(255, v)); W.paste(Image.merge('RGBA', [k.point(lambda v, c=c: int(c + v * 0.16)) for c in (30, 14, 62)] + [al]), (0, 0), al)
    W = W.crop(W.getbbox()); W.thumbnail((620, 640), Image.LANCZOS); W.save(f'{z}/ballast.webp', quality=80, method=6)
for n in ['ruhig', 'helm', 'riss', 'ziel']:
    if not os.path.exists(f'{q}/v_{n}_0.png'): continue
    a, b = (Image.open(f'{q}/v_{n}_{i}.png').convert('RGB') for i in (0, 1))
    al = ImageChops.invert(ImageChops.subtract(b, a).convert('L')); a.putalpha(al); a = a.crop(al.point(lambda v: 255 if v > 12 else 0).getbbox())
    a.thumbnail((620, 640), Image.LANCZOS); a.save(f'{z}/funke-{n}.webp', quality=82, method=6)
