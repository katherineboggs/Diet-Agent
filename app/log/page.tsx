"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { todayIso } from "@/lib/date";
import type { Macros } from "@/lib/types";
import type { FoodSearchResult } from "@/lib/fdc";

export default function LogMealPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"manual" | "photo">("manual");

  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<FoodSearchResult[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [estimating, setEstimating] = useState(false);
  const [photoEstimate, setPhotoEstimate] = useState<{ mealName: string; macros: Macros } | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);

  async function runSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setSearchError(null);
    setResults([]);
    try {
      const res = await fetch(`/api/nutrition/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed");
      setResults(data.results);
    } catch {
      setSearchError("Couldn't search foods right now. Try again.");
    } finally {
      setSearching(false);
    }
  }

  async function saveManualResult(result: FoodSearchResult) {
    setSaving(true);
    await fetch("/api/meals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: result.description,
        source: "manual",
        macros: {
          calories: result.calories,
          proteinG: result.proteinG,
          carbsG: result.carbsG,
          fatG: result.fatG,
        },
        loggedDate: todayIso(),
      }),
    });
    setSaving(false);
    router.push("/");
  }

  function onPhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setPhotoFile(file);
    setPhotoEstimate(null);
    setPhotoError(null);
    setPhotoPreviewUrl(file ? URL.createObjectURL(file) : null);
  }

  async function runPhotoEstimate() {
    if (!photoFile) return;
    setEstimating(true);
    setPhotoError(null);
    try {
      const formData = new FormData();
      formData.append("image", photoFile);
      const res = await fetch("/api/meals/photo", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Estimation failed");
      setPhotoEstimate(data);
    } catch {
      setPhotoError("Couldn't estimate this photo. Try a clearer image.");
    } finally {
      setEstimating(false);
    }
  }

  async function savePhotoEstimate() {
    if (!photoEstimate) return;
    setSaving(true);
    await fetch("/api/meals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: photoEstimate.mealName,
        source: "photo",
        macros: photoEstimate.macros,
        loggedDate: todayIso(),
      }),
    });
    setSaving(false);
    router.push("/");
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Log a meal</h1>

      <div className="flex gap-2 border-b border-zinc-200">
        <button
          onClick={() => setTab("manual")}
          className={`px-3 py-2 text-sm font-medium ${tab === "manual" ? "border-b-2 border-emerald-600 text-emerald-700" : "text-zinc-500"}`}
        >
          Search food
        </button>
        <button
          onClick={() => setTab("photo")}
          className={`px-3 py-2 text-sm font-medium ${tab === "photo" ? "border-b-2 border-emerald-600 text-emerald-700" : "text-zinc-500"}`}
        >
          Photo estimate
        </button>
      </div>

      {tab === "manual" ? (
        <div className="flex flex-col gap-4">
          <form onSubmit={runSearch} className="flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. grilled chicken breast"
              className="flex-1 rounded border border-zinc-300 px-3 py-2"
            />
            <button
              type="submit"
              disabled={searching}
              className="rounded bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {searching ? "Searching..." : "Search"}
            </button>
          </form>

          {searchError ? <p className="text-sm text-red-600">{searchError}</p> : null}

          <ul className="flex flex-col gap-2">
            {results.map((result) => (
              <li
                key={result.fdcId}
                className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-4 py-3"
              >
                <div>
                  <p className="font-medium">{result.description}</p>
                  <p className="text-xs text-zinc-500">
                    {result.servingDescription} · {Math.round(result.calories)} kcal · P {result.proteinG}g · C{" "}
                    {result.carbsG}g · F {result.fatG}g
                  </p>
                </div>
                <button
                  onClick={() => saveManualResult(result)}
                  disabled={saving}
                  className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  Log it
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <input type="file" accept="image/*" onChange={onPhotoChange} className="text-sm" />

          {photoPreviewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoPreviewUrl} alt="Meal preview" className="max-h-64 rounded-lg border border-zinc-200 object-cover" />
          ) : null}

          {photoFile && !photoEstimate ? (
            <button
              onClick={runPhotoEstimate}
              disabled={estimating}
              className="w-fit rounded bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {estimating ? "Estimating..." : "Estimate macros"}
            </button>
          ) : null}

          {photoError ? <p className="text-sm text-red-600">{photoError}</p> : null}

          {photoEstimate ? (
            <div className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-4">
              <p className="font-medium">{photoEstimate.mealName}</p>
              <p className="text-sm text-zinc-600">
                {Math.round(photoEstimate.macros.calories)} kcal · P {Math.round(photoEstimate.macros.proteinG)}g · C{" "}
                {Math.round(photoEstimate.macros.carbsG)}g · F {Math.round(photoEstimate.macros.fatG)}g
              </p>
              <p className="text-xs text-zinc-400">AI estimate — may not be exact.</p>
              <button
                onClick={savePhotoEstimate}
                disabled={saving}
                className="w-fit rounded bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                Log it
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
