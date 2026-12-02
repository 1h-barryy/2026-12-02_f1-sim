# F1 Interactive World - Asset List and Tiers (v1.1)

**Owner / final approval:** Barry
**Last updated:** 2026-12-02
**Status:** approved to start (2026-12-02). Items marked Open or draft are decided later with Barry.
**Read with:** `art-direction.md` (how things look and how they are checked), `design.md` (what each scene does)

This is the single list of every 3D model the app needs, which tier it is, and how big and detailed it may be. Agents build only what is listed here. A new asset idea goes into a PR or a reference README as a proposal; Barry adds it here.

---

## 1. How to read an entry

Each asset has:
- **Name:** `PREFIX_Name_Variant`. Prefixes: CA car, CH character, PR prop, BL building/structure, BR barrier, EN environment.
- **Tier:** T1, T2 or T3 (section 2).
- **Scene:** where it is seen: garage, pit lane, track, podium.
- **Job:** what it does for the user. If an asset has no job, it should not exist.
- **Size:** W x H x D in real meters (W = side to side, H = height, D = depth/length), toy proportions. Starting values; `art/asset-standards.md` confirms them against the scene.
- **Max tris:** a ceiling, not a target.
- **Priority:** P0 test batch, P1 needed for the full diorama, P2 season growth unlock, P3 optional.

## 2. Tiers

The look is soft and rounded (Bruno Simon-like): no hard edges, and transitions come from shading first and geometry second. Tiers decide how much detail, color and rounding an asset gets.

### T1 - Hero and interactive
What: things the user looks at closely or touches: the car, podium, trophies, the mechanic, garage items that show progress.
- Rounding: silhouette edges the main camera sees are rounded (bevel 2-3 segments with weighted normals).
- Color: up to 8 palette cells plus gradient strips. Small color details are allowed (stripes, trims, numbers as geometry insets).
- Detail: real detail is allowed where the eye goes, but large surfaces stay calm.
- Shading: smooth or weighted normals, baked AO and a soft light gradient in vertex colors.

### T2 - Mid
What: supporting objects near the action: garage building, pit equipment, tire stacks, sector gates, start/finish gantry.
- Rounding: 1-segment bevel, or shading-only rounding, only on edges facing the camera.
- Color: up to 4 palette cells, one gradient strip allowed.
- Detail: shape only; no small parts that are lost at overview zoom.
- Shading: same as T1.

### T3 - Background
What: things that fill the world and should recede: barriers, tire walls, grandstands, trees.
- Rounding: no bevels. Soft look comes from smooth shading and AO only.
- Color: 1-2 palette cells, low saturation (one gradient strip allowed for ground-to-top fades).
- Detail: none. Modular pieces must tile without visible seams.
- Shading: smooth shading and baked AO.

### Not models (stay procedural in code)
- Track surface, kerbs, pit lane surface and markings, start/finish line paint, ground and grass, sky and lighting.
- Sector color flashes on the track, tire marks (Barry's shader), confetti, the tire bar and all 2D UI.

## 3. Assets by scene

### 3.1 Car

- CA_Car_Hero
  - Tier: T1
  - Scene: everywhere
  - Job: the user's week; ghosts reuse the same mesh with the ghost material
  - Size: about 2.0 x 1.0 x 5.0 (wheels 15-20% oversized, body shortened)
  - Max tris: 4,000
  - Priority: P1
  - Notes: one mesh, no separate wheels unless they spin (they should: wheels as separate named nodes). Livery parts are separate named nodes so growth can switch them on.
  - Notes: modern ground-effect F1 car (2022-2026 era shapes: sidepod undercuts, floor edge, wing endplates), smooth low poly with visible aero detail, original design.
  - Named nodes: 4 wheels (spin), 2 front steering pivots, rear wing flap (hinge pivot), front wing flap (hinge pivot), rear light.
  - Made by the pipeline for now (decided 2026-12-02). As the most important asset it gets its own detailed brief: more instructions, more detail and color detail than any other T1 asset. Hand-made in Maya stays a later option.

### 3.2 Garage (home screen)

- BL_Garage_A
  - Tier: T2
  - Scene: garage
  - Job: home of the team; the room that fills up over the season
  - Size: about 8 x 5 x 10, open front, interior visible from the garage camera
  - Max tris: 1,500
  - Priority: P1
  - Notes: empty but warm in week 1; keep clear floor and wall space for growth items (section 4)
- PR_TrophyShelf_A
  - Tier: T1
  - Scene: garage
  - Job: shows every podium so far
  - Size: about 2.4 x 1.8 x 0.5
  - Max tris: 300
  - Priority: P1
  - Notes: slots for at least 10 trophies
- PR_Trophy_A
  - Tier: T1
  - Scene: podium, garage shelf
  - Job: the reward for a top-3 week
  - Size: about 0.25 x 0.5 x 0.25
  - Max tris: 200
  - Priority: P1
  - Notes: one mesh; P1/P2/P3 differ only by palette cell (gold, silver, bronze), so the palette needs three metal-look cells

### 3.3 Pit lane

- PR_TireStack_A
  - Tier: T2
  - Scene: pit lane, garage
  - Job: says "pit stop" at a glance; also the pipeline smoke test
  - Size: about 0.7 x 1.0 x 0.7 (4 tires)
  - Max tris: 300
  - Priority: P0
- PR_TrolleyJack_A
  - Tier: T2
  - Scene: pit lane, garage
  - Job: pit box dressing; growth item
  - Size: about 0.5 x 0.4 x 1.4
  - Max tris: 300
  - Priority: P2
- PR_Toolbox_A
  - Tier: T2
  - Scene: garage
  - Job: growth item
  - Size: about 0.8 x 1.0 x 0.5
  - Max tris: 300
  - Priority: P2
- PR_PitBoard_A
  - Tier: T1
  - Scene: pit lane
  - Job: the drag-to-pit target; shows where the car goes for a break
  - Size: about 1.2 x 2.0 x 0.1 (board on a pole)
  - Max tris: 150
  - Priority: P1
  - Notes: the board face is a separate named node so code can highlight it during a drag

### 3.4 Track side

- BR_TireWall_A
  - Tier: T3
  - Scene: track
  - Job: edges the track and frames the corners
  - Size: 2.0 module length x about 0.8 x 0.8
  - Max tris: 200
  - Priority: P0
  - Notes: must tile in a straight line and bend around a curve without gaps (pivot at the start end, bottom)
- BR_Barrier_A
  - Tier: T3
  - Scene: track
  - Job: edges the straights
  - Size: 2.0 module length x about 0.9 x 0.6
  - Max tris: 150
  - Priority: P1
- BL_SectorGate_A
  - Tier: T2
  - Scene: track
  - Job: marks the start of sector 1, 2 and 3 (morning, afternoon, evening)
  - Size: about 12 x 5 x 0.8 (spans the track)
  - Max tris: 400
  - Priority: P1
  - Notes: the sign panel is a separate named node so code can tint it with the sector color; sector number as geometry, not a texture
- BL_StartFinish_A
  - Tier: T2
  - Scene: track
  - Job: start/finish gantry with lights; where every lap and the race end
  - Size: about 14 x 6 x 1.0
  - Max tris: 600
  - Priority: P1
  - Notes: the 5 lights are separate named nodes for the start animation
- BL_Grandstand_A
  - Tier: T3
  - Scene: track
  - Job: makes the track feel like an event
  - Size: about 12 x 5 x 6
  - Max tris: 800
  - Priority: P1
  - Notes: crowd as simple color blocks, no people meshes
- EN_Tree_A, EN_Tree_B, EN_Tree_C
  - Tier: T3
  - Scene: track, around the diorama
  - Job: soft shapes that contrast the hard track
  - Size: about 3 x 5 x 3, variants differ in shape and height
  - Max tris: 250 each
  - Priority: P1

### 3.5 Podium

- PR_Podium_A
  - Tier: T1
  - Scene: podium
  - Job: the top-3 celebration at the end of a good week
  - Size: about 4.5 x 1.5 x 1.6 (three steps)
  - Max tris: 1,000 (podium plus trophy at most 1,200)
  - Priority: P0
  - Notes: step numbers 1, 2, 3 as geometry insets; rounded top edges

### 3.6 Characters

- CH_Crew_A
  - Tier: T1
  - Scene: garage, pit lane
  - Job: the mechanic who pats the car after a DNF and works the pit stop
  - Size: 1.8 m tall, toy proportions (big head and hands)
  - Max tris: 800
  - Priority: P1 (one mechanic), more crew in P2
  - Notes: minimal rig by Barry; variants by palette only
- Open: DNF "towed back": a small tow truck (new T2 asset, P2) or two crew pushing the car (no new asset). Recommended: crew pushing.

## 4. Season growth unlocks (P2, draft)

One unlock per week with 3+ check-in days, in this order. Growth never depends on position. The exact list is approved by Barry after the reference images.

1. Tire stack in the garage corner (reuses PR_TireStack_A)
2. Toolbox (PR_Toolbox_A)
3. Second crew member (CH_Crew_A variant)
4. Livery stripe on the car (CA_Car_Hero livery node)
5. Trolley jack (PR_TrolleyJack_A)
6. Team flag or banner on the garage wall (new T2 asset, to add)
7. Timing screen in the garage (new T2 asset, to add)
8. Third crew member (CH_Crew_A variant)
9. Livery number on the car
10. Garage lights or neon team sign (new T2 asset, to add)

Trophies are not unlocks: they come from podiums and always go on the shelf.

## 5. Scene budget check

Everything listed in P0 and P1, with 10 barrier modules, 20 tire wall modules, 3 sector gates, 8 trees, 10 trophies and 5 cars (player plus 4 ghosts), comes to about 36k triangles at full budget (the 5 cars are 20k of that). The scene limit is 150k (art-direction section 4), so there is room for growth items and later detail.

## 6. What the reference images must cover

For each shot below, show T1 detail clearly and let T3 recede. Same team identity in every image.
1. Garage, week 1 (empty, warm) and garage, week 10 (full of growth items)
2. Pit lane with the car in the pit box and the pit board
3. Track overview: sector gates, start/finish, grandstand, tire walls, the car and see-through ghost cars
4. Podium with trophy
5. Close-up of the hero car (the most important single image)
6. One mood image: the same diorama in evening light

## 7. Proposed, not approved

- Marshal with flag (T2).
- TV helicopter or blimp circling (T3, ambient motion).
