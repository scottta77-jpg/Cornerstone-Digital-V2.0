import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import RevealGroup from "@/components/RevealGroup";
import { CornerstoneMark } from "@/components/BrandMarks";
import { BRAND } from "@/lib/brand";

const ABOUT_TITLE = "About Cornerstone Digital | Digital Growth Agency Essex";
const ABOUT_DESCRIPTION =
  "Meet Cornerstone Digital, a Brentwood-based digital growth agency combining web design, SEO, AI search, social media and automation to help businesses grow.";

export const metadata: Metadata = {
  title: {
    absolute: ABOUT_TITLE,
  },
  description: ABOUT_DESCRIPTION,
  alternates: {
    canonical: "/about-us",
  },
  openGraph: {
    title: ABOUT_TITLE,
    description: ABOUT_DESCRIPTION,
    url: "/about-us",
    siteName: BRAND.name,
    locale: BRAND.locale,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: ABOUT_TITLE,
    description: ABOUT_DESCRIPTION,
  },
};

const ABOUT_LD = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": `${BRAND.url}/about-us#webpage`,
  url: `${BRAND.url}/about-us`,
  name: ABOUT_TITLE,
  description: ABOUT_DESCRIPTION,
  inLanguage: BRAND.lang,
  isPartOf: { "@id": `${BRAND.url}/#website` },
  about: { "@id": `${BRAND.url}/#organization` },
};

const BREADCRUMB_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: BRAND.url,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "About Us",
      item: `${BRAND.url}/about-us`,
    },
  ],
};

const CAPABILITY_BADGES = [
  {
    name: "Website Design",
    lines: ["Website", "Design"],
    viewBox: "0 0 24 24",
    paths: [
      "M3.75 5.25A2.25 2.25 0 0 1 6 3h12a2.25 2.25 0 0 1 2.25 2.25v13.5A2.25 2.25 0 0 1 18 21H6a2.25 2.25 0 0 1-2.25-2.25V5.25Zm1.5 3v10.5c0 .414.336.75.75.75h12a.75.75 0 0 0 .75-.75V8.25H5.25Zm0-1.5h13.5v-1.5a.75.75 0 0 0-.75-.75H6a.75.75 0 0 0-.75.75v1.5Zm2.25 4.5h4.5v6h-4.5v-6Zm6 0h3.75v2.25H13.5v-2.25Zm0 3.75h3.75v2.25H13.5V15Z",
    ],
  },
  {
    name: "Search & AI",
    lines: ["Search", "& AI"],
    viewBox: "0 0 24 24",
    paths: [
      "M10.5 3.25a7.25 7.25 0 1 0 4.53 12.9l4.11 4.11a.9.9 0 0 0 1.27-1.27l-4.11-4.11A7.25 7.25 0 0 0 10.5 3.25Zm0 1.75a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Zm0 2.15 1 2.35 2.35 1-2.35 1-1 2.35-1-2.35-2.35-1 2.35-1 1-2.35Z",
    ],
  },
  {
    name: "Social Media",
    lines: ["Social", "Media"],
    viewBox: "0 0 24 24",
    paths: [
      "M17.5 3.5a3 3 0 0 0-2.82 4.02l-5.87 3.18a3 3 0 1 0 0 2.6l5.87 3.18a3 3 0 1 0 .88-1.6l-5.87-3.18a3.02 3.02 0 0 0 0-1.4l5.87-3.18A3 3 0 1 0 17.5 3.5Z",
    ],
  },
  {
    name: "Business Automation",
    lines: ["Business", "Automation"],
    viewBox: "0 0 24 24",
    paths: [
      "M13.35 2.4a.75.75 0 0 0-1.36-.12L5.6 12.42a.75.75 0 0 0 .64 1.15h4.88l-.97 7.62a.75.75 0 0 0 1.38.49l6.87-10.3a.75.75 0 0 0-.62-1.17h-4.96l.53-7.81Z",
    ],
  },
] as const;

const VALUES = [
  {
    title: "Clarity",
    body: "We make your value easy to understand and your customers' next step easy to take.",
    side: "left",
    first: true,
  },
  {
    title: "Precision",
    body: "We build with care, from the first design decision to technical delivery.",
    side: "right",
  },
  {
    title: "Purpose",
    body: "Every recommendation has a business reason. We focus on what will make the greatest commercial difference.",
    side: "left",
  },
  {
    title: "Consistency",
    body: "We connect your website, marketing and systems so they work towards the same goals.",
    side: "right",
  },
  {
    title: "Performance",
    body: "We look beyond how things look, focusing on customer acquisition, conversion, revenue and the operational capacity your business needs to grow.",
    side: "left",
  },
];

export default function AboutUsPage() {
  return (
    <main className="relative isolate">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ABOUT_LD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_LD) }}
      />

      <PageHeader lead="About " trail="Us" />

      <div
        className="relative mt-0 pt-[40px] backdrop-blur-[10px] lg:-mt-[73px]"
        style={{
          background: "color-mix(in srgb, var(--vv-bg) 80%, transparent)",
        }}
      >
        <span
          aria-hidden={true}
          className="pointer-events-none absolute top-0 left-1/2 h-px w-[600px] max-w-full -translate-x-1/2"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, var(--vv-card-line) 50%, transparent 100%)",
          }}
        />
        <span
          aria-hidden={true}
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
          style={{
            background:
              "radial-gradient(34% 40% at 50% 0%, var(--vv-card-lift) 0%, var(--vv-card-lift-mid) 45%, transparent 76%)",
          }}
        />

        <div className="relative flex h-[74px] items-center justify-center">
          <svg
            aria-hidden={true}
            className="h-[54px] w-[54px] text-fg"
            viewBox="0 0 54 54"
          >
            <defs>
              <linearGradient
                id="cd-about-mark-grad"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.82" />
                <stop
                  offset="100%"
                  stopColor="currentColor"
                  stopOpacity="0.24"
                />
              </linearGradient>
            </defs>
            <path
              d="M0 0H54V15.12L41.04 26.19H33.21V14.85H19.17V39.96H33.75L45.09 30.51H54V54H0V0Z"
              fill="url(#cd-about-mark-grad)"
            />
          </svg>
        </div>

        <section className="relative mx-auto mt-[6px] max-w-[725px] px-6 text-center text-[18px] leading-[1.8] text-fg-muted md:px-8">
          <RevealGroup>
            <p data-reveal={true}>
              Based in Brentwood, Essex,{" "}
              <span className="text-fg">Cornerstone Digital</span> is a{" "}
              <span className="text-fg">digital growth agency</span>. We combine
              bespoke web design, SEO, AI search, social media and automation to
              help established businesses attract customers and increase
              revenue.
            </p>
            <p className="mt-[32px]" data-reveal={true}>
              We look at how customers discover you, what drives them to choose
              you and what happens after they buy. Then we build around the
              opportunities that will{" "}
              <span className="text-fg">move your business forward</span>.
            </p>
          </RevealGroup>
        </section>

        <RevealGroup className="relative mx-auto mt-[79px] grid max-w-[560px] grid-cols-4 items-stretch justify-items-center gap-x-2.5 gap-y-6 px-6 sm:gap-x-4 lg:max-w-[600px] lg:gap-x-6">
          {CAPABILITY_BADGES.map((badge) => (
            <div
              key={badge.name}
              aria-label={`Cornerstone Digital capability: ${badge.name}`}
              className="relative flex w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-[12px] border border-line bg-surface/50 px-1.5 py-2.5 text-center sm:px-3"
              data-reveal={true}
              role="img"
              style={{ minHeight: "clamp(75px, 11vw, 95px)" }}
            >
              <span
                aria-hidden={true}
                className="pointer-events-none absolute top-0 left-1/2 h-px w-3/4 -translate-x-1/2"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, var(--vv-card-line) 50%, transparent 100%)",
                }}
              />
              <span
                aria-hidden={true}
                className="pointer-events-none absolute top-1.5 right-1.5 opacity-25"
              >
                <svg className="size-2.5 text-fg" viewBox="0 0 54 54" fill="currentColor">
                  <path d="M0 0H54V15.12L41.04 26.19H33.21V14.85H19.17V39.96H33.75L45.09 30.51H54V54H0V0Z" />
                </svg>
              </span>
              <svg
                aria-hidden={true}
                className="size-5 shrink-0 text-fg sm:size-6"
                fill="currentColor"
                viewBox={badge.viewBox}
              >
                {badge.paths.map((d) => (
                  <path key={d} d={d} />
                ))}
              </svg>
              <span className="font-display text-[10px] leading-[1.2] font-medium tracking-[-0.01em] text-fg-strong sm:text-[11.5px]">
                {badge.lines[0]}
                <br />
                {badge.lines[1]}
              </span>
            </div>
          ))}
        </RevealGroup>

        <section className="relative mx-auto mt-[80px] max-w-[725px] px-6 text-center text-[18px] leading-[1.8] text-fg-muted md:px-8">
          <RevealGroup>
            <h2
              className="font-display text-[28px] leading-[1.2] font-medium tracking-[-0.02em] text-fg"
              data-reveal={true}
            >
              Our Philosophy
            </h2>
            <p className="mt-[19px]" data-reveal={true}>
              A website is only one part of the picture. Search brings people to
              you, design shows them why they should choose you, and the right
              systems help you manage growing demand. We believe they should
              work together, so every investment supports the wider ambitions of
              your business.
            </p>
            <p className="mt-[120px]" data-reveal={true}>
              Founded by{" "}
              <span
                aria-hidden={true}
                className="mr-2 inline-grid size-8 align-middle place-items-center rounded-full border border-line-strong bg-surface text-fg"
              >
                <CornerstoneMark className="size-3.5" />
              </span>
              <span className="text-fg">Michael</span>, Cornerstone Digital was
              built around a simple idea: businesses should not need separate
              agencies and disconnected systems to grow online. We bring those
              disciplines together, giving businesses across Essex and Greater
              London a single partner for their next stage of growth.
            </p>
          </RevealGroup>
        </section>

        <section className="relative mx-auto mt-[119px] max-w-[1425px] px-6 pb-[clamp(80px,10vw,140px)] md:px-8">
          <RevealGroup>
            <h2
              className="text-center font-display text-[28px] leading-[1.2] font-medium tracking-[-0.02em]"
              data-reveal={true}
            >
              Our Values
            </h2>
          </RevealGroup>

          <div className="relative mt-0 pt-[32px]">
            <span
              aria-hidden={true}
              className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2"
              style={{
                background:
                  "linear-gradient(180deg, transparent 0%, color-mix(in srgb, var(--vv-text-primary) 60%, transparent) 12%, color-mix(in srgb, var(--vv-text-primary) 60%, transparent) 82%, transparent 100%)",
              }}
            />

            <RevealGroup>
              <ul className="flex flex-col">
                {VALUES.map((v) => (
                  <li
                    key={v.title}
                    className="grid grid-cols-[1fr_1fr] gap-x-8 lg:gap-x-40"
                    style={v.first ? { marginTop: 47 } : undefined}
                  >
                    <div
                      className={
                        v.side === "left"
                          ? "relative col-start-1 ml-auto text-right lg:w-[310px] lg:pr-0"
                          : "relative col-start-2 mr-auto lg:w-[310px] lg:pl-0"
                      }
                    >
                      <span
                        aria-hidden={true}
                        className={`pointer-events-none absolute top-[11px] h-px w-[10px] lg:top-[17px] lg:w-[50px] ${
                          v.side === "left"
                            ? "-right-[16px] lg:-right-[80px]"
                            : "-left-[16px] lg:-left-[80px]"
                        }`}
                        style={{
                          background:
                            "color-mix(in srgb, var(--vv-text-primary) 60%, transparent)",
                        }}
                      />
                      <h3
                        className="font-display text-[20px] leading-[1.2] font-medium tracking-[-0.02em] text-fg lg:text-[28px]"
                        data-reveal={true}
                      >
                        {v.title}
                      </h3>
                      <p
                        className="mt-[12px] text-[13px] leading-[1.7] text-fg-muted lg:mt-[20px] lg:text-[16px] lg:leading-[1.8]"
                        data-reveal={true}
                      >
                        {v.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </RevealGroup>

            <span
              aria-hidden={true}
              className="pointer-events-none sticky bottom-0 z-10 block h-[220px] w-full"
              style={{
                background:
                  "linear-gradient(to top, var(--vv-bg) 18%, transparent 100%)",
              }}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
