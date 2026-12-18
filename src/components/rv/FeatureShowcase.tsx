"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Ban,
  CheckSquare,
  Cloud,
  Coins,
  Copy,
  EyeOff,
  FileEdit,
  Fingerprint,
  HardDrive,
  KeyRound,
  Lock,
  Plane,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Zap,
} from "lucide-react";
import { FeatureVideo } from "./FeatureVideo";

export type FeatureKey = "offline" | "sync" | "privacy" | "energy";

type CapabilityItem = {
  icon: typeof FileEdit;
  label: string;
};

type FeatureChapter = {
  key: FeatureKey;
  code: string;
  label: string;
  eyebrow: string;
  metric: string;
  title: string;
  body: string;
  noteLabel: string;
  note: string;
  videoAlt: string;
  accent: "orange" | "blue";
  capabilities: CapabilityItem[];
};

const CHAPTERS: FeatureChapter[] = [
  {
    key: "offline",
    code: "01",
    label: "Offline-first",
    eyebrow: "LOCAL STORAGE · HIVE CE",
    metric: "0.5–0.9s cold start",
    title: "Lost signal? Your note didn’t notice.",
    body: "Subway tunnel, flight, basement office: Atomic Notes writes directly to your phone first. Network only matters when you decide to sync. Deleted something by accident? The Recycle Bin holds it locally until you empty it.",
    noteLabel: "Measured on a real phone",
    note: "Cold-starts in 0.5 to 0.9 seconds after a force stop, signal or no signal.",
    videoAlt:
      "Video: airplane mode turns on, a note is typed and saved on the device, and the app cold-starts in under a second",
    accent: "orange",
    capabilities: [
      { icon: FileEdit, label: "Saves every keystroke" },
      { icon: CheckSquare, label: "Inline checklists" },
      { icon: Trash2, label: "Local Recycle Bin" },
      { icon: Plane, label: "Zero-signal ready" },
    ],
  },
  {
    key: "sync",
    code: "02",
    label: "Drive sync",
    eyebrow: "USER-OWNED CLOUD · DRIVE.FILE",
    metric: "1 .atomic file / note",
    title: "Your Drive gets the notes. Our server gets the timestamps.",
    body: "Google Drive sync copies each note into a My-Atomic-Notes folder inside your own Google Drive using the narrow drive.file scope. Turn on the vault and Drive receives ciphertext and nothing else.",
    noteLabel: "What our server keeps",
    note: "Note IDs, sync flags, and timestamps. Never your titles, body text, or vault key.",
    videoAlt:
      "Video: three notes become .atomic files in the My-Atomic-Notes Drive folder while the server keeps only IDs, flags and timestamps",
    accent: "blue",
    capabilities: [
      { icon: HardDrive, label: "Your own Drive folder" },
      { icon: KeyRound, label: "Narrow drive.file scope" },
      { icon: Copy, label: "Safe conflict copies" },
      { icon: RefreshCw, label: "Self-retrying queue" },
    ],
  },
  {
    key: "privacy",
    code: "03",
    label: "E2E Vault",
    eyebrow: "ZERO-KNOWLEDGE · ARGON2ID + AES-256-GCM",
    metric: "6-word device key",
    title: "The key never leaves your phone.",
    body: "Enable the optional end-to-end encrypted vault and every note is sealed on-device before upload. Write down six words, Argon2id derives your vault key locally, and AES-256-GCM authenticates every byte.",
    noteLabel: "The honest trade-off",
    note: "Lose those six words and nobody can decrypt your vault on a new phone — including us.",
    videoAlt:
      "Video: six recovery words become an Argon2id key, a note is sealed with AES-256-GCM, and only ciphertext reaches Drive and the server",
    accent: "orange",
    capabilities: [
      { icon: Lock, label: "Argon2id key derivation" },
      { icon: ShieldCheck, label: "AES-256-GCM sealing" },
      { icon: Fingerprint, label: "Biometric app lock" },
      { icon: EyeOff, label: "FLAG_SECURE screen block" },
    ],
  },
  {
    key: "energy",
    code: "04",
    label: "Atomic Energy",
    eyebrow: "HONEST MODEL · NO ADS OR TRACKERS",
    metric: "+20 free / 24h",
    title: "Writing is free. Sync runs on energy.",
    body: "Local notes and receive-only syncs are always free. Uploads draw from a daily balance that refills by +20 every 24 hours up to 120 (5 per automatic batch, 10 for instant). Atomic Coins lift capacity from 30 up to 100 notes.",
    noteLabel: "Clear exchange rate",
    note: "1 Atomic Coin converts into 40 sync energy — funded by users, never by selling data.",
    videoAlt:
      "Video: Atomic Energy gains 20 a day, a standard sync costs 5, an instant one 10, and an empty sync is free",
    accent: "orange",
    capabilities: [
      { icon: Ban, label: "Zero ads or trackers" },
      { icon: Zap, label: "+20 daily refill (120 cap)" },
      { icon: Cloud, label: "30 notes free forever" },
      { icon: Coins, label: "Optional Atomic Coins" },
    ],
  },
];

export function FeatureShowcase() {
  const [activeKey, setActiveKey] = useState<FeatureKey>("offline");
  const current = CHAPTERS.find((c) => c.key === activeKey) ?? CHAPTERS[0];
  const isBlue = current.accent === "blue";

  return (
    <div className="flex flex-col gap-10">
      {/* Header + Chapter Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[2px] w-7 bg-[#FF6B00] inline-block" aria-hidden="true" />
            <span className="font-mono text-xs tracking-[0.18em] uppercase text-white/60">
              What Atomic Notes Does
            </span>
          </div>
          <h2 id="features-title" className="rv-display text-white max-w-[16ch]">
            Four pillars. Zero dark patterns.
          </h2>
        </div>

        {/* Tactile Segmented Chapter Selector */}
        <div
          role="tablist"
          aria-label="Core capabilities"
          className="grid grid-cols-2 sm:flex sm:flex-wrap lg:flex-nowrap gap-1.5 p-1.5 rounded-[20px] border self-start lg:self-end shrink-0"
          style={{ background: "#0F0F0F", borderColor: "rgba(255,255,255,0.09)" }}
        >
          {CHAPTERS.map((ch) => {
            const selected = ch.key === activeKey;
            const accentHex = ch.accent === "blue" ? "#1F32F5" : "#FF6B00";
            return (
              <button
                key={ch.key}
                type="button"
                role="tab"
                aria-selected={selected}
                data-feature-tab={ch.key}
                onClick={() => setActiveKey(ch.key)}
                className="relative px-3.5 py-2.5 rounded-[14px] text-[13.5px] font-medium transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap"
                style={{
                  background: selected ? accentHex : "transparent",
                  color: selected ? (ch.accent === "blue" ? "#FFFFFF" : "#000000") : "rgba(255,255,255,0.68)",
                }}
              >
                <span className="font-mono text-[11px] opacity-75">{ch.code}</span>
                <span>{ch.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Asymmetric Feature Stage */}
      <AnimatePresence mode="wait">
        <motion.article
          key={current.key}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.24 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch"
        >
          {/* Left: Square Real Video Showcase */}
          <div
            className="lg:col-span-5 rounded-[28px] p-4 sm:p-5 border flex flex-col justify-between gap-4"
            style={{ background: "#111111", borderColor: "rgba(255,255,255,0.09)" }}
          >
            <div className="flex items-center justify-between px-1">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em]" style={{ color: isBlue ? "#7B8BFF" : "#FF8533" }}>
                {current.eyebrow}
              </span>
              <span className="font-mono text-[11px] text-white/55 tabular-nums">{current.metric}</span>
            </div>

            <div className="relative aspect-square w-full rounded-[20px] overflow-hidden bg-black border border-white/10">
              <FeatureVideo
                src={`/revamp/videos/what-${current.key}.mp4?v=2`}
                poster={`/revamp/videos/what-${current.key}.webp?v=2`}
                label={current.videoAlt}
              />
            </div>
          </div>

          {/* Right: Editorial Architecture Breakdown */}
          <div
            className="lg:col-span-7 rounded-[28px] p-6 sm:p-9 border flex flex-col justify-between gap-7"
            style={{ background: "#141414", borderColor: "rgba(255,255,255,0.09)" }}
          >
            <div>
              <span
                className="inline-block font-mono text-[12px] tracking-[0.12em] uppercase"
                style={{ color: isBlue ? "#7B8BFF" : "#FF8533" }}
              >
                Chapter {current.code} · {current.label}
              </span>
              <h3 className="rv-feat-h3 mt-3 text-white">
                {current.title}
              </h3>
              <p className="mt-4 text-[16px] leading-[1.68] text-white/70 max-w-[58ch]">{current.body}</p>
            </div>

            {/* Measured / Honest Callout */}
            <div
              className="rounded-2xl p-5 border-l-2"
              style={{
                background: isBlue ? "rgba(31, 50, 245, 0.1)" : "rgba(255, 107, 0, 0.08)",
                borderLeftColor: isBlue ? "#4A5BFF" : "#FF6B00",
              }}
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/55">{current.noteLabel}</p>
              <p className="mt-1.5 text-[15px] leading-[1.5] text-white/95 font-medium">{current.note}</p>
            </div>

            {/* 2x2 Capability Grid */}
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {current.capabilities.map((cap) => {
                const CapIcon = cap.icon;
                return (
                  <li
                    key={cap.label}
                    className="rounded-2xl px-4 py-3.5 border flex items-center gap-3 text-[14px] text-white/88"
                    style={{ background: "#1A1A1A", borderColor: "rgba(255,255,255,0.07)" }}
                  >
                    <span
                      className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        background: isBlue ? "rgba(31, 50, 245, 0.2)" : "rgba(255, 107, 0, 0.16)",
                        color: isBlue ? "#7B8BFF" : "#FF8533",
                      }}
                    >
                      <CapIcon size={16} strokeWidth={1.8} />
                    </span>
                    <span className="font-medium">{cap.label}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </motion.article>
      </AnimatePresence>
    </div>
  );
}
