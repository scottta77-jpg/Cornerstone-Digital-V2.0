import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import RevealGroup from "@/components/RevealGroup";
import FadeImage from "@/components/FadeImage";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Visuvate is a design studio that builds premium digital experiences with clarity and purpose.",
};

const VALUES = [
  {
    title: "Clarity",
    body: "Design should simplify. Every decision we make is meant to bring focus and understanding.",
    side: "left",
    first: true,
  },
  {
    title: "Precision",
    body: "Every detail matters. From layout to motion, precision defines how we work.",
    side: "right",
  },
  {
    title: "Purpose",
    body: "Each project begins with understanding. We design with intent so every choice supports a goal.",
    side: "left",
  },
  {
    title: "Consistency",
    body: "Design should feel seamless across every touchpoint. We create systems that stay cohesive and dependable.",
    side: "right",
  },
  {
    title: "Performance",
    body: "A design is complete only when it works as beautifully as it looks. We build websites that are fast, fluid, and reliable.",
    side: "left",
  },
];

export default function AboutUsPage() {
  return (
    <main className="relative isolate">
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

        <div className="relative flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt=""
            className="vv-about-mark h-[74px] w-[178px] object-contain"
            height={74}
            src="/about/mark.webp"
            width={178}
          />
        </div>

        <section className="relative mx-auto mt-[6px] max-w-[725px] px-6 text-center text-[18px] leading-[1.8] text-fg-muted md:px-8">
          <RevealGroup>
            <p data-reveal={true}>
              <span className="text-fg">Visuvate</span> is a design studio that
              builds{" "}
              <span className="text-fg">premium digital experiences</span> with
              clarity and purpose. We create websites that are visually refined,
              technically sound, and meaningful to the people who use them.
            </p>
            <p className="mt-[32px]" data-reveal={true}>
              Every project begins with understanding and ends with precision.
              Our goal is to design experiences that feel effortless and
              intentional while delivering measurable results that help{" "}
              <span className="text-fg">brands grow</span> and{" "}
              <span className="text-fg">perform better online.</span>
            </p>
          </RevealGroup>
        </section>

        <RevealGroup className="relative mx-auto mt-[79px] grid max-w-[560px] grid-cols-4 items-center justify-items-center gap-x-4 gap-y-6 px-6 lg:max-w-[600px] lg:gap-x-6">
          <FadeImage
            alt="Wix Studio Certified Web Designer, 2020–2025"
            className="object-contain transition-opacity duration-500 ease-brand"
            data-reveal={true}
            decoding="async"
            src="/about/badge-wix-studio.webp"
            style={{ height: "clamp(75px, 11vw, 95px)", width: "auto" }}
          />
          <FadeImage
            alt="Orpetron Web Design Appreciation"
            className="vv-badge-invert object-contain transition-opacity duration-500 ease-brand"
            data-reveal={true}
            decoding="async"
            src="/about/badge-orpetron.webp"
            style={{ height: "clamp(75px, 11vw, 95px)", width: "auto" }}
          />
          <FadeImage
            alt="Wix Partner Legend"
            className="object-contain transition-opacity duration-500 ease-brand"
            data-reveal={true}
            decoding="async"
            src="/about/badge-wix-legend.webp"
            style={{ height: "clamp(75px, 11vw, 95px)", width: "auto" }}
          />
          <FadeImage
            alt="Featured on Wall of Portfolios, 2025"
            className="object-contain transition-opacity duration-500 ease-brand"
            data-reveal={true}
            decoding="async"
            src="/about/badge-wop.webp"
            style={{ height: "clamp(75px, 11vw, 95px)", width: "auto" }}
          />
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
              We believe good design should feel effortless and grounded in
              purpose. Every detail matters, from the way a page moves to how it
              makes someone feel. At Visuvate, design is not just about how
              things look but how clearly they communicate and how seamlessly
              they perform.
            </p>
            <p className="mt-[120px]" data-reveal={true}>
              Founded by{" "}
              <span className="inline-flex translate-y-[9px] items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt=""
                  className="size-8 rounded-full object-cover"
                  decoding="async"
                  loading="lazy"
                  src="/about/devansh.ef311e02.avif"
                />
                <a
                  className="text-fg"
                  href="https://www.devanshprakash.com/"
                  rel="noreferrer noopener"
                  target="_blank"
                >
                  Devansh
                </a>
              </span>
              , Visuvate was created from a passion for visual innovation and a
              belief in designing with detail. Every project reflects a
              commitment to clarity, purpose, and precision, values that define
              both the work and the process behind it.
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

