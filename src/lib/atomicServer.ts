import { extractResolvedIncidents, type ResolvedIncident } from "./updatesModel";

function baseUrl(): string {
  const url = process.env.ATOMIC_SERVER_URL;
  if (!url) throw new Error("ATOMIC_SERVER_URL is not set");
  return url.replace(/\/$/, "");
}

/** Public (unauthenticated) read, for the homepage and /updates — no admin key needed. */
export async function fetchActiveNotifications() {
  const res = await fetch(`${baseUrl()}/api/public/notifications/active`, { cache: "no-store", signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`http_${res.status}`);
  const body = (await res.json()) as { rows: unknown[] };
  return body.rows;
}

export type ResolvedIncidentsResult = {
  incidents: ResolvedIncident[];
  source: "public_resolved" | "public_feed";
  fetchedAt: string;
};

/**
 * Fetches public-safe resolved incidents from the Atomic Notes Server covering
 * the trailing `days` window (default 30). Prefers a public resolved endpoint
 * if available, otherwise uses restoration notices in the public active feed.
 */
export async function fetchResolvedIncidents(days = 30): Promise<ResolvedIncidentsResult> {
  const safeDays = Math.min(90, Math.max(1, Math.floor(days)));
  const nowMs = Date.now();
  const fetchedAt = new Date(nowMs).toISOString();

  // 1. Try public resolved endpoint if supported by the server.
  try {
    const pubRes = await fetch(
      `${baseUrl()}/api/public/notifications/resolved?days=${safeDays}`,
      { cache: "no-store", signal: AbortSignal.timeout(6000) },
    );
    if (pubRes.ok) {
      const body = (await pubRes.json()) as { rows?: unknown[] };
      if (Array.isArray(body.rows)) {
        return {
          incidents: extractResolvedIncidents(
            body.rows as Record<string, unknown>[],
            nowMs,
            safeDays,
          ),
          source: "public_resolved",
          fetchedAt,
        };
      }
    }
  } catch {
    // Fall back to restoration notices in the public active feed.
  }

  const activeRows = await fetchActiveNotifications();
  return {
    incidents: extractResolvedIncidents(
      activeRows as Record<string, unknown>[],
      nowMs,
      safeDays,
    ),
    source: "public_feed",
    fetchedAt,
  };
}
