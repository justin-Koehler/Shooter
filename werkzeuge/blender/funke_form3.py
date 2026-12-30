"""Funke 3.0: Körperform. Justin hat am 30.12. Form C gewählt (breite Schultern, schmale Taille); A und B stehen zum Vergleich."""
import numpy as np
import bpy
k = .9687
def st(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
FASS={'heute':None,
 'A':dict(H=.257,schulter=.865,brust=.92,taille=.85,saum=.88,hand=.865,unterarm=.95,stiefel=.89,helm=1.09,schritt=.835,bein=.92,arm=1.0),
 'B':dict(H=.313,schulter=1.07,brust=1.05,taille=.94,saum=1.0,hand=1.12,unterarm=1.10,stiefel=1.06,helm=1.12,schritt=.795,bein=.97,arm=1.0),
 'C':dict(H=.272,schulter=1.07,brust=1.03,taille=.79,saum=.84,hand=.98,unterarm=1.08,stiefel=.95,helm=1.05,schritt=.880,bein=.88,arm=1.03)}
SX,SZ=.238,1.370;H0=.290;CH=1.510
def bereich(o): return int(o.users_collection[0].name[0])
def forme(f):
    ch=1.80-f['H'];hs=f['H']/H0;dz=ch-CH
    zz=lambda z:np.interp(z,[0,.31,.80,SZ,CH,2.2],[0,.31*f['stiefel'],f['schritt'],SZ+dz,ch,2.2+dz])
    fx=lambda z:np.interp(z,[.74,.88,1.0,1.18,1.33,1.45,1.6],[f['saum'],(f['saum']+f['taille'])/2,f['taille'],f['brust'],f['schulter'],(1+f['schulter'])/2,1])
    dv=[np.array([s*.66,-.04,-.75])/np.linalg.norm([.66,.04,.75]) for s in(1,-1)]
    def rumpf(V):
        q=V.copy();q[:,0]*=fx(V[:,2]);q[:,1]=V[:,1]*(1-(1-np.interp(V[:,2],[.8,1.0,1.18,1.3],[1,f['taille'],1,1]))*.6);q[:,2]=zz(V[:,2]);return q
    def arm(V,s):
        S0=np.array([s*SX,.004,SZ]);d=dv[0 if s>0 else 1];L=.531;t=(V-S0)@d;quer=V-S0-t[:,None]*d
        w=1+(f['unterarm']-1)*st(.24,.34,t)*(1-st(.50,.56,t))
        a=np.minimum(t,L)*f['arm']+np.maximum(t-L,0)*f['hand'];w=w*(1+(f['hand']-1)*st(.48,.55,t))
        S1=np.array([s*SX*f['schulter'],.004,SZ+dz]);neu=S1+a[:,None]*d+quer*w[:,None]
        m=st(-.02,.10,t)[:,None];return rumpf(V)*(1-m)+neu*m
    M0=np.array([0,-.005,CH]);M1=np.array([0,-.005,ch])
    kopf=lambda V,e=1:(V-M0)*hs*e+M1
    for o in bpy.data.objects:
        if o.type!='MESH':continue
        c=bereich(o);n=o.name;V=np.array([v.co[:] for v in o.data.vertices]);s=1 if n.split('.')[0].endswith('_l') else -1
        if c==1:
            h=st(CH-.06,CH+.01,V[:,2])[:,None] if n=='gesicht' else 1
            V=kopf(V)*h+(rumpf(V)*(1-h) if n=='gesicht' else 0)
        elif c==2:
            m=np.array([0,.02,1.715]);V=(V-m)*f['helm']/1.0/hs+m if f['helm']!=1 else V;V=kopf(V)
        elif c==3:
            if n=='maske_atemschlauch':
                kp=np.array([.176*k,-.1*k,1.455]);w=st(.02,.16,np.linalg.norm(V-kp,axis=1))[:,None];V=kopf(V)*w+rumpf(V)*(1-w)
            else:V=kopf(V)
        elif n.startswith(('aermel','stulpe')) or c==5 or n=='aufnaeher_l':V=arm(V,s)
        elif c==6:
            x0=s*.112*k;x1=x0*(.5+.5*f['saum']);b=(f['bein']+(1-f['bein'])*(1-st(.45,.62,V[:,2]))*.6)*(1-st(.70,.78,V[:,2])*(1.12-f['saum'])*.8*(f['saum']<1))
            V=np.stack([x1+(V[:,0]-x0)*b,V[:,1]*b,zz(V[:,2])],1)
        elif c==7:
            x0=s*.136;V=np.stack([x0+(V[:,0]-x0)*f['stiefel'],.02+(V[:,1]-.02)*f['stiefel'],V[:,2]*f['stiefel']],1)
        elif c==8:V=V+np.array([0,0,dz])
        else:V=rumpf(V)
        o.data.vertices.foreach_set('co',V.astype(np.float32).ravel());o.data.update()
