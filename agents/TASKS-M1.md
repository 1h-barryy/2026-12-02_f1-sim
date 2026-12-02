# TASKS-M1.md - Milestone 1 code tasks (testing version)

Last updated: 2026-12-02

Full specs for the Milestone 1 code tasks. Read AGENTS.md Part 0 first, then the Part for the role named in each task, then docs/design.md.

Order: M1-01, then M1-02, then M1-03, then M1-05. Art (M1-04), references (M1-00) and Barry's lapScore (B-01) are not in this file.

---

## Overnight run rules

These apply when one lead agent runs all four tasks without Barry.

**Branches**
- Create branch `dev` from the latest `origin/main` and push it. Never commit to `main`, never merge into `main`, never force-push anything.
- For each task: branch from `dev` (names below), do the work in small commits, then merge back into `dev` with `git merge --no-ff`, and push `dev`.
- If the CI workflow exists, check its result for the `dev` push (use `gh run list` if `gh` is available; skip if not).

**Review before every merge**
- When a task is done and `pnpm check` passes, start a separate review subagent with fresh context. Give it only: the task spec from this file, AGENTS.md, docs/design.md, and the diff (`git diff dev...<task-branch>`).
- The reviewer checks: every acceptance item met, nothing out of scope, ownership rules followed, tests meaningful, no new libraries beyond the lists, docs style followed. It returns PASS or a list of fixes.
- Fix and re-review, at most 2 rounds. If it still fails, merge only if `pnpm check` passes and list the open problems in the log.

**Don't stop to ask**
- Barry is asleep. If something is unclear, pick the option most consistent with docs/design.md, write the decision in the log, and continue.
- If a task is truly blocked, write why in the log, skip to the next task if it doesn't depend on the blocked one, and keep going.

**The agents/ folder (shared coordination folder)**
- `agents/` holds everything about how agents work together, separate from the product: this task file, the night log, and short notes subagents leave for each other in `agents/notes/<task-id>.md` (what they built, interfaces other tasks rely on, open problems).
- Subagents read `agents/notes/` before starting and write their note before finishing.
- This folder can be deleted from the final version without touching the app.

**Parallel work (allowed)**
- After M1-01 is merged into dev, M1-02 (world) and M1-03 (screens) may run at the same time as two subagents, each in its own git worktree (`git worktree add ../wt-<task> <branch>`). They touch different folders. Merge them one after the other; resolve any small conflicts in App wiring yourself. M1-05 starts only after both are merged.

**Log**
- Keep `agents/NIGHT-LOG.md` (plain-text style). After each task, add: task ID, status, branch, what changed (short), test counts, reviewer result, decisions you made on your own, open problems. Commit it to `dev` and push.
- At the very end, add a short summary at the top: what's done, what isn't, and the 3 most important things for Barry to look at.

**Never touch**
- `art/`, `references/`, `apps/web/public/models/`
- Barry's files beyond creating the placeholders described here: `apps/web/src/engine/lapScore.ts`, `apps/web/src/world/shaders/tireMarks*`
- `docs/`: don't edit docs; put notes in agents/NIGHT-LOG.md instead

---

## M1-01 - Project setup (role A)

Branch: `a/M1-01-setup`. Read AGENTS.md Part A and design.md sections 5, 7, 9.

**A. Project**
- Vite + React + TypeScript (strict), pnpm, Node LTS.
- Dependencies (only these): three, @react-three/fiber, @react-three/drei, zustand, framer-motion, recharts, date-fns.
- Dev dependencies: vitest, jsdom, @testing-library/react, @types/three, eslint (typescript-eslint, react-hooks plugin), prettier.
- Scripts: dev, build, preview, lint, typecheck, test, format, and `check` = lint + typecheck + test + build. `pnpm check` must pass.
- Vite base path: "/2026-12-02_f1-sim/" for production builds only (GitHub Pages later), "/" in dev.
- Add a short "Run it" section to README.md (pnpm install, pnpm dev, pnpm check). Plain-text style.

**B. CI**
- `.github/workflows/ci.yml`: runs on push to `main` and `dev`, and on every pull request. Steps: checkout, set up pnpm and Node LTS with cache, `pnpm install --frozen-lockfile`, `pnpm check`.

**C. Data (`apps/web/src/data/`)**
- `types.ts`: exactly the types in design.md 9.5 (Mode, DayCheckIn, Week, RaceResult), plus `CarId = 'you' | 'lastWeek' | 'bestWeek' | 'average' | 'rookie'`.
- `dates.ts`: helpers with date-fns: week id like "2026-W50" (ISO week, Monday start), the 7 dates of a week, today's date in local time (respecting the debug day offset).
- `store.ts`: Zustand store saved to localStorage (key "f1-world-v1", with a version number for future migrations). Saves weeks only; results are never saved. Actions: setSetup(mode, pitDays), checkIn(DayCheckIn) (adds or replaces that day), setCarryLine(text), finishWeek(), debug day offset.
- `fakeHistory.ts`: generate N finished past weeks from a seed (same seed gives the same weeks).

**D. Race engine (`apps/web/src/engine/`)**: plain functions only, no React, no storage, no randomness.
- `config.ts`: all numbers from design.md section 7.
- `lapScore.ts`: Barry's file. Create a placeholder that returns 0.5 for every day, with the comment "TODO(Barry): implement per design.md section 7" and an exported `LAP_SCORE_IS_PLACEHOLDER = true`. Don't implement the real rules.
- `wear.ts`: tire wear by day.
- `race.ts`: lap times, race time, running totals, positions by day for all cars, final position, outcome (podium / finish / dnf). The score function is a parameter that defaults to lapScore, so tests can pass their own.
- `ghosts.ts`: build the grid from finished weeks: lastWeek, bestWeek, average of the last 4 finished weeks, and rookie (every day s = 0.6, no wear) only while fewer than 2 weeks are finished. A bad week appears only as lastWeek.

**E. Tests (Vitest)**
- wear: a rest day always lowers wear (or keeps it at 0); wear stays within 0..1.
- race: a fixed sample week with a simple fake score function gives exact, hand-checked lap times, total and final position (show the math in a comment).
- race: a higher score never gives a slower lap.
- race: fewer than 3 check-ins gives "dnf".
- ghosts: the rookie disappears once 2 weeks are finished; a bad week shows up only as lastWeek.
- store: saved weeks survive a reload.
- `lapScore.test.ts`: one `it.todo` per row of the lap score table in design.md section 7, expected value in the title.

**F. Temporary screen**
- App shows as plain text: current week id, today's date, mode, pit days, check-ins so far, current positions from the engine.
- `apps/web/src/world/index.tsx`: a placeholder `<Canvas>` with one grey box, to prove the 3D libraries build.
- Debug panel, shown when the URL has `?debug=1`: "Next day", "Fill 6 fake past weeks", "Finish week now", "Reset everything", and a line saying whether lapScore is still the placeholder.

---

## M1-02 - Grey-box 3D world (role B)

Branch: `b/M1-02-world`. Read AGENTS.md Part B, design.md sections 4-8, art-direction.md sections 1 and 3.

The world only **shows** data it receives as props. It never reads the store and never calculates results.

**Scene**
- Full-screen R3F canvas behind the 2D UI.
- A small diorama: ground plate, a closed track (CatmullRomCurve3, closed) drawn as a flat ribbon with two lanes, a pit lane beside the start straight, a garage block, a podium (three blocks, heights 1st > 2nd > 3rd).
- Temporary flat colors in `apps/web/src/world/palette.ts` (asphalt, kerb red/white, grass, concrete, team color, ghost tint). No textures. Clearly placeholder, but tidy.
- Soft lighting: hemisphere light + one directional light with soft shadows on cars only.

**Track helpers** (`apps/web/src/world/track.ts`, plain functions, tested)
- `pointAt(progress, lane)`: position and direction on the track; progress 0..1 is one lap and wraps.

**Cars**
- Five simple box cars with four wheel blocks, created from one component. `you` is solid team color; ghosts are translucent (about 40% opacity, no depth write) with a small text label (Last Week, Best Week, Average, Rookie).

**Race playback** (`apps/web/src/world/playback.ts` + a hook)
- Input: a RaceResult plus each ghost's per-day running totals.
- Time runs from day 0 to day 7 (one lap per day). At each whole day, the order on track must match positionsByDay exactly.
- Between days, cars move smoothly. Gaps on track reflect time gaps.
- When two cars swap order, the overtaking car moves to the outer lane during the pass, then back.
- Controls exposed as props/callbacks: play, pause, seek(dayFloat), speed.

**Camera**
- Views: `garage`, `track`, `podium`, `free`. Smooth transitions between them (drei CameraControls).
- Drag to orbit and scroll/pinch to zoom within limits; no going under the ground.

**Finish states** (prop `outcome`)
- `podium`: the top 3 cars on the podium blocks, simple confetti (instanced quads, a few seconds).
- `finish`: the player car rolls into the garage.
- `dnf`: the player car is placed in the garage with a small "towed" offset; calm, no effects.

**Tire marks slot (Barry's shader)**
- A `TireMarks` component: a thin ribbon on the track surface, taking `weeks: { ageInWeeks: number; quality: number }[]` (quality 0..1).
- Its material comes from `apps/web/src/world/shaders/tireMarksMaterial.ts`. Create that file as a placeholder: a basic transparent material whose opacity drops with age, with the comment "TODO(Barry): replace with the fading tire-mark shader". Keep the interface simple so Barry can swap it.

**Debug**
- With `?debug=1`: an on-screen readout of fps, draw calls and triangles (from `gl.info`), and a playback scrubber.

**Public API**
- `apps/web/src/world/index.tsx` exports `<World view result ghostTimes playback outcome tireMarks onCarClick />`. Replace the M1-01 placeholder.

**Tests**
- track: pointAt(0) equals pointAt(1); positions are continuous (no jumps) across 200 samples; lanes are offset sideways.
- playback: at every whole day, the order of cars equals positionsByDay for a sample result.

Nice to have, only if everything else is done: drag the player car into the pit lane to call an `onPitDrag` callback.

---

## M1-03 - Screens (role A)

Branch: `a/M1-03-screens`. Read AGENTS.md Part A, design.md sections 3, 5, 6.

The 2D UI sits on top of the world. Calm, short copy, no shaming words. Works at 390 px wide and on desktop. All buttons reachable by keyboard and labelled.

**Top bar**
- Week id, today's day name, mode, a tire-wear bar for the current week, a button to the stats page.

**Day strip**
- The 7 days of the week; each shows checked-in / missed / today / future, and pit days marked. Tap a past day or today to check in or edit it.

**Sunday setup panel**
- Opens automatically when the current week has no setup yet, and from a "Car setup" button anytime.
- Mode: Push / Balanced / Easy, each with one short line explaining it.
- Pit days: pick 0 to 2 days from the strip.
- Shows last week's "one thing to carry" line if there is one.
- Save, or Skip (keeps Balanced, no pit days).

**Daily check-in sheet**
- Energy 1-5, "Did today go to plan?" No / Partly / Yes, "Rested today?" toggle, optional short note. Save in one tap after choices. Editing a day replaces it.

**End of week**
- When a week finishes (date rollover or debug "Finish week now"): a result card with the outcome and final position, and a "Watch the race" button that switches the world to playback.
- Copy: podium "P2. Podium week."; finish "P4. Race complete."; dnf "Not enough laps this week. Next race starts Monday."
- If not a podium (including dnf): one optional question "One thing to take into the next race?" (short text, skippable). Saved as carryLine.

**Stats page**
- Recharts: finishing position per finished week (1 at the top), energy vs tire wear for the current week, share of planned pit days actually rested.
- Empty states when there's no data yet.

**Tests**
- Check-in for the same day replaces the earlier one.
- Setup can't pick more than 2 pit days.
- The carry line from a finished week appears in the next week's setup.

---

## M1-05 - One working loop (roles A + B)

Branch: `a/M1-05-integration`. Read design.md sections 5-8.

Hook the store, engine, screens and world into one loop.

- App state flows one way: store -> engine (results) -> UI and world props.
- Week rollover: when today's week id is newer than the open week, finish the open week (status finished) and create the new one. A fully missed week becomes a finished week with no check-ins (dnf).
- After a week finishes: show the result card; "Watch the race" plays the race from day 0 to 7, then shows the podium / finish / dnf state; "Continue" returns to the garage for the new week.
- Mid-week: the world shows the race so far (playback seeked to today).
- Tire marks get one entry per finished week (age and quality from the result).
- Clicking the player car opens today's check-in.
- Edge cases that must work: first run with no history (rookie only), reload mid-week, check-in for a missed earlier day, all 7 days missed.

**Test**
- A flow test that simulates 3 weeks through the store and engine (check-ins, rollover, results) and checks outcomes, ghost grid and carry line.

**Manual smoke test** (write the steps and your results in agents/NIGHT-LOG.md): fresh start, setup, check in 3 days with debug "Next day", reload, finish week, watch race, carry line, next week setup shows it, stats page shows the week.
