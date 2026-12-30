from PIL import Image
KONZ=Image.open(os.path.join(HIER,'../../doku/bilder/helden/chalk-konzept.jpg')).convert('RGB')
#        Bildausschnitt, Augenmitte im Bild, m je Bildpunkt, Gier (+ = Kamera zu seiner Rechten), Nick (+ = von unten), Rollen
SICHT=[((120,95,95,130),(171,161.5),.00266,-3,14,-10),((385,90,120,130),(477,161),.00264,90,0,0),((1175,285,135,185),(1262,397),.00197,30,-6,4)]
if 'mund' in sys.argv: SICHT[2]=((1225,410,60,45),(1262,397),.00197,20,0,0)      # nur der Mund, nah
def decken(ziel,R,mitte,proben=12,faktor=4,welche=(0,1,2)):
    sc=bpy.context.scene; I=[]
    for i in welche:
        (x,y,b,h),(cx,cy),mp,gi,ni,ro=SICHT[i]; gi,ni,ro=map(math.radians,(gi,ni,ro)); vor=Vector((-math.sin(gi)*math.cos(ni),-math.cos(gi)*math.cos(ni),-math.sin(ni))); rv=Vector(np.asarray(R)@np.array(vor))
        c=bpy.data.cameras.new('d'); c.type='ORTHO'; c.ortho_scale=max(b,h)*mp; o=bpy.data.objects.new('d',c); sc.collection.objects.link(o); hoch=Vector(np.asarray(R)@np.array([0,0,1.])); z=rv.normalized(); xa=hoch.cross(z).normalized(); ya=z.cross(xa); M=Matrix((xa,ya,z)).transposed()@Matrix.Rotation(ro,3,'Z'); o.matrix_world=M.to_4x4()
        off=M@Vector(((x+b/2-cx)*mp,-(y+h/2-cy)*mp,0)); o.location=Vector(mitte)+off+z*2; sc.camera=o; sc.cycles.samples=proben; sc.render.resolution_x,sc.render.resolution_y=b*faktor,h*faktor; p=ziel[:-4]+'_%d.png'%i; sc.render.filepath=p; bpy.ops.render.render(write_still=True)
        A_=Image.open(p).convert('RGBA'); g=Image.alpha_composite(Image.new('RGBA',A_.size,(196,176,178,255)),A_).convert('RGB'); g.save(p); kk=KONZ.crop((x,y,x+b,y+h)).resize(A_.size,3); from PIL import ImageChops,ImageFilter
        kante=A_.split()[3].filter(ImageFilter.FIND_EDGES).filter(ImageFilter.MaxFilter(3)); ov=Image.blend(kk,g,.4); ov.paste((255,0,255),mask=kante); I.append([kk,g,ov])
    hh=max(q[0].height for q in I); W=Image.new('RGB',(sum(q[0].width for q in I)+20,hh*3)); xx=0
    for q in I: [W.paste(p,(xx,hh*j)) for j,p in enumerate(q)]; xx+=q[0].width+10
    if W.height>1900: W=W.resize((int(W.width*1900/W.height),1900),3)
    W.save(ziel)
