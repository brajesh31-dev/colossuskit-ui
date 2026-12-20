"""ColossusKit / Soundstage Marker. Two registered render layers; original procedural geometry."""
import math,random,sys
import bpy
from pathlib import Path
from mathutils import Vector
random.seed(1211)
out=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else Path('/tmp/soundstage-marker-render')
out.mkdir(parents=True,exist_ok=True)
def mat(name,colors,rough=.5,metal=0,scale=12,stretch=(1,1,1),grain=.12):
 m=bpy.data.materials.new(name);m.use_nodes=True
 n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF');p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 t=n.new('ShaderNodeTexCoord');v=n.new('ShaderNodeVectorMath');v.operation='MULTIPLY';v.inputs[1].default_value=stretch;l.new(t.outputs['Object'],v.inputs[0])
 s=n.new('ShaderNodeTexNoise');s.inputs['Scale'].default_value=scale;l.new(v.outputs[0],s.inputs['Vector'])
 r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.22;r.color_ramp.elements[0].color=(*colors[0],1);r.color_ramp.elements[1].position=.78;r.color_ramp.elements[1].color=(*colors[1],1)
 l.new(s.outputs['Fac'],r.inputs[0]);l.new(r.outputs[0],p.inputs['Base Color'])
 u=n.new('ShaderNodeTexNoise');u.inputs['Scale'].default_value=98;l.new(v.outputs[0],u.inputs['Vector'])
 b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=grain;b.inputs['Distance'].default_value=.019;l.new(u.outputs['Fac'],b.inputs['Height']);l.new(b.outputs[0],p.inputs['Normal'])
 return m
def apply(o,m):o.data.materials.append(m);return o
def edge(o,name,r):
 if r:
  b=o.modifiers.new(name,'BEVEL');b.width=r;b.segments=4;o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 return o
def box(name,x,y,z,sx,sy,sz,r,m):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.name=name;o.dimensions=(sx,sy,sz)
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return apply(edge(o,'Hand-beveled edge',r),m)
def disk(name,x,y,z,r,d,m,n=48):
 bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=d,location=(x,y,z));o=bpy.context.object;o.name=name;return apply(edge(o,'Machined bevel',.011),m)
def line(name,pts,w,m):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=w;c.bevel_resolution=1
 s=c.splines.new('POLY');s.points.add(len(pts)-1)
 for p,co in zip(s.points,pts):p.co=(*co,1)
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);return apply(o,m)
def ring(x,y,z,r,w,m):
 line('Scribed circle',[(x+r*math.cos(i*math.tau/64),y+r*math.sin(i*math.tau/64),z) for i in range(65)],w,m)
def bolt(x,y,z,r):
 disk('Anchoring screw',x,y,z,r,.035,bright)
 line('Screw slot',[(x-r*.55,y-r*.29,z+.019),(x+r*.55,y+r*.29,z+.019)],.008,dark)
def setup(width,height,span):
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 s=bpy.context.scene;s.render.engine='CYCLES';s.render.film_transparent=True;s.render.resolution_x=width;s.render.resolution_y=height;s.render.resolution_percentage=100
 s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.view_settings.view_transform='AgX'
 bpy.ops.object.camera_add(location=(0,0,12));o=bpy.context.object;o.data.type='ORTHO';o.data.ortho_scale=span;s.camera=o
def render(name):
 bpy.context.scene.render.filepath=str(out/f'{name}.png');bpy.ops.render.render(write_still=True)
import json
from bpy_extras.object_utils import world_to_camera_view
gray=mat('Desaturated painted beech',[(.15,.142,.125),(.46,.429,.38)],.61,.08,13,(.4,6,1),.20)
wood=mat('Flat graphite stage boards',[(.041,.039,.035),(.128,.118,.103)],.65,.05,10,(.4,6,1),.25)
rail=mat('Nickel edge cleats',[(.102,.099,.091),(.461,.446,.408)],.46,.63,14,(1,1,1),.25)
black=mat('Graphite theatrical equipment',[(.019,.019,.017),(.089,.084,.075)],.51,.21,21,(1,1,1),.23)
curtain=mat('Black canvas tabs',[(.023,.021,.019),(.137,.125,.11)],.79,.01,24,(1,1,1),.29)
bright=mat('Worn chalk lines',[(.22,.203,.17),(.37,.343,.285)],.78,0,20)
paper=mat('Aged white practice notecard',[(.44,.415,.361),(.76,.708,.60)],.78,0,24)
light=mat('Porcelain lens',[(.3,.292,.26),(.72,.695,.611)],.38,.16,16)
rubber=mat('Gray latex puppet',[(.021,.021,.019),(.105,.103,.087)],.64,.02,25,(1,1,1),.25)
red=mat('Orange-scarlet rehearsal lacquer',[(.36,.019,.006),(.76,.081,.023)],.36,.21,22,(1,1,1),.22)
def boxx(name,loc,size,r,m):return box(name,*loc,*size,r,m)
def sphere(name,x,y,z,sx,sy,sz,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=30,ring_count=18,location=(x,y,z))
 o=bpy.context.object;o.name=name;o.scale=(sx,sy,sz);apply(o,m)
 for f in o.data.polygons:f.use_smooth=True
 return o
def text(label,x,y,z,size,m,rot=0):
 c=bpy.data.curves.new('Printed '+label,'FONT');c.body=label;c.size=size;c.align_x='CENTER';c.align_y='CENTER';c.extrude=.0013
 o=bpy.data.objects.new('Printed '+label,c);bpy.context.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler.x=rot;return apply(o,m)
def beam(name,a,b,r,m):
 a=Vector(a);b=Vector(b);u=(a+b)/2
 o=disk(name,*u,r,(b-a).length,m,36);o.rotation_mode='QUATERNION';o.rotation_quaternion=(b-a).to_track_quat('Z','Y');return o
def white_light(name,pos,intensity,size,tone):
 d=bpy.data.lights.new(name,'AREA');d.energy=intensity;d.shape='DISK';d.size=size;d.color=tone
 o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector((0,0,.35))-o.location).to_track_quat('-Z','Y').to_euler()
def rig(w,h,span,target=(0,.02,.47),samples=25):
 setup(w,h,span);s=bpy.context.scene;s.cycles.samples=samples;s.cycles.use_denoising=False;s.world.color=(.27,.27,.27);s.view_settings.exposure=.69
 white_light('Warm soundstage softbox',(-3.7,-3.8,6.7),670,5.4,(1,.92,.78))
 white_light('Cool nickel edge',(3.3,1.9,4.8),255,3.8,(.87,.94,1))
 white_light('Rear lantern fill',(-1.0,4.3,3.8),117,3.1,(1,.91,.81))
 c=s.camera;t=Vector(target);c.location=t+Vector((0,-7.3,9.7));c.rotation_euler=(t-c.location).to_track_quat('-Z','Y').to_euler();bpy.context.view_layer.update()
rig(960,545,8.38)
boxx('Portable rehearsal stage plinth',(0,0,-.139),(7.94,3.70,.41),.142,black)
boxx('Press-cast front edging',(0,-1.76,.004),(7.71,.163,.27),.055,rail)
boxx('Gray platform surface',(0,0,.051),(7.83,3.57,.16),.087,gray)
for i in range(7):
 y=(i-3)*.466-.12
 boxx('Removable waxed stage board',(0,y,.149),(7.71,.452,.085),.022,wood)
 for x in (-3.67,3.67):
  disk('Countersunk board pin',x,y+.04,.192,.038,.019,rail,16)
# Fixed backdrop: separate draping folds and molded rail, never part of move control.
boxx('Dark gray acoustic upstand',(0,1.578,.73),(7.57,.27,1.56),.075,black)
boxx('Paneled top mounting beam',(0,1.529,1.544),(7.50,.35,.106),.033,rail)
for j in range(42):
 x=(j-20.5)*.175
 boxx('Soft curtain vertical fold',(x,1.387+math.sin(j*1.94)*.039,.864),( .23,.203+(j%3)*.022,1.321),.075,curtain)
boxx('Ivory backstage stage plaque',(.059,1.227,1.124),(2.50,.143,.406),.057,paper)
text('R E H E A R S A L  0 4',.059,1.150,1.145,.151,black,math.pi/2)
# Sculpted small rubber actor "Purl" waits on a gray crate stage left.
x,y=-3.08,1.0
boxx('Actor seating crate',(x,y,.26),(.89,.493,.145),.063,rail)
sphere('Purl balled-up body',x,y,.507,.332,.239,.295,rubber)
sphere('Purl rounded chin',x,y-.092,.746,.333,.268,.225,rubber)
for side in (-1,1):
 sphere('Purl ear',x+side*.243,y+.071,.857,.092,.129,.139,rubber).rotation_euler.y=side*.28
 sphere('Purl eye white',x+side*.113,y-.316,.781,.071,.047,.075,light)
 sphere('Purl pupil',x+side*.105,y-.358,.791,.029,.024,.032,black)
 sphere('Purl boot',x+side*.132,y-.209,.395,.110,.125,.085,rubber)
sphere('Muzzle button',x,y-.342,.698,.118,.062,.057,black)
# Stationary practical Fresnel used solely as a theater set prop, its beam aimed at curtains.
x,y=3.05,.91
for a in (.1,2.2,4.3):
 end=(x+.43*math.cos(a),y+.37*math.sin(a),.208)
 beam('Tripod leg',(x,y,.43),end,.022,rail)
beam('Fixed lamp column',(x,y,.38),(x,y,1.146),.048,rail)
p=(x,y,1.135); d=(x-.34,y+.21,1.28)
beam('Fresnel cylindrical housing',p,d,.22,black)
beam('Frosted Fresnel glass',d,(d[0]-.038,d[1]+.033,d[2]+.02),.182,light)
for j in range(5):
 a=(d[0]-.017*j,d[1]+.012*j,d[2]+.007*j)
 beam('Small machined lamp flange',a,(a[0]-.013,a[1]+.009,a[2]+.005),.223-(j%2)*.012,rail)
# Marking field: thin gray chalk registration lines physically baked onto stage boards.
xmin,xmax,ymin,ymax=-2.66,2.66,-1.22,.58
z=.196
for i in range(6):
 px=xmin+(xmax-xmin)*i/5
 for j in range(6):
  py=ymin+(ymax-ymin)*j/5
  mark_length=.056 if i in (0,5) or j in (0,5) else .036
  line('Chalk rehearsal cross',[(px-mark_length,py,z),(px+mark_length,py,z)],.010,bright)
  line('Chalk rehearsal cross',[(px,py-mark_length,z),(px,py+mark_length,z)],.010,bright)
for py in (ymin,ymax):
 line('Floor chalk boundary',[(xmin,py,z),(xmax,py,z)],.008,bright)
for px in (xmin,xmax):
 line('Floor chalk boundary',[(px,ymin,z),(px,ymax,z)],.008,bright)
for j,x in enumerate((-2.18,-1.09,0,1.09,2.18)):
 text(str(j+1).zfill(2),x,-1.509,.195,.120,paper)
def proj(x,y):
 point=world_to_camera_view(bpy.context.scene,bpy.context.scene.camera,Vector((x,y,z)))
 return [round(point.x*100,4),round((1-point.y)*100,4)]
m={'min':proj(xmin,ymax),'max':proj(xmax,ymin),'puckWidthPct':round(.73/8.38*100,4)}
render('stage')
rig(200,182,.73,(0,0,0),23)
disk('Low cylindrical stage-mark rubber base',0,0,.039,.296,.075,rubber,56)
disk('Small scarlet rehearsal marker',0,0,.096,.269,.094,red,36)
disk('Tactile domed plate',0,0,.156,.195,.045,red,48)
ring(0,0,.182,.156,.011,paper)
line('Mark center horizontal',[(-.081,0,.188),(.081,0,.188)],.012,paper)
line('Mark center vertical',[(0,-.081,.188),(0,.081,.188)],.012,paper)
render('puck')
(out/'geometry.json').write_text(json.dumps(m,separators=(',',':'))+'\n')
