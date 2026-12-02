"""Build in Blender XYZ meters (X width, Y depth, Z up)."""
import json
import math
from pathlib import Path

import bpy
from mathutils import Vector

ART = Path(__file__).resolve().parents[1]
PALETTE = ART / "palette/palette.png"
ATLAS = json.loads(PALETTE.with_suffix(".json").read_text())


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def palette_material():
    material = bpy.data.materials.get("Palette")
    if material:
        return material
    material = bpy.data.materials.new("Palette")
    material.use_nodes = True
    tree = material.node_tree
    tex = tree.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(str(PALETTE))
    tex.interpolation = "Closest"
    colors = tree.nodes.new("ShaderNodeVertexColor")
    colors.layer_name = "COLOR_0"
    multiply = tree.nodes.new("ShaderNodeMix")
    multiply.data_type = "RGBA"
    multiply.blend_type = "MULTIPLY"
    multiply.inputs[0].default_value = 1
    tree.links.new(tex.outputs["Color"], multiply.inputs[6])
    tree.links.new(colors.outputs["Color"], multiply.inputs[7])
    tree.links.new(multiply.outputs[2], tree.nodes["Principled BSDF"].inputs["Base Color"])
    return material


def palette_uv(obj, slot, faces=None):
    """Map the selected polygons into a cell; strips vary along local Z."""
    mesh = obj.data
    uv = mesh.uv_layers.active or mesh.uv_layers.new()
    x, y, right, top = ATLAS["slots"][slot]["rect"]
    w, h = ATLAS["size"]
    zs = [v.co.z for v in mesh.vertices]
    low, high = min(zs), max(zs)
    for face in mesh.polygons if faces is None else faces:
        for loop in face.loop_indices:
            height = mesh.vertices[mesh.loops[loop].vertex_index].co.z
            t = (height-low)/max(1e-8, high-low)
            u = x+1.5+(right-x-3)*t
            uv.data[loop].uv = (u/w, (y+top)/(2*h))


def bevel(obj, radius, segments):
    bpy.context.view_layer.objects.active = obj
    mod = obj.modifiers.new("Silhouette rounding", "BEVEL")
    mod.width, mod.segments = radius, segments
    bpy.ops.object.modifier_apply(modifier=mod.name)
    for p in obj.data.polygons:
        p.use_smooth = True
    mod = obj.modifiers.new("Broad faces", "WEIGHTED_NORMAL")
    bpy.ops.object.modifier_apply(modifier=mod.name)


def bake_light(objects):
    """Sample a deterministic hemisphere in scene space, including nearby parts."""
    bpy.context.view_layer.update()
    scene = bpy.context.scene
    deps = bpy.context.evaluated_depsgraph_get()
    key = Vector((-0.4, -0.5, 0.8)).normalized()
    for obj in objects:
        mesh = obj.data
        colors = mesh.color_attributes.get("COLOR_0") or mesh.color_attributes.new(
            name="COLOR_0", type="BYTE_COLOR", domain="POINT")
        mesh.color_attributes.active_color = colors
        for v in mesh.vertices:
            point = obj.matrix_world @ v.co
            n = (obj.matrix_world.to_3x3().inverted().transposed() @ v.normal).normalized()
            orient = n.to_track_quat("Z", "Y")
            hits = 0
            for i in range(16):
                z = (i+0.5)/16
                r = math.sqrt(1-z*z)
                ray = orient @ Vector((r*math.cos(i*2.39996), r*math.sin(i*2.39996), z))
                hits += scene.ray_cast(deps, point+n*0.0002, ray, distance=0.6)[0]
            light = (1-0.55*hits/16)*(0.29+0.71*max(0, n.dot(key)))
            colors.data[v.index].color = (light, light, light, 1)


def export_glb(path):
    path = Path(path).resolve()
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB",
                              export_yup=True, export_image_format="AUTO",
                              export_texcoords=True, export_normals=True,
                              export_materials="EXPORT")
