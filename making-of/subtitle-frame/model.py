"""Original Subtitle Frame miniature. blender -b -t 4 -P model.py -- assets."""
import bpy,math,sys
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
sc=bpy.context.scene
def mat(name,a,b,scale=12,rough=.65,metal=0,bump=.12):
    m=bpy.data.materials.new(name);m.use_nodes=True
    n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF')
    p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    v=n.new('ShaderNodeTexNoise');v.inputs['Scale'].default_value=scale;v.inputs['Detail'].default_value=3
    r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.21;r.color_ramp.elements[0].color=(*a,1);r.color_ramp.elements[1].position=.81;r.color_ramp.elements[1].color=(*b,1)
    l.new(v.outputs['Fac'],r.inputs[0]);l.new(r.outputs[0],p.inputs['Base Color'])
    bm=n.new('ShaderNodeBump');bm.inputs['Strength'].default_value=bump;bm.inputs['Distance'].default_value=.042
    l.new(v.outputs['Fac'],bm.inputs['Height']);l.new(bm.outputs[0],p.inputs['Normal']);return m
paper=mat('Dubbing booth gray paper',(.57,.544,.489),(.73,.705,.648),8,.88,0,.024)
char=mat('Baked charcoal paint',(.020,.022,.021),(.079,.082,.079),17,.72,.22)
metal=mat('Scuffed nickel flange',(.29,.285,.26),(.57,.57,.53),17,.49,.50)
bright=mat('Oxidized ivory micarta',(.50,.486,.425),(.79,.769,.707),17,.7,.05)
screen=mat('Graphite optical ground glass',(.029,.030,.028),(.104,.106,.096),11,.9,0,.045)
black=mat('Socket black',(.013,.013,.012),(.055,.054,.052),16,.79)
rubber=mat('Dark molded recording-room latex',(.050,.051,.049),(.159,.158,.150),18,.84,0,.14)
paleRubber=mat('Light gray latex gusset',(.12,.12,.114),(.29,.282,.262),23,.69,0,.1)
eye=mat('Gray ivory eye',(.56,.544,.490),(.92,.899,.823),23,.43)
pupil=mat('Glossy black pupil',(.008,.008,.007),(.020,.019,.017),19,.15)
work=mat('Aged gray workbench',( .21,.211,.194),(.39,.38,.348),18,.75)
def box(name,loc,dim,m,b=.035):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=dim
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if b:
        mod=o.modifiers.new('Rounded tooling','BEVEL');mod.width=b;mod.segments=3
        o.modifiers.new('Weighted face normals','WEIGHTED_NORMAL')
    o.data.materials.append(m);return o
def ball(name,loc,scale,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,radius=1,location=loc)
    o=bpy.context.object;o.name=name;o.rotation_euler=rot;o.scale=scale;o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    return o
def disc(name,loc,r,d,m):
    bpy.ops.mesh.primitive_cylinder_add(vertices=42,radius=r,depth=d,location=loc,rotation=(math.pi/2,0,0))
    o=bpy.context.object;o.name=name;o.data.materials.append(m);b=o.modifiers.new('Soft edge','BEVEL');b.width=.019;b.segments=3;return o
def line(name,pts,m,r=.02):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3
    s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for p,xyz in zip(s.points,pts):p.co=(*xyz,1)
    o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
def type_line(s,x,y,z,size,m):
    c=bpy.data.curves.new(s,'FONT');c.body=s;c.align_x='CENTER';c.align_y='CENTER';c.size=size;c.space_character=1.15;c.extrude=.001
    o=bpy.data.objects.new(s,c);bpy.context.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler.x=math.pi/2;o.data.materials.append(m)
def lamp(name,loc,target,power,color,size):
    bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
    o.data.shape='DISK';o.data.size=size;o.data.energy=power;o.data.color=color;return o
box('Warm studio backing',(0,1.67,0),(60,.08,30),paper,0)
box('Bench paper sweep',(0,0,-2.63),(70,50,.20),paper,0)
box('Dubbing bench shelf',(0,.10,-2.44),(8.62,1.81,.28),work,.11)
box('Nickel front seam',(0,-.83,-2.44),(8.37,.025,.040),metal,.012)
# Single enlarged optical film gate, inset groundglass, visible perforated film rails.
cx=1.09
box('Cinemascope optical housing',(cx,.15,.58),(6.11,.54,3.13),char,.145)
box('Machined silver face lip',(cx,-.15,.58),(5.89,.14,2.915),metal,.105)
box('Black aperture gasket',(cx,-.229,.58),(5.64,.10,2.68),black,.085)
box('Recessed charcoal projection ground glass',(cx,-.286,.58),(5.37,.035,2.37),screen,.038)
for sz in (-1,1):
    z=.58+sz*1.321
    box('Live strip side channel',(cx,-.335,z),(5.52,.10,.173),black,.025)
    for i in range(15):
        x=cx+(i-7)*.349
        box('Physical film perforation',(x,-.397,z),(.19,.018,.066),metal,.022)
for s in (-1,1):
    x=cx+s*2.842
    for z in (-.65,1.81):disc('Face rivet',(x,-.229,z),.063,.044,bright)
# An editor control seat held onto the lower plate independently from the optical field.
box('Upright lower caption plate',(cx,.035,-1.61),(6.22,.70,1.25),char,.122)
box('Aged ivory write-in insert',(cx,-.363,-1.61),(5.87,.12,1.06),bright,.066)
for x in (cx-2.83,cx+2.83):
    for z in (-2.02,-1.19):
        disc('Small editor plate fastener',(x,-.440,z),.032,.026,metal)
        line('Fastener slot',[(x-.014,-.457,z-.006),(x+.014,-.457,z+.006)],black,.003)
for z in (-1.50,-1.78,-2.06):
    line('Almost-erased write-in ruling',[(cx-2.58,-.429,z),(cx+2.59,-.429,z)],metal,.007)
# Squashed rubber sound creature with three tuft ridges and side headphone shells.
bodyx=-3.14
ball('Latex character torso',(bodyx,.04,-1.63),(.89,.60,.93),rubber,(0,.03,0))
ball('Squashed sound creature head',(bodyx,-.21,-.48),(1.08,.66,.93),rubber,(0,-.095,0))
for k in range(3):
    ball('Unequal soft raised tuft',(-3.58+k*.41,-.227,.31+(k==1)*.13),(.25,.22,.43),paleRubber,(0,-.19+.17*k,0))
for side in (-1,1):
    x=bodyx+side*.42
    ball('Tired lower eye surround',(x,-.730,-.40),(.315,.139,.34),black,(0,side*.12,0))
    ball('Pale oval eye',(x,-.835,-.39),(.255,.090,.278),eye,(0,side*.12,0))
    ball('Glance toward the frame',(x+.071,-.915,-.42),(.111,.037,.164),pupil)
    ball('Light reflected in pupil',(x+.054,-.948,-.359),(.036,.01,.043),bright)
    curve_x=x
    line('Heavy brow held by a rubber crease',[(curve_x-.23,-.847,-.28),(curve_x-.19,-.898,-.17),(curve_x-.02,-.921,-.126),(curve_x+.16,-.874,-.158),(curve_x+.247,-.841,-.239)],rubber,.051)
ball('Chromatic-free soft muzzle',(bodyx+.18,-.75,-.88),(.63,.31,.277),paleRubber,(0,-.02,0))
line('Relaxed closed lips',[(-3.44,-.975,-.87),(-3.27,-1.053,-.99),(-2.97,-1.053,-1.02),(-2.61,-.992,-.96)],black,.023)
line('Soundroom headphone loop',[(-4.07,-.57,-.55),(-4.09,-.41,.12),(-3.87,-.39,.67),(-3.47,-.34,.94),(-3.05,-.32,.97),(-2.64,-.34,.86),(-2.29,-.36,.51),(-2.22,-.43,-.13)],black,.079)
line('Nickel hairline over headphone loop',[(-4.065,-.62,-.117),(-4.002,-.46,.26),(-3.82,-.44,.61),(-3.47,-.45,.85),(-3.05,-.43,.875),(-2.64,-.45,.76),(-2.35,-.45,.49)],metal,.021)
for x in (-4.03,-2.27):
    ball('Larger headphone case',(x,-.57,-.51),(.237,.223,.40),black)
    ball('Gray face on headphone',(x-.016,-.762,-.51),(.178,.078,.306),metal)
line('Patch cord exiting bottom cup',[(-4.04,-.61,-.82),(-4.17,-.74,-1.09),(-4.17,-.79,-1.46),(-3.99,-.82,-1.78),(-3.73,-.85,-2.12)],black,.042)
# A separate slanted bench-mounted microphone and round slate give the scene scale.
box('Low gray mount under left character',(-3.14,.045,-2.11),(2.61,.88,.34),char,.082)
line('Microphone metal gooseneck',[(-2.14,-.87,-2.20),(-2.06,-.94,-1.95),(-2.01,-.96,-1.62),(-2.16,-1.0,-1.32),(-2.28,-1.03,-1.22)],metal,.050)
ball('Small cloth microphone head',(-2.32,-1.034,-1.18),(.19,.14,.119),black,(0,-.37,0))
disc('Round microphone stand boot',(-2.11,-.892,-2.22),.146,.16,black)
disc('Ready lamp retaining ring',(-3.57,-.475,-2.11),.090,.06,metal)
lm=mat('Neutral glass ready lamp',(.28,.26,.23),(.55,.51,.44),16,.50)
p=lm.node_tree.nodes.get('Principled BSDF')
p.inputs['Emission Color'].default_value=(.94,.055,.026,1)
ball('Ready lamp optical core',(-3.57,-.519,-2.11),(.063,.05,.063),lm)
type_line('DUB 06',-2.95,-.459,-2.12,.155,bright)
glow=lamp('One scarlet cue onto the left booth apron',(-3.57,-.70,-2.11),(-3.38,-.427,-2.11),0,(1,.102,.044),.21)
lamp('Large shadowless paper key',(-3,-6,6),(0,0,.3),765,(1,.96,.87),6.7)
lamp('A low neutral optical fill',(4,-3,2),(0,0,.3),450,(.92,.95,1),5.7)
lamp('Soft silver shoulder fill',(0,-5,1.8),(0,0,.32),155,(.94,.91,.84),5.8)
sc.world.color=(.22,.22,.22)
bpy.ops.object.camera_add(location=(0,-17,1.02))
cam=bpy.context.object;cam.rotation_euler=(Vector((-.064,0,-.15))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=9.6;sc.camera=cam
sc.render.engine='CYCLES';sc.cycles.samples=13;sc.cycles.use_denoising=False
sc.render.resolution_x=900;sc.render.resolution_y=550;sc.render.resolution_percentage=100;sc.render.image_settings.file_format='PNG'
for i,n in enumerate(('rest','focused')):
    p.inputs['Emission Strength'].default_value=1.05*i;glow.data.energy=6.5*i
    sc.render.filepath=str(out.resolve()/(n+'.png'));bpy.ops.render.render(write_still=True)
