import bpy, sys, math, os, time, random
from mathutils import Vector
A=dict(a.split('=') for a in sys.argv[1:])
W=int(A.get('w',540));H=int(A.get('h',960));SPP=int(A.get('spp',24));OUT=A['out'];STEP=float(A.get('step',7.6))
times=[float(x) for x in A['t'].split(',')] if 't' in A else None
FPS=24
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
def node_mat(name,col,rough=.5,metal=0,emit=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=(*emit,1);b.inputs['Emission Strength'].default_value=0
    return m,b
def wood(name,c1,c2,scale=1,axis=0,rough=.42):
    m,b=node_mat(name,c1,rough);n=m.node_tree.nodes;l=m.node_tree.links
    tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');oi=n.new('ShaderNodeObjectInfo')
    sc=[26*scale]*3;sc[axis]=1.3*scale;mp.inputs['Scale'].default_value=sc
    ad=n.new('ShaderNodeVectorMath');ad.operation='ADD';mu=n.new('ShaderNodeVectorMath');mu.operation='SCALE';mu.inputs['Scale'].default_value=37
    l.new(oi.outputs['Random'],mu.inputs[0]);l.new(tc.outputs['Object'],ad.inputs[0]);l.new(mu.outputs[0],ad.inputs[1]);l.new(ad.outputs[0],mp.inputs[0])
    nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=1.6;nz.inputs['Detail'].default_value=9;nz.inputs['Distortion'].default_value=.9;l.new(mp.outputs[0],nz.inputs['Vector'])
    cr=n.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].position=.33;cr.color_ramp.elements[1].position=.68;cr.color_ramp.elements[0].color=(*c2,1);cr.color_ramp.elements[1].color=(*c1,1);l.new(nz.outputs[0],cr.inputs[0])
    hs=n.new('ShaderNodeHueSaturation');mr=n.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=.72;mr.inputs['To Max'].default_value=1.18;l.new(oi.outputs['Random'],mr.inputs[0]);l.new(mr.outputs[0],hs.inputs['Value']);l.new(cr.outputs[0],hs.inputs['Color']);l.new(hs.outputs[0],b.inputs['Base Color'])
    bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.12;bp.inputs['Distance'].default_value=.002;l.new(nz.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
    return m
def box(name,dim,loc,mat,bev=.0025):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.scale=dim
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(mat)
    if bev:
        q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=3
    return o
OAK=wood('oak',(.50,.30,.145),(.27,.135,.055))
WAL=wood('wal',(.17,.085,.042),(.07,.033,.017))
BRASS,_=node_mat('brass',(.83,.55,.23),.22,1)
FLOOR=wood('floor',(.20,.125,.075),(.115,.066,.037),.5,1,.33)
# perete tencuiala
WALL,wb=node_mat('wall',(.21,.165,.125),.92);n=WALL.node_tree.nodes;l=WALL.node_tree.links
nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=1.1;nz.inputs['Detail'].default_value=8;tc=n.new('ShaderNodeTexCoord');l.new(tc.outputs['Object'],nz.inputs['Vector'])
cr=n.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].position=.3;cr.color_ramp.elements[1].position=.72;cr.color_ramp.elements[0].color=(.13,.10,.078,1);cr.color_ramp.elements[1].color=(.23,.185,.145,1);l.new(nz.outputs[0],cr.inputs[0]);l.new(cr.outputs[0],wb.inputs['Base Color'])
box('wall',(9,.1,7),(0,1.7,3.4),WALL,0)
for k in range(-14,15): box('fl',(.178,9,.02),(k*.18,-2.6,-.01),FLOOR,.0015)
# suport
bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=.17,depth=.05,location=(0,0,.025));base=bpy.context.object;base.data.materials.append(WAL);q=base.modifiers.new('b','BEVEL');q.width=.006;q.segments=3
N=26;TH=.03;PITCH=.0575;Z0=.20
bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=.009,depth=1.70,location=(0,0,.88));bpy.context.object.data.materials.append(BRASS)
slats=[];bulbs=[]
random.seed(4)
def L(i): return 1.10*(1-i/N)**.96+.075
for i in range(N):
    o=box('s%d'%i,(L(i),.05,TH),(0,0,0),OAK if i%5!=2 else WAL,.003);slats.append(o)
    m,b=node_mat('bulb%d'%i,(1,.83,.6),.25,0,(1,.56,.2))
    for sg in (-1,1):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=.0125,location=(sg*(L(i)/2-.018),0,TH/2+.0115));u=bpy.context.object;u.data.materials.append(m);bpy.ops.object.shade_smooth();u.parent=o
    bulbs.append(b)
# stea
import bmesh
me=bpy.data.meshes.new('star');bm=bmesh.new();R,r,d=.088,.037,.026;pts=[bm.verts.new((math.sin(k*math.pi/5)*(R if k%2==0 else r),0,math.cos(k*math.pi/5)*(R if k%2==0 else r))) for k in range(10)]
f=bm.verts.new((0,-d,0));bk=bm.verts.new((0,d,0))
for k in range(10): bm.faces.new((pts[k],pts[(k+1)%10],f));bm.faces.new((pts[(k+1)%10],pts[k],bk))
bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);star=bpy.data.objects.new('star',me);S.collection.objects.link(star)
SM,sb=node_mat('starm',(.95,.66,.28),.2,1,(1,.60,.22));me.materials.append(SM)
# cadouri
def gift(x,y,w,dp,h,rot,mat,rib):
    e=bpy.data.objects.new('g',None);S.collection.objects.link(e);e.location=(x,y,0);e.rotation_euler=(0,0,rot)
    for o in (box('g',(w,dp,h),(0,0,h/2),mat,.006),box('r',(.026,dp+.003,h+.003),(0,0,h/2),rib,.001),box('r',(w+.003,.026,h+.003),(0,0,h/2),rib,.001)): o.parent=e
    for a in (.55,-.55,math.pi+.55,math.pi-.55):
        bpy.ops.mesh.primitive_torus_add(major_radius=.036,minor_radius=.0065,location=(math.cos(a)*.036,math.sin(a)*.036,h+.02),rotation=(math.pi/2-.5,0,a));t=bpy.context.object;t.scale=(1,.6,1);t.data.materials.append(rib);bpy.ops.object.shade_smooth();t.parent=e
CREAM,_=node_mat('cream',(.62,.52,.40),.75);GREEN,_=node_mat('green',(.045,.085,.05),.7);RED,_=node_mat('red',(.27,.03,.022),.5);KR,_=node_mat('kraft',(.36,.22,.12),.85)
gift(-.50,.38,.32,.26,.20,.32,GREEN,BRASS);gift(.52,.36,.28,.28,.27,-.28,CREAM,RED);gift(.37,-.10,.20,.15,.10,.45,KR,GREEN);gift(-.36,-.12,.17,.17,.12,-.35,RED,CREAM)
# ghirlanda neclara pe perete
WL,wlb=node_mat('wl',(1,.8,.5),.3,0,(1,.52,.18))
for k in range(46):
    x=-1.5+3.0*k/45+random.uniform(-.02,.02);z=2.55-.30*abs(math.sin(k/45*math.pi*3))**.8+random.uniform(-.02,.02)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=.0095,location=(x,1.6,z));bpy.context.object.data.materials.append(WL)
def area(loc,tgt,size,col):
    d=bpy.data.lights.new('a','AREA');d.size=size;d.color=col;o=bpy.data.objects.new('a',d);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return d
key=area((-2.6,-2.6,3.2),(0,0,.9),1.5,(1,.86,.70));rim=area((2.6,.9,2.4),(0,0,1),.8,(1,.78,.55));fill=area((2.4,-3.6,1.6),(0,0,1),2.5,(.72,.82,1))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.5,.6,.8,1)
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);S.camera=co;cam.sensor_fit='VERTICAL';cam.lens=54;cam.sensor_height=36;cam.dof.use_dof=True;cam.dof.aperture_fstop=1.3
def sm(a,b,t): u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)
def back(u,s=1.25): u=max(0,min(1,u));return 1+(s+1)*(u-1)**3+s*(u-1)**2
LAND=[.12+i*.142 for i in range(N)]   # ultima ~3.67
def zrest(i): return Z0+i*PITCH
ZT=zrest(N-1)
STARL=6.4
def pose(t):
    spin=math.radians(-38)*sm(4.0,12.6,t)
    for i,o in enumerate(slats):
        u=(t-(LAND[i]-.55))/.55
        if u<0: o.hide_render=True
        else: o.hide_render=False
        for c in o.children: c.hide_render=o.hide_render
        uu=min(1,u);z=zrest(i)+(1-uu**2)*2.3
        if t>LAND[i]: q=t-LAND[i];z+=abs(math.sin(q*22))*.010*math.exp(-q*13)
        # rasucire de jos in sus
        a=math.radians(((i*STEP+90)%180)-90)*back((t-(3.85+.035*i))/1.25) if t>3.85+.035*i else 0
        o.location=(0,0,z);o.rotation_euler=(0,0,(1-uu)*1.5*(1 if i%2 else -1)+a+spin)
        k=5.05+(STARL-5.05)*(i/N)
        e=sm(k,k+.10,t)*(1+1.2*math.exp(-max(0,t-k)*5)); tw=1+.16*math.sin(t*2.1+i*1.9)
        bulbs[i].inputs['Emission Strength'].default_value=34*e*tw
    us=(t-5.75)/.55;star.hide_render=us<0;star.location=(0,0,ZT+.12+(1-min(1,max(0,us))**2)*1.6);star.rotation_euler=(0,0,(1-back(us,.6))*5 if us<1 else .22*math.sin((t-6.3)*.9))
    sb.inputs['Emission Strength'].default_value=3.2*sm(STARL-.03,STARL+.08,t)*(1+1.5*math.exp(-max(0,t-STARL)*4))
    d=sm(4.6,6.3,t)
    key.energy=150*(1-d*.70);rim.energy=60*(1-d*.35);fill.energy=45*(1-d*.6);bg.inputs[1].default_value=.16*(1-d*.6)
    wlb.inputs['Emission Strength'].default_value=26*sm(5.9,6.8,t)
    p=sm(0,12.6,t);D=6.05-.45*p;eye=Vector((.35-.55*p,-D,1.02+.18*p));tg=Vector((0,0,1.27));co.location=eye;co.rotation_euler=(tg-eye).to_track_quat('-Z','Y').to_euler();cam.dof.focus_distance=D-.1
S.render.engine='CYCLES';c=S.cycles;c.device='CPU';c.samples=SPP;c.use_adaptive_sampling=True;c.adaptive_threshold=.04;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=3;c.diffuse_bounces=2;c.glossy_bounces=2;c.sample_clamp_indirect=3;c.use_fast_gi=False
S.render.use_persistent_data=True;S.render.threads_mode='FIXED';S.render.threads=int(A.get('th',4));S.render.use_motion_blur=False
S.render.resolution_x=W;S.render.resolution_y=H;S.render.image_settings.file_format='PNG'
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=float(A.get('exp',.55))
os.makedirs(OUT,exist_ok=True)
fr=[(None,t) for t in times] if times else [(k,k/FPS) for k in range(int(A['a']),int(A['b']),int(A.get('stride',1)))]
for k,t in fr:
    p=os.path.join(OUT,('t%05.2f.png'%t) if k is None else 'f%04d.png'%k)
    if k is not None and os.path.exists(p): continue
    t0=time.time();pose(t);S.render.filepath=p;bpy.ops.render.render(write_still=True);print('FR',p,round(time.time()-t0,1),flush=True)
