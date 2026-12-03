# Art pipeline

Build listed assets in Blender meters. docs/asset-list.md owns dimensions, tiers and budgets. Copy each approved entry into art/specs/<asset>.json. The environment cells derive from apps/web/src/world/palette.ts. The team colors live in the livery block (see Liveries).

## Scene scale

Scene.tsx gives the car body length as 0.85 world units. The wheels fit inside that length. The hero spec is 5.0 m long, so WORLD_SCALE = 0.85 / 5.0 = 0.17 world units per meter. Apply it once at model load. Dimensions below are width x height x depth. Differences are measured minus listed, in meters.

- Car body alone: 0.43 x 0.25 x 0.85 units = 2.53 x 1.47 x 5.00 m. The four wheel centers are at x = +/-0.25 and each wheel is 0.13 wide. The assembled bounds are 0.63 x 0.315 x 0.85 units = 3.71 x 1.85 x 5.00 m. Compared with 2 x 1 x 5 m, the assembled car differs by +1.71, +0.85, 0 m.
- Road: offsets -0.8 to +0.8 give 1.60 units = 9.41 m. The list specifies a 12 m sector gate and 14 m start gantry, leaving 2.59 m and 4.59 m total span beyond the road. There is no listed road width.
- Garage: rear wall 3 x 1.4 x 0.14, two side walls 0.12 x 1.4 x 1.7, roof 3.25 x 0.12 x 2. The union is 3.25 x 1.51 x 2.02 units (rear z = -0.24, roof front z = 1.78), or 19.12 x 8.88 x 11.88 m. Compared with 8 x 5 x 10 m, differences are +11.12, +3.88, +1.88 m.
- Podium: centers x = 0.5, 2, 3.5 with 1.4-wide steps, heights 0.7, 1, 0.45 and depth 1.05. Total 4.40 x 1 x 1.05 units = 25.88 x 5.88 x 6.18 m. Compared with 4.5 x 1.5 x 1.6 m, differences are +21.38, +4.38, +4.58 m.
- Ground slab 20 x 0.48 x 12 units, pit apron 6 x 0.04 x 1.15, pit box 1.15 x 0.012 x 0.85. These procedural blocks have no asset-list dimensions.
- index.tsx sets a 38-degree vertical field of view and initial eye (11,17,19). Scene.tsx aims track at (0,0,0), garage from (-2,2.7,9) at (-3,0.3,1), podium from (6,4,8) at (2,0.6,0.95). Camera distances range from 4 to 34 units. The review proxy converts measured blocks to meters and crops the track view at the asset.

These measurements document the current scene for its future rebuild.

## Generator contract

- Read spec dimensions as [width, height, depth]. Blender X is width, Y is depth, Z is up. Use bottom-center as origin unless specified. Tire wall starts at minimum X, bottom, centered across depth. Named-node pivot arrays are Blender XYZ meters relative to the root. Pivot tolerance is 1 mm. The default dimension tolerance is 5 percent per axis.
- Name the single root after the spec, and mesh data after its object. Child names use the asset prefix or exact names from named_nodes. Keep closed props watertight. Set closed to false only for intentionally open surfaces. Each references entry is a filename relative to references/.
- A generator receives absolute SPEC and GLB paths after Blender's -- separator. Add Path(__file__).resolve().parent to sys.path, import common, call reset(), and build from named meter constants. Apply rotation and scale. Assign palette_material() to every mesh. Use bevel() where appropriate, then palette_uv(obj, slot, faces) for each surface. Finish with bake_light(mesh_objects) and export_glb(output_path).
- COLOR_0 combines ambient occlusion with a soft sky gradient based only on the up component of the normal (n.z). Rotating a module around the vertical axis preserves its bake. The real-time light supplies the key direction.
- palette.json rectangles use pixels from the lower left with exclusive upper bounds. Keep a full pixel inside each border. The base texture uses nearest sampling. Gradients have their own strip budgets. Each model has one material and multiplies its palette by COLOR_0.
- Sources and the palette go in git. Exports, review renders, reports, the local environment and cache are ignored. Only approved GLBs go into apps/web/public/models/.

## Liveries

palette.png is 192 x 72 px. The livery block sits at x 128-192, y 0-64 (pixels from the lower left): 4 rows of 4 cells, 16 px each. Columns are the roles body, accent, trim and wing. Row 0 is the base team livery (silver, signal red, graphite, white); rows 1-3 are the special liveries (mint, scarlet, emerald). palette.json records the block under "livery" and each cell as a livery<row>_<role> slot.

- Models map livery faces into row 0 only. Tires, floor, halo, suspension and the rain light use normal cells (ink, graphite, red), which never change.
- To show livery r, the app moves every UV that falls inside the block up r rows, and leaves all other UVs alone. glTF UVs start at the top left, so in three.js: for each vertex with u >= 128/192, set v = v - r * 16/72. Do it once per livery on a cloned geometry (or in the vertex shader with the same u test). Shifting the whole texture would also recolor the tires and halo.
- The car's growth parts (CA_Car_A_LiveryStripe and CA_Car_A_LiveryNumber) use the same livery cells, so they follow the switch.

## Car parts

The hero car is two scripts: art/generators/car_parts.py builds everything shared (chassis, nose, wings, wheels, halo, floor, airbox, DRS flap, growth parts) and art/generators/CA_Car_A.py adds only its sidepods and sidepod stripes. CA_Car_M will be another sidepod script calling car_parts.build(). The spec lists every named node and pivot; car_parts checks the pivots against the spec before export. The DRS flap rests closed; it opens by rotating -28 degrees about X at its hinge (the leading edge rises).

## Commands

From the repository root, select python3 with Pillow (or art/.venv/bin/python). See docs/SETUP.md for installation. The runner locates Blender via BLENDER_BIN, the macOS application bundle, then PATH.

    python3 art/palette/make_palette.py
    art/run.sh PR_TireStack_A
    art/run.sh CA_Car_A
    pnpm check

The three P0 specs are ready. The build command becomes available for each asset when its generator is added. The runner invokes these stages with absolute paths. To repeat an individual stage on Mac or Linux, set the paths first:

    ART="$(pwd)/art"
    NAME=PR_TireStack_A
    SPEC="$ART/specs/$NAME.json"
    GLB="$ART/exports/$NAME.glb"
    REPORT="$ART/reports/$NAME"
    B="${BLENDER_BIN:-/Applications/Blender.app/Contents/MacOS/Blender}"
    [ -x "$B" ] || B=blender
    "$B" -b --factory-startup --python-exit-code 1 -P "$ART/generators/$NAME.py" -- "$SPEC" "$GLB"
    "$B" -b --factory-startup --python-exit-code 1 -P "$ART/verify/check_asset.py" -- "$SPEC" "$GLB" "$REPORT"
    "$B" -b --factory-startup --python-exit-code 1 -P "$ART/verify/render.py" -- "$SPEC" "$GLB" "$REPORT"
    python3 "$ART/verify/contact_sheet.py" "$SPEC" "$REPORT"

Read gates.json for dimensions, triangle and byte counts, failed gates and split-normal edge warnings. render.json records the object-only grayscale spread and worst albedo Delta E 2000. Every tier requires Delta E < 2. A spread below 0.5 fails T1 and raises a warning for T2 and T3. A failed check still produces a contact sheet with a red banner and the runner exits 1. Inspect contact.png at thumbnail size and attach it with the gate report. Barry reviews each new family.
