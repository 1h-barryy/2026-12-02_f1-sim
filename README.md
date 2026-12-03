# F1 Interactive World

## About

I wanted something to keep track of my week that doesn't feel like a to-do app grading me.

Most trackers count output: more tasks, longer streaks, higher scores. One bad week and it feels like you failed. So I tried a different frame: what if a week was a race?

Each day is a lap, split into morning, afternoon and evening. You tap how each part went, and your car runs that lap. Push too long without stopping and your tires wear out and you slow down. Take a planned pit stop and you recover. In F1, a good pit stop can win the race, and I think rest works the same way. The podium comes from following your own plan, breaks included, not from doing more.

You race against your own past weeks as ghost cars. A bad week only races you once, then it leaves the grid, and its tire marks fade off the track. That part comes from Warren Buffett's last letter: don't beat yourself up over past mistakes, learn a little, move on.

## Current Progress

The core gameplay loop is working and deployed on GitHub Pages. I am currently working on the 3D environment, art direction, and overall experience.

[Live Demo](https://1h-barryy.github.io/2026-12-02_f1-sim/)

[Season Demo](https://1h-barryy.github.io/2026-12-02_f1-sim/?demo=season&record=1)

## Tech Stack

- Vite, React, and TypeScript
- Three.js for the 3D environment
- Blender and Python for asset generation
- GitHub Actions and GitHub Pages

## Project Structure

- `apps/web/` — Main application, race logic, UI, and 3D world.
- `art/` — Art assets, procedural generation, and asset verification.
- `docs/` — Design, technical planning, and art direction.
- `agents/` — Agent tasks and development records.
- `AGENTS.md` — Agent workflow and collaboration guidelines.

## Run Locally

Requires Node 24 and pnpm.

```
pnpm install
pnpm dev
```

Run `pnpm check` for linting, type checking, testing, and building.

## Demo Controls

Add `?debug=1` to the URL to enable debug controls.

- `G` — Garage
- `T` — Track
- `P` — Podium
- `N` — Advance a day
- `F` — Finish the week
- `R` — Replay
- `1 / 2 / 4 / 8` — Playback speed

Add `record=1` as a URL parameter for a clean recording without developer controls.

## How I used AI

I used AI as a team, not as autocomplete. Claude worked as my project manager in a chat: we wrote the design doc together, kept a decision log, and it turned each milestone into task prompts. Codex CLI did most of the first-pass builds, and Claude Code reviewed and cleaned them up afterward. I ran the agents in git worktrees with two lanes, one for app code and one for art. Every prompt told the agent what it couldn't touch, not to merge, and how to report back. I reviewed and merged every PR myself.

The art comes from my own low-poly Blender skill. Agents write Blender scripts, and the skill checks each model for size, pivot, face count and palette before I look at it. For the hero car, Codex and Claude Code each built a version from the same prompt, and I picked one. Reference images were made with an image model.

The code I wrote myself is `apps/web/src/engine/sectorScore.ts`. Claude walked me through it with hints only, no code.

The full prompt history is in `PROMPT_LOG.md`.

## Attribution

- Built with React, Vite, three.js, React Three Fiber, drei, Zustand, Framer Motion, Recharts and Vitest.
- 3D models are generated with Blender Python scripts in `art/`. No third-party model packs are used.
- The team, cars and liveries are original. No real F1 team liveries, logos or trademarks are used. Some livery colors are loosely inspired by real special liveries.
- The "Let it go" idea comes from Warren Buffett's 2025 farewell letter.
- Built with help from Claude (Anthropic) and Codex (OpenAI). See "How I used AI" above.

## Favorite feature

The ghost cars. You don't race other people, you race your own past weeks. A bad week races you once as "Last Week," then it leaves the grid for good. I like that the app remembers your best week and lets the worst ones go.

## No API keys needed

There is no backend, no account and no API keys. Everything runs in the browser and your data is saved in localStorage on your device. Clone it, run `pnpm install` and `pnpm dev`, and it works.