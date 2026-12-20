"""ColossusKit / Frame Compare. Two registered render layers; original procedural geometry."""
import math,random,sys
import bpy
from pathlib import Path
from mathutils import Vector
random.seed(1211)
out=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else Path('/tmp/frame-compare-render')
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
al=mat('Aged cast satin alloy',[(.109,.105,.098),(.40,.385,.351)],.42,.68,10,(1,.82,1),.21)
dark=mat('Rubber eyepiece',[(.018,.017,.015),(.078,.075,.066)],.63,.09,15,(1,1,1),.26)
trim=mat('Smoked bronze trim',[(.049,.037,.022),(.257,.187,.106)],.43,.71,14,(1,1,1),.24)
bright=mat('Sanded nickel',[(.215,.214,.205),(.60,.572,.511)],.32,.74,18,(1,.8,1),.22)
paper=mat('Warm archive paper',[(.41,.345,.243),(.68,.611,.485)],.75)
white=mat('Milk bakelite',[(.4,.38,.327),(.747,.711,.624)],.45)
ink=mat('Brake black',[(.02,.019,.016),(.06,.055,.044)],.75)
red=mat('Vermilion lacquer index',[(.32,.022,.009),(.72,.102,.042)],.35,.16,14,(1,1,1),.17)
plaster=mat('Grayscale scenic plaster',[(.12,.12,.12),(.52,.52,.52)],.68,0,12,(1,1,1),.26)
floor=mat('Neutral gray theatrical jute',[(.015,.015,.015),(.17,.17,.17)],.75,0,9,(.6,2.3,1),.24)
rubber=mat('Graphite character latex',[(.014,.014,.014),(.10,.10,.10)],.62,.03,16,(1,1,1),.28)
silver=mat('Gray scenic metal',[(.18,.18,.18),(.52,.52,.52)],.36,.59,12,(1,1,1),.17)
paint=mat('White stage eye enamel',[(.48,.48,.48),(.86,.86,.86)],.42)
pupil=mat('Graphite stage eyes',[(.003,.003,.003),(.024,.024,.024)],.33,.16)
scratches=mat('Surface bits of emulsion',[(.23,.23,.23),(.52,.52,.52)],.55)
def txt(label,x,y,z,s,m,rot=0):
 c=bpy.data.curves.new('Text '+label,'FONT');c.body=label;c.size=s;c.align_x='CENTER';c.align_y='CENTER';c.extrude=.0016
 o=bpy.data.objects.new('Text '+label,c);bpy.context.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler.x=rot;return apply(o,m)
def ell(name,x,y,z,sx,sy,sz,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=36,ring_count=20,location=(x,y,z));o=bpy.context.object;o.name=name;o.scale=(sx,sy,sz);apply(o,m)
 for f in o.data.polygons:f.use_smooth=True
 return o
def lamp(name,at,w,sz,c=(1,1,1),target=(0,0,0)):
 d=bpy.data.lights.new(name,'AREA');d.energy=w;d.shape='DISK';d.size=sz;d.color=c
 o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=at;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
 return o
def rig(w,h,span,samples=28):
 setup(w,h,span)
 s=bpy.context.scene;s.cycles.samples=samples;s.cycles.use_denoising=False;s.view_settings.exposure=.63;s.world.color=(.29,.29,.29)
 lamp('Warm key',(-3.5,-2.1,5.8),526,4.2,(1,.94,.85));lamp('Soft steel bounce',(2.6,.7,4.2),220,3.8,(.89,.94,1))
 return s
# 960x545, 8.45x4.797 model units. Browser screen is projected on shape below.
s=rig(960,545,8.45,30)
box('Heavy casing',0,-.033,-.055,7.94,4.07,.34,.165,dark)
box('Pitted nickel frame',0,0,.145,7.87,3.99,.27,.144,al)
for x in (-3.769,3.769):
 box('Brushed vertical bezel rail',x,0,.358,.163,3.71,.133,.051,bright)
for y in (-1.833,1.836):
 box('Bezel lower rim',0,y,.332,7.45,.198,.122,.059,bright)
for x in (-3.64,3.64):
 for y in (-1.728,1.73):bolt(x,y,.412,.074)
# Layer will cover the dark inset aperture; frame masks the corners in CSS.
box('Rubber aperture surround',0,.234,.307,7.167,2.91,.172,.116,dark)
box('Wide inner illuminated viewfinder aperture',0,.252,.408,6.82,2.61,.051,.056,ink)
for x in (-3.595,3.595):
 for j in range(8):
  y=(j-3.5)*.155
  box('Breathing slot',x,y,.289,.116,.063,.017,.018,dark)
# Physical control track is distinct from captured film and runs through the handle.
box('Comparator traverse casing',0,-1.388,.371,7.087,.330,.089,.068,trim)
box('Black slide channel',0,-1.388,.415,6.89,.205,.044,.036,dark)
for j in range(41):
 x=-3.36+j*.168
 line('Minor comparator rack tick',[(x,-1.505,.447),(x,-1.505+( .054 if j%5==0 else .029),.447)],.008,bright)
for x in (-3.58,3.58):bolt(x,-1.391,.432,.055)
box('Archival model badge',0,1.766,.417,2.92,.244,.051,.029,paper)
txt('O P T I C A L    R E G I S T E R',0,1.767,.45,.137,ink)
txt('P L A T E',-2.8,1.747,.417,.121,paper);txt('R E T A K E',2.8,1.747,.417,.121,paper)
for j in range(70):
 y=random.uniform(-1.78,1.78);x=random.choice([-3.664,3.664])+random.uniform(-.03,.03)
 line('Radiused tool scratch',[(x,y,.299),(x+.023,y+.034,.3)],.003,bright)
render('viewer')
rig(190,244,.675,24)
box('Knurled brass carriage',0,0,.067,.581,.755,.149,.102,trim)
box('Beveled nickel sliding grip',0,0,.161,.490,.656,.129,.079,bright)
box('Vermilion rubber index handle',0,.016,.236,.385,.536,.102,.068,red)
for j in range(4):
 y=(j-1.5)*.084
 box('Thumb serration',0,y+.014,.299,.237,.032,.033,.015,red)
line('Polished grip witness line',[(0,-.257,.299),(0,-.143,.299)],.012,paper)
render('grip')
# Same photographic camera for two independently staged frames, dimensions match aperture (6.82 / 2.61).
def filming(i):
 setup(900,344,7.4);s=bpy.context.scene;s.render.film_transparent=False;s.cycles.samples=31;s.cycles.use_denoising=False
 s.view_settings.exposure=(-.19,.25)[i];s.world.color=(.17,.17,.17)
 camera=s.camera;t=Vector((0,.14,1.31));camera.location=(.0,-11,3.75);camera.rotation_euler=(t-camera.location).to_track_quat('-Z','Y').to_euler()
 lamp('Stage left softbox',(-3.5,-4.7,5),[390,750][i],3.2,target=(0,0,1))
 lamp('Back silver bounce',(2.7,1.92,3),[165,440][i],2.5,target=(0,0,1.2))
 if i:lamp('Clean retake eye card',(3.6,-5.1,2.4),206,3.6,target=(0,0,1.22))
 box('Draped soundstage floor',0,.04,-.069,12,10,.14,.05,floor)
 box('Scenic wall of a fictitious moon stop',0,2.02,1.58,10,.31,3.15,.09,plaster)
 for x in (-3.1,-1.69,1.69,3.1):
  box('Inset fluted set pilaster',x,1.78,1.52,.292,.26,2.96,.063,plaster)
  for z in (.49,1.05,1.62,2.15,2.66):
   box('Set joint under stage paint',x,1.64,z,.273,.025,.020,.008,floor)
 # The same arch and flanking lantern silhouettes register the two takes.
 pts=[(1.58*math.cos(j*math.pi/60),1.60,1.34+1.29*math.sin(j*math.pi/60)) for j in range(61)]
 line('Plaster arch reveal',pts,.125,plaster)
 line('Inner scenic wire shadow',[(x*.965,y-.099,z) for x,y,z in pts],.030,floor)
 for sign in (-1,1):
  x=sign*2.41
  box('Gray field radio box',x,.15,.42,.722,.55,.833,.098,silver)
  box('Warm gray label plate',x,-.147,.460,.55,.06,.39,.049,plaster)
  for j in range(4):line('Speaker slash',[(x-.17,-.205,.364+j*.064),(x+.17,-.205,.364+j*.064)],.013,floor)
  line('Bakelite antenna',[(x+.21,.16,.8),(x+.34,.171,1.288)],.018,silver)
 pedestal=box('Round backed moon figure platform',0,-.11,.175,1.91,1.10,.35,.127,plaster)
 # The imaginary miniature actor "Ollie" is a broad moth with rubber ear crests (no franchise).
 y=-.18
 for sign in (-1,1):
  x=sign*.62
  ell('Furrowed low wing',x,y+.175,.95,.59,.275,.53,rubber).rotation_euler.y=sign*.42
  ell('Hand on platform',sign*.53,y-.22,.505,.21,.196,.179,rubber)
  ell('Finely painted iron-gray thumb',sign*.64,y-.24,.455,.083,.115,.084,rubber)
 ell('Latex actor torso',0,y,.828,.636,.405,.501,rubber)
 ell('Latex actor broad head',0,y-.03,1.40,.699,.429,.483,rubber)
 for sign in (-1,1):
  x=sign*.268
  ell('Stage enamel eyeball',x,y-.406,1.447,.193,.109,.182,paint)
  ell('Glossy eyeball button',x+(i-.5)*.055,y-.506,1.447,.077,.048,.082,pupil)
  ell('Small reflected catchlight',x+(i-.5)*.055+.018,y-.55,1.48,.019,.015,.023,paint)
  path=[(sign*.32,y+.01,1.73),(sign*.39,y+.034,1.94),(sign*.58,y+.118,2.06)]
  line('Soft curled moth antenna',path,.056,rubber)
  ell('Terminal antenna knob',sign*.58,y+.118,2.06,.082,.087,.093,rubber)
 ell('Silver latex muzzle',0,y-.407,1.20,.237,.159,.122,plaster)
 ell('Mouth recess',0,y-.552,1.171,.132,.040,.044,pupil)
 for j in range(13):
  x=random.uniform(-3.2,3.2);a=random.uniform(-1.12,.91)
  ell('Scenic floor grit',x,a,.013,.033,.028,.018,plaster)
 # Original physical cue cards and lamp direction are changed for take 2.
 mark=(-1.04 if i else -.86)
 box('Blank archive slate',(mark),.06,.391,.39,.169,.095,.03,silver)
 # Nitrate-only scratches and surface haze are deliberately modeled in front of the camera,
 # independent of the matching on-stage geometry and lighting.
 if not i:
  random.seed(3082)
  for j in range(95):
   x=random.uniform(-1.82,1.82); z=random.uniform(.83,2.38)
   ell('Analog dust at optical plane',x,-5.75,z,.004+random.random()*.014,.003,.005+random.random()*.012,scratches)
  for x in (-1.48,-.739,.653,1.425):
   points=[(x+math.sin(k*.22)*.004,-5.75,.96+k*.034) for k in range(38)]
   line('Thin optical handling scratch',points,.004,scratches)
 render('retake' if i else 'plate')
filming(0)
filming(1)
