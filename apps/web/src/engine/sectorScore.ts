import type { Mode, SectorEntry, Feel } from "../data/types";

export const SECTOR_SCORE_IS_PLACEHOLDER = false;

export type Score = (entry: SectorEntry | undefined, planned: boolean, mode: Mode) => number;

const FEEL_SCORE: Record<Feel, number> = {
  great: 1.0,
  good: 0.8,
  okay: 0.55,
  drained: 0.3,
};

export const sectorScore: Score = (entry, planned, mode) => {
  if (entry === undefined) {
    return 0.5;
  }

  if (planned) {
    return entry.isBreak ? 1.0 : 0.4;
  }

  if (entry.isBreak) {
    return mode === "easy" ? 0.9 : 0.6;
  }

  return FEEL_SCORE[entry.feel];
};
