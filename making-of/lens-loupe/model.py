"""Original Lens Loupe scene. blender -b -t 4 -P model.py -- assets."""
import bpy, math, sys, random
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
sc=bpy.context.scene
rng=random.Random(337)
def mat(name,a,b,scale=18,rough=.69,metal=0,bump=.12):
    m=bpy.data.materials.new(name);m.use_nodes=True
    n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF')
    p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    v=n.new('ShaderNodeTexNoise');v.inputs['Scale'].default_value=scale;v.inputs['Detail'].default_value=3
    r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.22;r.color_ramp.elements[0].color=(*a,1);r.color_ramp.elements[1].position=.81;r.color_ramp.elements[1].color=(*b,1)
    l.new(v.outputs['Fac'],r.inputs[0]);l.new(r.outputs[0],p.inputs['Base Color'])
    bm=n.new('ShaderNodeBump');bm.inputs['Distance'].default_value=.04;bm.inputs['Strength'].default_value=bump
    l.new(v.outputs['Fac'],bm.inputs['Height']);l.new(bm.outputs[0],p.inputs['Normal']);return m
paper=mat('Warm contact board paper',(.50,.471,.407),(.73,.697,.618),8,.92,0,.035)
cream=mat('Aged print border',(.63,.602,.538),(.81,.783,.716),16,.84)
stock=mat('Charcoal printed negative stock',(.025,.025,.023),(.086,.088,.083),15,.77)
metal=mat('Fabricated iron edge',(.17,.171,.158),(.42,.424,.398),16,.54,.51)
dark=mat('Shadow cut on matte miniature plate',(.031,.033,.031),(.081,.083,.076),19,.89)
slate=mat('Gray night harbor slate',(.17,.18,.173),(.35,.37,.359),9,.83)
light=mat('Gray scale relief',(.44,.451,.422),(.67,.682,.644),15,.77)
rubber=mat('Gray practical creature latex',(.105,.108,.103),(.25,.258,.245),17,.77)
red=mat('Scarlet calibration lacquer',(.35,.037,.018),(.69,.079,.049),21,.7)
def box(name,loc,dim,m,b=.03):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=dim
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if b:
        q=o.modifiers.new('Soft edge','BEVEL');q.width=b;q.segments=3
        o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    o.data.materials.append(m);return o
def oval(name,loc,scale,m,angle=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=22,ring_count=14,radius=1,location=loc)
    o=bpy.context.object;o.name=name;o.scale=scale;o.rotation_euler.z=angle;o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    return o
def mesh(name,verts,faces,m,b=0):
    d=bpy.data.meshes.new(name);d.from_pydata(verts,[],faces);d.update()
    o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.data.materials.append(m)
    if b:
        mod=o.modifiers.new('Machine edge','BEVEL');mod.width=b;mod.segments=3
        o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return o
def line(name,pts,m,r=.012):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3
    s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for p,v in zip(s.points,pts):p.co=(*v,1)
    o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
def txt(s,x,y,z,size,m):
    c=bpy.data.curves.new(s,'FONT');c.body=s;c.align_x='CENTER';c.align_y='CENTER';c.size=size;c.space_character=1.15;c.extrude=.001
    o=bpy.data.objects.new(s,c);bpy.context.collection.objects.link(o);o.location=(x,y,z);o.data.materials.append(m)
def lamp(name,loc,target,w,col,size):
    bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler();o.data.shape='DISK';o.data.size=size;o.data.energy=w;o.data.color=col
def view(x=0,y=0,w=9.4):
    bpy.ops.object.camera_add(location=(x,y,11));o=bpy.context.object;o.rotation_euler=(0,0,0);o.data.type='ORTHO';o.data.ortho_scale=w;sc.camera=o
box('Thick archive worktop',(0,0,-.14),(70,50,.14),paper,0)
box('Low steel contact tray',(0,0,-.025),(8.41,4.65,.29),metal,.125)
box('Warm photograph carrier',(0,0,.12),(8.11,4.35,.082),cream,.064)
box('Black leader guard',(0,0,.19),(7.68,3.60,.075),stock,.065)
box('Single slate film still',(0,0,.24),(7.12,2.88,.052),slate,.030)
for y in (-1.64,1.64):
    for i in range(18):
        x=(i-8.5)*.415
        box('Blank perforation in the film leader',(x,y,.238),(.235,.112,.017),light,.024)
for x in (-4.00,4.00):
    for y in (-2.04,2.04):
        oval('Gray brass retaining pin',(x,y,.177),(.068,.068,.024),metal)
        line('Pin slot',[(x-.029,y-.010,.201),(x+.027,y+.010,.201)],dark,.007)
txt('CONTACT   03  /  HARBOR UNIT',-1.98,2.02,.169,.195,stock)
txt('ONE FRAME  •  GREY STOCK',1.97,-2.00,.169,.142,stock)
line('Single scarlet calibration mark',[(3.11,1.982,.173),(3.56,1.982,.173)],red,.044)
line('Fine gray calibration ticks',[(2.88,1.957,.165),(2.88,2.012,.165)],dark,.010)
# All characters and props are original relief models inside one fictional still.
box('Raised harbor foreground curb',(0,-1.13,.286),(6.98,.42,.070),dark,.018)
for i in range(24):
    xx=(i-11.5)*.285
    line('Indented boardwalk slat',[(xx,-1.34,.326),(xx+.053,-.94,.327)],metal,.0055)
# A row of finely constructed shacks along the left.
for i,x in enumerate((-3.05,-2.38,-1.68,-1.02)):
    h=(.64,.87,.51,.66)[i];k=(-.14,-.14,-.24,-.30)[i]
    box('Planked harbor shack wall',(x,k-.23,.322),(.54,h,.073),light if i%2==0 else rubber,.025)
    roof=[(x-.35,k+h*.32,.381),(x+.35,k+h*.32,.381),(x+.02,k+h*.56,.392)]
    mesh('Triangular salt-spray roof',roof,[(0,1,2)],dark)
    for j in range(4):
        y=k+h*.23-j*.112
        line('Tiny modeled weatherboard line',[(x-.238,y,.368),(x+.247,y,.368)],metal,.006)
    for j in (-1,1):
        box('Raised window trim',(x+j*.12,k-.18,.388),(.13,.16,.017),dark,.016)
        line('Window glass mullion',[(x+j*.12,k-.231,.401),(x+j*.12,k-.137,.401)],light,.006)
# Rounded gray rubber costume on the right, not a known film character.
oval('Curled gray body behind the harbor rail',(1.81,-.27,.31),(1.04,.91,.19),rubber,-.134)
oval('Layered big gray cheek mask',(1.30,.11,.421),(.735,.63,.235),rubber,.14)
for i,(x,y,turn) in enumerate(((1.00,.67,-.17),(1.34,.81,-.11),(1.68,.84,-.06),(2.0,.69,.25),(2.28,.53,.39))):
    oval('Five rubber costume crown plates',(x,y,.393),(.14,.29,.095),light,turn)
oval('Pale oval underlip',(1.1,-.16,.582),(.387,.225,.086),light,-.21)
for x,y in ((1.02,.27),(1.55,.24)):
    oval('Inset dark eye sockets',(x,y,.564),(.219,.227,.071),dark)
    oval('White asymmetrical eye',(x,y,.634),(.159,.169,.046),cream)
    oval('Small field-of-view pupil',(x-.035,y+.017,.681),(.074,.092,.019),dark)
    oval('Tiny pupil catchlight',(x-.06,y+.061,.701),(.027,.029,.008),light)
line('Closed rubber grin',[(.82,-.156,.639),(.93,-.212,.657),(1.12,-.25,.671),(1.31,-.235,.649)],dark,.016)
for i in range(5):
    oval('Overlapping costume body shell ridge',(2.12+i*.103,-.11-i*.15,.457),(.083,.137,.025),light,-.43)
for x in (-.55,.11,.74,1.39,2.03,2.73,3.34):
    box('Pier railing vertical',(x,-1.00,.383),(.049,.41,.068),light,.007)
line('Top line of the little harbor rail',[(-.64,-.785,.421),(3.48,-.793,.421)],light,.025)
for i in range(9):
    y=.92+i*.046
    for j in range(7):
        x=-2.95+j*.881+rng.uniform(-.10,.10)
        if x>0.7 and i<2:continue
        line('Small horizontal marks in backdrop',[ (x,y,.27),(x+.32+rng.uniform(0,.14),y+.013,.27)],light,.004)
view()
lamp('Large cream archive desk light',(-3.4,3.9,6),(0,0,0),780,(1,.96,.876),6)
lamp('Soft nickel return',(4,-4,5),(0,0,0),430,(.913,.952,1),5)
sc.world.color=(.20,.20,.20)
sc.render.engine='CYCLES';sc.cycles.use_denoising=False;sc.cycles.samples=13
sc.render.resolution_x=900;sc.render.resolution_y=550;sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
sc.render.filepath=str(out.resolve()/'contact.png');bpy.ops.render.render(write_still=True)
# Isolated original annular lens hardware. The open bore is transparent and real HTML provides the live optics.
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
black=mat('Knurled charcoal handle',(.035,.034,.030),(.074,.071,.059),19,.66,.23)
def annulus(name,r0,r1,z,depth,m):
    count=128;v=[]
    for zz in (z-depth/2,z+depth/2):
        for r in (r0,r1):
            v.extend((r*math.cos(i*math.tau/count),.34+r*math.sin(i*math.tau/count),zz) for i in range(count))
    f=[]
    for i in range(count):
        j=(i+1)%count
        f.extend([(i,j,count+j,count+i),(2*count+i,3*count+i,3*count+j,2*count+j),(i,2*count+i,2*count+j,j),(count+i,count+j,3*count+j,3*count+i)])
    o=mesh(name,v,f,m,.019)
    for p in o.data.polygons:p.use_smooth=True
    return o
annulus('Knurled matte iron loupe body',.970,1.162,.175,.205,black)
annulus('Broad turned nickel shoulder',1.028,1.171,.302,.084,metal)
annulus('Thin shadow on inner seal',.971,1.031,.287,.044,dark)
annulus('Frosted bright inner bearing',.983,1.008,.321,.025,cream)
for i in range(44):
    a=i*math.tau/44
    line('Tiny wheel knurl',[ (1.112*math.cos(a),.34+1.112*math.sin(a),.342),(1.158*math.cos(a),.34+1.158*math.sin(a),.338)],dark,.009)
angle=-.7854
end=box('Hand turned oblique handle',(1.17,-.831,.17),(1.64,.35,.26),black,.107);end.rotation_euler.z=angle
base=box('Beveled nickel handle shoe',(.857,-.517,.194),(.48,.43,.21),metal,.075);base.rotation_euler.z=angle
for i in range(6):
    x=1.07+i*.107;y=-.738-i*.107
    line('Subtle grasp corrugation',[(x-.094,y-.090,.304),(x+.074,y+.082,.304)],metal,.010)
view(.32,-.40,4.5)
lamp('Soft light on transparent loupe',(-2.8,3,5),(0,0,0),690,(1,.951,.887),5)
lamp('Strong nickel line',(3,-2,5),(0,0,0),470,(.9,.94,1),4.1)
sc.render.film_transparent=True;sc.render.resolution_x=512;sc.render.resolution_y=512;sc.cycles.samples=11
sc.render.filepath=str(out.resolve()/'loupe.png');bpy.ops.render.render(write_still=True)
