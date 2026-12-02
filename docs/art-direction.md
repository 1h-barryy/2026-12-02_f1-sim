# F1 Interactive World - Art Direction & Art Checks (v1.1)

**Owner / final art approval:** Barry
**Last updated:** 2026-12-02
**Applies to:** every model, material, scene and screen in the app

The goal is a Bruno Simon-level sense of craft: a small world that feels **made**, not assembled. This doc says what that means in concrete, checkable terms, and how agents prove their work meets it before Barry reviews it.

---

## 1. Style in one paragraph

Tactile diorama low poly. A miniature F1 paddock on a tabletop draws on Bruno Simon and Circuit Superstars. Bold, saturated, high-contrast color blocks frame soft, smooth forms. Detail belongs on hero pieces. Soft light and baked ambient occlusion (AO) give simple shapes weight. "Minimal form, rich juice" means investing craft in motion, small mechanical animations and effects. The miniature feels playful, never childish or photoreal.

## 2. Reference board

Agents use references to **extract a principle**, never to copy a design. Each reference has one job.

### 2.1 Visual craft

- **Bruno Simon's portfolio** (bruno-simon.com)
  - Take this: The core target: flat color blocks, baked lighting giving soft weight, toy-car physicality, playful object interactions, world as interface
  - Don't take: His specific car, layout, branding
- Circuit Superstars
  - Take its toy-car racing readability from a high camera and chunky track pieces.
  - Leave its cars and tracks with their creators.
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

1. **Collect:** two kinds of references go in repo-root `references/`:
   - **Existing work** (screenshots of the references above), each with a one-line note: *what idea this shows*.
   - **Generated reference images** by Barry, showing what *our* app could look like. Barry picks favorites; picked images guide the palette and the first models.
2. **Extract:** write the principle as a rule in this doc (sections 3-4), so it becomes testable.
3. **Apply:** build our version.
4. **Compare:** contact sheet places our render beside 2-3 references (section 5.3). The question is "does ours hold up next to these in craft?", not "does it look the same?"
5. **Decide:** Barry approves, or writes one concrete note per issue. The note becomes a rule or a spec change.

## 3. Global style rules

### 3.1 Palette

Use bold saturated fields like Bruno Simon. Value, hue contrast and area establish hierarchy. The car must be the first thing you see. Use at most 16 working colors. The shared palette.png contains flat cells (including gold, silver and bronze) and gradient strips for team primary, asphalt, grass, ground and light-to-shadow neutral. Each UV island stays inside one cell or strip with a one-pixel inset.

### 3.2 Form

Smooth low poly. Keep wheels 15-20% oversized and the car body slightly shortened. Forms must read in silhouette at 64 px. Avoid hard facets and sharp edges that read as lines. Use smooth or weighted normals, baked AO, soft vertex lighting and gradient strips first. Add rounded bevels where the silhouette needs them, using the fewest faces that keep the form soft. Concentrate detail on hero pieces. Follow asset-list.md section 2 for rounding, color and detail per tier.

### 3.3 Lighting and materials

Bake ambient occlusion and a soft sky gradient into COLOR_0. The gradient depends only on the up component of the normal (n.z), so the bake stays consistent when modules rotate around the vertical axis. The real-time light supplies the key direction. The runtime multiplies vertex colors over the palette (vertexColors). Use one material per model and no PBR maps. Give moving objects a directional light with soft shadows and hemisphere fill. Change sky and light colors for weather and time of day.

### 3.4 Scale and units

Build in real meters with toy proportions. The app scales all models with one WORLD_SCALE. Never scale an export to fix its size.

### 3.5 Motion
- Everything that moves has ease-in/out; nothing linear except wheels.
- Ambient motion is small and constant (flags, crew idle, heat shimmer). It makes the world feel alive without distracting.
- Celebrations are short (<= 4 s) and skippable.
- Moving parts are separate named nodes with the pivot at the hinge (wheels, steering, wing flaps, lights, flags), listed in the asset's spec.
- Effects: VFX style (stylized 2D sprites or more realistic smoke) is open. No VFX in models.

## 4. Asset and scene budgets

Every asset, its tier and budget: asset-list.md section 3.

**Scene budgets (in the browser, also on a phone browser):** at most 150k triangles visible, at most 80 draw calls, one palette texture, 55+ frames per second on a laptop and smooth on a recent phone.

## 5. Verification pipeline

Like the environment-asset pipeline from Birdie's Chirp: **hard gates are automated, taste is reviewed.** An agent may not mark an art task done without attaching the gate report and contact sheet.

### 5.1 Level 1 - Asset hard gates (automated, `art/verify/check_asset.py`, headless Blender)

- Spec match: Read art/specs/<asset>.json. Fields are name, family, tier, size_m [w,h,d], tolerance, pivot, tri_max, max_palette_cells, named_nodes [{name, pivot}] and references. Check bounds against its fractional tolerance.
- Pivot: At spec location (e.g. bottom-center for props, track-centerline origin for segments)
- Transforms: Scale and rotation applied
- Tri budget: within the family budget (section 4)
- Topology: No non-manifold edges on closed props, no loose verts, no zero-area faces, normals consistent
- Material: Exactly one material, using `palette.png`
- **Palette UVs**: Every UV island fits inside a single flat cell or gradient strip (with 1 px inset); every used cell exists in `palette.json`
- Hard edges (warning only): list T1/T2 edges with split normals and a dihedral angle above 60 degrees.
- Naming: `family_name_variant` convention; mesh and file names match
- Export: GLB reimports in headless Blender, each approved .glb must be under 500 KB
- Combined size: all files in `apps/web/public/models/` together must be under 10 MB.
- Texture: the palette is the only texture an approved asset may use.
- Source files: each hand-made source must be under 20 MB. Never commit .blend files. This repo uses no Git LFS.

Output: `art/reports/<asset>/gates.json` + pass/fail summary.

### 5.2 Level 2 - Render checks (automated renders, partly scored)

art/verify/render.py builds the rig each run with fixed lighting, cameras and neutral background.

- Turntable
  - How: 4 angles + 3/4 hero view
  - Pass: Produced (for review)
- **Albedo palette compliance**
  - How: Render flat albedo with vertex colors off and without antialiasing
  - Pass: Every object pixel within Delta E 2000 < 2 of a pixel color in palette.png
- **Silhouette**
  - How: Black-on-white render at 64 px and 256 px
  - Pass: Produced; reviewer confirms identifiable
- **Value structure**
  - How: Grayscale lit render; luminance histogram
  - T1 requires darkest-to-lightest spread >= 0.5. For T2 and T3 a spread below 0.5 is a review warning.
- Scale check
  - How: Asset beside the hero car and a 1.8 m crew figure
  - Pass: Produced (for review)

### 5.3 Level 3 - Contact sheet (automated assembly, human judged)

`art/verify/contact_sheet.py` produces one PNG per asset or batch:
- Row 1: turntable + hero view
- Row 2: silhouette 64/256, grayscale value render, albedo pass
- Row 3: asset in the measured scene proxy beside references named in its spec. Leave a labeled empty slot if none are available.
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
- Craft signals: Forms read soft and rounded, light rolls across edges, proportions feel intentional, no default-primitive look
- Detail placement: Detail only at hero spots; large surfaces calm
- Silhouette & readability: Identifiable instantly at thumbnail size
- Cohesion: Looks like it was made by the same hand as every other approved asset
- Charm: Toy-like, invites touch, not childish

**Pass:** no criterion below 3, average >= 4. Each score below 4 comes with one concrete, actionable note.

## 7. IP rules

- No real F1 team names, liveries, sponsor logos, driver names/numbers, F1 logo or official typefaces.
- Our team gets an original name, color set and mark (open question in `design.md` section 11).
- Reference screenshots stay in repo-root `references/` for internal use only and never ship in the app.
