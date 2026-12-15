"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckSquare,
  Download,
  FileText,
  Info,
  KeyRound,
  Lock,
  Menu,
  Moon,
  Pin,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sun,
  Trash2,
  Unlock,
  X,
} from "lucide-react";
import { AtomMark } from "@/components/rv/Chrome";
import { APK_URL } from "@/lib/site";
import { RELEASE } from "@/lib/content";
import {
  NOTE_TAGS,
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
  type NoteTag,
  type WorkspaceFilter,
  type WorkspaceNote,
} from "@/lib/webWorkspaceModel";

const STORAGE_KEY = "atomic-notes-web-preview-v1";
const THEME_KEY = "atomic-notes-web-theme-v1";
const VAULT_KEY = "atomic-notes-web-vault-v1";

interface EncryptedVaultPayload {
  salt: string;
  iv: string;
  ciphertext: string;
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveVaultKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(passphrase),
    { name: "PBKDF2" },
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt.buffer as ArrayBuffer,
      iterations: 120_000,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

async function encryptWorkspaceNotes(
  notes: WorkspaceNote[],
  passphrase: string,
): Promise<EncryptedVaultPayload> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveVaultKey(passphrase, salt);
  const encoded = new TextEncoder().encode(JSON.stringify(notes));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv.buffer as ArrayBuffer },
    key,
    encoded,
  );
  return {
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(encrypted)),
  };
}

async function decryptWorkspaceNotes(
  payload: EncryptedVaultPayload,
  passphrase: string,
): Promise<WorkspaceNote[]> {
  const salt = base64ToBytes(payload.salt);
  const iv = base64ToBytes(payload.iv);
  const data = base64ToBytes(payload.ciphertext);
  const key = await deriveVaultKey(passphrase, salt);
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv.buffer as ArrayBuffer },
    key,
    data.buffer as ArrayBuffer,
  );
  const parsed = JSON.parse(new TextDecoder().decode(plain));
  if (!Array.isArray(parsed)) throw new Error("Corrupted vault payload");
  return parsed as WorkspaceNote[];
}

function formatShortDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

export function AtomicWebWorkspace() {
  const [notes, setNotes] = useState<WorkspaceNote[]>(() => createInitialNotes());
  const [hydrated, setHydrated] = useState(false);
  const [filter, setFilter] = useState<WorkspaceFilter>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>("note-welcome");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [newTaskText, setNewTaskText] = useState("");
  const [saveStamp, setSaveStamp] = useState("Saved locally");

  // Local Web Crypto Vault state
  const [vaultLocked, setVaultLocked] = useState(false);
  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [vaultPassphrase, setVaultPassphrase] = useState("");
  const [vaultError, setVaultError] = useState<string | null>(null);
  const [vaultBusy, setVaultBusy] = useState(false);

  const resetDialog = useRef<HTMLDialogElement>(null);
  const cancelReset = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  // Hydrate persisted notes / vault state / theme from localStorage on mount
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
      }

      const sealedRaw = localStorage.getItem(VAULT_KEY);
      if (sealedRaw) {
        setVaultLocked(true);
        setNotes([]);
        setHydrated(true);
        return;
      }

      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setNotes(parsed as WorkspaceNote[]);
          const firstActive = (parsed as WorkspaceNote[]).find((n) => !n.trashed);
          if (firstActive) setSelectedId(firstActive.id);
        }
      }
    } catch {
      // Ignore storage errors and keep defaults
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist notes when unlocked & hydrated
  useEffect(() => {
    if (!hydrated || vaultLocked) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
      setSaveStamp("Saved locally");
    } catch {
      setSaveStamp("Local storage unavailable");
    }
  }, [notes, hydrated, vaultLocked]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme, hydrated]);

  const counts = useMemo(() => getWorkspaceCounts(notes), [notes]);
  const visibleNotes = useMemo(() => filterNotes(notes, filter, query), [notes, filter, query]);

  const activeNote = useMemo(() => {
    const exact = visibleNotes.find((n) => n.id === selectedId);
    if (exact) return exact;
    return visibleNotes[0] ?? null;
  }, [visibleNotes, selectedId]);

  const handleCreateNote = useCallback(() => {
    if (vaultLocked) return;
    const fresh = createNote();
    setNotes((prev) => [fresh, ...prev]);
    setFilter("all");
    setQuery("");
    setSelectedId(fresh.id);
    setSidebarOpen(false);
    window.setTimeout(() => titleInputRef.current?.focus(), 40);
  }, [vaultLocked]);

  // Global workspace keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.altKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        handleCreateNote();
      } else if (e.key === "Escape") {
        setVaultModalOpen(false);
        setInfoOpen(false);
        setSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleCreateNote]);

  const handleExportAtomic = () => {
    if (!activeNote) return;
    const content = serializeNoteToAtomicJson(activeNote);
    const blob = new Blob([content], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = (activeNote.title || "untitled")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40);
    a.href = url;
    a.download = `${slug || "note"}.atomic`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleSealVault = async (e: React.FormEvent) => {
    e.preventDefault();
    if (vaultPassphrase.trim().length < 4) {
      setVaultError("Enter a passphrase of at least 4 characters.");
      return;
    }
    setVaultBusy(true);
    setVaultError(null);
    try {
      const payload = await encryptWorkspaceNotes(notes, vaultPassphrase.trim());
      localStorage.setItem(VAULT_KEY, JSON.stringify(payload));
      localStorage.removeItem(STORAGE_KEY);
      setNotes([]);
      setVaultLocked(true);
      setVaultPassphrase("");
      setVaultModalOpen(false);
    } catch {
      setVaultError("Web Crypto encryption is unavailable in this browser context.");
    } finally {
      setVaultBusy(false);
    }
  };

  const handleUnlockVault = async (e: React.FormEvent) => {
    e.preventDefault();
    setVaultBusy(true);
    setVaultError(null);
    try {
      const raw = localStorage.getItem(VAULT_KEY);
      if (!raw) throw new Error("No vault found");
      const payload = JSON.parse(raw) as EncryptedVaultPayload;
      const decrypted = await decryptWorkspaceNotes(payload, vaultPassphrase.trim());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(decrypted));
      localStorage.removeItem(VAULT_KEY);
      setNotes(decrypted);
      const firstActive = decrypted.find((n) => !n.trashed);
      if (firstActive) setSelectedId(firstActive.id);
      setVaultLocked(false);
      setVaultPassphrase("");
    } catch {
      setVaultError("Incorrect passphrase. AES-256-GCM authentication failed.");
    } finally {
      setVaultBusy(false);
    }
  };

  const handleResetDemoVault = () => {
    const fresh = createInitialNotes();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      localStorage.removeItem(VAULT_KEY);
    } catch {
      resetDialog.current?.close();
      setVaultError("Reset failed. Your sealed notes are still in this browser.");
      return;
    }
    resetDialog.current?.close();
    setNotes(fresh);
    setSelectedId(fresh[0].id);
    setVaultLocked(false);
    setVaultPassphrase("");
    setVaultError(null);
  };

  const handleAddChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNote || !newTaskText.trim()) return;
    setNotes((prev) => addChecklistItem(prev, activeNote.id, newTaskText));
    setNewTaskText("");
  };

  const isDark = theme === "dark";
  const bgApp = isDark ? "#000000" : "#F5F5F5";
  const bgSurface = isDark ? "#0E0E10" : "#FFFFFF";
  const bgElevated = isDark ? "#16161A" : "#ECECEE";
  const borderCol = isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)";
  const textMain = isDark ? "#F5F5F5" : "#111114";
  const textMuted = isDark ? "rgba(245,245,245,0.55)" : "rgba(17,17,20,0.58)";

  const navItems: { id: WorkspaceFilter; label: string; count: number; icon: typeof FileText }[] = [
    { id: "all", label: "All Notes", count: counts.all, icon: FileText },
    { id: "pinned", label: "Pinned", count: counts.pinned, icon: Pin },
    { id: "checklists", label: "Checklists", count: counts.checklists, icon: CheckSquare },
    { id: "bin", label: "Recycle Bin", count: counts.bin, icon: Trash2 },
  ];

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: bgApp,
        color: textMain,
        fontFamily: "var(--font-sans), system-ui, sans-serif",
      }}
    >
      {/* COMPACT WORKSPACE TOP BAR */}
      <header
        className="h-14 px-3 sm:px-5 border-b flex items-center justify-between gap-3 sticky top-0 z-30"
        style={{ background: bgSurface, borderColor: borderCol }}
      >
        <h1 className="sr-only">Atomic Notes Local Web Workspace</h1>
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            className="md:hidden p-2 rounded-lg cursor-pointer"
            style={{ background: bgElevated, color: textMain }}
            aria-label="Toggle workspace navigation"
            onClick={() => setSidebarOpen((v) => !v)}
          >
            <Menu size={18} />
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[14px] font-medium hover:opacity-80 transition-opacity whitespace-nowrap shrink-0"
            style={{ color: textMain }}
          >
            <ArrowLeft size={15} style={{ color: textMuted }} />
            <AtomMark size={20} />
            <span className="font-semibold tracking-tight">Atomic Notes</span>
          </Link>
          <span
            className="hidden lg:inline-block font-mono text-[11px] px-2 py-0.5 rounded border whitespace-nowrap"
            style={{ borderColor: borderCol, color: textMuted }}
          >
            Local Browser Preview
          </span>
        </div>

        {/* Quick Search */}
        <label
          className="hidden sm:flex items-center gap-2 flex-1 max-w-[360px] h-9 px-3 rounded-xl border"
          style={{ background: bgElevated, borderColor: borderCol }}
        >
          <Search size={14} style={{ color: textMuted }} aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="search"
            value={query}
            disabled={vaultLocked}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search local notes..."
            aria-label="Search local notes"
            className="w-full bg-transparent text-[13.5px] outline-none"
            style={{ color: textMain }}
          />
          <kbd
            className="hidden md:inline-block font-mono text-[10.5px] px-1.5 py-0.5 rounded border shrink-0"
            style={{ borderColor: borderCol, color: textMuted }}
          >
            ⌘K
          </kbd>
        </label>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            className="p-2 rounded-xl border cursor-pointer transition-colors"
            style={{ background: bgElevated, borderColor: borderCol, color: textMain }}
            title={isDark ? "Switch to Paper Light" : "Switch to OLED Dark"}
            aria-label={isDark ? "Switch to Paper Light theme" : "Switch to OLED Dark theme"}
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {!vaultLocked && (
            <button
              type="button"
              onClick={() => {
                setVaultError(null);
                setVaultPassphrase("");
                setVaultModalOpen(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border text-[13px] font-medium cursor-pointer whitespace-nowrap"
              style={{ background: bgElevated, borderColor: borderCol, color: textMain }}
            >
              <Lock size={14} className="text-[#FF6B00]" />
              <span>Lock Vault</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            className="p-2 rounded-xl border cursor-pointer"
            style={{ background: bgElevated, borderColor: borderCol, color: textMain }}
            aria-label="Workspace info and Android download"
            title="Workspace info"
          >
            <Info size={16} />
          </button>

          {!vaultLocked && (
            <button
              type="button"
              onClick={handleCreateNote}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl text-[13.5px] font-semibold text-white cursor-pointer whitespace-nowrap"
              style={{ background: "#FF6B00", color: "#17120E" }}
            >
              <Plus size={16} />
              <span>New note</span>
            </button>
          )}
        </div>
      </header>

      {/* VAULT LOCKED GATE */}
      {vaultLocked ? (
        <main className="flex-1 flex items-center justify-center p-6">
          <div
            className="w-full max-w-[440px] rounded-[24px] border p-7 flex flex-col gap-5"
            style={{ background: bgSurface, borderColor: borderCol }}
          >
            <div className="flex items-center gap-3">
              <span
                className="w-11 h-11 rounded-2xl flex items-center justify-center"
                style={{ background: "rgba(255,107,0,0.14)", color: "#FF6B00" }}
              >
                <KeyRound size={20} />
              </span>
              <div>
                <h1 className="text-[20px] font-semibold">Local Vault Sealed</h1>
                <p className="font-mono text-[11.5px]" style={{ color: textMuted }}>
                  AES-256-GCM · Encrypted in browser storage
                </p>
              </div>
            </div>
            <p className="text-[14.5px] leading-relaxed" style={{ color: textMuted }}>
              Your preview notes are encrypted with your passphrase. Enter it below to decrypt them locally in this tab.
            </p>
            <form onSubmit={handleUnlockVault} className="flex flex-col gap-3">
              <input
                type="password"
                value={vaultPassphrase}
                onChange={(e) => setVaultPassphrase(e.target.value)}
                placeholder="Enter your vault passphrase"
                aria-label="Vault passphrase"
                autoFocus
                className="h-11 px-3.5 rounded-xl border text-[15px] outline-none"
                style={{ background: bgElevated, borderColor: borderCol, color: textMain }}
              />
              {vaultError && <p role="alert" className="text-[13px] text-[#EF4444]">{vaultError}</p>}
              <button
                type="submit"
                disabled={vaultBusy}
                className="h-11 rounded-xl font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
                style={{ background: "#FF6B00", color: "#17120E" }}
              >
                <Unlock size={16} />
                <span>{vaultBusy ? "Decrypting..." : "Unlock Workspace"}</span>
              </button>
            </form>
            <div className="pt-3 border-t flex items-center justify-between gap-3" style={{ borderColor: borderCol }}>
              <span className="text-[12.5px]" style={{ color: textMuted }}>
                Forgot preview passphrase?
              </span>
              <button
                type="button"
                disabled={vaultBusy}
                onClick={() => {
                  resetDialog.current?.showModal();
                  cancelReset.current?.focus();
                }}
                className="text-[12.5px] font-medium underline underline-offset-4 cursor-pointer"
                style={{ color: textMain }}
              >
                Reset browser workspace
              </button>
            </div>
            <dialog ref={resetDialog} aria-labelledby="reset-title" aria-describedby="reset-detail"
              className="m-auto w-[min(26rem,calc(100%-2rem))] max-w-full rounded-2xl border p-6 backdrop:bg-black/65"
              style={{ background: bgSurface, borderColor: borderCol, color: textMain }}>
              <h2 id="reset-title" className="text-xl font-semibold">Erase the sealed notes?</h2>
              <p id="reset-detail" className="my-4 text-sm leading-relaxed">
                This permanently erases your sealed notes in this browser and replaces them with sample notes.
              </p>
              <div className="flex flex-wrap gap-3">
                <button type="button" ref={cancelReset} onClick={() => resetDialog.current?.close()}
                  className="min-h-11 rounded-xl border px-4 font-semibold">Cancel</button>
                <button type="button" onClick={handleResetDemoVault}
                  className="min-h-11 rounded-xl bg-red-800 px-4 font-semibold text-white">Erase sealed notes</button>
              </div>
            </dialog>
          </div>
        </main>
      ) : (
        /* WORKSPACE 3-COLUMN BODY */
        <div className="flex-1 flex min-h-0 relative">
          {/* Mobile Backdrop */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 bg-black/60 z-30 md:hidden"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
          )}

          {/* LEFT SIDEBAR: VIEWS + NOTE LIST */}
          <aside
            className={`fixed md:static inset-y-0 left-0 z-40 w-[300px] sm:w-[320px] border-r flex flex-col shrink-0 transition-transform duration-200 ${
              sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
            }`}
            style={{ background: bgSurface, borderColor: borderCol }}
            aria-label="Workspace folders and notes"
          >
            {/* Mobile search */}
            <div className="p-3 sm:hidden border-b" style={{ borderColor: borderCol }}>
              <label
                className="flex items-center gap-2 h-9 px-3 rounded-xl border"
                style={{ background: bgElevated, borderColor: borderCol }}
              >
                <Search size={14} style={{ color: textMuted }} />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search local notes..."
                  className="w-full bg-transparent text-[13.5px] outline-none"
                  style={{ color: textMain }}
                />
              </label>
            </div>

            {/* Folder Filters */}
            <nav className="p-2.5 border-b flex flex-col gap-1" style={{ borderColor: borderCol }}>
              {navItems.map((item) => {
                const IconCmp = item.icon;
                const active = filter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setFilter(item.id);
                    }}
                    className="w-full px-3 py-2 rounded-xl flex items-center justify-between text-[13.5px] font-medium cursor-pointer transition-colors"
                    style={{
                      background: active ? (isDark ? "rgba(255,107,0,0.16)" : "rgba(255,107,0,0.12)") : "transparent",
                      color: active ? "#FF6B00" : textMain,
                    }}
                  >
                    <span className="flex items-center gap-2.5">
                      <IconCmp size={15} />
                      <span>{item.label}</span>
                    </span>
                    <span className="font-mono text-[12px] tabular-nums" style={{ color: active ? "#FF6B00" : textMuted }}>
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Bin Action Bar */}
            {filter === "bin" && counts.bin > 0 && (
              <div
                className="px-3 py-2 border-b flex items-center justify-between text-[12px]"
                style={{ borderColor: borderCol, color: textMuted }}
              >
                <span>Deleted notes</span>
                <button
                  type="button"
                  onClick={() => setNotes((prev) => emptyBin(prev))}
                  className="text-[#EF4444] font-medium hover:underline cursor-pointer"
                >
                  Empty Bin
                </button>
              </div>
            )}

            {/* Filtered Note List */}
            <div className="flex-1 overflow-y-auto p-2.5 flex flex-col gap-1.5">
              {visibleNotes.length === 0 ? (
                <div className="p-6 text-center flex flex-col items-center gap-3">
                  <p className="text-[13.5px]" style={{ color: textMuted }}>
                    {filter === "bin"
                      ? "Recycle Bin is empty."
                      : query
                        ? "No notes match that search."
                        : "No notes in this view yet."}
                  </p>
                  {filter !== "bin" && (
                    <button
                      type="button"
                      onClick={() => {
                        if (query) {
                          setQuery("");
                        } else {
                          handleCreateNote();
                        }
                      }}
                      className="text-[13px] font-medium px-3 py-1.5 rounded-lg border cursor-pointer"
                      style={{ borderColor: borderCol, color: "#FF6B00" }}
                    >
                      {query ? "Clear search" : "Create a note"}
                    </button>
                  )}
                </div>
              ) : (
                visibleNotes.map((note) => {
                  const selected = activeNote?.id === note.id;
                  const tagMeta = NOTE_TAGS.find((t) => t.id === note.tag) ?? NOTE_TAGS[0];
                  const doneCount = note.checklist.filter((c) => c.done).length;
                  return (
                    <button
                      key={note.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(note.id);
                        setSidebarOpen(false);
                      }}
                      className="w-full text-left p-3 rounded-2xl border flex flex-col gap-1.5 cursor-pointer transition-colors"
                      style={{
                        background: selected ? bgElevated : "transparent",
                        borderColor: selected ? "rgba(255,107,0,0.45)" : "transparent",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-semibold truncate">
                          {note.title || "Untitled note"}
                        </span>
                        {note.pinned && <Pin size={12} className="text-[#FF6B00] shrink-0" />}
                      </div>
                      <p className="text-[12.5px] line-clamp-2 leading-snug" style={{ color: textMuted }}>
                        {note.body || (note.checklist.length ? `${note.checklist.length} checklist items` : "Empty note")}
                      </p>
                      <div className="flex items-center justify-between gap-2 pt-1 font-mono text-[11px]" style={{ color: textMuted }}>
                        <span className="flex items-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-full inline-block"
                            style={{ background: tagMeta.color }}
                            aria-hidden="true"
                          />
                          #{tagMeta.id}
                          {note.checklist.length > 0 && (
                            <span className="tabular-nums">
                              · {doneCount}/{note.checklist.length}
                            </span>
                          )}
                        </span>
                        <span className="tabular-nums">{formatShortDate(note.updatedAt)}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Sidebar Status Footer */}
            <div
              className="px-3.5 py-2.5 border-t flex items-center justify-between font-mono text-[11px]"
              style={{ borderColor: borderCol, color: textMuted }}
            >
              <span>{saveStamp}</span>
              <span className="tabular-nums">{counts.all} active</span>
            </div>
          </aside>

          {/* MAIN EDITOR CANVAS */}
          <main className="flex-1 min-w-0 flex flex-col overflow-y-auto">
            {!activeNote ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center"
                  style={{ background: bgElevated, color: textMuted }}
                >
                  <FileText size={24} />
                </div>
                <div className="flex flex-col gap-1 max-w-[34ch]">
                  <h2 className="text-[20px] font-semibold">
                    {filter === "bin" ? "Nothing in Recycle Bin" : "Select or create a note"}
                  </h2>
                  <p className="text-[14px] leading-relaxed" style={{ color: textMuted }}>
                    {filter === "bin"
                      ? "Deleted notes appear here so you can restore them before permanent removal."
                      : "Your notes stay strictly inside this browser tab's local storage."}
                  </p>
                </div>
                {filter !== "bin" && (
                  <button
                    type="button"
                    onClick={handleCreateNote}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-white cursor-pointer"
                    style={{ background: "#FF6B00", color: "#17120E" }}
                  >
                    <Plus size={16} />
                    <span>New local note</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="w-full max-w-[780px] mx-auto px-5 sm:px-10 py-6 sm:py-8 flex flex-col gap-6">
                {/* Trash Banner */}
                {activeNote.trashed && (
                  <div
                    className="rounded-2xl px-4 py-3 border flex flex-wrap items-center justify-between gap-3"
                    style={{ background: "rgba(239,68,68,0.1)", borderColor: "rgba(239,68,68,0.3)" }}
                  >
                    <span className="text-[13.5px] text-[#F87171]">
                      This note is in the Recycle Bin. Restore it to resume editing.
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setNotes((prev) => restoreFromBin(prev, activeNote.id));
                          setFilter("all");
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium bg-white/10 text-white cursor-pointer"
                      >
                        <RotateCcw size={13} />
                        Restore
                      </button>
                      <button
                        type="button"
                        onClick={() => setNotes((prev) => deletePermanently(prev, activeNote.id))}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium bg-[#EF4444] text-white cursor-pointer"
                      >
                        <Trash2 size={13} />
                        Delete forever
                      </button>
                    </div>
                  </div>
                )}

                {/* Note Toolbar */}
                <div
                  className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b"
                  style={{ borderColor: borderCol }}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    {NOTE_TAGS.map((t) => {
                      const active = activeNote.tag === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          disabled={activeNote.trashed}
                          onClick={() =>
                            setNotes((prev) => updateNote(prev, activeNote.id, { tag: t.id as NoteTag }))
                          }
                          className="px-2.5 py-1 rounded-lg font-mono text-[11.5px] border cursor-pointer transition-colors"
                          style={{
                            background: active ? `${t.color}22` : "transparent",
                            borderColor: active ? t.color : borderCol,
                            color: active ? t.color : textMuted,
                          }}
                        >
                          #{t.id}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2">
                    {!activeNote.trashed && (
                      <button
                        type="button"
                        onClick={() => setNotes((prev) => togglePin(prev, activeNote.id))}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[12.5px] cursor-pointer"
                        style={{
                          background: activeNote.pinned ? "rgba(255,107,0,0.16)" : bgElevated,
                          borderColor: activeNote.pinned ? "#FF6B00" : borderCol,
                          color: activeNote.pinned ? "#FF6B00" : textMain,
                        }}
                      >
                        <Pin size={13} />
                        <span>{activeNote.pinned ? "Pinned" : "Pin"}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleExportAtomic}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[12.5px] cursor-pointer"
                      style={{ background: bgElevated, borderColor: borderCol, color: textMain }}
                      title="Download note as .atomic JSON"
                    >
                      <Download size={13} />
                      <span className="hidden sm:inline">Export .atomic</span>
                    </button>

                    {!activeNote.trashed && (
                      <button
                        type="button"
                        onClick={() => setNotes((prev) => moveToBin(prev, activeNote.id))}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[12.5px] cursor-pointer hover:text-[#EF4444]"
                        style={{ background: bgElevated, borderColor: borderCol, color: textMuted }}
                        aria-label="Move note to Recycle Bin"
                        title="Move to Recycle Bin"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Title Input */}
                <input
                  ref={titleInputRef}
                  type="text"
                  value={activeNote.title}
                  disabled={activeNote.trashed}
                  onChange={(e) => setNotes((prev) => updateNote(prev, activeNote.id, { title: e.target.value }))}
                  placeholder="Note title"
                  aria-label="Note title"
                  className="w-full bg-transparent text-[28px] sm:text-[34px] font-semibold tracking-tight outline-none"
                  style={{ color: textMain }}
                />

                {/* Body Textarea */}
                <textarea
                  value={activeNote.body}
                  disabled={activeNote.trashed}
                  onChange={(e) => setNotes((prev) => updateNote(prev, activeNote.id, { body: e.target.value }))}
                  placeholder="Write freely — saved instantly to this device's browser storage..."
                  aria-label="Note body"
                  rows={8}
                  className="w-full bg-transparent text-[16px] leading-[1.7] outline-none resize-y min-h-[180px]"
                  style={{ color: isDark ? "rgba(245,245,245,0.88)" : "rgba(17,17,20,0.88)" }}
                />

                {/* Integrated Inline Checklist */}
                <section
                  aria-label="Note checklist"
                  className="rounded-2xl border p-4 sm:p-5 flex flex-col gap-3.5"
                  style={{ background: bgSurface, borderColor: borderCol }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.12em]" style={{ color: textMuted }}>
                      <CheckSquare size={14} className="text-[#FF6B00]" />
                      Checklist
                    </span>
                    {activeNote.checklist.length > 0 && (
                      <span className="font-mono text-[11.5px] tabular-nums" style={{ color: textMuted }}>
                        {activeNote.checklist.filter((c) => c.done).length} / {activeNote.checklist.length} done
                      </span>
                    )}
                  </div>

                  {activeNote.checklist.length > 0 && (
                    <ul className="flex flex-col gap-2">
                      {activeNote.checklist.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-3 py-1.5 px-2 rounded-lg"
                          style={{ background: bgElevated }}
                        >
                          <button
                            type="button"
                            disabled={activeNote.trashed}
                            onClick={() => setNotes((prev) => toggleChecklistItem(prev, activeNote.id, item.id))}
                            className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                          >
                            <span
                              className="w-4.5 h-4.5 rounded flex items-center justify-center border shrink-0"
                              style={{
                                background: item.done ? "#FF6B00" : "transparent",
                                borderColor: item.done ? "#FF6B00" : borderCol,
                                color: "#FFFFFF",
                              }}
                            >
                              {item.done && <Check size={12} strokeWidth={2.6} />}
                            </span>
                            <span
                              className={`text-[14.5px] ${item.done ? "line-through opacity-55" : ""}`}
                              style={{ color: textMain }}
                            >
                              {item.text}
                            </span>
                          </button>
                          {!activeNote.trashed && (
                            <button
                              type="button"
                              onClick={() => setNotes((prev) => removeChecklistItem(prev, activeNote.id, item.id))}
                              className="p-1 opacity-50 hover:opacity-100 cursor-pointer"
                              aria-label={`Remove task ${item.text}`}
                            >
                              <X size={14} />
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}

                  {!activeNote.trashed && (
                    <form onSubmit={handleAddChecklist} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newTaskText}
                        onChange={(e) => setNewTaskText(e.target.value)}
                        placeholder="Add a checklist item..."
                        aria-label="Add a checklist item"
                        className="flex-1 h-9 px-3 rounded-xl border text-[14px] outline-none"
                        style={{ background: bgElevated, borderColor: borderCol, color: textMain }}
                      />
                      <button
                        type="submit"
                        className="h-9 px-3.5 rounded-xl text-[13px] font-medium border cursor-pointer shrink-0"
                        style={{ background: bgElevated, borderColor: borderCol, color: textMain }}
                      >
                        Add
                      </button>
                    </form>
                  )}
                </section>
              </div>
            )}
          </main>
        </div>
      )}

      {/* SEAL VAULT MODAL */}
      {vaultModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="seal-vault-title"
        >
          <div
            className="w-full max-w-[440px] rounded-[24px] border p-6 flex flex-col gap-4"
            style={{ background: bgSurface, borderColor: borderCol }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Lock size={18} className="text-[#FF6B00]" />
                <h2 id="seal-vault-title" className="text-[18px] font-semibold">
                  Seal Local Workspace Vault
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setVaultModalOpen(false)}
                className="p-1.5 rounded-lg cursor-pointer"
                style={{ color: textMuted }}
                aria-label="Close vault modal"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-[14px] leading-relaxed" style={{ color: textMuted }}>
              This encrypts your preview notes in browser storage with real{" "}
              <span className="font-mono text-[#FF8533]">AES-256-GCM</span> via Web Crypto. You will need the same
              passphrase to unlock them.
            </p>
            <form onSubmit={handleSealVault} className="flex flex-col gap-3">
              <input
                type="password"
                value={vaultPassphrase}
                onChange={(e) => setVaultPassphrase(e.target.value)}
                placeholder="Choose a passphrase (min 4 chars)"
                aria-label="Choose a vault passphrase"
                autoFocus
                className="h-11 px-3.5 rounded-xl border text-[15px] outline-none"
                style={{ background: bgElevated, borderColor: borderCol, color: textMain }}
              />
              {vaultError && <p role="alert" className="text-[13px] text-[#EF4444]">{vaultError}</p>}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setVaultModalOpen(false)}
                  className="h-10 px-4 rounded-xl border text-[13.5px] cursor-pointer"
                  style={{ borderColor: borderCol, color: textMuted }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={vaultBusy}
                  className="h-10 px-4 rounded-xl font-semibold text-white text-[13.5px] cursor-pointer"
                  style={{ background: "#FF6B00", color: "#17120E" }}
                >
                  {vaultBusy ? "Encrypting..." : "Encrypt & Lock"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WORKSPACE INFO / ONBOARDING DRAWER */}
      {infoOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="workspace-info-title"
        >
          <div
            className="w-full max-w-[480px] rounded-[24px] border p-6 flex flex-col gap-5"
            style={{ background: bgSurface, borderColor: borderCol }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck size={18} className="text-[#FF6B00]" />
                <h2 id="workspace-info-title" className="text-[18px] font-semibold">
                  About the Local Web Preview
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                className="p-1.5 rounded-lg cursor-pointer"
                style={{ color: textMuted }}
                aria-label="Close workspace info"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-col gap-3 text-[14px] leading-relaxed" style={{ color: textMuted }}>
              <p>
                This workspace runs 100% locally inside your browser using <span className="font-mono">localStorage</span>{" "}
                and the browser&apos;s Web Crypto API. No note text is sent to any server.
              </p>
              <p>
                Cross-device Google Drive sync (<span className="font-mono">My-Atomic-Notes/*.atomic</span>), Hive CE
                offline storage, biometric lock, and Argon2id 6-word vault recovery ship today in the Android app (v
                {RELEASE.version}). Full Drive sync in the browser is on the roadmap.
              </p>
            </div>

            <div
              className="rounded-xl p-3.5 border flex flex-col gap-1.5 font-mono text-[12px]"
              style={{ background: bgElevated, borderColor: borderCol, color: textMuted }}
            >
              <div className="flex justify-between">
                <span>Quick search</span>
                <span style={{ color: textMain }}>Ctrl / Cmd + K</span>
              </div>
              <div className="flex justify-between">
                <span>New note</span>
                <span style={{ color: textMain }}>Alt + N</span>
              </div>
              <div className="flex justify-between">
                <span>Close modal</span>
                <span style={{ color: textMain }}>Esc</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <Link
                href="/support"
                className="text-[13.5px] font-medium underline underline-offset-4"
                style={{ color: textMain }}
              >
                Install &amp; verify guide
              </Link>
              <a
                href={APK_URL}
                className="inline-flex items-center gap-2 h-10 px-4 rounded-xl text-[13.5px] font-semibold text-white"
                style={{ background: "#FF6B00", color: "#17120E" }}
              >
                <Download size={15} />
                Download Android v{RELEASE.version}
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
