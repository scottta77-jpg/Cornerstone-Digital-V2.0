"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const CONSENT_KEY = "vv-consent";

export function CookiesButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("vv:consent-open"))}
      className={
        className ??
        "text-caption text-fg-dim underline decoration-fg/20 underline-offset-4 transition-colors hover:text-fg-muted"
      }
    >
      Cookies
    </button>
  );
}

export default function CookieConsent() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let raf = 0;
    let timer = 0;
    const open = () => {
      setMounted(true);
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => setVisible(true));
      });
    };

    let stored: string | null = null;
    try {
      stored = localStorage.getItem(CONSENT_KEY);
    } catch {}
    if (stored === null) {
      timer = window.setTimeout(open, 2200);
    }

    const onOpen = () => open();
    window.addEventListener("vv:consent-open", onOpen);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener("vv:consent-open", onOpen);
    };
  }, []);

  if (!mounted) return null;

  const choose = (granted: boolean) => {
    try {
      localStorage.setItem(CONSENT_KEY, granted ? "granted" : "denied");
    } catch {}
    setVisible(false);
    window.setTimeout(() => setMounted(false), 400);
  };

  return (
    <section
      aria-label="Cookie consent"
      className={`fixed bottom-4 left-4 z-[140] w-[calc(100%-32px)] max-w-[380px] transition-[opacity,translate] duration-[380ms] ease-brand motion-reduce:transition-none sm:bottom-6 sm:left-6 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      }`}
    >
      <div
        className="relative overflow-hidden rounded-[12px] border p-5 backdrop-blur-[22px] sm:p-6"
        style={{
          background: "color-mix(in srgb, var(--vv-bg) 72%, transparent)",
          borderColor: "var(--vv-card-border)",
        }}
      >
        <span
          aria-hidden={true}
          className="pointer-events-none absolute top-0 left-1/2 h-px w-[240px] max-w-[80%] -translate-x-1/2"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, var(--vv-card-line) 50%, transparent 100%)",
          }}
        />
        <span
          aria-hidden={true}
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(58% 46% at 50% 0%, var(--vv-card-lift) 0%, var(--vv-card-lift-mid) 45%, transparent 78%)",
          }}
        />
        <div className="relative">
          <p className="font-display text-[16px] leading-none font-medium tracking-[-0.02em]">
            Cookies, briefly
          </p>
          <p className="mt-2.5 text-[13px] leading-[1.6] text-fg-muted">
            One optional cookie tells us which pages earn attention, and lets us see if our ads led to a contact request. Nothing personal, nothing sold — details in the{" "}
            <Link
              href="/privacy-policy"
              className="text-fg underline decoration-fg/30 underline-offset-4 transition-colors hover:decoration-fg"
            >
              privacy policy
            </Link>
            .
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => choose(false)}
              className="rounded-full border border-line-strong px-4 py-[9px] text-[13px] leading-none font-medium transition-colors hover:border-fg-subtle hover:bg-surface"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={() => choose(true)}
              className="rounded-full border border-transparent bg-fg px-4 py-[9px] text-[13px] leading-none font-medium text-bg transition-colors hover:bg-fg-strong"
            >
              Accept
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

