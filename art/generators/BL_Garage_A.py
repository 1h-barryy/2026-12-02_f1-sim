"""Single-bay garage. The opening faces Blender -Y (glTF +Z)."""
import json
import sys
from math import cos, pi, radians, sin
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from car_parts import Surface, empty
from common import bake_light, export_glb, reset


def arch(y, half_width, base, crown, radius):
    # Trace both shoulders from the left foot to the right foot.
    outline = [(-half_width, y, base)]
    for side in (-1, 1):
        center = side * (half_width - radius)
        for step in range(9):
            angle = pi - (step / 8 + (side + 1) / 2) * pi / 2
            outline.append((center + radius*cos(angle), y, crown-radius+radius*sin(angle)))
    return outline + [(half_width, y, base)]


def shell(root, size):
    width, height, depth = size
    half, rear = width/2, depth/2
    front = -rear + 0.09  # Allow room for the sign ahead of the fascia.
    rings = [
        arch(rear, half-.08, .04, height-.08, 1.29),
        arch(rear-.08, half, 0, height, 1.37),
        arch(front+.48, half, 0, height, 1.37),
        arch(front+.09, half, 0, height, 1.37),
        arch(front, half-.09, .035, height-.09, 1.28),
        arch(front, half-.52, .10, height-1.02, .78),
        arch(front+.07, half-.59, .12, height-1.09, .71),
        arch(rear-.36, half-.59, .12, height-1.09, .71),
    ]

    def paint(section, edge):
        if section < 2:
            return "ink"
        if section >= 5 and edge == len(rings[0])-1:
            return "concrete"
        return "cream"

    part = Surface()
    part.loft(rings, paint, ("ink", "cream"))
    obj = part.finish(root, root.name+"_Shell")
    obj.data.set_sharp_from_angle(angle=radians(38))
    return obj


def plaque(root, pivot):
    def rim(y, half_width, half_height, radius):
        points = []
        for corner, (sx, sz) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
            for step in range(5):
                angle = (corner + step/4) * pi/2
                points.append((pivot[0]+sx*(half_width-radius)+radius*cos(angle),
                               pivot[1]+y, pivot[2]+sz*(half_height-radius)+radius*sin(angle)))
        return points

    part = Surface()
    part.loft([rim(.015, 1.07, .29, .16), rim(-.07, 1.07, .29, .16),
               rim(-.10, 1.04, .26, .13)], "silver_accent")
    obj = part.finish(root, root.name+"_Sign", pivot)
    obj.data.set_sharp_from_angle(angle=radians(35))
    return obj


if __name__ == "__main__":
    spec_path, output = map(Path, sys.argv[sys.argv.index("--")+1:])
    spec = json.loads(spec_path.read_text())
    reset()
    root = empty(spec["name"])
    bake_light([shell(root, spec["size_m"]), plaque(root, spec["named_nodes"][0]["pivot"])])
    export_glb(output)
