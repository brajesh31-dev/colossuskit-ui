"""A photographic seating plan for a practical cinema miniature; geometry made here."""
import bpy, math, sys, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from pathlib import Path
D=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else Path('.');D.mkdir(exist_ok=True,parents=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=38;s.cycles.use_denoising=False
s.render.resolution_x=1050;s.render.resolution_y=640;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.view_settings.view_transform='AgX'
def mat(n,c,me=0,r=.55,g=.1):
 m=bpy.data.materials.new(n);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=me;p.inputs['Roughness'].default_value=r
 if g:
  n=m.node_tree.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=83;n.inputs['Detail'].default_value=2.2
  u=m.node_tree.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=g;u.inputs['Distance'].default_value=.026
  m.node_tree.links.new(n.outputs['Fac'],u.inputs['Height']);m.node_tree.links.new(u.outputs['Normal'],p.inputs['Normal'])
 return m
linen=mat('boxboard',(.84,.75,.62),r=.9,g=.04)
black=mat('waxed stage board',(.06,.058,.052),.10,.67,.22)
carpet=mat('nubby aisle runner',(.21,.204,.185),.03,.93,.25)
chrome=mat('packing chrome',(.45,.425,.38),.7,.28)
edge=mat('dull alloy',(.19,.18,.16),.55,.43,.12)
cloth=mat('gray seat velvet',(.37,.36,.33),.00,.79,.20)
ticker=mat('burnred tape',(.66,.031,.019),.08,.52,.08)
screen=mat('light phosphor card',(.80,.73,.61),.04,.85,.03)
skin=mat('rubber projection creature',(.11,.104,.093),.04,.55,.23)
ivory=mat('glass white',(.68,.66,.59),.01,.23,.03)
def mesh(name,o,m):
 o.name=name;o.data.materials.append(m);return o
def box(n,loc,size,m,b=.04):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=mesh(n,bpy.context.object,m)
 o.dimensions=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 q=o.modifiers.new('Cast edges','BEVEL');q.width=b;q.segments=3;o.modifiers.new('Weighted face normals','WEIGHTED_NORMAL')
 return o
def pin(n,loc,r,d,m):
 bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,vertices=20,location=loc);return mesh(n,bpy.context.object,m)
def ell(n,loc,xyz,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=loc)
 o=mesh(n,bpy.context.object,m);o.scale=xyz
 for poly in o.data.polygons:poly.use_smooth=True
 return o
def label(t,loc,size,m):
 bpy.ops.object.text_add(location=loc);o=bpy.context.object;o.data.body=t;o.data.size=size;o.data.extrude=.001;o.data.materials.append(m);return o
box('warm sweep',(0,0,-.19),(80,80,.27),linen,.01)
box('combination case',(0,-.10,.09),(7.25,4.45,.32),black,.11)
box('theater ground',(0,-.36,.27),(6.85,3.67,.085),carpet,.06)
box('screen surround',(0,1.64,.30),(6.91,.46,.15),edge,.05)
box('light panel',(0,1.64,.39),(4.62,.29,.03),screen,.025)
box('scarlet datum tape',(0,-2.25,.262),(4.44,.071,.023),ticker,.012)
label('B I J O U   •   A U D I T O R I U M',(-1.77,1.58,.411),.165,black)
for x in [-3.40,3.40]:
 for y in [-2.05,1.79]:pin('case rivet',(x,y,.28),.072,.054,chrome)
for x in [-3.15,3.15]:
 for y in [-1.68,-.92,-.16,.6,1.12]:
  box('edge aisle light',(x,y,.331),(.12,.078,.033),chrome,.026)
# Twelve individually modeled seat shells. Four across yields 48 px hit targets on a small phone.
coords={}
for ri,y in enumerate([.77,-.41,-1.57]):
 for j,x in enumerate([-2.25,-.77,.77,2.25]):
  ident='ABC'[ri]+str(j+1)
  box('foot '+ident,(x,y,.351),(1.16,.84,.103),edge,.09)
  cushion=box('velvet seat '+ident,(x,y+.052,.438),(.94,.65,.14),cloth,.12)
  box('rounded rear '+ident,(x,y-.359,.572),(1.04,.215,.415),black,.11)
  for u in [-.5,.5]:
   box('arm '+ident,(x+u,y+.055,.535),(.12,.67,.125),edge,.046)
   pin('steel round fastener',(x+u,y+.285,.604),.033,.017,chrome)
  for v in [-.25,0,.25]:
   box('upholstery piping '+ident,(x+v,y-.035,.510),(.011,.47,.013),edge,.004)
  coords[ident]=(x,y+.03,.54)
# A tiny creature peers from the projection enclosure, not from a selected chair.
box('projection booth case',(2.91,1.42,.57),(.64,.64,.52),black,.08)
ell('projection booth creature',(2.92,1.49,.93),(.24,.22,.23),skin)
ell('single eye',(2.92,1.39,1.08),(.106,.079,.069),ivory)
ell('single pupil',(2.96,1.365,1.134),(.041,.046,.020),black)
for x in [2.76,3.05]:
 ell('rubber frill',(x,1.55,1.09),(.06,.07,.15),skin)
for raw,pos,target,w,size,col in [
 ('warm key',(-4,-3,8),(0,0,0),1250,4.3,(1,.92,.77)),
 ('backdrop bounce',(0,4,9),(0,0,0),1250,7.0,(.87,.92,1)),
 ('projection rim',(5,-1,5),(0,0,0),520,2.4,(.89,.93,1))]:
 bpy.ops.object.light_add(type='AREA',location=pos);l=bpy.context.object;l.name=raw;l.data.energy=w;l.data.size=size;l.data.color=col;l.rotation_euler=(Vector(target)-l.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(.0,-2.8,10.0));cam=bpy.context.object;cam.rotation_euler=(Vector((0,-.15,0))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=8.08;s.camera=cam
s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.42,.38,.32,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.4
bpy.context.view_layer.update()
def project(x):
 p=world_to_camera_view(s,cam,Vector(x));return [round(100*p.x,3),round(100*(1-p.y),3)]
(D/'seats.json').write_text(json.dumps({k:project(v) for k,v in coords.items()},separators=(',',':'))+'\n')
s.render.filepath=str(D/'auditorium.png');bpy.ops.render.render(write_still=True)
