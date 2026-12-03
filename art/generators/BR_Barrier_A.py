"""Track straight barrier. Blender X runs from the start pivot to the next module."""
import json
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import bake_light, export_glb, palette_material, palette_uv, reset

LENGTH = 2.0
CREAM_END = 0.36
STATIONS = (0, CREAM_END, LENGTH - CREAM_END, LENGTH)
# Depth and height in meters. The sides taper into a gently crowned top.
PROFILE = ((-0.30, 0), (0.30, 0), (0.22, 0.78), (0.19, 0.87),
           (0.13, 0.90), (-0.13, 0.90), (-0.19, 0.87), (-0.22, 0.78))


def build(name):
    count = len(PROFILE)
    vertices = [(x, y, z) for x in STATIONS for y, z in PROFILE]
    faces = []
    for ring in range(len(STATIONS) - 1):
        for j in range(count):
            a = ring * count + j
            b = ring * count + (j + 1) % count
            faces.append((a, b, b + count, a + count))
    faces.append(tuple(reversed(range(count))))
    faces.append(tuple(range(len(vertices) - count, len(vertices))))

    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    mesh.materials.append(palette_material())
    for face in mesh.polygons:
        # Flat caps isolate the cross-section normals at module boundaries.
        face.use_smooth = face.index < 3 * count and face.index % count != 0
    palette_uv(obj, "cream")
    palette_uv(obj, "ink", mesh.polygons[count:2 * count])
    bake_light([obj])
    # A straight run has the same sky exposure along its full length.
    # Extend the interior bake to the cut ends so joins carry no dark band.
    colors = mesh.color_attributes["COLOR_0"].data
    for j in range(count):
        for ring in (0, 2, 3):
            colors[ring * count + j].color = colors[count + j].color


if __name__ == "__main__":
    spec, output = map(Path, sys.argv[sys.argv.index("--") + 1:])
    reset()
    build(json.loads(spec.read_text())["name"])
    export_glb(output)
