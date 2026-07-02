import { NextRequest, NextResponse } from "next/server";
import { searchFoods } from "@/lib/fdc";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim();
  if (!query) {
    return NextResponse.json({ error: "Missing query parameter 'q'" }, { status: 400 });
  }

  try {
    const results = await searchFoods(query);
    return NextResponse.json({ results });
  } catch {
    return NextResponse.json(
      { error: "Nutrition lookup failed. Try again in a moment." },
      { status: 502 }
    );
  }
}
