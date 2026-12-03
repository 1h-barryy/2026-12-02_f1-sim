"""Compact A sidepod on the shared chassis."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy

from car_parts import ACCENT, BODY, INK, TRIM, assemble, growth_parts
from common import bake_light, export_glb, reset


def sidepod(part, side):
    # A rolled horizontal mouth with a blind back wall. The lower outer wall
    # pulls inward under the lip, then fills out along the downwash shelf.
    outline = [(0,.61),(.04,.85),(.22,.98),(.49,1),(.72,.982),(.91,.89),
               (.997,.75),(1,.65),(.94,.55),(.77,.46),(.64,.31),(.58,.15),
               (.52,.05),(.34,0),(.10,.11),(.02,.29)]
    # Y, inner edge, outer edge, belly, crown
    stations = [
        (-.32,.335,.571,.471,.532),(-.407,.328,.58,.468,.536),
        (-.419,.304,.607,.453,.551),(-.389,.282,.634,.425,.567),
        (-.30,.206,.667,.236,.584),(-.15,.167,.701,.145,.611),
        (.10,.15,.725,.121,.638),(.36,.144,.718,.127,.646),
        (.62,.141,.681,.135,.621),(.89,.137,.605,.142,.559),
        (1.16,.14,.492,.146,.476),(1.4,.138,.361,.16,.408),
        (1.60,.121,.274,.177,.369),(1.76,.116,.231,.205,.343)]
    # At the shoulder the red wedge starts as a hairline and sweeps
    # inboard as the body tapers. These are shared edges, not decals.
    widths = [0.01]*6 + [.012,.10,.22,.31,.32,.24,.12,.04]
    rings = []
    for (y,lo,hi,base,crown), width in zip(stations,widths):
        profile = list(outline)
        profile[4] = (.89-width,.90+width*.22)
        rings.append([(side*(lo+(hi-lo)*u),y,base+(crown-base)*v) for u,v in profile])
    def paint(i,j):
        if i < 1:
            return INK
        if i>=6 and j==4:
            return ACCENT
        return TRIM if 8<=j<=14 and i>=3 else BODY
    part.loft(rings,paint,(INK,TRIM))


if __name__ == "__main__":
    spec, output = map(Path,sys.argv[sys.argv.index("--")+1:])
    reset()
    root = assemble(json.loads(spec.read_text())["name"],sidepod)
    growth_parts(root)
    bake_light([o for o in bpy.context.scene.objects if o.type=="MESH"])
    export_glb(output, extras=True)
