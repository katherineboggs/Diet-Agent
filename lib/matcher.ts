import type { RemainingMacros, RestaurantItem } from "./types";

export interface MatchResult {
  item: RestaurantItem;
  fitScore: number;
}

const CALORIE_OVERSHOOT_TOLERANCE = 1.15;

export function findDoorDashMatches(
  remaining: RemainingMacros,
  items: RestaurantItem[],
  limit = 10
): MatchResult[] {
  const candidates = items.filter(
    (item) => item.calories <= remaining.calories * CALORIE_OVERSHOOT_TOLERANCE
  );

  const scored = candidates.map((item) => ({
    item,
    fitScore: distance(item, remaining),
  }));

  scored.sort((a, b) => a.fitScore - b.fitScore);
  return scored.slice(0, limit);
}

function distance(item: RestaurantItem, remaining: RemainingMacros): number {
  const diffs = [
    normalizedDiff(item.calories, remaining.calories),
    normalizedDiff(item.proteinG, remaining.proteinG),
    normalizedDiff(item.carbsG, remaining.carbsG),
    normalizedDiff(item.fatG, remaining.fatG),
  ];
  return Math.sqrt(diffs.reduce((sum, d) => sum + d * d, 0));
}

function normalizedDiff(value: number, target: number): number {
  const denominator = Math.max(target, 1);
  return (value - target) / denominator;
}
