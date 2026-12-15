import type { Viewport } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CloudUpload,
  Cpu,
  Database,
  Download,
  KeyRound,
  Lock,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import "./revamp.css";
import { Dock, RvFooter, Ticks, type Tick } from "@/components/rv/Chrome";
import { AppPhoneShowcase } from "@/components/rv/AppPhoneShowcase";
import { FeatureShowcase } from "@/components/rv/FeatureShowcase";
import { TryCards } from "@/components/rv/TryCards";
import { AskFaq } from "@/components/rv/AskFaq";
import { CopyRow } from "@/components/rv/CopyRow";
import { INITIAL_SHOWCASE_NOTES } from "@/lib/phoneShowcaseModel";
import { HeroAtom } from "@/components/rv/HeroAtom";
import { ReelCards, type ReelItem } from "@/components/rv/ReelCards";
import {
  COMPARISON,
  DEFINITION,
  FAQ,
  PERFORMANCE,
  RELEASE,
  REPO_URL,
  type NotificationRow,
} from "@/lib/content";
import { fetchActiveNotifications } from "@/lib/atomicServer";
import { WEBAPP_URL, APK_URL, DEVELOPER_URL, SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#000000",
};

const M = (n: string) => `/mockups/mockups-01/atomic-notes-mockup-${n}.png`;
/** Square feature videos (public/revamp/videos): the MP4 and its WebP poster frame. */
const V = (name: string) => ({ src: `/revamp/videos/${name}.mp4?v=2`, poster: `/revamp/videos/${name}.webp?v=2` });
const A = (name: string) => `/revamp/mascots/${name}`;

async function latestUpdates(): Promise<NotificationRow[]> {
  try {
    const rows = (await fetchActiveNotifications()) as NotificationRow[];
    return rows.slice(0, 3);
  } catch {
    return [];
  }
}

/** Structured data for search and answer engines: the app, the site and the FAQ. */
function jsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE_URL}/#app`,
        name: "Atomic Notes",
        description: DEFINITION,
        applicationCategory: "ProductivityApplication",
        operatingSystem: "Android 9 or newer",
        softwareVersion: RELEASE.version,
        datePublished: RELEASE.date,
        downloadUrl: APK_URL,
        installUrl: APK_URL,
        license: `${REPO_URL}/blob/main/LICENSE`,
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        image: `${SITE_URL}/og-banner.png`,
        screenshot: [`${SITE_URL}${M("01")}`, `${SITE_URL}${M("25")}`, `${SITE_URL}${M("11")}`],
        featureList: [
          "Local-first notes and checklists that work offline",
          "Sync to a folder in your own Google Drive",
          "Optional end-to-end vault: Argon2id and AES-256-GCM",
          "No AI, no ads, no analytics",
          "Biometric lock, two-step codes, and blocked screenshots",
        ],
        author: { "@id": `${SITE_URL}/#author` },
        sameAs: [REPO_URL],
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#author`,
        name: "Ashutosh Sharma",
        alternateName: "DevBehindYou",
        url: DEVELOPER_URL,
        sameAs: [
          "https://github.com/DevBehindYou",
          "https://www.linkedin.com/in/devbehindyou/",
          "https://medium.com/@devbehindyou",
          "https://x.com/devbehindyou",
          "https://youtube.com/@devbehindyou",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: "Atomic Notes",
        alternateName: ["Atomic Notes app", "Atomic Notes for Android", "Atomic Notes by DevBehindYou"],
        inLanguage: "en-US",
        publisher: { "@id": `${SITE_URL}/#author` },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        mainEntity: FAQ.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };
}

const TICKS: Tick[] = [
  { href: "#top", label: "Home", t: "hero" },
  { href: "#redesign", label: "New UI/UX", t: "built" },
  { href: "#how-it-works", label: "Architecture", t: "drift" },
  { href: "#features", label: "What it does", t: "feat" },
  { href: "#energy", label: "Try it", t: "try" },
  { href: "#reel", label: "In motion", t: "reel", sideways: true },
  { href: "#faq", label: "Ask", t: "ask" },
  { href: "#maker", label: "The maker", t: "maker" },
  { href: "#get", label: "Get it", t: "get" },
];

const STACK_CARDS = [
  {
    name: "Flutter",
    role: "Native-speed UI engine",
    detail: "OLED surfaces with Figtree typography",
    accent: "orange" as const,
    icon: Smartphone,
  },
  {
    name: "Hive CE",
    role: "Local-first database",
    detail: "Instant writes on device with zero network dependency",
    accent: "orange" as const,
    icon: Database,
  },
  {
    name: "Drive API",
    role: "User-owned cloud sync",
    detail: "One .atomic file per note inside My-Atomic-Notes",
    accent: "blue" as const,
    icon: CloudUpload,
  },
  {
    name: "Argon2id",
    role: "On-device key derivation",
    detail: "Turns your 6 recovery words into a vault key locally",
    accent: "orange" as const,
    icon: KeyRound,
  },
  {
    name: "AES-256-GCM",
    role: "Authenticated encryption",
    detail: "Seals note titles & text before a byte leaves your phone",
    accent: "orange" as const,
    icon: Lock,
  },
  {
    name: "Android Keystore",
    role: "Device unlock",
    detail: "Device-dependent biometric unlock and screen protection",
    accent: "blue" as const,
    icon: Cpu,
  },
];

const REEL: ReelItem[] = [
  {
    ...V("reel-sync"),
    alt: "Video: notes leave the phone and land as .atomic files in the My-Atomic-Notes folder in Google Drive",
    title: "Your notes. Your Drive.",
    desc: "Sync sends each note to a My-Atomic-Notes folder in your own Google Drive.",
  },
  {
    ...V("reel-checklist"),
    alt: "Video: a checklist inside a note, ticked off item by item",
    title: "Notes and to-dos, together.",
    desc: "Add a checklist to any note and tick items off as you go.",
  },
  {
    ...V("reel-capture"),
    alt: "Video: a note written with no signal saves on Done, then syncs once the phone is back online",
    title: "Capture now, sync later.",
    desc: "Notes save on your phone the moment you tap Done. Sync catches up whenever you’re online.",
  },
  {
    ...V("reel-privacy"),
    alt: "Video: biometric lock and screenshot blocking switch on in Security, and a screenshot comes out blank",
    title: "Privacy in two taps.",
    desc: "Security holds the biometric lock and screenshot blocking, side by side.",
  },
  {
    ...V("reel-images"),
    alt: "Video: three gallery photos drop into a note between its paragraphs",
    title: "Images ride along.",
    desc: "Add up to 3 photos from your gallery to any note. They sit inside the note, between your paragraphs.",
  },
];

export default async function Home() {
  const updates = await latestUpdates();

  return (
    <div className="rv">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()).replace(/</g, "\\u003c") }}
      />
      <Dock current="home" />
      <Ticks items={TICKS} label="Sections" />

      <main id="top">
        <section className="rv-note-hero rv-t-hero" aria-labelledby="hero-title">
          <div className="rv-wrap rv-note-spread">
            <div className="rv-note-intro">
              <h1 id="hero-title">Write it down.<br /><em>Keep it yours.</em></h1>
              <p>Atomic Notes saves to your Android device first. Write offline and sync to your own Google Drive when you choose.</p>
              <div className="rv-note-actions">
                <a href={APK_URL} className="rv-pill rv-pill-signal"><Download size={16} aria-hidden="true" /> Get Atomic Notes for Android</a>
                <Link href={WEBAPP_URL} className="rv-pill">View WebApp preview <ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
            </div>
            <figure className="rv-sample-note">
              <figcaption>{INITIAL_SHOWCASE_NOTES[0].title}</figcaption>
              <ul>
                {INITIAL_SHOWCASE_NOTES[0].items?.map(item => (
                  <li key={item.id} data-done={item.done}>
                    <span className="rv-note-box" aria-hidden="true">{item.done && <Check size={17} />}</span>
                    <span>{item.label}</span>
                    <span className="rv-sr">{item.done ? " (complete)" : " (open)"}</span>
                  </li>
                ))}
              </ul>
              <a href="#redesign">Try this checklist <ArrowRight size={16} aria-hidden="true" /></a>
            </figure>
          </div>
        </section>

        {/* REVAMPED APP UI/UX LIVE INTERACTIVE SHOWCASE */}
        <section
          id="redesign"
          className="rv-sec rv-t-built"
          aria-label="Redesigned Atomic Notes UI/UX interactive preview"
          style={{
            background:
              "radial-gradient(ellipse 80% 55% at 72% 40%, rgba(31,50,245,0.12), transparent 65%), radial-gradient(ellipse 55% 45% at 15% 20%, rgba(255,107,0,0.08), transparent 60%), #000000",
          }}
        >
          <div className="rv-wrap">
            <AppPhoneShowcase />
          </div>
        </section>

        {/* ARCHITECTURE & MEASURED PERFORMANCE BENTO */}
        <section id="how-it-works" className="rv-sec rv-drift" aria-labelledby="statement">
          <div className="rv-wrap flex flex-col gap-16">
            {/* Editorial Manifesto + Live Metrics Strip */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
              <div className="lg:col-span-8">
                <div className="flex items-center gap-3 mb-4">
                  <span className="h-[2px] w-7 bg-[#1F32F5] inline-block" aria-hidden="true" />
                  <span className="font-mono text-xs tracking-[0.18em] uppercase text-[#7B8BFF]">
                    Architecture · Verified Stack
                  </span>
                </div>
                <h2 id="statement" className="rv-display text-white">
                  Your phone keeps the original.
                  <span className="block">Your Drive keeps the copy.</span>
                  <span className="block text-white/48 mt-2">
                    Turn on the vault, and your words leave the phone as ciphertext.
                  </span>
                </h2>
              </div>

              <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
                {PERFORMANCE.map((metric, idx) => (
                  <div
                    key={metric.k}
                    className="rounded-[20px] px-5 py-4 border flex items-baseline justify-between gap-4"
                    style={{ background: "#111111", borderColor: "rgba(255,255,255,0.09)" }}
                  >
                    <span className="text-[13px] text-white/60">{metric.k}</span>
                    <span
                      className="font-mono text-[20px] font-medium tabular-nums shrink-0"
                      style={{ color: idx === 2 ? "#FF8533" : "#7B8BFF" }}
                    >
                      {metric.v}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 6-Card Foundation Bento */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {STACK_CARDS.map((item) => {
                const IconCmp = item.icon;
                const isBlue = item.accent === "blue";
                return (
                  <div
                    key={item.name}
                    className="rounded-[24px] p-6 border flex flex-col justify-between gap-5 transition-colors hover:border-white/20"
                    style={{ background: "#111111", borderColor: "rgba(255,255,255,0.085)" }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span
                        className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                        style={{
                          background: isBlue ? "rgba(31, 50, 245, 0.18)" : "rgba(255, 107, 0, 0.14)",
                          color: isBlue ? "#7B8BFF" : "#FF8533",
                        }}
                      >
                        <IconCmp size={20} strokeWidth={1.8} />
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/45">
                        {item.role}
                      </span>
                    </div>
                    <div>
                      <h3 className="rv-card-h3 text-white">{item.name}</h3>
                      <p className="mt-1.5 text-[14px] leading-[1.55] text-white/60">{item.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Crisp Architectural Contrast: Typical Cloud Apps vs Atomic Notes */}
            <div
              className="rounded-[28px] border overflow-hidden"
              style={{ background: "#0C0C0C", borderColor: "rgba(255,255,255,0.09)" }}
            >
              <div
                className="grid grid-cols-1 md:grid-cols-2 border-b text-[12px] font-mono uppercase tracking-[0.14em]"
                style={{ borderColor: "rgba(255,255,255,0.09)" }}
              >
                <div className="px-6 py-4 text-white/45">Typical Cloud Notes Apps</div>
                <div
                  className="px-6 py-4 text-[#FF8533] border-t md:border-t-0 md:border-l"
                  style={{ borderColor: "rgba(255,255,255,0.09)", background: "rgba(255,107,0,0.04)" }}
                >
                  Atomic Notes Approach
                </div>
              </div>
              <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.07)" }}>
                {COMPARISON.map((row) => (
                  <div
                    key={row.them}
                    className="grid grid-cols-1 md:grid-cols-2"
                    style={{ borderColor: "rgba(255,255,255,0.07)" }}
                  >
                    <div className="px-6 py-4 flex items-start gap-3 text-[14.5px] text-white/52 leading-[1.55]">
                      <X size={16} className="text-white/30 shrink-0 mt-1" />
                      <span>{row.them}</span>
                    </div>
                    <div
                      className="px-6 py-4 flex items-start gap-3 text-[14.5px] text-white/92 leading-[1.55] border-t md:border-t-0 md:border-l"
                      style={{ borderColor: "rgba(255,255,255,0.07)", background: "rgba(255,107,0,0.025)" }}
                    >
                      <Check size={16} className="text-[#FF6B00] shrink-0 mt-1" />
                      <span>{row.us}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* WHAT IT DOES: Modern Tabbed Feature Spotlight with real square videos */}
        <section id="features" className="rv-sec rv-feat" aria-labelledby="features-title">
          <div className="rv-wrap flex flex-col gap-10">
            <FeatureShowcase />
            <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/10">
              <p className="text-[15px] text-white/60">
                Want the complete technical breakdown, visibility matrix, and roadmap?
              </p>
              <Link href="/features" className="rv-pill">
                Explore all features
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>

        {/* TRY IT: three interactive browser labs */}
        <section id="energy" className="rv-sec rv-t-try" aria-labelledby="try-title">
          <div className="rv-wrap">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="h-[2px] w-7 bg-[#FF6B00] inline-block" aria-hidden="true" />
                  <span className="font-mono text-xs tracking-[0.18em] uppercase text-[#FF8533]">
                    Interactive Browser Labs
                  </span>
                </div>
                <h2 id="try-title" className="rv-display text-white max-w-[19ch]">
                  Don&apos;t take our word for it. Test the cryptography live.
                </h2>
              </div>
              <p className="text-[15.5px] leading-[1.6] text-white/60 max-w-[44ch]">
                Three working local models running right inside your browser tab. Nothing you type leaves this page.
              </p>
            </div>
            <div style={{ marginTop: 48 }}>
              <TryCards />
            </div>
          </div>
        </section>

        {/* THE APP IN MOTION: horizontal real-video reel with Tilde walking */}
        <section id="reel" className="rv-hs rv-reel" aria-labelledby="reel-title">
          <div className="rv-hs-stick">
            <div className="rv-wrap flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#7B8BFF] mb-2">
                  Real Device Flows
                </p>
                <h2 id="reel-title" className="rv-display-sm text-white">
                  The app in motion.
                </h2>
              </div>
              <p className="hidden sm:block font-mono text-[12px] text-white/45">Hover any clip to expand</p>
            </div>
            <div className="rv-hs-track rv-reel-track">
              <ReelCards items={REEL} />
            </div>
            <div className="rv-wrap">
              <div className="rv-hs-bar">
                <span />
              </div>
            </div>
            <div className="rv-ground" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="rv-walker" src={A("tilde-walk.webp")} alt="" width={480} height={480} loading="lazy" />
            </div>
          </div>
        </section>

        <HeroAtom />

        {/* ASK ME ANYTHING */}
        <section id="faq" className="rv-sec rv-t-ask" aria-labelledby="ask-title">
          <div className="rv-wrap" style={{ maxWidth: 880 }}>
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 24, flexWrap: "wrap" }}>
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="h-[2px] w-7 bg-[#FF6B00] inline-block" aria-hidden="true" />
                  <span className="font-mono text-xs tracking-[0.18em] uppercase text-white/55">
                    Grounded Q&amp;A · Zero Hype
                  </span>
                </div>
                <h2 id="ask-title" className="rv-display text-white">
                  Ask me anything.
                </h2>
              </div>
              <div className="rv-paper-card rv-pop" style={{ width: 132, rotate: "3deg" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={A("tilde-type.webp")} alt="Tilde typing into a terminal" width={480} height={480} loading="lazy" />
              </div>
            </div>
            <AskFaq />
          </div>
        </section>

        {/* THE MAKER: Editorial Bento */}
        <section id="maker" className="rv-sec rv-t-maker" aria-labelledby="maker-title">
          <div className="rv-wrap">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-7">
                <div className="flex items-center gap-3 mb-4">
                  <span className="h-[2px] w-7 bg-[#1F32F5] inline-block" aria-hidden="true" />
                  <span className="font-mono text-xs tracking-[0.18em] uppercase text-[#7B8BFF]">
                    Independent Software · DevBehindYou
                  </span>
                </div>
                <h2 id="maker-title" className="rv-display text-white">
                  Built by one developer, after one bad evening.
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-[16px] leading-[1.68] text-white/68">
                  &ldquo;I kept everything in a notes app: tasks, expenses, prescriptions, work links. One evening a stranger
                  took over my X account, and my Gmail turned up on sites I never joined. I had no idea where my notes lived or
                  who could reach them. So I built Atomic Notes to answer both.&rdquo;
                </p>
                <p className="font-mono text-[12px] text-white/45 mt-3">Ashutosh Sharma · DevBehindYou</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
              <div
                className="rounded-[24px] border rv-reveal flex items-center justify-center min-h-[260px] overflow-hidden"
                style={{ background: "#15171B", borderColor: "rgba(255,255,255,0.09)" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={A("dev-worker.webp")}
                  alt="Ashutosh Sharma’s DevBehindYou avatar, a hooded developer at work"
                  width={240}
                  height={240}
                  loading="lazy"
                />
              </div>

              <div
                className="rounded-[24px] p-7 rv-reveal flex flex-col justify-between min-h-[260px]"
                style={{ background: "#1F32F5", color: "#FFFFFF" }}
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/75">Principle</span>
                <p className="text-[22px] font-light leading-[1.3] tracking-[-0.02em]" style={{ fontWeight: 300 }}>
                  Nothing to hide still leaves plenty to protect.
                  <span className="block mt-3 font-medium">Write freely. Keep the key.</span>
                </p>
              </div>

              <div
                className="rounded-[24px] rv-reveal flex items-center justify-center min-h-[260px] overflow-hidden"
                style={{ background: "#F5F5F5" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={A("rocco-idle.webp")}
                  alt="Rocco, an Atomic Notes pixel mascot, swishing its tail"
                  width={240}
                  height={240}
                  loading="lazy"
                />
              </div>

              <div
                className="rounded-[24px] p-7 border rv-reveal flex flex-col justify-between min-h-[260px]"
                style={{ background: "#141414", borderColor: "rgba(255,255,255,0.1)" }}
              >
                <p className="rv-poster text-[56px] leading-[0.88] text-white">
                  One
                  <br />
                  <span className="text-[#FF6B00]">developer</span>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* LATEST UPDATES, live from the Atomic Notes Server */}
        <section id="updates" className="rv-sec" aria-labelledby="updates-title">
          <div className="rv-wrap">
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 16 }}>
              <div>
                <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#FF8533] mb-2">
                  Live Build Feed
                </p>
                <h2 id="updates-title" className="rv-display-sm text-white">
                  Latest from the build.
                </h2>
              </div>
              <Link href="/updates" className="rv-pill">
                All updates
                <ArrowRight size={15} />
              </Link>
            </div>
            <div className="rv-updates" style={{ marginTop: 28 }}>
              {updates.length === 0 && (
                <div className="rv-panel" style={{ padding: 24 }}>
                  <p className="rv-muted">No active updates right now. Check back soon.</p>
                </div>
              )}
              {updates.map((n) => (
                <article
                  className="rounded-[22px] border"
                  key={n.id}
                  style={{
                    padding: 24,
                    background: "#121212",
                    borderColor: "rgba(255,255,255,0.09)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#FF8533]">
                    {n.type.replace(/_/g, " ")}
                  </p>
                  <h3 style={{ fontSize: 19, fontWeight: 500 }}>{n.subject}</h3>
                  <p className="rv-muted" style={{ fontSize: 14.5, lineHeight: 1.6 }}>
                    {n.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* GET IT: High-Trust Sideload & Cryptographic Verification */}
        <section id="get" className="rv-sec rv-t-get" aria-labelledby="get-title">
          <div className="rv-wrap">
            <div
              className="rounded-[32px] border relative"
              style={{
                background:
                  "radial-gradient(ellipse 60% 70% at 15% 15%, rgba(255,107,0,0.12), transparent 60%), radial-gradient(ellipse 50% 60% at 85% 90%, rgba(31,50,245,0.14), transparent 60%), #111111",
                borderColor: "rgba(255,255,255,0.12)",
                padding: "clamp(28px, 5vw, 56px)",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))",
                gap: 44,
                alignItems: "start",
              }}
            >
              <div className="rv-paper-card rv-pop rv-jumper">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={A("tilde-jump.webp")} alt="Tilde jumping" width={480} height={480} loading="lazy" />
              </div>

              <div>
                <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#FF8533] mb-4">
                  <ShieldCheck size={14} />
                  Signed Release · v{RELEASE.version}
                </div>
                <h2 id="get-title" className="rv-poster" style={{ fontSize: "clamp(48px, 6vw, 88px)", lineHeight: 0.9 }}>
                  Sideload it. <span className="rv-accent">Keep control.</span>
                </h2>
                <p className="rv-lede" style={{ marginTop: 18 }}>
                  Most phones need the file ending in <span className="font-mono text-white/90">arm64-v8a.apk</span>.
                  Version {RELEASE.version} installs right over earlier versions and preserves your local notes. Needs{" "}
                  {RELEASE.minAndroid} or newer.
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 28 }}>
                  <a href={APK_URL} className="rv-pill rv-pill-signal">
                    <Download size={16} />
                    Get Atomic Notes for Android
                  </a>
                  <Link href="/support" className="rv-pill">
                    Install &amp; verify guide
                    <ArrowRight size={15} />
                  </Link>
                  <a href={REPO_URL} className="rv-pill" target="_blank" rel="noreferrer">
                    View the source
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}>
                <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-white/55">
                  Verify the APK before you install
                </p>
                <CopyRow label="Certificate SHA-256" value={RELEASE.certSha256} />
                <CopyRow
                  label="Check it with"
                  value={`apksigner verify --print-certs atomic-notes-${RELEASE.version}-arm64-v8a.apk`}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <RvFooter />
    </div>
  );
}
