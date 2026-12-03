"""Shared hero chassis. Coordinates in meters: nose towards -Y, up +Z."""
from math import cos, pi, sin
from collections import defaultdict

import bmesh
import bpy
from mathutils import Vector

from common import palette_material, palette_uv

BODY, ACCENT, TRIM, WING = ("silver_" + role for role in ("body", "accent", "trim", "wing"))
INK, CARBON = "ink", "graphite"
TAU = 2 * pi


def empty(name, parent=None, pivot=(0, 0, 0)):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj.location = pivot
    return obj


class Surface:
    """Collect closed lofts into a single drawable part at its functional pivot."""

    def __init__(self):
        self.vertices = []
        self.faces = []
        self.slots = []

    def loft(self, rings, color, caps=None):
        start = len(self.vertices)
        count = len(rings[0])
        for ring in rings:
            self.vertices.extend(ring)
        for i in range(len(rings) - 1):
            for j in range(count):
                a = start + count*i + j
                b = start + count*i + (j+1) % count
                self.faces.append((a, b, b+count, a+count))
                self.slots.append(color(i, j) if callable(color) else color)
        for i, slot in zip((0, len(rings)-1), caps or (color, color)):
            self.faces.append(tuple(range(start+count*i, start+count*(i+1))))
            self.slots.append(slot)

    def finish(self, parent, name, pivot=(0, 0, 0), parent_pivot=(0, 0, 0)):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata([Vector(v)-Vector(pivot) for v in self.vertices], [], self.faces)
        mesh.update()
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.parent = parent
        obj.location = Vector(pivot)-Vector(parent_pivot)
        mesh.materials.append(palette_material())
        groups = defaultdict(list)
        for f, slot in zip(mesh.polygons, self.slots):
            f.use_smooth = True
            groups[slot].append(f)
        for slot, faces in groups.items():
            palette_uv(obj, slot, faces)
        return obj


def signed_power(x, exponent):
    return (1 if x >= 0 else -1) * abs(x)**exponent


def hull(part, stations, color, *, sections=16, exponent=.8, caps=None):
    """Longitudinal sections (Y, center X, half width, bottom, top)."""
    rings = []
    for y, x, w, low, high in stations:
        ring = []
        for j in range(sections):
            t = TAU*j/sections
            ring.append((x+w*signed_power(sin(t), exponent), y,
                         (low+high)/2+(high-low)/2*signed_power(cos(t), exponent)))
        rings.append(ring)
    part.loft(rings, color, caps)


def rail(part, points, radii, color, segments=8):
    rings = []
    for i, point in enumerate(points):
        tangent = Vector(points[min(i+1,len(points)-1)]) - Vector(points[max(i-1,0)])
        tangent.normalize()
        basis = Vector((0,0,1)) if abs(tangent.z) < .9 else Vector((0,1,0))
        u = tangent.cross(basis).normalized()
        v = tangent.cross(u)
        rings.append([Vector(point)+radii[i]*(u*cos(TAU*j/segments)+v*sin(TAU*j/segments))
                      for j in range(segments)])
    part.loft(rings,color)


def wing(part, stations, color):
    """Airfoil sections (X, leading Y, chord, nose height, trailing rise, thickness)."""
    profile = [(0,0),(.045,.7),(.23,1),(.65,.67),(.97,.32),(1,.04),
               (.96,-.27),(.53,-.48),(.12,-.52),(.015,-.32)]
    rings = [[(x,y+t*chord,z+t*rise+h*thick) for t,h in profile]
             for x,y,chord,z,rise,thick in stations]
    part.loft(rings,color)


def wheel(part, side, center, width, radius):
    # Cross section from upright to nut. The annular accent sits inside the tire bead.
    profile = [(-.50,.83),(-.46,.96),(-.32,1),(.31,1),(.45,.97),
               (.50,.89),(.50,.75),(.51,.72),(.51,.61),(.455,.58),
               (.40,.27),(.48,.16),(.49,.09)]
    segments = 24
    x,y,z = center
    rings = [[(x+side*d*width,y+radius*r*cos(TAU*j/segments),z+radius*r*sin(TAU*j/segments))
              for j in range(segments)] for d,r in profile]
    part.loft(rings, lambda i,j: ACCENT if i in (7,8) else CARBON if i in (9,11) else INK,
              (INK,CARBON))


def cockpit(part):
    # Nested elliptical sections turn over the coaming into the closed seat well.
    rings = []
    for xrad, yrad, y, z, slope in [
        (.21,.48,-.08,.32,.01),(.28,.56,-.08,.51,.055),
        (.282,.55,-.08,.565,.06),(.244,.47,-.08,.59,.06),
        (.194,.405,-.08,.57,.06),(.174,.374,-.08,.52,.06),
        (.131,.27,-.06,.395,.025)]:
        rings.append([(xrad*sin(TAU*j/24),y+yrad*cos(TAU*j/24),
                       z+slope*cos(TAU*j/24)) for j in range(24)])
    part.loft(rings,lambda i,j: BODY if i<4 else INK,(BODY,INK))
    hull(part,[(.08,0,.095,.40,.49),(.16,0,.14,.40,.55),(.24,0,.145,.41,.63),
               (.29,0,.115,.44,.64)],INK,sections=10)
    points = [(-.228,.22,.604),(-.251,.08,.704),(-.256,-.13,.747),
              (-.226,-.31,.748),(-.128,-.427,.73),(0,-.468,.722),
              (.128,-.427,.73),(.226,-.31,.748),(.256,-.13,.747),
              (.251,.08,.704),(.228,.22,.604)]
    # Round the plan-view bends without spending sections on straight runs.
    rounded = [Vector(points[0])]
    for a,b in zip(points,points[1:]):
        a,b = Vector(a),Vector(b)
        rounded.extend([a.lerp(b,.25),a.lerp(b,.75)])
    rounded.append(Vector(points[-1]))
    rail(part,rounded,[.036]*len(rounded),INK,8)
    rail(part,[(0,-.586,.535),(0,-.543,.635),(0,-.468,.72)],[.03,.024,.029],INK)


def chassis(part):
    hull(part,[(-2.46,0,.064,.116,.174),(-2.42,0,.102,.10,.20),
               (-2.18,0,.115,.12,.26),(-1.83,0,.137,.172,.353),
               (-1.41,0,.166,.232,.443),(-1.02,0,.193,.263,.507),
               (-.74,0,.222,.232,.553),(-.57,0,.235,.221,.557),
               (-.48,0,.218,.203,.533),(-.37,0,.175,.179,.443)],
         lambda i,j: ACCENT if j in (0,1,18,19) else TRIM if 7<=j<=12 else BODY,
         sections=20,exponent=.68,caps=(BODY,BODY))
    hull(part,[(-.72,0,.17,.109,.273),(-.46,0,.27,.088,.365),
               (.35,0,.32,.078,.38),(1.19,0,.27,.099,.39),
               (1.77,0,.15,.14,.37),(2.24,0,.12,.19,.34)],CARBON,sections=10)
    # The graphite chin saddles the fixed main plane under the painted nose.
    hull(part,[(-2.465,0,.067,.091,.133),(-2.40,0,.096,.087,.142),
               (-2.19,0,.102,.102,.16)],TRIM,sections=10)
    cockpit(part)
    hull(part,[(.20,0,.147,.36,.63),(.34,0,.235,.31,.75),(.48,0,.273,.25,.837),
               (.68,0,.29,.19,.832),(.97,0,.264,.163,.77),(1.27,0,.211,.15,.648),
               (1.61,0,.167,.15,.52),(1.94,0,.115,.19,.422),(2.21,0,.09,.25,.37)],
         lambda i,j: ACCENT if j in (0,15) else BODY, caps=(BODY,BODY))
    # Airbox lip turns into a shallow dark recess facing the cockpit.
    hull(part,[(.297,0,.086,.795,.864),(.241,0,.092,.79,.87),
               (.234,0,.108,.774,.883),(.263,0,.119,.762,.898),
               (.39,0,.12,.745,.902),(.55,0,.098,.743,.875),(.70,0,.07,.757,.839)],
         lambda i,j: INK if i==0 else BODY,exponent=.67,caps=(INK,BODY))
    rail(part,[(0,.351,.88),(0,.351,.97)],[.047,.038],CARBON)
    hull(part,[(.295,0,.115,.958,.986),(.31,0,.151,.952,.998),
               (.379,0,.151,.953,1),(.39,0,.12,.96,.988)],ACCENT,sections=12)
    # Rolled exhaust lip and a blind, dark outlet above the rain lamp.
    hull(part,[(2.10,0,.058,.333,.423),(2.23,0,.074,.326,.446),
               (2.267,0,.071,.329,.441),(2.2675,0,.055,.344,.429),
               (2.224,0,.051,.347,.424)],
         lambda i,j: INK if i==3 else CARBON, sections=10,caps=(CARBON,INK))
    # Thin floor with a lifted edge, tapering in front of the rear wheels.
    hull(part,[(-.83,0,.31,.082,.112),(-.64,0,.54,.074,.12),
               (-.45,0,.691,.068,.122),(-.24,0,.73,.067,.127),
               (.75,0,.74,.071,.13),(1.18,0,.695,.08,.148),
               (1.39,0,.56,.09,.175),(1.71,0,.49,.105,.189),
               (2.16,0,.49,.143,.218),(2.26,0,.45,.165,.232)],
         CARBON,exponent=.38,sections=12)
    for x in (-.45,-.23,0,.23,.45):
        hull(part,[(1.79,x,.01,.101,.174),(2.22,x,.013,.084,.236),
                   (2.26,x,.009,.085,.225)],INK,sections=8)


def wings(part, flap):
    front = [(-1,-2.29,.29,.091,.041,.021),(-.91,-2.30,.29,.089,.039,.025),
             (-.57,-2.34,.29,.105,.027,.026),(-.28,-2.43,.27,.096,.028,.027),
             (0,-2.50,.27,.081,.033,.023)]
    front += [(-x,y,c,z,r,h) for x,y,c,z,r,h in reversed(front[:-1])]
    wing(part,front,WING)
    wing(part,[(x,y+.20,c*.66,z+.053,r+.038,h*.73) for x,y,c,z,r,h in front],TRIM)
    for s in (-1,1):
        x = s*.982
        hull(part,[(-2.32,x,.014,.07,.097),(-2.27,x,.018,.067,.145),
                   (-2.13,x,.018,.074,.218),(-1.98,x,.018,.082,.252),
                   (-1.90,x,.016,.096,.251)],WING,exponent=.42,sections=12)
        x = s*.624
        hull(part,[(2.015,x,.012,.79,.821),(2.045,x,.017,.735,.87),
                   (2.14,x,.02,.615,.902),(2.32,x,.02,.635,.933),
                   (2.46,x,.017,.773,.95),(2.50,x,.012,.881,.947)],
             WING,sections=12,exponent=.48)
    wing(part,[(x,2.03+.045*abs(x)/.62,.355,.749+.057*(abs(x)/.62)**2,.092,.029)
               for x in (-.624,-.52,-.31,0,.31,.52,.624)],WING)
    wing(flap,[(x,2.191,.284,.891+.007*abs(x),.028,.027)
               for x in (-.612,-.51,0,.51,.612)],ACCENT)
    hull(part,[(1.99,0,.029,.36,.48),(2.055,0,.037,.31,.72),
               (2.12,0,.033,.34,.792),(2.19,0,.023,.55,.79)],CARBON)
    hull(part,[(2.074,0,.028,.784,.841),(2.112,0,.048,.775,.87),
               (2.29,0,.041,.813,.883),(2.43,0,.022,.871,.908)],
         CARBON,sections=12)


def running_gear(root, frame, side, front):
    tag = ("F" if front else "R") + ("L" if side > 0 else "R")
    radius, width = (.38,.30) if front else (.406,.36)
    x, y = side*(1-width/2), -1.445 if front else 1.615
    center = (x,y,radius)
    parent = root
    pivot = (0,0,0)
    if front:
        pivot = (side*.71,y,.38)
        parent = empty(root.name+"_Steer"+tag,root,pivot)
    tire = Surface()
    wheel(tire,side,center,width,radius)
    tire.finish(parent,root.name+"_Wheel"+tag,center,pivot)
    for dy, dz, mount in [(-.31,-.092,.24),(.34,-.092,.19),(.27,.065,.39)]:
        rail(frame,[(side*.15,y+dy,mount),(side*.75,y,radius+dz)],
             [.025,.020],CARBON,6)


def assemble(name, sidepods):
    root = empty(name)
    frame, pods, flap = Surface(), Surface(), Surface()
    chassis(frame)
    wings(frame,flap)
    for side in (-1,1):
        running_gear(root,frame,side,True)
        running_gear(root,frame,side,False)
        sidepods(pods,side)
        rail(frame,[(side*.239,-.423,.524),(side*.372,-.41,.591)],[.012,.011],CARBON,6)
        hull(frame,[(-.472,side*.383,.051,.582,.611),(-.45,side*.383,.072,.574,.63),
                    (-.40,side*.383,.069,.579,.627)],TRIM,sections=10)
    frame.finish(root,name+"_Chassis")
    pods.finish(root,name+"_Sidepods")
    mover = flap.finish(root,name+"_DRSFlap",(0,2.462,.918))
    mover["closed_deg"], mover["open_deg"] = 0,-28
    light = Surface()
    hull(light,[(2.231,0,.066,.228,.346),(2.264,0,.069,.22,.353),
                (2.28,0,.057,.23,.341)],"red",exponent=.4,sections=12)
    light.finish(root,name+"_RainLight",(0,2.264,.288))
    return root


def growth_parts(root):
    # Two optional secondary sill flashes on the floor, leaving the base stripe intact.
    stripe = Surface()
    for side in (-1,1):
        hull(stripe,[(y,side*x,w,z,z+.009) for y,x,w,z in [
            (-.33,.663,.006,.117),(-.15,.68,.018,.119),(.62,.687,.016,.121),
            (1.13,.635,.006,.139)]],ACCENT,sections=8)
    stripe.finish(root,root.name+"_LiveryStripe")
    # Stencil-style double zero. Closed strokes follow the slope of the nose.
    number = Surface()
    for x in (-.033,.033):
        for dx,dy,ex,ey in [(-.017,-.042,.017,-.042),(-.017,.042,.017,.042),
                             (-.022,-.033,-.022,.033),(.022,-.033,.022,.033)]:
            def point(u,v):
                return (x+u,-1.20+v,.486+v*.166-abs(x+u)*.09)
            rail(number,[point(dx,dy),point(ex,ey)],[.0055,.0055],WING,6)
    number.finish(root,root.name+"_LiveryNumber",(0,-1.20,.486))
