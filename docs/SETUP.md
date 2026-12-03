# SETUP.md - Tools and repo setup

**Last updated:** 2026-12-02

New tools, libraries and skills are decided in the manager chat first, then given to agents in their task prompt. Agents don't add their own.

---

## 1. Setup checklist

Done on 2026-12-02: public repo, CI, GitHub Pages deploy, labels, local Node, pnpm and Blender. Branch "auto-delete after merge" is on.

Still open: team name and colors (after the reference images).

No API keys are needed for the course version.

## 2. Repo rules

- Run `pnpm install` and `pnpm check` from the workspace root. The web source is in `apps/web/src/`. Only approved models go in `apps/web/public/models/`.

- **No Git LFS.** Art is made by scripts, so we commit the scripts, specs and palette (all small), never `.blend` files. Exported `.glb` files are small and only approved ones are committed. Hard limit: nothing over 20 MB.
- **Secrets:** none right now. If one is ever added, it goes in `.env` (ignored by git) with an example in `.env.example`.
- One task = one branch = one pull request.

## 3. Art setup

Install Blender 4.1 or later and python3. The runner tries BLENDER_BIN, the macOS application bundle, then blender on PATH. If python3 cannot import Pillow, run these commands from the repository root:

    python3 -m venv art/.venv
    art/.venv/bin/python -m pip install Pillow

See art/README.md for palette generation, export, checks and review commands.

## 4. Agent instruction files

- `AGENTS.md`: the one rulebook, split by role. Every prompt says which role the agent plays.
- `CLAUDE.md`: one line (`@AGENTS.md`), because Claude Code automatically reads `CLAUDE.md` but not `AGENTS.md`. Codex reads `AGENTS.md` by itself. Other tools are told to read it in their prompt.

## 5. How reports come back

- Each agent finishes with a pull request; its description is the report (format in `AGENTS.md` Part 0). Agents finish at different times; order doesn't matter.
- Once the repo is connected here, Barry says "check PRs" and the manager reads them directly.
- Before that, agents print the report at the end of their chat, and Barry pastes it here.

## 6. Comparing Claude Code and Codex (art, first task)

Done on 2026-12-02 with the hero car (PR #5 Codex, PR #6 Claude Code, same prompt and checks). Codex won on body volume and rear wing construction and keeps role C. PR #6 was closed, not merged, and its branch is kept as evidence.

## 7. Approved skills and tools

- `f1-art-pipeline` (project skill in `.claude/skills/`)
  - For: Agent C
  - Status: Available in .claude/skills/f1-art-pipeline/
- Playwright (browser screenshots)
  - For: Agent B, for checking the scene
  - Status: agents used Chrome for screenshots in Milestones 1 and 2
