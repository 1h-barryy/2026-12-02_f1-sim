"""Four stacked pit slicks, in Blender meters with the origin on the floor."""
import json
from math import cos, sin, tau
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import bake_light, export_glb, palette_material, palette_uv, reset

TIRES = 4
TIRE_HEIGHT = 0.25
OUTER_RADIUS = 0.35
SHOULDER_RADIUS = 0.319
SHOULDER_HEIGHT = 0.023
BORE_RADIUS = 0.195
SEGMENTS = 16


def build_stack(name):
    # Revolve the visible envelope. The tires meet inside each recessed seam.
    # Each slot colors the band from this profile point to the next.
    profile = [(SHOULDER_RADIUS, 0, "ink")]
    for tire in range(TIRES):
        bottom = tire * TIRE_HEIGHT
        top = bottom + TIRE_HEIGHT
        profile.extend([
            (OUTER_RADIUS, bottom + SHOULDER_HEIGHT, "ink"),
            (OUTER_RADIUS, top - SHOULDER_HEIGHT, "ink"),
            (SHOULDER_RADIUS, top, "ink"),
        ])
    height = TIRES * TIRE_HEIGHT
    profile.extend([
        (0.279, height, "graphite"),
        (0.267, height, "ink"),
        (BORE_RADIUS, height - 0.011, "ink"),
        (BORE_RADIUS, 0, "ink"),
    ])

    circle = [(cos(tau * i / SEGMENTS), sin(tau * i / SEGMENTS)) for i in range(SEGMENTS)]
    vertices = [(r * x, r * y, z) for r, z, _ in profile for x, y in circle]
    faces = []
    for ring in range(len(profile)):
        start = ring * SEGMENTS
        above = ((ring + 1) % len(profile)) * SEGMENTS
        for i in range(SEGMENTS):
            j = (i + 1) % SEGMENTS
            faces.append((start + i, start + j, above + j, above + i))

    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    mesh.materials.append(palette_material())
    for ring, (_, _, slot) in enumerate(profile):
        band = mesh.polygons[ring * SEGMENTS:(ring + 1) * SEGMENTS]
        for face in band:
            face.use_smooth = True
        palette_uv(obj, slot, band)
    return obj


if __name__ == "__main__":
    spec, output = map(Path, sys.argv[sys.argv.index("--") + 1:])
    reset()
    obj = build_stack(json.loads(spec.read_text())["name"])
    bake_light([obj])
    export_glb(output)
