"""Additional review views for the hero car. Produced by art/run.sh."""
import json
from math import radians
from pathlib import Path

ART = Path(__file__).resolve().parents[1]


def mesh_shells(obj):
    """Recover individual closed solids after glTF has split UV seams."""
    import bmesh
    from mathutils.bvhtree import BVHTree

    mesh = bmesh.new()
    mesh.from_mesh(obj.data)
    bmesh.ops.remove_doubles(mesh, verts=list(mesh.verts), dist=1e-6)
    remaining = set(mesh.verts)
    result = []
    while remaining:
        vertices = [remaining.pop()]
        for vert in vertices:
            for edge in vert.link_edges:
                neighbor = edge.other_vert(vert)
                if neighbor in remaining:
                    vertices.append(neighbor)
                    remaining.remove(neighbor)
        indices = {v:i for i,v in enumerate(vertices)}
        points = [obj.matrix_world @ v.co for v in vertices]
        faces = {face for v in vertices for face in v.link_faces}
        tree = BVHTree.FromPolygons(points,[[indices[v] for v in f.verts] for f in faces])
        result.append((obj.name,tree,points))
    mesh.free()
    return result


def check_assembly(fixed, flap):
    moving, = mesh_shells(flap)
    from mathutils import Vector

    # Identify each continuous, full-height blade independently of node names.
    plates = [piece for piece in fixed if all(p.y >= 1.99 for p in piece[2])
              and min(p.z for p in piece[2]) < .20 and max(p.z for p in piece[2]) > .98]
    assert len(plates) == 2, "Expected two full-height endplates"
    floor, = [piece for piece in fixed if max(p.z for p in piece[2]) < .24
              and max(p.y for p in piece[2]) > 2.2 and min(p.y for p in piece[2]) < 0]
    plane, = [piece for piece in fixed if min(p.y for p in piece[2]) > 2
              and min(p.x for p in piece[2]) < -.60 and max(p.x for p in piece[2]) > .60]
    for _,plate,points in plates:
        side = 1 if points[0].x > 0 else -1
        assert plate.overlap(floor[1]), "Endplate must enter the diffuser edge"
        for _,tree,vertices in (plane,moving):
            assert plate.overlap(tree), "Wing element must enter both endplates"
            # Both plate skins must enclose the entire tip profile, including
            # its leading and trailing edges, in the reimported pose.
            for tip in (v for v in vertices if v.x*side > .60):
                for direction in (-1,1):
                    hit,_,_,_ = plate.ray_cast(tip,Vector((direction,0,0)))
                    assert hit is not None, f"Exposed wing tip at {tip}"
    # Every shell, including the optional decals, must physically touch a
    # shell already connected to the assembly. Merely sharing a node is insufficient.
    attached = [moving]
    loose = list(fixed)
    for _,tree,_ in attached:
        for shell in loose.copy():
            if tree.overlap(shell[1]):
                attached.append(shell)
                loose.remove(shell)
    assert not loose, f"Disconnected solids: {[name for name,_,_ in loose]}"


def photograph(asset, name, aim, shot, box):
    import bpy
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree

    atlas = json.loads((ART/"palette/palette.json").read_text())
    block = atlas["livery_block"]
    width, height = atlas["size"]
    left, bottom, right, top = block["rect"]
    stride = block["cell_size"][1]/height
    scene = bpy.context.scene
    floor = box("Review asphalt", (0,0,-.031), (200,200,.06), (.056,.071,.087))
    asphalt = floor.data.materials[0]
    asphalt.use_nodes = True
    shader = asphalt.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (.055,.074,.10,1)
    shader.inputs["Roughness"].default_value = .94
    shader.inputs["Specular IOR Level"].default_value = .13
    flap = bpy.data.objects[name+"_DRSFlap"]
    flap.rotation_mode = "XYZ"
    eevee = getattr(scene,"eevee",None)
    if eevee:
        saved_samples = eevee.taa_render_samples
        eevee.taa_render_samples = 32
    overlays = [bpy.data.objects[name+"_Livery"+key] for key in ("Stripe","Number")]
    for o in overlays:
        o.hide_render = True
    try:
        # Keep fixed cells stationary. Only paint UVs advance through the four rows.
        uvs = []
        for obj in asset:
            if obj.type == "MESH":
                for loop in obj.data.uv_layers.active.data:
                    u,v = loop.uv
                    if left < u*width < right and bottom < v*height < bottom+stride*height:
                        uvs.append((loop,v))
        for i,row in enumerate(block["rows"]):
            for loop,v in uvs:
                loop.uv.y = v+i*stride
            aim((0,0,.46),(1.52,-.89,.46),5.82)
            shot("paint-"+row,900)
        for loop,v in uvs:
            loop.uv.y = v
        # Photograph the bare silhouette on transparent film for a consistent
        # fit beside each reference crop. Rear elevation is for construction QA.
        floor.hide_render = True
        for view, direction in (("side",(1,0,.025)),("front",(0,-1,.022)),
                                ("rear",(0,1,.055)),("top",(0,0,1)),
                                ("three",(1.3,-.88,.24))):
            aim((0,0,.5),direction,5.42)
            if view in ("front","three"):
                # Perspective lets the front axle mask the rear axle, as on the sheet.
                scene.camera.data.type = "PERSP"
                scene.camera.data.lens = 55
            shot("match-"+view,1000)
        floor.hide_render = False
        aim((0,-.16,.69),(.83,-1,.75),1.72)
        shot("halo-detail",900)
        # Keep the camera fixed; frame the hinge and central actuator together.
        tip = min(flap.data.vertices,key=lambda v:v.co.y).co.copy()
        closed = flap.matrix_world @ tip
        frame = bpy.data.objects[name+"_Chassis"]
        shell = BVHTree.FromObject(frame,bpy.context.evaluated_depsgraph_get())
        fixed = [piece for obj in asset if obj.type=="MESH" and obj!=flap
                 for piece in mesh_shells(obj)]
        for state in ("closed","open"):
            flap.rotation_euler.x = radians(flap[state+"_deg"])
            bpy.context.view_layer.update()
            check_assembly(fixed,flap)
            for v in flap.data.vertices:
                point = flap.matrix_world @ v.co
                if abs(v.co.x) < .60:
                    continue
                # Cast down through the fixed blade at the same longitudinal
                # station. Both flap ends must fit under the local top edge.
                start = Vector((v.co.x,point.y,1.05))
                roof, _, _, _ = shell.ray_cast(start,Vector((0,0,-1)))
                assert roof is not None and roof.z >= point.z, (state,point)
            aim((0,2.05,.73),(1,-.32,.14),2.05)
            shot("flap-"+state,900)
            aim((0,2.13,.54),(.69,1,.30),1.98)
            shot("rear-quarter-"+state,900)
            if state == "closed":
                aim((0,2.13,.49),(0,1,.045),2.21)
                shot("rear-mounts",900)
        opened = flap.matrix_world @ tip
        assert opened.z > closed.z+.10 and opened.y > closed.y
        for side in ("L","R"):
            assert bpy.data.objects[name+"_WheelF"+side].parent.name == name+"_SteerF"+side
    finally:
        flap.rotation_euler.x = 0
        for o in overlays:
            o.hide_render = False
        bpy.data.objects.remove(floor,do_unlink=True)
        if eevee:
            eevee.taa_render_samples = saved_samples
        bpy.context.view_layer.update()


def compose(folder):
    from PIL import Image, ImageDraw, ImageFont

    atlas = json.loads((ART/"palette/palette.json").read_text())
    paper, ink, muted = "#f6f4ef","#17212a","#505964"
    page = Image.new("RGB",(1296,1016),paper)
    draw = ImageDraw.Draw(page)
    def font(size):
        try:
            return ImageFont.truetype("DejaVuSans.ttf",size)
        except OSError:
            return ImageFont.load_default(size=size)
    def label(x,y,text,size,color=ink):
        draw.text((x,y),text,font=font(size),fill=color)
    def photo(name,x,y,w,h,ycenter):
        with Image.open(folder/(name+".png")) as im:
            crop_height = round(im.width*h/w)
            t = round(im.height*ycenter-crop_height/2)
            panel = im.crop((0,t,im.width,t+crop_height)).convert("RGB")
            page.paste(panel.resize((w,h),Image.Resampling.LANCZOS),(x,y))
    label(28,15,"Hero car A",37)
    label(28,61,"Compact downwash sidepod   /   Four liveries on the same chassis",20,muted)
    rows = atlas["livery_block"]["rows"]
    titles = ["Silver / signal red","Mint / coral","Deep scarlet / white","Emerald / chartreuse"]
    for i,(row,title) in enumerate(zip(rows,titles)):
        x,y = 28+(i%2)*628,102+(i//2)*277
        photo("paint-"+row,x,y,612,225,.50)
        label(x,y+232,title,22)
        for j,role in enumerate(atlas["livery_block"]["roles"]):
            draw.rounded_rectangle((x+482+j*33,y+237,x+506+j*33,y+251),radius=3,
                fill=atlas["slots"][row+"_"+role]["hex"],outline="#93999d")
    draw.line((28,661,1268,661),fill="#bdc2c3",width=1)
    label(28,673,"Rear flap travel",26)
    for i,state in enumerate(("closed","open")):
        x = 28+628*i
        photo("flap-"+state,x,715,612,232,.44)
        label(x,956,["Closed   /   0 degrees","Open   /   28 degrees"][i],22)
    page.save(folder/"extra.jpg",quality=88,optimize=True)
    compare(folder,font)


def compare(folder,font):
    from PIL import Image, ImageDraw

    paper,ink = "#f6f4ef","#1c2732"
    page = Image.new("RGB",(1400,1776),paper)
    draw = ImageDraw.Draw(page)
    draw.text((30,18),"Hero car A   /   Shape review",font=font(34),fill=ink)
    draw.text((30,75),"A sheet",font=font(22),fill=ink)
    draw.text((718,75),"Silver build",font=font(22),fill=ink)
    reference = ART.parent/"references/round2/R2-car-A-sheet.jpg"

    with Image.open(reference) as sheet:
        # Reference boxes exclude the embedded labels and adjacent views.
        for name,title,y,h,rect in [
            ("side","Side",106,168,(54,227,736,431)),
            ("front","Front",312,176,(58,443,408,648)),
            ("top","Top",526,181,(788,262,1028,762)),
            ("three","Front three-quarter",745,212,(55,658,751,902))]:
            ref = sheet.crop(rect)
            with Image.open(folder/("match-"+name+".png")) as src:
                car = src.crop(src.getchannel("A").getbbox())
            if name=="top":
                ref = ref.transpose(Image.Transpose.ROTATE_270)
                car = car.transpose(Image.Transpose.ROTATE_270)
            # Use the reference vehicle's projected width as a ruler. The
            # source crops also include the original shadows and view labels.
            painted_width = {"side":619,"front":300,"top":488,"three":617}[name]
            ratio = min((662-16)/ref.width,(h-12)/ref.height,
                        (h-12)*car.width/(car.height*painted_width))
            def centered(tile, x, scale, bg):
                draw.rectangle((x,y,x+661,y+h-1),fill=bg)
                size = tuple(round(n*scale) for n in tile.size)
                tile = tile.resize(size,Image.Resampling.LANCZOS)
                page.paste(tile,(x+(662-size[0])//2,y+(h-size[1])//2),
                           tile if tile.mode=="RGBA" else None)
            centered(ref,30,ratio,"#eeeae3")
            centered(car,708,ratio*painted_width/car.width,"#e8e7e1")
            draw.text((32,y+h+2),title,font=font(20),fill=ink)

    draw.line((30,1003,1370,1003),fill="#bcc2c1")
    draw.text((30,1021),"Wing and cockpit mounts",font=font(26),fill=ink)
    for i,(name,title) in enumerate([("flap-closed","Rear flap closed"),
                                     ("flap-open","Rear flap open   /   28 degrees"),
                                     ("halo-detail","Halo   /   center pylon and rear feet")]):
        x = 30+i*450
        with Image.open(folder/(name+".png")) as tile:
            cy = .42 if i<2 else .48
            top = round(tile.height*cy-232*tile.width/436/2)
            tile = tile.crop((0,top,tile.width,top+round(232*tile.width/436)))
            page.paste(tile.resize((436,232),Image.Resampling.LANCZOS),(x,1064))
        draw.text((x,1303),title,font=font(20),fill=ink)
    draw.line((30,1350,1370,1350),fill="#bcc2c1")
    draw.text((30,1363),"Rear wing to diffuser",font=font(26),fill=ink)
    for i,(name,title) in enumerate([("rear-quarter-closed","Rear three-quarter   /   closed"),
                                     ("rear-quarter-open","Rear three-quarter   /   open"),
                                     ("rear-mounts","Rear   /   endplates and center pillar")]):
        x = 30+i*450
        with Image.open(folder/(name+".png")) as tile:
            panel = tile.crop((0,150,tile.width,790))
            page.paste(panel.resize((436,310),Image.Resampling.LANCZOS),(x,1411))
        draw.text((x,1730),title,font=font(20),fill=ink)
    page.save(folder/"compare.jpg",quality=91,optimize=True)
