# F1 Interactive World - Art Direction & Art Checks (v1.0)

**Owner / final art approval:** Barry
**Last updated:** 2026-12-02
**Applies to:** every model, material, scene and screen in the app

The goal is a Bruno Simon-level sense of craft: a small world that feels **made**, not assembled. This doc says what that means in concrete, checkable terms, and how agents prove their work meets it before Barry reviews it.

---

## 1. Style in one paragraph

A miniature F1 paddock on a tabletop. Big, clean, flat color fields; chunky toy proportions; small chamfers on every hard edge so light catches them; soft baked shadows that give simple shapes weight; a restrained palette with one loud team color. Detail is rare and deliberate, concentrated where the eye should go (the car, the pit box, the podium). Playful, never childish. Nothing photoreal, no noise textures, no random asset-pack look.

## 2. Reference board

Agents use references to **extract a principle**, never to copy a design. Each reference has one job.

### 2.1 Visual craft

- **Bruno Simon's portfolio** (bruno-simon.com)
  - Take this: The core target: flat color blocks, baked lighting giving soft weight, toy-car physicality, playful object interactions, world as interface
  - Don't take: His specific car, layout, branding
- **Messenger by Abeto** (messenger.abeto.co)
  - Take this: A tiny cohesive world that feels alive through small ambient motion; restraint in palette
  - Don't take: Planet layout, characters
- **art of rally**
  - Take this: Stylized low-poly cars that still read as fast and mechanical; top-down diorama framing; color-graded mood per location
  - Don't take: Rally theme specifics
- **Lonely Mountains: Downhill**
  - Take this: How flat-shaded low poly gets depth from lighting and value, not texture
  - Don't take: Terrain style
- **Mini Motorways**
  - Take this: Interface and world are the same thing; flat color, perfect legibility at a glance
  - Don't take: 2D style
- **Townscaper**
  - Take this: Charm from proportion and small details (chamfers, trims) on simple modular pieces
  - Don't take: Procedural town logic
- **Monument Valley**
  - Take this: Palette discipline, color as mood per scene
  - Don't take: Architecture

### 2.2 Product / UX

- **Finch**: Daily check-in that feels light and caring, not like a form
- **Duolingo**: Onboarding-by-doing, celebration timing, game feel without feeling like a game
- **Apple Fitness rings**: One glanceable state you understand in a second
- **Strava**: Comparing against your own past efforts (segments ~ ghosts)
- **F1 TV timing tower / broadcast graphics**: Information layout ideas only: position tower, gap readouts, team radio subtitles. Rebuild in our own style, no logos or typefaces copied

### 2.3 How references are used (iteration loop)

1. **Collect:** two kinds of references go in `references/`:
   - **Existing work** (screenshots of the references above), each with a one-line note: *what idea this shows*.
   - **Generated reference images** from Agent R, showing what *our* app could look like. Barry picks favorites; picked images guide the palette and the first models.
2. **Extract:** write the principle as a rule in this doc (sections 3-4), so it becomes testable.
3. **Apply:** build our version.
4. **Compare:** contact sheet places our render beside 2-3 references (section 5.3). The question is "does ours hold up next to these in craft?", not "does it look the same?"
5. **Decide:** Barry approves, or writes one concrete note per issue. The note becomes a rule or a spec change.

## 3. Global style rules

### 3.1 Palette
- **One palette texture** `art/palette/palette.png` (e.g. 16x16 cells of 8 px) + `palette.json` mapping slot names -> hex -> role.
- 12-16 working colors max:
  - **Team primary** (the one loud color), **team secondary**, **team accent**
  - **Asphalt**, **kerb red**, **kerb white**, **grass**, **run-off**
  - **Concrete light/dark** (buildings), **metal** (pit equipment)
  - **Sky/ambient** colors (not on meshes)
  - **Ghost** tint (used with transparency)
- Every mesh's UVs land on palette cells. No other textures on the base color channel.
- Saturation rule: only team colors and kerbs are high-saturation. Environment stays mid/low saturation so cars pop.

### 3.2 Form
- **Chunky toy proportions.** Wheels ~15-20% oversized relative to a real F1 car; body slightly shortened. The car should read as a toy you'd pick up.
- **Chamfer every hard silhouette edge** (one bevel segment, ~2-4% of the object's smallest dimension). This is the single biggest "crafted vs assembled" signal.
- **Flat shading** with hard normals on chamfers; no smooth-shaded blobs.
- **Silhouettes first:** every asset must be identifiable as a black silhouette at 64 px.
- **Detail budget:** large surfaces stay clean. Detail clusters at hero spots: car (livery stripes, wing endplates, tire sidewalls), pit box (tools, tire stacks), podium.

### 3.3 Lighting & materials
- Unlit/flat-shaded base + **baked AO into vertex colors** (multiplied over palette albedo) for static assets.
- One **directional light with soft shadows** for moving objects (cars, crew). Hemisphere light for fill.
- Time of day / weather changes **light color and sky**, never asset colors.
- No PBR roughness/metal maps in v1. Material count per asset: 1.

### 3.4 Scale & units
- 1 unit = 1 m in source files; the world is a diorama, so track length is compressed (one lap fits on screen at overview zoom).
- Reference sizes live in `art/specs/` and are the only truth for dimensions.

### 3.5 Motion
- Everything that moves has ease-in/out; nothing linear except wheels.
- Ambient motion is small and constant (flags, crew idle, heat shimmer). It makes the world feel alive without distracting.
- Celebrations are short (<= 4 s) and skippable.

## 4. Per-asset-family specs (starting budgets)

- Hero car
  - Tri budget: <= 4,000
  - Notes: Hand-modeled; 2-3 LODs not needed at this budget
- Ghost car
  - Tri budget: same mesh as hero
  - Notes: Ghost material: tint + 35-50% opacity + subtle fresnel rim
- Track segment (straight/curve)
  - Tri budget: <= 300
  - Notes: Kerbs as separate chamfered blocks, alternating palette cells
- Barrier / tire wall module
  - Tri budget: <= 200
  - Notes: Modular 2 m length
- Garage module
  - Tri budget: <= 1,500
  - Notes: Open front, interior visible from main camera
- Pit equipment props
  - Tri budget: <= 300 each
  - Notes: Tire stacks, jacks, wheel guns, toolbox
- Grandstand module
  - Tri budget: <= 800
  - Notes: Crowd as simple color blocks, no people meshes
- Trees / greenery
  - Tri budget: <= 250
  - Notes: Stylized, 2-3 variants
- Podium + trophy
  - Tri budget: <= 1,200 total
  - Notes: Hero detail allowed
- Crew figure
  - Tri budget: <= 800
  - Notes: Minimal rig (Barry)

**Scene budgets (in the browser, also on a phone browser):** at most 150k triangles visible, at most 80 draw calls, one palette texture, 55+ frames per second on a laptop and smooth on a recent phone.

## 5. Verification pipeline

Like the environment-asset pipeline from Birdie's Chirp: **hard gates are automated, taste is reviewed.** An agent may not mark an art task done without attaching the gate report and contact sheet.

### 5.1 Level 1 - Asset hard gates (automated, `art/verify/check_asset.py`, headless Blender)

- Spec match: Bounding box within ±5% of `art/specs/<asset>.yaml` dims
- Pivot: At spec location (e.g. bottom-center for props, track-centerline origin for segments)
- Transforms: Scale and rotation applied
- Tri budget: within the family budget (section 4)
- Topology: No non-manifold edges on closed props, no loose verts, no zero-area faces, normals consistent
- Material: Exactly one material, using `palette.png`
- **Palette UVs**: Every UV island fits inside a single palette cell (with 1 px inset); every used cell exists in `palette.json`
- Chamfers: Hard silhouette edges have a bevel (heuristic: no edges with dihedral angle > 75° and length > 20% of bbox without an adjacent bevel face). Warn-only; reviewed in Level 2
- Naming: `family_name_variant` convention; mesh and file names match
- Export: GLB loads in three.js (`gltf-validator` with 0 errors), each approved .glb must be under 500 KB
- Combined size: all files in `apps/web/public/models/` together must be under 10 MB.
- Texture: the palette is the only texture an approved asset may use.
- Source files: each hand-made source must be under 20 MB. Never commit .blend files. This repo uses no Git LFS.

Output: `art/reports/<asset>/gates.json` + pass/fail summary.

### 5.2 Level 2 - Render checks (automated renders, partly scored)

Standard local render rig in `art/verify/render_rig.blend`: fixed lights, fixed camera set, neutral background.

- Turntable
  - How: 4 angles + 3/4 hero view
  - Pass: Produced (for review)
- **Albedo palette compliance**
  - How: Render a flat albedo pass, quantize
  - Pass: 100% of object pixels within ΔE < 2 of a palette color
- **Silhouette**
  - How: Black-on-white render at 64 px and 256 px
  - Pass: Produced; reviewer confirms identifiable
- **Value structure**
  - How: Grayscale lit render; luminance histogram
  - Pass: Darkest-to-lightest spread >= 0.5 (no muddy mid-gray assets)
- Scale check
  - How: Asset beside the hero car and a 1.8 m crew figure
  - Pass: Produced (for review)

### 5.3 Level 3 - Contact sheet (automated assembly, human judged)

`art/verify/contact_sheet.py` produces one PNG per asset or batch:
- Row 1: turntable + hero view
- Row 2: silhouette 64/256, grayscale value render, albedo pass
- Row 3: asset in context (canonical scene shot) **beside 2-3 references** from section 2 chosen for that family
- Footer: gate results, tri count, file size

### 5.4 Level 4 - Scene checks (in the browser)

- Canonical shots
  - How: Screenshots of the web app at fixed camera views: garage, pit lane, track overview, podium, ghost race mid-week
  - Pass: Compared with the last approved screenshots; any visible change is either fixed or re-approved by Barry
- Performance
  - How: On-screen debug readout (frames per second, draw calls, triangles)
  - Pass: Scene budgets (section 4)
- Readability
  - How: Show 5 people the world with no explanation and ask "how is this person's week going?"
  - Pass: 4 of 5 get it right

### 5.5 Level 5 - Barry's review

Barry reviews the contact sheet (assets) or canonical shots (scenes) and scores the review table in section 6. **Only Barry can mark an art item `approved`.** Approved assets move to `apps/web/public/models/`; approved scene screenshots become the new comparison images.

## 6. Art review rubric (1-5 each)

- Color-block clarity: Large flat fields, clear palette roles, team color pops, environment recedes
- Craft signals: Chamfers catch light, proportions feel intentional, no default-primitive look
- Detail placement: Detail only at hero spots; large surfaces calm
- Silhouette & readability: Identifiable instantly at thumbnail size
- Cohesion: Looks like it was made by the same hand as every other approved asset
- Charm: Toy-like, invites touch, not childish

**Pass:** no criterion below 3, average >= 4. Each score below 4 comes with one concrete, actionable note.

## 7. IP rules

- No real F1 team names, liveries, sponsor logos, driver names/numbers, F1 logo or official typefaces.
- Our team gets an original name, color set and mark (open question in `design.md` section 11).
- Reference screenshots stay in `art/references/` for internal use only and never ship in the app.
