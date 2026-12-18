"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BatteryCharging,
  Check,
  CheckSquare,
  Cloud,
  Coins,
  FileEdit,
  Fingerprint,
  Home,
  KeyRound,
  Lock,
  Moon,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
  WifiOff,
  Zap,
} from "lucide-react";
import {
  INITIAL_ENERGY_STATE,
  INITIAL_SHOWCASE_NOTES,
  SHOWCASE_MASCOTS,
  applyEnergyAction,
  filterShowcaseNotes,
  getChecklistProgress,
  getVaultPartySummaries,
  resolvePhonePalette,
  toggleChecklistItem,
  type AppScreenId,
  type AppThemeMode,
  type EnergyDemoState,
  type ShowcaseNote,
} from "@/lib/phoneShowcaseModel";

type ScreenTab = {
  id: AppScreenId;
  code: string;
  label: string;
  summary: string;
  accent: "orange" | "blue";
  icon: typeof Home;
};

const SCREEN_TABS: ScreenTab[] = [
  {
    id: "home",
    code: "01",
    label: "Home & Checklists",
    summary: "Pure OLED cards, Signal Orange pinned tasks, and instant local search.",
    accent: "orange",
    icon: Home,
  },
  {
    id: "editor",
    code: "02",
    label: "Focused Editor",
    summary: "Distraction-free writing with inline checklists saved on every keystroke.",
    accent: "orange",
    icon: FileEdit,
  },
  {
    id: "sync",
    code: "03",
    label: "Drive Sync & Vault",
    summary: "Royal Blue Drive backup paired with optional Argon2id + AES-256-GCM sealing.",
    accent: "blue",
    icon: Cloud,
  },
  {
    id: "energy",
    code: "04",
    label: "Atomic Energy",
    summary: "Free writing offline. Sync runs on daily +20 energy or 1 coin → 40 energy.",
    accent: "orange",
    icon: Zap,
  },
  {
    id: "settings",
    code: "05",
    label: "Themes & Mascots",
    summary: "Switch OLED Dark or Crisp Paper Light and pick from bundled offline mascots.",
    accent: "blue",
    icon: Settings,
  },
];

const RECOVERY_WORDS = ["cedar", "orbit", "velvet", "quartz", "harbor", "signal"];

export function AppPhoneShowcase() {
  const [screen, setScreen] = useState<AppScreenId>("home");
  const [theme, setTheme] = useState<AppThemeMode>("dark");
  const [notes, setNotes] = useState<ShowcaseNote[]>(INITIAL_SHOWCASE_NOTES);
  const [query, setQuery] = useState("");
  const [editorText, setEditorText] = useState(
    "Keep every draft local in Hive CE first. Sync to My-Atomic-Notes on Google Drive only when you choose."
  );
  const [vaultEnabled, setVaultEnabled] = useState(true);
  const [energy, setEnergy] = useState<EnergyDemoState>(INITIAL_ENERGY_STATE);
  const [mascotId, setMascotId] = useState<string>(SHOWCASE_MASCOTS[0].id);

  const palette = useMemo(() => resolvePhonePalette(theme), [theme]);
  const filteredNotes = useMemo(() => filterShowcaseNotes(notes, query), [notes, query]);
  const groceriesNote = useMemo(() => notes.find((n) => n.id === "groceries") ?? notes[0], [notes]);
  const vaultParties = useMemo(() => getVaultPartySummaries(vaultEnabled), [vaultEnabled]);
  const activeMascot = useMemo(
    () => SHOWCASE_MASCOTS.find((m) => m.id === mascotId) ?? SHOWCASE_MASCOTS[0],
    [mascotId]
  );

  const energyPct = Math.round((energy.energy / energy.cap) * 100);
  const handleToggleItem = (noteId: string, itemId: string) => {
    setNotes((prev) => toggleChecklistItem(prev, noteId, itemId));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
      {/* Left: Editorial art direction + 5-screen selector */}
      <div className="lg:col-span-6 flex flex-col gap-7 min-w-0">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[2px] w-7 bg-[#FF6B00] inline-block" aria-hidden="true" />
            <span className="font-mono text-xs tracking-[0.18em] uppercase text-[#FF8533]">
              App UI/UX Redesign · Live Preview
            </span>
          </div>
          <h2 className="rv-display text-white">
            Notes, kept local first.
            <span className="block text-white/50">Rebuilt for pure OLED.</span>
          </h2>
          <p className="mt-5 text-[16px] leading-[1.65] text-white/65 max-w-[54ch]">
            We stripped back every screen into calm squircle surfaces on true{" "}
            <span className="font-mono text-[13px] text-white/90">#000000</span> black, anchored by{" "}
            <span className="text-[#FF8533] font-medium">Signal Orange</span> for active tasks &amp; energy and{" "}
            <span className="text-[#7B8BFF] font-medium">Royal Blue</span> for Google Drive sync. Click any screen
            below — the phone responds live.
          </p>
        </div>

        {/* Palette Swatch Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { name: "OLED Black", hex: "#000000", bg: "#000000", border: "rgba(255,255,255,0.2)" },
            { name: "Signal", hex: "#FF6B00", bg: "#FF6B00", border: "#FF6B00" },
            { name: "Royal Blue", hex: "#1F32F5", bg: "#1F32F5", border: "#4A5BFF" },
            { name: "Paper Light", hex: "#F5F5F5", bg: "#F5F5F5", border: "rgba(255,255,255,0.24)" },
          ].map((s) => (
            <div
              key={s.name}
              className="rounded-2xl px-3 py-2.5 flex items-center justify-between gap-2 border"
              style={{ background: "#111111", borderColor: "rgba(255,255,255,0.09)" }}
            >
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-white whitespace-nowrap">{s.name}</p>
                <p className="font-mono text-[11px] text-white/50">{s.hex}</p>
              </div>
              <span
                className="w-4 h-4 rounded-[5px] shrink-0 border"
                style={{ background: s.bg, borderColor: s.border }}
                aria-hidden="true"
              />
            </div>
          ))}
        </div>

        {/* 5-Screen Selector List */}
        <div role="tablist" aria-label="Redesigned app screens" className="flex flex-col gap-2">
          {SCREEN_TABS.map((tab) => {
            const IconCmp = tab.icon;
            const active = screen === tab.id;
            const accentColor = tab.accent === "blue" ? "#4A5BFF" : "#FF6B00";
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-screen-tab={tab.id}
                onClick={() => setScreen(tab.id)}
                className="group relative w-full text-left rounded-[18px] px-4 py-3.5 transition-all duration-200 border cursor-pointer"
                style={{
                  background: active ? "#161616" : "rgba(20, 20, 20, 0.45)",
                  borderColor: active ? accentColor : "rgba(255,255,255,0.08)",
                }}
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors"
                    style={{
                      background: active
                        ? tab.accent === "blue"
                          ? "rgba(31, 50, 245, 0.22)"
                          : "rgba(255, 107, 0, 0.18)"
                        : "#1E1E1E",
                      color: active ? (tab.accent === "blue" ? "#7B8BFF" : "#FF8533") : "rgba(255,255,255,0.65)",
                    }}
                  >
                    <IconCmp size={18} strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[15px] font-medium text-white">{tab.label}</span>
                      <span className="font-mono text-[11px] text-white/40">{tab.code}</span>
                    </div>
                    <p className="mt-0.5 text-[13px] leading-[1.45] text-white/58">{tab.summary}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Interactive Hardware-Grade Phone Stage */}
      <div className="lg:col-span-6 flex flex-col items-center">
        {/* Top Live Theme Switcher */}
        <div
          className="mb-5 inline-flex items-center gap-1 p-1 rounded-full border"
          style={{ background: "#121212", borderColor: "rgba(255,255,255,0.12)" }}
          role="group"
          aria-label="Preview phone theme"
        >
          <button
            type="button"
            onClick={() => setTheme("dark")}
            aria-pressed={theme === "dark"}
            data-theme-toggle="dark"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer"
            style={{
              background: theme === "dark" ? "#FF6B00" : "transparent",
              color: theme === "dark" ? "#000000" : "rgba(255,255,255,0.7)",
            }}
          >
            <Moon size={14} />
            OLED Dark
          </button>
          <button
            type="button"
            onClick={() => setTheme("light")}
            aria-pressed={theme === "light"}
            data-theme-toggle="light"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer"
            style={{
              background: theme === "light" ? "#FFFFFF" : "transparent",
              color: theme === "light" ? "#111111" : "rgba(255,255,255,0.7)",
            }}
          >
            <Sun size={14} />
            Paper Light
          </button>
        </div>

        {/* Ambient Studio Frame + Phone Chassis */}
        <div className="relative w-full max-w-[374px]">
          {/* Subtle disciplined dual-tone studio backlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-[56px] opacity-60 blur-3xl"
            style={{
              background:
                screen === "sync" || screen === "settings"
                  ? "radial-gradient(circle at 30% 20%, rgba(31,50,245,0.38), transparent 62%), radial-gradient(circle at 80% 85%, rgba(255,107,0,0.22), transparent 60%)"
                  : "radial-gradient(circle at 25% 20%, rgba(255,107,0,0.34), transparent 60%), radial-gradient(circle at 80% 85%, rgba(31,50,245,0.26), transparent 62%)",
            }}
          />

          {/* Outer Bezel */}
          <div
            className="relative rounded-[44px] p-[10px] border shadow-2xl"
            style={{
              background: "#0B0B0D",
              borderColor: "rgba(255,255,255,0.16)",
              boxShadow: "0 30px 90px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.14)",
            }}
          >
            {/* Inner Screen */}
            <div
              className="relative rounded-[35px] overflow-hidden flex flex-col h-[660px] transition-colors duration-300"
              style={{
                background: palette.canvas,
                color: palette.text,
              }}
              data-phone-theme={theme}
            >
              {/* Android Status Bar + Camera Punch */}
              <div className="flex items-center justify-between px-6 pt-3.5 pb-2 shrink-0 text-[12px] font-medium">
                <span className="font-mono tabular-nums opacity-85">9:41</span>
                <span
                  className="w-3.5 h-3.5 rounded-full"
                  style={{ background: "#000000", border: "1px solid rgba(255,255,255,0.12)" }}
                  aria-hidden="true"
                />
                <div className="flex items-center gap-2 opacity-80">
                  <WifiOff size={12} />
                  <span className="font-mono text-[11px] tabular-nums">100%</span>
                </div>
              </div>

              {/* Dynamic Screen Canvas */}
              <div className="relative flex-1 overflow-y-auto px-4 pb-4" data-native-scroll>
                <AnimatePresence mode="wait">
                  {screen === "home" && (
                    <motion.div
                      key="home"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                      className="flex flex-col gap-3 pt-1"
                    >
                      {/* Top Header */}
                      <div className="flex items-center justify-between px-1">
                        <div>
                          <p className="text-[11px] font-mono uppercase tracking-[0.12em]" style={{ color: palette.muted }}>
                            Local Vault · {notes.length} notes
                          </p>
                          <h3 className="rv-phone-h3">
                            Atomic Notes
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => setScreen("energy")}
                          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-mono font-semibold cursor-pointer"
                          style={{ background: "rgba(255,107,0,0.16)", color: palette.orangeText }}
                          aria-label="Open Atomic Energy"
                        >
                          <Zap size={12} fill="currentColor" />
                          {energy.energy}/{energy.cap}
                        </button>
                      </div>

                      {/* Search Bar */}
                      <div
                        className="flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 border"
                        style={{ background: palette.surface, borderColor: palette.border }}
                      >
                        <Search size={15} style={{ color: palette.muted }} />
                        <input
                          type="search"
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          placeholder="Search notes, tags, or items…"
                          aria-label="Search preview notes"
                          className="w-full bg-transparent text-[13px] outline-none placeholder:opacity-55"
                          style={{ color: palette.text }}
                        />
                      </div>

                      {/* Note Cards */}
                      <div className="flex flex-col gap-2.5">
                        {filteredNotes.length === 0 ? (
                          <div
                            className="rounded-[22px] p-5 text-center border"
                            style={{ background: palette.surface, borderColor: palette.border }}
                          >
                            <p className="text-[13px]" style={{ color: palette.muted }}>
                              No local notes match &ldquo;{query}&rdquo;.
                            </p>
                          </div>
                        ) : (
                          filteredNotes.map((note) => {
                            const isOrange = note.accent === "orange";
                            const progress = note.items ? getChecklistProgress(note.items) : null;
                            return (
                              <div
                                key={note.id}
                                className="rounded-[22px] p-4 border transition-transform"
                                style={{
                                  background: isOrange ? "#FF6B00" : palette.surface,
                                  color: isOrange ? "#0A0A0A" : palette.text,
                                  borderColor: isOrange ? "#FF6B00" : palette.border,
                                }}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    {note.pinned && <Pin size={13} className="shrink-0 opacity-85" />}
                                    <p className="text-[15px] font-semibold truncate">{note.title}</p>
                                  </div>
                                  <span
                                    className="font-mono text-[11px] shrink-0"
                                    style={{ color: isOrange ? "rgba(0,0,0,0.72)" : palette.muted }}
                                  >
                                    {progress ? progress.label : note.updatedAt}
                                  </span>
                                </div>

                                {note.items ? (
                                  <ul className="mt-2.5 flex flex-col gap-1.5">
                                    {note.items.map((item) => (
                                      <li key={item.id}>
                                        <button
                                          type="button"
                                          onClick={() => handleToggleItem(note.id, item.id)}
                                          className="w-full flex items-center gap-2.5 text-left text-[13px] py-0.5 cursor-pointer"
                                        >
                                          <span
                                            className="w-4 h-4 rounded-[5px] flex items-center justify-center shrink-0 border"
                                            style={{
                                              background: item.done
                                                ? isOrange
                                                  ? "#000000"
                                                  : "#FF6B00"
                                                : "transparent",
                                              borderColor: isOrange
                                                ? "rgba(0,0,0,0.45)"
                                                : item.done
                                                  ? "#FF6B00"
                                                  : palette.border,
                                              color: isOrange ? "#FF6B00" : "#000000",
                                            }}
                                          >
                                            {item.done && <Check size={11} strokeWidth={3} />}
                                          </span>
                                          <span
                                            className={item.done ? "line-through opacity-60" : ""}
                                            style={{ fontWeight: item.done ? 400 : 500 }}
                                          >
                                            {item.label}
                                          </span>
                                        </button>
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <p
                                    className="mt-1.5 text-[12.5px] leading-[1.48] line-clamp-2"
                                    style={{ color: isOrange ? "rgba(0,0,0,0.8)" : palette.muted }}
                                  >
                                    {note.body}
                                  </p>
                                )}

                                <div className="mt-3 flex items-center justify-between text-[11px] font-mono">
                                  <span style={{ color: isOrange ? "rgba(0,0,0,0.7)" : palette.orangeText }}>
                                    {note.tag}
                                  </span>
                                  <span style={{ color: isOrange ? "rgba(0,0,0,0.65)" : palette.muted }}>
                                    Saved locally
                                  </span>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </motion.div>
                  )}

                  {screen === "editor" && (
                    <motion.div
                      key="editor"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                      className="flex flex-col gap-3 pt-1"
                    >
                      <div className="flex items-center justify-between px-1">
                        <span
                          className="inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-full"
                          style={{ background: palette.blueSurface, color: palette.blueText }}
                        >
                          <ShieldCheck size={12} />
                          Offline-safe · Auto-saved
                        </span>
                        <span className="font-mono text-[11px]" style={{ color: palette.muted }}>
                          Hive CE
                        </span>
                      </div>

                      <div
                        className="rounded-[24px] p-4 border flex flex-col gap-3"
                        style={{ background: palette.surface, borderColor: palette.border }}
                      >
                        <p className="text-[22px] font-light tracking-[-0.02em]" style={{ fontWeight: 300 }}>
                          Weekend checklist &amp; field notes
                        </p>
                        <textarea
                          value={editorText}
                          onChange={(e) => setEditorText(e.target.value)}
                          rows={4}
                          aria-label="Live preview note editor"
                          className="w-full resize-none bg-transparent text-[13.5px] leading-[1.6] outline-none"
                          style={{ color: palette.text }}
                        />
                        <div className="pt-2 border-t" style={{ borderColor: palette.border }}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium">
                              <CheckSquare size={14} className="text-[#FF6B00]" />
                              Inline checklist
                            </span>
                            <span className="font-mono text-[11px]" style={{ color: palette.muted }}>
                              {groceriesNote.items ? getChecklistProgress(groceriesNote.items).label : ""}
                            </span>
                          </div>
                          <ul className="flex flex-col gap-1.5">
                            {groceriesNote.items?.map((item) => (
                              <li key={item.id}>
                                <button
                                  type="button"
                                  onClick={() => handleToggleItem(groceriesNote.id, item.id)}
                                  className="w-full flex items-center gap-2.5 text-left text-[13px] py-1 px-2 rounded-xl transition-colors cursor-pointer"
                                  style={{ background: palette.inset }}
                                >
                                  <span
                                    className="w-4 h-4 rounded-[5px] flex items-center justify-center shrink-0"
                                    style={{
                                      background: item.done ? "#FF6B00" : "transparent",
                                      border: item.done ? "1px solid #FF6B00" : `1px solid ${palette.border}`,
                                      color: "#000000",
                                    }}
                                  >
                                    {item.done && <Check size={11} strokeWidth={3} />}
                                  </span>
                                  <span className={item.done ? "line-through opacity-55" : ""}>{item.label}</span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div
                        className="rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-[12px] border"
                        style={{ background: palette.inset, borderColor: palette.border }}
                      >
                        <span style={{ color: palette.muted }}>0 trackers · 0 AI calls</span>
                        <span className="font-mono" style={{ color: palette.orangeText }}>
                          {editorText.trim().split(/\s+/).filter(Boolean).length} words
                        </span>
                      </div>
                    </motion.div>
                  )}

                  {screen === "sync" && (
                    <motion.div
                      key="sync"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                      className="flex flex-col gap-3 pt-1"
                    >
                      {/* Royal Blue Drive Hero Card */}
                      <div
                        className="rounded-[24px] p-4 text-white"
                        style={{ background: "#1F32F5" }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-2 text-[12px] font-mono uppercase tracking-[0.08em] text-white/85">
                            <Cloud size={15} />
                            My-Atomic-Notes
                          </span>
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-black/25">
                            drive.file
                          </span>
                        </div>
                        <p className="mt-2.5 text-[22px] font-light leading-[1.15]" style={{ fontWeight: 300 }}>
                          Your notes, your Drive.
                        </p>
                        <p className="mt-1.5 text-[12.5px] text-white/80 leading-[1.45]">
                          Each note lands as an individual <span className="font-mono">.atomic</span> file in your own
                          Google Drive folder.
                        </p>
                      </div>

                      {/* Interactive Vault Switch */}
                      <div
                        className="rounded-[22px] p-4 border"
                        style={{ background: palette.surface, borderColor: palette.border }}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-8 h-8 rounded-xl flex items-center justify-center"
                              style={{
                                background: vaultEnabled ? "rgba(255,107,0,0.18)" : palette.inset,
                                color: vaultEnabled ? "#FF6B00" : palette.muted,
                              }}
                            >
                              <Lock size={16} />
                            </span>
                            <div>
                              <p className="text-[14px] font-semibold">End-to-End Vault</p>
                              <p className="text-[11.5px]" style={{ color: palette.muted }}>
                                Argon2id + AES-256-GCM on device
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={vaultEnabled}
                            aria-label="Toggle E2E vault in preview"
                            onClick={() => setVaultEnabled((v) => !v)}
                            className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0"
                            style={{ background: vaultEnabled ? "#FF6B00" : palette.inset }}
                          >
                            <span
                              className="block w-5 h-5 rounded-full bg-white transition-transform"
                              style={{ transform: vaultEnabled ? "translateX(20px)" : "translateX(0px)" }}
                            />
                          </button>
                        </div>

                        {/* 6-word phrase visual */}
                        {vaultEnabled && (
                          <div className="mt-3.5 pt-3 border-t" style={{ borderColor: palette.border }}>
                            <p className="text-[11px] font-mono uppercase tracking-[0.08em] mb-2 flex items-center gap-1.5" style={{ color: palette.orangeText }}>
                              <KeyRound size={12} />
                              6-word device recovery key
                            </p>
                            <div className="grid grid-cols-3 gap-1.5">
                              {RECOVERY_WORDS.map((word, idx) => (
                                <span
                                  key={word}
                                  className="rounded-xl px-2 py-1.5 font-mono text-[11px] flex items-center justify-between"
                                  style={{ background: palette.inset }}
                                >
                                  <span style={{ color: palette.muted }}>{idx + 1}.</span>
                                  <span>{word}</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* 4-Party Visibility Matrix */}
                      <div
                        className="rounded-[22px] p-3.5 border flex flex-col gap-2"
                        style={{ background: palette.surface, borderColor: palette.border }}
                      >
                        <p className="text-[11px] font-mono uppercase tracking-[0.1em]" style={{ color: palette.muted }}>
                          Who can read synced data
                        </p>
                        {vaultParties.map((row) => (
                          <div
                            key={row.party}
                            className="flex items-center justify-between gap-2 text-[12px] py-1.5 border-t"
                            style={{ borderColor: palette.border }}
                          >
                            <div>
                              <p className="font-medium">{row.party}</p>
                              <p className="text-[11px]" style={{ color: palette.muted }}>
                                {row.detail}
                              </p>
                            </div>
                            <span
                              className="font-mono text-[10.5px] px-2 py-0.5 rounded-md shrink-0"
                              style={{
                                background:
                                  row.tone === "cipher"
                                    ? "rgba(255,107,0,0.18)"
                                    : row.tone === "safe"
                                      ? palette.blueSurface
                                      : palette.inset,
                                color:
                                  row.tone === "cipher"
                                    ? palette.orangeText
                                    : row.tone === "safe"
                                      ? palette.blueText
                                      : palette.muted,
                              }}
                            >
                              {row.badge}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {screen === "energy" && (
                    <motion.div
                      key="energy"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                      className="flex flex-col gap-3 pt-1"
                    >
                      <div
                        className="rounded-[24px] p-4 border"
                        style={{ background: palette.surface, borderColor: palette.border }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium" style={{ color: palette.orangeText }}>
                            <BatteryCharging size={15} />
                            Atomic Energy
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-[12px]" style={{ color: palette.muted }}>
                            <Coins size={13} />
                            {energy.coins} coins
                          </span>
                        </div>
                        <div className="mt-2 flex items-baseline justify-between">
                          <p className="font-mono text-[42px] font-light leading-none tabular-nums" data-energy-value={energy.energy}>
                            {energy.energy}
                            <span className="text-[15px] ml-1" style={{ color: palette.muted }}>
                              / {energy.cap}
                            </span>
                          </p>
                          <span className="font-mono text-[11px]" style={{ color: palette.muted }}>
                            {energy.pendingSyncs} waiting
                          </span>
                        </div>
                        {/* Progress Bar */}
                        <div
                          className="mt-3.5 h-2.5 rounded-full overflow-hidden"
                          style={{ background: palette.inset }}
                        >
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${energyPct}%`,
                              background: energy.energy < 15 ? "#FF3B30" : "#FF6B00",
                            }}
                          />
                        </div>
                        <p
                          className="mt-2.5 text-[12px] leading-[1.45]"
                          style={{
                            color:
                              energy.lastTone === "warn"
                                ? "#FF5252"
                                : energy.lastTone === "good"
                                  ? palette.orangeText
                                  : palette.muted,
                          }}
                        >
                          {energy.lastMessage}
                        </p>
                      </div>

                      {/* Interactive Energy Controls */}
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setEnergy((s) => applyEnergyAction(s, "standard"))}
                          className="rounded-2xl p-3 text-left border transition-colors cursor-pointer"
                          style={{ background: palette.surface, borderColor: palette.border }}
                        >
                          <span className="font-mono text-[11px]" style={{ color: palette.blueText }}>
                            -5 energy
                          </span>
                          <p className="mt-0.5 text-[13px] font-semibold">Auto sync</p>
                          <p className="text-[11px]" style={{ color: palette.muted }}>
                            Once per hour
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEnergy((s) => applyEnergyAction(s, "instant"))}
                          className="rounded-2xl p-3 text-left border transition-colors cursor-pointer"
                          style={{ background: "#FF6B00", borderColor: "#FF6B00", color: "#000000" }}
                        >
                          <span className="font-mono text-[11px] opacity-80">-10 energy</span>
                          <p className="mt-0.5 text-[13px] font-semibold">Instant sync</p>
                          <p className="text-[11px] opacity-75">Push queue now</p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEnergy((s) => applyEnergyAction(s, "convert_coin"))}
                          className="rounded-2xl p-3 text-left border transition-colors cursor-pointer"
                          style={{ background: palette.surface, borderColor: palette.border }}
                        >
                          <span className="font-mono text-[11px]" style={{ color: palette.orangeText }}>
                            1 coin → +40
                          </span>
                          <p className="mt-0.5 text-[13px] font-semibold">Convert coin</p>
                          <p className="text-[11px]" style={{ color: palette.muted }}>
                            Instant boost
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEnergy((s) => applyEnergyAction(s, "next_day"))}
                          className="rounded-2xl p-3 text-left border transition-colors cursor-pointer"
                          style={{ background: palette.surface, borderColor: palette.border }}
                        >
                          <span className="font-mono text-[11px]" style={{ color: palette.muted }}>
                            +20 / 24h
                          </span>
                          <p className="mt-0.5 text-[13px] font-semibold">Next day</p>
                          <p className="text-[11px]" style={{ color: palette.muted }}>
                            Daily free refill
                          </p>
                        </button>
                      </div>

                      <div
                        className="rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-[12px] border"
                        style={{ background: palette.inset, borderColor: palette.border }}
                      >
                        <span style={{ color: palette.muted }}>Writing &amp; reading offline</span>
                        <span className="font-mono font-semibold text-[#FF6B00]">ALWAYS FREE</span>
                      </div>
                    </motion.div>
                  )}

                  {screen === "settings" && (
                    <motion.div
                      key="settings"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                      className="flex flex-col gap-3 pt-1"
                    >
                      <h3 className="rv-phone-h3 px-1">
                        Settings
                      </h3>

                      {/* 3 Quick-Stat Tiles from redesigned Settings PDF */}
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setScreen("energy")}
                          className="rounded-[20px] p-3 text-left cursor-pointer"
                          style={{ background: "#FF6B00", color: "#000000" }}
                        >
                          <Zap size={14} fill="currentColor" />
                          <p className="mt-2 font-mono text-[13px] font-bold tabular-nums">
                            {energy.energy}/{energy.cap}
                          </p>
                          <p className="text-[10.5px] opacity-80">Energy</p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setScreen("sync")}
                          className="rounded-[20px] p-3 text-left border cursor-pointer"
                          style={{ background: palette.surface, borderColor: palette.border }}
                        >
                          <RefreshCw size={14} style={{ color: palette.blueText }} />
                          <p className="mt-2 text-[12.5px] font-semibold">On · {energy.pendingSyncs}</p>
                          <p className="text-[10.5px]" style={{ color: palette.muted }}>
                            Cloud sync
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setScreen("sync")}
                          className="rounded-[20px] p-3 text-left border cursor-pointer"
                          style={{ background: palette.surface, borderColor: palette.border }}
                        >
                          <Shield size={14} style={{ color: vaultEnabled ? "#FF6B00" : palette.muted }} />
                          <p className="mt-2 text-[12.5px] font-semibold">{vaultEnabled ? "Vault on" : "Vault off"}</p>
                          <p className="text-[10.5px]" style={{ color: palette.muted }}>
                            Encryption
                          </p>
                        </button>
                      </div>

                      {/* Theme Segmented Control inside Settings */}
                      <div
                        className="rounded-[22px] p-3.5 border"
                        style={{ background: palette.surface, borderColor: palette.border }}
                      >
                        <p className="text-[12px] font-medium mb-2.5">Appearance</p>
                        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl" style={{ background: palette.inset }}>
                          {(["dark", "light"] as const).map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setTheme(m)}
                              className="py-1.5 rounded-lg text-[12px] font-medium transition-colors cursor-pointer"
                              style={{
                                background: theme === m ? palette.surface : "transparent",
                                color: theme === m ? palette.text : palette.muted,
                              }}
                            >
                              {m === "dark" ? "OLED Dark" : "Paper Light"}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Offline Mascot Picker */}
                      <div
                        className="rounded-[22px] p-3.5 border"
                        style={{ background: palette.surface, borderColor: palette.border }}
                      >
                        <div className="flex items-center justify-between mb-2.5">
                          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium">
                            <Sparkles size={13} className="text-[#FF6B00]" />
                            Offline Mascot
                          </span>
                          <span className="font-mono text-[11px]" style={{ color: palette.muted }}>
                            {activeMascot.name}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {SHOWCASE_MASCOTS.map((m) => {
                            const selected = m.id === mascotId;
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => setMascotId(m.id)}
                                className="rounded-2xl p-2 flex flex-col items-center gap-1.5 border transition-all cursor-pointer"
                                style={{
                                  background: palette.inset,
                                  borderColor: selected ? "#FF6B00" : "transparent",
                                }}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={m.asset}
                                  alt={m.name}
                                  width={48}
                                  height={48}
                                  className="w-11 h-11 object-contain"
                                />
                                <span className="text-[11px] font-medium">{m.name}</span>
                              </button>
                            );
                          })}
                        </div>
                        <p className="mt-2.5 text-[11.5px] leading-[1.4]" style={{ color: palette.muted }}>
                          {activeMascot.tagline}
                        </p>
                      </div>

                      {/* Security row */}
                      <div
                        className="rounded-2xl px-3.5 py-2.5 flex items-center justify-between border text-[12px]"
                        style={{ background: palette.surface, borderColor: palette.border }}
                      >
                        <span className="inline-flex items-center gap-2 font-medium">
                          <Fingerprint size={14} className="text-[#FF6B00]" />
                          Biometric lock &amp; FLAG_SECURE
                        </span>
                        <span className="font-mono text-[11px]" style={{ color: palette.orangeText }}>
                          ACTIVE
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom App Bar inside Phone */}
              <div
                className="shrink-0 px-4 py-2.5 border-t flex items-center justify-between"
                style={{ background: palette.surface, borderColor: palette.border }}
              >
                {[
                  { id: "home" as AppScreenId, icon: Home, label: "Notes" },
                  { id: "editor" as AppScreenId, icon: Plus, label: "New" },
                  { id: "sync" as AppScreenId, icon: Cloud, label: "Drive" },
                  { id: "energy" as AppScreenId, icon: Zap, label: "Energy" },
                  { id: "settings" as AppScreenId, icon: Settings, label: "Settings" },
                ].map((nav) => {
                  const NavIcon = nav.icon;
                  const active = screen === nav.id;
                  const isFab = nav.id === "editor";
                  return (
                    <button
                      key={nav.id}
                      type="button"
                      onClick={() => setScreen(nav.id)}
                      aria-label={`Preview ${nav.label}`}
                      className="flex flex-col items-center justify-center gap-0.5 min-w-[44px] py-1 cursor-pointer transition-opacity"
                      style={{
                        color: isFab
                          ? "#000000"
                          : active
                            ? nav.id === "sync"
                              ? palette.blueText
                              : "#FF6B00"
                            : palette.muted,
                      }}
                    >
                      {isFab ? (
                        <span className="w-9 h-9 rounded-2xl bg-[#FF6B00] text-black flex items-center justify-center shadow-md">
                          <NavIcon size={18} strokeWidth={2.4} />
                        </span>
                      ) : (
                        <>
                          <NavIcon size={17} strokeWidth={active ? 2.2 : 1.7} />
                          <span className="text-[10px] font-medium">{nav.label}</span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
