# F1 Interactive World — Design Doc (v0.2)

**Working title:** F1 Interactive World
**Type:** Mobile app (personal life / weekly rhythm) with a low-poly 3D world as its interface
**Status:** Concept defined, pre-prototype
**Last updated:** 2026-11-30

---

## 1. One-liner

> Your week is a race. Plan it in 30 seconds on Sunday, check in lightly each day, and watch your car run against the ghosts of your past weeks, in a small living paddock you can also drive around.

## 2. Positioning

- **It's an app.** People open it for a real-life reason: to run their week well. They don't open it to play a game.
- **It feels like a game.** Tutorials, juicy feedback, haptics, celebrations and game structure are welcome. The label "game" is what we avoid, because it narrows who will try it.
- **The test:** a user describing it to a friend should say *"it's how I keep track of my week, and it looks like an F1 team"*, not *"it's an F1 game"*.

## 3. Design principles

1. **The world gives something back.** It should never just be "input → watch an animation". The world plans, warns, compares and remembers.
2. **Light to use.** Daily input takes seconds. Sunday strategy takes about 30 seconds and can be skipped.
3. **Measure adherence, not output.** A well-rested week that followed its plan is a good week. The app must never become a productivity scorer.
4. **Everything core is readable without F1 knowledge.** Universal car concepts carry the function. F1-specific concepts are optional depth for fans.
5. **Fast tasks bypass the world.** Anything that needs to take under 5 seconds is a gesture or a 2D sheet, never a 3D navigation task.
6. **Single-player first.** The world is full from day one because it is built from the user's own data.

## 4. Metaphor mapping

### Core layer (must be readable by anyone)

| Concept | Meaning |
|---|---|
| Race | One week (Mon → Sun) |
| Lap | One day |
| Season | One year |
| Tire wear | Energy / fatigue |
| Pit stop | Planned rest |
| Garage | Home base: strategy, history, trophies |
| Pace / track position | How well this week is following its plan |
| Ghost cars | The user's past weeks |
| Podium | Finishing top 3 against your ghosts |
| Weather / light | Mood or overall tone of the day (optional, v2) |

### Fan layer (optional, never required)

Tire compounds, DRS, undercut/overcut, safety car, team radio jargon, qualifying. Use these as flavor text, easter eggs and secondary visuals only.

## 5. Core loop

```
Sunday Strategy (≈30s) → Race Week (daily check-ins) → Race Result (weekend) → Season (accumulates)
        ↑                                                                              │
        └──────────────────────────────────────────────────────────────────────────────┘
```

### 5.1 Sunday Strategy: "Car Setup"

Strategy is presented as **tuning the car in the garage**, so the planning feature and the tuning toy are the same thing.

- **Race mode** (a single slider, presented as the downforce ↔ top-speed trade-off):
  - *Push*: busy week, high output expected
  - *Balanced*: default
  - *Conserve*: recovery week, low output expected
- **Pit days:** tap 1–2 days on the race calendar as planned rest.
- If skipped, the app defaults to *Balanced* with no pit days.

### 5.2 Race Week: daily check-in

Target: under 10 seconds, done in world or via a bottom sheet.

Draft check-in (to be validated):
- **Energy** (1–5) → updates tire wear
- **Did today go to plan?** (no / partly / yes) → updates pace
- **Pit day?** Drag the car into the pit lane to log rest (≈1s gesture, triggers a pit-crew animation)
- Optional: one line of text or one photo, kept as a memory for the season

**Team radio (race engineer):** short, proactive messages based on state, for example:
- "Five laps without a stop, tires are going off. Box this week?"
- "On pace with your best week. Keep it steady."

Keep the tone dry and supportive, never nagging. At most one message per day.

### 5.3 Race Result (end of week)

There is **no separate review/debrief screen**. The race result *is* the review.

- Final positions are computed from the week's data against the ghost field (see §6).
- **Podium (P1–P3):** celebration sequence with podium, trophy and confetti/champagne, plus haptics. The trophy is placed in the garage.
- **Off the podium:** a short, neutral finish. The car crosses the line and returns to the garage.
- **DNF (no check-ins / abandoned week):** the car is towed back, a mechanic pats it, and "next race starts Monday". No punishment, but it isn't hidden either.

### 5.4 Season

- The garage and paddock accumulate trophies, memories (photos/notes) and a season standings board.
- Driving around the paddock is how you browse the season (§7).

## 6. The field: who else is on track

**Decision:** the other cars on the grid are the **user's own past weeks**. This keeps the app single-player, fills the grid from day one (after a few weeks) and makes "podium" meaningful without any other users.

Proposed grid (draft):

| Car | Source |
|---|---|
| You | This week, live |
| Last Week | Previous week's result |
| Best Week | Best week of the season |
| Season Average | Rolling average of the last 4–8 weeks |
| (optional) Two Weeks Ago, etc. | Fill out the grid |

- **Podium = finishing top 3** in this field.
- **Comparison is mode-aware:** pace is measured as adherence to the week's own plan, so a *Conserve* week that rested as planned can beat a *Push* week.
- **Watch out for the treadmill.** If the only rival is "last week", a great week makes the next one harder to win. Including *Season Average* gives a stable, beatable rival. This needs testing.
- **First weeks (cold start):** use 1–2 neutral "rookie" ghost cars that run a fixed baseline pace until real history exists.

### 6.1 Ambient traffic (non-data)

To make the world feel alive, fictional-team cars can run laps in the background, testing in the pit lane, or parked in other garages. They carry **no data** and never affect results.

### 6.2 Future social layer (not in v1)

Friends can opt in to appear as cars on your grid (async, as ghosts). This only comes later and only works with consent.

## 7. Free Drive mode (the toy layer)

The user can take the car out on track at any time.

- **Drive freely:** arcade controls, explore the track and paddock.
- **Race the ghosts:** line up against Last Week / Best Week / Season Average cars.
- **Explore:** trophies, memories and past-race markers sit around the paddock and track side, and driving past them is how you browse history.
- **Tune:** the garage setup (§5.1) is accessible here too.

**Separation rule:** Free Drive results never change the weekly race result. The real-life week decides the podium. Driving skill is for fun only.

How ghosts drive in Free Drive: each ghost's **AI speed profile is scaled by that week's score**, so a better past week is a faster opponent. A separate classic **time-trial ghost** (your own recorded best lap) is optional.

## 8. Car simulation and wheel-to-wheel

There are two different contexts, and they get different technical treatment.

### 8.1 Weekly race visualization (data-driven, choreographed)

There is no physics simulation here. Positions come from data.

- The track is a closed spline (e.g., Catmull-Rom). Each car has `progress` (0 → 1 over the week) and `lateralOffset` (lane).
- Each day's data sets each car's target progress. Cars ease toward targets during playback.
- **Overtakes are authored animations** triggered when the order changes: the trailing car moves to the overtaking lane (lateral offset), closes up in the slipstream, passes, then returns to the racing line.
- The result is deterministic, cheap, and always matches the data.

### 8.2 Free Drive (player-controlled, arcade)

- **Player car:** kinematic arcade model with throttle, brake and steering, plus simple grip and drift feel. No real tire/suspension physics.
- **AI / ghost cars:** follow the racing-line spline with a per-car speed profile, then add:
  - **Lateral offset behavior:** if a slower car is ahead within a radius, shift to an overtaking line; if the player is alongside, hold the line or yield.
  - **Rubber-banding** (light) to keep races close and fun.
- **Collisions:**
  - Ghosts are **non-colliding** (translucent, pass-through). This is cheap and fits the fiction.
  - Ambient/AI and future friend cars use **simple arcade bumps** (impulse pushes, no damage).
- **Proper wheel-to-wheel** (defending, blocking, side-by-side corners) is a v2+ feature. For v1, a convincing illusion comes from lateral offsets, slipstream effects (speed lines, audio) and close-pass camera moments.

## 9. Mobile interaction

| Gesture | Action |
|---|---|
| Tap car | Open today's lap / check-in |
| Drag car into pit lane | Log a pit (rest) day |
| Swipe / drag on world | Orbit and pan camera |
| Pinch | Zoom between paddock overview ↔ close-up |
| Tap garage | Strategy / car setup |
| Tap trophy or marker | Open memory or past race |
| Free Drive | Hold to accelerate, drag to steer (or tilt, optional) |

- Haptics on pit stop, overtake, podium and check-in confirmation.
- Smooth, authored camera transitions between states (garage ↔ track ↔ podium).
- Complex input (text, edits) uses a 2D bottom sheet over the world.

**Onboarding:** the first session is **FP1 (Free Practice 1)**, a guided first lap that teaches by doing:
1. Meet the race engineer (radio)
2. Set up the car (= first strategy)
3. Do one check-in (= first lap)
4. Drag the car into the pit (= learn the rest gesture)
5. See a rookie ghost on track

## 10. Visual direction

- Stylized low poly in the spirit of Bruno Simon's work: **large clean color fields, few but deliberate details**, diorama scale.
- **One shared palette texture.** All assets UV-map onto a single color atlas for cohesion.
- **Baked lighting / AO** gives simple geometry weight. Add soft shadows.
- **Detail is concentrated** on the hero car (livery, tire sidewalls), pit equipment and small paddock props. Large surfaces stay clean.
- Playful but not childish. No photorealism.
- **Original team and livery only.** No real team liveries, F1 logos or trademarks.

## 11. Asset pipeline

| Asset | Method |
|---|---|
| Hero F1 car | **Hand-modeled in Maya** (it's the focal point, and the silhouette and proportion must be right) |
| Track pieces (curbs, barriers, tire walls, run-off) | Procedural / scripted generation (Blender + Claude Code, lowpoly-env-assets skill) |
| Garages, pit boxes, paddock buildings | Modular kit, scripted generation + hand cleanup |
| Grandstands, trees, cones, props | Scripted generation or adapted packs (Kenney / Quaternius / Poly Pizza), re-colored to palette |
| Pit crew | Simple stylized low-poly figures with a minimal rig |
| Trophies, memory markers | Small hand-made set |

- Hard gates per asset: scale, pivot, poly budget, palette-only materials.
- Export format depends on stack: **glTF/GLB** for web/R3F, FBX for Unity.

## 12. Technical stack (open)

| Option | Pros | Cons |
|---|---|---|
| React Three Fiber (web, PWA or wrapped) | Bruno-style web lineage, fast iteration, shareable link | Mobile perf and haptics limits |
| R3F inside Expo / React Native | Native app feel, haptics | More integration complexity |
| Unity (mobile) | Strong tooling, physics, existing experience | Heavier for an "app" feel; UI less app-like |

Decide after the first prototype spike.

## 13. MVP prototype scope

Goal: prove that **the world gives something back**, beyond being an output animation.

Include:
- One scene: garage + a short track loop
- Hero car (blockout is fine) + 2 ghost cars
- Sunday strategy (mode slider + pit days)
- Daily check-in (energy, plan, drag-to-pit)
- Weekly race playback with choreographed overtakes
- Podium celebration / neutral finish / DNF states
- Fake data generator to simulate several weeks quickly

Exclude:
- Free Drive racing (a simple drive-around is OK if cheap)
- Team radio (stub with text)
- Social, accounts, sync
- Weather/mood layer

**Validation test:** show the world to 5 people with no explanation and ask "how is this person's week going?" If they can answer, the interface works.

## 14. Open questions

1. **What exactly drives pace?** Is "went to plan" (self-reported) enough, or is more structure needed (e.g., 1–3 named goals per week)?
2. **Ghost field composition:** last week vs best week vs rolling average. Which mix feels fair and avoids the treadmill?
3. **Daily vs weekly granularity:** do users need to see per-day position changes, or only the weekly result?
4. **Team radio tone and frequency:** how often before it becomes nagging?
5. **Memories:** how much journaling belongs here vs staying lightweight?
6. **Stack decision** (see §12).
7. **Original team identity:** name, livery, colors.

## 15. Explicitly out of scope (for now)

- Realistic driving physics
- Multiplayer / real-time racing
- Full open world
- Points, levels or currencies unrelated to real-life data
- Real F1 licensing, teams or drivers
