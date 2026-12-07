// The ball reaches the bat at progress 1. Scores depend only on swing timing.
export function shotForTiming(progress) {
  if (!Number.isFinite(progress)) return 0;
  const distance = Math.abs(1 - progress);
  if (distance <= 0.075) return 6;
  if (distance <= 0.14) return 4;
  if (distance <= 0.21) return 2;
  if (distance <= 0.26) return 1;
  return 0;
}
