"""Hero car, version A: compact sidepod with a downwash shelf.

Everything except the sidepods comes from car_parts.py, so version M is a sidepod swap.
Sidepod rule (references/README.md): a small forward-facing inlet slot high on the
sidepod, about a quarter of its height, and an undercut of solid bodywork curving in
and down to the floor, never a hole.
"""
import math
import sys
from pathlib import Path

from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import car_parts as car  # noqa: E402

# Right sidepod sections: (y, inner x, outer x, shoulder z, top z, undercut foot x, foot z).
# The inner edge hides inside the chassis. The shelf stays high and flat, then drops
# toward the rear wheels; the undercut foot tucks in under the shoulder.
SIDEPOD = [
    (-0.46, 0.20, 0.64, 0.48, 0.600, 0.46, 0.24),
    (-0.32, 0.20, 0.73, 0.49, 0.620, 0.38, 0.12),
    (-0.02, 0.20, 0.75, 0.48, 0.615, 0.30, 0.095),
    (0.36, 0.20, 0.71, 0.43, 0.565, 0.27, 0.095),
    (0.76, 0.19, 0.60, 0.34, 0.475, 0.24, 0.095),
    (1.10, 0.16, 0.45, 0.25, 0.380, 0.22, 0.095),
    (1.40, 0.13, 0.30, 0.18, 0.260, 0.18, 0.095),
]
FRONT_Y, REAR_Y = SIDEPOD[0][0], SIDEPOD[-1][0]
ANGLES = [0, 15, 30, 45, 60, 75, 90, 120, 150, 180, 210, 240, 270, 285, 300, 315, 330, 345]
SHOULDER_N, UNDERCUT_N = 3.0, 1.3   # boxy shoulder; below 2 the undercut curve turns concave


def arc(cx, cz, rx, rz, t, n):
    c, s = math.cos(t), math.sin(t)
    return cx + rx*math.copysign(abs(c)**(2/n), c), cz + rz*math.copysign(abs(s)**(2/n), s)


def section(y, a):
    xi, xo, zs, zt, xf, zf = car.keyframes(SIDEPOD, y)
    xm = (xi+xo)/2
    t = math.radians(a)
    if a <= 90:        # outer shoulder up to the shelf top
        x, z = arc(xm, zs, xo-xm, zt-zs, t, SHOULDER_N)
    elif a <= 180:     # inner top corner, hidden in the chassis
        x, z = arc(xm, zs, xm-xi, zt-zs, t, 4)
    elif a <= 270:     # inner bottom, hidden
        x, z = arc(xf, zs, xf-xi, zs-zf, t, 4)
    else:              # undercut: from the floor foot out and up to the shoulder
        x, z = arc(xf, zs, xo-xf, zs-zf, t, UNDERCUT_N)
    return Vector((x, y, z))


SURFACE = car.Surface(section, lambda y: Vector(((car.keyframes(SIDEPOD, y)[0]+car.keyframes(SIDEPOD, y)[1])/2,
                                                y, car.keyframes(SIDEPOD, y)[2])))


def sidepods():
    """Right sidepod; car_parts mirrors it."""
    rings = SURFACE.rings(car.stations(FRONT_Y, REAR_Y, 12), ANGLES)
    # Two shrinking rings round the front lip instead of a flat fan.
    rings.insert(0, car.shrink(rings[0], 0.86, Vector((0, -0.025, 0))))
    rings.insert(0, car.shrink(rings[1], 0.55, Vector((0, -0.012, 0))))
    rings.append(car.shrink(rings[-1], 0.6, Vector((0, 0.04, -0.03))))

    def slot(i, j):
        return car.TRIM if ANGLES[j] >= 180 else car.BODY
    part = car.loft(rings, slot)
    # Inlet: a narrow dark mouth high on the sidepod front, about a quarter of its height.
    xi, xo, zs, zt, _, _ = car.keyframes(SIDEPOD, FRONT_Y)
    mouth = [car.superellipse((xi+xo)/2+0.07, zt-0.075, w, h, 3.4, range(0, 360, 30), at=y)
             for y, w, h in ((FRONT_Y-0.052, 0.13, 0.038), (FRONT_Y+0.04, 0.15, 0.048))]
    part.extend(car.loft(mouth, car.INK))
    return part


def sidepod_stripes():
    """Accent sweep along the shelf, drifting inboard toward the engine cover (M sheet top view)."""
    y0, y1 = -0.34, 1.16

    def band(y):
        t = (y-y0)/(y1-y0)
        center = 38 + 50*t
        half = 15 - 8*t
        if t < 0.08:
            half *= 0.4 + 0.6*t/0.08
        return center-half, center+half
    return SURFACE.overlay(car.stations(y0, y1, 14), band, car.ACCENT)


if __name__ == "__main__":
    car.build("CA_Car_A", sidepods, sidepod_stripes)
