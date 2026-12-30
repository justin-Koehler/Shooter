"""Funke 3.0: Prüfbild in vier Haltungen, zeigt Risse und Durchstiche. Ablage $SCHMIER/funke3/posen.jpg."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
S_ = os.path.join(os.environ.get('SCHMIER', '/tmp'), 'funke3/'); os.makedirs(S_, exist_ok=True)
import bpy,numpy as np,funke_schau as S
from mathutils import Euler,Matrix
from PIL import Image
bpy.ops.wm.open_mainfile(filepath=S_ + 'skelett.blend');ao=bpy.data.objects['held_funke'];L=S.buehne(16)
R=np.radians
# Winkel in Weltachsen (x: +vor/zurück, y, z), wie im Spiel
POS={'stand':dict(arm_l=(0,34,0),arm_r=(0,-34,0),unterarm_l=(-14,0,0),unterarm_r=(-14,0,0)),
 'lauf':dict(rumpf=(8,0,0),arm_l=(35,38,0),arm_r=(-40,-38,0),unterarm_l=(-60,0,0),unterarm_r=(-75,0,0),bein_l=(-55,0,0),schenkel_l=(60,0,0),bein_r=(25,0,0),schenkel_r=(55,0,0),fuss_r=(10,0,0),finger_l=(0,35,0),spitzen_l=(0,50,0),finger_r=(0,-35,0),spitzen_r=(0,-50,0)),
 'hocke':dict(rumpf=(15,0,0),bein_l=(-95,0,10),schenkel_l=(110,0,0),fuss_l=(-20,0,0),bein_r=(-85,0,-10),schenkel_r=(110,0,0),fuss_r=(-20,0,0),arm_l=(-70,20,0),arm_r=(-70,-20,0),unterarm_l=(-70,0,0),unterarm_r=(-70,0,0)),
 'hoch':dict(arm_l=(0,-85,0),arm_r=(0,85,0),unterarm_l=(-30,-20,0),unterarm_r=(-30,20,0),brust=(-8,0,12),kopf=(-10,0,15))}
B=[]
for n,p in POS.items():
    for b in ao.pose.bones:b.rotation_mode='XYZ';b.matrix_basis=Matrix()
    for b,(x,y,z) in p.items():
        # Knochen zeigen nach oben: lokal X=x, Y=z oben, Z=-y
        ao.pose.bones[b].rotation_mode='QUATERNION';W=Euler((R(x),R(y),R(z))).to_matrix();C=ao.data.bones[b].matrix_local.to_3x3();ao.pose.bones[b].rotation_quaternion=(C.inverted()@W@C).to_quaternion()
    for g in(0,-55):
        q=S_ + f'pose-{n}{g}.png';S.knipse(q,g,760,900,(0,0,.98 if n!='hocke' else .85),2.3,4,L);B.append(Image.open(q).convert('RGB'))
b=Image.new('RGB',(760*4,1800))
for i,x in enumerate(B):b.paste(x,((i//2)*760,(i%2)*900))
b.save(S_ + 'posen.jpg',quality=88)
