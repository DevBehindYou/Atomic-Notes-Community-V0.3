import test from "node:test";
import assert from "node:assert/strict";
import {
  buildThirtyDayCalendar,
  classifyUpdateCategory,
  countUpdatesByCategory,
  extractResolvedIncidents,
  filterUpdatesByCategory,
} from "../src/lib/updatesModel.ts";

const NOW = Date.parse("2026-12-05T10:00:00.000Z");
const DAY = 24 * 60 * 60 * 1000;

test("classifyUpdateCategory maps notification types into Maintenance, Releases, and General Announcements", () => {
  assert.equal(classifyUpdateCategory("maintenance"), "maintenance");
  assert.equal(classifyUpdateCategory("server_down"), "maintenance");
  assert.equal(classifyUpdateCategory("server_restored"), "maintenance");
  assert.equal(classifyUpdateCategory("security"), "maintenance");

  assert.equal(classifyUpdateCategory("new_update"), "releases");
  assert.equal(classifyUpdateCategory("update_required"), "releases");
  assert.equal(classifyUpdateCategory("new_feature"), "releases");
  assert.equal(classifyUpdateCategory("bug_fixed"), "releases");

  assert.equal(classifyUpdateCategory("general"), "general");
  assert.equal(classifyUpdateCategory("atomic_energy"), "general");
  assert.equal(classifyUpdateCategory("account"), "general");
  assert.equal(classifyUpdateCategory("unknown_custom"), "general");
});

test("filterUpdatesByCategory and countUpdatesByCategory preserve order and compute exact counts", () => {
  const rows = [
    { id: "1", type: "maintenance", subject: "DB upgrade", description: "", priority: "high", status: "active", action: null, action_url: null, icon: null, target_audience: null, min_app_version: null, max_app_version: null, created_at: "2026-12-04T00:00:00Z", expires_at: null },
    { id: "2", type: "new_update", subject: "v2.03.9", description: "", priority: "normal", status: "active", action: null, action_url: null, icon: null, target_audience: null, min_app_version: null, max_app_version: null, created_at: "2026-12-03T00:00:00Z", expires_at: null },
    { id: "3", type: "general", subject: "Coins early", description: "", priority: "low", status: "active", action: null, action_url: null, icon: null, target_audience: null, min_app_version: null, max_app_version: null, created_at: "2026-12-02T00:00:00Z", expires_at: null },
    { id: "4", type: "security", subject: "Key rotation", description: "", priority: "critical", status: "active", action: null, action_url: null, icon: null, target_audience: null, min_app_version: null, max_app_version: null, created_at: "2026-12-01T00:00:00Z", expires_at: null },
  ];

  const counts = countUpdatesByCategory(rows);
  assert.deepEqual(counts, { all: 4, maintenance: 2, releases: 1, general: 1 });

  assert.deepEqual(
    filterUpdatesByCategory(rows, "maintenance").map((r) => r.id),
    ["1", "4"],
  );
  assert.deepEqual(
    filterUpdatesByCategory(rows, "releases").map((r) => r.id),
    ["2"],
  );
  assert.deepEqual(
    filterUpdatesByCategory(rows, "general").map((r) => r.id),
    ["3"],
  );
  assert.equal(filterUpdatesByCategory(rows, "all").length, 4);
});

test("extractResolvedIncidents strips private targeted rows, excludes >30d or active outages, and sorts newest first", () => {
  const raw = [
    {
      id: "ok-1",
      type: "maintenance",
      status: "resolved",
      subject: "Planned Drive sync worker upgrade",
      description: "Completed in 11 minutes with zero data loss.",
      priority: "normal",
      target_audience: "all",
      created_at: new Date(NOW - 2 * DAY).toISOString(),
    },
    {
      id: "ok-2",
      type: "server_down",
      status: "resolved",
      subject: "Elevated latency on token refresh",
      description: "Resolved after connection pool rebalance.",
      priority: "high",
      target_audience: null,
      created_at: new Date(NOW - 10 * DAY).toISOString(),
    },
    {
      id: "skip-targeted",
      type: "security",
      status: "resolved",
      subject: "Private user alert",
      description: "Should never leak to public timeline.",
      priority: "critical",
      target_audience: "user:abc123",
      created_at: new Date(NOW - 1 * DAY).toISOString(),
    },
    {
      id: "skip-old",
      type: "server_down",
      status: "resolved",
      subject: "Old incident from 45 days ago",
      description: "Outside 30-day window.",
      priority: "high",
      target_audience: "all",
      created_at: new Date(NOW - 45 * DAY).toISOString(),
    },
    {
      id: "skip-active-outage",
      type: "server_down",
      status: "active",
      subject: "Ongoing outage belongs in Active Now",
      description: "Not resolved yet.",
      priority: "critical",
      target_audience: "all",
      created_at: new Date(NOW - 1000).toISOString(),
    },
    {
      id: "skip-general",
      type: "general",
      status: "resolved",
      subject: "General news",
      description: "Not an incident.",
      priority: "low",
      target_audience: "all",
      created_at: new Date(NOW - 3 * DAY).toISOString(),
    },
  ];

  const extracted = extractResolvedIncidents(raw, NOW, 30);
  assert.deepEqual(
    extracted.map((x) => x.id),
    ["ok-1", "ok-2"],
  );
  assert.equal(extracted[0].category, "maintenance");
});

test("buildThirtyDayCalendar creates exactly 30 UTC buckets and accurate stability metrics", () => {
  const incidents = extractResolvedIncidents(
    [
      {
        id: "m1",
        type: "maintenance",
        status: "resolved",
        subject: "Database index maintenance",
        description: "Zero downtime.",
        priority: "normal",
        target_audience: "all",
        created_at: new Date(NOW - 4 * DAY).toISOString(),
      },
      {
        id: "i1",
        type: "server_down",
        status: "resolved",
        subject: "Brief sync API spike",
        description: "Auto-recovered in 6m.",
        priority: "high",
        target_audience: "all",
        created_at: new Date(NOW - 12 * DAY).toISOString(),
      },
    ],
    NOW,
    30,
  );

  const cal = buildThirtyDayCalendar(incidents, NOW, 30);
  assert.equal(cal.days.length, 30);
  assert.equal(cal.resolvedCount, 2);
  assert.equal(cal.maintenanceCount, 1);
  assert.equal(cal.incidentFreeDays, 28);
  assert.equal(cal.stabilityPercent, 93.3);
  assert.equal(cal.days.filter((d) => d.state === "incident").length, 1);
  assert.equal(cal.days.filter((d) => d.state === "maintenance").length, 1);
  assert.equal(cal.days.filter((d) => d.state === "operational").length, 28);
});
