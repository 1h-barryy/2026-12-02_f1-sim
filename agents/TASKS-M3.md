# TASKS-M3.md - Milestone 3 code lane

Last updated: 2026-12-02

The art lane (c-codex/... branches, art/, references/) has its own tasks and manager. This file is the code lane only. Read AGENTS.md Part 0 first, then the Part for the role named in each task, then docs/design.md (v2). Order: M3-C1, M3-C2, M3-C3, M3-C4.

---

## Run rules (unattended runs)

- Create an integration branch `night/<date>` from the latest `origin/main` and push it. Never commit to or merge into `main`; never force-push.
- Each task: its own branch from the integration branch, small commits, `pnpm check` passing, then `git merge --no-ff` into the integration branch and push.
- Review: if you can start a separate review agent with fresh context, use it (task spec + AGENTS.md + docs/design.md + the diff). Otherwise re-read the spec and check every item yourself. Write the result in the log.
- Keep the code simple: build exactly what the spec asks; no extra abstractions, config systems, feature flags, defensive checks for impossible cases, or libraries beyond docs/design.md section 9.1.
- Don't ask questions. Decide using docs/design.md and write the decision in the log.
- Log in `agents/NIGHT-LOG.md` under a new heading "Milestone 3 code lane" (plain-text style): per task, status, branch, what changed, test counts, review result, own decisions, open problems.
- At the end: open a PR from the integration branch into main titled "Milestone 3: code lane" (merge commit, Barry merges), put the summary at the top of the log section, and print it.
- Never touch art/, references/, .claude/skills/, apps/web/public/models/, docs/art-direction.md, docs/asset-list.md, or `apps/web/src/engine/sectorScore.ts` and its test file (Barry's).

---

## M3-C1 - Check-in fixes (role A)

Branch: `a/M3-C1-checkin`. Read design.md sections 5 and 7.

- A break needs no feel. Make `feel` optional on SectorEntry when `isBreak` is true. Drag-to-pit no longer prefills "Okay": it marks the row as a break with no feel; an existing feel is kept. Engine, wear, answer card, sector flash and Your week all handle a break without a feel (a break shows the pit color, not a feel color). Do not edit sectorScore.ts; its signature stays the same.
- Add the two missing engineer lines from design.md section 7: "on pace with your best week" and "a focus item untouched for 3 days" (gentle, optional wording). Priority when several apply: tires, then pit stop tomorrow, then on pace, then focus. Still at most one line per day.
- Tests: a break with no feel saves and counts as a break; drag-to-pit does not invent a feel; each new engineer rule fires and the priority order holds.

## M3-C2 - Tire-mark shader (role B)

Branch: `b/M3-C2-tiremarks`. Read design.md sections 3 and 8. This was Barry's task; it moved to Agent B on 2026-12-02 (see DECISIONS.md).

- Replace the placeholder in `apps/web/src/world/shaders/tireMarksMaterial.ts` with a three.js ShaderMaterial. Each past week leaves a pair of thin rubber lines along the racing line, broken up along the track length by procedural noise so they read as marks, not stripes. Soft edges, dark rubber color from palette.ts.
- Fade: put the math in a plain function `markOpacity(ageInWeeks, quality)` in `shaders/tireMarksFade.ts` and pass the result as a uniform. Older marks are fainter; bad weeks (low quality) fade faster ("Let it go"); marks are gone after a fixed number of weeks. Constants in engine/config.ts or next to the function, each with a one-line comment pointing to design.md.
- In TireMarks.tsx, quality must drive fade speed only. Remove the sideways offset by quality. Give each week a small fixed offset by age so lines don't z-fight.
- Keep draw calls low: at most one mesh per visible week.
- Tests: opacity falls with age; for the same age, lower quality is fainter; zero after the cutoff.
- Screenshot with `?demo=season` showing several weeks of marks. Add a short comment block at the top of the shader explaining each step, so Barry can read it in one sitting.

## M3-C3 - Model loading (role B)

Branch: `b/M3-C3-models`. Read design.md section 8, docs/art-direction.md section 3, art/README.md (scale, palette, COLOR_0).

- Load GLB models from `apps/web/public/models/` by asset name (names from docs/asset-list.md). Apply WORLD_SCALE from scale.ts once at load. Palette texture with nearest filtering; vertex colors (COLOR_0) multiply the palette. If a model file is missing, keep the current grey box. Today the folder is empty, so the app must look exactly as before.
- Car: the player car keeps its named nodes (wheels spin with speed, front kingpins steer, rear upper flap). Ghost cars use one merged mesh with the ghost material (one draw call each), because each car has 9 meshes and 5 full cars would use 45 of the 80 draw-call budget.
- art/README.md "Scene scale" lists where the current grey boxes differ from asset-list sizes. Place models at their asset-list size; adjust positions so nothing overlaps. Do not resize models to fit old boxes.
- Tests: loader helpers (scale applied once, missing file falls back, ghost merge gives one mesh). If Blender is available locally, check with a local export from `art/run.sh` and do not commit it.

## M3-C4 - Season growth data (role A)

Branch: `a/M3-C4-growth`. Read design.md section 5 and docs/asset-list.md section 4 (read only).

- Plain function `seasonUnlocks(weeks)`: one unlock per finished week with 3 or more days that have at least one logged sector, in the asset-list section 4 order. Never decreases, nothing for doing more than 3 days, no streaks.
- Your week page: a short "Garage" list showing unlocked items and how many weeks until the next one (calm wording). The world will use the same function later.
- Tests: counts, order, never decreases, a week with 7 days counts the same as a week with 3.

## B-01 - sectorScore (Barry, with the manager)

Barry implements `sectorScore.ts` until all its `it.todo` tests (turned into real tests) pass. Not part of unattended runs.
