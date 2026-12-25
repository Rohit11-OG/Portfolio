# Builds Rohit's night workspace and renders it. Run through build.sh, or:
#   blender --background --factory-startup --python room.py -- WORKDIR MODE WIDTH SAMPLES
# MODE: still-on | still-off | film[:first-last] | data
import bpy,json,math,random,sys,os
from mathutils import Matrix,Quaternion,Vector as V
A=sys.argv[sys.argv.index('--')+1:];D,MODE,RX,SPP=A[0],A[1],int(A[2]),int(A[3])
LAMP=MODE!='still-off';DATA=MODE=='data';OBJ=[];SKIP=set()  # OBJ: everything, in build order. SKIP: left out of the web mesh
random.seed(3);bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection
def mat(n,c,r=.5,m=0,em=None,es=0,bump=0,bs=80,**k):
    M=bpy.data.materials.new(n);M.use_nodes=True;N=M.node_tree;b=next(x for x in N.nodes if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if em:b.inputs['Emission Color'].default_value=(*em,1);b.inputs['Emission Strength'].default_value=es
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    if bump:
        t=N.nodes.new('ShaderNodeTexCoord');z=N.nodes.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=bs;z.inputs['Detail'].default_value=8;u=N.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.004
        N.links.new(t.outputs['Object'],z.inputs['Vector']);N.links.new(z.outputs[0],u.inputs['Height']);N.links.new(u.outputs[0],b.inputs['Normal'])
        g=N.nodes.new('ShaderNodeMapRange');g.inputs['To Min'].default_value=max(0,r-.13);g.inputs['To Max'].default_value=min(1,r+.13);N.links.new(z.outputs[0],g.inputs['Value']);N.links.new(g.outputs[0],b.inputs['Roughness'])
    return M
def wood(n,a,b,r=.38,sc=(1.2,16,16)):
    M=mat(n,a,r);N=M.node_tree;p=next(x for x in N.nodes if x.type=='BSDF_PRINCIPLED');t=N.nodes.new('ShaderNodeTexCoord');m=N.nodes.new('ShaderNodeMapping');m.inputs['Scale'].default_value=sc;z=N.nodes.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=3;z.inputs['Detail'].default_value=10;z.inputs['Distortion'].default_value=.7;q=N.nodes.new('ShaderNodeValToRGB');q.color_ramp.elements[0].position=.32;q.color_ramp.elements[1].position=.7;q.color_ramp.elements[0].color=(*a,1);q.color_ramp.elements[1].color=(*b,1);u=N.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.25;u.inputs['Distance'].default_value=.002
    L=N.links.new;L(t.outputs['Object'],m.inputs[0]);L(m.outputs[0],z.inputs['Vector']);L(z.outputs[0],q.inputs[0]);L(q.outputs[0],p.inputs['Base Color']);L(z.outputs[0],u.inputs['Height']);L(u.outputs[0],p.inputs['Normal']);return M
def img(n,f,es=0,r=.6):
    M=mat(n,(1,1,1),r);N=M.node_tree;p=next(x for x in N.nodes if x.type=='BSDF_PRINCIPLED');t=N.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.join(D,'tex',f))
    if es:p.inputs['Base Color'].default_value=(0,0,0,1);p.inputs['Emission Strength'].default_value=es;N.links.new(t.outputs[0],p.inputs['Emission Color'])
    else:N.links.new(t.outputs[0],p.inputs['Base Color'])
    return M
def mesh(n,v,f,m,loc=(0,0,0),rot=(0,0,0),par=None,smooth=False,uv=None):
    e=bpy.data.meshes.new(n);e.from_pydata(v,[],f);e.update();o=bpy.data.objects.new(n,e);C.objects.link(o);OBJ.append(o);o.location=loc;o.rotation_euler=rot;o.parent=par
    if m:e.materials.append(m)
    if smooth:e.polygons.foreach_set('use_smooth',[True]*len(f))
    if uv:
        l=e.uv_layers.new()
        for i,q in enumerate(uv):l.data[i].uv=q
    return o
def box(s,loc,m,rot=(0,0,0),par=None,bev=.004):
    x,y,z=[a/2 for a in s];v=[(a,b,c) for a in(-x,x) for b in(-y,y) for c in(-z,z)]
    o=mesh('box',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,loc,rot,par,bool(bev))
    if bev and not DATA:
        b=o.modifiers.new('b','BEVEL');b.width=min(bev,min(s)*.45);b.segments=3;b.harden_normals=True
    return o
def lathe(p,loc,m,rot=(0,0,0),par=None,n=48):
    if DATA:n=min(n,18)
    v=[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z) for r,z in p for i in range(n)];f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(p)-1) for i in range(n)]
    o=mesh('lathe',v,f,m,loc,rot,par,True);o.modifiers.new('e','EDGE_SPLIT').split_angle=.7;return o
def cyl(r,h,loc,m,rot=(0,0,0),par=None):return lathe([(0,-h/2),(r*.94,-h/2),(r,-h/2+r*.05),(r,h/2-r*.05),(r*.94,h/2),(0,h/2)],loc,m,rot,par)
def ball(r,loc,m,par=None,sc=(1,1,1)):
    o=lathe([(r*math.sin(math.pi*i/20),-r*math.cos(math.pi*i/20)) for i in range(21)],loc,m,(0,0,0),par,32);o.scale=sc;return o
def tube(p,r,m,par=None,cyc=False):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=4;s=c.splines.new('NURBS');s.points.add(len(p)-1);s.order_u=min(4,len(p));s.use_endpoint_u=not cyc;s.use_cyclic_u=cyc
    for q,a in zip(s.points,p):q.co=(*a,1)
    c.materials.append(m);o=bpy.data.objects.new('t',c);C.objects.link(o);OBJ.append(o);o.parent=par
    if r<.005:SKIP.add(o)
    return o
def pic(w,h,loc,m,rot=(0,0,0),par=None):return mesh('pic',[(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[(0,1,2,3)],m,loc,rot,par,uv=[(0,0),(1,0),(1,1),(0,1)])
def empty(loc,rz=0):o=bpy.data.objects.new('e',None);C.objects.link(o);o.location=loc;o.rotation_euler=(0,0,rz);return o
def lamp(t,loc,to,e,c,size=.3,**k):
    l=bpy.data.lights.new('l',t);l.energy=e;l.color=c
    if t=='AREA':l.shape='RECTANGLE';l.size=size;l.size_y=k.get('sy',size)
    else:l.shadow_soft_size=size
    if t=='SPOT':l.spot_size=k.get('ang',1.8);l.spot_blend=.7
    o=bpy.data.objects.new('l',l);C.objects.link(o);o.location=loc;o.rotation_euler=(V(to)-V(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;o.visible_transmission=False;o.visible_glossy=(t!='AREA');return o
em=lambda n,c,s:mat(n,(0,0,0),.4,0,c,s)
blk=mat('blk',(.012,.012,.014),.42,0,bump=.12,bs=400);gry=mat('gry',(.07,.07,.08),.35,.7);stl=mat('stl',(.55,.54,.52),.28,1,bump=.05,bs=200);brs=mat('brs',(.62,.36,.12),.27,1,bump=.08,bs=90);wht=mat('wht',(.72,.68,.6),.4,0,bump=.05);gls=mat('gls',(.9,.95,1),.02,0,Transmission_Weight=1.0)
wal=wood('walnut',(.06,.024,.01),(.23,.105,.045));pin=wood('oak',(.16,.085,.038),(.33,.19,.09));flo=wood('floor',(.035,.017,.009),(.11,.055,.028),.42,(9,1,9))
wall=mat('wall',(.115,.16,.165),.88,0,bump=.35,bs=55)
WY=.56;T=.745;G={};E={}
# shell: wall with window hole x .62..1.22, z 1.0..1.82
for s,l in(((3.4,.1,3),(-1.08,WY+.05,1.5)),((1.4,.1,3),(1.92,WY+.05,1.5)),((.6,.1,1.0),(.92,WY+.05,.5)),((.6,.1,1.2),(.92,WY+.05,2.42))):box(s,l,wall,bev=0)
box((6,5,.05),(0,-1.5,-.025),flo,bev=0);box((3.4,.02,.12),(-1.08,WY-.01,.06),wht)
wf=mat('wf',(.42,.38,.32),.5,0,bump=.12)
for x in(.62,.92,1.22):box((.035 if x!=.92 else .022,.07,.84),(x,WY+.02,1.41),wf)
for z in(1.0,1.45,1.82):box((.62,.07,.035 if z!=1.45 else .022),(.92,WY+.02,z),wf)
box((.72,.15,.03),(.92,WY-.03,.985),wf);pic(1.9,2.2,(1.5,WY+1.6,1.72),img('city','city.png',.62))
# curtain
cu=mat('cur',(.23,.075,.035),.9,0,bump=.5,bs=500,Sheen_Weight=.5)
for x0,wd in((1.16,.36),(.50,.17)):
    n=140;v=[];f=[]
    for j in range(13):
        z=1.98-j*(1.35/12)
        for i in range(n):a=i/(n-1);v.append((x0+a*wd*(1+.05*math.sin(j*.5)),WY-.07+.024*math.sin(a*wd*105+.35*math.sin(j*.45))+.007*math.sin(a*47+j*.3),z))
    f=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(12) for i in range(n-1)];mesh('cur',v,f,cu,smooth=True)
tube([(.42,WY-.07,1.99),(1,WY-.07,1.99),(1.6,WY-.07,1.99)],.011,brs)
# desk
box((2.06,.78,.038),(0,.16,T-.019),wal,bev=.007)
for x in(-.97,.97):
    for y in(-.16,.48):box((.055,.055,T-.04),(x,y,(T-.04)/2),wal)
box((1.95,.02,.1),(0,-.17,T-.09),wal);box((.44,.6,.56),(.7,.15,.42),wal)
for z in(.6,.42,.24):box((.41,.02,.165),(.7,-.16,z),wal,bev=.006);tube([(.63,-.172,z),(.635,-.195,z),(.765,-.195,z),(.77,-.172,z)],.005,brs)
box((.92,.36,.004),(-.02,.0,T+.002),mat('mat',(.022,.025,.032),.95,0,bump=.5,bs=900,Sheen_Weight=.3))
# monitor
G['monitor']=len(OBJ)
mo=empty((0,.27,T+.315));box((.70,.03,.42),(0,0,0),blk,par=mo,bev=.008);box((.3,.05,.22),(0,.035,0),blk,par=mo,bev=.02);pic(.676,.38,(0,-.0156,.007),img('os','os.png',1.0,.2),par=mo);box((.045,.03,.3),(0,.05,-.16),gry,par=mo);box((.26,.18,.012),(0,.02,-.307),gry,par=mo)
E['monitor']=len(OBJ)
box((.075,.03,.03),(0,-.003,.229),blk,par=mo,bev=.012);cyl(.0105,.006,(0,-.02,.229),gls,(math.pi/2,0,0),mo);cyl(.007,.004,(0,-.018,.229),em('lens',(.1,.25,1),1.5),(math.pi/2,0,0),mo)
G['loss']=len(OBJ)
s2=empty((.58,.2,T+.245),-.42);box((.43,.022,.28),(0,0,0),blk,par=s2,bev=.007);pic(.41,.255,(0,-.0117,.004),img('loss','loss.png',1.5,.25),par=s2);box((.035,.025,.2),(0,.03,-.13),gry,par=s2);box((.2,.14,.01),(0,.02,-.239),gry,par=s2)
E['loss']=len(OBJ)
G['note']=len(OBJ)
for f,x,z,r in(('n1.png',-.315,-.2255,.1),('n2.png',.31,-.2275,-.08)):pic(.072,.072,(x,-.021,z),img(f,f,0,.8),(.12,r,0),mo)
E['note']=len(OBJ)
# PC
G['rig']=len(OBJ)
pc=empty((-.77,.2,T),.3)
for s,l in(((.22,.44,.012),(0,0,.018)),((.22,.44,.012),(0,0,.455)),((.012,.44,.45),(-.104,0,.236)),((.22,.012,.45),(0,.214,.236))):box(s,l,blk,par=pc)
box((.006,.43,.42),(.106,0,.236),gls,par=pc,bev=0);box((.2,.006,.42),(0,-.217,.236),gls,par=pc,bev=0);box((.16,.012,.36),(0,.19,.24),mat('pcb',(.014,.03,.034),.4),par=pc)
for i in range(15):box((.082,.07,.0016),(-.005,.14,.305+i*.0072),stl,par=pc,bev=0)
box((.09,.076,.007),(-.005,.14,.418),blk,par=pc)
for i in range(4):box((.0055,.03,.105),(.058+i*.0105,.165,.335),blk,par=pc,bev=.001);box((.0055,.006,.105),(.058+i*.0105,.146,.335),em('ram%d'%i,((1,.12,.05),(.9,.05,.5),(.3,.1,1),(.05,.35,1))[i],2.2),par=pc,bev=.001)
box((.105,.27,.04),(.02,.04,.2),blk,par=pc,bev=.008);box((.107,.2,.004),(.02,.04,.206),em('gpu',(.35,.1,1),3),par=pc,bev=0);box((.11,.26,.003),(.02,.04,.2225),gry,par=pc,bev=.001)
for x in(-.055,-.047,-.039):tube([(x,.17,.12),(x,.1,.1),(x+.03,.06,.14),(x+.04,.02,.18)],.0032,blk,pc)
fb=mat('fan',(.05,.05,.06),.35)
FANS=[]
for i,c in enumerate(((1,.22,.02),(.85,.04,.3),(.08,.16,1))):
    z=.092+i*.143;fr=empty((0,-.196,z));fr.parent=pc;tube([(.06*math.cos(a*math.pi/12),0,.06*math.sin(a*math.pi/12)) for a in range(24)],.0032,em('ring%d'%i,c,5),fr,True);FANS.append((fr,c));cyl(.017,.014,(0,0,0),blk,(math.pi/2,0,0),fr)
    l=lamp('POINT',(0,-.12,z),(0,0,0),.45,c,.03);l.parent=pc
E['rig']=len(OBJ)
G['keyboard']=len(OBJ)
# keyboard
kb=empty((-.05,-.05,T+.004),.02);box((.4,.135,.016),(0,0,.012),gry,(.05,0,0),kb,.006);box((.404,.139,.003),(0,0,.0035),em('under',(.3,.12,1),5),(.05,0,0),kb,.001);keys=[mat('k0',(.62,.57,.48),.5),mat('k1',(.05,.065,.085),.5),mat('k2',(.75,.22,.06),.5)]
for j in range(5):
    i=0
    while i<15:
        w=6 if(j==0 and i==4) else 2 if i==13 and j in(1,2,3) else 1;k=2 if(j,i) in((4,0),(2,13)) else 1 if i==0 or i>12 or(j==0 and i!=4) else 0;box((.0252*w-.003,.0215,.011),(-.189+(i+(w-1)/2)*.0252+.012,-.05+j*.0248,.0245+(j-2)*.0012),keys[k],(.05,0,0),kb,.004);i+=w
E['keyboard']=len(OBJ)
ms=ball(.034,(.255,-.055,T+.013),blk,sc=(.9,1.5,.62));box((.005,.014,.008),(.255,-.082,T+.031),em('wheel',(1,.35,.08),3))
tube([(-.05,.03,T+.012),(-.08,.1,T+.006),(-.15,.15,T+.006),(-.08,.25,T+.006),(-.2,.4,T+.006),(-.2,.54,T-.05),(-.25,.5,.4)],.0028,blk);tube([(.03,.3,T+.05),(.12,.42,T+.007),(.3,.45,T+.007),(.33,.55,T-.06),(.3,.5,.3)],.0035,blk)
# lamp (pixar style)
G['lamp']=len(OBJ)
L=(-.50,.33,T);cyl(.066,.018,(L[0],L[1],T+.009),brs);j1=V((L[0]-.05,L[1],T+.23));j2=V((L[0]+.045,L[1]-.09,T+.445));tube([(L[0],L[1],T+.01),tuple(j1)],.0055,brs);tube([tuple(j1),tuple(j2)],.0055,brs);ball(.012,j1,brs);ball(.012,j2,brs)
h=lathe([(.016,.05),(.022,.045),(.03,.025),(.068,-.055),(.0665,-.055),(.028,.022),(.0,.03)],j2,mat('shade',(.02,.13,.09),.25,0,Coat_Weight=.6),(-.42,-.2,0));ball(.021,(0,0,-.022),em('bulb',(1,.62,.28),45 if LAMP else 0),h)
E['lamp']=len(OBJ)
if LAMP:lamp('SPOT',j2+V((.006,-.02,-.035)),(-.33,.03,T),34,(1,.62,.3),.035,ang=2.15)
# mug, books, notebook, pen
G['coffee']=len(OBJ)
mg=lathe([(0,0),(.036,0),(.04,.005),(.041,.094),(.039,.096),(.037,.094),(.036,.075),(0,.075)],(.40,-.06,T),mat('mug',(.42,.095,.04),.3,0,Coat_Weight=.5,bump=.08,bs=60));tube([(.038,0,.078),(.066,0,.08),(.074,0,.05),(.064,0,.022),(.037,0,.022)],.0058,mg.data.materials[0],mg);cyl(.0365,.002,(0,0,.078),mat('cof',(.018,.007,.003),.08),par=mg)
E['coffee']=len(OBJ)
bc=[mat('b%d'%i,c,.65,0,bump=.2,bs=300) for i,c in enumerate(((.28,.05,.035),(.04,.09,.14),(.42,.27,.08),(.06,.13,.08),(.33,.29,.22),(.12,.05,.11)))];pap=mat('pap',(.7,.63,.5),.9)
z=T
for i,(w,d,h2,r) in enumerate(((.2,.145,.032,.1),(.185,.135,.024,-.12),(.17,.125,.028,.2))):
    b=empty((-.42,-.09,z),r+.25);box((w,d,.003),(0,0,.0015),bc[i],par=b,bev=.001);box((w,d,.003),(0,0,h2-.0015),bc[i],par=b,bev=.001);box((w-.008,d-.01,h2-.006),(.003,0,h2/2),pap,par=b,bev=.001);box((.003,d,h2),(-w/2,0,h2/2),bc[i],par=b,bev=.001);z+=h2
nb=box((.15,.21,.012),(.62,-.1,T+.006),bc[1],(0,0,-.25));box((.142,.2,.002),(.62,-.1,T+.013),pap,(0,0,-.25),bev=0);cyl(.004,.14,(.63,-.1,T+.018),brs,(math.pi/2,0,.5))
# papers, phone, pen cup, loose cable
for i,(f,x,y,a) in enumerate((('s1.png',.33,.16,.35),('s2.png',.24,.12,-.12),('s1.png',-.62,-.13,.5))):
    n=9;q=[((u/8-.5)*.17,(v/8-.5)*.235,.0012+i*.0012+.007*(max(0,u/8-.6)*max(0,v/8-.55))*6) for v in range(n) for u in range(n)];fc=[(v*n+u,v*n+u+1,(v+1)*n+u+1,(v+1)*n+u) for v in range(8) for u in range(8)]
    mesh('paper',q,fc,img('sheet%d'%i,f,0,.85),(x,y,T+.002),(0,0,a),smooth=True,uv=[(k%n/8,k//n/8) for g in fc for k in g])
box((.072,.148,.008),(.515,-.13,T+.006),blk,(0,0,-.2),bev=.004);pic(.066,.14,(.515,-.13,T+.0105),img('phone','phone.png',.55,.2),(-math.pi/2,0,-.2))
cup=(.765,.12);lathe([(0,0),(.034,0),(.036,.09),(.033,.09),(.031,.006),(0,.006)],(*cup,T),mat('cup',(.04,.07,.1),.35,0,Coat_Weight=.4))
for i,cc in enumerate(((.7,.12,.05),(.75,.5,.08),(.08,.25,.5),(.05,.05,.05),(.6,.58,.5))):cyl(.0036,.15,(cup[0]+.016*math.cos(i*1.3),cup[1]+.016*math.sin(i*1.3),T+.085),mat('pen%d'%i,cc,.4),(.13*math.sin(i*1.3),-.13*math.cos(i*1.3),0))
tube([(.50,-.02,T+.004),(.44,.05,T+.004),(.52,.12,T+.004),(.44,.2,T+.004),(.36,.3,T+.004),(.3,.5,T+.004)],.002,mat('wc',(.6,.58,.55),.5))
# headphones on stack
hp=empty((-.42,-.09,z+.02),.5);tube([(.082*math.cos(a),.0,.082*math.sin(a)*1.05) for a in[i*math.pi/14 for i in range(15)]],.007,blk,hp)
for x in(-1,1):cyl(.036,.026,(x*.08,0,.005),blk,(0,math.pi/2,0),hp);cyl(.031,.016,(x*.063,0,.005),mat('pad%d'%x,(.12,.05,.025),.7,0,bump=.3,bs=200),(0,math.pi/2,0),hp)
# robot
G['robot']=len(OBJ)
rb=empty((.87,.02,T),-.35);box((.062,.05,.06),(0,0,.052),wht,par=rb,bev=.014);box((.082,.064,.058),(0,0,.118),wht,par=rb,bev=.018);box((.064,.01,.036),(0,-.031,.118),blk,par=rb,bev=.005);cyl(.0025,.03,(0,0,.158),stl,par=rb);ball(.0065,(0,0,.176),em('tip',(1,.3,.08),7),rb)
box((.03,.004,.022),(0,-.026,.055),gry,par=rb,bev=.002);ball(.0035,(.007,-.0285,.058),em('chest',(1,.35,.05),5),rb);cyl(.012,.012,(0,0,.086),gry,par=rb)
EYES=[]
for x in(-1,1):EYES.append(ball(.0062,(x*.016,-.036,.119),em('eye',(.1,.55,1),7),rb));cyl(.011,.026,(x*.017,0,.013),gry,par=rb);box((.013,.02,.046),(x*.04,0,.052),mat('arm',(.72,.22,.05),.4),par=rb,bev=.006)
E['robot']=len(OBJ)
# plants
lf=mat('leaf',(.045,.14,.035),.45,0,bump=.15,bs=40,Subsurface_Weight=.15);ter=mat('ter',(.4,.15,.07),.85,0,bump=.25,bs=120)
def plant(loc,s,n,ln):
    o=empty(loc);o.scale=(s,s,s);lathe([(0,0),(.045,0),(.058,.085),(.064,.086),(.064,.104),(.056,.104),(.054,.09),(0,.09)],(0,0,0),ter,par=o);
    for i in range(n):
        a=i*2.399;t=.35+.75*(i/n);q=ln*(.75+random.random()*.5);v=[]
        for k in range(12):
            u=k/11;r=q*u*math.sin(t*(.4+u));zz=.09+q*u*math.cos(t*(.35+u*.95));w=.019*math.sin(math.pi*min(1,u*.93+.07))
            for e,dz in((-w,.004),(0,0),(w,.004)):v.append((r*math.cos(a)-e*math.sin(a),r*math.sin(a)+e*math.cos(a),zz+dz))
        mesh('leaf',v,[(k*3+j,k*3+j+1,k*3+j+4,k*3+j+3) for k in range(11) for j in(0,1)],lf,par=o,smooth=True)
plant((1.06,WY-.06,1.0),.8,20,.21)
# shelf w/ books
box((.72,.2,.025),(-.98,WY-.1,1.28),pin);x=-1.31
SP=[(34,58,92),(120,34,28),(196,150,62),(30,72,54),(198,186,160),(70,36,84),(28,84,112),(150,74,34),(20,24,34),(92,104,64),(24,96,88),(158,52,60),(58,62,74)];SM=[(mat('cv%d'%i,tuple((v/255)**2.2 for v in c),.62,0,bump=.15,bs=300),img('sp%d'%i,'spine%d.png'%i,0,.5)) for i,c in enumerate(SP)];k=0
while x<-.76:
    w=random.uniform(.026,.043);hh=random.uniform(.16,.215);dp=random.uniform(.12,.15);m,sp=SM[(k*5+3)%13];k+=1;b=empty((x+w/2,WY-.1-(dp-.13)/2-random.random()*.008,1.2925))
    box((w,dp,hh),(0,0,hh/2),m,par=b,bev=.0045);box((w-.006,dp-.006,.002),(0,.002,hh+.0002),pap,par=b,bev=0);pic(w*.88,hh*.97,(0,-dp/2-.0006,hh/2),sp,par=b);x+=w+random.choice((.001,.001,.002,.005))
plant((-.69,WY-.1,1.2925),.62,16,.2)
# neural net wall piece
G['network']=len(OBJ)
nn=empty((-.33,WY-.03,1.5));box((.66,.02,.38),(0,.012,0),mat('board',(.012,.015,.022),.3),par=nn)
for s,l in(((.68,.035,.016),(0,.01,.194)),((.68,.035,.016),(0,.01,-.194)),((.016,.035,.4),(-.336,.01,0)),((.016,.035,.4),(.336,.01,0))):box(s,l,pin,par=nn)
ly=[4,6,7,6,3];P=[[V((-.26+i*.13,-.012,(j-(n-1)/2)*.05)) for j in range(n)] for i,n in enumerate(ly)];nc=[(1,.3,.03),(1,.13,.08),(.7,.06,.5),(.16,.2,1),(.03,.5,1)];nm=[em('n%d'%i,c,2.2) for i,c in enumerate(nc)];w1=em('w1',(.2,.26,.7),.4)
E['network']=len(OBJ)
for i in range(5):
    for a in P[i]:
        SKIP.add(ball(.0098,a,nm[i],nn))
        if i<4:
            for b in P[i+1]:tube([tuple(a),tuple(b)],.0007,w1,nn)
# frames, posters
def frame(f,x,z,w,h,m,t=.014):
    o=empty((x,WY-.012,z));box((w+2*t,.02,h+2*t),(0,.002,0),m,par=o);pic(w,h,(0,-.0095,0),img(f,f,0,.55),par=o)
G['certs']=len(OBJ)
frame('c1.png',.17,1.61,.2,.144,brs);frame('c2.png',.17,1.42,.2,.144,brs)
E['certs']=len(OBJ)
for f,x,z,r in(('p1.png',.43,1.52,.012),('p2.png',-.86,1.72,-.015)):
    if f=='p2.png':continue
    pic(.24,.32,(x,WY-.004,z),img(f,f,0,.75),(0,r,0))
    for q in(-1,1):box((.045,.001,.016),(x+q*.11,WY-.006,z+.158),mat('tape',(.75,.66,.42),.6),(0,q*.6,0),bev=0)
# fairy lights
pts=[];fb2=em('bulb2',(1,.5,.16),11)
an=[(-1.32,1.86),(-.72,1.79),(-.05,1.84),(.52,1.8)]
for (a,b),(c,d) in zip(an,an[1:]):
    for i in range(11):u=i/11;pts.append((a+(c-a)*u,WY-.02,b+(d-b)*u-.07*math.sin(math.pi*u)))
tube(pts,.0014,blk)
for p in pts:SKIP.add(ball(.0052,(p[0],p[1]-.004,p[2]-.008),fb2))
for x in(-1.0,-.4,.25):lamp('POINT',(x,WY-.1,1.77),(0,0,0),1.9,(1,.55,.25),.12)
# chair with a jacket over its back
ch=empty((.60,-.54,0),.62);fa=mat('fab',(.055,.065,.075),.95,0,bump=.5,bs=350,Sheen_Weight=.3);box((.46,.07,.5),(0,-.2,.74),fa,(.12,0,0),ch,.034);box((.48,.46,.08),(0,.03,.44),fa,par=ch,bev=.035);cyl(.025,.4,(0,.03,.22),gry,par=ch)
den=mat('denim',(.05,.085,.17),.9,0,bump=.7,bs=700,Sheen_Weight=.4);nu,nv=60,48;v=[]
for a in range(nv):
    t=a/(nv-1)*2-1;hgt=1.012-max(0,abs(t)-.12)*.42;side=(1 if t>0 else -1)*min(1,abs(t)/.12)*.052
    for b in range(nu):
        u=b/(nu-1)*2-1;x=u*.225*(1+.1*abs(t));w=abs(t)*(.013*math.sin(u*13+t*4)+.008*math.sin(u*29+1.3)+.006*math.sin(t*17+u*5));v.append((x,-.225+side+(w if t>0 else -w)+(1.0-hgt)*.12,hgt-.03*u*u+.004*math.sin(u*21)))
mesh('jacket',v,[(a*nu+b,a*nu+b+1,(a+1)*nu+b+1,(a+1)*nu+b) for a in range(nv-1) for b in range(nu-1)],den,par=ch,smooth=True).modifiers.new('s','SOLIDIFY').thickness=.008
# light
lamp('AREA',(1.0,WY+.5,1.75),(.1,-.2,.7),70,(.32,.47,1),.65,sy=.85);lamp('AREA',(0,.2,T+.32),(0,-1,T+.1),3,(.45,.42,1),.6,sy=.34);lamp('AREA',(-1.6,-1.6,2.3),(0,.2,.9),20,(.5,.5,.85),1.6);LAMP and lamp('POINT',(-.62,.1,T+.55),(0,0,0),2.6,(1,.6,.3),.14);lamp('POINT',(.15,WY-.13,T+.34),(0,0,0),1.6,(.62,.3,1),.12);lamp('AREA',(0,WY-.08,.71),(0,WY,.2),1.3,(1,.33,.1),1.7,sy=.03)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True
for n in w.node_tree.nodes:
    if n.type=='BACKGROUND':n.inputs[0].default_value=(.02,.03,.07,1);n.inputs[1].default_value=.35
cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);C.objects.link(co);S.camera=co;cd.lens=31;N=121
bpy.context.view_layer.update()
scr=mo.matrix_world@V((0,-.0156,.007));p0=V((.05,-1.75,1.3));q0=(V((-.02,.4,1.13))-p0).to_track_quat('-Z','Y')
q1=V((0,1,0)).to_track_quat('-Z','Y');p1=scr-V((0,.676/.97/2/math.tan(cd.angle/2),0))
d0,d1=(p0-scr).length,(p1-scr).length;FOCUS=lambda p:(p-scr).length
def pose(i):
    # even steps in log(distance): the monitor grows at a steady rate instead of rushing at the end
    t=i/(N-1);e=t*t*t*(t*(6*t-15)+10);e=.75*e+.25*t*t*(3-2*t);u=(d0-d0*(d1/d0)**e)/(d0-d1);return p0.lerp(p1,u),q0.slerp(q1,u)
co.rotation_mode='QUATERNION';co.location,co.rotation_quaternion=pose(0);cd.dof.use_dof=True;cd.dof.aperture_fstop=1.8;cd.dof.aperture_blades=7;cd.dof.focus_distance=FOCUS(co.location)
S.render.engine='CYCLES';S.cycles.samples=SPP;S.cycles.use_adaptive_sampling=True;S.cycles.use_denoising=True;S.cycles.max_bounces=10;S.cycles.sample_clamp_indirect=6
pr=bpy.context.preferences.addons['cycles'].preferences
for t in('OPTIX','CUDA'):
    try:
        pr.compute_device_type=t;pr.get_devices();ds=[d for d in pr.devices if d.type==t]
        for d in pr.devices:d.use=d.type==t
        if ds:S.cycles.device='GPU';S.cycles.denoiser='OPTIX' if t=='OPTIX' else 'OPENIMAGEDENOISE';print('DEVICE',t,[d.name for d in ds]);break
    except Exception as e:print('devfail',t,e)
S.render.resolution_x=RX;S.render.resolution_y=RX*10//16;S.render.image_settings.file_format='PNG';S.view_settings.view_transform='AgX'
try:S.view_settings.look='AgX - Medium High Contrast'
except Exception as e:print('look',e)
S.view_settings.exposure=.5
def shoot(f):S.render.filepath=os.path.join(D,f);bpy.ops.render.render(write_still=True);print('RENDERED',f,flush=True)
if MODE.startswith('still'):shoot(MODE+'.png')
elif MODE.startswith('film'):
    S.render.use_persistent_data=True;S.render.use_motion_blur=True;S.render.motion_blur_shutter=.5;a,b=map(int,(MODE.split(':')+['0-%d'%(N-1)])[1].split('-'))
    for i in range(N):
        co.location,co.rotation_quaternion=pose(i);cd.dof.focus_distance=FOCUS(co.location)
        co.keyframe_insert('location',frame=i);co.keyframe_insert('rotation_quaternion',frame=i);cd.dof.keyframe_insert('focus_distance',frame=i)
    for i in range(a,b+1):S.frame_set(i);shoot('film/%03d.png'%i)
else:
    R=Matrix(((1,0,0),(0,0,1),(0,-1,0)));v3=lambda v:[round(x,5) for x in R@V(v)]  # Blender z-up to three.js y-up
    def qt(q):k=(R@q.to_matrix()).to_quaternion();return [round(k.x,6),round(k.y,6),round(k.z,6),round(k.w,6)]
    def bounds(n):
        P=[o.matrix_world@V(c) for o in OBJ[G[n]:E[n]] if o.type=='MESH' for c in o.bound_box];lo=[min(p[i] for p in P) for i in range(3)];hi=[max(p[i] for p in P) for i in range(3)];return [(a+b)/2 for a,b in zip(lo,hi)],[b-a for a,b in zip(lo,hi)]
    # planes face -y in Blender; a three.js plane faces +z, which is the same direction after conversion
    up=lambda e:qt(e.matrix_world.to_quaternion()@Quaternion((1,0,0),math.pi/2))
    def screen(e,x,y,z,w,h):return dict(pos=v3(e.matrix_world@V((x,y,z))),quat=up(e),w=w,h=h)
    def det(l,n,c):
        m,z=bounds(n);return dict(label=l,center=v3(m),w=round(z[0],4),h=round(z[2],4),color=c)
    nm9=dict(monitor='Power on RohitOS',network='Fire the neural network',loss='Skills',webcam='Object detection on or off',rig='Boost the GPU rig',certs='Education and certificates',robot='Computer vision projects',note='Contact Rohit',lamp='Desk lamp')
    hs={}
    for k,t in nm9.items():
        c,z=bounds(k) if k!='webcam' else (mo.matrix_world@V((0,-.003,.229)),(.1,.05,.05));hs[k]=dict(center=v3(c),size=[round(abs(z[0]),4),round(abs(z[2]),4),round(abs(z[1]),4)],name=t)
    hs['rig']['size']=[.26,.46,.05]
    c=mo.matrix_world@V((-.315,-.021,-.2255));hs['note'].update(center=v3(c),size=[.08,.08,.01])
    hexc=lambda c:'#%02x%02x%02x'%tuple(int(255*x**(1/2.2)) for x in c)
    man=dict(aspect=1.6,vfov=round(math.degrees(2*math.atan(math.tan(cd.angle/2)/1.6)),5),path=[dict(pos=v3(pose(i)[0]),quat=qt(pose(i)[1])) for i in range(N)],
      screens=dict(os=screen(mo,0,-.0156,.007,.676,.38),loss=screen(s2,0,-.0117,.004,.41,.255)),net=[[v3(nn.matrix_world@a) for a in l] for l in P],
      fans=[dict(pos=v3(f.matrix_world.translation),quat=up(f),r=.06,color=hexc(c)) for f,c in FANS],bulbs=[v3((p[0],p[1]-.004,p[2]-.008)) for p in pts],eyes=[v3(e.matrix_world.translation) for e in EYES],
      detections=[det('coffee 0.98','coffee','#34d399'),det('robot 0.95','robot','#22d3ee'),det('lamp 0.93','lamp','#fbbf24'),det('keyboard 0.97','keyboard','#f472b6')],hotspots=hs)
    json.dump(man,open(os.path.join(D,'room.json'),'w'),separators=(',',':'))
    bpy.ops.object.select_all(action='DESELECT');keep=[]
    for o in OBJ:
        if o in SKIP or o.type not in('MESH','CURVE') or (o.data.materials and o.data.materials[0].name=='gls'):continue
        if o.type=='CURVE':o.data.bevel_resolution=0;o.data.resolution_u=4
        o.modifiers.clear();o.select_set(True);keep.append(o)
    bpy.context.view_layer.objects.active=next(o for o in keep if o.type=='MESH');bpy.ops.object.convert(target='MESH');bpy.ops.object.join()
    o=bpy.context.object;o.data.materials.clear();print('TRIS',sum(len(p.vertices)-2 for p in o.data.polygons))
    bpy.ops.export_scene.gltf(filepath=os.path.join(D,'room.glb'),use_selection=True,export_normals=False,export_texcoords=False,export_materials='NONE')
