"use client";

import { useEffect, useState } from "react";
import { todayIso } from "@/lib/date";
import type { RemainingMacros, RestaurantItem } from "@/lib/types";

interface Match {
  item: RestaurantItem;
  fitScore: number;
}

export default function FindPage() {
  const [remaining, setRemaining] = useState<RemainingMacros | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/doordash-matches?date=${todayIso()}`)
      .then((res) => res.json())
      .then((data) => {
        setRemaining(data.remaining);
        setMatches(data.matches);
        setLoading(false);
      });
  }, []);

  if (loading || !remaining) {
    return <p className="text-zinc-500">Loading...</p>;
  }

  const doneForToday = remaining.calories <= 50;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Find a meal for the rest of today</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Remaining: {Math.round(remaining.calories)} kcal · P {Math.round(remaining.proteinG)}g · C{" "}
          {Math.round(remaining.carbsG)}g · F {Math.round(remaining.fatG)}g
        </p>
      </div>

      {doneForToday ? (
        <p className="rounded-lg border border-zinc-200 bg-white p-4 text-sm text-zinc-600">
          You&apos;ve already hit your calorie goal for today — nothing to suggest.
        </p>
      ) : matches.length === 0 ? (
        <p className="rounded-lg border border-zinc-200 bg-white p-4 text-sm text-zinc-600">
          No curated items fit your remaining macros right now.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {matches.map(({ item, fitScore }) => (
            <li key={item.id} className="rounded-lg border border-zinc-200 bg-white p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">{item.restaurant}</p>
                  <p className="font-medium">{item.itemName}</p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {Math.round(item.calories)} kcal · P {Math.round(item.proteinG)}g · C {Math.round(item.carbsG)}g · F{" "}
                    {Math.round(item.fatG)}g
                  </p>
                </div>
                <a
                  href={item.doordashSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="whitespace-nowrap rounded bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                >
                  Open in DoorDash
                </a>
              </div>
              <p className="mt-2 text-[11px] text-zinc-400">Fit score {fitScore.toFixed(2)} (lower is closer to your remaining macros)</p>
            </li>
          ))}
        </ul>
      )}

      <p className="text-xs text-zinc-400">
        Nutrition figures are approximate values for common menu items and may not reflect current menus. DoorDash
        doesn&apos;t offer a public API for live menu search, so this opens a restaurant search on DoorDash rather
        than adding the item to your cart directly.
      </p>
    </div>
  );
}
