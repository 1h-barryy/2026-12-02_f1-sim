# F1 Interactive World

## About

I wanted something to keep track of my week that doesn't feel like a to-do app grading me.

Most trackers count output: more tasks, longer streaks, higher scores. One bad week and it feels like you failed. So I tried a different frame: what if a week was a race?

Each day is a lap, split into morning, afternoon and evening. You tap how each part went, and your car runs that lap. Push too long without stopping and your tires wear out and you slow down. Take a planned pit stop and you recover. In F1, a good pit stop can win the race, and I think rest works the same way. The podium comes from following your own plan, breaks included, not from doing more.

You race against your own past weeks as ghost cars. A bad week only races you once, then it leaves the grid, and its tire marks fade off the track. That part comes from Warren Buffett's last letter: don't beat yourself up over past mistakes, learn a little, move on.

I also wanted it to be something I'd actually want to open every day, so instead of another dashboard it lives in a small, toy-like low-poly F1 paddock.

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