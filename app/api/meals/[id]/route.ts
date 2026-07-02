import { NextResponse } from "next/server";
import { deleteMeal } from "@/lib/repo";

export async function DELETE(_request: Request, ctx: RouteContext<"/api/meals/[id]">) {
  const { id } = await ctx.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) {
    return NextResponse.json({ error: "Invalid meal id" }, { status: 400 });
  }
  deleteMeal(numericId);
  return NextResponse.json({ ok: true });
}
