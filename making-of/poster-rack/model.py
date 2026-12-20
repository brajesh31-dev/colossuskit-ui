"""ColossusKit / Poster Rack. Two registered render layers; original procedural geometry."""
import math,random,sys
import bpy
from pathlib import Path
from mathutils import Vector
random.seed(1211)
out=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else Path('/tmp/poster-rack-render')
out.mkdir(parents=True,exist_ok=True)
filter_layer=sys.argv[sys.argv.index('--')+2] if '--' in sys.argv and len(sys.argv)>sys.argv.index('--')+2 else None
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
 line('Screw slot',[(x-r*.55,y-r*.29,z+.019),(x+r*.55,y+r*.29,z+.019)],.008,black)
def setup(width,height,span):
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 s=bpy.context.scene;s.render.engine='CYCLES';s.render.film_transparent=True;s.render.resolution_x=width;s.render.resolution_y=height;s.render.resolution_percentage=100
 s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.view_settings.view_transform='AgX'
 bpy.ops.object.camera_add(location=(0,0,12));o=bpy.context.object;o.data.type='ORTHO';o.data.ortho_scale=span;s.camera=o
def render(name):
 if filter_layer and name!=filter_layer:return
 bpy.context.scene.render.filepath=str(out/f'{name}.png');bpy.ops.render.render(write_still=True)
gray=mat('Warm cast gray frame',[(.09,.085,.073),(.365,.343,.302)],.48,.59,15,(1.2,.82,1),.21)
black=mat('Matte dark machine casting',[(.02,.018,.015),(.10,.094,.078)],.62,.26,19,(1,1,1),.26)
bright=mat('Warm brushed nickel',[(.19,.175,.158),(.53,.51,.454)],.34,.74,17,(1,.8,1),.22)
paper=mat('Ivory lithograph stock',[(.51,.453,.353),(.81,.752,.625)],.73,0,24)
ink=mat('Dense cinder poster ink',[(.023,.022,.018),(.078,.071,.057)],.79,0)
medium=mat('Soft dark gray lithography',[(.119,.110,.090),(.27,.247,.197)],.79,0)
pale=mat('Ash poster accent',[(.255,.234,.193),(.51,.465,.372)],.77,0)
red=mat('Vermilion enamel register',[(.31,.017,.008),(.707,.087,.035)],.40,.17,12,(1,1,1),.19)
white=mat('Warm enamel paper detail',[(.52,.492,.425),(.809,.764,.659)],.61)
def ell(name,x,y,z,a,b,c,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=18,location=(x,y,z));o=bpy.context.object;o.name=name;o.scale=(a,b,c);apply(o,m)
 for f in o.data.polygons:f.use_smooth=True
 return o
def polygon(name,xy,z,material):
 me=bpy.data.meshes.new(name);me.from_pydata([(x,y,z) for x,y in xy],[],[list(range(len(xy)))]);me.update()
 ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);return apply(ob,material)
def txt(label,x,y,z,size,mat,space=1,align='CENTER'):
 c=bpy.data.curves.new('Letterpress type '+label,'FONT');c.body=label;c.size=size;c.align_x=align;c.align_y='CENTER';c.space_character=space;c.extrude=.0019
 o=bpy.data.objects.new('Letterpress type '+label,c);bpy.context.collection.objects.link(o);o.location=(x,y,z);return apply(o,mat)
def lamp(name,at,w,s,color):
 d=bpy.data.lights.new(name,'AREA');d.energy=w;d.shape='DISK';d.size=s;d.color=color
 o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=at;o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
def rig(w,h,span,samples=22):
 setup(w,h,span);s=bpy.context.scene;s.cycles.samples=samples;s.cycles.use_denoising=False;s.world.color=(.31,.31,.31);s.view_settings.exposure=.47
 lamp('Archive left softbox',(-3.8,-2.2,5.4),625,4.4,(1,.94,.83));lamp('Cool stage bounce',(2.7,1.4,4.1),182,3.5,(.88,.94,1))
 return s
rig(960,545,8.45,22)
box('Iron carousel bed',0,0,-.058,7.98,4.05,.35,.146,black)
box('Cast faceplate',0,0,.123,7.82,3.88,.26,.132,gray)
for x in (-3.631,3.631):
 box('Brushed hardwearing upright',x,.02,.343,.326,3.58,.106,.065,bright)
 for y in (-1.462,1.464):bolt(x,y,.402,.087)
for y in (-1.732,1.734):
 box('Rolled receptor rail',0,y,.358,7.12,.192,.124,.053,bright)
# The central blocked recess is covered by the independently modeled lithographs.
box('Window black surround',0,.07,.328,6.103,3.152,.178,.133,black)
box('Carrier bed behind posters',0,.07,.425,5.813,2.854,.073,.039,gray)
for x in (-3.001,3.001):
 for y in (-1.13,-.36,.42,1.17):
  box('Heavy film-lobby roller guide',x,y,.439,.227,.411,.157,.086,bright)
  disk('Roller axle face',x,y,.536,.079,.068,black,18)
 for i in range(6):
  line('Lubricant scale notch',[(x-.110,1.39-i*.095,.538),(x-.052,1.39-i*.095,.539)],.006,black)
for x in (-3.478,3.478):
 disk('Round knob receipt',x,-.369,.339,.452,.128,black,56)
 ring(x,-.369,.412,.442,.017,bright)
# Shelf registration trim and embossed part label.
box('Black enamel header rim',0,1.669,.424,3.53,.35,.128,.059,black)
box('White ivorine insert',0,1.667,.503,3.42,.263,.043,.029,paper)
txt('L O B B Y    P O S T E R S',0,1.666,.532,.155,ink)
for x in (-1.57,1.57):bolt(x,1.66,.539,.039)
box('Vermilion witness stripe',0,-1.680,.440,5.50,.054,.033,.015,red)
# Original peeking rubber animal "Nib" molded into its separate test-carrier.
x,y=-3.48,.871
box('Puppet window ledge',x,y,.301,.755,.709,.087,.073,black)
ell('Pebbled rubber face',x,y,.414,.282,.276,.204,black)
for k in (-1,1):
 ell('Rubber ears',x+k*.183,y+.125,.50,.095,.135,.139,black)
 ell('Warm enamel eye',x+k*.095,y+.023,.602,.064,.079,.057,white)
 ell('Eyepupil',x+k*.091,y-.003,.650,.031,.032,.026,ink)
 ell('Rubber paws',x+k*.158,y-.192,.433,.083,.074,.078,black)
ell('Button muzzle',x,y-.123,.589,.095,.075,.048,ink)
for j in range(85):
 x=random.uniform(-3.68,3.68);y=random.choice([1.714,-1.733])+random.uniform(-.048,.048)
 line('Random rolled handling scuff',[(x,y,.421),(x+.035,y-.012,.422)],.0028,black)
render('rack')
for i in range(2):
 rig(202,202,.845,18)
 disk('Differential knob base',0,0,.078,.386,.135,black,48)
 disk('Knob knurled collar',0,0,.179,.352,.149,bright,24)
 disk('Painted inset',0,0,.251,.277,.055,red if i else gray,48)
 # Both controls are labeled as native controls and their signs are engraved into this face.
 sign=1 if i else -1
 line('Rounded arrow groove',[(-sign*.116,0,.285),(sign*.101,0,.285)],.023,white)
 line('Arrow points',[(sign*.021,-.083,.286),(sign*.114,0,.286),(sign*.021,.083,.286)],.021,white)
 render('knob-'+str(i))
def poster_base(i):
 rig(720,354,6.0,14)
 box('Cut lithograph heavy stock',0,0,-.011,6.14,3.02,.027,.012,paper)
 polygon('Fine black printer ruling',[(-2.845,-1.351),(2.845,-1.351),(2.845,1.35),(-2.845,1.35)],.012,ink)
 polygon('Retained paper margin',[(-2.815,-1.307),(2.815,-1.307),(2.815,1.307),(-2.815,1.307)],.016,paper)
 txt(('NO. 01  /  STUDIO WINTER','NO. 02  /  STUDIO LAMP','NO. 03  /  STUDIO SAIL')[i],1.28,-1.156,.029,.102,ink,1.15)
 txt('I V O R Y  L O B B Y  S E R I E S',-1.567,-1.158,.028,.089,ink)
# Authored lithograph No. 1: distant night ferry under a half-lit arch.
poster_base(0)
box('Cool ink rectangle',-1.46,.16,.021,2.54,2.33,.012,.008,ink)
disk('Ivory harbor moon',-1.774,.686,.034,.405,.012,paper,52)
polygon('Distant harbor bank',[(-2.62,-.45),(-2.38,-.17),(-2.10,-.11),(-1.82,-.35),(-1.35,-.11),(-1.02,-.18),(-.47,-.55),(-.19,-.61),(-.19,-.86),(-2.62,-.86)],.036,medium)
polygon('The ferry hull',[(-2.36,-.42),(-.54,-.42),(-.78,-.60),(-2.08,-.60)],.052,ink)
box('Ferry squared superstructure',-1.52,-.249,.053,.746,.316,.021,.01,ink)
box('Little black funnel',-1.385,.024,.06,.139,.259,.021,.01,ink)
for j in range(5):
 x=-1.782+j*.131;box('Lit ferry cabin window',x,-.22,.074,.075,.077,.005,.007,paper)
for j in range(9):
 y=-.58-j*.044;line('Hand drawn channel reflection',[(-2.52+random.random()*.35,y,.063),(-.25-random.random()*.43,y+.018,.065)],.008,pale)
txt('NIGHT',1.33,.62,.052,.578,ink,1.04);txt('FERRY',1.33,.036,.052,.581,ink,1.036)
txt('A SIGNAL ACROSS THE WATER',1.33,-.51,.046,.108,ink,1.04)
render('poster-ferry')
# Lithograph No. 2: quiet lamp and angular city-shadows, no shared layout with card 1.
poster_base(1)
txt('THE SILENT LAMP',0,1.007,.049,.401,ink,1.032)
polygon('Angular ink cone',[(.09,.493),(.353,.423),(2.41,-.772),(-2.38,-.772),(-.349,.423)],.024,ink)
polygon('Developing cone of halftones',[(.09,.431),(.274,.382),(1.67,-.771),(-1.8,-.771),(-.28,.382)],.027,pale)
polygon('Clear lamp cone',[(.09,.38),(.214,.330),(.91,-.776),(-.95,-.776),(-.2,.328)],.033,paper)
box('Lamp top stem',0,.616,.047,.069,.254,.021,.01,ink)
polygon('Bell shaped lamp cap',[(-.35,.394),(-.22,.594),(.232,.594),(.347,.394)],.052,ink)
for j in range(10):
 x=(j-4.5)*.39;y=-.7+(j%4)*.154
 box('Embossed skyline silhouette',x,y,.049,.304,.65+y*0.295,.013,.008,medium if j in (0,1,8,9) else ink)
 for k in range(2):box('Tiny building window',x+(k-.5)*.083,y+.055,.061,.028,.045,.004,.002,paper)
txt('A SMALL LIGHT IN A VERY LARGE CITY',0,-1.008,.071,.106,ink,1.06)
render('poster-lamp')
# Lithograph No. 3: wide orbital poster with original graphic engineering diagram.
poster_base(2)
box('Densely printed square',.89,.125,.022,3.802,2.267,.011,.008,ink)
disk('Charcoal moon disk',.857,.165,.032,.717,.010,medium,80)
ring(.857,.165,.042,.766,.012,pale)
for shift in (-.19,.02,.23):
 pts=[(.86+1.48*math.cos(k*math.tau/64),.12+.47*math.sin(k*math.tau/64)+.32*math.cos(k*math.tau/64)+shift,.043) for k in range(65)]
 line('Angular silver orbital track',pts,.010,pale)
for j in range(37):
 x=random.uniform(-.88,2.68);y=random.uniform(-.88,1.15)
 if math.hypot(x-.857,y-.165)>.81:disk('Halftone constellation dot',x,y,.043,.013 if j%6 else .026,.012,paper,10)
polygon('Original orbital craft boomerang',[(-.29,.28),(.011,.035),(.295,.169),(.047,.19)],.067,paper)
txt('LAST',-1.796,.674,.049,.403,ink,1.015);txt('ORBIT',-1.785,.234,.049,.394,ink,1.037)
txt('ONE TURN LEFT',-1.785,-.25,.04,.110,ink)
render('poster-orbit')
