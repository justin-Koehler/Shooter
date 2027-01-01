"""Netz auf n Dreiecke vereinfachen (gemeinsam für die bemalten Köpfe)."""
import numpy as np
import bpy


def weniger(v, t, n):
    me = bpy.data.meshes.new('x'); me.from_pydata(v.tolist(), [], t.tolist()); me.update(); o = bpy.data.objects.new('x', me); bpy.context.scene.collection.objects.link(o)
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, n / len(t)); m.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
    a = np.array([q.co[:] for q in e.vertices]); b = np.array([q.vertices[:] for q in e.loop_triangles]); bpy.data.objects.remove(o); return a, b
