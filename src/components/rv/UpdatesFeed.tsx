"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { NotificationRow } from "@/lib/content";
import {
  UPDATE_FILTER_OPTIONS,
  categoryLabel,
  classifyUpdateCategory,
  countUpdatesByCategory,
  filterUpdatesByCategory,
  type UpdateCategory,
} from "@/lib/updatesModel";

const formatType = (s: string) => s.replace(/_/g, " ");

function formatUtc(d: string): string {
  const dt = new Date(d);
  return Number.isNaN(dt.getTime())
    ? d
    : `${dt.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC",
      })} UTC`;
}

/**
 * Live notices from the Atomic Notes Server with category toggles for
 * Maintenance, Releases, and General Announcements.
 */
export function UpdatesFeed({
  rows,
  error,
}: {
  rows: NotificationRow[];
  error?: string | null;
}) {
  const [activeCategory, setActiveCategory] = useState<UpdateCategory>("all");

  const counts = useMemo(() => countUpdatesByCategory(rows), [rows]);
  const shown = useMemo(
    () => filterUpdatesByCategory(rows, activeCategory),
    [rows, activeCategory],
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Category Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter updates by view"
          className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl border self-start"
          style={{
            background: "#0E0E11",
            borderColor: "rgba(255, 255, 255, 0.09)",
          }}
        >
          {UPDATE_FILTER_OPTIONS.map((option) => {
            const selected = activeCategory === option.key;
            const count = counts[option.key];
            const isMaintenance = option.key === "maintenance";
            const isReleases = option.key === "releases";
            const activeBg = isReleases ? "#1F32F5" : "#FF6B00";
            const activeText = isReleases ? "#FFFFFF" : "#000000";

            return (
              <button
                key={option.key}
                type="button"
                role="tab"
                aria-selected={selected}
                data-update-filter={option.key}
                onClick={() => setActiveCategory(option.key)}
                className="px-3.5 py-2 rounded-xl text-[13.5px] font-medium transition-colors duration-150 cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B00]"
                style={{
                  background: selected ? activeBg : "transparent",
                  color: selected ? activeText : "rgba(255, 255, 255, 0.72)",
                }}
              >
                <span>{option.label}</span>
                <span
                  className="font-mono text-[11px] tabular-nums"
                  style={{
                    opacity: selected ? 0.85 : 0.55,
                    color:
                      !selected && isMaintenance && count > 0
                        ? "#FF8A33"
                        : undefined,
                  }}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <p className="font-mono text-[12px] text-white/50 tabular-nums whitespace-nowrap">
          Showing {shown.length} of {rows.length}{" "}
          {rows.length === 1 ? "notice" : "notices"}
        </p>
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="rounded-2xl p-6 border flex flex-col gap-1.5 text-[15px] leading-relaxed text-white/80"
          style={{
            background: "#141418",
            borderColor: "rgba(255, 107, 0, 0.35)",
          }}
        >
          <p className="font-medium text-white">{error}</p>
          <p className="text-white/65">
            The app keeps working offline on your phone; check back in a minute.
          </p>
        </div>
      )}

      {/* Empty State (either 0 total or 0 in selected category) */}
      {!error && shown.length === 0 && (
        <div
          className="rounded-2xl p-7 border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{
            background: "#121215",
            borderColor: "rgba(255, 255, 255, 0.08)",
          }}
        >
          <div className="flex flex-col gap-1.5">
            <p className="text-[16px] font-medium text-white">
              {activeCategory === "all"
                ? "No active updates right now."
                : `No active ${categoryLabel(activeCategory)} notices right now.`}
            </p>
            <p className="text-[14px] text-white/60 leading-relaxed">
              {activeCategory === "maintenance"
                ? "All sync and notification services are operating normally. Check the 30-day timeline below for past resolved events."
                : "New entries published to the app notification center appear here automatically."}
            </p>
          </div>
          {activeCategory !== "all" && rows.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className="px-4 py-2 rounded-xl text-[13.5px] font-medium text-white border transition-colors hover:bg-white/10 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
              style={{ borderColor: "rgba(255, 255, 255, 0.16)" }}
            >
              View all updates
            </button>
          )}
        </div>
      )}

      {/* Notice Feed */}
      {!error && shown.length > 0 && (
        <ol className="flex flex-col gap-4" aria-live="polite">
          {shown.map((n) => {
            const category = classifyUpdateCategory(n.type);
            const isCritical = n.priority === "critical";
            const isHigh = n.priority === "high";
            const accentColor =
              isCritical
                ? "#FF6B6B"
                : category === "releases"
                  ? "#7D8CFF"
                  : "#FF8A33";

            return (
              <li
                key={n.id}
                data-update-category={category}
                data-priority={n.priority}
                className="rounded-2xl p-6 border flex flex-col gap-3 transition-colors"
                style={{
                  background: isCritical ? "rgba(255, 92, 92, 0.06)" : "#141417",
                  borderColor: isCritical
                    ? "rgba(255, 107, 107, 0.45)"
                    : isHigh
                      ? "rgba(255, 107, 0, 0.4)"
                      : "rgba(255, 255, 255, 0.09)",
                }}
              >
                {/* Unboxed typographic metadata row */}
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[12px] text-white/55">
                  <span style={{ color: accentColor }} className="font-medium">
                    {categoryLabel(category)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{formatType(n.type)}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className="capitalize"
                    style={{
                      color: isCritical
                        ? "#FF8A80"
                        : isHigh
                          ? "#FFB35C"
                          : "rgba(255, 255, 255, 0.65)",
                    }}
                  >
                    {n.priority} priority
                  </span>
                  <time
                    dateTime={n.created_at}
                    className="sm:ml-auto tabular-nums text-white/45"
                  >
                    {formatUtc(n.created_at)}
                  </time>
                </div>

                <h3
                  className="text-white"
                  style={{ fontSize: 21, fontWeight: 500, lineHeight: 1.3 }}
                >
                  {n.subject}
                </h3>
                <p className="text-[15.5px] leading-[1.68] text-white/75 whitespace-pre-line">
                  {n.description}
                </p>

                {n.action && n.action_url && (
                  <div className="pt-1">
                    <a
                      href={n.action_url}
                      target={n.action_url.startsWith("http") ? "_blank" : undefined}
                      rel={n.action_url.startsWith("http") ? "noreferrer" : undefined}
                      className="inline-flex items-center gap-1.5 text-[14px] font-medium text-white hover:text-[#FF8A33] transition-colors"
                    >
                      <span>{n.action}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
