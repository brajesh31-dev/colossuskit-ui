"""ColossusKit / Splice Tray. Two registered render layers; original procedural geometry."""
import math,random,sys
import bpy
from pathlib import Path
from mathutils import Vector
random.seed(1211)
out=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else Path('/tmp/splice-tray-render')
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
al=mat('Cold worn aluminum',[(.14,.145,.148),(.53,.515,.473)],.38,.67,10,(.7,1,1),.28)
dark=mat('Black vulcanized rubber',[(.039,.035,.03),(.12,.112,.093)],.66,.04,19,(1,1,1),.25)
case=mat('Hammered editorial black metal',[(.032,.031,.028),(.145,.138,.119)],.47,.47,22,(1.1,1,1),.28)
bright=mat('Brushed tin highlight',[(.227,.237,.236),(.67,.64,.587)],.36,.73,22,(1,.3,1),.33)
ink=mat('Charcoal printed letterstock',[(.02,.018,.015),(.054,.042,.032)],.72)
red=mat('Vermilion edge guide',[(.32,.022,.009),(.73,.115,.046)],.47,.12,13,(1,1,1),.15)
paper=mat('Neutral warm paper',[(.44,.371,.25),(.74,.665,.494)],.74,0,18,(1,1,1),.23)
white=mat('Milk painted rubber',[(.52,.495,.431),(.78,.745,.652)],.65)
black=mat('Pitch inlaid eyes',[(.009,.009,.008),(.031,.029,.021)],.32)
def txt(label,x,y,z,s,surface):
 cv=bpy.data.curves.new('Engraving '+label,'FONT');cv.body=label;cv.size=s;cv.align_x='CENTER';cv.align_y='CENTER';cv.extrude=.0017
 o=bpy.data.objects.new('Engraving '+label,cv);bpy.context.collection.objects.link(o);o.location=(x,y,z);return apply(o,surface)
def ell(name,x,y,z,rx,ry,rz,surface):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=(x,y,z));o=bpy.context.object;o.name=name;o.scale=(rx,ry,rz);apply(o,surface)
 for f in o.data.polygons:f.use_smooth=True
 return o
def lathe(name,x,y,z,pr,m,n=72):
 pts=[(x+r*math.cos(i*math.tau/n),y+r*math.sin(i*math.tau/n),z+h) for r,h in pr for i in range(n)]
 f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(pr)-1) for i in range(n)]
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(pts,[],f);mesh.update()
 o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o)
 for p in mesh.polygons:p.use_smooth=True
 return apply(o,m)
def rig(w,h,span,target=(0,0,0)):
 setup(w,h,span)
 s=bpy.context.scene;s.cycles.samples=36;s.cycles.use_denoising=False
 s.view_settings.exposure=.65
 for obj in [o for o in s.objects if o.type=='LIGHT']:
  bpy.data.objects.remove(obj,do_unlink=True)
 s.world.color=(.30,.30,.30)
 for name,p,energy,size,temp in [('Softbox left',(-3.6,-2.5,5.4),590,4.1,(1,.94,.81)),('Room bounce',(2.8,2.3,3.7),235,3.5,(.83,.90,1)),('Rim edge',(.4,3.6,3.0),110,2.7,(1,.83,.68))]:
  d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=temp
  l=bpy.data.objects.new(name,d);s.collection.objects.link(l);l.location=p;l.rotation_euler=(Vector((0,0,0))-l.location).to_track_quat('-Z','Y').to_euler()
 c=s.camera;t=Vector(target);c.location=t+Vector((0,-5.8,12.8));c.rotation_euler=(t-c.location).to_track_quat('-Z','Y').to_euler()
 bpy.context.view_layer.update()
rig(960,545,8.28,(0,.03,.09))
box('Heavy cast aluminum drawer floor',0,0,-.018,7.81,3.57,.25,.16,case)
box('Pressed gray tray bed',0,0,.137,7.75,3.42,.134,.092,al)
box('Recessed dark foam insert with dust',0,-.223,.185,7.37,2.60,.09,.088,dark)
for x in (-3.765,3.765):
 box('Rolled side edging',x,.036,.213,.14,3.28,.097,.057,bright)
for y in (-1.647,1.624):
 box('Rolled aluminum side edging',0,y,.237,7.56,.14,.107,.052,bright)
for x in (-3.62,3.62):
 for y in (-1.49,1.48):
  bolt(x,y,.271,.084)
# Sockets seat the real cylindrical tins; release buttons and marker y positions are molded separately.
slots=[(-2.36,-.28,.281),(0,-.28,.281),(2.36,-.28,.281)]
for i,(x,y,z) in enumerate(slots):
 disk('Thin case ring around pocket',x,y,.229,.872,.072,bright,80)
 disk('Charcoal circular sleeve',x,y,.264,.812,.060,case,80)
 ring(x,y,.307,.736,.008,al)
 # Large engraved hole number peeks through the target when the tin rises.
 txt('0'+str(i+1),x,y,.312,.343,paper)
 for j in range(7):
  ax=x+(j-3)*.085
  line('Tiny ventilation cut',[(ax,y-.948,.238),(ax,y-1.015,.238)],.013,case)
# Vintage draw edge, a small paper plaque, plus one independent original rubber hand puppet.
box('Vermilion front splice datum stripe',0,-1.603,.302,5.65,.051,.034,.013,red)
box('Header ink border',.748,1.146,.241,4.27,.532,.11,.063,case)
box('Header bakelite paper insert',.748,1.146,.306,4.13,.453,.033,.03,paper)
txt('S P L I C E   /   B I N  0 3',.74,1.15,.329,.24,ink)
for x in (-1.18,2.69):bolt(x,1.157,.334,.047)
# Puppet "Mote": rounded rubber tube snout, floppy peaks and belly button; no established character.
ax,ay=-2.84,1.24
box('Actor carrier plate',ax,ay,.247,1.52,.692,.09,.095,case)
ell('Rubber body',ax,ay,.37,.47,.329,.30,dark)
ell('Hand puppet snout',ax,ay-.145,.54,.285,.22,.16,dark)
ell('Rubber ear left',ax-.31,ay+.14,.52,.127,.224,.175,dark).rotation_euler.y=-.38
ell('Rubber ear right',ax+.31,ay+.14,.52,.127,.224,.175,dark).rotation_euler.y=.32
ell('Puppet nose',ax,ay-.17,.682,.128,.082,.067,black)
for x in (-.171,.171):
 ell('Milk gesso eye',ax+x,ay+.075,.678,.107,.121,.083,white)
 ell('Pupil',ax+x*.9,ay+.050,.743,.049,.051,.033,black)
 ell('Eye glint',ax+x*.90-.012,ay+.065,.765,.014,.013,.010,white)
for x in (-.293,.293):
 ell('Puppet hand',ax+x,ay-.264,.431,.133,.096,.104,dark)
for j in range(4):
 x=ax+(j-1.5)*.055
 ell('Ivory matte tongue seam',x,ay-.269,.606,.018,.03,.018,white)
for j in range(100):
 x=random.uniform(-3.66,3.66);y=random.choice([-1.52,1.51])+random.uniform(-.075,.075)
 d=random.uniform(.018,.075)
 line('Edge scuff',[(x,y,.213),(x+d,y-.008,.214)],.004,bright)
def uv(p):
 v=world_to_camera_view(bpy.context.scene,bpy.context.scene.camera,Vector(p));return [round(v.x*100,4),round((1-v.y)*100,4)]
meta={'slots':[uv(p) for p in slots], 'wide':960,'high':545,'tinWidthPct':round(1.86/8.28*100,4)}
render('case')
# Tins share the scene camera direction. Lens centre=the calibrated pocket contact height.
for i,(s, stamp) in enumerate([('A','24'),('B','18'),('C','31')]):
 rig(370,351,1.86,(0,0,0))
 lathe('Spun cylindrical spool can',0,0,.003,[(0,0),(.63,0),(.722,.019),(.744,.063),(.745,.159),(.724,.194),(.676,.204),(0,.204)],al)
 lathe('Machined raised bead along lid',0,0,.020,[(.699,.173),(.747,.177),(.765,.193),(.769,.211),(.739,.222),(.704,.223)],bright)
 disk('Printed circular label',0,0,.216,.563,.029,paper,72)
 ring(0,0,.235,.460,.007,ink)
 for j in range(16):
  b=j*math.tau/16+.07*i;rb=.642
  line('Press-lid radial line',[(rb*math.cos(b),rb*math.sin(b),.231),((rb+.032)*math.cos(b),(rb+.032)*math.sin(b),.229)],.006,case)
 # Variants have subtle positional die differences and a physical lid fingerprint.
 txt('R E E L',0,.205,.235,.127,ink)
 txt(s,0,.008,.235,.35,ink)
 txt('FT '+stamp,0,-.221,.235,.133,ink)
 for j in range(16):
  b=random.uniform(0,math.tau);x=.609*math.cos(b);y=.609*math.sin(b)
  line('Incidental oxide scoring',[(x,y,.223),(x+.021*math.cos(b+.16),y+.025*math.sin(b+.18),.221)],.004,dark)
 render('tin-'+str(i))
(out/'geometry.json').write_text(json.dumps(meta,separators=(',',':'))+'\n')
