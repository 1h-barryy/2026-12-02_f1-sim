export const config = {
  lapScore: {
    rest: 1, // design.md section 7: planned rest taken.
    missedRest: 0.4, // design.md section 7: planned rest skipped.
    yes: 1, // design.md section 7: day went to plan.
    partly: 0.6, // design.md section 7: day partly followed plan.
    no: 0.2, // design.md section 7: day went differently.
    easyRest: 0.9, // design.md section 7: unplanned rest in Easy.
    otherRest: 0.6, // design.md section 7: unplanned rest in Push or Balanced.
    missing: 0.3, // design.md section 7: no check-in.
  },
  baseLapSeconds: 90, // design.md section 7: reference lap duration.
  lapTimeStart: 1.15, // design.md section 7: starting lap-time multiplier.
  scoreWeight: 0.3, // design.md section 7: lap-time reduction per point.
  wearPenaltyStart: 0.7, // design.md section 7: wear where the penalty starts.
  wearPenaltyMax: 0.15, // design.md section 7: penalty at full wear.
  dailyWear: 0.05, // design.md section 7: baseline wear per active day.
  restRecovery: 0.6, // design.md section 7: wear removed on a rest day.
  modeWearRate: {
    push: 0.25, // design.md section 7: energy-related wear in Push.
    balanced: 0.18, // design.md section 7: energy-related wear in Balanced.
    easy: 0.12, // design.md section 7: energy-related wear in Easy.
  },
  missingCheckInEnergy: 3, // design.md section 7: midpoint used when energy is absent from the wear formula.
  dnfMinCheckIns: 3, // design.md section 7: minimum entries to finish.
  podiumPlaces: 3, // design.md section 7: top finishing places.
  rookieScore: 0.6, // design.md section 7: fixed rookie input to the lap-time formula (M1-01).
};
