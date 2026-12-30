"""Funke 3.0, Schritt 1: heutige Figur in neutraler Haltung, 1,80 m, jedes Teil einzeln. Ablage $SCHMIER/funke3/neutral.blend.

Braucht KOERPER_DATEN (siehe funke_gesicht.py). Danach funke_skelett.py."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
S_ = os.path.join(os.environ.get('SCHMIER', '/tmp'), 'funke3/'); os.makedirs(S_, exist_ok=True)
import math
import numpy as np, bpy
from funke_form import A,norm
import funke_gesicht as G, helden_funke as H, funke_maske as MA, funke_kopf3 as KO, funke_hand as HA, funke_malen as M, funke_koerper as K, funke_schau as S
S._leer(); H.KO = MA.KO = KO
H.SPAR=1.1
HA.GRIFF=HA.hand_locker((.22,.30,.22),.12)
d=lambda s:norm(A(s*.66,-.04,-.75))
W=lambda s:A(s*K.SCHULTER,.004,K.SZ)+d(s)*.548
H.STAND.update(becken=(0,0,0),brust=(0,0,0),schub=(0,0,0),kopf=(0,0,0),
  hand_l=tuple(W(1)),pol_l=(0,1,0),hand_l_d=tuple(d(1)),hand_l_n=(.75,0,.66),finger=(.22,.30,.22),
  griff=tuple(W(-1)),lauf=tuple(d(-1)),oben=(-.75,0,.66),pol_r=(0,1,0),
  fuss_r=(-.140,.010,.112,-7),fuss_l=(.140,.010,.112,7),knie_r=(-.08,-1,0),knie_l=(.08,-1,0))
teile=[];orig=M.objekt
def objekt(name,netze,pivot,bild,normal=None):
    g={}
    for m in netze: g.setdefault(m.name,[]).append(m)
    for n,l in g.items():
        o=orig(name+'__'+n,l,(0,0,0),bild,normal);teile.append(o)
        if n in('gesicht','braue','zahn'):                         # Mimik als Vektor je Punkt mitführen, funke_skelett.py macht Formen daraus
            Q=np.concatenate([m.Q for m in l]);f=G.form_an(Q)
            if n=='zahn':f={a:np.concatenate([z[2][a] for z in G.lade()['zaehne']]) for a in f}
            for a,D in f.items():x=o.data.attributes.new('mimik_'+a,'FLOAT_VECTOR','POINT');x.data.foreach_set('vector',(D*1.12).astype(np.float32).ravel())
    return orig(name,netze,pivot,bild,normal)
M.objekt=objekt;M.EIGEN=True
blatt_=M.blatt
def blatt(netze,*a,**kw):
    for m in netze:
        if m.name=='unterarm':m.art='stoff';m.farbe='2c3350';m.mal=m.nach=None          # Unterziehärmel statt nackter Haut, sonst klafft das Handgelenk
    return blatt_(netze,*a,**kw)
M.blatt=blatt
M.verdecktes_weg=lambda l:l
w,o,_=H.funke()
for x in list(bpy.data.objects):
    if x not in teile: bpy.data.objects.remove(x,do_unlink=True)

from mathutils import Matrix
def bb(o): return [f(v.co.z for v in o.data.vertices) for f in (min,max)]
ge=[t for t in teile if t.name=='kopf__gesicht'][0]; k=1.80/bb(ge)[1]; print('FAKTOR',k)
HELM={'helm','kamm','helmband','schild','schildrand','neun','lampe','linse','halter','visierglas','visierrahmen','scharnier'}
UM={'mantel':'jacke','bund':'hosenbund','schild':'emblem','schildrand':'emblem_rand','neun':'neun','ruecken':'nasenruecken'}
KL={'mantel','kragen','halstuch','shirt','bund','aermel','stulpe'}
sc=bpy.context.scene.collection
kol={}
def K_(n):
    if n not in kol: kol[n]=bpy.data.collections.new(n);sc.children.link(kol[n])
    return kol[n]
for t in teile:
    g,n=t.name.split('__',1);n=n.split('.')[0]
    t.data.transform(Matrix.Scale(k,4))
    for x in t.data.attributes:
        if x.name[:6]=='mimik_':
            D=np.zeros(len(x.data)*3,np.float32);x.data.foreach_get('vector',D);x.data.foreach_set('vector',D*k)
    if g=='waffe': bpy.data.objects.remove(t,do_unlink=True);continue
    seite=g[-2:] if g[:3] in('arm','bei') else ''
    c={'kopf':'2 Helm' if n in HELM else '1 Gesicht und Haare','maske':'3 Maske','glut_maske':'3 Maske','axt':'8 Axt'}.get(g)
    if not c:
        c='4 Jacke und Oberteil' if n in KL else '5 Handschuhe und Unterarme' if g[:3]=='arm' else '6 Hose' if n in('hosenbein','tasche','klappe','lasche','werkzeug','knieschale','knieschoner','kniegurt') else '7 Stiefel' if g[:3]=='bei' else '9 Ausruestung'
    if n=='aufnaeher' : c='4 Jacke und Oberteil'
    pre='helm_' if g=='kopf' and n in HELM and n!='helm' else 'maske_' if g=='maske' and n!='maske' else 'stiefel_' if c[0]=='7' and n!='stiefel' else ''
    t.name=pre+UM.get(n,n)+seite; t.data.name=t.name
    for q in list(t.users_collection): q.objects.unlink(t)
    K_(c).objects.link(t)
for c in sorted(kol): sc.children.unlink(kol[c]);sc.children.link(kol[c])
zs=0
for c in sorted(kol):
    z=sum(len(o.data.polygons) for o in kol[c].objects);zs+=z;print(c,z,sorted(o.name for o in kol[c].objects))
print('SUMME',zs)
u=bpy.context.scene.unit_settings;u.system='METRIC';u.scale_length=1
S.stoffe()
bpy.ops.outliner.orphans_purge(do_recursive=True)
for i in bpy.data.images: print(i.name,i.size[:]); i.pack()
bpy.ops.wm.save_as_mainfile(filepath=S_ + 'neutral.blend',compress=True)
