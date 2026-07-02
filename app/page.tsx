"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import MacroBar from "@/components/MacroBar";
import { todayIso } from "@/lib/date";
import type { LoggedMeal, UserGoal } from "@/lib/types";

export default function DashboardPage() {
  const [goal, setGoal] = useState<UserGoal | null>(null);
  const [meals, setMeals] = useState<LoggedMeal[]>([]);
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalForm, setGoalForm] = useState({ calories: "", proteinG: "", carbsG: "", fatG: "" });
  const [loading, setLoading] = useState(true);
  const date = todayIso();

  async function loadData() {
    setLoading(true);
    const [goalRes, mealsRes] = await Promise.all([
      fetch("/api/goal"),
      fetch(`/api/meals?date=${date}`),
    ]);
    const goalData = await goalRes.json();
    const mealsData = await mealsRes.json();
    setGoal(goalData.goal);
    setMeals(mealsData.meals);
    setGoalForm({
      calories: String(goalData.goal.calories),
      proteinG: String(goalData.goal.proteinG),
      carbsG: String(goalData.goal.carbsG),
      fatG: String(goalData.goal.fatG),
    });
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function saveGoal(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/goal", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        calories: Number(goalForm.calories),
        proteinG: Number(goalForm.proteinG),
        carbsG: Number(goalForm.carbsG),
        fatG: Number(goalForm.fatG),
      }),
    });
    setEditingGoal(false);
    loadData();
  }

  async function removeMeal(id: number) {
    await fetch(`/api/meals/${id}`, { method: "DELETE" });
    loadData();
  }

  if (loading || !goal) {
    return <p className="text-zinc-500">Loading...</p>;
  }

  const consumed = meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      proteinG: acc.proteinG + m.proteinG,
      carbsG: acc.carbsG + m.carbsG,
      fatG: acc.fatG + m.fatG,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );

  return (
    <div className="flex flex-col gap-8">
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Today</h1>
          <button
            onClick={() => setEditingGoal((v) => !v)}
            className="text-sm text-emerald-700 hover:underline"
          >
            {editingGoal ? "Cancel" : "Edit goal"}
          </button>
        </div>

        {editingGoal ? (
          <form onSubmit={saveGoal} className="mb-6 grid grid-cols-2 gap-3 rounded-lg border border-zinc-200 bg-white p-4 sm:grid-cols-4">
            {(["calories", "proteinG", "carbsG", "fatG"] as const).map((field) => (
              <label key={field} className="flex flex-col gap-1 text-sm">
                <span className="capitalize text-zinc-600">
                  {field === "proteinG" ? "Protein (g)" : field === "carbsG" ? "Carbs (g)" : field === "fatG" ? "Fat (g)" : "Calories"}
                </span>
                <input
                  type="number"
                  value={goalForm[field]}
                  onChange={(e) => setGoalForm({ ...goalForm, [field]: e.target.value })}
                  className="rounded border border-zinc-300 px-2 py-1"
                  required
                />
              </label>
            ))}
            <div className="col-span-2 sm:col-span-4">
              <button type="submit" className="rounded bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
                Save goal
              </button>
            </div>
          </form>
        ) : null}

        <div className="flex flex-col gap-4 rounded-lg border border-zinc-200 bg-white p-5">
          <MacroBar label="Calories" consumed={consumed.calories} goal={goal.calories} unit="kcal" colorClass="bg-zinc-800" />
          <MacroBar label="Protein" consumed={consumed.proteinG} goal={goal.proteinG} colorClass="bg-rose-500" />
          <MacroBar label="Carbs" consumed={consumed.carbsG} goal={goal.carbsG} colorClass="bg-amber-500" />
          <MacroBar label="Fat" consumed={consumed.fatG} goal={goal.fatG} colorClass="bg-sky-500" />
        </div>

        <Link
          href="/find"
          className="mt-4 inline-block rounded bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          Find a DoorDash meal for the rest of today
        </Link>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Logged meals</h2>
        {meals.length === 0 ? (
          <p className="text-sm text-zinc-500">No meals logged yet today.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {meals.map((meal) => (
              <li
                key={meal.id}
                className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-4 py-3"
              >
                <div>
                  <p className="font-medium">{meal.name}</p>
                  <p className="text-xs text-zinc-500">
                    {Math.round(meal.calories)} kcal · P {Math.round(meal.proteinG)}g · C {Math.round(meal.carbsG)}g · F{" "}
                    {Math.round(meal.fatG)}g · {meal.source === "photo" ? "photo estimate" : "manual"}
                  </p>
                </div>
                <button
                  onClick={() => removeMeal(meal.id)}
                  className="text-xs text-zinc-400 hover:text-red-600"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
        <Link href="/log" className="mt-4 inline-block text-sm text-emerald-700 hover:underline">
          + Log a meal
        </Link>
      </div>
    </div>
  );
}
