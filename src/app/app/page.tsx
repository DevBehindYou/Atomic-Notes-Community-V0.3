import type { Metadata, Viewport } from "next";
import { AtomicWebWorkspace } from "@/components/app/AtomicWebWorkspace";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Web Workspace — Local-First Preview",
  description:
    "Write notes and checklists locally in your browser with optional AES-256-GCM Web Crypto vault sealing and .atomic JSON export. Nothing you write leaves your device.",
  path: "/app",
  socialTitle: "Atomic Notes Web Workspace",
});

export const viewport: Viewport = {
  themeColor: "#000000",
};

const APP_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Atomic Notes Web Workspace",
  url: `${SITE_URL}/app`,
  applicationCategory: "ProductivityApplication",
  operatingSystem: "Any modern web browser",
  isAccessibleForFree: true,
  description:
    "Local-first interactive browser workspace for Atomic Notes with inline checklists, Recycle Bin, OLED/Paper themes, and AES-256-GCM Web Crypto vault sealing.",
};

export default function WebAppPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(APP_LD).replace(/</g, "\\u003c") }}
      />
      <AtomicWebWorkspace />
    </>
  );
}
