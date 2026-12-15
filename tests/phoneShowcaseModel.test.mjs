import test from "node:test";
import assert from "node:assert/strict";
import {
  INITIAL_ENERGY_STATE,
  INITIAL_SHOWCASE_NOTES,
  applyEnergyAction,
  filterShowcaseNotes,
  getChecklistProgress,
  getVaultPartySummaries,
  resolvePhonePalette,
  toggleChecklistItem,
} from "../src/lib/phoneShowcaseModel.ts";

test("toggleChecklistItem flips target item immutably and updates progress", () => {
  const updated = toggleChecklistItem(INITIAL_SHOWCASE_NOTES, "groceries", "g2");
  const originalGroceries = INITIAL_SHOWCASE_NOTES.find((n) => n.id === "groceries");
  const updatedGroceries = updated.find((n) => n.id === "groceries");

  assert.ok(originalGroceries?.items);
  assert.ok(updatedGroceries?.items);
  assert.equal(getChecklistProgress(originalGroceries.items).label, "1 of 3 done");
  assert.equal(getChecklistProgress(updatedGroceries.items).label, "2 of 3 done");
  assert.equal(originalGroceries.items[1].done, false);
  assert.equal(updatedGroceries.items[1].done, true);
});

test("filterShowcaseNotes matches title, tag, body, and checklist items", () => {
  assert.equal(filterShowcaseNotes(INITIAL_SHOWCASE_NOTES, "").length, INITIAL_SHOWCASE_NOTES.length);
  assert.deepEqual(
    filterShowcaseNotes(INITIAL_SHOWCASE_NOTES, "coffee").map((n) => n.id),
    ["groceries"]
  );
  assert.deepEqual(
    filterShowcaseNotes(INITIAL_SHOWCASE_NOTES, "#personal").map((n) => n.id),
    ["weekend", "reading"]
  );
  assert.deepEqual(filterShowcaseNotes(INITIAL_SHOWCASE_NOTES, "nonexistent-xyz"), []);
});

test("applyEnergyAction enforces standard sync cooldown, instant cost, coin conversion, and 120 cap", () => {
  const afterStd = applyEnergyAction(INITIAL_ENERGY_STATE, "standard");
  assert.equal(afterStd.energy, 105);
  assert.equal(afterStd.pendingSyncs, 1);
  assert.equal(afterStd.lastTone, "good");

  // Second standard sync within 1 hour should be blocked
  const blocked = applyEnergyAction(afterStd, "standard");
  assert.equal(blocked.energy, 105);
  assert.equal(blocked.lastTone, "warn");

  // Instant sync drains 10 and clears pending syncs
  const afterInstant = applyEnergyAction(blocked, "instant");
  assert.equal(afterInstant.energy, 95);
  assert.equal(afterInstant.pendingSyncs, 0);

  // Coin conversion adds up to 40, capped at 120, and spends 1 coin
  const afterCoin = applyEnergyAction(afterInstant, "convert_coin");
  assert.equal(afterCoin.energy, 120);
  assert.equal(afterCoin.coins, 2);

  // Next day when already at 120 keeps cap and resets cooldown
  const afterDay = applyEnergyAction(afterCoin, "next_day");
  assert.equal(afterDay.energy, 120);
  assert.equal(afterDay.lastStandardAt, null);

  // Standard sync works again after 24h reset
  const stdAgain = applyEnergyAction(afterDay, "standard");
  assert.equal(stdAgain.energy, 115);
});

test("getVaultPartySummaries switches Drive and Developer rows when vault toggles", () => {
  const off = getVaultPartySummaries(false);
  const on = getVaultPartySummaries(true);

  assert.equal(off[1].badge, ".atomic JSON");
  assert.equal(on[1].badge, "AES-256-GCM");
  assert.equal(on[1].tone, "cipher");
  assert.equal(on[3].badge, "Zero access");
});

test("resolvePhonePalette returns OLED dark and crisp paper light tokens", () => {
  const dark = resolvePhonePalette("dark");
  const light = resolvePhonePalette("light");

  assert.equal(dark.canvas, "#000000");
  assert.equal(dark.surface, "#141414");
  assert.equal(light.canvas, "#F5F5F5");
  assert.equal(light.surface, "#FFFFFF");
});
