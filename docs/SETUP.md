# SETUP.md - Tools and repo setup

**Last updated:** 2026-12-02

New tools, libraries and skills are decided in the manager chat first, then given to agents in their task prompt. Agents don't add their own.

---

## 1. Setup checklist (before any agent starts)

1. Create a **public** GitHub repo, default branch `main`. (On a free GitHub account, branch protection and GitHub Pages only work on public repos. Private also works if you have GitHub Pro, e.g. through the Student Developer Pack.) (Who: Barry. Status: to do.)
2. Unzip the manager-provided folder and have an agent set up git and push (task M1-00a) (Who: Barry + agent. Status: to do.)
3. Protect `main`: changes only through pull requests, CI must pass (turn on "require status checks" after the first CI run exists) (Who: Barry. Status: to do.)
4. Create labels: `role-a`, `role-b`, `role-c`, `role-r`, `barry`, `milestone-1`, `needs-barry-review`, `blocked` (Who: Barry. Status: to do.)
5. Install locally: Node (LTS) + pnpm, Blender 4.x (Who: Barry. Status: to do.)
6. Tell the manager the repo name so it can be connected here and the manager can read pull requests (Who: Barry. Status: to do.)
7. Send the manager the needed parts of the lowpoly skill (section 3) (Who: Barry. Status: to do.)
8. Pick the image-generation tool for Agent R (Who: Barry. Status: to do.)
9. Team name and colors (Who: Barry. Status: open.)

No API keys are needed for the course version.

## 2. Repo rules

- Run `pnpm install` and `pnpm check` from the workspace root. The web source is in `apps/web/src/`. Only approved models go in `apps/web/public/models/`.

- **No Git LFS.** Art is made by scripts, so we commit the scripts, specs and palette (all small), never `.blend` files. Exported `.glb` files are small and only approved ones are committed. Hard limit: nothing over 20 MB.
- **Secrets:** none right now. If one is ever added, it goes in `.env` (ignored by git) with an example in `.env.example`.
- One task = one branch = one pull request.

## 3. The lowpoly skill: parts the manager needs

We'll make a project version of Barry's skill (`f1-art-pipeline`) that exports `.glb` and follows `art-direction.md`. No need to send outputs or old renders. Please send:

1. **`SKILL.md`**, the main instructions (the whole file).
2. **The asset standards / spec file(s):** how an asset's size, pivot, triangle budget and naming are written down.
3. **The checking script(s):** the code that runs the automatic checks (size, pivot, triangle count, normals and so on). The code itself, not its results.
4. **The export settings:** the part of a script that exports FBX (we'll switch it to GLB).
5. **How materials/colors are set up:** palette texture, vertex colors, or something else.
6. **Anything you changed recently** that you want to keep, with one line on why.

If a file is long, the parts that *define the rules* matter more than helper code.

## 4. Agent instruction files

- `AGENTS.md`: the one rulebook, split by role. Every prompt says which role the agent plays.
- `CLAUDE.md`: one line (`@AGENTS.md`), because Claude Code automatically reads `CLAUDE.md` but not `AGENTS.md`. Codex reads `AGENTS.md` by itself. Other tools are told to read it in their prompt.

## 5. How reports come back

- Each agent finishes with a pull request; its description is the report (format in `AGENTS.md` Part 0). Agents finish at different times; order doesn't matter.
- Once the repo is connected here, Barry says "check PRs" and the manager reads them directly.
- Before that, agents print the report at the end of their chat, and Barry pastes it here.

## 6. Comparing Claude Code and Codex (art, first task)

1. Both get the **same prompt** for task M1-04, on separate branches: `c-claude/M1-04-...` and `c-codex/M1-04-...`.
2. Both run the same checks and produce a contact sheet.
3. Barry scores both with the art review table (`art-direction.md` section 6) and tells the manager which one wins (or which parts of each).
4. The losing branch is closed, not merged. The winner keeps role C.

## 7. Approved skills and tools

- `f1-art-pipeline` (project skill in `.claude/skills/`)
  - For: Agent C
  - Status: To be written by the manager from Barry's skill parts (section 3)
- Playwright (browser screenshots)
  - For: Agent B, for checking the scene
  - Status: Decide at M1-02
