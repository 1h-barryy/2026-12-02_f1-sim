# F1 Interactive World - Design Doc (v1.0, course version)

**Last updated:** 2026-12-02
**Other docs:** `art-direction.md` (how it should look and how art gets checked), `AGENTS.md` (who does what), `SETUP.md` (tools and repo setup)

This doc describes the **course version**: a web app, about 10-20 hours of development, built to be small and solid. Bigger ideas we've discussed are kept in the "Later" list at the end so they aren't lost.

---

## 1. The idea in one paragraph

Your week is a race. On Sunday you set up your car for the coming week (push, balanced or easy) and pick a day or two to rest ("pit stops"). Each day you check in in a few seconds: how's your energy, did today go to plan, did you rest. Your car runs a lap for each day, against translucent "ghost cars" that are your own past weeks. At the end of the week you see the race play out, and if you finish top 3 you get a podium celebration. It all happens in a small, toy-like 3D F1 paddock.

## 2. What it is (and isn't)

- **It's an app people open for a real reason:** to run their week well. It *feels* like a game (playful, tactile, celebrations), but it isn't sold as one.
- A user describing it to a friend should say: *"it's how I keep track of my week, and it looks like an F1 team."*

## 3. Design principles

1. **The world gives something back.** Not just "type something, watch an animation". The world shows your state at a glance and compares you with your past weeks.
2. **Light to use.** A daily check-in takes seconds. Sunday setup takes about 30 seconds and can be skipped.
3. **Reward following your own plan, not doing more.** A well-rested week that went to plan is a good week. This is never a productivity scorer.
4. **Anyone can read it, F1 fan or not.** Core meaning uses everyday car ideas (fuel, tires, pit stop, finish line). F1 details are just flavor.
5. **Quick tasks skip the 3D.** Anything that should take a few seconds is a tap or a simple panel, never a camera trip.
6. **Works alone.** Your own past weeks fill the track, so it never feels empty.
7. **Let it go.** Inspired by Warren Buffett's last letter: don't beat yourself up over past mistakes, learn at least a little from them, move on, and it's never too late to improve. In the app this means:
   - **Bad weeks fade.** A bad week races you only once (as "Last Week"), then leaves the grid. The grid keeps your best week and your average.
   - **Tire marks fade.** Each past week leaves marks on the track. They fade over time, and bad weeks fade fastest. (This is Barry's shader.)
   - **Carry one thing.** After a bad or unfinished week, one optional question: *"One thing to take into the next race?"* That single line shows up at next Sunday's setup. No long review.
   - **Monday is a clean start.** The car is repaired, the track is clean. No streaks to break, nothing to "lose".

## 4. How F1 ideas map to life

- A race: One week (Monday to Sunday)
- A lap: One day
- Tire wear: Tiredness (from your energy check-ins)
- Pit stop: A planned rest day
- Garage: Home screen: setup, history, trophies
- Ghost cars: Your past weeks
- Podium: Finishing top 3 against your ghosts
- Tire marks on track: Traces of past weeks, fading with time

## 5. The weekly loop

**Sunday: car setup (about 30 seconds, skippable)**
- Choose a mode: **Push**, **Balanced** (default) or **Easy**.
- Tap 1-2 days as pit stops (rest days).
- See last week's "one thing to carry" line, if there is one.

**Every day: check-in (a few seconds)**
- Energy: 1 to 5
- Did today go to plan? No / Partly / Yes
- Rested today? (In the 3D view you can also drag the car into the pit lane.)
- Optional: one short note.

**End of week: the race**
- The week plays back as a race against the ghosts.
- **Top 3:** podium celebration, trophy goes in the garage.
- **Otherwise:** the car crosses the line and rolls back to the garage. Calm, no drama.
- **Too few check-ins (DNF):** the car is towed back, a mechanic pats it, "next race starts Monday."
- Bad week or DNF -> the "one thing to carry" question.

**Stats page:** simple charts: weekly finishing position, energy vs tire wear, how often you rested as planned.

## 6. The ghost cars (who you race)

- You: This week
- Last Week: Your previous week (any week, good or bad, races you once this way)
- Best Week: Your best week so far
- Average: The average of your last 4 weeks
- Rookie: A fixed "okay" week, used only while you have less than 2 weeks of history

Ghosts are see-through and never collide with anything.

## 7. The race engine (how results are calculated)

All of this is plain TypeScript in `apps/web/src/engine/`, with no screen or storage code inside. **Numbers are starting values we'll tune.**

**Daily lap score `s` (between 0 and 1)** - *Barry writes this function (`lapScore.ts`).*

- Planned rest day
  - What happened: Rested
  - Score: 1.0
- Planned rest day
  - What happened: Didn't rest
  - Score: 0.4
- Normal day
  - What happened: Went to plan: yes / partly / no
  - Score: 1.0 / 0.6 / 0.2
- Normal day, unplanned rest
  - What happened: Mode = Easy
  - Score: 0.9
- Normal day, unplanned rest
  - What happened: Mode = Push or Balanced
  - Score: 0.6
- No check-in
  - Score: 0.3

**Tire wear (0 = fresh, 1 = worn out)**
```
each day:   wear = wear + modeRate * (5 - energy) / 4 + 0.05     (capped at 1)
rest day:   wear = wear - 0.6                                     (not below 0)
modeRate:   Push 0.25, Balanced 0.18, Easy 0.12
```
If wear goes above 0.7, that day's lap gets slower: `penalty = 0.15 * (wear - 0.7) / 0.3`.
This is what makes resting smart, which is the whole point of the metaphor.

**Lap time and race**
```
lapTime  = 90 * (1.15 - 0.30 * s + penalty)      // seconds, just for show
raceTime = the 7 lap times added up
```
- Running totals after each day give everyone's position each day. The 3D playback uses this.
- **DNF:** fewer than 3 check-ins.
- **Podium:** finishing position 1-3.

## 8. The 3D world

- **One small diorama:** garage, pit lane, a short loop of track, a podium.
- **Track:** a smooth closed curve. Each car has "how far along" and "which lane".
- **Race playback:** cars move toward each day's positions. When the order changes, a short overtaking animation plays (move over, pass, move back). No physics: results always match the data.
- **Camera:** fixed, smooth moves between garage view, track view and podium view; drag to look around, pinch/scroll to zoom.
- **Tire marks:** a shader draws faint marks for past weeks and fades them by age (and faster for bad weeks).
- Looks: see `art-direction.md`.

## 9. Technical plan

### 9.1 Tools we're using

- Language: TypeScript
- Web app: Vite + React
- 3D: three.js + React Three Fiber + drei
- App state + saving: Zustand, saved in the browser (localStorage)
- 2D animation: Framer Motion
- Charts: Recharts
- Tests: Vitest
- Code checks: ESLint + Prettier + TypeScript type check
- CI: GitHub Actions: lint, type check, tests, build on every push and PR
- Hosting: GitHub Pages (free, static)
- Art: Blender (scripts run without opening Blender) -> `.glb` files; hero car later in Maya
- Package manager: pnpm

No server, no database, no API keys. Everything runs in the browser.

### 9.2 Course criteria (pick 2 of 7)

- Rich interactivity through new technology (WebGL)
  - Using it?: **Yes**
  - How: The whole app lives in a real-time 3D world with in-world input, camera moves and a custom shader
- Substantial data analysis or visualization
  - Using it?: **Yes**
  - How: The race engine turns daily check-ins into lap times, positions and wear; shown as a 3D race replay plus a stats page
- Third-party API
  - Using it?: Maybe, if time
  - How: Real local weather from Open-Meteo (no key needed) changes the sky
- Frontend-backend, database, Expo/phone, ML
  - Using it?: No
  - How: Kept for later

### 9.3 Other course requirements

- Brand-new project: New repo
- About 8+ hours of new work: Planned at 10-20 hours
- Some code written or seriously changed by Barry: `apps/web/src/engine/lapScore.ts` and the tire-mark shader in `apps/web/src/world/shaders/`
- 3-5 meaningful automated tests: Race engine tests (see 9.6)
- GitHub Actions CI, passing on the final commit: CI workflow from the first task
- Multiple commits: One branch and PR per task
- Human-driven design iteration: This conversation's history + `docs/DECISIONS.md` (a dated log of design decisions) + art reviews
- Robust, working UX: Testing version first, then a full click-through test before submitting
- Safe API key handling: Not needed: no keys

### 9.4 Folder layout

```
f1-world/
  apps/web/
    package.json       # Vite app scripts and dependencies
    src/
      engine/          # Plain TypeScript race engine
        lapScore.ts    # Barry's scoring function
      data/            # Types, saved weeks, fake history and debug actions
      ui/              # Setup, check-in, results and stats
      world/           # Scene, track, cars, camera and playback
        shaders/       # Barry's tire-mark shader
      main.tsx
    public/models/     # Approved .glb models
  package.json         # Commands run from the repo root
  pnpm-workspace.yaml
  pnpm-lock.yaml
  art/                 # Blender scripts, specs, palette and checks
  references/          # Mood and style references
  docs/                # Design, setup and decisions
  agents/              # Tasks and handoffs
  .github/workflows/   # CI and Pages deployment
```

### 9.5 Saved data (in the browser)

```ts
type Mode = 'push' | 'balanced' | 'easy';

interface DayCheckIn {
  date: string;            // '2026-12-07'
  energy: 1 | 2 | 3 | 4 | 5;
  onPlan: 'no' | 'partly' | 'yes';
  rested: boolean;
  note?: string;
}

interface Week {
  id: string;              // '2026-W50'
  mode: Mode;
  pitDays: string[];       // dates
  checkIns: DayCheckIn[];
  carryLine?: string;      // the "one thing to carry" answer
  status: 'open' | 'finished';
}

interface RaceResult {     // calculated by the engine, never typed in
  weekId: string;
  lapTimes: number[];      // 7 numbers
  wearByDay: number[];
  positionsByDay: Record<string, number[]>;  // car id → position each day
  finalPosition: number;
  outcome: 'podium' | 'finish' | 'dnf';
}
```

- Results are always recalculated from check-ins, so changing the formula never breaks old data.
- A small **debug panel** (dev only): skip to the next day, fill a fake history of past weeks, reset everything.

### 9.6 Tests

At least these (more is fine):
1. A fixed sample week gives exactly the hand-calculated lap times and final position.
2. Resting on a planned rest day always lowers tire wear.
3. A better "went to plan" answer never makes a lap slower.
4. Fewer than 3 check-ins gives a DNF.
5. Saved data survives a page reload (store test).

The `lapScore` tests are written first and start as "to do". Barry writes the function until they pass.

## 10. Milestones

**Milestone 1 - Testing version (grey boxes are fine)**
The full loop works: Sunday setup -> 7 check-ins (debug "next day" button) -> race playback against ghosts -> podium / finish / DNF -> "one thing to carry". Data saved in the browser. CI green.

**Milestone 2 - Look and feel**
Generated art kit and car in the final style, tire-mark shader, camera polish, celebration polish, stats page.

**Milestone 3 - Ready to submit**
Full click-through test, edge cases (empty history, missed days, reload mid-week), final CI green, deployed to GitHub Pages. Optional: Open-Meteo weather.

## 11. Open questions

1. Team name and colors.
2. Is "did today go to plan?" enough, or do people need 1-3 named goals per week?
3. How strongly should bad weeks fade? (Tune when we see the shader.)

## 12. Later (not in the course version)

Phone app (Expo), server + database, accounts and sync, AI-written "team radio" messages, energy forecast with machine learning, Free Drive (drive the car yourself and race your ghosts), wheel-to-wheel AI cars, friends' ghosts, photo memories.
