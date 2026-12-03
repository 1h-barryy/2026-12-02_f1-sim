"""Three podium steps with raised race numerals facing Blender -Y."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy

from common import bake_light, bevel, export_glb, palette_material, palette_uv, reset


NAVY = "mint_trim"
BASE_HEIGHT = 0.18
STEP_DEPTH = 1.42
STEP_RADIUS = 0.18
NUMBER_HEIGHT = 0.39
RELIEF = 0.022

# Clockwise outlines in the front elevation, in units of one numeral height.
DIGITS = {
    1: [(0.04, .75), (.35, 1), (.57, 1), (.57, .19), (.77, .19),
        (.77, 0), (.10, 0), (.10, .19), (.34, .19), (.34, .73), (.15, .59)],
    2: [(0, .83), (.17, 1), (.61, 1), (.79, .82), (.79, .61),
        (.25, .19), (.80, .19), (.80, 0), (0, 0), (0, .25),
        (.56, .70), (.56, .77), (.51, .82), (.27, .82), (.18, .72)],
    3: [(0, .86), (.14, 1), (.60, 1), (.79, .82), (.79, .62),
        (.67, .51), (.79, .39), (.79, .18), (.61, 0), (.14, 0),
        (0, .14), (.15, .28), (.23, .19), (.51, .19), (.57, .25),
        (.57, .37), (.50, .42), (.24, .42), (.24, .60), (.50, .60),
        (.57, .66), (.57, .76), (.51, .82), (.23, .82), (.15, .74)],
}


def block(center, size, radius, slot):
    bpy.ops.mesh.primitive_cube_add(size=1, location=center)
    obj = bpy.context.object
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bevel(obj, radius, 3)
    if slot == "cream":
        # Keep the foot planted and the number on a flat face, even on step 3.
        floor = -size[2] / 2
        for vertex in obj.data.vertices:
            above_floor = vertex.co.z - floor
            if above_floor <= radius + 1e-6:
                vertex.co.z = floor + above_floor * 0.20
        obj.data.update()
    obj.data.materials.append(palette_material())
    palette_uv(obj, slot)
    return obj


def number(rank, x, z):
    outline = DIGITS[rank]
    count = len(outline)
    center = (min(u for u, v in outline) + max(u for u, v in outline)) / 2
    vertices = [(x + (u - center) * NUMBER_HEIGHT, y, z + (v - .5) * NUMBER_HEIGHT)
                for y in (-STEP_DEPTH / 2 + .002, -STEP_DEPTH / 2 - RELIEF)
                for u, v in outline]
    faces = [tuple(range(count)), tuple(reversed(range(count, 2 * count)))]
    for i in range(count):
        j = (i + 1) % count
        faces.append((i, i + count, j + count, j))
    mesh = bpy.data.meshes.new(f"Number{rank}")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(mesh.name, mesh)
    bpy.context.collection.objects.link(obj)
    # The narrow relief shares corner normals across the cap and side faces.
    for face in mesh.polygons:
        face.use_smooth = True
    bpy.context.view_layer.objects.active = obj
    normals = obj.modifiers.new("Letter faces", "WEIGHTED_NORMAL")
    bpy.ops.object.modifier_apply(modifier=normals.name)
    mesh.materials.append(palette_material())
    palette_uv(obj, NAVY)
    return obj


def build(spec):
    width, height, depth = spec["size_m"]
    base = block((0, 0, BASE_HEIGHT / 2), (width, depth, BASE_HEIGHT), .064, NAVY)
    parts = [base]
    pitch = (width - .18) / 3
    for rank, x, top in [(2, -pitch, 1.07), (1, 0, height), (3, pitch, .76)]:
        bottom = BASE_HEIGHT - .012
        parts.append(block((x, 0, (top + bottom) / 2),
                           (pitch - .014, STEP_DEPTH, top - bottom), STEP_RADIUS, "cream"))
        parts.append(number(rank, x, (top + BASE_HEIGHT) / 2))
    # The static prop needs only one drawable and one ground-level pivot.
    bpy.ops.object.select_all(action="DESELECT")
    for obj in parts:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = base
    bpy.ops.object.join()
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    base.name = base.data.name = spec["name"]
    bake_light([base])


if __name__ == "__main__":
    spec_path, output = map(Path, sys.argv[sys.argv.index("--") + 1:])
    reset()
    build(json.loads(spec_path.read_text()))
    export_glb(output)
