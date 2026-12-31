import Link from "next/link";
import BorderShine from "@/components/BorderShine";
import RevealGroup from "@/components/RevealGroup";
import RollText from "@/components/RollText";

const TIERS = [
  {
    name: "Business Website",
    usd: "800",
    inr: "40,000",
    desc: "The full presence — three core pages designed from the ground up, on a CMS you run yourself.",
    bullets: [
      "3 core pages, custom design",
      "CMS for your own updates",
      "Animation and interactions",
      "Basic SEO setup",
    ],
    detailsHref: "/services/crafted-websites",
  },
  {
    name: "eCommerce Store",
    usd: "1,500",
    inr: "75,000",
    desc: "A complete store — catalogue, cart and checkout, with a dashboard you can actually run.",
    bullets: [
      "Product, cart and checkout pages",
      "Payment and shipping integration",
      "Store management dashboard",
      "Mobile-first shopping experience",
    ],
    detailsHref: "/services/ecommerce-website-design",
  },
  {
    name: "Custom Build",
    usd: "3,000",
    inr: "1,50,000",
    desc: "Larger platforms and long-running partnerships — scoped together before anything is quoted.",
    bullets: [
      "Discovery and scoping first",
      "Multi-collection CMS architecture",
      "Advanced motion and interaction",
      "Maintenance and support plans",
    ],
    detailsHref: "/contact",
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
          Pricing
        </h2>
        <p className="sr-only">
          Starting points in{" "}
          <span className="inline [[data-currency=inr]_&]:hidden">
            US dollars
          </span>
          <span className="hidden [[data-currency=inr]_&]:inline">
            Indian rupees
          </span>
          , stated up front — every project is quoted on its actual scope before
          any work begins.
        </p>

        <RevealGroup className="relative mt-7 md:mt-[clamp(-22px,-1.5vw,-10px)]">
          <div className="grid gap-5 md:grid-cols-3">
            {TIERS.map((tier) => (
              <div
                key={tier.name}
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

                <div className="relative flex flex-1 flex-col p-8 md:p-10">
                  <p className="text-[12px] leading-none font-medium tracking-[0.14em] text-fg-subtle uppercase">
                    {tier.name}
                  </p>
                  <div className="mt-7 flex items-baseline gap-2.5">
                    <span className="text-body-s text-fg-muted">from</span>
                    <span className="font-display text-[clamp(44px,4.6vw,60px)] leading-[0.9] font-medium tracking-[-0.045em]">
                      <span className="inline [[data-currency=inr]_&]:hidden">
                        ${tier.usd}
                      </span>
                      <span className="hidden [[data-currency=inr]_&]:inline">
                        ₹{tier.inr}
                      </span>
                    </span>
                  </div>
                  <p className="mt-5 text-body-s leading-[1.65] text-fg-muted">
                    {tier.desc}
                  </p>
                  <ul
                    className="mt-8 divide-y border-t"
                    style={{ borderColor: "var(--vv-card-rule)" }}
                  >
                    {tier.bullets.map((b) => (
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
                      href={tier.detailsHref}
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

