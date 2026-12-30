"""Schaubilder für Funke (Cycles): neutrales Grau, immer dasselbe Licht."""
import os, math
import numpy as np
import bpy
from mathutils import Vector

WERTE = {'stoff': (.88, 0), 'leder': (.52, 0), 'gummi': (.85, 0), 'metall': (.34, .75), 'stahl': (.50, .55), 'lack': (.42, .06), 'haut': (.64, 0), 'haar': (.60, 0), 'kunst': (.60, .05), 'glas': (.08, .2), 'auge': (.10, 0), 'matt': (.6, .05), 'chrom': (.15, .9), 'panzer': (.6, .05)}


def stoffe():
    for m in bpy.data.materials:
        art = m.name.rsplit('_', 1)[0]
        if not m.use_nodes or 'Principled BSDF' not in m.node_tree.nodes or m.name == 'grund': continue
        b = m.node_tree.nodes['Principled BSDF']
        r, me = WERTE.get(art, (.6, 0)); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = me
        for t in m.node_tree.nodes:
            if t.type == 'TEX_IMAGE' and art == 'auge' and t.image.colorspace_settings.name != 'Non-Color':                     # Augen leben: etwas Eigenlicht
                m.node_tree.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .15
        if art.startswith(('leucht', 'licht')):
            b.inputs['Emission Color'].default_value = m.diffuse_color; b.inputs['Emission Strength'].default_value = 1.6


def buehne(proben=32):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = proben; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'; sc.render.threads_mode = 'AUTO'
    sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'
    w = bpy.data.worlds.new('welt'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.50, .52, .56, 1); bg.inputs['Strength'].default_value = .75
    sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'
    bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, -.0005)); g = bpy.context.active_object; g.name = 'grund'; g.is_shadow_catcher = True
    e = bpy.data.objects.new('lichter', None); sc.collection.objects.link(e)

    def licht(ort, kraft, farbe, gr, ziel=(0, 0, 1.05)):
        ld = bpy.data.lights.new('l', 'AREA'); ld.energy = kraft; ld.color = farbe; ld.size = gr
        l = bpy.data.objects.new('l', ld); sc.collection.objects.link(l); l.location = ort; l.parent = e
        l.rotation_euler = (Vector(ziel) - Vector(ort)).to_track_quat('-Z', 'Y').to_euler()
    licht((-2.2, -3.2, 3.3), 260, (1, .955, .88), 1.3); licht((3.2, -2.4, 1.6), 60, (.78, .86, 1), 2.2)
    licht((2.4, 2.8, 2.7), 240, (.80, .90, 1), 1.2); licht((-2.6, 2.4, 2.0), 110, (1, .88, .76), 1.2)
    return e


def grund(pfad, silhouette=None):
    """Legt das Bild auf neutrales Grau; silhouette: zusätzlich nur die Figur schwarz auf hell."""
    from PIL import Image
    im = Image.open(pfad).convert('RGBA'); a = np.asarray(im, float) / 255; h, w = a.shape[:2]
    y, x = np.mgrid[0:h, 0:w]; v = .60 + .07 * np.exp(-(((x / w - .5) / .5) ** 2 + ((y / h - .45) / .5) ** 2)); b = np.stack([v, v, v * 1.01], -1)
    Image.fromarray(((a[..., :3] * a[..., 3:] + b * (1 - a[..., 3:])).clip(0, 1) * 255).astype(np.uint8)).save(pfad)


def knipse(pfad, grad, breite, hoehe, mitte=(0, 0, .93), hoch=2.05, steig=4.0, lichter=None, brenn=85):
    """grad 0 = von vorn, 90 = seine linke Seite, 180 = hinten; hoch = sichtbare Höhe in m. Das Licht dreht mit der Kamera."""
    sc = bpy.context.scene; sc.render.resolution_x, sc.render.resolution_y = breite, hoehe
    cam = bpy.data.cameras.new('cam'); cam.lens = brenn; cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 24
    o = bpy.data.objects.new('cam', cam); sc.collection.objects.link(o)
    d = hoch * brenn / 24; a, b = math.radians(grad), math.radians(steig); m = Vector(mitte)
    o.location = m + Vector((math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b))) * d
    o.rotation_euler = (m - o.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o
    if lichter is not None: lichter.rotation_euler = (0, 0, a)
    sc.render.filepath = pfad; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o, do_unlink=True); grund(pfad)


# ------------------------------------------------------------------------------------------------ python3 funke_schau.py <Ordner> [altes helden.glb]

def _leer():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def _schrift(im, texte):
    from PIL import ImageDraw, ImageFont
    from funke_schrift import SCHRIFT
    d = ImageDraw.Draw(im); f = ImageFont.truetype(SCHRIFT[0], 60)
    for x, t in texte: d.text((x, 34), t, fill=(30, 30, 34), font=f, anchor='mt')
    return im


def silhouette(pfad, ziel):
    from PIL import Image
    a = Image.open(pfad).getchannel('A').point(lambda v: 255 if v > 200 else 0)
    im = Image.new('RGB', a.size, (214, 214, 216)); im.paste((8, 8, 10), mask=a); im.save(ziel)


def main(ordner, alt=None):
    from PIL import Image
    import helden_funke as H
    os.makedirs(ordner, exist_ok=True); p = lambda n: os.path.join(ordner, n + '.png'); hoch, breit, steig = 1400, 960, 4
    _leer(); H.funke(H.LAUF); stoffe(); L = buehne(72)
    knipse(p('pose'), -38, 1240, hoch, (0, 0, .94), 2.08, steig, L)
    _leer(); H.funke(); stoffe(); L = buehne(72); mi = (0, 0, .93)
    for n, g in (('vorn', -8), ('dreiviertel', -36), ('seite', 90), ('hinten', 180)): knipse(p(n), g, breit, hoch, mi, 2.0, steig, L)
    knipse(p('gesicht'), -16, 1300, hoch, (-.075, 0, 1.655), .46, 3, L)
    bpy.data.objects['grund'].hide_render = True; bpy.context.scene.cycles.samples = 4
    roh = grund; globals()['grund'] = lambda q: silhouette(q, q); knipse(p('silhouette'), -8, breit, hoch, mi, 2.0, steig, L); globals()['grund'] = roh
    B = [Image.open(p(n)) for n in ('vorn', 'seite', 'hinten', 'pose')]; b = Image.new('RGB', (sum(i.width for i in B), hoch)); x = 0
    for i in B: b.paste(i, (x, 0)); x += i.width
    b.save(p('blatt'))
    if alt:                                                                  # altes Modell im selben Licht
        _leer(); bpy.ops.import_scene.gltf(filepath=alt)
        for o in list(bpy.data.objects):
            w = o
            while w.parent: w = w.parent
            if not w.name.startswith('held_funke'): o.hide_render = True
        for m in bpy.data.materials:
            art, h = m.name.split('.')[0].rsplit('_', 1); c = tuple((int(h[k:k + 2], 16) / 255) ** 2.2 for k in (0, 2, 4)); m.diffuse_color = (*c, 1); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*c, 1)
        WERTE['matt'] = (.85, 0); stoffe(); L = buehne(72); knipse(p('alt'), -36, breit, hoch, mi, 2.0, steig, L)
        v = Image.new('RGB', (2 * breit, hoch)); v.paste(Image.open(p('alt')), (0, 0)); v.paste(Image.open(p('dreiviertel')), (breit, 0)); _schrift(v, ((breit // 2, 'ALT'), (breit * 3 // 2, 'NEU'))).save(p('vergleich'))


if __name__ == '__main__':
    import sys
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    main(*sys.argv[1:])
