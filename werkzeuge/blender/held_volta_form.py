"""Turned parts for Volta (insulators, coils, toroid, goggle cups): a profile revolved around an axis."""
import math
import bmesh
from mathutils import Vector
from waffe import _obj, weich


def drehteil(name, profil, a, d, material, ecken=20, zu=False, winkel=50):
    """Revolve profil [(radius, height along d)] around the axis through a. Radius 0 at an end closes it in a point;
    otherwise the ends get flat caps. zu=True: the profile is a closed loop (torus), no caps."""
    a, d = Vector(a), Vector(d).normalized()
    q = d.orthogonal().normalized(); w = d.cross(q)
    bm = bmesh.new()
    ringe = []
    for r, h in profil:
        if r <= 1e-5:
            ringe.append([bm.verts.new(a + d * h)])
            continue
        ringe.append([bm.verts.new(a + d * h + (q * math.cos(2 * math.pi * i / ecken) + w * math.sin(2 * math.pi * i / ecken)) * r) for i in range(ecken)])
    paare = list(zip(ringe[:-1], ringe[1:])) + ([(ringe[-1], ringe[0])] if zu else [])
    for A, B in paare:
        if len(A) == 1 and len(B) == 1:
            continue
        if len(A) == 1:
            for i in range(ecken):
                bm.faces.new((A[0], B[i], B[(i + 1) % ecken]))
        elif len(B) == 1:
            for i in range(ecken):
                bm.faces.new((A[i], B[0], A[(i + 1) % ecken]))
        else:
            for i in range(ecken):
                bm.faces.new((A[i], B[i], B[(i + 1) % ecken], A[(i + 1) % ecken]))
    if not zu:
        for R in (ringe[0], ringe[-1]):
            if len(R) > 2:
                bm.faces.new(R)
    return weich(_obj(name, bm, material), winkel)


def torus(name, mitte, d, R, r, material, ecken=24, quer=10):
    pr = [(R + r * math.cos(2 * math.pi * j / quer), r * math.sin(2 * math.pi * j / quer)) for j in range(quer)]
    return drehteil(name, pr, mitte, d, material, ecken, zu=True, winkel=80)
