"""Regenerate the shared atlas. Bounds use pixels from the lower left."""
import json
from pathlib import Path
from PIL import Image, ImageColor

HERE = Path(__file__).resolve().parent
SIZE = 192, 72
CELL = 16
# Flat cells keep their M3-00 positions (index i sits at x = 16*(i % 8), y = 16*(i // 8)).
# The provisional team slots (team, navy, lemon and team_fade) were replaced by the
# livery block below; index 0 now holds graphite and indices 1-2 are spare.
COLORS = {
    0: ("graphite", "#353b43", "dark trims, halo, suspension"),
    3: ("asphalt", "#48566b", "road surface"),
    4: ("red", "#ec364b", "kerb red, rain light"),
    5: ("cream", "#fff4db", "kerb white"),
    6: ("grass", "#53bc72", "grass"),
    7: ("ground", "#c78453", "ground and run-off"),
    8: ("concrete", "#c8ccc6", "buildings"),
    9: ("ink", "#202936", "rubber and shadows"),
    10: ("ghost", "#85d9ec", "ghost tint"),
    11: ("blue", "#2786b3", "sky"),
    12: ("gold", "#ffbe38", "first place"),
    13: ("silver", "#a7bece", "second place"),
    14: ("bronze", "#c97142", "third place"),
    15: ("pine", "#236957", "foliage shadow"),
}
SPARE = "#202936"
# Strip rows keep their M3-00 positions; row 0 (y 32-40) is spare after team_fade left.
STRIPS = {1: ("asphalt", "ink", "asphalt"), 2: ("grass", "pine", "grass"),
          3: ("ground", "bronze", "ground"), 4: ("neutral", "ink", "cream")}  # name: start, end

# Livery block: 4 rows x 4 role cells at the right edge. Row 0 is the base team livery.
# Models map livery faces into row 0 only; the app picks livery r by moving every UV
# inside the block up r rows (art/README.md, "Liveries").
LIVERY_ORIGIN = 128, 0
LIVERY_ROLES = ("body", "accent", "trim", "wing")
LIVERIES = [
    ("base", ("#c3c9d1", "#e8232f", "#40454d", "#f5f5f1")),      # silver / signal red / graphite / white
    ("mint", ("#74c9ae", "#f47a55", "#22365c", "#f4e7c8")),      # mint / coral / navy / cream
    ("scarlet", ("#b5192d", "#f5f5f1", "#22365c", "#1d1f24")),   # deep scarlet / white / navy / black
    ("emerald", ("#138a74", "#d6ec2a", "#f1ead2", "#343b40")),   # emerald-teal / chartreuse / ivory / graphite
]


def paste(image, color, rect):
    x, y, right, top = rect
    image.paste(color, (x, SIZE[1]-top, right, SIZE[1]-y))


def main():
    image = Image.new("RGB", SIZE, SPARE)
    slots = {}
    for i, (name, color, role) in COLORS.items():
        x, y = (i % 8) * CELL, (i // 8) * CELL
        slots[name] = dict(kind="flat", hex=color, role=role, rect=[x, y, x+CELL, y+CELL])
    hexes = {name: slot["hex"] for name, slot in slots.items()}
    for row, (name, start, end) in STRIPS.items():
        y = 32 + row * 8
        colors = [hexes[k] for k in (start, end)]
        a, b = map(ImageColor.getrgb, colors)
        slots[name+"_fade"] = dict(kind="strip", hex=colors, role=name+" gradient",
                                    rect=[0, y, 128, y+8])
        for x in range(128):
            rgb = tuple(round(v+(w-v)*x/127) for v, w in zip(a, b))
            image.paste(rgb, (x, SIZE[1]-y-8, x+1, SIZE[1]-y))
    block = dict(origin=list(LIVERY_ORIGIN), cell=[CELL, CELL], roles=list(LIVERY_ROLES),
                 rows=[], note="Models use row 0 only. Livery r = every UV inside the block moved up r*16 px.")
    for row, (name, colors) in enumerate(LIVERIES):
        block["rows"].append(dict(name=name, **dict(zip(LIVERY_ROLES, colors))))
        for col, (role, color) in enumerate(zip(LIVERY_ROLES, colors)):
            x, y = LIVERY_ORIGIN[0] + col*CELL, LIVERY_ORIGIN[1] + row*CELL
            slots[f"livery{row}_{role}"] = dict(kind="flat", hex=color, role=f"livery {name} {role}",
                                               rect=[x, y, x+CELL, y+CELL])
    for slot in slots.values():
        if slot["kind"] == "flat":
            paste(image, slot["hex"], slot["rect"])
    image.save(HERE / "palette.png")
    atlas = dict(status="team identity: base livery picked by Barry 2026-12-02", size=list(SIZE),
                 livery=block, slots=slots)
    (HERE / "palette.json").write_text(json.dumps(atlas, indent=2)+"\n")


if __name__ == "__main__":
    main()
