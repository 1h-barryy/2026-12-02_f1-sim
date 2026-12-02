import type { Mode, SectorEntry } from "../data/types";
export const SECTOR_SCORE_IS_PLACEHOLDER = true;
export type Score = (
  entry: SectorEntry | undefined,
  planned: boolean,
  mode: Mode,
) => number;
// TODO(Barry): implement per design.md section 7
export const sectorScore: Score = () => 0.5;
