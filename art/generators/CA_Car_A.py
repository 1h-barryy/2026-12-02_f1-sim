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
        (-.81,.291,.530,.483,.569),(-.92,.278,.537,.478,.572),
        (-.942,.257,.553,.459,.593),(-.914,.235,.566,.434,.609),
        (-.84,.19,.594,.242,.634),(-.71,.193,.626,.154,.662),
        (-.49,.204,.674,.108,.699),(-.26,.226,.746,.105,.738),
        (-.02,.232,.795,.104,.764),(.20,.235,.805,.108,.773),
        (.42,.194,.789,.112,.767),(.62,.164,.746,.119,.743),
        (.83,.103,.66,.13,.692),(1.03,.107,.563,.14,.613),
        (1.23,.112,.462,.15,.537),(1.44,.115,.345,.163,.457),
        (1.62,.115,.257,.179,.396),(1.78,.11,.195,.204,.353)]
    widths = [.01]*8 + [.012,.05,.13,.23,.32,.32,.28,.19,.10,.04]
    rings = []
    for (y,lo,hi,base,crown), width in zip(stations,widths, strict=True):
        profile = list(outline)
        profile[4] = (.89-width,.90+width*.22)
        # The shoulder rolls out above a concave waist. The rearward-growing
        # belly gradually closes the undercut before the rear upright.
        # Sweep the mouth back towards its outer corner. The upper lip
        # overhangs the waist while the lower flank flares towards the floor.
        front_sweep = max(0, min(1, (.10-y)/.7))
        shelf = max(0, 1-abs(y-.05)/1.02)
        profile[8] = (.88-.11*shelf, .58+.085*shelf)
        profile[9] = (.78-.23*shelf, .48+.12*shelf)
        recovery = min(1, max(0,(y+.64)/1.7))
        profile[10] = (.75-.27*shelf, .28+.26*recovery)
        profile[11] = (.71-.09*shelf, .09+.34*recovery)
        profile[12] = (.69,.055)
        rings.append([(side*(lo+(hi-lo)*u),y+.17*u*front_sweep,
                       base+(crown-base)*v) for u,v in profile])
    def paint(i,j):
        if i < 1:
            return INK
        if i>=8 and j==4:
            return ACCENT
        return TRIM if 10<=j<=13 and i>=3 else BODY
    part.loft(rings,paint,(INK,TRIM))


if __name__ == "__main__":
    spec, output = map(Path,sys.argv[sys.argv.index("--")+1:])
    reset()
    root = assemble(json.loads(spec.read_text())["name"],sidepod)
    growth_parts(root)
    bake_light([o for o in bpy.context.scene.objects if o.type=="MESH"])
    export_glb(output, extras=True)
