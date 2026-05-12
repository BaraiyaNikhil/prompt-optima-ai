import { NextResponse } from "next/server";
import { getBudget, STARTING_BUDGET } from "@/lib/budget";

export async function GET(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const entry = getBudget(ip);

  return NextResponse.json({
    remaining: entry.remaining,
    total: STARTING_BUDGET,
  });
}
