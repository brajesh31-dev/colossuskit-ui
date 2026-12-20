"""Original Program Pocket miniature. blender -b -t 4 -P model.py -- assets."""
import bpy,math,sys
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
sc=bpy.context.scene
def mat(name,a,b,scale=18,rough=.69,metal=0,bump=.15):
    m=bpy.data.materials.new(name);m.use_nodes=True
    n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF')
    p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    v=n.new('ShaderNodeTexNoise');v.inputs['Scale'].default_value=scale;v.inputs['Detail'].default_value=3
    cr=n.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].position=.23;cr.color_ramp.elements[0].color=(*a,1);cr.color_ramp.elements[1].position=.78;cr.color_ramp.elements[1].color=(*b,1)
    l.new(v.outputs['Fac'],cr.inputs[0]);l.new(cr.outputs[0],p.inputs['Base Color'])
    bt=n.new('ShaderNodeBump');bt.inputs['Distance'].default_value=.042;bt.inputs['Strength'].default_value=bump
    l.new(v.outputs['Fac'],bt.inputs['Height']);l.new(bt.outputs[0],p.inputs['Normal']);return m
paper=mat('Warm lobby gray paper',(.55,.52,.465),(.745,.712,.644),6,.95,0,.03)
floor=mat('Lobby stone on the stage',(.25,.244,.219),(.44,.417,.365),18,.85)
dark=mat('Black soot paint',(.025,.026,.024),(.075,.074,.066),14,.63,.23)
gray=mat('Aged gray enamel',(.24,.242,.218),(.45,.445,.400),10,.56,.15)
silver=mat('Soft silver edge',(.32,.313,.29),(.58,.561,.512),16,.44,.45)
ivory=mat('Paper program and holder label',(.59,.566,.504),(.844,.806,.711),20,.9)
velvet=mat('Curtain felt with dark fiber',(.052,.054,.051),(.13,.128,.114),25,.94,0,.18)
litfelt=mat('Piped felt edge',(.18,.177,.161),(.26,.254,.225),24,.91)
rubber=mat('Hand molded gray rubber',(.082,.082,.077),(.215,.215,.196),17,.75,0,.14)
lightRubber=mat('Soft surfaced rubber cheeks',(.16,.151,.131),(.31,.294,.25),25,.77,0,.1)
pupil=mat('Round glass pupil',(.009,.009,.008),(.024,.022,.017),17,.17)
scarlet=mat('One scarlet program ribbon',(.36,.029,.017),(.67,.065,.032),14,.63,0,.12)
def box(name,loc,dim,m,b=.035):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=dim
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if b:
        v=o.modifiers.new('Softened age-worn edge','BEVEL');v.width=b;v.segments=4
        o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    o.data.materials.append(m);return o
def mesh(name,coords,faces,m,b=0):
    d=bpy.data.meshes.new(name);d.from_pydata(coords,[],faces);d.update()
    o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.data.materials.append(m)
    if b:
        v=o.modifiers.new('Worked shoulder','BEVEL');v.width=b;v.segments=3
        o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return o
def curve(name,pts,m,r=.021):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3
    s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for p,v in zip(s.points,pts):p.co=(*v,1)
    o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
def ball(name,loc,size,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=13,radius=1,location=loc)
    o=bpy.context.object;o.name=name;o.scale=size;o.rotation_euler=rot;o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    return o
def word(s,x,y,z,size,m):
    c=bpy.data.curves.new(s,'FONT');c.body=s;c.align_x='CENTER';c.align_y='CENTER';c.size=size;c.space_character=1.14;c.extrude=.001
    o=bpy.data.objects.new(s,c);bpy.context.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler.x=math.pi/2;o.data.materials.append(m)
def light(name,loc,target,power,color,size):
    bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
    o.data.shape='DISK';o.data.size=size;o.data.energy=power;o.data.color=color;return o
def film_camera(loc,target,width):
    bpy.ops.object.camera_add(location=loc);o=bpy.context.object;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
    o.data.type='ORTHO';o.data.ortho_scale=width;sc.camera=o
box('Warm lobby sweep',(0,1.72,0),(70,.12,40),paper,0)
box('Low horizontal plinth',(0,-.01,-2.18),(8.34,1.70,.32),floor,.125)
box('Lobby nickel decorative rim',(0,-.872,-2.165),(7.98,.025,.047),silver,.014)
box('Floor plane',(0,0,-2.38),(60,45,.22),paper,0)
for i in range(2):
    box('Paper wall shadow gap',(-3.97+i*.23,1.63,.32),(.026,.025,4.54),silver,.006)
# The curtain is an actual draped surface with folds widening toward the hem.
rows,cols=20,136
verts=[]
for iz in range(rows+1):
    t=iz/rows;z=-1.84+t*4.24
    for ix in range(cols+1):
        u=ix/cols
        x=1.56+(3.12-.48*t)*u+.57*t
        y=-.08+.18*math.sin((u*10.2+.27*t)*math.tau)+.055*math.sin(u*31*math.tau)+.17*t
        verts.append((x,y,z+.034*math.sin(u*9*math.tau)*(1-t)))
faces=[]
for iz in range(rows):
    for ix in range(cols):
        a=iz*(cols+1)+ix;faces.append((a,a+1,a+cols+2,a+cols+1))
v=mesh('Swept velvet lobby curtain folds',verts,faces,velvet)
for p in v.data.polygons:p.use_smooth=True
th=v.modifiers.new('Practical curtain thickness','SOLIDIFY');th.thickness=.036
curve('Dark folded curtain leading edge',[(1.56+.57*(t/30),-.08+.18*math.sin((.27*t/30)*math.tau)+.17*t/30,-1.84+4.24*t/30) for t in range(31)],litfelt,.035)
box('Nickel top curtain rail',(3.12,.06,2.42),(3.4,.16,.15),gray,.05)
ball('Rail round cap',(1.42,.03,2.42),(.105,.110,.10),silver)
# Gray practical rubber lobby clerk peers in from the curtain, hands folded on a short ledge.
ball('Clerk torso partly out of velvet',(2.78,-.22,-1.35),(.88,.52,.86),rubber,(0,.17,0))
ball('Soft egg-shaped clerk head',(2.66,-.35,-.20),(.83,.43,.72),rubber,(0,-.14,0))
ball('Lopsided left cheek',(2.18,-.573,-.36),(.31,.26,.30),lightRubber)
ball('Lopsided right cheek',(3.02,-.562,-.36),(.35,.24,.31),lightRubber)
ball('Tilted cloth bowler brim',(2.58,-.355,.437),(.94,.54,.106),dark,(0,-.11,0))
ball('Tilted low cloth bowler crown',(2.55,-.33,.58),(.69,.45,.30),velvet,(0,-.11,0))
for x in (2.36,2.81):
    ball('Centered eye beads',(x,-.731,-.12),(.168,.074,.196),ivory)
    ball('Resting pupil to the paper side',(x-.041,-.794,-.116),(.083,.039,.105),pupil)
    ball('Tiny white catchlight',(x-.057,-.828,-.067),(.029,.014,.033),ivory)
ball('Rubber nose bridge',(2.53,-.749,-.34),(.215,.166,.125),lightRubber)
curve('Folded crescent mouth',[(2.26,-.692,-.55),(2.39,-.778,-.64),(2.57,-.795,-.67),(2.79,-.753,-.61)],dark,.021)
for x in (2.4,2.81):ball('Folded glove on small pedestal ledge',(x,-.789,-1.77),(.28,.26,.134),lightRubber)
box('Gray hand rest',(2.75,-.541,-1.93),(1.67,.72,.19),gray,.074)
# Angled lead pocket, three ribs sharing a low shadow, triangle flaps and thick rolled lip.
cx=-.85
box('Low thick pedestal',(cx,-.055,-1.86),(4.65,1.22,.58),dark,.112)
box('Gray pocket back plate',(cx,.05,-.83),(4.25,.54,1.82),gray,.125)
box('Dark narrow slot behind the edge',(cx,-.415,-.13),(3.95,.24,.26),dark,.073)
box('Ivory stub back visible above the slot',(cx,-.423,-.084),(3.48,.075,.51),ivory,.035)
pts=[(cx-2.05,-.64,-.38),(cx+2.05,-.64,-.38),(cx+1.82,-.797,-1.58),(cx-1.81,-.797,-1.58)]
geom=pts+[(x,y+.16,z) for x,y,z in pts]
mesh('Tapered exposed steel pocket face',geom,[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],gray,.065)
curve('Proud rolled holder lip',[pts[0],(-.0,-.658,-.38),pts[1]],silver,.046)
for x in (-1.98,-.97,.08):
    curve('Vertical stamped side rib',[(x,-.673,-.61),(x+.046,-.705,-.86),(x+.066,-.748,-1.19),(x+.053,-.771,-1.40)],silver,.024)
for x in (cx-1.66,cx+1.66):
    ball('Holder peened rivet',(x,-.76,-1.00),(.058,.026,.058),dark)
box('Pale enamel label for the tray',(cx,-.809,-1.24),(2.79,.059,.27),ivory,.048)
word('SCREENING  PROGRAM',cx,-.843,-1.24,.174,dark)
# The only saturated object: a tailored ribbon protruding from the mouth.
box('Shaped scarlet pull tab',(cx,-.674,-.20),(1.77,.142,.44),scarlet,.089)
for x in (cx-.777,cx+.777):
    ball('Tab stitch in darker red',(x,-.761,-.20),(.028,.020,.043),dark)
light('Paper key',(-3,-5,5),(0,0,0),765,(1,.955,.875),6.5)
light('Quiet lobby reflection',(4,-4,2),(0,0,0),410,(.885,.93,1),5)
sc.world.color=(.24,.24,.24)
film_camera((0,-15.8,1.0),(-.07,0,.08),9.4)
sc.render.engine='CYCLES';sc.cycles.samples=13;sc.cycles.use_denoising=False
sc.render.resolution_x=900;sc.render.resolution_y=550;sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'
sc.render.filepath=str(out.resolve()/'lobby.png');bpy.ops.render.render(write_still=True)
# Separate stage with a lightly creased program mounted in the same virtual lighting workshop.
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
box('Cream program stock',(0,0,0),(4.90,.08,3.77),ivory,.06)
curve('Pressed die line',[(-2.30,-.047,-1.73),(2.30,-.047,-1.73),(2.30,-.047,1.73),(-2.30,-.047,1.73),(-2.30,-.047,-1.73)],gray,.007)
mesh('One dry folded paper corner',[(2.445,-.043,1.54),(2.445,-.043,1.88),(2.08,-.043,1.88),(2.11,-.12,1.56)],[(0,1,3),(1,2,3),(2,0,3)],paper,.004)
light('Soft program proof light',(-2.3,-5,3.3),(0,0,0),820,(1,.935,.81),5)
light('Second paper fill',(2,-4,-1),(0,0,0),330,(.96,.95,.89),4)
film_camera((0,-9,0),(0,0,0),4.90)
sc.render.resolution_x=490;sc.render.resolution_y=378;sc.cycles.samples=9
sc.render.filepath=str(out.resolve()/'program.png');bpy.ops.render.render(write_still=True)
