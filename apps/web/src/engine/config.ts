export const config = {
  toughStreak: 3, // design.md section 7: tough sectors before engineer feedback.
  noLap: 0.3, // design.md section 7: completely unlogged day.
  drain: { great: 0, good: 0.15, okay: 0.45, drained: 0.9 }, // design.md section 7: wear by color.
  baseLapSeconds: 90, // design.md section 7: reference lap duration.
  lapTimeStart: 1.15, // design.md section 7: starting lap-time multiplier.
  scoreWeight: 0.3, // design.md section 7: lap-time reduction per point.
  wearPenaltyStart: 0.7, // design.md section 7: wear where the penalty starts.
  wearPenaltyMax: 0.15, // design.md section 7: penalty at full wear.
  sectorWear: 0.02, // design.md section 7: baseline wear per non-break sector.
  restRecovery: 0.25, // design.md section 7: wear removed by a break.
  modeWearRate: {
    push: 0.25, // design.md section 7: energy-related wear in Push.
    balanced: 0.18, // design.md section 7: energy-related wear in Balanced.
    easy: 0.12, // design.md section 7: energy-related wear in Easy.
  },
  dnfMinCheckIns: 3, // design.md section 7: minimum entries to finish.
  podiumPlaces: 3, // design.md section 7: top finishing places.
  rookieScore: 0.6, // design.md section 7: fixed rookie input to the lap-time formula (M1-01).
};
