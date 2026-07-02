import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { addMeal, listMealsForDate } from "@/lib/repo";

const macrosSchema = z.object({
  calories: z.number().min(0),
  proteinG: z.number().min(0),
  carbsG: z.number().min(0),
  fatG: z.number().min(0),
});

const createMealSchema = z.object({
  name: z.string().min(1).max(200),
  source: z.enum(["manual", "photo"]),
  macros: macrosSchema,
  loggedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Missing or invalid 'date' query param (YYYY-MM-DD)" }, { status: 400 });
  }
  const meals = listMealsForDate(date);
  return NextResponse.json({ meals });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = createMealSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const meal = addMeal(parsed.data);
  return NextResponse.json({ meal }, { status: 201 });
}
