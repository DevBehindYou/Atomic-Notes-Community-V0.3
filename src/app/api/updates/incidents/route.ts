import { NextResponse } from "next/server";
import { fetchResolvedIncidents } from "@/lib/atomicServer";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const rawDays = url.searchParams.get("days");
  let days = 30;
  if (rawDays !== null) {
    const parsed = Number(rawDays);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 90) {
      return NextResponse.json({ error: "invalid_days_window" }, { status: 400 });
    }
    days = parsed;
  }

  try {
    const result = await fetchResolvedIncidents(days);
    return NextResponse.json(
      {
        days,
        incidents: result.incidents,
        source: result.source,
        fetchedAt: result.fetchedAt,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      {
        days,
        incidents: [],
        error: "Could not reach the Atomic Notes status feed right now.",
        fetchedAt: new Date().toISOString(),
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
