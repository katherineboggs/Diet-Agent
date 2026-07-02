import { getDb } from "./db";
import type { LoggedMeal, Macros, RemainingMacros, RestaurantItem, UserGoal } from "./types";

const DEFAULT_GOAL: Macros = { calories: 2200, proteinG: 150, carbsG: 220, fatG: 70 };

export function getGoal(): UserGoal {
  const db = getDb();
  const row = db
    .prepare(`SELECT calories, protein_g, carbs_g, fat_g, updated_at FROM user_goal WHERE id = 1`)
    .get() as
    | { calories: number; protein_g: number; carbs_g: number; fat_g: number; updated_at: string }
    | undefined;

  if (!row) {
    return { ...DEFAULT_GOAL, updatedAt: new Date().toISOString() };
  }
  return {
    calories: row.calories,
    proteinG: row.protein_g,
    carbsG: row.carbs_g,
    fatG: row.fat_g,
    updatedAt: row.updated_at,
  };
}

export function setGoal(goal: Macros): UserGoal {
  const db = getDb();
  const updatedAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO user_goal (id, calories, protein_g, carbs_g, fat_g, updated_at)
     VALUES (1, @calories, @proteinG, @carbsG, @fatG, @updatedAt)
     ON CONFLICT(id) DO UPDATE SET
       calories = excluded.calories,
       protein_g = excluded.protein_g,
       carbs_g = excluded.carbs_g,
       fat_g = excluded.fat_g,
       updated_at = excluded.updated_at`
  ).run({ ...goal, updatedAt });
  return { ...goal, updatedAt };
}

export function listMealsForDate(date: string): LoggedMeal[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, name, source, calories, protein_g, carbs_g, fat_g, logged_date, created_at
       FROM logged_meal WHERE logged_date = ? ORDER BY created_at ASC`
    )
    .all(date) as Array<{
    id: number;
    name: string;
    source: "manual" | "photo";
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
    logged_date: string;
    created_at: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    source: r.source,
    calories: r.calories,
    proteinG: r.protein_g,
    carbsG: r.carbs_g,
    fatG: r.fat_g,
    loggedDate: r.logged_date,
    createdAt: r.created_at,
  }));
}

export function addMeal(input: {
  name: string;
  source: "manual" | "photo";
  macros: Macros;
  loggedDate: string;
}): LoggedMeal {
  const db = getDb();
  const createdAt = new Date().toISOString();
  const result = db
    .prepare(
      `INSERT INTO logged_meal (name, source, calories, protein_g, carbs_g, fat_g, logged_date, created_at)
       VALUES (@name, @source, @calories, @proteinG, @carbsG, @fatG, @loggedDate, @createdAt)`
    )
    .run({
      name: input.name,
      source: input.source,
      calories: input.macros.calories,
      proteinG: input.macros.proteinG,
      carbsG: input.macros.carbsG,
      fatG: input.macros.fatG,
      loggedDate: input.loggedDate,
      createdAt,
    });

  return {
    id: Number(result.lastInsertRowid),
    name: input.name,
    source: input.source,
    ...input.macros,
    loggedDate: input.loggedDate,
    createdAt,
  };
}

export function deleteMeal(id: number): void {
  const db = getDb();
  db.prepare(`DELETE FROM logged_meal WHERE id = ?`).run(id);
}

export function getRemainingMacros(date: string): RemainingMacros {
  const goal = getGoal();
  const meals = listMealsForDate(date);
  const consumed = meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      proteinG: acc.proteinG + m.proteinG,
      carbsG: acc.carbsG + m.carbsG,
      fatG: acc.fatG + m.fatG,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );

  return {
    calories: Math.max(0, goal.calories - consumed.calories),
    proteinG: Math.max(0, goal.proteinG - consumed.proteinG),
    carbsG: Math.max(0, goal.carbsG - consumed.carbsG),
    fatG: Math.max(0, goal.fatG - consumed.fatG),
    caloriesGoal: goal.calories,
    proteinGoal: goal.proteinG,
    carbsGoal: goal.carbsG,
    fatGoal: goal.fatG,
  };
}

export function listRestaurantItems(): RestaurantItem[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, restaurant, item_name, calories, protein_g, carbs_g, fat_g, doordash_search_url
       FROM restaurant_item`
    )
    .all() as Array<{
    id: number;
    restaurant: string;
    item_name: string;
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
    doordash_search_url: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    restaurant: r.restaurant,
    itemName: r.item_name,
    calories: r.calories,
    proteinG: r.protein_g,
    carbsG: r.carbs_g,
    fatG: r.fat_g,
    doordashSearchUrl: r.doordash_search_url,
  }));
}

