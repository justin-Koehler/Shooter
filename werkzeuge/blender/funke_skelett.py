"""Funke 3.0, Schritt 2: Form C und Skelett (28 Knochen, Namen wie Ori und Chalk). Gewichte aus der neutralen Haltung.

Liest $SCHMIER/funke3/neutral.blend, schreibt skelett.blend."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
S_ = os.path.join(os.environ.get('SCHMIER', '/tmp'), 'funke3/'); os.makedirs(S_, exist_ok=True)
import bpy, numpy as np
import funke_hand as HA
from mathutils import Vector
from funke_form3 import FASS, SX, SZ, k, st, bereich, forme, H0
bpy.ops.wm.open_mainfile(filepath=S_ + 'neutral.blend')
f=FASS['C'];MESH=[o for o in bpy.data.objects if o.type=='MESH']
vec=lambda o:np.array([v.co[:] for v in o.data.vertices])
import bmesh                                                       # verdecktes Hemd weg: sichtbar ist nur der Ausschnitt
def stutze(n,sicht):
    me=bpy.data.objects[n].data;b=bmesh.new();b.from_mesh(me);bmesh.ops.delete(b,geom=[f for f in b.faces if not any(sicht(v.co) for v in f.verts)],context='FACES');b.to_mesh(me);b.free()
stutze('shirt',lambda c:c.y<0 and abs(c.x)<.115 and c.z>1.16)
ALT={o.name:vec(o) for o in MESH}                                   # Lage vor dem Formen: daraus die Gewichte
# ---- Gelenke in der neutralen Haltung
d={s:np.array([s*.66,-.04,-.75])/np.linalg.norm([.66,.04,.75]) for s in(1,-1)}
G={'rumpf':(0,.01,.925),'bauch':(0,.01,1.01),'brust':(0,.012,1.13),'hals':(0,.012,1.475),'kopf':(0,.005,1.545)}
EL={'rumpf':None,'bauch':'rumpf','brust':'bauch','hals':'brust','kopf':'hals'};ART={n:'r' for n in G};ART['kopf']=ART['hals']='k'
FING={}
for s,n in((1,'l'),(-1,'r')):
    S0=np.array([s*SX,.004,SZ]);H=S0+d[s]*.531
    J=HA.hand_locker((.22,.30,.22),.12);x=d[s];z=np.array([s*.75,0,.66]);z=z-x*(z@x);z/=np.linalg.norm(z);y=-np.cross(z,x) if s>0 else np.cross(z,x);sk=k*(1.08 if s>0 else 1.10)
    FING[n]={q:[H+(np.stack([x,y,z],1)*sk)@np.array(p) for p in J[q]] for q in('zeige','mittel','ring','klein','daumen')}
    mi=np.mean([FING[n][q] for q in('zeige','mittel','ring','klein')],0)
    for b,p,el,t in(('schulter',(s*.05,.004,1.40),'brust','r'),('arm',S0,'schulter_','a'),('unterarm',S0+d[s]*.286+np.array([0,.012,0]),'arm_','a'),('hand',H,'unterarm_','a'),('finger',mi[0],'hand_','a'),('spitzen',mi[1],'finger_','a'),('daumen',FING[n]['daumen'][1],'hand_','a'),
                    ('bein',(s*.108,.004,.90),'rumpf','b'),('schenkel',(s*.130,-.045,.487),'bein_','b'),('fuss',(s*.136,.012,.108),'schenkel_','s')):
        G[b+'_'+n]=p;EL[b+'_'+n]=el+(n if el[-1]=='_' else '');ART[b+'_'+n]=t
G['waffe']=G['hand_r']+d[-1]*.075;EL['waffe']='hand_r';ART['waffe']='a'
G['axt']=(.05,.24,1.27);EL['axt']='brust';ART['axt']='r';G['maske']=(0,-.08,1.52);EL['maske']='kopf';ART['maske']='k'
NA=list(G);IX={n:i for i,n in enumerate(NA)}
# Gelenke mitformen: über Hilfspunkte in Netzen der passenden Gruppe
helf={'r':'1hilf','a':'1hilf','b':'6','s':'7','k':'1'}
def punkt(n,koll,name,p):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(p)],[],[]);o=bpy.data.objects.new(name,me);[c for c in bpy.data.collections if c.name[0]==koll][0].objects.link(o);return o
PK={}
for n in NA:
    s='_l' if n.endswith('_l') else '_r';t=ART[n]
    PK[n]=punkt(n,{'r':'9','a':'5','b':'6','s':'7','k':'3'}[t],'gelenk_'+n+('' if n[-2:]==s else s),G[n])
forme(f)
GE={n:np.array(PK[n].data.vertices[0].co) for n in NA}
for o in PK.values():bpy.data.objects.remove(o,do_unlink=True)
def kette(z):
    w=np.zeros((len(z),len(NA)));a=st(.95,1.06,z);b=st(1.06,1.20,z);w[:,IX['rumpf']]=1-a;w[:,IX['bauch']]=a*(1-b);w[:,IX['brust']]=a*b;return w
def armw(V,n,s):
    S0=np.array([s*SX,.004,SZ]);t=(V-S0)@d[s];w=np.zeros((len(V),len(NA)));e=st(.235,.337,t);h=st(.505,.555,t)
    w[:,IX['arm_'+n]]=1-e;w[:,IX['unterarm_'+n]]=e*(1-h);w[:,IX['hand_'+n]]=e*h;return w,t
def handw(V,n,s):
    w,t=armw(V,n,s);H=np.array(G['hand_'+n])
    def ab(P,L):
        best=np.full(len(P),9.);u=np.zeros(len(P))
        for i in range(3):
            a,b=L[i],L[i+1];q=np.clip((P-a)@(b-a)/((b-a)@(b-a)),0,1);r=np.linalg.norm(P-a-q[:,None]*(b-a),axis=1);m=r<best;best[m]=r[m];u[m]=i+q[m]
        return best,u
    F=[ab(V,FING[n][q]) for q in('zeige','mittel','ring','klein')];df=np.min([x[0] for x in F],0);uf=np.choose(np.argmin([x[0] for x in F],0),[x[1] for x in F]);dd,ud=ab(V,FING[n]['daumen'])
    vor=(V-H)@d[s];kn=np.mean([(FING[n][q][0]-H)@d[s] for q in('zeige','mittel','ring','klein')])
    fi=st(kn-.012,kn+.014,vor);sp=fi*st(.75,1.25,uf);da=(1-st(-.006,.006,dd-df))*st(.6,1.3,ud);fi=fi*(1-da);sp=sp*(1-da)
    hw=w[:,IX['hand_'+n]].copy();w[:,IX['hand_'+n]]=hw*(1-fi)*(1-da);w[:,IX['finger_'+n]]=hw*(fi-sp);w[:,IX['spitzen_'+n]]=hw*sp;w[:,IX['daumen_'+n]]=hw*da;return w
def schulterfeld(V,w):
    """Jacke, Hemd und Ärmel teilen dieselbe Regel: Brust, Schulter, Arm nur nach dem Ort, sonst reißen die Lagen auseinander."""
    for s_,q_ in((1,'l'),(-1,'r')):
        a_,t=armw(V,q_,s_);x=V[:,0]*s_;S0=np.array([s_*SX,.004,SZ]);r=np.linalg.norm(V-S0-np.clip(t,0,None)[:,None]*d[s_],axis=1)-.35*np.clip(-t,0,None);unten=np.clip((V-S0)@np.array([-.75*s_,0,-.66]),0,None);nah=1-st(.105,.165,r+.55*unten)*st(-.02,.06,t)
        seite=st(.10,.20,x)*nah;arm=(st(-.075,.115,t)*seite)[:,None];sch=(st(-.17,-.02,t)*st(.08,.20,x)*(1-st(.12,.24,r))*.55)[:,None]
        w=w*(1-np.maximum(arm,sch))+eins('schulter_'+q_,len(V))*np.maximum(sch-arm,0)+a_*arm
    return w
def hueftfeld(V,k_=1.):
    """Hose und Jackensaum teilen dieselbe Regel."""
    h=(1-st(.78,.96,V[:,2]))*k_;l=st(-.075,.075,V[:,0]);return h,l
def eins(n,m):w=np.zeros((m,len(NA)));w[:,IX[n]]=1;return w
def gewicht(o):
    V=ALT[o.name];c=bereich(o);n=o.name.split('.')[0];s=1 if n.endswith('_l') else -1;q='l' if s>0 else 'r';m=len(V)
    if c in(1,2,3):
        if n=='gesicht':h=st(1.46,1.53,V[:,2])[:,None];return eins('kopf',m)*h+(eins('hals',m)*.6+eins('brust',m)*.4)*(1-h)
        if n=='maske_atemschlauch':w=st(.02,.16,np.linalg.norm(V-np.array([.176*k,-.1*k,1.455]),axis=1))[:,None];return eins('maske',m)*w+eins('brust',m)*(1-w)
        return eins('maske' if c==3 else 'kopf',m)
    if c==5 or n.startswith(('aermel','stulpe','aufnaeher_l')):
        w=handw(V,q,s) if n.startswith(('handschuh','knoechel','polster')) else armw(V,q,s)[0]
        if n.startswith(('schnalle','niete','hitze','armschutz','aufnaeher')):w=np.repeat(w.mean(0)[None],m,0)
        if n.startswith('aermel'):
            t=armw(V,q,s)[1];w=schulterfeld(V,kette(V[:,2]));a_=st(.06,.16,t)[:,None];w=w*(1-a_)+armw(V,q,s)[0]*a_
        return w
    if c==6:
        h,l=hueftfeld(V);l=l if s>0 else 1-l;l=1-(1-l)*st(.74,.88,V[:,2]);kn=1-st(.42,.56,V[:,2]);p='r' if q=='l' else 'l';w=np.zeros((m,len(NA)));w[:,IX['rumpf']]=1-h;w[:,IX['bein_'+q]]=h*(1-kn)*l;w[:,IX['bein_'+p]]=h*(1-l);w[:,IX['schenkel_'+q]]=h*kn*l
        if not n.startswith(('hosenbein','kniegurt')):w=np.repeat(w.mean(0)[None],m,0)
        return w
    if c==7:
        z=V[:,2] if not n.startswith('stiefel_schnalle') else np.full(m,V[:,2].mean());h=st(.13,.25,z)[:,None];return eins('fuss_'+q,m)*(1-h)+eins('schenkel_'+q,m)*h
    if c==8:return eins('axt',m)
    if n in('kragen',):return eins('brust',m)
    if n=='halstuch':h=(st(1.42,1.52,V[:,2])*.7)[:,None];return eins('hals',m)*h+eins('brust',m)*(1-h)
    if n in('jacke','shirt','hosenbund','gurt'):
        w=kette(V[:,2])
        if n=='jacke':
            w=schulterfeld(V,w)
        if n in('jacke','hosenbund'):
            h,l=hueftfeld(V,.92);w=w*(1-h)[:,None]+eins('bein_l',m)*(h*l)[:,None]+eins('bein_r',m)*(h*(1-l))[:,None]
        return w
    zm=V[:,2].mean();return np.repeat(kette(np.array([zm]) if zm<1.02 or n in('verschluss','aufnaeher','namensschild','karabiner','schlaufe') else np.array([1.3])),m,0)
for o in MESH:
    w=gewicht(o);r=np.argsort(-w,1)[:,4:];np.put_along_axis(w,r,0,1);w/=np.maximum(w.sum(1,keepdims=True),1e-9)
    for n,i in IX.items():
        z=np.nonzero(w[:,i]>.004)[0]
        if len(z):
            g=o.vertex_groups.new(name=n);[g.add([int(v)],float(w[v,i]),'REPLACE') for v in z]
ar=bpy.data.armatures.new('held_funke');ao=bpy.data.objects.new('held_funke',ar);bpy.context.scene.collection.objects.link(ao);bpy.context.view_layer.objects.active=ao;ao.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
for n in NA:x=ar.edit_bones.new(n);x.head=Vector(GE[n]);x.tail=x.head+Vector((0,0,.06));x.roll=0;x.parent=ar.edit_bones[EL[n]] if EL[n] else None
bpy.ops.object.mode_set(mode='OBJECT')
for o in MESH:o.parent=ao;y=o.modifiers.new('s','ARMATURE');y.object=ao
for o in MESH:                                                       # Mimik als Formen, in der Größe des geformten Kopfes
    a_=[x.name for x in o.data.attributes if x.name[:6]=='mimik_']
    if not a_:continue
    o.shape_key_add(name='Basis');B_=np.array([v.co[:] for v in o.data.vertices])
    for n in a_:
        D=np.zeros(len(B_)*3,np.float32);o.data.attributes[n].data.foreach_get('vector',D);y=o.shape_key_add(name=n[6:]);y.value=0;y.data.foreach_set('co',(B_+D.reshape(-1,3)*f['H']/H0).astype(np.float32).ravel())
    for n in a_:o.data.attributes.remove(o.data.attributes[n])
bpy.ops.wm.save_as_mainfile(filepath=S_ + 'skelett.blend',compress=True)
print('KNOCHEN',len(NA),{n:GE[n].round(3).tolist() for n in NA})
