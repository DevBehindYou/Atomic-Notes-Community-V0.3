import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const PAYLOAD = {
  status: "ok",
  service: "atomic-notes-community",
} as const;

const HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "X-Content-Type-Options": "nosniff",
} as const;

// Local liveness only: no database, notice feed, Controller, or model calls.
export function GET() {
  return NextResponse.json(PAYLOAD, { status: 200, headers: HEADERS });
}

export function HEAD() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      ...HEADERS,
      "Content-Type": "application/json",
    },
  });
}
