"""Score object pixels and assemble the review sheet. Requires Pillow."""
import json
import math
import sys
from functools import lru_cache
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[2]


@lru_cache(None)
def lab(rgb):
    linear = [(v/255/12.92 if v/255 <= .04045 else ((v/255+.055)/1.055)**2.4) for v in rgb]
    r,g,b = linear
    xyz = ((.4124564*r+.3575761*g+.1804375*b)/.95047,
           .2126729*r+.7151522*g+.072175*b,
           (.0193339*r+.119192*g+.9503041*b)/1.08883)
    x,y,z = [t**(1/3) if t>(6/29)**3 else t/(3*(6/29)**2)+4/29 for t in xyz]
    return 116*y-16,500*(x-y),200*(y-z)


def delta_e(first, second):
    """CIEDE2000, D65, unit weighting factors."""
    l1,a1,b1 = first
    l2,a2,b2 = second
    chroma = (math.hypot(a1,b1)+math.hypot(a2,b2))/2
    gain = .5*(1-math.sqrt(chroma**7/(chroma**7+25**7)))
    a1,a2 = a1*(1+gain),a2*(1+gain)
    c1,c2 = math.hypot(a1,b1),math.hypot(a2,b2)
    h1,h2 = [math.degrees(math.atan2(b,a))%360 for a,b in ((a1,b1),(a2,b2))]
    dh = (h2-h1+180)%360-180 if c1*c2 else 0
    h = (h1+h2)/2
    if not c1*c2:
        h = h1+h2
    elif abs(h1-h2)>180:
        h += 180 if h<180 else -180
    c,l = (c1+c2)/2,(l1+l2)/2
    cos = lambda angle: math.cos(math.radians(angle))
    t = 1-.17*cos(h-30)+.24*cos(2*h)+.32*cos(3*h+6)-.20*cos(4*h-63)
    dl = (l2-l1)/(1+.015*(l-50)**2/math.sqrt(20+(l-50)**2))
    dc = (c2-c1)/(1+.045*c)
    hue = 2*math.sqrt(c1*c2)*math.sin(math.radians(dh/2))/(1+.015*c*t)
    rotation = -2*math.sqrt(c**7/(c**7+25**7))*math.sin(math.radians(60*math.exp(-((h-275)/25)**2)))
    return math.sqrt(dl*dl+dc*dc+hue*hue+rotation*dc*hue)


def score(folder, tier):
    atlas = {rgb for _, rgb in Image.open(ROOT/"art/palette/palette.png").convert("RGB").getcolors(128*72)}
    colors = Image.open(folder/"albedo.png").convert("RGBA").getcolors(256**2)
    visible = {rgb[:3] for _,rgb in colors if rgb[3]}
    worst = max((0 if rgb in atlas else min(delta_e(lab(rgb),lab(p)) for p in atlas)
                 for rgb in visible),default=100)
    for size in (64,256):
        path = folder/f"silhouette{size}.png"
        with Image.open(path) as source:
            mask = source.convert("RGBA")
        paper = Image.new("RGB",mask.size,"white")
        paper.paste(mask,mask=mask.getchannel("A"))
        paper.save(path)
    lit = Image.open(folder/"hero.png").convert("RGBA")
    gray = ImageOps.grayscale(lit)
    mask = lit.getchannel("A").point(lambda a: 255 if a==255 else 0)
    hist = gray.histogram(mask)
    occupied = [i for i,count in enumerate(hist) if count]
    spread = (max(occupied)-min(occupied))/255 if occupied else 0
    gray = gray.convert("RGBA")
    gray.putalpha(lit.getchannel("A"))
    gray.save(folder/"value.png")
    failed = []
    warnings = []
    if worst >= 2:
        failed.append("albedo")
    if spread < .5:
        (failed if tier == "T1" else warnings).append("value_spread")
    result = dict(max_delta_e_2000=worst, value_spread=spread, passed=not failed,
                  failed=failed, warnings=warnings)
    (folder/"render.json").write_text(json.dumps(result,indent=2)+"\n")
    return result


def compose(spec,folder, stage_failures=()):
    def report(name):
        path = folder / (name+".json")
        return json.loads(path.read_text()) if path.exists() else {}
    stats = report("render")
    gates = report("gates")
    failed = list(stage_failures)
    failed_gates = [key for key, passed in gates.get("gates", {}).items() if not passed]
    failed.extend(failed_gates)
    if not gates.get("passed") and not failed_gates:
        failed.append("GLB check")
    failed.extend(stats.get("failed", []))
    if not stats:
        failed.append("render")
    warnings = stats.get("warnings", [])
    refs = spec["references"]
    cols = max(5,1+len(refs))
    width = 224*cols+32
    sheet = Image.new("RGB",(width,815),"#f6f3eb")
    draw = ImageDraw.Draw(sheet)
    def font(size):
        try:
            return ImageFont.truetype("DejaVuSans.ttf",size)
        except OSError:
            return ImageFont.load_default(size=size)
    def label(x,y,value,size=16):
        draw.text((x,y),value,font=font(size),fill="#192e42")
    label(16,12,spec["name"]+"   /   "+spec["tier"]+"   /   "+spec["family"],24)
    def panel(row,col,title,path,white=False):
        x,y = 16+224*col,52+row*230
        bg = "white" if white else "#e6e8e5"
        draw.rectangle((x,y,x+215,y+195),fill=bg)
        if path and not path.is_file():
            label(x+12,y+80,"Unavailable")
            if "missing image" not in failed:
                failed.append("missing image")
        elif path:
            with Image.open(path) as src:
                tile = src.convert("RGBA")
                tile.thumbnail((216,196),Image.Resampling.LANCZOS)
                sheet.paste(tile,(x+(216-tile.width)//2,y+(196-tile.height)//2),tile)
        label(x,y+200,title)
    for i,name in enumerate(("front","right","back","left","hero")):
        panel(0,i,name.title(),folder/(name+".png"))
    for i,(name,title) in enumerate((("silhouette64","Silhouette / 64 px"),("silhouette256","Silhouette / 256 px"),
                                    ("value","Value"),("albedo","Albedo"),("scale","5 m car / 1.8 m figure"))):
        panel(1,i,title,folder/(name+".png"),name.startswith("silhouette"))
    panel(2,0,"Scene proxy",folder/"context.png")
    if not refs:
        panel(2,1,"No reference selected",None)
    for i,ref in enumerate(refs,1):
        panel(2,i,Path(ref).stem,ROOT/"references"/ref)
    if (folder/"car-top.png").exists() and len(refs) == 1:
        for col, (name, title) in enumerate((("car-top","Plan view"),
                ("side64","Side / 64 px"),("top64","Top / 64 px")),2):
            panel(2,col,title,folder/(name+".png"),white=True)
    passed = not failed
    if failed:
        banner_font = font(20)
        lines = ["FAIL"]
        for gate in failed:
            line = lines[-1] + "   " + gate
            if draw.textlength(line,font=banner_font) > width-32:
                lines.append(gate)
            else:
                lines[-1] = line
        extra = 25*(len(lines)-1)
        if extra:
            sheet = ImageOps.expand(sheet,border=(0,0,0,extra),fill="#f6f3eb")
            draw = ImageDraw.Draw(sheet)
        draw.rectangle((0,738,width,778+extra),fill="#a51e2f")
        for i,line in enumerate(lines):
            draw.text((16,745+25*i),line,font=banner_font,fill="white")
    else:
        label(16,745,"PASS" + ("    Warning: "+", ".join(warnings) if warnings else ""),20)
    metrics = []
    if "triangles" in gates:
        metrics.append(f"{gates['triangles']} tris    {gates['bytes']/1000:.1f} KB")
        metrics.append(f"Hard-edge warnings {len(gates['hard_edges'])}")
    if stats:
        metrics.append(f"Value spread {stats['value_spread']:.2f}    Max Delta E 2000 {stats['max_delta_e_2000']:.2f}")
    if warnings and failed:
        metrics.append("Warning: "+", ".join(warnings))
    label(16,sheet.height-29,"    |    ".join(metrics))
    sheet.save(folder/"contact.png")
    if (folder/"flap-open.png").exists():
        from car_review import compose as compose_car
        compose_car(folder)
    return passed


if __name__ == "__main__":
    if sys.argv[1] == "--score":
        sys.exit(0 if score(Path(sys.argv[3]), json.loads(Path(sys.argv[2]).read_text())["tier"])["passed"] else 1)
    spec,folder = map(Path,sys.argv[1:3])
    sys.exit(0 if compose(json.loads(spec.read_text()),folder,sys.argv[3:]) else 1)
