# Dựng mèo Mập bằng Blender: metaball -> remesh -> tô màu đỉnh -> xuất GLB
import bpy, bmesh, math, sys
from mathutils import Vector, Color
OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/cat.gltf'
REN = sys.argv[sys.argv.index('--')+2] if '--' in sys.argv and len(sys.argv)>sys.argv.index('--')+2 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def srgb(h):
    c=[((h>>16)&255)/255,((h>>8)&255)/255,(h&255)/255]
    return [x/12.92 if x<=0.04045 else ((x+0.055)/1.055)**2.4 for x in c]
FUR, STR, CRM, PNK = srgb(0xffad66), srgb(0xe2733a), srgb(0xfff0db), srgb(0xff9fb5)
def mix(a,b,t): t=max(0,min(1,t)); return [a[i]+(b[i]-a[i])*t for i in range(3)]
def sst(a,b,x): t=max(0,min(1,(x-a)/(b-a))); return t*t*(3-2*t)

def meta(name, loc, elems, res=0.012):
    mb = bpy.data.metaballs.new(name); mb.resolution = res; mb.render_resolution = res; mb.threshold = 0.6
    ob = bpy.data.objects.new(name+'_mb', mb); sc.collection.objects.link(ob); ob.location = loc
    for (p, r, s) in elems:
        e = mb.elements.new(); e.type = 'ELLIPSOID'; e.co = p; e.radius = r*1.62; e.size_x, e.size_y, e.size_z = s; e.stiffness = 2.0
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.location = loc
    bpy.data.objects.remove(ob)
    return o

def finish(o, voxel, ratio, colfn):
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    m = o.modifiers.new('rm','REMESH'); m.mode='VOXEL'; m.voxel_size=voxel; m.use_smooth_shade=True
    m = o.modifiers.new('sm','SMOOTH'); m.factor=0.6; m.iterations=6
    m = o.modifiers.new('dc','DECIMATE'); m.ratio=ratio
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    for p in o.data.polygons: p.use_smooth = True
    attr = o.data.color_attributes.new('Col','FLOAT_COLOR','POINT')
    for v in o.data.vertices:
        c = colfn(o.matrix_world @ v.co, v.co, v.normal)
        attr.data[v.index].color = (*c, 1)
    o.data.color_attributes.active_color = attr
    o.select_set(False)
    return o

# ---- THÂN (gốc ở mặt đất, mặt trước hướng -Y) ----
body = meta('Body', (0,0,0), [
    ((0,0.05,0.27), 0.62, (0.64,0.6,0.52)),   # bụng tròn
    ((0,-0.06,0.46), 0.45, (0.66,0.62,0.66)),  # ngực
    ((0,0.0,0.62), 0.32, (0.7,0.7,0.6)),       # cổ
    ((0.25,0.06,0.17), 0.36, (0.62,0.78,0.55)),# đùi phải
    ((-0.25,0.06,0.17),0.36, (0.62,0.78,0.55)),
    ((0.12,-0.3,0.06), 0.2, (0.62,0.9,0.45)),  # bàn chân trước
    ((-0.12,-0.3,0.06),0.2, (0.62,0.9,0.45)),
    ((0.12,-0.24,0.22), 0.2, (0.5,0.5,1.1)),  # cẳng chân trước
    ((-0.12,-0.24,0.22),0.2, (0.5,0.5,1.1)),
    ((0.29,-0.12,0.05),0.17,(0.7,1.0,0.45)),   # bàn chân sau
    ((-0.29,-0.12,0.05),0.17,(0.7,1.0,0.45)),
])
def body_col(w, l, n):
    c = FUR[:]
    # ngực, bụng trắng phía trước
    front = sst(-0.12,-0.3,l.y)*sst(0.3,0.16,abs(l.x)+max(0,l.z-0.45)*0.6)
    c = mix(c, CRM, front)
    # chân trắng
    c = mix(c, CRM, sst(0.2,0.08,l.z)*sst(-0.15,-0.3,l.y))
    # vệt cam sẫm trên đùi
    c = mix(c, STR, sst(0.5,0.9,math.sin(l.z*9+l.y*6))*sst(0.22,0.32,abs(l.x))*sst(0.0,0.12,l.y)*0.5)
    return c
finish(body, 0.012, 0.35, body_col)

# ---- ĐẦU (gốc ở khớp cổ) ----
HZ = 0.86
head = meta('Head', (0,-0.02,HZ), [
    ((0,0,0.02), 0.72, (0.62,0.55,0.5)),       # sọ
    ((0.2,-0.1,-0.1), 0.36, (0.62,0.55,0.52)), # má
    ((-0.2,-0.1,-0.1),0.36, (0.62,0.55,0.52)),
    ((0.055,-0.29,-0.1),0.16,(0.62,0.5,0.5)),  # mõm
    ((-0.055,-0.29,-0.1),0.16,(0.62,0.5,0.5)),
    ((0,-0.25,-0.17), 0.12, (0.62,0.5,0.5)),   # cằm
])
def head_col(w, l, n):
    c = FUR[:]
    # nửa dưới khuôn mặt trắng (dạng chữ V ngược giữa hai mắt)
    face = sst(-0.08,-0.22,l.y)*sst(0.06+abs(l.x)*0.35,-0.04+abs(l.x)*0.35,l.z)
    c = mix(c, CRM, face)
    c = mix(c, CRM, sst(-0.08,-0.2,l.z)*sst(0.05,-0.1,l.y))
    # tóc mái sẫm nhẹ trên trán
    c = mix(c, STR, sst(0.16,0.3,l.z)*sst(-0.05,-0.2,l.y)*0.35)
    return c
finish(head, 0.01, 0.4, head_col)

# ---- TAI ----
def ear(sx):
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.13, radius2=0.0, depth=0.27, location=(0,0,0))
    e = bpy.context.active_object; e.name = 'EarR' if sx>0 else 'EarL'
    e.scale = (1,0.55,1)
    bpy.ops.object.transform_apply(scale=True)
    m = e.modifiers.new('ss','SUBSURF'); m.levels=2
    bpy.ops.object.modifier_apply(modifier='ss')
    for p in e.data.polygons: p.use_smooth=True
    attr = e.data.color_attributes.new('Col','FLOAT_COLOR','POINT')
    for v in e.data.vertices:
        inner = sst(-0.02,-0.06,v.co.y)*(1-sst(0.07,0.1,abs(v.co.x)))*sst(-0.11,-0.04,v.co.z)
        attr.data[v.index].color = (*mix(FUR,mix(CRM,PNK,0.35),inner),1)
    e.location = (sx*0.25, -0.01, 0.37); e.rotation_euler = (0.1, sx*0.3, -sx*0.4); e.scale=(1.25,1.25,1.25)
    e.parent = head
    return e
bpy.context.view_layer.update()
ear(1); ear(-1)

# ---- ĐUÔI ----
cu = bpy.data.curves.new('TailC','CURVE'); cu.dimensions='3D'; cu.bevel_depth=0.075; cu.bevel_resolution=6; cu.resolution_u=24; cu.use_fill_caps=True
sp = cu.splines.new('BEZIER'); pts=[(0,0,0),(0.14,0.24,-0.03),(0.36,0.3,0.05),(0.46,0.2,0.28),(0.38,0.06,0.52)]
sp.bezier_points.add(len(pts)-1)
for i,p in enumerate(pts):
    bp=sp.bezier_points[i]; bp.co=p; bp.handle_left_type=bp.handle_right_type='AUTO'
    bp.radius = 0.8 + 0.5*math.sin(math.pi*min(1,i/(len(pts)-1)*1.1))
to = bpy.data.objects.new('TailCurve', cu); sc.collection.objects.link(to)
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
tm = bpy.data.meshes.new_from_object(to.evaluated_get(dg)); tail = bpy.data.objects.new('Tail', tm); sc.collection.objects.link(tail); bpy.data.objects.remove(to)
for p in tm.polygons: p.use_smooth=True
attr = tm.color_attributes.new('Col','FLOAT_COLOR','POINT')
L = len(pts)
for v in tm.vertices:
    # độ dài dọc đuôi ước lượng theo khoảng cách tới gốc
    d = (Vector(v.co)).length
    c = FUR[:]
    c = mix(c, CRM, sst(0.4,0.5,v.co.z))
    attr.data[v.index].color = (*c,1)
tail.location = (0,0.3,0.1)

for o in sc.objects: o.select_set(o.type=='MESH')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_normals=True, export_apply=True, export_yup=True)
for o in sc.objects:
    if o.type=='MESH': print(o.name, len(o.data.polygons))

if REN:
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam)
    cam.location=(1.6,-2.4,1.3); d = Vector((0,0,0.6))-cam.location; cam.rotation_euler = d.to_track_quat('-Z','Y').to_euler(); cam.data.lens=50
    sc.camera = cam; sc.render.engine='BLENDER_WORKBENCH'; sh=sc.display.shading; sh.color_type='VERTEX'; sh.light='STUDIO'; sh.show_shadows=False; sh.show_cavity=True
    sc.render.resolution_x=600; sc.render.resolution_y=600; sc.render.filepath=REN
    bpy.ops.render.render(write_still=True)
