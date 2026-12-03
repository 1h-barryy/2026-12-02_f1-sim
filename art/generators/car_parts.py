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
        for i in range(len(rings)-1):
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
    profile = [(-.50,.84),(-.34,1),(.33,1),(.50,.88),(.50,.72),
               (.50,.59),(.40,.26),(.49,.13)]
    segments = 24
    x,y,z = center
    rings = [[(x+side*d*width,y+radius*r*cos(TAU*j/segments),z+radius*r*sin(TAU*j/segments))
              for j in range(segments)] for d,r in profile]
    part.loft(rings, lambda i,j: ACCENT if i==4 else CARBON if i==6 else INK,
              (INK,CARBON))


def cockpit(part):
    # Nested elliptical sections turn over the coaming into the closed seat well.
    rings = []
    for xrad, yrad, y, z, slope in [
        (.257,.51,-.08,.31,.01),(.323,.58,-.08,.57,.045),
        (.325,.57,-.08,.634,.048),(.275,.50,-.08,.66,.052),
        (.199,.415,-.08,.641,.054),(.177,.374,-.08,.54,.06),
        (.131,.27,-.06,.395,.025)]:
        rings.append([(xrad*sin(TAU*j/24),y+yrad*cos(TAU*j/24),
                       z+slope*cos(TAU*j/24)) for j in range(24)])
    part.loft(rings,lambda i,j: BODY if i<4 else INK,(BODY,INK))
    hull(part,[(-.12,0,.115,.39,.485),(.04,0,.142,.40,.535),(.15,0,.153,.41,.64),
               (.22,0,.139,.44,.676)],INK,sections=10)
    # A horseshoe with flared rear feet embedded in the coaming.
    half = [(.221,.367,.595,.058),(.237,.314,.673,.064),
            (.237,.214,.733,.053),(.235,.094,.807,.046),
            (.239,-.09,.838,.041),(.236,-.244,.847,.04),
            (.199,-.362,.846,.04),(.146,-.446,.838,.041),
            (.071,-.486,.830,.042)]
    hoop = [(-x,y,z,r) for x,y,z,r in half] + [(0,-.497,.827,.043)] + half[::-1]
    rail(part,[(x,y,z) for x,y,z,r in hoop],[r for x,y,z,r in hoop],INK,10)
    for side in (-1,1):
        rail(part,[(side*.215,.423,.591),(side*.224,.359,.652),
                   (side*.236,.291,.702)],[.102,.086,.063],TRIM,8)
    # A raked blade with a broad chassis foot carries the center of the hoop.
    rail(part,[(0,-.675,.58),(0,-.626,.657),(0,-.575,.733),(0,-.5,.827)],
         [.052,.046,.032,.04],INK,10)


def chassis(part):
    hull(part,[(-2.46,0,.078,.182,.258),(-2.425,0,.12,.169,.291),
               (-2.34,0,.136,.166,.315),(-2.18,0,.151,.17,.357),
               (-1.98,0,.172,.15,.41),(-1.76,0,.196,.174,.477),
               (-1.55,0,.214,.189,.533),(-1.35,0,.235,.194,.582),
               (-1.11,0,.259,.183,.622),(-.90,0,.277,.167,.643),
               (-.71,0,.296,.161,.653),(-.59,0,.299,.165,.649),
               (-.49,0,.281,.174,.614),(-.37,0,.238,.179,.502)],
         lambda i,j: ACCENT if j in (0,1,18,19) else TRIM if 7<=j<=12 else BODY,
         sections=20,exponent=.79,caps=(BODY,BODY))
    hull(part,[(-.72,0,.17,.109,.273),(-.46,0,.27,.088,.365),
               (.35,0,.32,.078,.38),(1.19,0,.27,.099,.39),
               (1.77,0,.15,.14,.37),(2.24,0,.12,.19,.34)],CARBON,sections=10)
    cockpit(part)
    hull(part,[(.22,0,.178,.324,.641),(.30,0,.234,.273,.706),
               (.382,0,.287,.226,.785),(.463,0,.342,.188,.872),
               (.552,0,.378,.167,.911),(.67,0,.396,.15,.926),
               (.79,0,.39,.144,.906),(.97,0,.361,.138,.865),
               (1.17,0,.312,.141,.8),(1.37,0,.258,.149,.717),
               (1.57,0,.204,.165,.617),(1.76,0,.162,.186,.528),
               (1.96,0,.126,.207,.451),(2.21,0,.09,.249,.38)],
         lambda i,j: ACCENT if j in (0,19) else BODY,sections=20,caps=(BODY,BODY))
    # Airbox lip turns into a shallow dark recess facing the cockpit.
    hull(part,[(0.385,0,.105,.821,.903),(0.296,0,.107,.816,.91),
               (0.282,0,.125,.795,.926),(0.314,0,.143,.78,.938),
               (0.440,0,.15,.745,.944),(0.600,0,.143,.743,.932),(0.780,0,.102,.755,.911)],
         lambda i,j: INK if i==0 else BODY,exponent=.67,caps=(INK,BODY))
    rail(part,[(0,.481,.898),(0,.481,.97)],[.047,.038],CARBON)
    hull(part,[(0.425,0,.115,.958,.986),(0.440,0,.151,.952,.998),
               (0.509,0,.151,.953,1),(0.520,0,.12,.96,.988)],ACCENT,sections=12)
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
                   (2.26,x,.009,.085,.225)],INK,sections=6)


DRS_HINGE = (0,2.457,.835)


def rear_endplate(part, side):
    # The relieved leading edge exposes the slot from the side. The broad
    # aft blade carries the hinge socket through the full flap travel.
    profile = [(2.00,.751),(2.022,.787),(2.084,.806),(2.144,.805),
               (2.211,.818),(2.261,.835),(2.258,.852),(2.235,.861),
               (2.190,.871),(2.162,.887),(2.148,.928),(2.17,.967),
               (2.21,.987),(2.41,.995),(2.477,.979),(2.50,.945),
               (2.49,.862),(2.439,.745),(2.295,.609),(2.195,.57),
               (2.133,.579),(2.077,.632)]
    rings = []
    for x, inset in [(.599,.007),(.604,0),(.632,0),(.638,.006)]:
        ring = []
        for i, (y,z) in enumerate(profile):
            a = Vector(profile[i-1]); b = Vector((y,z)); c = Vector(profile[(i+1)%len(profile)])
            # Clockwise outline; inset along the right-hand normal.
            t = ((b-a).normalized()+(c-b).normalized()).normalized()
            ring.append((side*x,y+t.y*inset,z-t.x*inset))
        rings.append(ring)
    part.loft(rings,WING)


def wings(part, flap):
    # Both front planes sweep rearwards and rise over the outboard floor.
    front = [(-.984,-2.295,.297,.096,.064,.025),(-.83,-2.306,.303,.102,.068,.028),
             (-.62,-2.343,.303,.138,.061,.031),(-.44,-2.386,.299,.151,.049,.03),
             (-.26,-2.449,.293,.122,.041,.027),(0,-2.50,.286,.080,.037,.025)]
    front += [(-x,y,c,z,r,h) for x,y,c,z,r,h in reversed(front[:-1])]
    wing(part,front,WING)
    wing(part,[(x,y+.18,c*.68,z+.074,r+.035,h*.77) for x,y,c,z,r,h in front],WING)
    for side in (-1,1):
        x = side*.978
        hull(part,[(-2.335,x,.014,.073,.116),(-2.275,x,.022,.068,.174),
                   (-2.15,x,.022,.072,.253),(-2.03,x,.022,.076,.298),
                   (-1.93,x,.022,.086,.313),(-1.896,x,.017,.098,.302)],
             ACCENT,exponent=.45,sections=10)
        rail(part,[(side*.091,-2.30,.108),(side*.087,-2.279,.153),
                   (side*.082,-2.25,.214)],[.038,.027,.034],CARBON,6)
        rear_endplate(part,side)
    wing(part,[(x,2.02+.035*abs(x)/.62,.36,.675+.043*(abs(x)/.62)**2,.078,.028)
               for x in (-.622,-.31,0,.31,.622)],WING)
    wing(flap,[(x,2.178,.30,.811,.025,.021)
               for x in (-.614,0,.614)],ACCENT)
    # The swan neck rises from inside the crash structure, turns forward
    # over the fixed plane, then carries the central actuator fairing.
    rail(part,[(0,2.14,.30),(0,2.172,.484),(0,2.18,.644),
               (0,2.16,.723),(0,2.108,.751),(0,2.076,.722)],
         [.084,.064,.05,.049,.044,.033],CARBON,10)
    hull(part,[(2.093,0,.032,.702,.754),(2.136,0,.054,.697,.787),
               (2.23,0,.046,.727,.806),(2.365,0,.026,.782,.83),
               (2.459,0,.017,.818,.843)],CARBON,sections=10)


def running_gear(root, frame, side, front):
    tag = ("F" if front else "R") + ("L" if side > 0 else "R")
    radius, width = (.38,.30) if front else (.406,.36)
    x, y = side*(1-width/2), -1.445 if front else 1.615
    center = (x,y,radius)
    parent = root
    pivot = (0,0,0)
    upright = Surface() if front else frame
    axle_x = side*(abs(x)-width*.5)
    rail(upright,[(axle_x-side*.031,y,radius-.115),(axle_x,y,radius),
                  (axle_x-side*.029,y,radius+.087)],[.039,.076,.041],CARBON,8)
    if front:
        pivot = (side*.71,y,.38)
        parent = upright.finish(root,root.name+"_Steer"+tag,pivot)
    tire = Surface()
    wheel(tire,side,center,width,radius)
    tire.finish(parent,root.name+"_Wheel"+tag,center,pivot)
    # Inboard points lie inside the tapered monocoque / gearbox at each station.
    for dy, dz, mount in [(-.27,-.088,.308),(.31,-.078,.285),(.24,.065,.418)]:
        rail(frame,[(side*.072,y+dy,mount),(axle_x-side*.026,y,radius+dz)],
             [.027,.022],CARBON,6)


def assemble(name, sidepods):
    root = empty(name)
    frame, pods, flap = Surface(), Surface(), Surface()
    chassis(frame)
    wings(frame,flap)
    for side in (-1,1):
        running_gear(root,frame,side,True)
        running_gear(root,frame,side,False)
        sidepods(pods,side)
        rail(frame,[(side*.193,-.975,.565),(side*.406,-1.013,.662)],[.012,.011],CARBON,6)
        hull(frame,[(-1.045,side*.406,.056,.648,.684),(-1.01,side*.406,.073,.637,.699),
                    (-.962,side*.406,.066,.644,.691)],TRIM,sections=10)
    frame.finish(root,name+"_Chassis")
    pods.finish(root,name+"_Sidepods")
    mover = flap.finish(root,name+"_DRSFlap",DRS_HINGE)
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
                return (x+u,-1.20+v,.607+v*.166-abs(x+u)*.085)
            rail(number,[point(dx,dy),point(ex,ey)],[.0055,.0055],WING,4)
    number.finish(root,root.name+"_LiveryNumber",(0,-1.20,.486))
