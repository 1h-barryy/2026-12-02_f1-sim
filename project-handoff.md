# F1 Interactive World

Your week is a race. On Sunday you set up your car for the coming week and pick a day or two to rest. Each day you check in in a few seconds. Your car runs a lap for each day against translucent ghost cars that are your own past weeks, and at the end of the week you see the race play out in a small, toy-like 3D F1 paddock.

Status: Milestone 2 (v2 core loop) is live on GitHub Pages. Milestone 3 (art and feel) is in progress.

Live site: https://1h-barryy.github.io/2026-12-02_f1-sim/ (add `?debug=1` for the debug panel, `?demo=midweek` for a demo week).

## Recording

Open [your week](https://1h-barryy.github.io/2026-12-02_f1-sim/?record=1) or the [season demo](https://1h-barryy.github.io/2026-12-02_f1-sim/?demo=season&record=1). Add `&record=1` to any demo URL to hide the badge and developer controls. Normal check-in and race screens stay visible.

Press G for the garage, T for the track or P for the podium. The camera glides to each shot. These keys also work with `?debug=1`. In demo or debug mode, N advances a day, F finishes the week, R starts replay and 1/2/4/8 change playback speed.

## Where things live

Code (code lane)
- `apps/web/`: the web app (Vite + React + three.js). `src/engine/` race math, `src/data/` saving and demo data, `src/ui/` 2D screens, `src/world/` 3D scene and shaders.
- `apps/web/src/engine/sectorScore.ts`: Barry's file.
- `apps/web/public/models/`: approved `.glb` models only.
- `.github/workflows/`: CI and Pages deployment.

Art (art lane)
- `art/`: Blender pipeline. `specs/` one JSON per asset, `generators/` one script per asset, `palette/`, `verify/` checks and contact sheets. How it works: `art/README.md`.
- `references/`: reference images (`references/private/` stays local, not in git).
- `.claude/skills/f1-art-pipeline/`: the art agent's step-by-step skill.

Docs (what each one owns)
- `AGENTS.md`: roles, lanes, rules for agents, report format.
- `docs/design.md`: the product and the technical plan.
- `docs/art-direction.md`: how it should look and how art is checked.
- `docs/asset-list.md`: which assets to build, with tiers, sizes and budgets.
- `docs/SETUP.md`: tools and setup.
- `docs/DECISIONS.md`: dated design decisions (course evidence).

Agent work
- `agents/TASKS-M3.md`: current code-lane tasks. `agents/done/`: finished task specs.
- `agents/NIGHT-LOG.md`: log of unattended runs. `agents/notes/` per-task notes, `agents/screenshots/` proof screenshots.

## Branches

- `main` is the only long-lived branch. Every task branches from `main` and comes back through a pull request. Barry merges with "Create a merge commit".
- Task branches: `a/...` and `b/...` (code), `c-codex/...` (art). Unattended runs use a temporary `night/<date>` branch that is merged as one PR, then deleted.

## Run it

From the repo root, use Node 24 and pnpm. Run `pnpm install`, then `pnpm dev`.
The Vite app lives in `apps/web/`. Run `pnpm check` to lint, type check, test
and build all workspace apps. Run `pnpm preview` to serve the production build
at `/2026-12-02_f1-sim/`.
