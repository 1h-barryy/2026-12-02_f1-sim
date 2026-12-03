"""Regenerate the shared atlas. Bounds use pixels from the lower left."""
import json
from pathlib import Path
from PIL import Image, ImageColor

HERE = Path(__file__).resolve().parent
COLORS = {
    "asphalt": ("#48566b", "road surface"),
    "red": ("#ec364b", "kerb red"), "cream": ("#fff4db", "kerb white"),
    "grass": ("#53bc72", "grass"), "ground": ("#c78453", "ground and run-off"),
    "concrete": ("#c8ccc6", "buildings"), "ink": ("#202936", "rubber and shadows"),
    "ghost": ("#85d9ec", "ghost tint"), "blue": ("#2786b3", "sky"),
    "gold": ("#ffbe38", "first place"), "silver": ("#a7bece", "second place"),
    "bronze": ("#c97142", "third place"), "pine": ("#236957", "foliage shadow"),
}
STRIPS = [("team", "red", "#ff532c"), ("asphalt", "ink", "asphalt"),
          ("grass", "pine", "grass"), ("ground", "bronze", "ground"),
          ("neutral", "ink", "cream")]


def main():
    size = 128, 72
    image = Image.new("RGB", size)
    slots = {}
    for i, (name, (color, role)) in enumerate(COLORS.items(), start=3):
        x, y = (i % 8) * 16, (i // 8) * 16
        slots[name] = dict(kind="flat", hex=color, role=role, rect=[x, y, x+16, y+16])
        image.paste(color, (x, size[1]-y-16, x+16, size[1]-y))
    for i, (name, start, end) in enumerate(STRIPS):
        y = 32 + i * 8
        colors = [(k if k.startswith("#") else COLORS[k][0]) for k in (start, end)]
        a, b = map(ImageColor.getrgb, colors)
        slots[name+"_fade"] = dict(kind="strip", hex=colors, role=name+" gradient",
                                    rect=[0, y, 128, y+8])
        for x in range(128):
            rgb = tuple(round(v+(w-v)*x/127) for v, w in zip(a, b))
            image.paste(rgb, (x, size[1]-y-8, x+1, size[1]-y))
    # Reuse the three provisional cells. Existing scenery UVs stay valid.
    roles = ["body", "accent", "trim", "wing"]
    liveries = [
        ("silver", ["#c1cad1", "#ff352b", "#434853", "#fff8e9"]),
        ("mint", ["#74d8bd", "#ff8759", "#253754", "#fff0d1"]),
        ("scarlet", ["#c62640", "#fff7ee", "#28364a", "#22252e"]),
        ("emerald", ["#087d70", "#d1ec32", "#fff0d2", "#414650"]),
    ]
    def cell(name, role, color, x, y, width, height):
        slots[name] = dict(kind="flat", hex=color, role=role,
                           rect=[x, y, x+width, y+height])
        image.paste(color, (x, size[1]-y-height, x+width, size[1]-y))
    for row, (name, colors) in enumerate(liveries):
        for col, (role, color) in enumerate(zip(roles, colors)):
            cell(name+"_"+role, role, color, col*10, row*4, 10, 4)
    cell("graphite", "fixed carbon composite", "#39404b", 40, 0, 8, 16)
    image.save(HERE / "palette.png")
    atlas = dict(size=size, slots=slots, livery_block=dict(
        rect=[0, 0, 40, 16], cell_size=[10, 4], roles=roles,
        rows=[name for name, _ in liveries]))
    (HERE / "palette.json").write_text(json.dumps(atlas, indent=2)+"\n")


if __name__ == "__main__":
    main()
