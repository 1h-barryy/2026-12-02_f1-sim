"""A continuous bent timing arch, with an inset cream rail and sector display."""
import json
import sys
from math import cos, pi, sin
from pathlib import Path


sys.path.insert(0, str(Path(__file__).resolve().parent))
from car_parts import Surface, empty
from common import bake_light, export_glb, reset

HALF_WIDTH = 6.0
HEIGHT = 5.0
BEND = 1.85
THICKNESS = 1.10
# Outside to inside across the chamfered section (inset, depth).
PROFILE = [
    (0, -.21), (.08, -.30), (.18, -.30), (THICKNESS-.08, -.30),
    (THICKNESS, -.22), (THICKNESS, .32), (THICKNESS-.08, .40),
    (.18, .40), (.08, .40), (0, .32),
]


def arch(root):
    rings = []
    for side in (-1, 1):
        foot = [(side*(HALF_WIDTH-inset), y, 0) for inset, y in PROFILE]
        bend = []
        for step in range(7):
            angle = step*pi/12
            bend.append([
                (side*(HALF_WIDTH-BEND+(BEND-inset)*cos(angle)), y,
                 HEIGHT-BEND+(BEND-inset)*sin(angle)) for inset, y in PROFILE
            ])
        leg = [foot, *bend]
        rings.extend(leg if side == -1 else reversed(leg))
    surface = Surface()
    surface.loft(rings, lambda i, j: "cream" if j in (0, 1, 7, 8, 9) else "ink",
                 caps=("ink", "ink"))
    return surface.finish(root, root.name+"_Arch")


def faceplate(root, suffix, outline, pivot, depth, color):
    x, y, z = pivot
    surface = Surface()
    surface.loft([[(x+u, y+offset, z+v) for u, v in outline]
                  for offset in (-depth/2, depth/2)], color)
    obj = surface.finish(root, root.name+"_"+suffix, pivot)
    for face in obj.data.polygons:
        face.use_smooth = False
    return obj


# Original square-cut timing numerals. Coordinates are local to each display position.
DIGITS = [
    [(-.19,.17),(-.02,.34),(.10,.34),(.10,-.19),(.20,-.19),(.20,-.34),
     (-.18,-.34),(-.18,-.19),(-.06,-.19),(-.06,.12),(-.13,.05)],
    [(-.23,.25),(-.14,.34),(.14,.34),(.23,.25),(.23,.04),(.15,-.05),
     (-.08,-.16),(-.08,-.19),(.23,-.19),(.23,-.34),(-.23,-.34),(-.23,-.12),
     (-.15,-.03),(.07,.09),(.07,.18),(-.07,.18),(-.09,.13),(-.23,.13)],
    [(-.23,.34),(.14,.34),(.23,.25),(.23,.06),(.16,0),(.23,-.07),
     (.23,-.25),(.14,-.34),(-.23,-.34),(-.23,-.18),(.05,-.18),(.07,-.15),
     (.07,-.08),(-.12,-.08),(-.12,.07),(.07,.07),(.07,.16),(.05,.18),(-.23,.18)],
]


if __name__ == "__main__":
    spec_path, output = map(Path, sys.argv[sys.argv.index("--")+1:])
    spec = json.loads(spec_path.read_text())
    reset()
    root = empty(spec["name"])
    parts = [arch(root)]
    pivots = {node["name"]: node["pivot"] for node in spec["named_nodes"]}
    panel = [(-1.34,-.32),(-1.22,-.46),(1.22,-.46),(1.34,-.32),
             (1.34,.32),(1.22,.46),(-1.22,.46),(-1.34,.32)]
    parts.append(faceplate(root, "Sign", panel, pivots[root.name+"_Sign"], .09, "cream"))
    for number, outline in enumerate(DIGITS, 1):
        suffix = f"Num{number}"
        parts.append(faceplate(root, suffix, outline, pivots[root.name+"_"+suffix], .04, "ink"))
    bake_light(parts)
    export_glb(output)
