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
