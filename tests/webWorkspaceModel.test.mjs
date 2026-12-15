import test from "node:test";
import assert from "node:assert/strict";
import {
  addChecklistItem,
  createInitialNotes,
  createNote,
  deletePermanently,
  emptyBin,
  filterNotes,
  getWorkspaceCounts,
  moveToBin,
  removeChecklistItem,
  restoreFromBin,
  serializeNoteToAtomicJson,
  toggleChecklistItem,
  togglePin,
  updateNote,
} from "../src/lib/webWorkspaceModel.ts";

test("createInitialNotes and getWorkspaceCounts produce accurate sidebar counts", () => {
  const notes = createInitialNotes("2026-09-28T09:30:00.000Z");
  const counts = getWorkspaceCounts(notes);
  assert.equal(counts.all, 3);
  assert.equal(counts.pinned, 1);
  assert.equal(counts.checklists, 2);
  assert.equal(counts.bin, 0);
});

test("note creation, editing, pinning, and sorting keep pinned notes at top", () => {
  const base = createInitialNotes("2026-09-28T09:00:00.000Z");
  const fresh = createNote({ id: "note-new", tag: "finance", nowIso: "2026-09-28T11:00:00.000Z" });
  let notes = [fresh, ...base];
  notes = updateNote(
    notes,
    "note-new",
    { title: "Monthly budget", body: "Rent + groceries" },
    "2026-09-28T11:05:00.000Z",
  );

  // note-welcome is pinned so it sorts ahead of newer unpinned note-new
  const all = filterNotes(notes, "all", "");
  assert.equal(all[0].id, "note-welcome");
  assert.equal(all[1].id, "note-new");

  // Pinning note-new puts it first because its updatedAt is newer than note-welcome
  notes = togglePin(notes, "note-new", "2026-09-28T11:10:00.000Z");
  const pinnedFirst = filterNotes(notes, "all", "");
  assert.equal(pinnedFirst[0].id, "note-new");
  assert.equal(filterNotes(notes, "pinned", "").length, 2);
});

test("checklist operations add, toggle, filter, and remove items cleanly", () => {
  const fresh = createNote({ id: "n1", nowIso: "2026-09-28T10:00:00.000Z" });
  let notes = [fresh];

  notes = addChecklistItem(notes, "n1", "   ", "ignored");
  assert.equal(notes[0].checklist.length, 0);

  notes = addChecklistItem(notes, "n1", "Verify APK hash", "c1", "2026-09-28T10:01:00.000Z");
  assert.equal(notes[0].checklist.length, 1);
  assert.equal(notes[0].checklist[0].done, false);
  assert.equal(filterNotes(notes, "checklists", "").length, 1);

  notes = toggleChecklistItem(notes, "n1", "c1", "2026-09-28T10:02:00.000Z");
  assert.equal(notes[0].checklist[0].done, true);

  // Search matches checklist text too
  assert.equal(filterNotes(notes, "all", "verify apk").length, 1);

  notes = removeChecklistItem(notes, "n1", "c1", "2026-09-28T10:03:00.000Z");
  assert.equal(notes[0].checklist.length, 0);
  assert.equal(filterNotes(notes, "checklists", "").length, 0);
});

test("Recycle Bin lifecycle moves, restores, permanently deletes, and empties bin", () => {
  let notes = createInitialNotes("2026-09-28T09:00:00.000Z");
  notes = moveToBin(notes, "note-welcome", "2026-09-28T12:00:00.000Z");

  assert.equal(getWorkspaceCounts(notes).all, 2);
  assert.equal(getWorkspaceCounts(notes).bin, 1);
  assert.equal(getWorkspaceCounts(notes).pinned, 0); // moving to bin clears pin

  const inBin = filterNotes(notes, "bin", "");
  assert.equal(inBin.length, 1);
  assert.equal(inBin[0].id, "note-welcome");

  notes = restoreFromBin(notes, "note-welcome", "2026-09-28T12:05:00.000Z");
  assert.equal(getWorkspaceCounts(notes).all, 3);
  assert.equal(getWorkspaceCounts(notes).bin, 0);

  notes = moveToBin(notes, "note-packing", "2026-09-28T12:06:00.000Z");
  notes = moveToBin(notes, "note-vault", "2026-09-28T12:07:00.000Z");
  notes = deletePermanently(notes, "note-packing");
  assert.equal(getWorkspaceCounts(notes).bin, 1);

  notes = emptyBin(notes);
  assert.equal(getWorkspaceCounts(notes).bin, 0);
  assert.equal(notes.length, 1);
});

test("serializeNoteToAtomicJson produces valid .atomic preview JSON", () => {
  const note = createInitialNotes()[0];
  const json = serializeNoteToAtomicJson(note);
  const parsed = JSON.parse(json);
  assert.equal(parsed.format, "atomic-note-preview-v1");
  assert.equal(parsed.id, "note-welcome");
  assert.equal(parsed.checklist.length, 3);
  assert.equal(parsed.storage, "local-browser-preview");
});
