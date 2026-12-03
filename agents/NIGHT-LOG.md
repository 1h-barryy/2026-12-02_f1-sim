# Round 2

M1-06 through M1-09 passed independent review, merged into `dev` in order with `--no-ff`, and were pushed. Local checks and GitHub Actions passed. The final suite has 19 passing tests and 8 todo cases for Barry's lap scoring.

1. **Race and replay.** Best Week now uses the fastest non-DNF finish, including fourth place. The day strip says "No lap", Stats loads on demand, and the first-run card opens setup. Replay has a scrubber and 1x, 2x and 4x speeds.
2. **Pit drag.** Chrome mouse and emulated touch tests passed. A pit drop opens today's sheet with rest checked. A new entry still needs energy, plan and Save. A physical-phone gesture check remains for Barry.
3. **Publishing.** In repository Settings -> Pages -> Source, select **GitHub Actions**. The production build was verified locally. The first live deployment awaits that setting and Barry's merge to `main`. [Expected site URL](https://1h-barryy.github.io/2026-12-02_f1-sim/)

## M1-06 - Done

- Branch a/M1-06-fixes.
- Best Week selects the fastest classified week. A fourth-place finisher beats a faster DNF in the regression fixture. Clarified engine formulas and config. No lap replaces the previous day-strip label.
- pnpm check passed: 15 tests passed, 8 todo. Searched UI copy. Production Chrome requested zero Stats chunks initially and one after Stats opened. See agents/screenshots/M1-06-stats.jpg.
- Independent review passed on round two after clarifying mode rates and the four-week average. Existing hook and bundle warnings recorded. Barry's score remains 0.5.

## M1-07 - Done

- Branch b/M1-07-pit-drag.
- Added player drag to the visible pit box, snap-back outside the lane and a rested check-in draft. A new pit entry requires both energy and plan before Save.
- pnpm check passed: 17 passed, 8 todo. Chrome mouse and emulated touch reached the same target without moving the camera. Cancel left the draft unsaved. See agents/screenshots/M1-07-pit.jpg.
- Independent review passed on round two after adding a release-above-horizon regression. No open pit findings. Physical touch hardware was unavailable. M1-06 dev CI passed.

## M1-08 - Done

- Branch a/M1-08-intro.
- Added the requested first-run card and persisted introSeen. Existing weeks bypass the card. Debug reset clears dismissal. Replaced the old World controls with a matching UI panel.
- pnpm check passed: 19 passed, 8 todo. Tests cover rehydration, debug visibility, pause/play, scrubbing, speed and day 7. Chrome at 390 px confirmed the intro, setup, reload and natural replay completion at 4x. Screenshots in agents/screenshots/M1-08*.jpg.
- Independent review passed after additional slider and visibility coverage. Controls stay available while paused so the user can resume. M1-07 dev CI passed.

## M1-09 - Done

- Branch a/M1-09-deploy.
- Added the main-push and manual Pages workflow. The build uploads dist; the dependent deploy job uses the github-pages environment. Existing CI stays in ci.yml.
- Frozen install and pnpm check passed: 19 passed, 8 todo. Parsed workflow triggers and artifact path. Verified every versioned action manifest exists. Production Chrome loaded the app and Stats under /2026-12-02_f1-sim/.
- Independent review passed on round one. M1-08 dev CI passed. Live publication awaits Barry's main merge and the Pages setting.
- Barry: open repository Settings -> Pages -> Source and choose "GitHub Actions". Expected site URL: https://1h-barryy.github.io/2026-12-02_f1-sim/.

# Overnight summary

M1-01, M1-02, M1-03 and M1-05 are complete on `dev`. All four task branches passed independent review and were merged in order with `--no-ff`. Local checks and GitHub Actions passed. The final suite has 14 passing tests and 8 scoring cases reserved for Barry.

Chrome smoke tests covered all three race outcomes, editing a missed day, reloading mid-week and carrying a note into the next setup. The production build also preserved the result card across a Monday rollover and reload.

## Three things for Barry to review

1. Implement lap scoring. Every day currently scores 0.5. The eight pending cases specify the expected values. Missing energy uses 3 for tire wear.
2. Review the grey-box replay screenshots in `agents/screenshots/`, especially overtaking, podium placement and garage finishes. Tire marks use the placeholder material until Barry adds the shader.
3. Try the weekly loop at phone width with `?debug=1`. Check the pace of the seven-lap replay and whether the carry line feels natural when the next setup opens.

## M1-01 - Done

- Branch a/M1-01-setup. Added project, CI, engine, storage, temporary screen and debug actions.
- pnpm check passed: 6 passed, 8 Barry scoring cases todo. Chrome proof in agents/screenshots/M1-01.jpg.
- Independent review passed on round two after adding the handoff, browser proof and stronger ghost-history tests.
- Missing energy uses 3. Only podium weeks can represent best week. Average includes the last four finished weeks.
- Open: lapScore is Barry's constant placeholder. Vite reports its standard bundle-size warning.

## M1-02 - Done

- Branch b/M1-02-world. Added the track, ghost cars, playback, cameras, finish states, tire-mark slot and debug meter.
- pnpm check passed: 8 passed, 8 todo. Chrome screenshot recorded 60 fps, 36 draws and 1356 triangles. See agents/screenshots/M1-02*.jpg.
- Independent review passed on round two after opening the garage bay and moving both parking spots inside.
- Used cumulative-time gaps with small rank spacing for ties. Optional pit drag deferred. Shader remains Barry's placeholder.
- M1-01 dev CI passed.

## M1-03 - Done

- Branch a/M1-03-screens. Added responsive setup, editable daily check-in, day strip, wear gauge, results, carry line and three stats charts.
- pnpm check passed: 12 passed, 8 todo. Chrome screenshots cover 390 px setup and check-in plus desktop stats.
- Independent review passed on round two. Watch starts at day zero; a saved new setup stays active after reload. Added regression coverage for both.
- Debug finish and automatic rollover feed the same result card. DNF displays its running position separately.
- M1-02 dev CI passed. No open screen review findings.

## M1-05 - Done

- Branch a/M1-05-integration. Connected rollover, historical grids, race playback, finish states, tire marks and player-car check-in.
- pnpm check passed: 14 passed, 8 todo. Three-week flow covers a skipped week, ghost changes, outcomes and carry. Screenshots in agents/screenshots/M1-05*.jpg.
- Independent review passed on round two. Natural rollover now keeps the pending result in the URL until Continue. A subsequent production smoke test exposed the preview base-path mismatch. Lead fixed the Vite preview path, reran pnpm check and verified the built app under the actual project prefix.
- Debug day offset stays in the URL. Tire-mark quality uses normalized final rank, with zero for a DNF. Debug finish advances to Monday on Continue.
- M1-03 dev CI passed. No open integration review findings.

### Browser smoke

- Fresh start: saved setup. Clicked the solid car to open Wednesday's check-in. Used Next day for Thursday and Friday. Reload preserved all three entries and the debug date.
- Finish week now: P2. Watch the race played from 0 to 7 and showed the podium. Continued into the next setup.
- Zero check-ins: finished the next week, watched DNF, saved "Rest on Thursday", continued and saw the line in setup. Stats showed both finished weeks.
- Full carry path with history: reset, chose Push and a Friday pit, filled six past weeks, then logged three low-energy days. Reloaded and finished P4. Watched the garage finish, saved "Keep Friday free" and verified it in next week's setup. Position and planned-rest charts included the finished week.
- Edited a missed Monday. Advanced an empty week over the Monday boundary. The production preview at 390 px kept its DNF result and carry action after reload. Continue opened the next setup, which also survived reload.

## Milestone 2

### Summary

- M2-01 through M2-04 are complete on night/2026-12-02. Plan focus items and pit sectors, check in by sector, see the car run a lap, then review Your week.
- Six isolated demo presets cover first use, midweek, podium, finish, DNF and season history. Debug and demo shortcuts support next day, finish, replay and speeds up to 8x.
- pnpm check passed with 41 tests passing and 9 scoring TODOs for Barry. Chrome verified the 390 px form, desktop week view, drag-to-pit, sector flashes, six production demo URLs and real-save isolation on exit.
- Barry's sector score returns 0.5. Tire wear, position and race outcome are calculated. The shader remains a placeholder. Barry reviews and merges the integration PR.

### Preparation

- Fetched origin/main at 7063446. The root drop was f1-v2-docs.zip plus an untracked agents/TASKS-M1.md on the older checkout. Kept the tracked M1 file from origin/main. The ignored .DS_Store was Finder metadata. Removed the archive and extraction directory after verifying one match for each v2 document.
- Before staging, git status --short --untracked-files=all showed:

```text
 M docs/DECISIONS.md
 M docs/design.md
?? agents/TASKS-M2.md
```

### M2-01 - Done

- Branch a/M2-01-engine. V2 weeks store focus, planned breaks, sector entries and notes. Engine computes sector wear, daily laps, positions, DNF and ghost grids. New v2 storage starts empty.
- pnpm check passed with 24 tests passing and 9 todo for Barry. A worked Push lap covers the wear penalty. Note-only days count as no lap.
- Independent reviewer found no blocking defect. Moved the tough-sector threshold to config and added the wear example. Engineer feedback prioritizes the tires line over tomorrow's planned stop.
- Migrated existing screen callers and the world test fixture to keep this branch buildable. The next two tasks provide their full v2 interactions. No unresolved engine findings.

### M2-02 - Done

- Branch a/M2-02-screens. Sunday setup takes three colored focus items and individual pit sectors. One Save updates the check-in and shows the position and tire change. Your week replaces Stats.
- pnpm check passed with 27 tests passing and 9 todo. Chrome at 390 px saved all three colors, a focus item and a planned break. The desktop week view showed one matching focus sector and one of one planned breaks taken. See agents/screenshots/M2-02-*.jpg.
- Independent review caught a summary timer that restarted after navigation and a dismiss label that hid the summary from assistive technology. Moved expiry to Dashboard and associated the button with the summary text. No open screen findings.
- Position and wear compare the edited day's engine result immediately before and after Save. The rhythm grid averages observed feels per weekday and sector. A renamed focus item keeps its identity.

### M2-03 - Done

- Branch b/M2-03-world. A saved check-in starts a 4.5 second lap past three painted sector lines. Each logged feel lights its stretch of track. A break takes the inside paved pit route.
- pnpm check passed with 31 tests passing and 9 todo after connecting the screens. Chrome pointer-dragged the car into the pit box. The afternoon row opened with a break selected and saved alongside the morning feel. See agents/screenshots/M2-03-lap.jpg and M2-03-break.jpg.
- Independent review found a visible lane edge that rejected drops. Hit testing now uses the paving triangles, with regression checks on both edges. The podium was shifted to clear the lane.
- Local time before noon selects morning, before 18:00 selects afternoon, and later selects evening. A fresh pit row starts with Okay; an existing feel is preserved. No open world findings.

### M2-04 - Done

- Branch a/M2-04-demo. Each preset has a separate storage key; leaving a demo clears that preset and returns to the real save. Edits survive a reload in demo. Seeded outcomes come from the engine.
- pnpm check passed with 41 tests passing and 9 todo. Chrome opened all six URLs under the production base path. Exit demo restored the byte-identical real save after every preset. The podium replay ran at 8x; the season showed ten finishes. See agents/screenshots/M2-04-demo.jpg.
- Independent review identified date drift between visits and a direct storage access that failed with storage disabled. Demo persistence now records the simulated calendar date. A rollover regression and a Chrome check with storage blocked verified both fixes.
- Midweek and season open on Wednesday; completed races open on Sunday. First use begins on Monday. Shortcuts leave typing and browser modifier commands alone. Vite reports its existing bundle-size warning for the 3D app.

## Milestone 3 code lane

Summary: M3-C3 model loading, M3-C1 check-in fixes, M3-C2 tire marks and M3-C5 recording mode are complete. Each task passed pnpm check and a spec review before its merge. The final suite has 54 passing tests and 9 existing sector-score todos. Four browser screenshots are in agents/screenshots/. M3-C4 is postponed. Barry merges the integration PR.

Cleanup: removed the clean dev, Art/M3-00 and Art/M3-00b worktrees and pruned. Kept Art/M3-01-claude because origin/HEAD..HEAD listed four commits (also on its remote comparison branch). Left the active Art/M3-01 worktree alone. Deleted 19 merged local branches: all six a/M1 branches, all four a/M2 branches, both b/M1 branches, b/M2-03-world, c/M3-00-art-setup, c/M3-00b-pipeline-fixes, 1h-barryy/dev, dev, m/T-01-tidy and the old night/2026-12-02. Kept main and the checked-out 1h-barryy/Art. Recreated night/2026-12-02 from PR #7's merge commit for this run.

### M3-C3 - done - b/M3-C3-models

- Named GLBs replace the car, garage and podium independently. Keep the original geometry until the corresponding file loads. Share merged geometry and one material across the ghost meshes.
- The player keeps wheel, steering and flap pivots. Use the exported flap stop. Park cars in front of the compact awards stand so the full-size cars do not intersect.
- Support CA_Car_Hero from main and CA_Car_A from the art branch. An isolated copy of the art pipeline produced a 263684-byte CA_Car_A with 12 meshes. Chrome loaded it on the production base path; its ghost has one mesh. No export shipped.
- Self-review against the spec: checked scale, palette and vertex colors, fallback, pivots, ghost bounds and draw count. pnpm check passed (45 tests, 9 existing todos). Screenshot: agents/screenshots/M3-C3-fallback.jpg.

### M3-C1 - done - a/M3-C1-checkin

- A break can be saved with no feel, by hand or after dragging to pit. Removing the only selection clears the row. The store saves the edited day in one write.
- Breaks recover wear and count as logged. The answer, track flash and rhythm grid identify pit stops. Mixed rhythm cells average ordinary feels and also identify breaks.
- Compare cumulative time to the best ghost through the same day (tied or ahead). Check the current and prior two calendar days for untouched focus items, starting Wednesday. Pick one line in tires, planned stop, pace, focus order.
- Self-review: tested an empty drag, preserved feel, save and undo, wear, summary, rhythm and all rule priorities. pnpm check passed (49 tests, 9 existing todos). Chrome screenshot: agents/screenshots/M3-C1-break.jpg.

### M3-C2 - done - b/M3-C2-tiremarks

- Each visible week draws two soft rubber tracks on one ribbon, with periodic noise along each wheel path. A fixed weekly offset separates the pairs. The shader uses single-pass transparency.
- Fade starts at the same opacity for every week. Lower quality increases the fade rate; the mesh disappears at eight weeks.
- Self-review: checked age-only placement, seam, draw count and cutoff. pnpm check passed (51 tests, 9 existing todos). Chrome screenshot: agents/screenshots/M3-C2-season.jpg from ?demo=season.

### M3-C5 - done - b/M3-C5-record

- Record mode hides the demo badge, debug panel, frame meter and idle replay controls. Normal replay controls appear during a race. Record and debug enable G (garage), T (track) and P (podium), including repeat shots after manually moving the camera.
- Documented recording URLs and keys in README.md. The existing demo/debug replay shortcuts keep their bindings. Form inputs keep keyboard focus.
- Self-review: exercised record plus debug plus season in Chrome and checked all three smooth camera targets, form typing and the ordinary UI in tests. pnpm check passed (54 tests, 9 existing todos). Screenshot: agents/screenshots/M3-C5-record.jpg.
