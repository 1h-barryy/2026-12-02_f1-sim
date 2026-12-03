"""Start gantry with an ink portal and five approach-facing signal lenses."""
import json
from math import cos, pi, sin
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from car_parts import Surface
from common import bake_light, export_glb, reset


POST_X = 6.44
BEAM_RADIUS = .61
BEAM_HALF_WIDTH = .43
LENS_RADIUS = .35
LENS_SIDES = 10


def portal(frame, height):
    # Sweep a chamfered section continuously through both rounded shoulders.
    crown = height - BEAM_HALF_WIDTH
    shoulder = crown - BEAM_RADIUS
    path = [(-POST_X, .22, -1, 0)]
    for side in (-1, 1):
        for i in range(5):
            angle = pi * (1 - i / 8) if side < 0 else pi * (.5 - i / 8)
            nx, nz = cos(angle), sin(angle)
            path.append((side * (POST_X - BEAM_RADIUS) + BEAM_RADIUS * nx,
                         shoulder + BEAM_RADIUS * nz, nx, nz))
    path.append((POST_X, .22, 1, 0))
    section = [(-.36, -.40), (.36, -.40), (.43, -.33), (.43, .02),
               (.43, .26), (.43, .33), (.36, .40), (-.36, .40),
               (-.43, .33), (-.43, -.33)]
    rings = [[(x + nx * offset, y, z + nz * offset) for offset, y in section]
             for x, z, nx, nz in path]
    frame.loft(rings, lambda i, j: "cream" if j == 3 else "ink", ("ink", "ink"))


def fittings(frame, width, depth):
    for side in (-1, 1):
        center = side * POST_X
        half_width = width / 2 - POST_X
        outline = [(-1, -.78), (-.80, -1), (.80, -1), (1, -.78),
                   (1, .78), (.80, 1), (-.80, 1), (-1, .78)]
        frame.loft([[(center + u * half_width * scale, v * depth / 2 * scale, z)
                     for u, v in outline] for z, scale in [(0, 1), (.36, 1), (.45, .88)]],
                   "cream")
        frame.loft([[(side * (x + u), y, z + u) for u, y in
                     [(-.12, -.14), (.12, -.14), (.12, .14), (-.12, .14)]]
                    for x, z in [(6.14, 3.53), (4.40, 5.27)]], "ink")


def signal_bank(frame, z):
    # A cream rolled lip frames the recessed dark face and the five lenses.
    outline = []
    for corner, (sx, sz) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
        for step in range(4):
            a = (corner + step / 3) * pi / 2
            outline.append((sx * 2.15 + .25 * cos(a), sz * .29 + .25 * sin(a)))
    frame.loft([[(x * scale, y, z + h * scale) for x, h in outline]
                for y, scale in [(.32, .96), (.26, 1), (-.32, 1), (-.38, .95)]],
               "cream", ("cream", "ink"))


def lens(root, node):
    x, y, z = node["pivot"]
    glass = Surface()
    glass.loft([[(x + r * cos(2 * pi * i / LENS_SIDES), y + offset, z + r * sin(2 * pi * i / LENS_SIDES))
                 for i in range(LENS_SIDES)] for offset, r in
                [(.08, .30), (.035, LENS_RADIUS), (-.035, LENS_RADIUS), (-.08, .27)]],
               "ink")
    return glass.finish(root, node["name"], node["pivot"])


def build(spec):
    frame = Surface()
    width, height, depth = spec["size_m"]
    portal(frame, height)
    fittings(frame, width, depth)
    lights = spec["named_nodes"]
    signal_bank(frame, lights[0]["pivot"][2])
    root = frame.finish(None, spec["name"])
    bake_light([root, *(lens(root, node) for node in lights)])


if __name__ == "__main__":
    spec_path, output = map(Path, sys.argv[sys.argv.index("--") + 1:])
    reset()
    build(json.loads(spec_path.read_text()))
    export_glb(output)
