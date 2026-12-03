"""Shared hero car parts. A variant script supplies only its sidepods (see CA_Car_A.py).

Blender meters: X across (+X = car's right), Y along (nose at -Y), Z up. Origin is
bottom-center of the bounds: tires touch z = 0, front wing tip at y = -2.5 and rear
wing endplates end at y = +2.5.
"""
import json
import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import bake_light, export_glb, palette_material, palette_uv, reset  # noqa: E402

# Palette roles. Livery faces map into row 0 of the livery block only.
BODY, ACCENT, TRIM, WING = (f"livery0_{r}" for r in ("body", "accent", "trim", "wing"))
INK, GRAPHITE, LIGHT = "ink", "graphite", "red"

# Wheels: about 13% larger than a real 18 inch F1 wheel (0.72 m).
WHEEL_R = 0.41
FRONT_AXLE_Y, REAR_AXLE_Y = -1.25, 1.85
FRONT_TIRE_W, REAR_TIRE_W = 0.34, 0.42
TRACK_HALF = 1.0                       # outer tire wall
FRONT_X = TRACK_HALF - FRONT_TIRE_W/2
REAR_X = TRACK_HALF - REAR_TIRE_W/2
KINGPIN_INSET = 0.05                   # steering axis sits just inboard of the wheel center
WHEEL_SEGMENTS = 20

NOSE_Y, TAIL_Y = -2.5, 2.5
TOP_Z = 1.0                            # camera T-bar on the roll hoop

# Rear wing and DRS flap (closed). The hinge runs along X near the flap trailing edge.
RW_HALF = 0.52
FLAP_LE = Vector((0, 2.325, 0.80))
FLAP_TE = Vector((0, 2.47, 0.955))
FLAP_HINGE = Vector((0, 2.448, 0.932))     # 85% along the chord, near the trailing edge
DRS_OPEN_DEG = -28.0                   # about +X: the leading edge rises, the slot opens

RAIN_LIGHT = Vector((0, 2.335, 0.30))
NUMBER = "60"                          # placeholder race number; Barry picks the real one


# ---------------------------------------------------------------- mesh building

class Part:
    """Vertices, faces and one palette slot per face, for one Blender object.
    Flat faces (plates, boxes) get area-weighted normals; curved lofts stay plain smooth."""

    def __init__(self):
        self.verts, self.faces, self.slots, self.flat = [], [], [], []

    def add(self, verts, faces, slots, flat=False):
        base = len(self.verts)
        self.verts.extend(Vector(v) for v in verts)
        for i, face in enumerate(faces):
            self.faces.append([base+k for k in face])
            self.slots.append(slots[i] if isinstance(slots, list) else slots)
            self.flat.append(flat[i] if isinstance(flat, list) else flat)

    def extend(self, other):
        self.add(other.verts, other.faces, other.slots, other.flat)

    def tris(self):
        return sum(len(f)-2 for f in self.faces)


def loft(rings, slot, cap_start=True, cap_end=True, cap_slot=None):
    """Join equal-length closed rings with quads and fan caps. slot(i, j) or a name."""
    part, n = Part(), len(rings[0])
    verts = [v for ring in rings for v in ring]
    faces, slots = [], []
    for i in range(len(rings)-1):
        for j in range(n):
            k = (j+1) % n
            faces.append([i*n+j, i*n+k, (i+1)*n+k, (i+1)*n+j])
            slots.append(slot(i, j) if callable(slot) else slot)
    for index, enabled in ((0, cap_start), (len(rings)-1, cap_end)):
        if not enabled:
            continue
        ring = rings[index]
        verts.append(sum(ring, Vector())/n)
        center = len(verts)-1
        for j in range(n):
            faces.append([center, index*n+j, index*n+(j+1) % n])
            slots.append(cap_slot or (slot(min(index, len(rings)-2), j) if callable(slot) else slot))
    part.add(verts, faces, slots)
    return part


def shrink(ring, factor, shift=Vector()):
    center = sum(ring, Vector())/len(ring)
    return [center + (p-center)*factor + shift for p in ring]


def superellipse(cx, cz, half_w, half_h, n, angles, axis="y", at=0.0):
    """Ring in a plane normal to `axis`; angle 0 is +X (or +Y for axis x)."""
    ring = []
    for a in angles:
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        u = cx + half_w*math.copysign(abs(c)**(2/n), c)
        v = cz + half_h*math.copysign(abs(s)**(2/n), s)
        ring.append(Vector((u, at, v)) if axis == "y" else Vector((at, u, v)))
    return ring


def box(center, size, slot):
    cx, cy, cz = center
    sx, sy, sz = (s/2 for s in size)
    verts = [(cx+x*sx, cy+y*sy, cz+z*sz) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
    faces = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]
    part = Part()
    part.add(verts, faces, slot, flat=True)
    return part


def beam(a, b, width, height, slot, up=Vector((0, 0, 1))):
    """Thin box from a to b; a cheap suspension arm or stalk."""
    a, b = Vector(a), Vector(b)
    axis = (b-a).normalized()
    side = axis.cross(up).normalized()*width/2
    top = side.cross(axis).normalized()*height/2
    verts = [p+sx*side+sz*top for p in (a, b) for sx in (-1, 1) for sz in (-1, 1)]
    faces = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]
    part = Part()
    part.add(verts, faces, slot, flat=True)
    return part


def tube(path, radius, sides, slot, closed=False):
    """Round tube along a polyline; closed paths need no caps."""
    path = [Vector(p) for p in path]
    count = len(path)
    rings = []
    reference = Vector((0, 0, 1))
    for i, p in enumerate(path):
        if closed:
            tangent = (path[(i+1) % count]-path[i-1]).normalized()
        else:
            tangent = (path[min(i+1, count-1)]-path[max(i-1, 0)]).normalized()
        side = tangent.cross(reference)
        if side.length < 1e-4:
            side = tangent.cross(Vector((1, 0, 0)))
        side.normalize()
        up = side.cross(tangent).normalized()
        rings.append([p + radius*(math.cos(t)*side + math.sin(t)*up)
                      for t in (2*math.pi*k/sides for k in range(sides))])
    if closed:
        rings.append(rings[0])
        part = loft(rings, slot, False, False)
        # Weld the duplicated seam ring back onto the first one.
        seam = len(rings[0])*(len(rings)-1)
        part.faces = [[v-seam if v >= seam else v for v in f] for f in part.faces]
        part.verts = part.verts[:seam]
        return part
    return loft(rings, slot)


def lathe(profile, center, outward, slot, segments=WHEEL_SEGMENTS):
    """Revolve (radius, offset) points about the X axis; offset grows toward `outward`.
    A zero radius closes the end with a fan. Ring vertex 0 points straight down."""
    part = Part()
    verts, faces, slots = [], [], []
    center = Vector(center)
    index = []
    for r, off in profile:
        x = center.x + outward*off
        if r == 0:
            verts.append(Vector((x, center.y, center.z)))
            index.append([len(verts)-1])
            continue
        row = []
        for k in range(segments):
            t = 2*math.pi*k/segments
            verts.append(Vector((x, center.y + r*math.sin(t), center.z - r*math.cos(t))))
            row.append(len(verts)-1)
        index.append(row)
    for i in range(len(profile)-1):
        a, b = index[i], index[i+1]
        name = slot(i) if callable(slot) else slot
        for k in range(segments):
            m = (k+1) % segments
            if len(a) == 1:
                faces.append([a[0], b[k], b[m]])
            elif len(b) == 1:
                faces.append([a[k], b[0], a[m]])
            else:
                faces.append([a[k], b[k], b[m], a[m]])
            slots.append(name)
    part.add(verts, faces, slots)
    return part


def mirror_x(part):
    mirrored = Part()
    mirrored.add([Vector((-v.x, v.y, v.z)) for v in part.verts],
                 [list(reversed(f)) for f in part.faces], part.slots, part.flat)
    return mirrored


def make_object(name, part, pivot=(0, 0, 0), parent=None):
    """Mesh object with its origin at `pivot`, faces mapped into their palette cells."""
    pivot = Vector(pivot)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([v-pivot for v in part.verts], [], part.faces)
    names = sorted(set(part.slots))
    ids = mesh.attributes.new("slot_id", "INT", "FACE")
    ids.data.foreach_set("value", [names.index(s) for s in part.slots])
    mesh.validate()
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = pivot
    obj.data.materials.append(palette_material())
    ids = [a.value for a in mesh.attributes["slot_id"].data]
    for i, slot in enumerate(names):
        palette_uv(obj, slot, [p for p in mesh.polygons if ids[p.index] == i])
    mesh.attributes.remove(mesh.attributes["slot_id"])
    for p in mesh.polygons:
        p.use_smooth = True
    flat = {v for face, is_flat in zip(part.faces, part.flat) if is_flat for v in face}
    if flat:
        group = obj.vertex_groups.new(name="flat")
        group.add(sorted(flat), 1.0, "REPLACE")
        bpy.context.view_layer.objects.active = obj
        mod = obj.modifiers.new("Broad faces", "WEIGHTED_NORMAL")
        mod.weight = 50
        mod.vertex_group = "flat"
        bpy.ops.object.modifier_apply(modifier=mod.name)
        obj.vertex_groups.remove(obj.vertex_groups["flat"])
    if parent:
        attach(obj, parent)
    return obj


def empty(name, pivot, parent):
    obj = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = Vector(pivot)
    attach(obj, parent)
    return obj


def attach(obj, parent):
    bpy.context.view_layer.update()
    world = obj.matrix_world.copy()
    obj.parent = parent
    obj.matrix_world = world


# ---------------------------------------------------------------- body surfaces

def keyframes(table, y):
    """Smooth (Catmull-Rom) interpolation of section parameters along Y."""
    ys = [row[0] for row in table]
    y = min(max(y, ys[0]), ys[-1])
    i = max(0, min(len(ys)-2, next(k for k in range(len(ys)-1) if y <= ys[k+1])))
    t = (y-ys[i])/(ys[i+1]-ys[i])
    p0, p1, p2, p3 = (table[max(0, min(len(table)-1, k))][1:] for k in (i-1, i, i+1, i+2))
    return [0.5*((2*b) + (-a+c)*t + (2*a-5*b+4*c-d)*t*t + (-a+3*b-3*c+d)*t**3)
            for a, b, c, d in zip(p0, p1, p2, p3)]


class Surface:
    """A lofted body described as point(y, angle). Overlays and decals sample it too."""

    def __init__(self, section, center):
        self.section, self.center = section, center

    def point(self, y, angle):
        return self.section(y, angle)

    def normal(self, y, angle):
        p = self.point(y, angle)
        du = self.point(y, angle+0.5)-self.point(y, angle-0.5)
        dv = self.point(y+0.005, angle)-self.point(y-0.005, angle)
        n = du.cross(dv).normalized()
        return n if n.dot(p-self.center(y)) > 0 else -n

    def rings(self, ys, angles):
        return [[self.point(y, a) for a in angles] for y in ys]

    def overlay(self, ys, band, slot, lift=0.006, sink=0.006, across=3):
        """A thin closed slab lying on the surface: a stripe or an opening.
        band(y) gives the (start, end) angles covered at that station."""
        rows = []
        for y in ys:
            a0, a1 = band(y)
            angles = [a0+(a1-a0)*k/(across-1) for k in range(across)]
            rows.append([(self.point(y, a), self.normal(y, a)) for a in angles])
        outer = [[p+n*lift for p, n in row] for row in rows]
        inner = [[p-n*sink for p, n in row] for row in rows]
        # Each station becomes one closed ring: outer edge forward, inner edge back.
        rings = [o + list(reversed(i)) for o, i in zip(outer, inner)]
        return loft(rings, slot)


def chassis_section(table, angles_unused=None):
    def section(y, a):
        w, zb, zt = keyframes(table, y)
        zm = zb + 0.42*(zt-zb)
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        if s >= 0:
            n = 2.6
            x = w*math.copysign(abs(c)**(2/n), c)
            z = zm + (zt-zm)*abs(s)**(2/n)
        else:
            n = 3.6
            x = w*math.copysign(abs(c)**(2/n), c)
            z = zm - (zm-zb)*abs(s)**(2/n)
        return Vector((x, y, z))
    return section


def stations(y0, y1, count, ease=1.0):
    return [y0 + (y1-y0)*((k/(count-1))**ease) for k in range(count)]


# Monocoque, nose and engine cover: (y, half width, bottom z, top z).
CHASSIS = [
    (-2.36, 0.060, 0.090, 0.200),
    (-2.25, 0.092, 0.085, 0.255),
    (-2.00, 0.118, 0.105, 0.330),
    (-1.70, 0.130, 0.140, 0.400),
    (-1.35, 0.160, 0.170, 0.475),
    (-1.00, 0.205, 0.160, 0.545),
    (-0.72, 0.255, 0.110, 0.600),
    (-0.40, 0.285, 0.100, 0.630),
    (-0.05, 0.290, 0.100, 0.650),
    (0.35, 0.265, 0.100, 0.630),
    (0.80, 0.225, 0.110, 0.560),
    (1.25, 0.170, 0.140, 0.480),
    (1.70, 0.130, 0.190, 0.420),
    (2.10, 0.095, 0.220, 0.385),
    (2.31, 0.075, 0.235, 0.355),
]
CHASSIS_ANGLES = [0, 20, 40, 58, 72, 81, 90, 99, 108, 122, 140, 160,
                  180, 200, 222, 246, 270, 294, 318, 340]
CHASSIS_SURFACE = Surface(chassis_section(CHASSIS),
                          lambda y: Vector((0, y, sum(keyframes(CHASSIS, y)[1:])/2)))


def chassis():
    ys = stations(CHASSIS[0][0], CHASSIS[-1][0], 24)
    rings = CHASSIS_SURFACE.rings(ys, CHASSIS_ANGLES)
    rings.insert(0, shrink(rings[0], 0.6, Vector((0, -0.012, 0))))
    rings.append(shrink(rings[-1], 0.75, Vector((0, 0.01, 0))))

    def slot(i, j):
        mid = (CHASSIS_ANGLES[j] + (CHASSIS_ANGLES[(j+1) % 20] or 360))/2
        return TRIM if 180 < mid < 360 else BODY
    return loft(rings, slot)


def airbox():
    """Roll hoop intake behind the cockpit, with its dark mouth and the camera T-bar."""
    table = [(-0.10, 0.105, 0.52, 0.80), (0.02, 0.135, 0.52, 0.905), (0.30, 0.13, 0.52, 0.87),
             (0.62, 0.10, 0.50, 0.75), (0.95, 0.06, 0.46, 0.58)]
    surface = Surface(chassis_section(table), lambda y: Vector((0, y, 0.68)))
    rings = surface.rings(stations(-0.10, 0.95, 8), CHASSIS_ANGLES)
    rings.insert(0, shrink(rings[0], 0.8, Vector((0, -0.02, 0))))
    part = loft(rings, BODY)
    angles = range(0, 360, 30)
    mouth = [superellipse(0, 0.73, w, h, 3.2, angles, at=y)
             for y, w, h in ((-0.135, 0.062, 0.042), (-0.06, 0.075, 0.052))]
    part.extend(loft(mouth, INK))
    part.extend(box((0, 0.12, 0.935), (0.03, 0.05, 0.07), GRAPHITE))
    bar = [superellipse(0, 0.982, 0.02, 0.018, 3, range(0, 360, 45), axis="x", at=x)
           for x in (-0.11, -0.10, 0.10, 0.11)]
    bar = [[Vector((p.x, p.y+0.11, p.z)) for p in ring] for ring in bar]
    bar[0] = shrink(bar[0], 0.6)
    bar[-1] = shrink(bar[-1], 0.6)
    part.extend(loft(bar, ACCENT))
    return part, surface


def cockpit():
    """Dark cockpit opening laid on the chassis top, plus a headrest pad."""
    y0, y1 = -0.60, -0.02

    def band(y):
        t = (y-(y0+y1)/2)/((y1-y0)/2)
        half = 8 + 36*math.sqrt(max(0.0, 1-t*t))
        return 90-half, 90+half
    part = CHASSIS_SURFACE.overlay(stations(y0, y1, 9), band, INK, lift=0.012, across=5)
    return part


def floor():
    """Flat floor with an upturned edge, running back into the diffuser."""
    table = [(-0.78, 0.30, 0.050), (-0.55, 0.62, 0.045), (-0.25, 0.80, 0.040),
             (0.35, 0.80, 0.040), (0.85, 0.70, 0.040), (1.25, 0.55, 0.045), (1.70, 0.50, 0.090),
             (2.10, 0.48, 0.180), (2.28, 0.46, 0.230)]
    rings = []
    for y in stations(table[0][0], table[-1][0], 11):
        w, zb = keyframes(table, y)
        t = 0.035
        profile = [(w, zb+t+0.03), (w-0.025, zb+t+0.015), (w-0.06, zb+t), (0, zb+t+0.01),
                   (-(w-0.06), zb+t), (-(w-0.025), zb+t+0.015), (-w, zb+t+0.03),
                   (-w+0.005, zb+0.01), (-(w-0.05), zb), (0, zb), (w-0.05, zb), (w-0.005, zb+0.01)]
        rings.append([Vector((x, y, z)) for x, z in profile])
    part = loft(rings, INK)
    for x in (-0.28, 0.0, 0.28):     # diffuser strakes
        part.extend(beam((x, 1.75, 0.07), (x, 2.26, 0.20), 0.016, 0.09, GRAPHITE))
    return part


def wing_element(span, station, slot, sections=13, points=6, thickness=0.11):
    """Airfoil lofted across X. station(u) -> (y_le, chord, z, pitch_deg), u = |x|/span."""
    rings = []
    for k in range(sections):
        x = -span + 2*span*k/(sections-1)
        y_le, chord, z, pitch = station(abs(x)/span)
        p = math.radians(pitch)
        ring = []
        for m in range(points):
            t = 2*math.pi*m/points
            along = (1-math.cos(t))/2                       # 0 leading edge .. 1 trailing
            thick = thickness*chord*math.sin(t)*(1-0.6*along)
            ring.append(Vector((x, y_le + along*chord*math.cos(p) - thick*math.sin(p),
                                z + along*chord*math.sin(p) + thick*math.cos(p))))
        rings.append(ring)
    rings[0] = shrink(rings[0], 0.9, Vector((0.004, 0, 0)))
    rings[-1] = shrink(rings[-1], 0.9, Vector((-0.004, 0, 0)))
    return loft(rings, slot)


def endplate(x, outline, thickness, slot):
    """A rounded plate in the YZ plane at x, from a closed outline of (y, z) points."""
    rings = []
    for f, dx in ((0.92, -thickness/2), (1.0, -thickness/4), (1.0, thickness/4), (0.92, thickness/2)):
        cy = sum(p[0] for p in outline)/len(outline)
        cz = sum(p[1] for p in outline)/len(outline)
        rings.append([Vector((x+dx, cy+(py-cy)*f, cz+(pz-cz)*f)) for py, pz in outline])
    part = loft(rings, slot)
    part.flat = [True]*len(part.faces)
    return part


def rounded_outline(y0, y1, z0, z1, top_rise=0.0, r=0.03, per_corner=3):
    """Rectangle-ish outline with rounded corners; the top edge rises by top_rise toward +Y."""
    pts = []
    corners = [(y1-r, z0+r, -90), (y1-r, z1+top_rise-r, 0), (y0+r, z1-r, 90), (y0+r, z0+r, 180)]
    for cy, cz, start in corners:
        for k in range(per_corner):
            t = math.radians(start + 90*k/(per_corner-1))
            pts.append((cy + r*math.cos(t), cz + r*math.sin(t)))
    return pts


def front_wing():
    span = 0.94
    part = wing_element(span, lambda u: (-2.485+0.02*u, 0.23, 0.060+0.02*u*u, 4), WING)
    part.extend(wing_element(span, lambda u: (-2.33+0.03*u, 0.15, 0.105+0.07*u*u, 16+16*u), TRIM))
    part.extend(wing_element(span, lambda u: (-2.235+0.04*u, 0.12, 0.155+0.11*u*u, 30+18*u), WING))
    for side in (-1, 1):
        # The leading edge sits exactly on the nose bound (y = -2.5).
        outline = rounded_outline(NOSE_Y, -2.10, 0.035, 0.29, top_rise=0.05, r=0.045)
        part.extend(endplate(side*0.95, outline, 0.042, WING))
    return part


def rear_wing():
    """Endplates, main plane, beam wing and support pillar with the DRS actuator pod.
    The flap itself is a separate node (drs_flap)."""
    part = Part()
    for side in (-1, 1):
        # Kept below the flap so the DRS state reads from the side, as on the sheet.
        outline = rounded_outline(2.03, TAIL_Y, 0.50, 0.80, top_rise=0.04, r=0.05)
        part.extend(endplate(side*RW_HALF, outline, 0.028, WING))
    part.extend(wing_element(RW_HALF-0.006, lambda u: (2.14, 0.235, 0.735, 9), WING, sections=9,
                                   thickness=0.16))
    part.extend(wing_element(RW_HALF-0.006, lambda u: (2.20, 0.13, 0.44, 14), GRAPHITE, sections=7))
    # Swan-neck pillar from the crash structure up to the main plane.
    part.extend(beam((0, 2.12, 0.33), (0, 2.21, 0.75), 0.035, 0.07, GRAPHITE))
    # Actuator pod on the pillar top, clear of the flap in both end stops.
    pod = [superellipse(0, 0.795, w, h, 2.6, range(0, 360, 45), at=y)
           for y, w, h in ((2.155, 0.012, 0.012), (2.18, 0.022, 0.028), (2.25, 0.022, 0.030),
                           (2.275, 0.012, 0.014))]
    part.extend(loft(pod, GRAPHITE))
    return part


def drs_flap():
    """Upper rear flap, built closed. Its node pivot is FLAP_HINGE."""
    chord_vec = FLAP_TE-FLAP_LE
    pitch = math.degrees(math.atan2(chord_vec.z, chord_vec.y))
    chord = chord_vec.length
    return wing_element(RW_HALF-0.006, lambda u: (FLAP_LE.y, chord, FLAP_LE.z, pitch), ACCENT, thickness=0.16,
                        sections=9)


def wheel(center, width, outward):
    """Tire, accent rim ring and dark hub in one closed lathe; vertex 0 rings touch z = 0."""
    r, h = WHEEL_R, width/2
    rim = 0.27
    profile = [(0, 0.10*h), (0.08, 0.16*h), (rim-0.02, 0.62*h), (rim, 0.80*h),
               (rim+0.025, 0.90*h), (r-0.075, 1.00*h), (r-0.02, 0.88*h), (r, 0.55*h),
               (r, -0.55*h), (r-0.02, -0.88*h), (r-0.075, -1.00*h), (rim+0.02, -0.90*h),
               (0, -0.62*h)]

    def slot(i):
        if i == 3:
            return ACCENT              # rim ring
        return GRAPHITE if i < 3 or i >= 11 else INK
    return lathe(profile, center, outward, slot)


def suspension():
    part = Part()
    for side in (-1, 1):
        for axle_y, xw, inner_x, spread, z_up, z_low in (
                (FRONT_AXLE_Y, FRONT_X, 0.14, 0.17, 0.43, 0.25),
                (REAR_AXLE_Y, REAR_X, 0.10, 0.16, 0.42, 0.27)):
            hub_x = side*(xw - 0.14)
            for z_in, dz in ((z_up, 0.085), (z_low, -0.085)):
                tip = Vector((hub_x, axle_y, WHEEL_R+dz))
                for dy in (-spread, spread):
                    part.extend(beam((side*inner_x, axle_y+dy, z_in), tip+Vector((0, dy*0.04, 0)),
                                     0.018, 0.012, GRAPHITE))
            part.extend(beam((side*(inner_x+0.02), axle_y+0.02, z_up+0.06),
                             (hub_x-side*0.03, axle_y+0.02, WHEEL_R-0.07), 0.016, 0.016, GRAPHITE))
    return part


def halo():
    """Titanium hoop around the cockpit plus its center pillar."""
    path = []
    for k in range(18):
        t = 2*math.pi*k/18
        # Teardrop in plan: narrow at the front pillar, widest around the helmet.
        x, y = 0.27*math.sin(t)*(0.55 + 0.45*(1-math.cos(t))/2), -0.30 - 0.30*math.cos(t)
        # The rear of the hoop dips into the bodywork under the airbox.
        drop = 0.30*min(1.0, max(0.0, (y+0.08)/0.08))
        path.append((x, y, 0.80 - drop))
    part = tube(path, 0.022, 6, GRAPHITE, closed=True)
    part.extend(tube([(0, -0.595, 0.80), (0, -0.64, 0.72), (0, -0.66, 0.60)], 0.022, 6, GRAPHITE))
    return part


def mirrors():
    part = Part()
    for side in (-1, 1):
        part.extend(beam((side*0.27, -0.50, 0.57), (side*0.43, -0.47, 0.665), 0.02, 0.012, GRAPHITE))
        rings = [superellipse(side*0.455, 0.68, w, h, 3, range(0, 360, 45), at=y)
                 for y, w, h in ((-0.51, 0.045, 0.022), (-0.49, 0.06, 0.03), (-0.44, 0.055, 0.026))]
        part.extend(loft(rings, BODY))
    return part


def rain_light():
    """Rear rain light, built around its own center (the node pivot)."""
    rings = [superellipse(0, RAIN_LIGHT.z, w, h, 4, range(0, 360, 45), at=RAIN_LIGHT.y+y)
             for y, w, h in ((-0.03, 0.045, 0.032), (0.012, 0.045, 0.032), (0.02, 0.038, 0.026))]
    return loft(rings, LIGHT)


def nose_stripe():
    """Accent stripe along the nose top, widening toward the cockpit (growth part)."""
    y0, y1 = -2.33, -0.78

    def band(y):
        t = (y-y0)/(y1-y0)
        half = 7 + 13*t
        if t > 0.85:
            half *= max(0.35, 1-(t-0.85)/0.2)
        return 90-half, 90+half
    return CHASSIS_SURFACE.overlay(stations(y0, y1, 16), band, ACCENT)


# Seven-segment digits: segments a b c d e f g in a 1 x 2 cell.
SEGMENTS = {"a": ((0, 2), (1, 2)), "b": ((1, 2), (1, 1)), "c": ((1, 1), (1, 0)),
            "d": ((0, 0), (1, 0)), "e": ((0, 0), (0, 1)), "f": ((0, 1), (0, 2)),
            "g": ((0, 1), (1, 1))}
DIGITS = {"0": "abcdef", "1": "bc", "2": "abdeg", "3": "abcdg", "4": "bcfg", "5": "acdfg",
          "6": "acdefg", "7": "abc", "8": "abcdefg", "9": "abcdfg"}


def race_number(origin, normal, up, height, slot=TRIM):
    """Chunky number as raised bars on a surface: no text, no font."""
    part = Part()
    normal, up = Vector(normal).normalized(), Vector(up)
    up = (up - normal*up.dot(normal)).normalized()
    right = up.cross(normal).normalized()
    cell = height/2
    bar = cell*0.34
    gap = bar*0.35
    width = cell + bar
    total = len(NUMBER)*width + (len(NUMBER)-1)*cell*0.45
    for i, digit in enumerate(NUMBER):
        left = -total/2 + i*(width + cell*0.45) + bar/2
        for name in DIGITS[digit]:
            (u0, v0), (u1, v1) = SEGMENTS[name]
            a = Vector((left+u0*cell, -cell+v0*cell))
            b = Vector((left+u1*cell, -cell+v1*cell))
            d = (b-a).normalized()
            a, b = a+d*gap, b-d*gap
            p0 = Vector(origin) + right*a.x + up*a.y
            p1 = Vector(origin) + right*b.x + up*b.y
            part.extend(beam(p0-d.x*right*bar/2-d.y*up*bar/2, p1+d.x*right*bar/2+d.y*up*bar/2,
                             bar, 0.026, slot, up=normal))
    return part


def numbers(airbox_surface):
    part = Part()
    y = -1.93
    part.extend(race_number(CHASSIS_SURFACE.point(y, 90), CHASSIS_SURFACE.normal(y, 90),
                            (0, 1, 0), 0.12))
    for side, angle in ((1, 8), (-1, 172)):
        y = 0.40
        p = airbox_surface.point(y, angle)
        n = airbox_surface.normal(y, angle)
        part.extend(race_number(p, n, (0, 0, 1), 0.13))
    return part


# ---------------------------------------------------------------- assembly

def build(name, sidepods, sidepod_stripes):
    """Assemble the whole car around one variant's sidepods and export it."""
    spec_file, output = sys.argv[sys.argv.index("--")+1:][:2]
    spec = json.loads(Path(spec_file).read_text())
    pivots = {n["name"]: Vector(n["pivot"]) for n in spec["named_nodes"]}
    reset()

    body = Part()
    for piece in (chassis(), cockpit(), floor(), front_wing(), rear_wing(), halo(), mirrors()):
        body.extend(piece)
    box_part, airbox_surface = airbox()
    body.extend(box_part)
    pods = sidepods()
    body.extend(pods)
    body.extend(mirror_x(pods))
    root = make_object(name, body)
    # Thin arms would print blotchy shadows into the bodywork they pass through, so they
    # are baked separately and joined into the body afterwards.
    arms = make_object(f"{name}_Arms", suspension(), parent=root)

    for tag, x, width in (("FL", -FRONT_X, FRONT_TIRE_W), ("FR", FRONT_X, FRONT_TIRE_W)):
        side = 1 if x > 0 else -1
        steer = empty(f"{name}_Steer{tag}", pivots[f"{name}_Steer{tag}"], root)
        center = Vector((x, FRONT_AXLE_Y, WHEEL_R))
        make_object(f"{name}_Wheel{tag}", wheel(center, width, side), center, steer)
    for tag, x in (("RL", -REAR_X), ("RR", REAR_X)):
        center = Vector((x, REAR_AXLE_Y, WHEEL_R))
        make_object(f"{name}_Wheel{tag}", wheel(center, REAR_TIRE_W, 1 if x > 0 else -1), center, root)
    make_object(f"{name}_DRSFlap", drs_flap(), FLAP_HINGE, root)
    make_object(f"{name}_RainLight", rain_light(), RAIN_LIGHT, root)
    stripe = nose_stripe()
    pod_stripes = sidepod_stripes()
    stripe.extend(pod_stripes)
    stripe.extend(mirror_x(pod_stripes))
    growth = [make_object(f"{name}_LiveryStripe", stripe, pivots[f"{name}_LiveryStripe"], root),
              make_object(f"{name}_LiveryNumber", numbers(airbox_surface),
                          pivots[f"{name}_LiveryNumber"], root)]

    # Bake the car as the app shows it before any unlock: growth parts and arms must not
    # leave shadows on the body. Then bake those parts against the finished car.
    late = [arms, *growth]
    for obj in late:
        obj.hide_viewport = True
    bake_light([o for o in bpy.context.scene.objects if o.type == "MESH" and o not in late])
    for obj in late:
        obj.hide_viewport = False
    bake_light(late)
    bpy.ops.object.select_all(action="DESELECT")
    arms.select_set(True)
    root.select_set(True)
    bpy.context.view_layer.objects.active = root
    bpy.ops.object.join()

    for obj in bpy.context.scene.objects:
        if obj.type == "MESH":
            obj.data.name = obj.name
        if obj.name in pivots and (obj.matrix_world.translation-pivots[obj.name]).length > 1e-4:
            raise ValueError(f"{obj.name} pivot differs from the spec")
    export_glb(output)
