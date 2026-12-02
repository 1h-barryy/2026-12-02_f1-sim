"""Regenerate the shared atlas. Bounds use pixels from the lower left."""
import json
from pathlib import Path
from PIL import Image, ImageColor

HERE = Path(__file__).resolve().parent
COLORS = {
    "team": ("#ff532c", "team primary"), "navy": ("#162a48", "team secondary"),
    "lemon": ("#ffe54d", "team accent"), "asphalt": ("#48566b", "road surface"),
    "red": ("#ec364b", "kerb red"), "cream": ("#fff4db", "kerb white"),
    "grass": ("#53bc72", "grass"), "ground": ("#c78453", "ground and run-off"),
    "concrete": ("#c8ccc6", "buildings"), "ink": ("#202936", "rubber and shadows"),
    "ghost": ("#85d9ec", "ghost tint"), "blue": ("#2786b3", "sky"),
    "gold": ("#ffbe38", "first place"), "silver": ("#a7bece", "second place"),
    "bronze": ("#c97142", "third place"), "pine": ("#236957", "foliage shadow"),
}
STRIPS = [("team", "red", "team"), ("asphalt", "ink", "asphalt"),
          ("grass", "pine", "grass"), ("ground", "bronze", "ground"),
          ("neutral", "ink", "cream")]


def main():
    size = 128, 72
    image = Image.new("RGB", size)
    slots = {}
    for i, (name, (color, role)) in enumerate(COLORS.items()):
        x, y = (i % 8) * 16, (i // 8) * 16
        slots[name] = dict(kind="flat", hex=color, role=role, rect=[x, y, x+16, y+16])
        image.paste(color, (x, size[1]-y-16, x+16, size[1]-y))
    for i, (name, start, end) in enumerate(STRIPS):
        y = 32 + i * 8
        colors = [COLORS[k][0] for k in (start, end)]
        a, b = map(ImageColor.getrgb, colors)
        slots[name+"_fade"] = dict(kind="strip", hex=colors, role=name+" gradient",
                                    rect=[0, y, 128, y+8])
        for x in range(128):
            rgb = tuple(round(v+(w-v)*x/127) for v, w in zip(a, b))
            image.paste(rgb, (x, size[1]-y-8, x+1, size[1]-y))
    image.save(HERE / "palette.png")
    atlas = dict(status="provisional until Barry picks the team identity", size=size, slots=slots)
    (HERE / "palette.json").write_text(json.dumps(atlas, indent=2)+"\n")


if __name__ == "__main__":
    main()
