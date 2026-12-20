"""Original Marquee Index scene (no external assets). blender -b -t 4 -P model.py -- assets"""
import bpy, math, random,sys
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
sc=bpy.context.scene
rng=random.Random(90)
def mat(name,a,b,scale=18,rough=.65,metal=0,bump=.13):
    m=bpy.data.materials.new(name);m.use_nodes=True
    nodes=m.node_tree.nodes; links=m.node_tree.links;p=nodes.get('Principled BSDF')
    p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    n=nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=3
    r=nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.20;r.color_ramp.elements[0].color=(*a,1);r.color_ramp.elements[1].position=.81;r.color_ramp.elements[1].color=(*b,1)
    links.new(n.outputs['Fac'],r.inputs[0]);links.new(r.outputs[0],p.inputs['Base Color'])
    bm=nodes.new('ShaderNodeBump');bm.inputs['Distance'].default_value=.045;bm.inputs['Strength'].default_value=bump
    links.new(n.outputs['Fac'],bm.inputs['Height']);links.new(bm.outputs[0],p.inputs['Normal']);return m
paper=mat('Warm gray cinema paper',(.50,.484,.45),(.67,.649,.596),5,.9,0,.025)
base=mat('Gunmetal cinema casing',(.025,.028,.027),(.079,.083,.079),12,.60,.28)
black=mat('Black velvet inlay',(.023,.023,.022),(.055,.054,.051),21,.82,0)
cream=mat('Aged porcelain seat',(.55,.535,.495),(.82,.804,.745),20,.66,.04,.08)
iron=mat('Silver anodized channel',(.29,.29,.27),(.60,.604,.565),19,.54,.24)
rubber=mat('Dull gray sculpting rubber',(.054,.055,.054),(.135,.14,.138),12,.82,0,.16)
lightRubber=mat('Wet charcoal latex',(.090,.090,.083),(.23,.227,.215),24,.62,0,.14)
darkRubber=mat('Deep rubber relief',(.021,.022,.020),(.055,.056,.051),22,.74,0,.1)
pupil=mat('Eye pupil',(.007,.008,.008),(.018,.019,.019),20,.16,0,.03)
eye=mat('Eye ivory',(.59,.58,.52),(.91,.902,.852),19,.39,0,.05)
scarlet=mat('Scarlet accent enamel',(.30,.018,.010),(.63,.048,.028),15,.45,.08)
stain=mat('Worktop charcoal',(.21,.207,.187),(.38,.378,.343),17,.7)
def box(name,loc,dim,m,b=.03):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=dim
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if b:
        mod=o.modifiers.new('Tooled edge','BEVEL');mod.width=b;mod.segments=3
        o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    o.data.materials.append(m);return o
def body(name,loc,scale,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,radius=1,location=loc)
    o=bpy.context.object;o.name=name;o.scale=scale;o.rotation_euler=rot;o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    return o
def curve(name,pts,m,r=.021):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3
    s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for q,xyz in zip(s.points,pts):q.co=(*xyz,1)
    o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
def title(line,x,y,z,size,m):
    c=bpy.data.curves.new(line,'FONT');c.body=line;c.align_x='CENTER';c.align_y='CENTER';c.size=size;c.space_character=1.17;c.extrude=.0013
    o=bpy.data.objects.new(line,c);bpy.context.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(math.pi/2,0,0);o.data.materials.append(m)
def light(name,loc,target,energy,color,size):
    bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
    o.data.shape='DISK';o.data.energy=energy;o.data.color=color;o.data.size=size;return o
box('Warm dropped paper backing',(0,1.72,0),(50,.10,30),paper,0)
box('Paper-covered workbench',(0,0,-2.35),(60,40,.16),paper,0)
box('Long cinema plinth',(0,.04,-2.13),(8.70,1.49,.27),stain,.11)
box('Casing lower joint',(0,-.72,-2.12),(8.36,.024,.036),iron,.012)
# Full upright letterboard. Optical faces are recessed between the ledges.
cx=1.14
box('Cinema letterboard shell',(cx,.05,.15),(6.13,.70,4.47),base,.15)
box('Silver lip',(cx,-.312,.15),(5.90,.12,4.23),iron,.092)
box('Charcoal recessed field',(cx,-.383,.15),(5.67,.09,4.03),black,.057)
box('Upper porcelain plaque',(cx,-.454,1.82),(5.44,.10,.55),cream,.061)
title('MARQUEE INDEX',cx,-.516,1.82,.34,black)
box('Ivory search letter seat',(cx,-.453,1.095),(5.18,.11,.60),cream,.046)
for j,z in enumerate((.28,-.49,-1.27)):
    box('Porcelain row seat',(cx,-.449,z),(5.18,.10,.64),cream,.038)
    box('Metal lip under individual tile',(cx,-.506,z-.337),(5.32,.095,.061),iron,.019)
    # Tiny peened screw-heads and negative lamp apertures define the physical tile edge.
    for x in (-1.35,3.64):
        body('Tile peen',(x,-.518,z-.253),(.038,.023,.038),base)
        curve('Peen slot',[(x-.014,-.540,z-.248),(x+.013,-.540,z-.258)],iron,.005)
for x in (-1.58,3.86):
    for z in (-1.77,2.005):
        body('Round headed rim screw',(x,-.440,z),(.052,.024,.052),iron)
# Original asymmetrical moth-eel fellow with a tall fold, single forward eye and paired gill cuts.
# It grips the left edge from behind, rather than sharing the pilot character.
box('Left charcoal glass recess',(-3.05,.25,-.18),(2.79,.35,3.35),base,.135)
box('Recess side rim',(-4.38,.02,-.18),(.11,.30,3.05),iron,.04)
body('Folded rubber neck',(-3.15,-.15,-.84),(.95,.60,1.04),darkRubber,(0,.11,0))
body('Soft folded eel head',(-3.12,-.23,.03),(1.01,.55,1.11),rubber,(0,.15,0))
body('Rounded beak shoulder',(-2.74,-.564,-.25),(.69,.32,.43),lightRubber,(0,-.24,0))
body('Tall petal-shaped far fin',(-3.63,-.16,.91),(.38,.20,.88),darkRubber,(0,-.31,0))
body('Fold inside tall fin',(-3.66,-.31,.99),(.222,.071,.58),lightRubber,(0,-.31,0))
body('Second lower skirt fin',(-3.92,-.20,-.19),(.41,.19,.53),rubber,(0,-.38,0))
body('Deep egg eye surround',(-3.04,-.695,.45),(.42,.127,.56),darkRubber,(0,-.17,0))
body('Single large forward eye',(-3.00,-.789,.43),(.32,.116,.43),eye,(0,-.18,0))
body('Oval slid pupil',(-2.91,-.889,.38),(.145,.052,.22),pupil)
body('Catchlight shaped as a keyhole',(-2.95,-.938,.466),(.046,.018,.060),eye)
curve('One heavy upper eyelid',[(-3.35,-.830,.50),(-3.30,-.854,.69),(-3.12,-.863,.85),(-2.94,-.853,.87),(-2.76,-.843,.78),(-2.68,-.82,.63)],lightRubber,.041)
curve('Rubber smile seam',[(-3.18,-.700,-.42),(-3.04,-.796,-.53),(-2.84,-.850,-.58),(-2.63,-.845,-.545),(-2.48,-.788,-.437)],darkRubber,.025)
for i in range(3):
    zz=-.14-i*.164
    curve('Gills separated from the smile',[(-3.86+i*.069,-.568,zz+.08),(-3.78+i*.066,-.638,zz),(-3.72+i*.068,-.684,zz-.076)],darkRubber,.023)
for i in range(3):
    x=-3.76+i*.44
    body('Soft flipper on the footrest',(x,-.86,-1.613),(.245,.28,.19),lightRubber,(0,.18*i,0))
box('Sill for the curled flippers',(-3.05,-.66,-1.81),(2.67,.65,.19),iron,.087)
box('Kiosk tag',(-3.04,-.993,-1.77),(1.65,.039,.17),cream,.045)
title('MATINEE',-3.04,-1.014,-1.769,.12,black)
# One physical scarlet lamp is active at a time; a local area lights the lip of its tile.
lamps=[]
for z in (.28,-.49,-1.27):
    m=mat('Frosted inactive lamp',(.34,.32,.29),(.45,.42,.39),17,.52)
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Emission Color'].default_value=(.97,.051,.026,1);p.inputs['Emission Strength'].default_value=0
    body('Lamp retaining collar',(-1.20,-.518,z),(.12,.060,.12),base)
    body('Small seated cinema lamp',(-1.20,-.575,z),(.083,.056,.083),m)
    l=light('Restrained spill across the letter seat',(-1.16,-.77,z),(-.95,-.465,z),0,(1,.10,.041),.35)
    lamps.append((p,l))
light('Large paper-gray window key',(-3,-6,6),(0,0,.4),760,(1,.958,.878),6.6)
light('Quiet cinema fill',(4,-4,2.5),(0,0,.3),425,(.886,.928,1),5.6)
light('Worktop wash',(0,-1,5),(0,0,-1),150,(1,.96,.9),6.3)
sc.world.color=(.22,.22,.22)
bpy.ops.object.camera_add(location=(0,-17,1.1))
cam=bpy.context.object;cam.rotation_euler=(Vector((-.12,0,.14))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=9.7;sc.camera=cam
sc.render.engine='CYCLES';sc.cycles.samples=15;sc.cycles.use_denoising=False
sc.render.resolution_x=900;sc.render.resolution_y=520;sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'
for i,name in enumerate(('idle','fog-bay','midnight-molt','long-shadow')):
    for j,(p,l) in enumerate(lamps):
        p.inputs['Emission Strength'].default_value=.90 if j+1==i else 0
        l.data.energy=7.5 if j+1==i else 0
    sc.render.filepath=str(out.resolve()/(name+'.png'));bpy.ops.render.render(write_still=True)
