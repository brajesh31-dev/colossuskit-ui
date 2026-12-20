"""ColossusKit / Patch Bay. Two registered render layers; original procedural geometry."""
import math,random,sys
import bpy
from pathlib import Path
from mathutils import Vector
random.seed(1211)
out=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else Path('/tmp/patch-bay-render')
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
cast=mat('Neutral gray hammered booth iron',[(.059,.056,.050),(.248,.228,.194)],.54,.53,16,(1,1,1),.22)
bright=mat('Worn nickel amplifier edge',[(.164,.155,.133),(.55,.514,.447)],.41,.66,12,(1,.8,1),.24)
dark=mat('Black grommet rubber',[(.009,.009,.008),(.047,.043,.035)],.58,.04,24,(1,1,1),.29)
mid=mat('Soft casement gray',[(.115,.106,.088),(.30,.278,.238)],.63,.15,15,(1,1,1),.21)
paper=mat('Ivory stock and white enamel',[(.43,.392,.317),(.76,.708,.619)],.66,0,17)
ink=mat('Machine label charcoal',[(.018,.017,.015),(.069,.064,.054)],.70,0)
red=mat('Vermilion woven patch wrap',[(.32,.022,.007),(.711,.084,.034)],.44,.13,17,(1,1,1),.31)
def txt(label,x,y,z,size,m):
 n=bpy.data.curves.new('Transfer lettering '+label,'FONT');n.body=label;n.size=size;n.align_x='CENTER';n.align_y='CENTER';n.extrude=.0017
 o=bpy.data.objects.new('Transfer lettering '+label,n);bpy.context.collection.objects.link(o);o.location=(x,y,z);return apply(o,m)
def ell(name,x,y,z,rx,ry,rz,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=30,ring_count=18,location=(x,y,z));o=bpy.context.object;o.name=name;o.scale=(rx,ry,rz);apply(o,m)
 for p in o.data.polygons:p.use_smooth=True
 return o
def light(name,at,power,size,color):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=color
 o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=at;o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
def rig(w,h,span,samples):
 setup(w,h,span);s=bpy.context.scene;s.cycles.samples=samples;s.cycles.use_denoising=False;s.world.color=(.27,.27,.27);s.view_settings.exposure=.65
 light('Warm paper softbox',(-4.3,-2.6,5.8),640,4.5,(1,.94,.83))
 light('Cool nickel kicker',(3.8,1.6,4.7),235,3.5,(.87,.94,1))
 bpy.context.view_layer.update()
rig(960,585,8.42,22)
box('Booth patch-bay body',0,0,-.044,7.99,4.73,.36,.174,dark)
box('Texture-coated gray face',0,0,.135,7.88,4.60,.266,.121,cast)
for x in (-3.751,3.751):
 box('Rolled silver face upright',x,.006,.308,.23,4.461,.142,.053,bright)
 for y in (-2.05,2.05):bolt(x,y,.39,.083)
for y in (-2.163,2.162):
 box('Rolled silver edge rail',0,y,.31,7.42,.159,.105,.045,bright)
box('Long routing channel',0,.02,.266,3.16,3.965,.113,.069,dark)
box('Canvas beneath wiring channel',0,.02,.326,3.03,3.82,.039,.042,mid)
for y in (-1.826,1.786):
 for i in range(15):
  x=(i-7)*.19
  box('Booth wire retaining slot',x,y,.346,.094,.10,.019,.009,dark)
for y in (-1.36,-.68,0,.68,1.36):
 line('Wiring orientation scribe',[(-1.40,y,.350),(1.40,y,.350)],.006,bright)
# Large engraved sockets arranged as two physically different columns.
project=[]
for side,names in ((-1,('DIALOGUE','MUSIC','EFFECTS')),(1,('MONITOR','RECORD','HOUSE'))):
 x=side*2.06; col=[]
 for i,y in enumerate((1.42,0,-1.42)):
  # Release escutcheon and keyed deep well, six original modeled geometry sockets.
  box('Socket mounting bracket',x,y,.292,.979,.966,.096,.15,dark)
  disk('Brushed ring',x,y,.369,.461,.091,bright,48)
  disk('Dark socket well',x,y,.422,.339,.051,dark,64)
  ring(x,y,.448,.282,.013,mid)
  for j in range(3 if side<0 else 4):
   a=j*math.tau/(3 if side<0 else 4)
   disk('Contact gleam',x+.147*math.cos(a),y+.147*math.sin(a),.446,.030,.017,bright,16)
  xl=side*3.159
  box('Ivory socket name',xl,y,.258,.991,.272,.061,.033,paper)
  txt(names[i],xl,y,.304,.123,ink)
  p=world_to_camera_view(bpy.context.scene,bpy.context.scene.camera,Vector((x,y,.46)))
  col.append([round(p.x*100,5),round((1-p.y)*100,5)])
 project.append(col)
# Patch label, separate rubber clerk molded into a narrow booth cubby.
box('Ivory plate receiver',0,2.042,.321,3.270,.358,.13,.065,dark)
box('Ivory machine nameplate',0,2.036,.400,3.18,.277,.049,.035,paper)
txt('B O O T H   P A T C H   /   0 6',0,2.036,.430,.148,ink)
txt('I N P U T S',-2.741,2.01,.301,.145,paper)
txt('O U T P U T S',2.749,2.01,.301,.145,paper)
# Simple radio-booth "Ruff" rubber puppet; wholly original sculpt, fixed on the case.
x,y,z=0,-1.945,.392
box('Puppet carrier mounted into lower pocket',x,y,.310,1.22,.512,.09,.077,dark)
ell('Latex head',x,y+.004,z,.355,.222,.203,ink)
ell('Puppet left lobe',-.253,y+.11,z+.063,.133,.148,.099,ink)
ell('Puppet right lobe',.253,y+.11,z+.063,.133,.148,.099,ink)
for a in (-1,1):
 ell('Warm rabbit eye',a*.112,y+.014,z+.164,.077,.070,.058,paper)
 ell('Black rabbit pupil',a*.101,y-.003,z+.215,.031,.031,.021,dark)
 ell('Puppet elbows',a*.237,y-.157,z-.006,.121,.086,.079,ink)
ell('Flat gray nose',0,y-.111,z+.137,.106,.059,.051,mid)
for j in range(109):
 x=random.uniform(-3.51,3.51);sy=random.choice([-2.142,2.14])+random.uniform(-.044,.044)
 line('Small scuffs on rolled lip',[(x,sy,.37),(x+.031,sy+.015,.371)],.003,dark)
render('board')
rig(154,154,.61,16)
disk('Plug collar',0,0,.056,.263,.112,dark,36)
disk('Vermilion audio plug ring',0,0,.139,.223,.104,red,22)
disk('Satin central rivet',0,0,.197,.129,.040,bright,42)
ring(0,0,.222,.082,.008,paper)
render('plug')
(out/'projection.json').write_text(json.dumps({'sockets':project,'width':960,'height':585},separators=(',',':'))+'\n')
