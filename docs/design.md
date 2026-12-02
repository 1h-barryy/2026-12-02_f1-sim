# F1 Interactive World - Design Doc (v2.0, course version)

**Last updated:** 2026-12-02
**Other docs:** `art-direction.md` (how it should look and how art gets checked), `AGENTS.md` (who does what), `SETUP.md` (tools and repo setup)

This doc describes the **course version**: a web app, about 10-20 hours of development, built to be small and solid. Bigger ideas we've discussed are kept in the "Later" list at the end so they aren't lost.

---

## 1. The idea in one paragraph

Your week is a race and each day is a lap. A lap has three sectors: morning, afternoon and evening. On Sunday you write down up to three things you care about this week, choose how hard you want to push, and plan a few pit stops: short, deliberate breaks like an evening off or a long lunch. Each evening you tap a color for each sector (how it went), and your car runs that lap right away: the sectors light up, tires wear or recover, and you see where you stand against translucent "ghost cars" that are your own past weeks. At the end of the week the race plays out, and a top-3 finish gets a podium. Over a season your garage and team grow with you. It all happens in a small, toy-like 3D F1 paddock.

**What changed in v2 (2026-12-02):** after playing the v1 testing version, the inputs felt abstract: the setup was only a mode, the check-in asked "did today go to plan?" without a plan, and the stats were the app's own numbers. v2 puts the user's own content in (focus items, sectors of their real day), makes every check-in get an immediate response, and turns stats into "your week". See docs/DECISIONS.md.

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
8. **Your words, your week.** The content is the user's own: what they care about this week, how each part of their day went. The app never invents goals for them.
9. **Every check-in gets an answer.** Within a second of saving, the world responds: the lap runs, sectors light up, tires change, position changes, sometimes a short engineer line.
10. **Something grows because you showed up.** Over a season the garage, the crew and the car grow. Growth comes from showing up (checking in), never from doing more.

## 4. How F1 ideas map to life

- A race: One week (Monday to Sunday)
- A lap: One day
- Sectors 1, 2, 3: Morning, afternoon, evening
- Sector colors (like F1 timing screens): purple = great, green = good, yellow = okay, red = drained
- Tire wear: Tiredness; tough sectors wear the tires, breaks recover them
- Pit stop: A deliberate break in a sector (an evening off, a long lunch, a walk); a whole day off is a pit stop in all three sectors. Works for people who work Monday to Friday.
- Focus items: Up to 3 things you care about this week, in your own words
- Garage: Home screen: setup, history, trophies; grows over the season
- Ghost cars: Your past weeks
- Podium: Finishing top 3 against your ghosts
- Tire marks on track: Traces of past weeks, fading with time

## 5. The weekly loop

**Sunday: car setup (under a minute, skippable)**
- **This week I care about:** up to 3 focus items in your own words (work, body, people, rest, anything). Optional. Each gets a color.
- **Mode**, explained in life terms: **Push** (a big, busy week), **Balanced** (a normal week, default), **Easy** (a recovery week).
- **Plan pit stops:** tap sectors on a 7 x 3 grid (days x morning/afternoon/evening), e.g. Wednesday evening and all of Saturday. Suggest at least two.
- See last week's "one thing to carry" line, if there is one.

**Every day: check-in (about 10 seconds)**
- For each sector you want to log (morning, afternoon, evening): tap one color for how it went: purple, green, yellow or red. Unlogged sectors count as neutral, never as failures.
- For each logged sector, optional: which focus item it went to, and whether it was a break (pit stop).
- Optional: one short note for the day.
- Shortcut: dragging the car into the pit lane marks the current sector as a break.
- **Immediate answer:** the car runs today's lap, the three sectors flash in your colors, the tire bar moves, the position change is shown, and sometimes a short engineer line appears (from templates, e.g. "Three tough sectors in a row without a stop. Tires are going off."). At most one line per day.

**End of week: the race**
- The week plays back as a race against the ghosts.
- **Top 3:** podium celebration, trophy goes in the garage.
- **Otherwise:** the car crosses the line and rolls back to the garage. Calm, no drama.
- **Too few check-in days (DNF):** the car is towed back, a mechanic pats it, "next race starts Monday."
- Bad week or DNF -> the "one thing to carry" question.

**"Your week" page (replaces the old stats page)**
Minimal, data-style visuals, but every item is about the user's own content:
- Focus items: how many sectors went to each one this week.
- Your rhythm: which time of day and which weekday tend to be purple/green vs red ("Wednesday evenings are often tough").
- Pit stops: planned vs taken.
- Carry lines: a timeline of every "one thing to carry".
- Best week: what it looked like (focus items, mode, pit stops).
- Season: finishing position per week.

**Season growth (garage and team)**
- Every week with at least 3 check-in days adds to the garage: a new piece of equipment, a crew member, a livery detail, a trophy shelf entry.
- Growth depends on showing up, never on position or output. A DNF week adds nothing but takes nothing away.
- Exact unlock list is decided in Milestone 3 (with the art).

## 6. The ghost cars (who you race)

- You: This week
- Last Week: Your previous week (any week, good or bad, races you once this way)
- Best Week: Your best week so far
- Average: The average of your last 4 weeks
- Rookie: A fixed "okay" week, used only while you have less than 2 weeks of history

Ghosts are see-through and never collide with anything.

## 7. The race engine (how results are calculated)

All of this is plain TypeScript in `apps/web/src/engine/`, with no screen or storage code inside. **Numbers are starting values we'll tune.** Focus items never change any score: they are for the user, not for ranking.

**Sector score (between 0 and 1)** - *Barry writes this function (`sectorScore.ts`; it replaces v1's `lapScore.ts`).*

Inputs: the sector entry (color, break or not), whether this sector was a planned pit stop, and the week's mode.

- Planned pit sector, break taken: 1.0
- Planned pit sector, no break: 0.4
- Unplanned break, mode Easy: 0.9
- Unplanned break, mode Push or Balanced: 0.6
- Normal sector by color: purple 1.0, green 0.8, yellow 0.55, red 0.3
- Sector not logged: 0.5 (neutral)

**Day (lap) score:** the average of the three sector scores. A day with no logged sectors at all is a "no lap" day with score 0.3.

**Tire wear (0 = fresh, 1 = worn out), per sector in order**
```
logged, not a break:  wear = wear + modeRate * drain(color) + 0.02     (capped at 1)
break:                wear = wear - 0.25                                 (not below 0)
not logged:           wear = wear + 0.02
drain:     purple 0.0, green 0.15, yellow 0.45, red 0.9
modeRate:  Push 0.25, Balanced 0.18, Easy 0.12
```
If wear at the end of a day is above 0.7, that day's lap gets slower: `penalty = 0.15 * (wear - 0.7) / 0.3`.
This is what makes stopping smart, which is the whole point of the metaphor.

**Lap time and race**
```
lapTime  = 90 * (1.15 - 0.30 * dayScore + penalty)      // seconds, just for show
raceTime = the 7 lap times added up
```
- Running totals after each day give everyone's position each day. The 3D playback uses this.
- **DNF:** fewer than 3 days with at least one logged sector.
- **Podium:** finishing position 1-3.

**Engineer lines (templates, no API)**
Picked by simple rules after each check-in, at most one per day, silence is fine. Examples: 3+ tough (yellow/red) sectors in a row without a break; a planned pit stop coming up; on pace with your best week; a focus item untouched for 3 days (gentle, optional).

## 8. The 3D world

- **One small diorama:** garage, pit lane, a short loop of track, a podium.
- **Track:** a smooth closed curve, split into three sectors with simple markers at the boundaries. Each car has "how far along" and "which lane".
- **Check-in response:** the player's car runs one lap; each sector of the track flashes in the color the user chose; break sectors send the car through the pit lane.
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
- Some code written or seriously changed by Barry: `apps/web/src/engine/sectorScore.ts` and the tire-mark shader in `apps/web/src/world/shaders/`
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
        sectorScore.ts # Barry's scoring function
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
type SectorId = 'morning' | 'afternoon' | 'evening';
type Feel = 'great' | 'good' | 'okay' | 'drained';   // purple, green, yellow, red

interface FocusItem {
  id: string;
  text: string;            // the user's own words
  colorSlot: 0 | 1 | 2;
}

interface SectorEntry {
  feel: Feel;
  isBreak: boolean;
  focusId?: string;
}

interface DayCheckIn {
  date: string;            // '2026-12-07'
  sectors: Partial<Record<SectorId, SectorEntry>>;
  note?: string;
}

interface Week {
  id: string;              // '2026-W50'
  mode: Mode;
  focus: FocusItem[];      // 0 to 3
  pitSectors: { date: string; sector: SectorId }[];
  checkIns: DayCheckIn[];
  carryLine?: string;      // the "one thing to carry" answer
  status: 'open' | 'finished';
}

interface RaceResult {     // calculated by the engine, never typed in
  weekId: string;
  sectorScores: number[][]; // 7 days x 3 sectors
  lapTimes: number[];       // 7 numbers
  wearByDay: number[];
  positionsByDay: Record<string, number[]>;  // car id -> position each day
  finalPosition: number;
  outcome: 'podium' | 'finish' | 'dnf';
}
```

- v1 saved data is test data only: bump the store version and start fresh (no migration needed).
- Results are always recalculated from check-ins, so changing the formula never breaks old data.
- A small **debug panel** (`?debug=1`): skip to the next day, fill a fake history of past weeks, finish the week, reset everything.
- **Demo mode** (`?demo=<preset>`): presets firstrun, midweek, podium, finish, dnf, season load seeded data into a separate storage key, so real data is never touched. Keyboard shortcuts in debug/demo mode: N next day, F finish week, R replay, 1/2/4/8 replay speed.

### 9.6 Tests

At least these (more is fine):
1. A fixed sample week gives exactly the hand-calculated lap times and final position.
2. A break sector always lowers tire wear (or keeps it at 0).
3. A better color never makes a sector score lower; an unlogged sector is always neutral.
4. Focus items never change any score.
5. Fewer than 3 check-in days gives a DNF.
6. Saved data survives a page reload (store test).

The `sectorScore` tests are written first and start as "to do". Barry writes the function until they pass.

## 10. Milestones

**Milestone 1 - Testing version (done 2026-12-02)**
The full v1 loop in grey-box 3D, deployed to GitHub Pages.

**Milestone 2 - v2 core loop (current)**
Focus items, sectors, pit sectors, 10-second check-in with an immediate answer, engineer lines, "Your week" page, demo mode. Barry writes `sectorScore.ts`.

**Milestone 3 - Look and feel**
Reference images, palette and team identity, generated art kit and hero car, tire-mark shader (Barry), season growth in the garage, camera and celebration polish.

**Milestone 4 - Ready to submit**
Full click-through test, edge cases (empty history, missed days, reload mid-week), final CI green on main, deployed. Optional: Open-Meteo weather.

## 11. Open questions

1. Team name and colors.
2. Exact season growth unlocks (Milestone 3).
3. How strongly should bad weeks fade? (Tune when we see the shader.)

## 12. Later (not in the course version)

Phone app (Expo), server + database, accounts and sync, AI-written "team radio" messages, energy forecast with machine learning, Free Drive (drive the car yourself and race your ghosts), wheel-to-wheel AI cars, friends' ghosts, photo memories.
