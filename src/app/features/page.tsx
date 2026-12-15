import type { Metadata, Viewport } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  CloudUpload,
  Download,
  Lock,
  Server,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import "../revamp.css";
import { Dock, RvFooter } from "@/components/rv/Chrome";
import { FeaturesExplorer } from "@/components/rv/FeaturesExplorer";
import {
  DEFINITION,
  ENERGY_RULES,
  FAQ,
  PERFORMANCE,
  RELEASE,
  REPO_URL,
  ROADMAP,
  TIERS,
  VISIBILITY,
} from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { APK_URL, SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Features — Local-first notes, Drive sync & E2E vault",
  description:
    "Explore every capability in Atomic Notes v2.03.5: Hive CE offline storage, Google Drive .atomic sync, Argon2id + AES-256-GCM vault, Atomic Energy, and our transparent roadmap.",
  path: "/features",
  socialTitle: "Atomic Notes Features — Built to stay yours",
});

export const viewport: Viewport = {
  themeColor: "#000000",
};

const FLOW_STAGES = [
  {
    step: "01",
    title: "Your Android Phone",
    subtitle: "Hive CE + Optional AES-256-GCM",
    detail:
      "Every note saves locally first. When the vault is enabled, your 6-word phrase derives a 256-bit Argon2id key on-device and seals titles and text into ciphertext before anything leaves.",
    icon: Smartphone,
    accent: "#FF6B00",
  },
  {
    step: "02",
    title: "Atomic Sync Relay",
    subtitle: "Metadata only · Zero note storage",
    detail:
      "Coordinates sync batches, replay safety, and Atomic Energy counters. Keeps only note IDs, flags, and timestamps. With the vault on, even data in transit is unreadable ciphertext.",
    icon: Server,
    accent: "#7B8BFF",
  },
  {
    step: "03",
    title: "Your Google Drive",
    subtitle: "My-Atomic-Notes/*.atomic",
    detail:
      "Each note lands as a standalone .atomic file inside your own Google Drive using Google's restricted drive.file permission. You control the folder and can inspect or revoke access anytime.",
    icon: CloudUpload,
    accent: "#22C55E",
  },
];

export default function FeaturesPage() {
  const shipped = ROADMAP.filter((r) => r.state === "done");
  const upcoming = ROADMAP.filter((r) => r.state !== "done");

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "Atomic Notes",
        description: DEFINITION,
        applicationCategory: "ProductivityApplication",
        operatingSystem: "Android 9 or newer",
        softwareVersion: RELEASE.version,
        downloadUrl: APK_URL,
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Features", item: `${SITE_URL}/features` },
        ],
      },
    ],
  };

  return (
    <div className="rv">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Dock current="features" />

      <main>
        {/* HERO */}
        <section className="rv-blog-hero" aria-labelledby="features-page-title">
          <div className="rv-stars" aria-hidden="true" />
          <div className="rv-wrap flex flex-col gap-10">
            <div className="flex flex-col gap-5 max-w-[780px]">
              <div className="flex items-center gap-3">
                <span className="h-[2px] w-7 bg-[#FF6B00] inline-block" aria-hidden="true" />
                <span className="font-mono text-[12px] tracking-[0.16em] uppercase text-[#FF8533]">
                  Capabilities · Release v{RELEASE.version}
                </span>
              </div>
              <h1
                id="features-page-title"
                className="rv-poster text-white"
                style={{ fontSize: "clamp(52px, 6.8vw, 96px)", lineHeight: 0.92 }}
              >
                Built to stay on your phone. <span className="rv-accent">Engineered to stay yours.</span>
              </h1>
              <p className="rv-lede">
                Every architectural choice in Atomic Notes serves one rule: you keep the original copy, your own Google Drive
                keeps the backup, and nobody mines your words.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/app" className="rv-pill rv-pill-signal">
                  Try Local Web Workspace
                  <ArrowRight size={15} />
                </Link>
                <a href={APK_URL} className="rv-pill">
                  <Download size={15} />
                  Download Android APK
                </a>
                <a href="#visibility" className="rv-pill">
                  Privacy Visibility Matrix
                </a>
              </div>
            </div>

            {/* Verified Performance Benchmarks */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
                gap: 14,
              }}
            >
              {PERFORMANCE.map((metric, idx) => (
                <div
                  key={metric.k}
                  className="rounded-[20px] px-5 py-4 border flex flex-col justify-between gap-2"
                  style={{ background: "#111111", borderColor: "rgba(255,255,255,0.09)" }}
                >
                  <span
                    className="font-mono text-[22px] font-medium tabular-nums"
                    style={{ color: idx === 2 ? "#FF8533" : "#7B8BFF" }}
                  >
                    {metric.v}
                  </span>
                  <span className="text-[13.5px] text-white/60 leading-snug">{metric.k}</span>
                </div>
              ))}
              <div
                className="rounded-[20px] px-5 py-4 border flex flex-col justify-between gap-2"
                style={{ background: "#111111", borderColor: "rgba(255,255,255,0.09)" }}
              >
                <span className="font-mono text-[22px] font-medium tabular-nums text-[#22C55E]">0</span>
                <span className="text-[13.5px] text-white/60 leading-snug">Analytics, ad &amp; AI SDKs</span>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE CAPABILITY EXPLORER */}
        <section className="rv-sec" aria-labelledby="explorer-heading" style={{ paddingTop: 32 }}>
          <div className="rv-wrap flex flex-col gap-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-3">
                <p className="font-mono text-[11.5px] tracking-[0.16em] uppercase text-[#7B8BFF]">
                  Interactive Capability Explorer
                </p>
                <h2 id="explorer-heading" className="rv-display-sm text-white">
                  Inspect how each layer works.
                </h2>
              </div>
              <p className="text-[14.5px] text-white/58 max-w-[44ch] leading-relaxed">
                Select a subsystem below to inspect its real specifications and hyper-frame behavior from Atomic Notes v
                {RELEASE.version}.
              </p>
            </div>

            <FeaturesExplorer />
          </div>
        </section>

        {/* DATA FLOW ARCHITECTURE + VISIBILITY MATRIX */}
        <section
          id="visibility"
          className="rv-sec"
          aria-labelledby="architecture-heading"
          style={{ background: "#070709" }}
        >
          <div className="rv-wrap flex flex-col gap-12">
            <div className="flex flex-col gap-3 max-w-[680px]">
              <p className="font-mono text-[11.5px] tracking-[0.16em] uppercase text-[#FF8533]">
                Data Flow &amp; Threat Model
              </p>
              <h2 id="architecture-heading" className="rv-display-sm text-white">
                Where every byte travels, and who can read it.
              </h2>
            </div>

            {/* 3-Node Architecture Pipeline */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
                gap: 16,
              }}
            >
              {FLOW_STAGES.map((stage) => {
                const IconCmp = stage.icon;
                return (
                  <div
                    key={stage.step}
                    className="rounded-[24px] p-6 border flex flex-col gap-4"
                    style={{ background: "#111114", borderColor: "rgba(255,255,255,0.09)" }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ background: "rgba(255,255,255,0.05)", color: stage.accent }}
                      >
                        <IconCmp size={20} strokeWidth={1.8} />
                      </span>
                      <span className="font-mono text-[12px] text-white/40">STAGE {stage.step}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <h3 className="text-[20px] font-semibold text-white">{stage.title}</h3>
                      <p className="font-mono text-[12px]" style={{ color: stage.accent }}>
                        {stage.subtitle}
                      </p>
                    </div>
                    <p className="text-[14.5px] leading-[1.6] text-white/65">{stage.detail}</p>
                  </div>
                );
              })}
            </div>

            {/* Visibility Table: Vault Off vs Vault On */}
            <div
              className="rounded-[24px] border overflow-hidden"
              style={{ background: "#0E0E11", borderColor: "rgba(255,255,255,0.1)" }}
            >
              <div className="px-6 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Lock size={16} className="text-[#FF8533]" />
                  <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-white/80">
                    Exact Visibility Matrix
                  </span>
                </div>
                <span className="font-mono text-[12px] text-white/45">Vault Off vs. Vault On (AES-256-GCM)</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 font-mono text-[11.5px] uppercase tracking-[0.12em] text-white/45">
                      <th className="px-6 py-3.5 font-medium">Party</th>
                      <th className="px-6 py-3.5 font-medium">Vault Off (Standard Sync)</th>
                      <th className="px-6 py-3.5 font-medium text-[#FF8533]">Vault On (Zero-Knowledge)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8 text-[14.5px]">
                    {VISIBILITY.map((row) => (
                      <tr key={row.who}>
                        <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap">
                          {row.who}
                        </th>
                        <td className="px-6 py-4 text-white/62">{row.off}</td>
                        <td className="px-6 py-4 text-white/92 bg-[#FF6B00]/[0.04]">{row.on}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* ATOMIC ENERGY & CAPACITY TIERS */}
        <section id="economics" className="rv-sec" aria-labelledby="economics-heading">
          <div className="rv-wrap flex flex-col gap-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-3">
                <p className="font-mono text-[11.5px] tracking-[0.16em] uppercase text-[#FF8533]">
                  Transparent Metering
                </p>
                <h2 id="economics-heading" className="rv-display-sm text-white">
                  Atomic Energy &amp; Capacity Tiers.
                </h2>
              </div>
              <Link href="/support-atomic-notes" className="rv-pill self-start md:self-auto">
                See Atomic Coins &amp; Sponsorship
                <ArrowUpRight size={15} />
              </Link>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
                gap: 20,
              }}
            >
              {/* Rules Ledger */}
              <div
                className="rounded-[24px] p-7 border flex flex-col gap-5"
                style={{ background: "#111114", borderColor: "rgba(255,255,255,0.09)" }}
              >
                <div className="flex flex-col gap-1">
                  <h3 className="text-[20px] font-semibold text-white">How Sync Energy Works</h3>
                  <p className="text-[14px] text-white/55">
                    Writing and keeping notes locally is always free. Energy only meters server-assisted Drive sync uploads.
                  </p>
                </div>
                <dl className="divide-y divide-white/8">
                  {ENERGY_RULES.map((rule) => (
                    <div key={rule.k} className="py-3 flex items-baseline justify-between gap-4 text-[14.5px]">
                      <dt className="text-white/60">{rule.k}</dt>
                      <dd className="font-mono text-white font-medium tabular-nums m-0">{rule.v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Capacity Tiers */}
              <div
                className="rounded-[24px] p-7 border flex flex-col gap-5"
                style={{ background: "#111114", borderColor: "rgba(255,255,255,0.09)" }}
              >
                <div className="flex flex-col gap-1">
                  <h3 className="text-[20px] font-semibold text-white">Note Capacity Tiers</h3>
                  <p className="text-[14px] text-white/55">
                    Every account starts at Tachyon (30 notes free). Upgrade room with one-time Atomic Coin unlocks.
                  </p>
                </div>
                <div className="flex flex-col gap-3">
                  {TIERS.map((tier, idx) => (
                    <div
                      key={tier.name}
                      className="rounded-[16px] px-4 py-3.5 border flex items-center justify-between gap-4"
                      style={{
                        background: idx === 0 ? "rgba(255,107,0,0.08)" : "#17171B",
                        borderColor: idx === 0 ? "rgba(255,107,0,0.32)" : "rgba(255,255,255,0.08)",
                      }}
                    >
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={tier.icon} alt="" width={28} height={28} />
                        <div>
                          <p className="text-[15.5px] font-semibold text-white">{tier.name}</p>
                          <p className="font-mono text-[12px] text-white/55 tabular-nums">
                            Up to {tier.notes} notes
                          </p>
                        </div>
                      </div>
                      <span
                        className="font-mono text-[13px] font-medium tabular-nums"
                        style={{ color: idx === 0 ? "#FF8533" : "#FFFFFF" }}
                      >
                        {tier.cost}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SHIPPED VS ROADMAP CLARITY */}
        <section
          id="roadmap"
          className="rv-sec"
          aria-labelledby="roadmap-heading"
          style={{ background: "#070709" }}
        >
          <div className="rv-wrap flex flex-col gap-10">
            <div className="flex flex-col gap-3 max-w-[680px]">
              <p className="font-mono text-[11.5px] tracking-[0.16em] uppercase text-[#7B8BFF]">
                Honest Status · Shipped vs. Planned
              </p>
              <h2 id="roadmap-heading" className="rv-display-sm text-white">
                What works today — and what comes next.
              </h2>
              <p className="text-[15px] leading-relaxed text-white/60">
                We separate real v{RELEASE.version} Android features from roadmap work. Note that the{" "}
                <Link href="/app" className="text-white underline underline-offset-4">
                  Web Workspace
                </Link>{" "}
                runs locally in your browser as an interactive preview; full cross-device browser Drive sync and iOS remain
                planned.
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
                gap: 20,
              }}
            >
              <div
                className="rounded-[24px] p-7 border flex flex-col gap-5"
                style={{ background: "#111114", borderColor: "rgba(34,197,94,0.22)" }}
              >
                <div className="flex items-center gap-2.5 text-[#22C55E]">
                  <CheckCircle2 size={18} />
                  <span className="font-mono text-[12px] uppercase tracking-[0.14em]">
                    Shipped in Android v{RELEASE.version}
                  </span>
                </div>
                <ol className="flex flex-col gap-4">
                  {shipped.map((item) => (
                    <li key={item.phase} className="flex items-baseline gap-3.5 text-[15px] text-white/90">
                      <span className="font-mono text-[12px] text-[#22C55E] tabular-nums">{item.phase}</span>
                      <span>{item.title}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div
                className="rounded-[24px] p-7 border flex flex-col gap-5"
                style={{ background: "#111114", borderColor: "rgba(255,255,255,0.1)" }}
              >
                <div className="flex items-center gap-2.5 text-[#7B8BFF]">
                  <Clock size={18} />
                  <span className="font-mono text-[12px] uppercase tracking-[0.14em]">In Progress &amp; Roadmap</span>
                </div>
                <ol className="flex flex-col gap-4">
                  {upcoming.map((item) => (
                    <li
                      key={item.phase}
                      className="flex items-baseline justify-between gap-3 text-[15px] text-white/80"
                    >
                      <span className="flex items-baseline gap-3.5">
                        <span className="font-mono text-[12px] text-white/40 tabular-nums">{item.phase}</span>
                        <span>{item.title}</span>
                      </span>
                      <span
                        className="font-mono text-[11px] uppercase shrink-0"
                        style={{ color: item.state === "now" ? "#FF8533" : "rgba(255,255,255,0.45)" }}
                      >
                        {item.state === "now" ? "In progress" : "Planned"}
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="text-[13.5px] text-white/48 pt-3 border-t border-white/8">
                  Deliberately not on the roadmap: AI assistants, model training, third-party ads, or mandatory subscriptions.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ + FINAL CTA */}
        <section className="rv-sec" aria-labelledby="features-faq-heading">
          <div className="rv-wrap flex flex-col gap-12" style={{ maxWidth: 920 }}>
            <div className="flex flex-col gap-3">
              <p className="font-mono text-[11.5px] tracking-[0.16em] uppercase text-[#FF8533]">Quick Answers</p>
              <h2 id="features-faq-heading" className="rv-display-sm text-white">
                Common questions about capabilities.
              </h2>
            </div>

            <div className="rv-article" style={{ maxWidth: "none" }}>
              <div className="faq-list">
                {FAQ.map((item, idx) => (
                  <details key={item.q} open={idx === 0}>
                    <summary>{item.q}</summary>
                    <p style={{ color: "rgba(244,245,241,0.78)", lineHeight: 1.65 }}>{item.a}</p>
                  </details>
                ))}
              </div>
            </div>

            <div
              className="rounded-[28px] p-8 sm:p-10 border flex flex-col md:flex-row md:items-center justify-between gap-6"
              style={{
                background:
                  "radial-gradient(ellipse 65% 80% at 10% 10%, rgba(255,107,0,0.14), transparent 60%), #111114",
                borderColor: "rgba(255,255,255,0.12)",
              }}
            >
              <div className="flex flex-col gap-2 max-w-[46ch]">
                <div className="flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.14em] text-[#FF8533]">
                  <ShieldCheck size={14} />
                  Ready to try it
                </div>
                <h3 className="text-[26px] font-semibold text-white tracking-tight">
                  Test the flow in your browser or install on Android.
                </h3>
                <p className="text-[14.5px] text-white/62 leading-relaxed">
                  Open the local browser workspace right now, or verify and sideload the signed v{RELEASE.version} APK.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link href="/app" className="rv-pill rv-pill-signal">
                  Open Web Workspace
                  <ArrowRight size={15} />
                </Link>
                <a href={APK_URL} className="rv-pill">
                  <Download size={15} />
                  Download APK
                </a>
                <a href={REPO_URL} className="rv-pill" target="_blank" rel="noreferrer">
                  Inspect Source
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <RvFooter />
    </div>
  );
}
