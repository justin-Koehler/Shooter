import sys, os; HIER=os.path.dirname(os.path.abspath(__file__)); AUS=os.environ.get('SCHMIER','/tmp'); sys.path.insert(0,HIER)
import numpy as np, bpy, types
from gemeinsam import leeren; leeren()
from held_studio import *; from held_koerper import netz, normalen, norm
from mathutils import Vector; from mathutils.kdtree import KDTree
import chalk_leib as L, chalk_kopf as K, chalk_malen as M
k=L.koerper('ruhe' not in sys.argv); st=3
mi=[a[6:] for a in sys.argv if a[:6]=='mimik=']
t0=None
if mi:
    t0=K.kopf(k,st)[0][0]; lid0=np.concatenate([k.fein(n,1)[0] for n in sorted(k.F) if 'eyelashes-2' in n]); k0=(k.fein('body',2)[0],); k.V=k.V+K.mimik(k,K.MIMIK[mi[0]])
te,S,au=K.kopf(k,st)
if 'mund' in sys.argv: te=[t for t in te if t.name in('gesicht','zahn') or t.name[:4]=='auge']
BLICK=(.42,-.05) if mi else (.0,-.0)
for q in 'lr':
    c,bl,r_=au[q]; b2=np.array(bl)+np.array([BLICK[0],0,BLICK[1]]); au[q]=(c,b2/np.linalg.norm(b2),r_)
w=k.maske_fein('mpfb_lips.jpg',stufen=2); X=k.fein('body',2)[0] if t0 is None else k0[0]; g=X[:,2]>1.4; LP,LW=X[g],w[g]; kd=KDTree(len(LP)); [kd.insert(Vector(p),i) for i,p in enumerate(LP)]; kd.balance()
o,R,ko,e=k.ort['head'],k.R['head'],k.kopf['head'],k.punkt('joint-l-eye')
def lippen(P):
    a=np.zeros(len(P)); z=(P-o)@R+ko
    for i in np.nonzero((z[:,2]<e[2]-.04)&(z[:,2]>e[2]-.09)&(np.abs(z[:,0])<.05)&(z[:,1]<e[1]+.03))[0]: q=kd.find_n(Vector(P[i]),3); b=np.array([1/(x[2]+1e-5) for x in q]); a[i]=(b*LW[[x[1] for x in q]]).sum()/b.sum()
    return a
lid=np.concatenate([k.fein(n,1)[0] for n in sorted(k.F) if 'eyelashes-2' in n])
ms=dict(o=o,R=R,ko=ko,auge=e,augen=au,ohr=k.ohr,mund=-.0565,lippen=lippen,lid=lid if t0 is None else lid0)
mt=bpy.data.materials.new('v'); mt.use_nodes=True; nt=mt.node_tree; b=nt.nodes['Principled BSDF']; a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name='F'; nt.links.new(a.outputs['Color'],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.78
ma=bpy.data.materials.new('ag'); ma.use_nodes=True; nt=ma.node_tree; b=nt.nodes['Principled BSDF']; a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name='F'; nt.links.new(a.outputs['Color'],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.12
sl=lambda c: np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
n_=0
for i,t in enumerate(te):
    N=normalen(t.P,t.T); ao=np.ones(len(t.P)); m=t.mat[0]
    if m=='haut': P0=t.P if t0 is None else t0.P; F=M.haut(P0,normalen(P0,t.T),ao,np.ones(len(t.P)),ms)[0]
    elif m=='auge': F=M.augen(t.P,ms)[0]
    elif m in('haar','haar2'):
        par=getattr(t,'par',np.zeros((len(t.P),2))); ao=np.clip(.1+1.5*par[:,0],0,1) if t.name=='haar' else np.full(len(t.P),.1 if t.name=='kappe' else 1); F=M.haar(t.P,N,ao,par[:,0],par[:,1],float(i),float(m=='haar2'),1)[0]
    else: F=np.tile(M.hexf('EFE6D8' if m=='zahn' else 'E8B040'),(len(t.P),1))
    ob=netz('o%d'%i,t.P,t.T,ma if m=='auge' else mt); c=ob.data.color_attributes.new('F','FLOAT_COLOR','POINT'); c.data.foreach_set('color',np.concatenate([sl(np.clip(F,0,1)),np.ones((len(F),1))],1).reshape(-1)); n_+=1
P,Q,T=k.fein('body',2); import held_koerper as HK
Pk,_,Tk=HK.schnitt(P,Q,T,k.kopf['neck_01'][2]-.05-Q[:,2]); sh=netz('leib',Pk,Tk,mt); c=sh.data.color_attributes.new('F','FLOAT_COLOR','POINT'); c.data.foreach_set('color',np.tile([.02,.018,.03,1.],(len(Pk),1)).reshape(-1))
studio('c9b4b4',(.75,.55,.38),(.75,.58,.42),haupt=(1.0,.86,.68),kraft=.62,umgebung=.30)
bg=bpy.context.scene.world.node_tree.nodes['Background']; bpy.context.scene.render.film_transparent=True
bg.inputs['Color'].default_value=(.42,.34,.62,1); bpy.data.objects['kehle'].hide_render=True; bpy.data.objects['kehle'].visible_diffuse=False; bpy.data.objects['kehle'].visible_glossy=False
from PIL import Image
from mathutils import Matrix
PROBE=14 if 'mund' in sys.argv else 5; exec(open(os.path.join(HIER,'chalk_deck.py')).read()); decken(AUS+'/dk%s.png'%(mi[0] if mi else ''),k.R['head'],k.mit('head',e*[0,1,1]),int(__import__('os').environ.get('SPP','16')),PROBE,(2,) if mi or 'mund' in sys.argv else (0,1,2))
