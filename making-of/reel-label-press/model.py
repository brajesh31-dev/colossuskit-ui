"""Original Reel Label Press miniature. blender -b -t 4 -P model.py -- assets."""
import bpy,math,sys
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
sc=bpy.context.scene
def mat(name,a,b,scale=18,rough=.66,metal=0,bump=.13):
    m=bpy.data.materials.new(name);m.use_nodes=True
    n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF')
    p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    v=n.new('ShaderNodeTexNoise');v.inputs['Scale'].default_value=scale;v.inputs['Detail'].default_value=3
    cr=n.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].position=.22;cr.color_ramp.elements[0].color=(*a,1);cr.color_ramp.elements[1].position=.82;cr.color_ramp.elements[1].color=(*b,1)
    l.new(v.outputs['Fac'],cr.inputs[0]);l.new(cr.outputs[0],p.inputs['Base Color'])
    bm=n.new('ShaderNodeBump');bm.inputs['Distance'].default_value=.043;bm.inputs['Strength'].default_value=bump
    l.new(v.outputs['Fac'],bm.inputs['Height']);l.new(bm.outputs[0],p.inputs['Normal']);return m
paper=mat('Ivory studio sweep',(.57,.544,.485),(.747,.719,.651),8,.93,0,.028)
cream=mat('Porcelain enamel on cast aluminum',(.58,.551,.483),(.79,.768,.702),17,.67,.14)
stock=mat('Adhesive paper backing',(.56,.53,.455),(.86,.837,.751),24,.91,0,.07)
gray=mat('Warm graphite cast housing',(.11,.106,.095),(.29,.288,.259),10,.68,.37)
metal=mat('Brushed nickel drum',(.28,.276,.252),(.62,.599,.55),20,.44,.66)
dark=mat('Dark gray machine enamel',(.035,.035,.031),(.099,.095,.083),22,.65,.19)
black=mat('Vulcanized gray drive rubber',(.023,.024,.023),(.090,.091,.086),15,.74,0,.22)
scarlet=mat('Single scarlet baked roller enamel',(.34,.027,.016),(.669,.105,.065),15,.48,.33)
redDark=mat('Oxidized scarlet roller grip',(.138,.020,.014),(.366,.039,.026),24,.60,.30)
def box(name,loc,dim,m,b=.045):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=dim
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if b:
        q=o.modifiers.new('Die cast edge','BEVEL');q.width=b;q.segments=4
        o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    o.data.materials.append(m);return o
def disc(name,loc,r,dep,m):
    bpy.ops.mesh.primitive_cylinder_add(vertices=72,radius=r,depth=dep,location=loc,rotation=(math.pi/2,0,0))
    o=bpy.context.object;o.name=name;o.data.materials.append(m);b=o.modifiers.new('Turned edge','BEVEL');b.width=.035;b.segments=3
    for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
    return o
def line(name,pts,m,r=.013):
    cv=bpy.data.curves.new(name,'CURVE');cv.dimensions='3D';cv.bevel_depth=r;cv.bevel_resolution=3
    s=cv.splines.new('POLY');s.points.add(len(pts)-1)
    for p,v in zip(s.points,pts):p.co=(*v,1)
    o=bpy.data.objects.new(name,cv);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
def write(s,x,y,z,size,m):
    c=bpy.data.curves.new(s,'FONT');c.body=s;c.align_x='CENTER';c.align_y='CENTER';c.size=size;c.space_character=1.19;c.extrude=.001
    o=bpy.data.objects.new(s,c);bpy.context.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler.x=math.pi/2;o.data.materials.append(m)
def ring(name,x,y,z,r,m,width=.015):
    return line(name,[(x+r*math.cos(t),y,z+r*math.sin(t)) for i in range(101) for t in [i*math.tau/100]],m,width)
def light(name,loc,target,power,color,size):
    bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
    o.data.shape='DISK';o.data.size=size;o.data.energy=power;o.data.color=color
box('Ivory wall of small photo booth',(0,1.87,0),(70,.10,40),paper,0)
box('Short portrait plinth',(0,0,-2.18),(8.57,1.98,.29),gray,.13)
box('Warm paper ground',(0,0,-2.40),(50,40,.19),paper,0)
box('Flush nickel base seam',(0,-1.001,-2.164),(8.27,.026,.046),metal,.010)
for x in (-2.88,2.88):
    box('Vulcanized bench foot',(x,-.02,-1.90),(1.20,1.45,.31),black,.095)
# A rounded low machine body with embossed front and an offset roller assembly.
box('Low black undercarriage',(0,.05,-1.57),(7.80,1.54,.69),dark,.143)
box('Porcelain main body',(0,.06,-.22),(7.43,1.38,2.46),cream,.19)
box('Arch top carrying molding',(-.22,.14,1.035),(7.00,1.16,.31),gray,.084)
box('Brushed faceplate',(-.62,-.662,-.105),(5.73,.11,1.99),gray,.077)
box('Pressed iron plate backdrop',(-.62,-.741,-.045),(5.50,.08,1.79),dark,.070)
for x in (-3.35,2.08):
    for z in (-.80,.73):
        disc('Peened faceplate pin',(x,-.802,z),.067,.043,metal)
        line('Coin slot',[(x-.031,-.826,z-.006),(x+.029,-.826,z+.006)],dark,.005)
box('Nameplate, ivory engraved brass ground',(-1.01,-.793,.57),(3.84,.10,.27),cream,.049)
write('REEL   LABEL   PRESS',-1.01,-.848,.565,.198,dark)
box('Ivory type slug recess',(-1.04,-.813,.15),(3.75,.073,.43),cream,.048)
# Left drive spindle and a gray number ring, set behind a pinch guard.
disc('Gray drive flywheel',(-2.83,-.789,.13),.63,.20,metal)
disc('Rubber inset drive ring',(-2.83,-.917,.13),.51,.11,black)
disc('Toolmaker Gray index disk',(-2.83,-.984,.13),.421,.064,metal)
ring('Drive wheel machined inner line',-2.83,-1.029,.13,.345,dark,.009)
for i in range(12):
    a=i*math.tau/12
    line('Drive wheel tick',[( -2.83+.296*math.cos(a),-1.029,.13+.296*math.sin(a)),(-2.83+.379*math.cos(a),-1.029,.13+.379*math.sin(a))],dark,.012)
disc('Flywheel central preselector',(-2.83,-1.057,.13),.14,.055,dark)
line('Drive wheel index pointer',[(-2.86,-1.096,.10),(-2.87,-1.096,.26),(-2.85,-1.096,.32)],cream,.017)
# Scarlet rotary drive is not a lever. It rides on a nickel collar.
wx,wz=2.70,-.07
disc('Main roller socket saddle',(wx,-.671,wz),1.056,.21,gray)
disc('Nickel oversized bearing',(wx,-.807,wz),.973,.21,metal)
disc('Red ribbed feed roller',(wx,-.972,wz),.869,.238,scarlet)
disc('Red polished inset press face',(wx,-1.093,wz),.765,.11,redDark)
disc('Scarlet raised broad rolling shoulder',(wx,-1.150,wz),.675,.052,scarlet)
ring('Fine gray seam around roller',wx,-1.187,wz,.643,redDark,.020)
indicators=[[],[]]
for k in range(2):
    for i in range(14):
        a=i*math.tau/14+k*.17
        xy=[(wx+r*math.cos(a),-1.187,wz+r*math.sin(a)) for r in (.675,.81)]
        indicators[k].append(line('Press face physical score',xy,redDark,.025))
    a=.27+k*.24
    indicators[k].append(line('Pressed registration mark',[(wx+.455*math.cos(a),-1.19,wz+.455*math.sin(a)),(wx+.63*math.cos(a),-1.19,wz+.63*math.sin(a))],dark,.020))
# Main feed path is a horizontal slot and a paper shoe slanted toward the viewer.
box('Dark linear exit slot',(-.94,-.82,-.53),(3.99,.30,.21),black,.049)
box('Nickel lower pinch roller shoe',(-.94,-.963,-.66),(4.21,.19,.095),metal,.036)
box('Shallow metal outlet tray',(-.94,-.992,-1.57),(4.52,.63,.26),gray,.068)
box('Tin guide left',(-3.01,-1.119,-1.12),(.13,.19,.81),metal,.034)
box('Tin guide right',(1.12,-1.119,-1.12),(.13,.19,.81),metal,.034)
lip=box('Visible stationary roll lip',(-.94,-.965,-.577),(3.48,.091,.117),stock,.020)
sheet=box('Paper extended after a confirmed drive',(-.94,-1.094,-1.051),(3.49,.059,.907),stock,.029)
sheet.rotation_euler.x=-.22
marks=[line('Cut off faint horizontal rule',[(-2.52,-1.161,-1.412),(.63,-1.161,-1.412)],gray,.006)]
for x in (-2.52,.64):
    marks.append(line('Narrow pale stock boundary',[(x,-1.129,-.72),(x,-1.203,-1.415)],gray,.004))
light('Ivory cinematography key',(-3,-6,5.2),(0,0,-.3),765,(1,.953,.879),6.7)
light('Neutral silver bounce',(5,-4,3),(0,0,-.3),410,(.908,.945,1),5.4)
light('Worktable gentle window',(0,-4,1.4),(0,0,-.7),140,(1,.951,.866),4.6)
sc.world.color=(.22,.22,.22)
bpy.ops.object.camera_add(location=(0,-15.8,1.52))
cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,-.36))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=9.35;sc.camera=cam
sc.render.engine='CYCLES';sc.cycles.samples=13;sc.cycles.use_denoising=False
sc.render.resolution_x=900;sc.render.resolution_y=550;sc.render.resolution_percentage=100;sc.render.image_settings.file_format='PNG'
for i,n in enumerate(('rest','printed')):
    sheet.hide_render=i==0
    for m in marks:m.hide_render=i==0
    for j,items in enumerate(indicators):
        for o in items:o.hide_render=j!=i
    sc.render.filepath=str(out.resolve()/(n+'.png'));bpy.ops.render.render(write_still=True)
