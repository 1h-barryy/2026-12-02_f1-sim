# TASKS-M2.md - Milestone 2 code tasks (v2 core loop)

Last updated: 2026-12-02

Read AGENTS.md Part 0 first, then the Part for the role named in each task, then docs/design.md (v2). Order: M2-01, then M2-02 and M2-03 (may run in parallel), then M2-04.

---

## Run rules (unattended runs)

- Create an integration branch `night/<date>` from the latest `origin/main` and push it. Never commit to or merge into `main`; never force-push.
- Each task: its own branch from the integration branch, small commits, `pnpm check` passing, then `git merge --no-ff` into the integration branch and push.
- Review: if you can start a separate review agent with fresh context, use it (task spec + AGENTS.md + docs/design.md + the diff). Otherwise re-read the spec and check every item yourself. Write the result in the log.
- Keep the code simple: build exactly what the spec asks; no extra abstractions, config systems, feature flags, defensive checks for impossible cases, or libraries beyond docs/design.md section 9.1.
- Don't ask questions. Decide using docs/design.md and write the decision in the log.
- Log in `agents/NIGHT-LOG.md` under a new heading "Milestone 2" (plain-text style): per task, status, branch, what changed, test counts, review result, own decisions, open problems.
- At the end: open a PR from the integration branch into main titled "Milestone 2: v2 core loop" (merge commit, Barry merges), put the summary at the top of the log section, and print it.
- Never touch art/, references/, apps/web/public/models/, or Barry's files beyond the placeholders described here.

---

## M2-01 - v2 data and engine (role A)

Branch: `a/M2-01-engine`. Read design.md sections 3, 5, 7, 9.5, 9.6.

- Types in `apps/web/src/data/types.ts` exactly as design.md 9.5. Bump the store version and start fresh (v1 data was test data).
- Store actions: setSetup(mode, focus, pitSectors), logSector(date, sector, entry) (adds or replaces), setNote(date, text), setCarryLine(text), finishWeek(). Keep the debug day offset.
- `apps/web/src/engine/sectorScore.ts`: Barry's file. Placeholder that returns 0.5 for every sector, comment "TODO(Barry): implement per design.md section 7", and `SECTOR_SCORE_IS_PLACEHOLDER = true`. Delete lapScore.ts and its tests; replace them.
- Engine: day score (average of 3 sectors; no logged sector = 0.3), per-sector tire wear, penalty, lap time, race, positions by day, DNF (fewer than 3 days with a logged sector), ghosts (same rules as v1). All numbers in config.ts with one-line comments pointing to design.md section 7.
- `apps/web/src/engine/engineer.ts`: picks at most one template line per day from simple rules (design.md section 7). Plain function, tested.
- fakeHistory: v2 weeks with focus items, sector entries and pit sectors.
- Tests: the 6 in design.md 9.6, plus one `it.todo` per row of the sector score table (expected value in the title), plus engineer rules (3 tough sectors in a row without a break gives the tires line; never more than one line per day).

## M2-02 - v2 screens (role A)

Branch: `a/M2-02-screens`. Read design.md sections 3, 5.

- **Sunday setup:** up to 3 focus items (short text, each with its color), mode with the life-terms descriptions, a 7 x 3 pit grid (days x morning/afternoon/evening, tap to toggle), last week's carry line. Save or Skip.
- **Check-in sheet:** three rows (morning, afternoon, evening). Each row: four color buttons (purple great, green good, yellow okay, red drained), plus small optional toggles: focus item chips and "break". Optional note. One Save. Editing a sector replaces it. Must be doable in about 10 seconds.
- **Immediate answer card** after Save: position change (e.g. "P4 -> P3"), tire change, today's sector colors, the engineer line if any. Auto-hides after a few seconds; tap to dismiss.
- **Your week page** (replaces Stats, still lazy-loaded): focus items with sector counts; rhythm grid (weekday x time of day, colored by typical feel); pit stops planned vs taken; carry-line timeline; best week summary; season finishing positions. Minimal data style; empty states.
- Copy stays calm and kind (no shaming words). Works at 390 px and desktop; keyboard accessible.
- Tests: setup can't exceed 3 focus items; logging a sector replaces the old entry; the answer card shows the position change from the engine.

## M2-03 - v2 world (role B)

Branch: `b/M2-03-world`. Read design.md section 8.

- Three sector markers on the track (simple gantries or painted lines).
- On check-in Save: the player's car runs one lap; each sector of the track flashes in the chosen color as the car passes; break sectors route the car through the pit lane.
- Drag-to-pit now marks the current sector (by time of day) as a break and opens the check-in sheet with that row filled.
- Keep everything else (replay, podium, ghosts) working.
- Tests: sector boundary math (which sector a track progress value is in); time of day to sector mapping.

## M2-04 - Demo mode (role A)

Branch: `a/M2-04-demo`. Read design.md section 9.5.

- `?demo=firstrun|midweek|podium|finish|dnf|season` loads seeded data into a separate localStorage key; real data untouched. A small "Demo" badge with an "Exit demo" button.
- Keyboard shortcuts when `?debug=1` or demo: N next day, F finish week, R replay, 1/2/4/8 replay speed (add 8x).
- Tests: each preset loads and produces the expected outcome; exiting demo shows the real data unchanged.

## B-01 - sectorScore (Barry, with the manager)

Barry implements `sectorScore.ts` until all its `it.todo` tests (turned into real tests) pass. Not part of unattended runs.
