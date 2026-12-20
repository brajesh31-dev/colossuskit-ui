"""The practical Bijou intermission clock; one original Blender plate."""
import bpy,math,json,sys
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else Path('.');out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=42;s.cycles.use_denoising=False
s.render.resolution_x=1050;s.render.resolution_y=630;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.view_settings.view_transform='AgX'
def mat(n,c,m=0,r=.44,g=.1):
 a=bpy.data.materials.new(n);a.use_nodes=True;p=a.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=m;p.inputs['Roughness'].default_value=r
 if g:
  noise=a.node_tree.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=63
  b=a.node_tree.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=g;b.inputs['Distance'].default_value=.038
  a.node_tree.links.new(noise.outputs['Fac'],b.inputs['Height']);a.node_tree.links.new(b.outputs[0],p.inputs['Normal'])
 return a
paper=mat('warm paper',(.83,.75,.61),r=.9)
black=mat('oxidized cast metal',(.081,.077,.068),.62,.53,.26)
ink=mat('enamel charcoal',(.026,.025,.021),.1,.60)
nickel=mat('pitted nickel',(.43,.414,.37),.73,.31,.19)
face=mat('aged ivory dial',(.79,.72,.58),.1,.69,.05)
red=mat('vermillion baked enamel',(.70,.031,.021),.23,.33,.10)
hide=mat('rubber miniature hide',(.127,.123,.115),.04,.67,.22)
eye=mat('paperwhite eye glass',(.66,.65,.59),.1,.16,.04)
def finish(o,n,m,b=0):
 o.name=n;o.data.materials.append(m)
 if b:
  k=o.modifiers.new('Tool wear','BEVEL');k.width=b;k.segments=3;o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 return o
def box(n,l,d,m,b=.045,ang=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=l);o=bpy.context.object;o.dimensions=d;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler.y=ang;return finish(o,n,m,b)
def cyl(n,l,r,d,m,b=.025,count=64):
 bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,vertices=count,location=l,rotation=(math.pi/2,0,0));return finish(bpy.context.object,n,m,b)
def ell(n,l,r,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=26,ring_count=14,location=l);o=bpy.context.object;o.scale=r;finish(o,n,m)
 for p in o.data.polygons:p.use_smooth=True
 return o
def words(txt,loc,size,m):
 bpy.ops.object.text_add(location=loc,rotation=(math.pi/2,0,0));o=bpy.context.object;o.data.body=txt;o.data.size=size;o.data.materials.append(m)
box('warm cinema company sweep',(0,0,-.13),(100,100,.22),paper,.025)
box('stage iron heel',(0,-.05,.26),(6.38,1.65,.44),black,.11)
box('scarlet rails',(0,-.895,.205),(5.86,.075,.078),red,.017)
box('backstand',(-.78,.12,1.60),(3.75,.47,2.93),black,.15)
center=(-.78,-.46,1.96)
cyl('iron bezel',(-.78,-.14,1.96),1.64,.39,black)
cyl('machined nickel ring',(-.78,-.38,1.96),1.54,.20,nickel)
cyl('recessed black film seam',(-.78,-.489,1.96),1.43,.047,ink)
cyl('lettered face',(-.78,-.532,1.96),1.355,.043,face)
for j in range(60):
 a=j*math.tau/60;r=1.265
 x=-.78+math.sin(a)*r;z=1.96+math.cos(a)*r
 box('dial index '+str(j),(x,-.565,z),(.026 if j%5 else .053,.022,.079 if j%5 else .146),ink if j%15 else red,.008,a)
cyl('visible pivot hardware',(-.78,-.614,1.96),.107,.079,nickel)
words('INTERMISSION',(-1.33,-.578,2.61),.151,ink)
words('B I J O U   •   0 7',(-1.30,-.578,1.21),.126,ink)
box('departure plate foot',(-.76,-.23,.51),(2.38,.77,.18),nickel,.067)
box('digits cavity',(-.77,-.649,.715),(1.33,.068,.356),ink,.065)
for x in [-2.6,1.03]:
 for z in [.71,2.95]:cyl('bolt',(x,-.147,z),.074,.085,nickel,.011,10)
box('go button black backing',(1.93,-.136,.94),(1.48,.94,1.21),black,.115)
cyl('plunger throw mount',(1.94,-.632,1.23),.353,.185,nickel,.045)
cyl('vermilion start cap',(1.94,-.738,1.24),.255,.143,red,.051)
box('reset nameplate',(1.94,-.634,.56),(.92,.075,.21),face,.039)
words('RESET',(1.72,-.68,.505),.142,ink)
box('clerk foot',(2.16,-.12,2.05),(1.56,.83,.13),nickel,.049)
ell('concession gargoyle body',(2.14,-.03,2.27),(.51,.28,.41),hide)
ell('charcoal snout',(2.30,-.247,2.331),(.39,.23,.139),hide)
ell('left horn',(1.79,-.08,2.68),(.13,.13,.26),hide)
ell('right horn',(2.45,-.09,2.74),(.14,.14,.29),hide)
for x,z in [(1.98,2.49),(2.34,2.55)]:
 ell('thin glaze eye',(x,-.272,z),(.144,.092,.136),eye)
 ell('rounded eye pupil',(x+.039,-.341,z+.01),(.059,.049,.067),ink)
for x in [1.71,1.96,2.43,2.67]:
 ell('clerk fingers',(x,-.425,2.14),(.098,.18,.088),hide)
for target,position,power,size,color in [((0,0,1),(-5,-4,7.2),1170,4,(1,.91,.8)),((0,0,1.5),(5,-.8,5.9),950,3.1,(.81,.89,1)),((0,0,1.7),(-.2,-5,4.7),310,4.2,(1,.98,.9))]:
 bpy.ops.object.light_add(type='AREA',location=position);o=bpy.context.object;o.data.energy=power;o.data.size=size;o.data.color=color;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(.05,-10.8,4.25));cam=bpy.context.object;cam.rotation_euler=(Vector((0,-.1,1.66))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=7.65;s.camera=cam
s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.34,.30,.25,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.37
bpy.context.view_layer.update()
def point(p):
 v=world_to_camera_view(s,cam,Vector(p));return [round(v.x*100,3),round((1-v.y)*100,3)]
(out/'projection.json').write_text(json.dumps({'pivot':point((-.78,-.65,1.96)),'go':point((1.94,-.82,1.24)),'reset':point((1.94,-.68,.56)),'digits':point((-.77,-.697,.715))},separators=(',',':'))+'\n')
s.render.filepath=str(out/'clock.png');bpy.ops.render.render(write_still=True)
