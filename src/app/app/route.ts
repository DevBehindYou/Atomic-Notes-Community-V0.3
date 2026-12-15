import { WEBAPP_URL } from "@/lib/site";

// Keep old bookmarks working without forwarding query parameters or cookies.
export function GET() {
  return new Response(null, {
    status: 307,
    headers: {
      Location: WEBAPP_URL,
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
