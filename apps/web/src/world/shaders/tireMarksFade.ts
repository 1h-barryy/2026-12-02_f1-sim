// Design sections 3 and 8: after eight weeks the rubber has worn away.
const cutoffWeeks = 8;
// Design section 8: new rubber darkens the road without obscuring its surface.
const freshOpacity = 0.72;

export function markOpacity(ageInWeeks: number, quality: number) {
  const remaining = Math.max(0, 1 - ageInWeeks / cutoffWeeks);
  return freshOpacity * remaining ** (2 - quality);
}
