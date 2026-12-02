# AGENTS.md - Who does what

**Last updated:** 2026-12-02

Agents are named by **role letter**, not by tool. Your prompt tells you which role you are, for example:

> *"You are Agent B (World). Read AGENTS.md Part 0 and Part B, then do task M1-02."*

Read **Part 0** (everyone) and **your own Part**. Skip the rest unless your task touches it.

- **A - App & Data**
  - What it does: Project setup, CI, data and saving, race engine (except Barry's part), all 2D screens, tests
  - Tool (current plan): Codex
- **B - World**
  - What it does: The 3D scene as code: track, car movement, ghosts, race playback, camera, podium animation
  - Tool (current plan): Claude Code
- **C - Art**
  - What it does: 3D models: Blender scripts, palette, `.glb` exports, art checks
  - Tool (current plan): Claude Code **and** Codex on the same first task, then Barry picks
- **R - References**
  - What it does: Reads the design and generates reference images for Barry to review
  - Tool (current plan): An agent that can generate images
- **Barry**
  - What it does: `lapScore.ts`, the tire-mark shader, art approval, merging
- **Manager**
  - What it does: Writes tasks and prompts, reviews PRs, keeps the docs up to date
  - Tool (current plan): Planning chat

---

## Part 0 - Rules for everyone

**Who decides**
- **Barry** has the final say on the product and the art, and is the only one who approves art and merges into `main`.
- **The manager** writes tasks, reviews work, and decides any new tool, library or skill.
- **You** do one task at a time, inside your own folders, and show proof that it works.

If a task conflicts with the docs or seems wrong, stop and say so in your PR. Don't guess.

**Read first:** `docs/design.md`. Roles B, C and R also read `docs/art-direction.md`.

**Rules**
1. **Only change files in your own folders** (listed in your Part). You can read anything.
2. **No new libraries, tools or skills** beyond `design.md` section 9.1 and your task. Need one? Ask in your PR under "Needs Barry".
3. **Shared data types** (`apps/web/src/data/types.ts`) belong to Agent A. Others ask for changes, they don't edit.
4. **Never write inside Barry's files** (`apps/web/src/engine/lapScore.ts`, `apps/web/src/world/shaders/tireMarks*`) except where the task says to create a placeholder.
5. **No files over 20 MB** in git.
6. One task = one branch = one pull request. Branch name: `<role>/<task-id>-<short-name>`, e.g. `a/M1-01-setup`. Use your own copy of the repo (git worktree) so agents never step on each other.
7. Keep files minimal: when a task or asset is approved, delete the extra files you made (temp renders, failed variants, scratch scripts). Keep only the fewest files that can regenerate everything.

**Done means**
1. Everything the task asks for works.
2. `pnpm check` passes (lint, type check, tests, build).
3. New logic has tests; visual work has screenshots.
4. A pull request is open, and its description is your **report** (format below).

If you can't open a pull request, print the report at the end of your chat instead. Barry will pass it to the manager.

**Report format** (PR description, or end of chat):
```
Task: <task ID> · Role: <A/B/C/R> · Tool: <Claude Code / Codex / ...>
Status: done / partly done / blocked
What changed: <3–8 short bullets>
How I checked it: <commands run and results; screenshots if visual>
Different from the task: <nothing, or what and why>
Problems / risks: <...>
Needs Barry: <decisions, approvals, anything you need>
```

**Style**
- TypeScript strict mode, no `any` without a comment explaining why.
- Small functions, clear names, comments only where the "why" isn't obvious.
- Commit messages like `feat(world): ghost cars follow track`.
- Docs must be easy to read as plain text in VS Code: no tables (use lists), plain keyboard punctuation only (no long dashes or arrows), bold only for a few key words.

---

## Part A - App & Data

**Your folders:** `apps/web/src/engine/` (except Barry's file), `apps/web/src/data/`, `apps/web/src/ui/`, `apps/web/src/main.tsx`, app and workspace config files, `.github/workflows/` (CI)
**Read:** `design.md` sections 5, 7, 9

- The race engine is plain functions: no React, no storage, no randomness.
- `lapScore.ts` is Barry's. Create it as a stub that throws `"Not implemented yet (Barry)"`, and write its tests as `it.todo` so CI stays green until he's done.
- All saved data goes through the Zustand store in `apps/web/src/data/`; results are always recalculated, never saved.
- Quick actions are panels and buttons, not 3D trips.
- Keep the debug panel working: next day, fake history, reset.

## Part B - World

**Your folders:** `apps/web/src/world/` (except `apps/web/src/world/shaders/tireMarks*`)
**Read:** `design.md` sections 4-8; `art-direction.md`

- The scene only **shows** data. It gets results from the engine and never calculates them itself.
- Until approved models exist, use clearly placeholder grey boxes.
- Load models only from `apps/web/public/models/`.
- Keep an on-screen debug readout (frames per second, draw calls, triangles) behind a dev flag.
- Leave a clean spot for Barry's tire-mark shader: a mesh along the track with a material that can be swapped in.

## Part C - Art

**Your folders:** `art/`. Put files in `apps/web/public/models/` **only after Barry approves them.**
**Read:** `art-direction.md` (all of it)

- Every model has a spec file in `art/specs/` and a Blender Python script in `art/generators/`. To fix a model, fix the script and run it again. Never edit the exported file by hand.
- Run the checks and make the contact sheet (`art-direction.md` section 5), attach both to the PR, and add the label `needs-barry-review`.
- Commit scripts, specs and the palette. Don't commit exports or reports (they're regenerated).
- **First task is a comparison:** Claude Code and Codex each do the same task on separate branches (`c-claude/...` and `c-codex/...`). Barry compares the results with the same checks and picks one. Don't look at the other branch.

## Part R - References

**Your folder:** `references/`
**Read:** `design.md` sections 1-8; `art-direction.md` sections 1-3 and 7

- Generate reference images that show what the finished app should feel like. They are for mood and direction only and never ship in the app.
- Original team only: no real F1 teams, logos, sponsors or drivers.
- Save images as `.jpg` under 1 MB each, with a short note for each in `references/README.md`: what it shows and which design idea it tests.
- Barry reviews them and picks favorites. Picked images become part of the art reference board.

---

## Prompt template

```
You are Agent <letter> (<role name>) on the F1 Interactive World repo.
1. Read AGENTS.md Part 0 and Part <letter>, and the docs listed there.
2. Your task: <task ID and text>.
3. Extra tools allowed for this task: <none | list>.
4. Work on branch <role>/<task-id>-<short-name>. When done, open a pull request with the report
   (format in AGENTS.md Part 0), or print the report at the end of this chat if you can't.
If anything in the task conflicts with the docs, stop and ask.
```

The manager writes the exact prompt for each task.

---

## Task list - Milestone 1 (testing version)

- M1-00a
  - Who: A (Claude Code)
  - Task: Set up git from scratch with the manager-provided files, first push
  - Waits for: nothing
- M1-00
  - Who: R
  - Task: Reference images (first round)
  - Waits for: nothing; can start now
- M1-01
  - Who: A
  - Task: Project setup, CI, data types, saving, debug panel, engine with tests (Barry's part stubbed)
  - Waits for: repo exists
- M1-02
  - Who: B
  - Task: Grey-box 3D world: track, cars, ghosts, camera views, race playback from fake data
  - Waits for: M1-01
- M1-03
  - Who: A
  - Task: Screens: Sunday setup, daily check-in, race result, "one thing to carry", basic stats
  - Waits for: M1-01
- M1-04
  - Who: C (Claude Code and Codex, compared)
  - Task: Palette + first track pieces + checking scripts
  - Waits for: M1-01, palette direction from M1-00
- B-01
  - Who: Barry
  - Task: `lapScore.ts` until its tests pass (manager walks through it)
  - Waits for: M1-01
- M1-05
  - Who: B
  - Task: Hook up the real engine + screens + world into one loop
  - Waits for: M1-02, M1-03, B-01

**Milestone 2 (look and feel):** final art kit and car, Barry's tire-mark shader (B-02), celebration and camera polish, stats page polish.
