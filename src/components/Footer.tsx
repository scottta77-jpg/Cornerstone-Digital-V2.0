"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BRAND, type SocialProfile } from "@/lib/brand";
import RollText from "./RollText";
import { CookiesButton } from "./CookieConsent";

function FooterMark() {
  const ref = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        el.dataset.shown = String(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <svg
      ref={ref}
      viewBox="0 0 924 380"
      aria-hidden={true}
      className="vv-footer-mark pointer-events-none absolute top-[292px] left-1/2 -z-10 w-[430px] max-w-none text-fg md:top-[374px] md:w-[924px]"
    >
      <defs>
        <linearGradient id="cd-footer-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.95" />
          <stop offset="68%" stopColor="currentColor" stopOpacity="0.45" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id="cd-footer-edge" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.32" />
          <stop offset="50%" stopColor="currentColor" stopOpacity="0.08" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Architectural wide Cornerstone angular C emblem */}
      <g transform="translate(272 16) scale(7.04 6.6)">
        <path
          d="M0 0H54V15.12L41.04 26.19H33.21V14.85H19.17V39.96H33.75L45.09 30.51H54V54H0V0Z"
          fill="url(#cd-footer-fade)"
        />
        <path
          d="M0 0H54V15.12L41.04 26.19H33.21V14.85H19.17V39.96H33.75L45.09 30.51H54V54H0V0Z"
          fill="none"
          stroke="url(#cd-footer-edge)"
          strokeWidth="0.6"
        />
      </g>
    </svg>
  );
}

const ARROW_ICON = (
  <svg
    className="size-4 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
);

function SocialIcon({ name }: { name: SocialProfile["name"] }) {
  if (name === "Instagram") {
    return (
      <svg
        className="size-[18px] shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
      >
        <rect height="18" rx="5" width="18" x="3" y="3" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.4" cy="6.6" fill="currentColor" r="1.1" stroke="none" />
      </svg>
    );
  }
  if (name === "LinkedIn") {
    return (
      <svg className="size-[18px] shrink-0" fill="currentColor" viewBox="0 0 24 24">
        <path d="M20.45 2H3.55A1.53 1.53 0 0 0 2 3.51v16.98A1.53 1.53 0 0 0 3.55 22h16.9A1.53 1.53 0 0 0 22 20.49V3.51A1.53 1.53 0 0 0 20.45 2ZM8.02 18.34H5.07V9.5h2.95v8.84ZM6.54 8.29a1.71 1.71 0 1 1 0-3.42 1.71 1.71 0 0 1 0 3.42Zm12.4 10.05h-2.94v-4.3c0-1.03-.02-2.35-1.43-2.35-1.44 0-1.66 1.12-1.66 2.28v4.37H9.98V9.5h2.82v1.21h.04a3.1 3.1 0 0 1 2.78-1.53c2.98 0 3.53 1.96 3.53 4.5v4.66Z" />
      </svg>
    );
  }
  if (name === "Facebook") {
    return (
      <svg className="size-[18px] shrink-0" fill="currentColor" viewBox="0 0 24 24">
        <path d="M13.5 22v-8.2h2.76l.41-3.2H13.5V8.55c0-.93.26-1.56 1.59-1.56h1.7V4.12c-.29-.04-1.3-.12-2.47-.12-2.45 0-4.12 1.49-4.12 4.23v2.37H7.43v3.2h2.77V22h3.3Z" />
      </svg>
    );
  }
  return (
    <svg className="size-[18px] shrink-0" fill="currentColor" viewBox="0 0 24 24">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298 0 .593.044.87.13V9.4a6.33 6.33 0 0 0-.87-.06A6.34 6.34 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43V8.7a8.16 8.16 0 0 0 4.77 1.52V6.79c-.35 0-.7-.03-1.04-.1Z" />
    </svg>
  );
}

export default function Footer() {
  const [year, setYear] = useState(() => new Date().getFullYear());

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer
      data-scroll-theme="base"
      className="relative isolate overflow-hidden bg-bg pt-[120px]"
    >
      <div className="mx-auto max-w-[1425px] px-6 md:px-8">
        <h2 className="text-center font-display text-[clamp(40px,5.2vw,72px)] leading-[1] font-medium tracking-[-0.06em]">
          Let’s grow
          <br />
          your business.
        </h2>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            href="/works"
            className="inline-flex items-center rounded-full border border-transparent bg-fg/15 px-[15px] py-[9px] text-[14px] leading-none font-medium transition-colors hover:bg-fg/25"
          >
            <RollText text="See our work" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center rounded-full border border-transparent bg-fg px-[15px] py-[9px] text-[14px] leading-none font-medium text-bg transition-colors hover:bg-fg-strong"
          >
            <RollText text="Get in touch" />
          </Link>
        </div>
      </div>

      <FooterMark />

      <div className="mx-auto max-w-[1425px] px-6 md:px-8">
        <div
          data-footer-blur-clear="true"
          className="relative mt-[172px] backdrop-blur-[20px] md:mt-[305px]"
          style={{ background: "var(--vv-footer-veil)" }}
        >
          <div
            aria-hidden={true}
            className="pointer-events-none absolute top-0 -right-[100vw] -left-[100vw] border-t border-line"
          />
          <div className="border-x border-line">
            <ul className="grid grid-cols-2 md:grid-cols-4">
              {BRAND.socials.map((social) => (
                <li
                  key={social.name}
                  className="border-b border-line md:border-b-0 [&:nth-child(even)]:border-l md:[&:not(:first-child)]:border-l"
                >
                  <a
                    className="group/social flex h-[52px] items-center gap-2.5 px-4 text-[12px] text-fg-strong transition-colors hover:text-fg md:h-[62px] md:px-6 md:text-body-s"
                    href={social.href}
                    rel="noreferrer"
                    target="_blank"
                  >
                    <SocialIcon name={social.name} />
                    <span>{social.name}</span>
                    <span className="ml-auto text-fg-muted transition-transform duration-300 ease-brand group-hover/social:translate-x-1">
                      {ARROW_ICON}
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="grid grid-cols-2 border-t border-line md:grid-cols-4">
              <div className="border-line px-4 pt-6 pb-6 md:px-6 md:pt-[48px] md:pb-[40px] [&:nth-child(even)]:border-l [&:nth-child(n+3)]:border-t md:[&:nth-child(n+3)]:border-t-0 md:[&:not(:first-child)]:border-l">
                <h3 className="font-text text-[12px] leading-[12px] font-normal text-fg md:text-body-s md:leading-normal md:text-fg-dim">
                  Company
                </h3>
                <ul className="mt-[15px] flex flex-col gap-[6px] md:mt-3 md:gap-[8px]">
                  <li>
                    <Link
                      className="block py-1 text-[12px] leading-[1.3] text-fg-strong transition-colors hover:text-fg md:text-body-s"
                      href="/about-us"
                    >
                      About
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="block py-1 text-[12px] leading-[1.3] text-fg-strong transition-colors hover:text-fg md:text-body-s"
                      href="/works"
                    >
                      Work
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="block py-1 text-[12px] leading-[1.3] text-fg-strong transition-colors hover:text-fg md:text-body-s"
                      href="/privacy-policy"
                    >
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="block py-1 text-[12px] leading-[1.3] text-fg-strong transition-colors hover:text-fg md:text-body-s"
                      href="/terms-and-conditions"
                    >
                      Terms and conditions
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="border-line px-4 pt-6 pb-6 md:px-6 md:pt-[48px] md:pb-[40px] [&:nth-child(even)]:border-l [&:nth-child(n+3)]:border-t md:[&:nth-child(n+3)]:border-t-0 md:[&:not(:first-child)]:border-l">
                <h3 className="font-text text-[12px] leading-[12px] font-normal text-fg md:text-body-s md:leading-normal md:text-fg-dim">
                  <Link
                    href="/services"
                    className="transition-colors hover:text-fg"
                  >
                    Services
                  </Link>
                </h3>
                <ul className="mt-[15px] flex flex-col gap-[6px] md:mt-3 md:gap-[8px]">
                  <li>
                    <Link
                      className="block py-1 text-[12px] leading-[1.3] text-fg-strong transition-colors hover:text-fg md:text-body-s"
                      href={BRAND.serviceLinks.websiteDesign}
                    >
                      Website Design
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="block py-1 text-[12px] leading-[1.3] text-fg-strong transition-colors hover:text-fg md:text-body-s"
                      href={BRAND.serviceLinks.seo}
                    >
                      SEO
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="block py-1 text-[12px] leading-[1.3] text-fg-strong transition-colors hover:text-fg md:text-body-s"
                      href={BRAND.serviceLinks.localSeo}
                    >
                      Local SEO
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="block py-1 text-[12px] leading-[1.3] text-fg-strong transition-colors hover:text-fg md:text-body-s"
                      href={BRAND.serviceLinks.aiSearchOptimisation}
                    >
                      AI Search Optimisation
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="border-line px-4 pt-6 pb-6 md:px-6 md:pt-[48px] md:pb-[40px] [&:nth-child(even)]:border-l [&:nth-child(n+3)]:border-t md:[&:nth-child(n+3)]:border-t-0 md:[&:not(:first-child)]:border-l">
                <h3 className="font-text text-[12px] leading-[12px] font-normal text-fg md:text-body-s md:leading-normal md:text-fg-dim">
                  Resources
                </h3>
                <ul className="mt-[15px] flex flex-col gap-[6px] md:mt-3 md:gap-[8px]">
                  <li>
                    <Link
                      className="block py-1 text-[12px] leading-[1.3] text-fg-strong transition-colors hover:text-fg md:text-body-s"
                      href="/blog"
                    >
                      Blog
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="block py-1 text-[12px] leading-[1.3] text-fg-strong transition-colors hover:text-fg md:text-body-s"
                      href="/#faqs"
                    >
                      FAQs
                    </Link>
                  </li>
                  <li>
                    <CookiesButton className="block w-full py-1 text-left text-[12px] leading-[1.3] text-fg-strong transition-colors hover:text-fg md:text-body-s" />
                  </li>
                </ul>
              </div>

              <div className="border-line px-4 pt-6 pb-6 md:px-6 md:pt-[48px] md:pb-[40px] [&:nth-child(even)]:border-l [&:nth-child(n+3)]:border-t md:[&:nth-child(n+3)]:border-t-0 md:[&:not(:first-child)]:border-l">
                <h3 className="font-text text-[12px] leading-[12px] font-normal text-fg md:text-body-s md:leading-normal md:text-fg-dim">
                  Contact
                </h3>
                <ul className="mt-[15px] flex flex-col gap-[6px] md:mt-3 md:gap-[8px]">
                  <li>
                    <a
                      className="block py-1 text-[12px] leading-[1.3] text-fg-strong transition-colors hover:text-fg md:text-body-s"
                      href={`mailto:${BRAND.email}`}
                    >
                      Email: {BRAND.email}
                    </a>
                  </li>
                  <li>
                    <a
                      className="block py-1 text-[12px] leading-[1.3] text-fg-strong transition-colors hover:text-fg md:text-body-s"
                      href={BRAND.phoneHref}
                    >
                      Phone: {BRAND.phoneDisplay}
                    </a>
                  </li>
                  <li>
                    <span className="block py-1 text-[12px] leading-[1.3] text-fg-strong md:text-body-s">
                      {BRAND.baseLocation}
                    </span>
                  </li>
                  <li>
                    <span className="block py-1 text-[12px] leading-[1.3] text-fg-strong md:text-body-s">
                      {BRAND.serviceAreaLabel}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="relative">
            <div
              aria-hidden={true}
              className="pointer-events-none absolute top-0 -right-[100vw] -left-[100vw] border-t border-line"
            />
            <p className="py-[22px] text-center text-caption text-fg-dim">
              © <span suppressHydrationWarning>{year}</span> {BRAND.name}. All
              rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
