"use client";

import { WEBAPP_URL } from "@/lib/site";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight } from "lucide-react";
import type { NavPage } from "./Chrome";

const LINKS: { href: string; label: string; page?: NavPage }[] = [
  { href: "/", label: "Home", page: "home" },
  { href: "/features", label: "Features", page: "features" },
  { href: "/blog", label: "Blog", page: "blog" },
  { href: "/updates", label: "Updates", page: "updates" },
  { href: "/support", label: "Support", page: "support" },
  { href: WEBAPP_URL, label: "Web preview" },
];

/**
 * The phone menu: a button in the dock that opens a full-screen sheet. The sheet grows out of the button as
 * a circle, links rise in one after another, Escape or a link closes it, and focus stays inside while open.
 * It's portalled into the .rv page root because the dock is transformed, which would trap a fixed child.
 */
export function MobileMenu({ current, repoUrl }: { current?: NavPage; repoUrl: string }) {
  const [open, setOpen] = useState(false);
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRoot(button.current?.closest<HTMLElement>(".rv") ?? null);
  }, []);

  const close = useCallback((refocus = true) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";

    const b = button.current?.getBoundingClientRect();
    if (b && sheet.current) {
      sheet.current.style.setProperty("--mx", `${b.left + b.width / 2}px`);
      sheet.current.style.setProperty("--my", `${b.top + b.height / 2}px`);
    }
    const first = sheet.current?.querySelector<HTMLElement>("a");
    const focusTimer = window.setTimeout(() => first?.focus({ preventScroll: true }), 60);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !sheet.current || !button.current) return;
      const items = [button.current, ...sheet.current.querySelectorAll<HTMLElement>("a, button")];
      const i = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : i === items.length - 1 ? 0 : i + 1;
      e.preventDefault();
      items[next].focus();
    };
    const wide = window.matchMedia("(min-width: 768px)");
    const onWide = () => wide.matches && close(false);

    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      html.style.overflow = prev;
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open, close]);

  return (
    <>
      <button
        ref={button}
        type="button"
        className="rv-menu-btn whitespace-nowrap shrink-0"
        aria-expanded={open}
        aria-controls="rv-menu-sheet"
        onClick={() => (open ? close() : setOpen(true))}
      >
        <span className="rv-menu-bars" aria-hidden="true">
          <span />
          <span />
        </span>
        {open ? "Close" : "Menu"}
      </button>
      {root
        ? createPortal(
            <div
              ref={sheet}
              id="rv-menu-sheet"
              className="rv-menu-sheet"
              data-open={open}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              aria-hidden={!open}
              inert={!open}
            >
              <nav aria-label="Pages">
                <ul className="rv-menu-links">
                  {LINKS.map((l, i) => (
                    <li key={l.href} style={{ "--i": i } as React.CSSProperties}>
                      <Link
                        href={l.href}
                        aria-current={l.page && current === l.page ? "page" : undefined}
                        onClick={() => close(false)}
                      >
                        <span>{l.label}</span>
                        <ArrowRight size={20} strokeWidth={1.8} aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="rv-menu-foot" style={{ "--i": LINKS.length } as React.CSSProperties}>
                <p className="rv-menu-small">
                  <Link href="/support-atomic-notes" onClick={() => close(false)}>
                    Sponsor &amp; Coins
                  </Link>
                  <Link href="/privacy" onClick={() => close(false)}>
                    Privacy
                  </Link>
                  <Link href="/terms" onClick={() => close(false)}>
                    Terms
                  </Link>
                  <a href={repoUrl} target="_blank" rel="noreferrer">
                    Source code
                  </a>
                  <a href="/feed.xml">RSS</a>
                </p>
              </div>
            </div>,
            root,
          )
        : null}
    </>
  );
}
