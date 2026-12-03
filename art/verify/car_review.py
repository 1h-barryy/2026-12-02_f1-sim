"""Additional review views for the hero car. Produced by art/run.sh."""
import json
from math import radians
from pathlib import Path

ART = Path(__file__).resolve().parents[1]


def photograph(asset, name, aim, shot, box):
    import bpy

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
            aim((0,0,.46),(1.52,-.89,.46),5.50)
            shot("paint-"+row,900)
        for loop,v in uvs:
            loop.uv.y = v
        # Keep the camera fixed; frame the hinge and central actuator together.
        aim((0,2.05,.73),(1,-.32,.14),2.05)
        tip = min(flap.data.vertices,key=lambda v:v.co.y).co.copy()
        closed = flap.matrix_world @ tip
        for state in ("closed","open"):
            flap.rotation_euler.x = radians(flap[state+"_deg"])
            bpy.context.view_layer.update()
            shot("flap-"+state,900)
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
        photo("paint-"+row,x,y,612,225,.51)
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
