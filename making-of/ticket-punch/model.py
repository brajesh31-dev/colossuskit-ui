"""Original miniature ticket booth, two registered Blender passes."""
import bpy, math, json, os, sys
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from pathlib import Path
d=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else Path('.');d.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=False
scene.render.resolution_x=1120;scene.render.resolution_y=660;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='AgX'
def material(name,c,metal=0,rough=.5,grain=.12):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
 n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if grain:
  noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=54;noise.inputs['Detail'].default_value=3.2
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=grain;bump.inputs['Distance'].default_value=.035
  l.new(noise.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],p.inputs['Normal'])
 return m
paper=material('warm card',(.86,.77,.61),rough=.87,grain=.045)
plaster=material('dusty lath',(.21,.205,.18),rough=.9)
iron=material('roughened cast iron',(.065,.063,.055),.65,.42,.28)
steel=material('pitted steel',(.32,.305,.26),.74,.34,.2)
burnt=material('black ink',(.021,.020,.018),.08,.71,.1)
skin=material('charcoal rubber puppet',(.062,.063,.058),.05,.58,.25)
red=material('vermilion lacquer',(.61,.043,.026),.18,.37,.1)
inkred=material('printer red',(.43,.023,.013),rough=.72)
ivory=material('aged sign stock',(.77,.70,.55),rough=.8)
enamel=material('warm enamel sclera',(.58,.56,.49),.03,.28,.02)
pupil=material('black glossy glass',(.017,.016,.013),.10,.2,.015)
lever=[]
def finish(o,name,m,edge=0):
 o.name=name;o.data.materials.append(m)
 if edge:
  b=o.modifiers.new('Edge scuff','BEVEL');b.width=edge;b.segments=3
  b=o.modifiers.new('Weighted corner normals','WEIGHTED_NORMAL')
 return o
def box(name,loc,dims,m,edge=.04,rot=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.dimensions=dims;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler.y=rot;return finish(o,name,m,edge)
def cyl(name,loc,r,d,m,front=False,n=48):
 bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=d,location=loc,rotation=(math.pi/2 if front else 0,0,0));return finish(bpy.context.object,name,m,.019)
def sphere(name,loc,dims,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,location=loc);o=bpy.context.object;o.scale=dims;finish(o,name,m)
 for p in o.data.polygons:p.use_smooth=True
 return o
def rod(name,a,b,r,m):
 v=Vector(b)-Vector(a);o=cyl(name,(Vector(a)+Vector(b))/2,r,v.length,m);o.rotation_mode='QUATERNION';o.rotation_quaternion=v.to_track_quat('Z','Y');return o
def letters(name,txt,loc,size,m,rotate=0):
 bpy.ops.object.text_add(location=loc,rotation=(math.pi/2,0,rotate));o=bpy.context.object;o.name=name;o.data.body=txt;o.data.size=size;o.data.extrude=.001;o.data.materials.append(m);return o
box('paper sweep',(0,1,-.18),(200,200,.28),paper,.01)
box('ticket counter, old ironwood',(0,-.04,.16),(6.3,2.3,.34),plaster,.10)
box('counter lower red tape',(0,-1.205,.12),(5.96,.07,.08),inkred,.019)
for k in range(10):box('score in counter '+str(k),(-2.83+k*.59,-1.20,.25),(.27,.012,.013),burnt,.002)
box('booth wall',(-2.1,.48,1.62),(2.31,.46,2.65),iron,.12)
box('deep window',(-2.10,.235,1.9),(1.68,.065,1.21),burnt,.10)
for a in [-2.99,-1.21]:box('window wood side',(a,.14,1.89),(.16,.24,1.40),plaster,.042)
box('window ledge',(-2.10,.05,1.2),(1.91,.75,.15),steel,.056)
box('enamel sign',(-2.1,.15,2.79),(2.22,.15,.57),ivory,.063)
letters('theatrical sign','BIJOU',(-2.82,.060,2.71),.37,burnt)
letters('booth identifier','T I C K E T S',(-2.63,.055,2.53),.115,inkred)
for x in [-3.05,-1.15]:
 for z in [2.59,2.99]:cyl('sign pin',(x,.050,z),.037,.037,steel,True,12)
cyl('red projector disc',(-2.12,.123,1.89),.65,.028,inkred,True,64)
def horn(name,a,b,r):
 v=Vector(b)-Vector(a)
 bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=r,radius2=.026,depth=v.length,location=(Vector(a)+Vector(b))/2)
 o=bpy.context.object;o.rotation_mode='QUATERNION';o.rotation_quaternion=v.to_track_quat('Z','Y');return finish(o,name,skin,.018)
horn('left rubber ear horn',(-2.54,-.038,2.03),(-2.75,.002,2.33),.164)
horn('right rubber ear horn',(-1.83,-.04,2.04),(-1.63,.01,2.34),.15)
for i,z in enumerate([2.17,2.24,2.16]):
 horn('notched crest '+str(i),(-2.42+.20*i,.05,z-.11),(-2.44+.20*i,.085,z+.12),.073)
sphere('miniature rubber clerk',(-2.16,.14,1.77),(.61,.20,.41),skin)
sphere('right curved cheek',(-1.76,-.045,1.61),(.20,.11,.22),skin)
sphere('left curved cheek',(-2.57,-.047,1.61),(.21,.11,.20),skin)
sphere('brow left',(-2.42,-.05,1.96),(.23,.12,.14),skin)
sphere('brow right',(-1.98,-.055,2.0),(.24,.13,.14),skin)
sphere('open mouth rubber lip',(-2.15,-.121,1.565),(.326,.145,.166),skin)
sphere('black mouth recess',(-2.15,-.253,1.569),(.276,.035,.105),burnt)
for i in range(6):
 x=-2.366+i*.086
 bpy.ops.mesh.primitive_cone_add(vertices=18,radius1=.005,radius2=.031,depth=.085,location=(x,-.288,1.595))
 finish(bpy.context.object,'cast fang '+str(i),enamel,.008)
for x,y,z in [(-2.40,-.19,1.87),(-1.99,-.20,1.91)]:
 sphere('glass eyes',(x,y,z),(.154,.095,.139),enamel)
 sphere('black pupils',(x+.05,y-.077,z+.004),(.065,.047,.077),pupil)
sphere('pitted charcoal snout',(-2.175,-.223,1.72),(.175,.098,.065),skin)
for i in range(5):
 sphere('rubber scale '+str(i),(-2.55+i*.176,-.019,2.09+(i%2)*.045),(.057,.021,.046),skin)
for i in range(3):sphere('rubber fingers',(-2.5+i*.11,-.27,1.29),(.079,.174,.084),skin)
box('punch base',(1.24,-.22,.55),(2.83,1.5,.45),iron,.13)
box('machined receiver plate',(1.12,-.55,.78),(2.57,.93,.09),steel,.029)
box('cast uprights',(1.34,.18,1.37),(2.26,.45,1.52),iron,.12)
box('ribbed cast crown',(1.34,-.07,1.88),(2.48,.79,.36),iron,.13)
box('die baulk',(1.21,-.41,1.27),(1.92,.73,.32),iron,.085)
box('die steel mouth',(1.16,-.793,1.18),(1.69,.045,.16),steel,.031)
box('ticket slot',(1.16,-.827,1.09),(1.62,.03,.071),burnt,.018)
for x in [.17,.45,.73,2.35]:
 box('matte ribs',(x,-.065,1.57),(.085,.16,.48),steel,.025)
for x in [.13,2.44]:
 for z in [.57,1.42,1.9]:cyl('nickel fastener',(x,-.802,z),.074,.10,steel,True,10)
box('press badge',(1.13,-.515,1.61),(.80,.067,.223),ivory,.021)
letters('cast model number','No. 07',(.834,-.552,1.55),.18,burnt)
pivot=(1.65,-.46,2.02)
cyl('rotating shaft',(pivot[0],pivot[1]+.13,pivot[2]),.19,.40,steel,True)
cyl('shaft centre',pivot,.092,.44,iron,True,12)
a=(pivot[0],-.49,pivot[2]);g=(2.98,-.49,2.71)
lever.append(rod('forged operator arm',a,g,.096,steel))
lever.append(rod('rubber grip core',(2.70,-.49,2.57),(3.06,-.49,2.75),.152,red))
for i in range(4):
 k=i*.084;lever.append(cyl('pressed grip rings',(2.73+k,-.49,2.59+k*.49),.153,.026,red))
cyl('ticket shuttle visible',(.74,-.87,.855),.055,.076,steel,True)
box('torn blank on ledge',(-1.91,-.36,1.36),(.69,.37,.019),ivory,.006)
def light(name,pos,target,power,size,col):
 bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.data.color=col;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
light('softbox warm left',(-4,-4,7),(0,0,1),970,4.2,(1,.91,.8))
light('cold metal edge',(4,-.4,5),(0,0,1.5),1030,3.0,(.79,.88,1))
light('soft bound',(0,-6,3),(0,0,1.2),260,3.7,(1,.97,.91))
bpy.ops.object.camera_add(location=(.12,-10.2,5.75));cam=bpy.context.object;cam.rotation_euler=(Vector((0,-.05,1.45))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=7.85;scene.camera=cam
scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.31,.29,.24,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.38
def pct(p):
 v=world_to_camera_view(scene,cam,Vector(p));return [round(v.x*100,3),round((1-v.y)*100,3)]
for o in lever:o.hide_render=True
scene.render.film_transparent=False;scene.render.filepath=str(d/'booth.png');bpy.ops.render.render(write_still=True)
for o in scene.objects:
 if o.type=='MESH':o.hide_render=o not in lever
 elif o.type=='FONT':o.hide_render=True
scene.render.film_transparent=True;scene.render.filepath=str(d/'handle.png');bpy.ops.render.render(write_still=True)
meta={'pivot':pct(pivot),'grip':pct((2.97,-.58,2.70)),'ticket':pct((1.27,-1.10,.90))}
(d/'projection.json').write_text(json.dumps(meta,separators=(',',':'))+'\n')
