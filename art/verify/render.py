"""Reimport a delivery GLB and photograph it in a fresh, meter-scale studio."""
import json
import shutil
import subprocess
import sys
from pathlib import Path

import bpy
from mathutils import Vector

spec_file, glb, out = map(Path, sys.argv[sys.argv.index("--")+1:])
spec = json.loads(spec_file.read_text())
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(glb))
scene = bpy.context.scene
asset = list(scene.objects)
# Query the live enum: render engines are registered dynamically.
for engine in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):
    if bpy.types.UILayout.enum_item_name(scene.render, "engine", engine):
        scene.render.engine = engine
        break
else:
    raise RuntimeError("No Eevee render engine registered")
if hasattr(scene,"eevee"):
    scene.eevee.taa_render_samples = 4
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.file_format = "PNG"
scene.view_settings.view_transform = "Standard"
scene.render.dither_intensity = 0
world = bpy.data.worlds.new("Studio fill")
world.color = (0.35,0.35,0.35)
scene.world = world
camera = bpy.data.cameras.new("Review")
cam = bpy.data.objects.new("Review",camera)
scene.collection.objects.link(cam)
scene.camera = cam


def bounds(objects):
    points = [o.matrix_world @ Vector(p) for o in objects if o.type=="MESH" for p in o.bound_box]
    return [Vector([fn(p[i] for p in points) for i in range(3)]) for fn in (min,max)]


def aim(target, direction, span):
    target = Vector(target)
    cam.location = target+Vector(direction).normalized()*max(10,span*2)
    cam.rotation_euler = (target-cam.location).to_track_quat("-Z","Y").to_euler()
    camera.type = "ORTHO"
    camera.ortho_scale = span
    camera.clip_end = max(300,span*4)


def shot(name, size=256):
    scene.render.resolution_x = scene.render.resolution_y = size
    scene.render.filepath = str(out/(name+".png"))
    bpy.ops.render.render(write_still=True)


def box(name, loc, dims, rgb):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dims
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb,1)
    obj.data.materials.append(mat)
    return obj


for direction, power in [((3,-5,10),2.8), ((-4,2,4),1.1)]:
    bpy.ops.object.light_add(type="SUN")
    lamp = bpy.context.object
    lamp.rotation_euler = (-Vector(direction)).to_track_quat("-Z","Y").to_euler()
    lamp.data.energy = power
    lamp.data.angle = 0.4

lo,hi = bounds(asset)
target,span = (lo+hi)/2,(hi-lo).length*1.12
hero_dir = (1,-1.5,0.9)
for name, direction in zip(("front","right","back","left","hero"),
                           ((0,-1,.25),(1,0,.25),(0,1,.25),(-1,0,.25),hero_dir)):
    aim(target,direction,span)
    shot(name)

car_review = spec["family"] == "car" and spec["name"]+"_DRSFlap" in bpy.data.objects
if car_review:
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from car_review import photograph
    aim(target,(0,0,1),5.45)
    shot("car-top")
    photograph(asset,spec["name"],aim,shot,box)
    aim(target,hero_dir,span)

# Flat emission bypasses the imported palette x vertex color material.
material = next(o for o in asset if o.type=="MESH").data.materials[0]
tree = material.node_tree
surface = next(n for n in tree.nodes if n.type=="OUTPUT_MATERIAL").inputs["Surface"]
original = surface.links[0].from_socket
tex = next(n for n in tree.nodes if n.type=="TEX_IMAGE")
emission = tree.nodes.new("ShaderNodeEmission")
tree.links.new(tex.outputs["Color"],emission.inputs["Color"])
tree.links.new(emission.outputs[0],surface)
if hasattr(scene,"eevee"):
    scene.eevee.taa_render_samples = 1
scene.render.filter_size = 0.01
shot("albedo")
tree.links.remove(emission.inputs["Color"].links[0])
emission.inputs["Color"].default_value = (0,0,0,1)
for size in (64,256):
    shot("silhouette"+str(size),size)
if car_review:
    for name, direction in (("side64",(1,0,0)),("top64",(0,0,1))):
        aim(target,direction,5.45)
        shot(name,64)
tree.links.new(original,surface)
if hasattr(scene,"eevee"):
    scene.eevee.taa_render_samples = 4

# Real-size scale witnesses, separated in screen space.
car_x = hi.x+1.65
car = box("5 m car body",(car_x,0,.55),(1.65,5,.85),(.18,.27,.35))
wheels = [box("Wheel",(car_x+x,y,.32),(.35,.68,.64),(.035,.045,.055))
          for x in (-.825,.825) for y in (-1.5,1.5)]
figure_x = car_x+1.9
body = box("Figure",(figure_x,0,.7),(.48,.32,1.4),(.42,.51,.54))
bpy.ops.mesh.primitive_uv_sphere_add(radius=.20,location=(figure_x,0,1.6))
head = bpy.context.object
proxies = [car,*wheels,body,head]
bpy.context.view_layer.update()
a,b = bounds(asset+proxies)
aim((a+b)/2,(.4,-1,.62),(b-a).length*1.05)
shot("scale")
for o in proxies:
    bpy.data.objects.remove(o,do_unlink=True)

# App coordinates are Y-up. Build a garage / trackside slice in Blender meters.
scale_file = Path(__file__).resolve().parents[2]/"apps/web/src/world/scale.ts"
factor = float(scale_file.read_text().split("=")[1].strip(" ;\n"))
def scene_box(name,x,height,z,w,h,d,color):
    return box(name, (x/factor,-z/factor,height/factor),
               (w/factor,d/factor,h/factor),color)

scene_box("Grass",0,-.26,0,20,.48,12,(.14,.45,.23))
scene_box("Straight",0,-.02,4,14,.04,1.6,(.09,.12,.17))
scene_box("Kerb",0,.002,3.16,14,.015,.08,(.85,.85,.74))
scene_box("Garage rear",-3,.7,-.17,3,1.4,.14,(.51,.56,.57))
for x in (-4.44,-1.56):
    scene_box("Garage side",x,.7,.65,.12,1.4,1.7,(.51,.56,.57))
scene_box("Garage roof",-3,1.45,.78,3.25,.12,2,(.57,.61,.59))
for x,h in ((2,1),(.5,.7),(3.5,.45)):
    scene_box("Podium",x,h/2,.95,1.4,h,1.05,(.46,.52,.54))
# Place delivery at the verge. Use the track camera direction with a tighter crop.
for o in asset:
    if o.parent is None:
        o.location.y -= 3.02/factor
bpy.context.view_layer.update()
aim(target+Vector((0,-3.02/factor,0)),(11,-19,17),max(7,span*2.4))
shot("context")

# Use the external Pillow installation to measure the saved, color-managed pixels.
python = Path(__file__).resolve().parents[1]/".venv/bin/python"
if not python.exists():
    python = shutil.which("python3")
subprocess.run([str(python), str(Path(__file__).with_name("contact_sheet.py")),
                "--score", str(spec_file), str(out)], check=True)
