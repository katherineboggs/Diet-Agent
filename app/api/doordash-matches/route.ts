import { NextRequest, NextResponse } from "next/server";
import { getRemainingMacros, listRestaurantItems } from "@/lib/repo";
import { findDoorDashMatches } from "@/lib/matcher";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Missing or invalid 'date' query param (YYYY-MM-DD)" }, { status: 400 });
  }

  const remaining = getRemainingMacros(date);
  const items = listRestaurantItems();
  const matches = findDoorDashMatches(remaining, items);

  return NextResponse.json({ remaining, matches });
}
