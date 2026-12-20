"""Original practical film cue bench with one calibrated camera plate."""
import bpy, math, sys, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from pathlib import Path
D=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else Path('.');D.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=37;s.cycles.use_denoising=False
s.render.resolution_x=1060;s.render.resolution_y=610;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.view_settings.view_transform='AgX'
def mat(n,c,k=0,r=.44,g=.10):
 a=bpy.data.materials.new(n);a.use_nodes=True
 ns=a.node_tree.nodes;p=ns.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=k;p.inputs['Roughness'].default_value=r
 if g:
  t=ns.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=83
  b=ns.new('ShaderNodeBump');b.inputs['Strength'].default_value=g;b.inputs['Distance'].default_value=.034
  a.node_tree.links.new(t.outputs['Fac'],b.inputs['Height']);a.node_tree.links.new(b.outputs['Normal'],p.inputs['Normal'])
 return a
paper=mat('ivory matte',(.83,.751,.617),r=.87)
iron=mat('hammered black stage iron',(.064,.063,.057),.58,.55,.26)
metal=mat('scratched cast silver',(.37,.354,.313),.75,.34,.17)
soft=mat('smoky acetate strips',(.113,.107,.096),.22,.54,.20)
cream=mat('printed cream card',(.73,.669,.538),.05,.68,.065)
ink=mat('black embossed ink',(.023,.022,.02),.10,.55)
scarlet=mat('vermilion lacquer',(.651,.033,.023),.21,.36)
rubber=mat('model puppet dark rubber',(.106,.102,.096),0,.60,.245)
def finish(o,n,m,b=0):
 o.name=n;o.data.materials.append(m)
 if b:
  x=o.modifiers.new('Soft cast edge','BEVEL');x.width=b;x.segments=3;o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 return o
def box(n,p,d,m,e=.045):
 bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.dimensions=d;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return finish(o,n,m,e)
def cyl(n,p,r,d,m,k=48):
 bpy.ops.mesh.primitive_cylinder_add(vertices=k,radius=r,depth=d,location=p);return finish(bpy.context.object,n,m,.028)
def ball(n,p,d,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=p);o=finish(bpy.context.object,n,m);o.scale=d
 for f in o.data.polygons:f.use_smooth=True
 return o
def label(q,p,size,m,rot=0):
 bpy.ops.object.text_add(location=p,rotation=(0,0,rot));o=bpy.context.object;o.data.body=q;o.data.size=size;o.data.extrude=.001;o.data.materials.append(m)
box('warm sweep top',(0,0,-.13),(80,80,.26),paper)
box('metal equipment case cure',(0,-.04,.21),(7.66,4.22,.40),iron,.14)
box('wrapped satin brass plate',(0,-.04,.447),(7.38,3.90,.083),metal,.146)
box('milled deep body',(0,-.036,.491),(7.05,3.58,.067),iron,.105)
for x in [-3.58,3.58]:
 for y in [-1.78,1.70]:cyl('recessed bolt hardware',(x,y,.505),.082,.07,cream,12)
box('white document brand plate',(0,1.455,.55),(3.80,.44,.063),cream,.059)
label('C U E   P O I N T S',(-1.46,1.37,.589),.256,ink)
box('optical rail', (0,.15,.56),(6.52,.77,.12),metal,.062)
box('paper ruled chart', (0,.16,.635),(6.20,.565,.037),cream,.034)
box('tape grid reference', (0,-.038,.66),(5.97,.035,.009),ink,.007)
for i in range(31):
 x=-2.98+i*5.96/30
 box('clock cue division '+str(i),(x,.305,.658),(.035,.14 if i%5==0 else .08,.013),ink,.004)
for sign,x in [(1,-2.9),(-1,2.9)]:
 cyl('reel steel body',(x,-1.01,.64),.61,.23,metal)
 cyl('film coil',(x,-1.01,.772),.515,.06,soft)
 cyl('cast spool flange',(x,-1.01,.833),.533,.083,metal)
 cyl('inner roller',(x,-1.01,.897),.152,.071,ink)
 cyl('hub rivet',(x,-1.01,.951),.092,.04,cream,12)
 for j in range(6):
  t=j*math.tau/6
  cyl('spool stamped pocket',(x+.34*math.cos(t),-1.01+.34*math.sin(t),.875),.096,.022,soft,24)
box('cue punch left housing',(-.70,-1.064,.629),(.87,.55,.19),metal,.053)
box('vermilion mark key',(-.70,-1.064,.745),(.64,.37,.076),scarlet,.075)
box('blank remove key',(.78,-1.064,.694),(.99,.47,.103),cream,.049)
label('REMOVE',(.43,-1.122,.75),.178,ink)
box('cinema booth inset',(2.97,1.47,.60),(1.00,.61,.14),ink,.060)
ball('rubber booth head',(2.99,1.51,.713),(.298,.224,.233),rubber)
for x in [2.85,3.127]:
 ball('rounded ear',(x,1.65,.768),(.070,.083,.126),rubber)
 ball('glass globe',(x,1.39,.873),(.082,.07,.070),cream)
 ball('pupil',(x-.018,1.37,.922),(.040,.035,.021),ink)
for name,pos,t,e,k,co in [('warm studio',(-4,-4,9),(0,0,0),1250,4.4,(1,.91,.80)),('cream bounce',(0,5,9),(0,0,0),1100,6.2,(.94,.97,1)),('cast metal rim',(5,1,5),(0,0,.6),430,3.0,(.86,.92,1))]:
 bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.name=name;o.data.energy=e;o.data.size=k;o.data.color=co;o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(.04,-2.53,10.8));cam=bpy.context.object;cam.rotation_euler=(Vector((0,-.1,.43))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=8.24;s.camera=cam
s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.39,.36,.31,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.43
bpy.context.view_layer.update()
def xy(p):
 v=world_to_camera_view(s,cam,Vector(p));return [round(v.x*100,3),round((1-v.y)*100,3)]
(D/'projection.json').write_text(json.dumps(dict(left=xy((-2.98,-.03,.68)),right=xy((2.98,-.03,.68)),add=xy((-.70,-1.064,.797)),remove=xy((.78,-1.064,.751))),separators=(',',':'))+'\n')
s.render.filepath=str(D/'bench.png');bpy.ops.render.render(write_still=True)
