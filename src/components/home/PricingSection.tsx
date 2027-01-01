import Link from "next/link";
import BorderShine from "@/components/BorderShine";
import RevealGroup from "@/components/RevealGroup";
import RollText from "@/components/RollText";
import { BRAND } from "@/lib/brand";

const PLANS = [
  {
    name: "Website Design",
    approach: "Custom",
    desc: "A website that turns interest into customers and gives your business room to grow.",
    bullets: [
      "Custom page design",
      "Responsive website development",
      "Search-ready foundations",
      "Launch and support options",
    ],
    detailsHref: BRAND.serviceLinks.websiteDesign,
  },
  {
    name: "Search Visibility",
    approach: "Search",
    desc: "Reach customers actively looking for what you offer across Google, Maps and AI search.",
    bullets: [
      "Technical SEO review",
      "Service and location content",
      "Google Business Profile",
      "AI visibility foundations",
    ],
    detailsHref: BRAND.serviceLinks.seo,
  },
  {
    name: "Growth Systems",
    approach: "Systems",
    desc: "Connect social media, customer acquisition and follow-up to make business growth easier to manage.",
    bullets: [
      "Branded social content",
      "CRM and lead workflows",
      "Practical business automation",
      "Customer pipeline visibility",
    ],
    detailsHref: BRAND.serviceLinks.crmAutomation,
  },
];

export default function PricingSection() {
  return (
    <section
      aria-labelledby="pricing-heading"
      data-scroll-theme="base"
      className="relative isolate z-10 bg-bg py-[clamp(80px,9vw,120px)]"
      id="pricing"
    >
      <div className="mx-auto max-w-[1380px] px-6 md:px-8">
        <h2
          className="text-center font-display text-[clamp(46px,9vw,132px)] leading-[1] font-medium tracking-[-0.05em]"
          id="pricing-heading"
        >
          Plans
        </h2>
        <p className="sr-only">
          Invest in the right foundations for growth. Choose a focused service
          or connect your website, marketing and systems around one strategy.
        </p>

        <RevealGroup className="relative mt-7 md:mt-[clamp(-22px,-1.5vw,-10px)]">
          <div className="grid gap-5 md:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                data-reveal={true}
                className="group relative flex flex-col overflow-hidden rounded-[12px] border backdrop-blur-[12px]"
                style={{
                  background:
                    "color-mix(in srgb, var(--vv-bg) 42%, transparent)",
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
                      "radial-gradient(58% 46% at 50% 0%, color-mix(in srgb, var(--vv-card-lift) 62%, transparent) 0%, color-mix(in srgb, var(--vv-card-lift-mid) 62%, transparent) 45%, transparent 78%)",
                  }}
                />
                <BorderShine />

                <div className="relative flex flex-1 flex-col p-8 md:p-6 lg:p-7 xl:p-10">
                  <p className="text-[12px] leading-none font-medium tracking-[0.14em] text-fg-subtle uppercase">
                    {plan.name}
                  </p>
                  <div className="mt-7 flex flex-wrap items-baseline gap-x-2.5 gap-y-1.5">
                    <span className="text-body-s text-fg-muted">Approach</span>
                    <span className="font-display text-[clamp(44px,4.6vw,60px)] leading-[0.9] font-medium tracking-[-0.045em]">
                      {plan.approach}
                    </span>
                  </div>
                  <p className="mt-5 text-body-s leading-[1.65] text-fg-muted">
                    {plan.desc}
                  </p>
                  <ul
                    className="mt-8 divide-y border-t"
                    style={{ borderColor: "var(--vv-card-rule)" }}
                  >
                    {plan.bullets.map((b) => (
                      <li
                        key={b}
                        className="py-3 text-[13.5px] leading-[1.5] text-fg-strong"
                        style={{ borderColor: "var(--vv-card-rule)" }}
                      >
                        {b}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-9">
                    <Link
                      href="/contact"
                      className="inline-flex items-center rounded-full border border-transparent bg-fg px-[15px] py-[9px] text-[14px] leading-none font-medium text-bg transition-colors hover:bg-fg-strong"
                    >
                      <RollText text="Start a project" />
                    </Link>
                    <Link
                      href={plan.detailsHref}
                      className="group flex items-center gap-2 py-1 text-[13px] leading-none font-medium text-fg-subtle transition-colors hover:text-fg"
                    >
                      Details
                      <svg
                        aria-hidden={true}
                        className="size-3.5 shrink-0 transition-transform duration-300 ease-brand group-hover:translate-x-1"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </RevealGroup>
      </div>
    </section>
  );
}
