# AGENTS.md - Who does what

**Last updated:** 2026-12-02

Agents are named by **role letter**, not by tool. Your prompt tells you which role you are, for example:

> *"You are Agent B (World). Read AGENTS.md Part 0 and Part B, then do task M1-02."*

Read **Part 0** (everyone) and **your own Part**. Skip the rest unless your task touches it.

- **A - App & Data**
  - What it does: Data and saving, race engine (except Barry's part), all 2D screens, CI, tests
  - Tool: Codex
- **B - World**
  - What it does: The 3D scene as code: track, car movement, ghosts, race playback, camera, podium, model loading, shaders (including the tire-mark shader)
  - Tool: Codex
- **C - Art**
  - What it does: 3D models: Blender scripts, palette, `.glb` exports, art checks
  - Tool: Codex (won the side-by-side comparison with Claude Code on 2026-12-02)
- **R - References**
  - What it does: Keeps references/README.md in sync with Barry's reference images (Barry makes the images with an image tool)
- **Review passes**
  - What it does: Reviews the app against the docs and fixes clear small problems; taste-heavy refinement
  - Tool: Claude Code
- **Barry**
  - What it does: `sectorScore.ts` and its tests, art approval, merging
- **Managers**
  - What they do: Write tasks and prompts, review PRs, keep the docs up to date. One manager chat for the project and the code lane, one art manager chat for the art lane.

**Two lanes**
- Code lane: roles A and B, branches `a/...` and `b/...`, folders `apps/web/` and `.github/`. Current tasks: `agents/TASKS-M3.md`.
- Art lane: role C (and R), branches `c-codex/...`, folders `art/` and `references/`. Tasks come from the art manager.
- Finished task specs are in `agents/done/`. Logs: `agents/NIGHT-LOG.md`, per-task notes in `agents/notes/`, screenshots in `agents/screenshots/`.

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
4. **Never write inside Barry's files** (`apps/web/src/engine/sectorScore.ts` and `sectorScore.test.ts`).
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
- `sectorScore.ts` is Barry's. Its tests stay `it.todo` until he turns them into real tests.
- All saved data goes through the Zustand store in `apps/web/src/data/`; results are always recalculated, never saved.
- Quick actions are panels and buttons, not 3D trips.
- Keep the debug panel working: next day, fake history, reset.

## Part B - World

**Your folders:** `apps/web/src/world/` (including `shaders/`)
**Read:** `design.md` sections 4-8; `art-direction.md`

- The scene only **shows** data. It gets results from the engine and never calculates them itself.
- Until approved models exist, use clearly placeholder grey boxes.
- Load models only from `apps/web/public/models/`.
- Keep an on-screen debug readout (frames per second, draw calls, triangles) behind a dev flag.
- Shaders start with a short comment block explaining each step, so Barry can read them in one sitting.

## Part C - Art

**Your folders:** `art/`. Put files in `apps/web/public/models/` **only after Barry approves them.**
**Read:** docs/art-direction.md, docs/asset-list.md and .claude/skills/f1-art-pipeline/SKILL.md. Build only listed assets. Propose additions in the PR.

- Every model has a JSON spec in `art/specs/` and a Blender Python script in `art/generators/`. To fix a model, fix the script and run it again. Never edit the exported file by hand.
- Run the checks and make the contact sheet (`art-direction.md` section 5), attach both to the PR, and add the label `needs-barry-review`.
- Commit scripts, specs and the palette. Don't commit exports or reports (they're regenerated).
- Art branches are `c-codex/<task-id>-<short-name>`. The `c-claude/M3-01-car` branch is kept as comparison evidence; don't build on it.

## Part R - References

**Your folder:** `references/`
**Read:** docs/design.md sections 1-8, docs/art-direction.md, docs/asset-list.md and .claude/skills/f1-art-pipeline/SKILL.md.

Barry makes the reference images. Agents only maintain references/README.md with one line per image describing the idea it shows. Follow the listed assets and their JSON specs. Propose additions in the PR.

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

The manager writes the exact prompt for each task. Unattended runs follow the "Run rules" in the current task file.

---
