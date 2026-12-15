// Pure state model for the local-first Atomic Notes Web Workspace (/app).
// Kept DOM-free so all note CRUD, checklist, search, filter, pin, bin, and .atomic
// export logic can be unit-tested cleanly with node:test.

export type NoteTag = "personal" | "work" | "home" | "finance";

export type WorkspaceFilter = "all" | "pinned" | "checklists" | "bin";

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface WorkspaceNote {
  id: string;
  title: string;
  body: string;
  tag: NoteTag;
  pinned: boolean;
  trashed: boolean;
  trashedAt: string | null;
  updatedAt: string;
  checklist: ChecklistItem[];
}

export interface WorkspaceCounts {
  all: number;
  pinned: number;
  checklists: number;
  bin: number;
}

export const NOTE_TAGS: { id: NoteTag; label: string; color: string }[] = [
  { id: "personal", label: "Personal", color: "#FF6B00" },
  { id: "work", label: "Work", color: "#4A5BFF" },
  { id: "home", label: "Home", color: "#22C55E" },
  { id: "finance", label: "Finance", color: "#F59E0B" },
];

export function createInitialNotes(nowIso = "2026-09-28T09:30:00.000Z"): WorkspaceNote[] {
  return [
    {
      id: "note-welcome",
      title: "Welcome to your local workspace",
      body: "Everything you write here stays inside this browser's local storage — nothing is uploaded to a server.\n\nUse this preview to test the Atomic Notes writing flow, checklists, Recycle Bin, and optional Web Crypto vault lock. For full Android offline Hive CE storage and Google Drive sync, download the signed v2.03.5 APK.",
      tag: "personal",
      pinned: true,
      trashed: false,
      trashedAt: null,
      updatedAt: nowIso,
      checklist: [
        { id: "chk-1", text: "Try pinning or editing this note", done: true },
        { id: "chk-2", text: "Press Ctrl/Cmd + K to jump straight to search", done: false },
        { id: "chk-3", text: "Export any note as an .atomic JSON file", done: false },
      ],
    },
    {
      id: "note-packing",
      title: "Weekend train checklist",
      body: "Phone on airplane mode for four hours — notes and checklists still open and save instantly with zero signal.",
      tag: "home",
      pinned: false,
      trashed: false,
      trashedAt: null,
      updatedAt: "2026-09-27T18:15:00.000Z",
      checklist: [
        { id: "chk-p1", text: "Power bank + USB-C cable", done: true },
        { id: "chk-p2", text: "Verify APK SHA-256 certificate", done: true },
        { id: "chk-p3", text: "Write down 6-word vault phrase on paper", done: false },
      ],
    },
    {
      id: "note-vault",
      title: "How the vault protects notes",
      body: "On Android, Atomic Notes derives your vault key from a 6-word recovery phrase with Argon2id and seals every note locally with AES-256-GCM before a single byte touches your Google Drive.\n\nIn this browser preview, click 'Lock Vault' in the top bar to test sealing your local workspace with AES-256-GCM via the browser's Web Crypto API.",
      tag: "work",
      pinned: false,
      trashed: false,
      trashedAt: null,
      updatedAt: "2026-09-26T14:40:00.000Z",
      checklist: [],
    },
  ];
}

export function createNote(
  options: { id?: string; tag?: NoteTag; nowIso?: string } = {},
): WorkspaceNote {
  const nowIso = options.nowIso ?? new Date().toISOString();
  const id = options.id ?? `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  return {
    id,
    title: "",
    body: "",
    tag: options.tag ?? "personal",
    pinned: false,
    trashed: false,
    trashedAt: null,
    updatedAt: nowIso,
    checklist: [],
  };
}

export function updateNote(
  notes: WorkspaceNote[],
  id: string,
  patch: Partial<Pick<WorkspaceNote, "title" | "body" | "tag">>,
  nowIso = new Date().toISOString(),
): WorkspaceNote[] {
  return notes.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: nowIso } : n));
}

export function togglePin(
  notes: WorkspaceNote[],
  id: string,
  nowIso = new Date().toISOString(),
): WorkspaceNote[] {
  return notes.map((n) =>
    n.id === id ? { ...n, pinned: !n.pinned, updatedAt: nowIso } : n,
  );
}

export function addChecklistItem(
  notes: WorkspaceNote[],
  noteId: string,
  text: string,
  itemId?: string,
  nowIso = new Date().toISOString(),
): WorkspaceNote[] {
  const trimmed = text.trim();
  if (!trimmed) return notes;
  const id = itemId ?? `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  return notes.map((n) =>
    n.id === noteId
      ? {
          ...n,
          checklist: [...n.checklist, { id, text: trimmed, done: false }],
          updatedAt: nowIso,
        }
      : n,
  );
}

export function toggleChecklistItem(
  notes: WorkspaceNote[],
  noteId: string,
  itemId: string,
  nowIso = new Date().toISOString(),
): WorkspaceNote[] {
  return notes.map((n) =>
    n.id === noteId
      ? {
          ...n,
          checklist: n.checklist.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c)),
          updatedAt: nowIso,
        }
      : n,
  );
}

export function removeChecklistItem(
  notes: WorkspaceNote[],
  noteId: string,
  itemId: string,
  nowIso = new Date().toISOString(),
): WorkspaceNote[] {
  return notes.map((n) =>
    n.id === noteId
      ? {
          ...n,
          checklist: n.checklist.filter((c) => c.id !== itemId),
          updatedAt: nowIso,
        }
      : n,
  );
}

export function moveToBin(
  notes: WorkspaceNote[],
  id: string,
  nowIso = new Date().toISOString(),
): WorkspaceNote[] {
  return notes.map((n) =>
    n.id === id ? { ...n, trashed: true, pinned: false, trashedAt: nowIso, updatedAt: nowIso } : n,
  );
}

export function restoreFromBin(
  notes: WorkspaceNote[],
  id: string,
  nowIso = new Date().toISOString(),
): WorkspaceNote[] {
  return notes.map((n) =>
    n.id === id ? { ...n, trashed: false, trashedAt: null, updatedAt: nowIso } : n,
  );
}

export function deletePermanently(notes: WorkspaceNote[], id: string): WorkspaceNote[] {
  return notes.filter((n) => n.id !== id);
}

export function emptyBin(notes: WorkspaceNote[]): WorkspaceNote[] {
  return notes.filter((n) => !n.trashed);
}

export function getWorkspaceCounts(notes: WorkspaceNote[]): WorkspaceCounts {
  let all = 0;
  let pinned = 0;
  let checklists = 0;
  let bin = 0;
  for (const n of notes) {
    if (n.trashed) {
      bin++;
      continue;
    }
    all++;
    if (n.pinned) pinned++;
    if (n.checklist.length > 0) checklists++;
  }
  return { all, pinned, checklists, bin };
}

export function filterNotes(
  notes: WorkspaceNote[],
  filter: WorkspaceFilter,
  query: string,
): WorkspaceNote[] {
  const q = query.trim().toLowerCase();
  const filtered = notes.filter((n) => {
    if (filter === "bin") {
      if (!n.trashed) return false;
    } else {
      if (n.trashed) return false;
      if (filter === "pinned" && !n.pinned) return false;
      if (filter === "checklists" && n.checklist.length === 0) return false;
    }
    if (!q) return true;
    const checklistText = n.checklist.map((c) => c.text).join(" ");
    return `${n.title} ${n.body} ${n.tag} ${checklistText}`.toLowerCase().includes(q);
  });

  return filtered.slice().sort((a, b) => {
    if (filter !== "bin" && a.pinned !== b.pinned) {
      return a.pinned ? -1 : 1;
    }
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

export function serializeNoteToAtomicJson(note: WorkspaceNote): string {
  const payload = {
    format: "atomic-note-preview-v1",
    id: note.id,
    title: note.title || "Untitled note",
    body: note.body,
    tag: note.tag,
    pinned: note.pinned,
    checklist: note.checklist.map((c) => ({ text: c.text, done: c.done })),
    updatedAt: note.updatedAt,
    storage: "local-browser-preview",
  };
  return JSON.stringify(payload, null, 2);
}
