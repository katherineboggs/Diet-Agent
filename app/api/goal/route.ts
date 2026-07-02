import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getGoal, setGoal } from "@/lib/repo";

const goalSchema = z.object({
  calories: z.number().positive(),
  proteinG: z.number().min(0),
  carbsG: z.number().min(0),
  fatG: z.number().min(0),
});

export async function GET() {
  return NextResponse.json({ goal: getGoal() });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const parsed = goalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const goal = setGoal(parsed.data);
  return NextResponse.json({ goal });
}
