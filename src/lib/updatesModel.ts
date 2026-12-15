import type { NotificationRow } from "./content";

export type UpdateCategory = "all" | "maintenance" | "releases" | "general";

export type UpdateFilterOption = {
  key: UpdateCategory;
  label: string;
};

export const UPDATE_FILTER_OPTIONS: readonly UpdateFilterOption[] = [
  { key: "all", label: "All" },
  { key: "maintenance", label: "Maintenance" },
  { key: "releases", label: "Releases" },
  { key: "general", label: "General Announcements" },
] as const;

const MAINTENANCE_TYPES = new Set([
  "maintenance",
  "server_down",
  "server_restored",
  "security",
]);

const RELEASE_TYPES = new Set([
  "new_update",
  "update_required",
  "new_feature",
  "upcoming_feature",
  "bug_fixed",
  "bug_report",
]);

const INCIDENT_TIMELINE_TYPES = new Set([
  "server_down",
  "server_restored",
  "maintenance",
  "security",
  "bug_report",
  "bug_fixed",
]);

const RESOLVED_EVENT_TYPES = new Set(["server_restored", "bug_fixed"]);

export type ResolvedIncident = {
  id: string;
  type: string;
  category: Exclude<UpdateCategory, "all">;
  subject: string;
  description: string;
  priority: "low" | "normal" | "high" | "critical";
  status: "resolved" | "expired" | "active";
  created_at: string;
  resolved_at: string | null;
};

export type StabilityDayBucket = {
  dateKey: string;
  shortLabel: string;
  state: "operational" | "maintenance" | "incident";
  incidents: ResolvedIncident[];
};

export type ThirtyDayStabilitySummary = {
  windowDays: number;
  startDateKey: string;
  endDateKey: string;
  days: StabilityDayBucket[];
  resolvedCount: number;
  maintenanceCount: number;
  incidentFreeDays: number;
  stabilityPercent: number;
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function classifyUpdateCategory(type: string): Exclude<UpdateCategory, "all"> {
  const normalized = (type || "").trim().toLowerCase();
  if (MAINTENANCE_TYPES.has(normalized)) return "maintenance";
  if (RELEASE_TYPES.has(normalized)) return "releases";
  return "general";
}

export function categoryLabel(category: UpdateCategory): string {
  const found = UPDATE_FILTER_OPTIONS.find((opt) => opt.key === category);
  return found ? found.label : "General Announcements";
}

export function filterUpdatesByCategory(
  rows: readonly NotificationRow[],
  category: UpdateCategory,
): NotificationRow[] {
  if (category === "all") return [...rows];
  return rows.filter((row) => classifyUpdateCategory(row.type) === category);
}

export function countUpdatesByCategory(
  rows: readonly NotificationRow[],
): Record<UpdateCategory, number> {
  const counts: Record<UpdateCategory, number> = {
    all: rows.length,
    maintenance: 0,
    releases: 0,
    general: 0,
  };
  for (const row of rows) {
    counts[classifyUpdateCategory(row.type)] += 1;
  }
  return counts;
}

export function isPublicAudience(targetAudience: string | null | undefined): boolean {
  if (!targetAudience) return true;
  const normalized = targetAudience.trim().toLowerCase();
  return normalized === "" || normalized === "all" || normalized === "public";
}

function toUtcDateKey(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function formatShortUtcDate(ms: number): string {
  return new Date(ms).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
}

function normalizePriority(value: unknown): "low" | "normal" | "high" | "critical" {
  if (value === "critical" || value === "high" || value === "normal" || value === "low") {
    return value;
  }
  return "normal";
}

/**
 * Projects raw server notification records into sanitized, public-only resolved
 * incidents within the trailing N-day UTC window (default 30 days).
 */
export function extractResolvedIncidents(
  rawRows: readonly Record<string, unknown>[],
  nowMs: number = Date.now(),
  windowDays: number = 30,
): ResolvedIncident[] {
  const cutoffMs = nowMs - windowDays * DAY_MS;
  const seenIds = new Set<string>();
  const results: ResolvedIncident[] = [];

  for (const raw of rawRows) {
    if (!raw || typeof raw !== "object") continue;
    const id = typeof raw.id === "string" ? raw.id : "";
    const type = typeof raw.type === "string" ? raw.type.trim().toLowerCase() : "";
    const status = typeof raw.status === "string" ? raw.status.trim().toLowerCase() : "";
    const subject = typeof raw.subject === "string" ? raw.subject.trim() : "";
    const description = typeof raw.description === "string" ? raw.description.trim() : "";
    const createdAt = typeof raw.created_at === "string" ? raw.created_at : "";
    const targetAudience =
      typeof raw.target_audience === "string" || raw.target_audience === null
        ? (raw.target_audience as string | null)
        : null;

    if (!id || !subject || !createdAt || seenIds.has(id)) continue;
    if (!isPublicAudience(targetAudience)) continue;
    if (!INCIDENT_TIMELINE_TYPES.has(type)) continue;

    const isResolved =
      status === "resolved" ||
      RESOLVED_EVENT_TYPES.has(type) ||
      (status === "expired" && (type === "maintenance" || type === "server_down" || type === "security"));

    if (!isResolved) continue;

    const createdMs = Date.parse(createdAt);
    if (Number.isNaN(createdMs) || createdMs < cutoffMs || createdMs > nowMs + DAY_MS) {
      continue;
    }

    const resolvedAtCandidate =
      typeof raw.resolved_at === "string"
        ? raw.resolved_at
        : typeof raw.updated_at === "string" && status === "resolved"
          ? raw.updated_at
          : typeof raw.expires_at === "string" && status === "expired"
            ? raw.expires_at
            : null;

    seenIds.add(id);
    results.push({
      id,
      type,
      category: classifyUpdateCategory(type),
      subject,
      description,
      priority: normalizePriority(raw.priority),
      status: status === "expired" ? "expired" : status === "active" ? "active" : "resolved",
      created_at: createdAt,
      resolved_at: resolvedAtCandidate,
    });
  }

  results.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  return results;
}

/**
 * Builds an ordered 30-day UTC calendar strip (oldest -> today) and summary
 * stability metrics from sanitized resolved incidents.
 */
export function buildThirtyDayCalendar(
  incidents: readonly ResolvedIncident[],
  nowMs: number = Date.now(),
  windowDays: number = 30,
): ThirtyDayStabilitySummary {
  const byDay = new Map<string, ResolvedIncident[]>();
  for (const incident of incidents) {
    const ms = Date.parse(incident.created_at);
    if (Number.isNaN(ms)) continue;
    const key = toUtcDateKey(ms);
    const list = byDay.get(key) ?? [];
    list.push(incident);
    byDay.set(key, list);
  }

  const days: StabilityDayBucket[] = [];
  let incidentFreeDays = 0;
  let maintenanceCount = 0;

  for (let offset = windowDays - 1; offset >= 0; offset -= 1) {
    const dayMs = nowMs - offset * DAY_MS;
    const dateKey = toUtcDateKey(dayMs);
    const dayIncidents = byDay.get(dateKey) ?? [];

    let state: StabilityDayBucket["state"] = "operational";
    if (dayIncidents.length > 0) {
      const hasSevere = dayIncidents.some(
        (item) =>
          item.type === "server_down" ||
          item.type === "security" ||
          item.priority === "critical" ||
          item.priority === "high",
      );
      state = hasSevere ? "incident" : "maintenance";
    } else {
      incidentFreeDays += 1;
    }

    days.push({
      dateKey,
      shortLabel: formatShortUtcDate(dayMs),
      state,
      incidents: dayIncidents,
    });
  }

  for (const incident of incidents) {
    if (incident.type === "maintenance") maintenanceCount += 1;
  }

  const stabilityPercent =
    windowDays > 0 ? Math.round((incidentFreeDays / windowDays) * 1000) / 10 : 100;

  return {
    windowDays,
    startDateKey: days[0]?.dateKey ?? toUtcDateKey(nowMs),
    endDateKey: days[days.length - 1]?.dateKey ?? toUtcDateKey(nowMs),
    days,
    resolvedCount: incidents.length,
    maintenanceCount,
    incidentFreeDays,
    stabilityPercent,
  };
}
