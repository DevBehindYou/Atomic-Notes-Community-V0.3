import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Activity, ArrowRight, ArrowUpRight, Bug, Coins, Download } from "lucide-react";
import "../revamp.css";
import { Dock, RvFooter } from "@/components/rv/Chrome";
import { SupportHub } from "@/components/rv/SupportHub";
import { FAQ, FAQ_EXTRA, RELEASE, REPO_URL } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { APK_URL, SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Help & Support — Guides, APK verification & troubleshooting",
  description:
    `Install and verify Atomic Notes v${RELEASE.version}, troubleshoot Google Drive sync, protect your 6-word vault phrase, check live service status, or report issues on GitHub.`,
  path: "/support",
  socialTitle: "Atomic Notes Help & Support Hub",
});

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function SupportHelpPage() {
  const allFaqs = [...FAQ, ...FAQ_EXTRA];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: allFaqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Support", item: `${SITE_URL}/support` },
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
      <Dock current="support" />

      <main>
        {/* HERO */}
        <section className="rv-blog-hero" aria-labelledby="support-hub-title">
          <div className="rv-stars" aria-hidden="true" />
          <div className="rv-wrap rv-blog-head">
            <div className="flex flex-col gap-4" style={{ minWidth: 0 }}>
              <div className="flex items-center gap-3">
                <span className="h-[2px] w-7 bg-[#FF6B00] inline-block" aria-hidden="true" />
                <span className="font-mono text-[12px] tracking-[0.16em] uppercase text-[#FF8533]">
                  Help Center · v{RELEASE.version}
                </span>
              </div>
              <h1
                id="support-hub-title"
                className="rv-poster text-white"
                style={{ fontSize: "clamp(52px, 6.8vw, 96px)", lineHeight: 0.92 }}
              >
                Help &amp; <span className="rv-accent">support.</span>
              </h1>
              <p className="rv-lede">
                Clear guides for sideloading and verifying APKs, syncing to your own Google Drive, safeguarding your
                6-word vault key, and troubleshooting common issues.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a href={APK_URL} className="rv-pill rv-pill-signal">
                  <Download size={15} />
                  Download v{RELEASE.version} APK
                </a>
                <Link href="/updates" className="rv-pill">
                  Service status &amp; timeline
                  <ArrowRight size={15} />
                </Link>
                <Link href="/support-atomic-notes" className="rv-pill">
                  Sponsor &amp; Atomic Coins
                </Link>
              </div>
            </div>
            <div className="rv-paper-card rv-blog-mascot">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/revamp/mascots/rocco-idle.webp" alt="Rocco standing ready to help" width={480} height={480} />
            </div>
          </div>
        </section>

        {/* SEARCHABLE SUPPORT HUB */}
        <section className="rv-sec" style={{ paddingTop: 28 }}>
          <div className="rv-wrap flex flex-col gap-16">
            <SupportHub />

            {/* DIRECT CHANNELS & COMMUNITY */}
            <section aria-labelledby="channels-heading" className="flex flex-col gap-6 pt-4 border-t border-white/10">
              <div className="flex flex-col gap-1">
                <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[#FF8533]">
                  Direct Channels
                </p>
                <h2 id="channels-heading" className="rv-display-sm text-white">
                  Still need a hand?
                </h2>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
                  gap: 16,
                }}
              >
                <a
                  href={`${REPO_URL}/issues`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-[24px] p-6 border flex flex-col justify-between gap-5 transition-colors hover:border-white/25"
                  style={{ background: "#111114", borderColor: "rgba(255,255,255,0.09)" }}
                >
                  <div className="flex flex-col gap-3">
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: "rgba(255,107,0,0.14)", color: "#FF8533" }}
                    >
                      <Bug size={19} />
                    </span>
                    <h3 className="text-[19px] font-semibold text-white">Report a bug or security issue</h3>
                    <p className="text-[14.5px] leading-relaxed text-white/60">
                      Open an issue on the public GitHub repository with your Android version and Atomic Notes release
                      number.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[12.5px] text-[#FF8533]">
                    GitHub Issues <ArrowUpRight size={14} />
                  </span>
                </a>

                <Link
                  href="/updates"
                  className="rounded-[24px] p-6 border flex flex-col justify-between gap-5 transition-colors hover:border-white/25"
                  style={{ background: "#111114", borderColor: "rgba(255,255,255,0.09)" }}
                >
                  <div className="flex flex-col gap-3">
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: "rgba(31,50,245,0.18)", color: "#7B8BFF" }}
                    >
                      <Activity size={19} />
                    </span>
                    <h3 className="text-[19px] font-semibold text-white">Check live sync status</h3>
                    <p className="text-[14.5px] leading-relaxed text-white/60">
                      Inspect active server announcements, maintenance notices, and the 30-day resolved incident history.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[12.5px] text-[#7B8BFF]">
                    Updates &amp; Status <ArrowRight size={14} />
                  </span>
                </Link>

                <Link
                  href="/support-atomic-notes"
                  className="rounded-[24px] p-6 border flex flex-col justify-between gap-5 transition-colors hover:border-white/25"
                  style={{ background: "#111114", borderColor: "rgba(255,255,255,0.09)" }}
                >
                  <div className="flex flex-col gap-3">
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: "rgba(34,197,94,0.14)", color: "#22C55E" }}
                    >
                      <Coins size={19} />
                    </span>
                    <h3 className="text-[19px] font-semibold text-white">Atomic Coins &amp; Patreon support</h3>
                    <p className="text-[14.5px] leading-relaxed text-white/60">
                      Looking to back independent development or check how Patreon Coins are delivered to your account?
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[12.5px] text-[#22C55E]">
                    Sponsor Atomic Notes <ArrowRight size={14} />
                  </span>
                </Link>
              </div>
            </section>
          </div>
        </section>
      </main>

      <RvFooter />
    </div>
  );
}
