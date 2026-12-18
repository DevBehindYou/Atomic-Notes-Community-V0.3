"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  CloudUpload,
  Database,
  Fingerprint,
  ListChecks,
  Lock,
  Zap,
} from "lucide-react";

type DomainId = "offline" | "sync" | "vault" | "editor" | "security" | "energy";

interface CapabilityDomain {
  id: DomainId;
  label: string;
  eyebrow: string;
  headline: string;
  summary: string;
  accent: "orange" | "blue";
  video: { src: string; poster: string; alt: string };
  specs: { k: string; v: string }[];
  highlights: string[];
  icon: typeof Database;
}

const DOMAINS: CapabilityDomain[] = [
  {
    id: "offline",
    label: "Offline Engine",
    eyebrow: "01 · Local-First Storage",
    headline: "Your phone is the source of truth, not a cache.",
    summary:
      "Every note, checklist, and embedded photo writes directly into Hive CE on your device the instant you tap Done. Airplane mode, subway tunnels, or zero signal never interrupt a thought.",
    accent: "orange",
    video: {
      src: "/revamp/videos/what-offline.mp4?v=2",
      poster: "/revamp/videos/what-offline.webp?v=2",
      alt: "Demo of Atomic Notes creating and saving notes offline in Hive CE",
    },
    specs: [
      { k: "Local DB", v: "Hive CE on device" },
      { k: "Cold start", v: "0.5 to 0.9 s" },
      { k: "Network needed", v: "None to write or search" },
    ],
    highlights: [
      "Full-text search, pins, filters, and Recycle Bin work completely offline",
      "Crash-safe writes persist immediately without waiting on cloud confirmation",
      "Upgrade-in-place APKs preserve all existing local notes automatically",
    ],
    icon: Database,
  },
  {
    id: "sync",
    label: "Drive Sync",
    eyebrow: "02 · User-Owned Cloud",
    headline: "Synced to a folder inside your own Google Drive.",
    summary:
      "Atomic Notes never stores your note text in a proprietary database. Each note syncs as an individual .atomic file into a My-Atomic-Notes folder you own, under Google's narrow drive.file scope.",
    accent: "blue",
    video: {
      src: "/revamp/videos/what-sync.mp4?v=2",
      poster: "/revamp/videos/what-sync.webp?v=2",
      alt: "Demo of Atomic Notes syncing notes as .atomic files to My-Atomic-Notes in Google Drive",
    },
    specs: [
      { k: "Drive scope", v: "drive.file only" },
      { k: "9-note push", v: "3.2 s measured" },
      { k: "22-note push", v: "6.8 s measured" },
    ],
    highlights: [
      "Server stores only note IDs, flags, and timestamps — never titles or body text",
      "Replay-safe sync creates conflict copies instead of silently overwriting edits",
      "Revoke access or inspect your My-Atomic-Notes folder in Google Drive anytime",
    ],
    icon: CloudUpload,
  },
  {
    id: "vault",
    label: "Zero-Knowledge Vault",
    eyebrow: "03 · End-to-End Encryption",
    headline: "Seal every word before it leaves your phone.",
    summary:
      "Enable the optional vault to derive a 256-bit key locally from a 6-word recovery phrase via Argon2id. Every note title and body is encrypted with AES-256-GCM on-device before syncing.",
    accent: "orange",
    video: {
      src: "/revamp/videos/what-privacy.mp4?v=2",
      poster: "/revamp/videos/what-privacy.webp?v=2",
      alt: "Demo of Atomic Notes end-to-end encrypted vault sealing notes with AES-256-GCM",
    },
    specs: [
      { k: "Key derivation", v: "Argon2id (on-device)" },
      { k: "Cipher", v: "AES-256-GCM" },
      { k: "Recovery key", v: "6-word phrase (never uploaded)" },
    ],
    highlights: [
      "Neither the sync server nor Google Drive can read vault note titles or text",
      "You hold the only copy of the 6-word recovery phrase — write it down safely",
      "Hardware-backed Android Keystore protects active unlock state on your phone",
    ],
    icon: Lock,
  },
  {
    id: "editor",
    label: "Editor & Media",
    eyebrow: "04 · Focused Capture",
    headline: "Prose, checklists, and photos — without toolbar clutter.",
    summary:
      "Designed for fast daily capture on Android with crisp Figtree typography, inline checklists, up to 3 gallery photos per note, pinned items, list/grid views, and a forgiving Recycle Bin.",
    accent: "blue",
    video: {
      src: "/revamp/videos/reel-checklist.mp4?v=2",
      poster: "/revamp/videos/reel-checklist.webp?v=2",
      alt: "Demo of Atomic Notes checklists and fast inline editing",
    },
    specs: [
      { k: "Attachments", v: "Up to 3 gallery photos / note" },
      { k: "Organization", v: "Search, filters, pins, Recycle Bin" },
      { k: "AI bloat", v: "Zero — intentionally omitted" },
    ],
    highlights: [
      "Combine freeform paragraphs and interactive checklist items in the same note",
      "Drop photos directly between paragraphs for receipts, prescriptions, or sketches",
      "Soft-deleted notes land in Recycle Bin before permanent removal",
    ],
    icon: ListChecks,
  },
  {
    id: "security",
    label: "Device Security",
    eyebrow: "05 · Local Hardening",
    headline: "Biometric lock, screenshot blocking, and zero trackers.",
    summary:
      "Lock the app behind your fingerprint or face, block Android screenshots and recent-app previews with FLAG_SECURE, add two-step codes, and rest easy knowing zero ad or crash SDKs are bundled.",
    accent: "orange",
    video: {
      src: "/revamp/videos/reel-privacy.mp4?v=2",
      poster: "/revamp/videos/reel-privacy.webp?v=2",
      alt: "Demo of Atomic Notes biometric lock and screenshot protection",
    },
    specs: [
      { k: "Screen shield", v: "Android FLAG_SECURE" },
      { k: "Telemetry SDKs", v: "0 analytics / 0 crash / 0 ads" },
      { k: "Verification", v: "Signed APK + public source" },
    ],
    highlights: [
      "Toggle biometric app lock and screenshot blocking side by side in Security",
      "Two-step verification codes protect sensitive account actions",
      "Source-available repository lets anyone audit network calls and permissions",
    ],
    icon: Fingerprint,
  },
  {
    id: "energy",
    label: "Atomic Energy",
    eyebrow: "06 · Honest Economics",
    headline: "No ads. No subscriptions. Transparent sync metering.",
    summary:
      "Every account holds 30 notes free forever and receives +20 free Atomic Energy every 24 hours (capped at 120). Standard sync costs 5 energy per batch, instant sync costs 10, and pulling changes is free.",
    accent: "blue",
    video: {
      src: "/revamp/videos/what-energy.mp4?v=2",
      poster: "/revamp/videos/what-energy.webp?v=2",
      alt: "Demo of Atomic Energy refill meter and capacity tiers",
    },
    specs: [
      { k: "Free allowance", v: "+20 energy / 24h (cap 120)" },
      { k: "Sync cost", v: "5 std · 10 instant · 0 pull" },
      { k: "1 Atomic Coin", v: "40 energy or tier upgrades" },
    ],
    highlights: [
      "Writing, editing, searching, and keeping notes on your phone never costs energy",
      "Optional Atomic Coins expand note capacity up to 100 notes (Strangelet tier)",
      "Funded by optional coins and Patreon supporters — never by selling user data",
    ],
    icon: Zap,
  },
];

export function FeaturesExplorer() {
  const [activeId, setActiveId] = useState<DomainId>("offline");
  const active = DOMAINS.find((d) => d.id === activeId) ?? DOMAINS[0];
  const accentHex = active.accent === "blue" ? "#4A5BFF" : "#FF6B00";
  const accentSoft = active.accent === "blue" ? "#7B8BFF" : "#FF8533";

  return (
    <div className="flex flex-col gap-8">
      {/* Category Selector Bar */}
      <div
        role="tablist"
        aria-label="Core capability domains"
        className="flex flex-wrap gap-2 pb-2 border-b border-white/10"
      >
        {DOMAINS.map((domain) => {
          const IconCmp = domain.icon;
          const isSelected = domain.id === activeId;
          const tabColor = domain.accent === "blue" ? "#1F32F5" : "#FF6B00";
          return (
            <button
              key={domain.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`feature-panel-${domain.id}`}
              id={`feature-tab-${domain.id}`}
              onClick={() => setActiveId(domain.id)}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[14px] font-medium transition-all cursor-pointer border whitespace-nowrap"
              style={{
                background: isSelected ? tabColor : "#111111",
                borderColor: isSelected ? tabColor : "rgba(255,255,255,0.1)",
                color: isSelected ? "#FFFFFF" : "rgba(255,255,255,0.7)",
              }}
            >
              <IconCmp size={15} strokeWidth={1.9} aria-hidden="true" />
              <span>{domain.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Capability Split Panel */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          id={`feature-panel-${active.id}`}
          role="tabpanel"
          aria-labelledby={`feature-tab-${active.id}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="rounded-[28px] border overflow-hidden"
          style={{
            background: "#0D0D0F",
            borderColor: "rgba(255,255,255,0.1)",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
              gap: 0,
            }}
          >
            {/* Left: Architectural Copy & Verified Specs */}
            <div className="p-7 sm:p-10 flex flex-col justify-between gap-7">
              <div className="flex flex-col gap-4">
                <p
                  className="font-mono text-[11.5px] uppercase tracking-[0.16em]"
                  style={{ color: accentSoft }}
                >
                  {active.eyebrow}
                </p>
                <h3 className="rv-display-sm text-white">{active.headline}</h3>
                <p className="text-[15.5px] leading-[1.68] text-white/68">{active.summary}</p>
              </div>

              {/* Spec Ledger */}
              <div
                className="rounded-[18px] border divide-y divide-white/8"
                style={{ background: "#141417", borderColor: "rgba(255,255,255,0.08)" }}
              >
                {active.specs.map((spec) => (
                  <div
                    key={spec.k}
                    className="px-4 py-3 flex items-baseline justify-between gap-4 text-[13.5px]"
                  >
                    <span className="text-white/50">{spec.k}</span>
                    <span className="font-mono text-white/92 text-right tabular-nums">{spec.v}</span>
                  </div>
                ))}
              </div>

              {/* Concrete Highlights */}
              <ul className="flex flex-col gap-3">
                {active.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[14.5px] leading-[1.55] text-white/80">
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                      style={{
                        background:
                          active.accent === "blue"
                            ? "rgba(31,50,245,0.22)"
                            : "rgba(255,107,0,0.18)",
                        color: accentHex,
                      }}
                    >
                      <Check size={12} strokeWidth={2.5} aria-hidden="true" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Hyper-Frame Live Video Stage */}
            <div
              className="p-6 sm:p-10 flex items-center justify-center border-t lg:border-t-0 lg:border-l border-white/10"
              style={{
                background:
                  active.accent === "blue"
                    ? "radial-gradient(circle at 50% 40%, rgba(31,50,245,0.18), transparent 70%), #070709"
                    : "radial-gradient(circle at 50% 40%, rgba(255,107,0,0.14), transparent 70%), #070709",
              }}
            >
              <div
                className="w-full max-w-[420px] aspect-square rounded-[24px] overflow-hidden border"
                style={{ borderColor: "rgba(255,255,255,0.12)", background: "#000000" }}
              >
                <video
                  key={active.video.src}
                  src={active.video.src}
                  poster={active.video.poster}
                  autoPlay
                  loop
                  muted
                  playsInline
                  aria-label={active.video.alt}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
