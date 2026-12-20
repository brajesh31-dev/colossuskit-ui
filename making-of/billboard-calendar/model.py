"""Original Bijou weekly notice-board, one calibrated practical miniature render."""
import bpy, math, json, sys
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
out=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else Path('.');out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=37;s.cycles.use_denoising=False;s.render.resolution_x=1060;s.render.resolution_y=580;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.view_settings.view_transform='AgX'
def mat(n,c,m=0,r=.48,g=.12):
 a=bpy.data.materials.new(n);a.use_nodes=True;n=a.node_tree.nodes;l=a.node_tree.links;p=n.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=m;p.inputs['Roughness'].default_value=r
 if g:
  q=n.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=64;b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=g;b.inputs['Distance'].default_value=.029
  l.new(q.outputs['Fac'],b.inputs['Height']);l.new(b.outputs[0],p.inputs['Normal'])
 return a
paper=mat('cream backdrop',(.81,.741,.624),r=.88); alloy=mat('black hammered frame',(.075,.074,.066),.63,.48,.24); nickel=mat('burnished trim',(.39,.371,.326),.75,.32,.14); tile=mat('porcelain date recess',(.69,.625,.524),.12,.61,.06); black=mat('chalk ink',(.022,.021,.019),.0,.61); red=mat('red lacquer',(.64,.030,.019),.28,.51); rubber=mat('matte rubber',(.14,.137,.127),.0,.68,.25)
def apply(o,n,m,b=0):
 o.name=n;o.data.materials.append(m)
 if b:
  q=o.modifiers.new('Sand cast corners','BEVEL');q.width=b;q.segments=3;o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 return o
def box(n,l,d,m,b=.055):
 bpy.ops.mesh.primitive_cube_add(size=1,location=l);o=bpy.context.object;o.dimensions=d;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return apply(o,n,m,b)
def cyl(n,l,r,d,m,v=42):
 bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,vertices=v,location=l,rotation=(math.pi/2,0,0));return apply(bpy.context.object,n,m,.022)
def ell(n,l,xyz,m):
 bpy.ops.mesh.primitive_uv_sphere_add(location=l,segments=27,ring_count=14);o=apply(bpy.context.object,n,m);o.scale=xyz
 for p in o.data.polygons:p.use_smooth=True
 return o
def label(t,l,size,m):
 bpy.ops.object.text_add(location=l,rotation=(math.pi/2,0,0));o=bpy.context.object;o.data.body=t;o.data.size=size;o.data.materials.append(m)
box('lobby wall sweep',(0,0,-.16),(100,100,.26),paper)
box('cast plinth',(0,-.065,.23),(8.03,1.58,.40),alloy,.13)
box('enamel scarlet foot',(0,-.875,.19),(7.31,.052,.062),red,.027)
box('vintage frame',(0,.14,1.68),(7.83,.51,2.88),alloy,.13)
box('black bin', (0,-.165,1.62),(7.52,.15,2.44),black,.09)
box('letter box',(0,-.272,2.55),(5.33,.24,.49),tile,.08)
label('B I J O U   •   S H O W   W E E K',(-2.10,-.406,2.47),.282,black)
for x in [-3.73,3.73]:
 for z in [.45,2.94]:cyl('edge knurl bolt',(x,-.211,z),.10,.105,nickel,10)
for n,x in enumerate([-3.18,-2.12,-1.06,0,1.06,2.12,3.18]):
 box('recess lip '+str(n),(x,-.282,1.64),(.991,.27,1.10),nickel,.077)
 box('porcelain strip '+str(n),(x,-.429,1.67),(.867,.079,.97),tile,.047)
 for z in [1.20,2.12]:cyl('pinned corner '+str(n),(x+.365,-.492,z),.035,.035,black,12)
box('projected-date plaque',(0,-.289,.64),(3.72,.18,.284),tile,.052)
for x in [-2.73,2.73]:
 cyl('metal knob rim',(x,-.33,.66),.268,.22,nickel)
 cyl('scarlet enamel brass knob',(x,-.492,.66),.174,.15,red)
for x in [-3.13,-2.11,2.1,3.14]:
 box('casting ribs',(x,.025,.41),(.13,.90,.142),nickel,.039)
ell('lobby puppet head',(3.05,.01,3.12),(.47,.23,.34),rubber)
for x,z in [(2.90,3.22),(3.20,3.25)]:
 ell('eye glass',(x,-.191,z),(.092,.064,.087),paper)
 ell('eye black',(x-.027,-.231,z-.003),(.042,.032,.049),black)
 ell('overhead rubber ears',(x,.044,z+.21),(.064,.102,.13),rubber)
for x in [2.75,3.33]:
 ell('rubber grip',(x,-.25,3.02),(.094,.14,.075),rubber)
for name,pos,t,e,size,co in [
 ('soft left key',(-5,-4,8),(0,0,1),1150,4.0,(1,.93,.81)),
 ('white rim',(5,1,5),(0,0,2),930,3.5,(.87,.91,1)),
 ('front fill',(0,-7,5),(0,0,1.5),385,5,(1,.95,.9))]:
 bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.name=name;o.data.energy=e;o.data.size=size;o.data.color=co;o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(.04,-12.5,4.35));c=bpy.context.object;c.rotation_euler=(Vector((0,-.1,1.68))-c.location).to_track_quat('-Z','Y').to_euler();c.data.type='ORTHO';c.data.ortho_scale=8.7;s.camera=c
s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.40,.35,.28,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.37
bpy.context.view_layer.update()
def xy(v):
 q=world_to_camera_view(s,c,Vector(v));return [round(100*q.x,3),round(100*(1-q.y),3)]
(out/'projection.json').write_text(json.dumps(dict(cells=[xy((x,-.50,1.66)) for x in [-3.18,-2.12,-1.06,0,1.06,2.12,3.18]],prev=xy((-2.73,-.60,.66)),next=xy((2.73,-.60,.66)),week=xy((0,-.43,.64))),separators=(',',':'))+'\n')
s.render.filepath=str(out/'calendar.png');bpy.ops.render.render(write_still=True)
