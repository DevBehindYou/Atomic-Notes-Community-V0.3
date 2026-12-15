"use client";

import { useMemo, useState } from "react";
import {
  CloudUpload,
  HelpCircle,
  Lock,
  Search,
  ShieldCheck,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { CopyRow } from "@/components/rv/CopyRow";
import { RELEASE } from "@/lib/content";

type TopicId = "all" | "install" | "sync" | "vault" | "energy" | "troubleshooting";

interface SupportGuide {
  id: string;
  topic: Exclude<TopicId, "all">;
  title: string;
  summary: string;
  steps: string[];
}

interface TroubleshootingItem {
  id: string;
  topic: Exclude<TopicId, "all">;
  question: string;
  answer: string;
}

const TOPICS: { id: TopicId; label: string; icon: typeof HelpCircle }[] = [
  { id: "all", label: "All topics", icon: HelpCircle },
  { id: "install", label: "Install & Verify", icon: ShieldCheck },
  { id: "sync", label: "Offline & Sync", icon: CloudUpload },
  { id: "vault", label: "Vault & Recovery", icon: Lock },
  { id: "energy", label: "Energy & Coins", icon: Zap },
  { id: "troubleshooting", label: "Troubleshooting", icon: Wrench },
];

const GUIDES: SupportGuide[] = [
  {
    id: "guide-sideload",
    topic: "install",
    title: "Download, verify, and sideload the Android APK",
    summary:
      "Atomic Notes ships as signed APKs on GitHub Releases while the Google Play submission is prepared.",
    steps: [
      `Download the release file ending in arm64-v8a.apk (v${RELEASE.version}, requires ${RELEASE.minAndroid} or newer).`,
      "Optional but recommended: verify the signing certificate SHA-256 using apksigner before opening the file.",
      "Allow your browser or file manager to install unknown apps, then install. Upgrading over an older version preserves your local notes.",
    ],
  },
  {
    id: "guide-drive-sync",
    topic: "sync",
    title: "Connect Google Drive and understand .atomic files",
    summary:
      "Your phone holds the primary copy in Hive CE; Drive holds one .atomic file per note inside My-Atomic-Notes.",
    steps: [
      "Sign in with the Google account where you want your My-Atomic-Notes folder to live.",
      "Atomic Notes requests only the narrow drive.file scope — it can only access files it creates itself.",
      "Tap Sync to push local changes (5 energy standard, 10 instant). Pulling changes from Drive is free when nothing uploads.",
    ],
  },
  {
    id: "guide-vault-setup",
    topic: "vault",
    title: "Turn on the zero-knowledge vault safely",
    summary:
      "Argon2id derives your encryption key on-device from 6 recovery words and seals every note with AES-256-GCM.",
    steps: [
      "Open Security inside Atomic Notes and enable the End-to-End Encrypted Vault.",
      "Write down your 6-word recovery phrase on paper and store it offline — never email or message it to anyone.",
      "Enable biometric lock and screenshot protection (FLAG_SECURE) side by side in the same Security screen.",
    ],
  },
  {
    id: "guide-energy-coins",
    topic: "energy",
    title: "Manage Atomic Energy and capacity tiers",
    summary:
      "Writing and searching notes locally is always free. Energy meters cloud sync batches, and Coins unlock extra capacity.",
    steps: [
      "Every account starts with Tachyon capacity (30 notes free) and receives +20 free energy every 24 hours (cap 120).",
      "1 Atomic Coin converts into 40 energy (enough for 8 standard syncs), or unlocks Antimatter (40 notes), Monopole (50), and Strangelet (100).",
      "Early supporters on Patreon message the developer their exact Atomic Notes Google email to receive Coins manually.",
    ],
  },
];

const TROUBLESHOOTING: TroubleshootingItem[] = [
  {
    id: "tr-lost-phrase",
    topic: "vault",
    question: "What happens if I lose my 6-word recovery phrase?",
    answer:
      "Notes on a phone that is already unlocked remain readable on that device. However, nobody — including the developer — can decrypt your vault notes on a new phone without those six words, because the key is derived on-device and never uploaded. Write the phrase on paper immediately when setting up the vault.",
  },
  {
    id: "tr-play-protect",
    topic: "install",
    question: "Android shows a warning when installing a sideloaded APK — how do I know it is genuine?",
    answer:
      `Because Atomic Notes is currently distributed via GitHub Releases rather than Google Play, Android shows its standard sideload prompt. Run apksigner verify --print-certs on the APK and confirm the SHA-256 digest matches ${RELEASE.certSha256} exactly.`,
  },
  {
    id: "tr-conflict",
    topic: "sync",
    question: "Why do I see a conflict copy after editing on two devices?",
    answer:
      "Atomic Notes sync is replay-safe and never silently overwrites divergent edits. If the same note was modified independently before syncing, the app preserves both versions by creating a conflict copy so you can review and keep the version you want.",
  },
  {
    id: "tr-offline-edit",
    topic: "troubleshooting",
    question: "I have no mobile signal or Wi-Fi. Will I lose my edits?",
    answer:
      "No. Tap Done and your note, checklist, and embedded photos write directly to Hive CE on your phone. When you reconnect later, sync uploads the pending changes automatically.",
  },
  {
    id: "tr-coins-delay",
    topic: "energy",
    question: "I supported on Patreon — why haven't my Atomic Coins appeared immediately?",
    answer:
      "Coins are currently added by hand after the developer verifies the payment and matches the exact Google account email you messaged on Patreon. Refresh the Atomic Energy screen once confirmed. Never share passwords, one-time codes, or your 6-word phrase.",
  },
  {
    id: "tr-screenshots",
    topic: "troubleshooting",
    question: "Why do screenshots of Atomic Notes appear blank or blocked?",
    answer:
      "You have Screenshot Protection enabled in Security, which activates Android FLAG_SECURE to hide your notes from screenshots and the recent-apps switcher. You can toggle it off anytime inside the app's Security settings.",
  },
  {
    id: "tr-web-sync",
    topic: "sync",
    question: "Does the /app Web Workspace sync with my Android Google Drive notes?",
    answer:
      "Not yet. The /app Web Workspace on this website is a local-in-browser preview saved to your browser's localStorage so you can test the writing flow and Web Crypto AES-256-GCM vault sealing right away. Full cross-device browser Drive sync and an iOS build are on the roadmap.",
  },
];

export function SupportHub() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<TopicId>("all");

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GUIDES.filter(
      (g) =>
        (topic === "all" || g.topic === topic) &&
        (!q || `${g.title} ${g.summary} ${g.steps.join(" ")}`.toLowerCase().includes(q)),
    );
  }, [query, topic]);

  const filteredFaq = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TROUBLESHOOTING.filter(
      (item) =>
        (topic === "all" || item.topic === topic) &&
        (!q || `${item.question} ${item.answer}`.toLowerCase().includes(q)),
    );
  }, [query, topic]);

  const totalMatches = filteredGuides.length + filteredFaq.length;

  return (
    <div className="flex flex-col gap-12">
      {/* Search + Topic Filter Bar */}
      <div className="flex flex-col gap-4">
        <div
          className="rounded-[20px] border px-4 py-3 flex items-center gap-3"
          style={{ background: "#111114", borderColor: "rgba(255,255,255,0.14)" }}
        >
          <Search size={18} className="text-[#FF8533] shrink-0" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides, SHA-256 verification, Drive sync, vault recovery..."
            aria-label="Search help guides and troubleshooting"
            className="w-full bg-transparent text-[16px] text-white outline-none placeholder:text-white/40"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="p-1 text-white/55 hover:text-white cursor-pointer"
              aria-label="Clear search query"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter support topics">
            {TOPICS.map((t) => {
              const IconCmp = t.icon;
              const active = topic === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTopic(t.id)}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13.5px] font-medium border cursor-pointer transition-colors whitespace-nowrap"
                  style={{
                    background: active ? "#FF6B00" : "#111114",
                    borderColor: active ? "#FF6B00" : "rgba(255,255,255,0.1)",
                    color: active ? "#FFFFFF" : "rgba(255,255,255,0.7)",
                  }}
                >
                  <IconCmp size={14} aria-hidden="true" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
          <p className="font-mono text-[12px] text-white/45 tabular-nums" role="status">
            {totalMatches} {totalMatches === 1 ? "result" : "results"}
          </p>
        </div>
      </div>

      {totalMatches === 0 ? (
        <div
          className="rounded-[24px] p-8 border text-center flex flex-col items-center gap-4"
          style={{ background: "#111114", borderColor: "rgba(255,255,255,0.1)" }}
        >
          <p className="text-[16px] text-white/75">No guides or troubleshooting entries matched &ldquo;{query}&rdquo;.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setTopic("all");
            }}
            className="rv-pill"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          {/* Step-by-Step Guides */}
          {filteredGuides.length > 0 && (
            <section aria-labelledby="guides-heading" className="flex flex-col gap-6">
              <div className="flex flex-col gap-1">
                <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[#FF8533]">
                  Step-by-Step Documentation
                </p>
                <h2 id="guides-heading" className="rv-display-sm text-white">
                  Product guides.
                </h2>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
                  gap: 18,
                }}
              >
                {filteredGuides.map((guide) => (
                  <article
                    key={guide.id}
                    className="rounded-[24px] p-6 sm:p-7 border flex flex-col gap-5"
                    style={{ background: "#111114", borderColor: "rgba(255,255,255,0.09)" }}
                  >
                    <div className="flex flex-col gap-2">
                      <h3 className="text-[20px] font-semibold text-white leading-snug">{guide.title}</h3>
                      <p className="text-[14.5px] leading-relaxed text-white/60">{guide.summary}</p>
                    </div>
                    <ol className="flex flex-col gap-3 pt-2 border-t border-white/8">
                      {guide.steps.map((step, idx) => (
                        <li key={step} className="flex items-baseline gap-3 text-[14px] leading-relaxed text-white/82">
                          <span className="font-mono text-[11.5px] text-[#FF8533] tabular-nums shrink-0">
                            0{idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* APK Cryptographic Verification Reference */}
          {(topic === "all" || topic === "install") && !query.trim() && (
            <section
              aria-labelledby="verify-apk-heading"
              className="rounded-[24px] p-6 sm:p-8 border flex flex-col gap-5"
              style={{ background: "#0E0E12", borderColor: "rgba(31,50,245,0.32)" }}
            >
              <div className="flex flex-col gap-1.5">
                <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[#7B8BFF]">
                  APK Signing Checksums · v{RELEASE.version}
                </p>
                <h2 id="verify-apk-heading" className="text-[22px] font-semibold text-white">
                  Verify the release before installing
                </h2>
                <p className="text-[14.5px] text-white/60 max-w-[60ch]">
                  Every official APK is signed with the same release certificate. Compare the output of{" "}
                  <span className="font-mono text-white/85">apksigner</span> against these fingerprints.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <CopyRow label="Certificate SHA-256" value={RELEASE.certSha256} />
                <CopyRow label="Certificate SHA-1" value={RELEASE.certSha1} />
                <CopyRow
                  label="Verify command"
                  value={`apksigner verify --print-certs atomic-notes-${RELEASE.version}-arm64-v8a.apk`}
                />
              </div>
            </section>
          )}

          {/* Troubleshooting & FAQ */}
          {filteredFaq.length > 0 && (
            <section aria-labelledby="troubleshooting-heading" className="flex flex-col gap-6">
              <div className="flex flex-col gap-1">
                <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[#7B8BFF]">
                  Troubleshooting &amp; FAQ
                </p>
                <h2 id="troubleshooting-heading" className="rv-display-sm text-white">
                  Common issues &amp; clear answers.
                </h2>
              </div>

              <div className="rv-article" style={{ maxWidth: "none" }}>
                <div className="faq-list">
                  {filteredFaq.map((item, idx) => (
                    <details key={item.id} open={idx === 0 && !query.trim()}>
                      <summary>{item.question}</summary>
                      <p style={{ color: "rgba(244,245,241,0.78)", lineHeight: 1.65 }}>{item.answer}</p>
                    </details>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
