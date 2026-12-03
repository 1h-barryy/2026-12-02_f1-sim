"""Two columns of stacked slicks. Place the next module 2 m along local +X."""
import json
import sys
from math import cos, sin, tau
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import bake_light, export_glb, palette_material, palette_uv, reset


PITCH = 1.0
DEPTH = 0.8
TIRE_HEIGHT = 0.4
SIDES = 16
# Keep adjacent closed shells distinct when the GLB is reimported.
CONTACT_CLEARANCE = 0.0002

# PR_TireStack_A profile in its source meters, cropped to two tires.
# Its coplanar paint bands add no curvature and share the wall's ink slot.
STACK_RADIUS = 0.35
STACK_TIRE_HEIGHT = 0.25
SHOULDER_RADIUS = 0.319
SHOULDER_HEIGHT = 0.023
BORE_RADIUS = 0.195
PROFILE = [(SHOULDER_RADIUS, 0.0)]
for tire in range(2):
    bottom = tire * STACK_TIRE_HEIGHT
    top = bottom + STACK_TIRE_HEIGHT
    PROFILE.extend(((STACK_RADIUS, bottom + SHOULDER_HEIGHT),
                    (STACK_RADIUS, top - SHOULDER_HEIGHT),
                    (SHOULDER_RADIUS, top)))
PROFILE.extend(((0.267, 2 * STACK_TIRE_HEIGHT),
                (BORE_RADIUS, 2 * STACK_TIRE_HEIGHT - 0.011)))


def build(name):
    vertices, faces = [], []
    half_width = (PITCH - CONTACT_CLEARANCE / 2) / 2
    circle = [(cos(tau * i / SIDES), sin(tau * i / SIDES)) for i in range(SIDES)]
    for center in (half_width, 2 * PITCH - half_width):
        start = len(vertices)
        for radius, height in PROFILE:
            for x, y in circle:
                vertices.append((center + half_width * radius / STACK_RADIUS * x,
                                 DEPTH * 0.5 * radius / STACK_RADIUS * y,
                                 TIRE_HEIGHT * height / STACK_TIRE_HEIGHT))
        for ring in range(len(PROFILE)):
            lower = start + ring * SIDES
            if ring + 1 < len(PROFILE):
                for side in range(SIDES):
                    neighbor = (side + 1) % SIDES
                    faces.append((lower + side, lower + neighbor,
                                  lower + neighbor + SIDES, lower + side + SIDES))

        # Only the concealed floor opening is simplified. The sidewalls,
        # top shoulder, bevel into the bore and visible bore lip have 16 sides.
        floor_sides = (0, 3, 5, 8, 11, 13)
        floor = len(vertices)
        for side in floor_sides:
            x, y = circle[side]
            vertices.append((center + half_width * BORE_RADIUS / STACK_RADIUS * x,
                             DEPTH * 0.5 * BORE_RADIUS / STACK_RADIUS * y, 0))
        lip = floor - SIDES
        for index, first in enumerate(floor_sides):
            following = (index + 1) % len(floor_sides)
            end = floor_sides[following] if following else SIDES
            for side in range(first, end):
                neighbor = (side + 1) % SIDES
                faces.append((lip + side, lip + neighbor, floor + index))
                faces.append((start + neighbor, start + side, floor + index))
            faces.append((lip + end % SIDES, floor + following, floor + index))
            faces.append((start + end % SIDES, floor + index, floor + following))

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
