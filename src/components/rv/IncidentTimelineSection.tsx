"use client";

import { useCallback, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import {
  buildThirtyDayCalendar,
  categoryLabel,
  type ResolvedIncident,
  type StabilityDayBucket,
} from "@/lib/updatesModel";

type IncidentTimelineProps = {
  initialIncidents: ResolvedIncident[];
  initialError: string | null;
  initialFetchedAt: string;
  initialSource: "public_resolved" | "public_feed" | "error";
};

function formatUtcTimestamp(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return `${dt.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  })} UTC`;
}

function formatUtcDateHeading(dateKey: string): string {
  const dt = new Date(`${dateKey}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) return dateKey;
  return dt.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatIncidentType(type: string): string {
  return type.replace(/_/g, " ");
}

function stateLabel(state: StabilityDayBucket["state"]): string {
  if (state === "incident") return "Resolved incident";
  if (state === "maintenance") return "Completed maintenance";
  return "No event listed";
}

function barColor(state: StabilityDayBucket["state"], selected: boolean): string {
  if (state === "incident") return selected ? "#FF8A33" : "#FF6B00";
  if (state === "maintenance") return selected ? "#7D8CFF" : "#1F32F5";
  return selected ? "#4ADE80" : "rgba(34, 197, 94, 0.55)";
}

/**
 * Secondary section on /updates displaying a live 30-day service stability
 * calendar and chronological timeline of resolved incidents fetched from the
 * Atomic Notes server.
 */
export function IncidentTimelineSection({
  initialIncidents,
  initialError,
  initialFetchedAt,
}: IncidentTimelineProps) {
  const [incidents, setIncidents] = useState<ResolvedIncident[]>(initialIncidents);
  const [error, setError] = useState<string | null>(initialError);
  const [fetchedAt, setFetchedAt] = useState<string>(initialFetchedAt);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  const nowMs = useMemo(() => {
    const parsed = Date.parse(fetchedAt);
    return Number.isNaN(parsed) ? Date.now() : parsed;
  }, [fetchedAt]);

  const summary = useMemo(
    () => buildThirtyDayCalendar(incidents, nowMs, 30),
    [incidents, nowMs],
  );

  const selectedDay = useMemo(
    () =>
      selectedDateKey
        ? summary.days.find((d) => d.dateKey === selectedDateKey) ?? null
        : null,
    [summary.days, selectedDateKey],
  );

  const visibleIncidents = useMemo(() => {
    if (!selectedDay) return incidents;
    return selectedDay.incidents;
  }, [incidents, selectedDay]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/updates/incidents?days=30", {
        cache: "no-store",
      });
      const data = (await res.json()) as {
        incidents?: ResolvedIncident[];
        error?: string;
        fetchedAt?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "Could not refresh the 30-day incident history.");
      } else {
        setIncidents(Array.isArray(data.incidents) ? data.incidents : []);
        setError(null);
        if (data.fetchedAt) setFetchedAt(data.fetchedAt);
      }
    } catch {
      setError("Could not reach the status endpoint. Please retry.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  return (
    <section
      id="incident-history"
      aria-labelledby="incident-timeline-title"
      className="border-t border-white/10 scroll-mt-24"
      style={{ paddingTop: 64, paddingBottom: 88, background: "#000000" }}
    >
      <div className="rv-wrap flex flex-col gap-10">
        {/* Section Header + Live Metrics */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-3">
            <p className="font-mono text-[12px] tracking-[0.14em] uppercase text-[#FF8A33]">
              Service stability · Trailing 30 days
            </p>
            <h2
              id="incident-timeline-title"
              className="rv-display-sm text-white"
              style={{ textWrap: "balance" }}
            >
              Resolved incident timeline.
            </h2>
            <p className="text-[16px] leading-[1.65] text-white/65 max-w-[60ch]">
              Public notices about resolved outages, security updates, and maintenance from the
              past 30 days. Local note-taking always stays available offline even during sync
              maintenance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <div className="flex flex-col gap-1.5 text-left lg:text-right">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/45">
                Days without a listed event
              </p>
              <p className="font-mono text-[26px] font-medium text-white tabular-nums leading-none">
                {error ? "—" : `${summary.incidentFreeDays} / ${summary.windowDays}`}
                {!error && (
                  <span className="ml-2 text-[14px] text-[#4ADE80]">
                    {summary.stabilityPercent.toFixed(1)}%
                  </span>
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="px-4 py-2.5 rounded-xl border text-[13.5px] font-medium text-white inline-flex items-center gap-2 transition-colors hover:bg-white/10 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
              style={{
                background: "#121215",
                borderColor: "rgba(255, 255, 255, 0.12)",
              }}
            >
              <RefreshCw
                size={15}
                className={refreshing ? "animate-spin" : undefined}
                aria-hidden="true"
              />
              <span>{refreshing ? "Checking" : "Refresh"}</span>
            </button>
          </div>
        </div>

        {/* 30-Day Interactive Stability Strip */}
        <div
          className="rounded-2xl p-6 border flex flex-col gap-5"
          style={{
            background: "#111114",
            borderColor: "rgba(255, 255, 255, 0.09)",
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[14px] font-medium text-white">
              <CalendarDays size={16} className="text-[#FF8A33]" aria-hidden="true" />
              <span>Daily sync &amp; notification availability</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11.5px] text-white/55">
              <span>Operational</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#7D8CFF]">Maintenance</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#FF8A33]">Resolved incident</span>
            </div>
          </div>

          {/* 30 Day Bars */}
          <div
            role="group"
            aria-label="30-day daily stability bars"
            className="items-end w-full"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(30, minmax(0, 1fr))",
              gap: "clamp(2px, 0.8vw, 6px)",
            }}
          >
            {summary.days.map((day) => {
              const isSelected = selectedDateKey === day.dateKey;
              return (
                <button
                  key={day.dateKey}
                  type="button"
                  data-stability-day={day.dateKey}
                  disabled={Boolean(error)}
                  aria-pressed={isSelected}
                  aria-label={`${day.shortLabel}: ${error ? "History unavailable" : stateLabel(day.state)}${
                    day.incidents.length
                      ? `, ${day.incidents.length} resolved`
                      : ""
                  }`}
                  title={`${day.shortLabel} — ${error ? "History unavailable" : stateLabel(day.state)}`}
                  onClick={() =>
                    setSelectedDateKey((prev) =>
                      prev === day.dateKey ? null : day.dateKey,
                    )
                  }
                  className="h-10 w-full min-w-0 p-0 border-0 rounded-[3px] sm:rounded-[4px] transition-transform duration-150 hover:scale-y-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B00] cursor-pointer block"
                  style={{
                    background: error
                      ? "rgba(255, 255, 255, 0.14)"
                      : barColor(day.state, isSelected),
                    outline: isSelected ? "2px solid #FFFFFF" : "none",
                    outlineOffset: isSelected ? "2px" : undefined,
                  }}
                />
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11.5px] text-white/45 tabular-nums">
            <span>{formatUtcDateHeading(summary.startDateKey)}</span>
            <span>
              {error
                ? "History temporarily unreachable"
                : `${summary.resolvedCount} resolved ${
                    summary.resolvedCount === 1 ? "event" : "events"
                  } in 30 days`}
            </span>
            <span>Today ({formatUtcDateHeading(summary.endDateKey)})</span>
          </div>

          {/* Selected Day Readout */}
          {selectedDay && !error && (
            <div
              className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              aria-live="polite"
            >
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[14px]">
                <span className="font-mono text-white font-medium tabular-nums">
                  {formatUtcDateHeading(selectedDay.dateKey)}
                </span>
                <span className="text-white/35" aria-hidden="true">
                  ·
                </span>
                <span
                  style={{
                    color:
                      selectedDay.state === "incident"
                        ? "#FF8A33"
                        : selectedDay.state === "maintenance"
                          ? "#7D8CFF"
                          : "#4ADE80",
                  }}
                >
                  {stateLabel(selectedDay.state)}
                </span>
                <span className="text-white/35" aria-hidden="true">
                  ·
                </span>
                <span className="text-white/65">
                  {selectedDay.incidents.length === 0
                    ? "No resolved events are listed for this day."
                    : `${selectedDay.incidents.length} resolved ${
                        selectedDay.incidents.length === 1 ? "record" : "records"
                      }`}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDateKey(null)}
                className="font-mono text-[12px] text-white/70 hover:text-white underline underline-offset-4 cursor-pointer self-start sm:self-auto"
              >
                Show all 30 days
              </button>
            </div>
          )}
        </div>

        {/* Timeline Body: Error / Clean 30-Day Record / Chronological Incident List */}
        {error ? (
          <div
            role="alert"
            className="rounded-2xl p-6 border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{
              background: "#141418",
              borderColor: "rgba(255, 107, 0, 0.35)",
            }}
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                size={20}
                className="text-[#FF8A33] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="text-[15.5px] font-medium text-white">{error}</p>
                <p className="mt-1 text-[14px] text-white/60">
                  Last attempt {formatUtcTimestamp(fetchedAt)}. Local writing on Android does
                  not depend on this server.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              className="px-4 py-2 rounded-xl border text-[13.5px] font-medium text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
              style={{ borderColor: "rgba(255, 255, 255, 0.16)" }}
            >
              Try again
            </button>
          </div>
        ) : visibleIncidents.length === 0 ? (
          <div
            className="rounded-2xl p-7 border flex flex-col sm:flex-row sm:items-center justify-between gap-5"
            style={{
              background: "#121215",
              borderColor: "rgba(255, 255, 255, 0.09)",
            }}
          >
            <div className="flex items-start gap-4">
              <ShieldCheck
                size={22}
                className="text-[#4ADE80] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1.5">
                <h3
                  className="text-white"
                  style={{ fontSize: 18, fontWeight: 500, lineHeight: 1.3 }}
                >
                  {selectedDay
                    ? `No incidents on ${formatUtcDateHeading(selectedDay.dateKey)}.`
                    : "No resolved incidents listed in the past 30 days."}
                </h3>
                <p className="text-[14.5px] leading-relaxed text-white/65 max-w-[62ch]">
                  {selectedDay
                    ? "Sync metadata relays and notification delivery operated normally throughout this day."
                    : "This timeline reflects the notices available in the public feed."}
                </p>
              </div>
            </div>

            <div className="font-mono text-[11.5px] text-white/45 tabular-nums shrink-0">
              Checked {formatUtcTimestamp(fetchedAt)}
            </div>
          </div>
        ) : (
          <ol className="relative flex flex-col gap-4" aria-label="Resolved incidents">
            {visibleIncidents.map((item) => {
              const isMaint = item.type === "maintenance";
              const Icon = isMaint ? Wrench : CheckCircle2;
              const toneColor = isMaint ? "#7D8CFF" : "#4ADE80";

              return (
                <li
                  key={item.id}
                  data-resolved-incident={item.id}
                  className="rounded-2xl p-6 border grid grid-cols-1 md:grid-cols-[170px_minmax(0,1fr)] gap-4 md:gap-8"
                  style={{
                    background: "#131317",
                    borderColor: "rgba(255, 255, 255, 0.09)",
                  }}
                >
                  {/* Left Date Column */}
                  <div className="flex md:flex-col justify-between md:justify-start gap-1.5 font-mono text-[12px]">
                    <time
                      dateTime={item.created_at}
                      className="text-white/85 tabular-nums font-medium"
                    >
                      {formatUtcDateHeading(item.created_at.slice(0, 10))}
                    </time>
                    <span
                      className="inline-flex items-center gap-1.5 capitalize"
                      style={{ color: toneColor }}
                    >
                      <Icon size={13} aria-hidden="true" />
                      <span>{item.status === "expired" ? "Completed" : "Resolved"}</span>
                    </span>
                  </div>

                  {/* Right Details Column */}
                  <div className="min-w-0 flex flex-col gap-2.5">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[12px] text-white/50">
                      <span style={{ color: isMaint ? "#7D8CFF" : "#FF8A33" }}>
                        {categoryLabel(item.category)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{formatIncidentType(item.type)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{item.priority} severity</span>
                    </div>

                    <h3
                      className="text-white"
                      style={{ fontSize: 19, fontWeight: 500, lineHeight: 1.32 }}
                    >
                      {item.subject}
                    </h3>
                    <p className="text-[15px] leading-[1.62] text-white/70 whitespace-pre-line">
                      {item.description}
                    </p>

                    <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11.5px] text-white/45 tabular-nums">
                      <span>Logged {formatUtcTimestamp(item.created_at)}</span>
                      {item.resolved_at && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Closed {formatUtcTimestamp(item.resolved_at)}</span>
                        </>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}
