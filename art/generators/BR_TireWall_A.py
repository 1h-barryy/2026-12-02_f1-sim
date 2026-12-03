"""Two columns of stacked slicks. Place the next module 2 m along local +X."""
import json
import sys
from math import cos, pi, sin, tau
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import bake_light, export_glb, palette_material, palette_uv, reset


PITCH = 1.0
DEPTH = 0.8
TIRE_HEIGHT = 0.4
SIDES = 10

# A shared bore and a pinched waist describe two stacked tires in seven rings.
# Radius is relative to the footprint; height is in multiples of one tire.
PROFILE = (
    (0.49, 0.0),
    (1.00, 0.14),
    (0.99, 0.86),
    (0.86, 1.00),
    (1.00, 1.20),
    (0.96, 1.92),
    (0.49, 2.00),
)


def build(name):
    vertices, faces = [], []
    for column in range(2):
        center = (column + 0.5) * PITCH
        start = len(vertices)
        for radius, height in PROFILE:
            # The shoulders of used tires settle at slightly different heights.
            if column and 0 < height < 1.92:
                height += 0.025
            for side in range(SIDES):
                # A flat at each end gives neighboring stacks a contact patch.
                angle = tau * (side + 0.5) / SIDES
                scale = radius / cos(pi / SIDES)
                vertices.append((center + PITCH * 0.5 * scale * cos(angle),
                                 DEPTH * 0.5 * radius * sin(angle),
                                 TIRE_HEIGHT * height))
        for ring in range(len(PROFILE)):
            lower = start + ring * SIDES
            upper = start + (ring + 1) % len(PROFILE) * SIDES
            for side in range(SIDES):
                neighbor = (side + 1) % SIDES
                faces.append((lower + side, lower + neighbor,
                              upper + neighbor, upper + side))

    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    wall = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(wall)
    mesh.materials.append(palette_material())
    for face in mesh.polygons:
        face.use_smooth = True
    palette_uv(wall, "ink")
    return wall


if __name__ == "__main__":
    spec, output = map(Path, sys.argv[sys.argv.index("--") + 1:])
    reset()
    wall = build(json.loads(spec.read_text())["name"])
    bake_light([wall])
    export_glb(output)
